import { describe, expect, it } from 'vitest';
import { healthReportSchema } from './health.js';

describe('healthReportSchema', () => {
  it.each([
    { status: 'ok', db: 'ok', s3: 'ok' },
    { status: 'degraded', db: 'error', s3: 'ok' },
    { status: 'degraded', db: 'ok', s3: 'error' },
    { status: 'degraded', db: 'error', s3: 'error' },
  ])('accepts $status when DB is $db and S3 is $s3', (report) => {
    expect(healthReportSchema.parse(report)).toEqual(report);
  });

  it.each([
    { status: 'ok', db: 'error', s3: 'ok' },
    { status: 'degraded', db: 'ok', s3: 'ok' },
    { status: 'ok', db: 'ok' },
  ])('rejects inconsistent or incomplete reports', (report) => {
    expect(healthReportSchema.safeParse(report).success).toBe(false);
  });
});
