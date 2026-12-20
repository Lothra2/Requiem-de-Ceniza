// Verifica la partida repuesta (t3950): en una página limpia la mete con Traer (el mismo panel de Opciones, Partida, Traer:
// pegar el código y "Cargar esta partida"), entra con cada héroe, mira nivel, acto, equipo, armas vivas, Thor y el Ceniciento,
// pelea en los Picos, guarda y recarga. Con OTROS=1 la página ya tiene dos héroes guardados: prueba que Traer los reemplaza y
// que el código sumado con t3952 deja los cuatro.
//   CHROMIUM=/opt/pw-browsers/chromium URL=http://127.0.0.1:5263/ node juego/herramientas/t3951_verificar_reponer.cjs [movil|pc] [codigo.txt]
const { chromium, devices } = require('playwright');
const fs = require('fs');
const { leer, escribir, sumar } = require('./t3952_sumar_partida.cjs');
const URL0 = (process.env.URL || 'http://127.0.0.1:5263/').replace(/\/?$/, '/') + '?modo=b';
const vista = process.argv[2] || 'movil', SAL = `/tmp/requiem-pruebas/reponer/${vista}${process.env.OTROS ? '_otros' : ''}`;
const ARCH = process.argv[3] || '/tmp/requiem-pruebas/reponer/partida.txt';
fs.mkdirSync(SAL, { recursive: true });
const VISTAS = { pc: { viewport: { width: 1280, height: 720 } }, movil: { ...devices['iPhone 14 Pro Max'], viewport: { width: 932, height: 430 }, hasTouch: true, isMobile: true } };

