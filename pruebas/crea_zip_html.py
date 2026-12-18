# python crea_zip_html.py  -> ZIP_FALSO_html.zip
# El mismo ZIP falso, pero con los chats en HTML, que es el formato que Instagram elige por defecto.
# La estructura imita la de Meta (bloque por mensaje: quién, contenido y fecha). Cada chat usa un formato de fecha distinto.
import html, json, os, zipfile
from datetime import datetime

AQUI = os.path.dirname(os.path.abspath(__file__))
bien = lambda s: s.encode('latin-1').decode('utf-8') if isinstance(s, str) else s
e = lambda s: html.escape(bien(s or ''))
MES_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
MES_ES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sept', 'oct', 'nov', 'dic']
FORMATOS = [
    lambda d: f"{MES_EN[d.month - 1]} {d.day:02d}, {d.year} {(d.hour % 12) or 12}:{d.minute:02d} {'pm' if d.hour >= 12 else 'am'}",
    lambda d: f"{d.day} {MES_ES[d.month - 1]} {d.year}, {d.hour}:{d.minute:02d}",
    lambda d: f"mié, {d.day} de {MES_ES[d.month - 1]}. de {d.year} {(d.hour % 12) or 12}:{d.minute:02d} {'p. m.' if d.hour >= 12 else 'a. m.'}",
    lambda d: f"{d.day:02d}/{d.month:02d}/{d.year} {d.hour:02d}:{d.minute:02d}",
]

def pagina(j, fmt):
    out = [f'<html><head><meta charset="utf-8"><title>{e(j["title"])}</title><style>._a6-g{{}}</style><script>no se ejecuta</script></head><body><div class="_a705"><div class="_a706" role="main">']
    out.append(f'<div class="_a6-g"><div class="_a6-p">Participantes: {", ".join(e(p["name"]) for p in j["participants"])}</div></div>')
    for m in j['messages']:
        d = datetime.fromtimestamp(m['timestamp_ms'] / 1000)
        cont = '<div>'
        if m.get('content'): cont += f'<div>{e(m["content"])}</div>'
        if m.get('share'): cont += f'<div><a target="_blank" href="{e(m["share"]["link"])}">{e(m["share"]["link"])}</a></div>'
        for f in m.get('photos', []): cont += f'<div><img src="your_instagram_activity/messages/inbox/x/photos/{e(f.get("uri", "1.jpg"))}"></div>'
        if m.get('reactions'): cont += '<div><ul class="_a6-q">' + ''.join(f'<li><span>{e(r["reaction"])}{e(r["actor"])}</span></li>' for r in m['reactions']) + '</ul></div>'
        cont += '</div>'
        out.append(f'<div class="pam _3-95 _2ph- _a6-g uiBoxWhite noborder"><h2 class="_3-95 _2pim _a6-h _a6-i">{e(m["sender_name"])}</h2><div class="_3-95 _a6-p">{cont}</div><div class="_3-94 _a6-o">{fmt(d)}</div></div>')
    out.append('</div></div></body></html>')
    return '\n'.join(out)

with zipfile.ZipFile(os.path.join(AQUI, 'ZIP_FALSO_instagram.zip')) as z, zipfile.ZipFile(os.path.join(AQUI, 'ZIP_FALSO_html.zip'), 'w', zipfile.ZIP_DEFLATED) as o:
    k = 0
    for n in z.namelist():
        if '/messages/' in n and n.endswith('.json'):
            o.writestr(n[:-5] + '.html', pagina(json.loads(z.read(n)), FORMATOS[k % len(FORMATOS)])); k += 1
        elif n.endswith('.json'):
            o.writestr(n[:-5] + '.html', '<html><body><p>otra sección</p></body></html>')
print('ZIP_FALSO_html.zip con', k, 'chats')
