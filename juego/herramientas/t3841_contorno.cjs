// (tanda 4 de la revisión de Fable) El contorno de luz del héroe (render/heroe_legible.ts, `contorno`) en las 8 clases, en el modo
// actual y en el B, sobre un piso claro (la nieve de los Picos, de día) y uno oscuro (la Selva): recortes del héroe con y sin el contorno.
// Uso: node juego/herramientas/t3841_contorno.cjs <etiqueta> [clases] [modos]   (URL sin ?modo: lo pone la prueba; DPR=3 como el iPhone)
// Salida: /tmp/requiem-pruebas/movil4/contorno/<etiqueta>/<modo>_<clase>_<zona>_{con,sin}.png y datos.json; lámina con t3841_lamina.py
const { entrar } = require('./comun_pruebas.cjs');
const fs = require('fs');
const ET = process.argv[2] || 'ahora';
const CLASES = (process.argv[3] || 'berserker,templario,arcanista,cazadora,nigromante,monje,druida,alquimista').split(',');
const MODOS = (process.argv[4] || 'actual,b').split(',');
const ZONAS = (process.env.ZONAS || 'a4_picos,a3_selva').split(',');
const BASE = (process.env.URL || 'http://127.0.0.1:5257/').replace(/\?.*$/, '');
const OUT = `/tmp/requiem-pruebas/movil4/contorno/${ET}`;
(async () => {
  fs.mkdirSync(OUT, { recursive: true }); const datos = {};
  for (const modo of MODOS) for (const clase of CLASES) {
    let s; try { s = await entrar(process.env.VISTA || 'movil', clase, 30, `${BASE}?modo=${modo}`); } catch (e) { console.log(modo, clase, 'no entra', String(e).slice(0, 100)); continue; }
    const { b, p } = s;
    for (const zona of ZONAS) {
      await p.evaluate((z) => window.__ir(z), zona); await p.waitForTimeout(6000);
      await p.evaluate(() => { const j = window.__juego(), z = j.zona, h = j.heroe; window.__sinNumeros = true; j.monstruos = []; (h.d.thor ??= {}).descanso = 1e9; h.vida = h.vidaMax;
        let mejor = null, md = 0;
        for (let y = 12; y < z.H - 12; y += 3) for (let x = 12; x < z.W - 12; x += 3) { let libre = true; for (let dy = -4; dy <= 4 && libre; dy++) for (let dx = -4; dx <= 4; dx++) if (z.bloq[(y + dy) * z.W + x + dx]) { libre = false; break; } if (!libre) continue;
          let d = 99; for (const o of z.objetos) d = Math.min(d, Math.hypot(o.cx - x, o.cy - y)); if (d > md) { md = d; mejor = [x, y]; } }
        if (mejor) { h.x = mejor[0] + 0.5; h.y = mejor[1] + 0.5; h.camino = null; h.destino = null; h.acc = 'quieto'; h.dir = 'so'; } });
      await p.waitForTimeout(2500);
      for (const con of [false, true]) {
        await p.evaluate((con) => { window.__contornoHeroeViejo = !con; }, con);
        await p.waitForTimeout(500);
        const r = await p.evaluate(() => { const h = window.__juego().heroe; return window.__aPant(h.x, h.y); });
        await p.screenshot({ path: `${OUT}/${modo}_${clase}_${zona}_${con ? 'con' : 'sin'}.png`, clip: { x: Math.max(0, r[0] - 45), y: Math.max(0, r[1] - 100), width: 90, height: 115 } });
      }
      datos[`${modo}_${clase}_${zona}`] = await p.evaluate(() => ({ costo: window.__heroeLegible ? window.__heroeLegible() : null }));
    }
    console.log(modo, clase, 'ok');
    await b.close();
  }
  fs.writeFileSync(`${OUT}/datos.json`, JSON.stringify(datos, null, 1));
})();
