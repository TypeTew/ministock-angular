'use strict';

// Node 17+ (OpenSSL 3) removed the MD4 hash, but webpack 4, babel-loader,
// terser-webpack-plugin and copy-webpack-plugin still call
// crypto.createHash('md4'). Redirect MD4 to SHA-256 so any Node version works.
const crypto = require('crypto');

if (!crypto.createHash.__md4Fallback) {
  const originalCreateHash = crypto.createHash;

  const createHash = function createHash(algorithm, options) {
    if (typeof algorithm === 'string' && algorithm.toLowerCase() === 'md4') {
      algorithm = 'sha256';
    }
    return originalCreateHash.call(this, algorithm, options);
  };

  createHash.__md4Fallback = true;
  crypto.createHash = createHash;
}
