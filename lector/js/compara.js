/* Comparación entre dos personas. Los datos viajan en el propio enlace, detrás de la almohadilla:
   esa parte el navegador no la envía a ningún servidor. Lo que llega es de fuera, así que se valida todo. */
(function (g) {
  'use strict';
  const TIPOS = ['tarde', 'siempre', 'reels', 'noche', 'metralleta', 'primero', 'testamento', 'equilibrio'];
  const nombre = (s) => (typeof s === 'string' ? s.normalize('NFC').replace(/[^\p{L}\p{N} ._'’-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 30) : '');
  const palabra = (s) => (typeof s === 'string' && /^\p{L}{3,20}$/u.test(s) ? s : '');
  const emoji = (s) => (typeof s === 'string' && s.length <= 16 && /^\p{Extended_Pictographic}[\p{Extended_Pictographic}\p{Emoji_Modifier}\uFE0F\u200D]*$/u.test(s) ? s : '');
  const entero = (n, max = 9999999) => (Number.isFinite(n) && n >= 0 ? Math.min(Math.round(n), max) : 0);

  // Solo cifras tuyas y el puesto de quien lo recibe. Ningún otro nombre.
  const paquete = (R, yo, i) => limpia([
    1, R.anio, yo, R.gente[i] ? R.gente[i].nombre : '', R.gente[i] ? i + 1 : 0, R.gente[i] ? R.gente[i].total : 0, R.total,
    R.perso.lat[1] === null ? -1 : R.perso.lat[1], R.perso.sinContestar, R.racha ? R.racha.racha.n : 0, R.perso.reels[1], R.perso.noche,
    R.palabras[0] ? R.palabras[0][0] : '', R.emojis[0] ? R.emojis[0][0] : '', R.perso.tipo
  ]);
  function limpia(a) {
    if (!Array.isArray(a) || a.length !== 15 || a[0] !== 1 || !Number.isInteger(a[1]) || a[1] < 2010 || a[1] > 2100 || !nombre(a[2]) || !TIPOS.includes(a[14])) return null;
    return {
      anio: a[1], yo: nombre(a[2]), para: nombre(a[3]), puesto: entero(a[4], 999), juntos: entero(a[5]), total: entero(a[6]),
      lat: a[7] === -1 ? null : entero(a[7]), sin: entero(a[8]), racha: entero(a[9], 366), reels: entero(a[10]), noche: entero(a[11], 100),
      palabra: palabra(a[12]), emoji: emoji(a[13]), tipo: a[14]
    };
  }
  const lista = (p) => [1, p.anio, p.yo, p.para, p.puesto, p.juntos, p.total, p.lat === null ? -1 : p.lat, p.sin, p.racha, p.reels, p.noche, p.palabra, p.emoji, p.tipo];
  const codifica = (p) => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(lista(p))))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  function lee(s) {
    if (typeof s !== 'string' || s.length > 900 || !/^[A-Za-z0-9_-]+$/.test(s)) return null;
    try {
      const b = atob(s.replace(/-/g, '+').replace(/_/g, '/'));
      return limpia(JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(b, (c) => c.charCodeAt(0)))));
    } catch { return null; }
  }

  /* o: lo que ha llegado en el enlace. R: tu resultado. i: quién es esa persona en tu lista (-1 si no está). */
  function cartas(o, R, i, h) {
    const C = [], O = h.N(o.yo), m = limpia(lista(paquete(R, 'yo', i)));
    let yo = 0, el = 0;
    // gana: 1 si ganas tú, -1 si gana la otra persona, 0 si hay empate
    const duelo = (q, a, b, mayor, cuenta, t) => {
      if (a === b) return C.push({ q, a: 'Empate', t });
      const tu = mayor ? a > b : a < b;
      if (cuenta) { if (tu) yo++; else el++; }
      C.push({ q, a: tu ? 'Tú' : [O], t });
    };
    const barras = (a, b) => [['Tú', a], [[O], b]].sort((x, y) => y[1] - x[1]);
    const conBarras = (a, b) => { C[C.length - 1].filas = barras(a, b); };
    if (o.puesto && i >= 0) C.push({ q: '¿Quién le importa más a quién?', a: o.puesto === i + 1 ? 'Empate' : o.puesto < i + 1 ? ['Tú a ', O] : [O, ' a ti'], t: ['Para ', O, ' eres su nº ', h.num(o.puesto), '. Para ti es tu nº ', h.num(i + 1), '.'] });
    else if (o.puesto) C.push({ q: ['¿Qué soy para ', O, '?'], a: 'Su nº ' + h.num(o.puesto), t: ['Este año os habéis escrito ', h.plural(o.juntos, 'mensaje', 'mensajes'), '.'] });
    duelo('¿Quién habla más?', m.total, o.total, true, true); conBarras(m.total, o.total);
    if (m.lat !== null && o.lat !== null) duelo('¿Quién contesta antes?', m.lat, o.lat, false, true, ['Tú, en ', h.rato(m.lat), '. ', O, ', en ', h.rato(o.lat), '.']);
    duelo('¿Quién deja más preguntas sin contestar?', m.sin, o.sin, true, false); conBarras(m.sin, o.sin);
    if (m.sin < o.sin) yo++; else if (m.sin > o.sin) el++;
    if (m.reels || o.reels) { duelo('¿Quién manda más reels?', m.reels, o.reels, true, true); conBarras(m.reels, o.reels); }
    if (m.racha || o.racha) duelo('¿Quién tiene la racha más larga?', m.racha, o.racha, true, true, ['Tú, ', h.plural(m.racha, 'día', 'días'), '. ', O, ', ', h.plural(o.racha, 'día', 'días'), '.']);
    if (m.noche || o.noche) duelo('¿Quién trasnocha más?', m.noche, o.noche, true, false, ['Escribes el ', m.noche, ' % de tus mensajes entre las 12 y las 5. ', O, ', el ', o.noche, ' %.']);
    C.push({
      q: '¿Quién gana?', a: yo === el ? 'Empate' : yo > el ? 'Tú' : [O], t: ['Vais ', Math.max(yo, el), ' a ', Math.min(yo, el), '. Dejar preguntas sin contestar resta.'],
      resumen: [['Tú', h.tipo(m.tipo)], [[O], h.tipo(o.tipo)], m.emoji && ['Tu emoji', m.emoji], o.emoji && ['Su emoji', o.emoji], m.palabra && ['Tu palabra', m.palabra], o.palabra && ['Su palabra', o.palabra]].filter(Boolean)
    });
    return C;
  }
  g.EVCompara = { paquete, codifica, lee, cartas, nombre };
})(globalThis);
