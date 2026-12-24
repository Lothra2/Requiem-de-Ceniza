// Lo flojo del héroe (30 nov 2026): en el juego de verdad, antes y ahora de cada cosa (con su bandera).
//  - muerte: la caída con intermedios en los 8 rumbos (cuánto tarda en pintarse todo), la muerte en un rumbo sin pintar
//    (armada de las claves, `__morirSaltos` el antes) y lo que sale de la IndexedDB
//  - cadaver: el cuerpo caído con el equipo recién cambiado (`__cadaverEspera` el antes)
//  - aspecto: un héroe con aspecto propio entrando por primera vez (`__heroeMiente` el antes)
//  - respira: el cansado (`__respiroViejo`)
//  - agua: mojado y el goteo al salir, bajo la lluvia (`__sinGoteo`)
//  - manchas: la sangre por prenda en los 8 rumbos (`__manchasViejas`)
//  - cara: el desgaste sin la cara ni las manos (`__desgasteCara`)
//  - filo: el filo del golpe sobre el héroe blanqueado (`__filoSinBlanco`)
//  - huellas: las huellas del cuerpo con su aspecto (`__huellaClase`)
// Uso: CHROMIUM=... URL=... node t2000_heroe_flojo.cjs <etiqueta> [pc|movil] [partes] [clase]
// Capturas en /tmp/requiem-pruebas/heroe_flojo/<etiqueta>/<vista>.
const fs = require('fs');
const { entrar } = require('./comun_pruebas.cjs');
const etq = process.argv[2] || 'ahora', vista = process.argv[3] || 'pc';
const PARTES = (process.argv[4] || 'muerte,cadaver,respira,agua,manchas,cara,filo,huellas').split(',');
const clase = process.argv[5] || 'berserker';
const OUT = `/tmp/requiem-pruebas/heroe_flojo/${etq}/${vista}`; fs.mkdirSync(OUT, { recursive: true });
let fallas = 0; const res = {};
const ok = (k, v, c) => { res[k] = v; if (!c) { fallas++; console.log('FALLA', k, JSON.stringify(v)); } else console.log('ok', k, JSON.stringify(v)); };
const ASPECTO = "d.aspecto = { genero: 'm', piel: 'cu_piel_oscura', pelo: 'cu_pelo_rojo', peinado: 'trenzas', barba: 'sin' };";
(async () => {
  const conAspecto = PARTES.includes('aspecto') || PARTES.includes('huellas');
  const { b, p, errs } = await entrar(vista, clase, 30, process.env.URL, 'd.dificultad = 1;' + (conAspecto ? ASPECTO : ''));
  const V = (f, a) => p.evaluate(f, a);
  const clip = async (nom, x, y, w = 130, h = 130) => {
    await V(() => { const j = window.__juego(); j.numeros.length = 0; if (j.suelo) j.suelo.length = 0; });
    const r = await V(([x, y]) => { const h = window.__juego().heroe; return window.__aPant(x ?? h.x, y ?? h.y); }, [x, y]);
    await p.screenshot({ path: `${OUT}/${nom}.png`, clip: { x: Math.max(0, Math.round(r[0] - w / 2)), y: Math.max(0, Math.round(r[1] - h * 0.8)), width: w, height: h } });
  };
  // el aspecto: lo primero que se ve al entrar, antes de que el pintor termine (sin IndexedDB: el navegador es nuevo)
  if (PARTES.includes('aspecto')) {
    const m0 = await V(() => ({ ...window.__mentira }));
    await clip('aspecto_entrada');
    // caminando hacia un rumbo que todavía no se pintó: el antes (lo horneado de la clase) y el ahora (silueta o lo suyo)
    for (const band of [true, false]) {
      await V((b) => { window.__heroeMiente = b; const j = window.__juego(), h = j.heroe; window.__mundo.caminarA(j, h.x + (b ? 4 : -4), h.y - 4); }, band);
      await p.waitForTimeout(350); await clip('aspecto_camina_' + (band ? 'antes' : 'ahora'));
    }
    await V(() => { window.__heroeMiente = false; });
    const vistas = [];
    for (const [k, dir] of [[0, 'n'], [1, 'e'], [2, 'o'], [3, 'se']]) { await V((d) => { window.__juego().heroe.dir = d; }, dir); await p.waitForTimeout(250); await clip('aspecto_' + k + '_' + dir); }
    for (const band of [true, false]) { await V((b) => { window.__heroeMiente = b; window.__juego().heroe.dir = 'ne'; }, band); await p.waitForTimeout(200); await clip('aspecto_' + (band ? 'antes' : 'ahora')); }
    const m1 = await V(() => ({ ...window.__mentira }));
    ok('aspecto_sin_mentira', { antes: m0, despues: m1, progreso: await V(async () => (await import('/src/motor/pintor.ts')).progresoPintura) }, true);
    void vistas;
  }
  await V(() => window.__ir('a1_paramo')); await p.waitForTimeout(3500);
  await V(() => { const j = window.__juego(), h = j.heroe; j.zona.oscuridad = 0.2; h.vida = h.vidaMax; window.__sinLluvia = true; window.__sinBarras = true;
    j.monstruos.forEach((o) => { if (!o.dueno) { o.vida = 0; o.muerto = true; o.tMuerto = 999; } }); h.tCombate = -99; h.camino = null; h.dir = 'so';
    const z = j.zona; let best = null;
    for (let r = 14; r < 40 && !best; r++) for (let a = 0; a < 24 && !best; a++) { const x = Math.floor(h.x + Math.cos(a / 24 * 6.283) * r), y = Math.floor(h.y + Math.sin(a / 24 * 6.283) * r); let ok = true;
      for (let dy = -4; dy <= 4 && ok; dy++) for (let dx = -4; dx <= 4 && ok; dx++) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= z.W || Y >= z.H || z.bloq[Y * z.W + X]) ok = false; }
      if (ok) best = [x + 0.5, y + 0.5]; }
    if (best) { h.x = best[0]; h.y = best[1]; } j.portal = null; (j.heroe.d.thor ??= {}).descanso = 900; j.monstruos = j.monstruos.filter((m) => m.invocaId !== 'thor'); });
  const equipar = (piezas) => V(async (piezas) => { const { crearBase } = await import('/src/juego/objetos.ts'); const { BASES } = await import('/src/datos/objetos_datos.ts'); const j = window.__juego(), d = j.heroe.d;
    for (const [cas, id, rar] of piezas) { if (!id) { delete d.equipo[cas]; continue; } const B = BASES.find((q) => q.id === id); if (!B) continue; const o = crearBase(B, 30); o.rareza = rar; o.identificado = true; d.equipo[cas] = o; }
    window.__mundo.recalc(j); }, piezas);
  const progreso = () => V(async () => (await import('/src/motor/pintor.ts')).progresoPintura);
  const pintado = async () => { for (let i = 0; i < 300; i++) { if ((await progreso()) >= 1) return true; await p.waitForTimeout(500); } return false; };
  const t00 = Date.now();
  await equipar([['arma', 'hacha_norte', 'raro'], ['torso', 'coraza_hierro', 'raro'], ['cabeza', 'casco_hierro', 'magico'], ['manos', 'guanteletes_malla', 'magico']]);
  await p.waitForTimeout(1500); ok('equipo_pintado', { listo: await pintado(), s: (Date.now() - t00) / 1000 }, true);

  if (PARTES.includes('muerte')) {
    // cuánto tarda la caída con intermedios en los 8 rumbos después de que el pintor termina
    const t0 = Date.now(); let n = 0;
    for (let i = 0; i < 240; i++) { n = await V(() => (window.__pintadosVivo?.() ?? []).filter(([k, v]) => /\|morir\|/.test(k) && v === 22).length); if (n >= 8) break; await p.waitForTimeout(500); }
    ok('morir_8_rumbos', { rumbos: n, s: (Date.now() - t0) / 1000, medidas: await V(() => ({ ...window.__pintadosMedidas })) }, n >= 8);
    // la segunda vez: de la IndexedDB
    await V(() => { window.__olvidarPintados(); window.__pintadosMedidas.deIdb = 0; });
    const t1 = Date.now(); let n2 = 0;
    for (let i = 0; i < 120; i++) { n2 = await V(() => (window.__pintadosVivo?.() ?? []).filter(([k, v]) => /\|morir\|/.test(k) && v === 22).length); if (n2 >= 8) break; await p.waitForTimeout(250); }
    ok('morir_idb', { rumbos: n2, s: (Date.now() - t1) / 1000, deIdb: await V(() => window.__pintadosMedidas.deIdb) }, n2 >= 8);
    // morir: pintada, armada (sin pintar: se olvida lo pintado y no se precalienta) y a saltos (el antes)
    const morir = async (nom, dir, bands) => {
      await V(([dir, bands]) => { for (const k of ['__morirSinPrecalentar', '__morirSaltos']) window[k] = bands.includes(k); if (bands.includes('olvidar')) window.__olvidarPintados(); window.__camaraLenta = 0.12;
        const j = window.__juego(), h = j.heroe; h.dir = dir; h.vida = h.vidaMax; h.camino = null; }, [dir, bands]);
      await p.waitForTimeout(400);
      await V(() => { const j = window.__juego(), h = j.heroe; window.__fuentes = []; window.__mundo.danar(j, h, { min: 1e7, max: 1e7, elem: 'fisico', deHeroe: false, sinFallo: true }); });
      const vistos = new Set();
      for (let k = 0; k < 12; k++) { await p.waitForTimeout(k ? 1000 : 300); await clip(`muerte_${nom}_${String(k).padStart(2, '0')}`); vistos.add(await V(() => window.__fuenteMuerte?.())); }
      const r = await V(() => ({ fuente: window.__fuenteMuerte?.(), armados: { ...window.__armadoMedidas } }));
      // revivir (sin el costo: solo para seguir)
      await V(() => { window.__camaraLenta = 1; const j = window.__juego(), h = j.heroe; h.muerto = false; h.vida = h.vidaMax; h.acc = 'quieto'; h.t = 0; (h.d.cadaveres ??= []).length = 0; for (const k of ['__morirSinPrecalentar', '__morirSaltos']) window[k] = false; });
      await p.waitForTimeout(1200);
      return { ...r, vistos: [...vistos] };
    };
    const pint = await morir('pintada', 'ne', []); ok('muerte_pintada', pint, pint.fuente === 'pintada');
    const arm = await morir('armada', 'o', ['__morirSinPrecalentar', 'olvidar']); ok('muerte_armada', arm, arm.fuente === 'armada' || arm.fuente === 'vecina');
    const sal = await morir('saltos', 'o', ['__morirSinPrecalentar', '__morirSaltos', 'olvidar']); ok('muerte_saltos_antes', sal, true);
    await V(() => { window.__olvidarPintados(); });
  }

  if (PARTES.includes('cadaver')) {
    // el equipo recién cambiado (el pintor del mundo empieza de nuevo) y un cuerpo con ese mismo equipo: antes esperaba al pintor
    for (const antes of [true, false]) {
      await equipar([['torso', antes ? 'placas_templo' : 'cota_anillas', 'raro'], ['cabeza', antes ? 'yelmo_cerrado' : 'casco_hierro', 'raro']]);
      await p.waitForTimeout(500);
      const pos = await V((antes) => { window.__cadaverEspera = antes; window.__olvidarCadaver?.(); const j = window.__juego(), h = j.heroe, d = h.d; const eq = {}; for (const [k, o] of Object.entries(d.equipo)) if (o) eq[k] = JSON.parse(JSON.stringify(o));
        (d.cadaveres ??= []).length = 0; d.cadaveres.push({ zona: j.zona.id, x: h.x + 2.5, y: h.y + 0.5, t: 3 * 997, equipo: eq }); h.dir = 'ne'; return [h.x + 2.5, h.y + 0.5]; }, antes);
      const t0 = Date.now(); let listo = false, prog = 0;
      for (let i = 0; i < 180 && !listo; i++) { await p.waitForTimeout(500); listo = await V(() => (window.__cadaverVivo?.() ?? []).some(([, v]) => v && v !== 'pintando')); prog = await progreso(); }
      ok('cadaver_' + (antes ? 'antes' : 'ahora'), { listo, s: (Date.now() - t0) / 1000, pintorDelMundo: prog }, listo);
      await clip('cadaver_' + (antes ? 'antes' : 'ahora'), pos[0], pos[1], 170, 120);
      await pintado(); await p.waitForTimeout(500); await clip('cadaver_' + (antes ? 'antes' : 'ahora') + '_luego', pos[0], pos[1], 170, 120);
      await V(() => { window.__cadaverEspera = false; const d = window.__juego().heroe.d; d.cadaveres.length = 0; });
    }
  }

  if (PARTES.includes('respira')) {
    await V(() => { const h = window.__juego().heroe; h.vida = h.vidaMax * 0.12; h.dir = 'so'; window.__juego().zona.oscuridad = 0.15; });
    await p.waitForTimeout(3000);
    for (const viejo of [true, false]) {
      await V((v) => { window.__respiroViejo = v; window.__camaraLenta = 0.3; }, viejo);
      for (let k = 0; k < 16; k++) { await p.waitForTimeout(140); await clip(`respira_${viejo ? 'antes' : 'ahora'}_${String(k).padStart(2, '0')}`, undefined, undefined, 90, 110); }
      await V(() => { window.__camaraLenta = 1; });
    }
    ok('respira', await V(() => window.__respiros?.[0] ?? 0), await V(() => (window.__respiros?.[0] ?? 0) > 0));
    await V(() => { const h = window.__juego().heroe; h.vida = h.vidaMax; });
  }

  if (PARTES.includes('agua')) {
    for (const viejo of [true, false]) {
      await V((v) => { window.__sinGoteo = v; window.__manchasViejas = v; const vv = window.__vivo; vv.mojado = 1; }, viejo);
      await p.waitForTimeout(600); await clip(`mojado_${viejo ? 'antes' : 'ahora'}`);
      await V(() => { window.__camaraLenta = 0.2; }); await p.waitForTimeout(500); await clip(`mojado_${viejo ? 'antes' : 'ahora'}_b`); await V(() => { window.__camaraLenta = 1; });
    }
    ok('goteo', await V(() => window.__gotas?.[0] ?? 0), true);
    await V(() => { window.__sinGoteo = false; window.__manchasViejas = false; const vv = window.__vivo; vv.mojado = 0; window.__sinLluvia = false; window.__juego().zona.lluvia = true; });
    await p.waitForTimeout(800); await clip('lluvia_ahora');
    await V(() => { window.__sinLluvia = true; window.__juego().zona.lluvia = false; });
  }

  if (PARTES.includes('manchas')) {
    await V(async () => { const j = window.__juego(), h = j.heroe, M = window.__mundo, D = await import('/src/datos/monstruos.ts'); window.__vivo.manchas.length = 0;
      for (let i = 0; i < 12; i++) { const m = M.crearMonstruo(D.MONSTRUOS.zombi, 5, h.x + 0.9, h.y + 0.3, 0, 0); j.monstruos.push(m); M.danar(j, m, { min: 1e5, max: 1e5, elem: 'fisico', deHeroe: true, fuente: h, sinFallo: true, critico: 100 }); }
      // y unas cuantas propias
      for (let i = 0; i < 3; i++) M.danar(j, h, { min: h.vidaMax * 0.25, max: h.vidaMax * 0.25, elem: 'fisico', deHeroe: false, sinFallo: true }); h.vida = h.vidaMax; });
    await p.waitForTimeout(800);
    for (const viejo of [true, false]) for (const dir of ['s', 'so', 'o', 'no', 'n', 'ne', 'e', 'se']) {
      await V(([v, d]) => { window.__manchasViejas = v; const j = window.__juego(); j.heroe.dir = d; j.monstruos = j.monstruos.filter((m) => !m.muerto); }, [viejo, dir]);
      await p.waitForTimeout(260); await clip(`manchas_${viejo ? 'antes' : 'ahora'}_${dir}`, undefined, undefined, 90, 110);
    }
    ok('manchas', await V(() => window.__vivo.manchas.length), true);
    await V(() => { window.__manchasViejas = false; window.__vivo.manchas.length = 0; });
  }

  if (PARTES.includes('cara')) {
    await equipar([['cabeza', null], ['manos', null]]); await pintado();
    await V(() => { window.__desgasteFijo = [2, 2]; window.__juego().heroe.dir = 's'; });
    for (const viejo of [true, false]) { await V((v) => { window.__desgasteCara = v; }, viejo); await p.waitForTimeout(700); await clip(`cara_${viejo ? 'antes' : 'ahora'}`, undefined, undefined, 90, 110); }
    await V(() => { window.__desgasteFijo = undefined; window.__desgasteCara = false; });
    ok('cara', true, true);
  }

  if (PARTES.includes('filo')) {
    await V(async () => { const j = window.__juego(), h = j.heroe, M = window.__mundo, D = await import('/src/datos/monstruos.ts'); h.vida = h.vidaMax = 4000;
      const m = M.crearMonstruo(D.MONSTRUOS.zombi, 5, h.x - 1.3, h.y - 0.3, 0, 0); m.cd = 999; window.__zg = m; j.monstruos.push(m); });
    await p.waitForTimeout(300);
    for (const viejo of [true, false]) {
      await V((v) => { window.__filoSinBlanco = v; window.__camaraLenta = 0.03; const j = window.__juego(), h = j.heroe; h.vida = h.vidaMax; window.__mundo.danar(j, h, { min: 1200, max: 1200, elem: 'fisico', deHeroe: false, fuente: window.__zg, sinFallo: true }); }, viejo);
      for (let k = 0; k < 3; k++) { await p.waitForTimeout(k ? 500 : 90); await clip(`filo_${viejo ? 'antes' : 'ahora'}_${k}`, undefined, undefined, 90, 110); }
      await V(() => { window.__camaraLenta = 1; }); await p.waitForTimeout(800);
    }
    await V(() => { window.__filoSinBlanco = false; const z = window.__zg; z.vida = 0; z.muerto = true; z.tMuerto = 999; });
    ok('filo', true, true);
  }

  if (PARTES.includes('huellas')) {
    // en la nieve de los Picos: caminar 8 casillas y contar las huellas (con el cuerpo de ella, `__huellaClase` el antes)
    await V(() => window.__ir('a4_picos')); await p.waitForTimeout(4000);
    await V(() => { const j = window.__juego(), h = j.heroe, z = j.zona; let best = null; j.portal = null;
      for (let r = 10; r < 60 && !best; r++) for (let a = 0; a < 32 && !best; a++) { const x = Math.floor(h.x + Math.cos(a / 32 * 6.283) * r), y = Math.floor(h.y + Math.sin(a / 32 * 6.283) * r); let ok = true;
        for (let dy = -3; dy <= 10 && ok; dy++) for (let dx = -3; dx <= 10 && ok; dx++) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= z.W || Y >= z.H || z.bloq[Y * z.W + X]) ok = false; }
        if (ok) best = [x + 0.5, y + 0.5]; }
      if (best) { h.x = best[0]; h.y = best[1]; h.camino = null; } window.__inicioHuellas = [h.x, h.y]; });
    const r = [];
    for (const viejo of [true, false]) {
      const c = await V(async (v) => { window.__huellaClase = v; const j = window.__juego(), h = j.heroe; j.monstruos.forEach((o) => { if (!o.dueno) { o.vida = 0; o.muerto = true; o.tMuerto = 999; } });
        const [x0, y0] = window.__inicioHuellas; h.x = x0; h.y = y0; h.camino = null; window.__huellasArr.length = 0; return [x0, y0]; }, viejo);
      // camina a pie hacia el sureste con clic de verdad
      await V(([x, y]) => { const j = window.__juego(); window.__mundo.caminarA(j, x + 6, y + 6); }, c); await p.waitForTimeout(3500);
      r.push(await V(() => (window.__huellasArr ?? []).length));
      await clip('huellas_' + (viejo ? 'antes' : 'ahora'), undefined, undefined, 220, 160);
    }
    ok('huellas', r, true);
  }

  ok('errores', errs.filter((e) => !/favicon/.test(e)).slice(0, 5), !errs.some((e) => /Error|undefined|null/.test(e) && !/favicon|404/.test(e)));
  fs.writeFileSync(`${OUT}/res.json`, JSON.stringify(res, null, 1));
  console.log(fallas ? `FALLAS ${fallas}` : 'TODO OK');
  await b.close(); process.exit(fallas ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
