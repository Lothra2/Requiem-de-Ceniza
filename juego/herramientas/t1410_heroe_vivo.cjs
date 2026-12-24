// Héroe vivo (29 nov 2026): recortes del héroe en cada estado (limpio, sangre, barro mojado y seco, agua, nieve, ceniza, el
// golpe que se siente, el cansado con su vaho, el gesto del reposo y la muerte lenta con la Marca) y los pasos que suenan por
// familia de piso. Uso: node juego/herramientas/t1410_heroe_vivo.cjs <etiqueta> [clase] [estados]
//   BANDERAS=__heroeVivoViejo el antes. Recortes en /tmp/requiem-pruebas/heroe/<etiqueta>/<clase>_<estado>.png
const { entrar } = require('./comun_pruebas.cjs');
const fs = require('fs');
const etq = process.argv[2] || 'ahora', clase = process.argv[3] || 'berserker';
const SOLO = (process.argv[4] || 'limpio,sangre,barro,seco,agua,nieve,ceniza,golpe,cansado,gesto,muerte,pasos').split(',');
const OUT = `/tmp/requiem-pruebas/heroe/${etq}`; fs.mkdirSync(OUT, { recursive: true });
const BAND = (process.env.BANDERAS || '').split(',').filter(Boolean);
(async () => {
  const { b, p, errs } = await entrar('pc', clase, 20);
  if (BAND.length) await p.evaluate((bs) => { for (const k of bs) window[k] = true; }, BAND);
  await p.evaluate(() => window.__ir('a1_paramo')); await p.waitForTimeout(3500);
  // a un sitio de pasto, sin monstruos, de día y quieto
  await p.evaluate(() => { const j = window.__juego(), h = j.heroe; j.zona.oscuridad = 0.25; h.vida = h.vidaMax; window.__sinLluvia = true;
    j.monstruos.forEach((o) => { if (!o.dueno) { o.vida = 0; o.muerto = true; o.tMuerto = 999; } }); h.tCombate = -99; h.camino = null; h.dir = 'so';
    // lejos de la puerta y del portal: la primera celda libre con 3 casillas libres alrededor, a 14 o más de donde entró
    const z = j.zona, M = window.__mundo; let best = null;
    for (let r = 14; r < 40 && !best; r++) for (let a = 0; a < 24 && !best; a++) { const x = Math.floor(h.x + Math.cos(a / 24 * 6.283) * r), y = Math.floor(h.y + Math.sin(a / 24 * 6.283) * r); let ok = true;
      for (let dy = -3; dy <= 3 && ok; dy++) for (let dx = -3; dx <= 3 && ok; dx++) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= z.W || Y >= z.H || z.bloq[Y * z.W + X]) ok = false; }
      if (ok) best = [x + 0.5, y + 0.5]; }
    if (best) { h.x = best[0]; h.y = best[1]; } j.portal = null; });
  const V = (f, a) => p.evaluate(f, a);
  const clip = async (nom) => {
    await V(() => { const j = window.__juego(); j.suelo.length = 0; j.numeros.length = 0; j.monstruos = j.monstruos.filter((m) => !m.muerto && (!m.dueno || m.invocaId === 'thor')); const h = j.heroe; for (const m of j.monstruos) if (m.invocaId === 'thor') { m.x = h.x + 7; m.y = h.y - 6; m.camino = null; } if (j.manchas) j.manchas.length = 0; if (j.gibs) j.gibs.length = 0; if (j.chorros) j.chorros.length = 0; j.efectos.length = 0; });
    const r = await p.evaluate(() => { const h = window.__juego().heroe; return window.__aPant(h.x, h.y); });
    await p.screenshot({ path: `${OUT}/${clase}_${nom}.png`, clip: { x: Math.round(r[0] - 70), y: Math.round(r[1] - 118), width: 140, height: 140 } });
  };
  const limpiar = () => V(() => { const v = window.__vivo; if (v) { v.manchas.length = 0; v.barro = v.mojado = v.nieve = v.ceniza = v.polvo = 0; } });
  const res = {};
  for (const e of SOLO) {
    await limpiar();
    if (e === 'limpio') { await p.waitForTimeout(400); await clip('limpio'); }
    if (e === 'sangre') {
      // diez bajas a cuchillo pegadas al héroe (la sangre de lo que mata), con el daño de verdad
      await V(async () => { const j = window.__juego(), h = j.heroe, M = window.__mundo, D = await import('/src/datos/monstruos.ts');
        for (let i = 0; i < 10; i++) { const m = M.crearMonstruo(D.MONSTRUOS.zombi, 5, h.x + 0.9, h.y + 0.3, 0, 0); j.monstruos.push(m); M.danar(j, m, { min: 1e5, max: 1e5, elem: 'fisico', deHeroe: true, fuente: h, sinFallo: true, critico: 100 }); } });
      await p.waitForTimeout(600); await clip('sangre');
      res.manchas = await V(() => window.__vivo?.manchas.length ?? 0);
      await p.waitForTimeout(100); await V(() => { const v = window.__vivo; if (v) for (const m of v.manchas) m.t -= 45; }); await p.waitForTimeout(300); await clip('sangre_seca');
    }
    if (e === 'barro') { await V(() => { const v = window.__vivo, j = window.__juego(); if (v) { v.barro = 0.9; v.barroT = j.t; v.barroRgb = [30, 30, 16]; v.mojado = 0.6; } }); await p.waitForTimeout(300); await clip('barro'); }
    if (e === 'seco') { await V(() => { const v = window.__vivo, j = window.__juego(); if (v) { v.barro = 0.9; v.barroT = j.t - 60; v.barroRgb = [52, 36, 22]; } }); await p.waitForTimeout(300); await clip('barro_seco'); }
    if (e === 'agua') { await V(() => { const v = window.__vivo; if (v) v.mojado = 1; }); await p.waitForTimeout(300); await clip('mojado'); }
    if (e === 'nieve') { await V(() => { const v = window.__vivo; if (v) v.nieve = 0.95; }); await p.waitForTimeout(300); await clip('nieve'); }
    if (e === 'ceniza') { await V(() => { const v = window.__vivo; if (v) v.ceniza = 0.95; }); await p.waitForTimeout(300); await clip('ceniza'); }
    if (e === 'golpe') {
      await V(async () => { const j = window.__juego(), h = j.heroe, M = window.__mundo, D = await import('/src/datos/monstruos.ts'); h.vida = h.vidaMax = 4000;
        const m = M.crearMonstruo(D.MONSTRUOS.zombi, 5, h.x - 1.2, h.y - 0.4, 0, 0); m.cd = 999; window.__zg = m; j.monstruos.push(m); });
      await p.waitForTimeout(300);
      await V(() => { window.__camaraLenta = 0.04; const j = window.__juego(), h = j.heroe, M = window.__mundo; M.danar(j, h, { min: 1200, max: 1200, elem: 'fisico', deHeroe: false, fuente: window.__zg, sinFallo: true }); });
      await p.waitForTimeout(120); await clip('golpe_a'); await p.waitForTimeout(1500); await clip('golpe_b'); await V(() => { window.__camaraLenta = 1; });
      await V(() => { const z = window.__zg; z.vida = 0; z.muerto = true; z.tMuerto = 999; const h = window.__juego().heroe; h.vida = h.vidaMax; });
    }
    if (e === 'cansado') { await V(() => { const h = window.__juego().heroe; h.vida = h.vidaMax * 0.12; }); await p.waitForTimeout(2600); await clip('cansado'); await p.waitForTimeout(450); await clip('cansado_b');
      await V(() => { const h = window.__juego().heroe; h.vida = h.vidaMax; }); }
    if (e === 'gesto') {
      // quieto hasta que el gesto esté pintado y toque
      await V(() => { const h = window.__juego().heroe; h.tCombate = -99; h.camino = null; h.objetivo = null; });
      let listo = false;
      for (let i = 0; i < 90 && !listo; i++) { await p.waitForTimeout(500); listo = await V(() => (window.__pintadosVivo?.() ?? []).some(([k, n]) => /\|gesto\|/.test(k) && n > 0)); }
      res.gestoPintado = listo;
      // que salga solo (8 a 10 s quieto): se espera hasta 14 s
      for (let i = 0; i < 28; i++) { if (await V(() => (window.__gestos ?? []).length > 0)) break; await p.waitForTimeout(500); }
      res.gestoSolo = await V(() => (window.__gestos ?? []).length);
      await V(() => { const v = window.__vivo, j = window.__juego(); if (v) { v.gestoT0 = j.t; } });
      for (const [k, ms] of [[0, 500], [1, 500], [2, 600], [3, 700]]) { await p.waitForTimeout(ms); await clip('gesto_' + k); }
      res.gestos = await V(() => (window.__gestos ?? []).length);
    }
    if (e === 'muerte') {
      await V(() => { const h = window.__juego().heroe; h.vida = h.vidaMax * 0.4; });
      // que se pinte la caída con intermedios hacia donde mira (se pide con la vida bajo la mitad)
      for (let i = 0; i < 60; i++) { await p.waitForTimeout(500); if (await V(() => (window.__pintadosVivo?.() ?? []).some(([k, n]) => /\|morir\|/.test(k) && n > 0))) break; }
      await V(() => { const j = window.__juego(), h = j.heroe, M = window.__mundo; M.danar(j, h, { min: 1e7, max: 1e7, elem: 'fisico', deHeroe: false, sinFallo: true }); });
      const t0 = Date.now();
      for (const [nom, ms] of [['muerte_04', 400], ['muerte_09', 900], ['muerte_16', 1600], ['muerte_25', 2500], ['muerte_40', 4000]]) { const w = ms - (Date.now() - t0); if (w > 0) await p.waitForTimeout(w); await clip(nom); }
      await p.screenshot({ path: `${OUT}/${clase}_muerte_pantalla.png` });
      res.eco = await V(() => (window.__juego().ecos || []).map((e) => e.txt[0]));
    }
    if (e === 'pasos') {
      // camina por tres pisos distintos y cuenta los pasos que sonaron y de qué familia (Sonido.paso necesita el audio desbloqueado)
      await p.mouse.click(10, 10);
      await V(() => { const h = window.__juego().heroe; h.muerto = false; h.vida = h.vidaMax; h.acc = 'quieto'; });
      const zonas = ['a1_paramo', 'a4_picos', 'a1_cripta'], cuenta = {};
      for (const z of zonas) {
        await V((z) => window.__ir(z), z); await p.waitForTimeout(3000);
        await V(() => { const j = window.__juego(), h = j.heroe; j.monstruos.forEach((o) => { if (!o.dueno) { o.vida = 0; o.muerto = true; o.tMuerto = 999; } }); window.__pasosHeroe = []; h.vida = h.vidaMax; });
        const r0 = await V(() => window.__juego().heroe.recorrido ?? 0);
        for (let k = 0; k < 6; k++) { await V((k) => { const M = window.__mundo, j = window.__juego(), h = j.heroe; M.caminarA(j, h.x + [3, -3, 0, 0, 2, -2][k], h.y + [0, 0, 3, -3, 2, -2][k]); }, k); await p.waitForTimeout(1100); }
        const r1 = await V(() => window.__juego().heroe.recorrido ?? 0);
        cuenta[z] = await V(() => { const o = {}; for (const [, f] of window.__pasosHeroe ?? []) o[f] = (o[f] || 0) + 1; return o; });
        cuenta[z].recorrido = +(r1 - r0).toFixed(1);
      }
      res.pasos = cuenta;
    }
  }
  console.log(JSON.stringify({ etq, clase, ...res, errs: errs.slice(0, 4) }));
  await b.close();
})();
