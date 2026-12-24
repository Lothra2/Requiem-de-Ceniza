// Objetos de Diablo 2: el Relicario de Santa Oria (el cubo). Cada receta con lo justo adentro (gemas, runas, rehacer un raro,
// abrir huecos, destilar, dos mágicos, las cuatro forjas), lo que no es receta, la herida roja en el Refugio y el Sueño de
// Vesperio (entra, cuenta cuerpos y jefe); el relicario como premio (m1_reliquia y Tomás después) y los dos favores.
//   CHROMIUM=... URL=http://127.0.0.1:5202/ node juego/herramientas/t1501_relicario.cjs [pc]
// Capturas en /tmp/requiem-pruebas/objetos/rel_*.png
const fs = require('fs');
const { entrar } = require('./comun_pruebas.cjs');
const vista = process.argv[2] || 'pc';
const SAL = '/tmp/requiem-pruebas/objetos'; fs.mkdirSync(SAL, { recursive: true });
const fallas = [];
const ok = (c, m) => { if (!c) fallas.push(m); console.log((c ? 'ok   ' : 'FALLA ') + m); };
(async () => {
  const { b, p, errs } = await entrar(vista, 'templario', 24, process.env.URL || 'http://127.0.0.1:5202/', 'd.misiones.m1_reliquia = 3;');
  // Tomás devuelve el relicario a quien ya hizo su encargo antes de que existiera
  const r0 = await p.evaluate(() => { const j = window.__juego(), d = j.heroe.d; j.monstruos = []; d.bolsa.length = 0; window.__d2.hablar('tomas'); const e = d.bolsa.find((q) => q.o.tipo === 'relicario'); window.__rel = e && e.o; return !!e; });
  ok(r0, 'Tomás da el relicario a una partida que ya hizo su encargo');
  const r00 = await p.evaluate(() => { const j = window.__juego(), d = j.heroe.d; const n0 = d.bolsa.length; window.__d2.premio({ relicario: true }, 'tomas'); return d.bolsa.length === n0; });
  ok(r00, 'no da un segundo relicario');
  const recetas = [
    ['gemas', `const g = D.GEMAS.find((x) => x.id === 'rubi_astillado') || D.GEMAS.find((x) => x.id.startsWith('rubi') && x.calidad === 0); return [0,1,2].map(() => gema(g.id));`, (s) => s.length === 1 && s[0].tipo === 'gema' && /rubi/.test(s[0].base)],
    ['runas', `return [0,1,2].map(() => runa('myr'));`, (s) => s.length === 1 && s[0].base === 'quel'],
    ['rehacer', `const r = O.crearObjeto(24, 'raro', (bb) => bb.ranura === 'torso'); window.__baseRaro = r.base; window.__nomRaro = r.nombre[0]; return [r, ...D.GEMAS.filter((g) => g.calidad === 1).slice(0, 6).map((g) => gema(g.id))];`, (s) => s.length === 1 && s[0].rareza === 'raro'],
    ['huecos', `const bb = D.BASES.find((x) => x.huecosMax >= 2 && x.ranura === 'torso' && !x.arsenal && !x.soloUnico && x.nivel <= 20); const o = O.crearBase(bb, 20); const cal = D.GEMAS.filter((g) => g.id.startsWith('calavera')); return [o, gema(cal[0].id), gema(cal[1].id), gema(cal[2].id)];`, (s) => s.length === 1 && s[0].huecos >= 1],
    ['rejuv', `const v = O.crearPocion('vida', 2); v.cantidad = 2; return [v, O.crearPocion('vida', 1)];`, (s) => s.length === 1 && s[0].pocion === 'rejuv'],
    ['magicos', `return [O.crearObjeto(22, 'magico', (bb) => bb.ranura === 'manos'), O.crearObjeto(18, 'magico', (bb) => bb.ranura === 'pies')];`, (s) => s.length === 1 && s[0].rareza === 'magico'],
    ['forja_sangria', `const o = O.crearObjeto(20, 'normal', (bb) => bb.ranura === 'arma' && bb.familia === 'espada'); o.rareza = 'normal'; return [o, gema(D.GEMAS.find((g) => g.id.startsWith('rubi') && g.calidad === 3).id), runa('dra')];`, (s) => s.length === 1 && s[0].forja === 'forja_sangria'],
    ['forja_vela', `const o = O.crearObjeto(20, 'magico', (bb) => bb.ranura === 'cabeza'); return [o, gema('zafiro'), runa('esk')];`, (s) => s.length === 1 && s[0].forja === 'forja_vela'],
    ['forja_cilicio', `const o = O.crearObjeto(20, 'normal', (bb) => bb.ranura === 'torso'); o.rareza = 'normal'; return [o, gema('esmeralda'), runa('quel')];`, (s) => s.length === 1 && s[0].forja === 'forja_cilicio'],
    ['forja_claustro', `const o = O.crearObjeto(20, 'normal', (bb) => bb.ranura === 'izq' && bb.familia === 'escudo'); o.rareza = 'normal'; return [o, gema('amatista'), runa('hirn')];`, (s) => s.length === 1 && s[0].forja === 'forja_claustro'],
    ['nada', `return [gema('zafiro'), runa('ano')];`, null],
  ];
  for (const [id, arma, chequeo] of recetas) {
    const pre = await p.evaluate(([arma]) => {
      const { O, D } = window.__T, rel = window.__rel;
      const gema = (gid) => { const g = D.GEMAS.find((x) => x.id === gid); return { uid: Math.random() * 1e9 | 0, tipo: 'gema', base: g.id, rareza: 'normal', nombre: g.nombre, nivel: g.nivel, stats: [], durab: 0, durabMax: 0, huecos: 0, engarces: [], w: 1, h: 1, precio: 50 }; };
      const runa = (rid) => { const r = D.RUNAS.find((x) => x.id === rid); return { uid: Math.random() * 1e9 | 0, tipo: 'runa', base: r.id, rareza: 'normal', nombre: r.nombre, nivel: r.nivel, stats: [], durab: 0, durabMax: 0, huecos: 0, engarces: [], w: 1, h: 1, precio: 100 }; };
      const lista = new Function('O', 'D', 'gema', 'runa', arma)(O, D, gema, runa);
      rel.contenido = [];
      // acomodar en 3 x 4 (lo grande primero)
      const ocup = (x, y, w, h) => rel.contenido.some((e) => x < e.x + e.o.w && x + w > e.x && y < e.y + e.o.h && y + h > e.y);
      for (const o of lista.sort((a, c) => c.w * c.h - a.w * a.h)) { let puesto = false; for (let y = 0; y <= 4 - o.h && !puesto; y++) for (let x = 0; x <= 3 - o.w && !puesto; x++) if (!ocup(x, y, o.w, o.h)) { rel.contenido.push({ o, x, y }); puesto = true; } if (!puesto) return { error: 'no cabe ' + o.base }; }
      window.__d2.abrirRelicario(rel);
      return { n: rel.contenido.length };
    }, [arma]);
    if (pre.error) { ok(false, `${id}: ${pre.error}`); continue; }
    await p.waitForTimeout(250);
    if (id === 'gemas' || id === 'forja_sangria') await p.screenshot({ path: `${SAL}/rel_${vista}_${id}_antes.png` });
    const r = await p.evaluate(() => window.__d2.fundir());
    if (id === 'gemas' || id === 'forja_sangria') { await p.evaluate(() => { window.__animFijo = 0.4; }); await p.waitForTimeout(120); await p.screenshot({ path: `${SAL}/rel_${vista}_${id}_funde.png` }); await p.evaluate(() => { window.__animFijo = 0.85; }); await p.waitForTimeout(120); await p.screenshot({ path: `${SAL}/rel_${vista}_${id}_sale.png` }); await p.evaluate(() => { window.__animFijo = undefined; }); }
    await p.waitForTimeout(1900);
    const sale = await p.evaluate(() => window.__rel.contenido.map((e) => ({ tipo: e.o.tipo, base: e.o.base, rareza: e.o.rareza, huecos: e.o.huecos, pocion: e.o.pocion, forja: e.o.forja, nombre: e.o.nombre[0], stats: e.o.stats.length })));
    if (chequeo) ok(r && r.ok && chequeo(sale), `${id}: ${JSON.stringify(sale.map((s) => s.nombre + (s.huecos ? ` [${s.huecos} huecos]` : '') + (s.forja ? ` (${s.stats} prop.)` : '')))}`);
    else ok(r && !r.ok && sale.length === 2, `lo que no es receta no se funde ni se gasta (${r && r.msg})`);
    if (id === 'forja_sangria') { await p.mouse.move(1, 1); }
  }
  // la ficha de lo forjado
  await p.evaluate(() => { const j = window.__juego(), d = j.heroe.d, rel = window.__rel; rel.contenido = []; });
  // la herida roja: los tres trofeos y un pergamino de regreso, en el Refugio
  const rh = await p.evaluate(() => {
    const { O, D2 } = window.__T, rel = window.__rel;
    rel.contenido = [{ o: D2.crearTrofeo('trofeo_ceniza_pozo'), x: 0, y: 0 }, { o: D2.crearTrofeo('trofeo_sombra_rey'), x: 1, y: 0 }, { o: D2.crearTrofeo('trofeo_diente_madre'), x: 2, y: 0 }, { o: O.crearPergamino('portal'), x: 0, y: 1 }];
    window.__d2.abrirRelicario(rel);
    return { zona: window.__juego().zona.id };
  });
  await p.waitForTimeout(300);
  await p.screenshot({ path: `${SAL}/rel_${vista}_trofeos.png` });
  const rf = await p.evaluate(() => window.__d2.fundir());
  await p.waitForTimeout(2200);
  const hh = await p.evaluate(() => { const j = window.__juego(); const s = j.zona.salidas.find((q) => q.destino === 'zs_sueno'); return s ? { cx: s.cx, cy: s.cy, hx: j.heroe.x, hy: j.heroe.y } : null; });
  ok(rf && rf.ok && !!hh, `la receta de los trofeos abre la herida roja en ${rh.zona}`);
  await p.screenshot({ path: `${SAL}/rel_${vista}_herida.png` });
  const hg = await p.evaluate(() => { const d = JSON.parse(JSON.stringify(window.__juego().heroe.d)); return d.herida || null; });
  ok(!!hg, 'la herida queda guardada en el héroe (vuelve tras recargar)');
  // el Sueño de Vesperio
  await p.evaluate(() => window.__ir('zs_sueno'));
  for (let i = 0; i < 60; i++) { await p.waitForTimeout(500); if (await p.evaluate(() => window.__estado() === 'juego' && window.__juego().zona.id === 'zs_sueno')) break; }
  await p.waitForTimeout(1500);
  const sz = await p.evaluate(() => { const j = window.__juego(); const vivos = j.monstruos.filter((m) => !m.dueno && !m.muerto); const ids = {}; for (const m of vivos) ids[m.def.id] = (ids[m.def.id] ?? 0) + 1; return { zona: j.zona.id, cuerpos: vivos.length, ids, jefe: vivos.some((m) => m.def.jefe || m.calidad >= 3 || m.def.id === 'sacerdote_caido') }; });
  console.log(JSON.stringify(sz));
  ok(sz.zona === 'zs_sueno' && sz.cuerpos >= 40 && sz.jefe, `el Sueño de Vesperio: ${sz.cuerpos} cuerpos, jefe ${sz.jefe}`);
  await p.evaluate(() => { const j = window.__juego(); for (const m of j.monstruos) m.estado = 'dormido'; });
  await p.screenshot({ path: `${SAL}/rel_${vista}_sueno.png` });
  // los trofeos caen de su guardián
  const tr = await p.evaluate(() => { const { D2M } = window.__T; const j = window.__juego(); const c = D2M.caidasExtra(j, { def: { id: 'abadesa', jefe: true }, calidad: 4, nivel: 13 }); return c.map((q) => q.obj && q.obj.base); });
  ok(tr.includes('trofeo_ceniza_pozo'), `la Abadesa suelta su trofeo (${tr.join(', ')})`);
  // los favores: forjar y abrir huecos
  const fv = await p.evaluate(() => {
    const { O } = window.__T, j = window.__juego(), d = j.heroe.d;
    window.__d2.premio({ forjar: true }, 'brannoc'); window.__d2.premio({ huecos: true }, 'barzin');
    const blanco = O.crearObjeto(20, 'normal', (bb) => bb.ranura === 'cabeza'); blanco.rareza = 'normal';
    const conH = O.crearObjeto(20, 'normal', (bb) => bb.ranura === 'torso' && bb.huecosMax >= 2); conH.rareza = 'normal'; conH.huecos = 0;
    d.bolsa.push({ o: blanco, x: 6, y: 2, b: 0 }, { o: conH, x: 8, y: 2, b: 0 });
    const ops = window.__d2.opciones('brannoc');
    const e1 = d.bolsa.find((q) => q.o === blanco), e2 = d.bolsa.find((q) => q.o === conH);
    const a = window.__d2.cobrar({ tipo: 'forjar', npc: 'brannoc' }, e1), c = window.__d2.cobrar({ tipo: 'huecos', npc: 'barzin' }, e2);
    return { ops, a, c, forjado: e1.o.rareza, huecos: e2.o.huecos, quedan: (d.favores || []).length, mis: window.__d2.MISIONES() };
  });
  console.log(JSON.stringify(fv));
  ok(fv.ops.some((t) => /forjes|Forge/.test(t)), 'Brannoc ofrece cobrar el favor');
  ok(fv.a && fv.forjado === 'raro', 'el favor de forjar vuelve raro lo común');
  ok(fv.c && fv.huecos >= 1, `el favor de huecos abre ${fv.huecos}`);
  ok(fv.quedan === 0 && fv.mis.length === 2, `los favores se gastan y están las dos misiones (${fv.mis.join(', ')})`);
  ok(!errs.some((e) => /TypeError|ReferenceError/.test(e)), 'sin errores de página ' + errs.slice(0, 3).join(' | '));
  await b.close();
  console.log(fallas.length ? `FALLAN ${fallas.length}` : 'todo ok');
  process.exit(fallas.length ? 1 : 0);
})();
