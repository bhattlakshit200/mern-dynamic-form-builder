import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const normalizeOrigin = (origin) => origin.trim().replace(/\/+$/, '');

const parseOrigins = (value) => {
  if (!value || !value.trim()) {
    return ['http://localhost:5173'];
  }
  return value.split(',').map(normalizeOrigin).filter(Boolean);
};

const rawMongoUri = process.env.MONGO_URI
  ? process.env.MONGO_URI.trim().replace(/\.+$/, '')
  : process.env.VERCEL
    ? ''
    : 'mongodb://127.0.0.1:27017/dynamic_form_builder';

export const config = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 5000,
  mongoUri: rawMongoUri,
  clientOrigins: parseOrigins(process.env.CLIENT_URL),
  isVercel: Boolean(process.env.VERCEL),
};
