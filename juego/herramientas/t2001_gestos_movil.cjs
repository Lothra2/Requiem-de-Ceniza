// Los gestos del reposo en el teléfono (30 nov 2026): nadie los había mirado en la vista móvil. Por clase: el reposo y seis
// momentos del gesto (pintado en vivo, sale solo tras quedarse quieto) recortados alrededor del héroe, a la escala de la
// pantalla del teléfono. Uso: CHROMIUM=... URL=... node t2001_gestos_movil.cjs <etiqueta> [clases] [vista]
//   BANDERAS=__gestoMovilViejo el antes. Capturas en /tmp/requiem-pruebas/heroe_flojo/gestos/<etiqueta>/<vista>.
// Lámina: python3 juego/herramientas/t2001_lamina.py <etiqueta> [antes] [vista]
const fs = require('fs');
const { entrar } = require('./comun_pruebas.cjs');
const etq = process.argv[2] || 'ahora', vista = process.argv[4] || 'movil';
const CLASES = (process.argv[3] || 'berserker,templario,arcanista,nigromante,cazadora,monje,druida,alquimista').split(',');
const OUT = `/tmp/requiem-pruebas/heroe_flojo/gestos/${etq}/${vista}`; fs.mkdirSync(OUT, { recursive: true });
const BAND = (process.env.BANDERAS || '').split(',').filter(Boolean);
const res = {};
(async () => {
  for (const clase of CLASES) {
    const { b, p, errs } = await entrar(vista, clase, 20);
    if (BAND.length) await p.evaluate((bs) => { for (const k of bs) window[k] = true; }, BAND);
    const V = (f, a) => p.evaluate(f, a);
    await V(() => window.__ir('a1_paramo')); await p.waitForTimeout(3500);
    await V(() => { const j = window.__juego(), h = j.heroe; j.zona.oscuridad = 0.25; h.vida = h.vidaMax; window.__sinLluvia = true; window.__sinBarras = true;
      j.monstruos.forEach((o) => { if (!o.dueno) { o.vida = 0; o.muerto = true; o.tMuerto = 999; } }); h.tCombate = -99; h.camino = null; h.dir = 'so';
      const z = j.zona; let best = null;
      for (let r = 14; r < 40 && !best; r++) for (let a = 0; a < 24 && !best; a++) { const x = Math.floor(h.x + Math.cos(a / 24 * 6.283) * r), y = Math.floor(h.y + Math.sin(a / 24 * 6.283) * r); let ok = true;
        for (let dy = -3; dy <= 3 && ok; dy++) for (let dx = -3; dx <= 3 && ok; dx++) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= z.W || Y >= z.H || z.bloq[Y * z.W + X]) ok = false; }
        if (ok) best = [x + 0.5, y + 0.5]; }
      if (best) { h.x = best[0]; h.y = best[1]; } j.portal = null; (h.d.thor ??= {}).descanso = 900; j.monstruos = j.monstruos.filter((m) => m.invocaId !== 'thor'); });
    // el recorte: en puntos de la página (el teléfono va a su escala)
    const L = await V(() => { const c = document.getElementById('juego'), r = c.getBoundingClientRect(), v = window.__vista(); return { k: r.width / v.W, l: r.left, t: r.top }; });
    const clip = async (nom) => {
      await V(() => { const j = window.__juego(); j.numeros.length = 0; j.efectos.length = 0; });
      const r = await V(() => { const h = window.__juego().heroe; return window.__aPant(h.x, h.y); });
      const x = r[0], y = r[1], w = 110, h = 120;
      await p.screenshot({ path: `${OUT}/${clase}_${nom}.png`, clip: { x: Math.max(0, Math.round(x - w / 2)), y: Math.max(0, Math.round(y - h * 0.82)), width: w, height: h } });
    };
    await p.waitForTimeout(800); await clip('reposo');
    let listo = false; const t0 = Date.now();
    await V(() => { const h = window.__juego().heroe; h.tCombate = -99; h.camino = null; h.objetivo = null; });
    for (let i = 0; i < 120 && !listo; i++) { await p.waitForTimeout(500); listo = await V(() => (window.__pintadosVivo?.() ?? []).some(([k, n]) => /\|gesto\|/.test(k) && n > 0)); }
    res[clase] = { listo, s: (Date.now() - t0) / 1000, k: L.k };
    await V(() => { const v = window.__vivo, j = window.__juego(); if (v) v.gestoT0 = j.t; });
    for (let k = 0; k < 6; k++) { await p.waitForTimeout(k ? 450 : 200); await clip('gesto_' + k); }
    res[clase].errs = errs.slice(0, 3);
    console.log(clase, JSON.stringify(res[clase]));
    await b.close();
  }
  fs.writeFileSync(`${OUT}/res.json`, JSON.stringify(res, null, 1));
})().catch((e) => { console.error(e); process.exit(1); });
