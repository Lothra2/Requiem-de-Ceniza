// Arranque común de las pruebas: un héroe guardado y adentro del juego. Devuelve { b, p, L, tap, errs }.
const { chromium, devices } = require('playwright');
const VISTAS = { pc: { viewport: { width: 1280, height: 720 } }, pc1080: { viewport: { width: 1920, height: 1080 } }, ipad: { viewport: { width: 1024, height: 768 }, hasTouch: true, isMobile: true }, ipad11: { viewport: { width: 1180, height: 820 }, hasTouch: true, isMobile: true }, movil: { ...devices['iPhone 13'], viewport: { width: 844, height: 390 } } };
async function entrar(vista, clase, nivel, URL = process.env.URL || 'http://127.0.0.1:5190/', ajustes = '') {
  // (GPU=1: el lienzo acelerado por SwiftShader en el proceso de la GPU, como t890: el JS por cuadro se parece al de un aparato con tarjeta)
  const args = process.env.GPU ? ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-gpu-rasterization', '--enable-accelerated-2d-canvas'] : [];
  // (GPU=2, 25 dic 2026: la única que pone los lienzos 2D en la tarjeta de verdad, con una tarjeta simulada en el procesador (Mesa llvmpipe por EGL). Con GPU=1 el lienzo sigue en la memoria del
  //  procesador (`chrome://gpu`: «Canvas: Software only») y no se ve lo que traba un PC: leer un pedacito de un atlas que vive en la tarjeta. Sumar BANDERAS=__atlasLienzo, como en un PC)
  const real = process.env.GPU === '2'; if (real) args.splice(0, args.length, '--use-gl=angle', '--use-angle=gl-egl', '--ignore-gpu-blocklist', '--enable-gpu-rasterization', '--enable-accelerated-2d-canvas');
  const b = await chromium.launch({ ...(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}), args, ...(real ? { env: { ...process.env, LIBGL_ALWAYS_SOFTWARE: '1', GALLIUM_DRIVER: 'llvmpipe' } } : {}) }); const c = await b.newContext({ ...VISTAS[vista], deviceScaleFactor: +(process.env.DPR || 1) });
  const p = await c.newPage(); const errs = []; c.on('response', (r) => { if (r.status() >= 400) errs.push('HTTP ' + r.status() + ' ' + r.url()); }); p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await p.addInitScript(() => { localStorage.setItem('marca.intro', '1'); });
  if (process.env.BANDERAS) await p.addInitScript((bs) => { for (const k of bs) window[k] = true; }, process.env.BANDERAS.split(',').filter(Boolean)); // (BANDERAS=__x,__y desde el arranque)
  if (process.env.INIT) await p.addInitScript({ path: process.env.INIT }); // (INIT=archivo.js: un guion que corre antes que la página)
  // (VISTA_MUNDO=0, 1 o 2: Lejos, Cerca o Muy cerca. En el modo B el PC arranca en Cerca, a doble tamaño)
  if (process.env.VISTA_MUNDO) await p.addInitScript((v) => { try { const o = JSON.parse(localStorage.getItem('marca.opciones') || '{}'); o.vista = v; localStorage.setItem('marca.opciones', JSON.stringify(o)); } catch { } }, +process.env.VISTA_MUNDO);
  if (process.env.HUD === '0') await p.addInitScript(() => { window.__hudNuevo = false; }); // HUD=0: la barra de siempre (el Rosetón es el de por omisión)
  if (process.env.HUD === 'forjado') await p.addInitScript(() => { window.__hudRosetonViejo = true; }); // HUD=forjado: el forjado del 20 nov
  const aMenu = async () => { for (let i = 0; i < 80; i++) { await p.waitForTimeout(500); if (await p.evaluate(() => window.__estado && window.__estado()) === 'menu') break; } };
  await p.goto(URL); await aMenu();
  await p.waitForFunction(() => window.__T && window.__T.H, null, { timeout: 60000 });
  await p.evaluate(([clase, nivel, ajustes]) => { const d = window.__T.H.nuevoHeroe(clase, 'Prueba'); d.nivel = nivel; d.misiones = { m1_hambre: 3, m1_campanas: 2 }; if (ajustes) new Function('d', ajustes)(d); localStorage.setItem('marca.heroes', JSON.stringify([d])); }, [clase, nivel, ajustes]);
  await p.reload(); await aMenu(); await p.waitForTimeout(4800);
  const L = await p.evaluate(() => { const c = document.getElementById('juego'); const r = c.getBoundingClientRect(); const v = window.__vista ? window.__vista() : { W: c.width, H: c.height }; return { k: r.width / v.W, l: r.left, t: r.top, W: v.W, H: v.H }; });
  const tactil = !/^pc/.test(vista);
  const tap = async (x, y) => { if (tactil) await p.touchscreen.tap(L.l + x * L.k, L.t + y * L.k); else await p.mouse.click(L.l + x * L.k, L.t + y * L.k); };
  // el menú de la portada: Continuar entra directo con el héroe guardado
  { let c = null; for (let i = 0; i < 100 && !c; i++) { c = await p.evaluate(() => window.__menuFilas && window.__menuFilas.continuar); if (!c) await p.waitForTimeout(200); } await tap(c[0], c[1]); }
  for (let i = 0; i < 80; i++) { await p.waitForTimeout(400); const e = await p.evaluate(() => window.__estado()); if (e === 'juego') break; if (e === 'entreacto') await tap(L.W / 2, L.H / 2); if (e === 'cine') await p.keyboard.press('Escape'); if (e === 'menu' && i % 10 === 9) { const c = await p.evaluate(() => window.__menuFilas && window.__menuFilas.continuar); if (c) await tap(c[0], c[1]); } }
  return { b, p, L, tap, errs, tactil };
}
module.exports = { entrar };
