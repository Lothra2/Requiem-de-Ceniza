// (Aun-Saar en vivo, 24 dic 2026) Saca las piezas 3D de Aun-Saar para el juego: `NODE_PATH=$(npm root -g) node juego/herramientas/b3d/exportar_vivo.cjs [salida]`.
// Deja aun.json (materiales, huesos, pivotes, por dónde sale el fuego) y aun.bin (vértices de 16 bytes e índices de 4). Ver vivo_aun.js.
const fs = require('fs'), path = require('path'), { abrir } = require('./navegador.cjs');
(async () => {
  const D = JSON.parse(fs.readFileSync(path.join(__dirname, 'datos_b.json'), 'utf8')), S = JSON.parse(fs.readFileSync(path.join(__dirname, 'disenos_b.json'), 'utf8')), M = JSON.parse(fs.readFileSync(path.join(__dirname, 'materiales.json'), 'utf8'));
  const sal = process.argv[2] || path.join(__dirname, '../../public_prueba/mov/vivo'); fs.mkdirSync(sal, { recursive: true });
  const d = D.monstruos.jefe_aun_saar, { cuerpo, ...eq } = S.monstruos.jefe_aun_saar, def = { ...d, cuerpo: { ...(d.cuerpo || {}), ...(cuerpo || {}) }, equipo: { ...(d.equipo || {}), ...eq } }, t0 = Date.now();
  const { b, p } = await abrir('pintar_b.html'); await p.waitForFunction(() => window.__listo, null, { timeout: 180000 }); await p.evaluate((m) => window.__preparar(m), M); await p.evaluate(() => window.__cargarJefes()); p.setDefaultTimeout(600000);
  const r = await p.evaluate(async (def) => { const { exportarAun } = await import('./vivo_aun.js'); try { return exportarAun(window.__taller, window.__escultor, def); } catch (e) { return { error: e.stack || String(e) }; } }, def);
  await b.close(); if (r.error) { console.log('FALLO', r.error); process.exit(1); }
  const js = JSON.stringify(r.cab), bin = Buffer.from(r.b64, 'base64'); fs.writeFileSync(path.join(sal, 'aun.json'), js); fs.writeFileSync(path.join(sal, 'aun.bin'), bin);
  console.log('listo', ((Date.now() - t0) / 1000).toFixed(0) + ' s', 'json', (js.length / 1024).toFixed(0) + ' KB', 'bin', (bin.length / 1024).toFixed(0) + ' KB', JSON.stringify(r.medidas), 'focos', r.cab.focos.cuerpo.length, r.cab.focos.corona.length);
})();
