// Local preview with the same extensionless URLs as production.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.xml': 'application/xml', '.txt': 'text/plain' };
const port = Number(process.env.PORT) || 4173;

createServer(async (request, response) => {
  const path = normalize(decodeURIComponent(new URL(request.url, 'http://localhost').pathname)).replace(/^([.\\/])+/, '');
  for (const candidate of [path, `${path}.html`, 'index.html'].slice(0, path ? 2 : 3)) {
    try {
      const body = await readFile(join('dist', candidate));
      const type = TYPES[extname(candidate)] ?? 'application/octet-stream';
      const range = /bytes=(\d+)-(\d*)/.exec(request.headers.range ?? '');
      if (range) {
        const start = Number(range[1]), end = range[2] ? Number(range[2]) : body.length - 1;
        response.writeHead(206, { 'content-type': type, 'accept-ranges': 'bytes', 'content-range': `bytes ${start}-${end}/${body.length}` });
        return response.end(body.subarray(start, end + 1));
      }
      response.writeHead(200, { 'content-type': type.startsWith('text') ? `${type}; charset=utf-8` : type });
      return response.end(body);
    } catch { continue; }
  }
  response.writeHead(404, { 'content-type': 'text/html; charset=utf-8' });
  response.end(await readFile('dist/404.html'));
}).listen(port, '127.0.0.1', () => console.log(`http://localhost:${port}`));
