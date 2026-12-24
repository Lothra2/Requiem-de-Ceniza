// El botón "Enviar informe" de Pausa (11 dic 2026): se toca de verdad, sin hoja de compartir ni portapapeles sale el recuadro,
// y el texto trae versión, cuadros por segundo, memoria y las fallas guardadas sin el nombre del héroe.
// Uso: CHROMIUM=... URL=http://127.0.0.1:5196/?modo=b node t3300_informe.cjs [pc|movil]
const { entrar } = require('./comun_pruebas.cjs');
const fs = require('fs');
(async () => {
  const vista = process.argv[2] || 'pc'; const dir = '/tmp/requiem-pruebas/informe'; fs.mkdirSync(dir, { recursive: true });
  const { b, p, L, tap, errs } = await entrar(vista, 'arcanista', 5);
  await p.evaluate(() => { localStorage.setItem('marca.fallos', JSON.stringify([{ v: 'x', m: 'falla de prueba', donde: 'prueba' }])); window.__informeSinCompartir = true; window.__informeSinCopiar = true; });
  await p.waitForTimeout(4000);
  await p.evaluate(() => { window.__ui.izq = 'menu'; });
  await p.waitForTimeout(600);
  await p.screenshot({ path: `${dir}/pausa_${vista}.png` });
  const pos = await p.evaluate(() => { const bp = window.__botonPos || {}; for (const k of Object.keys(bp)) if (/^pausa/.test(k)) { /* */ } return bp; });
  const ids = Object.keys(pos).filter((k) => /^pausa\d+$/.test(k)).sort((a, b2) => +a.slice(5) - +b2.slice(5));
  // el botón del informe es el penúltimo (antes de Guardar y salir)
  const id = ids[ids.length - 2]; const [x, y, w, h] = pos[id];
  const dpr = await p.evaluate(() => devicePixelRatio);
  const r = await p.evaluate(() => { const c = document.getElementById('juego').getBoundingClientRect(); return { l: c.left, t: c.top, k: c.width / document.getElementById('juego').width }; });
  const cx = r.l + (x + w / 2) * r.k, cy = r.t + (y + h / 2) * r.k;
  if (/movil|ipad/.test(vista)) await p.touchscreen.tap(cx, cy); else await p.mouse.click(cx, cy);
  await p.waitForTimeout(800);
  const caja = await p.evaluate(() => !!document.querySelector('textarea'));
  const txt = await p.evaluate(() => window.__informeUltimo || '');
  await p.screenshot({ path: `${dir}/caja_${vista}.png` });
  const alto = (h * r.k).toFixed(1);
  const ok = caja && /informe/.test(txt) && /cuadros por segundo/.test(txt) && /falla de prueba/.test(txt) && !/Prueba"/.test(txt);
  console.log(JSON.stringify({ vista, boton: id, altoPt: alto, caja, largo: txt.length, cabecera: txt.split('\n').slice(0, 6) }, null, 1));
  console.log(ok ? 'TODO BIEN' : 'FALLA', errs);
  await b.close();
})();
