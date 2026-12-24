// t2966: las auras del templario a su radio de verdad (render/aura_grande.ts). Para cada aura el héroe la enciende en las dunas con
// ocho zombis alrededor (a 1,5 a 6 casillas, quietos) y Thor a su lado; se mide lo que cuesta por cuadro en tiempo real
// (`__auraMs`, el sello, las partículas y las marcas; y `__templarioMs`, lo de pie de templario.ts) y se graban cuadros con el
// reloj del juego controlado (25 por segundo) para las láminas y el blanco.
// Uso: CHROMIUM=... URL=http://127.0.0.1:5217/ node t2966_auras.cjs <etiqueta> [pc|pc1080|movil] [auras]
// BANDERAS=__aurasChicas el antes. VIDEO=1 además graba 3 s por aura con los zombis sueltos (mp4 a velocidad real). SEG= segundos de costo.
// Salida /tmp/requiem-pruebas/auras/<etiqueta>/<vista>/<aura>_<n>.png, <aura>_pos.json, costo.json.
// (otro agente edita archivos del juego mientras corre: el websocket de Vite queda mudo y la página no se recarga a mitad)
{ const pw = require('playwright'), L0 = pw.chromium.launch.bind(pw.chromium); pw.chromium.launch = async (o) => { const b = await L0(o), nc = b.newContext.bind(b); b.newContext = async (...a) => { const c = await nc(...a); await c.routeWebSocket(/.*/, () => {}); return c; }; return b; }; }
const { entrar } = require('./comun_pruebas.cjs');
const fs = require('fs'), { execSync } = require('child_process');
const AURAS = ['aura_fuerza', 'aura_oracion', 'aura_espinas', 'aura_firmeza', 'aura_llama', 'aura_presteza', 'aura_conviccion'];
(async () => {
  const [et, vista = 'pc', lista] = process.argv.slice(2), auras = lista ? lista.split(',') : AURAS;
  // (el modo B por omisión: es el que juega Rick; MODO=actual para el de los sprites viejos)
  const URLB = (process.env.URL || 'http://127.0.0.1:5217/').replace(/\?.*$/, '') + (process.env.MODO === 'actual' ? '' : '?modo=b');
  const D = `/tmp/requiem-pruebas/auras/${et}/${vista}`; fs.rmSync(D, { recursive: true, force: true }); fs.mkdirSync(D, { recursive: true });
  process.on('unhandledRejection', (e) => { console.log('FALLA', String(e).slice(0, 300)); process.exit(1); });
  const { b, p, errs } = await entrar(vista, 'templario', 30, URLB, "d.id = 'auras1';");
  await p.evaluate((z) => window.__ir(z), process.env.ZONA || 'a2_dunas'); await p.waitForTimeout(5000);
  // el templario con su equipo de nivel 30 (raro: espada o maza, escudo, casco, pecho, guantes, cinto y botas), siempre el mismo,
  // y se espera a que el pintor (el 3D en el modo B) lo tenga pintado entero y que lo que se ve sea lo suyo (`__fuenteVeraz`)
  await p.evaluate(() => { const T = window.__T, j = window.__juego(), d = j.heroe.d, R0 = Math.random; Math.random = ((s) => () => (s = (s * 16807) % 2147483647) / 2147483647)(4242);
    const sirve = T.O.sirveA('templario');
    for (const sl of ['arma', 'izq', 'cabeza', 'torso', 'manos', 'cinturon', 'pies']) { const f = (bb) => bb.ranura === sl && sirve(bb) && (sl !== 'izq' || bb.familia === 'escudo') && (sl !== 'arma' || !bb.dosManos);
      let o = null; for (let k = 0; k < 8 && !o; k++) { try { o = T.O.crearObjeto(30, 'raro', f); } catch { o = null; } if (o && T.D.BASES && !f(T.D.BASES.find((x) => x.id === o.base) ?? { ranura: sl })) o = null; }
      if (o) { o.identificado = true; o.durab = o.durabMax; d.equipo[sl] = o; } }
    Math.random = R0; window.__mundo.recalc(j); window.__firmaEsperada = T.H.firmaVisual(d); });
  { const t0 = Date.now(); let r = null; for (let i = 0; i < 480; i++) { await p.waitForTimeout(500); r = await p.evaluate(() => { const j = window.__juego(); return { modo: window.__modoAnim, f: j.firma === window.__firmaEsperada, pr: window.__T.P.progresoPintura }; }); if (r.f && r.pr >= 1) break; }
    console.log('pintor', JSON.stringify(r), ((Date.now() - t0) / 1000).toFixed(0) + ' s'); if (r.modo !== 'b' && process.env.MODO !== 'actual') { console.log('FALLA no es el modo B'); process.exit(1); } }
  await p.evaluate(() => { const j = window.__juego(), z = j.zona, h = j.heroe; window.__sinLluvia = true; window.__sinAmbientePfx = true; let mejor = null, md = 0;
    for (let y = 18; y < z.H - 18; y += 2) for (let x = 18; x < z.W - 18; x += 2) { let libre = true; for (let dy = -8; dy <= 8 && libre; dy++) for (let dx = -8; dx <= 8; dx++) if (z.bloq[(y + dy) * z.W + x + dx]) { libre = false; break; } if (!libre) continue;
      let lejos = true; for (const sa of z.salidas) if (Math.hypot(sa.cx - x, sa.cy - y) < 22) lejos = false; if (!lejos) continue;
      let d = 99; for (const o of z.objetos) d = Math.min(d, Math.hypot(o.cx - x, o.cy - y)); if (d > md) { md = d; mejor = [x, y]; } }
    if (!mejor) mejor = [Math.floor(h.x), Math.floor(h.y)];
    h.x = mejor[0] + 0.5; h.y = mejor[1] + 0.5; h.camino = null; window.__sitio = [h.x, h.y]; j.monstruos = j.monstruos.filter((m) => m.invocaId === 'thor'); j.npcs.length = 0; j.portal = null;
    z.objetos = z.objetos.filter((o) => Math.hypot(o.cx + 0.5 - h.x, o.cy + 0.5 - h.y) > 13); if (z.explorado) z.explorado.fill(1); });
  const preparar = (id, sueltos) => p.evaluate(async ([id, sueltos]) => { const j = window.__juego(), h = j.heroe, M = window.__mundo, Dm = await import('/src/datos/monstruos.ts'), C = await import('/src/datos/clases.ts');
    for (const x of C.HABILIDADES) if (x.clase === h.d.clase) h.d.habs[x.id] = 8;
    h.x = window.__sitio[0]; h.y = window.__sitio[1]; h.camino = null; h.destino = null; h.objetivo = null; h.acc = 'quieto'; h.t = 0; h.muerto = false; h.vida = h.vidaMax = 1e7; h.mana = h.c.manaMax = 1e6; h.recargas = {}; h.buffs = {}; h.dir = 'se';
    h.d.aura = id; h.d.der = id; j.portal = null; M.recalc(j); j.efectos.length = 0; j.proyectiles.length = 0; j.areas.length = 0; j.numeros.length = 0; for (const f of window.__limpiadores ?? []) f();
    const thor = j.monstruos.find((m) => m.invocaId === 'thor'); j.monstruos = thor ? [thor] : []; if (thor) { thor.x = h.x - 1.2; thor.y = h.y + 0.6; thor.camino = null; }
    const pos = [[1.6, -1.2], [2.6, 0.4], [3.4, -2.6], [-2.2, 2.4], [4.6, 1.8], [-3.4, -1.6], [1.2, 3.6], [5.4, -0.6]];
    window.__ms = pos.map(([dx, dy]) => { const m = M.crearMonstruo(Dm.MONSTRUOS['zombi'], 10, h.x + dx, h.y + dy, 0, 0); m.vida = m.vidaMax = 1e7; m.estado = sueltos ? 'alerta' : 'dormido'; m.fx = m.x; m.fy = m.y; j.monstruos.push(m); return m; }); }, [id, !!sueltos]);
  const fijar = () => p.evaluate(() => { const j = window.__juego(), h = j.heroe; h.x = window.__sitio[0]; h.y = window.__sitio[1]; for (const m of window.__ms ?? []) if (!m.muerto) { m.x = m.fx; m.y = m.fy; m.camino = null; m.estado = 'dormido'; if (m.acc !== 'quieto') { m.acc = 'quieto'; m.t = 0; } } });
  const veraz = () => p.evaluate(() => ({ modo: window.__modoAnim, fuente: window.__fuenteVeraz?.ult ?? null, firma: (window.__juego().firma || '').slice(0, 24) }));
  { const t0 = Date.now(); let v = null; for (let i = 0; i < 600; i++) { await p.waitForTimeout(500); v = await p.evaluate(() => { const j = window.__juego(), h = j.heroe; h.dir = 'se'; h.acc = 'quieto'; return { fuente: window.__fuenteVeraz?.ult, pr: window.__T.P.progresoPintura, f: j.firma === window.__firmaEsperada }; }); if (v.fuente === 'propio' && v.pr >= 1 && v.f) break; }
    console.log('pintado', JSON.stringify(v), ((Date.now() - t0) / 1000).toFixed(0) + ' s'); await p.waitForTimeout(3000); }
  // lo que cuesta, en tiempo real
  const costo = {};
  for (const id of auras) { await preparar(id); await p.waitForTimeout(1500);
    await p.evaluate(() => { window.__medirAura = true; window.__auraMs = { ms: 0, cuadros: 0 }; window.__medirTemplario = true; window.__templarioMs = { ms: 0, cuadros: 0 }; });
    const t0 = Date.now(); while (Date.now() - t0 < +(process.env.SEG || 6) * 1000) { await fijar(); await p.waitForTimeout(300); }
    await p.evaluate((m) => { window.__auraBancoMover = m; window.__auraBancoMs = null; window.__auraBanco = 300; }, !!process.env.MOVER); let banco = null; for (let i = 0; i < 40 && !banco; i++) { await p.waitForTimeout(250); banco = await p.evaluate(() => window.__auraBancoMs); }
    const r = await p.evaluate(() => ({ a: window.__auraMs, t: window.__templarioMs }));
    costo[id] = { aura: +(r.a.ms / Math.max(1, r.a.cuadros)).toFixed(3), por: Object.fromEntries(Object.entries(r.a.por ?? {}).map(([k, v]) => [k, +(v / r.a.cuadros).toFixed(3)])), cuadros: r.a.cuadros, banco, templario: +(r.t.ms / Math.max(1, r.t.cuadros)).toFixed(3) };
    console.log(id, 'ms por cuadro, aura grande', costo[id].aura, 'templario.ts', costo[id].templario, 'cuadros', r.a.cuadros, JSON.stringify(costo[id].por), 'banco (300 veces)', banco && `mascara ${(banco.mascara ?? 0).toFixed(3)} dibujo ${banco.dibujo.toFixed(3)} seguir ${banco.seguir.toFixed(3)} items ${banco.items}`); }
  await p.evaluate(() => { window.__medirAura = false; window.__medirTemplario = false; });
  fs.writeFileSync(`${D}/costo.json`, JSON.stringify(costo));
  // cuadros con el reloj controlado
  await p.clock.install(); await p.clock.pauseAt(new Date(Date.now() + 5000)); for (let i = 0; i < 20; i++) await p.clock.runFor(40);
  const N = +(process.env.N || 80);
  for (const id of auras) { await preparar(id); for (let i = 0; i < 25; i++) { await p.clock.runFor(40); await fijar(); }
    for (let i = 0; i < N; i++) { await p.clock.runFor(40); await fijar(); if (i % 4 === 0) await p.screenshot({ path: `${D}/${id}_${String(i / 4).padStart(3, '0')}.png` }); }
    const vz = await veraz(); console.log('  ', id, 'modo', vz.modo, 'se ve', vz.fuente, vz.firma);
    fs.writeFileSync(`${D}/${id}_pos.json`, JSON.stringify(await p.evaluate(() => { const j = window.__juego(), h = j.heroe, m = window.__ms[0], a = (e) => window.__aPant(e.x, e.y); return { heroe: a(h), blanco: a(m) }; })));
    console.log('cuadros', id); }
  if (process.env.VIDEO) { const V = `${D}/video`; fs.mkdirSync(V, { recursive: true }); let n = 0;
    for (const id of auras) { await preparar(id, true); for (let i = 0; i < 10; i++) await p.clock.runFor(40);
      for (let i = 0; i < 75; i++) { await p.clock.runFor(40); await p.evaluate(() => { const h = window.__juego().heroe; h.x = window.__sitio[0]; h.y = window.__sitio[1]; h.vida = h.vidaMax; }); await p.screenshot({ path: `${V}/${String(n++).padStart(4, '0')}.png` }); } }
    try { execSync(`ffmpeg -y -loglevel error -framerate 25 -i ${V}/%04d.png -c:v libx264 -pix_fmt yuv420p -crf 20 ${D}/../auras_${process.env.MODO === 'actual' ? '' : 'b_'}${vista}.mp4`); } catch (e) { console.log('ffmpeg', String(e).slice(0, 200)); } }
  console.log('errores', errs.filter((e) => !/404/.test(e)).slice(0, 3));
  await b.close();
})();
