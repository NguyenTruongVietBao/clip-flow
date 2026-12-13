import { z } from 'zod';

const httpUrl = z.url({ protocol: /^https?$/ });
const schema = z.object({ WEB_URL: httpUrl, API_URL: httpUrl });

export function readWebEnv() {
  const parsed = schema.safeParse(process.env);
  if (!parsed.success) {
    const fields = parsed.error.issues
      .map((issue) => issue.path.join('.'))
      .join(', ');
    throw new Error(`Invalid web environment variables: ${fields}`);
  }
  return parsed.data;
}
