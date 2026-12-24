// t4620_fauna.cjs <etiqueta> [zona:cosa,...] [vista]: la fauna chica de cada mundo (render/fauna.ts) mirada de cerca. Entra a la zona, busca la cosa (muertos, llamas, bichos,
// culebras, enjambres, fatuos o colonia), pone al héroe al lado y guarda tres recortes de 260 x 170 al doble a medio segundo uno de otro. BANDERAS=, NIVEL=.
// Lámina en /tmp/requiem-pruebas/fauna/<etiqueta>.png (una fila por cosa) y cuánto cuesta por cuadro.
const { entrar } = require('./comun_pruebas.cjs'); const fs = require('fs'); const { execFileSync } = require('child_process');
const TODAS = 'a1_cementerio:fatuos,a1_paramo:muertos,a1_cripta:llamas,a1_cripta:colonia,a2_tumbas1:enjambres,a1_guarida1:enjambres,a3_pantano:bichos,a2_dunas:culebras,a6_costa:bichos';
(async () => {
  const et = process.argv[2] || 'fauna', L = (process.argv[3] || TODAS).split(',').map((x) => x.split(':')), vista = process.argv[4] || 'pc', D = `/tmp/requiem-pruebas/fauna/${et}`; fs.mkdirSync(D, { recursive: true });
  const { b, p, errs } = await entrar(vista, 'templario', +(process.env.NIVEL || 30)); if (process.env.BANDERAS) await p.evaluate((bs) => { for (const x of bs.split(',')) { const [k, v] = x.split('='); window[k] = v === undefined ? true : +v; } }, process.env.BANDERAS);
  const filas = []; let antes = '';
  for (const [z, cosa] of L) {
    if (z !== antes) { for (let k = 0; k < 4; k++) { await p.evaluate((q) => window.__ir(q), z); await p.waitForTimeout(5000); if (await p.evaluate((q) => window.__juego()?.zona?.id === q, z)) break; } antes = z; }
    await p.evaluate(() => { const j = window.__juego(); j.monstruos = j.monstruos.filter((m) => m.dueno || m.tipo === 'heroe'); j.heroe.vida = j.heroe.vidaMax; });
    let hay = null; // (lo que tiene sitio aparece recién cuando se ve: se camina la zona por puntos hasta dar con uno)
    for (let k = 0; k < 40 && !hay; k++) {
      hay = await p.evaluate(([cosa, k]) => { const j = window.__juego(), h = j.heroe, zz = j.zona, P = window.__faunaPos?.(); if (!P) return null; const L = cosa === 'colonia' ? [[h.x, h.y]] : (P[cosa] ?? []).filter((q) => cosa !== 'fatuos' || q[2] > 0.3), libre = (x, y) => !zz.bloq[Math.floor(y) * zz.W + Math.floor(x)];
        for (const q of L) for (const [dx, dy] of [[6, 1], [1, 6], [5, 5], [-3, 6], [6, -3], [-5, -3], [-3, -5]]) if (libre(q[0] + dx, q[1] + dy)) { h.x = q[0] + dx; h.y = q[1] + dy; h.camino = null; h.destino = null; h.acc = 'quieto'; return [q[0], q[1]]; }
        let s = 0; for (let i = 0; i < 400; i++) { const x = 6 + ((k * 37 + i * 53) % (zz.W - 12)), y = 6 + ((k * 61 + i * 29) % (zz.H - 12)); if (libre(x, y) && zz.pisos[Math.floor(y / 5) * zz.tw + Math.floor(x / 5)]) { h.x = x + 0.5; h.y = y + 0.5; h.camino = null; break; } } return null; }, [cosa, k]);
      await p.waitForTimeout(hay ? 700 : 450);
    }
    if (!hay) { console.log(z, cosa, 'NO SALIÓ'); continue; } if (cosa === 'colonia') await p.evaluate(() => window.__murcielagosYa());
    const caps = []; for (let i = 0; i < 3; i++) { await p.waitForTimeout(cosa === 'colonia' ? 330 : 480); const c = await p.evaluate(([x, y]) => window.__aPant(x, y), hay), f = `${D}/_${z}_${cosa}_${i}.png`, V = p.viewportSize(), W = 260, H = 170; await p.screenshot({ path: f, clip: { x: Math.max(0, Math.min(V.width - W, Math.round(c[0] - W / 2))), y: Math.max(0, Math.min(V.height - H, Math.round(c[1] - H * (cosa === 'colonia' ? 0.8 : 0.62)))), width: W, height: H } }); caps.push(f); }
    filas.push(caps); console.log(z, cosa, JSON.stringify(await p.evaluate(() => window.__fauna)));
  }
  execFileSync('python3', ['-c', 'import sys,json;from PIL import Image\nF=json.loads(sys.argv[2]);W,H=520,340;o=Image.new("RGB",(W*3+6,(H+3)*len(F)))\nfor r,f in enumerate(F):\n  for c,q in enumerate(f): o.paste(Image.open(q).convert("RGB").resize((W,H),0),(c*(W+3),r*(H+3)))\no.save(sys.argv[1])', `/tmp/requiem-pruebas/fauna/${et}.png`, JSON.stringify(filas)]);
  console.log('errores', JSON.stringify(errs.slice(0, 5))); await b.close();
})();
