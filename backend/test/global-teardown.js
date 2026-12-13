const { rmSync } = require('fs');

module.exports = async () => {
  const state = globalThis.__RADAR_PG__;
  if (!state) return;
  await state.pg.stop();
  rmSync(state.databaseDir, { recursive: true, force: true });
};
