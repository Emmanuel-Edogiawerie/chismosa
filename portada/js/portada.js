// El lector del ZIP vive en otra dirección (ver.dominio), sin anuncios. Así nada de esta página puede leer tu resultado.
(function () {
  'use strict';
  const local = location.hostname === 'localhost';
  // Gratis: chismosa.pages.dev -> ver-chismosa.pages.dev. Con dominio propio: chismosa.es -> ver.chismosa.es
  const h = location.hostname.replace(/^www\./, ''), gratis = h.endsWith('.pages.dev');
  const LECTOR = local ? 'http://localhost:4322/' : 'https://' + (gratis ? 'ver-' : 'ver.') + h + '/';
  for (const a of document.querySelectorAll('[data-lector]')) a.href = LECTOR + a.dataset.lector;
})();
