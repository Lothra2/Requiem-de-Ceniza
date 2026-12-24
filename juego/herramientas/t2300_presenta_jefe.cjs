// La presentación del jefe de acto (ui/presenta_jefe.ts): va a la zona de cada jefe de acto, lo despierta y saca la
// presentación cuadro a cuadro con el reloj fijo (__presActoFijo), mira que salga una sola vez por sesión, que un clic la
// corte y que el dintel espere. Uso: node t2300_presenta_jefe.cjs <etiqueta> [pc|pc1080|movil] [zonas]
// Capturas en /tmp/requiem-pruebas/jefes_pres/<etiqueta>/<vista>.
const { entrar } = require('./comun_pruebas.cjs');
const fs = require('fs');
const ZONAS = { a1_pozo: 'abadesa', a2_tumbas2: 'rey_sin_sombra', a3_templo2: 'madre_cienaga', a4_hielo2: 'rey_escarcha', a5_santuario2: 'senor_demonio', a6_catedral2: 'campana_ahoga', a7_trono: 'aun_saar' };
(async () => {
  const et = process.argv[2] || 'ahora', vista = process.argv[3] || 'pc', zonas = (process.argv[4] || Object.keys(ZONAS).join(',')).split(',');
  const dir = `/tmp/requiem-pruebas/jefes_pres/${et}/${vista}`; fs.mkdirSync(dir, { recursive: true });
  const { b, p, L, tap, errs } = await entrar(vista, 'berserker', 62);
  const malos = [];
  for (const z of zonas) {
    await p.evaluate((z) => window.__ir(z), z); await p.waitForTimeout(4500);
    await p.evaluate(() => { window.__presActoFijo = 0; const j = window.__juego(), zn = j.zona, h = j.heroe; h.vida = h.vidaMax = 1e7; const s = zn.spawns.find((q) => q.tipo === 'jefe'); h.x = s.cx + 3.5; h.y = s.cy + 3.5; h.camino = null; });
    let pa = null; for (let i = 0; i < 60 && !pa; i++) { await p.waitForTimeout(250); pa = await p.evaluate(() => window.__presentaActo); }
    if (!pa) { malos.push(z + ': no salió'); continue; }
    if (pa.id !== ZONAS[z]) malos.push(z + ': salió ' + pa.id);
    await p.waitForTimeout(2500); // que baje el retrato
    for (const t of [0.12, 0.22, 0.32, 0.5, 0.8, 1.4, 2.3, 2.45]) {
      await p.evaluate((t) => { window.__presActoFijo = t; }, t); await p.waitForTimeout(160);
      await p.screenshot({ path: `${dir}/${z}_${String(Math.round(t * 100)).padStart(3, '0')}.png` });
    }
    const dintel = 'ver capturas';
    // un clic la corta
    await p.evaluate(() => { window.__presActoFijo = undefined; }); await p.waitForTimeout(400);
    await tap(L.W * 0.7, L.H * 0.4); await p.waitForTimeout(700);
    const sigue = await p.evaluate(() => window.__presentaActo);
    if (sigue) malos.push(z + ': el clic no la cortó'); 
    await p.waitForTimeout(1500); await p.screenshot({ path: `${dir}/${z}_despues.png` });
    // una sola vez por sesión: salir y volver
    await p.evaluate(() => { window.__ir('a1_paramo'); }); await p.waitForTimeout(3000);
    await p.evaluate((z) => window.__ir(z), z); await p.waitForTimeout(4500);
    await p.evaluate(() => { const j = window.__juego(), zn = j.zona, h = j.heroe; h.vida = h.vidaMax = 1e7; const s = zn.spawns.find((q) => q.tipo === 'jefe'); h.x = s.cx + 3.5; h.y = s.cy + 3.5; h.camino = null; });
    let otra = null; for (let i = 0; i < 16 && !otra; i++) { await p.waitForTimeout(250); otra = await p.evaluate(() => window.__presentaActo); }
    if (otra) malos.push(z + ': salió dos veces');
    console.log(z, pa.id, 'dintel durante:', dintel);
  }
  console.log('malos', malos, 'errores', errs.filter((e) => !/favicon/.test(e)).slice(0, 5));
  await b.close();
})();
