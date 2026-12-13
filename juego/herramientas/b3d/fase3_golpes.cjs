// Fase 3 (movimiento): el golpe cuadro a cuadro en el B. Un héroe pega a un monstruo quieto y después el monstruo pega al héroe quieto,
// a 25 cuadros por segundo con el reloj de la prueba. Anota por cuadro: acción y cuadro visto de los dos, el congelado (`j.congela`),
// la posición (el empujón) y el daño. Uso: CHROMIUM=... URL="http://127.0.0.1:5193/?modo=b" node -r <mudo.cjs> fase3_golpes.cjs <clase> <monstruo> [nivel]
// Salida: /tmp/requiem-pruebas/fase3/golpes/<clase>_<monstruo>.json (+ cuadros .jpg cada 2 con FOTOS=1)
const fs = require('fs');
const { entrar } = require('../comun_pruebas.cjs');
const clase = process.argv[2] || 'templario', mon = process.argv[3] || 'zombi', nivel = +(process.argv[4] || 12);
const DIR = process.env.SALIDA || '/tmp/requiem-pruebas/fase3/golpes';
fs.mkdirSync(DIR, { recursive: true });
(async () => {
  const { b, p } = await entrar('pc', clase, nivel);
  await p.evaluate(() => window.__ir('a2_dunas')); await p.waitForTimeout(5000);
  await p.evaluate(() => { const j = window.__juego(), z = j.zona, h = j.heroe; window.__sinLluvia = true; window.__sinAmbiente = true; window.__sinAmbientePfx = true; window.__sinNumeros = true; window.__anotarCuadros = true;
    let mejor = null, md = 0; for (let y = 18; y < z.H - 18; y += 2) for (let x = 18; x < z.W - 18; x += 2) { let libre = true; for (let dy = -7; dy <= 7 && libre; dy++) for (let dx = -7; dx <= 7; dx++) if (z.bloq[(y + dy) * z.W + x + dx]) { libre = false; break; } if (!libre) continue; let d = 99; for (const o of z.objetos) d = Math.min(d, Math.hypot(o.cx - x, o.cy - y)); if (d > md) { md = d; mejor = [x, y]; } }
    h.x = mejor[0] + 0.5; h.y = mejor[1] + 0.5; h.camino = null; window.__sitio = [h.x, h.y]; j.monstruos = []; j.npcs.length = 0; (h.d.thor ??= {}).descanso = 1e9; h.vida = h.vidaMax = 1e7; h.mana = h.c.manaMax = 1e5; });
  // calentar en tiempo real: que carguen atlas de atacar, herido, quieto
  await p.evaluate(async (mon) => { const j = window.__juego(), h = j.heroe, M = window.__mundo, D = await import('/src/datos/monstruos.ts'); const m = M.crearMonstruo(D.MONSTRUOS[mon], 10, h.x + 1.2, h.y + 0.3, 0, 0); m.vida = m.vidaMax = 1e7; m.estado = 'perseguir'; m.objetivo = h; j.monstruos.push(m); window.__m = m; h.objetivo = m; }, mon);
  await p.waitForTimeout(5000);
  await p.evaluate(() => { const j = window.__juego(); j.monstruos = []; window.__juego().heroe.objetivo = null; });
  await p.waitForTimeout(1500);
  await p.clock.install(); await p.clock.pauseAt(new Date(Date.now() + 500)); for (let i = 0; i < 40; i++) await p.clock.runFor(40);
  const datos = []; let n = 0;
  const q = (e) => e ? { acc: e.acc, t: +(e.t ?? 0).toFixed(3), dur: +(e.dur ?? 0).toFixed(3), x: +e.x.toFixed(3), y: +e.y.toFixed(3), dir: e.dir, v: e.visto ? [e.visto.acc, e.visto.i, e.visto.n, e.visto.pu ? 1 : 0, e.visto.re ? 1 : 0, e.visto.dp ?? null] : null, sacud: e.sacud ? [+e.sacud.f?.toFixed?.(3), e.sacud.crit ? 1 : 0] : null, vida: Math.round(e.vida) } : null;
  const paso = async (fase) => { await p.clock.runFor(40); const d = await p.evaluate((fase) => { const j = window.__juego(), h = j.heroe, m = window.__m; return { fase, cong: +(j.congela ?? 0).toFixed(3), h: window.__q(h), m: window.__q(m), patada: j.patada ? [+j.patada.k.toFixed(1)] : null }; }, fase); datos.push(d); n++;
    if (process.env.FOTOS && n % 2 === 0) await p.screenshot({ path: `${DIR}/${clase}_${mon}_${String(n).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 88, clip: { x: 440, y: 170, width: 300, height: 200 } }); };
  await p.evaluate((src) => { window.__q = new Function('return ' + src)(); }, q.toString());
  // fase 1: el héroe pega a un monstruo quieto (cd 999: no contesta)
  await p.evaluate(async ([mon]) => { const j = window.__juego(), h = j.heroe, M = window.__mundo, D = await import('/src/datos/monstruos.ts'); h.x = window.__sitio[0]; h.y = window.__sitio[1]; h.acc = 'quieto'; h.t = 0; h.dir = 'se';
    const m = M.crearMonstruo(D.MONSTRUOS[mon], 10, h.x + 1.0, h.y - 0.8, 0, 0); m.estado = 'dormido'; m.cd = 999; j.monstruos.push(m); window.__m = m; h.vidaMax = h.vida = 1e7; }, [mon]);
  for (let i = 0; i < 6; i++) await paso('quieto');
  await p.evaluate(() => { const h = window.__juego().heroe; h.objetivo = window.__m; });
  for (let i = 0; i < 140; i++) { await paso('heroe_pega'); await p.evaluate(() => { const m = window.__m; if (m.vida < m.vidaMax * 0.5) m.vida = m.vidaMax; }); }
  await p.evaluate(() => { const h = window.__juego().heroe; h.objetivo = null; h.acc = 'quieto'; h.t = 0; }); for (let i = 0; i < 30; i++) await paso('descanso');
  // fase 2: el monstruo pega al héroe quieto (el héroe no contesta)
  await p.evaluate(async ([mon]) => { const j = window.__juego(), h = j.heroe, M = window.__mundo, D = await import('/src/datos/monstruos.ts'); j.monstruos = []; h.x = window.__sitio[0]; h.y = window.__sitio[1]; h.acc = 'quieto'; h.t = 0; h.vidaMax = 400; h.vida = 400;
    const m = M.crearMonstruo(D.MONSTRUOS[mon], 10, h.x + 1.0, h.y - 0.8, 0, 0); m.estado = 'perseguir'; m.objetivo = h; j.monstruos.push(m); window.__m = m; }, [mon]);
  for (let i = 0; i < +(process.env.NM || 400); i++) { await paso('monstruo_pega'); await p.evaluate(() => { const h = window.__juego().heroe; if (h.vida < h.vidaMax * 0.5) h.vida = h.vidaMax; }); }
  fs.writeFileSync(`${DIR}/${clase}_${mon}.json`, JSON.stringify(datos)); console.log('listo', clase, mon, datos.length); await b.close();
})().catch((e) => { console.log('FALLA', String(e).slice(0, 400)); process.exit(1); });
