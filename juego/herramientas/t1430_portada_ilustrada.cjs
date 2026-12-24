// La portada ilustrada (dic 2026) en cada vista, con un héroe guardado (sale Continuar): una captura con el título ya
// encendido y el costo del fondo por cuadro (`__portadaMed`). Con BANDERAS=__portadaIlustradaVieja saca la de antes.
// Uso: node juego/herramientas/t1430_portada_ilustrada.cjs <etiqueta> [pc,pc1080,rick,ancho,ipad,movil,vertical]
// Capturas en /tmp/requiem-pruebas/portada_ia/montaje/<etiqueta>/<vista>.png; la lámina la arma t1430_lamina.py.
const { chromium } = require('playwright');
const fs = require('fs');
const etq = process.argv[2] || 'ahora';
const VISTAS = { pc: [1280, 720, false, 1], pc1080: [1920, 1080, false, 1], rick: [2000, 920, false, 1], ancho: [2576, 1188, false, 1],
  ipad: [1194, 834, true, 2], movil: [844, 390, true, 3], vertical: [390, 844, true, 3] };
const vistas = (process.argv[3] || Object.keys(VISTAS).join(',')).split(',');
const dir = `/tmp/requiem-pruebas/portada_ia/montaje/${etq}`; fs.mkdirSync(dir, { recursive: true });
const T = Number(process.env.T || 9);
(async () => {
  const out = {};
  for (const v of vistas) {
    const [w, h, tactil, dpr] = VISTAS[v];
    const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
    const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: tactil, isMobile: tactil, deviceScaleFactor: dpr });
    const p = await c.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
    const ban = (process.env.BANDERAS || '').split(',').filter(Boolean);
    await p.addInitScript((ban) => { localStorage.setItem('marca.intro', '1'); for (const k of ban) window[k] = true; }, ban);
    await p.goto(process.env.URL || 'http://127.0.0.1:5260/?modo=b');
    await p.waitForFunction(() => window.__estado && window.__estado() === 'menu', null, { timeout: 90000 });
    if (!process.env.SIN_HEROE) {
      await p.waitForFunction(() => window.__T && window.__T.H, null, { timeout: 60000 });
      await p.evaluate(() => { const d = window.__T.H.nuevoHeroe('arcanista', 'Lavit'); d.nivel = 24; d.acto = 2; localStorage.setItem('marca.heroes', JSON.stringify([d])); localStorage.setItem('marca.ultimo', String(d.id)); });
      await p.reload(); await p.waitForFunction(() => window.__estado && window.__estado() === 'menu', null, { timeout: 90000 });
    }
    await p.waitForTimeout(5000);
    // (en el teléfono parado sale "Gira el teléfono": se toca para seguir en vertical)
    if (h > w) { await p.touchscreen.tap(w / 2, h / 2); await p.waitForTimeout(800); }
    await p.evaluate(() => { window.__reiniciarPortada && window.__reiniciarPortada(); });
    await p.waitForFunction(() => (window.__portadaT ?? 0) >= 4.5, null, { timeout: 60000, polling: 50 });
    await p.evaluate(() => { window.__portadaMed = { n: 0, fondo: 0, titulo: 0, peor: 0 }; });
    await p.waitForFunction((t) => (window.__portadaT ?? 0) >= t, T, { timeout: 90000, polling: 50 });
    await p.screenshot({ path: `${dir}/${v}.png` });
    const m = await p.evaluate(() => window.__portadaMed);
    out[v] = { fondo: m && m.n ? +(m.fondo / m.n).toFixed(2) : null, titulo: m && m.n ? +(m.titulo / m.n).toFixed(2) : null, n: m && m.n, il: await p.evaluate(() => window.__portadaIlustrada || null), errores: errs.slice(0, 3) };
    console.log(v, JSON.stringify(out[v]));
    await b.close();
  }
  let prev = {}; try { prev = JSON.parse(fs.readFileSync(`${dir}/medidas.json`, 'utf8')); } catch { /* nada */ }
  fs.writeFileSync(`${dir}/medidas.json`, JSON.stringify({ ...prev, ...out }, null, 1));
})();
