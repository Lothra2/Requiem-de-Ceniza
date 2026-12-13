// La Abadesa con su kit (juego/jefes.ts), cuadro a cuadro con el reloj del juego controlado (25 por segundo), en su sala de verdad
// (a1_pozo). Una escena por ataque (lo fuerza: pone los demás en espera) y una por fase. Guarda los cuadros y un json con el estado
// del ataque de cada uno; `t3510_lamina.py` arma las láminas. El héroe es invulnerable y se queda quieto: sirve para ver lo que se ve,
// no para medir la pelea (eso es t3500).
//   CHROMIUM=... URL=http://127.0.0.1:5188/ node juego/herramientas/t3510_abadesa_fotos.cjs [etiqueta] [escenas] [pc|movil]
//   escenas: rosario,incensario,llamada,canto,brasas,barrido,salto,manto,fase1,fase2,fase3 (por omisión todas); BANDERAS=__abadesaVieja el antes
const { entrar } = require('./comun_pruebas.cjs');
const fs = require('fs'), { execSync } = require('child_process');
(async () => {
  const etq = process.argv[2] || 'ahora', vista = process.argv[4] || 'pc';
  const DIR = `${process.env.DIR || '/tmp/requiem-pruebas/abadesa/frames'}/${etq}`;
  const todas = ['rosario', 'incensario', 'llamada', 'canto', 'brasas', 'barrido', 'salto', 'manto', 'sala', 'fase1', 'fase2', 'fase3'];
  const escenas = (process.argv[3] || todas.join(',')).split(',').filter(Boolean);
  process.on('unhandledRejection', (e) => { console.log('FALLA', String(e).slice(0, 300)); process.exit(1); });
  const { b, p, errs } = await entrar(vista, 'berserker', 13);
  await p.evaluate(() => window.__ir('a1_pozo')); await p.waitForTimeout(6000);
  // fuera todo menos la Abadesa; el héroe invulnerable
  const ok = await p.evaluate(async () => {
    const j = window.__juego(), h = j.heroe; window.__sinLluvia = true; window.__sinAmbiente = true;
    const m = j.monstruos.find((x) => x.def.id === 'abadesa'); if (!m) return false;
    j.monstruos = [m]; window.__m = m; h.vida = h.vidaMax = 1e7; h.mana = h.c.manaMax = 1e5; (h.d.thor ??= {}).descanso = 1e9; j.npcs && (j.npcs.length = 0);
    const ZO = await import('/src/mundo/zona.ts'); window.__ZO = ZO; return true;
  });
  if (!ok) { console.log('sin Abadesa en a1_pozo'); await b.close(); process.exit(1); }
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
      datos.push(await p.evaluate(([cx, cy]) => { const m = window.__m, e = m.kit, a = e && e.at; return { fase: e ? e.fase : -1, trans: e && e.trans ? +e.trans.t.toFixed(2) : null, at: a ? { id: a.def.id, f: a.fase, t: +a.t.toFixed(2), av: a.aviso } : null, vida: +(m.vida / m.vidaMax).toFixed(3), acc: m.acc, hijos: e ? e.hijos.length : 0, vul: e ? +e.vul.toFixed(2) : 0, manto: e && e.manto ? +e.manto.toFixed(2) : 0, hp: window.__aPant(window.__juego().heroe.x, window.__juego().heroe.y), bp: window.__aPant(m.x, m.y), caja: [cx, cy] }; }, [caja ? caja.x : 0, caja ? caja.y : 0]));
    }
    fs.writeFileSync(`${d}/datos.json`, JSON.stringify(datos)); console.log(nombre, cuadros);
  };
  // forzar: el ataque `id` sale ya y los demás esperan; `fase` la de la pelea; `d` la distancia del héroe
  const forzar = ([id, fase, d]) => { const j = window.__juego(), m = window.__m, e = m.kit; if (!e) return; j.monstruos = [m]; window.__sitioFijo = true;
    m.vida = m.vidaMax * (fase === 0 ? 1 : fase === 1 ? 0.6 : 0.25); e.at = null; e.trans = null; e.fase = fase; e.tFase = 10; e.hijos.length = 0; e.humos.length = 0; e.hueco = 0; e.vul = 0; e.brasa = fase >= 2; e.luz = fase >= 1 ? 0.5 : 1; e.pozoK = fase >= 1 ? 1 : 0;
    for (const a of e.k.ataques) e.cd[a.id] = a.id === id ? 0 : 1e9; e.techoCd = id === 'brasas' ? 0.2 : 1e9; };
  const esc = async (nombre, id, fase, d, cuadros) => {
    await poner(d);
    await p.evaluate(() => { const m = window.__m, j = window.__juego(); m.estado = 'perseguir'; m.objetivo = j.heroe; });
    for (let i = 0; i < 3; i++) await p.clock.runFor(40);
    await clip(nombre, cuadros, [forzar, [id, fase, d]]);
  };
  for (const e of escenas) {
    if (e === 'rosario') await esc('rosario', 'rosario', 0, 5.5, 75);
    if (e === 'incensario') await esc('incensario', 'incensario', 0, 2.2, 90);
    if (e === 'llamada') await esc('llamada', 'llamada', 0, 6, 50);
    if (e === 'canto') await esc('canto', 'canto', 1, 6, 150);
    if (e === 'brasas') await esc('brasas', 'brasas', 1, 5, 80);
    if (e === 'barrido') await esc('barrido', 'barrido', 2, 5.5, 100);
    if (e === 'salto') await esc('salto', 'salto', 2, 9, 80);
    if (e === 'manto') {
      // el daño de golpe: la Abadesa se envuelve en su manto de brasa y deja de recibir todo; lo ve quien le pega
      await poner(5); await clip('manto', 90, [() => { const j = window.__juego(), m = window.__m, e = m.kit; m.vida = m.vidaMax * 0.9; e.fase = 0; e.at = null; e.hueco = 99;
        let n = 0; const id = setInterval(() => { window.__mundo.danar(j, m, { min: m.vidaMax * 0.025, max: m.vidaMax * 0.025, elem: 'fisico', deHeroe: true, fuente: j.heroe, sinFallo: true }); if (++n > 7) clearInterval(id); }, 160); }, null]);
    }
    if (e === 'sala') {
      // las dos transiciones junto a un brasero de la sala: el cartel, el pozo, los braseros que se apagan con humo y la brasa que los enciende
      await p.evaluate(() => { const j = window.__juego(), m = window.__m, h = j.heroe, ZO = window.__ZO, e = m.kit; const pz = e.pozo; let b = null, bd = 1e9;
        for (const o of j.zona.objetos) if (/brasero|antorcha|candelabro|farol/.test(o.id) && !o.bloq0) { const d = Math.hypot(o.cx - pz[0], o.cy - pz[1]); if (d < 20 && d < bd && d > 3) { bd = d; b = o; } }
        if (!b) return; const lib = (r, a0) => { for (let a = a0; a < a0 + 6.3; a += 0.3) { const x = b.cx + 0.5 + Math.cos(a) * r, y = b.cy + 0.5 + Math.sin(a) * r; if (ZO.pasable(j.zona, x, y)) return [x, y]; } return null; };
        const q = lib(3, 0.7), q2 = lib(5.5, 3.8); if (q) { h.x = q[0]; h.y = q[1]; } if (q2) { m.x = q2[0]; m.y = q2[1]; } h.camino = null; });
      await clip('sala', 260, [() => { const m = window.__m, e = m.kit; m.vida = m.vidaMax * 0.6; e.fase = 0; e.pozoK = 0; e.luz = 1; e.brasa = false; e.apaga = false; e.at = null; e.hijos.length = 0; e.hueco = 0; for (const a of e.k.ataques) e.cd[a.id] = 1e9; e.tFase = 10;
        setTimeout(() => { m.vida = m.vidaMax * 0.3; e.tFase = 10; }, 4500); }, null]);
    }
    if (e === 'fase1') await esc('fase1', 'rosario', 0, 5, 140);
    if (e === 'fase2') {
      await poner(6);
      await clip('fase2', 190, [() => { const m = window.__m, e = m.kit; m.vida = m.vidaMax * 0.6; e.fase = 0; e.pozoK = 0; e.luz = 1; e.brasa = false; e.at = null; e.hijos.length = 0; e.hueco = 0; for (const a of e.k.ataques) e.cd[a.id] = a.cd0; e.tFase = 10; }, null]);
    }
    if (e === 'fase3') {
      await poner(6);
      await clip('fase3', 190, [() => { const m = window.__m, e = m.kit; m.vida = m.vidaMax * 0.3; e.fase = 1; e.pozoK = 1; e.luz = 0.5; e.brasa = false; e.at = null; e.hijos.length = 0; e.hueco = 0; for (const a of e.k.ataques) e.cd[a.id] = a.cd0; e.tFase = 10; }, null]);
    }
  }
  try { execSync(`ls ${DIR}`); } catch { /* */ }
  console.log('errs', errs.filter((x) => !/404/.test(x)).slice(0, 5)); await b.close();
})();
