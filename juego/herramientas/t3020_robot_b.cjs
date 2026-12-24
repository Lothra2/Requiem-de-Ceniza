// Robot que juega en el modo B: entra a zonas, pelea con sus poderes de verdad, cambia de equipo y pelea con un jefe.
// Uso: CHROMIUM=... URL=http://127.0.0.1:5196/ node t3020_robot_b.cjs <clase> [pc|movil] [segundos por zona]
// Mide: modo, héroe pintado, bajas, poderes que salieron, muertes, errores y ms por cuadro. Capturas en /tmp/requiem-pruebas/robot.
const { entrar } = require('./comun_pruebas.cjs');
const fs = require('fs');
(async () => {
  const clase = process.argv[2] || 'arcanista', vista = process.argv[3] || 'pc', seg = +(process.argv[4] || 40);
  const DIR = '/tmp/requiem-pruebas/robot'; fs.mkdirSync(DIR, { recursive: true });
  const base = (process.env.URL || 'http://127.0.0.1:5196/').replace(/\/?$/, '/');
  const { b, p, errs } = await entrar(vista, clase, 30, base + '?modo=b');
  const info = { clase, vista, modo: await p.evaluate(() => window.__modoAnim) };
  // todas las habilidades activas a 5, como un héroe de nivel 30 que ya repartió
  const ids = await p.evaluate(async () => { const C = await import('/src/datos/clases.ts'); const h = window.__juego().heroe; for (const x of C.HABILIDADES) if (x.clase === h.d.clase) h.d.habs[x.id] = 5; return C.HABILIDADES.filter((x) => x.clase === h.d.clase && x.tipo !== 'pasiva').map((x) => x.id); });
  const pelear = async (zona, etiqueta, jefe) => {
    await p.evaluate((z) => window.__ir(z), zona); await p.waitForTimeout(4000);
    const r0 = await p.evaluate(() => { const j = window.__juego(); window.__rob = { bajas: 0, usos: {}, muertes: 0, t0: performance.now(), cuadros: 0 }; const vivos0 = j.monstruos.filter((m) => !m.dueno && !m.muerto).length; return { vivos0 }; });
    const t0 = Date.now(); let foto = 0;
    while (Date.now() - t0 < seg * 1000) {
      await p.evaluate(async (ids) => {
        const j = window.__juego(), h = j.heroe, M = window.__mundo, R = window.__rob;
        if (h.vida <= 0 || h.muerto) { R.muertes++; h.vida = h.vidaMax; h.muerto = false; h.acc = 'quieto'; }
        if (h.vida < h.vidaMax * 0.5) h.vida = h.vidaMax; // (el robot no sabe esquivar: se le cura para que siga probando)
        h.mana = Math.max(h.mana, h.c.manaMax * 0.6); h.furia = 100; h.frascos = 9;
        const vivos = j.monstruos.filter((m) => !m.dueno && !m.muerto && m.vida > 0);
        if (!vivos.length) return;
        vivos.sort((a, b) => Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(b.x - h.x, b.y - h.y));
        const m = vivos[0], d = Math.hypot(m.x - h.x, m.y - h.y);
        if (d > 9) { h.x += (m.x - h.x) * (1 - 6 / d); h.y += (m.y - h.y) * (1 - 6 / d); } // (se acerca: el robot no pierde el tiempo caminando el mapa)
        const id = ids[Math.floor(Math.random() * ids.length)];
        let ok = false; try { h.recargas = {}; ok = M.usarHabilidad(j, id, m.x, m.y, m, false); } catch (e) { window.__robErr = (window.__robErr || []).concat(String(e).slice(0, 120)); }
        if (ok) R.usos[id] = (R.usos[id] || 0) + 1;
      }, ids);
      await p.waitForTimeout(450);
      if (Date.now() - t0 > (foto + 1) * seg * 333) { foto++; await p.screenshot({ path: `${DIR}/${clase}_${vista}_${etiqueta}_${foto}.png` }); }
    }
    const r = await p.evaluate((vivos0) => { const j = window.__juego(), R = window.__rob; const vivos = j.monstruos.filter((m) => !m.dueno && !m.muerto).length;
      return { bajas: vivos0 - vivos, poderes: Object.keys(R.usos).length, usos: Object.values(R.usos).reduce((a, b) => a + b, 0), muertes: R.muertes, jefeVivo: j.monstruos.some((m) => m.jefe && !m.muerto), erroresJS: (window.__robErr || []).slice(0, 3), fuente: (window.__fuenteVeraz || {}).ult || null }; }, r0.vivos0);
    return { zona, ...r };
  };
  const res = [];
  res.push(await pelear('a1_paramo', 'paramo'));
  // cambio de equipo: un arma rara de su clase y una armadura, y se espera a que el pintor 3D lo pinte
  info.firmaAntes = await p.evaluate(() => window.__T.H.firmaVisual(window.__juego().heroe.d));
  // (el druida puede quedar en forma de lobo u oso: así no se pinta con equipo; vuelve a su cuerpo antes de mirar)
  await p.evaluate(() => { const h = window.__juego().heroe; delete h.buffs.forma_lobo; delete h.buffs.forma_oso; });
  await p.evaluate(() => { const T = window.__T, j = window.__juego(), d = j.heroe.d, O = T.O;
    const afin = (bb) => bb.ranura === 'arma' && (!bb.clases || bb.clases.includes(d.clase));
    const arma = T.D.BASES.filter(afin).sort((a, b) => (b.nivel || 0) - (a.nivel || 0)).find((x) => (x.nivel || 0) <= 30) || T.D.BASES.find((x) => x.ranura === 'arma');
    d.equipo.arma = O.crearBase(arma, 30); const torso = T.D.BASES.find((x) => x.ranura === 'torso' && (x.nivel || 0) > 15 && (x.nivel || 0) <= 30); if (torso) d.equipo.torso = O.crearBase(torso, 30);
    window.__mundo.recalc(j); });
  info.firmaDespues = await p.evaluate(() => window.__T.H.firmaVisual(window.__juego().heroe.d));
  let pintado = null; for (let i = 0; i < 100; i++) { await p.waitForTimeout(3000); pintado = await p.evaluate(() => (window.__fuenteVeraz || {}).ult); if (pintado === 'propio') break; }
  info.equipoPintado = pintado;
  await p.screenshot({ path: `${DIR}/${clase}_${vista}_equipo.png` });
  res.push(await pelear('a1_cripta', 'cripta'));
  res.push(await pelear('a1_guarida', 'jefe', true));
  const ms = await p.evaluate(async () => { let n = 0; const t0 = performance.now(); await new Promise((ok) => { const f = () => { n++; if (performance.now() - t0 < 3000) requestAnimationFrame(f); else ok(); }; requestAnimationFrame(f); }); return Math.round((performance.now() - t0) / n); });
  const salida = { ...info, msPorCuadro: ms, zonas: res, errores: errs.filter((e) => !/favicon/.test(e)).slice(0, 6) };
  console.log(JSON.stringify(salida));
  fs.writeFileSync(`${DIR}/${clase}_${vista}.json`, JSON.stringify(salida, null, 1));
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
