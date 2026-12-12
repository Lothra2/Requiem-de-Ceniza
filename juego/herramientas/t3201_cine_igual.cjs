// Con la imagen Clásica (`__cine=false`) el juego tiene que salir como antes del código de cine. Saca cuadros con el juego casi
// quieto en el Refugio y el Páramo y los guarda; comparar dos corridas (una con el código de antes) con `t3201_comparar.py`.
// Uso: node juego/herramientas/t3201_cine_igual.cjs <etiqueta> [pc|movil]  -> /tmp/requiem-pruebas/cine_gl/igual/<etiqueta>/
const { entrar } = require('./comun_pruebas.cjs');
const fs = require('fs');
const [, , et = 'a', vista = 'pc'] = process.argv;
const DIR = `/tmp/requiem-pruebas/cine_gl/igual/${et}`; fs.mkdirSync(DIR, { recursive: true });
(async () => {
  const { b, p, errs } = await entrar(vista, 'arcanista', 24);
  await p.evaluate(() => { window.__cine = false; });
  for (const [zona, x, y] of [['a1_refugio', 61, 63], ['a1_paramo', 42, 82]]) {
    await p.evaluate((z) => window.__ir(z, undefined), zona);
    for (let i = 0; i < 60; i++) { await p.waitForTimeout(400); if (await p.evaluate((z) => window.__juego().zona.id === z && window.__estado() === 'juego', zona)) break; }
    await p.evaluate(([x, y]) => { const j = window.__juego(), h = j.heroe; h.x = x; h.y = y; h.camino = null; h.destino = null; h.dir = 'n'; h.vida = h.vidaMax = 1e6; j.monstruos = []; j.mensajes && (j.mensajes.length = 0); }, [x, y]);
    await p.waitForTimeout(3500);
    await p.evaluate(() => { window.__camaraLenta = 0.00001; }); await p.waitForTimeout(600);
    for (let k = 0; k < 2; k++) { await p.screenshot({ path: `${DIR}/${vista}_${zona}_${k}.png` }); await p.waitForTimeout(300); }
    await p.evaluate(() => { window.__camaraLenta = 1; });
  }
  console.log('errores', errs.filter((e) => !/favicon/.test(e)).slice(0, 5));
  await b.close();
})();
