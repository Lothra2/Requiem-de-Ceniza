// La vigilia con héroes propios (30 nov 2026): cuatro héroes guardados, uno de cada título y uno con aspecto propio, y uno
// viejo sin ningún campo nuevo. Mira el título junto al nombre en la ficha y en la carta, y que el grande del de aspecto propio
// salga con su cuerpo (la firma lleva el aspecto). Uso: CHROMIUM=... URL=... node juego/herramientas/t1703_vigilia_titulos.cjs [pc|movil]
const { chromium, devices } = require('playwright');
const fs = require('fs');
const VISTAS = { pc: { viewport: { width: 1280, height: 720 } }, movil: { ...devices['iPhone 13'], viewport: { width: 844, height: 390 } } };
const vista = process.argv[2] || 'pc', URL = process.env.URL || 'http://127.0.0.1:5201/', OUT = '/tmp/requiem-pruebas/heroe_propio';
fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
  const c = await b.newContext({ ...VISTAS[vista] }); const p = await c.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.addInitScript(() => { localStorage.setItem('marca.intro', '1'); });
  await p.goto(URL);
  for (let i = 0; i < 100; i++) { await p.waitForTimeout(500); if (await p.evaluate(() => window.__estado && window.__estado()) === 'menu') break; }
  await p.waitForFunction(() => window.__T && window.__T.H, null, { timeout: 60000 });
  await p.evaluate(() => { const H = window.__T.H, hs = [];
    const a = H.nuevoHeroe('arcanista', 'Ysenne'); a.nivel = 70; a.dificultad = 2; a.ciclo = 2; a.actosHechos = [1, 2, 3, 4, 5, 6, 7]; a.aspecto = { piel: 'cu_piel_oscura', pelo: 'cu_pelo_blanco', peinado: 'trenzas' }; hs.push(a);
    const t = H.nuevoHeroe('berserker', 'Hrolf'); t.nivel = 55; t.dificultad = 1; t.ciclo = 1; t.actosHechos = [1, 2, 3, 4, 5, 6, 7]; hs.push(t);
    const x = H.nuevoHeroe('monje', 'Una Vela'); x.nivel = 48; x.extremo = true; x.dificultad = 1; x.ciclo = 1; x.actosHechos = []; hs.push(x);
    const v = H.nuevoHeroe('templario', 'Viejo'); v.nivel = 12; delete v.tiposCinturon; hs.push(v);
    localStorage.setItem('marca.heroes', JSON.stringify(hs)); });
  await p.reload();
  for (let i = 0; i < 100; i++) { await p.waitForTimeout(500); if (await p.evaluate(() => window.__estado && window.__estado()) === 'menu') break; }
  await p.waitForTimeout(3000);
  const L = await p.evaluate(() => { const c = document.getElementById('juego'); const r = c.getBoundingClientRect(); const v = window.__vista ? window.__vista() : { W: c.width, H: c.height }; return { k: r.width / v.W, l: r.left, t: r.top, W: v.W, H: v.H }; });
  const tactil = vista !== 'pc';
  const tap = async (x, y) => { if (tactil) await p.touchscreen.tap(L.l + x * L.k, L.t + y * L.k); else await p.mouse.click(L.l + x * L.k, L.t + y * L.k); };
  await p.waitForFunction(() => window.__menuFilas && window.__menuFilas.jugar, null, { timeout: 30000 }); await p.waitForTimeout(1500);
  const f = await p.evaluate(() => window.__menuFilas); await tap(f.jugar[0], f.jugar[1]); await p.waitForTimeout(1000);
  const firma = await p.evaluate(() => window.__T.H.firmaVisual(JSON.parse(localStorage.getItem('marca.heroes'))[0]));
  console.log('firma del de aspecto propio:', firma);
  // el grande del primero: esperar a que salga
  for (let i = 0; i < (process.env.RAPIDO ? 8 : 120); i++) { await p.waitForTimeout(1000); const v = await p.evaluate(() => window.__vigilia && window.__vigilia()); if (v && v.hechos > 6) break; }
  await p.waitForTimeout(1500); await p.screenshot({ path: `${OUT}/t1703_${vista}_1.png` });
  const pt = await p.evaluate(() => window.__pantalla); await tap(pt.heroe1[0], pt.heroe1[1]); await p.waitForTimeout(6000); await p.screenshot({ path: `${OUT}/t1703_${vista}_2.png` });
  await tap(pt.heroe2[0], pt.heroe2[1]); await p.waitForTimeout(4000); await p.screenshot({ path: `${OUT}/t1703_${vista}_3.png` });
  console.log('errores', errs.slice(0, 3)); process.exitCode = errs.length ? 1 : 0; await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
