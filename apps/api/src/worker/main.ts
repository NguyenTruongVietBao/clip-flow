import 'reflect-metadata';
import { setInterval } from 'node:timers/promises';
import { env } from '../env.js';
import { logger } from '../logger.js';
import { HealthRepository } from '../modules/health/health.repository.js';
import { HealthService } from '../modules/health/health.service.js';

const shutdown = new AbortController();
for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.once(signal, () => shutdown.abort());
}

const repository = new HealthRepository();
const health = new HealthService(repository);
logger.info({ concurrency: env.WORKER_CONCURRENCY }, 'Worker process started');

let previousStatus: string | undefined;
async function reportReadiness() {
  const result = await health.check();
  if (result.status === previousStatus) return;
  previousStatus = result.status;
  if (result.status === 'ok') {
    logger.info(result, 'Worker dependencies ready');
  } else {
    logger.warn(result, 'Worker dependencies unavailable');
  }
}

try {
  await reportReadiness();
  const ticks = setInterval(30_000, undefined, { signal: shutdown.signal });
  while (!(await ticks.next()).done) {
    await reportReadiness();
  }
} catch (error) {
  if (!shutdown.signal.aborted) throw error;
} finally {
  await repository.onApplicationShutdown();
}
