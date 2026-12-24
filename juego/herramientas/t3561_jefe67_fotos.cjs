// La Campana que Ahoga (jefe_campana.ts) y Aun-Saar (jefe_aunsaar.ts) cuadro a cuadro con el reloj del juego controlado (25 por segundo),
// en su sala de verdad. Es t3551 (Ozmaren) con las escenas de estos dos. Una escena por ataque (lo fuerza: pone los demás en espera) y una
// por fase. Guarda los cuadros y un json con el estado del ataque de cada uno; `t3510_lamina.py` arma las láminas. El héroe es invulnerable
// y se queda quieto: sirve para ver lo que se ve, no para medir la pelea (eso es t3500). También mide lo que cuesta su dibujo por cuadro.
//   CHROMIUM=... URL="http://127.0.0.1:5251/?modo=b" node juego/herramientas/t3561_jefe67_fotos.cjs <campana|aun> [etiqueta] [escenas] [pc|movil]
//   escenas campana: ola,ola3,ancla,ancla3,ahogados,tanido,tanido3,aire,fase2,fase3,costo
//   escenas aun: halos,halos3,dedo,dedo3,manos,escalera,escalera3,trago,copa,fase2,fase3,costo
//   Láminas: DIR=/tmp/requiem-pruebas/b3d/jefe67/frames/<jefe> ATAQUES=... FASES=... python3 juego/herramientas/t3510_lamina.py <etiqueta> <salida>
const { entrar } = require('./comun_pruebas.cjs');
const fs = require('fs');
(async () => {
  const jefe = process.argv[2] || 'campana', etq = process.argv[3] || 'ahora', vista = process.argv[5] || 'pc';
  const C = jefe === 'aun'
    ? { zona: 'a7_trono', id: 'aun_saar', nivel: 62, todas: ['costo', 'fase2', 'halos', 'halos3', 'dedo', 'dedo3', 'manos', 'escalera', 'escalera3', 'trago', 'copa', 'fase3'] }
    : { zona: 'a6_catedral2', id: 'campana_ahoga', nivel: 53, todas: ['costo', 'fase2', 'ola', 'ola3', 'ancla', 'ancla3', 'ahogados', 'tanido', 'tanido3', 'aire', 'fase3'] };
  const DIR = `${process.env.DIR || '/tmp/requiem-pruebas/b3d/jefe67/frames/' + jefe}/${etq}`;
  const escenas = (process.argv[4] || C.todas.join(',')).split(',').filter(Boolean);
  process.on('unhandledRejection', (e) => { console.log('FALLA', String(e).slice(0, 300)); process.exit(1); });
  const { b, p, errs } = await entrar(vista, 'berserker', C.nivel);
  await p.evaluate((z) => window.__ir(z), C.zona); await p.waitForTimeout(6000);
  const ok = await p.evaluate(async (id) => {
    const j = window.__juego(), h = j.heroe; window.__sinLluvia = true; window.__sinAmbiente = true;
    const m = j.monstruos.find((x) => x.def.id === id); if (!m) return false;
    j.monstruos = [m]; window.__m = m; h.vida = h.vidaMax = 1e7; h.mana = h.c.manaMax = 1e5; (h.d.thor ??= {}).descanso = 1e9; j.npcs && (j.npcs.length = 0);
    const ZO = await import('/src/mundo/zona.ts'); window.__ZO = ZO; window.__CM = await import('/src/juego/jefe_campana.ts'); return true;
  }, C.id);
  if (!ok) { console.log('sin jefe en', C.zona); await b.close(); process.exit(1); }
  const poner = (d) => p.evaluate((d) => { const j = window.__juego(), h = j.heroe, m = window.__m, ZO = window.__ZO; let q = null;
    for (let r = d; r < d + 6 && !q; r += 0.5) for (let a = 0.4; a < 6.7 && !q; a += 0.25) { const x = m.x + Math.cos(a) * r, y = m.y + Math.sin(a) * r; if (ZO.pasable(j.zona, x, y) && ZO.lineaLibre(j.zona, x, y, m.x, m.y)) q = [x, y]; }
    if (q) { h.x = q[0]; h.y = q[1]; } h.camino = null; h.destino = null; h.acc = 'quieto'; h.muerto = false; h.vida = h.vidaMax; }, d);
  await poner(5); await p.evaluate(() => { const m = window.__m; m.estado = 'perseguir'; m.objetivo = window.__juego().heroe; }); await p.waitForTimeout(5000);
  await p.evaluate((bs) => { for (const x of bs) window[x.split('=')[0]] = x.includes('=') ? +x.split('=')[1] : true; }, (process.env.BANDERAS || '').split(',').filter(Boolean));
  // el costo del dibujo (ms de JS por cuadro, mediana), en tiempo real antes de congelar el reloj
  const costo = async () => {
    const r = await p.evaluate(async (jefe) => {
      const JM = await import('/src/render/jefes_mundo.ts'); const j = window.__juego(), m = window.__m, e = m.kit, h = j.heroe; window.__aireQuieto = true; window.__copaQuieta = true;
      const cv = document.createElement('canvas'); cv.width = 1280; cv.height = 720; const c = cv.getContext('2d');
      const aP = (x, y) => [640 + (x - m.x - (y - m.y)) * 16, 300 + (x - m.x + (y - m.y)) * 8];
      const medir = (n) => { const ts = []; for (let k = 0; k < n; k++) { const t0 = performance.now(); const it = JM.itemsJefes(c, j, aP, k / 30); for (const q of it) q.draw(); ts.push(performance.now() - t0); } ts.sort((a, b) => a - b); return +ts[Math.floor(ts.length / 2)].toFixed(2); };
      const fase = (f) => { m.vida = m.vidaMax * (f === 2 ? 0.25 : f === 1 ? 0.6 : 1); e.fase = f; e.trans = null; e.pozoK = f >= 1 ? 1 : 0; e.d.agua = f >= 1 ? 1 : 0; if (f >= 1 && !(e.d.bolsas || []).length && window.__CM) { /* las pone el paso del kit */ } e.d.nombre = f >= 2; e.d.copa = 0.7; e.d.saciado = 0; e.at = null; e.hueco = 0; };
      const hasta = async (id, f) => { for (let i = 0; i < 80; i++) { const a = e.at; if (a && a.def.id === id && a.fase === f) return true; await new Promise((r) => setTimeout(r, 40)); } return false; };
      const forzar = (id) => { for (const a of e.k.ataques) e.cd[a.id] = 1e9; window.__forzarAtaque = id; };
      const res = {};
      const L = jefe === 'aun' ? [['halos', 'accion', 2], ['dedo', 'aviso', 2], ['escalera', 'aviso', 2]] : [['ola', 'accion', 2], ['ancla', 'accion', 2], ['tanido', 'aviso', 2]];
      fase(2); await new Promise((r) => setTimeout(r, 600));
      for (const [id, f, fs] of L) { fase(fs); h.x = m.x + 3; h.y = m.y + 3; forzar(id); if (await hasta(id, f)) { await new Promise((r) => setTimeout(r, 300)); res[id] = medir(200); } }
      e.at = null; for (const a of e.k.ataques) e.cd[a.id] = 1e9; res.quieto = medir(300);
      window.__aireQuieto = false; window.__copaQuieta = false; return res;
    }, jefe);
    console.log(vista, jefe, 'ms de JS por cuadro (mediana):', JSON.stringify(r));
    fs.mkdirSync(DIR, { recursive: true }); fs.writeFileSync(`${DIR}/costo_${vista}.json`, JSON.stringify(r));
  };
  if (escenas.includes('costo')) await costo();
  await p.clock.install(); await p.clock.pauseAt(new Date(Date.now() + 500)); for (let i = 0; i < 40; i++) await p.clock.runFor(40);
  const caja = vista === 'pc' ? { x: 640 - 360, y: 300 - 250, width: 720, height: 500 } : undefined;
  const clip = async (nombre, cuadros, alInicio) => {
    const d = `${DIR}/${nombre}`; fs.rmSync(d, { recursive: true, force: true }); fs.mkdirSync(d, { recursive: true });
    for (let i = 0; i < 30; i++) await p.clock.runFor(40); await p.evaluate(alInicio[0], alInicio[1]);
    const datos = [];
    for (let i = 0; i < cuadros; i++) {
      await p.clock.runFor(40);
      await p.screenshot({ path: `${d}/f${String(i).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 90, ...(caja ? { clip: caja } : {}) });
      datos.push(await p.evaluate(() => { const m = window.__m, e = m.kit, a = e && e.at; return { fase: e ? e.fase : -1, trans: e && e.trans ? +e.trans.t.toFixed(2) : null, at: a ? { id: a.def.id, f: a.fase, t: +a.t.toFixed(2), av: a.aviso } : null, vida: +(m.vida / m.vidaMax).toFixed(3), acc: m.acc, hijos: e ? e.hijos.length : 0, aire: e && e.d.aire !== undefined ? +e.d.aire.toFixed(2) : 1, copa: e && e.d.copa !== undefined ? +e.d.copa.toFixed(2) : 0, vul: e ? +e.vul.toFixed(2) : 0, hp: window.__aPant(window.__juego().heroe.x, window.__juego().heroe.y), bp: window.__aPant(m.x, m.y) }; }));
    }
    fs.writeFileSync(`${d}/datos.json`, JSON.stringify(datos)); console.log(nombre, cuadros);
  };
  // forzar: el ataque `id` sale ya y los demás esperan; `fase` la de la pelea
  const forzar = ([id, fase, d]) => { const j = window.__juego(), m = window.__m, e = m.kit; if (!e) return; j.monstruos = [m]; window.__aireQuieto = true; window.__copaQuieta = id !== 'trago';
    // (él en su sitio y el héroe a `d`, recién ahora: en el segundo de espera él se le venía encima)
    { const h = j.heroe, ZO = window.__ZO; m.x = m.ox; m.y = m.oy; m.camino = null; let q = null; for (let r = d; r < d + 6 && !q; r += 0.5) for (let a = 0.4; a < 6.7 && !q; a += 0.25) { const x = m.x + Math.cos(a) * r, y = m.y + Math.sin(a) * r; if (ZO.pasable(j.zona, x, y) && ZO.lineaLibre(j.zona, x, y, m.x, m.y)) q = [x, y]; } if (q) { h.x = q[0]; h.y = q[1]; h.camino = null; h.destino = null; } }
    m.vida = m.vidaMax * (fase === 0 ? 1 : fase === 1 ? 0.6 : 0.25); e.at = null; e.trans = null; e.fase = fase; e.tFase = 10; e.hijos.length = 0; e.hueco = 0; e.vul = 0; e.luz = fase >= 2 ? 0.6 : fase >= 1 ? 0.76 : 1;
    e.d.agua = fase >= 1 ? 1 : 0; e.d.rajada = fase >= 2; e.d.nombre = fase >= 2; e.d.saciado = 0; e.d.copa = id === 'trago' ? 1 : 0.45;
    if (e.d.bolsas) for (const q of e.d.bolsas) { q.cerrada = 0; q.r = fase >= 2 ? 1.55 : 1.9; }
    if (id === 'tanido') { const h = j.heroe, q = e.d.bolsas && e.d.bolsas[0]; if (q) { h.x = q.x; h.y = q.y; } }
    window.__forzarAtaque = id; for (const a of e.k.ataques) e.cd[a.id] = a.id === id ? 0 : 1e9; };
  const esc = async (nombre, id, fase, d, cuadros) => {
    await p.evaluate(() => { const m = window.__m; m.x = m.ox; m.y = m.oy; m.camino = null; });
    await poner(d);
    await p.evaluate(() => { const m = window.__m, j = window.__juego(); m.estado = 'perseguir'; m.objetivo = j.heroe; });
    for (let i = 0; i < 3; i++) await p.clock.runFor(40);
    await clip(nombre, cuadros, [forzar, [id, fase, d]]);
  };
  // (la fase 2 va primero: en la Campana pone las campanas con aire, que necesitan las escenas de después)
  for (const e of escenas) {
    if (e === 'fase2') { await poner(5); await clip('fase2', 130, [() => { const m = window.__m, e = m.kit; window.__aireQuieto = true; m.vida = m.vidaMax * 0.6; e.fase = 0; e.luz = 1; e.at = null; e.hijos.length = 0; e.hueco = 0; e.d.agua = 0; e.d.bolsas = []; for (const a of e.k.ataques) e.cd[a.id] = 1e9; e.tFase = 10; }, null]); }
    if (e === 'fase3') { await poner(5); await clip('fase3', 140, [() => { const m = window.__m, e = m.kit; window.__aireQuieto = true; m.vida = m.vidaMax * 0.3; e.fase = 1; e.luz = 0.76; e.at = null; e.hijos.length = 0; e.hueco = 0; e.d.agua = 1; for (const a of e.k.ataques) e.cd[a.id] = 1e9; e.tFase = 10; }, null]); }
    // la Campana
    if (e === 'ola') await esc('ola', 'ola', 0, 5, 75);
    if (e === 'ola3') await esc('ola3', 'ola', 2, 5, 95);
    if (e === 'ancla') await esc('ancla', 'ancla', 0, 4.5, 90);
    if (e === 'ancla3') await esc('ancla3', 'ancla', 2, 4.5, 90);
    if (e === 'ahogados') await esc('ahogados', 'ahogados', 0, 4, 50);
    if (e === 'tanido') await esc('tanido', 'tanido', 1, 5, 130);
    if (e === 'tanido3') await esc('tanido3', 'tanido', 2, 5, 120);
    if (e === 'aire') {
      // el héroe quieto en el agua con medio aire: se acaba y se ahoga; después nada a una campana y se llena
      await poner(5);
      await clip('aire', 150, [() => { const j = window.__juego(), m = window.__m, e = m.kit, h = j.heroe, CM = window.__CM; window.__aireQuieto = false; m.vida = m.vidaMax * 0.6; e.at = null; e.trans = null; e.fase = 1; e.d.agua = 1; for (const a of e.k.ataques) e.cd[a.id] = 1e9; e.hueco = 99;
        for (let r = 3; r < 8; r += 0.5) for (let an = 0; an < 6.28; an += 0.3) { const x = m.x + Math.cos(an) * r, y = m.y + Math.sin(an) * r; if (window.__ZO.pasable(j.zona, x, y) && CM.enAgua(e, x, y) && !e.d.bolsas.some((b) => Math.hypot(b.x - x, b.y - y) < b.r + 1.5)) { h.x = x; h.y = y; e.d.aire = 0.35; setTimeout(() => { const b = e.d.bolsas[0]; window.__mundo.caminarA(j, b.x, b.y); }, 2600); return; } } }, null]);
    }
    // Aun-Saar
    if (e === 'halos') await esc('halos', 'halos', 0, 4.5, 90);
    if (e === 'halos3') await esc('halos3', 'halos', 2, 4.5, 90);
    if (e === 'dedo') await esc('dedo', 'dedo', 0, 4.5, 70);
    if (e === 'dedo3') await esc('dedo3', 'dedo', 2, 4.5, 75);
    if (e === 'manos') await esc('manos', 'manos', 0, 4, 50);
    if (e === 'escalera') await esc('escalera', 'escalera', 1, 5, 140);
    if (e === 'escalera3') await esc('escalera3', 'escalera', 2, 5, 140);
    if (e === 'trago') await esc('trago', 'trago', 1, 4.5, 110);
    if (e === 'copa') {
      // la copa que se llena con los golpes que recibe el héroe y se derrama cuando le pegas de rodillas
      await poner(3.5);
      await clip('copa', 150, [() => { const j = window.__juego(), m = window.__m, e = m.kit, h = j.heroe, M = window.__mundo; window.__copaQuieta = false; m.vida = m.vidaMax * 0.6; e.at = null; e.trans = null; e.fase = 1; e.d.copa = 0.1; for (const a of e.k.ataques) e.cd[a.id] = 1e9; e.hueco = 99;
        let n = 0; const iv = setInterval(() => { n++; if (n <= 6) M.danar(j, h, { min: h.vidaMax * 0.06, max: h.vidaMax * 0.06, elem: 'luz', fuente: m, sinFallo: true }); else if (n === 8) { e.vul = 3; e.vulK = 1.5; } else if (n > 8 && n < 18) M.danar(j, m, { min: m.vidaMax * 0.012, max: m.vidaMax * 0.012, elem: 'fisico', deHeroe: true, fuente: h, sinFallo: true }); else if (n >= 18) clearInterval(iv); }, 250); }, null]);
    }
  }
  console.log('errs', errs.filter((x) => !/404/.test(x)).slice(0, 5)); await b.close();
})();
