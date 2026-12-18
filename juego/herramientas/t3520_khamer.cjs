// Khamer-Ul, el Rey sin Sombra, con su kit (juego/jefe_khamer.ts) en su sala de verdad (a2_tumbas2), en tiempo real: que salga cada
// ataque en su fase, que cambie de fase con su transición, que la hora sin sombra pegue fuera de los refugios y no adentro, que su
// sombra se suelte en la fase 3 y que muera sin errores. El héroe tiene vida de sobra (no se mide la pelea: eso es t3500).
//   CHROMIUM=... URL=http://127.0.0.1:5246/?modo=b node juego/herramientas/t3520_khamer.cjs [pc|movil]
//   BANDERAS=__khamerViejo: el de antes (sin kit): solo que pelee, cambie de fase a su modo y muera.
const { entrar } = require('./comun_pruebas.cjs');
(async () => {
  const vista = process.argv[2] || 'pc', viejo = /__khamerViejo|__jefesViejos/.test(process.env.BANDERAS || '');
  process.on('unhandledRejection', (e) => { console.log('FALLA', String(e).slice(0, 300)); process.exit(1); });
  const { b, p, errs } = await entrar(vista, 'berserker', 23);
  await p.evaluate(() => window.__ir('a2_tumbas2')); await p.waitForTimeout(5000);
  await p.evaluate(() => { window.__sinLluvia = true; const j = window.__juego(), h = j.heroe; h.vida = h.vidaMax = 1e7; const s = j.zona.spawns.find((q) => q.tipo === 'jefe'); h.x = s.cx + 3.5; h.y = s.cy + 3.5; h.camino = null;
    j.monstruos = j.monstruos.filter((m) => m.def.jefe); window.__golpesK = {}; window.__danoHeroe = (g) => { if (g.avisado) window.__golpesK[g.avisado] = (window.__golpesK[g.avisado] || 0) + 1; }; });
  let visto = false; for (let i = 0; i < 40 && !visto; i++) { await p.waitForTimeout(300); visto = await p.evaluate(() => !!window.__juego().jefe); }
  const info = await p.evaluate(() => { const m = window.__juego().jefe; return m ? { id: m.def.id, kit: !!m.kit, vida: m.vidaMax } : null; });
  console.log('jefe', info);
  // vigila qué ataques salen (cada 100 ms) y deja al héroe a 4 casillas del rey (que pueda usar todo)
  await p.evaluate(() => { window.__vistos = {}; window.__fases = []; window.__acecho = 0; window.__tres = 0;
    window.__vig = setInterval(() => { const j = window.__juego(), m = j.jefe; if (!m) return; const e = m.kit; const f = e ? e.fase : m.fase; if (!window.__fases.includes(f)) window.__fases.push(f);
      if (e && e.at) { window.__vistos[e.at.def.id + '@' + e.fase] = 1; if (e.at.def.id === 'cetro' && e.at.marcas.length === 3) window.__tres = 1; }
      if (e && e.hijos.some((h) => h.k === 'acecho')) window.__acecho = 1;
      const h = j.heroe; if (!(e && e.at && e.at.def.id === 'hora') && Math.hypot(h.x - m.x, h.y - m.y) > 7) { h.x = m.x + 3; h.y = m.y + 2.5; h.camino = null; } h.vida = h.vidaMax; }, 100); });
  const esperar = async (fn, s, arg) => { for (let i = 0; i < s * 4; i++) { if (await p.evaluate(fn, arg)) return true; await p.waitForTimeout(250); } return false; };
  const sh = (n) => p.screenshot({ path: `/tmp/requiem-pruebas/b3d/jefe2/t3520_${viejo ? 'viejo_' : ''}${vista}_${n}.png` });
  let falla = [];
  if (!info) falla.push('sin jefe');
  else if (!viejo) {
    if (!info.kit) falla.push('sin kit');
    // fase 1: cetro, sombra y los que duermen
    // (jefes flojo: primero se deja que salgan solos 20 s; el que no salió se fuerza con `__forzarAtaque`, así la prueba no depende del azar)
    let f0 = await esperar(() => { const v = window.__vistos; return v['cetro@0'] && v['sombra@0'] && v['durmientes@0']; }, 20);
    for (const id of ['cetro', 'sombra', 'durmientes']) { if (await p.evaluate((id) => window.__vistos[id + '@0'], id)) continue; await esperar(() => !window.__juego().jefe.kit.at, 10); await p.evaluate((id) => { window.__forzarAtaque = id; }, id); await esperar((id) => window.__vistos[id + '@0'], 10, id); }
    await p.evaluate(() => { window.__forzarAtaque = null; });
    f0 = await p.evaluate(() => { const v = window.__vistos; return v['cetro@0'] && v['sombra@0'] && v['durmientes@0']; });
    await sh('fase1'); if (!f0) falla.push('fase 1 sin todos sus ataques ' + JSON.stringify(await p.evaluate(() => window.__vistos)));
    // fase 2: baja al 60 %; la transición y la hora sin sombra
    await p.evaluate(() => { const m = window.__juego().jefe; m.vida = m.vidaMax * 0.6; m.kit.tFase = 10; });
    const t1 = await esperar(() => window.__juego().jefe.kit.fase >= 1, 25); await p.waitForTimeout(400); await sh('fase2');
    if (!t1) falla.push('no pasó a la fase 2');
    // la hora: una vez con el héroe a la sombra (no le pega) y una fuera (le pega)
    const hora = async (aSombra) => {
      await esperar(() => !window.__juego().jefe.kit.at, 10);
      await p.evaluate(() => { const e = window.__juego().jefe.kit; e.cd.hora = 0; e.hueco = 0; window.__golpesK.hora = 0; window.__forzarAtaque = 'hora'; });
      const ok = await esperar(() => { const a = window.__juego().jefe.kit.at; return a && a.def.id === 'hora' && a.fase === 'aviso' && a.t > 0.3; }, 25);
      if (!ok) return 'sin hora';
      if (aSombra) await p.evaluate(() => { clearInterval(window.__vig2); window.__vig2 = setInterval(() => { const j = window.__juego(), a = j.jefe && j.jefe.kit.at; if (!a || a.def.id !== 'hora') return; const r = a.d.refs[0]; j.heroe.x = r[0]; j.heroe.y = r[1]; j.heroe.camino = null; }, 50); });
      await p.waitForTimeout(1500); await sh(aSombra ? 'hora_sombra' : 'hora_sol');
      await esperar(() => { const a = window.__juego().jefe.kit.at; return !a || a.def.id !== 'hora' || a.fase === 'recupera'; }, 12);
      await p.evaluate(() => clearInterval(window.__vig2));
      await p.waitForTimeout(300);
      return await p.evaluate(() => window.__golpesK.hora || 0);
    };
    const hs = await hora(true), hf = await hora(false);
    console.log('hora a la sombra golpes', hs, 'al sol', hf);
    if (hs !== 0) falla.push('la hora pegó a la sombra'); if (!(hf >= 1)) falla.push('la hora no pegó al sol');
    // fase 3: baja al 25 %; la sombra suelta y el cetro de tres
    await p.evaluate(() => { const m = window.__juego().jefe; m.vida = m.vidaMax * 0.25; m.kit.tFase = 10; });
    const t2 = await esperar(() => window.__juego().jefe.kit.fase >= 2, 25); if (!t2) falla.push('no pasó a la fase 3');
    await esperar(() => !window.__juego().jefe.kit.at, 10); await p.evaluate(() => { const e = window.__juego().jefe.kit; e.cd.cetro = 0; window.__forzarAtaque = 'cetro'; });
    const f3 = await esperar(() => window.__acecho && window.__tres, 25); await sh('fase3');
    if (!f3) falla.push('fase 3 sin sombra suelta o sin el cetro de tres');
  } else {
    await p.waitForTimeout(6000); await sh('pelea');
    if (info.kit) falla.push('el viejo trae kit');
    await p.evaluate(() => { const m = window.__juego().jefe; m.vida = m.vidaMax * 0.45; });
    await p.waitForTimeout(5000);
  }
  // que muera
  const e2 = await p.evaluate(() => { const j = window.__juego(), m = j.jefe, M = window.__mundo; if (!m) return 'sin jefe'; M.danar(j, m, { min: m.vidaMax * 3, max: m.vidaMax * 3, elem: 'fisico', deHeroe: true, fuente: j.heroe, sinFallo: true }); return 'muerto ' + m.muerto; });
  await p.waitForTimeout(1500); await sh('muerto');
  const res = await p.evaluate(() => ({ vistos: Object.keys(window.__vistos), fases: window.__fases, golpes: window.__golpesK, acecho: window.__acecho, tres: window.__tres }));
  console.log(JSON.stringify(res), e2);
  if (!/muerto true/.test(e2)) falla.push('no murió');
  const malos = errs.filter((x) => !/404/.test(x)); if (malos.length) falla.push('errores ' + malos.slice(0, 3).join(' | '));
  if (falla.length) { console.log('FALLA', falla.join('; ')); process.exitCode = 1; } else console.log('PASA');
  await b.close();
})();
