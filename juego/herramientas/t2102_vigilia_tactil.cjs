// La vigilia en el teléfono y el iPad con toques de verdad (30 nov 2026): la carta apagada de una sola vida (gris, «Apagada», y
// en el grande «La Marca se apagó» en vez de Jugar: tocar ahí no entra), el nombre de la clase según el cuerpo («Cazador» con él)
// y el título bajo el nombre. Mide cada objetivo de toque de la vigilia (`__toquesMenu`): falla si alguno mide menos de 44 pt.
//   CHROMIUM=/opt/pw-browsers/chromium URL=http://127.0.0.1:5202/ node juego/herramientas/t2102_vigilia_tactil.cjs [movil|ipad]
// Capturas en /tmp/requiem-pruebas/tactil/<vista>/vigilia_*.png
const { chromium, devices } = require('playwright');
const fs = require('fs');
const VISTAS = { movil: { ...devices['iPhone 13'], viewport: { width: 844, height: 390 } }, ipad: { viewport: { width: 1024, height: 768 }, hasTouch: true, isMobile: true } };
const vista = process.argv[2] || 'movil', URL = process.env.URL || 'http://127.0.0.1:5202/', OUT = `/tmp/requiem-pruebas/tactil/${vista}`;
fs.mkdirSync(OUT, { recursive: true });
const fallas = [], ok = (c, m) => { console.log((c ? 'ok    ' : 'FALLA ') + m); if (!c) fallas.push(m); };
(async () => {
  const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
  const c = await b.newContext({ ...VISTAS[vista] }); const p = await c.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.addInitScript(() => { localStorage.setItem('marca.intro', '1'); });
  await p.goto(URL);
  for (let i = 0; i < 100; i++) { await p.waitForTimeout(500); if (await p.evaluate(() => window.__estado && window.__estado()) === 'menu') break; }
  await p.waitForFunction(() => window.__T && window.__T.H, null, { timeout: 60000 });
  await p.evaluate(() => { const H = window.__T.H, hs = [];
    const a = H.nuevoHeroe('cazadora', 'Ivar'); a.nivel = 40; a.aspecto = { genero: 'h' }; a.dificultad = 1; a.actosHechos = [1, 2, 3, 4, 5, 6, 7]; hs.push(a);
    const x = H.nuevoHeroe('monje', 'Una Vela'); x.nivel = 22; x.extremo = true; x.apagado = true; hs.push(x);
    const t = H.nuevoHeroe('templario', 'Ilse'); t.nivel = 9; t.aspecto = { genero: 'm' }; hs.push(t);
    localStorage.setItem('marca.heroes', JSON.stringify(hs)); });
  await p.reload();
  for (let i = 0; i < 100; i++) { await p.waitForTimeout(500); if (await p.evaluate(() => window.__estado && window.__estado()) === 'menu') break; }
  await p.waitForTimeout(2500);
  const fila = await p.evaluate(() => window.__menuFilas && window.__menuFilas.continuar && null);
  void fila;
  const sub = await p.evaluate(async () => { const C = await import('/src/datos/clases.ts'); return JSON.parse(localStorage.getItem('marca.heroes')).map((h) => C.nombreClaseDe(h)[0]); });
  ok(sub.join(',') === 'Cazador,Monje,Templaria', `nombres de clase según el cuerpo: ${sub.join(', ')}`);
  const L = await p.evaluate(() => { const c = document.getElementById('juego'); const r = c.getBoundingClientRect(); const v = window.__vista ? window.__vista() : { W: c.width, H: c.height }; return { k: r.width / v.W, l: r.left, t: r.top }; });
  const tap = async (x, y) => { await p.touchscreen.tap(L.l + x * L.k, L.t + y * L.k); };
  await p.waitForFunction(() => window.__menuFilas && window.__menuFilas.jugar, null, { timeout: 30000 }); await p.waitForTimeout(800);
  await p.screenshot({ path: `${OUT}/vigilia_0_portada.png` });
  const f = await p.evaluate(() => window.__menuFilas); await tap(f.jugar[0], f.jugar[1]); await p.waitForTimeout(3000);
  await p.screenshot({ path: `${OUT}/vigilia_1.png` });
  const pt = await p.evaluate(() => window.__pantalla);
  ok(pt && pt.heroe1, 'las cartas de la vigilia se pueden tocar');
  await tap(pt.heroe1[0], pt.heroe1[1]); await p.waitForTimeout(3500);
  await p.screenshot({ path: `${OUT}/vigilia_2_apagada.png` });
  const pt2 = await p.evaluate(() => window.__pantalla);
  const jugar = pt2 && (pt2.jugar || pt2.entrar);
  if (jugar) { await tap(jugar[0], jugar[1]); await p.waitForTimeout(1500); }
  ok(await p.evaluate(() => window.__estado()) === 'seleccion', `con la apagada elegida no se entra a jugar (${await p.evaluate(() => window.__estado())})`);
  const toques = await p.evaluate(() => window.__toquesMenu || {});
  const chicos = Object.entries(toques).filter(([, v]) => Math.min(v[0], v[1]) < 43.5).map(([k, v]) => `${k} ${v.join('x')}`);
  ok(!chicos.length, `toques de la vigilia de 44 pt o más (${Object.keys(toques).length}; chicos: ${chicos.join(', ') || 'ninguno'})`);
  ok(!errs.length, `sin errores (${errs.slice(0, 2).join(' | ')})`);
  await b.close();
  console.log(fallas.length ? `FALLAN ${fallas.length}` : 'todo ok'); process.exit(fallas.length ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
