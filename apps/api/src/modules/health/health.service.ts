import { Inject, Injectable } from '@nestjs/common';
import { HealthRepository } from './health.repository.js';

type CheckStatus = 'ok' | 'error';

@Injectable()
export class HealthService {
  constructor(
    @Inject(HealthRepository) private readonly repository: HealthRepository,
  ) {}

  async check() {
    const [database, storage] = await Promise.allSettled([
      this.repository.checkDatabase(),
      this.repository.checkStorage(),
    ]);

    const db: CheckStatus = database.status === 'fulfilled' ? 'ok' : 'error';
    const s3: CheckStatus = storage.status === 'fulfilled' ? 'ok' : 'error';
    const status = db === 'ok' && s3 === 'ok' ? 'ok' : 'degraded';
    return { status, db, s3 };
  }
}
