import { createReadStream } from 'node:fs';
import { access, stat } from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(scriptDir, '..');
const sourceDir = path.join(projectRoot, 'src');
const host = '127.0.0.1';
const preferredPort = 3000;

const contentTypes = new Map([
  ['.html', 'text/html; charset=utf-8'],
  ['.css', 'text/css; charset=utf-8'],
  ['.js', 'text/javascript; charset=utf-8'],
  ['.json', 'application/json; charset=utf-8'],
  ['.svg', 'image/svg+xml'],
  ['.png', 'image/png'],
  ['.jpg', 'image/jpeg'],
  ['.jpeg', 'image/jpeg'],
  ['.webp', 'image/webp'],
  ['.ico', 'image/x-icon'],
]);

await access(sourceDir);

const createServer = () => http.createServer(async (request, response) => {
  try {
    const requestUrl = new URL(request.url ?? '/', `http://${host}`);
    const pathname = decodeURIComponent(requestUrl.pathname);
    const relativePath = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
    const filePath = path.resolve(sourceDir, relativePath);

    if (!filePath.startsWith(sourceDir)) {
      response.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
      response.end('Forbidden');
      return;
    }

    const fileInfo = await stat(filePath);

    if (!fileInfo.isFile()) {
      response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      response.end('Not found');
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    response.writeHead(200, {
      'Content-Type': contentTypes.get(ext) ?? 'application/octet-stream',
      'Cache-Control': 'no-store',
    });

    createReadStream(filePath).pipe(response);
  } catch (error) {
    const statusCode = error?.code === 'ENOENT' ? 404 : 500;
    response.writeHead(statusCode, { 'Content-Type': 'text/plain; charset=utf-8' });
    response.end(statusCode === 404 ? 'Not found' : 'Internal server error');
  }
});

const server = createServer();

const startServer = (port) =>
  new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, host, () => {
      server.removeListener('error', reject);
      resolve();
    });
  });

let activePort = preferredPort;

try {
  await startServer(preferredPort);
} catch (error) {
  if (error?.code !== 'EADDRINUSE') {
    throw error;
  }

  server.removeAllListeners('error');
  await startServer(0);
  activePort = server.address().port;
}

console.log(`Dev server running at http://${host}:${activePort}`);
console.log('Serving files from src/');
console.log('Press Ctrl+C to stop.');

const shutdown = () => {
  server.close(() => process.exit(0));
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
