import mongoose from 'mongoose';
import { config } from './env.js';

export const connectDatabase = async (uri = config.mongoUri) => {
  mongoose.set('strictQuery', true);
  await mongoose.connect(uri);
  return mongoose.connection;
};

export const disconnectDatabase = async () => {
  await mongoose.disconnect();
};
