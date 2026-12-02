import crypto from 'node:crypto';

/**
 * Generates a URL-safe random public identifier (default 10 chars).
 */
export const generateShareId = (bytes = 7) =>
  crypto.randomBytes(bytes).toString('base64url');

/**
 * Generates a stable field identifier for newly added fields if client omitted one.
 */
export const generateFieldId = () =>
  `fld_${crypto.randomBytes(5).toString('hex')}`;
