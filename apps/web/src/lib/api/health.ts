import { z } from 'zod';
import { readWebEnv } from '@/env';

const check = z.enum(['ok', 'error']);
const schema = z.object({
  status: z.enum(['ok', 'degraded']),
  db: check,
  s3: check,
});
const degraded = z.object({ error: z.object({ details: schema }) });

export async function fetchHealth(): Promise<
  z.infer<typeof schema> | undefined
> {
  const url = new URL('/api/v1/health', readWebEnv().API_URL);
  try {
    const response = await fetch(url, {
      cache: 'no-store',
      signal: AbortSignal.timeout(3_000),
    });
    if (response.ok) return schema.safeParse(await response.json()).data;
    if (response.status === 503) {
      return degraded.safeParse(await response.json()).data?.error.details;
    }
  } catch {
    return undefined;
  }
}
