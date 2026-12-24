// Lo nuevo en el teléfono y el iPad, con toques de verdad (CDP, `touchscreen.tap` y arrastres con Input.dispatchTouchEvent):
// identificar (el botón de la ficha, el tomo y el sabio), los frascos (el del cinturón apunta solo, la mira con «Tirar» y con un
// toque en el suelo), el relicario (abrir, meter con «Al relicario» y fundir), el cofre con llave, Hald y el Ceniciento, la
// palanca con el aguante, el cambio de arma (forjado y clásico), el cadáver, el reinicio con el «Sí», la hoja de vida, el título
// (el rosetón tocado) y el nombre de la clase según el cuerpo. Cada objetivo de toque que se usa se mide en la pantalla de
// verdad (puntos CSS, con la transformación del panel): falla si alguno mide menos de 44.
//   CHROMIUM=/opt/pw-browsers/chromium URL=http://127.0.0.1:5202/ node juego/herramientas/t2100_tactil.cjs [movil|ipad] [partes]
//   partes: nombre,identificar,frascos,relicario,cofre,hald,palanca,armas,clasico,cadaver,reinicio,hoja,titulo (por omisión todo)
// Capturas en /tmp/requiem-pruebas/tactil/<vista>.
const fs = require('fs');
const { entrar } = require('./comun_pruebas.cjs');
const vista = process.argv[2] || 'movil';
const PARTES = (process.argv[3] || 'nombre,identificar,frascos,relicario,cofre,hald,palanca,armas,cadaver,reinicio,hoja,titulo,clasico').split(',');
const URL = process.env.URL || 'http://127.0.0.1:5202/';
const SAL = `/tmp/requiem-pruebas/tactil/${vista}`; fs.mkdirSync(SAL, { recursive: true });
const fallas = [], chicos = [];
const ok = (c, m) => { if (!c) fallas.push(m); console.log((c ? 'ok    ' : 'FALLA ') + m); };
const AJ = "d.aspecto = { genero: 'h' }; d.dificultad = 1; d.actosHechos = [1,2,3,4,5,6,7]; d.oro = 400000; d.fue = 80; d.des = 80; d.puntosAtrib = 10; d.puntosHab = 6; d.jugado = 7200;";
(async () => {
  const { b, p, L, errs } = await entrar(vista, 'cazadora', 30, URL, AJ);
  await p.evaluate(() => { window.__medirBotones = true; });
  // (tanda 4) ¿un punto de la pantalla (CSS) cae sobre algo del HUD (botones, cinturón, reliquia, orbes, mira)? Ese toque es del HUD
  await p.evaluate(() => { window.__tapadoHud = (sx, sy) => { const c = document.getElementById('juego').getBoundingClientRect(), k = c.width / window.__vista().W, m = 8;
    const en = (r) => r && sx >= c.left + r[0] * k - m && sx <= c.left + (r[0] + r[2]) * k + m && sy >= c.top + r[1] * k - m && sy <= c.top + (r[1] + r[3]) * k + m;
    const hud = (window.__hud && window.__hud().hud) || {};
    return (window.__toques || []).some((q) => en(q.r)) || Object.values(hud).some((r) => Array.isArray(r) && en(r))
      || Object.values(window.__botonesVistos || {}).some((q) => performance.now() - q.t < 400 && sx >= q.r[0] - m && sx <= q.r[0] + q.r[2] + m && sy >= q.r[1] - m && sy <= q.r[1] + q.r[3] + m); }; });
  const cdp = await p.context().newCDPSession(p);
  const css = (x, y) => [L.l + x * L.k, L.t + y * L.k];
  const tap = async (x, y, espera = 350) => { await p.touchscreen.tap(x, y); await p.waitForTimeout(espera); };
  const foto = (n) => p.screenshot({ path: `${SAL}/${n}.png` });
  const medir = (id, r, k = 1) => { const w = r[2] * k, h = r[3] * k; if (Math.min(w, h) < 43.5) chicos.push(`${id} ${w.toFixed(1)}x${h.toFixed(1)}`); return [w, h]; };
  // un botón dibujado con `boton` (comun.ts), por su texto: espera a que se dibuje y lo toca en el medio
  const boton = async (re, toca = true) => {
    for (let i = 0; i < 20; i++) {
      const v = await p.evaluate((src) => { const r = new RegExp(src), ah = performance.now(); const e = Object.entries(window.__botonesVistos || {}).filter(([k, q]) => r.test(k) && ah - q.t < 400 && q.activo); return e.length ? e[e.length - 1] : null; }, re.source);
      if (v) { medir('boton ' + v[0], v[1].r); if (toca) await tap(v[1].r[0] + v[1].r[2] / 2, v[1].r[1] + v[1].r[3] / 2); return v; }
      await p.waitForTimeout(150);
    }
    return null;
  };
  // un botón del HUD táctil (hud_tactil.ts, `__toques`, en puntos del lienzo)
  const toque = async (id, toca = true) => { const busca = () => p.evaluate((id) => { const t = (window.__toques || []).find((q) => q.id === id); return t && t.r; }, id); let r = await busca(); if (!r && id !== 'filaBtn' && await toque('filaBtn')) { await p.waitForTimeout(400); r = await busca(); } if (!r) return null; // (el teléfono en pelea: con la fila de arriba recogida se abre primero con su botón)
 medir('hud ' + id, r, L.k); if (toca) { const [x, y] = css(r[0] + r[2] / 2, r[1] + r[3] / 2); await tap(x, y); } return r; };
  // la ficha táctil del objeto: sus botones (en puntos del lienzo)
  const ficha = async (re) => { const bs = await p.evaluate(() => window.__ficha && window.__ficha()); if (!bs) return null; for (const q of bs) medir('ficha ' + q.txt, q.r, L.k); const q = bs.find((x) => re.test(x.txt)); if (q) { const [x, y] = css(q.r[0] + q.r[2] / 2, q.r[1] + q.r[3] / 2); await tap(x, y); } return { botones: bs.map((x) => x.txt), q: q && q.txt }; };
  let casilla = 0; const celda = async (cx, cy) => { const rej = await p.evaluate(() => JSON.parse(JSON.stringify(window.__rejillas.bolsa))); casilla = rej.C * L.k; return css(rej.x + (cx + 0.5) * rej.C, rej.y + (cy + 0.5) * rej.C); };
  const cerrar = () => p.evaluate(() => { const u = window.__ui; u.izq = null; u.der = null; u.ficha = null; u.mapa = false; u.confirmar = null; });
  const zona = async (id) => { await p.evaluate((id) => window.__ir(id, 'centro'), id); await p.waitForFunction((id) => window.__juego()?.zona?.id === id && window.__estado() === 'juego', id, { timeout: 60000 }); await p.waitForTimeout(1500); await p.evaluate(() => { const j = window.__juego(); j.monstruos = j.monstruos.filter((m) => m.dueno); j.heroe.vida = j.heroe.vidaMax; }); };
  const aPueblo = () => zona('a1_refugio');

  // ------------------------------------------------------------------ el nombre de la clase según el cuerpo
  if (PARTES.includes('nombre')) {
    await toque('btn_pers'); await p.waitForTimeout(500); await foto('nombre_ficha');
    const n = await p.evaluate(async () => { const C = await import('/src/datos/clases.ts'); const d = window.__juego().heroe.d; return { yo: C.nombreClaseDe(d)[0], en: C.nombreClaseDe(d)[1], ella: C.nombreClase('templario', 'm')[0], monja: C.nombreClase('monje', 'm')[0], arc: C.nombreClase('arcanista', 'h')[0], base: C.nombreClase('cazadora')[0] }; });
    ok(n.yo === 'Cazador' && n.en === 'Hunter' && n.ella === 'Templaria' && n.monja === 'Monja' && n.arc === 'Arcanista' && n.base === 'Cazadora', `nombre según el cuerpo: ${JSON.stringify(n)}`);
    await cerrar();
  }

  // ------------------------------------------------------------------ identificar
  if (PARTES.includes('identificar')) {
    await p.evaluate(() => { const { O, ID, D2 } = window.__T, d = window.__juego().heroe.d; d.bolsa.length = 0;
      window.__r1 = ID.marcarSinIdentificar(O.crearObjeto(28, 'raro')); window.__r2 = ID.marcarSinIdentificar(O.crearObjeto(28, 'raro')); window.__r3 = ID.marcarSinIdentificar(O.crearObjeto(28, 'raro'));
      window.__r1.w = window.__r2.w = window.__r3.w = 1; window.__r1.h = window.__r2.h = window.__r3.h = 1;
      d.bolsa.push({ o: window.__r1, x: 0, y: 0, b: 0 }, { o: window.__r2, x: 2, y: 0, b: 0 }, { o: D2.crearTomo(3), x: 9, y: 0, b: 0 }, { o: window.__r3, x: 4, y: 0, b: 0 }); });
    await toque('btn_inv'); await p.waitForTimeout(700);
    // 1) el botón «Identificar» de la ficha del objeto
    await tap(...await celda(0, 0)); await foto('id_ficha');
    const f1 = await ficha(/^Identificar$/);
    await p.waitForTimeout(400);
    ok(f1 && f1.q && await p.evaluate(() => window.__r1.identificado === undefined), `la ficha del objeto sin identificar trae «Identificar» y lo identifica (${f1 && f1.botones.join(', ')})`);
    // 2) el tomo: «Identificar» en su ficha y un toque en el objeto
    await tap(...await celda(9, 0));
    const f2 = await ficha(/^Identificar$/);
    const modo = await p.evaluate(() => window.__d2.modoId());
    await foto('id_modo');
    await tap(...await celda(2, 0), 500);
    ok(f2 && f2.q && modo && await p.evaluate(() => window.__r2.identificado === undefined), 'el tomo: «Identificar» y un toque en el objeto');
    // 3) el sabio (Odrán): la opción de su diálogo, tocada
    await cerrar(); await p.evaluate(() => { const j = window.__juego(), n = j.npcs.find((q) => q.npc === 'odran'); if (n) { j.heroe.x = n.x + 1.2; j.heroe.y = n.y + 1.2; } window.__hablarCon('odran'); }); await p.waitForTimeout(700); await foto('id_sabio');
    const op = await boton(/^(Identificar|Identify)/);
    await p.waitForTimeout(1200);
    ok(op && await p.evaluate(() => window.__r3.identificado === undefined), `el sabio identifica con un toque (${op && op[0]})`);
    await cerrar();
  }

  // ------------------------------------------------------------------ relicario
  if (PARTES.includes('relicario')) {
    await p.evaluate(() => { const { O, D, D2 } = window.__T, d = window.__juego().heroe.d; d.bolsa.length = 0;
      const g = D.GEMAS.find((x) => x.calidad === 0).id; const gema = () => ({ uid: O.nuevoUid(), tipo: 'gema', base: g, rareza: 'normal', nombre: ['', ''], nivel: 1, stats: [], durab: 0, durabMax: 0, huecos: 0, engarces: [], w: 1, h: 1, precio: 1 });
      window.__rel = D2.crearRelicario(); d.bolsa.push({ o: window.__rel, x: 0, y: 0, b: 0 }, { o: gema(), x: 3, y: 0, b: 0 }, { o: gema(), x: 4, y: 0, b: 0 }, { o: gema(), x: 5, y: 0, b: 0 }); window.__gemaBase = g; });
    await toque('btn_inv'); await p.waitForTimeout(700);
    await tap(...await celda(0, 0)); const f = await ficha(/^Abrir$/); await p.waitForTimeout(600);
    ok(f && f.q && await p.evaluate(() => window.__ui.izq === 'relicario'), 'el relicario se abre desde su ficha');
    for (const cx of [3, 4, 5]) { await tap(...await celda(cx, 0)); await ficha(/^Al relicario$/); }
    const dentro = await p.evaluate(() => (window.__rel.contenido || []).length);
    await foto('rel_lleno');
    // (tanda 2 de la revisión de Fable: en el teléfono el relicario es una pestaña de la pantalla entera)
    if (await p.evaluate(() => window.__ui.vistaMovilDe !== undefined && window.__ui.der === 'inv')) { await boton(/^vm_otro$/); await p.waitForTimeout(400); await foto('rel_vista'); }
    const fb = await boton(/^Fundir$/); await p.waitForTimeout(1800); await foto('rel_fundido');
    const r = await p.evaluate(() => ({ n: (window.__rel.contenido || []).length, base: window.__rel.contenido?.[0]?.o.base, antes: window.__gemaBase }));
    ok(dentro === 3 && fb && r.n === 1 && r.base !== r.antes, `meter con «Al relicario» y «Fundir» con un toque (${dentro} adentro, sale ${r.base})`);
    await cerrar();
  }

  // ------------------------------------------------------------------ frascos
  if (PARTES.includes('frascos')) {
    await zona('a1_paramo');
    // (tanda 4: el zombi en un punto de piso a la vista del héroe: con un muro o el arroyo en medio el frasco no lo ve y la prueba fallaba)
    const pos = await p.evaluate(async () => { const Z = await import('/src/mundo/zona.ts'); const j = window.__juego(), h = j.heroe, M = window.__mundo, { O } = window.__T, d = h.d;
      let zx = h.x + 3.2, zy = h.y + 2.6; for (const [dx, dy] of [[3.2, 2.6], [-3.2, 2.6], [3.2, -2.6], [-3.2, -2.6], [4, 0], [-4, 0], [0, 4], [0, -4], [2.5, 2.5]]) { const x = h.x + dx, y = h.y + dy; if (Z.pasable(j.zona, x, y) && Z.lineaLibre(j.zona, h.x, h.y, x, y)) { zx = x; zy = y; break; } }
      const m = M.crearMonstruo(window.__T.MON.MONSTRUOS.zombi, 20, zx, zy, 0, 0); m.estado = 'dormido'; m.vida = m.vidaMax = 1e6; j.monstruos.push(m); window.__z = m;
      d.cinturon[0] = Object.assign(O.crearPocion('fuego', 1), { cantidad: 3 }); d.tiposCinturon[0] = 'fuego';
      d.bolsa.length = 0; d.bolsa.push({ o: Object.assign(O.crearPocion('veneno', 1), { cantidad: 3 }), x: 0, y: 0, b: 0 });
      // el último toque en la otra punta de la pantalla: antes el frasco caía ahí
      window.__T.D2M.cursorMundo(h.x - 6, h.y - 6); h.dir = 'se'; return [m.x, m.y]; });
    await p.waitForTimeout(600);
    // (tanda 4: el proyectil se espera hasta 1,5 s, no 80 ms: con la nube cargada el toque se atiende uno o dos cuadros después y la prueba
    //  fallaba al azar; y el zombi se mide donde está al tirar, no donde se puso: se corre un poco al apartarse del muro)
    const proy0 = () => p.evaluate(() => window.__juego().proyectiles.filter((q) => q.arco).map((q) => [q.arco.x1, q.arco.y1]));
    const proy = async () => { for (let i = 0; i < 30; i++) { const r = await proy0(); if (r.length) return r; await p.waitForTimeout(50); } return []; };
    const zpos = () => p.evaluate(() => [window.__z.x, window.__z.y]);
    await toque('poc0'); await p.waitForTimeout(80);
    const a1 = (await proy())[0]; pos.splice(0, 2, ...(await zpos()));
    ok(a1 && Math.hypot(a1[0] - pos[0], a1[1] - pos[1]) < 0.8, `el frasco del cinturón apunta al zombi (cae en ${a1 && a1.map((v) => v.toFixed(1))}, el zombi en ${pos.map((v) => v.toFixed(1))})`);
    await p.waitForTimeout(1200);
    // la mira: «Tirar» de la ficha, la mira sobre el zombi y «Tirar» arriba
    await toque('btn_inv'); await p.waitForTimeout(600); await tap(...await celda(0, 0)); await ficha(/^Tirar$/); await p.waitForTimeout(500);
    await foto('frasco_mira');
    const bt = await boton(/^mira_tirar$/); await p.waitForTimeout(80);
    const a2 = (await proy())[0]; pos.splice(0, 2, ...(await zpos()));
    ok(bt && a2 && Math.hypot(a2[0] - pos[0], a2[1] - pos[1]) < 0.8, `la mira con «Tirar» al más cercano (${a2 && a2.map((v) => v.toFixed(1))})`);
    await p.waitForTimeout(1200);
    // la mira con un toque en el suelo, lejos del zombi
    await toque('btn_inv'); await p.waitForTimeout(600); await tap(...await celda(0, 0)); await ficha(/^Tirar$/); await p.waitForTimeout(500);
    // (tanda 4: el punto del suelo no puede caer debajo de un botón del HUD o de la mira: ese toque es del botón, y la prueba fallaba al azar;
    //  y se espera 900 ms desde «Tirar»: el toque que llega en los 350 ms después de cerrar la bolsa es del cierre, como en el juego)
    await p.waitForTimeout(400);
    const meta = await p.evaluate(async () => { const Z = await import('/src/mundo/zona.ts'), j = window.__juego(), h = j.heroe, c = document.getElementById('juego').getBoundingClientRect(), k = c.width / window.__vista().W;
      const tapado = window.__tapadoHud;
      for (const [dx, dy] of [[-1.5, 3], [1.5, 3], [-3, 1], [3, -1], [-1, -3], [2, 2], [-2.5, -1], [1, 3.5], [-3, 2.5], [3.5, 0.5]]) { const x = h.x + dx, y = h.y + dy, sp = window.__aPant(x, y); if (Z.pasable(j.zona, x, y) && Math.hypot(x - window.__z.x, y - window.__z.y) > 2.5 && !tapado(sp[0], sp[1])) return [x, y]; } return [h.x - 1.5, h.y + 3]; });
    const s = await p.evaluate(([x, y]) => window.__aPant(x, y), meta); await tap(s[0], s[1], 80);
    const a3 = (await proy())[0];
    ok(a3 && Math.hypot(a3[0] - meta[0], a3[1] - meta[1]) < 1, `la mira con un toque en el suelo cae ahí (${a3 && a3.map((v) => v.toFixed(1))} contra ${meta.map((v) => v.toFixed(1))})`);
    await p.waitForTimeout(1000);
    // y «Guardar» no tira nada
    await toque('btn_inv'); await p.waitForTimeout(600); await tap(...await celda(0, 0)); await ficha(/^Tirar$/); await p.waitForTimeout(400);
    const bg = await boton(/^mira_guardar$/); await p.waitForTimeout(200);
    const g = await p.evaluate(() => ({ mira: !!window.__T.D2M.mira.o, quedan: window.__juego().heroe.d.bolsa[0]?.o.cantidad }));
    ok(bg && !g.mira && g.quedan === 1, `«Guardar» guarda el frasco (${JSON.stringify(g)})`);
    await p.evaluate(() => { window.__z.muerto = true; const M = window.__T.D2M.mira; if (M) M.o = null; });
    await cerrar();
  }

  // ------------------------------------------------------------------ cofre con llave (la Cripta)
  if (PARTES.includes('cofre')) {
    await zona('a1_cripta');
    const c = await p.evaluate(() => { const j = window.__juego(), d = j.heroe.d; const o = j.zona.objetos.find((q) => q.tag === 'cofre' && (q.id === 'cofre_noble' || q.dato?.escondido)); if (!o) return null; window.__cofre = o;
      d.bolsa = d.bolsa.filter((e) => e.o.tipo !== 'llave'); j.heroe.x = o.cx + 0.5 + 1.4; j.heroe.y = o.cy + 0.5 + 1.4; j.heroe.camino = null; return [o.cx + 0.5, o.cy + 0.5, o.id]; });
    ok(!!c, `hay un cofre que pide llave (${c && c[2]})`);
    if (c) {
      await p.waitForTimeout(700);
      const tocar = async () => { const s = await p.evaluate(([x, y]) => window.__aPant(x, y - 0.2), c); await tap(s[0], s[1], 1600); };
      await tocar(); await foto('cofre_cerrado');
      const v0 = await p.evaluate(() => window.__cofre.v);
      await p.evaluate(() => { const { D2, H } = window.__T; H.meterEnBolsa(window.__juego().heroe.d, D2.crearLlave(2)); });
      await tocar(); await foto('cofre_abierto');
      const v1 = await p.evaluate(() => ({ v: window.__cofre.v, llaves: window.__T.D2.llavesDe(window.__juego().heroe.d) }));
      ok(!/abri|abiert/.test(v0) && /abri|abiert/.test(v1.v) && v1.llaves === 1, `tocar el cofre: sin llave no abre (${v0}), con llave abre y la gasta (${v1.v}, quedan ${v1.llaves})`);
    }
  }

  // ------------------------------------------------------------------ Hald y el Ceniciento
  if (PARTES.includes('hald')) {
    await aPueblo(); await cerrar();
    await p.evaluate(() => { const j = window.__juego(), n = j.npcs.find((q) => q.npc === 'hald'); j.heroe.x = n.x + 1.2; j.heroe.y = n.y + 1.2; window.__hablarCon('hald'); });
    await p.waitForTimeout(700); await foto('hald_dialogo');
    const b1 = await boton(/^(Contratar|Cambiar de Ceniciento)/); await p.waitForTimeout(500); await foto('hald_oficios');
    const b2 = await boton(/^una Vela/); await p.waitForTimeout(700);
    const mg = await p.evaluate(() => window.__juego().heroe.d.merc);
    ok(b1 && b2 && mg && mg.tipo === 'vela', `contratar a Hald con toques (${mg && mg.nombre && mg.nombre[0]})`);
    await cerrar(); await toque('btn_inv'); await p.waitForTimeout(1200); await foto('hald_panel');
    const pm = await p.evaluate(() => window.__rectsMerc && window.__rectsMerc());
    if (pm) for (const [k, r] of Object.entries(pm)) medir('ceniciento ' + k, r);
    ok(!!pm, `el panel del Ceniciento se ve con el inventario (${pm ? Object.keys(pm).join(', ') : 'sin rectángulos'})`);
    await cerrar();
  }

  // ------------------------------------------------------------------ la palanca con el aguante
  if (PARTES.includes('palanca')) {
    await zona('a1_paramo');
    // (tanda 4: el héroe en un claro: con el arroyo o un muro hacia donde empuja la palanca se paraba y la prueba fallaba al azar)
    await p.evaluate(() => { const j = window.__juego(), z = j.zona, h = j.heroe; j.heroe.tCombate = j.t; let mejor = null, md = 0;
      for (let y = 12; y < z.H - 12; y += 2) for (let x = 12; x < z.W - 12; x += 2) { let libre = true; for (let dy = -7; dy <= 7 && libre; dy++) for (let dx = -7; dx <= 7; dx++) if (z.bloq[(y + dy) * z.W + x + dx]) { libre = false; break; } if (!libre) continue;
        const d = -Math.hypot(x - h.x, y - h.y); if (!mejor || d > md) { md = d; mejor = [x, y]; } }
      if (mejor) { h.x = mejor[0] + 0.5; h.y = mejor[1] + 0.5; h.camino = null; h.destino = null; } });
    await p.waitForTimeout(800);
    const x0 = L.l + L.W * L.k * 0.18, y0 = L.t + L.H * L.k * 0.72;
    const a0 = await p.evaluate(() => window.__reglas.aguanteDe(window.__juego().heroe).v);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x0, y: y0 }] });
    for (let i = 1; i <= 8; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x0 + i * 8, y: y0 - i * 2 }] }); await p.waitForTimeout(30); }
    for (let i = 0; i < 20; i++) { await p.evaluate(() => { const j = window.__juego(); j.heroe.tCombate = j.t; }); await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x0 + 64 + (i % 2), y: y0 - 16 }] }); await p.waitForTimeout(100); }
    await foto('palanca_aguante');
    const a1 = await p.evaluate(() => ({ ...window.__reglas.aguanteDe(window.__juego().heroe), acc: window.__juego().heroe.acc }));
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    ok(a1.v < a0 - 3 && a1.acc === 'correr', `la palanca corre y gasta aguante (${Math.round(a0)} a ${Math.round(a1.v)}, ${a1.acc})`);
    // la placa del aguante con la palanca suelta: se sigue viendo mientras no está lleno
    await p.waitForTimeout(400); await foto('palanca_suelta');
    const vis = await p.evaluate(() => window.__aguanteVisto && window.__aguanteVisto());
    ok(vis, `el aguante se ve con la palanca suelta (${vis})`);
  }

  // ------------------------------------------------------------------ cambio de arma (forjado)
  if (PARTES.includes('armas')) {
    await p.evaluate(() => { const { O, D } = window.__T, j = window.__juego(), d = j.heroe.d; d.armas2 = { arma: O.crearBase(D.BASES.find((b) => b.familia === 'espada'), 20) }; window.__mundo.recalc(j); });
    await cerrar(); await p.waitForTimeout(300);
    const a0 = await p.evaluate(() => window.__juego().heroe.d.juegoArmas || 0);
    const r = await toque('armasBtn'); await p.waitForTimeout(400);
    const a1 = await p.evaluate(() => window.__juego().heroe.d.juegoArmas || 0);
    await foto('armas_forjado');
    ok(r && a1 !== a0, `el botón del cambio de arma (forjado): ${a0} a ${a1}`);
  }

  // ------------------------------------------------------------------ el cadáver
  if (PARTES.includes('cadaver')) {
    await zona('a1_paramo');
    // (tanda 4: el cuerpo en un punto de piso al que se llega y a la vista; en el juego queda donde cayó el héroe, que siempre se pisa)
    const c = await p.evaluate(async () => { const Z = await import('/src/mundo/zona.ts'); const { O, D } = window.__T, j = window.__juego(), h = j.heroe, d = h.d; const e = O.crearBase(D.BASES.find((b) => b.familia === 'espada'), 20);
      let cx = h.x + 2.5, cy = h.y + 1.5; for (const [dx, dy] of [[2.5, 1.5], [-2.5, 1.5], [2.5, -1.5], [-2.5, -1.5], [3, 0], [-3, 0], [0, 3], [0, -3], [-2, -2], [2, -2]]) { const x = h.x + dx, y = h.y + dy, sp = window.__aPant(x, y - 0.3); if (Z.pasable(j.zona, x, y) && Z.lineaLibre(j.zona, h.x, h.y, x, y) && !window.__tapadoHud(sp[0], sp[1])) { cx = x; cy = y; break; } }
      d.cadaveres = [{ zona: 'a1_paramo', x: cx, y: cy, t: Date.now(), equipo: { arma: e } }]; window.__espada = e; window.__hc = [h.x, h.y]; return [cx, cy]; });
    await p.evaluate(() => window.__ir('a1_paramo', 'centro')); await p.waitForTimeout(2500);
    await p.evaluate(() => { const j = window.__juego(), h = j.heroe; j.monstruos = j.monstruos.filter((m) => m.dueno); h.x = window.__hc[0]; h.y = window.__hc[1]; h.camino = null; });
    await p.waitForTimeout(800); await foto('cadaver');
    const s = await p.evaluate(([x, y]) => window.__aPant(x, y - 0.3), c);
    const enPunto = await p.evaluate(([sx, sy]) => { const r = document.getElementById('juego').getBoundingClientRect(), k = r.width / window.__vista().W; return window.__picksEn((sx - r.left) / k, (sy - r.top) / k); }, s);
    await tap(s[0], s[1], 200);
    const diag = await p.evaluate(() => { const j = window.__juego(), h = j.heroe, c0 = (h.d.cadaveres || [])[0]; return { h: [+h.x.toFixed(2), +h.y.toFixed(2)], dest: h.destino, acc: h.acc, c: c0 && [c0.x, c0.y], mira: !!(window.__T.D2M.mira && window.__T.D2M.mira.o), ui: [window.__ui.izq, window.__ui.der] }; });
    for (let i = 0; i < 30; i++) { await p.waitForTimeout(150); if (!(await p.evaluate(() => (window.__juego().heroe.d.cadaveres || []).length))) break; }
    const r = await p.evaluate(() => { const d = window.__juego().heroe.d; return { cuerpos: (d.cadaveres || []).length, tiene: [...Object.values(d.equipo), ...d.bolsa.map((e) => e.o)].includes(window.__espada) }; });
    if (r.cuerpos) console.log('diag cadaver', JSON.stringify(diag), 'blancos en el punto', JSON.stringify(enPunto), 'toque', s.map((v) => Math.round(v)));
    ok(r.cuerpos === 0 && r.tiene, `tocar el cuerpo lo recupera (${JSON.stringify(r)})`);
  }

  // ------------------------------------------------------------------ reinicio con Lys
  if (PARTES.includes('reinicio')) {
    await aPueblo(); await cerrar();
    await p.evaluate(() => { const d = window.__juego().heroe.d; d.reinicios = []; d.habs = Object.assign(d.habs, {}); window.__ph0 = d.puntosHab; });
    await p.evaluate(() => { const j = window.__juego(), n = j.npcs.find((q) => q.npc === 'lys'); if (n) { j.heroe.x = n.x + 1.2; j.heroe.y = n.y + 1.2; } window.__hablarCon('lys'); }); await p.waitForTimeout(700); await foto('reinicio_dialogo');
    if (await boton(/^Ahora no$/, false)) { await boton(/^Ahora no$/); await p.waitForTimeout(400); } // (Lys a veces ofrece un encargo primero)
    const b1 = await boton(/^Olvidar lo aprendido/); await p.waitForTimeout(500); await foto('reinicio_confirmar');
    const si = await boton(/^Sí$/); await p.waitForTimeout(600);
    const r = await p.evaluate(() => ({ re: window.__juego().heroe.d.reinicios, ph: window.__juego().heroe.d.puntosHab, ph0: window.__ph0 }));
    ok(b1 && si && JSON.stringify(r.re) === '[1]', `reinicio de Lys con el «Sí» tocado (${JSON.stringify(r)})`);
    await cerrar();
  }

  // ------------------------------------------------------------------ hoja de vida y título
  if (PARTES.includes('hoja')) {
    await cerrar(); await toque('btn_pers'); await p.waitForTimeout(600);
    const b1 = await boton(/^hoja_abrir$/);
    await p.waitForTimeout(700); await foto('hoja');
    ok(b1 && await p.evaluate(() => window.__ui.izq === 'hoja'), `la hoja de vida se abre con un toque (${b1 && b1[0]})`);
    await cerrar();
  }
  if (PARTES.includes('titulo')) {
    await cerrar(); await p.waitForTimeout(300);
    const r = await toque('roseton'); await p.waitForTimeout(400); await foto('titulo_roseton');
    const vis = await p.evaluate(() => window.__pistaTactil && window.__pistaTactil());
    ok(r && vis, 'tocar el rosetón muestra el nivel con el título');
    await toque('roseton'); await p.waitForTimeout(300);
    ok(!(await p.evaluate(() => window.__pistaTactil())), 'otro toque la cierra');
  }
  console.log('errores', errs.slice(0, 5));
  ok(!errs.some((e) => /TypeError|ReferenceError|is not a function|undefined is not/.test(e)), 'sin errores de página');
  await b.close();

  // ------------------------------------------------------------------ el HUD clásico: el cambio de arma y el rosetón
  if (PARTES.includes('clasico')) {
    process.env.HUD = '0';
    const e2 = await entrar(vista, 'cazadora', 30, URL, AJ + " d.armas2 = {}; ");
    const { p: p2, L: L2 } = e2;
    await p2.evaluate(() => { const { O, D } = window.__T, j = window.__juego(), d = j.heroe.d; d.armas2 = { arma: O.crearBase(D.BASES.find((b) => b.familia === 'espada'), 20) }; window.__mundo.recalc(j); });
    await p2.waitForTimeout(600);
    const r = await p2.evaluate(() => { const t = (window.__toques || []).find((q) => q.id === 'armasBtn'); return t && t.r; });
    const a0 = await p2.evaluate(() => window.__juego().heroe.d.juegoArmas || 0);
    if (r) { medir('clasico armasBtn', r, L2.k); await p2.touchscreen.tap(L2.l + (r[0] + r[2] / 2) * L2.k, L2.t + (r[1] + r[3] / 2) * L2.k); await p2.waitForTimeout(400); }
    const a1 = await p2.evaluate(() => window.__juego().heroe.d.juegoArmas || 0);
    await p2.screenshot({ path: `${SAL}/clasico_armas.png` });
    ok(r && a1 !== a0, `el cambio de arma en el HUD clásico (${a0} a ${a1})`);
    const rr = await p2.evaluate(() => { const t = (window.__toques || []).find((q) => q.id === 'roseton'); return t && t.r; });
    if (rr) { medir('clasico roseton', rr, L2.k); await p2.touchscreen.tap(L2.l + (rr[0] + rr[2] / 2) * L2.k, L2.t + (rr[1] + rr[3] / 2) * L2.k); await p2.waitForTimeout(400); }
    await p2.screenshot({ path: `${SAL}/clasico_roseton.png` });
    ok(rr && await p2.evaluate(() => window.__pistaTactil()), 'el rosetón del clásico también se toca');
    await e2.b.close();
  }
  console.log(`casilla de la bolsa: ${casilla.toFixed(1)} pt (la rejilla de 10 x 4 del inventario; no entra en la cuenta)`);
  console.log('toques chicos:', chicos.length ? [...new Set(chicos)].join(' | ') : 'ninguno');
  if (chicos.length) fallas.push('toques de menos de 44 pt');
  console.log(fallas.length ? `FALLAN ${fallas.length}: ${fallas.join(' / ')}` : 'todo ok');
  process.exit(fallas.length ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
