import {
  Controller,
  Get,
  Header,
  Inject,
  ServiceUnavailableException,
} from '@nestjs/common';
import {
  ApiOkResponse,
  ApiServiceUnavailableResponse,
  ApiTags,
} from '@nestjs/swagger';
import { HealthService } from './health.service.js';

@ApiTags('Health')
@Controller('health')
export class HealthController {
  constructor(@Inject(HealthService) private readonly health: HealthService) {}

  @Get()
  @Header('Cache-Control', 'no-store')
  @ApiOkResponse({
    description: 'Database and S3 bucket are reachable',
    schema: { example: { status: 'ok', db: 'ok', s3: 'ok' } },
  })
  @ApiServiceUnavailableResponse({
    description: 'Database or S3 bucket is unavailable',
    schema: {
      example: {
        error: {
          code: 'HEALTH_UNAVAILABLE',
          message: 'At least one dependency is unavailable',
          details: { status: 'degraded', db: 'error', s3: 'ok' },
        },
      },
    },
  })
  async check() {
    const health = await this.health.check();
    if (health.status === 'degraded') {
      throw new ServiceUnavailableException({
        code: 'HEALTH_UNAVAILABLE',
        message: 'At least one dependency is unavailable',
        details: health,
      });
    }
    return health;
  }
}
