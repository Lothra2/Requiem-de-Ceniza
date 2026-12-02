const { abrir } = require('./navegador.cjs');
(async () => { const { b, p } = await abrir('inspeccion.html'); await p.waitForFunction(() => window.__out, null, { timeout: 120000 });
  require('fs').writeFileSync('/tmp/requiem-pruebas/b/inspeccion.json', JSON.stringify(await p.evaluate(() => window.__out))); await b.close(); })();
