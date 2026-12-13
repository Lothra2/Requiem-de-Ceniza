// El HUD de la catedral con las casillas llenas (arcanista: fuego, escarcha y rayo), para mirarlo de cerca y armar la
// revisión ciega: el panel quieto, la recarga, la falta de maná, la vida baja, el jefe, la racha y la muerte.
// Uso: node juego/herramientas/t959_hud_catedral.cjs <etiqueta> [vistas]   (BANDERAS=__hudConceptoViejo el antes)
// Capturas en /tmp/requiem-pruebas/hud_concepto/t959 (SALIDA= otra carpeta): <etiqueta>_<vista>_<estado>.png
const fs = require('fs');
const { entrar } = require('./comun_pruebas.cjs');
const ET = process.argv[2] || 'x', VS = (process.argv[3] || 'pc,pc1080,movil').split(',');
const OUT = process.env.SALIDA || '/tmp/requiem-pruebas/hud_concepto/t959'; fs.mkdirSync(OUT, { recursive: true });
const HABS = ['bola_fuego', 'esquirla', 'combustion', 'nova_escarcha', 'chispa', 'arco_voltaico', 'carambano', 'lanza_magma', 'orbe_glacial', 'meteoro', 'latido_galvanico', 'ventisca'];
(async () => {
  for (const v of VS) {
    const aj = `d.puntosHab = 0; d.habs = d.habs || {}; for (const k of ${JSON.stringify(HABS)}) d.habs[k] = 5; d.izq = 'bola_fuego'; d.der = 'arco_voltaico'; d.atajos = ['esquirla', 'combustion', 'nova_escarcha', 'chispa', 'arco_voltaico', 'carambano', null, 'lanza_magma', null, 'orbe_glacial'];`;
    const s = await entrar(v, 'arcanista', 30, undefined, aj), { p } = s;
    await p.evaluate(() => window.__ir('a1_paramo')); await p.waitForTimeout(6000);
    const fijar = (o) => p.evaluate((o) => { const j = window.__juego(), h = j.heroe; j.monstruos = j.monstruos.filter((m) => m.dueno); (h.d.thor ??= {}).descanso = 999; h.camino = null; h.objetivo = null;
      clearInterval(window.__fijo); window.__fijo = setInterval(() => { h.vida = h.vidaMax * o.vida; h.mana = h.c.manaMax * o.mana; for (const [k, x] of Object.entries(o.rec || {})) h.recargas[k] = x; }, 16); }, o);
    if (!s.tactil) await p.mouse.move(s.L.l + s.L.W * 0.6 * s.L.k, s.L.t + s.L.H * 0.3 * s.L.k);
    const foto = async (n) => { await p.waitForTimeout(900); await p.screenshot({ path: `${OUT}/${ET}_${v}_${n}.png` }); };
    await fijar({ vida: 1, mana: 1 }); await p.waitForTimeout(2500); await foto('normal');
    await fijar({ vida: 1, mana: 1, rec: { bola_fuego: 3, combustion: 6, nova_escarcha: 1.5 } }); await foto('recarga');
    await fijar({ vida: 1, mana: 0.02 }); await foto('sin_mana');
    await fijar({ vida: 0.12, mana: 1 }); await foto('vida_baja');
    await fijar({ vida: 1, mana: 1 });
    await p.evaluate(() => { const j = window.__juego(); j.racha = 12; j.rachaT = j.t; }); await p.waitForTimeout(1500); await foto('racha');
    await p.evaluate(async () => { const j = window.__juego(), h = j.heroe, M = window.__mundo, D = await import('/src/datos/monstruos.ts'); const m = M.crearMonstruo(D.MONSTRUOS['abadesa'], 30, h.x + 6, h.y - 5, 3, 0); m.estado = 'dormido'; m.vidaMax = m.vida = 1e6; j.monstruos.push(m); j.jefe = m; j.racha = 0; });
    await p.waitForTimeout(2500); await foto('jefe');
    await p.evaluate(() => { const j = window.__juego(); j.jefe = null; clearInterval(window.__fijo); j.heroe.vida = 0; j.heroe.muerto = true; }); await p.waitForTimeout(2500); await foto('muerto');
    console.log(v, 'errores', s.errs.length, s.errs.slice(0, 3).join(' | '));
    await s.b.close();
  }
})().catch((e) => { console.error(e); process.exit(1); });
