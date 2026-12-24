// Memoria en el iPhone (rama movimiento, 5 dic 2026): el juego en la vista de un iPhone 13 acostado (844 x 390, táctil, DPR 3) en el
// modo B (o el actual), con la memoria medida por partes: atlas decodificados (`memoriaAtlas`), relieves, lienzos vivos (cantidad y MB,
// también los del pintor del 3D en su iframe), ImageBitmap vivos, pila de JS y RSS de los procesos de Chromium (render y GPU).
// Recorre zonas peleando, cambia el equipo (el pintor del 3D pinta) y, con LARGA=s, sigue jugando ese rato cambiando de zona.
// Uso: CHROMIUM=... URL=http://127.0.0.1:5229/ node -r <mudo.cjs> juego/herramientas/t3010_memoria_iphone.cjs <etiqueta> [b|actual]
//   ZONAS=a1_paramo,a1_cata1,...  EQUIPO=s (segundos mirando al pintor después de cambiar el equipo, 0 sin cambio)  LARGA=s
//   IPHONE_GPU=1 (finge una tarjeta de verdad, como el iPhone: la luz avanzada se enciende y bajan los relieves)  BANDERAS=__x,__y
//   PC=1 (la vista de PC, para comparar)  CLASE=templario
// Salida: /tmp/requiem-pruebas/iphone/<etiqueta>.json (la curva) y un resumen por consola.
const fs = require('fs');
const { chromium, devices } = require('playwright');
const et = process.argv[2] || 'x', modo = process.argv[3] || 'b';
const URL0 = process.env.URL || 'http://127.0.0.1:5229/', URL = URL0 + '?modo=' + modo;
const ZONAS = (process.env.ZONAS || 'a1_paramo,a1_cata1,a2_dunas,a3_selva,a5_llanuras').split(',').filter(Boolean);
const EQUIPO = +(process.env.EQUIPO ?? 150), LARGA = +(process.env.LARGA || 0), CLASE = process.env.CLASE || 'templario';
const DIR = '/tmp/requiem-pruebas/iphone'; fs.mkdirSync(DIR, { recursive: true });

// procesos de Chromium: RSS del render y de la GPU (lo que en el iPhone sería el proceso WebContent)
const leer = (f) => { try { return fs.readFileSync(f, 'utf8'); } catch { return ''; } };
const pids = () => fs.readdirSync('/proc').filter((x) => /^\d+$/.test(x)).map(Number);
const ppid = (p) => +((leer(`/proc/${p}/status`).match(/PPid:\s+(\d+)/) || [])[1] || 0);
const rss = (p) => +((leer(`/proc/${p}/status`).match(/VmRSS:\s+(\d+)/) || [])[1] || 0) / 1024;
const tipo = (p) => { const c = leer(`/proc/${p}/cmdline`); const m = c.match(/--type=([\w-]+)/); return m ? m[1] : (c.includes('chrom') ? 'browser' : ''); };
function arbol(raiz) { const todos = pids(), hijos = new Map(); for (const p of todos) { const q = ppid(p); if (!hijos.has(q)) hijos.set(q, []); hijos.get(q).push(p); } const out = []; const ir = (p) => { out.push(p); for (const h of hijos.get(p) || []) ir(h); }; ir(raiz); return out; }
let raiz = 0;
function procesos() { const o = { render: 0, gpu: 0, otros: 0 }; for (const p of arbol(raiz)) { const t = tipo(p), r = rss(p); if (t === 'renderer') o.render += r; else if (t === 'gpu-process') o.gpu += r; else o.otros += r; } for (const k in o) o[k] = Math.round(o[k]); return o; }

