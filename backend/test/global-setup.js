// Starts a real PostgreSQL instance for the e2e suite (no Docker needed).
// embedded-postgres is ESM-only, so it is loaded here, outside Jest's CommonJS sandbox.
const { mkdtempSync } = require('fs');
const { tmpdir } = require('os');
const { join } = require('path');

const PORT = 54329;

module.exports = async () => {
  const { default: EmbeddedPostgres } = await import('embedded-postgres');
  const databaseDir = mkdtempSync(join(tmpdir(), 'radar-pg-'));
  const pg = new EmbeddedPostgres({
    databaseDir,
    user: 'radar',
    password: 'radar',
    port: PORT,
    persistent: false,
    onLog: () => undefined,
    onError: () => undefined,
  });
  await pg.initialise();
  await pg.start();
  await pg.createDatabase('radar');
  process.env.DATABASE_URL = `postgres://radar:radar@localhost:${PORT}/radar`;
  globalThis.__RADAR_PG__ = { pg, databaseDir };
};
