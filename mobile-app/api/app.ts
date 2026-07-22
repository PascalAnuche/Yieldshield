/**
 * Express app assembly. Security middleware first; the webhook route is mounted with a raw-body
 * parser before JSON parsing so signatures can be verified (.agent/rules/security.md,
 * payment-integration/SKILL.md). CORS uses an explicit allowlist — never wildcard in production.
 */

import cors from 'cors';
import express, { type Express, type NextFunction, type Request, type Response } from 'express';
import helmet from 'helmet';

import { loadConfig } from './config/env';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import { requestLogger } from './middleware/requestLogger';
import apiRouter from './routes';
import webhooksRouter from './routes/webhooks/webhooks.route';

export function createApp(): Express {
  const config = loadConfig();
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: config.CORS_ALLOWED_ORIGINS,
      credentials: true,
    })
  );
  app.use(requestLogger);

  app.get('/health', (_req: Request, res: Response) => {
    res.status(200).json({ success: true, data: { status: 'ok' } });
  });

  // Webhooks need the raw body for signature verification — mount before express.json().
  app.use(
    '/api/v1/webhooks',
    express.raw({ type: '*/*' }),
    (req: Request, _res: Response, next: NextFunction) => {
      if (Buffer.isBuffer(req.body)) req.rawBody = req.body;
      next();
    },
    webhooksRouter
  );

  app.use(express.json({ limit: '1mb' }));
  app.use('/api/v1', apiRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
