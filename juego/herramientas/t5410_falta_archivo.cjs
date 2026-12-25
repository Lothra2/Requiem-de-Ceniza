// (25 dic 2026) Un archivo de dibujo que ya no está en el sitio (salió otra versión con el juego abierto) no puede dejar la zona sin muros: la lámina se arma sin esa pieza y el juego
// se entera (`falta_archivo`) para traer la versión nueva. Uso: node t5410_falta_archivo.cjs [pc|movil] [zona]     (sale con 1 si la zona queda sin lámina o tarda más de 25 s)
const { entrar } = require('./comun_pruebas.cjs'); const fs = require('fs'); const [VI = 'pc', zid = 'a1_cripta'] = process.argv.slice(2), DIR = '/tmp/requiem-pruebas/falta/' + VI; fs.mkdirSync(DIR, { recursive: true });
(async () => {
  const { b, p } = await entrar(VI, 'templario', 40, process.env.URL || 'http://127.0.0.1:5190/?modo=b', `d.id = 'escenario1'`); const rotas = new Set(); let n = 0;
  // se pierden tres archivos de piezas de la zona, los primeros que pida (404, como GitHub Pages cuando ya no existen)
  await p.context().route(/\/mov\/extra\/pz\/.*\.webp/, (r) => { const u = r.request().url().split('/').pop().split('?')[0]; n++; if (rotas.has(u) || (n > 6 && rotas.size < 3)) { rotas.add(u); return r.fulfill({ status: 404, body: 'Not Found', contentType: 'text/plain' }); } return r.continue(); });
  const avisos = []; p.on('console', (m) => { if (/^(ya no está|no se armó|no cargó)/.test(m.text())) avisos.push(m.text().slice(0, 140)); }); await p.evaluate(() => { window.__faltas = []; addEventListener('falta_archivo', (e) => window.__faltas.push(String(e.detail).split('/').pop())); });
  const t0 = Date.now(); await p.evaluate((z) => window.__ir(z, 'arriba'), zid).catch(() => 0);
  for (let t = 0; t < 120; t++) { await p.waitForTimeout(500); if (await p.evaluate((z) => window.__estado() === 'juego' && window.__juego()?.zona?.id === z, zid).catch(() => 0)) break; } const entro = (Date.now() - t0) / 1000; await p.waitForTimeout(4000);
  const r = await p.evaluate(() => { const L = window.__atlasVivos().map((x) => x[0]).filter((x) => x.startsWith('z~')); return { laminas: L.length, faltas: window.__faltas }; }); await p.screenshot({ path: `${DIR}/${zid}.png` });
  const sinArmar = avisos.filter((a) => a.startsWith('no se armó')); const mal = !r.laminas || sinArmar.length || !r.faltas.length || entro > 60; console.log(VI, zid, 'entró en', entro.toFixed(1), 's; archivos perdidos', [...rotas].join(' '), '; láminas armadas', r.laminas, '; avisos', r.faltas.length, '; sin armar', sinArmar.length); console.log(mal ? 'MAL' : 'OK'); await b.close(); process.exit(mal ? 1 : 0);
})();
