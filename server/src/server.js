import { createApp } from './app.js';
import { connectDatabase } from './config/db.js';
import { config } from './config/env.js';

const start = async () => {
  try {
    await connectDatabase();
    console.log('Connected to MongoDB');

    const app = createApp();
    app.listen(config.port, () => {
      console.log(`API server listening on http://localhost:${config.port}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

start();
