// node servidor.js -> portada en http://localhost:4321 y lector del ZIP en http://localhost:4322
// Solo en este ordenador y con las mismas cabeceras que en producción.
const http = require('http'), fs = require('fs'), path = require('path');
const A = path.join(__dirname, '..');
// La portada usa los mismos estilos, letras e iconos que el lector.
for (const f of ['estilo.css', 'icono.svg', 'polilla.svg', 'fonts']) fs.cpSync(path.join(A, 'lector', f), path.join(A, 'portada', f), { recursive: true });
const T = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.png': 'image/png', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml' };
for (const [carpeta, puerto] of [['portada', 4321], ['lector', 4322]]) {
  const R = path.join(A, carpeta);
  const cab = fs.readFileSync(path.join(R, '_headers'), 'utf8').split('\n').slice(1).filter((l) => l.includes(':')).map((l) => { const i = l.indexOf(':'); return [l.slice(0, i).trim(), l.slice(i + 1).trim()]; }).filter(([k]) => !/^Strict/.test(k));
  http.createServer((q, s) => {
    const u = new URL(q.url, 'http://x').pathname, f = path.normalize(path.join(R, decodeURIComponent(u === '/' ? '/index.html' : u)));
    if (!f.startsWith(R + path.sep) || !T[path.extname(f)] || !fs.existsSync(f)) { s.writeHead(404); return s.end(); }
    for (const [k, v] of cab) s.setHeader(k, v);
    s.setHeader('Content-Type', T[path.extname(f)]);
    s.end(fs.readFileSync(f));
  }).listen(puerto, '127.0.0.1', () => console.log(carpeta, 'http://localhost:' + puerto));
}
