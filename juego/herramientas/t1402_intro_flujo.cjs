// El flujo de la intro y la llegada hechas película (ui/cine_intro.ts), de punta a punta en el juego:
//  1. sin `marca.intro`: el cartel de comenzar, el clic, la película de la intro (estado 'cine'), saltarla con Esc y el menú, con
//     `marca.intro` guardado; "Ver la intro" desde el menú la vuelve a pasar;
//  2. un héroe nuevo (sin misiones): al entrar corre la llegada, termina sola (se adelanta el reloj al final) y el juego sigue en
//     el Refugio con el héroe donde lo dejó el juego, con `vioCarta1` guardado; al volver a entrar no se repite;
//  3. `__introVieja`: la intro de antes y la carta del acto 1 (estado 'entreacto').
// Uso: CHROMIUM=... URL=http://127.0.0.1:5196/ node juego/herramientas/t1402_intro_flujo.cjs [pc|pc1080|movil]
const { chromium, devices } = require('playwright');
const VISTAS = { pc: { viewport: { width: 1280, height: 720 } }, pc1080: { viewport: { width: 1920, height: 1080 } }, movil: { ...devices['iPhone 13'], viewport: { width: 844, height: 390 } } };
const URL = process.env.URL || 'http://127.0.0.1:5190/';
(async () => {
  const vista = process.argv[2] || 'pc', tactil = vista === 'movil';
  const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
  let fallas = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FALLA') + ' ' + m); if (!c) fallas++; };
  const pagina = async (init) => {
    const c = await b.newContext({ ...VISTAS[vista], deviceScaleFactor: 1 }); const p = await c.newPage(); const errs = [];
    p.on('pageerror', (e) => errs.push(e.message)); if (init) await p.addInitScript(init); return { p, errs };
  };
  const estado = (p) => p.evaluate(() => window.__estado && window.__estado());
  const esperar = async (p, f, ms = 60000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await f()) return true; await p.waitForTimeout(250); } return false; };
  const tocar = async (p, x, y) => { if (tactil) await p.touchscreen.tap(x, y); else await p.mouse.click(x, y); };
  const V = VISTAS[vista].viewport;
  // ---- 1. la intro la primera vez
  { const { p, errs } = await pagina();
    await p.goto(URL);
    ok(await esperar(p, async () => (await estado(p)) === 'intro'), 'la primera vez arranca la intro');
    await p.waitForTimeout(800); await tocar(p, V.width / 2, V.height / 2);
    ok(await esperar(p, async () => (await estado(p)) === 'cine', 15000), 'con el clic corre la película (estado cine)');
    ok(await esperar(p, () => p.evaluate(() => window.__peliLista()), 90000), 'la película queda lista');
    await p.waitForTimeout(2500);
    const toma = await p.evaluate(() => window.__cineToma?.id); ok(!!toma, 'pinta tomas: ' + toma);
    await p.keyboard.press('Escape');
    ok(await esperar(p, async () => (await estado(p)) === 'menu', 10000), 'Esc la salta y queda el menú');
    ok((await p.evaluate(() => localStorage.getItem('marca.intro'))) === '1', 'marca.intro guardado');
    // "Ver la intro" desde el menú
    await esperar(p, () => p.evaluate(() => !!(window.__menuFilas && window.__menuFilas.intro)), 15000); await p.waitForTimeout(1500);
    const fila = await p.evaluate(() => window.__menuFilas && window.__menuFilas.intro);
    if (fila) { await tocar(p, fila[0] * (await p.evaluate(() => { const c = document.getElementById('juego'); return c.getBoundingClientRect().width / window.__vista().W; })), fila[1] * (await p.evaluate(() => { const c = document.getElementById('juego'); return c.getBoundingClientRect().width / window.__vista().W; }))); }
    ok(!!fila && await esperar(p, async () => (await estado(p)) === 'cine', 15000), 'Ver la intro la vuelve a pasar como película');
    // termina sola: se adelanta al final
    await esperar(p, () => p.evaluate(() => window.__peliLista()), 60000);
    await p.evaluate(() => window.__cineT((window.__peliEstado().dur || 83.3) - 0.8)); // (la película dura lo que duren sus tomas: el prólogo vivo la alargó)
    ok(await esperar(p, async () => (await estado(p)) === 'menu', 15000), 'al terminar vuelve al menú');
    ok(errs.length === 0, 'sin errores ' + JSON.stringify(errs.slice(0, 3)));
    await p.context().close(); }
  // ---- 2. la llegada de un héroe nuevo
  { const { p, errs } = await pagina(() => { localStorage.setItem('marca.intro', '1'); });
    await p.goto(URL); await esperar(p, async () => (await estado(p)) === 'menu');
    await p.waitForFunction(() => window.__T && window.__T.H, null, { timeout: 60000 });
    await p.evaluate(() => { const d = window.__T.H.nuevoHeroe('arcanista', 'Nueva'); localStorage.setItem('marca.heroes', JSON.stringify([d])); localStorage.setItem('marca.ultimo', String(d.id)); });
    await p.reload(); await esperar(p, async () => (await estado(p)) === 'menu'); await esperar(p, () => p.evaluate(() => !!(window.__menuFilas && window.__menuFilas.continuar)), 20000); await p.waitForTimeout(1500);
    const k = await p.evaluate(() => { const c = document.getElementById('juego'); return c.getBoundingClientRect().width / window.__vista().W; });
    const c = await p.evaluate(() => window.__menuFilas && window.__menuFilas.continuar); await tocar(p, c[0] * k, c[1] * k);
    ok(await esperar(p, async () => (await estado(p)) === 'cine', 30000), 'el héroe nuevo entra con la película de la llegada');
    ok(await esperar(p, () => p.evaluate(() => window.__peliLista()), 90000), 'la llegada queda lista');
    const antes = await p.evaluate(() => { const h = window.__juego().heroe; return [h.x, h.y, window.__juego().zona.id]; });
    await p.evaluate(() => window.__cineT(31.4));
    ok(await esperar(p, async () => (await estado(p)) === 'juego', 15000), 'termina sola y sigue el juego');
    const despues = await p.evaluate(() => { const h = window.__juego().heroe; return [h.x, h.y, window.__juego().zona.id, !!window.__juego().heroe.d.vioCarta1]; });
    ok(despues[2] === 'a1_refugio' && Math.hypot(despues[0] - antes[0], despues[1] - antes[1]) < 0.01, `el héroe sigue donde el juego lo dejó en el Refugio (${despues.slice(0, 3).map((v) => typeof v === 'number' ? v.toFixed(2) : v)})`);
    ok(despues[3], 'vioCarta1 guardado');
    const guardado = await p.evaluate(() => JSON.parse(localStorage.getItem('marca.heroes'))[0].vioCarta1);
    ok(!!guardado, 'vioCarta1 en la partida guardada');
    ok(errs.length === 0, 'sin errores ' + JSON.stringify(errs.slice(0, 3)));
    await p.context().close(); }
  // ---- 3. la de antes
  { const { p, errs } = await pagina(() => { window.__introVieja = true; });
    await p.goto(URL);
    ok(await esperar(p, async () => (await estado(p)) === 'intro'), '__introVieja: la intro de antes');
    await p.waitForTimeout(800); await tocar(p, V.width / 2, V.height / 2); await p.waitForTimeout(3000);
    ok((await estado(p)) === 'intro', '__introVieja: sigue en el estado intro (las diapositivas)');
    await p.keyboard.press('Escape'); await esperar(p, async () => (await estado(p)) === 'menu', 10000);
    await p.waitForFunction(() => window.__T && window.__T.H, null, { timeout: 60000 });
    await p.evaluate(() => { const d = window.__T.H.nuevoHeroe('monje', 'Vieja'); localStorage.setItem('marca.heroes', JSON.stringify([d])); localStorage.setItem('marca.ultimo', String(d.id)); });
    await p.reload(); await esperar(p, async () => (await estado(p)) === 'menu'); await esperar(p, () => p.evaluate(() => !!(window.__menuFilas && window.__menuFilas.continuar)), 20000); await p.waitForTimeout(1500);
    const k = await p.evaluate(() => { const c = document.getElementById('juego'); return c.getBoundingClientRect().width / window.__vista().W; });
    const c = await p.evaluate(() => window.__menuFilas && window.__menuFilas.continuar); await tocar(p, c[0] * k, c[1] * k);
    ok(await esperar(p, async () => (await estado(p)) === 'entreacto', 30000), '__introVieja: el héroe nuevo ve la carta del acto 1');
    ok(errs.length === 0, 'sin errores ' + JSON.stringify(errs.slice(0, 3)));
    await p.context().close(); }
  await b.close();
  console.log(fallas ? `${fallas} FALLAS` : 'todo bien'); process.exit(fallas ? 1 : 0);
})();
