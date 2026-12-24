// Ozmaren con su kit (juego/jefe_ozmaren.ts) en su sala de verdad (a5_santuario2, el Corazón de la Brasa), en tiempo real: que salga
// cada ataque en su fase, que cambie de fase con su transición (la Herida se abre, los rescoldos ya no se apagan), que la tierra beba al
// que se queda quieto y no al que se mueve, que la Sed pegue al que se queda en una vena y no al que sale caminando (con `caminarA` del
// juego), que el martillo saque cinco grietas en la fase 3 y que muera sin errores (y que después de morir siga la revelación). El héroe
// tiene vida de sobra (no se mide la pelea: eso es t3500).
//   CHROMIUM=... URL="http://127.0.0.1:5249/?modo=b" node juego/herramientas/t3550_ozmaren.cjs [pc|movil]
//   BANDERAS=__ozmarenViejo: el de antes (sin kit): solo que pelee, cambie de fase a su modo y muera.
const { entrar } = require('./comun_pruebas.cjs');
const fs = require('fs');
(async () => {
  const vista = process.argv[2] || 'pc', viejo = /__ozmarenViejo|__jefesViejos/.test(process.env.BANDERAS || '');
  const DIR = '/tmp/requiem-pruebas/b3d/jefe5'; fs.mkdirSync(DIR, { recursive: true });
  process.on('unhandledRejection', (e) => { console.log('FALLA', String(e).slice(0, 300)); process.exit(1); });
  const { b, p, errs } = await entrar(vista, 'berserker', 44);
  await p.evaluate(() => window.__ir('a5_santuario2')); await p.waitForTimeout(5000);
  await p.evaluate(async () => { window.__sinLluvia = true; const j = window.__juego(), h = j.heroe; h.vida = h.vidaMax = 1e7; const s = j.zona.spawns.find((q) => q.tipo === 'jefe'); h.x = s.cx + 3.5; h.y = s.cy + 3.5; h.camino = null;
    j.monstruos = j.monstruos.filter((m) => m.def.jefe); window.__golpesK = {}; window.__danoHeroe = (g) => { if (g.avisado) window.__golpesK[g.avisado] = (window.__golpesK[g.avisado] || 0) + 1; };
    const ZO = await import('/src/mundo/zona.ts'); window.__ZO_pasable = ZO.pasable; window.__OZ = await import('/src/juego/jefe_ozmaren.ts'); });
  let visto = false; for (let i = 0; i < 40 && !visto; i++) { await p.waitForTimeout(300); visto = await p.evaluate(() => !!window.__juego().jefe); }
  const info = await p.evaluate(() => { const m = window.__juego().jefe; return m ? { id: m.def.id, kit: !!m.kit, vida: m.vidaMax } : null; });
  console.log('jefe', info);
  // vigila qué ataques salen (cada 100 ms) y deja al héroe a unas 3 casillas de él, salvo cuando la prueba lo maneja
  await p.evaluate(() => { window.__vistos = {}; window.__fases = []; window.__libre = false; window.__maxResc = 0; window.__grietas = 0;
    window.__vig = setInterval(() => { const j = window.__juego(), m = j.jefe; if (!m) return; const e = m.kit; const f = e ? e.fase : m.fase; if (!window.__fases.includes(f)) window.__fases.push(f);
      if (e && e.at) { window.__vistos[e.at.def.id + '@' + e.fase] = 1; if (e.at.def.id === 'martillo') window.__grietas = Math.max(window.__grietas, e.at.marcas.filter((q) => q.est === 'grieta').length + 100 * e.fase); }
      if (e && e.d.rescoldos) window.__maxResc = Math.max(window.__maxResc, e.d.rescoldos.length);
      const h = j.heroe; if (!window.__libre && Math.hypot(h.x - m.x, h.y - m.y) > 5) { h.x = m.x + 2.2; h.y = m.y + 2; h.camino = null; } h.vida = h.vidaMax; }, 100); });
  const esperar = async (fn, s, arg) => { for (let i = 0; i < s * 4; i++) { if (await p.evaluate(fn, arg)) return true; await p.waitForTimeout(250); } return false; };
  const sh = (n) => p.screenshot({ path: `${DIR}/t3550_${viejo ? 'viejo_' : ''}${vista}_${n}.png` });
  // (forzar con el gancho del molde, `__forzarAtaque`: sale aunque el `cuando` del ataque no se cumpla, así la prueba no depende del azar)
  const forzar = (id) => p.evaluate((id) => { const e = window.__juego().jefe.kit; for (const a of e.k.ataques) e.cd[a.id] = a.id === id ? 0 : 1e9; e.hueco = 0; window.__forzarAtaque = id; }, id);
  const soltar = () => p.evaluate(() => { window.__forzarAtaque = null; const e = window.__juego().jefe.kit; for (const a of e.k.ataques) e.cd[a.id] = 2 + Math.random() * 3; });
  const libre = (v) => p.evaluate((v) => { window.__libre = v; }, v);
  const falla = [];
  if (!info) falla.push('sin jefe');
  else if (!viejo) {
    if (!info.kit) falla.push('sin kit');
    // fase 1: el aliento, el martillo y los carceleros
    // (jefes flojo: primero se deja que salgan solos 20 s; el que no salió se fuerza con `__forzarAtaque`, así la prueba no depende del azar)
    let f0 = await esperar(() => { const v = window.__vistos; return v['aliento@0'] && v['martillo@0'] && v['carceleros@0']; }, 20);
    for (const id of ['aliento', 'martillo', 'carceleros']) { if (await p.evaluate((id) => window.__vistos[id + '@0'], id)) continue; await esperar(() => !window.__juego().jefe.kit.at, 10); await p.evaluate((id) => { window.__forzarAtaque = id; }, id); await esperar((id) => window.__vistos[id + '@0'], 10, id); }
    await p.evaluate(() => { window.__forzarAtaque = null; });
    f0 = await p.evaluate(() => { const v = window.__vistos; return v['aliento@0'] && v['martillo@0'] && v['carceleros@0']; });
    await sh('fase1'); if (!f0) falla.push('fase 1 sin todos sus ataques ' + JSON.stringify(await p.evaluate(() => window.__vistos)));
    // la tierra que bebe: quieto revienta, moviéndose no
    const bebe = async (mueve) => {
      await esperar(() => !window.__juego().jefe.kit.at, 10); await libre(true);
      await p.evaluate((mueve) => { const j = window.__juego(), m = j.jefe, e = m.kit, h = j.heroe; for (const a of e.k.ataques) e.cd[a.id] = 1e9; e.d.calor = undefined; window.__golpesK.bebe = 0;
        let q = null; for (let r = 4; r < 9 && !q; r += 0.5) for (let an = 0; an < 6.28 && !q; an += 0.2) { const x = m.x + Math.cos(an) * r, y = m.y + Math.sin(an) * r; let ok = true; for (let s = -2.5; s <= 2.5 && ok; s += 0.25) if (!window.__ZO_pasable(j.zona, x + s, y) || !window.__ZO_pasable(j.zona, x, y + s)) ok = false; if (ok) q = [x, y]; }
        h.x = q[0]; h.y = q[1]; h.camino = null; h.destino = null; window.__q = q;
        clearInterval(window.__vig3); if (mueve) { let i = 0; window.__vig3 = setInterval(() => { i++; const pts = [[2, 0], [0, 2], [-2, 0], [0, -2]], d = pts[i % 4]; window.__mundo.caminarA(j, q[0] + d[0], q[1] + d[1]); }, 700); } }, mueve);
      // (por el reloj del juego: en la nube va más lento que la pared y con la pared no llegaba a beber)
      { const tj = await p.evaluate(() => window.__juego().t); await esperar((q) => window.__juego().t > q, 60, tj + 10.5); }
      if (!mueve) await sh('bebe_quieto');
      const r = await p.evaluate(() => { clearInterval(window.__vig3); const e = window.__juego().jefe.kit; return { n: window.__golpesK.bebe || 0, resc: (e.d.rescoldos || []).length, c: e.d.calor ? +e.d.calor.c.toFixed(2) : 0 }; });
      await libre(false); await soltar(); return r;
    };
    const bq = await bebe(false), bm = await bebe(true);
    console.log('la tierra bebe: quieto', JSON.stringify(bq), 'moviéndose', JSON.stringify(bm));
    if (!(bq.n >= 1)) falla.push('la tierra no bebió al que se quedó'); if (!(bq.resc >= 1)) falla.push('no quedó rescoldo'); if (bm.n !== 0) falla.push('la tierra bebió al que se movía (' + bm.n + ')');
    // fase 2: baja al 60 %; la Herida se abre y la Sed sale
    await p.evaluate(() => { const m = window.__juego().jefe; m.vida = m.vidaMax * 0.6; m.kit.tFase = 10; });
    const t1 = await esperar(() => window.__juego().jefe.kit.fase >= 1, 25); await p.waitForTimeout(800); await sh('fase2');
    if (!t1) falla.push('no pasó a la fase 2');
    const pk = await p.evaluate(() => window.__juego().jefe.kit.pozoK); if (!(pk > 0.9)) falla.push('la Herida no se abrió (' + pk + ')');
    // la Sed: una vez quieto en una vena y otra saliendo caminando al sitio a salvo
    const sed = async (sale) => {
      await esperar(() => !window.__juego().jefe.kit.at, 10); await libre(true);
      await p.evaluate(() => { const j = window.__juego(), m = j.jefe, h = j.heroe; window.__golpesK.sed = 0; const an = Math.atan2(h.y - m.y, h.x - m.x); for (const r of [6, 5.5, 5]) { const x = m.x + Math.cos(an) * r, y = m.y + Math.sin(an) * r; if (window.__ZO_pasable(j.zona, x, y)) { h.x = x; h.y = y; break; } } h.camino = null; });
      await forzar('sed');
      const ok = await esperar(() => { const a = window.__juego().jefe.kit.at; return a && a.def.id === 'sed' && a.fase === 'aviso'; }, 15);
      if (!ok) { await libre(false); return { n: -1 }; }
      // el héroe sobre una vena (la más cercana)
      const sobre0 = await p.evaluate(() => { const j = window.__juego(), h = j.heroe, a = j.jefe.kit.at; const v = a.marcas.filter((q) => q.est === 'vena').sort((p, q) => Math.hypot(p.x - h.x, p.y - h.y) - Math.hypot(q.x - h.x, q.y - h.y))[0]; if (v) { h.x = v.x; h.y = v.y; h.camino = null; } return window.__OZ.quemaSed(a, h.x, h.y); });
      if (sale) await p.evaluate(() => { clearInterval(window.__vig2); window.__vig2 = setInterval(() => { const j = window.__juego(), a = j.jefe && j.jefe.kit.at; if (!a || a.def.id !== 'sed' || a.fase !== 'aviso') return; const h = j.heroe, q = window.__OZ.salidaSed(j, a, h.x, h.y); if (q) window.__mundo.caminarA(j, q[0], q[1]); }, 200); });
      await p.waitForTimeout(1600); await sh(sale ? 'sed_sale' : 'sed_quieto');
      await esperar(() => { const a = window.__juego().jefe.kit.at; return !a || a.def.id !== 'sed' || a.fase !== 'aviso'; }, 8);
      await p.evaluate(() => clearInterval(window.__vig2)); await p.waitForTimeout(400); await sh(sale ? 'sed_sale_fin' : 'sed_quieto_fin');
      const r = await p.evaluate(() => ({ n: window.__golpesK.sed || 0, log: (window.__juego().jefe.kit.log || []).slice(-2), vul: +window.__juego().jefe.kit.vul.toFixed(2), resc: (window.__juego().jefe.kit.d.rescoldos || []).length }));
      await soltar(); await libre(false);
      return { ...r, sobre0 };
    };
    const sq = await sed(false), ss = await sed(true);
    console.log('la Sed quieto', JSON.stringify(sq), 'saliendo', JSON.stringify(ss));
    if (!sq.sobre0) falla.push('no hubo vena donde ponerse'); if (!(sq.n >= 1)) falla.push('la Sed no pegó al que se quedó en la vena'); if (ss.n !== 0) falla.push('la Sed pegó al que salió');
    if (!(sq.vul > 1)) falla.push('la Sed no lo dejó de rodillas'); if (sq.resc !== 0) falla.push('la Sed no se bebió los rescoldos');
    // fase 3: baja al 25 %; los rescoldos ya no se apagan y el martillo saca cinco grietas
    await p.evaluate(() => { const m = window.__juego().jefe; m.vida = m.vidaMax * 0.25; m.kit.tFase = 10; });
    const t2 = await esperar(() => window.__juego().jefe.kit.fase >= 2, 25); if (!t2) falla.push('no pasó a la fase 3');
    await p.waitForTimeout(300); await sh('fase3_trans');
    await esperar(() => !window.__juego().jefe.kit.at, 10);
    await p.evaluate(() => { const j = window.__juego(), e = j.jefe.kit; e.d.calor = { ax: j.heroe.x, ay: j.heroe.y, c: 0.999, t: 0 }; });
    await p.waitForTimeout(600);
    const dur3 = await p.evaluate(() => { const r = window.__juego().jefe.kit.d.rescoldos || []; return r.length ? Math.max(...r.map((q) => q.dur)) : 0; });
    console.log('fase 3: rescoldo dura', dur3); if (!(dur3 > 1e8)) falla.push('en la fase 3 el rescoldo se apaga');
    await libre(true); await p.evaluate(() => { const j = window.__juego(), m = j.jefe, h = j.heroe; h.x = m.x + 1.6; h.y = m.y + 1.4; h.camino = null; });
    await forzar('martillo');
    if (!(await esperar(() => window.__vistos['martillo@2'], 15))) falla.push('sin martillo en la fase 3');
    await p.waitForTimeout(700); await sh('fase3_martillo'); await libre(false);
    const ng = await p.evaluate(() => window.__grietas); if (ng !== 205) falla.push('el martillo de la fase 3 no trae 5 grietas (' + ng + ')');
    await soltar();
    await esperar(() => !window.__juego().jefe.kit.at, 10); await forzar('sed');
    if (!(await esperar(() => window.__vistos['sed@2'], 15))) falla.push('sin Sed en la fase 3');
    await p.waitForTimeout(1500); await sh('fase3_sed'); await soltar();
  } else {
    await p.waitForTimeout(6000); await sh('pelea');
    if (info.kit) falla.push('el viejo trae kit');
    await p.evaluate(() => { const m = window.__juego().jefe; m.vida = m.vidaMax * 0.45; });
    await p.waitForTimeout(5000);
  }
  // que muera (y que la revelación siga sin errores)
  const e2 = await p.evaluate(() => { const j = window.__juego(), m = j.jefe, M = window.__mundo; if (!m) return 'sin jefe'; M.danar(j, m, { min: m.vidaMax * 3, max: m.vidaMax * 3, elem: 'fisico', deHeroe: true, fuente: j.heroe, sinFallo: true }); return 'muerto ' + m.muerto; });
  await p.waitForTimeout(3000); await sh('muerto');
  const res = await p.evaluate(() => ({ vistos: Object.keys(window.__vistos), fases: window.__fases, golpes: window.__golpesK, maxResc: window.__maxResc, estado: window.__estado() }));
  console.log(JSON.stringify(res), e2);
  if (!/muerto true/.test(e2)) falla.push('no murió');
  const malos = errs.filter((x) => !/404/.test(x)); if (malos.length) falla.push('errores ' + malos.slice(0, 3).join(' | '));
  if (falla.length) { console.log('FALLA', falla.join('; ')); process.exitCode = 1; } else console.log('PASA');
  await b.close();
})();
