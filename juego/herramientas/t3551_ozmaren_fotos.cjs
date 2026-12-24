// Ozmaren con su kit (juego/jefe_ozmaren.ts), cuadro a cuadro con el reloj del juego controlado (25 por segundo), en su sala de
// verdad (a5_santuario2). Es t3541 (Hjaldur) con las escenas de Ozmaren. Una escena por ataque (lo fuerza: pone los demás en espera) y una por fase. Guarda los cuadros y un json con el estado
// del ataque de cada uno; `t3510_lamina.py` arma las láminas. El héroe es invulnerable y se queda quieto: sirve para ver lo que se ve,
// no para medir la pelea (eso es t3500).
//   CHROMIUM=... URL="http://127.0.0.1:5249/?modo=b" node juego/herramientas/t3551_ozmaren_fotos.cjs [etiqueta] [escenas] [pc|movil]
//   escenas: aliento,aliento3,martillo,martillo3,carceleros,sed,sed3,bebe,fase2,fase3 (por omisión todas). Láminas: DIR=/tmp/requiem-pruebas/b3d/jefe5/frames
//   ATAQUES=aliento,aliento3,martillo,martillo3,carceleros,sed,sed3 FASES=bebe,fase2,fase3 python3 juego/herramientas/t3510_lamina.py <etiqueta> <salida>
const { entrar } = require('./comun_pruebas.cjs');
const fs = require('fs'), { execSync } = require('child_process');
(async () => {
  const etq = process.argv[2] || 'ahora', vista = process.argv[4] || 'pc';
  const DIR = `${process.env.DIR || '/tmp/requiem-pruebas/b3d/jefe5/frames'}/${etq}`;
  const todas = ['aliento', 'aliento3', 'martillo', 'martillo3', 'carceleros', 'sed', 'sed3', 'bebe', 'fase2', 'fase3'];
  const escenas = (process.argv[3] || todas.join(',')).split(',').filter(Boolean);
  process.on('unhandledRejection', (e) => { console.log('FALLA', String(e).slice(0, 300)); process.exit(1); });
  const { b, p, errs } = await entrar(vista, 'berserker', 44);
  await p.evaluate(() => window.__ir('a5_santuario2')); await p.waitForTimeout(6000);
  // fuera todo menos Ozmaren; el héroe invulnerable
  const ok = await p.evaluate(async () => {
    const j = window.__juego(), h = j.heroe; window.__sinLluvia = true; window.__sinAmbiente = true;
    const m = j.monstruos.find((x) => x.def.id === 'senor_demonio'); if (!m) return false;
    j.monstruos = [m]; window.__m = m; h.vida = h.vidaMax = 1e7; h.mana = h.c.manaMax = 1e5; (h.d.thor ??= {}).descanso = 1e9; j.npcs && (j.npcs.length = 0);
    const ZO = await import('/src/mundo/zona.ts'); window.__ZO = ZO; return true;
  });
  if (!ok) { console.log('sin Ozmaren en a5_santuario2'); await b.close(); process.exit(1); }
  // el héroe al lado de ella, a la distancia pedida y a la vista
  const poner = (d) => p.evaluate((d) => { const j = window.__juego(), h = j.heroe, m = window.__m, ZO = window.__ZO; let q = null;
    for (let r = d; r < d + 6 && !q; r += 0.5) for (let a = 0; a < 6.28 && !q; a += 0.25) { const x = m.x + Math.cos(a) * r, y = m.y + Math.sin(a) * r; if (ZO.pasable(j.zona, x, y) && ZO.lineaLibre(j.zona, x, y, m.x, m.y)) q = [x, y]; }
    if (q) { h.x = q[0]; h.y = q[1]; } h.camino = null; h.destino = null; h.acc = 'quieto'; h.muerto = false; h.vida = h.vidaMax; }, d);
  // calentar en tiempo real (que los atlas del jefe y los efectos carguen antes de congelar el reloj)
  await poner(5); await p.evaluate(() => { const m = window.__m; m.estado = 'perseguir'; m.objetivo = window.__juego().heroe; }); await p.waitForTimeout(5000);
  await p.evaluate((bs) => { for (const x of bs) window[x.split('=')[0]] = x.includes('=') ? +x.split('=')[1] : true; }, (process.env.BANDERAS || '').split(',').filter(Boolean));
  await p.clock.install(); await p.clock.pauseAt(new Date(Date.now() + 500)); for (let i = 0; i < 40; i++) await p.clock.runFor(40);
  const caja = vista === 'pc' ? { x: 640 - 340, y: 300 - 230, width: 680, height: 470 } : undefined;
  const clip = async (nombre, cuadros, alInicio) => {
    const d = `${DIR}/${nombre}`; fs.rmSync(d, { recursive: true, force: true }); fs.mkdirSync(d, { recursive: true });
    for (let i = 0; i < 30; i++) await p.clock.runFor(40); await p.evaluate(alInicio[0], alInicio[1]);   // (primero que la cámara llegue, después lo que se fuerza)
    const datos = [];
    for (let i = 0; i < cuadros; i++) {
      await p.clock.runFor(40);
      await p.screenshot({ path: `${d}/f${String(i).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 90, ...(caja ? { clip: caja } : {}) });
      datos.push(await p.evaluate(([cx, cy]) => { const m = window.__m, e = m.kit, a = e && e.at; return { fase: e ? e.fase : -1, trans: e && e.trans ? +e.trans.t.toFixed(2) : null, at: a ? { id: a.def.id, f: a.fase, t: +a.t.toFixed(2), av: a.aviso } : null, vida: +(m.vida / m.vidaMax).toFixed(3), acc: m.acc, hijos: e ? e.hijos.length : 0, resc: e && e.d.rescoldos ? e.d.rescoldos.length : 0, calor: e && e.d.calor ? +e.d.calor.c.toFixed(2) : 0, vul: e ? +e.vul.toFixed(2) : 0, manto: e && e.manto ? +e.manto.toFixed(2) : 0, hp: window.__aPant(window.__juego().heroe.x, window.__juego().heroe.y), bp: window.__aPant(m.x, m.y), caja: [cx, cy] }; }, [caja ? caja.x : 0, caja ? caja.y : 0]));
    }
    fs.writeFileSync(`${d}/datos.json`, JSON.stringify(datos)); console.log(nombre, cuadros);
  };
  // forzar: el ataque `id` sale ya y los demás esperan; `fase` la de la pelea; `d` la distancia del héroe
  const forzar = ([id, fase, d]) => { const j = window.__juego(), m = window.__m, e = m.kit; if (!e) return; j.monstruos = [m]; window.__sitioFijo = true; window.__sedQuieta = true;
    m.vida = m.vidaMax * (fase === 0 ? 1 : fase === 1 ? 0.6 : 0.25); e.at = null; e.trans = null; e.fase = fase; e.tFase = 10; e.hijos.length = 0; e.humos.length = 0; e.hueco = 0; e.vul = 0; e.luz = fase >= 2 ? 0.55 : fase >= 1 ? 0.72 : 1; e.d.blanco = fase >= 2; e.d.calor = undefined; e.d.rescoldos = [];
    // en la fase 3 ya hay rescoldos de donde se quedó (a los costados del héroe)
    if (fase >= 2) { const h = j.heroe; for (const [dx, dy] of [[-3, 1], [1, -3.2], [3.2, 2.2]]) { const x = h.x + dx, y = h.y + dy; if (window.__ZO.pasable(j.zona, x, y)) e.d.rescoldos.push({ x, y, r: 1.15, t: 2, dur: 1e9, prox: 0.5 }); } }
    for (const a of e.k.ataques) e.cd[a.id] = a.id === id ? 0 : 1e9; };
  // (la nana tira del héroe: en la escena el héroe se deja llevar, quieto)
  const esc = async (nombre, id, fase, d, cuadros) => {
    await p.evaluate(() => { const m = window.__m; m.x = m.ox; m.y = m.oy; m.camino = null; }); // (él en su sitio)
    await poner(d);
    await p.evaluate(() => { const m = window.__m, j = window.__juego(); m.estado = 'perseguir'; m.objetivo = j.heroe; });
    for (let i = 0; i < 3; i++) await p.clock.runFor(40);
    await clip(nombre, cuadros, [forzar, [id, fase, d]]);
  };
  for (const e of escenas) {
    if (e === 'aliento') await esc('aliento', 'aliento', 0, 4.5, 80);
    if (e === 'aliento3') await esc('aliento3', 'aliento', 2, 4.5, 85);
    if (e === 'martillo') await esc('martillo', 'martillo', 0, 2.2, 90);
    if (e === 'martillo3') await esc('martillo3', 'martillo', 2, 2.2, 90);
    if (e === 'carceleros') await esc('carceleros', 'carceleros', 0, 4, 50);
    if (e === 'sed') await esc('sed', 'sed', 1, 5, 135);
    if (e === 'sed3') await esc('sed3', 'sed', 2, 5, 135);
    if (e === 'bebe') {
      // el héroe quieto, el rey sin atacar: el piso se calienta de 0,3 hasta reventar y queda el rescoldo
      await poner(4.5);
      await clip('bebe', 150, [() => { const j = window.__juego(), m = window.__m, e = m.kit, h = j.heroe; window.__sedQuieta = false; m.vida = m.vidaMax; e.at = null; e.trans = null; e.fase = 0; e.tFase = 0; e.luz = 1; e.hueco = 99; e.d.rescoldos = []; for (const a of e.k.ataques) e.cd[a.id] = 1e9; e.d.calor = { ax: h.x, ay: h.y, c: 0.3, t: 0 }; }, null]);
      await p.evaluate(() => { window.__sedQuieta = true; });
    }
    if (e === 'fase2') {
      await poner(5);
      await clip('fase2', 130, [() => { const m = window.__m, e = m.kit; window.__sedQuieta = true; m.vida = m.vidaMax * 0.6; e.fase = 0; e.luz = 1; e.at = null; e.hijos.length = 0; e.hueco = 0; e.d.blanco = false; e.d.rescoldos = []; for (const a of e.k.ataques) e.cd[a.id] = 1e9; e.tFase = 10; }, null]);
    }
    if (e === 'fase3') {
      await poner(5);
      await clip('fase3', 150, [() => { const m = window.__m, e = m.kit, h = window.__juego().heroe; window.__sedQuieta = true; m.vida = m.vidaMax * 0.3; e.fase = 1; e.luz = 0.72; e.at = null; e.hijos.length = 0; e.hueco = 0; e.d.rescoldos = [{ x: h.x - 2.5, y: h.y + 1, r: 1.15, t: 2, dur: 12, prox: 0.5 }]; for (const a of e.k.ataques) e.cd[a.id] = 1e9; e.tFase = 10; }, null]);
    }
  }
  try { execSync(`ls ${DIR}`); } catch { /* */ }
  console.log('errs', errs.filter((x) => !/404/.test(x)).slice(0, 5)); await b.close();
})();
