# python crea_zip_falso.py  -> ZIP_FALSO_instagram.zip
# Exportación inventada, con la estructura de la de Instagram y trampas para comprobar las reglas.
import json, os, random, zipfile
from datetime import datetime, timedelta

random.seed(7)
YO = 'Emms'
HOY = datetime.now()
INI = datetime(HOY.year, 1, 1)
DIAS = (HOY - INI).days
AQUI = os.path.dirname(os.path.abspath(__file__))
ms = lambda d: int(d.timestamp() * 1000)
# Instagram escribe cada byte UTF-8 como si fuera un carácter: "é" sale como "\u00c3\u00a9"
moji = lambda s: s.encode('utf-8').decode('latin-1')

NORMAL = ['vale', 'llego en diez minutos', 'qué tal el examen', 'he visto tu mensaje tarde', 'nos vemos luego', 'qué fuerte', 'el sábado quedamos', 'no me lo creo',
          'mándame la ubicación', 'acabo de salir del gimnasio', 'qué hambre', 'jajajaja', 'jajaja qué dices', 'menudo lunes', 'luego te llamo', 'vienes al final?']
MIAS = ['flipas', 'es que flipas', 'flipas tío', 'estoy editando', 'editando otra vez 🫠', 'me falta editar un vídeo 🫠', 'ni tan mal', 'qué pereza 🫠', 'buenísimo 🔥', 'a qué hora?']
CARINO = ['te echo de menos', 'buenas noches guapa ❤️', 'te quiero', 'ya tengo ganas de verte 😍']

def mensaje(quien, t, txt=None, reel=False, story=False, reac=None):
    m = {'sender_name': moji(quien), 'timestamp_ms': ms(t)}
    if reel: m['share'] = {'link': 'https://www.instagram.com/reel/inventado/', 'share_text': moji('Un reel inventado')}
    elif story: m.update(content=moji(txt), share={'link': 'https://www.instagram.com/stories/emms/1'})
    else: m['content'] = moji(txt)
    if reac: m['reactions'] = [{'reaction': moji(e), 'actor': moji(a)} for a, e in reac]
    m['is_geoblocked_for_viewer'] = False
    return m

def charla(otro, dias, n, noche=0.04, mis=MIAS, suyas=NORMAL, reel_yo=0.2, reel_el=0.05, story=0, reac=0.04, abre=0.5, lento=12, cierre=False):
    out = []
    for d in dias:
        h = random.uniform(0.2, 3) if random.random() < noche else random.uniform(11, 21)
        t = INI + timedelta(days=d, hours=h)
        q = YO if random.random() < abre else otro
        dichos = set()
        for i in range(random.randint(*n)):
            if t >= HOY: break
            r = random.random()
            if q == YO: m = mensaje(YO, t, random.choice(mis), reel=r < reel_yo)
            else: m = mensaje(otro, t, random.choice(suyas), reel=r < reel_el, story=reel_el <= r < reel_el + story)
            if random.random() < reac: m['reactions'] = [{'reaction': moji('❤'), 'actor': moji(otro if q == YO else YO)}]
            out.append(m); dichos.add(q)
            if random.random() < 0.65:
                t += timedelta(minutes=random.uniform(2, lento)); q = otro if q == YO else YO
            else: t += timedelta(seconds=random.uniform(10, 50))
        if cierre:  # que hablen los dos ese día
            for q in (YO, otro):
                if q not in dichos: out.append(mensaje(q, t + timedelta(minutes=3), 'vale'))
    return out

algunos = lambda a, b, p: [d for d in range(max(a, 0), min(b, DIAS)) if random.random() < p]
Z = {}
def chat(carpeta, titulo, gente, mensajes):
    mensajes.sort(key=lambda m: -m['timestamp_ms'])  # Instagram pone primero lo más nuevo
    for i in range(0, max(len(mensajes), 1), 10000):  # y parte los chats largos
        Z[f'your_instagram_activity/messages/inbox/{carpeta}/message_{i // 10000 + 1}.json'] = {
            'participants': [{'name': moji(g)} for g in gente], 'messages': mensajes[i:i + 10000], 'title': moji(titulo),
            'is_still_participant': True, 'thread_path': f'inbox/{carpeta}', 'magic_words': []}

