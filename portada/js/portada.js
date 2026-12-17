// El lector del ZIP vive en otra dirección (ver.dominio), sin anuncios. Así nada de esta página puede leer tu resultado.
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const local = location.hostname === 'localhost';
  // Gratis: chismosa.pages.dev -> ver-chismosa.pages.dev. Con dominio propio: chismosa.es -> ver.chismosa.es
  const h = location.hostname.replace(/^www\./, ''), gratis = h.endsWith('.pages.dev');
  const LECTOR = local ? 'http://localhost:4322/' : 'https://' + (gratis ? 'ver-' : 'ver.') + h + '/';
  for (const a of document.querySelectorAll('[data-lector]')) a.href = LECTOR + a.dataset.lector;
  // El Wrapped es del año que acaba: en enero todavía se hace el del año anterior.
  const hoy = new Date(), ANIO = hoy.getMonth() === 0 ? hoy.getFullYear() - 1 : hoy.getFullYear();
  for (const x of document.querySelectorAll('[data-anio]')) x.textContent = ANIO;

  /* ---- Stories de Emms: se abren al tocar la polilla con el aro ---- */
  const IG = 'emmscodes';
  const el = (tag, clase, ...hijos) => { const e = document.createElement(tag); if (clase) e.className = clase; e.append(...hijos.filter(Boolean)); return e; };
  const enlace = (txt, url) => { const a = el('a', 'otra', txt); a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer'; return a; };
  const foto = () => { const i = el('img'); i.src = 'polilla.svg'; i.alt = ''; return el('span', 'avatar', i); };
  const COL = [['#7a2be8', '#cf1d86', '#e0401c'], ['#3a3df0', '#8a2be2', '#d0278f'], ['#e0501a', '#d11d6b', '#7b1fd0'], ['#0a64e0', '#5a3df0', '#b02bd8']];
  const HIST = [
    { q: '¿Y tú quién eres?', a: 'Soy Emms', t: 'Hago que el tech vuelva a molar. Esta web es un ejemplo: la he hecho para ti.' },
    {
      q: '¿Qué contenido haces?', a: 'Apps y webs', t: 'Construyo cosas como Chismosa y enseño cómo se hacen por dentro, sin rollo.',
      links: [['TikTok', 'https://www.tiktok.com/@emmscode'], ['Instagram', 'https://www.instagram.com/' + IG], ['YouTube', 'https://www.youtube.com/@RealEmms']]
    },
    { q: '¿Y OSA qué es?', a: 'Mi marca', t: 'Cosas para tu escritorio y tu móvil que hacen que tu setup mole.', links: [['Ver OSA', 'https://osa.limited/?utm_source=chismosa']] },
    { q: '¿Qué app hago ahora?', a: 'Tú decides', pide: true }
  ];
  let i = 0, foco = null;
  function pinta() {
    const s = HIST[i], c = el('div', 'carta');
    c.append(el('p', 'globo mio', s.q), el('p', 'recibo', 'Visto'), el('div', 'suya', foto(), el('p', 'globo yo', s.a)));
    if (s.t) c.append(el('p', 'globo dice', s.t));
    if (s.links) c.append(el('div', 'acciones', ...s.links.map(([t, u]) => enlace(t, u))));
    if (s.pide) {
      const area = el('textarea'); area.id = 'idea'; area.maxLength = 300; area.rows = 3; area.placeholder = 'Una app que…';
      area.setAttribute('aria-label', '¿Qué app o qué cosa te gustaría tener?');
      const b = el('button', 'boton fuerte', 'Mandármela'); b.type = 'button';
      const nota = el('p', 'nota', 'Se copia tu idea y se abre mi Instagram. Pégala en el chat y envía.');
      b.addEventListener('click', async () => {
        const t = area.value.trim();
        if (t) { try { await navigator.clipboard.writeText('Idea para Emms: ' + t); } catch { nota.textContent = 'No se ha podido copiar. Copia tu idea a mano antes de abrir Instagram.'; } }
        window.open('https://ig.me/m/' + IG, '_blank', 'noopener');
      });
      c.append(el('div', 'pegatina pregunta', el('p', '', '¿Qué app o qué cosa te gustaría tener?'), area, b), nota);
    }
    document.querySelector('#historias .marco').style.background = `linear-gradient(170deg, ${COL[i % COL.length].join(', ')})`;
    [...$('barrasH').children].forEach((x, k) => x.classList.toggle('ya', k <= i));
    $('atrasH').disabled = i === 0;
    $('sigueH').textContent = i === HIST.length - 1 ? 'Cerrar' : 'Siguiente';
    $('escenaH').replaceChildren(c);
  }
  function abre() {
    foco = document.activeElement; i = 0;
    $('barrasH').replaceChildren(...HIST.map(() => el('i')));
    $('historias').hidden = false; $('inicio').inert = true; document.body.style.overflow = 'hidden';
    pinta(); $('sigueH').focus({ preventScroll: true });
  }
  function cierra() { $('historias').hidden = true; $('inicio').inert = false; document.body.style.overflow = ''; if (foco) foco.focus({ preventScroll: true }); }
  const mueve = (d) => { const j = i + d; if (j < 0) return; if (j >= HIST.length) return cierra(); i = j; pinta(); };
  for (const b of document.querySelectorAll('[data-historia]')) b.addEventListener('click', abre);
  $('sigueH').addEventListener('click', () => mueve(1));
  $('atrasH').addEventListener('click', () => mueve(-1));
  $('cerrarH').addEventListener('click', cierra);
  // Tocar los lados pasa de story, salvo si se toca un botón, un enlace o el cuadro de texto
  $('escenaH').addEventListener('click', (e) => { if (e.target.closest('a, button, textarea')) return; const r = $('escenaH').getBoundingClientRect(); mueve(e.clientX - r.left < r.width * 0.3 ? -1 : 1); });
  addEventListener('keydown', (e) => {
    if ($('historias').hidden || e.target.matches('textarea')) return;
    if (e.key === 'ArrowRight') mueve(1); else if (e.key === 'ArrowLeft') mueve(-1); else if (e.key === 'Escape') cierra();
  });
})();
