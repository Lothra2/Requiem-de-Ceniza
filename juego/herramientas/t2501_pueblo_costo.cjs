// Pueblo vivo: lo que cuesta. En cada pueblo, la memoria de los atlas cargados (MB decodificados, `__memoriaAtlas`) después
// de 6 s, y lo que tarda por cuadro el paso del pueblo vivo (`__puebloMs`, media y peor) y el cuadro entero (rAF).
// Uso: CHROMIUM=... URL=... node juego/herramientas/t2501_pueblo_costo.cjs [pc|movil]   (BANDERAS=__puebloQuieto el antes)
const { entrar } = require('./comun_pruebas.cjs');
const vista = process.argv[2] || 'pc';
(async () => {
  const { b, p } = await entrar(vista, 'templario', 40, process.env.URL || 'http://127.0.0.1:5206/', 'd.actosHechos=[1,2,3,4,5,6];d.acto=7;');
  const filas = [];
  for (const z of ['a1_refugio', 'a2_oasis', 'a3_muelle', 'a4_fortin', 'a5_bastion', 'a6_barco', 'a7_campamento']) {
    await p.evaluate((z) => window.__ir(z, 'centro'), z); await p.waitForTimeout(6000);
    await p.evaluate(() => { window.__puebloMs = { s: 0, n: 0, max: 0 }; });
    const cuadro = await p.evaluate(async () => { const ts = []; let t0 = performance.now(); for (let i = 0; i < 120; i++) { await new Promise((r) => requestAnimationFrame(r)); const t = performance.now(); ts.push(t - t0); t0 = t; } ts.sort((a, b) => a - b); return { med: ts[60], p95: ts[114] }; });
    const r = await p.evaluate(() => ({ mem: window.__memoriaAtlas(), ms: window.__puebloMs }));
    filas.push({ z, memMB: +r.mem.toFixed(1), pasoMs: r.ms && r.ms.n ? +(r.ms.s / r.ms.n).toFixed(4) : 0, pasoMax: r.ms ? +r.ms.max.toFixed(3) : 0, cuadroMed: +cuadro.med.toFixed(1), cuadroP95: +cuadro.p95.toFixed(1) });
  }
  console.table(filas); await b.close();
})();
