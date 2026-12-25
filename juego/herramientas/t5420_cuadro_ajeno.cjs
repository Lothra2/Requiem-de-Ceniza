// ¿Alguna pieza del mapa lee fuera de su cuadro? (25 dic 2026: la telaraña del rincón, que cuelga del muro y se mece, leía 42 filas de más y se traía de la
// lámina un rectángulo de la pieza de al lado). Recorre las zonas, se para en varios puntos y mira cada `drawImage` que sale de una lámina de la zona o de la hoja de
// una pieza: el pedazo leído tiene que caber entero en un cuadro de esa lámina. Falla si alguno se sale.
// Uso: CHROMIUM=... URL=http://127.0.0.1:5190/?modo=b node juego/herramientas/t5420_cuadro_ajeno.cjs [movil|pc] [zonas|todas] (BANDERAS=__cuelgaBasura el antes, PUNTOS=3, LUZ=1 la luz avanzada)
const { entrar } = require('./comun_pruebas.cjs'); const [VI = 'movil', ZS = 'todas'] = process.argv.slice(2);
(async () => {
  const { b, p, errs } = await entrar(VI, 'alquimista', 40, process.env.URL || 'http://127.0.0.1:5190/?modo=b', `d.id = '${process.env.HEROE || 'ajeno1'}'`);
  await p.evaluate(([bs, luz]) => { for (const k of bs) window[k] = true; setInterval(() => { const j = window.__juego && window.__juego(); if (window.__lab && luz) window.__lab.on = true; if (j && j.heroe) { j.heroe.vida = j.heroe.vidaMax; for (const m of j.monstruos) if (!m.dueno) { m.estado = 'dormido'; m.x = -80; m.y = -80; } } }, 60); }, [(process.env.BANDERAS || '').split(',').filter(Boolean), !!process.env.LUZ]);
  const todas = await p.evaluate(async () => { const A = await import('/src/mundo/actos.ts'); const L = A.ZONAS ? (Array.isArray(A.ZONAS) ? A.ZONAS : Object.values(A.ZONAS)) : A.ACTOS.flatMap((a) => a.zonas); return L.map((z) => z.id); });
  const zs = ZS === 'todas' ? todas : ZS.split(','), NP = +(process.env.PUNTOS || 3), malos = {}; let vistos = 0, dibujos = 0;
  for (const zid of zs) {
    await p.evaluate((z) => window.__ir(z, 'arriba'), zid).catch(() => 0); let ok = 0; for (let t = 0; t < 100 && !ok; t++) { await p.waitForTimeout(300); ok = await p.evaluate((z) => window.__estado() === 'juego' && window.__juego()?.zona?.id === z, zid).catch(() => 0); }
    if (!ok) { console.log(zid, 'no entra'); continue; } await p.waitForTimeout(1500); vistos++;
    const r = await p.evaluate(async (NP) => {
      const j = window.__juego(), z = j.zona, Z = await import('/src/mundo/zona.ts'), P = CanvasRenderingContext2D.prototype, o = P.drawImage, mal = {}; let n = 0, otros = 0; z.explorado.fill(1);
      // (los cuadros de cada lámina por su nombre: la imagen se cuelga del cuadro recién cuando se dibuja, así que alcanza con que uno de los suyos la tenga)
      const marcos = () => { const A = new Map(), I = new Map(), v = new Set(); for (const q of z.objetos) { const k = q.id + '|' + q.v; if (v.has(k)) continue; v.add(k); const t = window.__objetoMeta(q.id, q.v); for (const f of [...(t?.f ?? []), ...(t?.caras ?? [])]) { let l = A.get(f.atlas); if (!l) A.set(f.atlas, l = []); l.push([f.x, f.y, f.w, f.h, k]); if (f.img) I.set(f.atlas, f.img); } } const m = new Map(); for (const [a, l] of A) if (I.has(a)) m.set(I.get(a), l); return m; };
      let M = marcos(); P.drawImage = function (...a) { if (a.length === 9) { const l = M.get(a[0]); if (l) { n++; const [, x, y, w, h] = a; if (!l.some((q) => x >= q[0] - 1 && y >= q[1] - 1 && x + w <= q[0] + q[2] + 1 && y + h <= q[1] + q[3] + 1)) { const c = l.find((q) => Math.abs(x - q[0]) < 1.5 && Math.abs(y - q[1]) < 1.5) ?? l.find((q) => x >= q[0] - 1 && x < q[0] + q[2] && y >= q[1] - 1 && y < q[1] + q[3]); if (!c) { otros++; return o.apply(this, a); } const k = c[4]; mal[k] ??= { n: 0, lee: [x, y, w, h].map(Math.round).join(','), cuadro: c ? c.slice(0, 4).join(',') : '' }; mal[k].n++; } } } return o.apply(this, a); };
      // parado junto a lo que se mece o cuelga si lo hay, y en puntos parejos del mapa
      const L = z.objetos.filter((q) => /telar|liana|alga|colgan|estandarte|raices|cortina|bandera/.test(q.id + '|' + q.v)), S = []; for (let i = 0; i < NP; i++) S.push(L.length && i % 2 === 0 ? L[Math.floor((L.length * (i + 0.5)) / NP)] : z.objetos[Math.floor((z.objetos.length * (i + 0.5)) / NP)]);
      for (const s of S) { if (!s) continue; const c = Z.libreCerca(z, Math.floor(s.cx + 1), Math.floor(s.cy + 2)); if (c) { j.heroe.x = c[0] + 0.5; j.heroe.y = c[1] + 0.5; j.heroe.camino = null; } await new Promise((q) => setTimeout(q, 700)); M = marcos(); await new Promise((q) => setTimeout(q, 900)); }
      P.drawImage = o; return { mal, n, otros }; // (otros: lo que está en la lámina y no es de un objeto de la zona, las gemelas sin llama)
    }, NP);
    dibujos += r.n; for (const [k, v] of Object.entries(r.mal)) { (malos[k] ??= { n: 0, zonas: [], lee: v.lee, cuadro: v.cuadro }).n += v.n; malos[k].zonas.push(zid); } if (Object.keys(r.mal).length) console.log(zid, JSON.stringify(r.mal).slice(0, 300));
  }
  const K = Object.entries(malos); console.log(`zonas ${vistos}, dibujos mirados ${dibujos}, piezas que leen fuera de su cuadro ${K.length}`); for (const [k, v] of K) console.log('  ', k, v.n, 'lee', v.lee, 'cuadro', v.cuadro, v.zonas.slice(0, 6).join(' ')); console.log('errores', errs.slice(0, 3));
  await b.close(); process.exit(K.length || errs.length ? 1 : 0);
})();
