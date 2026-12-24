{ const pw = require('playwright'), L0 = pw.chromium.launch.bind(pw.chromium); pw.chromium.launch = async (o) => { const b = await L0(o), nc = b.newContext.bind(b); b.newContext = async (...a) => { const c = await nc(...a); await c.routeWebSocket(/.*/, () => {}); return c; }; return b; }; }
const { entrar } = require('./comun_pruebas.cjs');
(async () => { const { b, p, errs } = await entrar('pc', 'cazadora', 30, 'http://127.0.0.1:5225/?modo=b', "d.id = 'caza1';");
  p.on('console', (m) => { if (/warn|error/.test(m.type())) console.log('CONSOLA', m.text().slice(0, 200)); });
  await p.evaluate(() => window.__ir('a2_dunas')); await p.waitForTimeout(5000);
  for (let i = 0; i < 40; i++) { const r = await Promise.race([p.evaluate(() => ({ f: window.__fuenteVeraz?.ult, pr: window.__T.P.progresoPintura, t: window.__juego().t })), new Promise((r) => setTimeout(() => r('TIMEOUT'), 8000))]); console.log(i, JSON.stringify(r)); await p.waitForTimeout(3000); }
  console.log(errs.slice(0, 5)); await b.close(); })();
