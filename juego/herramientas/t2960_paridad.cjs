// Paridad del modo B contra el de siempre (4 dic 2026): lo mismo de lo que se ve sobre los cuerpos (héroe, monstruos, gente),
// en la misma escena, en los dos modos. Recortes en /tmp/requiem-pruebas/paridad/<etiqueta>/<modo>/<cosa>.png y un json con lo
// que se cuenta (manchas, respiros, gotas, gesto, fuente de la muerte, huellas, barras...). La lámina: t2960_lamina.py.
// Uso: CHROMIUM=... URL=http://127.0.0.1:5196/ node juego/herramientas/t2960_paridad.cjs <etiqueta> <actual|b> [partes] [clase]
//   partes: rumbos,suciedad,golpe,cansado,desgaste,gesto,muerte,huellas,estados,elites,muertes_m,barras,merc,pueblo,druida,
//   invocados,aura (todas por omisión). BANDERAS=__x desde el arranque.
const fs = require('fs');
const { entrar } = require('./comun_pruebas.cjs');
const etq = process.argv[2] || 'p', modo = process.argv[3] || 'b';
const PARTES = (process.argv[4] || 'rumbos,suciedad,golpe,cansado,desgaste,gesto,muerte,huellas,estados,elites,muertes_m,barras,merc,pueblo').split(',');
const clase = process.argv[5] || 'berserker';
const OUT = `/tmp/requiem-pruebas/paridad/${etq}/${modo}`; fs.mkdirSync(OUT, { recursive: true });
const res = {};
(async () => {
  const base = (process.env.URL || 'http://127.0.0.1:5196/') + (modo === 'b' ? '?modo=b' : '?modo=actual');
  const { b, p, errs } = await entrar('pc', clase, 30, base, 'd.id = "paridad_1"; d.dificultad = 1; d.oro = 1e6;');
  const V = (f, a) => p.evaluate(f, a);
  const espera = (ms) => p.waitForTimeout(ms);
  const clip = async (nom, w = 160, h = 160, x, y) => {
    await V(() => { const j = window.__juego(); j.numeros.length = 0; });
    const r = await V(([x, y]) => { const h = window.__juego().heroe; return window.__aPant(x ?? h.x, y ?? h.y); }, [x, y]);
    await p.screenshot({ path: `${OUT}/${nom}.png`, clip: { x: Math.max(0, Math.round(r[0] - w / 2)), y: Math.max(0, Math.round(r[1] - h * 0.75)), width: w, height: h } });
  };
  const zona = async (z) => { await V((z) => window.__ir(z), z); for (let i = 0; i < 60; i++) { await espera(400); if (await V((z) => window.__estado() === 'juego' && window.__juego().zona.id === z, z)) break; } await espera(2500); };
  const claro = () => V(() => { const j = window.__juego(), h = j.heroe; j.zona.oscuridad = 0.2; h.vida = h.vidaMax = 1e6; window.__sinLluvia = true; window.__sinBarras = false;
    j.monstruos.forEach((o) => { if (!o.dueno) { o.vida = 0; o.muerto = true; o.tMuerto = 999; } }); h.tCombate = -99; h.camino = null; h.dir = 's';
    const z = j.zona; let best = null;
    const c0x = z.W / 2, c0y = z.H / 2; for (let r = 0; r < 60 && !best; r++) for (let a = 0; a < 24 && !best; a++) { const x = Math.floor(c0x + Math.cos(a / 24 * 6.283) * r), y = Math.floor(c0y + Math.sin(a / 24 * 6.283) * r); let ok = true;
      for (let dy = -5; dy <= 5 && ok; dy++) for (let dx = -5; dx <= 5 && ok; dx++) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= z.W || Y >= z.H || z.bloq[Y * z.W + X]) ok = false; }
      if (ok) best = [x + 0.5, y + 0.5]; }
    if (best) { h.x = best[0]; h.y = best[1]; } j.portal = null; (j.heroe.d.thor ??= {}).descanso = 900; j.monstruos = j.monstruos.filter((m) => m.invocaId !== 'thor'); });
  const limpiarVivo = () => V(() => { const v = window.__vivo; if (v) { v.manchas.length = 0; v.barro = v.mojado = v.nieve = v.ceniza = v.polvo = 0; } const j = window.__juego(); j.suelo && (j.suelo.length = 0); });
  const quieto = () => V(() => { const h = window.__juego().heroe; h.camino = null; h.objetivo = null; h.acc = 'quieto'; });
  // ---- héroe
  await zona('a1_paramo'); await claro(); await espera(1500);
  if (PARTES.includes('rumbos')) for (const d of ['s', 'so', 'o', 'no', 'n', 'ne', 'e', 'se']) { await V((d) => { window.__juego().heroe.dir = d; }, d); await espera(350); await clip('rumbo_' + d, 110, 120); }
  if (PARTES.includes('suciedad')) {
    await V(() => { window.__juego().heroe.dir = 's'; }); await limpiarVivo(); await espera(300); await clip('limpio');
    await V(async () => { const j = window.__juego(), h = j.heroe, M = window.__mundo, D = await import('/src/datos/monstruos.ts');
      for (let i = 0; i < 10; i++) { const m = M.crearMonstruo(D.MONSTRUOS.zombi, 5, h.x + 0.9, h.y + 0.3, 0, 0); j.monstruos.push(m); M.danar(j, m, { min: 1e5, max: 1e5, elem: 'fisico', deHeroe: true, fuente: h, sinFallo: true, critico: 100 }); } });
    await espera(900); await V(() => { const j = window.__juego(); j.monstruos = j.monstruos.filter((m) => !m.muerto); if (j.manchas) j.manchas.length = 0; if (j.gibs) j.gibs.length = 0; j.suelo && (j.suelo.length = 0); j.efectos.length = 0; if (j.pfx) j.pfx.length = 0; if (j.particulas) j.particulas.length = 0; window.__juego().heroe.dir = 's'; });
    await espera(1500);
    await espera(300); await clip('sangre'); res.manchas = await V(() => window.__vivo?.manchas.length ?? 0);
    for (const d of ['n', 'e']) { await V((d) => { window.__juego().heroe.dir = d; }, d); await espera(300); await clip('sangre_' + d); }
    await V(() => { window.__juego().heroe.dir = 's'; });
    const estados = { barro: 'v.barro = 0.9; v.barroT = j.t; v.barroRgb = [30, 30, 16]; v.mojado = 0.6;', mojado: 'v.mojado = 1;', nieve: 'v.nieve = 0.95;', ceniza: 'v.ceniza = 0.95;' };
    for (const [k, s] of Object.entries(estados)) { await limpiarVivo(); await V((s) => { const v = window.__vivo, j = window.__juego(); new Function('v', 'j', s)(v, j); }, s); await espera(700); await clip(k); if (k === 'mojado') res.gotas = await V(() => (window.__gotas ?? [0])[0]); }
    await limpiarVivo();
  }
  if (PARTES.includes('golpe')) {
    await V(async () => { const j = window.__juego(), h = j.heroe, M = window.__mundo, D = await import('/src/datos/monstruos.ts'); h.dir = 's'; h.vidaMax = 4000; h.vida = 4000;
      const m = M.crearMonstruo(D.MONSTRUOS.zombi, 5, h.x - 1.2, h.y - 0.4, 0, 0); m.cd = 999; window.__zg = m; j.monstruos.push(m); });
    await espera(400);
    await V(() => { window.__camaraLenta = 0.04; const j = window.__juego(), h = j.heroe, M = window.__mundo; M.danar(j, h, { min: 1200, max: 1200, elem: 'fisico', deHeroe: false, fuente: window.__zg, sinFallo: true }); });
    await espera(150); await clip('golpe_a'); await espera(900); await clip('golpe_b'); await V(() => { window.__camaraLenta = 1; });
    await V(() => { const z = window.__zg; z.vida = 0; z.muerto = true; z.tMuerto = 999; const h = window.__juego().heroe; h.vidaMax = h.vida = 1e6; });
    await espera(600);
  }
  if (PARTES.includes('cansado')) {
    await V(() => { const h = window.__juego().heroe; h.vidaMax = 1000; h.vida = 100; h.dir = 's'; window.__respiros = [0]; });
    await espera(2600); await clip('cansado_a'); await espera(380); await clip('cansado_b'); await espera(300); await clip('cansado_c');
    res.respiros = await V(() => (window.__respiros ?? [0])[0]);
    await V(() => { const h = window.__juego().heroe; h.vidaMax = h.vida = 1e6; }); await espera(500);
  }
  if (PARTES.includes('desgaste')) {
    for (const [k, g] of [['desgaste_gastado', [1, 1]], ['desgaste_roto', [2, 2]]]) { await V((g) => { window.__desgasteFijo = g; window.__juego().heroe.dir = 's'; }, g); await espera(500); await clip(k); }
    await V(() => { window.__desgasteFijo = undefined; });
  }
  if (PARTES.includes('gesto')) {
    await V(() => { const h = window.__juego().heroe; h.tCombate = -99; h.dir = 's'; window.__gestos = []; }); await quieto();
    for (let i = 0; i < 40; i++) { if (await V(() => (window.__gestos ?? []).length > 0)) break; await espera(500); }
    res.gestoSolo = await V(() => (window.__gestos ?? []).length);
    await V(() => { const v = window.__vivo, j = window.__juego(); if (v) v.gestoT0 = j.t; });
    for (const [k, ms] of [[0, 400], [1, 500], [2, 600], [3, 700]]) { await espera(ms); await clip('gesto_' + k); }
  }
  if (PARTES.includes('muerte')) {
    await V(() => { const h = window.__juego().heroe; h.dir = 's'; h.vidaMax = 1000; h.vida = 400; }); await espera(1500);
    await V(() => { const j = window.__juego(), h = j.heroe, M = window.__mundo; M.danar(j, h, { min: 1e7, max: 1e7, elem: 'fisico', deHeroe: false, sinFallo: true }); });
    const t0 = Date.now();
    for (const [nom, ms] of [['muerte_04', 400], ['muerte_09', 900], ['muerte_16', 1600], ['muerte_25', 2500]]) { const w = ms - (Date.now() - t0); if (w > 0) await espera(w); await clip(nom); }
    res.fuenteMuerte = await V(() => window.__fuenteMuerte?.());
    // despertar: el cuerpo caído (Pesadilla) en la zona
    await espera(2500); await p.keyboard.press('Escape'); await espera(800);
    for (let i = 0; i < 20; i++) { const e = await V(() => window.__estado()); if (e === 'juego' && !(await V(() => window.__juego().heroe.muerto))) break; await p.mouse.click(640, 360); await espera(700); }
    res.cadaveres = await V(() => (window.__juego().heroe.d.cadaveres ?? []).map((c) => c.zona));
    const cad = await V(() => (window.__juego().heroe.d.cadaveres ?? [])[0]);
    if (cad) {
      await zona(cad.zona);
      await V((c) => { const j = window.__juego(), h = j.heroe; h.x = c.x + 2.5; h.y = c.y + 1.5; h.camino = null; h.vidaMax = h.vida = 1e6; j.monstruos.forEach((o) => { if (!o.dueno) { o.vida = 0; o.muerto = true; o.tMuerto = 999; } }); j.zona.oscuridad = 0.2; }, cad);
      await espera(6000); await clip('cadaver', 200, 160, cad.x, cad.y);
    }
    await zona('a1_paramo'); await claro(); await espera(1000);
  }
  if (PARTES.includes('huellas')) {
    await V(() => { window.__huellasArr && (window.__huellasArr.length = 0); const j = window.__juego(), h = j.heroe; window.__mundo.caminarA(j, h.x + 5, h.y + 5); });
    await espera(1500); res.huellas = await V(() => window.__huellas ?? 0);
    await clip('huellas', 220, 200);
  }
  if (PARTES.includes('estados')) {
    await V(async () => { const j = window.__juego(), h = j.heroe, M = window.__mundo, D = await import('/src/datos/monstruos.ts'); h.dir = 's'; h.camino = null;
      window.__est = ['electroT', 'frio', 'veneno', 'aturdido'].map((e, i) => { const m = M.crearMonstruo(D.MONSTRUOS.zombi, 5, h.x + 1.6 * (i - 1.5) + 2.2, h.y - 1.6 * (i - 1.5) + 2.2, 0, 0); m.vida = m.vidaMax = 1e9; m.cd = 99; j.monstruos.push(m); return m; });
      const hx = h.x, hy = h.y;
      const sujetar = () => { if (!window.__est) return; window.__est.forEach((m, i) => { m.x = hx + 1.6 * (i - 1.5) + 2.2; m.y = hy - 1.6 * (i - 1.5) + 2.2; m.camino = null; m.cd = 9; const k = ['electroT', 'frio', 'veneno', 'aturdido'][i]; if (k === 'electroT') m.electroT = j.t; else m[k] = 9; }); requestAnimationFrame(sujetar); };
      sujetar(); });
    await espera(2500); await V(() => { window.__juego().heroe.dir = 's'; }); const ce = await V(() => { const h = window.__juego().heroe; return [h.x + 2.2, h.y + 2.2]; }); await clip('estados', 380, 200, ce[0], ce[1] - 0.6);
    await V(() => { for (const m of window.__est) { m.vida = 0; m.muerto = true; m.tMuerto = 999; } window.__est = null; }); await espera(500);
  }
  if (PARTES.includes('elites') || PARTES.includes('barras')) {
    await V(async () => { const j = window.__juego(), h = j.heroe, M = window.__mundo, D = await import('/src/datos/monstruos.ts'); window.__barrasVida && (window.__barrasVida.modo = 0);
      // común, campeón, único y jefe de zona en fila, heridos (la barra), quietos
      const cal = [0, 1, 2, 2]; window.__el = ['esqueleto', 'esqueleto', 'esqueleto', 'guardia_corrupto'].map((id, i) => { const m = M.crearMonstruo(D.MONSTRUOS[id], 20, h.x + 2.4 * (i - 1.5), h.y - 2.4 * (i - 1.5) - 2, cal[i], 0); m.vida = m.vidaMax * 0.6; m.cd = 99; j.monstruos.push(m); return m; });
      const hx = h.x, hy = h.y;
      const sujetar = () => { if (!window.__el) return; window.__el.forEach((m, i) => { m.x = hx + 2.4 * (i - 1.5); m.y = hy - 2.4 * (i - 1.5) - 2; m.camino = null; m.cd = 9; m.estado = 'dormido'; m.dir = 's'; }); requestAnimationFrame(sujetar); };
      sujetar(); });
    await espera(3000); await clip('elites', 420, 260);
    res.barras = await V(() => (window.__barrasVistas ?? []).length ?? 0);
    await V(() => { for (const m of window.__el) { m.vida = 0; m.muerto = true; m.tMuerto = 999; } window.__el = null; }); await espera(500);
  }
  if (PARTES.includes('muertes_m')) {
    await V(async () => { const j = window.__juego(), h = j.heroe, M = window.__mundo, D = await import('/src/datos/monstruos.ts');
      window.__mm = ['zombi', 'esqueleto', 'guardia_corrupto'].map((id, i) => { const m = M.crearMonstruo(D.MONSTRUOS[id], 5, h.x + 2.6 * (i - 1), h.y - 2.6 * (i - 1) - 2.5, 0, 0); m.cd = 99; m.dir = 's'; j.monstruos.push(m); return m; }); });
    await espera(1800);
    await V(() => { window.__camaraLenta = 0.25; const j = window.__juego(), h = j.heroe, M = window.__mundo; for (const m of window.__mm) M.danar(j, m, { min: 1e6, max: 1e6, elem: 'fisico', deHeroe: true, fuente: h, sinFallo: true }); });
    for (const [k, ms] of [[0, 150], [1, 500], [2, 900], [3, 1500]]) { await espera(ms); await clip('mmuere_' + k, 360, 220); }
    await V(() => { window.__camaraLenta = 1; }); await espera(600);
  }
  if (PARTES.includes('merc')) {
    await zona('a1_refugio');
    await V(() => { const j = window.__juego(), h = j.heroe; window.__reglas.contratar(j, 'lancero'); const z = j.zona; for (let r = 4; r < 20; r++) { const x = Math.floor(h.x + r), y = Math.floor(h.y + r); let ok = true; for (let dy = -3; dy <= 3 && ok; dy++) for (let dx = -3; dx <= 3 && ok; dx++) if (z.bloq[(y + dy) * z.W + x + dx]) ok = false; if (ok) { h.x = x + 0.5; h.y = y + 0.5; break; } } h.camino = null; });
    await espera(2500); await p.screenshot({ path: `${OUT}/pueblo.png` });
    await zona('a1_paramo'); await claro(); await espera(2500);
    await V(() => { const j = window.__juego(), h = j.heroe, m = window.__reglas.mercDe(j); if (m) { m.x = h.x + 1.6; m.y = h.y + 0.8; m.dir = 's'; m.camino = null; } h.dir = 's'; window.__mfix = () => { const m2 = window.__reglas.mercDe(j); if (m2 && window.__mfix) { m2.x = h.x + 1.6; m2.y = h.y + 0.8; m2.camino = null; m2.dir = window.__mdir || 's'; m2.acc = 'quieto'; requestAnimationFrame(window.__mfix); } }; window.__mfix(); });
    await espera(1500); await clip('merc', 220, 180); for (const d of ['so', 'se']) { await V((d) => { window.__mdir = d; }, d); await espera(400); await clip('merc_' + d, 220, 180); } await V(() => { window.__mfix = null; });
    await zona('a1_refugio'); await espera(3000);
    res.merc = await V(() => { const m = window.__reglas.mercDe(window.__juego()); return m && m.def.sprite; });
  }
  if (PARTES.includes('pueblo') && !PARTES.includes('merc')) { await zona('a1_refugio'); await espera(4000); await p.screenshot({ path: `${OUT}/pueblo.png` }); }
  if (PARTES.includes('pueblo')) {
    res.pueblo = await V(() => (window.__pueblo?.() ?? []).map((q) => [q.id ?? q.nombre, q.acc ?? q.que]).slice(0, 10));
    // de cerca, cada PNJ en su oficio
    const npcs = await V(() => window.__juego().npcs.map((n) => ({ id: n.npc, x: n.x, y: n.y })));
    for (const n of npcs.slice(0, 7)) { await V((n) => { const h = window.__juego().heroe; h.x = n.x - 6; h.y = n.y - 6; }, n); await espera(900); await clip('pnj_' + n.id, 140, 150, n.x, n.y); }
  }

  if (PARTES.includes('clase')) {
    await zona('a1_paramo'); await claro(); await espera(1200);
    if (clase === 'druida') {
      for (const f of ['lobo', 'oso']) {
        await V((f) => { const h = window.__juego().heroe; delete h.buffs.forma_lobo; delete h.buffs.forma_oso; h.buffs['forma_' + f] = { t: 9000, bonos: {}, hab: 'forma_' + f }; window.__mundo.recalc(window.__juego()); h.dir = 's'; }, f);
        await espera(2500); await clip('forma_' + f);
        await V(() => { const j = window.__juego(), h = j.heroe; window.__mundo.caminarA(j, h.x + 4, h.y + 4); }); await espera(500); await clip('forma_' + f + '_anda'); await espera(1500);
      }
      await V(() => { window.__camaraLenta = 0.1; const h = window.__juego().heroe; delete h.buffs.forma_oso; h.buffs.forma_lobo = { t: 9000, bonos: {}, hab: 'forma_lobo' }; window.__mundo.recalc(window.__juego()); });
      for (const k of [0, 1, 2]) { await espera(500 + k * 600); await clip('forma_cambio_' + k); }
      await V(() => { window.__camaraLenta = 1; });
    }
    if (clase === 'nigromante') {
      await V(async () => { const j = window.__juego(), h = j.heroe, M = window.__mundo, D = await import('/src/datos/monstruos.ts'); h.mana = 9999; h.d.habs = { ...(h.d.habs || {}), alzar_esqueleto: 5 };
        const m = M.crearMonstruo(D.MONSTRUOS.zombi, 5, h.x + 1.5, h.y + 1.5, 0, 0); j.monstruos.push(m); M.danar(j, m, { min: 1e6, max: 1e6, elem: 'fisico', deHeroe: true, fuente: h, sinFallo: true }); });
      await espera(1500);
      await V(() => { window.__camaraLenta = 0.2; const j = window.__juego(), h = j.heroe; window.__mundo.usarHabilidad(j, 'alzar_esqueleto', h.x + 1.5, h.y + 1.5, null); });
      for (const k of [0, 1, 2]) { await espera(500 + k * 700); await clip('invoca_' + k, 200, 180); }
      await V(() => { window.__camaraLenta = 1; });
    }
    if (clase === 'templario') {
      await V(() => { const h = window.__juego().heroe; h.d.aura = 'aura_llama'; h.d.habs = { ...(h.d.habs || {}), aura_llama: 5, juramento_renovado: 5 }; h.mana = 9999; h.dir = 's'; window.__mundo.recalc(window.__juego()); });
      await espera(2500); await clip('aura', 200, 160);
      await V(() => { const j = window.__juego(), h = j.heroe; window.__mundo.usarHabilidad(j, 'juramento_renovado', h.x, h.y, null); });
      await espera(1500); await clip('mejora_rim', 200, 160);
    }
  }

  if (PARTES.includes('luz')) {
    await zona('a1_cripta'); await claro(); await V(() => { window.__lab.on = true; window.__juego().zona.oscuridad = 0.6; }); await espera(6000);
    for (const d of ['s', 'e']) { await V((d) => { window.__juego().heroe.dir = d; }, d); await espera(1500); await clip('luz_' + d, 200, 170); }
    res.luz = await V(() => ({ on: window.__lab.on, gpu: window.__gpu?.ok }));
  }
  res.errores = errs.slice(0, 8);
  fs.writeFileSync(`${OUT}/datos.json`, JSON.stringify(res, null, 1));
  console.log(modo, JSON.stringify(res));
  await b.close();
})().catch((e) => { console.error('FALLA', e); process.exit(1); });
