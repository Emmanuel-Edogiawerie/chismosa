// El lector del ZIP vive en otra dirección (ver.dominio), sin anuncios. Así nada de esta página puede leer tu resultado.
(function () {
  'use strict';
  const local = location.hostname === 'localhost';
  const LECTOR = local ? 'http://localhost:4322/' : 'https://ver.' + location.hostname.replace(/^www\./, '') + '/';
  for (const a of document.querySelectorAll('[data-lector]')) a.href = LECTOR + a.dataset.lector;
})();
