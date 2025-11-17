import { Router } from 'express';
import { sendOtpHandler, verifyOtpHandler, sendWaHandler } from '../controllers/verifyController';
import { authenticateToken, requireRole } from '../middleware/auth';

const router = Router();

router.post('/:id/verify/otp/send', authenticateToken, requireRole('admin', 'ops'), sendOtpHandler);
router.post('/:id/verify/otp/confirm', authenticateToken, requireRole('admin', 'ops'), verifyOtpHandler);
router.post('/:id/verify/wa/send', authenticateToken, requireRole('admin', 'ops'), sendWaHandler);

export default router;

