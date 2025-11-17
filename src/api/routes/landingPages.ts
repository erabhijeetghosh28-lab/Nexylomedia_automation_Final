import { Router } from 'express';
import { createLandingPageHandler, listLandingPages, getLandingPage, updateLandingPageHandler, previewLandingPage, publishLandingPage } from '../controllers/landingController';
import { authenticateToken, requireRole } from '../middleware/auth';

const router = Router();

router.get('/', authenticateToken, requireRole('admin', 'ops'), listLandingPages);
router.get('/:id', authenticateToken, requireRole('admin', 'ops'), getLandingPage);
router.get('/:id/preview', previewLandingPage); // Public preview
router.post('/', authenticateToken, requireRole('admin', 'ops'), createLandingPageHandler);
router.put('/:id', authenticateToken, requireRole('admin', 'ops'), updateLandingPageHandler);
router.post('/:id/publish', authenticateToken, requireRole('admin', 'ops'), publishLandingPage);

export default router;