solo = lambda c, n, m: chat(c, n, [n, YO], m)
racha = list(range(129, 170))  # 41 días seguidos: del 10 de mayo al 19 de junio
m = charla('Marta Ibáñez', algunos(0, 126, 0.6) + algunos(172, DIAS, 0.6), (8, 48), noche=0.08) + charla('Marta Ibáñez', [d for d in racha if d < DIAS], (12, 50), cierre=True)
m += [mensaje('Marta Ibáñez', INI + timedelta(days=200, hours=9), 'Reacted 😂 to your message'), mensaje(YO, datetime(HOY.year - 1, 6, 1), 'esto es del año pasado y no cuenta')]
solo('martaibanez_101', 'Marta Ibáñez', m)
solo('rubencastro_102', 'Rubén Castro', charla('Rubén Castro', algunos(0, DIAS, 0.45), (2, 10), reel_yo=0.02, reel_el=0.35, story=0.3, reac=0.25, abre=0.1))
solo('claudiarey_103', 'Claudia Rey', charla('Claudia Rey', algunos(212, DIAS, 0.75), (8, 40), noche=0.35, mis=MIAS + CARINO, suyas=NORMAL + CARINO, lento=7))
solo('sergiolamas_104', 'Sergio Lamas', charla('Sergio Lamas', algunos(0, 115, 0.65), (6, 34)) + charla('Sergio Lamas', algunos(200, 330, 0.02), (1, 2)))
solo('pilargomez_105', 'Pilar Gómez', charla('Pilar Gómez', algunos(0, DIAS, 0.5), (3, 12), mis=['mamá ya he llegado', 'mamá te quiero ❤️', 'vale mamá', 'sí mamá', 'mamá qué hay de cena?'], suyas=['te quiero hijo ❤️', 'ponte la chaqueta', 'te quiero ❤️', 'avisa al llegar'], reel_yo=0, reel_el=0.1))
solo('zapateriasol_106', 'Zapatería Sol', charla('Zapatería Sol', [60, 61], (2, 4), reel_yo=0))
solo('usuariodeinstagram_107', 'Usuario de Instagram', charla('Usuario de Instagram', [30], (3, 6)))

G = ['Marta Ibáñez', 'Rubén Castro', 'Paula Nieto', 'Jorge Abad']
gm = []
for d in algunos(0, DIAS, 0.5):
    for _ in range(random.randint(3, 22)):
        q = random.choices(G + [YO], [30, 24, 18, 0.08, 22])[0]
        reac = [(YO, '😂')] if q == 'Paula Nieto' and random.random() < 0.06 else [('Paula Nieto', '😂')] if q == YO and random.random() < 0.05 else None
        t = INI + timedelta(days=d, hours=random.uniform(11, 22))
        if t < HOY: gm.append(mensaje(q, t, random.choice(MIAS if q == YO else NORMAL), reac=reac))
chat('losdesiempre_201', 'Los de siempre', G + [YO], gm)

clasico = lambda us: [{'title': '', 'media_list_data': [], 'string_list_data': [{'href': f'https://www.instagram.com/{u}', 'value': u, 'timestamp': ms(INI) // 1000}]} for u in us]
def vistos(conteo):
    L = [{'timestamp': ms(INI + timedelta(days=random.uniform(0, DIAS))) // 1000, 'media': [], 'label_values': [
        {'label': 'URL', 'value': 'https://www.instagram.com/p/inventado/'},
        {'title': 'Owner', 'dict': [{'title': '', 'dict': [{'label': 'Name', 'value': u.split('.')[0].title()}, {'label': 'Username', 'value': u}]}]}]} for u, n in conteo.items() for _ in range(n)]
    random.shuffle(L)
    return L
Z['connections/followers_and_following/followers_1.json'] = clasico(['noa.vidal_', 'ines.mrt', 'memes.zgz', 'martaibanez'])
Z['connections/followers_and_following/following.json'] = {'relationships_following': clasico(['noa.vidal_', 'ines.mrt', 'memes.zgz', 'futbol.total', 'lolavega.oficial', 'martaibanez'])}
Z['your_instagram_activity/story_interactions/stories_viewed.json'] = vistos({'noa.vidal_': 214, 'ines.mrt': 60, 'lolavega.oficial': 160, 'memes.zgz': 600, 'futbol.total': 420, 'martaibanez': 300})
Z['your_instagram_activity/likes/liked_posts.json'] = vistos({'noa.vidal_': 26, 'ines.mrt': 38, 'memes.zgz': 210, 'futbol.total': 95, 'martaibanez': 40})
Z['logged_information/recent_searches/profile_searches.json'] = {'searches_user': clasico(['noa.vidal_'] * 7 + ['lolavega.oficial'] * 4 + ['futbol.total'] * 5)}

salida = os.path.join(AQUI, 'ZIP_FALSO_instagram.zip')
with zipfile.ZipFile(salida, 'w', zipfile.ZIP_DEFLATED) as z:
    for k, v in Z.items(): z.writestr(k, json.dumps(v, indent=2))  # con \u00c3\u00a9, igual que Instagram
    for i in range(3): z.writestr(f'your_instagram_activity/messages/inbox/martaibanez_101/photos/{i}.jpg', os.urandom(400000))
    z.writestr('personal_information/personal_information/personal_information.json', '{}')
print(salida, round(os.path.getsize(salida) / 1e6, 1), 'MB')
