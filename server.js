'use strict';

const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');
const express = require('express');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const ROOT = __dirname;

const BLOCKED_PREFIXES = [
  '/node_modules',
  '/server.js',
  '/package.json',
  '/package-lock.json',
];

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
};

const COMP_CACHE = new Map();
const MAX_CACHE_ENTRIES = 120;

function getCompressed(absPath, enc, mtimeMs) {
  const key = absPath + '|' + enc;
  const hit = COMP_CACHE.get(key);
  if (hit && hit.mtimeMs === mtimeMs) return hit.buf;
  const raw = fs.readFileSync(absPath);
  const buf = enc === 'br'
    ? zlib.brotliCompressSync(raw, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 5 } })
    : zlib.gzipSync(raw, { level: 6 });
  if (COMP_CACHE.size >= MAX_CACHE_ENTRIES) {
    COMP_CACHE.delete(COMP_CACHE.keys().next().value);
  }
  COMP_CACHE.set(key, { mtimeMs, buf });
  return buf;
}

app.use((req, res, next) => {
  const reqPath = req.path || '';
  if (
    BLOCKED_PREFIXES.some(
      (prefix) => reqPath === prefix || reqPath.startsWith(prefix + '/')
    )
  ) {
    return res.status(404).end();
  }
  return next();
});

/* On-the-fly Brotli/Gzip compression for text/JS/CSS/JSON assets (cuts Android Tablet transfer ~75%) */
app.use((req, res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return next();
  const ae = String(req.headers['accept-encoding'] || '');
  const enc = /\bbr\b/.test(ae) ? 'br' : (/\bgzip\b/.test(ae) ? 'gzip' : '');
  if (!enc) return next();

  let rel = req.path === '/' ? '/index.html' : req.path;
  try { rel = decodeURIComponent(rel); } catch (_) { return next(); }
  const ext = path.extname(rel).toLowerCase();
  if (!MIME[ext]) return next();

  const absPath = path.resolve(ROOT, '.' + rel);
  if (!absPath.startsWith(ROOT + path.sep) || path.basename(absPath).startsWith('.')) return next();

  let st;
  try { st = fs.statSync(absPath); } catch (_) { return next(); }
  if (!st.isFile() || st.size < 1024) return next();

  try {
    const buf = getCompressed(absPath, enc, st.mtimeMs);
    const etag = 'W/"' + st.size.toString(36) + '-' + Math.floor(st.mtimeMs).toString(36) + '-' + enc + '"';
    res.setHeader('Content-Type', MIME[ext]);
    res.setHeader('Content-Encoding', enc);
    res.setHeader('Vary', 'Accept-Encoding');
    res.setHeader('ETag', etag);
    const noCache = ext === '.html' || path.basename(absPath) === 'sw.js';
    res.setHeader('Cache-Control', noCache ? 'no-cache' : 'public, max-age=3600');
    if (req.headers['if-none-match'] === etag) return res.status(304).end();
    res.setHeader('Content-Length', buf.length);
    return req.method === 'HEAD' ? res.status(200).end() : res.status(200).send(buf);
  } catch (_) {
    return next();
  }
});

app.use(
  express.static(ROOT, {
    dotfiles: 'ignore',
    index: 'index.html',
    setHeaders(res, filePath) {
      if (/\.(?:woff2|webp|png|wav)$/i.test(filePath)) {
        res.setHeader('Cache-Control', 'public, max-age=86400');
      }
    },
  })
);

app.listen(PORT, HOST, () => {
  console.log(`TGAT1 English Studio listening on http://${HOST}:${PORT}`);
});
