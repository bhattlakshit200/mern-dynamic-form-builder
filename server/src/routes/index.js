import { Router } from 'express';
import formRoutes from './formRoutes.js';
import publicRoutes from './publicRoutes.js';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({ success: true, status: 'ok', timestamp: new Date().toISOString() });
});

router.use('/forms', formRoutes);
router.use('/public', publicRoutes);

export default router;
