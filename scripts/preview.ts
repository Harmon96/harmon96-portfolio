import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { normalizeBase } from '../src/lib/routes';

// Serve the actual static output, including real 404s, rather than SPA fallbacks.
const root = resolve('dist');
const { base: builtBase } = JSON.parse(
  await readFile(resolve(root, '.build-info.json'), 'utf8'),
) as { base: string };
const base = normalizeBase(builtBase);
const portFlag = process.argv.indexOf('--port');
const port = portFlag >= 0 ? Number(process.argv[portFlag + 1]) : 4173;
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Invalid preview port.');
const mime: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.mp4': 'video/mp4',
  '.woff2': 'font/woff2',
};

createServer(async (request, response) => {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405).end();
    return;
  }
  try {
    const url = new URL(request.url ?? '/', 'http://localhost');
    const pathname = decodeURIComponent(url.pathname);
    if (base !== '/' && pathname === base.slice(0, -1)) {
      response.writeHead(308, { Location: `${base}${url.search}` }).end();
      return;
    }
    if (!pathname.startsWith(base)) throw new Error('Missing route');
    let file = resolve(root, pathname.slice(base.length));
    if (file !== root && !file.startsWith(root + sep)) throw new Error('Invalid path');
    if ((await stat(file)).isDirectory()) {
      if (!pathname.endsWith('/')) {
        response.writeHead(308, { Location: `${url.pathname}/${url.search}` }).end();
        return;
      }
      file = resolve(file, 'index.html');
    }
    const data = await readFile(file);
    const extension = extname(file);
    const headers: Record<string, string | number> = {
      'Content-Type': mime[extension] ?? 'application/octet-stream',
      'Cache-Control': 'no-cache',
      'Content-Length': data.length,
    };
    if (extension === '.mp4') {
      // WebKit probes media with a two-byte request before starting playback.
      headers['Accept-Ranges'] = 'bytes';
      const range = /^bytes=(\d*)-(\d*)$/i.exec(request.headers.range ?? '');
      if (request.method === 'GET' && range && (range[1] || range[2])) {
        const start = range[1] ? Number(range[1]) : Math.max(0, data.length - Number(range[2]));
        const end = range[1] && range[2] ? Math.min(Number(range[2]), data.length - 1) : data.length - 1;
        if (start > end) {
          response.writeHead(416, { 'Content-Range': `bytes */${data.length}`, 'Content-Length': 0 }).end();
          return;
        }
        headers['Content-Range'] = `bytes ${start}-${end}/${data.length}`;
        headers['Content-Length'] = end - start + 1;
        response.writeHead(206, headers).end(data.subarray(start, end + 1));
        return;
      }
    }
    response.writeHead(200, headers);
    response.end(request.method === 'HEAD' ? undefined : data);
  } catch {
    const page = await readFile(resolve(root, '404.html'));
    response.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
    response.end(request.method === 'HEAD' ? undefined : page);
  }
}).listen(port, '127.0.0.1', () =>
  console.log(`Portfolio preview: http://127.0.0.1:${port}${base}`),
);
