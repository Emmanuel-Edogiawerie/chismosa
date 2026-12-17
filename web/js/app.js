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
  const COL = ['#ff390b', '#c3ea3b', '#a58bff', '#3fd0d4', '#ff8fc0', '#ffc933'];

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
      q: 'Resúmeme el año', a: jugadas ? 'Te conoces un ' + num((aciertos / jugadas) * 100) + ' %' : 'Mi ' + R.anio + ' en DMs',
      resumen: [
        ['Mensajes', num(R.total)], R.top[0] && ['Más hablado', [N(R.top[0].nombre)]], R.fan && ['Mayor fan', [N(R.fan.nombre)]],
        R.revelacion && ['Revelación', [N(R.revelacion.nombre)]], R.racha && ['Racha', plural(R.racha.racha.n, 'día', 'días')],
        R.palabras[0] && ['Palabra', R.palabras[0][0]], R.emojis[0] && ['Emoji', R.emojis[0][0]], ['Por\u00a0DM', tit]
      ].filter(Boolean)
    });
    C.forEach((c, i) => { c.color = COL[i % COL.length]; });
    return C;
  }

  // La respuesta va en la letra de puntos de OSA. Si no cabe legible, en la letra normal.
  const regla = document.createElement('canvas').getContext('2d');
  const enGrande = (s) => s.replace(/•/g, '.');
  // Ancho de la línea más larga, para que el globo se ciña al texto.
  function masAncha(s, max) {
    regla.font = '100px Puntos';
    const mide = (x) => regla.measureText(x).width / 100;
    let l = '', m = 0;
    for (const w of s.split(/\s+/)) { const j = l ? l + ' ' + w : w; if (l && mide(j) > max) l = w; else l = j; m = Math.max(m, mide(l)); }
    return m;
  }
  function talla(s, ancho) {
    const l = letras(s).length;
    if (!/[\p{L}\p{N}]/u.test(s)) return { px: ancho * 0.3, puntos: true };
    regla.font = '100px Puntos';
    const w = Math.max(...s.split(/\s+/).map((p) => regla.measureText(p).width)) / 100;
    const px = Math.min(ancho * (l <= 7 ? 0.24 : l <= 16 ? 0.155 : 0.112), (ancho * 0.98) / w);
    return px >= ancho * 0.085 && l <= 40 ? { px, puntos: true } : { px: ancho * (l <= 40 ? 0.13 : 0.1), puntos: false };
  }
  const frase = (c, oculto) => { const s = dice(c.t || '', oculto); return c.may ? s.charAt(0).toUpperCase() + s.slice(1) : s; };

  function pinta(c, oculto, ancho) {
    const a = enGrande(dice(c.a, oculto)), e = el('div', 'carta'), t = talla(a, ancho - 44);
    const g = el('p', 'globo yo' + (t.puntos ? '' : ' letra'), a), pol = el('img');
    g.style.fontSize = t.px + 'px';
    if (t.puntos) g.style.maxWidth = Math.ceil(masAncha(a, (ancho - 44) / t.px) * t.px) + 46 + 'px';
    pol.src = 'polilla.svg'; pol.alt = '';
    e.append(el('p', 'globo ellos', c.q), g, el('p', 'recibo luego', pol, 'Visto'));
    if (c.ap) e.append(el('p', 'apostaste luego', dice(c.ap, oculto)));
    if (c.filas) {
      const max = Math.max(...c.filas.map((f) => f[1]), 1);
      e.append(el('div', 'filas luego', ...c.filas.map(([n, v]) => {
        const b = el('i'); b.style.width = (v / max) * 100 + '%';
        return el('div', 'fila', el('div', '', el('span', '', dice(n, oculto)), el('span', '', num(v))), b);
      })));
    }
    if (c.meses) {
      const max = Math.max(...c.meses, 1);
      e.append(el('div', 'meses luego', ...c.meses.map((v, i) => { const b = el('i'); b.style.height = (v / max) * 82 + '%'; return el('div', '', b, MES[i]); })));
    }
    if (c.resumen) e.append(el('div', 'filas luego', ...c.resumen.map(([k, v]) => el('div', 'fila', el('div', '', el('span', '', k), el('span', '', dice(v, oculto)))))));
    if (c.t) e.append(el('p', 'texto luego', frase(c, oculto)));
    return e;
  }

  /* ---- Visor ---- */
  const V = { cartas: [], i: 0, oculto: false, tic: 0, foco: null };
  function muestra(animar) {
    const c = V.cartas[V.i], esc = $('escena'), e = pinta(c, V.oculto, esc.clientWidth);
    document.querySelector('.marco').style.setProperty('--fondo', c.color);
    [...$('barras').children].forEach((b, i) => b.classList.toggle('ya', i <= V.i));
    $('atras').disabled = V.i === 0;
    $('sigue').textContent = V.i === V.cartas.length - 1 ? 'Terminar' : 'Siguiente';
    if (c.otra) {
      const b = el('button', 'otra luego', 'No, otra persona');
      b.type = 'button';
      b.addEventListener('click', (ev) => { ev.stopPropagation(); V.cartas[V.i] = Object.assign(c.otra(), { color: c.color }); muestra(true); });
      e.append(b);
    }
    clearTimeout(V.tic);
    esc.replaceChildren(e);
    esc.scrollTop = 0;
    if (!animar || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const g = e.querySelector('.yo'), txt = g.textContent;
    g.replaceChildren(el('span', 'puntos', el('i'), el('i'), el('i')));
    e.classList.add('escribiendo');
    V.tic = setTimeout(() => { g.textContent = txt; e.classList.remove('escribiendo'); e.classList.add('entra'); }, 750);
  }
  function abre(lista, etiqueta) {
    V.cartas = lista; V.i = 0; V.oculto = false; V.foco = document.activeElement;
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
    if ($('visor').hidden || $('hoja').open) return;
    if (e.key === 'ArrowRight') mueve(1);
    else if (e.key === 'ArrowLeft') mueve(-1);
    else if (e.key === 'Escape') cierra();
  });

  /* ---- Imagen para stories ---- */
  const POLILLA = new Image();
  POLILLA.src = 'polilla.svg';
  function dibuja(c, oculto) {
    const L = $('lienzo'), x = L.getContext('2d'), W = 1080, H = 1920, M = 84, tinta = '#000';
    const pon = (px, peso, ancho) => { x.font = `${peso} ${ancho || 'normal'} ${px}px Bricolage, sans-serif`; if ('fontStretch' in x) x.fontStretch = ancho || 'normal'; };
    const parte = (s, max) => {
      const r = []; let l = '';
      for (const w of s.split(' ')) {
        if (l && x.measureText(l + ' ' + w).width > max) { r.push(l); l = ''; }
        l = l ? l + ' ' + w : w;
        while (x.measureText(l).width > max && letras(l).length > 1) { let k = letras(l), n = k.length; while (n > 1 && x.measureText(k.slice(0, n).join('')).width > max) n--; r.push(k.slice(0, n).join('')); l = k.slice(n).join(''); }
      }
      if (l) r.push(l);
      return r;
    };
    const globo = (lin, px, alto, lado, y, fondo, col, mx, my, rad) => {
      const w = Math.max(...lin.map((l) => x.measureText(l).width)) + mx * 2, h = lin.length * alto + my * 2, gx = lado ? W - M - w : M;
      x.fillStyle = fondo; x.beginPath(); x.roundRect(gx, y, w, h, lado ? [rad, rad, 14, rad] : [rad, rad, rad, 14]); x.fill();
      x.fillStyle = col; x.textBaseline = 'middle';
      lin.forEach((l, i) => x.fillText(l, gx + mx, y + my + alto * (i + 0.5) + px * 0.04));
      return h;
    };
    const a = enGrande(dice(c.a, oculto));
    const monta = (real) => {
      let y = real;
      pon(50, 600); y += globo(parte(c.q, W - M * 2 - 100), 50, 60, 0, y, '#fff', tinta, 44, 30, 56) + 34;
      const t = talla(a, W - M * 2 - 124);
      let px = t.px, lin;
      for (;;) {
        if (t.puntos) x.font = px + 'px Puntos, Bricolage, sans-serif'; else pon(px, 800, 'condensed');
        lin = parte(a, W - M * 2 - 120);
        if (lin.length <= 4 || px < 60) break;
        px -= 8;
      }
      y += globo(lin, px * (t.puntos ? 1.6 : 1), px * 1.14, 1, y, tinta, c.color, 60, 50, 92) + 26;
      // Visto, con la polilla
      pon(38, 600);
      const vx = W - M - x.measureText('Visto').width;
      x.fillStyle = tinta; x.textBaseline = 'middle'; x.fillText('Visto', vx, y + 30);
      x.fillStyle = '#fff'; x.beginPath(); x.arc(vx - 44, y + 28, 29, 0, 7); x.fill();
      if (POLILLA.complete && POLILLA.naturalWidth) x.drawImage(POLILLA, vx - 62, y + 10, 36, 36);
      y += 92;
      x.fillStyle = tinta; x.textBaseline = 'alphabetic';
      const filas = c.filas || c.resumen;
      if (filas) {
        const max = c.filas ? Math.max(...c.filas.map((f) => f[1]), 1) : 0;
        for (const [n, v] of filas) {
          pon(44, 600);
          const der = c.filas ? num(v) : dice(v, oculto);
          let izq = dice(n, oculto);
          const cabe = W - M * 2 - x.measureText(der).width - 40;
          if (x.measureText(izq).width > cabe) { let k = letras(izq); while (k.length > 1 && x.measureText(k.join('') + '…').width > cabe) k.pop(); izq = k.join('') + '…'; }
          y += 44; x.textAlign = 'left'; x.fillText(izq, M, y); x.textAlign = 'right'; x.fillText(der, W - M, y); x.textAlign = 'left';
          y += 18;
          if (c.filas) { x.beginPath(); x.roundRect(M, y, Math.max(26, (v / max) * (W - M * 2)), 26, [13, 13, 4, 13]); x.fill(); y += 26; }
          y += 24;
        }
        y += 14;
      }
      if (c.meses) {
        const max = Math.max(...c.meses, 1), n = c.meses.length, w = (W - M * 2 - (n - 1) * 14) / n;
        c.meses.forEach((v, i) => {
          const h = Math.max(8, (v / max) * 270), gx = M + i * (w + 14);
          x.beginPath(); x.roundRect(gx, y + 270 - h, w, h, Math.min(16, h / 2)); x.fill();
          pon(34, 600); x.textAlign = 'center'; x.fillText(MES[i], gx + w / 2, y + 318); x.textAlign = 'left';
        });
        y += 370;
      }
      if (c.t) { pon(46, 500); for (const l of parte(frase(c, oculto), W - M * 2)) { y += 60; x.fillText(l, M, y); } }
      return y;
    };
    x.fillStyle = c.color; x.fillRect(0, 0, W, H);
    const alto = monta(0);
    x.fillStyle = c.color; x.fillRect(0, 0, W, H);
    monta(Math.max(190, (H - alto) / 2 - 30));
    x.font = '52px Puntos, sans-serif'; x.fillStyle = tinta; x.textAlign = 'center'; x.fillText('Chismosa', W / 2, H - 110); x.textAlign = 'left';
  }
  const redibuja = () => dibuja(V.cartas[V.i], !$('conNombres').checked);
  $('compartir').addEventListener('click', async () => {
    $('conNombres').checked = false; // siempre empieza tapado
    await document.fonts.ready;
    $('hoja').showModal();
    redibuja();
  });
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
  const enl = new URL($('pedir').href);
  Object.entries({
    source: 'external', account_type: '1', 'sections[0]': 'IG_MESSAGES', format: 'JSON', quality: 'LOW', date_range: 'CUSTOM',
    start: String(new Date(ANIO, 0, 1).getTime() / 1000), end: String(new Date(ANIO + 1, 0, 1).getTime() / 1000 - 1)
  }).forEach(([k, v]) => enl.searchParams.set(k, v));
  $('pedir').href = enl.href;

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
    e.replaceChildren('Apuesta guardada en este móvil. Ábrelo aquí mismo cuando tengas el ZIP. ', b);
  }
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
    try { const j = JSON.parse(localStorage.getItem(CAJA)); return j && j.v === 1 && j.R && Number.isInteger(j.R.anio) ? j.R : null; } catch { return null; }
  }
  function estadoGuardado() {
    const R = guardado();
    $('guardado').hidden = !R;
    if (R) $('anioGuardado').textContent = R.anio;
  }
  function guarda(R) { try { localStorage.setItem(CAJA, JSON.stringify({ v: 1, R })); } catch { /* sin almacenamiento: se ve igual, pero no se guarda */ } estadoGuardado(); }
  const olvida = () => { try { localStorage.removeItem(CAJA); } catch { /* sin almacenamiento */ } estadoGuardado(); };
  $('verGuardado').addEventListener('click', () => {
    const R = guardado();
    try { abre(cartas(R, leeApuesta()), 'Tu ' + R.anio); } catch { olvida(); }
  });
  $('borrarGuardado').addEventListener('click', () => { olvida(); $('verDemo').focus(); });
  estadoGuardado();

  /* ---- Archivo ---- */
  const aviso = (t) => { $('aviso').hidden = !t; $('aviso').textContent = t || ''; };
  let ocupado = false;
  function remata(ex, yo) {
    const R = EV.analiza(ex, yo, ANIO, Date.now());
    if (R.total < 20) return aviso('Hay muy pocos mensajes de ' + ANIO + ' en este archivo. Pídelo otra vez con el botón del paso 1, que ya elige las fechas.');
    guarda(R);
    aviso(ex.rotos ? 'Archivos del ZIP que no se han podido leer: ' + num(ex.rotos) + '. El resumen no los cuenta.' : '');
    abre(cartas(R, leeApuesta()), 'Tu ' + ANIO);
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

  /* ---- Ejemplo ---- */
  const D = EVDemo(ANIO, Math.min(Date.now(), new Date(ANIO + 1, 0, 1).getTime()));
  const demo = () => cartas(EV.analiza(D.ex, D.yo, ANIO, Date.now()), null);
  $('verDemo').addEventListener('click', () => abre(demo(), 'Ejemplo'));
  const fan = demo().find((c) => c.q.includes('fan'));
  if (fan) document.fonts.load('40px Puntos').then(() => $('muestra').append(pinta(fan, false, 300)), () => {});
})();
