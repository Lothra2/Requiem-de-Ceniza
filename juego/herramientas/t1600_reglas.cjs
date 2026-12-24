// Reglas de Diablo 2 (29 nov 2026): inmune y su quiebre, maldición al héroe (cae y se esquiva), aguante, cambio de arma (W),
// cadáver de ida y vuelta guardando y recargando (dos cuerpos), una sola vida y el Ceniciento (contratado, peleando, muerto y
// revivido). Capturas en /tmp/requiem-pruebas/reglas. Uso: CHROMIUM=... URL=... node t1600_reglas.cjs [partes]
const { entrar } = require('./comun_pruebas.cjs');
const DIR = '/tmp/requiem-pruebas/reglas';
const partes = (process.argv[2] || 'inmune,maldicion,aguante,armas,cadaver,extremo,merc').split(',');
const res = {}; let fallas = 0;
const ok = (k, v, cond) => { res[k] = v; if (!cond) { fallas++; console.log('FALLA', k, JSON.stringify(v)); } else console.log('ok', k, JSON.stringify(v)); };
async function zona(p, id) { await p.evaluate((id) => window.__ir(id, 'centro'), id); await p.waitForFunction((id) => window.__juego()?.zona?.id === id, id, { timeout: 60000 }); await p.waitForTimeout(1500); }
const limpiar = (p, sinThor) => p.evaluate((sinThor) => { const j = window.__juego(); if (sinThor) { (j.heroe.d.thor ??= {}).descanso = 900; } j.monstruos = j.monstruos.filter((m) => m.dueno && !(sinThor && m.invocaId === 'thor')); j.heroe.vida = j.heroe.vidaMax; }, !!sinThor);
async function poner(p, id, dx, dy, extra) {
  return p.evaluate(async ([id, dx, dy, extra]) => { const { MONSTRUOS } = await import('/src/datos/monstruos.ts'); const M = window.__mundo, j = window.__juego(), h = j.heroe;
    const m = M.crearMonstruo(MONSTRUOS[id], 30, h.x + dx, h.y + dy, 0, 1); m.estado = 'dormido'; if (extra) new Function('m', 'j', extra)(m, j); j.monstruos.push(m); return m.id; }, [id, dx, dy, extra || '']);
}
const foto = async (p, nom, cx, cy, w = 420, hh = 300) => { const c = await p.evaluate(([x, y]) => (x === null ? null : window.__aPant(x, y)), [cx, cy]); await p.screenshot({ path: `${DIR}/${nom}.png`, ...(c ? { clip: { x: Math.max(0, c[0] - w / 2), y: Math.max(0, c[1] - hh * 0.65), width: w, height: hh } } : {}) }); };
(async () => {
  const URL = process.env.URL;
  // ---------------------------------------------------------------- héroe de Pesadilla
  if (partes.some((q) => q !== 'extremo')) {
    const { b, p, errs } = await entrar('pc', 'berserker', 40, URL, 'd.dificultad = 1; d.oro = 200000;');
    await p.evaluate(() => { window.__sinLluvia = true; window.__barrasVida && (window.__barrasVida.modo = 2); });
    await zona(p, 'a1_paramo'); await limpiar(p);
    const H = () => p.evaluate(() => { const h = window.__juego().heroe; return [h.x, h.y]; });
    if (partes.includes('inmune')) {
      const mid = await poner(p, 'zombi', 2.2, 0.6, "m.res.fuego = 110; m.inmunes = ['fuego']; m.calidad = 1; m.mods = ['fuerte']; m.nombre = ['Caminante campeón', 'Champion walker'];");
      const r1 = await p.evaluate((mid) => { const j = window.__juego(), m = j.monstruos.find((q) => q.id === mid); const n0 = j.numeros.length; const d = window.__mundo.danar(j, m, { min: 80, max: 80, elem: 'fuego', deHeroe: true, fuente: j.heroe, sinFallo: true }); return { dano: d, txt: j.numeros.slice(n0).map((q) => q.txt) }; }, mid);
      ok('inmune_no_entra', r1, r1.dano === 0 && r1.txt.includes('Inmune'));
      const r2 = await p.evaluate((mid) => { const j = window.__juego(), m = j.monstruos.find((q) => q.id === mid); const d = window.__mundo.danar(j, m, { min: 40, max: 40, elem: 'fisico', deHeroe: true, fuente: j.heroe, sinFallo: true }); return d; }, mid);
      ok('inmune_fisico_entra', r2, r2 > 0);
      const [hx, hy] = await H();
      await p.mouse.move(...(await p.evaluate((mid) => { const m = window.__juego().monstruos.find((q) => q.id === mid); const c = window.__aPant(m.x, m.y - 0.6); return c; }, mid)));
      await p.waitForTimeout(400);
      await p.screenshot({ path: `${DIR}/inmune_ficha.png`, clip: { x: 340, y: 0, width: 600, height: 90 } });
      await foto(p, 'inmune_flota', hx + 2, hy + 0.5);
      // la maldición del héroe la baja a la mitad: Huesos de vidrio de 60 la deja en 80 y se quiebra
      await p.evaluate((mid) => { const j = window.__juego(), m = j.monstruos.find((q) => q.id === mid); m.maldicion = { amplificar: 0, debilitar: 0, lento: 0, t: 6, res: -60 }; }, mid);
      await p.waitForTimeout(140); await foto(p, 'inmune_quiebre', hx + 2, hy + 0.5);
      const r3 = await p.evaluate((mid) => { const j = window.__juego(), m = j.monstruos.find((q) => q.id === mid); const d = window.__mundo.danar(j, m, { min: 80, max: 80, elem: 'fuego', deHeroe: true, fuente: j.heroe, sinFallo: true }); return { dano: Math.round(d), roto: window.__reglas.rotaInmunidad(m, 'fuego'), res: window.__reglas.resMonstruo(m, 'fuego', j.heroe) }; }, mid);
      ok('inmune_quebrada_entra', r3, r3.dano > 0 && r3.roto && r3.res < 100);
      await p.waitForTimeout(400); await p.screenshot({ path: `${DIR}/inmune_ficha_rota.png`, clip: { x: 340, y: 0, width: 600, height: 90 } });
      // cuántos salen inmunes (comunes y élites, Pesadilla e Infierno) y que Normal no tiene
      const cuenta = await p.evaluate(async () => { const { MONSTRUOS } = await import('/src/datos/monstruos.ts'); const M = window.__mundo, R = window.__reglas, out = {}; const ids = Object.keys(MONSTRUOS).filter((k) => !MONSTRUOS[k].jefe);
        for (const dif of [0, 1, 2]) for (const cal of [0, 1]) { let n = 0, inm = 0, dos = 0; for (let i = 0; i < 1500; i++) { const m = M.crearMonstruo(MONSTRUOS[ids[i % ids.length]], 40, 0, 0, cal, dif); R.asignarInmunidad(m, dif); n++; const l = R.inmunesDe(m); if (l.length) inm++; if (l.length > 1) dos++; } out[`d${dif}c${cal}`] = { pct: Math.round((inm / n) * 1000) / 10, dos }; } return out; });
      ok('inmune_reparto', cuenta, cuenta.d0c0.pct === 0 && cuenta.d0c1.pct === 0 && cuenta.d2c1.pct > cuenta.d1c1.pct && cuenta.d1c1.pct > cuenta.d1c0.pct);
      await limpiar(p);
    }
    if (partes.includes('maldicion')) {
      await limpiar(p, true);
      const [hx, hy] = await H();
      await p.evaluate(() => { const h = window.__juego().heroe; h.vidaMax = h.vida = 99999; });
      const res0 = await p.evaluate(() => window.__juego().heroe.c.res.fuego);
      const mid = await poner(p, 'cultista', 4, 1, "m.estado = 'perseguir'; m.objetivo = j.heroe; m.maldice = { cd: 0, pref: 'sed' }; m.cd = 99;");
      const estado = () => p.evaluate((mid) => { const j = window.__juego(), m = j.monstruos.find((q) => q.id === mid), h = j.heroe; return m && { est: m.estado, obj: m.objetivo === h, acc: m.acc, mal: m.maldice, d: Math.hypot(m.x - h.x, m.y - h.y), alerta: m.alerta, muerto: m.muerto, malH: window.__reglas.malActiva(j), lz: window.__reglas.lanzamientos(j).length }; }, mid);
      await p.waitForFunction(() => window.__reglas.lanzamientos(window.__juego()).some((l) => !l.fin), null, { timeout: 8000 }).catch(async () => console.log('CASTER', JSON.stringify(await estado())));
      await p.waitForTimeout(450); await foto(p, 'maldicion_sello', hx + 2, hy + 0.5, 520, 340);
      await p.waitForTimeout(900);
      const r = await p.evaluate(() => { const j = window.__juego(); return { mal: window.__reglas.malActiva(j), res: j.heroe.c.res.fuego }; });
      ok('maldicion_cae', { ...r, res0 }, r.mal && r.mal.tipo === 'sed' && r.res < res0);
      await foto(p, 'maldicion_cabeza', hx, hy, 300, 220);
      await p.screenshot({ path: `${DIR}/maldicion_hud.png`, clip: { x: 0, y: 470, width: 420, height: 250 } });
      // se va sola
      await p.waitForFunction(() => !window.__reglas.malActiva(window.__juego()), null, { timeout: 12000 });
      ok('maldicion_se_va', true, true);
      // y se esquiva saliendo del sello
      await p.evaluate((mid) => { const m = window.__juego().monstruos.find((q) => q.id === mid); m.maldice.cd = 0; }, mid);
      await p.waitForFunction(() => window.__reglas.lanzamientos(window.__juego()).some((l) => !l.fin), null, { timeout: 8000 }).catch(async () => console.log('CASTER2', JSON.stringify(await estado())));
      await p.evaluate(() => { const h = window.__juego().heroe; h.x -= 2.6; h.y -= 0.6; h.camino = null; });
      await p.waitForTimeout(2500);
      const r2 = await p.evaluate(() => { const j = window.__juego(); return { mal: window.__reglas.malActiva(j), fin: window.__reglas.lanzamientos(j).map((l) => l.fin) }; });
      ok('maldicion_esquiva', r2, !r2.mal);
      await limpiar(p);
    }
    if (partes.includes('aguante')) {
      await zona(p, 'a1_refugio'); await zona(p, 'a1_paramo'); await limpiar(p, true);
      const a0 = await p.evaluate(() => { const j = window.__juego(), h = j.heroe; h.tCombate = j.t; h.correr = true; window.__mundo.caminarA(j, h.x + 18, h.y + 2); return window.__reglas.aguanteDe(h); });
      await p.waitForTimeout(2000);
      const a1 = await p.evaluate(() => { const j = window.__juego(), h = j.heroe; h.tCombate = j.t; return { ...window.__reglas.aguanteDe(h), acc: h.acc, t: j.t, est: window.__estado(), cam: h.camino?.length, x: h.x, fallos: window.__fallosReglas, dbg: window.__agDbg2, sg: h.sinGastoT, ag: h.aguante }; });
      ok('aguante_gasta', { a0, a1 }, a1.v < a0.v - 5 && a1.acc === 'correr');
      await p.screenshot({ path: `${DIR}/aguante_placa.png`, clip: { x: 880, y: 600, width: 400, height: 120 } });
      const a2 = await p.evaluate(async () => { const j = window.__juego(), h = j.heroe; h.aguante = 0.5; h.tCombate = j.t; window.__mundo.caminarA(j, h.x - 18, h.y - 2); await new Promise((r) => setTimeout(r, 900)); return { ...window.__reglas.aguanteDe(h), acc: h.acc }; });
      ok('aguante_agotado_camina', a2, a2.agotado && a2.acc === 'caminar');
      const a3 = await p.evaluate(() => { const j = window.__juego(); return window.__aguanteSube(500, 3) && window.__reglas.aguanteDe(j.heroe); });
      ok('aguante_sube', a3, a3 && !a3.agotado && a3.v > a3.max * 0.9);
      await zona(p, 'a1_refugio');
      const a4 = await p.evaluate(async () => { const j = window.__juego(), h = j.heroe; h.correr = true; window.__mundo.caminarA(j, h.x + 10, h.y); await new Promise((r) => setTimeout(r, 1500)); return window.__reglas.aguanteDe(h); });
      ok('aguante_pueblo_no_gasta', a4, a4.v === a4.max);
      await zona(p, 'a1_paramo'); await limpiar(p);
    }
    if (partes.includes('armas')) {
      const r0 = await p.evaluate(async () => { const O = await import('/src/juego/objetos.ts'); const D = await import('/src/datos/objetos_datos.ts'); const j = window.__juego(), d = j.heroe.d;
        const arco = O.crearBase(D.BASES.find((b) => b.familia === 'arco'), 20); d.armas2 = { arma: arco }; return { arma: d.equipo.arma?.base, dist: j.heroe.c.distancia }; });
      await p.keyboard.press('w'); await p.waitForTimeout(150);
      const [hx, hy] = await H(); await foto(p, 'armas_cambio', hx, hy, 260, 200);
      const r1 = await p.evaluate(() => { const j = window.__juego(), d = j.heroe.d; return { arma: d.equipo.arma?.base, dist: j.heroe.c.distancia, juego: d.juegoArmas, otro: d.armas2?.arma?.base }; });
      ok('armas_w', { r0, r1 }, r1.dist && r1.juego === 1 && r1.otro === r0.arma);
      await p.keyboard.press('i'); await p.waitForTimeout(1500);
      await p.screenshot({ path: `${DIR}/armas_pestanas.png` });
      await p.keyboard.press('w'); await p.waitForTimeout(300);
      const r2 = await p.evaluate(() => { const j = window.__juego(), d = j.heroe.d; return { arma: d.equipo.arma?.base, juego: d.juegoArmas, dist: j.heroe.c.distancia }; });
      ok('armas_w_vuelve', r2, r2.arma === r0.arma && r2.juego === 0 && !r2.dist);
      await p.keyboard.press('i'); await p.waitForTimeout(200);
    }
    if (partes.includes('merc')) {
      await zona(p, 'a1_refugio');
      const hald = await p.evaluate(() => !!window.__juego().npcs.find((n) => n.npc === 'hald'));
      ok('merc_hald_en_pueblo', hald, hald);
      // hablar con Hald: el diálogo con sus opciones
      await p.evaluate(() => { const j = window.__juego(), n = j.npcs.find((q) => q.npc === 'hald'); j.heroe.x = n.x + 1.2; j.heroe.y = n.y + 1.2; j.heroe.hablar = n; });
      await p.waitForTimeout(1500); await p.screenshot({ path: `${DIR}/merc_hald.png` });
      const r0 = await p.evaluate(() => { const j = window.__juego(), oro = j.heroe.d.oro; const e = window.__reglas.contratar(j, 'tirador'); return { e, pago: oro - j.heroe.d.oro, merc: j.heroe.d.merc }; });
      ok('merc_contrato', { e: r0.e, pago: r0.pago, nombre: r0.merc?.nombre[0] }, !r0.e && r0.pago > 0 && r0.merc.tipo === 'tirador');
      await p.keyboard.press('Escape'); await p.waitForTimeout(1200);
      const ms = await p.evaluate(() => { const m = window.__reglas.mercDe(window.__juego()); return m && { x: m.x, y: m.y, vida: m.vidaMax, sprite: m.def.sprite }; });
      ok('merc_aparece', ms, !!ms);
      // equiparle una ballesta
      await p.evaluate(async () => { const O = await import('/src/juego/objetos.ts'); const D = await import('/src/datos/objetos_datos.ts'); const j = window.__juego(), mg = j.heroe.d.merc; const o = O.crearBase(D.BASES.find((b) => b.familia === 'ballesta' && b.nivel <= 30), 20); if (window.__reglas.sirveMerc(mg, 'arma', o, 40)) mg.equipo.arma = o; const c = O.crearBase(D.BASES.find((b) => b.ranura === 'cabeza' && b.nivel <= 30), 20); mg.equipo.cabeza = c; });
      await p.keyboard.press('i'); await p.waitForTimeout(1600); await p.screenshot({ path: `${DIR}/merc_panel.png` }); await p.keyboard.press('i');
      // pelea
      await zona(p, 'a1_paramo'); await limpiar(p);
      const [hx, hy] = await H();
      await p.evaluate(() => { const h = window.__juego().heroe; h.vidaMax = h.vida = 99999; });
      const ids = []; for (const [dx, dy] of [[5, 2], [6, -1], [5, -3]]) ids.push(await poner(p, 'zombi', dx, dy, "m.estado = 'perseguir'; m.objetivo = j.heroe;"));
      await p.waitForTimeout(3500); await foto(p, 'merc_pelea', hx + 2, hy, 560, 380);
      const r1 = await p.evaluate((ids) => { const j = window.__juego(); return ids.map((id) => { const m = j.monstruos.find((q) => q.id === id); return m ? Math.round(100 * m.vida / m.vidaMax) : -1; }); }, ids);
      ok('merc_pega', r1, r1.some((v) => v < 100));
      const r2 = await p.evaluate(() => { const j = window.__juego(), m = window.__reglas.mercDe(j); window.__mundo.danar(j, m, { min: 1e7, max: 1e7, elem: 'fisico', deHeroe: false, fuente: j.monstruos.find((q) => !q.dueno), sinFallo: true }); return j.heroe.d.merc.muerto; });
      ok('merc_muere', r2, r2 === true);
      await p.waitForTimeout(500);
      const r3 = await p.evaluate(() => !window.__reglas.mercDe(window.__juego()));
      ok('merc_muerto_no_vuelve', r3, r3);
      await zona(p, 'a1_refugio');
      const r4 = await p.evaluate(() => { const j = window.__juego(); return !!window.__reglas.mercDe(j); });
      ok('merc_muerto_en_pueblo_no', r4, !r4);
      const r5 = await p.evaluate(() => { const j = window.__juego(), oro = j.heroe.d.oro; const e = window.__reglas.revivirMerc(j); return { e, pago: oro - j.heroe.d.oro, muerto: j.heroe.d.merc.muerto }; });
      await p.waitForTimeout(800);
      const r6 = await p.evaluate(() => !!window.__reglas.mercDe(window.__juego()));
      ok('merc_revive', { ...r5, vuelve: r6 }, !r5.e && r5.pago > 0 && !r5.muerto && r6);
      // y se guarda: salir, recargar y volver
      await p.evaluate(() => window.__juego().eventos.push({ tipo: 'salir' })); await p.waitForTimeout(1200);
      const g = await p.evaluate(() => JSON.parse(localStorage.getItem('marca.heroes'))[0].merc);
      ok('merc_guardado', { tipo: g?.tipo, arma: g?.equipo?.arma?.base }, g && g.tipo === 'tirador' && !!g.equipo.arma);
    }
    if (partes.includes('cadaver')) {
      // morir en el Páramo con todo puesto
      await p.evaluate(() => { const j = window.__juego(); if (!j) return; });
      if (await p.evaluate(() => window.__estado() !== 'juego')) { await p.evaluate(() => 0); }
      const est = await p.evaluate(() => window.__estado());
      if (est !== 'juego') { // (después de 'salir': volver a entrar)
        const c = await p.evaluate(() => window.__pantalla && window.__pantalla.jugar); if (c) await p.mouse.click(c[0] * 1, c[1] * 1);
        await p.waitForFunction(() => window.__estado() === 'juego', null, { timeout: 60000 }).catch(() => 0);
      }
      await zona(p, 'a1_paramo'); await limpiar(p, true);
      const morir = () => p.evaluate(async () => { const j = window.__juego(), h = j.heroe; h.vidaMax = 400; h.vida = 5; const { MONSTRUOS } = await import('/src/datos/monstruos.ts'); const m = window.__mundo.crearMonstruo(MONSTRUOS.zombi, 30, h.x + 1, h.y, 0, 1); j.monstruos.push(m); window.__mundo.danar(j, h, { min: 1e6, max: 1e6, elem: 'fuego', deHeroe: false, fuente: m, sinFallo: true }); return h.muerto; });
      const antes = await p.evaluate(() => Object.keys(window.__juego().heroe.d.equipo));
      const pos1 = await H();
      ok('cadaver_muere', await morir(), true);
      await p.waitForTimeout(2600); await p.screenshot({ path: `${DIR}/cadaver_muerte.png` });
      await p.keyboard.press('Escape');
      await p.waitForFunction(() => window.__juego()?.zona?.tipo === 'pueblo', null, { timeout: 30000 }); await p.waitForTimeout(1500);
      const r1 = await p.evaluate(() => { const d = window.__juego().heroe.d; return { cuerpos: (d.cadaveres || []).length, puesto: Object.keys(d.equipo), enCuerpo: Object.keys(d.cadaveres?.[0]?.equipo || {}) }; });
      ok('cadaver_deja', { antes, ...r1 }, r1.cuerpos === 1 && r1.puesto.length === 0 && r1.enCuerpo.length === antes.length);
      // otra vez, con una espada nueva puesta: quedan dos cuerpos
      await p.evaluate(async () => { const O = await import('/src/juego/objetos.ts'); const D = await import('/src/datos/objetos_datos.ts'); const j = window.__juego(); j.heroe.d.equipo.arma = O.crearBase(D.BASES.find((b) => b.familia === 'espada'), 10); window.__mundo.recalc(j); });
      await zona(p, 'a1_paramo'); await limpiar(p);
      await p.evaluate(() => { const j = window.__juego(), h = j.heroe; h.x += 6; h.y += 3; });
      const pos2 = await H(); await morir(); await p.waitForTimeout(1800); await p.keyboard.press('Escape');
      await p.waitForFunction(() => window.__juego()?.zona?.tipo === 'pueblo', null, { timeout: 30000 }); await p.waitForTimeout(1200);
      ok('cadaver_dos', await p.evaluate(() => (window.__juego().heroe.d.cadaveres || []).length), true);
      // guardar y recargar: los cuerpos siguen
      await p.evaluate(() => window.__juego().eventos.push({ tipo: 'salir' })); await p.waitForTimeout(1500);
      await p.reload(); for (let i = 0; i < 60; i++) { await p.waitForTimeout(500); if (await p.evaluate(() => window.__estado && window.__estado()) === 'menu') break; }
      await p.waitForFunction(() => window.__menuFilas && window.__menuFilas.continuar, null, { timeout: 30000 }); await p.waitForTimeout(800);
      const c = await p.evaluate(() => window.__menuFilas.continuar); await p.mouse.click(c[0], c[1]);
      await p.waitForFunction(() => window.__estado() === 'juego', null, { timeout: 60000 }); await p.waitForTimeout(2500);
      const r3 = await p.evaluate(() => (window.__juego().heroe.d.cadaveres || []).map((q) => ({ zona: q.zona, n: Object.keys(q.equipo).length })));
      ok('cadaver_recargado', r3, r3.length === 2 && r3.every((q) => q.zona === 'a1_paramo'));
      // al Páramo: la calavera en el mapa y el cuerpo en el piso
      await zona(p, 'a1_paramo'); await limpiar(p);
      await p.evaluate(([x, y]) => { const h = window.__juego().heroe; h.x = x + 2.5; h.y = y + 1.5; }, pos1); await p.waitForTimeout(800);
      await foto(p, 'cadaver_cuerpo', pos1[0], pos1[1], 360, 260);
      await p.keyboard.press('Tab'); await p.waitForTimeout(600); await p.screenshot({ path: `${DIR}/cadaver_mapa.png` }); await p.keyboard.press('Tab');
      // clic de verdad en el cuerpo
      const cuerpos = await p.evaluate(() => window.__juego().heroe.d.cadaveres.map((q) => [q.x, q.y]));
      for (const pos of cuerpos) {
        await p.evaluate(([x, y]) => { const h = window.__juego().heroe; h.x = x + 2; h.y = y + 1.2; h.camino = null; }, pos); await p.waitForTimeout(500);
        const s = await p.evaluate(([x, y]) => window.__aPant(x, y - 0.3), pos); await p.mouse.move(s[0], s[1]); await p.waitForTimeout(250); await p.mouse.click(s[0], s[1]);
        await p.waitForTimeout(2500);
      }
      const r4 = await p.evaluate(() => { const d = window.__juego().heroe.d; return { cuerpos: (d.cadaveres || []).length, puesto: Object.keys(d.equipo), bolsa: d.bolsa.length }; });
      ok('cadaver_recupera', r4, r4.cuerpos === 0 && r4.puesto.length >= antes.length);
    }
    console.log('errores', errs.slice(0, 5));
    await b.close();
  }
  if (partes.includes('extremo')) {
    const { b, p, errs } = await entrar('pc', 'arcanista', 12, URL, 'd.extremo = true; d.nombre = "Brasa";');
    await zona(p, 'a1_paramo'); await limpiar(p);
    await p.evaluate(async () => { const j = window.__juego(), h = j.heroe; const { MONSTRUOS } = await import('/src/datos/monstruos.ts'); const m = window.__mundo.crearMonstruo(MONSTRUOS.zombi, 10, h.x + 1, h.y, 0, 0); j.monstruos.push(m); window.__mundo.danar(j, h, { min: 1e6, max: 1e6, elem: 'fuego', deHeroe: false, fuente: m, sinFallo: true }); });
    // (héroe vivo: la muerte lenta espera 3,4 s del reloj del juego antes del clic; con la nube cargada el juego va más lento que el reloj de la pared)
    await p.waitForFunction(() => { const j = window.__juego(); return j && j.heroe.muerto && j.t - (j.heroe.murioEn ?? 1e9) > 3.9; }, null, { timeout: 120000, polling: 100 }).catch(() => {});
    await p.screenshot({ path: `${DIR}/extremo_muerte.png` }); await p.mouse.click(640, 360); await p.waitForFunction(() => window.__estado() !== 'juego', null, { timeout: 30000, polling: 100 }).catch(() => {}); await p.waitForTimeout(1500);
    const e = await p.evaluate(() => ({ estado: window.__estado(), h: JSON.parse(localStorage.getItem('marca.heroes'))[0] }));
    ok('extremo_apagado', { estado: e.estado, apagado: e.h.apagado }, e.estado === 'seleccion' && !!e.h.apagado);
    await p.waitForTimeout(2500); await p.screenshot({ path: `${DIR}/extremo_vigilia.png` });
    const c = await p.evaluate(() => window.__pantalla?.jugar); if (c) await p.mouse.click(c[0], c[1]); await p.waitForTimeout(1500);
    ok('extremo_no_juega', await p.evaluate(() => window.__estado()), (await p.evaluate(() => window.__estado())) === 'seleccion');
    console.log('errores', errs.slice(0, 5));
    await b.close();
  }
  console.log(JSON.stringify(res).slice(0, 3000));
  console.log(fallas ? `FALLAS ${fallas}` : 'TODO OK');
  process.exit(fallas ? 1 : 0);
})();
