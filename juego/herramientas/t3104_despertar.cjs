// Movimiento vivo, entrega 2: el despertar de un grupo en el B, cuadro a cuadro a 25 por segundo. Un grupo dormido (camp 77) a 13
// casillas del héroe; el héroe da dos pasos y entra en su vista. Guarda los cuadros recortados al grupo y, por cuadro, cada cuerpo
// (acción, alerta, si se inclina). Uso: CHROMIUM=... URL=".../?modo=b" node -r mudo.cjs t3104_despertar.cjs <etiqueta> [cuerpo]
// BANDERAS=__despertarViejo,__filaViejo el antes. Salida: /tmp/requiem-pruebas/movimiento2/e2/despertar_<etiqueta>/
const fs = require('fs');
const { entrar } = require('./comun_pruebas.cjs');
const et = process.argv[2] || 'prueba', cuerpo = process.argv[3] || 'bandido';
const DIR = `/tmp/requiem-pruebas/movimiento2/e2/despertar_${et}`; fs.rmSync(DIR, { recursive: true, force: true }); fs.mkdirSync(DIR, { recursive: true });
(async () => {
  const { b, p } = await entrar('pc', 'berserker', 30);
  await p.evaluate(() => window.__ir('a2_dunas')); await p.waitForTimeout(6000);
  await p.evaluate(async ([cuerpo, bs]) => { for (const x of bs) window[x] = true;
    const j = window.__juego(), z = j.zona, h = j.heroe, M = window.__mundo, D = await import('/src/datos/monstruos.ts');
    window.__sinLluvia = true; window.__sinAmbientePfx = true; window.__sinNumeros = true;
    let mejor = null; for (let y = 14; y < z.H - 14 && !mejor; y += 2) for (let x = 14; x < z.W - 14 && !mejor; x += 2) { let ok = true; for (let dy = -8; dy <= 8 && ok; dy++) for (let dx = -8; dx <= 8; dx++) if (z.bloq[(y + dy) * z.W + x + dx]) { ok = false; break; } if (ok) mejor = [x + 0.5, y + 0.5]; }
    h.x = mejor[0] - 9; h.y = mejor[1] - 9; h.camino = null; h.vida = h.vidaMax = 1e7; (h.d.thor ??= {}).descanso = 1e9; window.__g = mejor;
    j.monstruos = j.monstruos.filter((o) => o.dueno && (o.x = -500, o.y = -500, o.vel = 0, true));
    const P = [[0, 0], [1.2, 0.4], [-0.6, 1.1], [0.5, -1.1], [-1.2, -0.5], [1.4, 1.5]];
    for (const [dx, dy] of P) { const m = M.crearMonstruo(D.MONSTRUOS[cuerpo], 20, mejor[0] + 2 + dx, mejor[1] + 2 + dy, 0, 0); m.camp = 77; m.estado = 'dormido'; m.dir = 'so'; m.vida = m.vidaMax = 1e6; m.cd = 999; m.pensar = 99; j.monstruos.push(m); }
  }, [cuerpo, (process.env.BANDERAS || '').split(',').filter(Boolean)]);
  await p.waitForTimeout(5000);
  await p.clock.install(); await p.clock.pauseAt(new Date(Date.now() + 1000));
  await p.evaluate(() => { const j = window.__juego(), g = window.__g; j.heroe.x = g[0] - 9; j.heroe.y = g[1] - 9; j.heroe.camino = null; j.heroe.acc = 'quieto'; for (const m of j.monstruos) if (m.camp === 77) { m.estado = 'dormido'; m.objetivo = null; m.alerta = 0; m.acc = 'quieto'; m.sacud = undefined; } });
  const datos = [];
  for (let i = 0; i < 70; i++) {
    if (i === 5) await p.evaluate(() => { const j = window.__juego(), g = window.__g; j.heroe.correr = false; window.__mundo.caminarA(j, g[0] - 3.5, g[1] - 3.5); });
    await p.clock.runFor(40);
    datos.push(await p.evaluate(() => window.__juego().monstruos.filter((m) => m.camp === 77).map((m) => [m.acc, +(m.alerta ?? 0).toFixed(2), m.estado, m.sacud && m.sacud.susto ? +(window.__juego().t - m.sacud.t).toFixed(2) : null, m.dir, +m.x.toFixed(2), +m.y.toFixed(2)])));
    const g = await p.evaluate(() => window.__aPant(window.__g[0] + 1, window.__g[1] + 1));
    await p.screenshot({ path: `${DIR}/f${String(i).padStart(3, '0')}.png`, clip: { x: Math.max(0, g[0] - 220), y: Math.max(0, g[1] - 200), width: 440, height: 300 } });
  }
  fs.writeFileSync(`${DIR}/datos.json`, JSON.stringify(datos));
  // primer cuadro de cada cuerpo en 'perseguir' y en caminar
  const desp = [], anda = []; for (let k = 0; k < 6; k++) { desp.push(datos.findIndex((f) => f[k]?.[2] === 'perseguir')); anda.push(datos.findIndex((f) => f[k] && (f[k][0] === 'caminar' || f[k][0] === 'correr'))); }
  console.log(`${et}: despierta en el cuadro ${desp.join(',')} | echa a andar ${anda.join(',')} | de despertar a andar ${anda.map((a, k) => ((a - desp[k]) * 0.04).toFixed(2)).join(',')} s`);
  await b.close();
})();
