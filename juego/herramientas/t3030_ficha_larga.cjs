// La ficha de un objeto muy largo (legendario con muchos afijos, huecos, conjunto, historia y la comparación) en la bolsa, lo
// puesto, el baúl y la tienda, con toques de verdad (CDP) en el teléfono y el iPad y con el ratón en PC. Falla si un botón de
// la ficha queda fuera de la pantalla o mide menos de 44 pt en el táctil, si la ficha se sale de la pantalla, si el texto no se
// desliza (dedo con inercia y rueda) o si los botones no hacen lo suyo (equipar, quitar, al baúl, a la bolsa, comprar, vender).
// El objeto corto tiene que salir igual que antes (misma ficha que con `__fichaSinScroll`, sin barra).
//   CHROMIUM=/opt/pw-browsers/chromium URL=http://127.0.0.1:5231/ node juego/herramientas/t3030_ficha_larga.cjs [movil|ipad|pc|pc1080]
//   ANTES=1 (con `__fichaSinScroll`: solo las fotos de antes, no falla)
// Capturas en /tmp/requiem-pruebas/ficha_larga/<vista>/<ahora|antes>.
const fs = require('fs');
const { entrar } = require('./comun_pruebas.cjs');
const vista = process.argv[2] || 'movil';
const ANTES = !!process.env.ANTES;
if (ANTES) process.env.BANDERAS = [process.env.BANDERAS, '__fichaSinScroll'].filter(Boolean).join(',');
const URL = process.env.URL || 'http://127.0.0.1:5231/';
const SAL = `/tmp/requiem-pruebas/ficha_larga/${vista}/${ANTES ? 'antes' : 'ahora'}`; fs.mkdirSync(SAL, { recursive: true });
const fallas = [];
const ok = (c, m) => { if (!c) fallas.push(m); console.log((c ? 'ok    ' : 'FALLA ') + m); };
const AJ = 'd.nivel = 90; d.fue = 400; d.des = 400; d.vit = 200; d.ene = 200; d.oro = 9000000;';
(async () => {
  const { b, p, L, errs, tactil } = await entrar(vista, 'berserker', 90, URL, AJ);
  await p.evaluate(() => { window.__medirBotones = true; });
  const cdp = await p.context().newCDPSession(p);
  const css = (x, y) => [L.l + x * L.k, L.t + y * L.k];
  const foto = (n) => p.screenshot({ path: `${SAL}/${n}.png` });
  const espera = (ms) => p.waitForTimeout(ms);
  const tap = async (x, y, ms = 350) => { const [X, Y] = css(x, y); if (tactil) await p.touchscreen.tap(X, Y); else await p.mouse.click(X, Y); await espera(ms); };
  const der = async (x, y, ms = 350) => { const [X, Y] = css(x, y); await p.mouse.click(X, Y, { button: 'right' }); await espera(ms); };
  const sobre = async (x, y, ms = 300) => { const [X, Y] = css(x, y); await p.mouse.move(X, Y); await espera(ms); };
  const toque = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }] });
  // arrastrar el dedo de (x, y) dy puntos CSS en `pasos`, cada paso `ms`
  const arrastre = async (x, y, dy, pasos = 10, ms = 30) => { await toque('touchStart', x, y); await espera(40); for (let i = 1; i <= pasos; i++) { await toque('touchMove', x, y + (dy * i) / pasos); await espera(ms); } await toque('touchEnd', x, y + dy); };
  const ui = (f, a) => p.evaluate(f, a);
  const cerrar = () => ui(() => { const u = window.__ui; u.izq = null; u.der = null; u.ficha = null; u.mapa = false; u.confirmar = null; u.mano = null; });
  const celda = async (rej, cx, cy) => { const r = await p.evaluate((n) => JSON.parse(JSON.stringify(window.__rejillas[n])), rej); return [r.x + (cx + 0.5) * r.C, r.y + (cy + 0.5) * r.C]; };

  // ---------------------------------------------------------------- los objetos
  await ui(() => {
    const { O, D } = window.__T, j = window.__juego(), d = j.heroe.d; j.monstruos = [];
    const arma1 = (b) => !!b.arma && !b.dosManos && b.ranura === 'arma';
    const largo = O.crearObjeto(85, 'legendario', arma1);
    // todos los afijos que se encuentren (uno por stat), huecos, conjunto e historia larga
    const vistos = new Set(largo.stats.map((s) => s[0]));
    for (let i = 0; i < 80 && largo.stats.length < 22; i++) for (const s of O.crearObjeto(80, 'raro').stats) if (!vistos.has(s[0]) && largo.stats.length < 22) { vistos.add(s[0]); largo.stats.push([s[0], s[1]]); }
    largo.huecos = 6; largo.engarces = [];
    if (D.CONJUNTOS && D.CONJUNTOS[0]) largo.conjunto = D.CONJUNTOS[0].id;
    largo.lore = ['Forjada en la noche en que cayó la segunda brasa, cuando los hermanos de Santa Oria todavía cantaban. Quien la empuña oye siete voces que se cansan una a una y sigue peleando.', 'Forged on the night the second ember fell, while the brothers of Santa Oria still sang. Whoever wields it hears seven voices tire one by one and keeps fighting.'];
    largo.w = 1; largo.h = 3; largo.req = undefined;
    const puesto = O.crearObjeto(60, 'raro', arma1); puesto.w = 1; puesto.h = 3;
    d.equipo.arma = puesto;
    const corto = O.crearObjeto(5, 'normal', (b) => b.ranura === 'cabeza'); corto.w = 2; corto.h = 2;
    d.bolsa.length = 0; d.bolsa.push({ o: largo, x: 0, y: 0, b: 0 }, { o: corto, x: 4, y: 0, b: 0 });
    window.__largo = largo; window.__puesto = puesto; window.__corto = corto;
    const u = window.__ui; u.der = 'inv'; u.izq = null; u.bolsaActiva = 0;
    window.__T.H.recalc?.(j);
  });
  await espera(900);
  const lineas = await ui(() => window.__largo.stats.length);
  console.log(`objeto largo: ${lineas} afijos`);

  // revisa la ficha táctil abierta: dentro de la pantalla, botones dentro y de 44 pt
  const revisaFicha = async (nombre, debe) => {
    const g = await ui(() => window.__fichaGeo && window.__fichaGeo());
    const bs = await ui(() => window.__ficha && window.__ficha());
    if (!g || !bs) { ok(false, `${nombre}: la ficha no abrió`); return null; }
    const m = 2;
    ok(g.x >= m && g.y >= m && g.x + g.w <= g.W - m && g.y + g.hh <= g.H - m, `${nombre}: la ficha entra en la pantalla (${Math.round(g.x)},${Math.round(g.y)} ${Math.round(g.w)}x${Math.round(g.hh)} en ${g.W}x${g.H}, ${g.cols} col, barra ${g.barra})`);
    for (const q of bs) {
      const [x, y, w, h] = q.r, dentro = x >= 0 && y >= 0 && x + w <= g.W && y + h <= g.H;
      const wc = w * L.k, hc = h * L.k;
      if (!ANTES) ok(dentro && (!tactil || Math.min(wc, hc) >= 43.5), `${nombre}: botón «${q.txt}» a la vista (${dentro ? 'dentro' : 'FUERA'}) ${wc.toFixed(0)}x${hc.toFixed(0)} pt`);
    }
    if (debe) ok(bs.some((q) => q.txt === debe), `${nombre}: trae «${debe}» (${bs.map((q) => q.txt).join(', ')})`);
    return { g, bs };
  };
  const tocaBoton = async (txt) => { const bs = await ui(() => window.__ficha && window.__ficha()); const q = bs && bs.find((x) => x.txt === txt); if (!q) return false; await tap(q.r[0] + q.r[2] / 2, q.r[1] + q.r[3] / 2, 500); return true; };
  const desliz = (id) => ui((id) => window.__desliz && window.__desliz(id), id);

  if (tactil) {
    // ------------------------------------------------ bolsa
    await tap(...await celda('bolsa', 0, 1), 600);
    const f1 = await revisaFicha('bolsa', 'Equipar'); await foto('1_bolsa');
    if (f1 && f1.g.barra && !ANTES) {
      const [vx, vy, vw, vh] = f1.g.vista; const [X, Y] = css(vx + vw / 2, vy + vh * 0.75);
      await arrastre(X, Y, -Math.min(160, vh * L.k * 0.5), 10, 40); await espera(150);
      const d1 = await desliz('ficha');
      ok(d1 && d1.y > 20, `el dedo desliza el texto (${d1 && d1.y.toFixed(0)} de ${d1 && d1.max.toFixed(0)})`);
      await foto('1_bolsa_deslizada');
      // un tirón rápido: sigue sola un poco después de soltar
      const a = (await desliz('ficha')).y; await arrastre(X, Y, -60, 3, 12); const b1 = (await desliz('ficha')).y; await espera(400); const c1 = (await desliz('ficha')).y;
      ok(c1 > b1 + 2 || c1 >= (await desliz('ficha')).max - 1, `inercia: ${a.toFixed(0)} → ${b1.toFixed(0)} al soltar → ${c1.toFixed(0)} después`);
      await arrastre(X, vy * L.k + 10, 400, 8, 25); await espera(600);
      ok((await desliz('ficha')).y < 1, 'arrastrar hacia abajo vuelve arriba');
      // la rueda (iPad con teclado y ratón)
      await p.mouse.move(X, Y); await p.mouse.wheel(0, 300); await espera(250);
      ok((await desliz('ficha')).y > 0, 'la rueda desliza la ficha táctil');
    } else if (f1 && !ANTES) ok(vista !== 'movil', `en el teléfono el objeto largo tendría que deslizarse (barra ${f1.g.barra})`);
    if (!ANTES) { await tocaBoton('Equipar'); ok(await ui(() => window.__juego().heroe.d.equipo.arma === window.__largo), '«Equipar» con un toque lo pone en la mano'); }
    // ------------------------------------------------ lo puesto
    if (!ANTES) {
      const r = await ui(() => window.__casillasEquipo.arma); await tap(r[0] + r[2] / 2, r[1] + r[3] / 2, 600);
      const f2 = await revisaFicha('equipo', 'Quitar'); await foto('2_equipo');
      await tocaBoton('Quitar');
      ok(await ui(() => !window.__juego().heroe.d.equipo.arma && window.__juego().heroe.d.bolsa.some((e) => e.o === window.__largo)), '«Quitar» lo devuelve a la bolsa');
      void f2;
    }
    // ------------------------------------------------ baúl
    await cerrar(); await ui(() => { const u = window.__ui, j = window.__juego(); u.izq = 'cofre'; u.der = 'inv'; u.cofre = []; u.cofreX = j.heroe.x; u.cofreY = j.heroe.y; }); await espera(700);
    { const e = await ui(() => { const e = window.__juego().heroe.d.bolsa.find((q) => q.o === window.__largo); return e && [e.x, e.y]; }); await tap(...await celda('bolsa', e[0], e[1] + 1), 600); }
    await revisaFicha('bolsa con baúl', ANTES ? null : 'Al baúl'); await foto('3_baul_bolsa');
    if (!ANTES) {
      await tocaBoton('Al baúl');
      ok(await ui(() => window.__ui.cofre.some((e) => e.o === window.__largo)), '«Al baúl» lo guarda en el baúl');
      const e = await ui(() => { const e = window.__ui.cofre.find((q) => q.o === window.__largo); return [e.x, e.y]; });
      await tap(...await celda('cofre', e[0], e[1] + 1), 600);
      await revisaFicha('baúl', 'A la bolsa'); await foto('4_baul');
      await tocaBoton('A la bolsa');
      ok(await ui(() => window.__juego().heroe.d.bolsa.some((e) => e.o === window.__largo) && !window.__ui.cofre.some((e) => e.o === window.__largo)), '«A la bolsa» lo saca del baúl');
    }
    // ------------------------------------------------ tienda
    await cerrar(); await ui(() => { const u = window.__ui; u.izq = 'tienda'; u.der = 'inv'; u.tiendaTipo = 'herrero'; const c = JSON.parse(JSON.stringify(window.__largo)); c.uid = window.__T.O.nuevoUid(); u.tienda = [{ o: c, x: 0, y: 0 }]; window.__enTienda = c; }); await espera(700);
    await tap(...await celda('tienda', 0, 1), 600);
    await revisaFicha('tienda', 'Comprar'); await foto('5_tienda');
    await tocaBoton('Cerrar');
    { const e = await ui(() => { const e = window.__juego().heroe.d.bolsa.find((q) => q.o === window.__largo); return e && [e.x, e.y]; }); await tap(...await celda('bolsa', e[0], e[1] + 1), 600); }
    await revisaFicha('bolsa con tienda', 'Vender'); await foto('6_vender');
    if (!ANTES) { const oro = await ui(() => window.__juego().heroe.d.oro); await tocaBoton('Vender'); ok(await ui((oro) => window.__juego().heroe.d.oro > oro && !window.__juego().heroe.d.bolsa.some((e) => e.o === window.__largo), oro), '«Vender» lo vende'); }
    // ------------------------------------------------ corto: igual que antes
    await cerrar(); await ui(() => { window.__ui.der = 'inv'; }); await espera(500);
    await tap(...await celda('bolsa', 4, 0), 600);
    const fc = await revisaFicha('corto', 'Equipar'); await foto('7_corto');
    if (fc && !ANTES) {
      const viejo = await ui(() => { window.__fichaSinScroll = true; const g = window.__fichaGeo(); window.__fichaSinScroll = false; return g; });
      ok(!fc.g.barra && fc.g.cols === 1 && viejo.x === fc.g.x && viejo.y === fc.g.y && viejo.w === fc.g.w && viejo.hh === fc.g.hh, `el corto sale igual que antes (${fc.g.w}x${fc.g.hh} y antes ${viejo.w}x${viejo.hh})`);
    }
  } else {
    // ------------------------------------------------ PC: el tooltip
    const geo = () => ui(() => window.__tooltipGeo);
    const revisaTip = async (nombre) => {
      const g = await geo(); if (!g) { ok(false, `${nombre}: sin tooltip`); return null; }
      ok(g.x >= 2 && g.y >= 2 && g.x + g.w <= L.W - 2 && g.y + g.h <= L.H - 2, `${nombre}: el tooltip entra en la pantalla (${g.x},${g.y} ${Math.round(g.w)}x${Math.round(g.h)} en ${L.W}x${L.H}, largo ${g.largo}${g.largo ? `, dos columnas ${g.dos}, rueda ${g.corta}` : ''})`);
      return g;
    };
    const cB = await celda('bolsa', 0, 1);
    await sobre(...cB, 500); await revisaTip('bolsa'); await foto('1_bolsa');
    if (!ANTES) {
      const g = await geo();
      if (g.corta) { await p.mouse.wheel(0, 300); await espera(200); await p.mouse.wheel(0, 300); await espera(300); const d = await desliz('tooltip'); ok(d && d.y > 0, `la rueda desliza el tooltip (${d && d.y} de ${d && d.max})`); await foto('1_bolsa_rueda'); }
      await der(...cB, 500); ok(await ui(() => window.__juego().heroe.d.equipo.arma === window.__largo), 'clic derecho lo equipa');
      const r = await ui(() => window.__casillasEquipo.arma); await sobre(r[0] + r[2] / 2, r[1] + r[3] / 2, 500); await revisaTip('equipo'); await foto('2_equipo');
      await ui(() => { const d = window.__juego().heroe.d; d.equipo.arma = window.__puesto; d.bolsa.length = 0; d.bolsa.push({ o: window.__largo, x: 0, y: 0, b: 0 }, { o: window.__corto, x: 4, y: 0, b: 0 }); });
    }
    await cerrar(); await ui(() => { const u = window.__ui, j = window.__juego(); u.izq = 'cofre'; u.der = 'inv'; u.cofre = []; u.cofreX = j.heroe.x; u.cofreY = j.heroe.y; }); await espera(700);
    { const e = await ui(() => { const e = window.__juego().heroe.d.bolsa.find((q) => q.o === window.__largo); return e && [e.x, e.y]; }); const c = await celda('bolsa', e[0], e[1] + 1); await sobre(...c, 500); await revisaTip('bolsa con baúl'); await foto('3_baul_bolsa'); await der(...c, 500); }
    ok(await ui(() => window.__ui.cofre.some((e) => e.o === window.__largo)), 'clic derecho lo pasa al baúl');
    { const e = await ui(() => { const e = window.__ui.cofre.find((q) => q.o === window.__largo); return e && [e.x, e.y]; }); if (e) { const c = await celda('cofre', e[0], e[1] + 1); await sobre(...c, 500); await revisaTip('baúl'); await foto('4_baul'); await der(...c, 500); } }
    await cerrar(); await ui(() => { const u = window.__ui; u.izq = 'tienda'; u.der = 'inv'; u.tiendaTipo = 'herrero'; const c = JSON.parse(JSON.stringify(window.__largo)); c.uid = window.__T.O.nuevoUid(); u.tienda = [{ o: c, x: 0, y: 0 }]; }); await espera(700);
    { const c = await celda('tienda', 0, 1); await sobre(...c, 500); await revisaTip('tienda'); await foto('5_tienda'); }
    { const e = await ui(() => { const e = window.__juego().heroe.d.bolsa.find((q) => q.o === window.__largo); return e && [e.x, e.y]; });
      if (e) { const c = await celda('bolsa', e[0], e[1] + 1); await sobre(...c, 500); const g = await revisaTip('bolsa con tienda'); await foto('6_vender');
        if (g && g.largo && !ANTES) ok(g.pieY < g.y + g.h - 10, 'el pie (vender por) queda fijo dentro del tooltip');
        const oro = await ui(() => window.__juego().heroe.d.oro); await der(...c, 500); ok(await ui((oro) => window.__juego().heroe.d.oro > oro, oro), 'clic derecho lo vende'); } }
    await cerrar(); await ui(() => { window.__ui.der = 'inv'; }); await espera(500);
    await sobre(...await celda('bolsa', 4, 0), 500); const gc = await revisaTip('corto'); await foto('7_corto');
    if (!ANTES) ok(gc && !gc.largo, 'el corto sale con el tooltip de siempre');
  }
  if (errs.length) console.log('errores de la página:', errs.slice(0, 5));
  ok(!errs.some((e) => !/HTTP 404/.test(e)), 'sin errores en la página');
  await b.close();
  console.log(fallas.length ? `\n${fallas.length} FALLAS` : '\ntodo bien');
  process.exit(fallas.length && !ANTES ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
