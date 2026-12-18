/* Lee los chats cuando Instagram los da en HTML (su formato por defecto) y los deja como los del JSON.
   No usa el navegador para interpretar el HTML: lo recorre como texto, así nada del archivo se ejecuta ni se carga. */
(function (g) {
  'use strict';
  const VACIOS = new Set(['br', 'img', 'meta', 'link', 'input', 'hr', 'source', 'wbr', 'col', 'area', 'base', 'embed', 'param', 'track']);
  const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
  const ent = (s) => s.replace(/&(#x[0-9a-f]{1,6}|#\d{1,7}|[a-z]{2,8});/gi, (m, k) => {
    if (k[0] === '#') { const n = k[1].toLowerCase() === 'x' ? parseInt(k.slice(2), 16) : parseInt(k.slice(1), 10); return n > 0 && n < 0x110000 ? String.fromCodePoint(n) : ''; }
    return Object.hasOwn(ENT, k.toLowerCase()) ? ENT[k.toLowerCase()] : m;
  });

  // Árbol sencillo: etiqueta, atributos en bruto e hijos (textos o nodos)
  function arbol(html) {
    html = html.replace(/<!--[\s\S]*?-->/g, '').replace(/<(script|style|head)\b[\s\S]*?<\/\1\s*>/gi, (m, t) => (t.toLowerCase() === 'head' ? (/<title[^>]*>([\s\S]*?)<\/title>/i.exec(m) || ['', ''])[0] : ''));
    const raiz = { tag: '#', at: '', kids: [] }, pila = [raiz];
    const re = /<(\/?)([a-zA-Z][a-zA-Z0-9]*)((?:[^>"']|"[^"]*"|'[^']*')*)>|([^<]+)/g;
    let m;
    while ((m = re.exec(html))) {
      const cima = pila[pila.length - 1];
      if (m[4] !== undefined) { const t = ent(m[4]); if (t.trim()) cima.kids.push(t); continue; }
      const tag = m[2].toLowerCase();
      if (m[1]) { for (let i = pila.length - 1; i > 0; i--) if (pila[i].tag === tag) { pila.length = i; break; } continue; }
      const n = { tag, at: m[3], kids: [] };
      cima.kids.push(n);
      if (!VACIOS.has(tag) && !/\/\s*$/.test(m[3]) && pila.length < 300) pila.push(n);
    }
    return raiz;
  }
  const hijos = (n) => n.kids.filter((k) => typeof k === 'object');
  const attr = (n, a) => { const r = new RegExp('\\b' + a + '\\s*=\\s*(?:"([^"]*)"|\'([^\']*)\'|([^\\s>]+))', 'i').exec(n.at); return r ? ent(r[1] ?? r[2] ?? r[3] ?? '') : ''; };
  function textos(n, fuera, out = []) {
    for (const k of n.kids) {
      if (typeof k === 'string') out.push(k);
      else if (!fuera || !fuera(k)) textos(k, fuera, out);
    }
    return out;
  }
  const texto = (n, fuera) => textos(n, fuera).join(' ').replace(/\s+/g, ' ').trim();
  function todos(n, f, out = []) { for (const k of hijos(n)) { if (f(k)) out.push(k); todos(k, f, out); } return out; }

  // Fechas como las escribe Instagram según el idioma: "may 10, 2026 7:13 pm", "10 may 2026, 19:13", "10/05/2026 19:13"...
  const MESES = {
    ene: 0, jan: 0, janv: 0, gen: 0, feb: 1, fev: 1, 'fév': 1, 'févr': 1, mar: 2, mars: 2, 'mär': 2, abr: 3, apr: 3, avr: 3, may: 4, mai: 4, mag: 4, mei: 4,
    jun: 5, juin: 5, giu: 5, jul: 6, juil: 6, lug: 6, ago: 7, aug: 7, 'aoû': 7, sep: 8, sept: 8, set: 8, oct: 9, okt: 9, ott: 9, out: 9, nov: 10, dic: 11, dec: 11, 'déc': 11, dez: 11
  };
  function fecha(s) {
    s = s.toLowerCase().replace(/[\u202f\u00a0]/g, ' ').trim();
    if (s.length > 64 || s.length < 8) return NaN;
    const y = /\b(19|20)\d\d\b/.exec(s);
    if (!y) return NaN;
    let r = s.slice(0, y.index) + ' ' + s.slice(y.index + 4);
    const hm = /(\d{1,2})[:.](\d{2})(?:[:.](\d{2}))?\s*([ap])?\.?\s?m?\.?/.exec(r);
    if (!hm) return NaN;
    let h = +hm[1];
    const mi = +hm[2], se = +(hm[3] || 0), ap = hm[4] || '';
    if (ap === 'p' && h < 12) h += 12;
    if (ap === 'a' && h === 12) h = 0;
    r = r.slice(0, hm.index) + ' ' + r.slice(hm.index + hm[0].length);
    let mes = -1;
    for (const w of r.match(/\p{L}+/gu) || []) { // el último que sea un mes: el día de la semana va antes
      const k = [w, w.slice(0, 4), w.slice(0, 3)].find((x) => Object.hasOwn(MESES, x));
      if (k !== undefined) mes = MESES[k];
    }
    const nums = (r.match(/\d{1,2}/g) || []).map(Number);
    let dia;
    if (mes >= 0) dia = nums[0];
    else if (nums.length >= 2) { if (nums[1] > 12) { mes = nums[0] - 1; dia = nums[1]; } else { dia = nums[0]; mes = nums[1] - 1; } }
    if (!(mes >= 0 && mes < 12 && dia >= 1 && dia <= 31 && h < 24 && mi < 60)) return NaN;
    return new Date(+y[0], mes, dia, h, mi, se).getTime();
  }

  const EMO = /^((?:\p{Extended_Pictographic}|\p{Regional_Indicator})(?:[\u200d\ufe0f\u20e3]|\p{Emoji_Modifier}|\p{Extended_Pictographic}|\p{Regional_Indicator})*)\s*(.+)$/u;
  const PART = /^(?:participants|participantes|partecipanti|teilnehmer|deelnemers)\s*:\s*(.+)$/i;
  const esLista = (k) => k.tag === 'ul' || k.tag === 'ol';

  function mensaje(bloque) {
    const h = hijos(bloque), fin = h[h.length - 1], t = fecha(texto(fin));
    const quien = texto(h[0]);
    if (!Number.isFinite(t) || !quien || quien.length > 80) return null;
    const medio = h.slice(1, -1), m = { sender_name: quien, timestamp_ms: t };
    const txt = medio.map((x) => texto(x, esLista)).filter(Boolean).join(' ');
    if (txt) m.content = txt;
    const enl = medio.flatMap((x) => todos(x, (k) => k.tag === 'a')).map((a) => attr(a, 'href'));
    const ig = enl.find((u) => /instagram\.com\/(?:reels?|p|tv|stories)\//i.test(u));
    if (ig) m.share = { link: ig };
    const src = medio.flatMap((x) => todos(x, (k) => ['img', 'video', 'audio', 'source'].includes(k.tag)).map((k) => [k.tag, attr(k, 'src')]));
    const fotos = src.filter(([tg, u]) => tg === 'img' && /photos?\//i.test(u)), videos = src.filter(([tg, u]) => tg === 'video' || /videos?\/.*\.(mp4|mov)$/i.test(u)), audios = src.filter(([tg, u]) => tg === 'audio' || /audio\//i.test(u));
    if (fotos.length) m.photos = fotos.map(([, u]) => ({ uri: u }));
    if (videos.length) m.videos = videos.map(([, u]) => ({ uri: u }));
    if (audios.length) m.audio_files = audios.map(([, u]) => ({ uri: u }));
    const reac = medio.flatMap((x) => todos(x, (k) => k.tag === 'li')).map((li) => EMO.exec(texto(li))).filter(Boolean).map((r) => ({ reaction: r[1], actor: r[2].replace(/^\(|\)$/g, '').trim() }));
    if (reac.length) m.reactions = reac;
    return m;
  }

  // Un mensaje es un bloque cuyo último hijo es la fecha y el primero quien lo manda
  function aJson(html) {
    const raiz = arbol(String(html)), messages = [], part = new Set();
    const tit = todos(raiz, (k) => k.tag === 'title')[0];
    const bloques = todos(raiz, (k) => { const h = hijos(k); return h.length >= 2 && h.length <= 12 && texto(h[h.length - 1]).length <= 64 && Number.isFinite(fecha(texto(h[h.length - 1]))); });
    // Gana el bloque más pequeño: uno que tenga otros dentro es la lista de mensajes, no un mensaje
    const es = new Set(bloques), tiene = new Set();
    for (const x of bloques) for (const d of todos(x, (k) => es.has(k))) { tiene.add(x); void d; break; }
    for (const b of bloques) {
      if (tiene.has(b)) continue;
      const m = mensaje(b);
      if (m) { messages.push(m); part.add(m.sender_name); }
    }
    for (const s of textos(raiz)) {
      const p = PART.exec(s.trim());
      if (p) for (const n of p[1].split(/\s*,\s*|\s+(?:and|y|e|et|und|en)\s+/)) if (n.trim()) part.add(n.trim());
    }
    return { title: tit ? texto(tit) : '', participants: [...part].map((name) => ({ name })), messages };
  }

  g.EVHtml = { aJson, fecha };
})(globalThis);
