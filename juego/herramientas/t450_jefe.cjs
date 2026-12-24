// Pelea con jefe: ambiente (viñeta y motas), furia (filo rojo) y caída (estallidos, onda, lluvia). Capturas de cada momento.
const { entrar } = require('./comun_pruebas.cjs');
(async () => {
  const zona = process.argv[2] || 'a1_pozo';
  const { b, p, errs } = await entrar('pc', 'berserker', 30);
  await p.evaluate((z) => window.__ir(z), zona); await p.waitForTimeout(4200);
  await p.evaluate(() => { window.__sinLluvia = true; const j = window.__juego(), z = j.zona, h = j.heroe; h.vida = h.vidaMax = 1e6; const s = z.spawns.find((q) => q.tipo === 'jefe'); h.x = s.cx + 3.5; h.y = s.cy + 3.5; h.camino = null; });
  let visto = false; for (let i = 0; i < 40 && !visto; i++) { await p.waitForTimeout(300); visto = await p.evaluate(() => !!window.__juego().jefe); }
  await p.waitForTimeout(5000);
  const sh = (n) => p.screenshot({ path: `/tmp/requiem-pruebas/jefe_${n}.png`, clip: { x: 160, y: 0, width: 960, height: 640 } });
  await sh('a');
  const e1 = await p.evaluate(() => { const j = window.__juego(), m = j.jefe; if (!m) return 'sin jefe'; m.vida = m.vidaMax * 0.45; return m.def.id + ' fase ' + (m.kit ? m.kit.fase : m.fase) + (m.kit ? ' (kit)' : ''); });
  // (espera hasta 20 s a que la transición empiece: primero termina el ataque en curso, y con la máquina cargada el reloj del juego va lento)
  for (let i = 0; i < 40; i++) { await p.waitForTimeout(500); if (await p.evaluate(() => { const m = window.__juego().jefe; return !m || (m.kit ? m.kit.fase : m.fase) >= 1; })) break; }
  await p.waitForTimeout(1500); await sh('b');
  // (13 dic 2026, jefes con kit propio: la Abadesa cambia de fase con su transición de 2,2 s, que espera a que termine el ataque en curso)
  const faseB = await p.evaluate(() => { const m = window.__juego().jefe; return m ? (m.kit ? m.kit.fase : m.fase) : -1; });
  const e2 = await p.evaluate(() => { const j = window.__juego(), m = j.jefe, M = window.__mundo; if (!m) return 'sin jefe'; const f = m.fase; M.danar(j, m, { min: m.vidaMax * 2, max: m.vidaMax * 2, elem: 'fisico', deHeroe: true, fuente: j.heroe, sinFallo: true }); return 'fase ' + f + ' muerto ' + m.muerto + ' caidas ' + (j.caidas || []).length; });
  await p.waitForTimeout(1100); await sh('c'); await p.waitForTimeout(1500); await sh('d');
  console.log(visto, e1, 'fase tras bajar a 45 %:', faseB, e2, errs.slice(0, 3));
  const falla = !visto || faseB < 1 || !/muerto true/.test(String(e2)) || errs.filter((x) => !/404/.test(x)).length;
  if (falla) { console.log('FALLA'); process.exitCode = 1; }
  await b.close();
})();
