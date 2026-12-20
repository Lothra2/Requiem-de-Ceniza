// Video de la portada ilustrada con el reloj de la escena controlado (`__portadaReloj`, 25 cuadros por segundo): el
// relámpago y una urraca que se va salen a mano a mitad. Con un héroe guardado (sale Continuar) y el ratón que se pasea
// (el paralaje). Uso: node juego/herramientas/t1431_portada_video.cjs <etiqueta> [pc1080|rick|...] [segundos] [desde]
// Sale /tmp/requiem-pruebas/portada_ia/montaje/<etiqueta>_<vista>.mp4 (y los cuadros en <etiqueta>_<vista>/).
const { chromium } = require('playwright');
const fs = require('fs');
const { execSync } = require('child_process');
const etq = process.argv[2] || 'video', vista = process.argv[3] || 'pc1080', dur = Number(process.argv[4] || 10), desde = Number(process.argv[5] || 4.6);
const VISTAS = { pc: [1280, 720], pc1080: [1920, 1080], rick: [2000, 920], ancho: [2576, 1188] };
const [w, h] = VISTAS[vista];
const dir = `/tmp/requiem-pruebas/portada_ia/montaje/${etq}_${vista}`; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
(async () => {
  const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
  const c = await b.newContext({ viewport: { width: w, height: h } });
  const p = await c.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  const ban = (process.env.BANDERAS || '').split(',').filter(Boolean);
  await p.addInitScript((ban) => { localStorage.setItem('marca.intro', '1'); for (const k of ban) window[k] = true; }, ban);
  await p.goto(process.env.URL || 'http://127.0.0.1:5260/?modo=b');
  await p.waitForFunction(() => window.__estado && window.__estado() === 'menu', null, { timeout: 90000 });
  await p.waitForFunction(() => window.__T && window.__T.H, null, { timeout: 60000 });
  await p.evaluate(() => { const d = window.__T.H.nuevoHeroe('arcanista', 'Lavit'); d.nivel = 24; d.acto = 2; localStorage.setItem('marca.heroes', JSON.stringify([d])); localStorage.setItem('marca.ultimo', String(d.id)); });
  await p.reload(); await p.waitForFunction(() => window.__estado && window.__estado() === 'menu', null, { timeout: 90000 });
  await p.waitForTimeout(6000);
  const n = Math.round(dur * 25);
  for (let i = 0; i < n; i++) {
    const t = desde + i / 25;
    // el ratón se pasea despacio de un lado al otro (el paralaje de las capas)
    const u = i / n, mx = w * (0.3 + 0.4 * (0.5 - 0.5 * Math.cos(u * Math.PI * 2))), my = h * (0.45 + 0.1 * Math.sin(u * Math.PI * 2));
    await p.mouse.move(mx, my);
    await p.evaluate(([t, i, n]) => {
      window.__portadaReloj = t;
      if (i === Math.round(n * 0.3)) window.__relampagoYa = true;
      if (i === Math.round(n * 0.12)) window.__urracaYa = true;
    }, [t, i, n]);
    // dos cuadros del juego con el mismo reloj (que el dibujo alcance)
    await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    await p.screenshot({ path: `${dir}/${String(i).padStart(4, '0')}.png` });
  }
  await b.close();
  const sal = `/tmp/requiem-pruebas/portada_ia/montaje/${etq}_${vista}.mp4`;
  execSync(`ffmpeg -y -loglevel error -framerate 25 -i ${dir}/%04d.png -c:v libx264 -pix_fmt yuv420p -crf 18 ${sal}`);
  console.log('video', sal, n, 'cuadros', errs.slice(0, 3));
})();
