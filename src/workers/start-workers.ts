#!/usr/bin/env node

import { startAllWorkers } from './index';
import { logger } from '../lib/logger';

logger.info('Starting Nexylo workers...');

try {
  startAllWorkers();
  logger.info('All workers started successfully');
  
  // Keep process alive
  process.on('SIGINT', () => {
    logger.info('Shutting down workers...');
    process.exit(0);
  });
  
  process.on('SIGTERM', () => {
    logger.info('Shutting down workers...');
    process.exit(0);
  });
} catch (err) {
  logger.error({ err }, 'Failed to start workers');
  process.exit(1);
}

