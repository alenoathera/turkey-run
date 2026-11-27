// The Great Gobble Escape — local static development server (Node 22 stdlib only)
// Serves game/ on http://localhost:8080 with proper MIME types for browser play-testing.

import { createReadStream, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = resolve(fileURLToPath(new URL('./game', import.meta.url)));
const cliArgs = process.argv.slice(2);
const portFlagIndex = cliArgs.indexOf('--port');
const specifiedPort = portFlagIndex === -1 ? 8080 : Number(cliArgs[portFlagIndex + 1]);
const port = Number.isInteger(specifiedPort) && specifiedPort > 0 && specifiedPort < 65536 ? specifiedPort : 8080;

const MIME_MAP: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.wav': 'audio/wav',
  '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg',
  '.txt': 'text/plain; charset=utf-8',
};

const server = createServer((req, res) => {
  const reqUrl = new URL(req.url ?? '/', 'http://localhost');
  let decodedPath: string;
  try {
    decodedPath = decodeURIComponent(reqUrl.pathname);
  } catch {
    res.writeHead(400).end('Bad Request');
    return;
  }

  if (decodedPath.endsWith('/')) {
    decodedPath += 'index.html';
  }

  const targetFile = resolve(join(rootDir, normalize(decodedPath)));
  if (targetFile !== rootDir && !targetFile.startsWith(rootDir + sep)) {
    res.writeHead(403).end('Forbidden');
    return;
  }

  let fileSize: number;
  try {
    const stats = statSync(targetFile);
    if (!stats.isFile()) throw new Error('Not a file');
    fileSize = stats.size;
  } catch {
    res.writeHead(404).end('Not Found');
    return;
  }

  const mime = MIME_MAP[extname(targetFile).toLowerCase()] ?? 'application/octet-stream';
  res.writeHead(200, {
    'content-type': mime,
    'content-length': fileSize,
    'cache-control': 'no-store',
  });
  createReadStream(targetFile).pipe(res);
});

server.listen(port, '127.0.0.1', () => {
  console.log(`The Great Gobble Escape server running at http://localhost:${port}`);
});
