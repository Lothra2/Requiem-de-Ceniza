// La dinámica del golpe (render/dinamica.ts), revisada sin mirar: falla si algo no se cumple.
//  1) con las banderas (`__sinPuentes`, `__golpeParejo`, `__empujeViejo`) no hay ni un puente ni una reacción;
//  2) sin ellas: al pararse el héroe hay paso que termina o vuelta en fase, y al arrancar el ciclo arranca en fase;
//  3) el golpe a un zombi lo inclina hacia el lado contrario a de donde viene (en x de pantalla), el pesado más que el común;
//  4) un jefe (el Verdugo) se inclina a lo sumo un punto y no trastabilla; el crítico deja al zombi herido 0,42 s;
//  5) el tiempo del golpe del héroe es el mismo con y sin (la reacción es solo de dibujo: no toca x ni y).
// Uso: node juego/herramientas/t2302_dinamica_chequeo.cjs [clase]
const { entrar } = require('./comun_pruebas.cjs');
(async () => {
  const clase = process.argv[2] || 'berserker'; const malos = [];
  process.on('unhandledRejection', (e) => { console.log('FALLA', String(e).slice(0, 300)); process.exit(1); });
  const { b, p, errs } = await entrar('pc', clase, 30);
  await p.evaluate(() => window.__ir('a2_dunas')); await p.waitForTimeout(4000);
  await p.evaluate(() => { const j = window.__juego(), z = j.zona, h = j.heroe; window.__sinAmbientePfx = true; let mejor = null, md = 0;
    for (let y = 18; y < z.H - 18; y += 2) for (let x = 18; x < z.W - 18; x += 2) { let libre = true; for (let dy = -7; dy <= 7 && libre; dy++) for (let dx = -7; dx <= 7; dx++) if (z.bloq[(y + dy) * z.W + x + dx]) { libre = false; break; } if (!libre) continue; let d = 99; for (const o of z.objetos) d = Math.min(d, Math.hypot(o.cx - x, o.cy - y)); if (d > md) { md = d; mejor = [x, y]; } }
    h.x = mejor[0] + 0.5; h.y = mejor[1] + 0.5; window.__sitio = [h.x, h.y]; j.monstruos = j.monstruos.filter(() => false); (h.d.thor ??= {}).descanso = 1e9; h.vida = h.vidaMax = 1e6; });
  const pasear = async () => { for (const [dx, dy] of [[-6, 0], [-3, 0], [0, 0], [3, 0], [0, 0], [-3, 0]]) { await p.evaluate(([dx, dy]) => { const j = window.__juego(), h = j.heroe; h.correr = false; window.__mundo.caminarA(j, window.__sitio[0] + dx, window.__sitio[1] + dy); }, [dx, dy]); await p.waitForTimeout(1500); } };
  const medidas = () => p.evaluate(() => JSON.parse(JSON.stringify(window.__dinamica)));
  const banderas = (on) => p.evaluate((on) => { for (const k of ['__sinPuentes', '__golpeParejo', '__empujeViejo']) window[k] = on; const d = window.__dinamica; d.medidasPuente.vistos = d.medidasPuente.fines = d.medidasPuente.arranques = d.medidasPuente.vueltas = 0; d.medidasPuente.porTipo = {}; d.medidasReaccion.vistas = 0; }, on);
  // 1) con banderas
  await banderas(true); await pasear();
  const zom = (id, dx, dy) => p.evaluate(async ([id, dx, dy]) => { const j = window.__juego(), h = j.heroe, M = window.__mundo, D = await import('/src/datos/monstruos.ts'); const df = D.MONSTRUOS[id]; (h.d.jefesVistos ??= []).push(df.id); j.monstruos = j.monstruos.filter(() => false); j.jefe = null; const m = M.crearMonstruo(df, 20, h.x + dx, h.y + dy, 0, 0); m.vida = m.vidaMax = 1e5; m.estado = 'dormido'; m.cd = 999; m.dir = 's'; m.vel = 0; j.monstruos.push(m); return [m.x, m.y]; }, [id, dx, dy]);
  // un golpe desde el oeste del mundo (de -x): empuja a +x, en pantalla hacia la derecha y abajo. Devuelve la inclinación más grande
  // que se vio (con signo) y dónde quedó el cuerpo
  const golpe = (frac, crit) => p.evaluate(async ([frac, crit]) => { const j = window.__juego(), h = j.heroe, m = j.monstruos[0], M = window.__mundo, R = window.__dinamica.medidasReaccion;
    h.x = m.x - 3; h.y = m.y; m.acc = 'quieto'; m.t = 0; m.estado = 'dormido'; m.objetivo = null; const x0 = m.x, y0 = m.y; R.ultima = null; let max = 0, baja = 0;
    M.danar(j, m, { min: m.vidaMax * frac, max: m.vidaMax * frac, elem: 'fisico', fuente: h, deHeroe: true, sinFallo: true, critico: crit ? 100 : 0 });
    m.estado = 'dormido'; m.objetivo = null; m.vida = m.vidaMax; const dur = m.acc === 'herido' ? m.dur : 0;
    for (let k = 0; k < 40; k++) { await new Promise((r) => requestAnimationFrame(r)); m.estado = 'dormido'; m.objetivo = null; const u = R.ultima; if (u && Math.abs(u.n) > Math.abs(max)) max = u.n; if (u) baja = Math.max(baja, u.baja); R.ultima = null; }
    return { max, baja, dur, mueve: Math.hypot(m.x - x0, m.y - y0) }; }, [frac, crit]);
  await zom('zombi', 0, 2); await p.waitForTimeout(1200);
  const g0 = await golpe(0.26, false), m1 = await medidas();
  if (m1.medidasPuente.vistos || m1.medidasReaccion.vistas || g0.max) malos.push(`con banderas hubo ${m1.medidasPuente.vistos} puentes y ${m1.medidasReaccion.vistas} reacciones`);
  // 2) sin banderas
  await banderas(false); await p.evaluate(() => { window.__juego().monstruos.length = 0; }); await pasear();
  const m2 = await medidas(); console.log('puentes', JSON.stringify(m2.medidasPuente));
  if (!(m2.medidasPuente.porTipo.fin || m2.medidasPuente.porTipo.vuelta)) malos.push('al pararse no hubo ni paso que termina ni vuelta en fase');
  if (!m2.medidasPuente.porTipo.fase) malos.push('al arrancar el ciclo no arrancó en fase');
  // 3) y 4)
  await zom('zombi', 0, 2); await p.waitForTimeout(1200);
  const gc = await golpe(0.05, false), gp = await golpe(0.26, false), gk = await golpe(0.05, true);
  console.log('zombi común', JSON.stringify(gc), 'pesado', JSON.stringify(gp), 'crítico', JSON.stringify(gk));
  if (!(gp.max > 0)) malos.push(`el pesado desde el oeste no inclina a la derecha (${gp.max})`);
  if (!(Math.abs(gp.max) >= Math.abs(gc.max))) malos.push('el pesado no inclina más que el común');
  if (Math.abs(gk.dur - 0.42) > 0.01) malos.push(`el crítico no deja al zombi trastabillando 0,42 s (${gk.dur})`);
  // (la reacción es solo de dibujo, no toca x ni y: lo que se mueve es la IA de siempre. Se compara el crítico con y sin banderas)
  await banderas(true); await zom('zombi', 0, 2); await p.waitForTimeout(800); const gkA = await golpe(0.05, true); await banderas(false);
  console.log('crítico con banderas', JSON.stringify(gkA));
  if (Math.abs(gkA.mueve - gk.mueve) > 0.35) malos.push(`el crítico mueve distinto con y sin banderas (${gkA.mueve} y ${gk.mueve})`);
  await zom('verdugo', 0, 3); await p.waitForTimeout(2500);
  const jp = await golpe(0.26, false), jk = await golpe(0.05, true);
  console.log('verdugo pesado', JSON.stringify(jp), 'crítico', JSON.stringify(jk));
  if (Math.abs(jp.max) > 1 || Math.abs(jk.max) > 1 || jp.baja || jk.baja) malos.push('el jefe se inclinó más de un punto');
  // (el Verdugo es jefe de zona: el herido de 0,3 s de siempre lo tiene, el trastabillar del crítico no)
  if (jk.dur > 0.31) malos.push('el jefe trastabilló con el crítico');
  // 5) el golpe del héroe sale igual: tiempo hasta el impacto con y sin
  const impacto = (on) => p.evaluate(async (on) => { for (const k of ['__sinPuentes', '__golpeParejo', '__empujeViejo']) window[k] = on; const j = window.__juego(), h = j.heroe, m = j.monstruos[0]; h.x = m.x - 1.2; h.y = m.y; h.acc = 'quieto'; h.recargas = {};
    window.__mundo.usarHabilidad(j, 'ataque', m.x, m.y, m, false); return [h.acc, +h.golpeEn.toFixed(3), +h.dur.toFixed(3)]; }, on);
  await zom('zombi', 0, 2); await p.waitForTimeout(800);
  const iA = await impacto(true); await p.waitForTimeout(1500); const iB = await impacto(false);
  console.log('golpe del héroe con banderas', JSON.stringify(iA), 'sin', JSON.stringify(iB));
  if (JSON.stringify(iA) !== JSON.stringify(iB)) malos.push('cambió el tiempo del golpe del héroe');
  console.log('errs', errs.filter((e) => !/404/.test(e)).slice(0, 3));
  console.log(malos.length ? 'MALOS\n - ' + malos.join('\n - ') : 'OK');
  await b.close(); process.exit(malos.length ? 1 : 0);
})();
