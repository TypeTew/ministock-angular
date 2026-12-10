'use strict';

// Loads the MD4 -> SHA-256 shim before the Angular CLI (and therefore webpack)
// is required. This covers every way of starting the CLI:
//   - npm start / npx ng  (local bin, via lib/init.js)
//   - bare `ng`           (a global CLI loads the local @angular/cli in-process)
// The patch is idempotent and is (re)applied automatically by `npm install`
// through the "postinstall" script.
const fs = require('fs');
const path = require('path');

const marker = "require('../../../../../scripts/crypto-md4-shim');";
const cliIndex = path.join(
  __dirname,
  '..',
  'node_modules',
  '@angular',
  'cli',
  'lib',
  'cli',
  'index.js',
);

if (!fs.existsSync(cliIndex)) {
  console.warn('[patch-md4] Angular CLI entry not found, skipping:', cliIndex);
  process.exit(0);
}

const source = fs.readFileSync(cliIndex, 'utf8');
const withoutOldShim = source.replace(
  /^require\([^)]*scripts\/crypto-md4-shim[^)]*\);\r?\n/,
  '',
);

if (source.startsWith(marker)) {
  console.log('[patch-md4] already patched');
  process.exit(0);
}

fs.writeFileSync(cliIndex, `${marker}\n${withoutOldShim}`);
console.log('[patch-md4] patched', path.relative(process.cwd(), cliIndex));