(async () => {
  const b = await chromium.launch({ ...(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}) });
  const c = await b.newContext({ ...VISTAS[vista], deviceScaleFactor: 1 });
  const p = await c.newPage(); const errs = [], R = {};
  p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  const tactil = vista !== 'pc';
  const toque = async (x, y) => { if (tactil) await p.touchscreen.tap(x, y); else await p.mouse.click(x, y); };
  // (sin nada guardado la primera vez sale la presentación: se salta con Esc como lo haría Rick tocando)
  const aMenu = async () => { let e = ''; for (let i = 0; i < 160; i++) { await p.waitForTimeout(500); e = await p.evaluate(() => window.__estado && window.__estado()); if (e === 'menu') return; if (e && i % 4 === 3) { await p.keyboard.press('Escape'); } } throw new Error('no llegó al menú: ' + e); };
  await p.goto(URL0); await aMenu();
  await p.waitForFunction(() => window.__T && window.__T.H, null, { timeout: 90000 });
  let codigo = fs.readFileSync(ARCH, 'utf8').trim();
  if (process.env.OTROS) {
    // dos héroes que ya estaban en el aparato
    await p.evaluate(() => { const H = window.__T.H; const a = H.nuevoHeroe('arcanista', 'Vieja1'), m = H.nuevoHeroe('templario', 'Viejo2'); a.nivel = 7; m.nivel = 3; localStorage.setItem('marca.heroes', JSON.stringify([a, m])); localStorage.setItem('marca.cofre', JSON.stringify([])); });
    const aca = await p.evaluate(async () => (await import('/src/ui/traslado.ts')).codigoPartida());
    const solo = await traer(codigo);
    R.traerSoloReemplaza = solo;
    // de vuelta los dos de antes (como estaban), y ahora el código sumado
    await p.evaluate(async (cod) => { const d = await (await import('/src/ui/traslado.ts')).leerCodigo(cod); localStorage.setItem('marca.heroes', d['marca.heroes']); }, aca);
    codigo = escribir(sumar(leer(aca), leer(codigo)));
    fs.writeFileSync(SAL + '/codigo_sumado.txt', codigo);
  }
  async function traer(cod) {
    // el panel de Traer (el que abre Opciones, Partida, Traer): pegar, revisar y Cargar
    await p.evaluate(async () => (await import('/src/ui/traslado.ts')).abrirImportar(false));
    await p.waitForSelector('textarea');
    await p.fill('textarea', cod);
    await p.waitForTimeout(600);
    const aviso = await p.evaluate(() => [...document.querySelectorAll('div')].map((x) => x.textContent).find((t) => /^Trae: /.test(t ?? '')));
    await p.screenshot({ path: SAL + '/traer.png' });
    await Promise.all([p.waitForNavigation({ timeout: 60000 }), p.getByText('Cargar esta partida').click()]);
    await aMenu();
    const hs = await p.evaluate(() => JSON.parse(localStorage.getItem('marca.heroes')).map((h) => `${h.nombre} ${h.clase} ${h.nivel}`));
    return { aviso, heroes: hs };
  }
  R.traer = await traer(codigo);
  const L = async () => p.evaluate(() => { const c = document.getElementById('juego'); const r = c.getBoundingClientRect(); const v = window.__vista ? window.__vista() : { W: c.width }; return { k: r.width / v.W, l: r.left, t: r.top }; });
  const continuar = async () => {
    await p.waitForTimeout(2500);
    let cont = null; for (let i = 0; i < 150 && !cont; i++) { cont = await p.evaluate(() => window.__menuFilas && window.__menuFilas.continuar); if (!cont) await p.waitForTimeout(200); }
    const l = await L(); await toque(l.l + cont[0] * l.k, l.t + cont[1] * l.k);
    for (let i = 0; i < 160; i++) { await p.waitForTimeout(500); const e = await p.evaluate(() => window.__estado()); if (e === 'juego' && await p.evaluate(() => !!window.__juego())) break;
      if (e === 'menu' && i % 10 === 9) { const c2 = await p.evaluate(() => window.__menuFilas && window.__menuFilas.continuar); const l2 = await L(); if (c2) await toque(l2.l + c2[0] * l2.k, l2.t + c2[1] * l2.k); } if (e === 'cine') await p.keyboard.press('Escape'); if (e === 'entreacto') { const q = await L(); await toque(q.l + 300, q.t + 200); } }
    await p.waitForTimeout(3000);
  };
  const estado = () => p.evaluate(() => {
    const j = window.__juego(), d = j.heroe.d;
    const vivos = Object.entries(d.equipo).filter(([, o]) => o && o.vivo).map(([k, o]) => `${k}:${o.nombre[0]}(${o.vivo})`);
    return { nombre: d.nombre, clase: d.clase, nivel: d.nivel, acto: d.acto, zona: j.zona.id, oro: d.oro, equipo: Object.keys(d.equipo).length, vivos, vidaMax: j.heroe.vidaMax,
      thor: !!j.monstruos.find((m) => m.dueno && !m.muerto && /thor/.test(m.def.sprite ?? '')), merc: !!j.monstruos.find((m) => m.invocaId === 'merc' && !m.muerto),
      atrib: [d.fue, d.des, d.vit, d.ene, d.puntosAtrib], habs: Object.keys(d.habs).length, puntosHab: d.puntosHab, firma: JSON.stringify([d.nivel, d.xp, d.oro, Object.values(d.equipo).map((o) => o.uid)]) };
  });
  const ids = await p.evaluate(() => JSON.parse(localStorage.getItem('marca.heroes')).filter((h) => h.nombre === 'Lavit' || h.nombre === 'Rick').map((h) => [h.nombre, String(h.id)]));
  for (const [nombre, id] of ids) {
    await p.evaluate((id) => localStorage.setItem('marca.ultimo', id), id);
    await p.reload(); await aMenu(); await continuar();
    const r = (R[nombre] = { entra: await estado() });
    await p.screenshot({ path: `${SAL}/${nombre}_pueblo.png` });
    for (const [tecla, que] of [['i', 'inventario_thor_ceniciento'], ['c', 'personaje'], ['t', 'habilidades']]) {
      await p.keyboard.press(tecla); await p.waitForTimeout(1500); await p.screenshot({ path: `${SAL}/${nombre}_${que}.png` }); await p.keyboard.press(tecla); await p.waitForTimeout(400);
    }
    // a pelear: los Picos, junto al grupo más cercano
    await p.evaluate(() => window.__ir('a4_picos')); await p.waitForTimeout(6000);
    for (let i = 0; i < 40; i++) { await p.waitForTimeout(500); if (await p.evaluate(() => window.__estado() === 'juego' && window.__juego().zona.id === 'a4_picos')) break; }
    await p.waitForTimeout(2500);
    const antes = await p.evaluate(() => { const j = window.__juego(), h = j.heroe; const ms = j.monstruos.filter((m) => !m.dueno && !m.muerto); ms.sort((a, b) => Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y)); const m = ms[0]; const z = j.zona; for (let r = 3; r < 8; r++) for (let a = 0; a < 16; a++) { const x = m.x + Math.cos(a) * r, y = m.y + Math.sin(a) * r; if (!z.bloq[Math.floor(y) * z.W + Math.floor(x)]) { h.x = x; h.y = y; h.camino = null; return { muertos: j.monstruos.filter((q) => !q.dueno && q.muerto).length, cerca: ms.length }; } } return { muertos: 0 }; });
    let muertos = 0; const t0 = Date.now();
    while (Date.now() - t0 < 40000) {
      const blanco = await p.evaluate(() => { const j = window.__juego(), h = j.heroe; if (h.vida < h.vidaMax * 0.5) h.vida = h.vidaMax; const ms = j.monstruos.filter((m) => !m.dueno && !m.muerto && Math.hypot(m.x - h.x, m.y - h.y) < 9); ms.sort((a, b) => Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y)); return ms[0] ? window.__aPant(ms[0].x, ms[0].y) : null; });
      if (blanco) await toque(blanco[0], blanco[1] - 12); else await p.waitForTimeout(300);
      await p.waitForTimeout(350);
      muertos = await p.evaluate((a) => window.__juego().monstruos.filter((q) => !q.dueno && q.muerto).length - a, antes.muertos);
      if (muertos >= 3) break;
    }
    await p.screenshot({ path: `${SAL}/${nombre}_pelea.png` });
    r.pelea = { muertos, segundos: Math.round((Date.now() - t0) / 1000), heroeVivo: await p.evaluate(() => !window.__juego().heroe.muerto) };
    // guardar y recargar (como t500): el mismo héroe, el mismo lugar y lo mismo encima
    const g = await p.evaluate(() => { window.__U.ui.guardarAhora = true; return null; }); await p.waitForTimeout(800);
    const e1 = await estado();
    await p.reload(); await aMenu(); await continuar();
    const e2 = await estado();
    r.guardaRecarga = { igual: e1.firma === e2.firma && e1.zona === e2.zona, zona: e2.zona };
  }
  R.errores = errs.slice(0, 10);
  fs.writeFileSync(SAL + '/resultado.json', JSON.stringify(R, null, 1));
  console.log(JSON.stringify(R, null, 1));
  await b.close();
})();
