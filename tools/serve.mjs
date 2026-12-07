// Preview the site the way GitHub Pages serves it:  npm start
// Read-only, this machine only (127.0.0.1). The port is picked by the system unless PORT is set,
// and the address is printed when it starts.
//  - /dir serves /dir/ (via a redirect), /page serves /page.html, like GitHub Pages
//  - anything missing gets 404.html with a 404 status, like GitHub Pages
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.xml': 'application/xml; charset=utf-8', '.txt': 'text/plain; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
};

function inside(file) {
  const rel = path.relative(ROOT, file);
  return rel && !rel.startsWith('..') && !path.isAbsolute(rel) && !rel.split(path.sep).some((part) => part.startsWith('.'));
}

function isFile(file) {
  try { return fs.statSync(file).isFile(); } catch { return false; }
}

function send(res, status, file) {
  res.writeHead(status, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' });
  res.end(fs.readFileSync(file));
}

const server = http.createServer((req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); res.end(); return; }
  let pathname;
  try { pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); } catch { pathname = '/'; }
  const file = path.join(ROOT, pathname);
  const notFound = () => send(res, 404, path.join(ROOT, '404.html'));
  if (!inside(file) && pathname !== '/') return notFound();
  if (pathname.endsWith('/')) {
    const index = path.join(file, 'index.html');
    return isFile(index) ? send(res, 200, index) : notFound();
  }
  if (isFile(file)) return send(res, 200, file);
  if (isFile(path.join(file, 'index.html'))) {
    const query = new URL(req.url, 'http://localhost').search;
    res.writeHead(301, { location: `${pathname}/${query}` });
    res.end();
    return;
  }
  if (isFile(`${file}.html`)) return send(res, 200, `${file}.html`);
  return notFound();
});

const port = Number(process.env.PORT || 0);
if (port >= 4173 && port <= 4204) throw new Error('Ports 4173-4204 are kept for other local apps. Pick another PORT, or leave it unset.');
server.listen(port, '127.0.0.1', () => {
  console.log(`Previewing jsspec.uk at http://127.0.0.1:${server.address().port}/  (Ctrl+C stops it)`);
});
