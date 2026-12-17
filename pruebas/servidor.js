// node servidor.js  -> http://localhost:4321 (solo en este ordenador, con las mismas cabeceras que en producción)
const http = require('http'), fs = require('fs'), path = require('path');
const R = path.join(__dirname, '../web');
const T = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const cab = fs.readFileSync(path.join(R, '_headers'), 'utf8').split('\n').slice(1).filter((l) => l.includes(':')).map((l) => { const i = l.indexOf(':'); return [l.slice(0, i).trim(), l.slice(i + 1).trim()]; }).filter(([k]) => !/^Strict/.test(k));
http.createServer((q, s) => {
  const u = new URL(q.url, 'http://x').pathname, f = path.normalize(path.join(R, decodeURIComponent(u === '/' ? '/index.html' : u)));
  if (!f.startsWith(R + path.sep) || !T[path.extname(f)] || !fs.existsSync(f)) { s.writeHead(404); return s.end(); }
  for (const [k, v] of cab) s.setHeader(k, v);
  s.setHeader('Content-Type', T[path.extname(f)]);
  s.end(fs.readFileSync(f));
}).listen(4321, '127.0.0.1', () => console.log('http://localhost:4321'));
