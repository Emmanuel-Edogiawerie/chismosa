/* Año inventado para el ejemplo. Pasa por el mismo análisis que un archivo real. */
(function (g) {
  'use strict';
  g.EVDemo = function (anio, ahora) {
    let s = 20261;
    const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
    const de = (a) => a[Math.floor(r() * a.length)];
    const YO = 'Tú', D = 864e5, ini = new Date(anio, 0, 1).getTime(), dias = Math.floor((ahora - ini) / D);
    const frases = ['literal', 'literal que sí', 'bro literal', 'luego te cuento el drama', 'has visto esto', 'me parto 😭', 'no puede ser 😭', 'qué dices 💀', 'vamos al cine?', 'llego tarde', 'jajajaja', 'jajaja literal', 'estoy fuera ya', 'buah qué sueño', 'pásame la foto', 'te lo juro 😭', 'me muero 💀', 'temazo 🔥', 'el finde quedamos', 'cuéntame el drama entero'];
    const ex = g.EV.vacia();
    const crea = (nombre, o) => {
      const ms = [];
      for (let d = 0; d < dias; d++) {
        if (r() > o.cuando(d)) continue;
        const n = 1 + Math.floor(r() * o.n);
        let t = ini + d * D + (r() < (o.noche || 0.03) ? 0.2 + r() * 3 : 11 + r() * 10) * 36e5, q = r() < (o.abre ?? 0.5) ? YO : nombre;
        for (let i = 0; i < n; i++) {
          const m = { sender_name: q, timestamp_ms: t };
          if (r() < (q === YO ? 0.05 : o.reels || 0.06)) m.share = { link: r() < (q === YO ? 0 : o.hist || 0) ? 'https://instagram.com/stories/tu/1' : 'https://instagram.com/reel/x' };
          else m.content = o.fr && r() < 0.08 ? de(o.fr) : de(frases);
          if (r() < (o.reac || 0.05)) m.reactions = [{ reaction: de(['😭', '❤️', '😂']), actor: q === YO ? nombre : YO }];
          if (t < ahora) ms.push(m);
          const cambia = r() < 0.6;
          t += (cambia ? (q === YO ? o.el || 6 : o.yo || 14) * (0.4 + r() * 1.6) : 0.4) * 6e4;
          if (cambia && q !== YO && r() < 0.1) t += 15 * 36e5;
          if (cambia) q = q === YO ? nombre : YO;
        }
      }
      ex.hilos.push(g.EV.hilo(g.EV.slug(nombre) + '_1', [{ title: nombre, participants: [{ name: nombre }, { name: YO }], messages: ms }]));
    };
    crea('Lucía Ferrer', { cuando: (d) => (d > 120 && d < 168 ? 1 : 0.72), n: 46, noche: 0.16 });
    crea('Dani Romeo', { cuando: () => 0.55, n: 30, reels: 0.1 });
    crea('Nora Vidal', { cuando: (d) => (d < 190 ? 0.01 : 0.66), n: 34, noche: 0.3, el: 3, fr: ['te echo de menos', 'qué guapa', 'buenas noches 🫶'] });
    crea('Álex Pardo', { cuando: (d) => (d < 130 ? 0.6 : 0.015), n: 32 });
    crea('Iker Sanz', { cuando: () => 0.4, n: 10, abre: 0.06, reels: 0.45, hist: 0.4, reac: 0.4 });
    crea('Carla Mur', { cuando: () => 0.22, n: 14 });
    crea('Hugo Lázaro', { cuando: () => 0.12, n: 12, abre: 0.9 });
    crea('Vera Alonso', { cuando: (d) => (d === 88 ? 1 : 0), n: 9, el: 2 });
    const G = ['Lucía Ferrer', 'Dani Romeo', 'Carla Mur', 'Hugo Lázaro', 'Pablo Gil'], gm = [];
    for (let i = 0; i < 4200; i++) {
      const x = r();
      gm.push({ sender_name: x < 0.44 ? G[1] : x < 0.66 ? YO : x < 0.83 ? G[0] : x < 0.95 ? G[2] : x < 0.999 ? G[3] : G[4], timestamp_ms: ini + r() * dias * D, content: de(frases) });
    }
    ex.hilos.push(g.EV.hilo('grupo_2', [{ title: 'Cena del jueves', participants: [...G, YO].map((name) => ({ name })), messages: gm }]));
    ex.seguidores.add('veraalonso');
    ex.siguiendo.add('veraalonso');
    ex.likes.set('veraalonso', 47);
    ex.historias.set('veraalonso', 112);
    ex.historias.set('marcos.vlz', 286);
    ex.likes.set('marcos.vlz', 31);
    ex.busquedas.set('marcos.vlz', 9);
    ex.seguidores.add('marcos.vlz');
    ex.historias.set('memes.del.finde', 900); // una página: no debe salir
    return { ex, yo: YO };
  };
})(globalThis);
