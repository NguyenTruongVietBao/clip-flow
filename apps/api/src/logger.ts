import { pino } from 'pino';
import { env } from './env.js';

export const logger = pino({
  level: env.LOG_LEVEL,
  serializers: {
    req: (request: { method?: string }) => ({ method: request.method }),
  },
  redact: ['res.headers["set-cookie"]'],
});
