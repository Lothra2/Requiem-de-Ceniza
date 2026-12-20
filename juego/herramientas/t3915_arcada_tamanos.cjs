// La arcada en cada tamaño de teléfono (y el iPad): saca la pelea común con el HUD y sin él (`__labSinHud`, la misma cámara y el
// mismo cuadro) y mide lo que tapa: el % de la pantalla y el alto en pt del bloque del centro (la Marca, la reliquia y el cinturón)
// y de las casas de los orbes. Emula el área segura del iPhone acostado (59 a los lados y 21 abajo) con `__seguro`.
//   CHROMIUM=... URL="http://127.0.0.1:5262/?modo=b" node juego/herramientas/t3915_arcada_tamanos.cjs <etiqueta> [aparatos]
//   aparatos: i932 (iPhone 14/15 Pro Max y Plus, 932 x 430), i852 (15 Pro, 852 x 393), i844 (13, 844 x 390), i896 (11, 896 x 414),
//   i926 (12/13 Pro Max, 926 x 428), ipad (1024 x 768). Todos a 3x (el iPad a 2x). Capturas y medidas en /tmp/requiem-pruebas/hudmovil2/<etiqueta>/.
//   BANDERAS=__arcada2Vieja el antes. CLASE= (arcanista por omisión: la de la foto de Rick).
const { chromium, devices } = require('playwright');
const fs = require('fs');
const { PNG } = (() => { try { return require('pngjs'); } catch { return {}; } })();
const URL = process.env.URL || 'http://127.0.0.1:5262/?modo=b', ET = process.argv[2] || 'x';
const AP = { i932: [932, 430, 3, 1], i852: [852, 393, 3, 1], i844: [844, 390, 3, 1], i896: [896, 414, 2, 1], i926: [926, 428, 3, 1], ipad: [1024, 768, 2, 0] };
const LISTA = (process.argv[3] || 'i932,i852,i844,i896,i926,ipad').split(',');
const OUT = `/tmp/requiem-pruebas/hudmovil2/${ET}`; fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
  const res = {};
  for (const ap of LISTA) {
    const [w, h, dpr, notch] = AP[ap];
    const c = await b.newContext({ ...devices['iPhone 13'], viewport: { width: w, height: h }, deviceScaleFactor: dpr, hasTouch: true, isMobile: true });
    const p = await c.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
    await p.addInitScript(([notch, bs]) => { localStorage.setItem('marca.intro', '1'); if (notch) window.__seguro = { l: 59, r: 59, t: 0, b: 21 }; for (const k of bs) window[k] = true; }, [notch, (process.env.BANDERAS || '').split(',').filter(Boolean)]);
    const aMenu = async () => { for (let i = 0; i < 80; i++) { await p.waitForTimeout(500); if (await p.evaluate(() => window.__estado && window.__estado()) === 'menu') break; } };
    await p.goto(URL); await aMenu(); await p.waitForFunction(() => window.__T && window.__T.H, null, { timeout: 60000 });
    await p.evaluate((cl) => { const d = window.__T.H.nuevoHeroe(cl, 'Prueba'); d.nivel = 25; d.misiones = { m1_hambre: 3, m1_campanas: 2 }; localStorage.setItem('marca.heroes', JSON.stringify([d])); }, process.env.CLASE || 'arcanista');
    await p.reload(); await aMenu(); await p.waitForTimeout(3000);
    const L = await p.evaluate(() => { const c = document.getElementById('juego'); const r = c.getBoundingClientRect(); const v = window.__vista(); return { k: r.width / v.W, l: r.left, t: r.top, W: v.W, H: v.H }; });
    const tap = (x, y) => p.touchscreen.tap(L.l + x * L.k, L.t + y * L.k);
    { let cc = null; for (let i = 0; i < 100 && !cc; i++) { cc = await p.evaluate(() => window.__menuFilas && window.__menuFilas.continuar); if (!cc) await p.waitForTimeout(200); } await tap(cc[0], cc[1]); }
    for (let i = 0; i < 80; i++) { await p.waitForTimeout(400); const e = await p.evaluate(() => window.__estado()); if (e === 'juego') break; if (e === 'entreacto') await tap(L.W / 2, L.H / 2); if (e === 'cine') await p.keyboard.press('Escape'); }
    await p.evaluate(() => window.__ir('a1_paramo')); for (let i = 0; i < 60; i++) { await p.waitForTimeout(500); if (await p.evaluate(() => window.__estado() === 'juego' && window.__juego().zona.id === 'a1_paramo')) break; }
    await p.waitForTimeout(3500);
    await p.evaluate(() => { const j = window.__juego(), h = j.heroe; h.vida = h.vidaMax = 1e6; h.cargas = ['fuego', 'frio']; for (const m of j.monstruos) { m.dormido = true; } h.camino = null; h.objetivo = null;
      const t = ['vida', 'vida', 'mana', 'rejuv']; h.d.tiposCinturon = [...t]; h.d.cinturon = t.map((q, i) => { const o = window.__T.O ? window.__T.O.crearPocion(q, 1) : null; if (o) o.cantidad = 4 - i; return o ?? h.d.cinturon[i]; });
      window.__vidaFija = setInterval(() => { h.vida = h.vidaMax * 0.66; h.mana = (h.c.manaMax || 100) * 0.8; }, 30); });
    await p.waitForTimeout(1500);
    await p.clock.install(); await p.clock.pauseAt(new Date(Date.now() + 300)); for (let i = 0; i < 10; i++) await p.clock.runFor(40); await p.clock.runFor(5200); await p.clock.runFor(40);
    await p.screenshot({ path: `${OUT}/${ap}_hud.png` });
    const info = await p.evaluate(() => { const hh = window.__hud && window.__hud(); return { hud: hh && hh.hud, marcaAlto: window.__marcaAlto, seguro: window.__seguro || null, toques: (window.__toques || []).map((q) => ({ id: q.id, r: q.r })) }; });
    await p.evaluate(() => { window.__labSinHud = true; }); await p.clock.runFor(40);
    await p.screenshot({ path: `${OUT}/${ap}_mundo.png` });
    await p.clock.runFor(40); await p.screenshot({ path: `${OUT}/${ap}_mundo2.png` });
    fs.writeFileSync(`${OUT}/${ap}.json`, JSON.stringify({ w, h, dpr, L, ...info }, null, 1));
    res[ap] = { w, h, errs: errs.length };
    console.log(ap, w + 'x' + h, 'errores', errs.length, errs.slice(0, 2).join(' | '));
    await c.close();
  }
  await b.close();
})();
