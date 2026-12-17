# Chismosa
Tu año en DMs. Web estática: lee el ZIP de Instagram dentro del navegador y no envía nada.

- `web/`: lo que se publica, tal cual. Sin dependencias ni compilación.
- `pruebas/`: no se publica. `node servidor.js` abre http://localhost:4321; `node analisis.test.js prueba.zip` y `python navegador.test.py <carpeta>` pasan las pruebas.

## Al publicar
- El hosting tiene que aplicar `web/_headers` (Netlify y Cloudflare Pages lo hacen solos).
- Verificación en dos pasos en el hosting, el dominio y GitHub: son la única puerta de ataque que queda.
- No añadir analítica, fuentes externas ni scripts de terceros: la política de seguridad los bloquea a propósito.

## Falta comprobar
- Un ZIP real de Instagram. El formato de mensajes sale de exportaciones conocidas; el de likes, del esquema oficial de Meta.
