// El prólogo vivo dentro de la película de verdad (la primera vez, con el clic del cartel), con la tarjeta por software: que las láminas sean las vivas, que
// lleven su texto y sus sonidos, y que al terminar la película se suelte la tarjeta. Uso: CHROMIUM=... URL=... node juego/herramientas/t4311_prologo_peli.cjs [pc|movil]
const { chromium, devices } = require('playwright'); const fs = require('fs');
const V = { pc: { viewport: { width: 960, height: 540 } }, movil: { ...devices['iPhone 13'], viewport: { width: 844, height: 390 } } };
(async () => {
  const vista = process.argv[2] || 'pc', DIR = `/tmp/requiem-pruebas/prologo/peli_${vista}`; fs.mkdirSync(DIR, { recursive: true }); let mal = 0; const ok = (c, m) => { console.log((c ? 'ok    ' : 'FALLA ') + m); if (!c) mal++; };
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await (await b.newContext({ ...V[vista], deviceScaleFactor: 1 })).newPage(); const err = []; p.on('pageerror', (e) => err.push(e.message));
  await p.addInitScript(() => { window.__portadaGL = true; }); await p.goto(process.env.URL || 'http://127.0.0.1:5190/?modo=b');
  const est = () => p.evaluate(() => window.__estado && window.__estado()), toma = () => p.evaluate(() => window.__cineToma?.id), esp = async (f, ms) => { const t = Date.now(); while (Date.now() - t < ms) { if (await f()) return true; await p.waitForTimeout(120); } return false; };
  ok(await esp(async () => (await est()) === 'intro', 40000), 'arranca la intro'); await p.waitForTimeout(700); if (vista === 'movil') await p.touchscreen.tap(420, 190); else await p.mouse.click(480, 270);
  ok(await esp(async () => (await toma()) === 'lamina_1', 60000), 'la primera toma es la lámina 1');
  for (const n of [1, 2, 4]) { ok(await esp(async () => (await toma()) === 'lamina_' + n, 30000), 'lámina ' + n); await p.waitForTimeout(2600); const d = await p.evaluate(() => ({ l: window.__laminaIntro?.(), v: window.__laminaViva })); ok(d.l?.viva === 1 && d.v?.n === n, 'es la viva: ' + JSON.stringify(d.v)); await p.screenshot({ path: `${DIR}/l${n}.png` }); }
  await p.keyboard.press('Escape'); ok(await esp(async () => (await est()) === 'menu', 9000), 'Esc sale al menú'); await p.waitForTimeout(400);
  ok(await p.evaluate(async () => { const m = await import('/src/ui/lamina_viva.ts'); return m.vivasListas() === true; }), 'se soltó la tarjeta del prólogo'); console.log('sonidos', JSON.stringify(await p.evaluate(() => (window.__cineSonados || []).slice(0, 24))));
  ok(!err.length, 'sin errores ' + JSON.stringify(err.slice(0, 3))); console.log(mal ? 'FALLAS ' + mal : 'todo bien'); await b.close(); process.exit(mal ? 1 : 0);
})();
