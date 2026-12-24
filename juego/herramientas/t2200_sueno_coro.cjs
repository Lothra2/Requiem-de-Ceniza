// Quién está en el Sueño de Vesperio (30 nov 2026): la mezcla de la población, el coro de monjas junto a los bancos, la corte del
// jefe, y fotos de un banco con su coro y del jefe. Entra varias veces (cada entrada vuelve a poblar) y suma.
// Uso: CHROMIUM=... URL=... node t2200_sueno_coro.cjs <etiqueta> [vueltas]   (BANDERAS=__suenoPobladoViejo el antes)
// Capturas en /tmp/requiem-pruebas/sueno/<etiqueta>.
const fs = require('fs');
const { entrar } = require('./comun_pruebas.cjs');
const etq = process.argv[2] || 'ahora', vueltas = +(process.argv[3] || 4);
const OUT = `/tmp/requiem-pruebas/sueno/${etq}`; fs.mkdirSync(OUT, { recursive: true });
const BAND = (process.env.BANDERAS || '').split(',').filter(Boolean);
let fallas = 0;
const ok = (k, v, c) => { if (!c) { fallas++; console.log('FALLA', k, JSON.stringify(v)); } else console.log('ok', k, JSON.stringify(v)); };
(async () => {
  const { b, p, errs } = await entrar('pc', 'berserker', 32, process.env.URL);
  if (BAND.length) await p.evaluate((bs) => { for (const k of bs) window[k] = true; }, BAND);
  const V = (f, a) => p.evaluate(f, a);
  const total = {}, coro = { cerca: 0, monjas: 0 }, otrosCerca = {}; let cuerpos = 0, corte = null, mayor = 0;
  for (let v = 0; v < vueltas; v++) {
    await V(() => window.__ir('a1_refugio')); await p.waitForFunction(() => window.__juego()?.zona?.id === 'a1_refugio', null, { timeout: 60000 }); await p.waitForTimeout(800);
    await V(() => window.__mundo.olvidarZonas());
    await V(() => window.__ir('zs_sueno')); await p.waitForFunction(() => window.__juego()?.zona?.id === 'zs_sueno', null, { timeout: 60000 }); await p.waitForTimeout(1500);
    const r = await V(() => {
      const j = window.__juego(), z = j.zona, bancos = z.objetos.filter((o) => o.id === 'sv_banco_coro' || o.id === 'sv_atril').map((o) => [o.cx + o.hw / 2, o.cy + o.hh / 2]);
      const cuenta = {}, cerca = {}; let n = 0;
      const jefe = j.monstruos.find((m) => m.oleada);
      for (const m of j.monstruos) { if (m.dueno || m === jefe) continue; n++; cuenta[m.def.id] = (cuenta[m.def.id] || 0) + 1;
        const d = Math.min(99, ...bancos.map(([x, y]) => Math.hypot(x - m.x, y - m.y))); if (d < 7) cerca[m.def.id] = (cerca[m.def.id] || 0) + 1; }
      return { cuenta, cerca, n, corte: jefe?.oleada?.ids, bancos: bancos.length, coros: (z.coros || []).length, jefe: jefe?.def.id };
    });
    console.log('vuelta', v, JSON.stringify(r));
    cuerpos += r.n; corte = r.corte;
    for (const [k, q] of Object.entries(r.cuenta)) total[k] = (total[k] || 0) + q;
    for (const [k, q] of Object.entries(r.cerca)) otrosCerca[k] = (otrosCerca[k] || 0) + q;
  }
  const frac = Object.fromEntries(Object.entries(total).map(([k, q]) => [k, +(q / cuerpos).toFixed(2)]));
  const cercaTot = Object.values(otrosCerca).reduce((a, c) => a + c, 0), monjaCerca = (otrosCerca.monja_hueca || 0) / Math.max(1, cercaTot);
  mayor = Math.max(...Object.values(frac));
  ok('mezcla', { cuerpos, frac }, BAND.length || mayor <= 0.34);
  ok('coro_junto_a_los_bancos', { cerca: otrosCerca, monjas: +monjaCerca.toFixed(2) }, BAND.length || monjaCerca >= 0.5);
  ok('corte', corte, BAND.length || (corte && corte.includes('cultista')));
  // fotos: el banco del coro con monjas más cerca, y el jefe con su corte (sin pelea: todos dormidos, el héroe invisible)
  await V(() => { const j = window.__juego(); j.zona.oscuridad = 0.55; window.__sinBarras = true; (j.heroe.d.thor ??= {}).descanso = 900; j.monstruos = j.monstruos.filter((m) => m.invocaId !== 'thor');
    setInterval(() => { for (const m of window.__juego().monstruos) { if (m.oleada) m.oleada.cd = 999; m.estado = 'dormido'; m.objetivo = null; m.cd = 999; } }, 30); });
  const sitios = await V(() => { const j = window.__juego(), z = j.zona; const bs = z.objetos.filter((o) => o.id === 'sv_banco_coro');
    const conMonjas = bs.map((o) => ({ o, n: j.monstruos.filter((m) => m.def.id === 'monja_hueca' && Math.hypot(o.cx - m.x, o.cy - m.y) < 7).length })).sort((a, c) => c.n - a.n);
    const jefe = j.monstruos.find((m) => m.oleada);
    return { banco: conMonjas[0] ? [conMonjas[0].o.cx, conMonjas[0].o.cy, conMonjas[0].n] : null, jefe: jefe ? [jefe.x, jefe.y] : null, todos: bs.map((o) => [o.cx, o.cy, o.v]) };
  });
  console.log('sitios', JSON.stringify(sitios));
  const ir = async (x, y, nom) => {
    await V(([x, y]) => { const j = window.__juego(), h = j.heroe, z = j.zona; let best = [x, y], bd = 1e9;
      for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) { const X = Math.floor(x + 3 + dx), Y = Math.floor(y + 3 + dy); if (X < 0 || Y < 0 || X >= z.W || Y >= z.H || z.bloq[Y * z.W + X]) continue; const d = Math.hypot(dx, dy); if (d < bd) { bd = d; best = [X + 0.5, Y + 0.5]; } }
      h.x = best[0]; h.y = best[1]; h.camino = null; for (const m of j.monstruos) { m.estado = 'dormido'; m.objetivo = null; } }, [x, y]);
    await p.waitForTimeout(1600);
    await V(() => { const j = window.__juego(); j.numeros.length = 0; });
    await p.screenshot({ path: `${OUT}/${nom}.png` });
  };
  if (sitios.banco) await ir(sitios.banco[0], sitios.banco[1], 'banco_coro');
  if (sitios.todos[1]) await ir(sitios.todos[1][0], sitios.todos[1][1], 'banco_2');
  if (sitios.jefe) await ir(sitios.jefe[0] - 3, sitios.jefe[1] - 3, 'jefe');
  ok('sin_errores', errs.slice(0, 5), !errs.filter((e) => !/favicon|ERR_ABORTED/.test(e)).length);
  await b.close();
  console.log(fallas ? `${fallas} FALLAS` : 'todo bien');
  process.exit(fallas ? 1 : 0);
})();
