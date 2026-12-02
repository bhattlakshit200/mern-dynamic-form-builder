import mongoose from 'mongoose';
import { config } from './env.js';

const DOH_ENDPOINT = 'https://dns.google/resolve';

const fetchDnsRecords = async (name, type) => {
  const url = `${DOH_ENDPOINT}?name=${encodeURIComponent(name)}&type=${type}`;
  const response = await fetch(url, { signal: AbortSignal.timeout(5000) });
  if (!response.ok) {
    throw new Error(`DNS-over-HTTPS lookup failed with status ${response.status}`);
  }
  const payload = await response.json();
  return payload.Answer || [];
};

/**
 * Resolves a mongodb+srv:// URI via DNS-over-HTTPS when Node's local c-ares
 * querySrv resolver is blocked/refused (common on Windows networks).
 */
const resolveSrvToStandardUri = async (srvUri) => {
  const withoutScheme = srvUri.slice('mongodb+srv://'.length);
  const slashIdx = withoutScheme.indexOf('/');
  const authority = slashIdx === -1 ? withoutScheme : withoutScheme.slice(0, slashIdx);
  const pathAndQuery = slashIdx === -1 ? '' : withoutScheme.slice(slashIdx + 1);

  const atIdx = authority.lastIndexOf('@');
  const credentials = atIdx === -1 ? '' : authority.slice(0, atIdx);
  const host = atIdx === -1 ? authority : authority.slice(atIdx + 1);

  const [rawDbName, rawQuery = ''] = pathAndQuery.split('?');
  const dbName = rawDbName || 'dynamic_form_builder';

  const [srvAnswers, txtAnswers] = await Promise.all([
    fetchDnsRecords(`_mongodb._tcp.${host}`, 'SRV'),
    fetchDnsRecords(host, 'TXT'),
  ]);

  const hosts = srvAnswers
    .map((rec) => {
      const parts = String(rec.data || '').trim().split(/\s+/);
      const port = parts[2] || '27017';
      const target = (parts[3] || '').replace(/\.$/, '');
      return target ? `${target}:${port}` : null;
    })
    .filter(Boolean);

  if (hosts.length === 0) {
    throw new Error(`No SRV records found for ${host}`);
  }

  const mergedParams = new URLSearchParams();
  for (const rec of txtAnswers) {
    const cleaned = String(rec.data || '').replace(/^"+|"+$/g, '');
    const txtParams = new URLSearchParams(cleaned);
    for (const [k, v] of txtParams.entries()) {
      mergedParams.set(k, v);
    }
  }

  mergedParams.set('ssl', 'true');
  const userParams = new URLSearchParams(rawQuery);
  for (const [k, v] of userParams.entries()) {
    mergedParams.set(k, v);
  }

  const authPrefix = credentials ? `${credentials}@` : '';
  return `mongodb://${authPrefix}${hosts.join(',')}/${dbName}?${mergedParams.toString()}`;
};

const connectWithFallback = async (uri) => {
  mongoose.set('strictQuery', true);

  try {
    await mongoose.connect(uri);
    return mongoose.connection;
  } catch (error) {
    const isSrvDnsError =
      uri.startsWith('mongodb+srv://') &&
      (error?.syscall === 'querySrv' ||
        String(error?.message || '').includes('querySrv'));

    if (!isSrvDnsError) {
      throw error;
    }

    const standardUri = await resolveSrvToStandardUri(uri);
    await mongoose.connect(standardUri);
    return mongoose.connection;
  }
};

export const connectDatabase = async (uri = config.mongoUri) => {
  if (!uri) {
    throw new Error(
      'MONGO_URI is not set. Configure MONGO_URI in server/.env or Vercel Project Environment Variables.'
    );
  }
  if (uri.includes('<db_password>')) {
    throw new Error(
      'MONGO_URI still contains "<db_password>". Replace it with your actual MongoDB Atlas password.'
    );
  }

  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (!globalThis.__formcraftDbPromise) {
    globalThis.__formcraftDbPromise = connectWithFallback(uri).catch((err) => {
      globalThis.__formcraftDbPromise = null;
      throw err;
    });
  }

  return globalThis.__formcraftDbPromise;
};

export const disconnectDatabase = async () => {
  globalThis.__formcraftDbPromise = null;
  await mongoose.disconnect();
};
