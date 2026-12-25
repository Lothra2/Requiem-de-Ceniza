// (25 dic 2026) El mismo sitio del juego con cada capa apagada de a una (`a+b` apaga dos juntas), para saber cuál pinta lo que no va.
//   CHROMIUM=... URL=... node juego/herramientas/t5521_capas.cjs <salida sin extensión> <zona> <regex de la pieza> dx,dy <pc|movil> "__bandera,__otra+__mas" x,y,ancho,alto
const { entrar } = require('./comun_pruebas.cjs');
(async () => { const [, , out, Z, re, d, VISTA, bs, rec] = process.argv, [dx, dy] = d.split(',').map(Number), [x, y, w, h] = rec.split(',').map(Number); const { b, p, errs } = await entrar(VISTA, 'berserker', 40, process.env.URL, "d.id = 'vistaobras1'");
  await p.evaluate((z) => window.__ir(z), Z); await p.waitForFunction((z) => window.__estado() === 'juego' && window.__juego().zona.id === z, Z, { timeout: 60000 }); await p.waitForTimeout(1500);
  await p.evaluate(([re, dx, dy]) => { const j = window.__juego(), o = j.zona.objetos.find((q) => new RegExp(re).test(q.id + '|' + q.v)); j.zona.explorado.fill(1); for (const m of j.monstruos) if (!m.dueno) { m.x = 3; m.y = 3; } j.heroe.x = o.cx + dx; j.heroe.y = o.cy + dy; j.heroe.camino = null; j.heroe.destino = null; }, [re, dx, dy]);
  await p.waitForTimeout(+(process.env.ESPERA || 6000)); const foto = async (n) => p.screenshot({ path: out + '_' + n + '.png', clip: { x, y, width: w, height: h } });
  await foto('0'); for (const f of bs.split(',')) { await p.evaluate((q) => { for (const k of q.split('+')) window[k] = true; }, f); await p.waitForTimeout(2500); await foto(f.replace(/\+/g, '-')); await p.evaluate((q) => { for (const k of q.split('+')) window[k] = false; }, f); }
  if (process.env.EVAL) console.log(JSON.stringify(await p.evaluate(process.env.EVAL)).slice(0, 3000)); console.log('errores', errs.slice(0, 3)); await b.close(); })();
