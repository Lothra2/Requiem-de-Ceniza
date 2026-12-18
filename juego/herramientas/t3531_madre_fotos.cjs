// La Madre Ciénaga con su kit (juego/jefe_madre.ts), cuadro a cuadro con el reloj del juego controlado (25 por segundo), en su sala de
// verdad (a3_templo2). Es t3521 (Khamer-Ul) con las escenas de la Madre. Una escena por ataque (lo fuerza: pone los demás en espera) y una por fase. Guarda los cuadros y un json con el estado
// del ataque de cada uno; `t3510_lamina.py` arma las láminas. El héroe es invulnerable y se queda quieto: sirve para ver lo que se ve,
// no para medir la pelea (eso es t3500).
//   CHROMIUM=... URL="http://127.0.0.1:5247/?modo=b" node juego/herramientas/t3531_madre_fotos.cjs [etiqueta] [escenas] [pc|movil]
//   escenas: tambor,tambor3,puesta,huevos,escupe,escupe3,nana,solo,fase2,fase3 (por omisión todas). Láminas: DIR=/tmp/requiem-pruebas/b3d/jefe3/frames
//   ATAQUES=puesta,escupe,escupe3,nana FASES=tambor,tambor3,huevos,solo,fase2,fase3 python3 juego/herramientas/t3510_lamina.py <etiqueta> <salida>
const { entrar } = require('./comun_pruebas.cjs');
const fs = require('fs'), { execSync } = require('child_process');
(async () => {
  const etq = process.argv[2] || 'ahora', vista = process.argv[4] || 'pc';
  const DIR = `${process.env.DIR || '/tmp/requiem-pruebas/b3d/jefe3/frames'}/${etq}`;
  const todas = ['tambor', 'tambor3', 'puesta', 'huevos', 'escupe', 'escupe3', 'nana', 'solo', 'fase2', 'fase3'];
  const escenas = (process.argv[3] || todas.join(',')).split(',').filter(Boolean);
  process.on('unhandledRejection', (e) => { console.log('FALLA', String(e).slice(0, 300)); process.exit(1); });
  const { b, p, errs } = await entrar(vista, 'berserker', 30);
  await p.evaluate(() => window.__ir('a3_templo2')); await p.waitForTimeout(6000);
  // fuera todo menos la Madre; el héroe invulnerable
  const ok = await p.evaluate(async () => {
    const j = window.__juego(), h = j.heroe; window.__sinLluvia = true; window.__sinAmbiente = true;
    const m = j.monstruos.find((x) => x.def.id === 'madre_cienaga'); if (!m) return false;
    j.monstruos = [m]; window.__m = m; h.vida = h.vidaMax = 1e7; h.mana = h.c.manaMax = 1e5; (h.d.thor ??= {}).descanso = 1e9; j.npcs && (j.npcs.length = 0);
    const ZO = await import('/src/mundo/zona.ts'); window.__ZO = ZO; return true;
  });
  if (!ok) { console.log('sin la Madre en a3_templo2'); await b.close(); process.exit(1); }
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
      datos.push(await p.evaluate(([cx, cy]) => { const m = window.__m, e = m.kit, a = e && e.at; return { fase: e ? e.fase : -1, trans: e && e.trans ? +e.trans.t.toFixed(2) : null, at: a ? { id: a.def.id, f: a.fase, t: +a.t.toFixed(2), av: a.aviso } : null, vida: +(m.vida / m.vidaMax).toFixed(3), acc: m.acc, hijos: e ? e.hijos.length : 0, huevos: e && e.d.huevos ? e.d.huevos.length : 0, solo: e && e.d.solo ? +e.d.solo.t.toFixed(2) : null, tiron: window.__juego().kitTiron ?? null, vul: e ? +e.vul.toFixed(2) : 0, manto: e && e.manto ? +e.manto.toFixed(2) : 0, hp: window.__aPant(window.__juego().heroe.x, window.__juego().heroe.y), bp: window.__aPant(m.x, m.y), caja: [cx, cy] }; }, [caja ? caja.x : 0, caja ? caja.y : 0]));
    }
    fs.writeFileSync(`${d}/datos.json`, JSON.stringify(datos)); console.log(nombre, cuadros);
  };
  // forzar: el ataque `id` sale ya y los demás esperan; `fase` la de la pelea; `d` la distancia del héroe
  const forzar = ([id, fase, d]) => { const j = window.__juego(), m = window.__m, e = m.kit; if (!e) return; j.monstruos = [m]; window.__sitioFijo = true;
    m.vida = m.vidaMax * (fase === 0 ? 1 : fase === 1 ? 0.6 : 0.25); e.at = null; e.trans = null; e.fase = fase; e.tFase = 10; e.hijos.length = 0; e.humos.length = 0; e.hueco = 0; e.vul = 0; e.luz = fase >= 2 ? 0.5 : fase >= 1 ? 0.7 : 1; e.pozoK = fase >= 1 ? 1 : 0; e.d.huevos = []; e.d.solo = undefined; e.d.soloCd = id === 'solo' ? 0.1 : 1e9;
    for (const a of e.k.ataques) e.cd[a.id] = a.id === id ? 0 : 1e9; };
  // (la nana tira del héroe: en la escena el héroe se deja llevar, quieto)
  const esc = async (nombre, id, fase, d, cuadros) => {
    await p.evaluate(() => { const m = window.__m; m.x = m.ox; m.y = m.oy; m.camino = null; }); // (ella en su sitio: el tambor de la sala la rodea)
    await poner(d);
    await p.evaluate(() => { const m = window.__m, j = window.__juego(); m.estado = 'perseguir'; m.objetivo = j.heroe; });
    for (let i = 0; i < 3; i++) await p.clock.runFor(40);
    await clip(nombre, cuadros, [forzar, [id, fase, d]]);
  };
  for (const e of escenas) {
    if (e === 'tambor') await esc('tambor', 'tambor', 0, 3.6, 90);
    if (e === 'tambor3') await esc('tambor3', 'tambor', 1, 1.4, 110);
    if (e === 'puesta') await esc('puesta', 'puesta', 1, 4, 60);
    if (e === 'huevos') await esc('huevos', 'puesta', 1, 4, 200);
    if (e === 'escupe') await esc('escupe', 'escupe', 0, 5, 60);
    if (e === 'escupe3') await esc('escupe3', 'escupe', 2, 5, 60);
    if (e === 'nana') await esc('nana', 'nana', 1, 5.5, 150);
    if (e === 'solo') await esc('solo', 'solo', 2, 6, 90);
    if (e === 'fase2') {
      await poner(5);
      await clip('fase2', 130, [() => { const m = window.__m, e = m.kit; m.vida = m.vidaMax * 0.6; e.fase = 0; e.pozoK = 0; e.luz = 1; e.at = null; e.hijos.length = 0; e.hueco = 0; for (const a of e.k.ataques) e.cd[a.id] = 1e9; e.tFase = 10; }, null]);
    }
    if (e === 'fase3') {
      await poner(5);
      await clip('fase3', 170, [() => { const m = window.__m, e = m.kit; m.vida = m.vidaMax * 0.3; e.fase = 1; e.pozoK = 1; e.luz = 0.7; e.at = null; e.hijos.length = 0; e.hueco = 0; for (const a of e.k.ataques) e.cd[a.id] = 1e9; e.tFase = 10; e.d.huevos = []; }, null]);
    }
  }
  try { execSync(`ls ${DIR}`); } catch { /* */ }
  console.log('errs', errs.filter((x) => !/404/.test(x)).slice(0, 5)); await b.close();
})();
