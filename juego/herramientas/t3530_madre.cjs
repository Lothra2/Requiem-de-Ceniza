// La Madre Ciénaga con su kit (juego/jefe_madre.ts) en su sala de verdad (a3_templo2), en tiempo real: que salga cada ataque en su fase,
// que cambie de fase con su transición, que el tambor pegue en su anillo y no en el otro, que el huevo pisado se rompa y el que no se
// pisa reviente en un hijo, que la nana muerda al que se queda y no al que se va, que el tambor de la sala toque solo en la fase 3, que
// el barro salga de a dos en la fase 3 y que muera sin errores. El héroe tiene vida de sobra (no se mide la pelea: eso es t3500).
//   CHROMIUM=... URL="http://127.0.0.1:5247/?modo=b" node juego/herramientas/t3530_madre.cjs [pc|movil]
//   BANDERAS=__madreVieja: la de antes (sin kit): solo que pelee, cambie de fase a su modo y muera.
const { entrar } = require('./comun_pruebas.cjs');
const fs = require('fs');
(async () => {
  const vista = process.argv[2] || 'pc', viejo = /__madreVieja|__jefesViejos/.test(process.env.BANDERAS || '');
  const DIR = '/tmp/requiem-pruebas/b3d/jefe3'; fs.mkdirSync(DIR, { recursive: true });
  process.on('unhandledRejection', (e) => { console.log('FALLA', String(e).slice(0, 300)); process.exit(1); });
  const { b, p, errs } = await entrar(vista, 'berserker', 30);
  await p.evaluate(() => window.__ir('a3_templo2')); await p.waitForTimeout(5000);
  await p.evaluate(() => { window.__sinLluvia = true; const j = window.__juego(), h = j.heroe; h.vida = h.vidaMax = 1e7; const s = j.zona.spawns.find((q) => q.tipo === 'jefe'); h.x = s.cx + 3.5; h.y = s.cy + 3.5; h.camino = null;
    j.monstruos = j.monstruos.filter((m) => m.def.jefe); window.__golpesK = {}; window.__danoHeroe = (g) => { if (g.avisado) window.__golpesK[g.avisado] = (window.__golpesK[g.avisado] || 0) + 1; }; });
  let visto = false; for (let i = 0; i < 40 && !visto; i++) { await p.waitForTimeout(300); visto = await p.evaluate(() => !!window.__juego().jefe); }
  const info = await p.evaluate(() => { const m = window.__juego().jefe; return m ? { id: m.def.id, kit: !!m.kit, vida: m.vidaMax } : null; });
  console.log('jefe', info);
  // vigila qué ataques salen (cada 100 ms) y deja al héroe a unas 3 casillas de ella (que pueda usar todo), salvo cuando la prueba lo maneja
  await p.evaluate(() => { window.__vistos = {}; window.__fases = []; window.__solo = 0; window.__dos = 0; window.__libre = false;
    window.__vig = setInterval(() => { const j = window.__juego(), m = j.jefe; if (!m) return; const e = m.kit; const f = e ? e.fase : m.fase; if (!window.__fases.includes(f)) window.__fases.push(f);
      if (e && e.at) { window.__vistos[e.at.def.id + '@' + e.fase] = 1; if (e.at.def.id === 'escupe' && e.at.marcas.length === 2) window.__dos = 1; }
      if (e && e.d.solo) window.__solo = 1; if (e) window.__vulMax = Math.max(window.__vulMax || 0, e.vul);
      const h = j.heroe; if (!window.__libre && Math.hypot(h.x - m.x, h.y - m.y) > 6) { h.x = m.x + 2.2; h.y = m.y + 2; h.camino = null; } h.vida = h.vidaMax; }, 100); });
  const esperar = async (fn, s, arg) => { for (let i = 0; i < s * 4; i++) { if (await p.evaluate(fn, arg)) return true; await p.waitForTimeout(250); } return false; };
  const sh = (n) => p.screenshot({ path: `${DIR}/t3530_${viejo ? 'viejo_' : ''}${vista}_${n}.png` });
  // fuerza un ataque: que salga ya (los demás esperan hasta que termine)
  // (forzar con el gancho del molde, `__forzarAtaque`: sale aunque el `cuando` del ataque no se cumpla, así la prueba no depende del azar)
  const forzar = (id) => p.evaluate((id) => { const e = window.__juego().jefe.kit; for (const a of e.k.ataques) e.cd[a.id] = a.id === id ? 0 : 1e9; e.hueco = 0; window.__forzarAtaque = id; }, id);
  const soltar = () => p.evaluate(() => { window.__forzarAtaque = null; const e = window.__juego().jefe.kit; for (const a of e.k.ataques) e.cd[a.id] = 2 + Math.random() * 3; });
  const libre = (v) => p.evaluate((v) => { window.__libre = v; }, v);
  let falla = [];
  if (!info) falla.push('sin jefe');
  else if (!viejo) {
    if (!info.kit) falla.push('sin kit');
    // fase 1: el tambor, la puesta y el barro
    // (jefes flojo: primero se deja que salgan solos 20 s; el que no salió se fuerza con `__forzarAtaque`, así la prueba no depende del azar)
    let f0 = await esperar(() => { const v = window.__vistos; return v['tambor@0'] && v['puesta@0'] && v['escupe@0']; }, 20);
    for (const id of ['tambor', 'puesta', 'escupe']) { if (await p.evaluate((id) => window.__vistos[id + '@0'], id)) continue; await esperar(() => !window.__juego().jefe.kit.at, 10); await p.evaluate((id) => { window.__forzarAtaque = id; }, id); await esperar((id) => window.__vistos[id + '@0'], 10, id); }
    await p.evaluate(() => { window.__forzarAtaque = null; });
    f0 = await p.evaluate(() => { const v = window.__vistos; return v['tambor@0'] && v['puesta@0'] && v['escupe@0']; });
    await sh('fase1'); if (!f0) falla.push('fase 1 sin todos sus ataques ' + JSON.stringify(await p.evaluate(() => window.__vistos)));
    // los huevos: uno pisado se rompe, el otro revienta en un hijo
    await esperar(() => !window.__juego().jefe.kit.at, 10); await forzar('puesta');
    const hv = await esperar(() => (window.__juego().jefe.kit.d.huevos || []).filter((h) => h.roto === undefined && h.nacio === undefined).length >= 2, 15);
    if (!hv) falla.push('la puesta no dejó dos huevos');
    else {
      await libre(true); await soltar(); await sh('huevos');
      await p.evaluate(() => { const j = window.__juego(), e = j.jefe.kit, h = e.d.huevos.find((q) => q.roto === undefined && q.nacio === undefined); j.heroe.x = h.x; j.heroe.y = h.y; j.heroe.camino = null; });
      await p.waitForTimeout(500);
      const nace = await esperar(() => (window.__juego().jefe.kit.log || []).includes('huevo nace'), 12);
      const r = await p.evaluate(() => ({ log: window.__juego().jefe.kit.log, hijos: window.__juego().monstruos.filter((m) => m.def.id === 'hombre_cienaga' && !m.muerto).length }));
      console.log('huevos', JSON.stringify(r));
      if (!r.log.includes('huevo pisado')) falla.push('el huevo pisado no se rompió'); if (!nace || r.hijos < 1) falla.push('el huevo que nadie pisó no reventó en un hijo');
      await p.evaluate(() => { const j = window.__juego(); j.monstruos = j.monstruos.filter((m) => m.def.jefe); }); await libre(false);
    }
    // fase 2: baja al 60 %; la transición, el tambor de tres golpes y la nana
    await p.evaluate(() => { const m = window.__juego().jefe; m.vida = m.vidaMax * 0.6; m.kit.tFase = 10; });
    const t1 = await esperar(() => window.__juego().jefe.kit.fase >= 1, 25); await p.waitForTimeout(400); await sh('fase2');
    if (!t1) falla.push('no pasó a la fase 2');
    // el tambor: el héroe quieto en el anillo del medio (lo pega el golpe 2 y no el 1 ni el 3) y quieto en el de adentro (lo pegan el 1 y el 3)
    const tambor = async (d) => {
      await esperar(() => !window.__juego().jefe.kit.at, 10); await libre(true);
      await p.evaluate(() => { window.__golpesK.tambor = 0; }); await forzar('tambor');
      const ok = await esperar(() => { const a = window.__juego().jefe.kit.at; return a && a.def.id === 'tambor' && a.fase === 'aviso'; }, 15);
      if (!ok) { await libre(false); return 'sin tambor'; }
      await p.evaluate((d) => { clearInterval(window.__vig2); window.__vig2 = setInterval(() => { const j = window.__juego(), a = j.jefe && j.jefe.kit.at; if (!a || a.def.id !== 'tambor') return; j.heroe.x = a.d.cx + d * 0.7071; j.heroe.y = a.d.cy + d * 0.7071; j.heroe.camino = null; }, 30); }, d);
      await p.waitForTimeout(900); await sh('tambor_' + d);
      await esperar(() => { const a = window.__juego().jefe.kit.at; return !a || a.def.id !== 'tambor' || a.fase === 'recupera'; }, 8);
      await p.evaluate(() => clearInterval(window.__vig2)); await p.waitForTimeout(200); await soltar(); await libre(false);
      return await p.evaluate(() => window.__golpesK.tambor || 0);
    };
    const tMedio = await tambor(3.6), tDentro = await tambor(1.4);
    console.log('tambor en el anillo del medio', tMedio, 'adentro', tDentro);
    if (tMedio !== 1) falla.push('el tambor en el anillo del medio pegó ' + tMedio + ' (tenía que ser 1)'); if (tDentro !== 2) falla.push('el tambor adentro pegó ' + tDentro + ' (tenía que ser 2)');
    // la nana: una vez quieto a 5 casillas (el tirón lo lleva y lo muerde) y otra yéndose (no lo muerde y ella queda más tiempo vulnerable)
    const nana = async (seVa) => {
      await esperar(() => !window.__juego().jefe.kit.at, 10); await libre(true);
      await p.evaluate(() => { const j = window.__juego(), m = j.jefe, h = j.heroe; window.__golpesK.nana = 0; const an = Math.atan2(h.y - m.y, h.x - m.x); for (const r of [5, 4.5, 4, 3.6]) { const x = m.x + Math.cos(an) * r, y = m.y + Math.sin(an) * r; if (window.__T && true) { h.x = x; h.y = y; break; } } h.camino = null; });
      await forzar('nana'); await p.evaluate(() => { window.__vulMax = 0; });
      const ok = await esperar(() => { const a = window.__juego().jefe.kit.at; return a && a.def.id === 'nana' && a.fase === 'aviso'; }, 15);
      if (!ok) { await libre(false); return { n: -1 }; }
      const d0 = await p.evaluate(() => { const j = window.__juego(); return Math.hypot(j.heroe.x - j.jefe.x, j.heroe.y - j.jefe.y); });
      // (el que se va camina de verdad, con caminarA del juego, hacia un punto lejos de ella: el tirón es más lento que su paso)
      if (seVa) await p.evaluate(() => { clearInterval(window.__vig2); window.__vig2 = setInterval(() => { const j = window.__juego(), a = j.jefe && j.jefe.kit.at; if (!a || a.def.id !== 'nana') return; const h = j.heroe, m = j.jefe, an = Math.atan2(h.y - m.y, h.x - m.x); for (const da of [0, 0.5, -0.5, 1, -1, 1.5, -1.5]) { const x = m.x + Math.cos(an + da) * 12, y = m.y + Math.sin(an + da) * 12; if (window.__ZO_pasable(j.zona, x, y)) { window.__mundo.caminarA(j, x, y); break; } } }, 150); });
      await p.waitForTimeout(1700); await sh(seVa ? 'nana_sale' : 'nana_quieto');
      const d1 = await p.evaluate(() => { const j = window.__juego(); return Math.hypot(j.heroe.x - j.jefe.x, j.heroe.y - j.jefe.y); });
      await esperar(() => { const a = window.__juego().jefe.kit.at; return !a || a.def.id !== 'nana' || a.fase === 'recupera'; }, 8);
      await p.waitForTimeout(200); await sh(seVa ? 'nana_sale_fin' : 'nana_quieto_fin');
      await p.evaluate(() => clearInterval(window.__vig2));
      await p.waitForTimeout(300); const r = await p.evaluate(() => ({ n: window.__golpesK.nana || 0, vul: +window.__vulMax.toFixed(2) }));
      await soltar(); await libre(false);
      return { ...r, d0: +d0.toFixed(2), d1: +d1.toFixed(2) };
    };
    await p.evaluate(async () => { const ZO = await import('/src/mundo/zona.ts'); window.__ZO_pasable = ZO.pasable; });
    const nq = await nana(false), ns = await nana(true);
    console.log('nana quieto', JSON.stringify(nq), 'yéndose', JSON.stringify(ns));
    if (!(nq.n >= 1)) falla.push('la nana no mordió al que se quedó'); if (!(nq.d1 < nq.d0 - 0.5)) falla.push('la nana no tiró');
    if (ns.n !== 0) falla.push('la nana mordió al que se iba'); if (!(ns.vul > 2.2)) falla.push('morder el aire no la dejó más tiempo vulnerable');
    // fase 3: baja al 25 %; el tambor de la sala toca solo y el barro sale de a dos
    await p.evaluate(() => { const m = window.__juego().jefe; m.vida = m.vidaMax * 0.25; m.kit.tFase = 10; });
    const t2 = await esperar(() => window.__juego().jefe.kit.fase >= 2, 25); if (!t2) falla.push('no pasó a la fase 3');
    await p.waitForTimeout(300); await sh('fase3_trans');
    const so = await esperar(() => window.__solo, 15); await sh('fase3_solo'); if (!so) falla.push('el tambor de la sala no tocó solo');
    await esperar(() => !window.__juego().jefe.kit.at, 10); await forzar('escupe');
    const dos = await esperar(() => window.__dos, 15); await sh('fase3'); if (!dos) falla.push('el barro de la fase 3 no salió de a dos');
    await esperar(() => !window.__juego().jefe.kit.at, 10); await forzar('nana');
    if (!(await esperar(() => window.__vistos['nana@2'], 15))) falla.push('sin nana en la fase 3');
    await p.waitForTimeout(1500); await sh('fase3_nana'); await soltar();
  } else {
    await p.waitForTimeout(6000); await sh('pelea');
    if (info.kit) falla.push('la vieja trae kit');
    await p.evaluate(() => { const m = window.__juego().jefe; m.vida = m.vidaMax * 0.45; });
    await p.waitForTimeout(5000);
  }
  // que muera
  const e2 = await p.evaluate(() => { const j = window.__juego(), m = j.jefe, M = window.__mundo; if (!m) return 'sin jefe'; M.danar(j, m, { min: m.vidaMax * 3, max: m.vidaMax * 3, elem: 'fisico', deHeroe: true, fuente: j.heroe, sinFallo: true }); return 'muerto ' + m.muerto; });
  await p.waitForTimeout(1500); await sh('muerto');
  const res = await p.evaluate(() => ({ vistos: Object.keys(window.__vistos), fases: window.__fases, golpes: window.__golpesK, solo: window.__solo, dos: window.__dos, tiron: window.__juego().kitTiron }));
  console.log(JSON.stringify(res), e2);
  if (!/muerto true/.test(e2)) falla.push('no murió');
  const malos = errs.filter((x) => !/404/.test(x)); if (malos.length) falla.push('errores ' + malos.slice(0, 3).join(' | '));
  if (falla.length) { console.log('FALLA', falla.join('; ')); process.exitCode = 1; } else console.log('PASA');
  await b.close();
})();
