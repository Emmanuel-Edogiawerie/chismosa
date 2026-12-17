/* Lector de ZIP propio, sin librerías. Lee solo el índice y los JSON que hacen falta:
   las fotos y los audios del archivo no se abren nunca. El ZIP se trata como dato hostil. */
(function (g) {
  'use strict';
  const MAX_INDICE = 256 * 1024 * 1024;
  const MAX_ENTRADAS = 1000000;
  const MAX_ARCHIVO = 256 * 1024 * 1024;
  const MAX_TOTAL = 2 * 1024 * 1024 * 1024;

  class ErrorZip extends Error {}

  const vista = async (file, ini, fin) => {
    if (!(ini >= 0 && fin >= ini && fin <= file.size)) throw new ErrorZip('El ZIP está cortado o dañado. Descárgalo otra vez.');
    return new DataView(await file.slice(ini, fin).arrayBuffer());
  };
  const u64 = (v, p) => {
    const n = v.getBigUint64(p, true);
    if (n > BigInt(Number.MAX_SAFE_INTEGER)) throw new ErrorZip('El ZIP está dañado.');
    return Number(n);
  };

  async function indice(file) {
    const base = file.size - Math.min(file.size, 65557);
    const fin = await vista(file, base, file.size);
    let e = -1;
    for (let i = fin.byteLength - 22; i >= 0; i--) if (fin.getUint32(i, true) === 0x06054b50) { e = i; break; }
    if (e < 0) throw new ErrorZip('Esto no es un ZIP, o no se ha descargado entero.');
    let n = fin.getUint16(e + 10, true), largo = fin.getUint32(e + 12, true), pos = fin.getUint32(e + 16, true);
    if ((n === 0xffff || largo === 0xffffffff || pos === 0xffffffff) && e >= 20 && fin.getUint32(e - 20, true) === 0x07064b50) {
      const p64 = u64(fin, e - 12);
      const r = await vista(file, p64, p64 + 56);
      if (r.getUint32(0, true) !== 0x06064b50) throw new ErrorZip('El ZIP está dañado.');
      n = u64(r, 32); largo = u64(r, 40); pos = u64(r, 48);
    }
    if (largo > MAX_INDICE || n > MAX_ENTRADAS) throw new ErrorZip('Este ZIP no parece de Instagram.');
    const d = await vista(file, pos, pos + largo);
    const txt = new TextDecoder('utf-8');
    const lista = [];
    let p = 0;
    for (let k = 0; k < n && p + 46 <= d.byteLength; k++) {
      if (d.getUint32(p, true) !== 0x02014b50) break;
      const ln = d.getUint16(p + 28, true), lx = d.getUint16(p + 30, true), lc = d.getUint16(p + 32, true);
      if (p + 46 + ln + lx > d.byteLength) break;
      const it = {
        nombre: txt.decode(new Uint8Array(d.buffer, d.byteOffset + p + 46, ln)),
        cifrado: (d.getUint16(p + 8, true) & 1) === 1,
        metodo: d.getUint16(p + 10, true),
        comp: d.getUint32(p + 20, true), real: d.getUint32(p + 24, true), off: d.getUint32(p + 42, true)
      };
      let x = p + 46 + ln;
      const xf = x + lx;
      while (x + 4 <= xf) {
        const id = d.getUint16(x, true), l = d.getUint16(x + 2, true);
        if (id === 1) {
          let q = x + 4;
          const qf = Math.min(q + l, xf);
          for (const c of ['real', 'comp', 'off']) if (it[c] === 0xffffffff && q + 8 <= qf) { it[c] = u64(d, q); q += 8; }
        }
        x += 4 + l;
      }
      lista.push(it);
      p += 46 + ln + lx + lc;
    }
    return lista;
  }

  // Descomprime contando los bytes reales, sin fiarse del tamaño declarado (bombas ZIP).
  async function texto(file, it, gasto) {
    if (it.cifrado) throw new ErrorZip('El ZIP tiene contraseña. Usa el original de Instagram.');
    if (it.metodo !== 0 && it.metodo !== 8) throw new ErrorZip('No puedo abrir este tipo de ZIP. Usa el original de Instagram.');
    const cab = await vista(file, it.off, it.off + 30);
    if (cab.getUint32(0, true) !== 0x04034b50) throw new ErrorZip('El ZIP está dañado.');
    const ini = it.off + 30 + cab.getUint16(26, true) + cab.getUint16(28, true);
    if (ini + it.comp > file.size) throw new ErrorZip('El ZIP está cortado. Descárgalo otra vez.');
    let flujo = file.slice(ini, ini + it.comp).stream();
    if (it.metodo === 8) flujo = flujo.pipeThrough(new DecompressionStream('deflate-raw'));
    const lector = flujo.getReader(), dec = new TextDecoder('utf-8');
    let s = '', b = 0;
    for (;;) {
      const { done, value } = await lector.read();
      if (done) break;
      b += value.byteLength;
      gasto.total += value.byteLength;
      if (b > MAX_ARCHIVO || gasto.total > MAX_TOTAL) {
        lector.cancel().catch(() => {});
        throw new ErrorZip('El contenido del ZIP es demasiado grande para ser de Instagram.');
      }
      s += dec.decode(value, { stream: true });
    }
    return s + dec.decode();
  }

  g.EVZip = { indice, texto, ErrorZip };
})(globalThis);
