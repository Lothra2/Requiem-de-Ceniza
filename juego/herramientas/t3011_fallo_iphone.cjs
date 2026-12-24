// Que el teléfono falle con gracia (rama movimiento, 5 dic 2026): en la vista de un iPhone, en el modo B, con un héroe con equipo:
// (1) sin importmap (Safari anterior a 16.4) el pintor del 3D no arranca, el héroe queda con lo horneado (no la silueta) y no queda
// «Forjando» para siempre; (2) un error suelto sale en el recuadro de fallos y queda en `marca.fallos`; (3) si la vez anterior la página se
// cerró de golpe (la marca `marca.viva` quedó puesta) se avisa al abrir con la última foto de la memoria; (4) en el PC no sale nada.
// Uso: CHROMIUM=... URL=http://127.0.0.1:5229/ node -r <mudo.cjs> juego/herramientas/t3011_fallo_iphone.cjs
const fs = require('fs');
const { chromium, devices } = require('playwright');
const URL = (process.env.URL || 'http://127.0.0.1:5229/') + '?modo=b', DIR = '/tmp/requiem-pruebas/iphone'; fs.mkdirSync(DIR, { recursive: true });
(async () => {
  const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
  const res = {}; let mal = 0;
  for (const vista of ['movil', 'pc']) {
    const c = await b.newContext(vista === 'pc' ? { viewport: { width: 1280, height: 720 } } : { ...devices['iPhone 13'], viewport: { width: 844, height: 390 }, deviceScaleFactor: 3 });
    const p = await c.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
    await p.addInitScript(() => { localStorage.setItem('marca.intro', '1'); HTMLScriptElement.supports = (t) => t !== 'importmap';
      if (!sessionStorage.getItem('ya')) { sessionStorage.setItem('ya', '1'); localStorage.setItem('marca.viva', JSON.stringify({ t: Date.now() - 60000, v: 'prueba' })); localStorage.setItem('marca.memoria', JSON.stringify({ t: Date.now() - 60000, atlas: 612, rel: 0, heap: 240, pintor: 1, estado: 'juego', zona: 'a5_llanuras' })); } });
    const menu = async () => { for (let i = 0; i < 160; i++) { await p.waitForTimeout(500); if (await p.evaluate(() => window.__estado && window.__estado()) === 'menu') return; } };
    await p.goto(URL); await menu(); await p.waitForTimeout(2500);
    const aviso = await p.evaluate(() => [...document.querySelectorAll('div')].map((d) => d.textContent).find((t) => /se cerró de golpe/.test(t || '')) || '');
    await p.waitForFunction(() => window.__T && window.__T.O, null, { timeout: 90000 });
    await p.evaluate(() => { const T = window.__T; const d = T.H.nuevoHeroe('templario', 'Prueba'); d.nivel = 30; d.misiones = { m1_hambre: 3, m1_campanas: 2 }; const sirve = T.O.sirveA('templario');
      for (const sl of ['cabeza', 'torso']) { let o = null; for (let k = 0; k < 12 && !o; k++) { try { o = T.O.crearObjeto(30, 'raro', (bb) => bb.ranura === sl && sirve(bb)); } catch { o = null; } } if (o) { o.identificado = true; d.equipo[sl] = o; } }
      localStorage.setItem('marca.heroes', JSON.stringify([d])); });
    await p.reload(); await menu(); await p.waitForTimeout(2000);
    const L = await p.evaluate(() => { const cv = document.getElementById('juego'), r = cv.getBoundingClientRect(), v = window.__vista(); return { k: r.width / v.W, l: r.left, t: r.top }; });
    let cc = null; for (let i = 0; i < 100 && !cc; i++) { cc = await p.evaluate(() => window.__menuFilas && window.__menuFilas.continuar); if (!cc) await p.waitForTimeout(200); }
    if (vista === 'pc') await p.mouse.click(L.l + cc[0] * L.k, L.t + cc[1] * L.k); else await p.touchscreen.tap(L.l + cc[0] * L.k, L.t + cc[1] * L.k);
    for (let i = 0; i < 200; i++) { await p.waitForTimeout(300); if (await p.evaluate(() => window.__estado()) === 'juego') break; }
    await p.waitForTimeout(12000);
    const r = await p.evaluate(() => ({ muerto: window.__pintorBMuerto || '', prog: window.__T.P.progresoPintura, firma: window.__juego().firma, fuente: window.__fuenteVeraz?.ult, ifr: !!document.querySelector('iframe[src*="pintar_b"]') }));
    await p.evaluate(() => setTimeout(() => { throw new Error('fallo de prueba t3011'); }, 0)); await p.waitForTimeout(800);
    const caja = await p.evaluate(() => [...document.querySelectorAll('div')].map((d) => d.textContent).find((t) => /fallo de prueba t3011/.test(t || '')) || '');
    const anotado = await p.evaluate(() => JSON.parse(localStorage.getItem('marca.fallos') || '[]').some((f) => /t3011/.test(f.m)));
    await p.screenshot({ path: `${DIR}/fallo_${vista}.png` });
    res[vista] = { aviso: aviso.slice(0, 160), ...r, caja: !!caja, anotado, errs: errs.filter((e) => !/t3011/.test(e)).slice(0, 3) };
    console.log(vista, JSON.stringify(res[vista]));
    if (vista === 'movil') { if (!aviso || !r.muerto || r.prog !== 1 || r.fuente === 'silueta' || r.ifr || !caja || !anotado) mal++; }
    else if (aviso || caja) mal++; // (en el PC no sale el recuadro)
    await c.close();
  }
  console.log(mal ? 'MAL ' + mal : 'bien'); await b.close(); process.exit(mal ? 1 : 0);
})();
