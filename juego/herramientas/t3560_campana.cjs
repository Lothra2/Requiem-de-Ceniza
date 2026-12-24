// La Campana que Ahoga con su kit (juego/jefe_campana.ts) en su sala de verdad (a6_catedral2, el Campanario Hundido), en tiempo real: que
// salga cada ataque en su fase (sin azar: lo que no sale solo en 20 s se fuerza con `__forzarAtaque`), que la ola pegue al que se queda y no
// al que pasa por el hueco, que el ancla pegue donde cae, que cambie de fase con su transición (el mar entra y aparecen las tres campanas
// con aire), que el aire se gaste en el agua y se llene bajo una campana, que el que se queda sin aire se ahogue, que el tañido pegue al que
// sigue bajo la campana marcada y no al que nada a otra (con `caminarA` del juego), que la deje de rodillas y hunda esa campana, que en la
// fase 3 las campanas se achiquen, la ola venga doble y el ancla caiga de a dos, y que muera sin errores. El héroe tiene vida de sobra (no
// se mide la pelea: eso es t3500).
//   CHROMIUM=... URL="http://127.0.0.1:5251/?modo=b" node juego/herramientas/t3560_campana.cjs [pc|movil]
//   BANDERAS=__campanaVieja: la de antes (sin kit): solo que pelee, cambie de fase a su modo y muera.
const { entrar } = require('./comun_pruebas.cjs');
const fs = require('fs');
(async () => {
  const vista = process.argv[2] || 'pc', viejo = /__campanaVieja|__jefesViejos/.test(process.env.BANDERAS || '');
  const DIR = '/tmp/requiem-pruebas/b3d/jefe67'; fs.mkdirSync(DIR, { recursive: true });
  process.on('unhandledRejection', (e) => { console.log('FALLA', String(e).slice(0, 300)); process.exit(1); });
  const { b, p, errs } = await entrar(vista, 'berserker', 53);
  await p.evaluate(() => window.__ir('a6_catedral2')); await p.waitForTimeout(5000);
  await p.evaluate(async () => { window.__sinLluvia = true; const j = window.__juego(), h = j.heroe; h.vida = h.vidaMax = 1e7; const s = j.zona.spawns.find((q) => q.tipo === 'jefe'); h.x = s.cx + 3.5; h.y = s.cy + 3.5; h.camino = null;
    j.monstruos = j.monstruos.filter((m) => m.def.jefe); window.__golpesK = {}; window.__danoHeroe = (g) => { if (g.avisado) window.__golpesK[g.avisado] = (window.__golpesK[g.avisado] || 0) + 1; };
    const ZO = await import('/src/mundo/zona.ts'); window.__ZO_pasable = ZO.pasable; window.__CM = await import('/src/juego/jefe_campana.ts'); });
  let visto = false; for (let i = 0; i < 40 && !visto; i++) { await p.waitForTimeout(300); visto = await p.evaluate(() => !!window.__juego().jefe); }
  const info = await p.evaluate(() => { const m = window.__juego().jefe; return m ? { id: m.def.id, kit: !!m.kit, vida: m.vidaMax } : null; });
  console.log('jefe', info);
  await p.evaluate(() => { window.__vistos = {}; window.__fases = []; window.__libre = false; window.__maxFr = 0; window.__maxAn = 0;
    window.__vig = setInterval(() => { const j = window.__juego(), m = j.jefe; if (!m) return; const e = m.kit; const f = e ? e.fase : m.fase; if (!window.__fases.includes(f)) window.__fases.push(f);
      if (e && e.at) { window.__vistos[e.at.def.id + '@' + e.fase] = 1; if (e.at.def.id === 'ola' && e.at.d.fr) window.__maxFr = Math.max(window.__maxFr, e.at.d.fr.length + 100 * e.fase); if (e.at.def.id === 'ancla' && e.at.d.an) window.__maxAn = Math.max(window.__maxAn, e.at.d.an.length + 100 * e.fase); }
      const h = j.heroe; if (!window.__libre && Math.hypot(h.x - m.x, h.y - m.y) > 5) { h.x = m.x + 2.2; h.y = m.y + 2; h.camino = null; } h.vida = h.vidaMax; }, 100); });
  const esperar = async (fn, s, arg) => { for (let i = 0; i < s * 4; i++) { if (await p.evaluate(fn, arg)) return true; await p.waitForTimeout(250); } return false; };
  const sh = (n) => p.screenshot({ path: `${DIR}/t3560_${viejo ? 'viejo_' : ''}${vista}_${n}.png` });
  const forzar = (id) => p.evaluate((id) => { const e = window.__juego().jefe.kit; for (const a of e.k.ataques) e.cd[a.id] = a.id === id ? 0 : 1e9; e.hueco = 0; window.__forzarAtaque = id; }, id);
  const soltar = () => p.evaluate(() => { window.__forzarAtaque = null; const e = window.__juego().jefe.kit; for (const a of e.k.ataques) e.cd[a.id] = 2 + Math.random() * 3; });
  const quieto = () => p.evaluate(() => { const e = window.__juego().jefe.kit; for (const a of e.k.ataques) e.cd[a.id] = 1e9; });
  const libre = (v) => p.evaluate((v) => { window.__libre = v; }, v);
  // el héroe a `d` casillas de ella, en piso abierto y a la vista
  const ponerA = (d) => p.evaluate((d) => { const j = window.__juego(), m = j.jefe, h = j.heroe; for (let r = d; r < d + 4; r += 0.5) for (let an = 0.3; an < 6.6; an += 0.25) { const x = m.x + Math.cos(an) * r, y = m.y + Math.sin(an) * r; let ok = true; for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) if (!window.__ZO_pasable(j.zona, x + dx * 1.5, y + dy * 1.5)) ok = false; if (ok) { h.x = x; h.y = y; h.camino = null; h.destino = null; return true; } } return false; }, d);
  const falla = [];
  if (!info) falla.push('sin jefe');
  else if (!viejo) {
    if (!info.kit) falla.push('sin kit');
    // fase 1: la ola, el ancla y los ahogados (20 s solos; el que falte se fuerza)
    await esperar(() => { const v = window.__vistos; return v['ola@0'] && v['ancla@0'] && v['ahogados@0']; }, 20);
    for (const id of ['ola', 'ancla', 'ahogados']) { if (await p.evaluate((id) => window.__vistos[id + '@0'], id)) continue; await esperar(() => !window.__juego().jefe.kit.at, 10); await p.evaluate((id) => { window.__forzarAtaque = id; }, id); await esperar((id) => window.__vistos[id + '@0'], 10, id); }
    await p.evaluate(() => { window.__forzarAtaque = null; });
    const f0 = await p.evaluate(() => { const v = window.__vistos; return v['ola@0'] && v['ancla@0'] && v['ahogados@0']; });
    await sh('fase1'); if (!f0) falla.push('fase 1 sin todos sus ataques ' + JSON.stringify(await p.evaluate(() => window.__vistos)));
    // la ola: quieto en su camino pega, yendo al hueco no
    const olaPrueba = async (alHueco) => {
      await esperar(() => !window.__juego().jefe.kit.at, 10); await libre(true); await ponerA(5);
      await p.evaluate(() => { window.__golpesK.ola = 0; }); await forzar('ola');
      const ok = await esperar(() => { const a = window.__juego().jefe.kit.at; return a && a.def.id === 'ola' && a.fase === 'aviso'; }, 10);
      if (ok && alHueco) await p.evaluate(() => { const j = window.__juego(), a = j.jefe.kit.at, h = j.heroe, ux = Math.cos(a.d.ang), uy = Math.sin(a.d.ang), f = a.d.fr[0], dx = h.x - a.d.ox, dy = h.y - a.d.oy, s = dx * ux + dy * uy; const x = a.d.ox + ux * s - uy * f.qg, y = a.d.oy + uy * s + ux * f.qg; if (window.__ZO_pasable(j.zona, x, y)) { h.x = x; h.y = y; h.camino = null; h.destino = null; } else window.__mundo.caminarA(j, x, y); });
      await p.waitForTimeout(900); await sh(alHueco ? 'ola_hueco' : 'ola_quieto');
      await esperar(() => { const a = window.__juego().jefe.kit.at; return !a || a.def.id !== 'ola' || a.fase === 'recupera'; }, 8);
      const n = await p.evaluate(() => window.__golpesK.ola || 0); await soltar(); await libre(false); return ok ? n : -1;
    };
    const oq = await olaPrueba(false), oh = await olaPrueba(true);
    console.log('la ola: quieto', oq, 'al hueco', oh);
    if (!(oq >= 1)) falla.push('la ola no pegó al que se quedó (' + oq + ')'); if (oh !== 0) falla.push('la ola pegó al que pasó por el hueco (' + oh + ')');
    // el ancla quieto pega
    await esperar(() => !window.__juego().jefe.kit.at, 10); await libre(true); await ponerA(4.5); await p.evaluate(() => { window.__golpesK.ancla = 0; window.__golpesK.cadena = 0; }); await forzar('ancla');
    await esperar(() => { const a = window.__juego().jefe.kit.at; return a && a.def.id === 'ancla' && a.fase === 'accion' && a.t > 0.6; }, 10); await sh('ancla_cadena');
    await esperar(() => { const a = window.__juego().jefe.kit.at; return !a || a.def.id !== 'ancla'; }, 8);
    const na = await p.evaluate(() => window.__golpesK.ancla || 0); console.log('el ancla quieto', na); if (!(na >= 1)) falla.push('el ancla no pegó al que se quedó');
    await soltar(); await libre(false);
    // fase 2: el mar entra y aparecen las campanas con aire
    await p.evaluate(() => { const m = window.__juego().jefe; m.vida = m.vidaMax * 0.6; m.kit.tFase = 10; });
    const t1 = await esperar(() => window.__juego().jefe.kit.fase >= 1, 25); await p.waitForTimeout(800); await sh('fase2');
    if (!t1) falla.push('no pasó a la fase 2');
    const mar = await p.evaluate(() => { const e = window.__juego().jefe.kit; return { agua: +((e.d.agua || 0)).toFixed(2), bolsas: (e.d.bolsas || []).length }; });
    console.log('el mar', JSON.stringify(mar)); if (!(mar.agua > 0.6)) falla.push('el mar no entró'); if (mar.bolsas !== 3) falla.push('no hay tres campanas con aire (' + mar.bolsas + ')');
    // el aire: en el agua se gasta y el que se queda sin aire se ahoga; bajo una campana se llena y no se ahoga
    await esperar(() => !window.__juego().jefe.kit.at, 10); await quieto(); await libre(true);
    const enAgua = await p.evaluate(() => { const j = window.__juego(), m = j.jefe, e = m.kit, h = j.heroe, CM = window.__CM; for (let r = 3; r < 8; r += 0.5) for (let an = 0; an < 6.28; an += 0.3) { const x = m.x + Math.cos(an) * r, y = m.y + Math.sin(an) * r; if (window.__ZO_pasable(j.zona, x, y) && CM.enAgua(e, x, y) && !e.d.bolsas.some((b) => Math.hypot(b.x - x, b.y - y) < b.r + 1)) { h.x = x; h.y = y; h.camino = null; window.__golpesK.ahogo = 0; e.d.aire = 0.5; return true; } } return false; });
    await p.waitForTimeout(7500); await sh('ahogo');
    const ah = await p.evaluate(() => ({ n: window.__golpesK.ahogo || 0, aire: +window.__juego().jefe.kit.d.aire.toFixed(2) }));
    await p.evaluate(() => { const j = window.__juego(), e = j.jefe.kit, h = j.heroe, b = e.d.bolsas.find((q) => q.cerrada <= 0); h.x = b.x; h.y = b.y; h.camino = null; window.__golpesK.ahogo = 0; });
    await p.waitForTimeout(3000); await sh('respira');
    const re = await p.evaluate(() => ({ n: window.__golpesK.ahogo || 0, aire: +window.__juego().jefe.kit.d.aire.toFixed(2) }));
    console.log('el aire: en el agua', JSON.stringify(ah), 'bajo la campana', JSON.stringify(re), 'hubo agua', enAgua);
    if (!enAgua) falla.push('no hubo agua donde ponerse'); if (!(ah.n >= 2)) falla.push('el que se quedó sin aire no se ahogó'); if (re.n !== 0 || !(re.aire > 0.9)) falla.push('bajo la campana no se llena el aire');
    await soltar(); await libre(false);
    // el tañido: quieto bajo la campana marcada pega; el que nada a otra campana no
    const tanido = async (sale) => {
      await esperar(() => !window.__juego().jefe.kit.at, 10); await libre(true);
      await p.evaluate(() => { const j = window.__juego(), e = j.jefe.kit, h = j.heroe; for (const b of e.d.bolsas) b.cerrada = 0; const b = e.d.bolsas[0]; h.x = b.x; h.y = b.y; h.camino = null; e.d.aire = 1; window.__golpesK.tanido = 0; });
      await forzar('tanido');
      const ok = await esperar(() => { const a = window.__juego().jefe.kit.at; return a && a.def.id === 'tanido' && a.fase === 'aviso'; }, 10);
      if (!ok) { await libre(false); return { n: -1 }; }
      if (sale) await p.evaluate(() => { const j = window.__juego(), e = j.jefe.kit, a = e.at, h = j.heroe, o = window.__CM.otraBolsa(e, h.x, h.y, a.d.b); window.__mundo.caminarA(j, o.x, o.y); });
      await p.waitForTimeout(1400); await sh(sale ? 'tanido_sale' : 'tanido_quieto');
      await esperar(() => { const a = window.__juego().jefe.kit.at; return !a || a.def.id !== 'tanido' || a.fase !== 'aviso'; }, 8); await p.waitForTimeout(400); await sh(sale ? 'tanido_sale_fin' : 'tanido_quieto_fin');
      const r = await p.evaluate(() => { const e = window.__juego().jefe.kit, a = e.at; return { n: window.__golpesK.tanido || 0, log: (e.log || []).slice(-1), vul: +e.vul.toFixed(2), cerradas: e.d.bolsas.filter((b) => b.cerrada > 0).length }; });
      await soltar(); await libre(false); return r;
    };
    const tq = await tanido(false), ts = await tanido(true);
    console.log('el tañido quieto', JSON.stringify(tq), 'nadando a otra', JSON.stringify(ts));
    if (!(tq.n >= 1)) falla.push('el tañido no pegó al que se quedó bajo la campana'); if (ts.n !== 0) falla.push('el tañido pegó al que nadó a otra campana');
    if (!(tq.vul > 1)) falla.push('el tañido no la dejó de rodillas'); if (tq.cerradas < 1) falla.push('el tañido no hundió la campana');
    // fase 3: las campanas se achican, la ola viene doble y el ancla cae de a dos
    await p.evaluate(() => { const m = window.__juego().jefe; m.vida = m.vidaMax * 0.25; m.kit.tFase = 10; });
    const t2 = await esperar(() => window.__juego().jefe.kit.fase >= 2, 25); if (!t2) falla.push('no pasó a la fase 3');
    await p.waitForTimeout(300); await sh('fase3_trans');
    const r3 = await p.evaluate(() => Math.max(...window.__juego().jefe.kit.d.bolsas.map((b) => b.r))); if (!(r3 < 1.7)) falla.push('en la fase 3 las campanas no se achican (' + r3 + ')');
    await esperar(() => !window.__juego().jefe.kit.at, 10); await libre(true); await ponerA(5); await forzar('ola');
    if (!(await esperar(() => window.__vistos['ola@2'], 15))) falla.push('sin ola en la fase 3'); await p.waitForTimeout(1500); await sh('fase3_ola');
    await esperar(() => !window.__juego().jefe.kit.at, 10); await ponerA(4.5); await forzar('ancla');
    if (!(await esperar(() => window.__vistos['ancla@2'], 15))) falla.push('sin ancla en la fase 3'); await p.waitForTimeout(800); await sh('fase3_ancla');
    const fr = await p.evaluate(() => [window.__maxFr, window.__maxAn]); if (fr[0] !== 202) falla.push('la ola de la fase 3 no viene doble (' + fr[0] + ')'); if (fr[1] !== 202) falla.push('el ancla de la fase 3 no cae de a dos (' + fr[1] + ')');
    await soltar(); await libre(false);
    await esperar(() => !window.__juego().jefe.kit.at, 10); await forzar('tanido');
    if (!(await esperar(() => window.__vistos['tanido@2'], 15))) falla.push('sin tañido en la fase 3');
    await p.waitForTimeout(1500); await sh('fase3_tanido'); await soltar();
  } else {
    await p.waitForTimeout(6000); await sh('pelea');
    if (info.kit) falla.push('la vieja trae kit');
    await p.evaluate(() => { const m = window.__juego().jefe; m.vida = m.vidaMax * 0.45; });
    await p.waitForTimeout(5000);
  }
  const e2 = await p.evaluate(() => { const j = window.__juego(), m = j.jefe, M = window.__mundo; if (!m) return 'sin jefe'; M.danar(j, m, { min: m.vidaMax * 30, max: m.vidaMax * 30, elem: 'fisico', deHeroe: true, fuente: j.heroe, sinFallo: true }); return 'muerto ' + m.muerto; });
  await p.waitForTimeout(3000); await sh('muerto');
  const res = await p.evaluate(() => ({ vistos: Object.keys(window.__vistos), fases: window.__fases, golpes: window.__golpesK, estado: window.__estado() }));
  console.log(JSON.stringify(res), e2);
  if (!/muerto true/.test(e2)) falla.push('no murió');
  const malos = errs.filter((x) => !/404/.test(x)); if (malos.length) falla.push('errores ' + malos.slice(0, 3).join(' | '));
  if (falla.length) { console.log('FALLA', falla.join('; ')); process.exitCode = 1; } else console.log('PASA');
  await b.close();
})();
