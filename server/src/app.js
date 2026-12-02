import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import { connectDatabase } from './config/db.js';
import { config } from './config/env.js';
import { errorHandler } from './middleware/errorHandler.js';
import { notFoundHandler } from './middleware/notFound.js';
import apiRoutes from './routes/index.js';

const isVercelAppOrigin = (origin) =>
  /^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(origin);

const isOriginAllowed = (origin) => {
  if (!origin) return true;
  const normalized = origin.trim().replace(/\/+$/, '');

  if (config.clientOrigins.includes('*')) return true;
  if (config.clientOrigins.includes(normalized)) return true;

  // On Vercel, allow Vercel frontend deployments automatically unless locked to a custom domain
  if (config.isVercel && isVercelAppOrigin(normalized)) {
    const hasCustomDomain = config.clientOrigins.some(
      (o) => !o.includes('localhost') && !o.includes('127.0.0.1')
    );
    if (!hasCustomDomain || config.clientOrigins.some((o) => o.endsWith('.vercel.app'))) {
      return true;
    }
  }

  return false;
};

export const createApp = () => {
  const app = express();

  const corsOptions = {
    origin(origin, callback) {
      return callback(null, isOriginAllowed(origin));
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  };

  app.use(cors(corsOptions));
  app.options('*', cors(corsOptions));

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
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
    if (req.path === '/health' || req.method === 'OPTIONS') {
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
