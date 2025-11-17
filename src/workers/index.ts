import { startLeadAiEnrichWorker } from './leadAiEnrichWorker';
import { startLeadScoreWorker } from './leadScoreWorker';
import { startSeoPagePublishWorker } from './seoPagePublishWorker';
import { logger } from '../lib/logger';

export function startAllWorkers() {
  logger.info('Starting all workers...');
  
  startLeadAiEnrichWorker();
  startLeadScoreWorker();
  startSeoPagePublishWorker();
  
  logger.info('All workers started');
}

