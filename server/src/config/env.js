import dotenv from 'dotenv';

dotenv.config();

const parseOrigins = (value) => {
  if (!value) {
    return ['http://localhost:5173'];
  }
  return value
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
};

export const config = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 5000,
  mongoUri:
    process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/dynamic_form_builder',
  clientOrigins: parseOrigins(process.env.CLIENT_URL),
};
