import { type HealthReport, healthReportSchema } from '@clipflow/shared';
import { z } from 'zod';
import { readWebEnv } from '@/env';

const degraded = z.object({
  error: z.object({
    code: z.literal('HEALTH_UNAVAILABLE'),
    details: healthReportSchema,
  }),
});

export async function fetchHealth(): Promise<HealthReport | undefined> {
  const url = new URL('/api/v1/health', readWebEnv().API_URL);
  try {
    const response = await fetch(url, {
      cache: 'no-store',
      signal: AbortSignal.timeout(3_000),
    });
    if (response.ok)
      return healthReportSchema.safeParse(await response.json()).data;
    if (response.status === 503) {
      return degraded.safeParse(await response.json()).data?.error.details;
    }
  } catch {
    return undefined;
  }
}
