const { entrar } = require('./comun_pruebas.cjs');
(async () => {
  const { b, p } = await entrar(process.argv[2] || 'pc', 'monje', 30); const zs = (process.argv[3] || 'a5_rio').split(',');
  for (const z of zs) { for (let k = 0; k < 4; k++) { await p.evaluate((q) => window.__ir(q), z); await p.waitForTimeout(3500); if (await p.evaluate((q) => window.__juego()?.zona?.id === q, z)) break; }
    for (const d of [2.2, 4, 8]) { await p.evaluate((d) => { const j = window.__juego(), s = j.zona.salidas.find((q) => q.piezas && q.piezas.length), mon = s.piezas.some((q) => /^mon_/.test(q.id)); j.monstruos = j.monstruos.filter((m) => m.dueno); j.heroe.x = s.cx + (mon ? d * 0.7 : 0); j.heroe.y = s.cy + (mon ? d * 0.7 : d); j.heroe.camino = null; j.heroe.salida = null; }, d);
      for (const t of [500, 2500]) { await p.waitForTimeout(t); console.log(z, 'd', d, 't', t, await p.evaluate(() => { const j = window.__juego(); if (!j) return 'fuera'; const [x, y] = window.__aPant(j.heroe.x, j.heroe.y); return [j.zona.id, Math.round(x), Math.round(y), window.innerHeight]; })); } } }
  await p.screenshot({ path: '/tmp/w/puerta_cam.png' }); await b.close();
})();
