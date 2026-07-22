/**
 * Server entrypoint. Config is validated before the server starts — the process must not boot with
 * missing required configuration (.agent/rules/architecture.md).
 */

import { createApp } from './app';
import { loadConfig } from './config/env';
import { logger } from './utils/logger';

function start(): void {
  const config = loadConfig();
  const app = createApp();

  const port = config.PORT ?? config.API_PORT;
  app.listen(port, () => {
    logger.info({ event: 'server_started', port, env: config.NODE_ENV });
  });
}

start();
