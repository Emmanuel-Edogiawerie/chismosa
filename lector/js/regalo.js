/* Regalo impreso. Se dibuja aquí; a la tienda solo iría el texto del diseño, y solo si se pide.
   TIENDA: número de variante de Shopify de cada producto. Vacío = todavía no está a la venta (solo se ve en localhost).
   Antes de activarlo, hacer un pedido de prueba: el enlace al carrito no está probado. */
(function (g) {
  'use strict';
  const TIENDA = { web: 'https://osa.limited', poster: '', funda: '' };
  const num = (n) => Math.round(n).toLocaleString('es-ES', { useGrouping: 'always' });
  const frases = (p, i, anio) => [
    p.racha >= 3 && { q: '¿Cuál es nuestro récord?', n: num(p.racha), s: 'días seguidos hablando', corta: 'Vuestra racha' },
    { q: '¿Cuánto hemos hablado?', n: num(p.total), s: 'mensajes en ' + anio, corta: 'Vuestros mensajes' },
    i === 0 && { q: '¿Con quién he hablado más?', n: 'Contigo', s: 'Y no hay color', corta: 'Con quién hablo más' }
  ].filter(Boolean);

  function dibuja(L, o) {
    const funda = o.tipo === 'funda', W = L.width = funda ? 1000 : 1400, H = L.height = funda ? 2060 : 1980, x = L.getContext('2d'), M = W * 0.075;
    const letra = (px, peso, ancho) => { x.font = `${peso} ${px}px ${ancho ? 'Gorda, ' : ''}Bricolage, sans-serif`; };
    const cabe = (s, max, px, peso, ancho) => { letra(100, peso, ancho); const t = Math.min(px, (max / x.measureText(s).width) * 100); letra(t, peso, ancho); return t; };
    const caja = (gx, y, w, h, r, f) => { x.fillStyle = f; x.beginPath(); x.roundRect(gx, y, w, h, r); x.fill(); };
    x.clearRect(0, 0, W, H);
    x.save();
    if (funda) { x.beginPath(); x.roundRect(0, 0, W, H, 150); x.clip(); }
    const d = x.createLinearGradient(W * 0.65, 0, W * 0.35, H);
    o.color.forEach((c, i) => d.addColorStop(i / (o.color.length - 1), c));
    x.fillStyle = d; x.fillRect(0, 0, W, H);
    x.textBaseline = 'alphabetic';
    let y = funda ? H * 0.34 : H * 0.12;
    // Pregunta, a la derecha
    let t = cabe(o.q, W * 0.68, W * 0.058, 600);
    let w = x.measureText(o.q).width + t * 1.8;
    caja(W - M - w, y, w, t * 2.3, [t, t, t * 0.25, t], '#fff');
    x.fillStyle = '#000'; x.fillText(o.q, W - M - w + t * 0.9, y + t * 1.5);
    y += t * 2.3 + W * 0.045;
    // Respuesta, a la izquierda
    const pad = W * 0.06, max = W - M * 2 - pad * 2;
    t = cabe(o.n, max, W * 0.62, 800, true);
    const k = x.measureText(o.n), an = k.width, asc = k.actualBoundingBoxAscent, des = k.actualBoundingBoxDescent;
    const s = cabe(o.s, max, W * 0.075, 700), as = x.measureText(o.s).width;
    w = Math.max(an, as) + pad * 2;
    const h = pad * 1.1 + asc + des + s * 1.5 + pad;
    caja(M, y, w, h, [W * 0.085, W * 0.085, W * 0.085, W * 0.02], '#000');
    x.fillStyle = '#fff';
    letra(t, 800, true); x.fillText(o.n, M + pad, y + pad * 1.1 + asc);
    letra(s, 700); x.fillText(o.s, M + pad, y + h - pad);
    // Nombres
    const quien = [o.para, o.de].filter(Boolean).join(' y ');
    if (quien) { cabe(quien, W - M * 2, W * 0.12, 800, true); x.fillStyle = '#fff'; x.fillText(quien, M, H - M * (funda ? 1.5 : 1.2)); }
    if (funda) { // hueco de la cámara, orientativo
      x.fillStyle = '#1c1c1e'; x.beginPath(); x.roundRect(W * 0.07, W * 0.07, W * 0.44, W * 0.44, W * 0.12); x.fill();
      x.fillStyle = '#3a3a3d'; for (const [cx, cy] of [[0.18, 0.18], [0.18, 0.4], [0.4, 0.29]]) { x.beginPath(); x.arc(W * cx, W * cy, W * 0.075, 0, 7); x.fill(); }
    }
    x.restore();
  }
  const enVenta = (tipo) => /^\d+$/.test(TIENDA[tipo]);
  // Enlace al carrito con el texto del diseño como nota del producto
  function pedido(tipo, o) {
    const j = JSON.stringify({ Frase: `${o.n} ${o.s}`, Pregunta: o.q, Nombres: [o.para, o.de].filter(Boolean).join(' y '), Color: String(o.nColor) });
    const b = btoa(String.fromCharCode(...new TextEncoder().encode(j))).replace(/\+/g, '-').replace(/\//g, '_');
    return `${TIENDA.web}/cart/${TIENDA[tipo]}:1?properties=${encodeURIComponent(b)}`;
  }
  // En internet no se enseña hasta que haya algo que comprar; en este ordenador, sí.
  const visible = () => enVenta('poster') || enVenta('funda') || ['localhost', '127.0.0.1'].includes(location.hostname);
  g.EVRegalo = { frases, dibuja, enVenta, pedido, visible };
})(globalThis);
