# python comparar.test.py <carpeta>  (con servidor.js en marcha). Portada, comparación entre dos personas, enlaces malos y regalo.
import sys, os, base64, json
from playwright.sync_api import sync_playwright
OUT = sys.argv[1]
AQUI = os.path.dirname(os.path.abspath(__file__))
PORTADA, LECTOR = 'http://localhost:4321/', 'http://localhost:4322/'
def cod(x): return base64.urlsafe_b64encode(json.dumps(x).encode()).decode().rstrip('=')
def recorre(g, hasta=None):
    r = []
    for i in range(g.locator('#barras i').count()):
        g.wait_for_timeout(900)
        if hasta: g.screenshot(path=f'{OUT}/{hasta}_{i:02d}.png')
        r.append(g.inner_text('#escena').replace('\n', ' | '))
        if i < g.locator('#barras i').count() - 1: g.click('#sigue')
    return r
with sync_playwright() as p:
    b = p.chromium.launch(channel='msedge')
    def nuevo(w=390, h=844):
        c = b.new_context(viewport={'width': w, 'height': h}, permissions=['clipboard-read', 'clipboard-write'])
        g = c.new_page(); g.err = []; g.red = []
        g.on('console', lambda m: g.err.append(m.text) if m.type in ('error', 'warning') else None)
        g.on('pageerror', lambda e: g.err.append(str(e))); g.on('request', lambda r: g.red.append(r.url))
        return g
    # Portada
    for n, w, h in (('pc', 1440, 900), ('movil', 390, 844)):
        g = nuevo(w, h); g.goto(PORTADA); g.wait_for_timeout(500); g.screenshot(path=f'{OUT}/portada_{n}.png', full_page=True)
        print('portada', n, 'desborde', g.evaluate('document.documentElement.scrollWidth - innerWidth'), '| de fuera:', [u for u in g.red if not u.startswith(PORTADA)], '| errores:', g.err)
        if n == 'movil':
            g.click('text=Ver un ejemplo'); g.wait_for_selector('#visor:not([hidden])'); print('ejemplo se abre en', g.url)
            g.goto(PORTADA + 'privacidad.html'); g.screenshot(path=f'{OUT}/privacidad.png')
    # Marta manda el enlace
    a = nuevo(); a.goto(LECTOR); a.set_input_files('#archivo', os.path.join(AQUI, 'ZIP_FALSO_instagram.zip')); a.wait_for_selector('#visor:not([hidden])'); a.click('#cerrar')
    a.evaluate('scrollTo(0,0)'); a.screenshot(path=f'{OUT}/lector_movil.png', full_page=True)
    a.click('#compararGuardado'); a.fill('#miNombre', 'Marta'); a.select_option('#conQuien', index=1); a.screenshot(path=f'{OUT}/comparar.png')
    print('lleva:', a.inner_text('#lleva'))
    a.click('#copiar'); a.wait_for_timeout(200); url = a.evaluate('navigator.clipboard.readText()'); print('enlace:', len(url), 'letras'); a.click('#comparar [data-cerrar]')
    # La otra persona lo abre sin tener su año, luego lo hace
    o = nuevo(); o.goto(url); o.wait_for_timeout(400); print('sin año:', o.inner_text('#reto').replace('\n', ' | '), '| url limpia:', o.url == LECTOR, '| viaja al servidor:', any('#' in u or 'c=' in u for u in o.red))
    o.set_input_files('#archivo', os.path.join(AQUI, 'prueba.zip')); o.wait_for_selector('#visor:not([hidden])'); o.click('#cerrar'); o.evaluate('scrollTo(0,0)')
    o.select_option('#retoQuien', index=2); o.screenshot(path=f'{OUT}/reto.png'); o.click('#verReto')
    print('\n'.join('   ' + t for t in recorre(o, 'duelo')))
    o.click('text=Mandarle el mío'); assert o.locator('#comparar').is_visible(); o.click('#comparar [data-cerrar]')
    print('errores:', a.err, o.err)
    # Enlaces manipulados
    bueno = [1, 2026, 'Ana', '', 0, 0, 10, 5, 1, 3, 1, 5, 'hola', '🔥', 'tarde']
    def con(i, v): x = list(bueno); x[i] = v; return x
    malos = {'basura': 'xx', 'no es lista': cod({'a': 1}), 'tipo raro': cod(con(14, '__proto__')), 'sin nombre': cod(con(2, '<>')), 'enorme': 'A' * 5000, 'corto': cod(bueno[:5])}
    for k, v in malos.items():
        g = nuevo(); g.goto(LECTOR + '#c=' + v); g.wait_for_timeout(150); assert g.locator('#reto').is_hidden(), k; assert not g.err, (k, g.err)
    g = nuevo(); g.goto(LECTOR + '#c=' + cod(con(2, '<img src=x onerror=alert(1)>Ana http://malo.es') [:12] + ['<b>x</b>', 'javascript:1', 'tarde'])); g.wait_for_timeout(200)
    print('enlaces malos rechazados:', len(malos), '| con código dentro sale como:', g.inner_text('#retoTexto'), '| errores:', g.err)
    # Regalo
    for n, w, h in (('pc', 1440, 900), ('movil', 390, 844)):
        g = nuevo(w, h); g.goto(LECTOR + '#ejemplo'); g.wait_for_selector('#visor:not([hidden])')
        while not g.locator('text=Regalárselo').count(): g.click('#sigue')
        g.wait_for_timeout(900); g.click('text=Regalárselo'); g.wait_for_timeout(300); g.screenshot(path=f'{OUT}/regalo_{n}.png')
        g.locator('#tipoRegalo .opcion').nth(1).click(); g.locator('#colorRegalo .opcion').nth(3).click(); g.locator('#fraseRegalo .opcion').nth(1).click(); g.wait_for_timeout(150); g.screenshot(path=f'{OUT}/funda_{n}.png')
        print('regalo', n, 'se puede pedir:', g.locator('#pedirRegalo').is_visible(), '| errores:', g.err)
    b.close()
