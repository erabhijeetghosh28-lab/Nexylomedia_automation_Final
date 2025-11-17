import { startLeadAiEnrichWorker } from './leadAiEnrichWorker';
import { startLeadScoreWorker } from './leadScoreWorker';
import { logger } from '../lib/logger';

export function startAllWorkers() {
  logger.info('Starting all workers...');
  
  startLeadAiEnrichWorker();
  startLeadScoreWorker();
  
  logger.info('All workers started');
}

