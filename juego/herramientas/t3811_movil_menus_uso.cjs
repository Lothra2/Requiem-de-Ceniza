// Los menús del teléfono a pantalla entera, usados con toques de verdad (revisión de Fable, tanda 2): la tienda en lista (tocar una
// fila abre la ficha y «Comprar» compra), las pestañas (tienda, bolsa, equipo, las tres bolsas, cerrar), vender con «Vender» de la
// ficha y con el objeto en la mano tocando la lista, deslizar la lista, el baúl con «Al baúl» y el mapa grande que se cierra con un
// toque. Mide cada objetivo tocado en puntos CSS y falla si alguno mide menos de 44.
//   CHROMIUM=/opt/pw-browsers/chromium URL="http://127.0.0.1:5255/?modo=b" node juego/herramientas/t3811_movil_menus_uso.cjs
const fs = require('fs');
const { entrar } = require('./comun_pruebas.cjs');
const SAL = '/tmp/requiem-pruebas/movil2/uso'; fs.mkdirSync(SAL, { recursive: true });
const fallas = [], chicos = [];
const ok = (c, m) => { if (!c) fallas.push(m); console.log((c ? 'ok    ' : 'FALLA ') + m); };
(async () => {
  const { b, p, L, errs } = await entrar('movil', 'berserker', 24, process.env.URL, 'd.oro = 60000;');
  await p.evaluate(() => { window.__medirBotones = true; });
  const tap = async (x, y, espera = 400) => { await p.touchscreen.tap(x, y); await p.waitForTimeout(espera); };
  const foto = (n) => p.screenshot({ path: `${SAL}/${n}.png` });
  const css = (x, y) => [L.l + x * L.k, L.t + y * L.k];
  const medir = (id, w, h) => { if (Math.min(w, h) < 43.5) chicos.push(`${id} ${w.toFixed(1)}x${h.toFixed(1)}`); };
  const boton = async (re, toca = true) => {
    for (let i = 0; i < 20; i++) {
      const v = await p.evaluate((src) => { const r = new RegExp(src), ah = performance.now(); const e = Object.entries(window.__botonesVistos || {}).filter(([k, q]) => r.test(k) && ah - q.t < 400 && q.activo); return e.length ? e[e.length - 1] : null; }, re.source);
      if (v) { medir(v[0], v[1].r[2], v[1].r[3]); if (toca) await tap(v[1].r[0] + v[1].r[2] / 2, v[1].r[1] + v[1].r[3] / 2); return v; }
      await p.waitForTimeout(150);
    }
    return null;
  };
  const ficha = async (re) => { const bs = await p.evaluate(() => window.__ficha && window.__ficha()); if (!bs) return null; for (const q of bs) medir('ficha ' + q.txt, q.r[2] * L.k, q.r[3] * L.k); const q = bs.find((x) => re.test(x.txt)); if (q) await tap(...css(q.r[0] + q.r[2] / 2, q.r[1] + q.r[3] / 2)); return q ? q.txt : null; };
  await p.evaluate(() => window.__ir('a1_refugio', 'centro'));
  await p.waitForFunction(() => window.__juego()?.zona?.id === 'a1_refugio' && window.__estado() === 'juego', null, { timeout: 60000 });
  await p.waitForTimeout(1200);
  await p.evaluate(() => { const { O } = window.__T, d = window.__juego().heroe.d; d.bolsa.length = 0; window.__vendible = O.crearObjeto(20, 'magico'); window.__T.H.recoger(d, window.__vendible); window.__vendible2 = O.crearObjeto(20, 'magico'); window.__T.H.recoger(d, window.__vendible2); window.__abrirTienda('curandera'); });
  await p.waitForTimeout(800); await foto('1_tienda');
  // la fila de la tienda: tocarla abre su ficha y «Comprar» compra
  const fila = await p.evaluate(() => { const f = window.__filasTienda && window.__filasTienda[0]; const c = document.getElementById('juego'), k = c.getBoundingClientRect().width / window.__vista().W; return f ? f.map((v) => v * k) : null; });
  ok(!!fila, 'la tienda del teléfono es una lista');
  if (fila) {
    medir('fila de la tienda', fila[2], fila[3]);
    const oro0 = await p.evaluate(() => window.__juego().heroe.d.oro);
    await tap(L.l + fila[0] + fila[2] / 2, L.t + fila[1] + fila[3] / 2, 500); await foto('2_ficha_tienda');
    const c = await ficha(/^Comprar$/); await p.waitForTimeout(400);
    const oro1 = await p.evaluate(() => window.__juego().heroe.d.oro);
    ok(c && oro1 < oro0, `tocar una fila y «Comprar» compra (${oro0} a ${oro1})`);
  }
  // deslizar la lista con el dedo no compra nada
  { const tm = await p.evaluate(() => window.__tiendaMovil);
    const [x0, y0] = css(tm.vista[0] + tm.vista[2] / 2, tm.vista[1] + tm.vista[3] - 20), cdp = await p.context().newCDPSession(p), oro0 = await p.evaluate(() => window.__juego().heroe.d.oro);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x0, y: y0, id: 1 }] });
    for (let i = 1; i <= 10; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x0, y: y0 - i * 18, id: 1 }] }); await p.waitForTimeout(30); }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await p.waitForTimeout(600);
    const tm2 = await p.evaluate(() => ({ t: window.__tiendaMovil, f: !!window.__ui.ficha, oro: window.__juego().heroe.d.oro }));
    ok(tm2.t.sy > 0 && !tm2.f && tm2.oro === oro0, `deslizar la lista la corre (${tm2.t.sy.toFixed(0)}) sin abrir ni comprar nada`);
    await foto('3_tienda_corrida'); }
  // la pestaña de la bolsa y vender con «Vender»
  ok(!!(await boton(/^vm_bolsa$/)), 'la pestaña Bolsa');
  await foto('4_bolsa');
  const celda = async (cx, cy) => { const r = await p.evaluate(() => JSON.parse(JSON.stringify(window.__rejillas.bolsa))); medir('casilla de la bolsa', r.C * L.k, r.C * L.k); return css(r.x + (cx + 0.5) * r.C, r.y + (cy + 0.5) * r.C); };
  const pos = await p.evaluate(() => { const e = window.__juego().heroe.d.bolsa.find((q) => q.o === window.__vendible); return [e.x, e.y]; });
  { const oro0 = await p.evaluate(() => window.__juego().heroe.d.oro); await tap(...await celda(pos[0], pos[1]), 500); const v = await ficha(/^Vender$/); await p.waitForTimeout(400);
    const r = await p.evaluate(() => ({ oro: window.__juego().heroe.d.oro, esta: window.__juego().heroe.d.bolsa.some((q) => q.o === window.__vendible) }));
    ok(v && r.oro > oro0 && !r.esta, `«Vender» desde la ficha de la bolsa (${oro0} a ${r.oro})`); }
  // con el objeto en la mano: «Mover», la pestaña de la tienda y un toque en la lista lo vende
  { const pos2 = await p.evaluate(() => { const e = window.__juego().heroe.d.bolsa.find((q) => q.o === window.__vendible2); return [e.x, e.y]; });
    await tap(...await celda(pos2[0], pos2[1]), 500); await ficha(/^Mover$/); await p.waitForTimeout(300);
    const enMano = await p.evaluate(() => window.__ui.mano === window.__vendible2);
    await boton(/^vm_tienda$/); await p.waitForTimeout(300); await foto('5_mano_en_tienda');
    const vista = await p.evaluate(() => window.__ui.vistaMovil), oro0 = await p.evaluate(() => window.__juego().heroe.d.oro);
    const tm = await p.evaluate(() => window.__tiendaMovil); await tap(...css(tm.vista[0] + 60, tm.vista[1] + 40), 500);
    const r = await p.evaluate(() => ({ mano: !!window.__ui.mano, oro: window.__juego().heroe.d.oro }));
    ok(enMano && vista === 'tienda' && !r.mano && r.oro > oro0, `con el objeto en la mano, la pestaña Tienda y un toque en la lista lo venden (${vista}, ${oro0} a ${r.oro})`); }
  // el equipo y las bolsas II y III
  ok(!!(await boton(/^vm_equipo$/)), 'la pestaña Equipo'); await p.waitForTimeout(500); await foto('6_equipo');
  ok(!!(await boton(/^vm_girar_der$/)), 'girar al héroe con su botón');
  await boton(/^vm_bolsa$/); await p.waitForTimeout(300);
  await boton(/^vm_bolsa2$/); ok(await p.evaluate(() => window.__ui.bolsaActiva === 2), 'la bolsa III con su pestaña grande');
  await boton(/^vm_ordenar$/, false);
  // cerrar
  await boton(/^vm_cerrar$/); ok(await p.evaluate(() => !window.__ui.izq && !window.__ui.der), 'Cerrar cierra la tienda y la bolsa');
  // el baúl: «Al baúl» desde la ficha de la bolsa
  await p.evaluate(() => { const { O } = window.__T, d = window.__juego().heroe.d, j = window.__juego(); window.__guardar2 = O.crearObjeto(20, 'magico'); window.__T.H.recoger(d, window.__guardar2); const u = window.__ui; u.cofre = u.cofre || []; u.izq = 'cofre'; u.der = 'inv'; u.cofreX = j.heroe.x; u.cofreY = j.heroe.y; });
  await p.waitForTimeout(600); await foto('7_baul');
  ok(await p.evaluate(() => window.__ui.vistaMovil === 'baul'), 'el baúl abre en su pestaña');
  await boton(/^vm_bolsa$/);
  await boton(/^vm_bolsa0$/); await p.waitForTimeout(300);
  { const pos3 = await p.evaluate(() => { const e = window.__juego().heroe.d.bolsa.find((q) => q.o === window.__guardar2); window.__ui.bolsaActiva = e.b ?? 0; return [e.x, e.y]; });
    await p.waitForTimeout(300);
    await tap(...await celda(pos3[0], pos3[1]), 500); const v = await ficha(/^Al baúl$/); await p.waitForTimeout(300);
    ok(v && await p.evaluate(() => window.__ui.cofre.some((q) => q.o === window.__guardar2)), '«Al baúl» desde la ficha'); }
  await boton(/^vm_cerrar$/);
  // el mapa grande: sin el HUD y se cierra con un toque
  await p.evaluate(() => { window.__ui.mapa = true; }); await p.waitForTimeout(600); await foto('8_mapa');
  const x = await p.evaluate(() => (window.__toquesMapa || [])[0]);
  if (x) medir('cerrar el mapa', x.r[2] * L.k, x.r[3] * L.k);
  await tap(L.l + L.W * L.k * 0.4, L.t + L.H * L.k * 0.5, 500);
  ok(await p.evaluate(() => !window.__ui.mapa), 'un toque cierra el mapa grande');
  console.log('toques chicos:', chicos.length ? [...new Set(chicos)].join(' | ') : 'ninguno');
  if (chicos.length) fallas.push('toques de menos de 44 pt');
  if (errs.length) console.log('errores', errs.slice(0, 4));
  console.log(fallas.length ? `FALLAN ${fallas.length}: ${fallas.join(' / ')}` : 'todo ok');
  await b.close(); process.exit(fallas.length ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
