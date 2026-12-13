import { z } from 'zod';

const checkStatus = z.enum(['ok', 'error']);

export const healthReportSchema = z
  .object({
    status: z.enum(['ok', 'degraded']),
    db: checkStatus,
    s3: checkStatus,
  })
  .refine(
    ({ status, db, s3 }) => (status === 'ok') === (db === 'ok' && s3 === 'ok'),
  );

export type HealthReport = z.infer<typeof healthReportSchema>;
