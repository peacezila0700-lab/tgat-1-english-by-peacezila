'use strict';

const path = require('path');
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

app.use(
  express.static(ROOT, {
    dotfiles: 'ignore',
    index: 'index.html',
  })
);

app.listen(PORT, HOST, () => {
  console.log(`TGAT1 English Studio listening on http://${HOST}:${PORT}`);
});
