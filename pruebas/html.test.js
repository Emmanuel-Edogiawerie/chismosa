// node html.test.js  -> el ZIP en HTML da lo mismo que el ZIP en JSON
const path = require('path'), assert = require('assert'), fs = require('fs');
for (const f of ['zip', 'html', 'analiza']) require(path.join(__dirname, '../lector/js', f + '.js'));
const lee = (n) => EV.lee([new Blob([fs.readFileSync(path.join(__dirname, n))])], () => {});

(async () => {
  const f = EVHtml.fecha, d = (s) => new Date(f(s)).toISOString().slice(0, 16);
  // Fechas en varios idiomas y formatos (hora local)
  const ok = (s, y, mo, da, h, mi) => assert.strictEqual(f(s), new Date(y, mo, da, h, mi).getTime(), s);
  ok('May 10, 2026 7:13 pm', 2026, 4, 10, 19, 13);
  ok('Dec 01, 2026 12:05 am', 2026, 11, 1, 0, 5);
  ok('10 may 2026, 19:13', 2026, 4, 10, 19, 13);
  ok('mar, 3 de mar. de 2026 7:13 p. m.', 2026, 2, 3, 19, 13);
  ok('mié, 9 de sept. de 2026 12:30 p. m.', 2026, 8, 9, 12, 30);
  ok('10/05/2026 19:13', 2026, 4, 10, 19, 13);
  ok('05/25/2026 7:13 PM', 2026, 4, 25, 19, 13);
  ok('10 août 2026 à 19:13', 2026, 7, 10, 19, 13);
  for (const malo of ['Marta', 'Hola qué tal', '2026', 'jajaja 12:30', '']) assert.ok(Number.isNaN(f(malo)), malo);
  void d;

  // Código dentro del HTML: sale como texto y nada se ejecuta
  const j = EVHtml.aJson('<html><head><title>Ana</title></head><body><div><h2>Ana</h2><div><div>&lt;img src=x onerror=alert(1)&gt; hola &amp; adiós</div></div><div>May 10, 2026 7:13 pm</div></div><script>globalThis.HACKED=1</script></body></html>');
  assert.strictEqual(j.messages.length, 1);
  assert.strictEqual(j.messages[0].content, '<img src=x onerror=alert(1)> hola & adiós');
  assert.ok(!globalThis.HACKED);
  // Basura: no rompe
  for (const s of ['<<<>>>', '<div>'.repeat(5000), '</div>'.repeat(100) + 'x', '<a href="', 'a'.repeat(100000)]) EVHtml.aJson(s);

  const ahora = Date.now(), A = new Date().getMonth() === 0 ? new Date().getFullYear() - 1 : new Date().getFullYear();
  const J = EV.analiza(await lee('ZIP_FALSO_instagram.zip'), 'Emms', A, ahora), H = EV.analiza(await lee('ZIP_FALSO_html.zip'), 'Emms', A, ahora);
  const top = (R) => R.top.map((p) => p.nombre + ':' + p.total).join(', ');
  console.log('JSON:', R0 = J.total, '|', top(J));
  console.log('HTML:', H.total, '|', top(H));
  assert.strictEqual(H.total, J.total, 'mismo número de mensajes');
  assert.strictEqual(top(H), top(J), 'mismo top');
  for (const k of ['fan', 'revelacion', 'racha']) assert.strictEqual(H[k] && H[k].nombre, J[k] && J[k].nombre, k);
  assert.deepStrictEqual(H.palabras.map((p) => p[0]), J.palabras.map((p) => p[0]), 'palabras');
  assert.deepStrictEqual(H.emojis.map((p) => p[0]), J.emojis.map((p) => p[0]), 'emojis');
  assert.strictEqual(H.perso.tipo, J.perso.tipo, 'personalidad');
  console.log('TODO OK (fechas, código dentro, basura y ZIP en HTML igual que en JSON)');
})().catch((e) => { console.error(e); process.exit(1); });
