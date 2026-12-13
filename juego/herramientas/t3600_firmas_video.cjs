// Monstruos con firma y mods que se leen (13 dic 2026): graba cada firma y cada mod cuadro a cuadro (25 por segundo de juego, el
// reloj controlado) y arma las tiras. Uso: node t3600_firmas_video.cjs [escenas,...]  (sin nada, todas)
//   escenas: necro_come necro_corta penitente gargola sin_rostro sin_rostro_corta desollado desollado_corta guardia bandido
//            ardiente electrico teletransporta vengativo
//   VID=carpeta (por omisión /tmp/requiem-pruebas/firmas/vid), BANDERAS=__firmasViejas,... (el antes), CLASE=
const { entrar } = require('./comun_pruebas.cjs');
const fs = require('fs'), { execSync } = require('child_process');
const DIR = process.env.VID || '/tmp/requiem-pruebas/firmas/vid';
// cada escena: n cuadros, caja de captura y pasos { cuadro: 'código' } (el código ve F, j, h, M)
const ESC = {
  necro_come: { n: 150, caja: 'ancha', pasos: { 2: "F.cadaver('zombi', 5, 0.5); F.mon('necrofago', 9, 0.5, { vida: 0.5 });" } },
  necro_corta: { n: 150, caja: 'ancha', pasos: { 2: "F.cadaver('zombi', 5, 0.5); F.mon('necrofago', 9, 0.5, { vida: 0.5 });", 'espera:come:0': "F.golpe(__m, 3);" } },
  penitente: { n: 140, caja: 'chica', pasos: { 2: "F.mon('penitente', 4.5, 0.5, { vida: 0.36 });" } },
  gargola: { n: 170, caja: 'ancha', pasos: { 2: "F.mon('gargola', 7, 0.5, { estado: 'dormido' });", 14: "F.golpe(__m, 20);", 30: "F.golpe(__m, 20);", 44: "M.caminarA(j, window.__sitio[0] + 4, window.__sitio[1] + 0.5);" } },
  sin_rostro: { n: 140, caja: 'ancha', pasos: { 2: "h.buffs.escudo_de_prueba = { t: 60, bonos: { defensa_pct: 20 }, hab: 'x' }; F.mon('sin_rostro', 5, 1); __m.vel = 0;" } },
  sin_rostro_corta: { n: 140, caja: 'ancha', pasos: { 2: "h.buffs.escudo_de_prueba = { t: 60, bonos: { defensa_pct: 20 }, hab: 'x' }; F.mon('sin_rostro', 5, 1); __m.vel = 0;", 'espera:pulso:12': "F.golpe(__m, 3);" } },
  desollado: { n: 190, caja: 'ancha', pasos: { 2: "F.mon('desollado', 4, 0.5, { vida: 0.25 });" } },
  desollado_corta: { n: 190, caja: 'ancha', pasos: { 2: "F.mon('desollado', 4, 0.5, { vida: 0.25 });", 'espera:lame:14': "F.golpe(__m, 2);" } },
  guardia: { n: 230, caja: 'chica', pasos: { 2: "F.mon('guardia_corrupto', 3.5, 0.5, { vida: 1, vidaMax: 600 }); __m.vel = 0; __m.cd = 99;", 30: "F.golpe(__m, 14);", 46: "F.golpe(__m, 14);", 62: "F.golpe(__m, 14);", 90: "h.x = __m.x - 3; h.y = __m.y - 1; F.golpe(__m, 14);", 108: "F.golpe(__m, 14);", 130: "h.x = window.__sitio[0]; h.y = window.__sitio[1]; __m.fm.guardia.a = Math.atan2(h.y - __m.y, h.x - __m.x);", 140: "F.golpe(__m, 120);", 156: "F.golpe(__m, 120);", 172: "F.golpe(__m, 120);", 188: "F.golpe(__m, 120);" } },
  bandido: { n: 150, caja: 'ancha', pasos: { 2: "F.mon('zombi', 6, 0.5, { cal: 1, camp: 7, vidaMax: 200 }); F.mon('bandido', 5, -1.5, { camp: 7 }); F.mon('bandido', 7, 2.5, { camp: 7 }); F.mon('bandido', 8, -0.5, { camp: 7 });", 30: "F.golpe(j.monstruos[0], 1e5);" } },
  ardiente: { n: 90, caja: 'chica', pasos: { 2: "F.mon('zombi', 2.4, 0.5, { cal: 1, mods: ['ardiente'], vidaMax: 100 }); __m.cd = 99;", 20: "F.golpe(__m, 1e5);" } },
  electrico: { n: 130, caja: 'chica', pasos: { 2: "F.mon('zombi', 2, 0.3, { cal: 1, mods: ['electrico'], vidaMax: 400 }); __m.cd = 99;", 30: "F.golpe(__m, 6);", 60: "F.golpe(__m, 6);", 85: "F.golpe(__m, 6);" } },
  teletransporta: { n: 230, caja: 'ancha', pasos: { 2: "F.mon('zombi', 9, 0.5, { cal: 1, mods: ['teletransporta'], vidaMax: 400 }); __m.vel = 0.4;" } },
  vengativo: { n: 160, caja: 'ancha', pasos: { 2: "F.mon('zombi', 5, -0.5, { cal: 1, camp: 9, mods: ['vengativo'], vidaMax: 300 }); F.mon('zombi', 5.5, 1.5, { cal: 1, camp: 9, mods: ['vengativo'], vidaMax: 300 }); j.monstruos.forEach((m) => { m.cd = 99; });", 40: "j.monstruos.forEach((m) => { m.cd = 99; }); F.golpe(j.monstruos[0], 1e5);" } },
};
const CAJAS = { chica: { x: 640 - 230, y: 300 - 190, width: 460, height: 380 }, ancha: { x: 640 - 380, y: 300 - 210, width: 760, height: 420 } };
(async () => {
  const lista = (process.argv[2] || Object.keys(ESC).join(',')).split(',').filter(Boolean);
  process.on('unhandledRejection', (e) => { console.log('FALLA', String(e).slice(0, 300)); process.exit(1); });
  const { b, p, errs } = await entrar('pc', process.env.CLASE || 'templario', 30);
  await p.evaluate(() => window.__ir('a1_paramo')); await p.waitForTimeout(5000);
  await p.evaluate(async () => {
    const j = window.__juego(), z = j.zona, h = j.heroe; window.__sinLluvia = true; window.__sinAmbiente = true; let mejor = null, md = 0;
    for (let y = 20; y < z.H - 20; y += 2) for (let x = 20; x < z.W - 20; x += 2) { let libre = true; for (let dy = -8; dy <= 8 && libre; dy++) for (let dx = -8; dx <= 8; dx++) if (z.bloq[(y + dy) * z.W + x + dx]) { libre = false; break; } if (!libre) continue;
      let d = 99; for (const o of z.objetos) d = Math.min(d, Math.hypot(o.cx - x, o.cy - y)); if (d > md) { md = d; mejor = [x, y]; } }
    if (!mejor) mejor = [Math.floor(h.x), Math.floor(h.y)];
    h.x = mejor[0] + 0.5; h.y = mejor[1] + 0.5; h.camino = null; window.__sitio = [h.x, h.y]; j.monstruos = []; j.npcs.length = 0;
    const M = window.__mundo, D = await import('/src/datos/monstruos.ts');
    window.__F = {
      mon(id, dx, dy, o = {}) { const m = M.crearMonstruo(D.MONSTRUOS[id], 8, h.x + dx, h.y + dy, o.cal || 0, 0); if (o.mods) m.mods = o.mods; if (o.camp != null) m.camp = o.camp; if (o.vidaMax) m.vida = m.vidaMax = o.vidaMax; if (o.vida) m.vida = m.vidaMax * o.vida; m.estado = o.estado || 'perseguir'; m.objetivo = h; m.alerta = 0; j.monstruos.push(m); window.__m = m; return m; },
      golpe(m, dmg) { M.danar(j, m, { min: dmg, max: dmg, elem: 'fisico', fuente: h, deHeroe: true, sinFallo: true, precision: undefined }); },
      cadaver(id, dx, dy) { const m = this.mon(id, dx, dy, { estado: 'dormido' }); this.golpe(m, 1e6); j.suelo.length = 0; return m; },
    };
  });
  await p.waitForTimeout(1500);
  // calentamiento en tiempo real: que carguen los atlas de cada cuerpo antes de congelar el reloj
  const ids = ['zombi', 'necrofago', 'penitente', 'gargola', 'sin_rostro', 'desollado', 'guardia_corrupto', 'bandido'];
  await p.evaluate(async (ids) => { const j = window.__juego(), h = j.heroe; h.vida = h.vidaMax = 1e6; h.mana = h.c.manaMax; ids.forEach((id, i) => { const m = window.__F.mon(id, 3 + (i % 4) * 2, -3 + Math.floor(i / 4) * 5, { estado: 'dormido' }); m.cd = 99; }); }, ids);
  await p.waitForTimeout(3500);
  await p.evaluate(() => { const j = window.__juego(); j.monstruos = []; });
  await p.evaluate((b) => { for (const x of b) window[x.split('=')[0]] = x.includes('=') ? +x.split('=')[1] : true; }, (process.env.BANDERAS || '').split(',').filter(Boolean));
  const limpiar = () => p.evaluate(() => { const j = window.__juego(), h = j.heroe; h.x = window.__sitio[0]; h.y = window.__sitio[1]; h.camino = null; h.destino = null; h.acc = 'quieto'; h.muerto = false; h.vida = h.vidaMax = 1e6; h.buffs = {}; h.costeMasT = 0; (h.d.thor ??= {}).descanso = 1e9; j.patada = null; j.sacudida = 0; j.congela = 0; j.monstruos = []; j.suelo.length = 0; j.efectos.length = 0; j.proyectiles.length = 0; j.areas.length = 0; j.fmAvisos = []; j.fmArcos = []; j.fmHeroe = null; });
  for (const nombre of lista) {
    const e = ESC[nombre]; if (!e) { console.log('no hay', nombre); continue; }
    await limpiar();
    const d = `${DIR}/${nombre}`; fs.rmSync(d, { recursive: true, force: true }); fs.mkdirSync(d, { recursive: true });
    for (let i = 0; i < 30; i++) await p.clock.runFor(40); // que la cámara llegue
    const datos = [], esperas = Object.entries(e.pasos).filter(([k]) => k.startsWith('espera:')), pend = new Set(esperas.map(([k]) => k));
    for (let i = 0; i < e.n; i++) {
      if (e.pasos[i]) await p.evaluate(async (c) => { const j = window.__juego(), h = j.heroe, M = window.__mundo, F = window.__F; await new (Object.getPrototypeOf(async function () {}).constructor)('F', 'j', 'h', 'M', 'window', 'return (async()=>{' + c + '})()')(F, j, h, M, window); }, e.pasos[i]);
      for (const k of [...pend]) { const [, fase, n] = k.split(':'); const ok = await p.evaluate(([fase]) => { const m = window.__m, fm = m && m.fm; if (!fm) return false; if (fase === 'come') return !!(fm.come && fm.come.fase === 'come' && fm.come.t > 0.5); return !!(fm.pulso && fase === 'pulso' ? fm.pulso.t > 0.3 : fm.huida && fm.huida.fase === fase && fm.huida.t > 0.3); }, [fase]); if (ok) { pend.delete(k); await p.evaluate(async (c) => { const j = window.__juego(), h = j.heroe, M = window.__mundo, F = window.__F; await new (Object.getPrototypeOf(async function () {}).constructor)('F', 'j', 'h', 'M', 'window', 'return (async()=>{' + c + '})()')(F, j, h, M, window); }, e.pasos[k]); } }
      await p.clock.runFor(40);
      await p.screenshot({ path: `${d}/f${String(i).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 92, clip: CAJAS[e.caja], timeout: 120000 });
      datos.push(await p.evaluate(() => { const j = window.__juego(), m = window.__m, fm = m && m.fm; return { t: +j.t.toFixed(2), x: m && +m.x.toFixed(2), y: m && +m.y.toFixed(2), acc: m && m.acc, estado: m && m.estado, vida: m && Math.round(m.vida), vidaMax: m && Math.round(m.vidaMax), esc: m && +(m.escala || 1).toFixed(3), dano: m && m.dano.map((x) => +x.toFixed(1)), vel: m && +m.vel.toFixed(2), fm: fm ? { estatua: fm.estatua, despierta: fm.despierta, come: fm.come && { fase: fm.come.fase, t: +fm.come.t.toFixed(2) }, frenesi: fm.frenesi && fm.frenesi.fase, pulso: fm.pulso && +fm.pulso.t.toFixed(2), huida: fm.huida && fm.huida.fase, tp: fm.tp && fm.tp.fase, fuerza: !!fm.fuerza, rota: fm.guardia && j.t < fm.guardia.rota, ang: fm.guardia && +fm.guardia.a.toFixed(2) } : null, buffs: Object.keys(j.heroe.buffs).length, vivos: j.monstruos.filter((q) => !q.muerto).length }; }));
    }
    try { execSync(`ffmpeg -y -loglevel error -framerate 25 -i ${d}/f%04d.jpg -c:v libx264 -pix_fmt yuv420p -crf 18 ${DIR}/${nombre}.mp4`); } catch (er) { console.log('ffmpeg', String(er).slice(0, 200)); }
    fs.writeFileSync(`${DIR}/${nombre}.json`, JSON.stringify({ datos })); console.log('escena', nombre, e.n, JSON.stringify(await p.evaluate(() => window.__firmas2 && window.__firmas2.cuenta)));
  }
  console.log('errs', errs.filter((x) => !/404/.test(x)).slice(0, 5)); await b.close();
})();
