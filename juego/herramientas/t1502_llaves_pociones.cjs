// Objetos de Diablo 2: llaves y cofres con llave (un cofre noble de verdad en la Cripta, sin y con llave), las pociones
// especiales (antídoto, deshielo, aguante) y los frascos que se tiran (desde el cinturón con su tecla y con la mira de la
// bolsa, contra zombis), la tienda de la curandera y que las llaves se apilan.
//   CHROMIUM=... URL=http://127.0.0.1:5202/ node juego/herramientas/t1502_llaves_pociones.cjs [pc]
// Capturas en /tmp/requiem-pruebas/objetos/llp_*.png
const fs = require('fs');
const { entrar } = require('./comun_pruebas.cjs');
const vista = process.argv[2] || 'pc';
const SAL = '/tmp/requiem-pruebas/objetos'; fs.mkdirSync(SAL, { recursive: true });
const fallas = [];
const ok = (c, m) => { if (!c) fallas.push(m); console.log((c ? 'ok   ' : 'FALLA ') + m); };
(async () => {
  const { b, p, L, errs } = await entrar(vista, 'arcanista', 18, process.env.URL || 'http://127.0.0.1:5202/');
  // la tienda de la curandera: pergaminos y tomo de identificar, llaves y las especiales
  const ti = await p.evaluate(() => { window.__abrirTienda('curandera'); const t = window.__ui.tienda.map((e) => e.o.base); return { llaves: t.filter((x) => x === 'llave_hierro').length, id: t.filter((x) => x === 'pergamino_identificar').length, tomo: t.includes('tomo_identificar'), esp: ['antidoto', 'deshielo', 'aguante', 'fuego', 'veneno'].filter((k) => t.some((x) => x.startsWith('pocion_' + k))).length }; });
  await p.waitForTimeout(3500); // (los íconos 3D se pintan de a uno)
  await p.screenshot({ path: `${SAL}/llp_${vista}_tienda.png` });
  ok(ti.llaves >= 3 && ti.id >= 1 && ti.tomo && ti.esp === 5, `la curandera vende llaves (${ti.llaves}), identificar (${ti.id} y tomo) y las 5 especiales`);
  // las llaves se apilan
  const ap = await p.evaluate(() => { const { D2, H } = window.__T, d = window.__juego().heroe.d; window.__ui.izq = null; window.__ui.der = null; d.bolsa.length = 0; H.meterEnBolsa(d, D2.crearLlave(1)); H.meterEnBolsa(d, D2.crearLlave(1)); return { casillas: d.bolsa.length, n: d.bolsa[0].o.cantidad }; });
  ok(ap.casillas === 1 && ap.n === 2, `dos llaves en una casilla (${JSON.stringify(ap)})`);
  // un cofre noble de verdad: la Cripta de los Olvidados
  await p.evaluate(() => window.__ir('a1_cripta'));
  for (let i = 0; i < 60; i++) { await p.waitForTimeout(500); if (await p.evaluate(() => window.__estado() === 'juego' && window.__juego().zona.id === 'a1_cripta')) break; }
  await p.waitForTimeout(1200);
  const pos = await p.evaluate(() => {
    const j = window.__juego(), d = j.heroe.d; j.monstruos = j.monstruos.filter((m) => m.dueno);
    const o = j.zona.objetos.find((q) => q.tag === 'cofre' && (q.id === 'cofre_noble' || q.dato?.escondido));
    if (!o) return null; window.__cofre = o;
    d.bolsa = d.bolsa.filter((e) => e.o.tipo !== 'llave');
    const q = window.__mundo.superficieDe ? null : null; void q;
    j.heroe.x = o.cx + 0.5 + 1.2; j.heroe.y = o.cy + 0.5 + 1.2; j.heroe.usar = o;
    return { id: o.id, v: o.v };
  });
  ok(!!pos, `hay un cofre noble o escondido en la Cripta (${pos && pos.id})`);
  await p.waitForTimeout(900);
  const sinLlave = await p.evaluate(() => ({ v: window.__cofre.v, tag: window.__cofre.tag }));
  await p.screenshot({ path: `${SAL}/llp_${vista}_cofre_cerrado.png` });
  ok(sinLlave.tag === 'cofre' && !/abri|abiert/.test(sinLlave.v), `sin llave no se abre (${sinLlave.v})`);
  await p.evaluate(() => { const { D2, H } = window.__T, j = window.__juego(); H.meterEnBolsa(j.heroe.d, D2.crearLlave(2)); j.heroe.usar = window.__cofre; });
  await p.waitForTimeout(1600);
  const conLlave = await p.evaluate(() => ({ v: window.__cofre.v, llaves: window.__T.D2.llavesDe(window.__juego().heroe.d), suelo: window.__juego().suelo.length }));
  await p.screenshot({ path: `${SAL}/llp_${vista}_cofre_abierto.png` });
  ok(/abri|abiert/.test(conLlave.v) && conLlave.llaves === 1, `con llave se abre y la gasta (${conLlave.v}, quedan ${conLlave.llaves}, ${conLlave.suelo} cosas en el piso)`);
  // pociones especiales
  const po = await p.evaluate(() => {
    const { O } = window.__T, j = window.__juego(), h = j.heroe, M = window.__mundo, out = {};
    h.veneno = 5; h.venenoDps = 3; const r0 = h.c.res.veneno;
    M.beberPocion(j, O.crearPocion('antidoto', 0)); out.antidoto = [h.veneno, h.c.res.veneno - r0];
    h.frio = 4; const f0 = h.c.res.frio; M.beberPocion(j, O.crearPocion('deshielo', 1)); out.deshielo = [h.frio, h.c.res.frio - f0];
    window.__aguanteSube = (n) => { window.__aguanteLlamado = n; }; M.beberPocion(j, O.crearPocion('aguante', 0)); out.aguante = window.__aguanteLlamado;
    return out;
  });
  ok(po.antidoto[0] === 0 && po.antidoto[1] > 0, `el antídoto cura y da resistencia (+${po.antidoto[1]})`);
  ok(po.deshielo[0] === 0 && po.deshielo[1] > 0, `el deshielo saca el frío y da resistencia (+${po.deshielo[1]})`);
  ok(po.aguante > 0, `el aguante llama a __aguanteSube(${po.aguante})`);
  // los frascos se prueban a cielo abierto (en la Cripta los zombis de prueba caían dentro de un muro)
  await p.evaluate(() => window.__ir('a1_paramo'));
  for (let i = 0; i < 60; i++) { await p.waitForTimeout(500); if (await p.evaluate(() => window.__estado() === 'juego' && window.__juego().zona.id === 'a1_paramo')) break; }
  await p.waitForTimeout(800);
  // los frascos: zombis a 5 casillas, uno desde el cinturón (tecla 4) y otro con la mira de la bolsa (clic derecho, clic en el mundo)
  const zz = await p.evaluate(() => {
    const { O, H } = window.__T, j = window.__juego(), h = j.heroe, M = window.__mundo, d = h.d;
    j.monstruos = j.monstruos.filter((m) => m.dueno);
    const def = window.__T.D ? null : null; void def;
    const tx = h.x + 3.5, ty = h.y + 3.5;
    for (let i = 0; i < 4; i++) { const m = M.crearMonstruo(window.__T.MON.MONSTRUOS.zombi, 10, tx + (i % 2) * 0.8, ty + Math.floor(i / 2) * 0.8, 0, 0); if (m) { m.estado = 'dormido'; j.monstruos.push(m); } }
    return j.monstruos.length;
  }).catch((e) => 'x ' + e.message);
  console.log('zombis', zz);
  const fr = await p.evaluate(() => {
    const { O, D2M } = window.__T, j = window.__juego(), h = j.heroe, M = window.__mundo, d = h.d;
    const vivos = j.monstruos.filter((m) => !m.dueno); const v0 = vivos.reduce((s, m) => s + m.vida, 0);
    d.cinturon[3] = Object.assign(O.crearPocion('fuego', 1), { cantidad: 2 }); d.tiposCinturon[3] = 'fuego';
    D2M.cursorMundo(h.x + 3.9, h.y + 3.9);
    M.usarPocion(j, 3);
    window.__v0 = v0; window.__vivos = vivos;
    return { v0, quedan: d.cinturon[3] && d.cinturon[3].cantidad, proy: j.proyectiles.length };
  });
  await p.waitForTimeout(300);
  await p.screenshot({ path: `${SAL}/llp_${vista}_frasco_vuelo.png` });
  await p.waitForTimeout(500);
  await p.screenshot({ path: `${SAL}/llp_${vista}_frasco_fuego.png` });
  await p.waitForTimeout(800);
  const f1 = await p.evaluate(() => window.__vivos.reduce((s, m) => s + Math.max(0, m.vida), 0));
  ok(fr.proy > 0 && fr.quedan === 1 && f1 < fr.v0, `el frasco de fuego del cinturón vuela, revienta y quema (${Math.round(fr.v0)} a ${Math.round(f1)})`);
  // la mira: clic derecho en el frasco de veneno de la bolsa y clic en el mundo
  await p.evaluate(() => { const { O } = window.__T, j = window.__juego(), d = j.heroe.d; d.bolsa = d.bolsa.filter((e) => e.o.tipo !== 'pocion'); d.bolsa.push({ o: O.crearPocion('veneno', 1), x: 0, y: 4, b: 0 }); window.__ui.der = 'inv'; window.__ui.bolsaActiva = 0; });
  await p.waitForTimeout(500);
  const rej = await p.evaluate(() => JSON.parse(JSON.stringify(window.__rejillas.bolsa)));
  await p.mouse.click(L.l + (rej.x + 0.5 * rej.C) * L.k, L.t + (rej.y + 4.5 * rej.C) * L.k, { button: 'right' });
  await p.waitForTimeout(300);
  const [zx, zy] = await p.evaluate(() => { const m = window.__vivos[0]; return window.__aPant(m.x, m.y); });
  await p.mouse.move(L.l + zx * L.k, L.t + zy * L.k, { steps: 4 }); await p.waitForTimeout(300);
  await p.screenshot({ path: `${SAL}/llp_${vista}_mira.png` });
  const v1 = await p.evaluate(() => window.__vivos.reduce((s, m) => s + Math.max(0, m.vida), 0));
  await p.mouse.click(L.l + zx * L.k, L.t + zy * L.k);
  await p.waitForTimeout(900);
  await p.screenshot({ path: `${SAL}/llp_${vista}_frasco_veneno.png` });
  await p.waitForTimeout(2500);
  const v2 = await p.evaluate(() => ({ vida: window.__vivos.reduce((s, m) => s + Math.max(0, m.vida), 0), frascos: window.__juego().heroe.d.bolsa.filter((e) => e.o.pocion === 'veneno').length }));
  ok(v2.frascos === 0 && v2.vida < v1, `la mira tira el frasco de veneno y la nube daña (${Math.round(v1)} a ${Math.round(v2.vida)})`);
  ok(!errs.some((e) => /TypeError|ReferenceError/.test(e)), 'sin errores de página ' + errs.slice(0, 3).join(' | '));
  await b.close();
  console.log(fallas.length ? `FALLAN ${fallas.length}` : 'todo ok');
  process.exit(fallas.length ? 1 : 0);
})();
