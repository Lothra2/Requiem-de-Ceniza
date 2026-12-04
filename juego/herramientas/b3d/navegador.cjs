// Abre Chromium con WebGL por software y sirve las páginas de b3d sin servidor: http://b3d.local/<archivo> sale de esta
// carpeta, /node_modules/ y los .glb de /home/user/b3d_base (three y los modelos de Quaternius, CC0).
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const BASE = process.env.B3D_BASE || '/home/user/b3d_base';
const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.glb': 'model/gltf-binary', '.png': 'image/png' };
async function abrir(pagina, q = '') {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage();
  if (process.env.COLOR_VIEJO === '1') await p.addInitScript(() => { window.__colorViejo = true; }); // (color) la pasada de color de antes
  if (process.env.BANDERAS) await p.addInitScript((bs) => { for (const x of bs.split(',')) { if (!x) continue; const [k, v] = x.split('='); window[k] = v === undefined ? true : isNaN(+v) ? v : +v; } }, process.env.BANDERAS); // (B9) banderas de la página para volver a lo de antes
  p.on('pageerror', (e) => console.log('ERR', e.message));
  p.on('console', (m) => { if (m.type() === "error" && !/GPU stall/.test(m.text())) console.log('CON', m.text()); });
  await p.route('http://b3d.local/**', async (r) => {
    const u = new URL(r.request().url()).pathname;
    let f = u.startsWith('/node_modules/') || u.endsWith('.glb') ? path.join(BASE, u) : path.join(__dirname, u);
    if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: 'no' });
    r.fulfill({ status: 200, body: fs.readFileSync(f), headers: { 'content-type': TIPOS[path.extname(f)] || 'application/octet-stream' } });
  });
  await p.goto('http://b3d.local/' + pagina + q);
  return { b, p };
}
module.exports = { abrir };
