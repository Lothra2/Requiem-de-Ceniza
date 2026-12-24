// t3205: lo que t3200 todavía cuenta como mal tapado, mirado en el juego (7 dic 2026). Para cada caso pone al héroe en su celda,
// deja quieta la cámara (`__camFija`), saca una foto y otra sin pintar su cuerpo (`__sinCuerpoHeroe`: su luz queda): un punto del cuerpo que t3200 da por tapado
// se ve si las dos fotos difieren ahí. Si en el juego se ve, la emulación de t3200 se equivoca en ese punto (otra pose del héroe,
// el pintor en vivo con su equipo, el número con que se ordena en ese cuadro): el caso no cuenta.
// Uso: CHROMIUM=... node juego/herramientas/t3205_visto.cjs [puntos.json] (por omisión v3_t3200_ahora_b_puntos.json)
const { entrar } = require('./comun_pruebas.cjs');
const fs = require('fs');
const archivo = process.argv[2] || '/tmp/requiem-pruebas/pueblo/v3_t3200_ahora_b_puntos.json';
const casos = Object.entries(JSON.parse(fs.readFileSync(archivo, 'utf8')));
(async () => {
  if (!casos.length) { console.log('sin casos: 0'); return; }
  const { b, p } = await entrar('pc', 'arcanista', 30, (process.env.URL || 'http://127.0.0.1:5196/') + '?modo=b', "d.id='pueblofijo1';");
  let tapados = 0; const res = [];
  for (const [k, pts] of casos) {
    const [zid, cx, cy] = k.split('|'); 
    await p.evaluate((z) => window.__ir(z), zid); await p.waitForTimeout(3000);
    await p.evaluate(([x, y]) => { const j = window.__juego(); j.monstruos = j.monstruos.filter((m) => m.dueno); for (const m of j.monstruos) { m.x = -999; m.y = -999; } const h = j.heroe; h.x = +x + 0.5; h.y = +y + 0.5; h.camino = null; h.destino = null; window.__camFija = false; window.__sinVentana = true; }, [cx, cy]);
    await p.waitForTimeout(6000); // (la cámara llega: frente a un monumento sube despacio)
    const [sx, sy] = await p.evaluate(() => { window.__camFija = true; const h = window.__juego().heroe; return window.__aPant(h.x, h.y); });
    await p.waitForTimeout(400);
    // (los puntos se leen del lienzo del juego, en la página: el mismo cuadro con y sin el héroe)
    const leer = () => p.evaluate(([pts, sx, sy]) => { const c = document.getElementById('juego'), g = c.getContext('2d'), out = []; const k = c.width / window.__vista().W; for (const [dx, dy] of pts) { const x = Math.round((sx + dx) * k), y = Math.round((sy + dy) * k); if (x < 0 || y < 0 || x >= c.width || y >= c.height) { out.push(null); continue; } const d = g.getImageData(x, y, 1, 1).data; out.push([d[0], d[1], d[2]]); } return out; }, [pts, sx, sy]);
    const A = await leer();
    const foto = await p.screenshot();
    await p.evaluate(() => { window.__sinCuerpoHeroe = true; });
    await p.waitForTimeout(600);
    const B = await leer();
    await p.evaluate(() => { window.__camFija = false; window.__sinCuerpoHeroe = false; });
    let visto = 0, n = 0;
    for (let i = 0; i < A.length; i++) { if (!A[i] || !B[i]) continue; n++; const d = Math.abs(A[i][0] - B[i][0]) + Math.abs(A[i][1] - B[i][1]) + Math.abs(A[i][2] - B[i][2]); if (d > 30) visto++; }
    const frac = n ? visto / n : 1, tapado = frac < 0.8;
    if (tapado) tapados++;
    res.push({ k, puntos: n, seVen: +(frac * 100).toFixed(0) + '%', tapado });
    fs.writeFileSync(`/tmp/requiem-pruebas/pueblo/v3_visto_${k.replace(/\|/g, '_')}.png`, foto);
    console.log(k, 'puntos', n, 'se ven', (frac * 100).toFixed(0) + '%', tapado ? 'TAPADO' : 'se ve');
  }
  console.log('casos que de verdad se ven tapados en el juego:', tapados);
  await b.close();
  process.exit(tapados ? 1 : 0);
})();
