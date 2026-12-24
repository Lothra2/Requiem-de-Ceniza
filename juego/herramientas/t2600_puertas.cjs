// Puertas de la catedral y los seis monumentos: clic en la puerta desde 5 y 16 casillas, tiene que entrar. BANDERAS=__puertaVieja el antes.
const { entrar } = require('./comun_pruebas.cjs');
const ZS = [['a1_cementerio', 'a1_abadia1'], ['a2_ruinas', 'a2_sol'], ['a3_pantano', 'a3_templo1'], ['a4_glaciar', 'a4_hielo1'], ['a5_rio', 'a5_fragua'], ['a6_barrio2', 'a6_catedral1'], ['a7_jardin', 'a7_escaleras']];
(async () => {
  const { b, p, L, errs } = await entrar('pc', 'templario', 60, process.env.URL, 'd.misiones = { m1_hambre: 3, m1_campanas: 1 }; d.acto = 7; d.actosHechos = [1,2,3,4,5,6];');
  let malos = 0;
  for (const [z, dest] of ZS) for (const dist of [5, 16]) {
    await p.evaluate((z) => { window.__sinPanoramica = true; window.__ir(z, 'centro'); }, z); for (let k = 0; k < 30; k++) { await p.waitForTimeout(500); if (await p.evaluate((z) => window.__juego().zona.id === z && window.__estado() === 'juego', z)) break; } await p.waitForTimeout(2500);
    const info = await p.evaluate(([dest, dist]) => {
      const j = window.__juego(), zn = j.zona, s = zn.salidas.find((s) => s.destino === dest); if (!s) return null;
      const libre = (x, y) => x > 1 && y > 1 && x < zn.W - 1 && y < zn.H - 1 && !zn.bloq[Math.floor(y) * zn.W + Math.floor(x)];
      let best = null; for (let a = 0; a < 64; a++) { const an = a / 64 * Math.PI * 2; const x = s.cx + 0.5 + Math.cos(an) * dist, y = s.cy + 0.5 + Math.sin(an) * dist; if (libre(x, y) && (!best || (x + y) > best[0] + best[1])) best = [x, y]; }
      if (!best) return { obj: !!s.obj, sinSitio: true };
      j.heroe.x = best[0]; j.heroe.y = best[1]; j.heroe.camino = null; j.monstruos.forEach((m) => { m.muerto = true; m.vida = 0; });
      return { obj: !!s.obj, desde: best.map((v) => +v.toFixed(1)), puerta: [s.cx, s.cy] };
    }, [dest, dist]);
    if (!info || info.sinSitio) { console.log(z, dist, 'SIN SALIDA/SITIO', info); malos++; continue; }
    await p.waitForTimeout(1200);
    const pk = await p.evaluate((dest) => { const s = window.__juego().zona.salidas.find((s) => s.destino === dest); return window.__aPant(s.cx + 0.5, s.cy - 0.5); }, dest);
    await p.mouse.click(L.l + pk[0] * L.k, L.t + pk[1] * L.k);
    const puesta = await p.evaluate(() => !!window.__juego().heroe.salida); let zona = z, t = 0;
    for (; t < 30; t++) { await p.waitForTimeout(500); zona = await p.evaluate(() => window.__juego().zona.id); if (zona === dest) break; }
    const ok = zona === dest; if (!ok) malos++;
    if (!ok) await p.screenshot({ path: `/tmp/requiem-pruebas/puerta/falla_${z}_${dist}.png` });
    console.log(z, 'a', dest, 'desde', dist, info.desde, (puesta ? '' : '[clic no agarró la puerta] ') + (ok ? `ENTRA en ${(t + 1) / 2} s` : 'NO ENTRA ') + JSON.stringify(await p.evaluate(() => { const h = window.__juego().heroe; return [h.x.toFixed(1), h.y.toFixed(1), !!h.salida]; })));
  }
  console.log('malos', malos, 'errs', errs); await b.close();
})();
