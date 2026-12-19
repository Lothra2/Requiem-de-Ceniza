// Los 7 jefes durante cada aviso, cuadro a cuadro con el reloj del juego controlado. node juego/herramientas/t3801_movil_jefes.cjs <etiqueta> <vista> [jefes]
// DIR, BANDERAS, URL. Guarda <DIR>/<etiqueta>/<vista>/<jefe>_<ataque>_<k>.png y datos.json
const { entrar } = require('./comun_pruebas.cjs');
const fs = require('fs');
const J = {
  abadesa: ['a1_pozo', 'abadesa', 14, [['rosario', 0], ['incensario', 0], ['llamada', 1]]],
  khamer: ['a2_tumbas2', 'rey_sin_sombra', 20, [['cetro', 0], ['sombra', 0]]],
  madre: ['a3_templo2', 'madre_cienaga', 28, [['tambor', 0], ['escupe', 0]]],
  hjaldur: ['a4_hielo2', 'rey_escarcha', 36, [['aliento', 0], ['hachazo', 0]]],
  ozmaren: ['a5_santuario2', 'senor_demonio', 44, [['aliento', 0], ['martillo', 0]]],
  campana: ['a6_catedral2', 'campana_ahoga', 53, [['ola', 0], ['ancla', 0]]],
  aun: ['a7_trono', 'aun_saar', 62, [['halos', 0], ['dedo', 0]]],
};
(async () => {
  const etq = process.argv[2] || 'ahora', vista = process.argv[3] || 'movil', lista = (process.argv[4] || Object.keys(J).join(',')).split(',');
  const DIR = `${process.env.DIR || '/tmp/requiem-pruebas/movil1/jefes'}/${etq}/${vista}`; fs.mkdirSync(DIR, { recursive: true });
  const datos = {};
  for (const k of lista) {
    const [zona, id, nivel, ataques] = J[k];
    let s; try { s = await entrar(vista, 'berserker', nivel); } catch (e) { console.log(k, 'no entra', String(e).slice(0, 120)); continue; }
    const { b, p, errs } = s;
    await p.evaluate((z) => window.__ir(z), zona); await p.waitForTimeout(7000);
    const ok = await p.evaluate((id) => { const j = window.__juego(), h = j.heroe; window.__sinLluvia = true; const m = j.monstruos.find((x) => x.def.id === id); if (!m) return false; j.monstruos = [m]; window.__m = m; h.vida = h.vidaMax = 1e7; h.mana = h.c.manaMax = 1e5; (h.d.thor ??= {}).descanso = 1e9; return true; }, id);
    if (!ok) { console.log(k, 'sin jefe'); await b.close(); continue; }
    const poner = (d) => p.evaluate(async (d) => { const ZO = await import('/src/mundo/zona.ts'); const j = window.__juego(), h = j.heroe, m = window.__m; m.x = m.ox ?? m.x; m.y = m.oy ?? m.y; let q = null;
      for (let r = d; r < d + 6 && !q; r += 0.5) for (const a of [0.78, 0.5, 1.1, 0.3, 1.4, 2.0, 2.6, 3.9, 4.7, 5.5]) { const x = m.x + Math.cos(a) * r, y = m.y + Math.sin(a) * r; if (ZO.pasable(j.zona, x, y) && ZO.lineaLibre(j.zona, x, y, m.x, m.y)) { q = [x, y]; break; } }
      if (q) { h.x = q[0]; h.y = q[1]; } h.camino = null; h.destino = null; h.acc = 'quieto'; m.estado = 'perseguir'; m.objetivo = h; }, d);
    await poner(5); await p.waitForTimeout(9000); await p.evaluate(() => { window.__pistaOff = 1; });
    await p.clock.install(); await p.clock.pauseAt(new Date(Date.now() + 500)); for (let i = 0; i < 40; i++) await p.clock.runFor(40);
    for (const [at, fase] of ataques) {
      await poner(+(process.env.DIST || 4.5));
      await p.evaluate(([at, fase]) => { const m = window.__m, e = m.kit; if (!e) return; m.vida = m.vidaMax * (fase === 0 ? 1 : fase === 1 ? 0.6 : 0.25); e.at = null; e.trans = null; e.fase = fase; e.tFase = 10; e.hijos.length = 0; e.hueco = 0; window.__forzarAtaque = at; for (const a of e.k.ataques) e.cd[a.id] = a.id === at ? 0 : 1e9; }, [at, fase]);
      // hasta que avisa
      let info = null; for (let i = 0; i < 150; i++) { await p.clock.runFor(40); info = await p.evaluate((at) => { const a = window.__m.kit && window.__m.kit.at; return a && a.def.id === at && a.fase === 'aviso' ? { t: a.t, av: a.aviso } : null; }, at); if (info) break; }
      if (!info) { console.log(k, at, 'no avisó'); continue; }
      const n = Math.max(4, Math.round(info.av / 0.04)), cuadros = [];
      for (let i = 0; i < n; i++) {
        await p.clock.runFor(40);
        const e = await p.evaluate(() => { const m = window.__m, a = m.kit && m.kit.at, j = window.__juego(); const dc = m.__dibCuerpo; return { f: a ? a.fase : null, t: a ? +a.t.toFixed(2) : 0, hp: window.__aPant(j.heroe.x, j.heroe.y), bp: window.__aPant(m.x, m.y), alto: m.__altoMax || 0, vp: window.__vista(), cuerpoTop: dc ? window.__aPant(m.x, m.y)[1] - dc.q.ay * dc.esc * (window.__vista().ZM) * (document.getElementById('juego').getBoundingClientRect().height / window.__vista().H) : null }; });
        if (e.f !== 'aviso') break;
        cuadros.push(e);
        if (i === 1 || i === Math.floor(n / 2) || i === n - 3) await p.screenshot({ path: `${DIR}/${k}_${at}_${cuadros.length - 1}.png` });
      }
      datos[k + '_' + at] = cuadros; if (process.env.DBG) console.log('DBG', JSON.stringify(await p.evaluate(() => ({ pa: window.__presentaActo, jefe: !!window.__juego().jefe, hj: window.__hud().hud.jefe, mp: window.__movilPelea(), hv: window.__hudVisto, dd: window.__dintelDbg })))); console.log(vista, k, at, 'aviso', info.av, 'cuadros', cuadros.length, 'jefe top', cuadros[1] && cuadros[1].cuerpoTop, 'alto', cuadros[1] && cuadros[1].alto);
      for (let i = 0; i < 25; i++) await p.clock.runFor(40);
    }
    if (errs.length) console.log(k, 'errs', errs.slice(0, 3));
    await b.close();
  }
  fs.writeFileSync(`${DIR}/datos.json`, JSON.stringify(datos));
})();
