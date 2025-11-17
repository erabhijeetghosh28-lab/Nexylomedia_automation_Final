import { Router } from 'express';
import { getMetricsOverview } from '../controllers/metricsController';
import { authenticateToken, requireRole } from '../middleware/auth';

const router = Router();

router.get('/overview', authenticateToken, requireRole('admin', 'ops'), getMetricsOverview);

export default router;

