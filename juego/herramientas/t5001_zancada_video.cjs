// t5001_zancada_video.cjs <etiqueta> <clase> [pc|movil] : (24 dic 2026) el héroe andando por el juego de verdad, a 60 cuadros por segundo con el reloj controlado: parado, corre derecho, corre en curva, camina y se para. La lógica es la del juego (va a
// un destino). Guarda cada cuadro (recortado, al doble), dónde pisa cada pie (`__piesLog`) y el video. `python3 juego/herramientas/t5001_lamina.py <etiqueta> <clase>` arma la lámina con una cruz donde aterrizó cada pie y mide cuánto se corre.
// BANDERAS=__pasoLargoB,__faseSuelta el antes. VEL=1.3 (botas), FRIO=1. AJUSTES="d.genero=..." RUMBO=22 (grados del mundo), SEG=4.4, CADA=2 (una foto cada dos cuadros), ZONA
const fs = require('fs'), { execSync } = require('child_process'), { entrar } = require('./comun_pruebas.cjs');
const [et = 'x', clase = 'monje', vista = 'pc'] = process.argv.slice(2), B = (process.env.BANDERAS || '').split(',').filter(Boolean), RU = +(process.env.RUMBO || 22), VEL = +(process.env.VEL || 1), DT = 1000 / 60;
process.env.DPR = process.env.DPR || '1'; const CADA = +(process.env.CADA || 2);
(async () => {
  const D = `/tmp/requiem-pruebas/zancadas/video/${et}/${clase}_${vista}`; fs.rmSync(D, { recursive: true, force: true }); fs.mkdirSync(D, { recursive: true });
  const { b, p, L, errs } = await entrar(vista, clase, 30, undefined, `d.id='zanc1';` + (process.env.AJUSTES || ''));
  await p.evaluate((z) => window.__ir(z), process.env.ZONA || 'a2_dunas'); for (let i = 0; i < 60; i++) { await p.waitForTimeout(400); const e = await p.evaluate(() => ({ v: window.__vueloEstado?.()?.estado, z: window.__juego?.()?.zona?.id })); if (e.v === 'listo' && i > 5) break; }
  await p.evaluate(([B, VEL, frio]) => { const j = window.__juego(), z = j.zona, h = j.heroe; for (const x of B) window[x] = true; window.__sinLluvia = window.__sinAmbiente = window.__sinAmbientePfx = window.__sinNumeros = true; window.__vueloLento = 9000; window.__telaMs = 9000;
    let mejor = null, md = 0; for (let y = 22; y < z.H - 22; y += 2) for (let x = 22; x < z.W - 22; x += 2) { let libre = true; for (let dy = -8; dy <= 8 && libre; dy++) for (let dx = -8; dx <= 8; dx++) if (z.bloq[(y + dy) * z.W + x + dx]) { libre = false; break; } if (!libre) continue; let d = 99; for (const o of z.objetos) d = Math.min(d, Math.hypot(o.cx - x, o.cy - y)); if (d > md) { md = d; mejor = [x, y]; } }
    if (!mejor) mejor = [Math.floor(h.x), Math.floor(h.y)]; h.x = mejor[0] + 0.5; h.y = mejor[1] + 0.5; h.camino = null; h.vida = h.vidaMax = 1e7; window.__sitio = [h.x, h.y]; (h.d.thor ??= {}).descanso = 1e9; j.monstruos.length = 0; j.npcs.length = 0; window.__medidasPies && Object.keys(window.__medidasPies).forEach((k) => (window.__medidasPies[k] = 0));
    window.__banco = () => { h.vida = h.vidaMax; if (VEL !== 1) h.c.vel_mover = (VEL - 1) * 100; if (frio) h.frio = 9; j.monstruos.length = 0; }; }, [B, VEL, !!process.env.FRIO]);
  await p.waitForTimeout(1500); await p.clock.install(); await p.clock.pauseAt(new Date(Date.now() + 4000));
  const datos = [], SEG = +(process.env.SEG || 4.4), N = Math.round(SEG * 60), a0 = (RU * Math.PI) / 180;
  await p.evaluate((a) => { const h = window.__juego().heroe; h.x = window.__sitio[0] - Math.cos(a) * 6; h.y = window.__sitio[1] - Math.sin(a) * 6; h.camino = null; h.destino = null; h.acc = 'quieto'; }, a0); await p.clock.runFor(300);
  for (let f = 0; f < N; f++) {
    const s = f / 60, que = s < 0.25 ? 'nada' : s < 1.75 ? 'corre' : s < 2.85 ? 'curva' : s < 4.1 ? 'camina' : 'para';
    const r = await p.evaluate(([que, a0, s, DT]) => { const j = window.__juego(), h = j.heroe; window.__banco(); if (que === 'para' || que === 'nada') { h.camino = null; h.destino = null; } else { const a = que === 'curva' ? a0 + (s - 1.75) * 1.6 : que === 'camina' ? a0 + 1.76 : a0; h.correr = que !== 'camina'; window.__mundo.caminarA(j, h.x + Math.cos(a) * 3, h.y + Math.sin(a) * 3); } window.__piesLog = []; return 1; }, [que, a0, s, DT]);
    await p.clock.runFor(f % 3 === 2 ? 16 : 17);
    const q = await p.evaluate(() => { const h = window.__juego().heroe, u = (window.__piesLog || []).filter((x) => x.e === h.id).pop(), P = (x, y) => window.__aPant(x, y), v = window.__vistoVuelo; const o = P(0, 0), ax = P(1, 0), ay = P(0, 1), k = u ? u.esc / 16 : 0; return { c: P(h.x, h.y), A: [o[0], o[1], ax[0] - o[0], ax[1] - o[1], ay[0] - o[0], ay[1] - o[1]], acc: h.acc, v: v && { acc: v.acc, f: +v.f.toFixed(2), g: v.g, w: +(v.w || 0).toFixed(2) }, x: h.x, y: h.y, k: u?.k, apo: u ? u.apo.map(([i, f, l]) => { const ux = Math.cos(u.a), uy = Math.sin(u.a); return [i, u.x + (f * ux - l * uy) * k, u.y + (f * uy + l * ux) * k]; }) : [] }; });
    const ox = L.l + q.c[0] * L.k - 115, oy = L.t + q.c[1] * L.k - 178; if (f % CADA === 0) await p.screenshot({ path: `${D}/f${String(f / CADA).padStart(4, '0')}.png`, clip: { x: ox, y: oy, width: 230, height: 230 } }); datos.push({ ...q, que, kk: L.k, l0: L.l, t0: L.t, ox, oy });
  }
  fs.writeFileSync(`${D}/datos.json`, JSON.stringify(datos)); const m = await p.evaluate(() => ({ pies: window.__medidasPies, vuelo: window.__vueloEstado?.(), pasos: window.__pasosV?.ahora, sonido: (window.__pasosHeroe || []).length })); console.log(JSON.stringify(m)); console.log(errs.length ? 'ERRORES ' + JSON.stringify(errs.slice(0, 4)) : 'sin errores', datos.length, 'cuadros');
  try { execSync(`ffmpeg -y -loglevel error -framerate ${60 / CADA} -i ${D}/f%04d.png -vf scale=690:-2:flags=neighbor -c:v libx264 -pix_fmt yuv420p -crf 15 ${D}/video.mp4`); } catch (e) { console.log('ffmpeg', String(e).slice(0, 160)); }
  await b.close(); console.log('FIN');
})();
