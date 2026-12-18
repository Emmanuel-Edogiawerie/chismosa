# Chismosa

Instagram no tiene un Wrapped como el de Spotify, así que he hecho uno.

Chismosa lee la copia de datos que Instagram te da si se la pides y te cuenta tu año en DMs en formato story: con quién has hablado más, quién es tu mayor fan, tu racha más larga, tu palabra y tu emoji del año y qué tipo de persona eres por mensaje.

Está en **[chismosa.pages.dev](https://chismosa.pages.dev)**.

Lo hago yo, Emms. Hago contenido de tecnología en [TikTok](https://www.tiktok.com/@emmscode) e [Instagram](https://www.instagram.com/emmscodes) y llevo [OSA](https://osa.limited).

## La regla de la que sale todo

Cuando le enseñé la primera versión a mi hermana, lo primero que me preguntó fue si le iba a robar los datos. Es la pregunta normal, así que el proyecto se diseñó para que la respuesta sea "no puedo", no "confía en mí":

- No hay servidor. Son archivos estáticos y el ZIP se abre dentro de tu navegador.
- La página donde se abre el ZIP tiene prohibido conectarse a nada (`connect-src 'none'`). Lo hace cumplir el navegador, no yo.
- Se puede comprobar: pones el modo avión, abres el ZIP y funciona igual.
- No pide contraseña ni se conecta a tu cuenta.
- Solo lee textos. Las fotos y vídeos del ZIP no se tocan.
- Lo único que se guarda es el resultado, en tu propio navegador y sin ningún mensaje dentro. Se borra con un botón.

## Cómo funciona

1. Pides tu archivo a Instagram. La web te dice los nueve toques que hay que dar en la app. En Android el botón te lleva directo a la pantalla de exportar.
2. Mientras llega (de unas horas a un par de días), apuestas: con quién crees que hablas más, cuántos mensajes, tu emoji y cómo eres por DM. Puedes subir la apuesta a stories y meter un recordatorio en el calendario.
3. Abres el ZIP tal cual, en JSON o en HTML, que es el formato que Instagram pone por defecto. Sale tu año en tarjetas de chat que puedes guardar como imagen.

Al final puedes mandarle un enlace a alguien para compararos. Los datos van dentro del propio enlace, después del `#`, así que no pasan por ningún servidor. En las imágenes los nombres salen tapados hasta que tú decides enseñarlos.

## Cómo lo he hecho

Lo he construido con [Claude Code](https://claude.com/claude-code), el asistente de programación de Anthropic. El reparto fue este:

**Lo mío:** la idea, qué tenía que hacer y qué no, las reglas de privacidad, el aspecto (que pareciera un chat de Instagram y un Wrapped de Spotify), probarlo en el móvil después de cada cambio y decidir qué se quedaba y qué no. Cosas como quitar la letra de puntos de las respuestas, que el botón abra la app de Instagram en vez del navegador o aceptar el formato HTML salieron de probarlo yo y con gente cercana.

**Lo de Claude:** proponer cómo hacer cada cosa y escribir el código. También las pruebas, que se pasan antes de cada publicación.

Lo he trabajado como si fuera el arquitecto del proyecto: yo marcaba el qué y el porqué y daba el visto bueno, y Claude se encargaba del cómo. Las decisiones técnicas grandes (sin servidor, el lector del ZIP separado de la portada, no usar ninguna librería de fuera) las hablamos antes y ninguna entró sin mi visto bueno.

## Por dentro

Es HTML, CSS y JavaScript sin frameworks, sin dependencias y sin compilar nada.

```
portada/    chismosa.pages.dev, la página de entrada
lector/     ver-chismosa.pages.dev, donde se abre el ZIP
pruebas/    servidor local, pruebas y ZIPs inventados (no se publica)
```

La portada y el lector están en direcciones distintas a propósito. Si algún día pongo anuncios irán en la portada, y desde ahí no se puede leer nada de lo que guarda el lector.

Dentro de `lector/js/`:

- `zip.js` lee el ZIP con límites de tamaño, de archivos y de descompresión, para que un ZIP trampa no cuelgue el móvil.
- `html.js` convierte los chats en HTML al mismo formato que el JSON. Recorre el HTML como texto, sin dárselo al navegador, así que nada de lo que venga dentro puede ejecutarse.
- `analiza.js` saca las respuestas del año.
- `app.js` es el visor de stories, las animaciones y las imágenes para compartir.
- `compara.js` hace los enlaces para compararse, comprobando cada dato al abrirlos.
- `demo.js` tiene los datos inventados del ejemplo.
- `regalo.js` es un regalo impreso con tu año. Está apagado hasta que haya tienda.

Algunas decisiones que no se ven:

- Las letras van en un archivo por grosor porque Safari dibujaba mal la letra variable. Se cargan todas al abrir, para que en modo avión no falte ninguna.
- Para saber quién eres tú, se busca a la persona que sale en casi todos los chats.
- No cuentan los avisos de la app (reacciones, llamadas, adjuntos), las cuentas borradas ni las empresas con las que apenas hablas. Y tu madre nunca sale como "pareja del año", aunque sea con quien más hablas.

## Probarlo en tu ordenador

Necesitas Node 18 o más.

```bash
cd pruebas
node servidor.js
```

Abre la portada en `localhost:4321` y el lector en `localhost:4322`, con las mismas cabeceras de seguridad que en la web publicada. En Windows también vale `ABRIR_CHISMOSA.bat`.

Pruebas:

```bash
node analisis.test.js prueba.zip      # análisis, errores, ZIP trampa y 400 ZIP rotos
node html.test.js                     # el ZIP en HTML da lo mismo que en JSON
python navegador.test.py capturas     # en el navegador, sin red: no sale ni una petición
python comparar.test.py capturas      # comparar y enlaces manipulados
```

Las dos últimas usan Playwright y necesitan el servidor en marcha. Los ZIP de `pruebas/` son inventados, con la estructura de los de Instagram. Los generan `crea_zip_falso.py` y `crea_zip_html.py`.

## Publicarlo

Está en Cloudflare Pages, en el plan gratis, con un proyecto para cada carpeta. Subir a GitHub no publica nada. Para publicar:

```bash
git archive HEAD portada lector | tar -x -C /tmp/chismosa
npx wrangler pages deploy /tmp/chismosa/portada --project-name chismosa --branch main
npx wrangler pages deploy /tmp/chismosa/lector --project-name ver-chismosa --branch main
```

## Lo que falta

- Probarlo con más exportaciones reales, sobre todo en HTML. Si algún HTML no se entiende, la web pide volver a exportarlo en JSON.
- Probarlo en más móviles de verdad.
- Darlo de alta en Google Search Console.
- Anuncios en la portada (necesitan dominio propio) y el regalo impreso. Las instrucciones están en los comentarios de `portada/js/anuncios.js` y `lector/js/regalo.js`.

---

Chismosa no tiene nada que ver con Instagram ni con Meta. La letra Bricolage Grotesque va con licencia SIL Open Font License (`lector/fonts/OFL.txt`).
