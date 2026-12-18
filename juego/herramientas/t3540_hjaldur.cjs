// Hjaldur con su kit (juego/jefe_hjaldur.ts) en su sala de verdad (a4_hielo2), en tiempo real: que salga cada ataque en su fase, que
// cambie de fase con su transición, que el aliento deje hielo, que el héroe resbale sobre el hielo y no fuera de él, que el quiebre pegue
// al que se queda sobre hielo y no al que sale caminando (con `caminarA` del juego, resbalando de verdad), que en la fase 3 el hielo
// crezca y que muera sin errores. El héroe tiene vida de sobra (no se mide la pelea: eso es t3500).
//   CHROMIUM=... URL="http://127.0.0.1:5248/?modo=b" node juego/herramientas/t3540_hjaldur.cjs [pc|movil]
//   BANDERAS=__hjaldurViejo: el de antes (sin kit): solo que pelee, cambie de fase a su modo y muera.
const { entrar } = require('./comun_pruebas.cjs');
const fs = require('fs');
(async () => {
  const vista = process.argv[2] || 'pc', viejo = /__hjaldurViejo|__jefesViejos/.test(process.env.BANDERAS || '');
  const DIR = '/tmp/requiem-pruebas/b3d/jefe4'; fs.mkdirSync(DIR, { recursive: true });
  process.on('unhandledRejection', (e) => { console.log('FALLA', String(e).slice(0, 300)); process.exit(1); });
  const { b, p, errs } = await entrar(vista, 'berserker', 36);
  await p.evaluate(() => window.__ir('a4_hielo2')); await p.waitForTimeout(5000);
  await p.evaluate(async () => { window.__sinLluvia = true; const j = window.__juego(), h = j.heroe; h.vida = h.vidaMax = 1e7; const s = j.zona.spawns.find((q) => q.tipo === 'jefe'); h.x = s.cx + 3.5; h.y = s.cy + 3.5; h.camino = null;
    j.monstruos = j.monstruos.filter((m) => m.def.jefe); window.__golpesK = {}; window.__danoHeroe = (g) => { if (g.avisado) window.__golpesK[g.avisado] = (window.__golpesK[g.avisado] || 0) + 1; };
    const ZO = await import('/src/mundo/zona.ts'); window.__ZO_pasable = ZO.pasable; const HJ = await import('/src/juego/jefe_hjaldur.ts'); window.__HJ = HJ; });
  let visto = false; for (let i = 0; i < 40 && !visto; i++) { await p.waitForTimeout(300); visto = await p.evaluate(() => !!window.__juego().jefe); }
  const info = await p.evaluate(() => { const m = window.__juego().jefe; return m ? { id: m.def.id, kit: !!m.kit, vida: m.vidaMax } : null; });
  console.log('jefe', info);
  // vigila qué ataques salen (cada 100 ms) y deja al héroe a unas 3 casillas de él, salvo cuando la prueba lo maneja
  await p.evaluate(() => { window.__vistos = {}; window.__fases = []; window.__libre = false; window.__maxHielo = 0; window.__conos = 0;
    window.__vig = setInterval(() => { const j = window.__juego(), m = j.jefe; if (!m) return; const e = m.kit; const f = e ? e.fase : m.fase; if (!window.__fases.includes(f)) window.__fases.push(f);
      if (e && e.at) window.__vistos[e.at.def.id + '@' + e.fase] = 1;
      if (e && e.d.hielos) { window.__maxHielo = Math.max(window.__maxHielo, e.d.hielos.length); window.__conos = Math.max(window.__conos, e.d.hielos.filter((q) => q.k === 'cono').length); }
      const h = j.heroe; if (!window.__libre && Math.hypot(h.x - m.x, h.y - m.y) > 5) { h.x = m.x + 2.2; h.y = m.y + 2; h.camino = null; } h.vida = h.vidaMax; }, 100); });
  const esperar = async (fn, s, arg) => { for (let i = 0; i < s * 4; i++) { if (await p.evaluate(fn, arg)) return true; await p.waitForTimeout(250); } return false; };
  const sh = (n) => p.screenshot({ path: `${DIR}/t3540_${viejo ? 'viejo_' : ''}${vista}_${n}.png` });
  // (forzar con el gancho del molde, `__forzarAtaque`: sale aunque el `cuando` del ataque no se cumpla, así la prueba no depende del azar)
  const forzar = (id) => p.evaluate((id) => { const e = window.__juego().jefe.kit; for (const a of e.k.ataques) e.cd[a.id] = a.id === id ? 0 : 1e9; e.hueco = 0; window.__forzarAtaque = id; }, id);
  const soltar = () => p.evaluate(() => { window.__forzarAtaque = null; const e = window.__juego().jefe.kit; for (const a of e.k.ataques) e.cd[a.id] = 2 + Math.random() * 3; });
  const libre = (v) => p.evaluate((v) => { window.__libre = v; }, v);
  const falla = [];
  if (!info) falla.push('sin jefe');
  else if (!viejo) {
    if (!info.kit) falla.push('sin kit');
    // fase 1: el aliento, el hachazo y los que juraron
    // (jefes flojo: primero se deja que salgan solos 20 s; el que no salió se fuerza con `__forzarAtaque`, así la prueba no depende del azar)
    let f0 = await esperar(() => { const v = window.__vistos; return v['aliento@0'] && v['hachazo@0'] && v['juraron@0']; }, 20);
    for (const id of ['aliento', 'hachazo', 'juraron']) { if (await p.evaluate((id) => window.__vistos[id + '@0'], id)) continue; await esperar(() => !window.__juego().jefe.kit.at, 10); await p.evaluate((id) => { window.__forzarAtaque = id; }, id); await esperar((id) => window.__vistos[id + '@0'], 10, id); }
    await p.evaluate(() => { window.__forzarAtaque = null; });
    f0 = await p.evaluate(() => { const v = window.__vistos; return v['aliento@0'] && v['hachazo@0'] && v['juraron@0']; });
    await sh('fase1'); if (!f0) falla.push('fase 1 sin todos sus ataques ' + JSON.stringify(await p.evaluate(() => window.__vistos)));
    if (!(await p.evaluate(() => window.__conos)) ) falla.push('el aliento no dejó hielo');
    // resbalar: una placa de hielo bajo el héroe, camina 0,9 s y se para; sobre hielo sigue de largo, en piso firme no
    const desliz = async (conHielo) => {
      await esperar(() => !window.__juego().jefe.kit.at, 10); await libre(true);
      await p.evaluate((conHielo) => { const j = window.__juego(), m = j.jefe, e = m.kit, h = j.heroe; for (const a of e.k.ataques) e.cd[a.id] = 1e9; e.d.hielos = [];
        // un sitio lejos del rey con piso libre en línea recta
        let q = null; for (let r = 7; r < 13 && !q; r += 0.5) for (let an = 0; an < 6.28 && !q; an += 0.2) { const x = m.x + Math.cos(an) * r, y = m.y + Math.sin(an) * r; let ok = true; for (let s = -3.5; s <= 3.5 && ok; s += 0.25) if (!window.__ZO_pasable(j.zona, x + s, y)) ok = false; if (ok) q = [x, y]; }
        h.x = q[0] - 3; h.y = q[1]; h.camino = null; h.destino = null; window.__q = q;
        if (conHielo) e.d.hielos.push({ k: 'disco', x: q[0], y: q[1], r: 4.5, t: 1, dur: 1e9, rmax: 4.5 });
        m.estado = 'perseguir'; m.x = q[0] - 9; m.y = q[1] + 6; window.__mundo.caminarA(j, q[0] + 3.4, q[1]); }, conHielo);
      await p.waitForTimeout(900);
      const r = await p.evaluate(() => { const j = window.__juego(), h = j.heroe; h.camino = null; h.destino = null; return [h.x, h.y]; });
      await p.waitForTimeout(700);
      const r2 = await p.evaluate(() => { const h = window.__juego().heroe; return [h.x, h.y]; });
      await libre(false); await soltar();
      return +Math.hypot(r2[0] - r[0], r2[1] - r[1]).toFixed(2);
    };
    const dFirme = await desliz(false), dHielo = await desliz(true);
    console.log('después de pararse: en piso firme', dFirme, 'sobre hielo', dHielo);
    if (!(dHielo > 0.6)) falla.push('sobre hielo no resbaló (' + dHielo + ')'); if (!(dFirme < 0.25)) falla.push('en piso firme siguió de largo (' + dFirme + ')');
    await p.evaluate(() => { window.__juego().jefe.kit.d.hielos = []; });
    // fase 2: baja al 60 %; la transición congela el salón y el quiebre sale
    await p.evaluate(() => { const m = window.__juego().jefe; m.vida = m.vidaMax * 0.6; m.kit.tFase = 10; });
    const t1 = await esperar(() => window.__juego().jefe.kit.fase >= 1, 25); await p.waitForTimeout(600); await sh('fase2');
    if (!t1) falla.push('no pasó a la fase 2');
    const placas = await p.evaluate(() => window.__juego().jefe.kit.d.hielos.filter((q) => q.k === 'disco').length);
    console.log('placas del salón', placas); if (placas < 3) falla.push('el salón no se congeló (' + placas + ' placas)');
    // el quiebre: una vez quieto (se le forma hielo debajo y lo parte) y otra saliendo caminando al piso firme
    const quiebre = async (sale) => {
      await esperar(() => !window.__juego().jefe.kit.at, 10); await libre(true);
      await p.evaluate(() => { const j = window.__juego(), m = j.jefe, h = j.heroe; window.__golpesK.quiebre = 0; const an = Math.atan2(h.y - m.y, h.x - m.x); for (const r of [5, 4.5, 4]) { const x = m.x + Math.cos(an) * r, y = m.y + Math.sin(an) * r; if (window.__ZO_pasable(j.zona, x, y)) { h.x = x; h.y = y; break; } } h.camino = null; });
      await forzar('quiebre');
      const ok = await esperar(() => { const a = window.__juego().jefe.kit.at; return a && a.def.id === 'quiebre' && a.fase === 'aviso'; }, 15);
      if (!ok) { await libre(false); return { n: -1 }; }
      const sobre0 = await p.evaluate(() => { const j = window.__juego(), h = j.heroe; return window.__HJ.enHielo(j.jefe.kit, h.x, h.y); });
      if (sale) await p.evaluate(() => { clearInterval(window.__vig2); window.__vig2 = setInterval(() => { const j = window.__juego(), a = j.jefe && j.jefe.kit.at; if (!a || a.def.id !== 'quiebre' || a.fase !== 'aviso') return; const h = j.heroe, q = window.__HJ.salidaHielo(j, j.jefe.kit, h.x, h.y); if (q) window.__mundo.caminarA(j, q[0], q[1]); }, 200); });
      await p.waitForTimeout(1500); await sh(sale ? 'quiebre_sale' : 'quiebre_quieto');
      await esperar(() => { const a = window.__juego().jefe.kit.at; return !a || a.def.id !== 'quiebre' || a.fase !== 'aviso'; }, 8);
      await p.evaluate(() => clearInterval(window.__vig2)); await p.waitForTimeout(400); await sh(sale ? 'quiebre_sale_fin' : 'quiebre_quieto_fin');
      const r = await p.evaluate(() => ({ n: window.__golpesK.quiebre || 0, log: (window.__juego().jefe.kit.log || []).slice(-3), vul: +window.__juego().jefe.kit.vul.toFixed(2) }));
      await soltar(); await libre(false);
      return { ...r, sobre0 };
    };
    const qq = await quiebre(false), qs = await quiebre(true);
    console.log('quiebre quieto', JSON.stringify(qq), 'saliendo', JSON.stringify(qs));
    if (!qq.sobre0) falla.push('el quiebre no le formó hielo debajo'); if (!(qq.n >= 1)) falla.push('el quiebre no pegó al que se quedó'); if (qs.n !== 0) falla.push('el quiebre pegó al que salió del hielo');
    if (!(qq.vul > 1)) falla.push('el quiebre no lo dejó de rodillas');
    // fase 3: baja al 25 %; el hielo crece solo y el quiebre sigue
    await p.evaluate(() => { const m = window.__juego().jefe; m.vida = m.vidaMax * 0.25; m.kit.tFase = 10; });
    const t2 = await esperar(() => window.__juego().jefe.kit.fase >= 2, 25); if (!t2) falla.push('no pasó a la fase 3');
    await p.waitForTimeout(300); await sh('fase3_trans');
    const r0 = await p.evaluate(() => Math.max(0, ...window.__juego().jefe.kit.d.hielos.filter((q) => q.roto === undefined && q.k === 'disco').map((q) => q.r)));
    await p.waitForTimeout(4000);
    const r1 = await p.evaluate(() => Math.max(0, ...window.__juego().jefe.kit.d.hielos.filter((q) => q.roto === undefined && q.k === 'disco').map((q) => q.r)));
    console.log('fase 3: el hielo crece', r0.toFixed(2), '→', r1.toFixed(2)); if (!(r1 > r0 + 0.2)) falla.push('en la fase 3 el hielo no creció');
    await sh('fase3');
    await esperar(() => !window.__juego().jefe.kit.at, 10); await forzar('quiebre');
    if (!(await esperar(() => window.__vistos['quiebre@2'], 15))) falla.push('sin quiebre en la fase 3');
    await p.waitForTimeout(1500); await sh('fase3_quiebre'); await soltar();
  } else {
    await p.waitForTimeout(6000); await sh('pelea');
    if (info.kit) falla.push('el viejo trae kit');
    await p.evaluate(() => { const m = window.__juego().jefe; m.vida = m.vidaMax * 0.45; });
    await p.waitForTimeout(5000);
  }
  // que muera
  const e2 = await p.evaluate(() => { const j = window.__juego(), m = j.jefe, M = window.__mundo; if (!m) return 'sin jefe'; M.danar(j, m, { min: m.vidaMax * 3, max: m.vidaMax * 3, elem: 'fisico', deHeroe: true, fuente: j.heroe, sinFallo: true }); return 'muerto ' + m.muerto; });
  await p.waitForTimeout(1500); await sh('muerto');
  const res = await p.evaluate(() => ({ vistos: Object.keys(window.__vistos), fases: window.__fases, golpes: window.__golpesK, maxHielo: window.__maxHielo }));
  console.log(JSON.stringify(res), e2);
  if (!/muerto true/.test(e2)) falla.push('no murió');
  const malos = errs.filter((x) => !/404/.test(x)); if (malos.length) falla.push('errores ' + malos.slice(0, 3).join(' | '));
  if (falla.length) { console.log('FALLA', falla.join('; ')); process.exitCode = 1; } else console.log('PASA');
  await b.close();
})();
