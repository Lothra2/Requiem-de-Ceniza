// El equipo nuevo sin parpadeo (revisión de Fable, tanda 3, 19 dic 2026). El héroe anda en círculo (cambia de rumbo) y pega a un zombi
// que no muere; se le pone un equipo A y se espera a que el pintor termine (o `ESPERA_A` s), y después se le cambia el equipo varias
// veces seguidas: B, a los 2,5 s C (antes de que B termine), a los 5 s otra vez B. Desde ahí se anota cada cuadro dibujado del héroe
// (`__estableLog`, render/equipo_estable.ts: de qué firma es lo que se ve y si es negro o vacío) durante `SEG` segundos.
// Mide: cambios de firma por segundo, idas y vueltas (A→B→A en menos de 1 s), cuadros negros o vacíos y cuadros de firma desconocida.
// Uso: node juego/herramientas/t3830_equipo_parpadeo.cjs <etiqueta> [pc|movil] [clase]   (BANDERAS=__equipoParpadeoViejo el antes)
// Salida: /tmp/requiem-pruebas/movil3/equipo_<etiqueta>_<vista>.json y equipo_<etiqueta>_<vista>/t##.png (recortes del héroe)
const { entrar } = require('./comun_pruebas.cjs');
const fs = require('fs');
const ET = process.argv[2] || 'x', VISTA = process.argv[3] || 'pc', CLASE = process.argv[4] || 'templario';
const SEG = +(process.env.SEG || 45), ESPERA_A = +(process.env.ESPERA_A || 240);
const DIRB = process.env.DIR || '/tmp/requiem-pruebas/movil3', OUT = `${DIRB}/equipo_${ET}_${VISTA}`;
const A = { cabeza: 'yelmo_centinela_dormido', torso: 'coraza_herrero_ciego', izq: 'cometa_cruzado_nino', arma: 'media_luna_guia' };
const B = { cabeza: 'corona_ascua_viva', torso: 'mortaja_ultimo_rey', izq: 'amanecer_santa_oria', arma: 'lapida' };
const C = { cabeza: 'yelmo_centinela_dormido', torso: 'mortaja_ultimo_rey', izq: 'cometa_cruzado_nino', arma: 'lapida' };
(async () => {
  process.on('unhandledRejection', (e) => { console.log('FALLA', String(e).slice(0, 300)); process.exit(1); });
  fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true });
  const { b, p, errs } = await entrar(VISTA, CLASE, 60);
  const poner = (cj) => p.evaluate((cj) => { const T = window.__T, j = window.__juego(), d = j.heroe.d; for (const [cas, id] of Object.entries(cj)) { const o = T.O.crearUnicoId(id, 90); if (o) d.equipo[cas] = o; } d.fue = 400; d.des = 300; d.ene = 300; d.vit = 300; window.__mundo.recalc(j); }, cj);
  await p.evaluate(() => { window.__ir('a2_dunas'); });
  await p.waitForTimeout(5000);
  await p.evaluate(() => { const j = window.__juego(), z = j.zona, h = j.heroe; window.__sinNumeros = true; j.monstruos = []; (h.d.thor ??= {}).descanso = 1e9; h.vida = h.vidaMax = 1e7;
    let mejor = null, md = 0;
    for (let y = 14; y < z.H - 14; y += 2) for (let x = 14; x < z.W - 14; x += 2) { let libre = true; for (let dy = -5; dy <= 5 && libre; dy++) for (let dx = -5; dx <= 5; dx++) if (z.bloq[(y + dy) * z.W + x + dx]) { libre = false; break; } if (!libre) continue;
      let d = 99; for (const o of z.objetos) d = Math.min(d, Math.hypot(o.cx - x, o.cy - y)); if (d > md) { md = d; mejor = [x, y]; } }
    if (mejor) { h.x = mejor[0] + 0.5; h.y = mejor[1] + 0.5; h.camino = null; } window.__sitio = [h.x, h.y]; });
  await p.waitForTimeout(1500);
  await poner(A);
  const t0A = Date.now();
  for (let i = 0; i < ESPERA_A; i++) { await p.waitForTimeout(1000); if (i > 3 && (await p.evaluate(() => window.__T.P.progresoPintura)) >= 1) break; }
  const aListo = await p.evaluate(() => window.__T.P.progresoPintura >= 1);
  console.log('A', aListo ? 'pintado' : 'a medias', Math.round((Date.now() - t0A) / 1000), 's');
  await p.evaluate(async () => { const j = window.__juego(), h = j.heroe, M = window.__mundo, D = await import('/src/datos/monstruos.ts'); const m = M.crearMonstruo(D.MONSTRUOS['zombi'], 5, h.x + 1.2, h.y, 0, 0); m.vida = m.vidaMax = 1e9; m.estado = 'dormido'; m.dano = [0, 0]; j.monstruos = [m]; window.__z = m; });
  // el héroe: 2 s anda a un punto del círculo (otro rumbo), 2 s pega al zombi (que cambia de lado), y así
  const mover = async (s) => { await p.evaluate((s) => { const j = window.__juego(), h = j.heroe, m = window.__z, M = window.__mundo; h.vida = h.vidaMax; m.vida = m.vidaMax; m.estado = 'dormido';
    const fase = Math.floor(s / 2) % 2, a = Math.floor(s / 2) * 2.1;
    if (fase === 0) M.caminarA(j, window.__sitio[0] + Math.cos(a) * 3.5, window.__sitio[1] + Math.sin(a) * 3.5);
    else { const b = a + 1.3; m.x = h.x + Math.cos(b) * 1.2; m.y = h.y + Math.sin(b) * 1.2; if (h.acc !== 'atacar') M.usarHabilidad(j, 'ataque', m.x, m.y, m, false); } }, s); };
  const firmaA = await p.evaluate(() => window.__juego().firma);
  await p.evaluate(() => { window.__estableLog = []; window.__t0Equipo = performance.now() / 1000; });
  const t0 = Date.now(); let paso = 0, foto = 0, tB2 = 0; const firmas = { A: firmaA };
  while (true) {
    const s = (Date.now() - t0) / 1000;
    if (paso === 0) { await poner(B); paso = 1; }
    if (paso === 1 && s >= 2.5) { firmas.B = await p.evaluate(() => window.__juego().firma); await poner(C); paso = 2; }
    if (paso === 2 && s >= 5) { firmas.C = await p.evaluate(() => window.__juego().firma); await poner(B); paso = 3; tB2 = await p.evaluate(() => performance.now() / 1000 - window.__t0Equipo); }
    await mover(s);
    if (s >= foto * 1.5 && foto < 30) { const r = await p.evaluate(() => { const h = window.__juego().heroe; return window.__aPant(h.x, h.y); }); const k = VISTA === 'movil' ? 1 : 1; await p.screenshot({ path: `${OUT}/t${String(foto).padStart(2, '0')}.png`, clip: { x: Math.max(0, r[0] - 70), y: Math.max(0, r[1] - 190), width: 140, height: 220 } }); foto++; }
    if (s > SEG) break;
    await p.waitForTimeout(200);
  }
  const r = await p.evaluate(() => ({ log: window.__estableLog, t0: window.__t0Equipo, est: window.__equipoEstable, prog: window.__T.P.progresoPintura, negro: window.__heroeNegro }));
  const L = r.log.map(([t, f, acc, dir, ng]) => [+(t - r.t0).toFixed(3), f, acc, dir, ng]);
  let cambios = 0, idas = 0, negros = 0, desconocidos = 0; const hist = [];
  for (let i = 0; i < L.length; i++) {
    if (L[i][4]) negros++;
    if (L[i][1] === '?') desconocidos++;
    if (i && L[i][1] !== L[i - 1][1]) { cambios++; hist.push([L[i][0], L[i - 1][1], L[i][1]]); }
  }
  for (let i = 2; i < hist.length; i++) if (hist[i][2] === hist[i - 1][1] && hist[i][0] - hist[i - 2][0] < 1) idas++;
  // (tanda 4) cuánto tardó en verse lo nuevo desde que se puso el último equipo (B a los 5 s)
  const iNuevo = L.findIndex((x) => x[1] === firmas.B && x[0] >= tB2), nuevoVisto = iNuevo < 0 ? null : +(L[iNuevo][0] - tB2).toFixed(1);
  const dur = L.length ? L[L.length - 1][0] - L[0][0] : 1;
  const nom = (f) => Object.entries(firmas).find(([, v]) => v === f)?.[0] ?? (f === 'base' ? 'diseño' : f === '?' ? '?' : 'otra');
  const res = { vista: VISTA, clase: CLASE, banderas: process.env.BANDERAS || '', aListo, nuevoVisto, cuadros: L.length, segundos: +dur.toFixed(1), cambios, cambiosPorSeg: +(cambios / dur).toFixed(2), idasYVueltas: idas, negros, desconocidos,
    porFirma: L.reduce((o, x) => { const n = nom(x[1]); o[n] = (o[n] ?? 0) + 1; return o; }, {}), est: r.est, progresoFinal: r.prog, heroeNegro: r.negro,
    primerosCambios: hist.slice(0, 40).map(([t, a, b]) => [t, nom(a), nom(b)]), errores: errs.slice(0, 5) };
  fs.writeFileSync(`${DIRB}/equipo_${ET}_${VISTA}.json`, JSON.stringify({ ...res, log: L.map((x) => [x[0], nom(x[1]), x[2], x[3], x[4]]) }));
  console.log(JSON.stringify(res, null, 1));
  await b.close();
})();
