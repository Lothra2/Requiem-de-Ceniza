// (tanda 4 de la revisión de Fable) El jefe que falta uno o dos cuadros: graba cuadro a cuadro la pelea con cada uno de los 7 jefes de
// acto (reloj controlado, 25 por segundo) y cuenta los cuadros en que el jefe vivo y en pantalla no se dibujó (`__contarJefe`,
// render/escena.ts: cada cuadro del mundo con el jefe vivo y en pantalla, y si su cuerpo se pintó; si no, por qué).
// También cuenta en tiempo real (sin reloj) los primeros 12 s desde que despierta. Uso:
//   node juego/herramientas/t3840_jefe_cuadros.cjs <etiqueta> [movil|pc] [jefes]   (BANDERAS=__jefeSinCuadroViejo el antes)
// Salida: /tmp/requiem-pruebas/movil4/jefe_cuadros_<etiqueta>_<vista>.json
const { entrar } = require('./comun_pruebas.cjs'); // (la lista de lo que faltó trae por qué: [hora, motivo, acción, [atlas, edad del último visto o -1, si sigue vivo, atlas del reposo]])
const fs = require('fs');
const J = {
  abadesa: ['a1_pozo', 'abadesa', 14], khamer: ['a2_tumbas2', 'rey_sin_sombra', 20], madre: ['a3_templo2', 'madre_cienaga', 28],
  hjaldur: ['a4_hielo2', 'rey_escarcha', 36], ozmaren: ['a5_santuario2', 'senor_demonio', 44], campana: ['a6_catedral2', 'campana_ahoga', 53], aun: ['a7_trono', 'aun_saar', 62],
};
(async () => {
  const etq = process.argv[2] || 'ahora', vista = process.argv[3] || 'movil', lista = (process.argv[4] || Object.keys(J).join(',')).split(',');
  const SEG = +(process.env.SEG || 20), REAL = +(process.env.REAL || 12);
  const res = {};
  for (const k of lista) {
    const [zona, id, nivel] = J[k];
    let s; try { s = await entrar(vista, 'berserker', nivel); } catch (e) { console.log(k, 'no entra', String(e).slice(0, 120)); continue; }
    const { b, p, errs } = s;
    await p.evaluate((z) => window.__ir(z), zona); await p.waitForTimeout(6000);
    const ok = await p.evaluate((id) => { const j = window.__juego(), h = j.heroe; window.__sinLluvia = true; const m = j.monstruos.find((x) => x.def.id === id); if (!m) return false; j.monstruos = [m]; window.__m = m; h.vida = h.vidaMax = 1e7; h.mana = h.c.manaMax = 1e5; (h.d.thor ??= {}).descanso = 1e9; m.vida = m.vidaMax = 1e9; return true; }, id);
    if (!ok) { console.log(k, 'sin jefe'); await b.close(); continue; }
    const poner = (d) => p.evaluate(async (d) => { const ZO = await import('/src/mundo/zona.ts'); const j = window.__juego(), h = j.heroe, m = window.__m; m.x = m.ox ?? m.x; m.y = m.oy ?? m.y; let q = null;
      for (let r = d; r < d + 6 && !q; r += 0.5) for (const a of [0.78, 0.5, 1.1, 0.3, 1.4, 2.0, 2.6, 3.9, 4.7, 5.5]) { const x = m.x + Math.cos(a) * r, y = m.y + Math.sin(a) * r; if (ZO.pasable(j.zona, x, y) && ZO.lineaLibre(j.zona, x, y, m.x, m.y)) { q = [x, y]; break; } }
      if (q) { h.x = q[0]; h.y = q[1]; } h.camino = null; h.destino = null; h.acc = 'quieto'; m.estado = 'perseguir'; m.objetivo = h; }, d);
    // 0) se llega como en el juego: 3 s a unas 20 casillas (en el juego se camina hasta ahí; con `LLEGA=0` se lo pone encima de golpe)
    if (process.env.LLEGA !== '0') { await poner(20); await p.evaluate(() => { window.__m.estado = 'dormido'; }); await p.waitForTimeout(3000); }
    // 1) en tiempo real: desde que despierta, REAL segundos, el héroe pegándole de cerca y de lejos
    await p.evaluate(() => { window.__contarJefe = { cuadros: 0, sin: 0, motivos: {} }; });
    await poner(4.5);
    const t0 = Date.now(); let fase = 0;
    while (Date.now() - t0 < REAL * 1000) { const s2 = (Date.now() - t0) / 1000; if (Math.floor(s2 / 3) !== fase) { fase = Math.floor(s2 / 3); await poner(fase % 2 ? 1.6 : 4.5); }
      await p.evaluate(() => { const j = window.__juego(), m = window.__m, h = j.heroe; h.vida = h.vidaMax; m.vida = m.vidaMax; if (Math.hypot(m.x - h.x, m.y - h.y) < 2.2 && h.acc !== 'atacar') window.__mundo.usarHabilidad(j, 'ataque', m.x, m.y, m, false); }); await p.waitForTimeout(150); }
    const real = await p.evaluate(() => window.__contarJefe);
    // 2) con el reloj controlado: SEG segundos a 25 por segundo
    await p.evaluate(() => { window.__contarJefe = { cuadros: 0, sin: 0, motivos: {} }; });
    await p.clock.install(); await p.clock.pauseAt(new Date(Date.now() + 500));
    for (let i = 0; i < SEG * 25; i++) { await p.clock.runFor(40); if (i % 75 === 0) { await poner(i % 150 ? 1.6 : 4.5); await p.evaluate(() => { const m = window.__m; m.vida = m.vidaMax; }); } }
    const reloj = await p.evaluate(() => window.__contarJefe);
    res[k] = { real, reloj, errs: errs.slice(0, 3) };
    console.log(vista, k, 'real', JSON.stringify(real), 'reloj', JSON.stringify(reloj));
    await b.close();
  }
  fs.mkdirSync('/tmp/requiem-pruebas/movil4', { recursive: true });
  fs.writeFileSync(`/tmp/requiem-pruebas/movil4/jefe_cuadros_${etq}_${vista}.json`, JSON.stringify(res, null, 1));
  const tot = Object.values(res).reduce((a, r) => ({ c: a.c + r.real.cuadros + r.reloj.cuadros, s: a.s + r.real.sin + r.reloj.sin }), { c: 0, s: 0 });
  console.log('TOTAL', vista, 'cuadros', tot.c, 'sin el jefe', tot.s);
})();
