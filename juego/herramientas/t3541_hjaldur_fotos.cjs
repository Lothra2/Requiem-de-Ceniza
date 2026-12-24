// Hjaldur con su kit (juego/jefe_hjaldur.ts), cuadro a cuadro con el reloj del juego controlado (25 por segundo), en su sala de
// verdad (a4_hielo2). Es t3531 (la Madre Ciénaga) con las escenas de Hjaldur. Una escena por ataque (lo fuerza: pone los demás en espera) y una por fase. Guarda los cuadros y un json con el estado
// del ataque de cada uno; `t3510_lamina.py` arma las láminas. El héroe es invulnerable y se queda quieto: sirve para ver lo que se ve,
// no para medir la pelea (eso es t3500).
//   CHROMIUM=... URL="http://127.0.0.1:5248/?modo=b" node juego/herramientas/t3541_hjaldur_fotos.cjs [etiqueta] [escenas] [pc|movil]
//   escenas: aliento,hachazo,juraron,quiebre,quiebre3,aliento3,resbala,fase2,fase3 (por omisión todas). Láminas: DIR=/tmp/requiem-pruebas/b3d/jefe4/frames
//   ATAQUES=aliento,hachazo,juraron,quiebre,quiebre3,aliento3 FASES=resbala,fase2,fase3 python3 juego/herramientas/t3510_lamina.py <etiqueta> <salida>
const { entrar } = require('./comun_pruebas.cjs');
const fs = require('fs'), { execSync } = require('child_process');
(async () => {
  const etq = process.argv[2] || 'ahora', vista = process.argv[4] || 'pc';
  const DIR = `${process.env.DIR || '/tmp/requiem-pruebas/b3d/jefe4/frames'}/${etq}`;
  const todas = ['aliento', 'hachazo', 'juraron', 'quiebre', 'quiebre3', 'aliento3', 'resbala', 'fase2', 'fase3'];
  const escenas = (process.argv[3] || todas.join(',')).split(',').filter(Boolean);
  process.on('unhandledRejection', (e) => { console.log('FALLA', String(e).slice(0, 300)); process.exit(1); });
  const { b, p, errs } = await entrar(vista, 'berserker', 36);
  await p.evaluate(() => window.__ir('a4_hielo2')); await p.waitForTimeout(6000);
  // fuera todo menos Hjaldur; el héroe invulnerable
  const ok = await p.evaluate(async () => {
    const j = window.__juego(), h = j.heroe; window.__sinLluvia = true; window.__sinAmbiente = true;
    const m = j.monstruos.find((x) => x.def.id === 'rey_escarcha'); if (!m) return false;
    j.monstruos = [m]; window.__m = m; h.vida = h.vidaMax = 1e7; h.mana = h.c.manaMax = 1e5; (h.d.thor ??= {}).descanso = 1e9; j.npcs && (j.npcs.length = 0);
    const ZO = await import('/src/mundo/zona.ts'); window.__ZO = ZO; return true;
  });
  if (!ok) { console.log('sin Hjaldur en a4_hielo2'); await b.close(); process.exit(1); }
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
      datos.push(await p.evaluate(([cx, cy]) => { const m = window.__m, e = m.kit, a = e && e.at; return { fase: e ? e.fase : -1, trans: e && e.trans ? +e.trans.t.toFixed(2) : null, at: a ? { id: a.def.id, f: a.fase, t: +a.t.toFixed(2), av: a.aviso } : null, vida: +(m.vida / m.vidaMax).toFixed(3), acc: m.acc, hijos: e ? e.hijos.length : 0, hielos: e && e.d.hielos ? e.d.hielos.length : 0, res: e && e.d.res ? +Math.hypot(e.d.res.vx, e.d.res.vy).toFixed(2) : 0, vul: e ? +e.vul.toFixed(2) : 0, manto: e && e.manto ? +e.manto.toFixed(2) : 0, hp: window.__aPant(window.__juego().heroe.x, window.__juego().heroe.y), bp: window.__aPant(m.x, m.y), caja: [cx, cy] }; }, [caja ? caja.x : 0, caja ? caja.y : 0]));
    }
    fs.writeFileSync(`${d}/datos.json`, JSON.stringify(datos)); console.log(nombre, cuadros);
  };
  // forzar: el ataque `id` sale ya y los demás esperan; `fase` la de la pelea; `d` la distancia del héroe
  const forzar = ([id, fase, d]) => { const j = window.__juego(), m = window.__m, e = m.kit; if (!e) return; j.monstruos = [m]; window.__sitioFijo = true;
    m.vida = m.vidaMax * (fase === 0 ? 1 : fase === 1 ? 0.6 : 0.25); e.at = null; e.trans = null; e.fase = fase; e.tFase = 10; e.hijos.length = 0; e.humos.length = 0; e.hueco = 0; e.vul = 0; e.luz = fase >= 2 ? 0.55 : fase >= 1 ? 0.72 : 1; e.d.hielos = []; e.d.crece = fase >= 2; e.d.escarchaCd = 1e9;
    // en las fases 2 y 3 el salón ya tiene sus placas (lejos del héroe); en la 3 una vieja del aliento a un costado
    if (fase >= 1) { const h = j.heroe; for (const [dx, dy, r] of [[-5, 1, 2.8], [2, -6, 2.6], [5, 4, 2.4]]) { const x = h.x + dx, y = h.y + dy; if (window.__ZO.pasable(j.zona, x, y)) e.d.hielos.push({ k: 'disco', x, y, r, t: 1, dur: 1e9, rmax: 3.8 }); } }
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
    if (e === 'aliento') await esc('aliento', 'aliento', 0, 4.5, 60);
    if (e === 'aliento3') await esc('aliento3', 'aliento', 2, 4.5, 60);
    if (e === 'hachazo') await esc('hachazo', 'hachazo', 0, 2.2, 75);
    if (e === 'juraron') await esc('juraron', 'juraron', 0, 4, 50);
    if (e === 'quiebre') await esc('quiebre', 'quiebre', 1, 4.5, 125);
    if (e === 'quiebre3') await esc('quiebre3', 'quiebre', 2, 4.5, 125);
    if (e === 'resbala') {
      // el héroe camina sobre una placa y se para: sigue de largo (el rey quieto, sin atacar)
      await poner(5);
      await clip('resbala', 60, [() => { const j = window.__juego(), m = window.__m, e = m.kit, h = j.heroe; m.vida = m.vidaMax * 0.6; e.at = null; e.trans = null; e.fase = 1; e.tFase = 0; e.luz = 0.72; e.hueco = 99; for (const a of e.k.ataques) e.cd[a.id] = 1e9; e.d.escarchaCd = 1e9;
        const an = Math.atan2(h.y - m.y, h.x - m.x) + Math.PI / 2; e.d.hielos = [{ k: 'disco', x: h.x + Math.cos(an) * 2.2, y: h.y + Math.sin(an) * 2.2, r: 3.2, t: 1, dur: 1e9, rmax: 3.2 }];
        window.__mundo.caminarA(j, h.x + Math.cos(an) * 3.6, h.y + Math.sin(an) * 3.6); setTimeout(() => { h.camino = null; h.destino = null; }, 900); }, null]);
    }
    if (e === 'fase2') {
      await poner(5);
      await clip('fase2', 130, [() => { const m = window.__m, e = m.kit; m.vida = m.vidaMax * 0.6; e.fase = 0; e.luz = 1; e.at = null; e.hijos.length = 0; e.hueco = 0; e.d.hielos = []; for (const a of e.k.ataques) e.cd[a.id] = 1e9; e.tFase = 10; e.d.escarchaCd = 1e9; }, null]);
    }
    if (e === 'fase3') {
      await poner(5);
      await clip('fase3', 170, [() => { const m = window.__m, e = m.kit; m.vida = m.vidaMax * 0.3; e.fase = 1; e.luz = 0.72; e.at = null; e.hijos.length = 0; e.hueco = 0; for (const a of e.k.ataques) e.cd[a.id] = 1e9; e.tFase = 10; e.d.escarchaCd = 1e9; }, null]);
    }
  }
  try { execSync(`ls ${DIR}`); } catch { /* */ }
  console.log('errs', errs.filter((x) => !/404/.test(x)).slice(0, 5)); await b.close();
})();
