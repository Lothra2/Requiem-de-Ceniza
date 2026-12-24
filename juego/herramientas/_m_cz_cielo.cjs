{ const pw = require('playwright'), L0 = pw.chromium.launch.bind(pw.chromium); pw.chromium.launch = async (o) => { const b = await L0(o), nc = b.newContext.bind(b); b.newContext = async (...a) => { const c = await nc(...a); await c.routeWebSocket(/.*/, () => {}); return c; }; return b; }; }
const { entrar } = require('./comun_pruebas.cjs');
(async () => { const { b, p, errs } = await entrar('pc', 'cazadora', 30, 'http://127.0.0.1:5225/?modo=b', "d.id = 'caza1';");
  await p.evaluate(() => window.__ir('a2_dunas')); await p.waitForTimeout(6000);
  const id = process.argv[2] || 'cielo_halcones';
  await p.evaluate(async () => { const j = window.__juego(), h = j.heroe, M = window.__mundo, Dm = await import('/src/datos/monstruos.ts'), C = await import('/src/datos/clases.ts');
    for (const x of C.HABILIDADES) if (x.clase === h.d.clase) h.d.habs[x.id] = 8; h.mana = 1e5; h.vida = h.vidaMax = 1e6; M.recalc(j); j.monstruos = [];
    window.__ms = [[2.2, -1], [3, -0.5], [3.4, -1.8]].map(([dx, dy]) => { const m = M.crearMonstruo(Dm.MONSTRUOS['zombi'], 10, h.x + dx, h.y + dy, 0, 0); m.vida = m.vidaMax = 1e5; m.estado = 'dormido'; j.monstruos.push(m); return m; }); });
  for (let k = 0; k < 2; k++) { await p.evaluate((id) => { const j = window.__juego(), h = j.heroe, m = window.__ms[0]; h.recargas = {}; h.mana = 1e5; window.__mundo.usarHabilidad(j, id, m.x, m.y, m, false); }, id); await p.waitForTimeout(1600); }
  await p.evaluate(() => { window.__medirCazadora = true; window.__cazadoraMs = { ms: 0, cuadros: 0 }; window.__cazadoraKind = {}; });
  for (let k = 0; k < 6; k++) { await p.evaluate((id) => { const j = window.__juego(), h = j.heroe, m = window.__ms[0]; h.recargas = {}; h.mana = 1e5; window.__mundo.usarHabilidad(j, id, m.x, m.y, m, false); }, id); await p.waitForTimeout(1600); }
  console.log(JSON.stringify(await p.evaluate(() => { const c = window.__cazadoraMs, k = window.__cazadoraKind, o = {}; for (const x in k) o[x] = +(k[x] / c.cuadros).toFixed(3); return { ms: +(c.ms / c.cuadros).toFixed(3), n: c.cuadros, cuervos: window.__juego().cuervos.length, o }; })));
  console.log(errs.slice(0, 3)); await b.close(); })();
