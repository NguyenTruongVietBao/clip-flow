import type { ArgumentsHost, ExceptionFilter } from '@nestjs/common';
import { Catch, HttpException, HttpStatus } from '@nestjs/common';
import type { FastifyReply } from 'fastify';
import { logger } from '../../logger.js';

@Catch()
export class HttpErrorFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const reply = host.switchToHttp().getResponse<FastifyReply>();

    if (!(exception instanceof HttpException)) {
      logger.error({ requestId: reply.request.id }, 'Unhandled API error');
      return reply.status(500).send({
        error: {
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Internal server error',
        },
      });
    }

    const status = exception.getStatus();
    const response = exception.getResponse();
    const payload =
      typeof response === 'string' ? { message: response } : response;
    const code =
      'code' in payload && typeof payload.code === 'string'
        ? payload.code
        : (HttpStatus[status] ?? 'HTTP_ERROR');
    const message =
      'message' in payload && typeof payload.message === 'string'
        ? payload.message
        : exception.message;
    const details =
      'details' in payload
        ? payload.details
        : 'message' in payload && Array.isArray(payload.message)
          ? payload.message
          : undefined;

    return reply.status(status).send({ error: { code, message, details } });
  }
}
