import express from 'express';
import authRoutes from './auth.js';
import toolRoutes from './tools.js';
import issueRoutes from './issues.js';

const router = express.Router();

router.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

router.use('/auth', authRoutes);
router.use('/tools', toolRoutes);
router.use('/issues', issueRoutes);

export default router;
