// Los íconos 3D precalentados (30 nov 2026): lo que el héroe lleva y lo nuevo de la curandera se pintan antes, con calma, de a
// uno. Entra al pueblo con un tomo, llaves, un pergamino de identificar y pociones especiales en la bolsa, espera y mira cuántos
// íconos ya estaban listos al abrir la tienda de la curandera (y cuánto costó cada uno). `ANTES=1` con `__iconosFrios`.
//   CHROMIUM=/opt/pw-browsers/chromium URL=http://127.0.0.1:5202/ node juego/herramientas/t2103_iconos_pre.cjs [pc|movil]
const { entrar } = require('./comun_pruebas.cjs');
const vista = process.argv[2] || 'pc', ANTES = !!process.env.ANTES;
const fallas = [], ok = (c, m) => { console.log((c ? 'ok    ' : 'FALLA ') + m); if (!c) fallas.push(m); };
(async () => {
  const { b, p, errs } = await entrar(vista, 'alquimista', 24, process.env.URL || 'http://127.0.0.1:5202/', '');
  if (ANTES) await p.evaluate(() => { window.__iconosFrios = true; });
  await p.evaluate(() => { const { D2, O } = window.__T, d = window.__juego().heroe.d; d.bolsa.length = 0;
    d.bolsa.push({ o: D2.crearTomo(5), x: 0, y: 0, b: 0 }, { o: D2.crearLlave(3), x: 1, y: 0, b: 0 }, { o: O.crearPergamino('identificar'), x: 2, y: 0, b: 0 }, { o: O.crearPocion('antidoto', 1), x: 3, y: 0, b: 0 }, { o: O.crearPocion('deshielo', 1), x: 4, y: 0, b: 0 }); });
  await p.evaluate(() => window.__ir('a1_refugio', 'centro'));
  await p.waitForFunction(() => window.__juego()?.zona?.id === 'a1_refugio', null, { timeout: 60000 });
  await p.waitForTimeout(+(process.env.ESPERA || 12) * 1000);
  const r = await p.evaluate(() => {
    const pre = window.__precalentar, d = window.__juego().heroe.d;
    const bolsa = d.bolsa.map((e) => ({ b: e.o.base, ok: pre.listo(e.o) })).filter((x) => x.ok !== null);
    window.__abrirTienda('curandera');
    const nuevos = window.__ui.tienda.filter((e) => /llave|identificar|antidoto|deshielo|aguante|fuego|veneno/.test(e.o.base + (e.o.pocion || '')));
    const tienda = nuevos.map((e) => ({ b: e.o.base + (e.o.pocion ? ':' + e.o.pocion + e.o.tam : ''), ok: pre.listo(e.o) })).filter((x) => x.ok !== null);
    return { bolsa, tienda, estado: { ...pre.estado }, cola: pre.cola() };
  });
  const lb = r.bolsa.filter((x) => x.ok).length, lt = r.tienda.filter((x) => x.ok).length;
  console.log(`${ANTES ? 'ANTES' : 'AHORA'}: bolsa ${lb} de ${r.bolsa.length} listos, tienda (lo nuevo) ${lt} de ${r.tienda.length}; pintados ${r.estado.hechos}, ${r.estado.hechos ? (r.estado.ms / r.estado.hechos).toFixed(1) : 0} ms cada uno, el peor ${r.estado.max.toFixed(1)} ms, quedan ${r.cola}`);
  console.log('  sin listo:', [...r.bolsa, ...r.tienda].filter((x) => x.ok === false).map((x) => x.b).join(', ') || 'ninguno');
  if (!ANTES) { ok(lb === r.bolsa.length, 'lo que lleva ya tiene su ícono'); ok(lt === r.tienda.length, 'lo nuevo de la curandera ya tiene su ícono'); }
  ok(!errs.length, `sin errores (${errs.slice(0, 2).join(' | ')})`);
  await b.close(); process.exit(fallas.length ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
