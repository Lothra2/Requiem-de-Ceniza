// El arte pintado de las clases en la pantalla de crear (y la vigilia): una captura por clase y vista.
// Uso: CHROMIUM=... URL=http://127.0.0.1:5199/?modo=b node juego/herramientas/t2400_clases_arte.cjs <etiqueta> [pc,pc1080,movil] [crear,vigilia]
// Capturas en /tmp/requiem-pruebas/clases_arte/<etiqueta>/<vista>_*.png. `BANDERAS=__claseSinArte` el antes.
const { chromium, devices } = require('playwright');
const fs = require('fs');
const VISTAS = { pc: { viewport: { width: 1280, height: 720 } }, pc1080: { viewport: { width: 1920, height: 1080 } }, movil: { ...devices['iPhone 13'], viewport: { width: 844, height: 390 } } };
const et = process.argv[2] || 'ahora', vistas = (process.argv[3] || 'pc,pc1080,movil').split(','), partes = (process.argv[4] || 'crear,vigilia').split(',');
const URL = process.env.URL || 'http://127.0.0.1:5199/?modo=b', OUT = `/tmp/requiem-pruebas/clases_arte/${et}`;
const BAND = (process.env.BANDERAS || '').split(',').filter(Boolean);
fs.mkdirSync(OUT, { recursive: true });
const CL = ['berserker', 'templario', 'arcanista', 'cazadora', 'nigromante', 'monje', 'druida', 'alquimista'];
(async () => {
  const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
  let falla = 0;
  for (const vista of vistas) {
    const c = await b.newContext({ ...VISTAS[vista] }); const p = await c.newPage(); const errs = [];
    p.on('pageerror', (e) => errs.push(e.message));
    await p.addInitScript((band) => { localStorage.setItem('marca.intro', '1'); for (const k of band) window[k] = true; }, BAND);
    await p.goto(URL);
    for (let i = 0; i < 100; i++) { await p.waitForTimeout(500); if (await p.evaluate(() => window.__estado && window.__estado()) === 'menu') break; }
    await p.waitForTimeout(5000);
    const L = await p.evaluate(() => { const c = document.getElementById('juego'); const r = c.getBoundingClientRect(); const v = window.__vista ? window.__vista() : { W: c.width, H: c.height }; return { k: r.width / v.W, l: r.left, t: r.top, W: v.W, H: v.H }; });
    const tactil = vista === 'movil';
    const tap = async (x, y) => { if (tactil) await p.touchscreen.tap(L.l + x * L.k, L.t + y * L.k); else await p.mouse.click(L.l + x * L.k, L.t + y * L.k); await p.waitForTimeout(150); };
    const f = await p.evaluate(() => window.__menuFilas);
    if (partes.includes('crear')) {
      const fila = f.nueva || f.jugar; await tap(fila[0], fila[1]); await p.waitForTimeout(1500);
      if (await p.evaluate(() => window.__estado()) !== 'crear') { console.log(vista, 'no llegó a crear:', await p.evaluate(() => window.__estado()), JSON.stringify(f)); falla = 1; }
      else {
        for (let i = 0; i < CL.length; i++) {
          if (i) { const pc = await p.evaluate((i) => window.__placasClase && window.__placasClase[i], i); if (pc) await tap(pc[0], pc[1]); else await p.keyboard.press('ArrowRight'); }
          if (i === 2) for (const ms of [120, 200, 200]) { await p.waitForTimeout(ms); await p.screenshot({ path: `${OUT}/${vista}_crear_${i}_entra_${ms}_${Date.now() % 1000}.png` }); }
          await p.waitForTimeout(i ? 1400 : 2500); await p.screenshot({ path: `${OUT}/${vista}_crear_${i}_${CL[i]}.png` });
        }
        const arte = await p.evaluate(() => window.__claseArte || null); console.log(vista, 'arte', JSON.stringify(arte));
        const m = await p.evaluate(() => window.__aspectoMandos && window.__aspectoMandos.pest_aspecto);
        if (m) { await tap(m[0], m[1]); await p.waitForTimeout(3000); await p.screenshot({ path: `${OUT}/${vista}_crear_aspecto.png` }); }
        const toques = await p.evaluate(() => window.__toquesMenu || {});
        const chicos = Object.entries(toques).filter(([, v]) => v[0] < 44 || v[1] < 44);
        if (tactil) console.log(vista, 'toques chicos:', chicos.length ? JSON.stringify(chicos) : 'ninguno');
        const v = await p.evaluate(() => window.__menuFilas); void v;
        await p.keyboard.press('Escape'); await p.waitForTimeout(800);
      }
    }
    if (partes.includes('vigilia')) {
      await p.evaluate(() => {
        const T = window.__T, hs = [['arcanista', 'Ilsa', 12], ['berserker', 'Borgar', 30], ['cazadora', 'Neve', 5]].map(([cl, n, nv]) => { const d = T.H.nuevoHeroe(cl, n); d.nivel = nv; d.acto = 2; d.jugado = nv * 1500; d.muertes = 1; d.oro = nv * 91; return d; });
        localStorage.setItem('marca.heroes', JSON.stringify(hs)); localStorage.setItem('marca.ultimo', '0');
      });
      await p.goto(URL); for (let i = 0; i < 100; i++) { await p.waitForTimeout(500); if (await p.evaluate(() => window.__estado && window.__estado()) === 'menu') break; }
      await p.waitForTimeout(6000);
      const f2 = await p.evaluate(() => window.__menuFilas);
      const fila = f2.jugar; if (fila) { await tap(fila[0], fila[1]); await p.waitForTimeout(2500); if (await p.evaluate(() => window.__estado()) === 'menu') { await tap(fila[0], fila[1]); await p.waitForTimeout(2500); } }
      console.log(vista, 'estado vigilia', await p.evaluate(() => window.__estado()), JSON.stringify(f2), JSON.stringify(L));
      await p.waitForTimeout(6000); await p.screenshot({ path: `${OUT}/${vista}_vigilia_0.png` });
      const h1 = await p.evaluate(() => window.__pantalla && window.__pantalla.heroe1); if (h1) await tap(h1[0], h1[1]);
      await p.waitForTimeout(250); await p.screenshot({ path: `${OUT}/${vista}_vigilia_1_entra.png` });
      await p.waitForTimeout(5000); await p.screenshot({ path: `${OUT}/${vista}_vigilia_1.png` });
      console.log(vista, 'arte vigilia', JSON.stringify(await p.evaluate(() => window.__claseArte || null)));
    }
    console.log(vista, 'errores', errs.slice(0, 4)); if (errs.length) falla = 1;
    await c.close();
  }
  await b.close(); process.exitCode = falla;
})().catch((e) => { console.error(e); process.exit(1); });
