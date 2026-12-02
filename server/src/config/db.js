import mongoose from 'mongoose';
import { config } from './env.js';

export const connectDatabase = async (uri = config.mongoUri) => {
  if (!uri || uri.includes('<db_password>')) {
    throw new Error(
      'MONGO_URI in server/.env still contains "<db_password>". Replace it with your actual MongoDB Atlas password (URL-encode special characters if needed).'
    );
  }

  mongoose.set('strictQuery', true);
  await mongoose.connect(uri);
  return mongoose.connection;
};

export const disconnectDatabase = async () => {
  await mongoose.disconnect();
};
