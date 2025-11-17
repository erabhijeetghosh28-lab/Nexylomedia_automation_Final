import { Router } from 'express';
import { createClientHandler, listClients, getClient } from '../controllers/clientsController';
import { authenticateToken, requireRole } from '../middleware/auth';

const router = Router();

router.get('/', authenticateToken, requireRole('admin', 'ops'), listClients);
router.get('/:id', authenticateToken, requireRole('admin', 'ops'), getClient);
router.post('/', authenticateToken, requireRole('admin', 'ops'), createClientHandler);

export default router;

