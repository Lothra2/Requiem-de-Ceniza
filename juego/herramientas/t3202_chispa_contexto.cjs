// Las Chispas errantes en pelea de verdad (11 dic 2026): la arcanista lanza contra cuatro zombis a unas 5 casillas, de día en el
// Páramo y en la Cripta oscura, con la cámara normal; 6 cuadros seguidos (reloj controlado, cada 80 ms) desde que salen hasta que
// pegan. Guarda los cuadros enteros en /tmp/requiem-pruebas/poderes4/cerca/<et>_<vista>_<zona>/chispa_NN.png con su `_pos.json`
// (para t996_blanco.py) y los recortes para la lámina (t3202_lamina.py).
// Uso: node t3202_chispa_contexto.cjs <etiqueta> [pc|movil] [zonas]   (BANDERAS=__tamanoViejo el antes)
const { entrar } = require('./comun_pruebas.cjs');
const fs = require('fs');
(async () => {
  const et = process.argv[2] || 'ahora', vista = process.argv[3] || 'pc', zonas = (process.argv[4] || 'a1_paramo,a1_cripta').split(',');
  const { b, p, errs } = await entrar(vista, 'arcanista', 30, process.env.URL || 'http://127.0.0.1:5196/?modo=b');
  await p.evaluate(() => { const j = window.__juego(); for (const k of ['sacudida', 'patada', 'congela']) Object.defineProperty(j, k, { get: () => (k === 'patada' ? null : 0), set() {}, configurable: true }); window.__sinNumeros = true; });
  let reloj = false;
  for (const zona of zonas) {
    const D = `/tmp/requiem-pruebas/poderes4/cerca/${et}_${vista}_${zona}`; fs.mkdirSync(D, { recursive: true });
    if (reloj) { await p.clock.resume(); }
    await p.evaluate((z) => window.__ir(z), zona); await p.waitForTimeout(5000);
    await p.evaluate(async () => { const j = window.__juego(), z = j.zona, h = j.heroe; (h.d.thor ??= {}).descanso = 1e9; h.d.habs.chispa = 1;
      // un sitio libre a 6 celdas alrededor, cerca del héroe
      let mejor = null, md = 1e9; for (let y = 12; y < z.H - 12; y++) for (let x = 12; x < z.W - 12; x++) { let libre = true; for (let dy = -6; dy <= 6 && libre; dy++) for (let dx = -6; dx <= 6; dx++) if (z.bloq[(y + dy) * z.W + x + dx]) { libre = false; break; } if (!libre) continue; const d = Math.hypot(x - h.x, y - h.y); if (d < md) { md = d; mejor = [x, y]; } }
      window.__pos = { hx: mejor[0] + 2, hy: mejor[1] - 2 }; });
    const limpiar = () => p.evaluate(async () => { const j = window.__juego(), h = j.heroe, M = window.__mundo, Dm = await import('/src/datos/monstruos.ts'), P = window.__pos;
      j.monstruos = j.monstruos.filter(() => false); j.efectos.length = 0; j.proyectiles.length = 0; j.areas.length = 0; j.particulas.length = 0; j.numeros.length = 0; j.suelo.length = 0;
      if (window.__limpiadores) for (const f of window.__limpiadores) try { f(); } catch {}
      h.x = P.hx; h.y = P.hy; h.camino = null; h.destino = null; h.vida = h.vidaMax = 1e6; h.mana = h.c.manaMax = 1e5; h.recargas = {}; h.acc = 'quieto'; h.buffs = {};
      // cuatro zombis hacia la izquierda de la pantalla (x-, y+), lejos del minimapa
      window.__ms = [[-3.4, 3.0], [-2.6, 3.8], [-3.9, 3.9], [-2.9, 2.6]].map(([dx, dy]) => { const m = M.crearMonstruo(Dm.MONSTRUOS['zombi'], 10, P.hx + dx, P.hy + dy, 0, 0); m.vida = m.vidaMax = 1e7; m.estado = 'dormido'; m.vel = 0; m.cd = 99; j.monstruos.push(m); return m; }); });
    const lanzar = () => p.evaluate(() => { let s = 777; Math.random = () => ((s = (s * 16807) % 2147483647) / 2147483647); const j = window.__juego(), m = window.__ms[0]; j.heroe.recargas = {}; j.heroe.acc = 'quieto'; window.__mundo.usarHabilidad(j, 'chispa', m.x, m.y, m, false); });
    await limpiar(); await lanzar(); await p.waitForTimeout(1200); await limpiar(); await p.waitForTimeout(4000);
    if (!reloj) { await p.clock.install(); await p.clock.pauseAt(new Date(Date.now() + 500)); reloj = true; } else await p.clock.pauseAt(new Date(Date.now() + 500)).catch(() => {});
    for (let i = 0; i < 10; i++) await p.clock.runFor(40);
    await limpiar(); for (let i = 0; i < 6; i++) await p.clock.runFor(40);
    await lanzar();
    const pos = await p.evaluate(() => { const j = window.__juego(), h = j.heroe, m = window.__ms; const a = window.__aPant(h.x, h.y), c = window.__aPant((m[0].x + m[1].x) / 2, (m[0].y + m[1].y) / 2), u = window.__aPant(h.x + 1, h.y - 1); return { heroe: a, blanco: c, esc: (u[0] - a[0]) / 32 }; });
    fs.writeFileSync(`${D}/chispa_pos.json`, JSON.stringify(pos));
    for (let k = 0; k < 30; k++) { await p.clock.runFor(20); if (await p.evaluate(() => window.__juego().proyectiles.length > 0)) break; }
    for (let i = 0; i < 6; i++) { await p.clock.runFor(i ? 90 : 20); await p.screenshot({ path: `${D}/chispa_${String(i).padStart(2, '0')}.png` }); }
    console.log(zona, 'listo');
  }
  console.log('errores', errs.filter((e) => !/404/.test(e)).slice(0, 3)); await b.close();
})();
