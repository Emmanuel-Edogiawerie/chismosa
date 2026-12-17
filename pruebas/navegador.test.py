# python navegador.test.py  (con servidor.js en marcha). Recorre la web en un navegador real.
import sys, os
from playwright.sync_api import sync_playwright
OUT = sys.argv[1]
ZIP = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'prueba.zip')
URL = 'http://localhost:4322/'
with sync_playwright() as p:
    b = p.chromium.launch(channel='msedge')
    for nombre, vp in (('pc', (1440, 900)), ('movil', (390, 844))):
        c = b.new_context(viewport={'width': vp[0], 'height': vp[1]}, device_scale_factor=1, accept_downloads=True)
        g = c.new_page(); err = []; red = []
        g.on('console', lambda m: err.append(m.text) if m.type in ('error', 'warning') else None)
        g.on('pageerror', lambda e: err.append(str(e)))
        g.on('request', lambda r: red.append(r.url))
        g.goto(URL); g.wait_for_timeout(500)
        g.screenshot(path=f'{OUT}/{nombre}_inicio.png', full_page=True)
        print(nombre, 'desborde', g.evaluate('document.documentElement.scrollWidth - innerWidth'))
        g.click('#verDemo'); n = g.locator('#barras i').count()
        for i in range(n):
            g.wait_for_timeout(1400)
            g.screenshot(path=f'{OUT}/{nombre}_c{i:02d}.png')
            o = g.evaluate("[escena.scrollHeight-escena.clientHeight, escena.scrollWidth-escena.clientWidth]")
            if max(o) > 0: print('  no cabe', nombre, i, o)
            if nombre == 'movil' :
                g.click('#compartir'); g.wait_for_timeout(150)
                d = g.evaluate("lienzo.toDataURL('image/png')")
                import base64; open(f'{OUT}/share_{i:02d}.png', 'wb').write(base64.b64decode(d.split(',')[1]))
                if i == 1: g.screenshot(path=f'{OUT}/hoja.png')
                g.click('#cerrarHoja')
            g.click('#sigue')
        assert g.locator('#visor').is_hidden()
        # apuesta
        g.click('#abrirApuesta'); g.fill('#opciones input', 'Ana'); g.click('#sigApuesta')
        for k in (0, 1, 0):
            g.locator('.opcion').nth(k).click()
            if k == 1: g.screenshot(path=f'{OUT}/{nombre}_apuesta.png')
            g.click('#sigApuesta')
        # sin internet y con un ZIP que intenta colar código
        c.set_offline(True); antes = len(red)
        g.set_input_files('#archivo', ZIP); g.wait_for_selector('#visor:not([hidden])'); g.wait_for_timeout(1000)
        textos = []
        for i in range(g.locator('#barras i').count()):
            g.wait_for_timeout(900); textos.append(g.inner_text('#escena').replace('\n', ' | '))
            if i < g.locator('#barras i').count() - 1: g.click('#sigue')
        print('\n'.join('   ' + t for t in textos)) if nombre == 'pc' else None
        print(nombre, 'peticiones con el ZIP abierto y sin red:', len(red) - antes, '| img inyectadas:', g.locator('img:not([src="polilla.svg"])').count())
        g.click('#cerrar')
        # guardado: se vuelve a ver sin el ZIP, no contiene mensajes y se puede borrar
        caja = g.evaluate("localStorage.getItem('chismosa.resultado')")
        assert 'menudo' not in caja.replace('"menudo",', '') and 'te quiero' not in caja, 'hay mensajes guardados'
        c.set_offline(False); g.reload(); g.click('#verGuardado'); g.wait_for_timeout(1000)
        assert g.locator('#visor').is_visible(); g.click('#cerrar')
        g.click('#borrarGuardado'); assert g.evaluate("localStorage.getItem('chismosa.resultado')") is None and g.locator('#guardado').is_hidden()
        print(nombre, 'guardado: se reabre, sin mensajes, y se borra |', len(caja), 'letras')
        c.set_offline(False)
        # la página no puede enviar nada aunque se intente
        n0 = len(err)
        print(nombre, 'fetch bloqueado:', g.evaluate("fetch('/x').then(()=>'NO',()=>'si')"), '| innerHTML bloqueado:', g.evaluate("(()=>{try{document.createElement('p').innerHTML='x';return 'NO'}catch{return 'si'}})()"))
        ajenas = [u for u in red if not u.startswith((URL, 'blob:', 'data:'))]
        print(nombre, 'peticiones a terceros:', ajenas, '| errores de consola:', err[:n0])
        c.close()
    b.close()
