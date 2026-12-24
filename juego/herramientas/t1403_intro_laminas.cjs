// El prólogo pintado de la intro (ui/intro_laminas.ts), en el juego de verdad, la primera vez (la intro corta):
//  1. el cartel, el clic y la película empieza con la lámina 1 (cargada, a puntos enteros);
//  2. un clic (un toque en el teléfono) pasa a la lámina siguiente, Enter también; nunca salta la película;
//  3. pasadas las láminas, el clic salta la película como siempre; Esc en una lámina la salta entera;
//  4. `__introSinLaminas`: la primera toma es la del motor (el cielo).
// Uso: CHROMIUM=... URL=http://127.0.0.1:5199/?modo=b node juego/herramientas/t1403_intro_laminas.cjs [pc|pc1080|movil]
const { chromium, devices } = require('playwright');
const fs = require('fs');
const VISTAS = { pc: { viewport: { width: 1280, height: 720 } }, pc1080: { viewport: { width: 1920, height: 1080 } }, movil: { ...devices['iPhone 13'], viewport: { width: 844, height: 390 } } };
const URL = process.env.URL || 'http://127.0.0.1:5199/';
(async () => {
  const vista = process.argv[2] || 'pc', tactil = vista === 'movil';
  const DIR = `/tmp/requiem-pruebas/intro_laminas/flujo/${vista}`; fs.mkdirSync(DIR, { recursive: true });
  const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
  let fallas = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FALLA') + ' ' + m); if (!c) fallas++; };
  const pagina = async (init) => {
    const c = await b.newContext({ ...VISTAS[vista], deviceScaleFactor: tactil ? 3 : 1 }); const p = await c.newPage(); const errs = [];
    p.on('pageerror', (e) => errs.push(e.message)); if (init) await p.addInitScript(init); return { p, errs };
  };
  const estado = (p) => p.evaluate(() => window.__estado && window.__estado());
  const toma = (p) => p.evaluate(() => window.__cineToma?.id);
  const esperar = async (p, f, ms = 60000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await f()) return true; await p.waitForTimeout(150); } return false; };
  const V = VISTAS[vista].viewport;
  const tocar = async (p) => { if (tactil) await p.touchscreen.tap(V.width / 2, V.height / 2); else await p.mouse.click(V.width / 2, V.height / 2); };
  { const { p, errs } = await pagina();
    await p.goto(URL);
    ok(await esperar(p, async () => (await estado(p)) === 'intro'), 'la primera vez arranca la intro');
    await p.waitForTimeout(800); await tocar(p);
    ok(await esperar(p, async () => (await estado(p)) === 'cine', 15000), 'con el clic corre la película');
    ok(await esperar(p, async () => (await toma(p)) === 'lamina_1', 90000), 'empieza con la lámina 1');
    await p.waitForTimeout(1800);
    const lam = await p.evaluate(() => window.__laminaIntro && window.__laminaIntro());
    ok(lam && lam.cargada === 1, 'la lámina está cargada: ' + JSON.stringify(lam));
    ok(lam && lam.pw >= lam.Wd && Number.isInteger(lam.s), 'cubre el ancho a puntos enteros (escala ' + (lam && lam.s) + ')');
    await p.screenshot({ path: `${DIR}/l1.png` });
    const pista = await p.evaluate(() => window.__pistaSaltar?.s); ok(/seguir|continue/i.test(pista || ''), 'la pista dice que el clic sigue: ' + pista);
    // el clic pasa a la siguiente
    const vistas = [];
    for (const [k, quien] of [['lamina_2', 'clic'], ['lamina_4', 'clic'], ['cielo', 'Enter']]) {
      const t0 = Date.now();
      if (quien === 'Enter') await p.keyboard.press('Enter'); else await tocar(p);
      const llego = await esperar(p, async () => (await toma(p)) === k, 4000);
      ok(llego && (await estado(p)) === 'cine', `${quien} pasa a ${k} en ${((Date.now() - t0) / 1000).toFixed(1)} s, sin salir de la película`);
      vistas.push(await toma(p)); await p.waitForTimeout(1500); await p.screenshot({ path: `${DIR}/${k}.png` });
    }
    // ya en el motor: el clic salta la película como siempre
    await tocar(p);
    ok(await esperar(p, async () => (await estado(p)) !== 'cine', 6000), 'fuera de las láminas el clic salta la película: ' + (await estado(p)));
    ok(errs.length === 0, 'sin errores: ' + JSON.stringify(errs.slice(0, 3)));
  }
  if (!tactil) { const { p } = await pagina();
    await p.goto(URL); await esperar(p, async () => (await estado(p)) === 'intro'); await p.waitForTimeout(800); await tocar(p);
    await esperar(p, async () => (await toma(p)) === 'lamina_1', 90000); await p.waitForTimeout(1200);
    await p.keyboard.press('Escape');
    ok(await esperar(p, async () => (await estado(p)) === 'menu', 8000), 'Esc en una lámina salta la película entera');
  }
  { const { p } = await pagina(() => { window.__introSinLaminas = true; });
    await p.goto(URL); await esperar(p, async () => (await estado(p)) === 'intro'); await p.waitForTimeout(800); await tocar(p);
    await esperar(p, () => p.evaluate(() => !!window.__cineToma), 90000);
    ok((await toma(p)) === 'cielo', '__introSinLaminas: la primera toma es la del motor: ' + (await toma(p)));
  }
  console.log(fallas ? `FALLAS: ${fallas}` : 'todo bien'); await b.close(); process.exit(fallas ? 1 : 0);
})();
