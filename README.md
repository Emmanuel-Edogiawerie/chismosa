# Chismosa: tu Instagram Wrapped

Instagram no hace un resumen del año como Spotify Wrapped, así que lo hemos hecho nosotros. Chismosa lee la copia de datos que Instagram te da si se la pides y te enseña tu año en DMs como stories: con quién has hablado más, quién es tu mayor fan, tu racha, tu palabra y tu emoji del año, y qué tipo de persona eres por DM.

- **Web:** https://chismosa.pages.dev
- **Donde se abre el ZIP:** https://ver-chismosa.pages.dev
- Hecho por Emms ([TikTok @emmscode](https://www.tiktok.com/@emmscode) · [Instagram @emmscodes](https://www.instagram.com/emmscodes)), fundador de [OSA](https://osa.limited).

La idea de la que partimos: **la gente no tiene que fiarse de nosotros**. El archivo se abre dentro de su móvil y sus mensajes nunca salen de ahí. Y se puede comprobar: con el modo avión puesto funciona igual.

---

## Qué hace

1. **Pides tu archivo a Instagram.** La web explica los nueve toques dentro de la app, con la sesión ya abierta. En Android, el botón abre directamente la pantalla de exportar. En el ordenador, la página oficial del Centro de cuentas, con el año ya puesto.
2. **Mientras llega, apuestas.** Cuatro preguntas (con quién has hablado más, cuántos mensajes, tu emoji, cómo eres por DM). La apuesta se puede subir a stories, y hay un recordatorio para el calendario (archivo `.ics` o Google Calendar) para no olvidarse de volver.
3. **Abres el ZIP.** Sirve tal cual lo da Instagram, en **JSON o en HTML** (el que viene por defecto). En unos segundos sale tu año en tarjetas con forma de chat, que se pueden guardar como imagen para stories.

Además:

- **Compararte con alguien.** Al final mandas un enlace. Cuando esa persona hace su año, ve quién habla más, quién contesta antes y quién le importa más a quién. Los datos viajan dentro del propio enlace (después de `#`), que no llega a ningún servidor.
- **Ocultar nombres.** Las imágenes para compartir salen con los nombres tapados (`L•••a F•••r`) hasta que tú decides enseñarlos.
- **Resultado guardado.** Se queda en tu navegador para volver a verlo, sin ningún mensaje dentro. Se borra con un botón.
- **Ejemplo.** "Ver un ejemplo" enseña el Wrapped completo con datos inventados.
- **Stories de Emms.** Tocando la polilla con el aro de la portada: quién hay detrás, qué contenido hace y un buzón para proponer la próxima app (copia la idea y abre un DM a @emmscodes; la web no envía nada).

---

## Seguridad y privacidad

| Qué prometemos | Cómo lo hacemos cumplir |
|---|---|
| No pedimos contraseña | La web no se conecta a Instagram. Solo lee el archivo que eliges. |
| Tus mensajes no salen del móvil | El ZIP se descomprime y se analiza en el navegador (`DecompressionStream`). No hay servidor ni base de datos. |
| La página del ZIP no puede enviar nada | `connect-src 'none'` en su `Content-Security-Policy`: el navegador bloquea cualquier envío, aunque alguien colara código. |
| No se puede inyectar código | Trusted Types obligatorio (`trusted-types 'none'`), todo se pinta con `textContent`, el HTML de Instagram se recorre como texto sin pasarlo al navegador y los enlaces de comparar se validan campo a campo. |
| Sin código de terceros donde está tu ZIP | El lector está en otra dirección (`ver-chismosa`). Si algún día hay anuncios, irán solo en la portada, que no puede leer lo que guarda el lector. |
| Sin fotos | Solo se leen los textos de los chats, likes y seguidores. Las fotos y vídeos del ZIP no se abren. |
| Protegido contra archivos trampa | Límites de tamaño, de número de archivos y de descompresión (bombas ZIP). Probado con 400 ZIP corruptos. |

Cabeceras de cada parte en `lector/_headers` y `portada/_headers`. Política de privacidad en `portada/privacidad.html`. No hay analítica: ni Cloudflare Web Analytics ni nada parecido.

---

## Cómo está hecho

Web estática, sin frameworks, sin dependencias y sin paso de compilación. HTML, CSS y JavaScript a mano.

```
portada/            chismosa.pages.dev: lo que ve la gente al entrar (y el único sitio con anuncios, si los hay)
  index.html        chat de presentación, pasos, dudas y seguridad
  privacidad.html   política de privacidad
  js/portada.js     enlaces al lector y stories de Emms
  js/anuncios.js    preparado para AdSense, apagado
  og.png, robots.txt, sitemap.xml, 404.html   para buscadores y para compartir el enlace

lector/             ver-chismosa.pages.dev: donde se abre el ZIP
  index.html        pasos, apuesta, recordatorio y visor de stories
  js/zip.js         lector de ZIP propio con límites (EVZip)
  js/html.js        convierte los chats en HTML al mismo formato que el JSON (EVHtml)
  js/analiza.js     de la exportación a las respuestas del año (EV)
  js/app.js         visor, animaciones, imágenes para stories, apuesta, guardado
  js/compara.js     comparar con alguien por enlace (EVCompara)
  js/demo.js        datos del ejemplo (EVDemo)
  js/regalo.js      regalo impreso, oculto hasta que haya tienda (EVRegalo)
  estilo.css, fonts/, polilla.svg, icono.svg

pruebas/            no se publica
```

`estilo.css`, `fonts/`, `polilla.svg` e `icono.svg` se editan en `lector/`. Al arrancar el servidor de pruebas se copian a `portada/`.

### Cómo se calcula

- **Quién eres tú:** la persona que sale en casi todos los chats.
- **Con quién has hablado más:** mensajes del año en chats de dos personas.
- **Mayor fan:** respuestas a tus stories, reels que te manda y veces que te escribe primero.
- **Racha:** días seguidos en los que habláis los dos.
- **Personalidad por DM:** tiempo de respuesta, horas de la noche, mensajes seguidos, largo de los mensajes, quién abre la conversación y reels mandados, comparado con tu gente.
- Se descartan los avisos de la app (reacciones, llamadas, adjuntos), las cuentas borradas ("Usuario de Instagram") y las empresas con las que apenas hablas.

### Diseño

Parece Instagram a propósito: cada respuesta es un chat (tu pregunta, "Visto", y la respuesta en un globo negro), sobre degradados de story. Letras: Bricolage Grotesque para el texto, una versión estrecha y gruesa para las respuestas y la letra de puntos de OSA solo en el logo. Al pasar de tarjeta el fondo cambia de color, los números cuentan desde cero, las barras crecen, y al final sale confeti y un póster "IG Wrapped" con tu top 5 de personas y de palabras. Quien tenga activado "reducir movimiento" lo ve sin animaciones.

Las letras van en archivos fijos por grosor (no variables) porque Safari dibujaba mal la letra variable, y se cargan todas al abrir para que con el modo avión no falte ninguna.

---

## Probarlo en local

Hace falta Node 18 o más. Para las pruebas en navegador, Python con Playwright (`pip install playwright` y `playwright install`).

```bash
cd pruebas
node servidor.js          # portada en http://localhost:4321 y lector en http://localhost:4322
```

En Windows también vale `ABRIR_CHISMOSA.bat`. El servidor solo escucha en este ordenador y aplica las mismas cabeceras que en producción.

### Pruebas

```bash
cd pruebas
node analisis.test.js prueba.zip        # análisis, errores, bomba ZIP y 400 ZIP corruptos
node html.test.js                       # fechas en varios idiomas y el ZIP en HTML da lo mismo que en JSON
python navegador.test.py <carpeta>      # Edge en PC y móvil: sin red, sin peticiones, CSP, guardado
python comparar.test.py <carpeta>       # comparar, enlaces maliciosos y portada sin nada de fuera
```

`<carpeta>` es donde se guardan las capturas. Las pruebas de navegador necesitan el servidor en marcha.

ZIPs de prueba, inventados y con la estructura de Instagram:

- `ZIP_FALSO_instagram.zip`: lo crea `crea_zip_falso.py`. Trae trampas para comprobar las reglas: mensajes del año pasado, avisos de la app, cuentas borradas, una empresa, un grupo y la madre (que nunca sale como pareja).
- `ZIP_FALSO_html.zip`: lo crea `crea_zip_html.py` a partir del anterior, con los chats en HTML y cuatro formatos de fecha distintos.

---

## Publicar

Cloudflare Pages, plan gratuito, dos proyectos: `chismosa` (carpeta `portada`) y `ver-chismosa` (carpeta `lector`). No están conectados a GitHub, así que un push no publica nada.

```bash
git archive HEAD portada lector | tar -x -C /ruta/temporal
npx wrangler pages deploy /ruta/temporal/portada --project-name chismosa --branch main
npx wrangler pages deploy /ruta/temporal/lector --project-name ver-chismosa --branch main
```

Se publica desde una copia limpia del repositorio para no subir nada que no esté en git.

Los enlaces entre las dos partes se ajustan solos: `chismosa.pages.dev` ↔ `ver-chismosa.pages.dev`, y con dominio propio sería `dominio` ↔ `ver.dominio`.

Antes de publicar:
- Cloudflare tiene que aplicar el `_headers` de cada carpeta (lo hace solo).
- Nada de Web Analytics ni scripts de fuera en el lector.
- Verificación en dos pasos en Cloudflare y en GitHub.

### Buscadores

La portada está preparada para "Instagram Wrapped 2026" e "IG Wrapped 2026": título y descripción, preguntas frecuentes con datos estructurados (`FAQPage` y `WebApplication`), imagen para compartir (`og.png`), `robots.txt`, `sitemap.xml` y página 404 de verdad. El lector lleva `noindex` para que no compita con la portada. Falta dar de alta la web en Google Search Console y enviar el `sitemap.xml`.

---

## Preparado pero apagado

**Anuncios** (solo en la portada):
1. Pedir el alta en AdSense con un dominio propio (AdSense no acepta `pages.dev`).
2. Rellenar `CLIENTE` y `HUECO` en `portada/js/anuncios.js`.
3. Crear `portada/ads.txt` con la línea que da AdSense.
4. Activar en AdSense el aviso de consentimiento para Europa.

**Regalo impreso** (póster o funda con tu año):
1. Crear el producto en la tienda y poner el número de su variante en `TIENDA`, en `lector/js/regalo.js`.
2. Hacer un pedido de prueba: el enlace al carrito no está probado.

Mientras `TIENDA` esté vacío, el regalo solo se ve en `localhost`.

---

## Pendiente

- Probarlo con exportaciones reales de Instagram en JSON y en HTML. El lector de HTML se basa en la forma de cada mensaje (quién, texto, fecha) y no en nombres internos. Si no consigue leer un archivo, pide volver a exportarlo en JSON.
- Probarlo en un iPhone y un Android de verdad (de momento, en simuladores de Safari, Chrome y Edge).
- Comprobar en Android que el botón abre la pantalla de exportar dentro de la app.
- Google Search Console.

---

Chismosa no es de Instagram ni de Meta. "Instagram" es una marca de Meta Platforms. Las letras Bricolage Grotesque tienen licencia SIL Open Font License (`lector/fonts/OFL.txt`).
