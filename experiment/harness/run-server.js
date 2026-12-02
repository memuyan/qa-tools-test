const path = require('path');
const { createBase } = require('../base/server-factory.js');

const featureDir = process.argv[2];
const variant = process.argv[3] || 'correct';
if (!featureDir) { console.error('usage: run-server.js <feature-dir> <variant>'); process.exit(1); }
const absDir = path.resolve(__dirname, '..', featureDir);
const apply = require(path.join(absDir, `${variant}.js`));

(async () => {
  const basePublic = path.join(__dirname, '..', 'base', 'public');
  const srv = createBase({ port: 3100, publicDir: basePublic });
  apply(srv);
  await srv.listen();
})();
