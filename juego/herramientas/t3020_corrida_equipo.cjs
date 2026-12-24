// t3020_corrida_equipo.cjs <etiqueta> [segundos]: la corrida del héroe del modo B en el teléfono (iPhone 13 acostado, 844 x 390,
// táctil) justo después de ponerse equipo nuevo. Corre con la palanca del pulgar por CDP (toques de verdad), cambiando de rumbo cada
// 3 s, y anota en cada cuadro cuántos cuadros por zancada se ven (`__corridaN`: 12, 24 o 48) y qué cuadro es. Imprime por tramos de
// 5 s desde que se pone la pieza: cuántos cuadros por zancada (lo más visto, el mínimo y la parte del tiempo con 48) y los cuadros
// distintos por segundo corriendo. `BANDERAS=__corridaVieja` el antes. `VIDEO=1` graba el mp4 (ffmpeg) de los primeros `VIDEO_S`
// segundos después de ponerse la pieza. `CLASE=` (arcanista), `ZONA=` (a1_paramo). URL= el servidor (sin ?modo=b: se agrega).
// Salida: /tmp/requiem-pruebas/b3d/corrida/<etiqueta>/datos.json (+ video.mp4).
const fs = require('fs'), path = require('path'), { execSync } = require('child_process');
const { chromium, devices } = require('playwright');
const ET = process.argv[2] || 'x', SEG = +(process.argv[3] || 120);
const URLJ = (process.env.URL || 'http://127.0.0.1:5241/') + '?modo=b';
const DIR = '/tmp/requiem-pruebas/b3d/corrida/' + ET; fs.mkdirSync(DIR, { recursive: true });
const ZONA = process.env.ZONA || 'a1_paramo', CLASE = process.env.CLASE || 'arcanista';
const MOV = path.join(__dirname, '../public_prueba/mov');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const c = await b.newContext({ ...devices['iPhone 13'], viewport: { width: 844, height: 390 }, deviceScaleFactor: 3,
    ...(process.env.VIDEO ? { recordVideo: { dir: DIR + '/crudo', size: { width: 844, height: 390 } } } : {}) });
  await c.route('**/mov/**', (r) => { const u = new URL(r.request().url()).pathname; const f = path.join(MOV, u.slice(u.indexOf('/mov/') + 5)); if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    const ty = f.endsWith('.json') ? 'application/json' : f.endsWith('.html') ? 'text/html' : f.endsWith('.js') || f.endsWith('.mjs') ? 'text/javascript' : f.endsWith('.glb') ? 'model/gltf-binary' : 'image/webp';
    r.fulfill({ status: 200, body: fs.readFileSync(f), headers: { 'content-type': ty } }); });
  const p = await c.newPage(); const cdp = await c.newCDPSession(p);
  const t0Pag = Date.now();
  p.on('pageerror', (e) => console.log('ERROR', String(e).slice(0, 200)));
  await p.addInitScript(() => { try { localStorage.setItem('marca.intro', '1'); } catch {} });
  if (process.env.BANDERAS) await p.addInitScript((bs) => { for (const x of bs.split(',')) window[x] = true; }, process.env.BANDERAS);
  await p.goto(URLJ); await p.waitForFunction(() => window.__T && window.__T.H, null, { timeout: 180000 });
  await p.evaluate((cl) => { const d = window.__T.H.nuevoHeroe(cl, 'Prueba'); d.nivel = 6; d.id = 'corr1'; localStorage.setItem('marca.heroes', JSON.stringify([d])); localStorage.setItem('marca.ultimo', 'corr1'); }, CLASE);
  // (sin lo pintado de corridas anteriores: cada corrida empieza como un equipo recién puesto)
  await p.evaluate(() => Promise.all(['marca_ceniza', 'marca_carrera', 'prueba_b_marca_carrera', 'prueba_b_marca_ceniza'].map((n) => new Promise((ok) => { const r = indexedDB.deleteDatabase(n); r.onsuccess = r.onerror = r.onblocked = () => ok(); }))));
  await p.reload(); await p.waitForFunction(() => window.__menuFilas && window.__menuFilas.continuar, null, { timeout: 180000 });
  const L = await p.evaluate(() => { const cv = document.getElementById('juego'), r = cv.getBoundingClientRect(), v = window.__vista(); return { k: r.width / v.W, l: r.left, t: r.top }; });
  const cc = await p.evaluate(() => window.__menuFilas.continuar); await p.touchscreen.tap(L.l + cc[0] * L.k, L.t + cc[1] * L.k);
  for (let i = 0; i < 300; i++) { await p.waitForTimeout(300); const e = await p.evaluate(() => window.__estado()); if (e === 'juego') break; if (e === 'entreacto') await p.touchscreen.tap(400, 200);
    if (e === 'menu' && i % 20 === 19) { const c2 = await p.evaluate(() => window.__menuFilas && window.__menuFilas.continuar); if (c2) await p.touchscreen.tap(L.l + c2[0] * L.k, L.t + c2[1] * L.k); } }
  // (entrar a la zona: a veces el primer __ir no llega; se reintenta y se toca si queda un entreacto)
  let enZona = false;
  for (let i = 0; i < 6 && !enZona; i++) {
    await p.evaluate((z) => { try { window.__ir(z, 'arriba'); } catch (e) { console.log('ir', e); } }, ZONA);
    for (let s = 0; s < 60 && !enZona; s++) { await p.waitForTimeout(1000); const e = await p.evaluate(() => [window.__estado(), window.__juego() && window.__juego().zona && window.__juego().zona.id]);
      if (e[0] === 'juego' && e[1] === ZONA) enZona = true; else if (e[0] === 'entreacto') await p.touchscreen.tap(400, 200); if (s === 59) console.log('sin zona todavía', JSON.stringify(e)); }
  }
  if (!enZona) { console.log('no entró a', ZONA); process.exit(1); }
  const modo = await p.evaluate(() => window.__modoAnim); if (modo !== 'b') { console.log('NO ES EL MODO B:', modo); process.exit(1); }
  await p.evaluate(() => { setInterval(() => { const j = window.__juego(); j.heroe.vida = j.heroe.vidaMax; for (const m of j.monstruos || []) { m.vida = 0; m.muerto = true; } }, 100); });
  const ox = 130, oy = 300, R = 58;
  const toque = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }] });
  // muestreo en la página: cada cuadro de requestAnimationFrame
  await p.evaluate(() => { window.__mm = []; const ids = new WeakMap(); let n = 0; const f = () => { try { const j = window.__juego(), h = j && j.heroe, v = window.__heroeVisto; let id = -1; if (v && v.q) { if (!ids.has(v.q)) ids.set(v.q, n++); id = ids.get(v.q); }
    window.__mm.push([Math.round(performance.now()), h ? h.acc : '-', window.__corridaN || 0, id, String(window.__corridaFuente || ''), String(window.__estado && window.__estado()), j && j.zona ? j.zona.id : '']); } catch (e) { window.__mmErr = String(e); } requestAnimationFrame(f); }; requestAnimationFrame(f); });
  const ANG = [-0.25, 0.75, 0.25, -0.75, 0, 0.5, 1, -0.5].map((a) => a * Math.PI);
  let seg = 0;
  // (cada tramo arranca en el mismo sitio: sin eso el héroe terminaba metido en una salida y se quedaba quieto)
  const inicio = await p.evaluate(() => { const h = window.__juego().heroe; return [h.x, h.y]; });
  const correrS = async (s) => { await p.evaluate(([x, y]) => { const h = window.__juego().heroe; h.x = x; h.y = y; }, inicio); const a = ANG[seg++ % ANG.length]; await toque('touchStart', ox, oy); await p.waitForTimeout(40);
    const n = Math.round(s / 0.25); for (let i = 0; i < n; i++) { await toque('touchMove', ox + Math.cos(a) * R + (i % 2), oy + Math.sin(a) * R); await p.waitForTimeout(250); } await toque('touchEnd'); await p.waitForTimeout(150); };
  await p.waitForTimeout(4000);
  for (let i = 0; i < 2; i++) await correrS(3);
  const tBase = await p.evaluate(() => performance.now());
  // la pieza: arma y pecho mágicos
  const tEq = await p.evaluate((cl) => { const T = window.__T, j = window.__juego(), d = j.heroe.d; for (const sl of ['arma', 'torso']) { let o = null; for (let k = 0; k < 40 && !o; k++) { try { o = T.O.crearObjeto(5, 'magico', (bb) => bb.ranura === sl && (!bb.clases || bb.clases.includes(cl))); } catch { o = null; } } if (o) { o.identificado = true; d.equipo[sl] = o; } }
    window.__recalc && window.__recalc(); return performance.now(); }, CLASE);
  const tEqPag = Date.now();
  let terminado = -1;
  while (true) { const ya = await p.evaluate((t) => (performance.now() - t) / 1000, tEq); if (ya > SEG) break; await correrS(3);
    if (terminado < 0) { const pr = await p.evaluate(() => (window.__T.P ? window.__T.P.progresoPintura : null)); if (pr === 1) terminado = await p.evaluate((t) => (performance.now() - t) / 1000, tEq); } }
  const res = await p.evaluate(([tB, tE]) => { const m = window.__mm, err = window.__mmErr; const cf = window.__carreraFina ? window.__carreraFina() : null; return { m, err, tB, tE, cf: cf ? { hechos: cf.hechos, cola: cf.cola, msMedio: cf.msMedio } : null, armado: window.__corridaArmada ? window.__corridaArmada() : null, finos: window.__finos }; }, [tBase, tEq]);
  // tramos de 5 s desde que se pone la pieza (y uno antes, el de salida)
  const tramos = [];
  const tramo = (desde, hasta, nombre) => { const xs = res.m.filter((r) => r[0] >= desde && r[0] < hasta && r[1] === 'correr' && r[2] > 0); if (!xs.length) return; const cuenta = {}; for (const r of xs) cuenta[r[2]] = (cuenta[r[2]] || 0) + 1;
    let cambios = 0, prev = -2; for (const r of xs) { if (r[3] !== prev) cambios++; prev = r[3]; }
    const seg = xs.length ? (xs[xs.length - 1][0] - xs[0][0]) / 1000 : 0; const fuentes = {}; for (const r of xs) fuentes[r[4]] = (fuentes[r[4]] || 0) + 1;
    const N = Object.keys(cuenta).map(Number); const masVisto = +Object.entries(cuenta).sort((a, b) => b[1] - a[1])[0][0];
    tramos.push({ tramo: nombre, muestras: xs.length, masVisto, min: Math.min(...N), p48: +(100 * (cuenta[48] || 0) / xs.length).toFixed(0), p24: +(100 * (cuenta[24] || 0) / xs.length).toFixed(0), p12: +(100 * ((cuenta[12] || 0)) / xs.length).toFixed(0), cambiosPorS: seg > 0 ? +(cambios / seg).toFixed(1) : 0, fps: seg > 0 ? +(xs.length / seg).toFixed(1) : 0, fuentes }); };
  tramo(res.tB - 8000, res.tB, 'salida');
  { const otros = {}; for (const r of res.m) if (r[0] >= res.tE) { const k = r[1] + '|' + r[5] + '|' + r[6]; otros[k] = (otros[k] || 0) + 1; } console.log('estados después de la pieza', JSON.stringify(otros), 'err', res.err); }
  for (let s = 0; s < SEG; s += 5) tramo(res.tE + s * 1000, res.tE + (s + 5) * 1000, s + '-' + (s + 5) + 's');
  console.log(ET, 'pintor terminó a los', terminado, 's');
  for (const t of tramos) console.log(JSON.stringify(t));
  console.log('carrera', JSON.stringify(res.cf), 'armado', JSON.stringify(res.armado));
  fs.writeFileSync(DIR + '/datos.json', JSON.stringify({ tramos, terminado, cf: res.cf }, null, 1));
  if (process.env.LAMINA) { for (const k of [2, 6, 10, 14]) { const u = await p.evaluate((kk) => window.__corridaLab && window.__corridaLab(kk, 0, 24, 3), k).catch(() => null);
    if (u) { fs.writeFileSync(DIR + '/lamina_k' + k + '.png', Buffer.from(u.split(',')[1], 'base64')); console.log('lámina', DIR + '/lamina_k' + k + '.png'); } } }
  const vid = process.env.VIDEO ? await p.video()?.path() : null;
  await c.close(); await b.close();
  if (vid) { const desde = (tEqPag - t0Pag) / 1000, dur = +(process.env.VIDEO_S || 40);
    try { execSync(`ffmpeg -y -loglevel error -ss ${desde.toFixed(2)} -i "${vid}" -t ${dur} -c:v libx264 -pix_fmt yuv420p -r 25 "${DIR}/video.mp4"`); console.log('video', DIR + '/video.mp4'); } catch (e) { console.log('sin video', String(e).slice(0, 200)); } }
})();
