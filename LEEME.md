# Chismosa
Tu año en DMs. Web estática: lee el ZIP de Instagram dentro del navegador y no envía nada.

- `portada/`: la página que se enseña y donde pueden ir los anuncios. Va en el dominio principal.
- `lector/`: donde se abre el ZIP. Va en `ver.` + el dominio. Sin anuncios ni código de terceros, nunca.
- `pruebas/`: no se publica. `node servidor.js` abre la portada en http://localhost:4321 y el lector en http://localhost:4322.

Van en direcciones distintas a propósito: si compartieran dirección, el código de los anuncios podría leer el resultado guardado.

`estilo.css`, `icono.svg`, `polilla.svg` y `fonts/` se cambian en `lector/`; al arrancar, `servidor.js` los copia a `portada/`.

## Pruebas
Con el servidor en marcha: `node analisis.test.js prueba.zip`, `python navegador.test.py <carpeta>` y `python comparar.test.py <carpeta>`.

## Publicado
- Portada: https://chismosa.pages.dev · Lector: https://ver-chismosa.pages.dev (Cloudflare Pages, cuenta de Emms).
- Para volver a publicar, desde una copia limpia del repo: `npx wrangler pages deploy portada --project-name chismosa --branch main` y `npx wrangler pages deploy lector --project-name ver-chismosa --branch main`. No conectados a GitHub: un push no publica solo.

## Al publicar
- Dos proyectos en Cloudflare Pages desde este repo, sin comando de compilación: `chismosa` con la carpeta `portada` y `ver-chismosa` con la carpeta `lector`. Salen en chismosa.pages.dev y ver-chismosa.pages.dev, y los enlaces entre ellos se ajustan solos. Con dominio propio sería `dominio` y `ver.dominio`.
- No activar Web Analytics de Cloudflare: metería código de fuera.
- El hosting tiene que aplicar el `_headers` de cada carpeta (Netlify y Cloudflare Pages lo hacen solos).
- Verificación en dos pasos en el hosting, el dominio y GitHub.

## Activar los anuncios
1. Pedir el alta en AdSense con el dominio ya publicado y esperar la aprobación.
2. Rellenar `CLIENTE` y `HUECO` en `portada/js/anuncios.js`.
3. Crear `portada/ads.txt` con la línea que da AdSense.
4. En AdSense, activar el mensaje de consentimiento para Europa antes de enseñar anuncios.

## Activar los regalos
1. Crear el producto en Shopify y copiar el número de su variante en `TIENDA`, dentro de `lector/js/regalo.js`.
2. Hacer un pedido de prueba y comprobar que llegan la frase, los nombres y el color. El enlace al carrito no está probado todavía.
3. La funda necesita además elegir modelo de móvil; el hueco de la cámara del dibujo es orientativo.
Mientras `TIENDA` esté vacío, el regalo solo se ve en este ordenador.

## Falta comprobar
- Un ZIP real de Instagram. El formato de mensajes sale de exportaciones conocidas; el de likes, del esquema oficial de Meta.
- Un iPhone de verdad.
