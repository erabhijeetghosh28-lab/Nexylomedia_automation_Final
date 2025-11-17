import { Queue, Worker, QueueScheduler, JobsOptions } from 'bullmq';
import IORedis from 'ioredis';
import { config } from '../config/config';

const connection = new IORedis(config.redisUrl);

export function createQueue(name: string) {
  const queue = new Queue(name, { connection });
  const scheduler = new QueueScheduler(name, { connection });
  return { queue, scheduler };
}

export function createWorker<T = any>(
  name: string,
  processor: (job: import('bullmq').Job<T>) => Promise<any>
) {
  return new Worker<T>(name, processor, { connection });
}

export type QueueJobOptions = JobsOptions;



