import { Router } from 'express';
import { handleWhatsAppWebhook, handleVoiceWebhook, handleAdsWebhook } from '../controllers/webhooksController';

const router = Router();

// Webhooks are public endpoints (but should verify signatures)
router.post('/wa', handleWhatsAppWebhook);
router.post('/voice', handleVoiceWebhook);
router.post('/ads', handleAdsWebhook);

export default router;

