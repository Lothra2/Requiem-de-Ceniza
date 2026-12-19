// La palanca en diagonal (revisión de Fable, tanda 3, 19 dic 2026): con el pulgar casi quieto en el borde entre dos rumbos, el héroe
// temblaba de uno al otro. La prueba pone el pulgar con toques de verdad por CDP (iPhone 13 acostado) en ángulos de pantalla de 0° a
// 360° de a 7,5° (muchos caen justo en el borde entre dos de los 16 rumbos) y, en cada uno, lo mueve 4 s con un temblor de ±2,5° y
// ±3 puntos de largo, como un dedo de verdad. Cuenta cada cuadro el rumbo de la marcha (`marchaK`) y el rumbo dibujado (`__fino`).
// Mide: cambios de rumbo por segundo (de la marcha y de lo dibujado) en el segundo y medio a 4 s de cada ángulo (el primero es el giro).
// Uso: node juego/herramientas/t3831_palanca_diagonal.cjs <etiqueta>   (BANDERAS=__palancaRumboViejo el antes)
// Salida: /tmp/requiem-pruebas/movil3/palanca_<etiqueta>.json
const { entrar } = require('./comun_pruebas.cjs');
const fs = require('fs');
const ET = process.argv[2] || 'x';
(async () => {
  process.on('unhandledRejection', (e) => { console.log('FALLA', String(e).slice(0, 300)); process.exit(1); });
  const { b, p, L, errs } = await entrar('movil', process.env.CLASE || 'cazadora', 30);
  const cdp = await p.context().newCDPSession(p);
  await p.evaluate(() => { window.__ir('a2_dunas'); });
  await p.waitForTimeout(5000);
  const inicio = await p.evaluate(() => { const j = window.__juego(), z = j.zona, h = j.heroe; j.monstruos = []; (h.d.thor ??= {}).descanso = 1e9; h.vida = h.vidaMax = 1e7;
    let mejor = null, md = 0;
    for (let y = 20; y < z.H - 20; y += 2) for (let x = 20; x < z.W - 20; x += 2) { let libre = true; for (let dy = -9; dy <= 9 && libre; dy++) for (let dx = -9; dx <= 9; dx++) if (z.bloq[(y + dy) * z.W + x + dx]) { libre = false; break; } if (!libre) continue;
      let d = 99; for (const o of z.objetos) d = Math.min(d, Math.hypot(o.cx - x, o.cy - y)); if (d > md) { md = d; mejor = [x, y]; } }
    if (mejor) { h.x = mejor[0] + 0.5; h.y = mejor[1] + 0.5; h.camino = null; } return [h.x, h.y]; });
  await p.evaluate(() => { window.__mm = []; const f = () => { try { const h = window.__juego().heroe; window.__mm.push([performance.now(), h.marchaK, window.__fino, h.acc]); } catch { /* nada */ } requestAnimationFrame(f); }; requestAnimationFrame(f); setInterval(() => { const j = window.__juego(); j.heroe.vida = j.heroe.vidaMax; j.monstruos = []; }, 200); });
  const ox = 130, oy = 300, R = 40; // (dentro del anillo de adentro: camina)
  const toque = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }] });
  let semilla = 7; const azar = () => { semilla = (semilla * 16807) % 2147483647; return semilla / 2147483647; };
  const res = [];
  for (let g = 0; g < 360; g += 7.5) {
    await p.evaluate(([x, y]) => { const h = window.__juego().heroe; h.x = x; h.y = y; h.camino = null; }, inicio);
    const a0 = (g * Math.PI) / 180;
    await toque('touchStart', ox, oy); await p.waitForTimeout(30);
    const t0 = await p.evaluate(() => performance.now());
    for (let i = 0; i < 100; i++) { const a = a0 + ((azar() - 0.5) * 5 * Math.PI) / 180, r = R + (azar() - 0.5) * 6; await toque('touchMove', ox + Math.cos(a) * r, oy + Math.sin(a) * r); if (i % 15 === 14) await p.evaluate(([x, y]) => { const h = window.__juego().heroe; h.x = x; h.y = y; }, inicio); await p.waitForTimeout(40); }
    const t1 = await p.evaluate(() => performance.now());
    await toque('touchEnd'); await p.waitForTimeout(250);
    const xs = await p.evaluate(([t0, t1]) => window.__mm.filter((r) => r[0] >= t0 + 1500 && r[0] <= t1 && (r[3] === 'caminar' || r[3] === 'correr')), [t0, t1]);
    let cm = 0, cf = 0; for (let i = 1; i < xs.length; i++) { if (xs[i][1] !== xs[i - 1][1]) cm++; if (xs[i][2] !== xs[i - 1][2]) cf++; }
    const seg = xs.length > 1 ? (xs[xs.length - 1][0] - xs[0][0]) / 1000 : 1;
    res.push({ g, muestras: xs.length, marchaPorSeg: +(cm / seg).toFixed(2), dibujoPorSeg: +(cf / seg).toFixed(2) });
  }
  const media = (k) => +(res.reduce((s, r) => s + r[k], 0) / res.length).toFixed(2);
  const peores = [...res].sort((a, b) => b.dibujoPorSeg - a.dibujoPorSeg).slice(0, 6);
  const out = { banderas: process.env.BANDERAS || '', angulos: res.length, marchaPorSegMedia: media('marchaPorSeg'), dibujoPorSegMedia: media('dibujoPorSeg'), conTemblor: res.filter((r) => r.dibujoPorSeg >= 1).length, peores, errores: errs.slice(0, 5) };
  fs.mkdirSync('/tmp/requiem-pruebas/movil3', { recursive: true });
  fs.writeFileSync(`/tmp/requiem-pruebas/movil3/palanca_${ET}.json`, JSON.stringify({ ...out, res }, null, 1));
  console.log(JSON.stringify(out, null, 1));
  await b.close();
})();
