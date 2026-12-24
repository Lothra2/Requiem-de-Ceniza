// El teléfono en pelea (19 dic 2026): fotos de pelea, letreros de salidas, hablar y la piedra de viaje. CHROMIUM=... URL="http://127.0.0.1:5254/?modo=b" DPR=2
//   node juego/herramientas/t3800_movil_fotos.cjs <etiqueta> <movil|ipad|pc> pelea:<zona>,salida:<zona>:<i>[:dx:dy],hablar,piedra   (BANDERAS= el antes; DIR=)
//   escenas: pelea:<zona>  salida:<zona>:<i>[:dx:dy]  hablar  piedra
// DIR, BANDERAS, URL, DPR. Fotos en <DIR>/<etiqueta>/<vista>/
const { entrar } = require('./comun_pruebas.cjs');
const fs = require('fs');
(async () => {
  const [etq, vista, esc] = process.argv.slice(2);
  const DIR = `${process.env.DIR || '/tmp/requiem-pruebas/movil1/fotos'}/${etq}/${vista}`; fs.mkdirSync(DIR, { recursive: true });
  const { b, p, errs, tap, L } = await entrar(vista, process.env.CLASE || 'berserker', +(process.env.NIVEL || 20));
  const res = {};
  const ir = async (z) => { await p.evaluate((z) => window.__ir(z), z); for (let i = 0; i < 60; i++) { await p.waitForTimeout(500); if (await p.evaluate((z) => window.__estado() === 'juego' && window.__juego().zona.id === z, z)) break; } await p.waitForTimeout(3000); };
  for (const e of esc.split(',')) {
    const [tipo, zona, idx, ddx, ddy] = e.split(':');
    if (tipo === 'pelea') {
      await ir(zona); await p.evaluate(async () => { window.__ZO = await import('/src/mundo/zona.ts'); });
      // héroe invulnerable; los 7 más cercanos despiertan y vienen
      const n = await p.evaluate(() => { const j = window.__juego(), h = j.heroe; h.vida = h.vidaMax = 1e6; const ms = j.monstruos.filter((m) => !m.muerto && m.tipo === 'monstruo').sort((a, b) => Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y)).slice(0, 7);
        for (const m of ms) { if (Math.hypot(m.x - h.x, m.y - h.y) > 7) { for (let k = 0; k < 40; k++) { const a = Math.random() * 6.28, r = 3 + Math.random() * 3, x = h.x + Math.cos(a) * r, y = h.y + Math.sin(a) * r; if (window.__ZO.pasable(j.zona, x, y)) { m.x = x; m.y = y; m.camino = null; break; } } } m.estado = 'perseguir'; m.objetivo = h; } h.tCombate = j.t; return ms.length; });
      await p.waitForTimeout(6000);
      await p.screenshot({ path: `${DIR}/pelea_${zona}.png` });
      res[e] = await p.evaluate(() => { const j = window.__juego(), h = j.heroe, v = window.__vista(), r = document.getElementById('juego').getBoundingClientRect(); const a = window.__aPant(h.x, h.y); const hd = window.__heroeDib; return { pies: +(a[1] / r.height).toFixed(3), cabeza: hd ? +((a[1] - hd.alto * v.ZM * r.height / v.H) / r.height).toFixed(3) : null, mp: window.__movilPelea && window.__movilPelea(), toques: (window.__toques || []).map((q) => q.id) }; });
      console.log(vista, e, JSON.stringify(res[e]));
    } else if (tipo === 'salida') {
      await ir(zona);
      const r = await p.evaluate(async ([i, dx, dy]) => { const ZO = await import('/src/mundo/zona.ts'); const j = window.__juego(), h = j.heroe, sa = j.zona.salidas[+i]; if (!sa) return null; h.vida = h.vidaMax = 1e6; j.monstruos = j.monstruos.filter((m) => m.tipo !== 'monstruo'); let q = [sa.cx + dx, sa.cy + dy]; for (let k = 0; k < 30 && !ZO.pasable(j.zona, q[0], q[1]); k++) q = [q[0] + (k % 2 ? 0.5 : 0), q[1] + (k % 2 ? 0 : 0.5)]; h.x = q[0]; h.y = q[1]; h.camino = null; h.destino = null; return sa.destino; }, [idx || 0, ddx !== undefined ? +ddx : 2.2, ddy !== undefined ? +ddy : 2.6]);
      await p.waitForTimeout(2500);
      await p.screenshot({ path: `${DIR}/salida_${zona}_${idx || 0}${ddx !== undefined ? '_' + ddx + '_' + ddy : ''}.png` });
      res[e] = await p.evaluate(() => { const v = window.__vista(); return { et: window.__hud().etiquetas, W: v.W, H: v.H }; });
      const fuera = res[e].et.filter((q) => q.r[0] < 0 || q.r[1] < 0 || q.r[0] + q.r[2] > res[e].W || q.r[1] + q.r[3] > res[e].H);
      console.log(vista, e, r, JSON.stringify(res[e].et.map((q) => [q.txt, q.r.map(Math.round)])), 'fuera', fuera.length);
    } else if (tipo === 'hablar') {
      await ir('a1_refugio');
      const pos = await p.evaluate(() => { const j = window.__juego(), h = j.heroe, n = j.npcs.find((n) => /odran/.test(n.npc)); h.x = n.x + 4; h.y = n.y + 2.5; h.camino = null; h.destino = null; return null; });
      await p.waitForTimeout(1500);
      const np = await p.evaluate(() => { const j = window.__juego(), n = j.npcs.find((n) => /odran/.test(n.npc)); return window.__aPant(n.x, n.y); });
      if (vista === 'pc') await p.mouse.click(np[0], np[1] - 25); else await p.touchscreen.tap(np[0], np[1] - 25);
      await p.waitForTimeout(3500);
      await p.screenshot({ path: `${DIR}/hablar.png` });
      res[e] = await p.evaluate(() => { const j = window.__juego(), h = j.heroe, n = j.npcs.find((n) => /odran/.test(n.npc)); return { d: +Math.hypot(h.x - n.x, h.y - n.y).toFixed(2), panel: window.__ui && (window.__ui.izq || window.__ui.der) }; });
      console.log(vista, 'hablar', JSON.stringify(res[e]));
    } else if (tipo === 'piedra') {
      await ir('a1_paramo');
      await p.evaluate(() => { const j = window.__juego(), h = j.heroe, o = j.zona.objetos.find((o) => o.id === 'com_piedra_viaje'); j.monstruos = j.monstruos.filter((m) => m.tipo !== 'monstruo'); h.x = o.cx + 6; h.y = o.cy - 5; h.camino = null; h.destino = null; });
      await p.waitForTimeout(2000);
      const op = await p.evaluate(() => { const j = window.__juego(), o = j.zona.objetos.find((o) => o.id === 'com_piedra_viaje'); return window.__aPant(o.cx + 0.5, o.cy + 0.5); });
      await p.mouse.move(op[0], op[1] - 20); await p.waitForTimeout(800);
      await p.screenshot({ path: `${DIR}/piedra.png` });
      console.log(vista, 'piedra en', op);
    } else if (tipo === 'portal') {
      await ir('a1_refugio');
      await p.evaluate(() => { const j = window.__juego(), h = j.heroe; const pp = j.zona.entradas.portal; if (pp) { h.x = pp[0] + 1.6; h.y = pp[1] + 1.6; } j.portal = { x: 0, y: 0, zona: 'a1_paramo' }; });
      await p.waitForTimeout(2500);
      await p.screenshot({ path: `${DIR}/portal.png` });
      console.log(vista, 'portal', JSON.stringify(await p.evaluate(() => window.__hud().etiquetas)));
    }
  }
  if (errs.length) console.log('errs', errs.slice(0, 5));
  fs.writeFileSync(`${DIR}/datos.json`, JSON.stringify(res));
  await b.close();
})();
