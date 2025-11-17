import { Router } from 'express';
import { createLandingPageHandler, listLandingPages, getLandingPage, updateLandingPageHandler } from '../controllers/landingController';
import { authenticateToken, requireRole } from '../middleware/auth';

const router = Router();

router.get('/', authenticateToken, requireRole('admin', 'ops'), listLandingPages);
router.get('/:id', authenticateToken, requireRole('admin', 'ops'), getLandingPage);
router.post('/', authenticateToken, requireRole('admin', 'ops'), createLandingPageHandler);
router.put('/:id', authenticateToken, requireRole('admin', 'ops'), updateLandingPageHandler);

export default router;

