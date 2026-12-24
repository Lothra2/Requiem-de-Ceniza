// El escudo del ladrido de Thor en el modo B (recorrido del B, 18 dic 2026): antes salía la jaula de costillas del nigromante
// alrededor de cualquier héroe; ahora las placas de hueso chicas. Héroe de cada clase pedida en el Páramo, con el escudo del ladrido
// puesto a mano y, aparte, la Coraza de costillas de verdad en el nigromante (que sigue con su jaula). Falla si la jaula sale sin
// la Coraza o no sale con ella.
//   CHROMIUM=... URL="http://127.0.0.1:5252/?modo=b" node juego/herramientas/t3601_ladrido_b.cjs [clases] (BANDERAS=__ladridoCorazaViejo el antes)
const { entrar } = require('./comun_pruebas.cjs');
const fs = require('fs');
const DIR = '/tmp/requiem-pruebas/b3d/recorrido/ladrido'; fs.mkdirSync(DIR, { recursive: true });
const et = process.env.BANDERAS ? 'antes' : 'ahora';
(async () => {
  let malos = 0;
  for (const clase of (process.argv[2] || 'berserker,cazadora,nigromante').split(',')) {
    const { b, p, errs } = await entrar('pc', clase, 30, process.env.URL || 'http://127.0.0.1:5252/?modo=b', "d.id = 'auditoria1'");
    if (await p.evaluate(() => window.__modoAnim) !== 'b') { console.log('NO ES B'); process.exit(1); }
    await p.evaluate(() => window.__ir('a1_paramo', 'arriba'));
    for (let k = 0; k < 40; k++) { await p.waitForTimeout(500); if (await p.evaluate(() => window.__juego().zona.id === 'a1_paramo' && window.__estado() === 'juego')) break; }
    await p.waitForTimeout(1500);
    const casos = [['ladrido', false]]; if (clase === 'nigromante') casos.push(['coraza', true]);
    for (const [q, coraza] of casos) {
      await p.evaluate((coraza) => { const j = window.__juego(), h = j.heroe; for (const m of j.monstruos) if (!m.dueno) { m.x = -80; m.y = -80; m.estado = 'dormido'; }
        h.x = Math.floor(h.x) + 6.5; h.y = Math.floor(h.y) + 3.5; h.camino = null; h.destino = null; if (coraza) h.buffs.armadura_hueso = { t: 200, dur: 240 }; else delete h.buffs.armadura_hueso; h.escudoHueso = 40; }, coraza);
      await p.waitForTimeout(1600);
      const cost = await p.evaluate(() => { const h = window.__juego().heroe; return { esc: h.escudoHueso, coraza: !!(window.__corazaPropia && window.__corazaPropia(h)) }; });
      const pos = await p.evaluate(() => { const h = window.__juego().heroe; return window.__aPant(h.x, h.y).map(Math.round); });
      await p.screenshot({ path: `${DIR}/${et}_${clase}_${q}.png`, clip: { x: pos[0] - 110, y: pos[1] - 150, width: 220, height: 200 } });
      const debe = coraza || !!process.env.BANDERAS; if (cost.coraza !== debe) { malos++; console.log('MAL', clase, q, cost); }
      console.log(clase, q, cost);
    }
    if (errs.length) console.log('errores', errs.slice(0, 3));
    await b.close();
  }
  console.log(malos ? `FALLA ${malos}` : 'bien'); process.exit(malos ? 1 : 0);
})();
