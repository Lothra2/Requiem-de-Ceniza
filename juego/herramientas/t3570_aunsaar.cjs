// Aun-Saar con su kit (juego/jefe_aunsaar.ts) en su sala de verdad (a7_trono, el Trono Sediento), en tiempo real: que salga cada ataque en
// su fase (sin azar: lo que no sale solo en 20 s se fuerza con `__forzarAtaque`), que los halos peguen al que se queda en su camino y no al
// que se aparta, que el dedo de oro pegue donde cae, que la copa se llene con lo que recibe el héroe y se derrame con lo que le pega de
// rodillas, que al rebosar la beba (se cura y queda saciado), que cambie de fase con su transición (la gloria del piso), que la Escalera
// pegue al que se queda en el caracol y no al que sale (con `caminarA` del juego) y lo deje de rodillas, que en la fase 3 diga el nombre y
// la copa se llene sola, salgan cinco halos y tres dedos, y que al morir siga «La Corona tibia» (la película del acto 7) y después la
// Corona a los pies, sin errores. El héroe tiene vida de sobra (no se mide la pelea: eso es t3500).
//   CHROMIUM=... URL="http://127.0.0.1:5251/?modo=b" node juego/herramientas/t3570_aunsaar.cjs [pc|movil]
//   BANDERAS=__aunSaarViejo: el de antes (sin kit): solo que pelee, cambie de fase a su modo, muera y siga la película.
const { entrar } = require('./comun_pruebas.cjs');
const fs = require('fs');
(async () => {
  const vista = process.argv[2] || 'pc', viejo = /__aunSaarViejo|__jefesViejos/.test(process.env.BANDERAS || '');
  const DIR = '/tmp/requiem-pruebas/b3d/jefe67'; fs.mkdirSync(DIR, { recursive: true });
  process.on('unhandledRejection', (e) => { console.log('FALLA', String(e).slice(0, 300)); process.exit(1); });
  const { b, p, errs } = await entrar(vista, 'berserker', 62);
  await p.evaluate(() => window.__ir('a7_trono')); await p.waitForTimeout(5000);
  await p.evaluate(async () => { window.__sinLluvia = true; const j = window.__juego(), h = j.heroe; h.vida = h.vidaMax = 1e7; const s = j.zona.spawns.find((q) => q.tipo === 'jefe'); h.x = s.cx + 3.5; h.y = s.cy + 3.5; h.camino = null;
    j.monstruos = j.monstruos.filter((m) => m.def.jefe); window.__golpesK = {}; window.__danoHeroe = (g) => { if (g.avisado) window.__golpesK[g.avisado] = (window.__golpesK[g.avisado] || 0) + 1; };
    const ZO = await import('/src/mundo/zona.ts'); window.__ZO_pasable = ZO.pasable; });
  let visto = false; for (let i = 0; i < 40 && !visto; i++) { await p.waitForTimeout(300); visto = await p.evaluate(() => !!window.__juego().jefe); }
  const info = await p.evaluate(() => { const m = window.__juego().jefe; return m ? { id: m.def.id, kit: !!m.kit, vida: m.vidaMax } : null; });
  console.log('jefe', info);
  await p.evaluate(() => { window.__vistos = {}; window.__fases = []; window.__libre = false; window.__maxH = 0; window.__maxD = 0;
    window.__vig = setInterval(() => { const j = window.__juego(), m = j.jefe; if (!m) return; const e = m.kit; const f = e ? e.fase : m.fase; if (!window.__fases.includes(f)) window.__fases.push(f);
      if (e && e.at) { window.__vistos[e.at.def.id + '@' + e.fase] = 1; if (e.at.def.id === 'halos' && e.at.d.hs) window.__maxH = Math.max(window.__maxH, e.at.d.hs.length + 100 * e.fase); if (e.at.def.id === 'dedo') window.__maxD = Math.max(window.__maxD, e.at.marcas.length + 100 * e.fase); }
      const h = j.heroe; if (!window.__libre && Math.hypot(h.x - m.x, h.y - m.y) > 5) { h.x = m.x + 2.2; h.y = m.y + 2; h.camino = null; } h.vida = h.vidaMax; }, 100); });
  const esperar = async (fn, s, arg) => { for (let i = 0; i < s * 4; i++) { if (await p.evaluate(fn, arg)) return true; await p.waitForTimeout(250); } return false; };
  const sh = (n) => p.screenshot({ path: `${DIR}/t3570_${viejo ? 'viejo_' : ''}${vista}_${n}.png` });
  const forzar = (id) => p.evaluate((id) => { const e = window.__juego().jefe.kit; for (const a of e.k.ataques) e.cd[a.id] = a.id === id ? 0 : 1e9; e.hueco = 0; window.__forzarAtaque = id; }, id);
  const soltar = () => p.evaluate(() => { window.__forzarAtaque = null; const e = window.__juego().jefe.kit; for (const a of e.k.ataques) e.cd[a.id] = a.id === 'trago' ? 0 : 2 + Math.random() * 3; });
  const libre = (v) => p.evaluate((v) => { window.__libre = v; }, v);
  const ponerA = (d) => p.evaluate((d) => { const j = window.__juego(), m = j.jefe, h = j.heroe; for (let r = d; r < d + 4; r += 0.5) for (let an = 0.3; an < 6.6; an += 0.25) { const x = m.x + Math.cos(an) * r, y = m.y + Math.sin(an) * r; let ok = true; for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) if (!window.__ZO_pasable(j.zona, x + dx * 1.8, y + dy * 1.8)) ok = false; if (ok) { h.x = x; h.y = y; h.camino = null; h.destino = null; return true; } } return false; }, d);
  const falla = [];
  if (!info) falla.push('sin jefe');
  else if (!viejo) {
    if (!info.kit) falla.push('sin kit');
    await p.evaluate(() => { window.__copaQuieta = true; });
    await esperar(() => { const v = window.__vistos; return v['halos@0'] && v['dedo@0'] && v['manos@0']; }, 20);
    for (const id of ['halos', 'dedo', 'manos']) { if (await p.evaluate((id) => window.__vistos[id + '@0'], id)) continue; await esperar(() => !window.__juego().jefe.kit.at, 10); await p.evaluate((id) => { window.__forzarAtaque = id; }, id); await esperar((id) => window.__vistos[id + '@0'], 10, id); }
    await p.evaluate(() => { window.__forzarAtaque = null; });
    const f0 = await p.evaluate(() => { const v = window.__vistos; return v['halos@0'] && v['dedo@0'] && v['manos@0']; });
    await sh('fase1'); if (!f0) falla.push('fase 1 sin todos sus ataques ' + JSON.stringify(await p.evaluate(() => window.__vistos)));
    // los halos: quieto en el camino pega, apartándose no
    const halos = async (sale) => {
      await esperar(() => !window.__juego().jefe.kit.at, 10); await libre(true); await ponerA(4.5);
      await p.evaluate(() => { window.__golpesK.halo = 0; }); await forzar('halos');
      const ok = await esperar(() => { const a = window.__juego().jefe.kit.at; return a && a.def.id === 'halos' && a.fase === 'aviso'; }, 10);
      if (ok && sale) await p.evaluate(() => { const j = window.__juego(), m = j.jefe, e = m.kit, a = e.at, h = j.heroe, q = a.def.fuga(j, m, e, a, h); if (q) window.__mundo.caminarA(j, q[0], q[1]); }); // (fuera del abanico, como el que esquiva en t3500)
      await p.waitForTimeout(1300); await sh(sale ? 'halos_sale' : 'halos_quieto');
      await esperar(() => { const a = window.__juego().jefe.kit.at; return !a || a.def.id !== 'halos' || a.fase === 'recupera'; }, 8);
      const n = await p.evaluate(() => window.__golpesK.halo || 0); await soltar(); await libre(false); return ok ? n : -1;
    };
    const hq = await halos(false), hs = await halos(true);
    console.log('los halos: quieto', hq, 'apartándose', hs);
    if (!(hq >= 1)) falla.push('los halos no pegaron al que se quedó (' + hq + ')'); if (hs !== 0) falla.push('los halos pegaron al que se apartó (' + hs + ')');
    // el dedo de oro quieto pega
    await esperar(() => !window.__juego().jefe.kit.at, 10); await libre(true); await ponerA(4.5); await p.evaluate(() => { window.__golpesK.dedo = 0; }); await forzar('dedo');
    await esperar(() => { const a = window.__juego().jefe.kit.at; return a && a.def.id === 'dedo' && a.fase === 'aviso' && a.t > 0.9; }, 10); await sh('dedo');
    await esperar(() => { const a = window.__juego().jefe.kit.at; return !a || a.def.id !== 'dedo'; }, 8);
    const nd = await p.evaluate(() => window.__golpesK.dedo || 0); console.log('el dedo quieto', nd); if (!(nd >= 1)) falla.push('el dedo no pegó al que se quedó');
    await soltar(); await libre(false);
    // la copa: se llena con lo que recibe el héroe, se derrama con lo que le pegan de rodillas y al rebosar la bebe
    await esperar(() => !window.__juego().jefe.kit.at, 10);
    const copa = await p.evaluate(async () => {
      const j = window.__juego(), m = j.jefe, e = m.kit, h = j.heroe, M = window.__mundo; window.__copaQuieta = false; for (const a of e.k.ataques) e.cd[a.id] = 1e9; e.d.copa = 0;
      for (let i = 0; i < 6; i++) M.danar(j, h, { min: h.vidaMax * 0.08, max: h.vidaMax * 0.08, elem: 'luz', fuente: m, sinFallo: true });
      const llena = e.d.copa; e.vul = 3; e.vulK = 1.5;
      for (let i = 0; i < 3; i++) M.danar(j, m, { min: m.vidaMax * 0.01, max: m.vidaMax * 0.01, elem: 'fisico', deHeroe: true, fuente: h, sinFallo: true });
      const derrama = e.d.copa; e.vul = 0;
      return { llena: +llena.toFixed(2), derrama: +derrama.toFixed(2) };
    });
    await p.waitForTimeout(400); await sh('copa');
    const vida0 = await p.evaluate(() => { const m = window.__juego().jefe, e = m.kit; m.vida = m.vidaMax * 0.8; e.d.copa = 1; e.cd.trago = 0; e.hueco = 0; return m.vida; });
    const bebio = await esperar(() => { const e = window.__juego().jefe.kit; return (e.log || []).includes('trago'); }, 10); await p.waitForTimeout(300); await sh('trago');
    const tr = await p.evaluate((v0) => { const m = window.__juego().jefe, e = m.kit; return { cura: +((m.vida - v0) / m.vidaMax).toFixed(3), saciado: +(e.d.saciado || 0).toFixed(1), copa: +(e.d.copa || 0).toFixed(2) }; }, vida0);
    console.log('la copa', JSON.stringify(copa), 'el trago', bebio, JSON.stringify(tr));
    if (!(copa.llena > 0.3)) falla.push('la copa no se llena con lo que recibe el héroe'); if (!(copa.derrama < copa.llena - 0.12)) falla.push('la copa no se derrama con lo que le pegan de rodillas');
    if (!bebio || !(tr.cura > 0.02) || !(tr.saciado > 3) || tr.copa > 0.05) falla.push('al rebosar no bebió (se cura, queda saciado y la copa vacía)');
    await p.evaluate(() => { window.__copaQuieta = true; const e = window.__juego().jefe.kit; e.d.saciado = 0.01; }); await soltar();
    // fase 2: la gloria del piso
    await p.evaluate(() => { const m = window.__juego().jefe; m.vida = m.vidaMax * 0.6; m.kit.tFase = 10; });
    const t1 = await esperar(() => window.__juego().jefe.kit.fase >= 1, 25); await p.waitForTimeout(800); await sh('fase2');
    if (!t1) falla.push('no pasó a la fase 2'); const pk = await p.evaluate(() => window.__juego().jefe.kit.pozoK); if (!(pk > 0.9)) falla.push('la gloria no se abrió (' + pk + ')');
    // la Escalera: quieto en el caracol pega, saliendo no
    const escalera = async (sale) => {
      await esperar(() => !window.__juego().jefe.kit.at, 10); await libre(true); await ponerA(5.5);
      await p.evaluate(() => { window.__golpesK.escalera = 0; }); await forzar('escalera');
      const ok = await esperar(() => { const a = window.__juego().jefe.kit.at; return a && a.def.id === 'escalera' && a.fase === 'aviso'; }, 10);
      if (!ok) { await libre(false); return { n: -1 }; }
      if (sale) await p.evaluate(() => { const j = window.__juego(), a = j.jefe.kit.at, h = j.heroe; const cx = a.d.cx, cy = a.d.cy, m = j.jefe, a0 = Math.atan2(cy - m.y, cx - m.x); for (let k = 0; k < 16; k++) { const an = a0 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.4, x = cx + Math.cos(an) * 6.6, y = cy + Math.sin(an) * 6.6; let ok = true; for (let u = 0; u <= 1; u += 0.1) if (!window.__ZO_pasable(j.zona, cx + (x - cx) * u, cy + (y - cy) * u)) ok = false; if (ok) { window.__mundo.caminarA(j, x, y); return; } } });
      await p.waitForTimeout(1600); await sh(sale ? 'escalera_sale' : 'escalera_quieto');
      await esperar(() => { const a = window.__juego().jefe.kit.at; return !a || a.def.id !== 'escalera' || a.fase === 'recupera'; }, 8); await p.waitForTimeout(300);
      const r = await p.evaluate(() => ({ n: window.__golpesK.escalera || 0, vul: +window.__juego().jefe.kit.vul.toFixed(2) })); await soltar(); await libre(false); return r;
    };
    const eq = await escalera(false), es = await escalera(true);
    console.log('la Escalera quieto', JSON.stringify(eq), 'saliendo', JSON.stringify(es));
    if (!(eq.n >= 1)) falla.push('la Escalera no pegó al que se quedó'); if (es.n !== 0) falla.push('la Escalera pegó al que salió'); if (!(eq.vul > 1)) falla.push('la Escalera no lo dejó de rodillas');
    // fase 3: dice tu nombre, la copa se llena sola, cinco halos y tres dedos
    await p.evaluate(() => { window.__copaQuieta = false; const m = window.__juego().jefe; m.vida = m.vidaMax * 0.25; m.kit.tFase = 10; for (const a of m.kit.k.ataques) m.kit.cd[a.id] = 1e9; });
    const t2 = await esperar(() => window.__juego().jefe.kit.fase >= 2, 25); if (!t2) falla.push('no pasó a la fase 3');
    await p.waitForTimeout(300); await sh('fase3_trans');
    await esperar(() => !window.__juego().jefe.kit.trans, 6);
    const c0 = await p.evaluate(() => { const e = window.__juego().jefe.kit; for (const a of e.k.ataques) e.cd[a.id] = 1e9; e.d.copa = 0.1; return { nombre: !!e.d.nombre }; });
    await p.waitForTimeout(3000);
    const c1 = await p.evaluate(() => +window.__juego().jefe.kit.d.copa.toFixed(3));
    console.log('fase 3', JSON.stringify(c0), 'la copa sola en 3 s', c1); if (!c0.nombre) falla.push('en la fase 3 no dijo el nombre'); if (!(c1 > 0.125)) falla.push('en la fase 3 la copa no se llena sola (' + c1 + ')');
    await p.evaluate(() => { window.__copaQuieta = true; });
    await libre(true); await ponerA(4.5); await forzar('halos'); if (!(await esperar(() => window.__vistos['halos@2'], 15))) falla.push('sin halos en la fase 3'); await p.waitForTimeout(1200); await sh('fase3_halos');
    await esperar(() => !window.__juego().jefe.kit.at, 10); await ponerA(4.5); await forzar('dedo'); if (!(await esperar(() => window.__vistos['dedo@2'], 15))) falla.push('sin dedo en la fase 3'); await p.waitForTimeout(800); await sh('fase3_dedo');
    const hd = await p.evaluate(() => [window.__maxH, window.__maxD]); if (hd[0] !== 205) falla.push('los halos de la fase 3 no son cinco (' + hd[0] + ')'); if (!(hd[1] >= 202)) falla.push('el dedo de la fase 3 no cae de a tres (' + hd[1] + ')');
    await soltar(); await libre(false);
    await esperar(() => !window.__juego().jefe.kit.at, 10); await forzar('escalera'); if (!(await esperar(() => window.__vistos['escalera@2'], 15))) falla.push('sin Escalera en la fase 3'); await p.waitForTimeout(1800); await sh('fase3_escalera'); await soltar();
  } else {
    await p.waitForTimeout(6000); await sh('pelea');
    if (info.kit) falla.push('el viejo trae kit');
    await p.evaluate(() => { const m = window.__juego().jefe; m.vida = m.vidaMax * 0.45; });
    await p.waitForTimeout(5000);
  }
  // que muera y siga «La Corona tibia»: la película del acto 7 y, al terminarla, la Corona a los pies
  const e2 = await p.evaluate(() => { clearInterval(window.__vig); const j = window.__juego(), m = j.jefe, M = window.__mundo; if (!m) return 'sin jefe'; M.danar(j, m, { min: m.vidaMax * 30, max: m.vidaMax * 30, elem: 'fisico', deHeroe: true, fuente: j.heroe, sinFallo: true }); return 'muerto ' + m.muerto; });
  const cine = await esperar(() => window.__estado() === 'cine', 25); await p.waitForTimeout(2500); await sh('pelicula');
  let despues = '';
  if (cine) { for (let i = 0; i < 6 && (await p.evaluate(() => window.__estado())) === 'cine'; i++) { await p.keyboard.press('Escape'); await p.waitForTimeout(1500); } despues = await p.evaluate(() => window.__estado()); }
  const corona = await p.evaluate(() => (window.__juego().mensajes || []).some((q) => /Corona de Aun-Saar rueda/.test(q.txt[0])));
  await sh('despues');
  const res = await p.evaluate(() => ({ vistos: Object.keys(window.__vistos), fases: window.__fases, golpes: window.__golpesK }));
  console.log(JSON.stringify(res), e2, 'película', cine, 'después', despues, 'la Corona', corona);
  if (!/muerto true/.test(e2)) falla.push('no murió'); if (!cine) falla.push('no arrancó la película del acto 7'); if (!corona) falla.push('no rodó la Corona'); if (!/revelacion|juego/.test(despues)) falla.push('después de la película no siguió (' + despues + ')');
  const malos = errs.filter((x) => !/404/.test(x)); if (malos.length) falla.push('errores ' + malos.slice(0, 3).join(' | '));
  if (falla.length) { console.log('FALLA', falla.join('; ')); process.exitCode = 1; } else console.log('PASA');
  await b.close();
})();
