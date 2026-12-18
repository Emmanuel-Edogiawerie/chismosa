// node analisis.test.js
// Crea un ZIP con el formato de Instagram y lo pasa por el código real de la web.
const zlib = require('zlib'), path = require('path'), assert = require('assert'), fs = require('fs');
for (const f of ['zip', 'html', 'analiza', 'demo']) require(path.join(__dirname, '../lector/js', f + '.js'));
const moji = (s) => Buffer.from(s, 'utf8').toString('latin1');
function zip(ent) {
  const L = [], C = [];
  let o = 0;
  for (const [n, txt, x = {}] of ent) {
    const N = Buffer.from(n), d = Buffer.isBuffer(txt) ? txt : Buffer.from(txt), c = zlib.deflateRawSync(d);
    const h = Buffer.alloc(30); h.writeUInt32LE(0x04034b50); h.writeUInt16LE(8, 8); h.writeUInt32LE(zlib.crc32(d), 14); h.writeUInt32LE(c.length, 18); h.writeUInt32LE(d.length, 22); h.writeUInt16LE(N.length, 26);
    const k = Buffer.alloc(46); k.writeUInt32LE(0x02014b50); k.writeUInt16LE(x.flag || 0, 8); k.writeUInt16LE(8, 10); k.writeUInt32LE(zlib.crc32(d), 16);
    k.writeUInt32LE(c.length, 20); k.writeUInt32LE(d.length, 24); k.writeUInt16LE(N.length, 28); k.writeUInt32LE(o, 42);
    L.push(h, N, c); C.push(k, N); o += 30 + N.length + c.length;
  }
  const c = Buffer.concat(C), e = Buffer.alloc(22);
  e.writeUInt32LE(0x06054b50); e.writeUInt16LE(ent.length, 8); e.writeUInt16LE(ent.length, 10); e.writeUInt32LE(c.length, 12); e.writeUInt32LE(o, 16);
  return Buffer.concat([...L, c, e]);
}
const t = (m, d, h, mi = 0) => new Date(2026, m - 1, d, h, mi).getTime();
const M = 'your_instagram_activity/messages/inbox/';
const conv = (o, ms) => JSON.stringify({ participants: [{ name: moji(o) }, { name: 'Emms' }], title: moji(o), messages: ms });
const ahora = t(12, 17, 12);
(async () => {
  const ana = [];
  for (let d = 1; d <= 10; d++) ana.push(
    { sender_name: 'Emms', timestamp_ms: t(3, d, 12), content: moji('tía menudo drama 😭') },
    { sender_name: moji('Ana Muñoz'), timestamp_ms: t(3, d, 12, 5), content: moji('jajaja sí'), reactions: [{ reaction: moji('❤'), actor: 'Emms' }] });
  ana.push({ sender_name: 'Emms', timestamp_ms: t(3, 11, 12), content: moji('Reacted 😂 to your message') }, { sender_name: 'Emms', timestamp_ms: new Date(2025, 5, 1).getTime(), content: 'viejo' });
  const bea = [];
  for (let d = 1; d <= 15; d++) bea.push({ sender_name: 'Bea', timestamp_ms: t(6, d, 12), content: 'hola?', reactions: [{ reaction: moji('❤'), actor: 'Emms' }] });
  const vistas = (u, n) => Array(n).fill({ label_values: [{ dict: [{ dict: [{ label: 'Nombre de usuario', value: u }] }] }] });
  const charla = (o, mes, el, yo = el) => Array.from({ length: 9 }, (_, i) => [0, 1, 2, 3, 4, 5].map((k) => ({ sender_name: k % 2 ? 'Emms' : moji(o), timestamp_ms: t(mes, i + 1, 22, k * 3), content: moji(k % 2 ? yo : el) }))).flat();
  const ok = zip([
    [M + 'bea_7/message_1.json', conv('Bea', bea)],
    [M + 'anamunoz_123/message_1.json', conv('Ana Muñoz', ana)],
    [M + 'leo_5/message_1.json', conv('<img src=x onerror=alert(1)>', [{ sender_name: '<img src=x onerror=alert(1)>', timestamp_ms: t(5, 1, 10), content: '"><script>alert(1)</script>' }, { sender_name: 'Emms', timestamp_ms: t(5, 1, 11), content: 'qué' }])],
    [M + 'malo_9/message_1.json', '{roto'],
    [M + 'mar_3/message_1.json', conv('Mar Gil', charla('Mar Gil', 4, 'te quiero ❤️'))],
    [M + 'mama_4/message_1.json', conv('Rosa', charla('Rosa', 5, 'te quiero ❤️', 'mamá te quiero'))],
    [M + 'grupo_6/message_1.json', JSON.stringify({ participants: ['Luis', 'Mar Gil', 'Emms'].map((name) => ({ name })), title: 'Grupo', messages: [1, 2, 3, 4].flatMap((d) => [
      { sender_name: 'Luis', timestamp_ms: t(8, d, 12), content: 'plan', reactions: [{ reaction: 'x', actor: 'Emms' }] }, { sender_name: 'Emms', timestamp_ms: t(8, d, 13), content: 'plan' }]) })],
    ['your_instagram_activity/story_interactions/stories_viewed.json', JSON.stringify([...vistas('real.madrid', 80), ...vistas('memes_top', 90), ...vistas('cuentarara', 99), ...vistas('famosa', 30), ...vistas('vera.a', 5)])],
    ['logged_information/recent_searches/profile_searches.json', JSON.stringify({ searches_user: [...vistas('famosa', 3), ...vistas('memes_top', 5), ...vistas('cuentarara', 1)] })],
    ['connections/followers_and_following/followers_1.json', JSON.stringify([{ title: '', string_list_data: [{ href: 'https://www.instagram.com/vera.a', value: 'vera.a' }] }])],
    ['connections/followers_and_following/following.json', JSON.stringify({ relationships_following: [{ title: 'vera.a', string_list_data: [{ href: 'https://www.instagram.com/_u/vera.a' }] }] })],
    ['your_instagram_activity/likes/liked_posts.json', JSON.stringify(Array(6).fill({ timestamp: 1, label_values: [{ label: 'URL', value: 'x' }, { title: 'Owner', dict: [{ dict: [{ label: 'Name', value: 'Vera' }, { label: 'Username', value: 'vera.a' }] }] }] }))],
    ['your_instagram_activity/messages/inbox/ana/photos/1.jpg', Buffer.alloc(99)]
  ]);
  const out = process.argv[2]; if (out) fs.writeFileSync(out, ok);
  const ex = await EV.lee([new Blob([ok])], () => {});
  assert.equal(ex.rotos, 1);
  assert.deepEqual(EV.candidatosYo(ex.hilos), ['Emms']);
  const r = EV.analiza(ex, 'Emms', 2026, ahora);
  const ana1 = r.top.find((p) => p.nombre === 'Ana Muñoz'); assert.equal(ana1.total, 20); assert.equal(r.racha.racha.n, 10);
  assert.ok(r.palabras.some((w) => w[0] === 'tía' && w[1] === 10)); assert.equal(r.perso.sinContestar, 1); assert.equal(Math.round(ana1.latEl), 5);
  
  assert.deepEqual(r.conocer.map((c) => [c.nombre, c.via]), [['Luis', 'grupo'], ['@vera.a', 'likes']]);
  assert.deepEqual(r.stalk.map((s) => s.nombre), ['@famosa', '@vera.a']); // ni memes, ni fútbol, ni una cuenta cualquiera
  assert.deepEqual(r.duos.map((d) => [d.p.nombre, d.tipo]), [['Mar Gil', 'pareja'], ['Rosa', 'amistad']]); // la madre nunca sale de pareja
  const falla = (b, re) => assert.rejects(() => EV.lee([new Blob([b])], () => {}), (e) => e instanceof EVZip.ErrorZip && re.test(e.message));
  await falla('hola que tal, esto no es un zip de nada', /no es un ZIP/);
  await falla(zip([[M + 'a_1/message_1.html', 'x']]), /HTML.*JSON/);
  await falla(zip([['otra/cosa.json', '{}']]), /No hay mensajes/);
  await falla(zip([[M + 'a_1/message_1.json', '{}', { flag: 1 }]]), /contraseña/);
  await falla(zip([[M + 'a_1/message_1.json', Buffer.alloc(300 * 1024 * 1024)]]), /demasiado grande/); // bomba ZIP
  await assert.rejects(() => EV.lee([new Blob([ok.subarray(0, ok.length / 2)])], () => {}));
  let raros = 0;
  for (let i = 0; i < 400; i++) {
    const c = Buffer.from(ok);
    for (let k = 0; k < 6; k++) c[(Math.random() * c.length) | 0] = (Math.random() * 256) | 0;
    try { const e = await EV.lee([new Blob([c])], () => {}); EV.analiza(e, 'Emms', 2026, ahora); } catch (e) { if (!(e instanceof EVZip.ErrorZip)) { raros++; if (raros < 3) console.log(e); } }
  }
  assert.equal(raros, 0);
  assert.equal(({}).admin, undefined);
  console.log('TODO OK (análisis, errores, bomba ZIP y 400 ZIP corruptos)');
  const D = EVDemo(2026, ahora), q = EV.analiza(D.ex, D.yo, 2026, ahora);
  console.dir({ total: q.total, top: q.top.map((p) => [p.nombre, p.total]), fan: q.fan?.nombre, grupo: [q.grupo.nombre, q.grupo.por], rev: q.revelacion?.nombre, fri: q.enfriada?.nombre, racha: [q.racha.nombre, q.racha.racha], pal: q.palabras, emo: q.emojis, duos: q.duos.slice(0, 3).map((d) => [d.p.nombre, d.tipo, d.pct]), conocer: q.conocer, stalk: q.stalk, perso: q.perso, risas: q.risas, dia: q.diaTope }, { depth: 5 });
})().catch((e) => { console.error(e); process.exit(1); });
