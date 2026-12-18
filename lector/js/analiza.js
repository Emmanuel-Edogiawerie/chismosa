/* Convierte la exportación de Instagram en las respuestas del año. Todo en memoria. */
(function (g) {
  'use strict';
  const DIA = 864e5, HORA = 36e5, MIN = 6e4;
  const lista = (x) => (Array.isArray(x) ? x : []);
  const cad = (x) => (typeof x === 'string' ? x : '');
  const suma = (a) => a.reduce((x, y) => x + y, 0);
  const maxPor = (a, f) => a.reduce((m, x) => (m === null || f(x) > f(m) ? x : m), null);
  const mas = (m, k, v = 1) => m.set(k, (m.get(k) || 0) + v);

  // Instagram guarda las tildes y los emojis como si fueran latin1.
  const utf = new TextDecoder('utf-8', { fatal: true });
  function arregla(s) {
    s = cad(s);
    let alto = false;
    for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); if (c > 255) return s; if (c > 127) alto = true; }
    if (!alto) return s;
    const b = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i);
    try { return utf.decode(b); } catch { return s; }
  }
  const plano = (s) => cad(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const slug = (s) => plano(s).replace(/[^a-z0-9]/g, '');

  const SISTEMA = [
    /^(reacted|ha reaccionado|reaccionó|reaccionaste|has reaccionado)(\s|$)/i,
    /^(liked a message|le ha gustado un mensaje|le gustó un mensaje|indicó que le gusta|te ha gustado un mensaje|has indicado que te gusta)/i,
    /(sent an attachment|(envió|ha enviado|enviaste|has enviado) un archivo adjunto)\.?$/i,
    /(started (a|an) (video chat|video call|audio call|call)|(video chat|call) ended|missed (a )?(video )?(chat|call)|inició una? (videochat|videollamada|llamada)|(videochat|videollamada|llamada) (ha )?finaliz|llamada perdida)/i
  ];
  const ANON = /^(instagram user|instagrammer|usuario de instagram|usuario de facebook|facebook user)$/i;

  function hilo(id, trozos) {
    const part = new Set(), ms = [];
    let titulo = '';
    for (const j of trozos) {
      if (!j || typeof j !== 'object') continue;
      titulo = titulo || arregla(j.title);
      for (const p of lista(j.participants)) { const n = arregla(p && p.name); if (n) part.add(n); }
      for (const m of lista(j.messages)) {
        if (!m || typeof m !== 'object') continue;
        const t = Number(m.timestamp_ms), quien = arregla(m.sender_name);
        if (!Number.isFinite(t) || !quien) continue;
        const txt = arregla(m.content), enlace = cad(m.share && m.share.link);
        const reac = lista(m.reactions).map((r) => ({ quien: arregla(r && r.actor), e: arregla(r && r.reaction) })).filter((r) => r.quien);
        const sis = SISTEMA.some((r) => r.test(txt));
        const audio = lista(m.audio_files).length > 0, media = lista(m.photos).length + lista(m.videos).length > 0;
        if (sis && !audio && !media && !m.share) continue; // avisos de la app, no mensajes
        const historia = /\/stories\//.test(enlace);
        ms.push({ t, quien, txt: sis || (m.share && !historia) ? '' : txt, reac, audio, reel: !!m.share && !historia, historia });
      }
    }
    ms.sort((a, b) => a.t - b.t);
    return { id, titulo, part: [...part], ms, grupo: part.size > 2 };
  }

  // "Yo" es quien sale en casi todos los chats y nunca da título a uno de dos.
  function candidatosYo(hilos) {
    const c = new Map();
    for (const h of hilos) for (const p of h.part) mas(c, p, !h.grupo && p === h.titulo ? -1 : 1);
    const o = [...c].sort((a, b) => b[1] - a[1]);
    if (!o.length) return [];
    return o[1] && o[1][1] === o[0][1] ? o.slice(0, 6).map((x) => x[0]) : [o[0][0]];
  }

  const mediana = (a) => { if (!a.length) return null; const s = [...a].sort((x, y) => x - y); return s[s.length >> 1]; };
  const diaLocal = (t) => Math.floor((t - new Date(t).getTimezoneOffset() * MIN) / DIA);
  const fechaDe = (d) => { const u = new Date(d * DIA); return new Date(u.getUTCFullYear(), u.getUTCMonth(), u.getUTCDate()); };

  const VACIAS = new Set(('a al algo alguien alguna algun ahi ahora ante antes aqui asi aun aunque bien bueno cada casi como con contra cual cuando cuanto da dale de del desde dice digo donde dos el ella ellas ellos en entonces entre era eran eres es esa esas ese eso esos esta estaba estado estamos estan estar estas este esto estos estoy fue fuera ha habia hace hacer hacia hago han has hasta hay haya he hecho hemos hoy iba igual ir la las le les lo los luego manana mas me mejor mi mia mientras mio mis mismo mucho muy nada ni no nos nosotros nunca os otra otro para pero poco por porque porq pues puede puedes puedo que quien quiero quieres sabes se sea ser si sido siempre sin sobre solo son soy su sus tal tambien tampoco tan tanto te tema ten tengo tiene tienes toda todas todavia todo todos tu tus un una unas uno unos va vale vamos van vas ver vez voy ya yo tmb creo dijo decir cosa cosas hice claro dices cuento juro llego parto visto ' +
    'the and you that for are was this have with not but what just your like its dont can all get out too now how when they from about will one there been would were them then than his her she him our who did does going gonna yeah okay').split(' '));
  const RISA = /^(?:a?(?:ja|je|ji|ha){2,}[jha]?|jaj|jsj\w*|lol|lmao)$/;
  const EMOJI = /\p{Extended_Pictographic}(?:\uFE0F|\p{Emoji_Modifier})?(?:\u200D\p{Extended_Pictographic}(?:\uFE0F|\p{Emoji_Modifier})?)*/gu;

  // Páginas, no personas: memes, deporte, noticias, tiendas. Los famosos sí valen.
  const PAGINA = /meme|humor|futbol|football|soccer|laliga|champions|premierleague|realmadrid|fcbarcelona|atleti|realzaragoza|(?:^|[._])(?:fc|cf|ufc|nba|f1|tv)(?:$|[._])|deporte|sport|basket|noticia|news|diario|shop|store|tienda|clips|edits|fanpage|fans|podcast|radio|magazine|frases|gaming|esports|recetas|viral/;
  const CARINO = /te (?:quiero|amo|adoro|echo de menos)|\b(?:tqm?|amor|mi vida|cari|carino|guap[oai]s?|precios[oa]|love you|miss you)\b|[❤🥰😍😘💕💖💗💞💘🫶]/u;
  const FAMILIA = /^(?:hola |buenos dias |buenas |ok |vale |si |no |oye )?(?:mama|papa|mami|papi|yaya|yayo|abuela|abuelo|abu)\b/;

  // En los pares, la posición 0 es la otra persona y la 1 eres tú.
  const nuevaPersona = (h, n) => ({
    nombre: n, slugs: [slug(n), slug(h.id.replace(/_\d+$/, ''))],
    total: 0, n: [0, 0], meses: Array(12).fill(0), dias: new Set(), diasDe: [new Set(), new Set()], noche: 0,
    reels: [0, 0], historias: [0, 0], reac: [0, 0], abre: [0, 0], lat: [[], []], plantado: [0, 0],
    raf: [0, 0], letras: [0, 0], textos: [0, 0], carino: [0, 0], familia: 0
  });

  function analiza(ex, yo, anio, ahora) {
    const ini = new Date(anio, 0, 1).getTime(), fin = Math.min(new Date(anio + 1, 0, 1).getTime(), ahora);
    const mesFin = new Date(fin - 1).getMonth();
    const personas = [], grupos = [], palabras = new Map(), emojis = new Map(), todosDias = new Map(), escrita = new Map();
    const mio = { n: 0, noche: 0, risas: 0 };
    const enGrupo = new Map(); // por nombre: grupos en común y reacciones cruzadas
    const deGrupo = (n) => { if (!enGrupo.has(n)) enGrupo.set(n, { grupos: 0, reac: [0, 0] }); return enGrupo.get(n); };
    let total = 0;

    for (const h of ex.hilos) {
      const ms = h.ms.filter((m) => m.t >= ini && m.t < fin);
      if (!ms.length) continue;
      const otro = h.part.find((p) => p !== yo) || h.titulo;
      const p = !h.grupo && otro && otro !== yo && !ANON.test(otro) ? nuevaPersona(h, otro) : null;
      const por = new Map(h.grupo ? h.part.map((x) => [x, 0]) : []);
      let ant = null;
      for (const m of ms) {
        const lado = m.quien === yo ? 1 : 0, f = new Date(m.t), noche = f.getHours() < 5;
        total++;
        mas(todosDias, diaLocal(m.t));
        if (lado) {
          mio.n++;
          if (noche) mio.noche++;
          if (m.txt) {
            for (const o of m.txt.normalize('NFC').toLowerCase().replace(/https?:\S+|@\S+/g, ' ').match(/\p{L}{3,}/gu) || []) {
              if (o.length > 40) continue;
              const w = plano(o);
              if (RISA.test(w)) mio.risas++;
              else if (!VACIAS.has(w) && w.length < 20) { mas(palabras, w); if (!escrita.has(w) || o !== w) escrita.set(w, o); }
            }
            for (const e of m.txt.match(EMOJI) || []) mas(emojis, e);
          }
        }
        if (h.grupo) {
          mas(por, m.quien);
          for (const r of m.reac) {
            if (lado && r.quien !== yo) deGrupo(r.quien).reac[0]++;
            else if (!lado && r.quien === yo) deGrupo(m.quien).reac[1]++;
          }
        }
        if (p) {
          const hueco = ant ? m.t - ant.t : Infinity;
          p.total++; p.n[lado]++; p.meses[f.getMonth()]++; p.diasDe[lado].add(diaLocal(m.t));
          if (noche) p.noche++;
          if (m.reel) p.reels[lado]++;
          if (m.historia) p.historias[lado]++;
          for (const r of m.reac) p.reac[r.quien === yo ? 1 : 0]++;
          if (hueco > 8 * HORA) p.abre[lado]++;
          if (!ant || ant.quien !== m.quien) p.raf[lado]++;
          if (m.txt) {
            const s = plano(m.txt);
            p.textos[lado]++; p.letras[lado] += m.txt.length;
            if (CARINO.test(s)) p.carino[lado]++;
            if (lado && FAMILIA.test(s)) p.familia++;
          }
          if (ant && ant.quien !== m.quien && hueco < 7 * DIA) p.lat[lado].push(hueco / MIN);
          if (ant && hueco > 2 * DIA && ant.txt.includes('?')) p.plantado[ant.quien === yo ? 0 : 1]++;
        }
        ant = m;
      }
      if (p) {
        if (fin - ant.t > 2 * DIA && ant.txt.includes('?')) p.plantado[ant.quien === yo ? 0 : 1]++;
        personas.push(p);
      }
      // En grupos enormes coincidir no significa nada.
      if (h.grupo && h.part.length <= 30 && por.get(yo)) for (const [n, v] of por) if (n !== yo && v && !ANON.test(n)) deGrupo(n).grupos++;
      if (h.grupo) grupos.push({
        nombre: h.titulo || 'Grupo sin nombre', total: ms.length, mios: por.get(yo) || 0,
        por: [...por].filter(([n]) => n !== yo && !ANON.test(n)).sort((a, b) => b[1] - a[1])
      });
    }
    personas.sort((a, b) => b.total - a.total);

    for (const p of personas) {
      p.dias = new Set([...p.diasDe[0]].filter((x) => p.diasDe[1].has(x))); // solo días en que escribís los dos
      const d = [...p.dias].sort((a, b) => a - b);
      let n = 0, mejor = 0, hasta = 0;
      d.forEach((x, i) => { n = i && x === d[i - 1] + 1 ? n + 1 : 1; if (n > mejor) { mejor = n; hasta = x; } });
      p.racha = { n: mejor, desde: +fechaDe(hasta - mejor + 1), hasta: +fechaDe(hasta) };
      p.latEl = mediana(p.lat[0]);
      p.latYo = mediana(p.lat[1]);
    }

    const R = { anio, mesFin, total, mios: mio.n, nPersonas: personas.length, top: personas.slice(0, 5), risas: mio.risas };
    const dd = maxPor([...todosDias], (x) => x[1]);
    R.diaTope = dd ? { fecha: +fechaDe(dd[0]), n: dd[1] } : null;

    // Mayor fan: lo que hace por ti, menos la mitad de lo que haces tú por esa persona.
    for (const p of personas) { const c = enGrupo.get(p.nombre); if (c) { p.reac[0] += c.reac[0]; p.reac[1] += c.reac[1]; } }
    const gesto = (p, l) => p.historias[l] * 3 + p.reels[l] * 2 + p.reac[l] + p.abre[l] * 2;
    const fan = maxPor(personas, (p) => gesto(p, 0) - gesto(p, 1) / 2);
    R.fan = fan && gesto(fan, 0) >= 5 ? fan : null;

    R.grupo = maxPor(grupos, (x) => x.total + x.mios * 2);

    const corte = Math.max(1, Math.floor((mesFin + 1) / 2));
    const mitad = (p) => [suma(p.meses.slice(0, corte)) / corte, suma(p.meses.slice(corte, mesFin + 1)) / Math.max(1, mesFin + 1 - corte)];
    if (mesFin >= 3) {
      R.revelacion = maxPor(personas.filter((p) => { const [a, b] = mitad(p); return b >= 15 && a <= b * 0.12; }), (p) => mitad(p)[1]);
      R.enfriada = maxPor(personas.filter((p) => { const [a, b] = mitad(p); return a >= 15 && b <= a * 0.2; }), (p) => mitad(p)[0]);
    }

    const ra = maxPor(personas, (p) => p.racha.n);
    R.racha = ra && ra.racha.n >= 3 ? ra : null;
    R.palabras = [...palabras].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([w, n]) => [escrita.get(w), n]);
    R.emojis = [...emojis].sort((a, b) => b[1] - a[1]).slice(0, 5);

    // Pareja o amistad: puntuación de juego. Sin cariño de los dos lados no hay pareja, y la familia no entra.
    const rapido = (m) => (m === null ? 0 : 1 / (1 + m / 30));
    const apellidos = (n) => plano(n).split(/[^a-z]+/).slice(1).filter((w) => w.length > 3);
    const mios = new Set(apellidos(yo));
    R.duos = personas.filter((p) => p.total >= 40 && Math.min(...p.n) > 5).map((p) => {
      const eq = Math.min(...p.n) / Math.max(...p.n), noc = Math.min(1, (p.noche / p.total) * 5);
      const vel = (rapido(p.latEl) + rapido(p.latYo)) / 2, con = Math.min(1, p.dias.size / ((mesFin + 1) * 15));
      const red = Math.min(1, ((p.reels[0] + p.reels[1]) / p.total) * 5);
      const car = Math.min(1, (Math.min(...p.carino) / p.total) * 50);
      const familia = p.familia >= 3 || apellidos(p.nombre).some((w) => mios.has(w));
      const pareja = familia || Math.min(...p.carino) < 3 ? 0 : car * 35 + noc * 25 + eq * 20 + vel * 10 + con * 10;
      const amistad = eq * 25 + con * 35 + red * 25 + vel * 15;
      return { p, tipo: pareja >= amistad ? 'pareja' : 'amistad', pct: Math.min(99, Math.round(40 + Math.max(pareja, amistad) * 0.6)) };
    }).sort((a, b) => (b.tipo === 'pareja') - (a.tipo === 'pareja') || b.pct - a.pct).slice(0, 8);

    // Deberías conocer: hay interés y casi no hay conversación privada.
    const porSlug = new Map(), porNombre = new Map();
    for (const p of personas) { porNombre.set(p.nombre, p); for (const s of p.slugs) if (s) porSlug.set(s, p); }
    const ops = new Map();
    for (const u of ex.siguiendo) {
      if (!ex.seguidores.has(u) || PAGINA.test(u)) continue;
      const lk = ex.likes.get(u) || 0, hi = ex.historias.get(u) || 0, p = porSlug.get(slug(u)), n = p ? p.total : 0;
      if (lk + hi / 4 >= 4 && n <= 20) ops.set(p ? p.nombre : u, { via: 'likes', nombre: p ? p.nombre : '@' + u, likes: lk, historias: hi, msgs: n, v: lk + hi / 4 - n });
    }
    for (const [n, c] of enGrupo) {
      const p = porNombre.get(n), m = p ? p.total : 0, cr = c.reac[0] + c.reac[1];
      if (n === yo || ANON.test(n) || ops.has(n) || !c.grupos || m > 20 || c.grupos * 2 + cr < 5) continue;
      ops.set(n, { via: 'grupo', nombre: n, grupos: c.grupos, reac: cr, msgs: m, v: c.grupos * 5 + cr * 2 - m });
    }
    if (!ops.size) for (const p of personas) {
      if (p.total <= 25 && Math.min(...p.n) >= 1) ops.set(p.nombre, { via: 'dm', nombre: p.nombre, msgs: p.total, lat: p.latEl, v: p.reac[0] * 3 + p.historias[0] * 4 + rapido(p.latEl) * 6 + Math.min(p.n[0], 8) });
    }
    R.conocer = [...ops.values()].sort((a, b) => b.v - a.v).slice(0, 8);

    // Stalkear: miras mucho a alguien con quien casi no hablas. Tiene que ser una persona:
    // o te sigue, o has buscado su perfil a propósito. Las páginas se quedan fuera.
    R.stalk = [...new Set([...ex.historias.keys(), ...ex.likes.keys(), ...ex.busquedas.keys()])].map((u) => {
      const historias = ex.historias.get(u) || 0, likes = ex.likes.get(u) || 0, buscado = ex.busquedas.get(u) || 0;
      return { u, nombre: '@' + u, historias, likes, buscado, v: historias + likes * 2 + buscado * 8 };
    }).filter((s) => {
      const p = porSlug.get(slug(s.u));
      return s.v >= 10 && !PAGINA.test(s.u) && (ex.seguidores.has(s.u) || s.buscado >= 2) && (!p || p.total <= 50);
    }).sort((a, b) => b.v - a.v).slice(0, 8);
    // Que no salga la misma persona en las dos tarjetas si hay alguien más.
    const rep = R.stalk[0] && R.conocer.findIndex((c) => slug(c.nombre) === slug(R.stalk[0].u));
    if (rep >= 0) R.conocer.push(...R.conocer.splice(rep, 1));

    // Personalidad: tú frente a la gente con la que hablas, no frente a un límite inventado.
    const par = (c) => [0, 1].map((l) => suma(personas.map((p) => p[c][l])));
    const lats = [0, 1].map((l) => personas.flatMap((p) => p.lat[l])), med = lats.map(mediana);
    const tard = lats.map((a) => a.filter((x) => x > 720).length / (a.length || 1));
    const n = par('n'), ab = par('abre'), pl = par('plantado'), re = par('reels'), ra2 = par('raf'), le = par('letras'), tx = par('textos');
    const tasa = (a, b) => [0, 1].map((l) => a[l] / (b[l] || 1));
    const cr = tasa(re, n), rf = tasa(n, ra2), lg = tasa(le, tx), veces = (x, l = 1) => x[l] / Math.max(x[1 - l], 1e-6);
    const pc = (x) => Math.round(x * 100);
    const noche = mio.n ? mio.noche / mio.n : 0;
    const tipos = [
      ['tarde', med[1] === null ? 0 : Math.max(med[1] >= 60 ? veces(med) : 0, tard[1] >= 0.05 ? veces(tard) : 0)],
      ['siempre', med[1] === null || med[1] > 15 ? 0 : veces(med, 0)],
      ['reels', cr[1] < 0.05 ? 0 : veces(cr)],
      ['noche', noche / 0.12], // aquí no hay con quién comparar: de noche escribís los dos
      ['metralleta', rf[1] < 1.5 ? 0 : 1 + (veces(rf) - 1) * 2],
      ['primero', veces(ab)],
      ['testamento', lg[1] < 25 ? 0 : veces(lg)]
    ].map(([t, v]) => [t, Math.min(v, 5)]).sort((a, b) => b[1] - a[1]);
    R.perso = {
      tipo: n[1] >= 20 && tipos[0][1] >= 1.3 ? tipos[0][0] : 'equilibrio', sinContestar: pl[1], sinContestarte: pl[0],
      lat: med, tarde: tard.map(pc), reels: re, noche: pc(noche), raf: rf, abre: ab, largo: lg
    };
    // Fuera de aquí solo salen nombres y números: ningún mensaje.
    const ficha = (p) => p && { nombre: p.nombre, slugs: p.slugs, total: p.total, meses: p.meses, historias: p.historias, reels: p.reels, reac: p.reac, abre: p.abre, carino: p.carino, nDias: p.dias.size, latEl: p.latEl, racha: p.racha };
    R.yo = yo;
    R.gente = personas.filter((p) => p.total >= 20).slice(0, 60).map((p) => ({ nombre: p.nombre, slugs: p.slugs, total: p.total, racha: p.racha.n }));
    R.top = R.top.map(ficha);
    for (const k of ['fan', 'revelacion', 'enfriada', 'racha']) R[k] = ficha(R[k]) || null;
    R.duos = R.duos.map((d) => ({ p: ficha(d.p), tipo: d.tipo, pct: d.pct }));
    return R;
  }

  /* ---- Lectura de los archivos de la exportación ---- */
  const usuarioDe = (href) => { const m = /instagram\.com\/(?:_u\/)?([A-Za-z0-9._]{1,30})\/?(?:$|\?)/.exec(cad(href)); return m ? m[1].toLowerCase() : ''; };
  const handle = (s) => { s = cad(s).toLowerCase().replace(/^@/, ''); return /^[a-z0-9._]{1,30}$/.test(s) ? s : ''; };
  const ETQ = /^(username|nombre de usuario|usuario)$/i;
  function usuarioEn(x, prof = 0) {
    if (!x || typeof x !== 'object' || prof > 8) return '';
    if (typeof x.label === 'string' && ETQ.test(arregla(x.label))) { const h = handle(x.value); if (h) return h; }
    for (const v of Array.isArray(x) ? x : [x.label_values, x.dict, x.vec]) { const r = usuarioEn(v, prof + 1); if (r) return r; }
    return '';
  }
  const filas = (j) => (Array.isArray(j) ? j : j && typeof j === 'object' ? lista(Object.values(j).find(Array.isArray)) : []);
  function usuarioFila(f) {
    if (!f || typeof f !== 'object') return '';
    const s = lista(f.string_list_data)[0];
    const sm = f.string_map_data && typeof f.string_map_data === 'object' ? Object.values(f.string_map_data)[0] : null;
    return handle(f.title) || (s && (usuarioDe(s.href) || handle(s.value))) || (sm && handle(sm.value)) || usuarioEn(f);
  }
  const RUTAS = [
    ['msg', /(?:^|\/)messages\/(?!message_requests|filtered)[^/]+\/([^/]+)\/message_\d+\.json$/],
    ['msgHtml', /(?:^|\/)messages\/(?!message_requests|filtered)[^/]+\/([^/]+)\/message_\d+\.html$/],
    ['seguidores', /followers_and_following\/followers(?:_\d+)?\.json$/],
    ['siguiendo', /followers_and_following\/following(?:_\d+)?\.json$/],
    ['likes', /(?:likes\/liked_posts|story_interactions\/story_likes)(?:_\d+)?\.json$/],
    ['historias', /story_interactions\/stories_viewed(?:_\d+)?\.json$/],
    ['busquedas', /recent_searches\/(?:profile_searches|account_searches)(?:_\d+)?\.json$/]
  ];
  const vacia = () => ({ hilos: [], seguidores: new Set(), siguiendo: new Set(), likes: new Map(), historias: new Map(), busquedas: new Map(), rotos: 0 });

  async function lee(files, avisa) {
    const Z = g.EVZip, ex = vacia(), gasto = { total: 0 }, tareas = [], trozos = new Map();
    for (const f of files) for (const it of await Z.indice(f)) {
      for (const [tipo, re] of RUTAS) { const m = re.exec(it.nombre); if (m) { tareas.push({ f, it, tipo, id: m[1] }); break; } }
    }
    if (!tareas.some((t) => t.tipo === 'msg' || t.tipo === 'msgHtml')) throw new Z.ErrorZip('No hay mensajes en este ZIP. Si Instagram te dio varios archivos, súbelos todos a la vez.');
    for (let i = 0; i < tareas.length; i++) {
      const { f, it, tipo, id } = tareas[i];
      let j;
      try { const x = await Z.texto(f, it, gasto); j = tipo === 'msgHtml' ? g.EVHtml.aJson(x) : JSON.parse(x); } catch (e) { if (e instanceof Z.ErrorZip) throw e; ex.rotos++; continue; }
      if (tipo === 'msg' || tipo === 'msgHtml') {
        if (!trozos.has(id)) trozos.set(id, []);
        trozos.get(id).push(j);
      } else for (const fila of filas(j)) {
        const u = usuarioFila(fila);
        if (u) { if (ex[tipo] instanceof Set) ex[tipo].add(u); else mas(ex[tipo], u); }
      }
      if (i % 12 === 0) { avisa((i + 1) / tareas.length); await new Promise((r) => setTimeout(r)); }
    }
    for (const [id, t] of trozos) ex.hilos.push(hilo(id, t));
    // Si el HTML no se ha entendido, se dice claro y se ofrece la salida de siempre
    if (tareas.some((t) => t.tipo === 'msgHtml') && !ex.hilos.some((h) => h.ms.length)) throw new Z.ErrorZip('No he podido leer los chats de este archivo HTML. Pídelo otra vez eligiendo el formato JSON y funcionará.');
    return ex;
  }

  g.EV = { hilo, candidatosYo, analiza, lee, vacia, plano, slug };
})(globalThis);
