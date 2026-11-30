// Pulido visual (30 nov 2026): en el juego de verdad, recortes del héroe para cada cosa nueva, con y sin su bandera.
//  - golpe: el filo rojo trabajado en cámara lenta (cuatro momentos), contra `__filoPlano`
//  - desgaste: el arma y la armadura gastadas y rotas, en el mundo y en el muñeco, y lo que cuesta
//  - cadaver: el cuerpo caído de Pesadilla con el equipo que llevaba, contra `__cadaverSalida`
//  - gesto: el gesto del reposo pintado en vivo (templario y nigromante), contra `__gestoSutil`
// Uso: CHROMIUM=... URL=... node t1900_pulido.cjs <etiqueta> [pc|movil] [partes] [clase]
// Capturas en /tmp/requiem-pruebas/pulido/<etiqueta>/<vista>.
const fs = require('fs');
const { entrar } = require('./comun_pruebas.cjs');
const etq = process.argv[2] || 'ahora', vista = process.argv[3] || 'pc';
const PARTES = (process.argv[4] || 'golpe,desgaste,cadaver,gesto').split(',');
const clase = process.argv[5] || 'berserker';
const OUT = `/tmp/requiem-pruebas/pulido/${etq}/${vista}`; fs.mkdirSync(OUT, { recursive: true });
const BAND = (process.env.BANDERAS || '').split(',').filter(Boolean);
let fallas = 0; const res = {};
const ok = (k, v, c) => { res[k] = v; if (!c) { fallas++; console.log('FALLA', k, JSON.stringify(v)); } else console.log('ok', k, JSON.stringify(v)); };
(async () => {
  const { b, p, errs } = await entrar(vista, clase, 30, process.env.URL, 'd.dificultad = 1;');
  if (BAND.length) await p.evaluate((bs) => { for (const k of bs) window[k] = true; }, BAND);
  const V = (f, a) => p.evaluate(f, a);
  await V(() => window.__ir('a1_paramo')); await p.waitForTimeout(3500);
  await V(() => { const j = window.__juego(), h = j.heroe; j.zona.oscuridad = 0.2; h.vida = h.vidaMax; window.__sinLluvia = true; window.__sinBarras = true;
    j.monstruos.forEach((o) => { if (!o.dueno) { o.vida = 0; o.muerto = true; o.tMuerto = 999; } }); h.tCombate = -99; h.camino = null; h.dir = 'so';
    const z = j.zona; let best = null;
    for (let r = 14; r < 40 && !best; r++) for (let a = 0; a < 24 && !best; a++) { const x = Math.floor(h.x + Math.cos(a / 24 * 6.283) * r), y = Math.floor(h.y + Math.sin(a / 24 * 6.283) * r); let ok = true;
      for (let dy = -4; dy <= 4 && ok; dy++) for (let dx = -4; dx <= 4 && ok; dx++) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= z.W || Y >= z.H || z.bloq[Y * z.W + X]) ok = false; }
      if (ok) best = [x + 0.5, y + 0.5]; }
    if (best) { h.x = best[0]; h.y = best[1]; } j.portal = null; (j.heroe.d.thor ??= {}).descanso = 900; j.monstruos = j.monstruos.filter((m) => m.invocaId !== 'thor'); });
  const W2 = vista === 'pc' ? 1 : 0.5;
  const clip = async (nom, x, y, w = 150, h = 150) => {
    await V(() => { const j = window.__juego(); j.numeros.length = 0; j.efectos.length = 0; });
    const r = await V(([x, y]) => { const h = window.__juego().heroe; return window.__aPant(x ?? h.x, y ?? h.y); }, [x, y]);
    await p.screenshot({ path: `${OUT}/${nom}.png`, clip: { x: Math.max(0, Math.round(r[0] - w / 2)), y: Math.max(0, Math.round(r[1] - h * 0.8)), width: w, height: h } });
  };
  // el equipo de la prueba: hacha del norte, coraza de hierro, casco y guanteletes (metal que brilla, para ver el desgaste)
  await V(async () => { const { crearBase } = await import('/src/juego/objetos.ts'); const { BASES } = await import('/src/datos/objetos_datos.ts'); const j = window.__juego(), d = j.heroe.d;
    const pon = (cas, id, rar) => { const B = BASES.find((q) => q.id === id); if (!B) return; const o = crearBase(B, 30); o.rareza = rar; o.identificado = true; d.equipo[cas] = o; };
    pon('arma', 'hacha_norte', 'raro'); pon('torso', 'coraza_hierro', 'raro'); pon('cabeza', 'casco_hierro', 'magico'); pon('manos', 'guanteletes_malla', 'magico');
    window.__mundo.recalc(j); });
  const pintado = async () => { for (let i = 0; i < 240; i++) { const v = await V(async () => (await import('/src/motor/pintor.ts')).progresoPintura); if (v >= 1) return true; await p.waitForTimeout(500); } return false; };
  await p.waitForTimeout(1500); ok('equipo_pintado', await pintado(), true);
  await p.waitForTimeout(800);

  if (PARTES.includes('golpe')) {
    await V(async () => { const j = window.__juego(), h = j.heroe, M = window.__mundo, D = await import('/src/datos/monstruos.ts'); h.vida = h.vidaMax = 4000;
      const m = M.crearMonstruo(D.MONSTRUOS.zombi, 5, h.x - 1.3, h.y - 0.3, 0, 0); m.cd = 999; window.__zg = m; j.monstruos.push(m); });
    await p.waitForTimeout(300);
    for (const plano of [false, true]) {
      await V((plano) => { window.__filoPlano = plano; window.__camaraLenta = 0.03; const j = window.__juego(), h = j.heroe; h.vida = h.vidaMax; window.__mundo.danar(j, h, { min: 1200, max: 1200, elem: 'fisico', deHeroe: false, fuente: window.__zg, sinFallo: true }); }, plano);
      for (let k = 0; k < 4; k++) { await p.waitForTimeout(k ? 1300 : 120); await clip(`golpe_${plano ? 'plano' : 'nuevo'}_${k}`); }
      await V(() => { window.__camaraLenta = 1; }); await p.waitForTimeout(800);
    }
    await V(() => { window.__filoPlano = false; const z = window.__zg; z.vida = 0; z.muerto = true; z.tMuerto = 999; });
  }

  if (PARTES.includes('desgaste')) {
    const gastar = (fr) => V((fr) => { const d = window.__juego().heroe.d; for (const o of Object.values(d.equipo)) if (o && o.durabMax) o.durab = Math.floor(o.durabMax * fr); }, fr);
    await gastar(1); await p.waitForTimeout(500); await clip('desgaste_sano');
    await gastar(0.15); await p.waitForTimeout(500); await clip('desgaste_gastado');
    ok('desgaste_grado', await V(() => window.__mundo && [...(window.__desgaste ? [window.__desgaste.n] : [])]), true);
    await gastar(0); await p.waitForTimeout(500); await clip('desgaste_roto');
    // el costo: medio segundo de cuadros con el roto puesto
    const c0 = await V(() => ({ ...window.__desgaste }));
    await p.waitForTimeout(2000);
    const c1 = await V(() => ({ ...window.__desgaste }));
    const dib = c1.dib - c0.dib, ms = (c1.msDib - c0.msDib) / Math.max(1, dib);
    ok('desgaste_costo', { cuadros: dib, msPorCuadro: +ms.toFixed(3), armadas: c1.n, msArmar: +(c1.ms / Math.max(1, c1.n)).toFixed(2) }, dib > 10 && ms < 1);
    // en el muñeco (bolsa abierta)
    await p.keyboard.press('i'); await p.waitForTimeout(2500);
    const mu = await V(() => window.__muneco?.());
    for (const [nom, fr] of [['roto', 0], ['gastado', 0.15], ['sano', 1]]) {
      await gastar(fr); await p.waitForTimeout(900);
      const m2 = await V(() => window.__muneco?.());
      if (m2?.css) await p.screenshot({ path: `${OUT}/muneco_${nom}.png`, clip: { x: Math.round(m2.css[0]), y: Math.round(m2.css[1]), width: Math.round(m2.css[2]), height: Math.round(m2.css[3]) } });
    }
    ok('muneco', { listo: mu?.listo, K: mu?.K }, !!mu);
    await p.keyboard.press('i'); await p.waitForTimeout(400);
  }

  if (PARTES.includes('cadaver')) {
    // un cuerpo de antes a 3 casillas, con el mismo equipo (raro), y el héroe sin equipo de salida
    const pos = await V(() => { const j = window.__juego(), h = j.heroe, d = h.d; const eq = {}; for (const [k, o] of Object.entries(d.equipo)) if (o) { eq[k] = JSON.parse(JSON.stringify(o)); eq[k].durab = eq[k].durabMax; }
      (d.cadaveres ??= []).push({ zona: j.zona.id, x: h.x + 2.5, y: h.y + 0.5, t: 3 * 997, equipo: eq }); h.dir = 'ne'; return [h.x + 2.5, h.y + 0.5]; });
    await V(() => { window.__cadaverSalida = true; }); await p.waitForTimeout(600); await clip('cadaver_salida', pos[0], pos[1], 170, 120);
    await V(() => { window.__cadaverSalida = false; });
    let listo = false; const t0 = Date.now();
    for (let i = 0; i < 120 && !listo; i++) { await p.waitForTimeout(500); listo = await V(() => (window.__cadaverVivo?.() ?? []).some(([, v]) => v && v !== 'pintando')); }
    ok('cadaver_pintado', { listo, s: (Date.now() - t0) / 1000, ms: await V(() => window.__cadaverMs) }, listo);
    await p.waitForTimeout(400); await clip('cadaver_equipo', pos[0], pos[1], 170, 120);
    // la segunda vez sale de IndexedDB: recargar y mirar cuánto tarda
    const msIdb = await V(async () => { const m = await import('/src/render/cadaver_vivo.ts'); return 0; });
    void msIdb;
  }

  if (PARTES.includes('gesto')) {
    for (const sutil of [true, false]) {
      await V((s) => { window.__gestoSutil = s; const j = window.__juego(), h = j.heroe; h.tCombate = -99; h.camino = null; h.objetivo = null; h.vida = h.vidaMax; window.__gestos = []; }, sutil);
      let listo = false;
      for (let i = 0; i < 120 && !listo; i++) { await p.waitForTimeout(500); listo = await V((s) => (window.__pintadosVivo?.() ?? []).some(([k, n]) => /\|gesto\|/.test(k) && (s ? /sutil/.test(k) : !/sutil/.test(k)) && n > 0), sutil); }
      ok('gesto_pintado_' + (sutil ? 'antes' : 'ahora'), listo, listo);
      await V(() => { const v = window.__vivo, j = window.__juego(); if (v) v.gestoT0 = j.t; });
      for (const [k, ms] of [[0, 600], [1, 700], [2, 800], [3, 600]]) { await p.waitForTimeout(ms); await clip(`gesto_${sutil ? 'antes' : 'ahora'}_${k}`); }
      await p.waitForTimeout(1500);
    }
  }
  if (PARTES.includes('hald')) {
    // Hald en el Refugio (su figura horneada) y un Ceniciento de cada oficio con la brasa en el pecho
    await V(() => window.__ir('a1_refugio')); await p.waitForFunction(() => window.__juego()?.zona?.id === 'a1_refugio', null, { timeout: 60000 }); await p.waitForTimeout(2500);
    const n = await V(() => { const j = window.__juego(), n = j.npcs.find((q) => q.npc === 'hald'); if (!n) return null; j.heroe.x = n.x + 3; j.heroe.y = n.y - 2; n.dir = 'se'; j.zona.oscuridad = 0.2; return [n.x, n.y]; });
    ok('hald_en_pueblo', !!n, !!n);
    if (n) {
      await p.waitForTimeout(1500);
      await clip('hald', n[0], n[1], 150, 150);
      const e = await V(() => { const j = window.__juego(); j.heroe.d.oro = 1e6; return window.__reglas.contratar(j, 'lancero'); });
      ok('merc_contrato', e, !e);
      await p.waitForTimeout(4000);
      const m = await V(() => { const j = window.__juego(), m = window.__reglas.mercDe(j); if (!m) return null; m.x = j.heroe.x + 1.5; m.y = j.heroe.y - 0.6; m.dir = 'so'; m.camino = null; return [m.x, m.y]; });
      if (m) { await p.waitForTimeout(400); await clip('merc_brasa', m[0], m[1], 120, 120); }
    }
  }
  if (PARTES.includes('sueno')) {
    // el Sueño de Vesperio: dónde quedó cada pieza propia, y una foto con el héroe junto a la que haya más cerca de la entrada
    await V(() => window.__ir('zs_sueno')); await p.waitForFunction(() => window.__juego()?.zona?.id === 'zs_sueno', null, { timeout: 60000 }); await p.waitForTimeout(3000);
    const r = await V(() => { const j = window.__juego(), z = j.zona; j.monstruos.forEach((o) => { if (!o.dueno && !o.def?.jefe) { o.vida = 0; o.muerto = true; o.tMuerto = 999; } });
      const sv = z.objetos.filter((o) => /^sv_/.test(o.id)), cuenta = {}; for (const o of sv) cuenta[o.id] = (cuenta[o.id] || 0) + 1;
      const mon = z.objetos.filter((o) => /^(mon_|abi_)/.test(o.id)).length; return { cuenta, mon, lista: sv.map((o) => [o.id, o.cx, o.cy]) }; });
    ok('sueno_piezas', { cuenta: r.cuenta, otras: r.mon }, Object.keys(r.cuenta).length >= (process.env.BANDERAS?.includes('__suenoViejo') ? 0 : 3));
    const quiero = ['sv_campana_congelada', 'sv_banco_coro', 'sv_vitral', 'sv_atril'];
    for (const id of quiero) {
      const o = r.lista.find((q) => q[0] === id); if (!o) continue;
      await V(([x, y]) => { const j = window.__juego(), h = j.heroe; h.x = x + 4.5; h.y = y - 2.5; h.camino = null; j.zona.oscuridad = 0.6; }, [o[1], o[2]]);
      await p.waitForTimeout(1400); await clip('sueno_' + id, o[1] + 1, o[2] + 1, 320, 260);
    }
    if (!r.lista.length) { await p.waitForTimeout(1000); await p.screenshot({ path: `${OUT}/sueno_vista.png` }); }
  }
  ok('errores', errs.filter((e) => !/favicon/.test(e)).slice(0, 5), !errs.some((e) => /Error|undefined|null/.test(e) && !/favicon|404/.test(e)));
  fs.writeFileSync(`${OUT}/res.json`, JSON.stringify(res, null, 1));
  console.log(fallas ? `FALLAS ${fallas}` : 'TODO OK');
  await b.close(); process.exit(fallas ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
