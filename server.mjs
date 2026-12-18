// Azora Solutions — Local Development & Preview Server
// Serves static website files, 301 SEO redirects, and live API endpoints
import 'dotenv/config';
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import handler from './netlify/functions/send-lead-email.mjs';
import chatHandler from './netlify/functions/chat.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = process.env.PORT || 3000;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.webmanifest': 'application/manifest+json',
  '.xml': 'application/xml',
  '.txt': 'text/plain; charset=utf-8'
};

// Source, config and docs that must never be served as static files
const BLOCKED_DIRS = new Set(['netlify', 'supabase', 'node_modules', 'api']);
const BLOCKED_FILES = new Set([
  'package.json', 'package-lock.json', 'vercel.json', '_redirects',
  'README.txt', 'README_ADMIN.txt', 'README_DASHBOARD.txt', 'TITAN_NETLIFY_SETUP.txt'
]);

const REDIRECTS_301 = {
  '/hardware': '/services',
  '/hardware/': '/services',
  '/hardware.html': '/services',
  '/plans-services': '/plans',
  '/plans-services/': '/plans',
  '/plans-services.html': '/plans',
  '/quote': '/get-a-quote',
  '/quote/': '/get-a-quote',
  '/quote.html': '/get-a-quote',
  '/services/': '/services',
  '/plans/': '/plans',
  '/about/': '/about',
  '/client-success/': '/client-success',
  '/get-a-quote/': '/get-a-quote',
  '/morrisville-nc/': '/morrisville-nc',
  '/resources/': '/resources'
};

const server = http.createServer(async (req, res) => {
  const reqUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = decodeURIComponent(reqUrl.pathname);

  // 0. 301 Permanent Redirects (preserving query strings)
  if (REDIRECTS_301[pathname]) {
    const dest = REDIRECTS_301[pathname] + (reqUrl.search || '');
    res.statusCode = 301;
    res.setHeader('Location', dest);
    res.end();
    return;
  }

  // 1. API Endpoints
  if (pathname === '/api/chat' || pathname === '/.netlify/functions/chat') {
    try {
      const chunks = [];
      for await (const chunk of req) chunks.push(chunk);
      const bodyBuffer = Buffer.concat(chunks);
      const bodyText = bodyBuffer.toString('utf-8');

      const webReq = new Request(`http://${req.headers.host || 'localhost'}${pathname}`, {
        method: req.method,
        headers: req.headers,
        body: req.method !== 'GET' && req.method !== 'HEAD' && bodyText ? bodyText : undefined
      });

      const webRes = await chatHandler(webReq);
      res.statusCode = webRes.status;
      webRes.headers.forEach((val, key) => res.setHeader(key, val));

      const contentType = webRes.headers.get('content-type') || '';
      if (contentType.includes('text/event-stream') && webRes.body) {
        const reader = webRes.body.getReader();
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          res.write(value);
        }
        res.end();
        return;
      }

      const text = await webRes.text();
      res.end(text);
      return;
    } catch (err) {
      console.error('Chat API Error:', err);
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ ok: false, error: err.message }));
      return;
    }
  }

  if (pathname === '/api/lead' || pathname === '/.netlify/functions/send-lead-email') {
    try {
      const chunks = [];
      for await (const chunk of req) chunks.push(chunk);
      const bodyBuffer = Buffer.concat(chunks);
      const bodyText = bodyBuffer.toString('utf-8');

      const webReq = new Request(`http://${req.headers.host || 'localhost'}${pathname}`, {
        method: req.method,
        headers: req.headers,
        body: req.method !== 'GET' && req.method !== 'HEAD' && bodyText ? bodyText : undefined
      });

      const webRes = await handler(webReq);
      res.statusCode = webRes.status;
      webRes.headers.forEach((val, key) => res.setHeader(key, val));
      const json = await webRes.json().catch(() => ({}));
      res.end(JSON.stringify(json));
      return;
    } catch (err) {
      console.error('API Error:', err);
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ ok: false, error: err.message }));
      return;
    }
  }

  // 2. Static File Resolution
  const cleanName = pathname.replace(/^\/+|\/+$/g, '');
  let filePath = path.join(__dirname, pathname === '/' ? 'index.html' : pathname);

  // Never serve files outside the site root, dotfiles (.env, .git), or source/config files.
  const relPath = path.relative(__dirname, filePath);
  const firstSegment = relPath.split(path.sep)[0];
  const isOutsideRoot = relPath.startsWith('..') || path.isAbsolute(relPath);
  const isPublicConfig = relPath === path.join('supabase', 'config.js');
  const isBlocked = !isPublicConfig && (isOutsideRoot ||
    relPath.split(path.sep).some(seg => seg.startsWith('.')) ||
    BLOCKED_DIRS.has(firstSegment) ||
    BLOCKED_FILES.has(relPath) ||
    /\.(mjs|sql|toml)$/i.test(relPath));
  if (isBlocked) {
    filePath = path.join(__dirname, '__blocked__');
  }

  if (cleanName && fs.existsSync(path.join(__dirname, cleanName + '.html'))) {
    filePath = path.join(__dirname, cleanName + '.html');
  } else if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
    filePath = path.join(filePath, 'index.html');
  } else if (!fs.existsSync(filePath) && !path.extname(filePath)) {
    if (fs.existsSync(filePath + '.html')) {
      filePath = filePath + '.html';
    } else if (fs.existsSync(path.join(filePath, 'index.html'))) {
      filePath = path.join(filePath, 'index.html');
    }
  }

  if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    res.statusCode = 200;
    res.setHeader('Content-Type', contentType);
    fs.createReadStream(filePath).pipe(res);
    return;
  }

  // 404 Handler
  const notFoundPath = path.join(__dirname, '404.html');
  res.statusCode = 404;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  if (fs.existsSync(notFoundPath)) {
    fs.createReadStream(notFoundPath).pipe(res);
  } else {
    res.end('<h1>404 Not Found</h1>');
  }
});

server.listen(PORT, () => {
  console.log(`\n======================================================`);
  console.log(`  Azora Solutions Local Server is running!`);
  console.log(`  Website URL:   http://localhost:${PORT}`);
  console.log(`  Quote Form:    http://localhost:${PORT}/get-a-quote`);
  console.log(`  API Endpoint:  http://localhost:${PORT}/api/lead`);
  console.log(`======================================================\n`);
});
