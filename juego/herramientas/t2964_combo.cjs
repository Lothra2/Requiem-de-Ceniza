// Un combo del templario a velocidad real (reloj del juego a 25 por segundo, capturas y mp4): con el aura de brío puesta,
// Golpe sagrado, Racha devota, Veredicto, Embestida, Espadas votivas, Campana de penitencia y Sentencia final contra zombis.
// Uso: URL=...?modo=b node t2964_combo.cjs <etiqueta>  (BANDERAS=__templarioViejo el antes). Salida /tmp/requiem-pruebas/templario/combo_<et>.mp4
const { entrar } = require('./comun_pruebas.cjs');
const fs = require('fs'), { execSync } = require('child_process');
(async () => {
  const et = process.argv[2] || 'ahora', D = `/tmp/requiem-pruebas/templario/combo_${et}`; fs.rmSync(D, { recursive: true, force: true }); fs.mkdirSync(D, { recursive: true });
  const { b, p } = await entrar('pc', 'templario', 30, process.env.URL || 'http://127.0.0.1:5213/?modo=b');
  await p.evaluate(() => window.__ir('a2_dunas')); await p.waitForTimeout(5000);
  await p.evaluate(async () => { const j = window.__juego(), z = j.zona, h = j.heroe, M = window.__mundo, Dm = await import('/src/datos/monstruos.ts'), C = await import('/src/datos/clases.ts'); window.__sinLluvia = true; window.__sinAmbientePfx = true;
    let mejor = null, md = 0; for (let y = 18; y < z.H - 18; y += 2) for (let x = 18; x < z.W - 18; x += 2) { let libre = true; for (let dy = -8; dy <= 8 && libre; dy++) for (let dx = -8; dx <= 8; dx++) if (z.bloq[(y + dy) * z.W + x + dx]) { libre = false; break; } if (!libre) continue;
      let lejos = true; for (const sa of z.salidas) if (Math.hypot(sa.cx - x, sa.cy - y) < 24) lejos = false; if (!lejos) continue;
      let d = 99; for (const o of z.objetos) d = Math.min(d, Math.hypot(o.cx - x, o.cy - y)); if (d > md) { md = d; mejor = [x, y]; } }
    if (!mejor) mejor = [Math.floor(h.x), Math.floor(h.y)];
    h.x = mejor[0] + 0.5; h.y = mejor[1] + 0.5; z.objetos = z.objetos.filter((o) => Math.hypot(o.cx + 0.5 - h.x, o.cy + 0.5 - h.y) > 14); j.npcs.length = 0; j.portal = null;
    for (const x of C.HABILIDADES) if (x.clase === 'templario') h.d.habs[x.id] = 8;
    h.vida = h.vidaMax = 1e7; h.mana = h.c.manaMax = 1e6; (h.d.thor ??= {}).descanso = 1e9; j.monstruos = []; M.usarHabilidad(j, 'aura_fuerza', h.x, h.y, null, false);
    window.__ms = [[1.3, -1.2], [2.1, -0.9], [1.7, -2.0], [3.8, -1.0], [4.4, -2.0], [3.2, -2.6]].map(([dx, dy]) => { const m = M.crearMonstruo(Dm.MONSTRUOS['zombi'], 10, h.x + dx, h.y + dy, 0, 0); m.vida = m.vidaMax = 1e6; m.estado = 'dormido'; m.x0 = m.x; m.y0 = m.y; j.monstruos.push(m); return m; });
    window.__h0 = [h.x, h.y]; });
  if (process.env.BANDERAS) await p.evaluate((bs) => { for (const x of bs) window[x] = true; }, process.env.BANDERAS.split(','));
  await p.waitForTimeout(3000);
  for (let i = 0; i < 60; i++) { const r = await p.evaluate(() => { const f = window.__posesB; if (!f || window.__modoAnim !== 'b') return 1; const x = f(); return x.hechos.length && !x.cola && !x.ocupado ? 1 : 0; }); if (r) break; await p.waitForTimeout(4000); }
  await p.clock.install(); await p.clock.pauseAt(new Date(Date.now() + 5000)); for (let i = 0; i < 10; i++) await p.clock.runFor(40);
  const caja = { x: 640 - 300, y: 300 - 220, width: 600, height: 420 }; let n = 0;
  const cuadro = async () => { await p.clock.runFor(40); await p.evaluate(() => { const j = window.__juego(); for (const m of window.__ms) { if (m.muerto) continue; m.x = m.x0; m.y = m.y0; m.camino = null; if (m.acc !== 'herido' && m.acc !== 'morir') { m.acc = 'quieto'; } } j.heroe.vida = j.heroe.vidaMax; j.heroe.mana = j.heroe.c.manaMax; }); await p.screenshot({ path: `${D}/c_${String(n++).padStart(4, '0')}.png`, clip: caja }); };
  const COMBO = [['golpe_sagrado', 0], ['celo', 0], ['juicio', 0], ['carga', 4], ['espadas_votivas', 0], ['campana_penitencia', 0], ['sentencia_final', 0]];
  for (let i = 0; i < 8; i++) await cuadro();
  for (const [id, k] of COMBO) {
    await p.evaluate(([id, k]) => { const j = window.__juego(), h = j.heroe, m = window.__ms[k]; if (id !== 'carga' && id !== 'espadas_votivas' && id !== 'campana_penitencia') { h.x = window.__h0[0]; h.y = window.__h0[1]; } h.recargas = {}; h.mana = h.c.manaMax; return [window.__mundo.usarHabilidad(j, id, m.x, m.y, m, false), Math.round(h.mana), Math.hypot(m.x - h.x, m.y - h.y).toFixed(1)]; }, [id, k]).then((r) => console.log(id, JSON.stringify(r)));
    for (let i = 0; i < (id === 'sentencia_final' ? 34 : 17); i++) await cuadro();
    await p.evaluate(() => { const h = window.__juego().heroe; h.x = window.__h0[0]; h.y = window.__h0[1]; h.salto = null; });
  }
  execSync(`ffmpeg -y -loglevel error -framerate 25 -i ${D}/c_%04d.png -c:v libx264 -pix_fmt yuv420p -crf 18 /tmp/requiem-pruebas/templario/combo_${et}.mp4`);
  console.log('combo', n, 'cuadros', `/tmp/requiem-pruebas/templario/combo_${et}.mp4`); await b.close();
})();
