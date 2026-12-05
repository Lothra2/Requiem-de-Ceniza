// La carrera de 48 desde el principio (rama movimiento, 4 dic 2026): cuánto tarda el héroe del B en correr con los 48 cuadros por
// ciclo en una sesión nueva y en la siguiente (recargando la página: la IndexedDB queda). El héroe corre de ida y vuelta en un
// pasillo de las dunas apenas entra, y se anota cuándo sale la primera lista de 48 (`__carreraFina().primero`), cuándo están los dos
// rumbos en que corre (k 0 y 8) y cuándo están los 16. Uso: CHROMIUM=... URL=... node juego/herramientas/t2967_carrera_cache.cjs
// <etiqueta> [base|equipo] [clase]   (BANDERAS=__carreraSinCache,__carreraSinHorno,__carreraTarde el antes; ESPERA=s el tope por sesión)
// Salida: /tmp/requiem-pruebas/carrera/cache/<etiqueta>_<tipo>_<clase>.json
const fs = require('fs');
const { chromium } = require('playwright');
const et = process.argv[2] || 'x', tipo = process.argv[3] || 'base', clase = process.argv[4] || 'berserker';
const URL = (process.env.URL || 'http://127.0.0.1:5216/') + '?modo=b', ESPERA = +(process.env.ESPERA || 240);
const DIR = '/tmp/requiem-pruebas/carrera/cache'; fs.mkdirSync(DIR, { recursive: true });
(async () => {
  const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
  const c = await b.newContext({ viewport: { width: 1280, height: 720 } });
  const p = await c.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.addInitScript(() => { localStorage.setItem('marca.intro', '1'); });
  if (process.env.BANDERAS) await p.addInitScript((bs) => { for (const k of bs) window[k] = true; }, process.env.BANDERAS.split(',').filter(Boolean));
  const menu = async () => { for (let i = 0; i < 120; i++) { await p.waitForTimeout(500); if (await p.evaluate(() => window.__estado && window.__estado()) === 'menu') return; } };
  await p.goto(URL); await menu();
  await p.waitForFunction(() => window.__T && window.__T.H && window.__capaB, null, { timeout: 90000 });
  // el héroe: el de salida o con casco, pecho y arma raros (siempre los mismos)
  await p.evaluate(([cl, tipo]) => { const T = window.__T; const d = T.H.nuevoHeroe(cl, 'Prueba'); d.nivel = 30; d.fue = d.des = d.ene = d.vit = 400; d.misiones = { m1_hambre: 3, m1_campanas: 2 };
    if (tipo === 'equipo') { const r0 = Math.random; Math.random = ((s) => () => (s = (s * 16807) % 2147483647) / 2147483647)(cl.length * 977 + 7); const sirve = T.O.sirveA(cl);
      for (const sl of ['cabeza', 'torso', 'arma']) { const f = (bb) => bb.ranura === sl && sirve(bb); let o = null; for (let k = 0; k < 8 && !o; k++) { try { o = T.O.crearObjeto(30, 'raro', f); } catch { o = null; } } if (o) { o.identificado = true; o.durab = o.durabMax; d.equipo[sl] = o; } }
      Math.random = r0; }
    localStorage.setItem('marca.heroes', JSON.stringify([d])); }, [clase, tipo]);
  const res = {};
  for (const ses of ['primera', 'segunda']) {
    await p.reload(); await menu(); await p.waitForTimeout(1500);
    const L = await p.evaluate(() => { const cv = document.getElementById('juego'), r = cv.getBoundingClientRect(), v = window.__vista(); return { k: r.width / v.W, l: r.left, t: r.top }; });
    let cc = null; for (let i = 0; i < 100 && !cc; i++) { cc = await p.evaluate(() => window.__menuFilas && window.__menuFilas.continuar); if (!cc) await p.waitForTimeout(200); }
    await p.mouse.click(L.l + cc[0] * L.k, L.t + cc[1] * L.k);
    for (let i = 0; i < 200; i++) { await p.waitForTimeout(150); if (await p.evaluate(() => window.__estado()) === 'juego') break; }
    const t0 = await p.evaluate(() => performance.now());
    await p.evaluate(() => window.__ir('a2_dunas')); await p.waitForTimeout(3000);
    const sitio = await p.evaluate(() => { const j = window.__juego(), z = j.zona, h = j.heroe; window.__sinLluvia = true; let mejor = null, md = -1;
      for (let y = 8; y < z.H - 8; y += 2) for (let x = 8; x < z.W - 24; x += 2) { let libre = true;
        for (let dy = -2; dy <= 2 && libre; dy++) for (let dx = -2; dx <= 18; dx++) if (z.bloq[(y + dy) * z.W + x + dx]) { libre = false; break; } if (!libre) continue;
        let ds = 1e9; for (const q of z.salidas || []) ds = Math.min(ds, Math.hypot(q.cx - x - 8, q.cy - y)); if (ds < 16) continue; if (ds > md) { md = ds; mejor = [x, y]; } }
      if (!mejor) return null; h.x = mejor[0] + 0.5; h.y = mejor[1] + 0.5; h.camino = null; h.vida = h.vidaMax = 1e7; window.__sitio = [h.x + 8, h.y]; j.monstruos = []; j.npcs.length = 0; (h.d.thor ??= {}).descanso = 1e9; return mejor; });
    if (!sitio) { console.log('sin pasillo'); process.exit(1); }
    const firma = await p.evaluate(() => window.__juego().firma);
    let r = { primero: null, k0: null, k8: null, todos: null, firma: firma.slice(0, 24) }, ultimo = null;
    for (let i = 0; ; i++) {
      const e = await p.evaluate(([i, t0]) => { const j = window.__juego(), h = j.heroe; h.correr = true; if (!h.camino || i % 6 === 0) window.__mundo.caminarA(j, window.__sitio[0] + ((i / 6 | 0) % 2 ? 7 : -7), window.__sitio[1]);
        const c = window.__carreraFina(), s = (x) => (x === undefined || x < 0 ? null : +((x - t0) / 1000).toFixed(1)), ks = Object.keys(c.listos);
        return { t: +((performance.now() - t0) / 1000).toFixed(1), primero: s(c.primero), k0: s(c.listos[0]), k8: s(c.listos[8]), hechos: c.hechos, horneados: c.horneados, deIdb: c.deIdb, pintados: c.pintados, msIdb: Math.round(c.msIdb), err: c.err, filas: c.filas, medios: window.__medios, prog: window.__T.P.progresoPintura, deDonde: c.deDonde, ks }; }, [i, t0]);
      ultimo = e; if (e.prog >= 1 && r.pintor === undefined) r.pintor = e.t;
      if (e.primero !== null && r.primero === null) r.primero = e.primero; if (e.k0 !== null) r.k0 = e.k0; if (e.k8 !== null) r.k8 = e.k8;
      const todos = e.horneados > 0 || e.hechos >= 32; if (todos && r.todos === null) r.todos = e.t;
      if ((r.k0 !== null && r.k8 !== null && r.todos !== null) || e.t > (ses === 'primera' && process.env.ESPERA1 ? +process.env.ESPERA1 : ESPERA)) break;
      await p.waitForTimeout(500);
    }
    // (que sea el modo B de verdad: el modo y la capa del 3D cargada, y una foto del héroe corriendo con la lista de 48)
    r.modo = await p.evaluate(() => ({ modo: window.__modoAnim, capa: window.__capaModo, medios: window.__medios }));
    { const q = await p.evaluate(() => { const h = window.__juego().heroe; return window.__aPant(h.x, h.y); }); await p.screenshot({ path: `${DIR}/${et}_${tipo}_${clase}_${ses}.png`, clip: { x: Math.max(0, q[0] - 90), y: Math.max(0, q[1] - 130), width: 180, height: 160 } }); }
    r = { ...r, ...ultimo }; res[ses] = r;
    console.log(ses, JSON.stringify({ modo: r.modo, firma: r.firma, pintor: r.pintor, primero: r.primero, k0: r.k0, k8: r.k8, todos: r.todos, hechos: r.hechos, deIdb: r.deIdb, pintados: r.pintados, msIdb: r.msIdb, err: r.err, filas: r.filas, deDonde: r.deDonde }));
  }
  fs.writeFileSync(`${DIR}/${et}_${tipo}_${clase}.json`, JSON.stringify(res, null, 1));
  if (errs.length) console.log('errores', errs.slice(0, 5));
  await b.close();
})();
