import { createWorker } from '../lib/queue';
import { scoringService } from '../api/services/scoringService';
import { logger } from '../lib/logger';

interface ScoreJobData {
  leadId: string;
}

export function startLeadScoreWorker() {
  const worker = createWorker<ScoreJobData>('lead-score', async (job) => {
    const { leadId } = job.data;
    logger.info({ leadId, jobId: job.id }, 'Processing lead scoring');

    try {
      const breakdown = await scoringService.computeScore(leadId);
      logger.info({ leadId, score: breakdown.final_score, fit: breakdown.fit }, 'Lead scored');
      return breakdown;
    } catch (err) {
      logger.error({ err, leadId }, 'Lead scoring failed');
      throw err;
    }
  });

  logger.info('Lead Score Worker started');
  return worker;
}

