import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = fs.realpathSync(path.resolve(__dirname, '..'));

// Directories and files that must never be served over HTTP
const BLOCKED_TOP_SEGMENTS = new Set([
  'node_modules',
  'scripts',
  'padrao-criacao',
  'components',
  'package.json',
  'package-lock.json',
  'vercel.json',
  'agents.md',
  'documentacao.md',
  'readme.md',
]);

// Sliding-window per-IP rate limiter (brute-force / flood protection)
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 180;
const rateBuckets = new Map();

const rateCleanupTimer = setInterval(() => {
  const now = Date.now();
  for (const [ip, entry] of rateBuckets.entries()) {
    if (now > entry.resetAt) rateBuckets.delete(ip);
  }
}, RATE_LIMIT_WINDOW_MS);
rateCleanupTimer.unref();

function checkRateLimit(ip) {
  const now = Date.now();
  let bucket = rateBuckets.get(ip);
  if (!bucket || now > bucket.resetAt) {
    bucket = { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS };
    rateBuckets.set(ip, bucket);
  } else {
    bucket.count += 1;
  }
  const remaining = Math.max(0, RATE_LIMIT_MAX_REQUESTS - bucket.count);
  const retryAfterSec = Math.max(1, Math.ceil((bucket.resetAt - now) / 1000));
  return { allowed: bucket.count <= RATE_LIMIT_MAX_REQUESTS, remaining, retryAfterSec };
}

function isPathInsideRoot(candidatePath) {
  const rel = path.relative(ROOT_DIR, candidatePath);
  return rel === '' || (!rel.startsWith('..') && !path.isAbsolute(rel));
}

function isBlockedRelativePath(relPath) {
  const segments = relPath.split(path.sep).filter(Boolean);
  if (!segments.length) return false;
  // Block any dotfile/dotdir (.git, .env, .agents, .gitignore, .vercelignore, etc.)
  if (segments.some((seg) => seg.startsWith('.'))) return true;
  if (BLOCKED_TOP_SEGMENTS.has(segments[0].toLowerCase())) return true;
  return false;
}

function parseArgs(argv) {
  let port = Number(process.env.PORT) || 3000;
  // Default strictly to loopback (127.0.0.1) so the local dev server is not exposed on LAN/Wi-Fi
  let host = process.env.HOST || '127.0.0.1';

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if ((arg === '--port' || arg === '-p') && argv[i + 1]) {
      const parsed = Number(argv[++i]);
      if (Number.isInteger(parsed) && parsed > 0 && parsed <= 65535) port = parsed;
    } else if (arg.startsWith('--port=')) {
      const parsed = Number(arg.slice('--port='.length));
      if (Number.isInteger(parsed) && parsed > 0 && parsed <= 65535) port = parsed;
    } else if (arg === '--host' && argv[i + 1] && !argv[i + 1].startsWith('-')) {
      host = argv[++i];
    } else if (arg.startsWith('--host=')) {
      host = arg.slice('--host='.length);
    }
  }

  return { port, host };
}

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  'Cross-Origin-Opener-Policy': 'same-origin-allow-popups',
};

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
};

const { port: initialPort, host: configuredHost } = parseArgs(process.argv.slice(2));
const MAX_PORT_RETRIES = 20;

const server = http.createServer((req, res) => {
  const clientIp = req.socket?.remoteAddress || 'unknown';
  const rate = checkRateLimit(clientIp);

  res.setHeader('X-RateLimit-Limit', String(RATE_LIMIT_MAX_REQUESTS));
  res.setHeader('X-RateLimit-Remaining', String(rate.remaining));

  if (!rate.allowed) {
    res.writeHead(429, {
      ...SECURITY_HEADERS,
      'Content-Type': 'text/plain; charset=utf-8',
      'Retry-After': String(rate.retryAfterSec),
    });
    res.end('Too Many Requests');
    return;
  }

  // Strictly allow read-only static methods
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, {
      ...SECURITY_HEADERS,
      Allow: 'GET, HEAD',
      'Content-Type': 'text/plain; charset=utf-8',
    });
    res.end('Method Not Allowed');
    return;
  }

  const rawUrl = req.url || '/';
  if (rawUrl.length > 2048) {
    res.writeHead(414, { ...SECURITY_HEADERS, 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('URI Too Long');
    return;
  }

  const urlPath = rawUrl.split('?')[0];
  let safePath;
  try {
    safePath = decodeURIComponent(urlPath);
  } catch {
    res.writeHead(400, { ...SECURITY_HEADERS, 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Bad Request');
    return;
  }

  // Reject null bytes
  if (safePath.includes('\0')) {
    res.writeHead(400, { ...SECURITY_HEADERS, 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Bad Request');
    return;
  }

  const normalizedRel = path.normalize(safePath === '/' ? 'index.html' : safePath).replace(/^([/\\])+/, '');
  const candidatePath = path.resolve(ROOT_DIR, normalizedRel);

  if (!isPathInsideRoot(candidatePath) || isBlockedRelativePath(path.relative(ROOT_DIR, candidatePath))) {
    res.writeHead(403, { ...SECURITY_HEADERS, 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }

  fs.stat(candidatePath, (err, stats) => {
    let targetPath = candidatePath;
    if (!err && stats.isDirectory()) {
      targetPath = path.join(candidatePath, 'index.html');
    }

    // Resolve symlinks to prevent symlink escape outside ROOT_DIR
    fs.realpath(targetPath, (realErr, realPath) => {
      if (realErr) {
        res.writeHead(404, { ...SECURITY_HEADERS, 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Not Found');
        return;
      }

      const finalRel = path.relative(ROOT_DIR, realPath);
      if (!isPathInsideRoot(realPath) || isBlockedRelativePath(finalRel)) {
        res.writeHead(403, { ...SECURITY_HEADERS, 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Forbidden');
        return;
      }

      fs.readFile(realPath, (readErr, data) => {
        if (readErr) {
          res.writeHead(404, { ...SECURITY_HEADERS, 'Content-Type': 'text/plain; charset=utf-8' });
          res.end('Not Found');
          return;
        }

        const ext = path.extname(realPath).toLowerCase();
        const contentType = MIME_TYPES[ext] || 'application/octet-stream';
        res.writeHead(200, {
          ...SECURITY_HEADERS,
          'Content-Type': contentType,
          'Cache-Control': 'no-cache',
        });
        res.end(req.method === 'HEAD' ? undefined : data);
      });
    });
  });
});

// Protect against slow-header / Slowloris DoS
server.headersTimeout = 10_000;
server.requestTimeout = 15_000;
server.keepAliveTimeout = 5_000;

let currentPort = initialPort;
let retries = 0;

server.on('error', (err) => {
  if (err && err.code === 'EADDRINUSE' && retries < MAX_PORT_RETRIES) {
    retries += 1;
    currentPort += 1;
    startListening(currentPort);
    return;
  }
  console.error('[dev-server] Failed to start:', err);
  process.exit(1);
});

server.on('listening', () => {
  const addr = server.address();
  const activePort = typeof addr === 'object' && addr ? addr.port : currentPort;
  const hostDisplay = configuredHost === '127.0.0.1' ? 'localhost' : configuredHost;
  console.log(`\n  VL Tech dev server ready (loopback-secured)\n`);
  console.log(`  ➜  Local: http://${hostDisplay}:${activePort}/\n`);
});

function startListening(port) {
  server.listen(port, configuredHost);
}

function shutdown() {
  clearInterval(rateCleanupTimer);
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 500).unref();
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

startListening(currentPort);
