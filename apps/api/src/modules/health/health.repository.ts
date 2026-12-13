import { HeadBucketCommand, S3Client } from '@aws-sdk/client-s3';
import type { OnApplicationShutdown } from '@nestjs/common';
import { Injectable } from '@nestjs/common';
import { Pool } from 'pg';
import { env } from '../../env.js';
import { logger } from '../../logger.js';

@Injectable()
export class HealthRepository implements OnApplicationShutdown {
  private readonly database = new Pool({
    connectionString: env.DATABASE_URL,
    connectionTimeoutMillis: 2_000,
    query_timeout: 2_000,
    max: 2,
  }).on('error', () => logger.warn('Idle PostgreSQL connection failed'));

  private readonly storage = new S3Client({
    endpoint: env.S3_ENDPOINT,
    region: env.S3_REGION,
    credentials: {
      accessKeyId: env.S3_ACCESS_KEY_ID,
      secretAccessKey: env.S3_SECRET_ACCESS_KEY,
    },
    forcePathStyle: true,
    maxAttempts: 1,
  });

  async checkDatabase() {
    await this.database.query('SELECT 1');
  }

  async checkStorage() {
    await this.storage.send(new HeadBucketCommand({ Bucket: env.S3_BUCKET }), {
      abortSignal: AbortSignal.timeout(2_000),
    });
  }

  async onApplicationShutdown() {
    this.storage.destroy();
    await this.database.end();
  }
}
