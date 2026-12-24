// El equipo nuevo mientras se pinta (rama dinamica-giro, 1 dic 2026). El héroe pelea con un zombi que no muere (que cambia de
// lado cada 5 s) y a ratos camina; se le pone un equipo (A), se espera a que el pintor termine, se le pone otro (B) y desde ese
// momento se anota cuadro a cuadro si el héroe que se dibuja lleva el equipo B (`__equipoVistoLog`, escena.ts).
// Mide: cuándo se ve por primera vez, cuándo el 90 % de lo que se ve ya es el nuevo (ventanas de 2 s), cuántas veces vuelve al
// viejo después de haberse visto el nuevo, y cuándo termina el pintor. Guarda capturas del héroe en momentos fijos.
// Uso: node juego/herramientas/t2401_equipo.cjs <etiqueta> [pc|movil] [clase]   (BANDERAS=__pintorEnBloque el antes)
// Salida: /tmp/requiem-pruebas/dinamica/giro/equipo_<etiqueta>_<vista>.json y equipo_<etiqueta>_<vista>/t###.jpg
const { entrar } = require('./comun_pruebas.cjs');
const fs = require('fs');
const ET = process.argv[2] || 'x', VISTA = process.argv[3] || 'pc', CLASE = process.argv[4] || 'templario';
const OUT = `/tmp/requiem-pruebas/dinamica/giro/equipo_${ET}_${VISTA}`;
const A = { cabeza: 'yelmo_centinela_dormido', torso: 'coraza_herrero_ciego', manos: 'brazales_escriba_guerra', pies: 'botas_jinete_sin_caballo', izq: 'cometa_cruzado_nino', arma: 'media_luna_guia' };
const B = { cabeza: 'corona_ascua_viva', torso: 'mortaja_ultimo_rey', manos: 'punos_verdugo_mayor', pies: 'pasos_sobre_brasa', izq: 'amanecer_santa_oria', arma: 'lapida' };
const FOTOS = [1, 3, 5, 8, 12, 20, 30, 45];
(async () => {
  process.on('unhandledRejection', (e) => { console.log('FALLA', String(e).slice(0, 300)); process.exit(1); });
  fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true });
  const { b, p, errs } = await entrar(VISTA, CLASE, 60);
  const poner = (cj) => p.evaluate((cj) => { const T = window.__T, j = window.__juego(), d = j.heroe.d; for (const [cas, id] of Object.entries(cj)) { const o = T.O.crearUnicoId(id, 90); if (o) d.equipo[cas] = o; } d.fue = 400; d.des = 300; d.ene = 300; d.vit = 300; window.__mundo.recalc(j); }, cj);
  await p.evaluate(() => { window.__ir('a2_dunas'); });
  await p.waitForTimeout(5000);
  // (un sitio abierto, lejos de las salidas y de todo objeto: que la foto sea del héroe y que caminando no se cambie de zona)
  await p.evaluate(() => { const j = window.__juego(), z = j.zona, h = j.heroe; window.__sinNumeros = true; j.monstruos = []; (h.d.thor ??= {}).descanso = 1e9; h.vida = h.vidaMax = 1e7;
    let mejor = null, md = 0;
    for (let y = 14; y < z.H - 14; y += 2) for (let x = 14; x < z.W - 14; x += 2) { let libre = true; for (let dy = -5; dy <= 5 && libre; dy++) for (let dx = -5; dx <= 5; dx++) if (z.bloq[(y + dy) * z.W + x + dx]) { libre = false; break; } if (!libre) continue;
      let d = 99; for (const o of z.objetos) d = Math.min(d, Math.hypot(o.cx - x, o.cy - y)); if (d > md) { md = d; mejor = [x, y]; } }
    if (mejor) { h.x = mejor[0] + 0.5; h.y = mejor[1] + 0.5; h.camino = null; } window.__sitio = [h.x, h.y]; });
  await p.waitForTimeout(1500);
  await poner(A);
  for (let i = 0; i < 240; i++) { await p.waitForTimeout(1000); if (i > 3 && (await p.evaluate(() => window.__T.P.progresoPintura)) >= 1) break; }
  console.log('A pintado');
  // la pelea: un zombi que no muere y no pega, que cambia de lado cada 5 s
  await p.evaluate(async () => { const j = window.__juego(), h = j.heroe, M = window.__mundo, D = await import('/src/datos/monstruos.ts'); const m = M.crearMonstruo(D.MONSTRUOS['zombi'], 5, h.x + 1.2, h.y, 0, 0); m.vida = m.vidaMax = 1e9; m.estado = 'dormido'; m.dano = [0, 0]; j.monstruos = [m]; window.__z = m; });
  const pelea = async (s) => { await p.evaluate((s) => { const j = window.__juego(), h = j.heroe, m = window.__z, M = window.__mundo; h.vida = h.vidaMax; m.vida = m.vidaMax; m.estado = 'dormido';
    if (Math.floor(s) % 5 === 0) { const a = (Math.floor(s / 5) * 2.4) % (Math.PI * 2); m.x = h.x + Math.cos(a) * 1.2; m.y = h.y + Math.sin(a) * 1.2; }
    if (Math.floor(s) % 9 === 7) { const a = s * 1.7; M.caminarA(j, window.__sitio[0] + Math.cos(a) * 3, window.__sitio[1] + Math.sin(a) * 3); }
    else if (h.acc !== 'atacar') M.usarHabilidad(j, 'ataque', m.x, m.y, m, false); }, s); };
  for (let s = 0; s < 4; s++) { await pelea(s); await p.waitForTimeout(1000); }
  const fA = await p.evaluate(() => window.__juego().firma);
  await p.evaluate(() => { window.__equipoVistoLog = []; window.__t0Equipo = performance.now() / 1000; });
  await poner(B);
  const t0 = Date.now(); let foto = 0, fin = null, empezo = false; const listos = [];
  // (los cuadros de antes de que el juego note el cambio de firma son del equipo A: fuera del registro)
  for (let i = 0; i < 100; i++) { if ((await p.evaluate(() => window.__juego().firma)) !== fA) break; await p.waitForTimeout(20); }
  await p.evaluate(() => { window.__equipoVistoLog = []; });
  while (true) {
    const s = (Date.now() - t0) / 1000;
    await pelea(s);
    if (foto < FOTOS.length && s >= FOTOS[foto]) { const r = await p.evaluate(() => { const h = window.__juego().heroe; return window.__aPant(h.x, h.y); }); await p.screenshot({ path: `${OUT}/t${String(FOTOS[foto]).padStart(3, '0')}.jpg`, type: 'jpeg', quality: 90, clip: { x: r[0] - 90, y: r[1] - 150, width: 180, height: 180 } }); foto++; }
    const pr = await p.evaluate(() => window.__T.P.progresoPintura);
    { const n = await p.evaluate(() => { const P = window.__T.P, f = window.__juego().firma; let n = 0; for (const a of ['quieto', 'caminar', 'correr', 'atacar', 'lanzar', 'herido', 'morir']) for (const d of ['s', 'so', 'o', 'no', 'n', 'ne', 'e', 'se']) if (P.cuadrosDeFirma(f, a, d)) n++; return n; }); if (n > listos.length) for (let i = listos.length; i < n; i++) listos.push(+s.toFixed(1)); }
    if (pr < 1) empezo = true;
    if (pr >= 1 && empezo && fin === null) fin = s;
    if ((fin !== null && s > fin + 3 && foto >= FOTOS.length) || s > 200) break;
    await p.waitForTimeout(250);
  }
  const r = await p.evaluate(() => ({ log: window.__equipoVistoLog, t0: window.__t0Equipo, puerta: window.__puertaEquipo ?? null, orden: (window.__ordenPintor || {}).lista ?? null }));
  const L = r.log.map(([t, n, acc, dir]) => [t - r.t0, n, acc, dir]);
  const primero = L.find((x) => x[1]); let vueltas = 0, viejoTrasNuevo = 0, ant = false; for (const x of L) { if (!x[1] && ant) vueltas++; if (!x[1] && L.some((y) => y[1] && y[0] < x[0])) viejoTrasNuevo++; ant = x[1]; }
  // ventanas de 2 s: desde cuándo el 90 % de lo que se ve es el nuevo y sigue así
  let t90 = null; for (let w = 0; w < 200; w += 0.5) { const e = L.filter((x) => x[0] >= w && x[0] < w + 2); if (!e.length) continue; const f = e.filter((x) => x[1]).length / e.length; if (f >= 0.9) { if (t90 === null) t90 = w; } else t90 = null; }
  const tramos = []; for (let w = 0; w < (fin ?? 60) + 2; w += 5) { const e = L.filter((x) => x[0] >= w && x[0] < w + 5); tramos.push(e.length ? Math.round((100 * e.filter((x) => x[1]).length) / e.length) : null); }
  const res = { vista: VISTA, clase: CLASE, primero: primero ? +primero[0].toFixed(2) : null, t90, fin, vueltas, viejoTrasNuevo, cuadros: L.length, puerta: r.puerta, tramos5s: tramos, listos: listos.slice(0, 12), trabajosAntesDelPrimero: primero ? listos.filter((t) => t <= primero[0] + 0.3).length : null, porAcc: {} };
  for (const acc of new Set(L.map((x) => x[2]))) { const e = L.filter((x) => x[2] === acc); const p1 = e.find((x) => x[1]); res.porAcc[acc] = { primero: p1 ? +p1[0].toFixed(1) : null, nuevo: Math.round((100 * e.filter((x) => x[1]).length) / e.length) }; }
  console.log(JSON.stringify({ ...res, orden: (r.orden || []).slice(0, 12) }));
  fs.writeFileSync(`/tmp/requiem-pruebas/dinamica/giro/equipo_${ET}_${VISTA}.json`, JSON.stringify({ ...res, orden: r.orden, log: L.filter((_, i) => i % 3 === 0) }));
  console.log('errs', errs.filter((e) => !/404/.test(e)).slice(0, 3)); await b.close();
})();
