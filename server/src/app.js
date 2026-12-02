import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import { connectDatabase } from './config/db.js';
import { config } from './config/env.js';
import { errorHandler } from './middleware/errorHandler.js';
import { notFoundHandler } from './middleware/notFound.js';
import apiRoutes from './routes/index.js';

export const createApp = () => {
  const app = express();

  app.use(helmet());

  app.use(
    cors({
      origin(origin, callback) {
        if (
          !origin ||
          config.clientOrigins.includes('*') ||
          config.clientOrigins.includes(origin)
        ) {
          return callback(null, true);
        }

        return callback(new Error(`Origin ${origin} not allowed by CORS`));
      },
    })
  );

  if (config.nodeEnv !== 'test') {
    app.use(morgan('dev'));
  }

  app.use(express.json({ limit: '1mb' }));

  app.get('/', (_req, res) => {
    res.json({
      success: true,
      service: 'FormCraft API',
      health: '/api/health',
    });
  });

  app.get('/favicon.ico', (_req, res) => {
    res.status(204).end();
  });

  // Ensure MongoDB is connected in serverless environments (e.g. Vercel) where server.js is bypassed
  app.use('/api', async (req, _res, next) => {
    if (req.path === '/health') {
      return next();
    }
    try {
      await connectDatabase();
      return next();
    } catch (error) {
      return next(error);
    }
  });

  app.use('/api', apiRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};

const app = createApp();

export default app;
