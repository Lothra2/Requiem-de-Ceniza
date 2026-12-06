// t2996: los poderes del alquimista (copia de t2988, el monje), todos y su golpe con la ballesta, SIEMPRE en el modo B (render/alquimista.ts). Copia de t2963 (el templario) con lo
// de t2966: el nigromante con su equipo raro de nivel 30 (siempre el mismo: báculo o vara, casco, pecho, guantes, cinto, botas), se
// espera a que el pintor del 3D la tenga entera y que lo que se ve sea lo suyo (`__fuenteVeraz.ult === 'propio'`), y en cada poder
// se comprueba `__modoAnim === 'b'` (si no, FALLA). Cuadros con el reloj del juego controlado (25 por segundo).
// Uso: CHROMIUM=... URL=http://127.0.0.1:5228/ node t2996_alquimista.cjs <etiqueta> [pc|movil] [ids]
// BANDERAS=__alquimistaVieja el antes. N= cuadros por poder (36). Salida /tmp/requiem-pruebas/alquimista/<et>/<vista>/<id>_<n>.png, <id>_pos.json, datos.json.
// (el websocket de Vite mudo: otra sesión edita y la página no se recarga a mitad)
{ const pw = require('playwright'), L0 = pw.chromium.launch.bind(pw.chromium); pw.chromium.launch = async (o) => { const b = await L0(o), nc = b.newContext.bind(b); b.newContext = async (...a) => { const c = await nc(...a); await c.routeWebSocket(/.*/, () => {}); return c; }; return b; }; }
const { entrar } = require('./comun_pruebas.cjs');
const fs = require('fs'), { execSync } = require('child_process');
const LARGOS = { torreta: 60, nube_toxica: 56, lluvia_acida: 60, miasma: 50, frasco_peste: 56, bomba_humo: 56, gran_crisol: 56, bomba_cluster: 50, bomba_ignea: 48, frasco_helado: 44, frasco_rayo: 44, destilar: 40, elixir: 40, tonico_hierro: 40, panacea_negra: 48, virote_dragon: 44, tormenta_virotes: 40, virote_explosivo: 40, virote_escarcha: 40, virote_veneno: 44, virote_tormenta: 40 };
(async () => {
  const [et, vista = 'pc', ids0] = process.argv.slice(2);
  const URLB = (process.env.URL || 'http://127.0.0.1:5219/').replace(/\?.*$/, '') + '?modo=b';
  const BASE = process.env.DIR || '/tmp/requiem-pruebas/alquimista', D0 = `${BASE}/${et}/${vista}`; let D = D0; fs.rmSync(D, { recursive: true, force: true }); fs.mkdirSync(D, { recursive: true });
  process.on('unhandledRejection', (e) => { console.log('FALLA', String(e).slice(0, 300)); process.exit(1); });
  const { b, p, errs } = await entrar(vista, 'alquimista', 30, URLB, "d.id = 'alq1';");
  await p.evaluate(() => window.__ir('a2_dunas')); await p.waitForTimeout(5000);
  await p.evaluate(() => { const T = window.__T, j = window.__juego(), d = j.heroe.d, R0 = Math.random; Math.random = ((s) => () => (s = (s * 16807) % 2147483647) / 2147483647)(4242);
    const sirve = T.O.sirveA('alquimista');
    for (const sl of ['arma', 'cabeza', 'torso', 'manos', 'cinturon', 'pies']) { const f = (bb) => bb.ranura === sl && sirve(bb) && (sl !== 'arma' || /ballesta/.test(bb.familia ?? ''));
      let o = null; for (let k = 0; k < 12 && !o; k++) { try { o = T.O.crearObjeto(30, 'raro', f); } catch { o = null; } if (o && T.D.BASES && !f(T.D.BASES.find((x) => x.id === o.base) ?? { ranura: sl })) o = null; }
      if (o) { o.identificado = true; o.durab = o.durabMax; d.equipo[sl] = o; } }
    Math.random = R0; window.__mundo.recalc(j); window.__firmaEsperada = T.H.firmaVisual(d); window.__armaAlq = d.equipo.arma?.base; });
  // EQUIPO=archivo.json: el mismo equipo siempre (el azar de objetos.ts es el Math.random guardado al cargar: la semilla no alcanza).
  // Si el archivo no existe se escribe con el que salió; si existe, se pone ese equipo tal cual (antes y después visten igual).
  if (process.env.EQUIPO) { if (fs.existsSync(process.env.EQUIPO)) { const eq = JSON.parse(fs.readFileSync(process.env.EQUIPO, 'utf8'));
      await p.evaluate((eq) => { const T = window.__T, j = window.__juego(), d = j.heroe.d; for (const sl of Object.keys(eq)) d.equipo[sl] = eq[sl]; window.__mundo.recalc(j); window.__firmaEsperada = T.H.firmaVisual(d); window.__armaAlq = d.equipo.arma?.base; }, eq);
      console.log('equipo de', process.env.EQUIPO); }
    else { fs.writeFileSync(process.env.EQUIPO, JSON.stringify(await p.evaluate(() => { const d = window.__juego().heroe.d, o = {}; for (const sl of ['arma', 'cabeza', 'torso', 'manos', 'cinturon', 'pies']) if (d.equipo[sl]) o[sl] = d.equipo[sl]; return o; }))); console.log('equipo escrito en', process.env.EQUIPO); } }
  console.log('firma', await p.evaluate(() => window.__firmaEsperada));
  if (!process.env.RAPIDO && (await p.evaluate(() => window.__firmaEsperada)) === 'base') { console.log('FALLA el equipo no llegó al pintor del B (firma base: ¿el B se está empacando?)'); process.exit(1); }
  console.log('arma', await p.evaluate(() => window.__armaAlq));
  { const t0 = Date.now(); let r = null; for (let i = 0; i < (process.env.RAPIDO ? 1 : 600); i++) { await p.waitForTimeout(500); r = await p.evaluate(() => { const j = window.__juego(); return { modo: window.__modoAnim, f: j.firma === window.__firmaEsperada, pr: window.__T.P.progresoPintura }; }); if (r.f && r.pr >= 1) break; }
    console.log('pintor', JSON.stringify(r), ((Date.now() - t0) / 1000).toFixed(0) + ' s'); if (process.env.RAPIDO) console.log('RAPIDO: sin esperar al pintor (solo para depurar el dibujo, no vale como medida)'); if (r.modo !== 'b') { console.log('FALLA no es el modo B'); process.exit(1); } }
  await p.evaluate((n) => { window.__limpio = n; }, +process.env.LIMPIO || 20);
  await p.evaluate(() => { const j = window.__juego(), z = j.zona, h = j.heroe; window.__sinLluvia = true; window.__sinNumeros = true; window.__sinAmbientePfx = true; let mejor = null, md = 0;
    for (const [rl, ls] of [[10, 34], [9, 28], [8, 22], [7, 12]]) { if (mejor) break; for (let y = 20; y < z.H - 20; y += 2) for (let x = 20; x < z.W - 20; x += 2) { let libre = true; for (let dy = -rl; dy <= rl && libre; dy++) for (let dx = -rl; dx <= rl; dx++) if (z.bloq[(y + dy) * z.W + x + dx] || !z.pisos?.length && false) { libre = false; break; } if (!libre) continue;
      let lejos = true; for (const sa of z.salidas) if (Math.hypot(sa.cx - x, sa.cy - y) < ls) lejos = false; if (!lejos) continue;
      let d = 99; for (const o of z.objetos) d = Math.min(d, Math.hypot(o.cx - x, o.cy - y)); if (d > md) { md = d; mejor = [x, y]; } } }
    window.__sitioOk = !!mejor;
    if (!mejor) mejor = [Math.floor(h.x), Math.floor(h.y)];
    h.x = mejor[0] + 0.5; h.y = mejor[1] + 0.5; h.camino = null; window.__sitio = [h.x, h.y]; j.monstruos = []; j.npcs.length = 0; j.portal = null;
    z.objetos = z.objetos.filter((o) => Math.hypot(o.cx + 0.5 - h.x, o.cy + 0.5 - h.y) > (window.__limpio || 20)); if (z.explorado) z.explorado.fill(1);
    // (las salidas cerca no: su umbral giraba detrás de la heroína y tapaba los poderes; solo en la prueba)
    z.salidas = z.salidas.filter((sa) => Math.hypot(sa.cx - h.x, sa.cy - h.y) > 20); });
  console.log('sitio', await p.evaluate(() => [window.__sitioOk, window.__sitio]));
  { const t0 = Date.now(); let v = null; for (let i = 0; i < (process.env.RAPIDO ? 1 : 600); i++) { await p.waitForTimeout(500); v = await p.evaluate(() => { const j = window.__juego(), h = j.heroe; h.dir = 'se'; h.acc = 'quieto'; return { fuente: window.__fuenteVeraz?.ult, pr: window.__T.P.progresoPintura, f: j.firma === window.__firmaEsperada }; }); if (v.fuente === 'propio' && v.pr >= 1 && v.f) break; }
    console.log('pintado', JSON.stringify(v), ((Date.now() - t0) / 1000).toFixed(0) + ' s'); if (!process.env.RAPIDO && v.fuente !== 'propio') { console.log('FALLA el héroe no quedó pintado con lo suyo'); process.exit(1); } await p.waitForTimeout(2000); }
  const ids = ids0 ? ids0.split(',') : await p.evaluate(async () => { const C = await import('/src/datos/clases.ts'); return ['ataque', ...C.HABILIDADES.filter((x) => x.clase === 'alquimista' && x.tipo !== 'pasiva').map((x) => x.id)]; });
  console.log('poderes', ids.join(','));
  if (process.env.BANDERAS) await p.evaluate((bs) => { for (const x of bs) window[x.split('=')[0]] = x.includes('=') ? +x.split('=')[1] : true; }, process.env.BANDERAS.split(',').filter(Boolean));
  const preparar = (id) => p.evaluate(async ([id, process_REM]) => { const j = window.__juego(), h = j.heroe, M = window.__mundo, Dm = await import('/src/datos/monstruos.ts'), C = await import('/src/datos/clases.ts');
    for (const x of C.HABILIDADES) if (x.clase === h.d.clase) h.d.habs[x.id] = 8;
    h.x = window.__sitio[0]; h.y = window.__sitio[1]; h.camino = null; h.destino = null; h.objetivo = null; h.acc = 'quieto'; h.t = 0; h.muerto = false; h.vida = h.vidaMax = 1e6; h.mana = h.c.manaMax = 1e5; h.recargas = {}; h.buffs = {}; h.dir = 'se';
    h.tempestad = 0; h.huracan = 0; h.frascos = 40; j.torretas.length = 0; if (h.combo) { const hbx = C.HABILIDADES.find((x) => x.id === id); h.combo.paso = 0; h.combo.t = j.t + 0.6; } h.salto = null;  M.recalc(j); (h.d.thor ??= {}).descanso = 1e9;
    j.sacudida = 0; j.congela = 0; j.patada = null; j.monstruos = []; j.efectos.length = 0; j.proyectiles.length = 0; j.areas.length = 0; j.particulas.length = 0; j.numeros.length = 0; j.manchas.length = 0; j.suelo && (j.suelo.length = 0);
    if (j.cadenas) j.cadenas.length = 0; if (j.golpesPoder) j.golpesPoder.length = 0; window.__apagarSuelos?.(); for (const f of window.__limpiadores ?? []) f();
    const hb = C.HABILIDADES.find((x) => x.id === id), cerca = (hb && (hb.tipo === 'nova' || hb.tipo === 'golpe' || hb.tipo === 'buff' || hb.enHeroe));
    // (los zombis a la derecha del héroe en pantalla, por delante: el héroe mira a 'se', de tres cuartos, y no lo tapan)
    const pos = cerca ? [[1.4, -1.3], [2.3, -0.9], [1.9, -2.2], [3.0, -1.8]] : [[3.6, -1.2], [4.3, -0.8], [4.0, -1.9], [4.8, -1.3]];
    window.__ms = pos.map(([dx, dy]) => { const m = M.crearMonstruo(Dm.MONSTRUOS['zombi'], 10, h.x + dx, h.y + dy, 0, 0); m.vida = m.vidaMax = 1e5; m.estado = 'dormido'; m.x0 = m.x; m.y0 = m.y; j.monstruos.push(m); return m; });
    // los cadáveres: para lo que los pide (reventar, comer, levantar) cuatro zombis muertos junto al primer blanco
    if (hb && (hb.efecto === 'cadaver' || (hb.tipo === 'invocar' && id !== 'legion_ceniza'))) { window.__cads = []; for (let i = 0; i < 4; i++) { const c = M.crearMonstruo(Dm.MONSTRUOS['zombi'], 10, h.x + 3.6 + (i % 2) * 0.9, h.y + 1.0 + (i >> 1) * 0.8, 0, 0); c.vida = 0; c.muerto = true; c.estado = 'dormido'; c.acc = 'morir'; c.t = 5; c.tMuerto = 5; j.monstruos.push(c); window.__cads.push(c); } }
    // la Ofrenda pide siervos: dos esqueletos levantados de antemano
    if (hb?.tipo === 'golpe') window.__ms[0].x0 = window.__ms[0].x = h.x + 1.0, window.__ms[0].y0 = window.__ms[0].y = h.y - 0.9; }, [id, !!process.env.REMATE]);
  await p.evaluate(() => { window.__usar = (j, id, m) => { const h = j.heroe; if (/^(explosion_cadaver|cosecha_osario|festin_tumba|alzar_esqueleto|sabueso_osario|mago_hueso|marcha_fosa|golem_sangre)$/.test(id) && window.__cads?.length) { const c = window.__cads.find((q) => !q.usado) ?? window.__cads[0]; window.__mundo.usarHabilidad(j, id, c.x + 0.4, c.y + 0.3, null, false); return; } if (id === 'torreta') { window.__mundo.usarHabilidad(j, id, h.x + 2.4, h.y + 0.9, null, false); return; } window.__mundo.usarHabilidad(j, id, m.x, m.y, m, false); }; });
  // calentamiento en tiempo real: que bajen los atlas de lanzar y de cada efecto
  if (!process.env.RAPIDO) for (const id of ids) { await preparar(id); await p.evaluate((id) => { const j = window.__juego(), m = window.__ms[0]; window.__usar(j, id, m); }, id); await p.waitForTimeout(1400); }
  await p.evaluate(() => { const j = window.__juego(), m = window.__ms?.[0]; if (m) { j.heroe.recargas = {}; window.__mundo.usarHabilidad(j, 'ataque', m.x, m.y, m, false); } });
  for (let i = 0; i < (process.env.RAPIDO ? 0 : 60); i++) { const r = await p.evaluate(() => { const f = window.__posesB; if (!f || window.__posesViejas || !window.__capaB?.poses?.[window.__juego().heroe.d.clase]) return null; const x = f(); return x.hechos.length && !x.cola && !x.ocupado ? x.hechos.length : x.hechos.length ? -x.hechos.length : 0; }); if (r === null || r > 0) break; await p.waitForTimeout(4000); }
  // COSTO=1: lo que cuesta render/arcanista.ts por cuadro, en tiempo real, con el poder lanzado cada 1,6 s contra los zombis (`__alquimistaMs`)
  if (process.env.COSTO) { const costo = {};
    for (const id of ids) { if (id === 'ataque') continue; await preparar(id); await p.evaluate(() => { window.__medirAlquimista = true; window.__alquimistaMs = { ms: 0, cuadros: 0 }; window.__alquimistaKind = {}; });
      const t0 = Date.now(); while (Date.now() - t0 < +(process.env.SEG || 5) * 1000) { await p.evaluate((id) => { const j = window.__juego(), h = j.heroe, m = window.__ms[0]; h.recargas = {}; h.mana = 1e5; h.frascos = 40; j.torretas.length = Math.min(j.torretas.length, 2); for (const q of window.__ms) { q.x = q.x0; q.y = q.y0; q.vida = q.vidaMax; } if (h.acc !== 'lanzar' && h.acc !== 'atacar') window.__usar(j, id, m); }, id); await p.waitForTimeout(+(process.env.INTERVALO || 1600)); }
      const r = await p.evaluate(() => window.__alquimistaMs); costo[id] = +(r.ms / Math.max(1, r.cuadros)).toFixed(3); console.log('costo', id, costo[id], 'ms por cuadro', r.cuadros, 'cuadros');
      if (process.env.PARTES) console.log('  partes', JSON.stringify(await p.evaluate((n) => { const o = {}; for (const [k, v] of Object.entries(window.__alquimistaKind ?? {})) o[k] = +(v / n).toFixed(3); window.__alquimistaKind = {}; return o; }, r.cuadros))); }
    await p.evaluate(() => { window.__medirAlquimista = false; }); fs.writeFileSync(`${D}/costo.json`, JSON.stringify(costo)); }
  if (process.env.SOLO_COSTO) { await b.close(); process.exit(0); }
  // la sonda de sonidos: cada Sonido.efecto pedido con el reloj del juego (para ver que cada poder suena a su hora)
  await p.evaluate(async () => { const S = (await import('/src/audio/sonido.ts')).Sonido; if (S.__sonda) return; const o = S.efecto.bind(S); S.__sonda = true; window.__sonidos = []; S.efecto = (id, op) => { try { window.__sonidos.push([id, +window.__juego().t.toFixed(3)]); } catch {} return o(id, op); }; });
  await p.evaluate(() => { window.__anotarCuadros = true; }); await p.clock.install(); await p.clock.pauseAt(new Date(Date.now() + 5000)); for (let i = 0; i < 20; i++) await p.clock.runFor(40);
  const VW = vista === 'movil' ? 844 : 1280, VH = vista === 'movil' ? 390 : 720;
  const caja = vista === 'movil' ? { x: 0, y: 0, width: VW, height: VH } : { x: 640 - 260, y: 300 - 200, width: 520, height: 400 }, N0 = +(process.env.N || 36);
  // VARIOS='et1:__a,__b;et2:' captura los mismos poderes con cada juego de banderas en la misma sesión (mismo equipo, mismo sitio,
  // mismo pintor): cada uno en <DIR>/<et_i>/<vista>. Sin VARIOS, una sola pasada con la etiqueta de siempre.
  const variantes = process.env.VARIOS ? process.env.VARIOS.split(';').filter(Boolean).map((v) => { const [e, b = ''] = v.split(':'); return [e, b.split(',').filter(Boolean)]; }) : [[et, null]];
  let banderasAnt = [];
  for (const [etv, bvs] of variantes) { const D = etv === et ? D0 : `${BASE}/${etv}/${vista}`; if (etv !== et) { fs.rmSync(D, { recursive: true, force: true }); fs.mkdirSync(D, { recursive: true }); }
  if (bvs) { await p.evaluate(([a, b]) => { for (const x of a) delete window[x.split("=")[0]]; for (const x of b) window[x.split('=')[0]] = x.includes('=') ? +x.split('=')[1] : true; }, [banderasAnt, bvs]); banderasAnt = bvs; console.log('variante', etv, bvs.join(',') || '(ninguna)'); }
  const todos = {};
  for (const id of ids) {
    await preparar(id); for (let i = 0; i < 15; i++) await p.clock.runFor(40);
    // la Ofrenda pide siervos: dos esqueletos levantados de antemano de los cadáveres (el lanzar se deja terminar)
    if (id === 'ofrenda') { for (let k = 0; k < 2; k++) { await p.evaluate((k) => { const j = window.__juego(), h = j.heroe, c = window.__cads[k] ?? window.__cads[0]; h.recargas = {}; window.__mundo.usarHabilidad(j, 'alzar_esqueleto', c.x, c.y, null, false); }, k); for (let i = 0; i < 30; i++) await p.clock.runFor(40); }
      await p.evaluate(() => { const h = window.__juego().heroe; h.recargas = {}; h.acc = 'quieto'; h.t = 0; h.x = window.__sitio[0]; h.y = window.__sitio[1]; window.__siervos = window.__juego().monstruos.filter((m) => m.dueno && !m.muerto).length; }); console.log('siervos', await p.evaluate(() => window.__siervos)); } await p.evaluate(() => { if (window.__sonidos) window.__sonidos.length = 0; });
    const datos = [], N = LARGOS[id] ?? N0;
    for (let i = 0; i < N; i++) {
      if (i === 3) await p.evaluate((id) => { const j = window.__juego(), m = window.__ms[0]; window.__usar(j, id, m); }, id);
      await p.clock.runFor(40);
      if (!process.env.SUELTOS) await p.evaluate(() => { const j = window.__juego(); for (const m of window.__ms ?? []) if (!m.muerto) { m.x = m.x0; m.y = m.y0; m.camino = null; if (m.acc === 'caminar' || m.acc === 'correr' || m.acc === 'atacar') { m.acc = 'quieto'; m.t = 0; } } });
      await p.screenshot({ path: `${D}/${id}_${String(i).padStart(3, '0')}.png`, clip: caja });
      datos.push(await p.evaluate(() => { const j = window.__juego(), h = j.heroe, v = h.visto || {};
        return { tj: +j.t.toFixed(3), modo: window.__modoAnim, fuente: window.__fuenteVeraz?.ult ?? null, acc: h.acc, t: +(h.t ?? 0).toFixed(3), g: +(h.golpeEn ?? 0).toFixed(3), golpeo: !!h.golpeo, vi: v.acc, i: v.i, ef: j.efectos.length, pr: j.proyectiles.length, ar: j.areas.length }; }));
    }
    { const sn = await p.evaluate(() => { const r = window.__sonidos.slice(); window.__sonidos.length = 0; return r; }); const t0 = datos[3]?.t0j ?? 0; fs.writeFileSync(`${D}/${id}_sonidos.json`, JSON.stringify(sn)); console.log('  sonidos', sn.map(([k, t]) => k + '@' + t).join(' ')); }
    if (process.env.DBG) console.log('  dbg', JSON.stringify(await p.evaluate(() => ({ ef: (window.__alqEf ?? []).slice(-12), fx: (window.__alquimistaPrueba?.fxs ?? []).map((f) => f.k + ':' + (f.id ?? '')).slice(0, 30), areas: window.__juego().areas.map((a) => [a.efecto, a.hab, a.habDibujo, +a.t.toFixed(2), a.dur]), pr: window.__juego().proyectiles.map((q) => [q.hab?.id, q.efecto, +q.x.toFixed(1), +q.y.toFixed(1), q.z]) }))));
    const malos = datos.filter((d) => d.modo !== 'b'); if (malos.length) { console.log('FALLA', id, 'no está en el modo B'); process.exit(1); }
    todos[id] = datos;
    fs.writeFileSync(`${D}/${id}_pos.json`, JSON.stringify(await p.evaluate((c) => { const j = window.__juego(), h = j.heroe, m = (window.__ms ?? [])[0], a = (e) => { const [x, y] = window.__aPant(e.x, e.y); return [x - c.x, y - c.y]; }; return { heroe: a(h), blanco: m ? a(m) : null }; }, caja)));
    try { execSync(`ffmpeg -y -loglevel error -framerate 25 -i ${D}/${id}_%03d.png -c:v libx264 -pix_fmt yuv420p -crf 18 ${D}/${id}.mp4`); } catch (e) { console.log('ffmpeg', String(e).slice(0, 160)); }
    const g = datos.findIndex((d, k) => k >= 3 && d.golpeo && d.acc !== 'quieto');
    console.log(id, 'golpe en cuadro', g, 'modo', datos[5]?.modo, 'se ve', datos[5]?.fuente, 'visto', g >= 0 ? `${datos[g].vi} ${datos[g].i}` : '-');
  }
  fs.writeFileSync(`${D}/datos.json`, JSON.stringify({ caja, ids, todos }));
  }
  // COMBO=1: un combo a velocidad real (el reloj a 25 por segundo), los zombis sueltos que mueren y vuelven, en mp4
  if (process.env.COMBO) { const C = `${D}/combo`; fs.mkdirSync(C, { recursive: true }); let n = 0;
    await preparar('ataque'); await p.evaluate(async () => { const j = window.__juego(), h = j.heroe, M = window.__mundo, Dm = await import('/src/datos/monstruos.ts'); j.monstruos = [];
      window.__ms = [[1.3, -1.2], [1.9, -0.5], [2.4, -1.9], [3.6, -1.2], [4.2, -2.4], [2.2, -2.9], [4.8, -0.6]].map(([dx, dy]) => { const m = M.crearMonstruo(Dm.MONSTRUOS['zombi'], 10, h.x + dx, h.y + dy, 0, 0); m.vida = m.vidaMax = 2500; m.estado = 'dormido'; m.x0 = m.x; m.y0 = m.y; j.monstruos.push(m); return m; });
      window.__cads = []; for (let i = 0; i < 8; i++) { const c = M.crearMonstruo(Dm.MONSTRUOS['zombi'], 10, h.x + 2.4 + (i % 4) * 0.8, h.y + 1.4 + (i >> 2) * 0.9, 0, 0); c.vida = 0; c.muerto = true; c.estado = 'dormido'; c.acc = 'morir'; c.t = 5; c.tMuerto = 5; j.monstruos.push(c); window.__cads.push(c); } });
    const cuadro = async () => { await p.clock.runFor(40); await p.evaluate(() => { const j = window.__juego(), h = j.heroe; h.mana = h.c.manaMax; h.frascos = 40; if (j.suelo) j.suelo.length = 0; for (const m of window.__ms) { if (m.muerto && m.tMuerto > 1.6) { m.muerto = false; m.vida = m.vidaMax; m.acc = 'quieto'; m.t = 0; m.tMuerto = 0; m.x = m.x0; m.y = m.y0; } if (!m.muerto) { m.x = m.x0; m.y = m.y0; m.camino = null; if (m.acc === 'caminar' || m.acc === 'atacar') m.acc = 'quieto'; } } }); await p.screenshot({ path: `${C}/c_${String(n++).padStart(4, '0')}.png`, clip: { x: 640 - 320, y: 300 - 220, width: 640, height: 440 } }); };
    const COMBO = [['tonico_hierro', 20], ['virote_perforante', 12], ['rafaga_virotes', 14], ['virote_lastre', 14], ['bomba_ignea', 26], ['frasco_helado', 26], ['virote_escarcha', 16], ['frasco_rayo', 26], ['virote_tormenta', 16], ['nube_toxica', 22], ['virote_veneno', 16], ['frasco_peste', 26], ['miasma', 22], ['torreta', 30], ['bomba_humo', 26], ['virote_explosivo', 20], ['tormenta_virotes', 20], ['bomba_cluster', 34], ['lluvia_acida', 36], ['virote_dragon', 30], ['gran_crisol', 46], ['panacea_negra', 40]];
    for (let i = 0; i < 8; i++) await cuadro();
    for (const [id, k] of COMBO) { await p.evaluate((id) => { const j = window.__juego(), h = j.heroe, m = window.__ms.filter((q) => !q.muerto)[1] ?? window.__ms[0]; h.recargas = {};  window.__usar(j, id, m); }, id); for (let i = 0; i < k; i++) await cuadro(); }
    execSync(`ffmpeg -y -loglevel error -framerate 25 -i ${C}/c_%04d.png -c:v libx264 -pix_fmt yuv420p -crf 18 ${BASE}/combo_${et}.mp4`); console.log('combo', n, 'cuadros', `${BASE}/combo_${et}.mp4`); }
  console.log('errores', errs.filter((e) => !/404/.test(e)).slice(0, 3));
  await b.close();
})();
