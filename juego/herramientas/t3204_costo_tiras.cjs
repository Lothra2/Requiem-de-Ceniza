// t3204: lo que cuesta pintar las piezas en tiras (orden_piezas.ts) contra la pieza entera (`__piezasEnteras`), en la misma página
// y alternando (A B A B: la nube es ruidosa). Por zona: ms de JS del mundo por tramo (`__rendFases`) y llamadas de dibujo por cuadro.
// Uso: GPU=1 CHROMIUM=... URL=... node juego/herramientas/t3204_costo_tiras.cjs [pc|movil] [zonas]   (VUELTAS=2, SEG=3)
const { entrar } = require('./comun_pruebas.cjs');
const vista = process.argv[2] || 'pc';
const ZONAS = (process.argv[3] || 'a1_refugio,a2_oasis,a1_paramo,a3_selva,a2_ruinas,a1_cripta').split(',');
const VUELTAS = +(process.env.VUELTAS || 2), SEG = +(process.env.SEG || 3);
(async () => {
  const { b, p } = await entrar(vista, 'arcanista', 30, (process.env.URL || 'http://127.0.0.1:5196/') + '?modo=b', "d.id='pueblofijo1';");
  await p.evaluate(() => { window.__invulnerable = true;
    const P = CanvasRenderingContext2D.prototype, W = window.__cuenta = { on: false, n: 0 };
    for (const m of ['drawImage', 'fillRect', 'fill', 'stroke', 'putImageData', 'fillText', 'clearRect']) { const o = P[m]; P[m] = function (...a) { if (W.on) W.n++; return o.apply(this, a); }; } });
  const out = {};
  for (const z of ZONAS) {
    await p.evaluate((z) => window.__ir(z), z); await p.waitForTimeout(4000);
    // (los monstruos quietos y lejos: se mide el pintado, no la pelea)
    await p.evaluate(() => { const j = window.__juego(); j.monstruos = j.monstruos.filter((m) => m.dueno); });
    // un sitio con piezas alrededor: la pieza grande más cercana a la llegada, el héroe a su costado
    if (process.env.JUNTO !== '0') await p.evaluate(() => { const j = window.__juego(), h = j.heroe, z = j.zona; let best = null, bd = 1e9; for (const o of z.objetos) { if (o.hw * o.hh < 9 || !o.bloquea) continue; const d = Math.hypot(o.cx - h.x, o.cy - h.y); if (d < bd) { bd = d; best = o; } } if (best) { const x = Math.round(best.cx + best.hw / 2 + 2), y = Math.round(best.cy); if (!z.bloq[y * z.W + x]) { h.x = x + 0.5; h.y = y + 0.5; } } h.camino = null; h.destino = null; });
    await p.waitForTimeout(2500);
    const r = { tiras: [], enteras: [] };
    for (let v = 0; v < VUELTAS; v++) for (const modo of ['tiras', 'enteras']) {
      await p.evaluate((m) => { window.__piezasEnteras = m === 'enteras'; }, modo); await p.waitForTimeout(800);
      const f = await p.evaluate((seg) => new Promise((ok) => { const R = window.__rendFases; R.ligero(true); setTimeout(() => { const f = R.leer(); R.ligero(false); ok(f); }, seg * 1000); }), SEG);
      const n = await p.evaluate(() => new Promise((ok) => { const W = window.__cuenta; W.n = 0; let cu = 0; W.on = true; const f = () => { if (++cu < 40) requestAnimationFrame(f); else { W.on = false; ok(Math.round(W.n / 40)); } }; requestAnimationFrame(f); }));
      r[modo].push({ ...f, llamadas: n });
    }
    await p.evaluate(() => { window.__piezasEnteras = false; });
    const med = (arr, k) => { const v = arr.map((q) => q[k]).filter((x) => typeof x === 'number').sort((a, b) => a - b); return v.length ? v[Math.floor(v.length / 2)] : null; };
    const claves = [...new Set([...r.tiras, ...r.enteras].flatMap((q) => Object.keys(q)))].filter((k) => k === 'mundo' || k === 'llamadas' || /^m\./.test(k) || k === 'total');
    const fila = {}; for (const k of claves) fila[k] = [med(r.enteras, k), med(r.tiras, k)];
    out[z] = fila;
    console.log(z.padEnd(12), Object.entries(fila).map(([k, [a, t]]) => `${k} ${a}→${t}`).join('  '));
  }
  console.log(JSON.stringify(out));
  await b.close();
})();
