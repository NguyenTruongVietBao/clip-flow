import { type HealthReport, healthReportSchema } from '@clipflow/shared';
import { Inject, Injectable } from '@nestjs/common';
import { HealthRepository } from './health.repository.js';

@Injectable()
export class HealthService {
  constructor(
    @Inject(HealthRepository) private readonly repository: HealthRepository,
  ) {}

  async check(): Promise<HealthReport> {
    const [database, storage] = await Promise.allSettled([
      this.repository.checkDatabase(),
      this.repository.checkStorage(),
    ]);

    const db = database.status === 'fulfilled' ? 'ok' : 'error';
    const s3 = storage.status === 'fulfilled' ? 'ok' : 'error';
    const status = db === 'ok' && s3 === 'ok' ? 'ok' : 'degraded';
    return healthReportSchema.parse({ status, db, s3 });
  }
}
