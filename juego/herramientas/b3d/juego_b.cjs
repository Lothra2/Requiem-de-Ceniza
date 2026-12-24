// juego_b.cjs [clase] [zona]: entra al juego de desarrollo (URL=, por omisión el servidor en 5196) con ?modo=b, sirve la capa de mov/b desde
// public_prueba con page.route y saca capturas del héroe quieto, caminando y pegando, y de los monstruos cerca.
const fs = require('fs'), path = require('path');
process.env.URL = process.env.URL || 'http://127.0.0.1:5196/?modo=b';
const { entrar } = require('../comun_pruebas.cjs');
const { chromium } = require('playwright');
const SAL = '/tmp/requiem-pruebas/b/juego'; fs.mkdirSync(SAL, { recursive: true });
const MOV = path.join(__dirname, '../../public_prueba/mov');
const orig = chromium.launch.bind(chromium);
chromium.launch = async (o) => { const b = await orig(o); const nc = b.newContext.bind(b); b.newContext = async (x) => { const c = await nc(x); await c.route('**/mov/**', (r) => { const u = new URL(r.request().url()).pathname; const f = path.join(MOV, u.slice(u.indexOf('/mov/') + 5)); if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: '' }); r.fulfill({ status: 200, body: fs.readFileSync(f), headers: { 'content-type': f.endsWith('.json') ? 'application/json' : 'image/webp' } }); }); return c; }; return b; };
(async () => {
  const clase = process.argv[2] || 'templario', zona = process.argv[3] || 'a1_paramo';
  const { b, p, errs } = await entrar('pc', clase, 5);
  console.log('capa', JSON.stringify(await p.evaluate(() => globalThis.__capaModo)));
  await p.evaluate((z) => window.__ir && window.__ir(z), zona); await p.waitForTimeout(6000);
  await p.screenshot({ path: `${SAL}/${clase}_quieto.png` });
  await p.keyboard.down('Shift'); await p.mouse.move(800, 300); await p.mouse.down(); await p.waitForTimeout(700); await p.screenshot({ path: `${SAL}/${clase}_camina.png` }); await p.mouse.up(); await p.keyboard.up('Shift');
  await p.waitForTimeout(500);
  console.log('errores', errs.filter((e) => !/favicon/.test(e)).slice(0, 8));
  await b.close();
})();
