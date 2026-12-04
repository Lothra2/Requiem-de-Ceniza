// Pies sin deslizar: el video y la lámina de los pies (rama movimiento, 4 dic 2026). Un cuerpo camina o corre por el juego de
// verdad (la lógica quieta, el banco lo mueve como `moverHacia`; el héroe camina con la lógica del juego hacia un destino), con
// el reloj controlado a 25 cuadros por segundo y la página al doble (DPR 2). Cada cuadro se guarda con los pies apoyados que
// anota el juego (`__piesLog`) pasados a la pantalla: la lámina marca con una cruz dónde se apoyó cada pie al aterrizar, así se
// ve si el pie se queda debajo de la cruz o se corre.
// Uso: CHROMIUM=... URL=http://127.0.0.1:5196/ node juego/herramientas/t2911_pies_video.cjs <etiqueta> [b|actual] <cuerpo:acc:grados,...>
//   cuerpo es un id de sprite o H (el héroe; CLASE=berserker), BANDERAS=__piesViejos el antes. Salida en
//   /tmp/requiem-pruebas/pies/video/<etiqueta>/<cuerpo>_<acc>_<grados>/ (cuadros, datos.json, video.mp4)
const fs = require('fs'), { execSync } = require('child_process');
const { entrar } = require('./comun_pruebas.cjs');
const et = process.argv[2] || 'prueba', modo = process.argv[3] || 'b', lista = (process.argv[4] || 'zombi:caminar:22.5').split(',');
const URL = (process.env.URL || 'http://127.0.0.1:5196/') + (modo === 'b' ? '?modo=b' : '?modo=actual');
const BANDERAS = (process.env.BANDERAS || '').split(',').filter(Boolean);
process.env.DPR = process.env.DPR || '2';
(async () => {
  const { b, p, L } = await entrar('pc', process.env.CLASE || 'berserker', 30, URL);
  await p.evaluate(() => window.__ir('a2_dunas')); await p.waitForTimeout(5000);
  await p.evaluate((B) => { const j = window.__juego(), z = j.zona, h = j.heroe; window.__sinLluvia = true; window.__sinAmbiente = true; window.__sinAmbientePfx = true; window.__sinNumeros = true;
    for (const x of B) window[x.split('=')[0]] = x.includes('=') ? +x.split('=')[1] : true;
    let mejor = null, md = 0;
    for (let y = 22; y < z.H - 22; y += 2) for (let x = 22; x < z.W - 22; x += 2) { let libre = true; for (let dy = -7; dy <= 7 && libre; dy++) for (let dx = -7; dx <= 7; dx++) if (z.bloq[(y + dy) * z.W + x + dx]) { libre = false; break; } if (!libre) continue;
      let d = 99; for (const o of z.objetos) d = Math.min(d, Math.hypot(o.cx - x, o.cy - y)); if (d > md) { md = d; mejor = [x, y]; } }
    if (!mejor) mejor = [Math.floor(h.x), Math.floor(h.y)];
    h.x = mejor[0] + 0.5; h.y = mejor[1] + 0.5; h.camino = null; h.vida = h.vidaMax = 1e7; window.__sitio = [h.x, h.y]; j.monstruos = j.monstruos.filter(() => false); j.npcs.length = 0; (h.d.thor ??= {}).descanso = 1e9; }, BANDERAS);
  for (let i = 0; i < 10; i++) { await p.evaluate((i) => { const j = window.__juego(); window.__mundo.caminarA(j, window.__sitio[0] + 2.5 * Math.cos(i * 0.7), window.__sitio[1] + 2.5 * Math.sin(i * 0.7)); }, i); await p.waitForTimeout(800); }
  await p.evaluate(() => { const j = window.__juego(), h = j.heroe; h.x = window.__sitio[0]; h.y = window.__sitio[1]; h.camino = null; h.destino = null; h.acc = 'quieto'; });
  await p.clock.install(); await p.clock.pauseAt(new Date(Date.now() + 4000));
  for (const caso of lista) {
    const [cu, acc, gr] = caso.split(':'), ang = (+gr * Math.PI) / 180, dir = `/tmp/requiem-pruebas/pies/video/${et}/${cu}_${acc}_${gr}`;
    fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
    const heroe = cu === 'H';
    await p.evaluate(async ([cu, acc, ang, heroe]) => { const j = window.__juego(), h = j.heroe, M = window.__mundo, D = await import('/src/datos/monstruos.ts');
      j.monstruos = j.monstruos.filter(() => false); window.__camaraLenta = heroe ? 1 : 0; h.x = window.__sitio[0]; h.y = window.__sitio[1]; h.camino = null; h.destino = null; h.acc = 'quieto'; h.correr = acc === 'correr';
      if (heroe) { window.__e = h; h.x = window.__sitio[0] - Math.cos(ang) * 3; h.y = window.__sitio[1] - Math.sin(ang) * 3; M.caminarA(j, h.x + Math.cos(ang) * 40, h.y + Math.sin(ang) * 40); return; }
      const def = Object.values(D.MONSTRUOS).find((x) => x.sprite === cu) ?? { ...D.MONSTRUOS.zombi, id: cu, sprite: cu, jefe: cu.startsWith('jefe_') ? true : undefined };
      const e = M.crearMonstruo(def, 20, window.__sitio[0] + 1.5 - Math.cos(ang) * 2, window.__sitio[1] + 1.5 - Math.sin(ang) * 2, 0, 0); e.estado = 'dormido'; e.__banco = true; j.monstruos.push(e); window.__e = e; e.recorrido = 0; }, [cu, acc, ang, heroe]);
    const datos = [];
    for (let f = 0; f < 70; f++) {
      if (!heroe) await p.evaluate(([acc, ang]) => { const j = window.__juego(), e = window.__e, v = (acc === 'correr' ? 4.6 : 2.4) * 0.04; j.t += 0.04; const D8 = ['se', 's', 'so', 'o', 'no', 'n', 'ne', 'e'];
        e.x += Math.cos(ang) * v; e.y += Math.sin(ang) * v; e.recorrido += v; e.rumbo = ang; e.acc = acc; e.accVis = acc; e.t += 0.04; e.dir = D8[((Math.round(ang / (Math.PI / 4)) % 8) + 8) % 8]; }, [acc, ang]);
      else await p.evaluate(([ang]) => { const j = window.__juego(), h = j.heroe; if (!h.camino) window.__mundo.caminarA(j, h.x + Math.cos(ang) * 40, h.y + Math.sin(ang) * 40); }, [ang]);
      await p.evaluate(() => { window.__piesLog = []; });
      await p.clock.runFor(40);
      const r = await p.evaluate(() => { const e = window.__e, L = (window.__piesLog || []).filter((x) => x.e === e.id); const u = L[L.length - 1]; if (!u) return null;
        const ux = Math.cos(u.a), uy = Math.sin(u.a), k = u.esc / 16;
        const o = window.__aPant(0, 0), ax = window.__aPant(1, 0), ay = window.__aPant(0, 1);
        return { k: u.k, n: u.n, apo: u.apo.map(([i, f, l]) => { const wx = u.x + (f * ux - l * uy) * k, wy = u.y + (f * uy + l * ux) * k; return [i, ...window.__aPant(wx, wy), wx, wy]; }), a: u.a, dbg: u.dbg, off: [u.x - u.ex, u.y - u.ey], cuerpo: window.__aPant(e.x, e.y), A: [o[0], o[1], ax[0] - o[0], ax[1] - o[1], ay[0] - o[0], ay[1] - o[1]] }; });
      if (!r) continue;
      await p.screenshot({ path: `${dir}/f${String(datos.length).padStart(4, '0')}.png`, clip: { x: L.l + r.cuerpo[0] * L.k - 90, y: L.t + r.cuerpo[1] * L.k - 110, width: 180, height: 150 } });
      datos.push({ k: r.k, n: r.n, a: r.a, dbg: r.dbg, off: r.off, kk: L.k, l0: L.l, t0: L.t, A: r.A, apo: r.apo.map(([i, x, y, wx, wy]) => [i, L.l + x * L.k, L.t + y * L.k, wx, wy]), ox: L.l + r.cuerpo[0] * L.k - 90, oy: L.t + r.cuerpo[1] * L.k - 110 });
    }
    fs.writeFileSync(`${dir}/datos.json`, JSON.stringify(datos));
    try { execSync(`ffmpeg -y -loglevel error -framerate 25 -i ${dir}/f%04d.png -vf scale=360:-1:flags=neighbor -c:v libx264 -pix_fmt yuv420p -crf 16 ${dir}/video.mp4`); } catch (e) { console.log('ffmpeg', String(e).slice(0, 120)); }
    console.log('listo', dir, datos.length);
  }
  await b.close();
})();
