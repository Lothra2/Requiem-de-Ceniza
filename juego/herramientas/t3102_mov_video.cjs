// Movimiento vivo (rama movimiento, 11 dic 2026): una pelea de verdad en el B, cuadro a cuadro con el reloj de la prueba (25 por segundo).
// El héroe (invulnerable) en un claro de las dunas, una turba del cuerpo pedido a 8 a 11 casillas y, si se pide, tiradores; pega al más
// cercano cada 0,8 s y a los 4 s corre hacia el tirador más cercano. Guarda cuadros, un mp4 y por cuadro cada cuerpo (posición, acción
// vista, rumbo dibujado de `__dirVistos`) en datos.json, y cuenta: rumbo dibujado que salta 90° o más, cuerpos que se corren más de 1,5 px
// con el cuadro de quieto o pegando (deslizar), encimados (a menos de 0,7 de la suma de radios).
// Uso: CHROMIUM=... URL="http://127.0.0.1:5197/?modo=b" node -r mudo.cjs juego/herramientas/t3102_mov_video.cjs <etiqueta> [cuerpo] [tiradores]
//   BANDERAS=__movVivoViejo el antes. Salida: /tmp/requiem-pruebas/movimiento2/<etiqueta>/
const fs = require('fs'), { execSync } = require('child_process');
const { entrar } = require('./comun_pruebas.cjs');
const et = process.argv[2] || 'prueba', cuerpo = process.argv[3] || 'diablillo', tir = process.argv[4] || 'cultista';
const DIR = `/tmp/requiem-pruebas/movimiento2/${et}`; fs.rmSync(DIR, { recursive: true, force: true }); fs.mkdirSync(DIR, { recursive: true });
(async () => {
  const { b, p } = await entrar('pc', 'berserker', 30);
  await p.evaluate(() => window.__ir('a2_dunas')); await p.waitForTimeout(7000);
  await p.evaluate(async ([cuerpo, tir]) => {
    const j = window.__juego(), z = j.zona, h = j.heroe, M = window.__mundo, D = await import('/src/datos/monstruos.ts');
    window.__sinLluvia = true; window.__sinAmbientePfx = true; window.__dirVistos = new Map();
    let mejor = null; for (let y = 14; y < z.H - 14 && !mejor; y += 2) for (let x = 14; x < z.W - 14 && !mejor; x += 2) { let ok = true; for (let dy = -9; dy <= 9 && ok; dy++) for (let dx = -9; dx <= 9; dx++) if (z.bloq[(y + dy) * z.W + x + dx]) { ok = false; break; } if (ok) mejor = [x + 0.5, y + 0.5]; }
    h.x = mejor[0]; h.y = mejor[1]; h.camino = null; h.vida = h.vidaMax = 1e7; (h.d.thor ??= {}).descanso = 1e9;
    j.monstruos = j.monstruos.filter((o) => o.dueno && (o.x = -500, o.y = -500, o.vel = 0, true));
    let s = 7; const r = () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648);
    const poner = (id, n, d0, d1, ab) => { for (let k = 0; k < 300 && n > 0; k++) { const a = 0.6 + (r() - 0.5) * ab, d = d0 + r() * (d1 - d0), x = Math.floor(h.x + Math.cos(a) * d) + 0.5, y = Math.floor(h.y + Math.sin(a) * d) + 0.5; if (z.bloq[Math.floor(y) * z.W + Math.floor(x)] || j.monstruos.some((o) => Math.hypot(o.x - x, o.y - y) < 1)) continue; const m = M.crearMonstruo(D.MONSTRUOS[id], 20, x, y, 0, 0); m.camp = 99; m.estado = 'perseguir'; m.objetivo = h; m.alerta = 0.2 + d * 0.05; m.vida = m.vidaMax = 400; j.monstruos.push(m); n--; } };
    poner(cuerpo, 9, 8, 11, 1.4); if (tir !== '-') poner(tir, 3, 9, 11, 1);
  }, [cuerpo, tir]);
  // que bajen los atlas y el héroe esté pintado
  await p.waitForTimeout(6000);
  await p.clock.install(); await p.clock.pauseAt(new Date(Date.now() + 2000));
  await p.evaluate(() => { const j = window.__juego(); for (const m of j.monstruos) if (!m.dueno) { m.alerta = 0.2 + Math.hypot(m.x - j.heroe.x, m.y - j.heroe.y) * 0.05; m.estado = 'perseguir'; } });
  const datos = [];
  for (let i = 0; i < 225; i++) {
    await p.evaluate(([i]) => { const j = window.__juego(), h = j.heroe, M = window.__mundo; h.vida = h.vidaMax; const t = i / 25;
      if (t < 4 && i % 20 === 0) { let b = null, bd = 2.6; for (const m of j.monstruos) if (!m.muerto && !m.dueno) { const d = Math.hypot(m.x - h.x, m.y - h.y); if (d < bd) { bd = d; b = m; } } if (b) M.danar(j, b, { min: 90, max: 90, elem: 'fisico', deHeroe: true, fuente: h, sinFallo: true }); }
      if (t >= 4 && i % 8 === 0) { const ts = j.monstruos.filter((m) => !m.muerto && !m.dueno && (m.def.ia === 'distancia' || m.def.ia === 'mago')).sort((a, b) => Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y)); if (ts[0]) { h.correr = true; M.caminarA(j, ts[0].x, ts[0].y); } }
    }, [i]);
    await p.clock.runFor(40);
    const f = await p.evaluate(() => { const j = window.__juego(), V = window.__dirVistos; return { h: [j.heroe.x, j.heroe.y], m: j.monstruos.filter((m) => !m.dueno && !m.muerto).map((m) => { const pp = window.__aPant(m.x, m.y); return [m.id, +m.x.toFixed(3), +m.y.toFixed(3), m.accVis ?? m.acc, V?.get?.(m.id) ?? null, Math.round(pp[0] * 10) / 10, Math.round(pp[1] * 10) / 10, m.radio, m.def.id, m.def.ia, m.huye > 0 ? 1 : 0, m.vida]; }) }; });
    datos.push(f);
    if (i % 2 === 0) await p.screenshot({ path: `${DIR}/f${String(i / 2).padStart(4, '0')}.png` });
  }
  fs.writeFileSync(`${DIR}/datos.json`, JSON.stringify(datos));
  let saltos = 0, desl = 0, enc = 0, n = 0;
  for (let i = 1; i < datos.length; i++) { const A = new Map(datos[i - 1].m.map((q) => [q[0], q])); for (const q of datos[i].m) { const a = A.get(q[0]); if (!a) continue; n++;
    if (a[4] != null && q[4] != null) { const k = Math.abs(((q[4] - a[4]) % 16 + 16) % 16); if (Math.min(k, 16 - k) >= 4) saltos++; }
    const anda = (x) => x === 'caminar' || x === 'correr'; if (!anda(q[3]) && !anda(a[3]) && Math.hypot(q[5] - a[5], q[6] - a[6]) > 1.5 && q[11] === a[11]) desl++;
    for (const o of datos[i].m) if (o !== q && Math.hypot(o[1] - q[1], o[2] - q[2]) < (o[7] + q[7]) * 0.7) { enc++; break; } } }
  console.log(`${et}: ${n} cuerpo-cuadros | rumbo dibujado que salta 90° o más ${saltos} | deslizan (quieto o pegando y se corren >1,5 px) ${desl} | encimados ${enc} (${(enc / n * 100).toFixed(1)} %)`);
  try { execSync(`ffmpeg -y -loglevel error -framerate 12.5 -i ${DIR}/f%04d.png -c:v libx264 -pix_fmt yuv420p -crf 20 ${DIR}/video.mp4`); } catch (e) { console.log('ffmpeg', String(e).slice(0, 100)); }
  await b.close();
})();