(async () => {
  const antes = new Set(pids());
  const b = await chromium.launch({ ...(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}), args: ['--enable-precise-memory-info', '--js-flags=--expose-gc', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  { const nuevos = pids().filter((q) => !antes.has(q)), ns = new Set(nuevos); raiz = nuevos.filter((q) => !ns.has(ppid(q))).sort((a, b) => a - b)[0]; }
  const vista = process.env.PC ? { viewport: { width: 1280, height: 720 } } : { ...devices['iPhone 13'], viewport: { width: 844, height: 390 }, deviceScaleFactor: 3 };
  const c = await b.newContext(vista);
  const p = await c.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text().slice(0, 200)); });
  await p.addInitScript(() => { try { localStorage.setItem('marca.intro', '1'); } catch { /* nada */ } });
  // en todos los marcos (el iframe del pintor también): cuántos lienzos y ImageBitmap siguen vivos
  await p.addInitScript(() => {
    const vivos = [], bms = [];
    const ce = Document.prototype.createElement;
    Document.prototype.createElement = function (t, ...a) { const e = ce.call(this, t, ...a); if (String(t).toLowerCase() === 'canvas') vivos.push(new WeakRef(e)); return e; };
    if (window.OffscreenCanvas) { const O = window.OffscreenCanvas; const N = function (w, h) { const o = new O(w, h); vivos.push(new WeakRef(o)); return o; }; N.prototype = O.prototype; window.OffscreenCanvas = N; }
    if (window.createImageBitmap) { const cib = window.createImageBitmap; window.createImageBitmap = function (...a) { return cib.apply(this, a).then((bm) => { bms.push(new WeakRef(bm)); return bm; }); }; }
    window.__lienzosVivos = () => { let n = 0, px = 0, gl = 0, max = 0; for (let i = vivos.length - 1; i >= 0; i--) { const e = vivos[i].deref(); if (!e) { vivos.splice(i, 1); continue; } const a = e.width * e.height; if (a > 0) { n++; px += a; if (a > max) max = a; } } let bn = 0, bpx = 0; for (let i = bms.length - 1; i >= 0; i--) { const e = bms[i].deref(); if (!e) { bms.splice(i, 1); continue; } const a = e.width * e.height; if (a > 0) { bn++; bpx += a; } } const tam = {}; for (const r of vivos) { const e = r.deref(); if (e && e.width * e.height > 40000) { const k = e.width + 'x' + e.height; tam[k] = (tam[k] || 0) + 1; } } const top = Object.entries(tam).sort((a, b) => b[1] * eval(b[0].replace('x', '*')) - a[1] * eval(a[0].replace('x', '*'))).slice(0, 6).map(([k, v]) => k + ':' + v).join(' '); return { n, mb: +(px * 4 / 1e6).toFixed(1), maxPx: max, bn, bmb: +(bpx * 4 / 1e6).toFixed(1), top }; };
  });
  if (process.env.IPHONE_GPU) await p.addInitScript(() => {
    const gc = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (t, o) { if (t === 'webgl2' && o && o.failIfMajorPerformanceCaveat) { o = { ...o }; delete o.failIfMajorPerformanceCaveat; } return gc.call(this, t, o); };
    for (const P of [window.WebGL2RenderingContext, window.WebGLRenderingContext]) if (P) { const gp = P.prototype.getParameter; P.prototype.getParameter = function (q) { if (q === 0x9246 || q === 0x1F01) return 'Apple GPU'; return gp.call(this, q); }; }
  });
  if (process.env.BANDERAS) await p.addInitScript((bs) => { for (const k of bs) { const [n, v] = k.split('='); window[n] = v === undefined ? true : isNaN(+v) ? v : +v; } }, process.env.BANDERAS.split(',').filter(Boolean));
  const cdp = await c.newCDPSession(p); await cdp.send('Performance.enable');
  const menu = async () => { for (let i = 0; i < 160; i++) { await p.waitForTimeout(500); if (await p.evaluate(() => window.__estado && window.__estado()).catch(() => '') === 'menu') return; } };
  const t0 = Date.now();
  const curva = []; let pico = { rss: 0 }, fase = 'inicio';
  const medirPagina = () => p.evaluate(() => { const ifr = document.querySelector('iframe[src*="pintar_b"]'); const wi = ifr && ifr.contentWindow; const li = window.__lienzosVivos(), lf = wi && wi.__lienzosVivos ? wi.__lienzosVivos() : null; const pm = performance.memory || {};
    return { atlas: Math.round(window.__memoriaAtlas ? window.__memoriaAtlas() : 0), rel: Math.round(window.__memoriaRel ? window.__memoriaRel() : -1), lienzos: li, ifr: lf ? { ...lf, vive: true } : (ifr ? { vive: true } : null), heap: Math.round((pm.usedJSHeapSize || 0) / 1e6), heapTot: Math.round((pm.totalJSHeapSize || 0) / 1e6),
      prog: window.__T && window.__T.P ? +window.__T.P.progresoPintura.toFixed(3) : null, zona: window.__juego && window.__juego() ? window.__juego().zona.id : '', est: window.__estado ? window.__estado() : '', cv: (() => { const c = document.getElementById('juego'); return c.width + 'x' + c.height; })(), extra: { suelto: window.__pintorBSuelto || 0, muerto: window.__pintorBMuerto || '', vacios: (window.__lienzosVivos().top.match(/300x150:(\d+)/) || [])[1] || 0 } }; }).catch(() => null);
  const muestra = async (gc) => { if (gc) { try { await cdp.send('HeapProfiler.collectGarbage'); } catch { /* nada */ } await p.waitForTimeout(150); } const m = await medirPagina(); const pr = procesos(); const r = { t: Math.round((Date.now() - t0) / 1000), fase, ...pr, ...(m || {}) }; curva.push(r); if (pr.render + pr.gpu > (pico.rss || 0)) pico = { rss: pr.render + pr.gpu, ...r }; return r; };
  let corre = true; (async () => { while (corre) { await muestra(false).catch(() => {}); await p.waitForTimeout(1000).catch(() => {}); } })();
  fase = 'portada';
  await p.goto(URL); await menu();
  await p.waitForFunction(() => window.__T && window.__T.H, null, { timeout: 90000 });
  await p.evaluate((cl) => { const d = window.__T.H.nuevoHeroe(cl, 'Prueba'); d.nivel = 30; d.fue = d.des = d.ene = d.vit = 400; d.misiones = { m1_hambre: 3, m1_campanas: 2 }; d.id = 'iphone1'; localStorage.setItem('marca.heroes', JSON.stringify([d])); }, CLASE);
  await p.reload(); await menu(); await p.waitForTimeout(2500);
  const L = await p.evaluate(() => { const cv = document.getElementById('juego'), r = cv.getBoundingClientRect(), v = window.__vista(); return { k: r.width / v.W, l: r.left, t: r.top, W: v.W, H: v.H, cw: cv.width, ch: cv.height }; });
  const tap = async (x, y) => { if (process.env.PC) await p.mouse.click(L.l + x * L.k, L.t + y * L.k); else await p.touchscreen.tap(L.l + x * L.k, L.t + y * L.k); };
  { let cc = null; for (let i = 0; i < 100 && !cc; i++) { cc = await p.evaluate(() => window.__menuFilas && window.__menuFilas.continuar); if (!cc) await p.waitForTimeout(200); } await tap(cc[0], cc[1]); }
  for (let i = 0; i < 200; i++) { await p.waitForTimeout(300); const e = await p.evaluate(() => window.__estado()); if (e === 'juego') break; if (e === 'entreacto') await tap(L.W / 2, L.H / 2); }
  fase = 'pueblo';
  await p.evaluate(() => { setInterval(() => { const j = window.__juego && window.__juego(); if (j && j.heroe) { j.heroe.vida = j.heroe.vidaMax; j.heroe.muerto = false; } }, 50); });

  const fmt = (r) => `t${r.t} ${r.fase} ${r.zona} atlas ${r.atlas} rel ${r.rel} lienzos ${r.lienzos?.n}/${r.lienzos?.mb}MB bm ${r.lienzos?.bn}/${r.lienzos?.bmb}MB ifr ${r.ifr ? (r.ifr.n ?? '?') + '/' + (r.ifr.mb ?? '?') + 'MB' : '-'} heap ${r.heap} | render ${r.render} gpu ${r.gpu} prog ${r.prog}`;
  const pelear = async () => p.evaluate((PREF) => { const j = window.__juego(), z = j.zona, h = j.heroe; const cc = {}; for (const m of j.monstruos) if (m.camp != null && !m.dueno && !m.muerto) cc[m.camp] = (cc[m.camp] || 0) + 1 + (PREF && m.def && m.def.sprite === PREF ? 100 : 0); const k = Object.entries(cc).sort((a, b) => b[1] - a[1])[0]; if (!k) return 0; const m0 = j.monstruos.find((m) => m.camp === +k[0]); h.x = m0.x + 2.5; h.y = m0.y + 0.5; h.camino = null; return k[1] + (PREF ? ' ' + j.monstruos.filter((m) => m.def && m.def.sprite === PREF && !m.muerto).length + ' ' + PREF : ''); }, process.env.PELEA || '');
  const irA = async (z) => { fase = 'carga ' + z; await p.evaluate((z) => window.__ir(z, 'arriba'), z); await p.waitForFunction((z) => window.__estado() === 'juego' && window.__juego().zona.id === z, z, { timeout: 120000 }).catch(() => {}); };
  console.log(fmt(await muestra(true)));
  for (const z of ZONAS) {
    await irA(z); fase = 'entrar'; await p.waitForTimeout(3000); console.log(fmt(await muestra(true))); if (process.env.DUMP) { const v = await p.evaluate(() => window.__atlasVivos ? window.__atlasVivos() : []); const g = {}; for (const [n, mb] of v) { const k = n.replace(/_\d+$/, '').replace(/^(\w)_([a-z]+_?[a-z]*).*/, '$1_$2'); g[k] = (g[k] || 0) + mb; } console.log('  atlas por grupo:', Object.entries(g).sort((a, b) => b[1] - a[1]).slice(0, 25).map(([k, m]) => k + ' ' + Math.round(m)).join(', ')); console.log('  mayores:', v.slice(0, 20).map((x) => x.join(':')).join(' ')); }
    fase = 'pelea'; const n = await pelear(); for (let s2 = 0; s2 < +(process.env.PELEA_S || 8); s2 += 4) { await p.waitForTimeout(4000); if (process.env.PELEA) await pelear(); } const r = await muestra(true); console.log(fmt(r), '(campamento ' + n + ')');
  }
  if (EQUIPO > 0) {
    fase = 'equipo';
    await p.evaluate((cl) => { const T = window.__T, j = window.__juego(), d = j.heroe.d; const r0 = Math.random; Math.random = ((s) => () => (s = (s * 16807) % 2147483647) / 2147483647)(977); const sirve = T.O.sirveA(cl);
      for (const sl of ['cabeza', 'torso', 'arma']) { let o = null; for (let k = 0; k < 8 && !o; k++) { try { o = T.O.crearObjeto(30, 'raro', (bb) => bb.ranura === sl && sirve(bb)); } catch { o = null; } } if (o) { o.identificado = true; o.durab = o.durabMax; d.equipo[sl] = o; } }
      Math.random = r0; T.H.recalc ? T.H.recalc(j) : null; }, CLASE);
    const te = Date.now();
    while ((Date.now() - te) / 1000 < EQUIPO) { await p.waitForTimeout(10000); const r = await muestra(true); console.log(fmt(r)); if (r.prog === 1 && (Date.now() - te) > 20000) break; }
  }
  if (LARGA > 0) {
    const tl = Date.now(); let i = 0;
    while ((Date.now() - tl) / 1000 < LARGA) { const z = ZONAS[i++ % ZONAS.length]; await irA(z); fase = 'larga'; await p.waitForTimeout(2000); await pelear(); for (let s = 0; s < 5; s++) { await p.waitForTimeout(10000); } console.log(fmt(await muestra(true))); }
  }
  corre = false; await p.waitForTimeout(1200);
  const fin = await muestra(true); console.log('fin', fmt(fin));
  const max = (k) => Math.max(...curva.map((r) => r[k] || 0));
  const resumen = { et, modo, lienzo: L.cw + 'x' + L.ch, pico: { rss: pico.rss, t: pico.t, fase: pico.fase, zona: pico.zona }, max: { atlas: max('atlas'), rel: max('rel'), heap: max('heap'), render: max('render'), gpu: max('gpu'), lienzosMB: Math.max(...curva.map((r) => r.lienzos?.mb || 0)), ifrMB: Math.max(...curva.map((r) => r.ifr?.mb || 0)), bmMB: Math.max(...curva.map((r) => r.lienzos?.bmb || 0)) }, fin, errs: errs.slice(0, 8) };
  console.log(JSON.stringify(resumen, null, 1));
  fs.writeFileSync(`${DIR}/${et}.json`, JSON.stringify({ resumen, curva }, null, 0));
  await b.close();
})();
