// t2963: los poderes del templario, todos, en el modo B o en el actual (copia de t2950 con el escudo, las auras y
// la salida en /tmp/requiem-pruebas/templario/<etiqueta>/<modo>). Uso: URL=...?modo=b node t2963_templario.cjs <etiqueta> [ids]
// BANDERAS=__templarioViejo el antes. N= cuadros por poder (30).
// (de t2950) Poderes en el modo B (y en el actual): cada clase lanza sus poderes principales y las definitivas contra un grupo de zombis, y
// se graba cuadro a cuadro con el reloj del juego controlado (25 por segundo: el video sale a velocidad real aunque la máquina sea
// lenta). Anota por cuadro qué cuadro del héroe se ve (acción, índice), su t, el momento del golpe y lo que sale (proyectiles,
// efectos, áreas, dónde nace lo nuevo respecto de la mano del cuadro), y arma el mp4.
// Uso: CHROMIUM=... URL=http://127.0.0.1:5196/?modo=b node t2950_poderes_b.cjs <etiqueta> <clase> [ids]   (sin ids: los de la lista)
// BANDERAS=__x,__y (el antes), REAL=1 además graba a tiempo real con el grabador de Playwright. Salida /tmp/requiem-pruebas/poderes_b/<etiqueta>.
const { entrar } = require('./comun_pruebas.cjs');
const fs = require('fs'), { execSync } = require('child_process');
const LISTA = {
  berserker: ['ataque', 'hachazo_barrido', 'alarido', 'canto_invierno', 'rio_carmesi'],
  templario: ['ataque', 'juicio', 'martillo_bendito', 'sentencia_final', 'coro_sellos'],
  arcanista: ['ataque', 'bola_fuego', 'rayo_saltarin', 'orbe_glacial', 'combustion'],
  cazadora: ['ataque', 'flecha_multiple', 'flecha_fuego', 'lluvia_flechas'],
  nigromante: ['ataque', 'lanza_hueso', 'estallido_cadaver', 'lamento_osario'],
  monje: ['ataque', 'puno_rayo', 'ola_mantra', 'puno_dios'],
  druida: ['ataque', 'espinas', 'tormenta', 'furia_firmamento'],
  alquimista: ['ataque', 'frasco_fuego', 'bomba_ignea', 'frasco_peste'],
};
(async () => {
  const [et, ids0] = process.argv.slice(2), clase = 'templario', modo = /modo=b/.test(process.env.URL || '') ? 'b' : 'actual';
  const D = `/tmp/requiem-pruebas/templario/${et}/${modo}`; fs.rmSync(D, { recursive: true, force: true }); fs.mkdirSync(D, { recursive: true });
  process.on('unhandledRejection', (e) => { console.log('FALLA', String(e).slice(0, 300)); process.exit(1); });
  const { b, p, errs } = await entrar('pc', clase, 30, process.env.URL || 'http://127.0.0.1:5196/?modo=b');
  await p.evaluate(([l, t]) => { window.__ladoViejo = l; window.__todos = t; }, [process.env.LADO === '0', true]);
  await p.evaluate(() => window.__ir('a2_dunas')); await p.waitForTimeout(5000);
  const ids = await p.evaluate(async ([cl, pedidos]) => { const C = await import('/src/datos/clases.ts'); const hs = C.HABILIDADES.filter((x) => x.clase === cl && x.tipo !== 'pasiva' && x.tipo !== 'aura');
    if (pedidos) return pedidos.split(',');
    // los que existan de la lista y, si faltan, el primer proyectil, la primera nova o área y las definitivas que se lanzan
    return null; }, [clase, ids0 || null]) || await p.evaluate(async ([cl, lista]) => { const C = await import('/src/datos/clases.ts'); const hs = C.HABILIDADES.filter((x) => x.clase === cl && x.tipo !== 'pasiva' && x.tipo !== 'aura');
    if (window.__todos) return ['ataque', ...C.HABILIDADES.filter((x) => x.clase === cl && x.tipo !== 'pasiva' && !x.forma).map((x) => x.id)];
    const ok = lista.filter((id) => id === 'ataque' || hs.some((x) => x.id === id)); const mas = [hs.find((x) => x.tipo === 'proyectil'), hs.find((x) => x.tipo === 'nova' || x.tipo === 'area'), ...hs.filter((x) => x.definitiva && x.tipo !== 'buff')].filter(Boolean).map((x) => x.id);
    return [...new Set([...ok, ...mas])].slice(0, 7); }, [clase, LISTA[clase] || []]);
  console.log('poderes', ids.join(','));
  // (el Embate pide escudo: se pone solo mientras se pide el poder, así el héroe no cambia de equipo ni se repinta)
  await p.evaluate(() => { window.__usar = (j, id, m) => { const T = window.__T, d = j.heroe.d, iz = d.equipo.izq; if (id === 'golpe_escudo' && !iz) d.equipo.izq = T.O.crearBase(T.D.BASES.find((x) => x.ranura === 'izq'), 12); window.__mundo.usarHabilidad(j, id, m.x, m.y, m, false); d.equipo.izq = iz; }; });
  await p.evaluate(() => { const j = window.__juego(), z = j.zona, h = j.heroe; window.__sinLluvia = true; window.__sinAmbientePfx = true; let mejor = null, md = 0;
    for (let y = 18; y < z.H - 18; y += 2) for (let x = 18; x < z.W - 18; x += 2) { let libre = true; for (let dy = -7; dy <= 7 && libre; dy++) for (let dx = -7; dx <= 7; dx++) if (z.bloq[(y + dy) * z.W + x + dx]) { libre = false; break; } if (!libre) continue;
      let lejos = true; for (const sa of z.salidas) if (Math.hypot(sa.cx - x, sa.cy - y) < 22) lejos = false; if (!lejos) continue;
      let d = 99; for (const o of z.objetos) d = Math.min(d, Math.hypot(o.cx - x, o.cy - y)); if (d > md) { md = d; mejor = [x, y]; } }
    if (!mejor) mejor = [Math.floor(h.x), Math.floor(h.y)];
    h.x = mejor[0] + 0.5; h.y = mejor[1] + 0.5; h.camino = null; window.__sitio = [h.x, h.y]; j.monstruos = []; j.npcs.length = 0; j.portal = null;
    z.objetos = z.objetos.filter((o) => Math.hypot(o.cx + 0.5 - h.x, o.cy + 0.5 - h.y) > 13); });
  if (process.env.BANDERAS) await p.evaluate((bs) => { for (const x of bs) window[x.split('=')[0]] = x.includes('=') ? +x.split('=')[1] : true; }, process.env.BANDERAS.split(',').filter(Boolean));
  const preparar = (id) => p.evaluate(async (id) => { const j = window.__juego(), h = j.heroe, M = window.__mundo, Dm = await import('/src/datos/monstruos.ts'), C = await import('/src/datos/clases.ts');
    for (const x of C.HABILIDADES) if (x.clase === h.d.clase) h.d.habs[x.id] = 5;
    h.x = window.__sitio[0]; h.y = window.__sitio[1]; h.camino = null; h.destino = null; h.objetivo = null; h.acc = 'quieto'; h.t = 0; h.muerto = false; h.vida = h.vidaMax = 1e6; h.mana = h.c.manaMax = 1e5; h.recargas = {}; h.buffs = {}; h.dir = 'se';
    h.d.aura = null; h.escudoHueso = 0; h.tempestad = 0; h.huracan = 0; h.torbellino = 0; h.furia = 100; h.frascos = 9; h.salto = null; h.cargas = ['fuego', 'frio', 'rayo']; M.recalc(j); (h.d.thor ??= {}).descanso = 1e9;
    j.sacudida = 0; j.congela = 0; j.patada = null; j.monstruos = []; j.efectos.length = 0; j.proyectiles.length = 0; j.areas.length = 0; j.particulas.length = 0; j.numeros.length = 0; j.manchas.length = 0; j.suelo && (j.suelo.length = 0);
    if (j.cadenas) j.cadenas.length = 0; if (j.golpesPoder) j.golpesPoder.length = 0; window.__apagarSuelos?.(); for (const f of window.__limpiadores ?? []) f();
    const hb = C.HABILIDADES.find((x) => x.id === id), melee = id === 'ataque' || (hb && hb.tipo !== 'carga' && (hb.tipo === 'golpe' || hb.anim === 'atacar'));
    // (los zombis a la derecha del héroe en pantalla, un poco por delante: el héroe mira de tres cuartos y no lo tapan; LADO=0 los de antes)
    const pos = window.__ladoViejo ? (melee ? [[1.15, 0.2], [1.6, 1.0], [0.6, 1.3], [2.2, 0.6], [1.4, 1.8]] : [[3.6, 0.5], [4.3, 1.4], [3.0, 1.7], [4.6, 0.1], [3.8, 2.3]])
      : melee ? [[1.15, -1.15], [1.95, -0.95], [1.55, -1.95]] : [[3.6, -1.2], [4.3, -0.8], [4.0, -1.9], [4.8, -1.3]]; // (el héroe mira a 'se': de tres cuartos de frente)
    window.__ms = pos.map(([dx, dy]) => { const m = M.crearMonstruo(Dm.MONSTRUOS['zombi'], 10, h.x + dx, h.y + dy, 0, 0); m.vida = m.vidaMax = 1e5; m.estado = 'dormido'; m.x0 = m.x; m.y0 = m.y; j.monstruos.push(m); return m; });
    if (hb && (hb.tipo === 'invocar' || hb.efecto === 'cadaver')) for (let i = 0; i < 3; i++) { const c = M.crearMonstruo(Dm.MONSTRUOS['zombi'], 10, h.x + 2.4 + (i % 2) * 0.9, h.y - 0.6 + i * 0.7, 0, 0); c.vida = 0; c.muerto = true; c.estado = 'dormido'; c.acc = 'morir'; c.t = 5; c.tMuerto = 5; j.monstruos.push(c); } }, id);
  // calentamiento en tiempo real: que bajen los atlas de lanzar y atacar y de cada efecto antes de congelar el reloj
  for (const id of ids) { await preparar(id); await p.evaluate((id) => { const j = window.__juego(), m = window.__ms[0]; window.__usar(j, id, m); }, id); await p.waitForTimeout(1600); }
  // (modo B: que las poses nuevas de atacar y lanzar del héroe de salida estén pintadas antes de congelar el reloj, render/poses_b.ts)
  await p.evaluate(() => { const j = window.__juego(), m = window.__ms?.[0]; if (m) { j.heroe.recargas = {}; window.__mundo.usarHabilidad(j, 'ataque', m.x, m.y, m, false); } });
  for (let i = 0; i < 80; i++) { const r = await p.evaluate(() => { const f = window.__posesB; if (!f || window.__posesViejas || window.__modoAnim !== 'b' || !window.__capaB?.poses?.[window.__juego().heroe.d.clase]) return null; const x = f(); return x.hechos.length && !x.cola && !x.ocupado ? x.hechos.length : x.hechos.length ? -x.hechos.length : 0; }); if (r === null || r > 0) { if (r) console.log('poses pintadas', r); break; } if (i % 6 === 0) console.log('  esperando poses', r); await p.waitForTimeout(4000); }
  await p.evaluate(() => { window.__anotarCuadros = true; }); await p.clock.install(); await p.clock.pauseAt(new Date(Date.now() + 5000)); for (let i = 0; i < 20; i++) await p.clock.runFor(40);
  const caja = { x: 640 - 260, y: 300 - 200, width: 520, height: 400 }, N = +(process.env.N || 30), todos = {};
  for (const id of ids) {
    await preparar(id); for (let i = 0; i < 15; i++) await p.clock.runFor(40);
    const datos = [];
    for (let i = 0; i < N; i++) {
      if (i === 3) await p.evaluate((id) => { const j = window.__juego(), m = window.__ms[0]; window.__nuevos = { p: j.proyectiles.length, e: j.efectos.length, a: j.areas.length }; window.__usar(j, id, m); }, id);
      await p.clock.runFor(40);
      // (los zombis quietos en su sitio: si se vienen encima tapan al héroe y no se ve nada)
      if (!process.env.SUELTOS) await p.evaluate(() => { for (const m of window.__ms ?? []) if (!m.muerto) { m.x = m.x0; m.y = m.y0; m.camino = null; if (m.acc === 'caminar' || m.acc === 'correr' || m.acc === 'atacar') { m.acc = 'quieto'; m.t = 0; } } });
      await p.screenshot({ path: `${D}/${id}_${String(i).padStart(3, '0')}.png`, clip: caja });
      datos.push(await p.evaluate(() => { const j = window.__juego(), h = j.heroe, v = h.visto || {}, [hx, hy] = window.__aPant(h.x, h.y);
        const np = j.proyectiles.filter((x) => x.deHeroe && x.t < 0.05).map((x) => { const [a, b] = window.__aPant(x.x, x.y); return [Math.round(a - hx), Math.round(b - hy - (x.z ?? 0))]; });
        return { dir: h.dir, acc: h.acc, t: +(h.t ?? 0).toFixed(3), dur: +(h.dur ?? 0).toFixed(3), g: +(h.golpeEn ?? 0).toFixed(3), golpeo: !!h.golpeo, vi: v.acc, i: v.i, n: v.n, mano: window.__manoVista ?? null, np, ef: j.efectos.length, pr: j.proyectiles.length, cong: +(j.congela ?? 0).toFixed(3), sac: +(j.sacudida ?? 0).toFixed(2) }; }));
    }
    todos[id] = datos;
    fs.writeFileSync(`${D}/${id}_pos.json`, JSON.stringify(await p.evaluate((c) => { const j = window.__juego(), h = j.heroe, m = (window.__ms ?? [])[0], a = (e) => { const [x, y] = window.__aPant(e.x, e.y); return [x - c.x, y - c.y]; }; return { heroe: a(h), blanco: m ? a(m) : null }; }, caja)));
    try { execSync(`ffmpeg -y -loglevel error -framerate 25 -i ${D}/${id}_%03d.png -c:v libx264 -pix_fmt yuv420p -crf 18 ${D}/${id}.mp4`); } catch (e) { console.log('ffmpeg', String(e).slice(0, 160)); }
    const g = datos.findIndex((d, k) => k >= 3 && d.golpeo && d.acc !== 'quieto'); console.log(id, 'golpe en cuadro', g, 'visto', g >= 0 ? `${datos[g].vi} ${datos[g].i}/${datos[g].n}` : '-', 'nacen', JSON.stringify(datos.find((d) => d.np.length)?.np?.slice(0, 2) ?? []), 'mano', JSON.stringify(g >= 0 ? datos[g].mano : null));
  }
  fs.writeFileSync(`${D}/datos.json`, JSON.stringify({ caja, ids, todos }));
  // un video corrido con todos los poderes, a velocidad real
  const lst = ids.map((id) => `file '${D}/${id}.mp4'`).join('\n'); fs.writeFileSync(`${D}/lista.txt`, lst);
  try { execSync(`ffmpeg -y -loglevel error -f concat -safe 0 -i ${D}/lista.txt -c copy /tmp/requiem-pruebas/templario/${et}/${modo}.mp4`); } catch { /* nada */ }
  console.log('errores', errs.filter((e) => !/404/.test(e)).slice(0, 3));
  await b.close();
})();
