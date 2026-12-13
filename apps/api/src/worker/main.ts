import { setInterval } from 'node:timers/promises';
import { Logger } from '@nestjs/common';

const logger = new Logger('Worker');
const shutdown = new AbortController();

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.once(signal, () => shutdown.abort());
}

async function run() {
  logger.log('Worker process started');
  try {
    for await (const tick of setInterval(60_000, 'heartbeat', {
      signal: shutdown.signal,
    })) {
      logger.debug({ tick }, 'Worker process is running');
    }
  } catch (error) {
    if (!shutdown.signal.aborted) throw error;
  }
}

await run();
