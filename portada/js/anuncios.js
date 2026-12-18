/* Anuncios de Google. Solo en esta portada, nunca donde se abre el ZIP.
   Para activarlos: rellena CLIENTE (ca-pub-...) y HUECO (número del bloque), y crea ads.txt (ver README.md).
   Vacío = la página no carga nada de Google. */
(function () {
  'use strict';
  const CLIENTE = '', HUECO = '';
  if (!/^ca-pub-\d+$/.test(CLIENTE) || !/^\d+$/.test(HUECO)) return;
  const s = document.createElement('script');
  s.async = true; s.crossOrigin = 'anonymous';
  s.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + CLIENTE;
  document.head.append(s);
  for (const caja of document.querySelectorAll('.anuncio')) {
    const i = document.createElement('ins');
    i.className = 'adsbygoogle'; i.style.display = 'block';
    Object.assign(i.dataset, { adClient: CLIENTE, adSlot: HUECO, adFormat: 'auto', fullWidthResponsive: 'true' });
    caja.append(i); caja.hidden = false;
    (window.adsbygoogle = window.adsbygoogle || []).push({});
  }
})();
