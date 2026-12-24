// El tramo vivo de las armas de cabeza ancha en el modo B (render/tramo_b.ts): el berserker con su hacha doble rota (desgaste) y con
// el hacha en llamas, quieto y pegando en tres rumbos, con `__tramoEje` (lo de antes) y sin. Recortes de cerca en
// /tmp/requiem-pruebas/poderes_b/armas_vivas/tramo/. Uso: CHROMIUM=... URL=http://127.0.0.1:5211/?modo=b node t2953_tramo_b.cjs [clase]
const { entrar } = require('./comun_pruebas.cjs');
const fs = require('fs');
(async () => {
  const clase = process.argv[2] || 'berserker', D = '/tmp/requiem-pruebas/poderes_b/armas_vivas/tramo'; fs.mkdirSync(D, { recursive: true });
  const { b, p, errs } = await entrar('pc', clase, 30, process.env.URL || 'http://127.0.0.1:5211/?modo=b');
  await p.evaluate(() => window.__ir('a2_dunas')); await p.waitForTimeout(5000);
  await p.evaluate(() => { const j = window.__juego(), z = j.zona, h = j.heroe; let mejor = null, md = 0;
    for (let y = 18; y < z.H - 18; y += 2) for (let x = 18; x < z.W - 18; x += 2) { let libre = true; for (let dy = -6; dy <= 6 && libre; dy++) for (let dx = -6; dx <= 6; dx++) if (z.bloq[(y + dy) * z.W + x + dx]) { libre = false; break; } if (!libre) continue;
      let lejos = true; for (const sa of z.salidas) if (Math.hypot(sa.cx - x, sa.cy - y) < 22) lejos = false; if (!lejos) continue;
      let d = 99; for (const o of z.objetos) d = Math.min(d, Math.hypot(o.cx - x, o.cy - y)); if (d > md) { md = d; mejor = [x, y]; } }
    if (mejor) { h.x = mejor[0] + 0.5; h.y = mejor[1] + 0.5; } j.portal = null; });
  await p.waitForTimeout(1500);
  await p.evaluate(() => { const j = window.__juego(); j.monstruos = []; window.__sinLluvia = true; window.__sinAmbientePfx = true; (j.heroe.d.thor ??= {}).descanso = 1e9; j.heroe.vida = j.heroe.vidaMax = 1e9; });
  const caja = { x: 640 - 55, y: 300 - 80, width: 110, height: 100 };
  for (const modo of ['roto', 'fuego']) for (const viejo of [1, 0]) for (const dir of ['se', 's', 'o']) {
    await p.evaluate(([modo, viejo, dir]) => { const j = window.__juego(), h = j.heroe; window.__tramoEje = !!viejo; window.__desgasteFijo = modo === 'roto' ? [2, 0] : null; h.c.vivo = modo === 'fuego' ? 'fuego' : null; h.dir = dir; h.acc = 'quieto'; h.t = 0; }, [modo, viejo, dir]);
    await p.waitForTimeout(900);
    await p.screenshot({ path: `${D}/${clase}_${modo}_${viejo ? 'antes' : 'ahora'}_${dir}_quieto.png`, clip: caja });
    // pegando: el cuadro del golpe arriba
    await p.evaluate(() => { const j = window.__juego(), h = j.heroe; window.__camaraLenta = 0.08; window.__mundo.usarHabilidad(j, 'ataque', h.x + 1.5, h.y + 0.2, null, true); });
    await p.waitForTimeout(1600);
    await p.screenshot({ path: `${D}/${clase}_${modo}_${viejo ? 'antes' : 'ahora'}_${dir}_golpe.png`, clip: caja });
    await p.evaluate(() => { window.__camaraLenta = 1; });
    await p.waitForTimeout(900);
  }
  console.log('errores', errs.filter((e) => !/404/.test(e)).slice(0, 3));
  await b.close();
})();
