// La arcada (HUD del teléfono, dic 2026): un video de ~10 s de pelea en el teléfono acostado (844 x 390) con el reloj controlado a 25 por
// segundo: el berserker pega solo al más cercano, cada 2 s se toca Poder (la recarga en su vitral) y la vida baja de a poco hasta que
// se raja el vidrio. Cuadros y mp4 en /tmp/requiem-pruebas/hudmovil/video/<etiqueta>/ (BANDERAS=__arcadaMovilVieja el antes).
//   CHROMIUM=/opt/pw-browsers/chromium URL="http://127.0.0.1:5261/?modo=b" node juego/herramientas/t3913_arcada_video.cjs <etiqueta> [segundos]
const fs = require('fs'), { execSync } = require('child_process');
const { entrar } = require('./comun_pruebas.cjs');
const ET = process.argv[2] || 'ahora', SEG = +(process.argv[3] || 10), DIR = `/tmp/requiem-pruebas/hudmovil/video/${ET}`;
(async () => {
  fs.rmSync(DIR, { recursive: true, force: true }); fs.mkdirSync(DIR, { recursive: true });
  const { b, p, L, errs } = await entrar('movil', 'berserker', 20);
  await p.evaluate(() => window.__ir('a1_paramo')); for (let i = 0; i < 60; i++) { await p.waitForTimeout(500); if (await p.evaluate(() => window.__estado() === 'juego' && window.__juego().zona.id === 'a1_paramo')) break; }
  await p.waitForTimeout(4000);
  await p.evaluate(async () => { const ZO = await import('/src/mundo/zona.ts'); const j = window.__juego(), h = j.heroe; h.vidaMax = 1e5; h.vida = h.vidaMax * 0.9;
    const ms = j.monstruos.filter((m) => !m.muerto && m.tipo === 'monstruo').sort((a, b) => Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y)).slice(0, 8);
    for (const m of ms) { for (let k = 0; k < 40; k++) { const a = Math.random() * 6.28, r = 3 + Math.random() * 3, x = h.x + Math.cos(a) * r, y = h.y + Math.sin(a) * r; if (ZO.pasable(j.zona, x, y)) { m.x = x; m.y = y; m.camino = null; break; } } m.estado = 'perseguir'; m.objetivo = h; m.vida = m.vidaMax = m.vidaMax * 6; }
    h.tCombate = j.t; window.__vid = setInterval(() => { const vv = j.monstruos.filter((m) => !m.muerto && m.tipo === 'monstruo').sort((a, b) => Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y)); if (vv[0] && !h.objetivo) h.objetivo = vv[0]; h.vida = Math.max(h.vidaMax * 0.08, h.vida - h.vidaMax * 0.004); }, 40); });
  await p.clock.install(); await p.clock.pauseAt(new Date(Date.now() + 300)); await p.clock.runFor(5200);
  const N = Math.round(SEG * 25);
  for (let i = 0; i < N; i++) {
    if (i % 50 === 25) { const r = await p.evaluate(() => (window.__toques || []).find((q) => q.id === 'poder')?.r); if (r) await p.touchscreen.tap(L.l + (r[0] + r[2] / 2) * L.k, L.t + (r[1] + r[3] / 2) * L.k); }
    await p.clock.runFor(40); await p.screenshot({ path: `${DIR}/c${String(i).padStart(4, '0')}.png` });
  }
  await b.close();
  execSync(`ffmpeg -y -loglevel error -framerate 25 -i ${DIR}/c%04d.png -c:v libx264 -pix_fmt yuv420p -vf "scale=1688:780:flags=neighbor" ${DIR}/../${ET}.mp4`);
  console.log('video', `${DIR}/../${ET}.mp4`, 'cuadros', N, 'errores', errs.length, errs.slice(0, 3).join(' | '));
})();
