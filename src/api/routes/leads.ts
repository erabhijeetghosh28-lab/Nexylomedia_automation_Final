import { Router } from 'express';
import { submitLead, getLead, listLeads, assignLead, updateLeadNotes } from '../controllers/leadsController';
import { authenticateToken, requireRole } from '../middleware/auth';

const router = Router();

// Public endpoint for lead submission
router.post('/submit', submitLead);

// Protected endpoints
router.get('/', authenticateToken, requireRole('admin', 'ops'), listLeads);
router.get('/:id', authenticateToken, requireRole('admin', 'ops', 'client'), getLead);
router.post('/:id/assign', authenticateToken, requireRole('admin', 'ops'), assignLead);
router.post('/:id/notes', authenticateToken, requireRole('admin', 'ops'), updateLeadNotes);

export default router;

