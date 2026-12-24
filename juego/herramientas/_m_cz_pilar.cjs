{ const pw = require('playwright'), L0 = pw.chromium.launch.bind(pw.chromium); pw.chromium.launch = async (o) => { const b = await L0(o), nc = b.newContext.bind(b); b.newContext = async (...a) => { const c = await nc(...a); await c.routeWebSocket(/.*/, () => {}); return c; }; return b; }; }
const { entrar } = require('./comun_pruebas.cjs');
(async () => { const { b, p, errs } = await entrar('pc', 'cazadora', 30, 'http://127.0.0.1:5225/?modo=b', "d.id = 'caza1';");
  await p.evaluate(() => window.__ir('a2_dunas')); await p.waitForTimeout(6000);
  await p.evaluate(async () => { const j = window.__juego(), h = j.heroe, M = window.__mundo, Dm = await import('/src/datos/monstruos.ts'), C = await import('/src/datos/clases.ts');
    for (const x of C.HABILIDADES) if (x.clase === h.d.clase) h.d.habs[x.id] = 8; h.mana = 1e5; M.recalc(j); j.monstruos = [];
    const m = M.crearMonstruo(Dm.MONSTRUOS['zombi'], 10, h.x + 3, h.y - 1, 0, 0); m.vida = m.vidaMax = 1e5; m.estado = 'dormido'; j.monstruos.push(m);
    window.__vist = new WeakSet(); window.__log = [];
    M.usarHabilidad(j, 'trampa_chispas', h.x + 1.2, h.y - 0.4, null, false);
    const f = () => { for (const e of j.efectos) if (!window.__vist.has(e)) { window.__vist.add(e); window.__log.push([e.id, e.hab, +(j.t).toFixed(2)]); } for (const q of j.proyectiles) if (!window.__vist.has(q)) { window.__vist.add(q); window.__log.push(['P', q.efecto, q.elem, !!q.hab, q.deHeroe]); } requestAnimationFrame(f); }; f(); });
  await p.waitForTimeout(5000); console.log(JSON.stringify(await p.evaluate(() => window.__log.slice(0, 40)))); console.log(errs.slice(0, 3)); await b.close(); })();
