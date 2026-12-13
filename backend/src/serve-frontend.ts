import { INestApplication } from '@nestjs/common';
import express, { NextFunction, Request, Response } from 'express';
import { join, resolve } from 'path';

/**
 * Optional single-container mode: the same Node process serves the built Angular
 * app and the API. The API stays under /api (like the dev proxy and the nginx
 * config), so the frontend code does not change between environments.
 */
export function serveFrontend(app: INestApplication, staticDir: string): void {
  const dir = resolve(staticDir);
  const server = app.getHttpAdapter().getInstance() as express.Express;

  // /api/skills -> /skills, and remember that this was an API call.
  server.use((req: Request, _res: Response, next: NextFunction) => {
    if (req.url === '/api' || req.url.startsWith('/api/')) {
      flags(req).viaApi = true;
      req.url = req.url.slice(4) || '/';
    }
    next();
  });

  server.use(express.static(dir));

  // SPA fallback: any browser navigation that is not an API call gets index.html.
  server.use((req: Request, res: Response, next: NextFunction) => {
    const isApi = flags(req).viaApi === true;
    if (isApi || req.method !== 'GET' || req.path.startsWith('/docs') || /\.[a-z0-9]+$/i.test(req.path) || !req.accepts('html')) return next();
    res.sendFile(join(dir, 'index.html'));
  });
}

function flags(req: Request): { viaApi?: boolean } {
  return req as unknown as { viaApi?: boolean };
}
