// Objetos de Diablo 2: sin identificar. Lo raro que cae al mundo cae sin identificar, no suma puesto, se lee "Sin identificar",
// la flecha de mejora no lo juzga, se vende barato; se identifica con el pergamino (clic derecho y clic, de verdad con el ratón),
// con el tomo y con el sabio (Odrán). Lo viejo sin el campo está identificado.
//   CHROMIUM=... URL=http://127.0.0.1:5202/ node juego/herramientas/t1500_identificar.cjs [pc|movil]
// Capturas en /tmp/requiem-pruebas/objetos/id_*.png
const fs = require('fs');
const { entrar } = require('./comun_pruebas.cjs');
const vista = process.argv[2] || 'pc';
const SAL = '/tmp/requiem-pruebas/objetos'; fs.mkdirSync(SAL, { recursive: true });
const fallas = [];
const ok = (c, m) => { if (!c) fallas.push(m); console.log((c ? 'ok   ' : 'FALLA ') + m); };
(async () => {
  const { b, p, L, errs } = await entrar(vista, 'berserker', 20, process.env.URL || 'http://127.0.0.1:5202/', 'd.fue = 120; d.des = 60;');
  const pant = (x, y) => [L.l + x * L.k, L.t + y * L.k];
  const r = await p.evaluate(() => {
    const { O, ID, D2 } = window.__T, j = window.__juego(), d = j.heroe.d, M = window.__mundo;
    j.monstruos = [];
    // al soltar en el mundo: raro, único y legendario caen sin identificar; lo mágico no
    const raro = O.crearObjeto(20, 'raro', (bb) => bb.ranura === 'arma' && ['hacha', 'espada'].includes(bb.familia));
    const mag = O.crearObjeto(20, 'magico');
    const leg = O.crearObjeto(30, 'legendario');
    M.soltar(j, j.heroe.x + 1, j.heroe.y + 1, [{ obj: raro }, { obj: mag }, { obj: leg }]);
    const viejo = O.crearObjeto(20, 'raro'); // un objeto de antes: sin el campo
    const res = { raroSinId: raro.identificado === false, magId: mag.identificado === undefined, legSinId: leg.identificado === false, viejoId: !ID.sinIdentificar(viejo) };
    // no suma puesto: el mismo raro identificado y sin identificar
    d.equipo.arma = raro; M.recalc(j); const c0 = { dano: j.heroe.c.dano.slice(), st: Object.keys(j.heroe.c.st).length };
    const copia = JSON.parse(JSON.stringify(raro)); delete copia.identificado; d.equipo.arma = copia; M.recalc(j); const c1 = { dano: j.heroe.c.dano.slice(), st: Object.keys(j.heroe.c.st).length };
    delete d.equipo.arma; M.recalc(j);
    res.sumaSinId = c0; res.sumaId = c1;
    res.mejora = window.__mejora(raro);
    res.venta = [ID.precioVisto(raro), raro.precio];
    res.nombre = ID.nombreVisto(raro)[0] + ' / ' + raro.nombre[0];
    // a la bolsa: el raro sin identificar, el legendario sin identificar, un pergamino y un tomo con 2 cargas
    j.suelo.length = 0; d.bolsa.length = 0;
    d.bolsa.push({ o: raro, x: 0, y: 0, b: 0 }, { o: leg, x: 3, y: 0, b: 0 }, { o: O.crearPergamino('identificar'), x: 8, y: 0, b: 0 }, { o: D2.crearTomo(2), x: 9, y: 0, b: 0 });
    window.__ui.der = 'inv'; window.__ui.bolsaActiva = 0;
    window.__raro = raro; window.__leg = leg;
    return res;
  });
  console.log(JSON.stringify(r));
  ok(r.raroSinId && r.legSinId, 'raro y legendario caen sin identificar');
  ok(r.magId, 'lo mágico cae identificado');
  ok(r.viejoId, 'un objeto viejo (sin el campo) está identificado');
  ok(r.sumaSinId.dano[1] < r.sumaId.dano[1] || r.sumaSinId.st < r.sumaId.st, `sin identificar no suma (daño ${r.sumaSinId.dano} contra ${r.sumaId.dano})`);
  ok(r.mejora === null, 'la flecha de mejora no juzga lo no identificado');
  ok(r.venta[0] < r.venta[1], `se vende barato (${r.venta[0]} contra ${r.venta[1]})`);
  await p.waitForTimeout(700);
  const rej = await p.evaluate(() => JSON.parse(JSON.stringify(window.__rejillas.bolsa)));
  const celda = (cx, cy) => pant(rej.x + (cx + 0.5) * rej.C, rej.y + (cy + 0.5) * rej.C);
  // la ficha del raro sin identificar
  await p.mouse.move(...celda(0, 0), { steps: 3 }); await p.waitForTimeout(400);
  await p.screenshot({ path: `${SAL}/id_${vista}_ficha.png` });
  // pergamino: clic derecho en el pergamino, clic en el raro
  await p.mouse.click(...celda(8, 0), { button: 'right' }); await p.waitForTimeout(250);
  const modo = await p.evaluate(() => window.__d2.modoId());
  await p.mouse.move(...celda(1, 1), { steps: 3 }); await p.waitForTimeout(200);
  await p.screenshot({ path: `${SAL}/id_${vista}_modo.png` });
  // (la captura en la nube tarda más que el momento: se congela en 0,15 s y en 0,6 s)
  await p.evaluate(() => { window.__momentoFijo = 0.15; });
  await p.mouse.click(...celda(0, 0)); await p.waitForTimeout(150);
  await p.screenshot({ path: `${SAL}/id_${vista}_momento1.png` });
  await p.evaluate(() => { window.__momentoFijo = 0.6; }); await p.waitForTimeout(100);
  await p.screenshot({ path: `${SAL}/id_${vista}_momento2.png` });
  await p.evaluate(() => { window.__momentoFijo = undefined; }); await p.waitForTimeout(100);
  const r2 = await p.evaluate(() => ({ raroId: window.__raro.identificado === undefined, pergaminos: window.__juego().heroe.d.bolsa.filter((e) => e.o.base === 'pergamino_identificar').length }));
  ok(modo, 'clic derecho en el pergamino entra al modo identificar');
  ok(r2.raroId && r2.pergaminos === 0, 'el clic identifica el raro y gasta el pergamino');
  // tomo: lo mismo con el legendario
  await p.mouse.click(...celda(9, 0), { button: 'right' }); await p.waitForTimeout(250);
  await p.evaluate(() => { window.__momentoFijo = 0.3; });
  await p.mouse.click(...celda(3, 0)); await p.waitForTimeout(200);
  await p.screenshot({ path: `${SAL}/id_${vista}_momento_leg.png` });
  await p.evaluate(() => { window.__momentoFijo = undefined; });
  await p.waitForTimeout(900);
  await p.mouse.move(...celda(3, 0), { steps: 3 }); await p.waitForTimeout(400);
  await p.screenshot({ path: `${SAL}/id_${vista}_ficha_leg.png` });
  const r3 = await p.evaluate(() => ({ legId: window.__leg.identificado === undefined, cargas: window.__juego().heroe.d.bolsa.find((e) => e.o.base === 'tomo_identificar').o.cargas }));
  ok(r3.legId && r3.cargas === 1, `el tomo identifica y gasta una carga (quedan ${r3.cargas})`);
  // el sabio (Odrán en el acto 1): identifica todo gratis
  const r4 = await p.evaluate(() => {
    const { O, ID } = window.__T, j = window.__juego(), d = j.heroe.d;
    const a = ID.marcarSinIdentificar(O.crearObjeto(15, 'raro')), c = ID.marcarSinIdentificar(O.crearObjeto(15, 'conjunto'));
    d.bolsa.push({ o: a, x: 0, y: 3, b: 0 }, { o: c, x: 3, y: 3, b: 0 });
    window.__ui.der = null; window.__hablarCon('odran');
    const ops = window.__d2.opciones('odran');
    window.__d2.opcion('odran', 0);
    return { ops, a: a.identificado, c: c.identificado };
  });
  await p.waitForTimeout(900);
  await p.screenshot({ path: `${SAL}/id_${vista}_sabio.png` });
  const r5 = await p.evaluate(() => window.__juego().heroe.d.bolsa.filter((e) => window.__T.ID.sinIdentificar(e.o)).length);
  ok(r4.ops.some((t) => /Identificar|Identify/.test(t)), `el sabio ofrece identificar (${r4.ops.join(' | ')})`);
  ok(r5 === 0, `el sabio identifica todo (quedan ${r5} sin identificar)`);
  // y la etiqueta del piso dice la base
  const r6 = await p.evaluate(() => { const { O, ID } = window.__T, j = window.__juego(); window.__ui.izq = null; window.__ui.der = null; const o = ID.marcarSinIdentificar(O.crearObjeto(25, 'unico')); j.suelo.push({ o, oro: 0, x: j.heroe.x + 1.2, y: j.heroe.y + 0.3, t: 5, id: 7 }); return [o.nombre[0], ID.nombreVisto(o)[0]]; });
  await p.waitForTimeout(500);
  await p.screenshot({ path: `${SAL}/id_${vista}_piso.png` });
  console.log('piso:', r6.join(' -> mostrado: '));
  console.log('errores:', errs.slice(0, 5));
  ok(!errs.some((e) => /TypeError|ReferenceError|undefined is not/.test(e)), 'sin errores de página');
  await b.close();
  console.log(fallas.length ? `FALLAN ${fallas.length}` : 'todo ok');
  process.exit(fallas.length ? 1 : 0);
})();
