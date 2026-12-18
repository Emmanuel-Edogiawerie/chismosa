(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  // Todo el texto entra con textContent: un nombre con código dentro se ve como texto.
  const el = (tag, clase, ...hijos) => {
    const e = document.createElement(tag);
    if (clase) e.className = clase;
    e.append(...hijos.filter((h) => h !== null && h !== undefined));
    return e;
  };
  const num = (n) => Math.round(n).toLocaleString('es-ES', { useGrouping: 'always' });
  const fecha = (d) => new Date(d).toLocaleDateString('es-ES', { day: 'numeric', month: 'long' });
  const plural = (n, a, b) => num(n) + ' ' + (n === 1 ? a : b);
  const rato = (m) => (m === null ? 'sin datos' : m < 1.5 ? '1 minuto' : m < 90 ? num(m) + ' minutos' : m < 2880 ? num(m / 60) + ' horas' : num(m / 1440) + ' días');
  const MES = 'EFMAMJJASOND';
  // Degradados de story, de arriba abajo
  const COL = [['#7a2be8', '#cf1d86', '#e0401c'], ['#3a3df0', '#8a2be2', '#d0278f'], ['#e0501a', '#d11d6b', '#7b1fd0'], ['#0a64e0', '#5a3df0', '#b02bd8'], ['#d0217c', '#8e24c9', '#3f2fd8'], ['#8a1fd6', '#d81f6c', '#d8401a']];
  const fondo = (c) => `linear-gradient(170deg, ${c.join(', ')})`;

  // Un nombre viaja marcado, para poder taparlo en cualquier sitio.
  const N = (n) => ({ n: String(n) });
  const G = globalThis.Intl && Intl.Segmenter ? new Intl.Segmenter('es') : null;
  const letras = (s) => (G ? [...G.segment(s)].map((x) => x.segment) : [...s]);
  const tapa = (n) => n.split(/\s+/).filter(Boolean).slice(0, 3).map((w) => { const ar = w[0] === '@' && w.length > 1 ? '@' : '', l = letras(ar ? w.slice(1) : w); return ar + l[0] + '•••' + (l.length > 2 ? l[l.length - 1] : ''); }).join(' ');
  const dice = (t, oculto) => (Array.isArray(t) ? t : [t]).map((x) => (x && typeof x === 'object' ? (oculto ? tapa(x.n) : x.n) : String(x))).join('');

  const TIPOS = {
    tarde: ['Contesta en tres días laborables', 'Lo lees, piensas la respuesta perfecta y se te olvida mandarla.'],
    siempre: ['Siempre en línea', 'Contestas antes de que terminen de escribir.'],
    reels: ['Reparto oficial de reels', 'No mandas mensajes, mandas reels. Y esperas reacción.'],
    noche: ['Turno de noche', 'Tus mejores conversaciones empiezan cuando deberías dormir.'],
    metralleta: ['Siete mensajes por idea', 'Una frase. En siete. Mensajes. Distintos.'],
    primero: ['Siempre escribe primero', 'Sin ti, la mitad de estos chats no existirían.'],
    testamento: ['Testamentos por DM', 'Tus mensajes tienen introducción, nudo y desenlace.'],
    equilibrio: ['Sospechosamente normal', 'Contestas a tiempo, escribes lo justo y duermes. Qué miedo.']
  };
  const coma = (x) => x.toLocaleString('es-ES', { maximumFractionDigits: 1 });
  const datoPerso = (p) => ({
    tarde: () => (p.tarde[1] >= 5 && p.tarde[1] > p.tarde[0] ? `Tardas más de 12 horas en el ${p.tarde[1]} % de tus respuestas. Tu gente, en el ${p.tarde[0]} %.` : `Contestas en ${rato(p.lat[1])}. Tu gente, en ${rato(p.lat[0])}.`),
    siempre: () => `Contestas en ${rato(p.lat[1])}. Tu gente, en ${rato(p.lat[0])}.`,
    reels: () => `Has mandado ${plural(p.reels[1], 'reel', 'reels')} y te han mandado ${num(p.reels[0])}.`,
    noche: () => `El ${p.noche} % de tus mensajes sale entre las 12 y las 5.`,
    metralleta: () => `Mandas ${coma(p.raf[1])} mensajes seguidos de media. Tu gente, ${coma(p.raf[0])}.`,
    primero: () => `Has abierto ${plural(p.abre[1], 'conversación', 'conversaciones')}. Te han abierto ${num(p.abre[0])}.`,
    testamento: () => `Escribes ${num(p.largo[1])} letras por mensaje. Tu gente, ${num(p.largo[0])}.`,
    equilibrio: () => 'Haces lo mismo que la gente con la que hablas.'
  })[p.tipo]();
  const RANGOS = [['Menos de 5.000', 0, 5000], ['De 5.000 a 20.000', 5000, 20000], ['De 20.000 a 60.000', 20000, 60000], ['Más de 60.000', 60000, Infinity]];

  /* ---- Cartas ---- */
  function cartas(R, ap) {
    const C = [], pon = (c) => c && C.push(c);
    const meses = (p) => p.meses.slice(0, R.mesFin + 1);
    let aciertos = 0, jugadas = 0;
    // Si la respuesta no encaja, se pasa a la siguiente candidata.
    const ciclo = (lista, haz) => { const va = (i) => Object.assign(haz(lista[i % lista.length]), { otra: lista.length > 1 ? () => va(i + 1) : null }); return va(0); };
    const unir = (h) => { const u = h.pop(); return h.length ? h.join(', ') + ' y ' + u : u; };
    const apuesta = (hay, texto, bien) => { if (!hay) return null; jugadas++; if (bien) aciertos++; return ['Apostaste: ', texto, bien ? '. Acertaste.' : '. Pues no.']; };

    pon({
      q: '¿Cuántos mensajes llevo en ' + R.anio + '?', a: num(R.total),
      t: ['Con ', plural(R.nPersonas, 'persona', 'personas'), '. Tú has escrito ', num(R.mios), '.', ...(R.diaTope ? [' Tu día más intenso fue el ', fecha(R.diaTope.fecha), ', con ', num(R.diaTope.n), '.'] : [])],
      ap: apuesta(ap && ap.rango >= 0, ap && RANGOS[ap.rango] ? RANGOS[ap.rango][0].toLowerCase() : '', ap && RANGOS[ap.rango] && R.total >= RANGOS[ap.rango][1] && R.total < RANGOS[ap.rango][2])
    });
    if (R.top.length) {
      const t = R.top[0], x = ap ? EV.slug(ap.persona) : '';
      pon({
        q: '¿Con quién he hablado más?', a: [N(t.nombre)], filas: R.top.map((p) => [[N(p.nombre)], p.total]),
        ap: apuesta(x, [N(ap && ap.persona)][0], x.length > 1 && t.slugs.some((s) => s.startsWith(x) || x.startsWith(s)))
      });
    }
    if (R.fan) {
      const f = R.fan, h = [];
      if (f.historias[0]) h.push('ha respondido a ' + plural(f.historias[0], 'story tuya', 'stories tuyas'));
      if (f.reels[0]) h.push('te ha mandado ' + plural(f.reels[0], 'reel', 'reels'));
      if (f.reac[0]) h.push('ha reaccionado a ' + plural(f.reac[0], 'mensaje', 'mensajes'));
      if (f.abre[0]) h.push('te ha escrito primero ' + plural(f.abre[0], 'vez', 'veces'));
      const ult = h.pop();
      pon({ q: '¿Quién es mi mayor fan por DM?', a: [N(f.nombre)], t: ['Este año ', h.length ? h.join(', ') + ' y ' + ult : ult, '.'] });
    }
    if (R.stalk.length) pon(ciclo(R.stalk, (s) => {
      const h = [];
      if (s.historias) h.push('has visto ' + plural(s.historias, 'story suya', 'stories suyas'));
      if (s.likes) h.push('le has dado ' + plural(s.likes, 'like', 'likes'));
      if (s.buscado) h.push('has buscado su perfil ' + plural(s.buscado, 'vez', 'veces'));
      return { q: '¿Y a quién he stalkeado yo?', a: [N(s.nombre)], t: [unir(h), '. Y casi no habláis.'], may: true };
    }));
    if (R.grupo) {
      const g = R.grupo, p = g.por[0], z = g.por.length > 2 ? g.por[g.por.length - 1] : null;
      pon({
        q: '¿Cuál ha sido el mejor grupo?', a: [N(g.nombre)],
        t: [num(g.total), ' mensajes.', ...(p ? [' Quien más habla es ', N(p[0]), '.'] : []), ...(z ? [' ', N(z[0]), z[1] ? ' ha escrito ' + plural(z[1], 'vez', 'veces') + ' en todo el año.' : ' no ha dicho ni una palabra.'] : [])],
        filas: [...g.por, ['Tú', g.mios]].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([n, v]) => [n === 'Tú' ? 'Tú' : [N(n)], v])
      });
    }
    if (R.revelacion) pon({ q: '¿Quién ha sido la revelación?', a: [N(R.revelacion.nombre)], t: 'A principios de año casi ni hablabais. Mira ahora.', meses: meses(R.revelacion) });
    if (R.enfriada) pon({ q: '¿Qué amistad se ha enfriado?', a: [N(R.enfriada.nombre)], t: 'Empezasteis el año a tope. Igual toca escribirle hoy.', meses: meses(R.enfriada) });
    if (R.racha) { const r = R.racha.racha; pon({ q: '¿Cuál es mi racha más larga?', a: plural(r.n, 'día', 'días'), t: ['Sin fallar ni uno con ', N(R.racha.nombre), ', del ', fecha(r.desde), ' al ', fecha(r.hasta), '.'] }); }
    if (R.palabras.length) pon({
      q: '¿Qué palabra repito sin parar?', a: R.palabras[0][0], filas: R.palabras.slice(0, 4).map(([w, n]) => [w, n]),
      t: R.risas > 20 ? ['Y te has reído por escrito ', num(R.risas), ' veces.'] : null
    });
    if (R.emojis.length) pon({
      q: '¿Y mi emoji del año?', a: R.emojis[0][0], filas: R.emojis.slice(0, 4).map(([w, n]) => [w, n]), emoji: true,
      ap: apuesta(ap && ap.emoji, ap && ap.emoji, ap && ap.emoji.replace(/\uFE0F/g, '') === R.emojis[0][0].replace(/\uFE0F/g, ''))
    });
    if (R.duos.length) pon(ciclo(R.duos, (d) => ({
      q: d.tipo === 'pareja' ? '¿Con quién haría buena pareja?' : '¿Con quién tengo amistad para rato?', a: [N(d.p.nombre)],
      t: [num(d.pct), ' % de compatibilidad. ', d.tipo === 'pareja' ? 'Os habéis mandado ' + plural(d.p.carino[0] + d.p.carino[1], 'mensaje con cariño', 'mensajes con cariño') : 'Habéis hablado ' + plural(d.p.nDias, 'día', 'días'), ' y te contesta en ', rato(d.p.latEl), '. Es un juego: tus DMs no lo saben todo.']
    })));
    if (R.conocer.length) pon(ciclo(R.conocer, (c) => {
      const pocos = c.msgs ? 'por privado solo habéis cruzado ' + plural(c.msgs, 'mensaje', 'mensajes') : 'por privado no os habéis escrito nunca';
      return {
        q: '¿A quién debería conocer mejor?', a: [N(c.nombre)],
        t: c.via === 'likes' ? ['Os seguís, ', c.likes ? 'le has dado ' + plural(c.likes, 'like', 'likes') : 'ves todas sus stories', ' y ', pocos, '. Escríbele.']
          : c.via === 'grupo' ? ['Coincidís en ', plural(c.grupos, 'grupo', 'grupos'), c.reac ? ', os habéis reaccionado ' + plural(c.reac, 'vez', 'veces') : '', ' y ', pocos, '. Escríbele.']
            : ['Solo habéis cruzado ', plural(c.msgs, 'mensaje', 'mensajes'), c.lat !== null && c.lat < 60 ? ' y te contestó en ' + rato(c.lat) : '', '. Ahí hay algo.']
      };
    }));
    const [tit, des] = TIPOS[R.perso.tipo];
    pon({
      q: '¿Qué personalidad tengo por DM?', a: tit,
      t: [des, ' ', datoPerso(R.perso), ' Has dejado sin contestar ', plural(R.perso.sinContestar, 'pregunta', 'preguntas'), '. A ti te han dejado ', num(R.perso.sinContestarte), '.'],
      ap: apuesta(ap && TIPOS[ap.tipo], ap && TIPOS[ap.tipo] ? TIPOS[ap.tipo][0].toLowerCase() : '', ap && ap.tipo === R.perso.tipo)
    });
    pon({
      q: 'Resúmeme el año', a: jugadas ? 'Te conoces un ' + num((aciertos / jugadas) * 100) + ' %' : 'Mi ' + R.anio,
      resumen: [
        ['Mensajes', num(R.total)], R.top[0] && ['Más hablado', [N(R.top[0].nombre)]], R.fan && ['Mayor fan', [N(R.fan.nombre)]],
        R.revelacion && ['Revelación', [N(R.revelacion.nombre)]], R.racha && ['Racha', plural(R.racha.racha.n, 'día', 'días')],
        R.palabras[0] && ['Palabra', R.palabras[0][0]], R.emojis[0] && ['Emoji', R.emojis[0][0]], ['Por\u00a0DM', tit]
      ].filter(Boolean),
      // El póster final, como el resumen de Spotify
      fin: { anio: R.anio, top: R.top.map((p) => [N(p.nombre)]), palabras: R.palabras.map((p) => p[0]), total: R.total, racha: R.racha ? plural(R.racha.racha.n, 'día', 'días') : null, emoji: R.emojis[0] ? R.emojis[0][0] : null, tipo: tit }
    });
    return C;
  }

  // La respuesta se ajusta al ancho: cuanto más corta, más grande.
  const regla = document.createElement('canvas').getContext('2d');
  const gorda = (x, px) => { x.font = `800 ${px}px Gorda, Bricolage, sans-serif`; if ('fontStretch' in x) x.fontStretch = 'normal'; };
  const esEmoji = (s) => !/[\p{L}\p{N}]/u.test(s);
  // Ancho de la línea más larga, para que el globo se ciña al texto.
  // Se mide al tamaño real: la letra cambia de proporción según lo grande que sea.
  function masAncha(s, max, px) {
    gorda(regla, px);
    const mide = (x) => regla.measureText(x).width;
    let l = '', m = 0;
    for (const w of s.split(/\s+/)) { const j = l ? l + ' ' + w : w; if (l && mide(j) > max) l = w; else l = j; m = Math.max(m, mide(l)); }
    return m;
  }
  function talla(s, ancho) {
    const l = letras(s).length;
    if (esEmoji(s)) return ancho * 0.36;
    let px = ancho * (l <= 7 ? 0.34 : l <= 16 ? 0.23 : l <= 40 ? 0.155 : 0.115);
    for (let k = 0; k < 4; k++) {
      gorda(regla, px);
      const w = Math.max(...s.split(/\s+/).map((p) => regla.measureText(p).width));
      if (w <= ancho * 0.97) break;
      px *= (ancho * 0.96) / w;
    }
    return px;
  }
  const frase = (c, oculto) => { const s = dice(c.t || '', oculto); return c.may ? s.charAt(0).toUpperCase() + s.slice(1) : s; };

  function poster(f, oculto) {
    let k = 0;
    const lista = (tit, xs) => el('div', '', el('h3', '', tit), el('ol', '', ...xs.slice(0, 5).map((x) => { const li = el('li', '', dice(x, oculto)); li.style.setProperty('--d', k++); return li; })));
    const dato = (tit, v, n) => { const b = el('b', '', v); if (n) b.dataset.cuenta = n; const d = el('div', '', el('span', '', tit), b); d.style.setProperty('--d', k++); return d; };
    return el('div', 'pegatina wrap luego',
      el('p', 'wrap-tit', 'IG Wrapped ' + f.anio),
      el('div', 'wrap-cols', f.top.length && lista('Más hablado', f.top), f.palabras.length && lista('Palabras', f.palabras)),
      el('div', 'wrap-datos', dato('Mensajes', num(f.total), f.total), f.racha && dato('Racha', f.racha), f.emoji && dato('Emoji', f.emoji), dato('Por DM', f.tipo)));
  }
  // Los números suben desde cero, como un marcador
  const cuenta = (nodo, fin, ms = 1100) => {
    const t0 = performance.now();
    const paso = (t) => { const p = Math.min(1, (t - t0) / ms); nodo.textContent = num(fin * (1 - Math.pow(1 - p, 3))); if (p < 1 && nodo.isConnected) requestAnimationFrame(paso); };
    requestAnimationFrame(paso);
  };
  // Confeti al llegar al resumen
  function confeti() {
    const m = document.querySelector('#visor .marco'), L = el('canvas', 'confeti'), x = L.getContext('2d'), r = devicePixelRatio || 1;
    const W = m.clientWidth, H = m.clientHeight;
    L.width = W * r; L.height = H * r; x.scale(r, r); m.append(L);
    const col = ['#ffffff', '#ffd23f', '#ff3040', '#7b35f0', '#ffb03a', '#3ad1ff'];
    const ps = Array.from({ length: 140 }, () => ({ x: W / 2 + (Math.random() - 0.5) * W * 0.3, y: H * 0.42, vx: (Math.random() - 0.5) * 13, vy: -Math.random() * 15 - 5, g: Math.random() * 6.3, vg: (Math.random() - 0.5) * 0.4, w: 6 + Math.random() * 7, h: 9 + Math.random() * 9, c: col[(Math.random() * col.length) | 0] }));
    const t0 = performance.now();
    const paso = (t) => {
      const s = (t - t0) / 1000; x.clearRect(0, 0, W, H);
      for (const p of ps) { p.vy += 0.42; p.vx *= 0.985; p.x += p.vx; p.y += p.vy; p.g += p.vg; x.save(); x.translate(p.x, p.y); x.rotate(p.g); x.globalAlpha = Math.max(0, 1 - Math.max(0, s - 1.8)); x.fillStyle = p.c; x.fillRect(-p.w / 2, -p.h / 2, p.w, Math.abs(Math.cos(p.g * 2)) * p.h + 2); x.restore(); }
      if (s < 2.8 && L.isConnected) requestAnimationFrame(paso); else L.remove();
    };
    requestAnimationFrame(paso);
  }

  const foto = () => { const i = el('img'); i.src = 'polilla.svg'; i.alt = ''; return el('span', 'avatar', i); };
  function pinta(c, oculto, ancho) {
    const a = dice(c.a, oculto), hueco = ancho - 86, px = talla(a, c.fin ? hueco * 0.55 : hueco), e = el('div', c.fin ? 'carta es-fin' : 'carta');
    const g = el('p', 'globo yo', a);
    g.style.fontSize = px + 'px';
    if (!esEmoji(a)) g.style.maxWidth = Math.ceil(masAncha(a, hueco, px)) + 48 + 'px';
    e.append(el('p', 'globo mio', dice(c.q, oculto)), el('p', 'recibo', 'Visto'), el('div', 'suya', foto(), g));
    if (c.ap) e.append(el('p', 'globo dice luego', dice(c.ap, oculto)));
    if (c.filas) {
      const max = Math.max(...c.filas.map((f) => f[1]), 1);
      e.append(el('div', 'pegatina filas luego', ...c.filas.map(([n, v]) => {
        const b = el('i'); b.style.width = (v / max) * 100 + '%';
        return el('div', 'fila', el('div', '', el('span', '', dice(n, oculto)), el('span', '', num(v))), el('u', '', b));
      })));
    }
    if (c.meses) {
      const max = Math.max(...c.meses, 1);
      e.append(el('div', 'pegatina meses luego', ...c.meses.map((v, i) => { const b = el('i'); b.style.height = (v / max) * 80 + '%'; return el('div', '', b, MES[i]); })));
    }
    if (c.fin) e.append(poster(c.fin, oculto));
    else if (c.resumen) e.append(el('div', 'pegatina filas luego', ...c.resumen.map(([k, v]) => el('div', 'fila', el('div', '', el('span', '', dice(k, oculto)), el('span', '', dice(v, oculto)))))));
    if (c.t) e.append(el('p', 'globo dice luego', frase(c, oculto)));
    return e;
  }

  /* ---- Visor ---- */
  const V = { cartas: [], i: 0, oculto: false, tic: 0, foco: null };
  function muestra(animar) {
    const c = V.cartas[V.i], esc = $('escena'), e = pinta(c, V.oculto, esc.clientWidth);
    const mc = document.querySelector('#visor .marco');
    c.color.forEach((k, i) => mc.style.setProperty('--c' + (i + 1), k));
    mc.style.setProperty('--x', ((V.i * 37) % 60) - 30 + '%'); mc.style.setProperty('--y', ((V.i * 53) % 40) - 20 + '%'); mc.style.setProperty('--r', ((V.i % 3) - 1) * 9 - 6 + 'deg');
    [...$('barras').children].forEach((b, i) => { b.classList.toggle('ya', i < V.i); b.classList.toggle('ahora', i === V.i); });
    for (const x of mc.querySelectorAll('.confeti')) x.remove();
    $('atras').disabled = V.i === 0;
    $('sigue').textContent = V.i === V.cartas.length - 1 ? 'Terminar' : 'Siguiente';
    const acc = [...(c.otra ? [['No, otra persona', () => { V.cartas[V.i] = Object.assign(c.otra(), { color: c.color }); muestra(true); }]] : []), ...(c.acciones || [])];
    if (acc.length) e.append(el('div', 'acciones luego', ...acc.map(([txt, f]) => {
      const b = el('button', 'otra', txt); b.type = 'button';
      b.addEventListener('click', (ev) => { ev.stopPropagation(); f(); });
      return b;
    })));
    clearTimeout(V.tic);
    esc.replaceChildren(e);
    esc.scrollTop = 0;
    if (!animar || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const g = e.querySelector('.yo'), txt = [...g.childNodes];
    [...e.querySelectorAll('.luego')].forEach((x, k) => x.style.setProperty('--d', k));
    [...e.querySelectorAll('.fila i, .meses i')].forEach((x, k) => x.style.setProperty('--d', k));
    g.replaceChildren(el('span', 'puntos', el('i'), el('i'), el('i')));
    e.classList.add('escribiendo');
    V.tic = setTimeout(() => {
      g.replaceChildren(...txt); e.classList.remove('escribiendo'); e.classList.add('entra');
      const a = g.textContent;
      if (/^\d{1,3}(\.\d{3})*$/.test(a) && +a.replace(/\./g, '') >= 20) { g.style.maxWidth = 'none'; g.style.width = Math.ceil(g.offsetWidth * 1.08) + 'px'; g.style.whiteSpace = 'nowrap'; cuenta(g, +a.replace(/\./g, '')); }
      for (const b of e.querySelectorAll('[data-cuenta]')) setTimeout(() => cuenta(b, +b.dataset.cuenta), 500);
      if (c.fin) confeti();
    }, 750);
  }
  function abre(lista, etiqueta) {
    lista.forEach((c, i) => { c.color = COL[i % COL.length]; });
    if ($('visor').hidden) V.foco = document.activeElement;
    V.cartas = lista; V.i = 0; V.oculto = false;
    $('ocultar').setAttribute('aria-pressed', 'false');
    $('ocultar').textContent = 'Ocultar nombres';
    $('etiqueta').textContent = etiqueta;
    $('barras').replaceChildren(...lista.map(() => el('i')));
    $('visor').hidden = false;
    $('inicio').inert = true;
    document.body.style.overflow = 'hidden';
    muestra(true);
    $('sigue').focus({ preventScroll: true });
  }
  function cierra() {
    if (V.vuelve) { const u = V.vuelve; V.vuelve = null; if (document.referrer.startsWith(u) && history.length > 1) history.back(); else location.href = u; return; }
    clearTimeout(V.tic);
    V.cartas = [];
    $('escena').replaceChildren();
    $('visor').hidden = true;
    $('inicio').inert = false;
    document.body.style.overflow = '';
    if (V.foco) V.foco.focus({ preventScroll: true });
  }
  const mueve = (d) => { const j = V.i + d; if (j < 0) return; if (j >= V.cartas.length) return cierra(); V.i = j; muestra(true); };
  $('sigue').addEventListener('click', () => mueve(1));
  $('atras').addEventListener('click', () => mueve(-1));
  $('cerrar').addEventListener('click', cierra);
  $('escena').addEventListener('click', (e) => { const r = $('escena').getBoundingClientRect(); mueve(e.clientX - r.left < r.width * 0.3 ? -1 : 1); });
  $('ocultar').addEventListener('click', () => {
    V.oculto = !V.oculto;
    $('ocultar').setAttribute('aria-pressed', String(V.oculto));
    $('ocultar').textContent = V.oculto ? 'Ver nombres' : 'Ocultar nombres';
    muestra(false);
  });
  addEventListener('keydown', (e) => {
    if ($('visor').hidden || document.querySelector('dialog[open]')) return;
    if (e.key === 'ArrowRight') mueve(1);
    else if (e.key === 'ArrowLeft') mueve(-1);
    else if (e.key === 'Escape') cierra();
  });

  /* ---- Imagen para stories ---- */
  const POLILLA = new Image();
  POLILLA.src = 'polilla.svg';
  function dibuja(c, oculto) {
    const L = $('lienzo'), x = L.getContext('2d'), W = 1080, H = 1920, M = 70, ANC = W - M * 2, SANGRIA = 104;
    const letra = (px, peso, ancho) => { x.font = `${peso} ${ancho || 'normal'} ${px}px Bricolage, sans-serif`; if ('fontStretch' in x) x.fontStretch = ancho || 'normal'; };
    const grad = (x0, y0, x1, y1, col) => { const g = x.createLinearGradient(x0, y0, x1, y1); col.forEach((k, i) => g.addColorStop(i / (col.length - 1), k)); return g; };
    const caja = (gx, y, w, h, r, f) => { x.fillStyle = f; x.beginPath(); x.roundRect(gx, y, w, h, r); x.fill(); };
    const parte = (s, max) => {
      const r = []; let l = '';
      for (const w of s.split(' ')) {
        if (l && x.measureText(l + ' ' + w).width > max) { r.push(l); l = ''; }
        l = l ? l + ' ' + w : w;
        while (x.measureText(l).width > max && letras(l).length > 1) { const k = letras(l); let n = k.length; while (n > 1 && x.measureText(k.slice(0, n).join('')).width > max) n--; r.push(k.slice(0, n).join('')); l = k.slice(n).join(''); }
      }
      if (l) r.push(l);
      return r;
    };
    const masLarga = (lin) => Math.max(...lin.map((l) => x.measureText(l).width));
    const escribe = (lin, gx, y, alto, baja) => { x.textBaseline = 'middle'; lin.forEach((l, i) => x.fillText(l, gx, y + alto * (i + 0.5) + baja)); };
    const avatar = (cx, cy, r) => { x.fillStyle = '#fff'; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); if (POLILLA.complete && POLILLA.naturalWidth) x.drawImage(POLILLA, cx - r * 0.6, cy - r * 0.6, r * 1.2, r * 1.2); };
    const globoDice = (s, y) => {
      letra(44, 500);
      const lin = parte(s, ANC - SANGRIA - 80), h = lin.length * 58 + 56;
      caja(M + SANGRIA, y, masLarga(lin) + 80, h, [50, 50, 50, 12], '#fff');
      x.fillStyle = '#000'; escribe(lin, M + SANGRIA + 40, y + 28, 58, 2);
      return y + h + 26;
    };
    const a = dice(c.a, oculto), filas = c.fin ? null : c.filas || c.resumen;
    const corta = (s, max) => { if (x.measureText(s).width <= max) return s; const k = letras(s); while (k.length > 1 && x.measureText(k.join('') + '…').width > max) k.pop(); return k.join('') + '…'; };
    const posterFin = (f, y) => {
      const P = 56, iz = M + P, cw = (ANC - P * 2 - 44) / 2, filasN = Math.max(f.top.length, f.palabras.length, 1);
      const datos = [['Mensajes', num(f.total)], f.racha && ['Racha', f.racha], f.emoji && ['Emoji', f.emoji], ['Por DM', f.tipo]].filter(Boolean);
      const hCols = 60 + filasN * 72, hDatos = Math.ceil(datos.length / 2) * 160, h = P + 116 + hCols + 40 + hDatos + P - 20;
      caja(M, y, ANC, h, 56, '#fff');
      let yy = y + P;
      gorda(x, 92); x.textBaseline = 'top'; x.fillStyle = grad(iz, 0, iz + 760, 0, ['#7b35f0', '#c42a9e', '#f5443b']); x.fillText('IG Wrapped ' + f.anio, iz, yy); yy += 116;
      [['Más hablado', f.top], ['Palabras', f.palabras]].forEach(([tit, xs], j) => {
        const gx = iz + j * (cw + 44); let fy = yy;
        letra(32, 600); x.fillStyle = '#6b6b72'; x.textBaseline = 'top'; x.fillText(tit, gx, fy); fy += 60;
        xs.slice(0, 5).forEach((v, i) => {
          x.fillStyle = grad(gx, 0, gx + 52, 0, ['#7b35f0', '#c42a9e']); x.beginPath(); x.arc(gx + 24, fy + 26, 24, 0, 7); x.fill();
          letra(28, 700); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(i + 1), gx + 24, fy + 27); x.textAlign = 'left';
          letra(42, 600); x.fillStyle = '#000'; x.fillText(corta(dice(v, oculto), cw - 70), gx + 66, fy + 28);
          fy += 72;
        });
      });
      yy += hCols + 10; caja(iz, yy, ANC - P * 2, 4, 2, '#efeff1'); yy += 30;
      datos.forEach(([tit, v], i) => {
        const gx = iz + (i % 2) * (cw + 44), gy = yy + Math.floor(i / 2) * 160;
        letra(32, 600); x.fillStyle = '#6b6b72'; x.textBaseline = 'top'; x.fillText(tit, gx, gy);
        let px = 84; gorda(x, px); while (px > 60 && x.measureText(v).width > cw) { px -= 4; gorda(x, px); }
        x.fillStyle = '#000';
        if (x.measureText(v).width <= cw) x.fillText(v, gx, gy + 44 + (84 - px) / 2);
        else { gorda(x, 50); parte(v, cw).slice(0, 2).forEach((l, k) => x.fillText(corta(l, cw), gx, gy + 40 + k * 52)); }
      });
      return y + h + 26;
    };
    const monta = (y) => {
      // Tu pregunta
      letra(50, 600);
      const q = parte(dice(c.q, oculto), ANC - 150), qw = masLarga(q) + 88, qh = q.length * 60 + 56;
      caja(W - M - qw, y, qw, qh, [56, 56, 12, 56], '#fff');
      x.fillStyle = '#000'; escribe(q, W - M - qw + 44, y + 28, 60, 2);
      y += qh + 34;
      letra(36, 600); x.fillStyle = '#fff'; x.textAlign = 'right'; x.fillText('Visto', W - M - 8, y); x.textAlign = 'left';
      y += 44;
      // Su respuesta
      const px = talla(a, ANC - SANGRIA - 130), alto = px * 1.02;
      gorda(x, px);
      const lin = parte(a, ANC - SANGRIA - 124), aw = masLarga(lin) + 120, ah = lin.length * alto + 100;
      caja(M + SANGRIA, y, aw, ah, [88, 88, 88, 18], '#000');
      x.fillStyle = '#fff';
      escribe(lin, M + SANGRIA + 60, y + 50, alto, px * 0.04);
      avatar(M + 42, y + ah - 42, 42);
      y += ah + 28;
      // Pegatinas
      if (filas) {
        const paso = c.filas ? 104 : 70, h = filas.length * paso + (c.filas ? 60 : 72), max = c.filas ? Math.max(...filas.map((f) => f[1]), 1) : 0, gx = M + 46, gw = ANC - 92;
        caja(M, y, ANC, h, 50, '#fff');
        let f = y + 40;
        for (const [n, v] of filas) {
          letra(42, 600); x.fillStyle = '#000'; x.textBaseline = 'middle';
          const der = c.filas ? num(v) : dice(v, oculto), cabe = gw - x.measureText(der).width - 36;
          let izq = dice(n, oculto);
          if (x.measureText(izq).width > cabe) { const k = letras(izq); while (k.length > 1 && x.measureText(k.join('') + '…').width > cabe) k.pop(); izq = k.join('') + '…'; }
          x.fillText(izq, gx, f + 26); x.textAlign = 'right'; x.fillText(der, gx + gw, f + 26); x.textAlign = 'left';
          if (c.filas) { caja(gx, f + 58, gw, 24, 12, '#efeff1'); caja(gx, f + 58, Math.max(24, (v / max) * gw), 24, 12, grad(gx, 0, gx + gw, 0, ['#7b35f0', '#c42a9e'])); }
          f += paso;
        }
        y += h + 26;
      }
      if (c.fin) y = posterFin(c.fin, y);
      if (c.meses) {
        const max = Math.max(...c.meses, 1), n = c.meses.length, gw = ANC - 92, w = (gw - (n - 1) * 14) / n;
        caja(M, y, ANC, 420, 50, '#fff');
        c.meses.forEach((v, i) => {
          const h = Math.max(10, (v / max) * 270), gx = M + 46 + i * (w + 14);
          caja(gx, y + 46 + 270 - h, w, h, Math.min(16, h / 2), grad(0, y + 46, 0, y + 316, ['#c42a9e', '#7b35f0']));
          letra(34, 600); x.fillStyle = '#000'; x.textAlign = 'center'; x.fillText(MES[i], gx + w / 2, y + 356); x.textAlign = 'left';
        });
        y += 446;
      }
      return c.t ? globoDice(frase(c, oculto), y) : y;
    };
    const base = () => { x.fillStyle = grad(W * 0.6, 0, W * 0.4, H, c.color); x.fillRect(0, 0, W, H); };
    const alto = monta(0);
    base();
    monta(c.fin ? Math.max(150, (H - 260 - alto) / 2) : Math.max(200, (H - alto) / 2 - 20));
    x.fillStyle = '#fff'; x.textBaseline = 'alphabetic'; x.textAlign = 'center';
    x.font = '54px Puntos, sans-serif'; x.fillText('Chismosa', W / 2, H - 190);
    letra(38, 700); x.fillText('IG Wrapped ' + ANIO, W / 2, H - 132);
    letra(34, 500); x.globalAlpha = 0.85; x.fillText('Haz el tuyo en ' + PORTADA.replace(/^https?:\/\//, '').replace(/\/$/, ''), W / 2, H - 80); x.globalAlpha = 1; x.textAlign = 'left';
  }
  let HOJA = null;
  const redibuja = () => dibuja(HOJA || V.cartas[V.i], !$('conNombres').checked);
  async function abreHoja(c) {
    HOJA = c;
    $('conNombres').checked = false; // siempre empieza tapado
    await document.fonts.ready;
    $('hoja').showModal();
    redibuja();
  }
  $('compartir').addEventListener('click', () => abreHoja(null));
  $('conNombres').addEventListener('change', redibuja);
  $('cerrarHoja').addEventListener('click', () => $('hoja').close());
  $('guardar').addEventListener('click', () => $('lienzo').toBlob(async (b) => {
    const f = new File([b], 'chismosa.png', { type: 'image/png' });
    if (matchMedia('(pointer: coarse)').matches && navigator.canShare && navigator.canShare({ files: [f] })) {
      try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === 'AbortError') return; }
    }
    const u = URL.createObjectURL(b), a = el('a');
    a.href = u; a.download = f.name; a.click();
    setTimeout(() => URL.revokeObjectURL(u), 5000);
  }, 'image/png'));

  /* ---- Año y enlace oficial ---- */
  const hoy = new Date(), ANIO = hoy.getMonth() === 0 ? hoy.getFullYear() - 1 : hoy.getFullYear();
  for (const x of document.querySelectorAll('[data-anio]')) x.textContent = ANIO;
  const enl = new URL($('pedir').href);
  Object.entries({
    source: 'external', account_type: '1', 'sections[0]': 'IG_MESSAGES', format: 'JSON', quality: 'LOW', date_range: 'CUSTOM',
    start: String(new Date(ANIO, 0, 1).getTime() / 1000), end: String(new Date(ANIO + 1, 0, 1).getTime() / 1000 - 1)
  }).forEach(([k, v]) => enl.searchParams.set(k, v));
  $('pedir').href = enl.href;
  // En Android, Instagram abre en su app cualquier enlace del Centro de cuentas: se va directo a exportar.
  // En iPhone solo abre en la app una página que no es esta, así que ahí se sigue la ruta.
  if (/Android/i.test(navigator.userAgent)) {
    $('abrirApp').href = enl.href; $('abrirApp').textContent = 'Ir a exportar en Instagram';
    $('introApp').textContent = 'El botón te lleva a la pantalla de exportar dentro de Instagram. Si te sale otra cosa, toca esto por orden:';
  }
  // Dónde está el ZIP: solo se ve la explicación de tu sistema
  const SO = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent)) ? 'ios' : /Android/i.test(navigator.userAgent) ? 'android' : 'pc';
  for (const x of document.querySelectorAll('[data-so]')) x.hidden = x.dataset.so !== SO;
  // En el ordenador no hay app: el botón grande pasa a ser el de la web
  if (!matchMedia('(pointer: coarse)').matches) {
    $('enApp').hidden = true; $('enPc').hidden = false;
    $('pedir').className = 'boton'; $('pedir').textContent = 'Abrir Instagram'; $('enPc').after($('pedir'));
    $('enWeb').textContent = 'Comprueba que la dirección es accountscenter.instagram.com. Si te pide entrar, es la página de Instagram: aquí no se escribe nunca la contraseña.';
  }

  /* ---- Apuesta: lo único que se guarda, y solo en este navegador ---- */
  const CLAVE = 'chismosa.apuesta';
  function leeApuesta() {
    try {
      const j = JSON.parse(localStorage.getItem(CLAVE));
      if (!j || typeof j !== 'object') return null;
      return { persona: String(j.persona || '').slice(0, 60), emoji: String(j.emoji || '').slice(0, 8), rango: Number.isInteger(j.rango) ? j.rango : -1, tipo: Object.hasOwn(TIPOS, j.tipo) ? j.tipo : '' };
    } catch { return null; }
  }
  function estadoApuesta() {
    const hay = !!leeApuesta(), e = $('estadoApuesta');
    $('abrirApuesta').textContent = hay ? 'Cambiar mi apuesta' : 'Hacer mi apuesta';
    e.hidden = !hay;
    if (!hay) return;
    const b = el('button', 'boton suave', 'Borrarla');
    b.type = 'button';
    b.addEventListener('click', () => { try { localStorage.removeItem(CLAVE); } catch { /* sin almacenamiento */ } estadoApuesta(); $('abrirApuesta').focus(); });
    const s = el('button', 'boton', 'Subirla a mi story'); s.type = 'button';
    s.addEventListener('click', () => abreHoja(cartaApuesta(leeApuesta())));
    e.replaceChildren('Apuesta guardada en este móvil. Ábrelo aquí mismo cuando tengas el ZIP. ', el('span', 'botones', s, b));
  }
  // La apuesta como imagen de story: te comprometes en público y tus amigos ven dónde hacerlo
  const cartaApuesta = (a) => ({
    q: '¿Con quién he hablado más en ' + ANIO + '?', a: a.persona ? [N(a.persona)] : 'Ni idea',
    t: 'Es mi apuesta. Lo descubro en cuanto me llegue el ZIP. ¿Y tú con quién hablas más?',
    resumen: [RANGOS[a.rango] && ['Mensajes', RANGOS[a.rango][0]], a.emoji && ['Emoji', a.emoji], TIPOS[a.tipo] && ['Por DM', TIPOS[a.tipo][0]]].filter(Boolean),
    color: COL[1]
  });

  /* ---- Recordatorio: se crea en tu móvil, no se manda nada ---- */
  const dentro = (dias) => { const d = new Date(); d.setDate(d.getDate() + dias); d.setHours(19, 0, 0, 0); return d; };
  const hora = (d) => d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0') + 'T' + String(d.getHours()).padStart(2, '0') + String(d.getMinutes()).padStart(2, '0') + '00';
  const RECUERDA = () => ({ tit: 'Abrir mi IG Wrapped ' + ANIO, txt: 'Busca el correo de Instagram con tu archivo, descarga el ZIP y ábrelo en ' + location.origin + '/', ini: dentro(2) });
  $('recordar').addEventListener('click', () => {
    const r = RECUERDA(), fin = new Date(r.ini.getTime() + 15 * 60000), esc = (s) => s.replace(/[\\,;]/g, (c) => '\\' + c);
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Chismosa//ES', 'BEGIN:VEVENT', 'UID:' + crypto.randomUUID() + '@chismosa',
      'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z', 'DTSTART:' + hora(r.ini), 'DTEND:' + hora(fin),
      'SUMMARY:' + esc(r.tit), 'DESCRIPTION:' + esc(r.txt), 'URL:' + location.origin + '/',
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + esc(r.tit), 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const u = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })), a = el('a');
    a.href = u; a.download = 'ig-wrapped.ics'; a.click();
    setTimeout(() => URL.revokeObjectURL(u), 5000);
    $('recordado').hidden = false;
  });
  const google = () => {
    const r = RECUERDA(), u = new URL('https://calendar.google.com/calendar/render');
    u.searchParams.set('action', 'TEMPLATE'); u.searchParams.set('text', r.tit); u.searchParams.set('details', r.txt);
    u.searchParams.set('dates', hora(r.ini) + '/' + hora(new Date(r.ini.getTime() + 15 * 60000)));
    $('recordarGoogle').href = u.href;
  };
  $('recordarGoogle').addEventListener('click', google);
  google();

  const PREG = [
    { q: '¿Con quién crees que has hablado más?', k: 'persona' },
    { q: '¿Cuántos mensajes llevas este año?', k: 'rango', op: RANGOS.map((r, i) => [r[0], i]) },
    { q: '¿Cuál es tu emoji del año?', k: 'emoji', op: ['😂', '😭', '❤️', '💀', '🔥', '😍', '🥹', '👀', '🫶', '🙏', '😅', '👍'].map((e) => [e, e]) },
    { q: '¿Cómo eres por DM?', k: 'tipo', op: Object.keys(TIPOS).map((t) => [TIPOS[t][0], t]) }
  ];
  let paso = 0, resp = {};
  function pideApuesta() {
    const p = PREG[paso];
    $('pregunta').textContent = p.q;
    $('sigApuesta').textContent = paso === PREG.length - 1 ? 'Guardar apuesta' : 'Siguiente';
    if (!p.op) {
      const i = el('input'); i.type = 'text'; i.maxLength = 60; i.autocomplete = 'off'; i.value = resp.persona || '';
      i.placeholder = 'Su nombre en Instagram'; i.setAttribute('aria-labelledby', 'pregunta');
      $('opciones').replaceChildren(i); i.focus();
    } else $('opciones').replaceChildren(...p.op.map(([t, v]) => {
      const i = el('input'); i.type = 'radio'; i.name = 'op'; i.value = String(v); i.checked = resp[p.k] === v;
      i.addEventListener('change', () => { resp[p.k] = v; });
      return el('label', 'opcion', i, el('span', '', t));
    }));
  }
  function avanza() {
    if (!PREG[paso].op) resp.persona = $('opciones').querySelector('input').value.trim();
    if (++paso < PREG.length) return pideApuesta();
    try { localStorage.setItem(CLAVE, JSON.stringify(resp)); } catch { /* sin almacenamiento */ }
    $('apuesta').close();
    estadoApuesta();
  }
  $('abrirApuesta').addEventListener('click', () => { paso = 0; resp = leeApuesta() || {}; $('apuesta').showModal(); pideApuesta(); });
  $('sigApuesta').addEventListener('click', avanza);
  $('formApuesta').addEventListener('submit', (e) => { e.preventDefault(); avanza(); });
  $('salirApuesta').addEventListener('click', () => $('apuesta').close());
  estadoApuesta();

  /* ---- Resultado guardado: nombres y números, nunca mensajes ---- */
  const CAJA = 'chismosa.resultado';
  function guardado() {
    try { const j = JSON.parse(localStorage.getItem(CAJA)); return j && j.v === 2 && j.R && Number.isInteger(j.R.anio) && Array.isArray(j.R.gente) ? j.R : null; } catch { return null; }
  }
  function estadoGuardado() {
    const R = guardado();
    $('guardado').hidden = !R;
    if (R) $('anioGuardado').textContent = R.anio;
    estadoReto();
  }
  function guarda(R) { try { localStorage.setItem(CAJA, JSON.stringify({ v: 2, R })); } catch { /* sin almacenamiento: se ve igual, pero no se guarda */ } estadoGuardado(); }
  const olvida = () => { try { localStorage.removeItem(CAJA); } catch { /* sin almacenamiento */ } estadoGuardado(); };
  $('verGuardado').addEventListener('click', () => {
    const R = guardado();
    try { ensena(R, 'Tu ' + R.anio); } catch { olvida(); }
  });
  $('borrarGuardado').addEventListener('click', () => { olvida(); $('verDemo').focus(); });

  /* ---- Archivo ---- */
  const aviso = (t) => { $('aviso').hidden = !t; $('aviso').textContent = t || ''; };
  let ocupado = false;
  function remata(ex, yo) {
    const R = EV.analiza(ex, yo, ANIO, Date.now());
    if (R.total < 20) return aviso('Hay muy pocos mensajes de ' + ANIO + ' en este archivo. Pídelo otra vez con el botón del paso 1, que ya elige las fechas.');
    guarda(R);
    aviso(ex.rotos ? 'Archivos del ZIP que no se han podido leer: ' + num(ex.rotos) + '. El resumen no los cuenta.' : '');
    ensena(R, 'Tu ' + ANIO);
  }
  async function procesa(files) {
    files = [...files];
    if (!files.length || ocupado) return;
    ocupado = true;
    $('quien').hidden = true;
    aviso('');
    $('sueltaTexto').textContent = 'Leyendo tu año…';
    try {
      const ex = await EV.lee(files, (p) => { $('sueltaTexto').textContent = 'Leyendo tu año… ' + Math.round(p * 100) + ' %'; });
      const yo = EV.candidatosYo(ex.hilos);
      if (yo.length === 1) remata(ex, yo[0]);
      else if (yo.length) {
        $('quien').replaceChildren(el('p', '', '¿Cuál de estos nombres es el tuyo?'), ...yo.map((n) => {
          const b = el('button', 'boton suave', n); b.type = 'button';
          b.addEventListener('click', () => { $('quien').hidden = true; remata(ex, n); });
          return b;
        }));
        $('quien').hidden = false;
      } else aviso('No hay conversaciones en este archivo.');
    } catch (e) {
      aviso(e instanceof EVZip.ErrorZip ? e.message : 'No se ha podido leer el ZIP. Descárgalo otra vez de Instagram y prueba de nuevo.');
    } finally {
      ocupado = false;
      $('sueltaTexto').textContent = 'Elegir el ZIP';
      $('archivo').value = '';
    }
  }
  $('archivo').addEventListener('change', (e) => procesa(e.target.files));
  for (const t of ['dragover', 'drop']) addEventListener(t, (e) => e.preventDefault());
  $('suelta').addEventListener('dragenter', () => $('suelta').classList.add('encima'));
  $('suelta').addEventListener('dragleave', () => $('suelta').classList.remove('encima'));
  $('suelta').addEventListener('drop', (e) => { $('suelta').classList.remove('encima'); procesa(e.dataTransfer.files); });

  /* ---- Tu año, con lo que puedes hacer después ---- */
  function ensena(R, etiqueta, ejemplo) {
    const C = cartas(R, ejemplo ? null : leeApuesta()), fin = C[C.length - 1];
    fin.acciones = [[ejemplo ? 'Ver comparación' : 'Compararme', () => (ejemplo ? comparaEjemplo() : pideComparar(R))]];
    if (EVRegalo.visible() && R.gente.length) {
      fin.acciones.push(['Hacer un regalo', () => pideRegalo(R)]);
      const r = R.racha && C.find((c) => c.q.startsWith('¿Cuál es mi racha'));
      if (r) r.acciones = [['Regalárselo', () => pideRegalo(R, R.gente.findIndex((p) => p.nombre === R.racha.nombre))]];
    }
    abre(C, etiqueta);
  }

  /* ---- Comparar ---- */
  const RETO = 'chismosa.reto', H = { N, num, plural, rato, tipo: (t) => TIPOS[t][0] };
  const corto = (n) => EVCompara.nombre(n).split(' ')[0] || '';
  const eligeGente = (sel, R, i, vacio) => {
    const ops = R.gente.map((p, k) => { const o = el('option', '', p.nombre); o.value = String(k); return o; });
    if (vacio) { const o = el('option', '', vacio); o.value = '-1'; ops.push(o); }
    sel.replaceChildren(...ops);
    sel.value = String(i);
  };
  let RC = null;
  function pideComparar(R, i = 0) {
    RC = R;
    eligeGente($('conQuien'), R, R.gente.length ? i : -1, 'No sale en esta lista');
    if (!$('miNombre').value) $('miNombre').value = corto(R.yo);
    $('avisoEnlace').hidden = true;
    estadoEnlace();
    $('comparar').showModal();
  }
  function estadoEnlace() {
    const p = EVCompara.paquete(RC, $('miNombre').value, Number($('conQuien').value));
    $('mandar').disabled = $('copiar').disabled = !p;
    if (!p) { $('lleva').textContent = 'Escribe tu nombre para crear el enlace.'; return null; }
    const x = ['tus ' + num(p.total) + ' mensajes', p.puesto && 'que es tu nº ' + num(p.puesto), 'lo que tardas en contestar', 'las preguntas que dejas sin contestar', p.reels && 'cuántos reels mandas', p.racha && 'tu racha', 'cuánto trasnochas', p.palabra && 'tu palabra («' + p.palabra + '»)', p.emoji && 'tu emoji (' + p.emoji + ')', 'tu personalidad'].filter(Boolean);
    const u = x.pop();
    $('lleva').textContent = 'El enlace lleva tu nombre' + (p.para ? ', el suyo' : '') + ', ' + x.join(', ') + ' y ' + u + '. Ningún mensaje. Quien tenga el enlace puede verlo.';
    return location.origin + location.pathname + '#c=' + EVCompara.codifica(p);
  }
  $('miNombre').addEventListener('input', estadoEnlace);
  $('conQuien').addEventListener('change', estadoEnlace);
  const avisa = (t) => { $('avisoEnlace').textContent = t; $('avisoEnlace').hidden = false; };
  async function copia(u) {
    try { await navigator.clipboard.writeText(u); avisa('Enlace copiado. Pégalo en vuestro chat.'); } catch { avisa('No se ha podido copiar. Cópialo a mano: ' + u); }
  }
  $('copiar').addEventListener('click', () => { const u = estadoEnlace(); if (u) copia(u); });
  $('mandar').addEventListener('click', async () => {
    const u = estadoEnlace();
    if (!u) return;
    if (!navigator.share) return copia(u);
    try { await navigator.share({ text: 'He hecho mi año en DMs. Haz el tuyo y nos comparamos:', url: u }); } catch (e) { if (e.name !== 'AbortError') copia(u); }
  });
  for (const b of document.querySelectorAll('dialog [data-cerrar]')) b.addEventListener('click', () => b.closest('dialog').close());

  // Lo que llega se guarda aquí, porque el ZIP de quien lo recibe puede tardar.
  const reto = () => { try { return EVCompara.lee(localStorage.getItem(RETO) || ''); } catch { return null; } };
  function recibe() {
    const m = /^#c=(.+)$/.exec(location.hash);
    if (!m) return;
    history.replaceState(null, '', location.pathname);
    if (!EVCompara.lee(m[1])) return aviso('Ese enlace de comparación está incompleto. Pide que te lo manden otra vez.');
    try { localStorage.setItem(RETO, m[1]); } catch { /* sin almacenamiento */ }
    estadoReto();
    scrollTo(0, 0);
  }
  const busca = (R, n) => { const x = EV.slug(n); return x.length < 2 ? -1 : R.gente.findIndex((p) => p.slugs.some((s) => s && (s.startsWith(x) || (s.length > 3 && x.startsWith(s))))); };
  function estadoReto() {
    const o = reto(), R = guardado();
    $('reto').hidden = !o;
    if (!o) return;
    const otroAnio = R && R.anio !== o.anio;
    $('retoTexto').textContent = o.yo + ' quiere compararse contigo.';
    $('retoNota').textContent = !R ? 'Haz tu año con los pasos de abajo y la comparación saldrá aquí.' : otroAnio ? 'Su resultado es de ' + o.anio + ' y el tuyo de ' + R.anio + '. Tienen que ser del mismo año.' : '¿Quién es en tus chats?';
    $('retoQuien').hidden = $('verReto').hidden = !R || otroAnio;
    if (R && !otroAnio) eligeGente($('retoQuien'), R, busca(R, o.yo), 'No sale en esta lista');
  }
  $('verReto').addEventListener('click', () => {
    const o = reto(), R = guardado(), i = Number($('retoQuien').value);
    if (!o || !R) return;
    const C = EVCompara.cartas(o, R, i, H);
    C[C.length - 1].acciones = [['Mandarle el mío', () => pideComparar(R, i)]];
    abre(C, 'Con ' + o.yo);
  });
  $('borrarReto').addEventListener('click', () => { try { localStorage.removeItem(RETO); } catch { /* sin almacenamiento */ } estadoReto(); });
  $('compararGuardado').addEventListener('click', () => { const R = guardado(); if (R) pideComparar(R); });

  /* ---- Regalo ---- */
  const RG = { R: null, lista: [], tipo: 'poster', frase: 0, color: 0 };
  function fichas(caja, lista, actual, elige) {
    $(caja).replaceChildren(...lista.map(([t, v, c]) => {
      const i = el('input'), s = el('span', c ? 'tinta' : '', c ? '' : t);
      i.type = 'radio'; i.name = caja; i.checked = v === actual;
      i.addEventListener('change', () => { elige(v); pintaRegalo(); });
      if (c) { s.style.background = fondo(c); i.setAttribute('aria-label', t); }
      return el('label', 'opcion', i, s);
    }));
  }
  function opcionesRegalo() {
    const i = Number($('paraQuien').value);
    RG.lista = EVRegalo.frases(RG.R.gente[i], i, RG.R.anio);
    RG.frase = 0;
    $('paraNombre').value = corto(RG.R.gente[i].nombre);
    fichas('fraseRegalo', RG.lista.map((f, k) => [f.corta, k]), 0, (v) => { RG.frase = v; });
    pintaRegalo();
  }
  function pintaRegalo() {
    const o = Object.assign({ tipo: RG.tipo, color: COL[RG.color], nColor: RG.color + 1, para: EVCompara.nombre($('paraNombre').value), de: EVCompara.nombre($('deNombre').value) }, RG.lista[RG.frase]);
    EVRegalo.dibuja($('lienzoRegalo'), o);
    const ya = EVRegalo.enVenta(RG.tipo);
    $('pedirRegalo').hidden = !ya; $('pronto').hidden = ya;
    if (ya) $('pedirRegalo').href = EVRegalo.pedido(RG.tipo, o); else $('pedirRegalo').removeAttribute('href');
  }
  async function pideRegalo(R, i = 0) {
    RG.R = R;
    eligeGente($('paraQuien'), R, Math.max(0, i));
    $('deNombre').value = corto(R.yo);
    fichas('tipoRegalo', [['Póster', 'poster'], ['Funda', 'funda']], RG.tipo, (v) => { RG.tipo = v; });
    fichas('colorRegalo', COL.map((c, k) => ['Color ' + (k + 1), k, c]), RG.color, (v) => { RG.color = v; });
    await document.fonts.ready;
    opcionesRegalo();
    $('regalo').showModal();
  }
  $('paraQuien').addEventListener('change', opcionesRegalo);
  for (const k of ['paraNombre', 'deNombre']) $(k).addEventListener('input', pintaRegalo);
  $('regaloGuardado').hidden = !EVRegalo.visible();
  $('regaloGuardado').addEventListener('click', () => { const R = guardado(); if (R && R.gente.length) pideRegalo(R); });

  /* ---- Ejemplo ---- */
  let RD = null;
  function demo() {
    if (!RD) {
      const D = EVDemo(ANIO, Math.min(Date.now(), new Date(ANIO + 1, 0, 1).getTime()));
      RD = EV.analiza(D.ex, D.yo, ANIO, Date.now());
      RD.yo = 'Sara';
    }
    return RD;
  }
  const comparaEjemplo = () => abre(EVCompara.cartas({ anio: ANIO, yo: 'Lucía', para: 'Sara', puesto: 3, juntos: 6425, total: 24310, lat: 41, sin: 14, racha: 61, reels: 97, noche: 8, palabra: 'plan', emoji: '💀', tipo: 'reels' }, demo(), 0, H), 'Ejemplo');
  const verEjemplo = () => document.fonts.load('800 40px Gorda').then(() => ensena(demo(), 'Ejemplo', true));
  $('verDemo').addEventListener('click', verEjemplo);
  $('verDemoArriba').addEventListener('click', verEjemplo);

  estadoGuardado();
  recibe();
  addEventListener('hashchange', recibe);
  const PORTADA = location.hostname === 'localhost' ? 'http://localhost:4321/' : 'https://' + location.hostname.replace(/^ver[.-]/, '') + '/';
  for (const a of document.querySelectorAll('[data-portada]')) a.href = PORTADA;
  // Si vienes de la portada a ver el ejemplo, al cerrar vuelves a la portada
  if (location.hash === '#ejemplo') { history.replaceState(null, '', location.pathname); V.vuelve = PORTADA; verEjemplo(); }
})();
