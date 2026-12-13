import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { loadEnvFile } from 'node:process';
import { z } from 'zod';

const envFile = resolve(import.meta.dirname, '../../../.env');
if (existsSync(envFile)) loadEnvFile(envFile);

const httpUrl = z.url({ protocol: /^https?$/ });
const port = z.coerce.number().int().min(1).max(65_535);
const credential = z.string().min(1);
const secret = z.string().min(32);

const schema = z.object({
  WEB_URL: httpUrl,
  API_URL: httpUrl,
  API_HOST: z.string().min(1).default('127.0.0.1'),
  API_PORT: port.default(4000),
  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
  S3_ENDPOINT: httpUrl,
  S3_REGION: credential,
  S3_BUCKET: credential,
  S3_ACCESS_KEY_ID: credential,
  S3_SECRET_ACCESS_KEY: credential,
  JWT_ACCESS_SECRET: secret,
  JWT_REFRESH_SECRET: secret,
  SMTP_HOST: credential,
  SMTP_PORT: port,
  SMTP_FROM: z.email(),
  SMTP_USER: z.string().optional(),
  SMTP_PASSWORD: z.string().optional(),
  WORKER_CONCURRENCY: z.coerce.number().int().positive(),
  LOG_LEVEL: z
    .enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent'])
    .default('info'),
});

const parsed = schema.safeParse(process.env);
if (!parsed.success) {
  const fields = parsed.error.issues
    .map((issue) => issue.path.join('.'))
    .join(', ');
  throw new Error(`Invalid API environment variables: ${fields}`);
}

export const env = parsed.data;
