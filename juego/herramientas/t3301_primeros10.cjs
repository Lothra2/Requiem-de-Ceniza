// Los primeros 10 minutos: partida nueva por la interfaz y un jugador simple. Mide (reloj real, en la página):
// jugar -> pantalla de crear, Crear -> control, control -> primera pelea, -> primer raro, -> primera subida, y el tamaño del héroe.
// VISTA=movil|pc CLASE=... ET=etiqueta BANDERAS=__a,__b  SEG=tope de juego (s)  INTRO=1 mide también la intro de la primera vez
const { chromium } = require('/home/user/requiem-mov/node_modules/playwright');
const fs = require('fs');
const OUT = process.env.DIR || '/tmp/requiem-pruebas/primeros10';
fs.mkdirSync(OUT, { recursive: true });
const VISTA = process.env.VISTA || 'movil', CLASE = process.env.CLASE || (VISTA === 'movil' ? 'arcanista' : 'berserker'), ET = process.env.ET || 'x';
const POS = { berserker: [68, 76], templario: [180, 76], arcanista: [68, 123], cazadora: [180, 123] };
const URL = process.env.URL || 'http://127.0.0.1:5196/?modo=b';
const BANDERAS = (process.env.BANDERAS || '').split(',').filter(Boolean);
(async () => {
  const V = { movil: { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true }, pc: { viewport: { width: 1280, height: 720 } } }[VISTA];
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium' });
  const c = await b.newContext({ ...V, deviceScaleFactor: 1 });
  await c.routeWebSocket(/.*/, () => {});
  const p = await c.newPage();
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  await p.addInitScript(({ bs, intro }) => {
    for (const k of bs) { const [a, v] = k.split('='); window[a] = v === undefined ? true : +v; }
    if (!intro) { localStorage.setItem('marca.intro', '1'); localStorage.setItem('prueba.marca.intro', '1'); }
    const M = window.__p10 = { t0: null, ev: {}, tam: [] };
    const marca = (k, extra) => { if (M.t0 == null || M.ev[k]) return; M.ev[k] = { t: +((performance.now() - M.t0) / 1000).toFixed(2), ...(extra || {}) }; };
    let vidaPrev = new Map();
    setInterval(() => {
      try {
        const e = window.__estado && window.__estado(), j = window.__juego && window.__juego();
        if (e === 'cine' && M.t0 != null) marca('cine');
        if (e === 'juego' && j && j.heroe) marca('control', { zona: j.zona.id });
        if (!M.ev.control || !j) return;
        const h = j.heroe;
        for (const m of j.monstruos) { if (m.tipo !== 'monstruo' || m.dueno || m.aliado) continue; const v0 = vidaPrev.get(m); if (v0 != null && m.vida < v0) marca('pelea', { zona: j.zona.id, mon: m.def.id }); vidaPrev.set(m, m.vida); }
        if (h.vida < h.vidaMax - 0.5 && j.zona.tipo !== 'pueblo') marca('golpeado', { zona: j.zona.id });
        for (const s of j.suelo) if (s.o && /raro|unico|legendario|conjunto/.test(s.o.rareza || '')) marca('raro', { r: s.o.rareza, base: s.o.base, nombre: s.o.nombre && s.o.nombre[0], clase: s.o.clase });
        if (h.d.nivel >= 2) marca('nivel2', { zona: j.zona.id });
        if (h.d.nivel >= 3) marca('nivel3');
        if (j.zona.id === 'a1_paramo') marca('paramo');
        const hd = window.__heroeDib, v = window.__vista && window.__vista();
        M.k = (M.k || 0) + 1; if (hd && v && M.tam.length < 900 && M.k % 5 === 0) M.tam.push([j.zona.id, +(hd.alto * v.ZM / v.H).toFixed(3), +(hd.alto * v.ZM).toFixed(1), v.H, v.ZM]);
      } catch (er) { M.err = String(er); }
    }, 100);
  }, { bs: BANDERAS, intro: !!process.env.INTRO });
  let L = null;
  const geo = async () => { L = await p.evaluate(() => { const c = document.getElementById('juego'); const r = c.getBoundingClientRect(); const v = window.__vista ? window.__vista() : { W: c.width, H: c.height }; return { k: r.width / v.W, l: r.left, t: r.top, W: v.W, H: v.H }; }); return L; };
  const tactil = VISTA !== 'pc';
  // (__aPant da puntos de la página, no del lienzo: se tocan tal cual)
  const VW = V.viewport.width, VH = V.viewport.height;
  const tapC = async (x, y) => { if (VISTA !== 'pc') await p.touchscreen.tap(x, y); else await p.mouse.click(x, y); };
  const tapSuelo = async (x, y) => { x = Math.max(VW * 0.22, Math.min(VW * 0.7, x)); y = Math.max(VH * 0.2, Math.min(VH * 0.66, y)); return tapC(x, y); };
  const tap = async (x, y) => { await geo(); if (tactil) await p.touchscreen.tap(L.l + x * L.k, L.t + y * L.k); else await p.mouse.click(L.l + x * L.k, L.t + y * L.k); };
  const est = () => p.evaluate(() => window.__estado && window.__estado());
  const J = (f, a) => p.evaluate(f, a);
  const F = (n) => p.screenshot({ path: `${OUT}/${ET}_${VISTA}_${n}.png` });
  const res = { vista: VISTA, clase: CLASE, et: ET, banderas: BANDERAS };
  await p.goto(URL);
  if (process.env.INTRO) {
    // la intro de la primera vez: cartel, toque, y cuánto dura (o si se ve la pista de saltar al segundo)
    for (let i = 0; i < 80; i++) { await p.waitForTimeout(250); if (await est() === 'intro') break; }
    await p.waitForTimeout(1500); await tap(400, 250); const ti = Date.now();
    await p.waitForTimeout(1300); await F('intro_1s');
    for (let i = 0; i < 400; i++) { await p.waitForTimeout(250); const e = await est(); if (e === 'menu') break; if (i === 20) await F('intro_6s'); }
    res.intro = +((Date.now() - ti) / 1000).toFixed(1);
    console.log('intro dura', res.intro);
  }
  for (let i = 0; i < 80; i++) { await p.waitForTimeout(500); if (await est() === 'menu') break; }
  let f = null; for (let i = 0; i < 40 && !f; i++) { await p.waitForTimeout(400); f = await J(() => window.__menuFilas); } await p.waitForTimeout(800);
  const tJ = Date.now(); await tap(...f.jugar);
  for (let i = 0; i < 60; i++) { await p.waitForTimeout(100); if (await est() === 'crear') break; }
  await p.waitForTimeout(400); res.jugarACrear = +((Date.now() - tJ) / 1000).toFixed(1);
  if (VISTA === 'movil') await tap(...POS[CLASE]);
  await p.waitForTimeout(800);
  await p.fill('#nombre', 'Ilse');
  await J(() => { window.__p10.t0 = performance.now(); });
  await p.keyboard.press('Enter');
  // la llegada: el jugador espera (no salta) salvo SALTAR=1
  for (let i = 0; i < 1200; i++) { await p.waitForTimeout(100); const e = await J(() => window.__p10.ev.control); if (e) break; if (process.env.SALTAR && i === 30 && await est() === 'cine') await tap(500, 200); if (i === 40) await F('llegada4s'); }
  await p.waitForTimeout(1500); await F('control');
  const g = await J(() => { const j = window.__juego(); const s = j.zona.salidas.map((q) => ({ a: q.a ?? q.destino ?? q.zona, cx: q.cx, cy: q.cy, ...q })); return { h: [j.heroe.x, j.heroe.y], sal: s.map((q) => [q.a, q.cx, q.cy, q.lado]), npcs: j.npcs.map((n) => [n.npc, +n.x.toFixed(1), +n.y.toFixed(1)]) }; });
  res.refugio = g; res.claseReal = await J(() => window.__juego().heroe.d.clase);
  // hablar con Odrán: tocarlo, leer 4 s, cerrar
  const od = g.npcs.find((n) => n[0] === 'odran');
  if (od && !process.env.SIN_HABLAR) {
    for (let k = 0; k < 30; k++) {
      const [x, y] = await J(([x, y]) => window.__aPant(x, y), [od[1], od[2]]); await tapC(x, y - 25);
      for (let w = 0; w < 10; w++) { await p.waitForTimeout(400); if (await J(() => window.__ui && window.__ui.izq === 'dialogo')) break; }
      await p.waitForTimeout(500); const u = await J(() => window.__ui && window.__ui.izq === 'dialogo'); if (u) break;
    }
    await p.waitForTimeout(800); await F('odran'); await p.waitForTimeout(3200);
    await J(() => window.__U.cerrarPaneles && window.__U.cerrarPaneles());
    await J(() => { window.__p10.ev.hablo = { t: +((performance.now() - window.__p10.t0) / 1000).toFixed(2) }; });
  }
  // ir al Páramo: tocar el suelo hacia la salida
  const t0w = Date.now(); let n = 0;
  while (Date.now() - t0w < 90000) {
    const st = await J(() => { const j = window.__juego(), h = j.heroe; return { z: j.zona.id, x: h.x, y: h.y, e: window.__estado() }; });
    if (st.z !== 'a1_refugio') break;
    if (st.e !== 'juego') { await p.waitForTimeout(300); continue; }
    if (await J(() => window.__ui && (window.__ui.izq || window.__ui.der))) { await J(() => window.__U.cerrarPaneles()); await p.waitForTimeout(200); }
    const [x, y] = await J(() => { const j = window.__juego(), h = j.heroe, s = j.zona.salidas.find((q) => /paramo/.test(JSON.stringify(q))) || j.zona.salidas[0]; const sx = s.cx + 0.5, sy = s.cy + 0.5;
      // el camino de verdad (el del juego); se toca el punto del camino a unas 6 casillas, como un jugador que va tocando el suelo
      const hx = h.x, hy = h.y, c0 = h.camino, d0 = h.destino; window.__mundo.caminarA(j, sx, sy); const c = (h.camino || []).slice(); h.camino = c0; h.destino = d0;
      let q = [sx, sy], acum = 0, px = hx, py = hy; for (const w of c) { const wx = Array.isArray(w) ? w[0] : w.x, wy = Array.isArray(w) ? w[1] : w.y; acum += Math.hypot(wx - px, wy - py); px = wx; py = wy; q = [wx, wy]; if (acum > 4) break; }
      if (Math.hypot(sx - hx, sy - hy) < 9) { const ad = s.obj ? null : j.zona.entradas['salida_' + s.destino]; const ps = ad ? [(s.cx + ad[0]) / 2 + 0.5, (s.cy + ad[1]) / 2 + 0.5] : [sx, sy]; window.__mundo.caminarA(j, ps[0], ps[1]); h.salida = s; window.__pickDbg = window.__pick && window.__pick(); return [-1, -1]; }
      return window.__aPant(q[0], q[1]); });
    if (x >= 0) await tapSuelo(x, y); await p.waitForTimeout(450); n++;
  }
  for (let i = 0; i < 40 && await est() !== 'juego'; i++) await p.waitForTimeout(250);
  await J(() => { const h = window.__juego().heroe; h.salida = null; h.camino = null; h.destino = null; });
  await J(() => { const M = window.__p10; M.ev.salioRefugio = { t: +((performance.now() - M.t0) / 1000).toFixed(2) }; });
  await p.waitForTimeout(1200); await F('paramo_llega');
  res.llegadaParamo = await J(() => { const j = window.__juego(), h = j.heroe; const ms = j.monstruos.filter((m) => m.tipo === 'monstruo' && !m.dueno && !m.aliado && m.vida > 0).map((m) => Math.hypot(m.x - h.x, m.y - h.y)).sort((a, b) => a - b); return { cerca: ms.slice(0, 6).map((d) => +d.toFixed(1)), n: ms.length }; });
  // pelear: al más cercano a 14 casillas; si no, 6 casillas hacia el más cercano (algo omnisciente: es un piso)
  const SEG = +(process.env.SEG || 240), tp = Date.now(); let k = 0;
  while (Date.now() - tp < SEG * 1000) {
    const ev = await J(() => window.__p10.ev);
    if (ev.nivel2 && ev.raro && Date.now() - tp > 20000 && !process.env.TODO) break;
    const st = await J(() => { const j = window.__juego(), h = j.heroe; let m = null, dm = 1e9; for (const q of j.monstruos) { if (q.vida <= 0 || q.muerto || q.tipo !== 'monstruo' || q.dueno || q.aliado) continue; const d = Math.hypot(q.x - h.x, q.y - h.y); if (d < dm) { dm = d; m = q; } } return { e: window.__estado(), muerto: !!h.muerto, v: h.vida / h.vidaMax, m: m && { x: m.x, y: m.y, d: dm } }; });
    if (st.e !== 'juego') { await p.waitForTimeout(400); if (st.e === 'muerte' || st.muerto) { await tap(500, 200); } continue; }
    if (st.muerto) { res.murio = (res.murio || 0) + 1; await p.waitForTimeout(4500); await tap(500, 200); await p.waitForTimeout(2500); continue; }
    if (st.v < 0.45) await p.keyboard.press('1');
    if (await J(() => window.__ui && (window.__ui.izq || window.__ui.der))) await J(() => window.__U.cerrarPaneles());
    if (st.m && st.m.d < 14) { const [x, y] = await J(([x, y]) => window.__aPant(x, y), [st.m.x, st.m.y]); await tapC(x, y - 15); }
    else if (st.m) { const [x, y] = await J((o) => { const h = window.__juego().heroe, kk = Math.min(1, 4 / o.d); return window.__aPant(h.x + (o.x - h.x) * kk, h.y + (o.y - h.y) * kk); }, st.m); await tapSuelo(x, y); }
    await p.waitForTimeout(350); k++;
    if (k === 25) await F('pelea');
    if (process.env.FOTOS && k % 15 === 0 && k <= 150) await F('p' + k);
    const ev2 = await J(() => window.__p10.ev);
    if (ev2.nivel2 && !res.fotoNivel) { res.fotoNivel = 1; await F('nivel2'); }
    if (ev2.raro && !res.fotoRaro) { res.fotoRaro = 1; await F('raro'); }
  }
  const M = await J(() => window.__p10);
  res.ev = M.ev; res.err = M.err;
  const tz = (z) => { const a = M.tam.filter((q) => q[0] === z).map((q) => q[1]).sort((x, y) => x - y); return a.length ? { med: a[a.length >> 1], n: a.length, px: M.tam.find((q) => q[0] === z)[2], H: M.tam[0][3], ZM: M.tam.find((q) => q[0] === z)[4] } : null; };
  res.tam = { refugio: tz('a1_refugio'), paramo: tz('a1_paramo') };
  res.errs = errs.slice(0, 5); res.tamTodo = M.tam;
  console.log(JSON.stringify(res, null, 1));
  fs.writeFileSync(`${OUT}/${ET}_${VISTA}.json`, JSON.stringify(res, null, 1));
  await b.close();
})().catch((e) => { console.error('FALLO', e); process.exit(1); });
