// La dinámica del golpe en video (render/dinamica.ts): cuadro a cuadro con el reloj del juego (25 por segundo), en las Dunas.
// Uso: node t2301_dinamica.cjs <etiqueta> [heroe|golpes] [clase] [ids]
//   heroe: el héroe camina hacia un zombi dormido, le pega (caminar > atacar), queda quieto, vuelve a caminar y se para, en dos
//          rumbos; después le pegan cuatro zombis, uno por rumbo (norte, este, sur, oeste del mundo), un golpe común, uno pesado
//          y un crítico cada uno.
//   golpes: cada monstruo de `ids` (zombi,lobo_sombrio,verdugo...) quieto mirando al sur; el héroe le pega desde los cuatro
//          rumbos: común, pesado (un cuarto de su vida) y crítico.
// BANDERAS=__sinPuentes,__golpeParejo,__empujeViejo es lo de antes. Guarda en /tmp/requiem-pruebas/dinamica/golpe/<etiqueta>
// los cuadros, un mp4 y un json por clip (acción, cuadro, rumbo, si se vio un puente o la reacción, y la hora de cada golpe).
const { entrar } = require('./comun_pruebas.cjs');
const fs = require('fs'), { execSync } = require('child_process');
(async () => {
  const etiqueta = process.argv[2] || 'ahora', modo = process.argv[3] || 'heroe', clase = process.argv[4] || 'berserker';
  const ids = (process.argv[5] || 'zombi,lobo_sombrio,verdugo').split(',');
  const DIR = `/tmp/requiem-pruebas/dinamica/golpe/${etiqueta}`; fs.mkdirSync(DIR, { recursive: true });
  process.on('unhandledRejection', (e) => { console.log('FALLA', String(e).slice(0, 300)); process.exit(1); });
  const { b, p, errs } = await entrar('pc', clase, 30);
  await p.evaluate(() => window.__ir('a2_dunas')); await p.waitForTimeout(5000);
  await p.evaluate(() => { const j = window.__juego(), z = j.zona, h = j.heroe; window.__sinLluvia = true; window.__sinAmbiente = true; window.__sinAmbientePfx = true; window.__sinNumeros = true; let mejor = null, md = 0;
    for (let y = 18; y < z.H - 18; y += 2) for (let x = 18; x < z.W - 18; x += 2) { let libre = true; for (let dy = -7; dy <= 7 && libre; dy++) for (let dx = -7; dx <= 7; dx++) if (z.bloq[(y + dy) * z.W + x + dx]) { libre = false; break; } if (!libre) continue;
      let d = 99; for (const o of z.objetos) d = Math.min(d, Math.hypot(o.cx - x, o.cy - y)); if (d > md) { md = d; mejor = [x, y]; } }
    h.x = mejor[0] + 0.5; h.y = mejor[1] + 0.5; h.camino = null; window.__sitio = [h.x, h.y]; j.monstruos = j.monstruos.filter(() => false); j.npcs.length = 0; (h.d.thor ??= {}).descanso = 1e9; });
  await p.evaluate((bs) => { window.__anotarCuadros = true; for (const x of bs) window[x.split('=')[0]] = x.includes('=') ? +x.split('=')[1] : true; }, (process.env.BANDERAS || '').split(',').filter(Boolean));
  // calentamiento en tiempo real: que bajen los atlas de cada acción
  const pon = (id, dx, dy, dir) => p.evaluate(async ([id, dx, dy, dir]) => { const j = window.__juego(), h = j.heroe, M = window.__mundo, D = await import('/src/datos/monstruos.ts'); const df = D.MONSTRUOS[id] ?? Object.values(D.MONSTRUOS).find((x) => x.sprite === id); (h.d.jefesVistos ??= []).push(df.id);
    const m = M.crearMonstruo(df, 20, window.__sitio[0] + dx, window.__sitio[1] + dy, 0, 0); m.vida = m.vidaMax = 1e5; m.estado = 'dormido'; m.dir = dir; m.cd = 999; j.monstruos.push(m); return j.monstruos.length - 1; }, [id, dx, dy, dir]);
  const limpiar = () => p.evaluate(() => { const j = window.__juego(), h = j.heroe; h.x = window.__sitio[0]; h.y = window.__sitio[1]; h.camino = null; h.destino = null; h.acc = 'quieto'; h.t = 0; h.muerto = false; h.vida = h.vidaMax = 1e6; h.mana = h.c.manaMax = 1e5; h.recargas = {}; h.buffs = {}; h.dir = 'se'; h.sacud = undefined;
    j.patada = null; j.sacudida = 0; j.congela = 0; j.monstruos = j.monstruos.filter(() => false); j.jefe = null; j.suelo.length = 0; j.efectos.length = 0; j.proyectiles.length = 0; j.areas.length = 0; j.particulas.length = 0; j.numeros.length = 0; j.manchas.length = 0; });
  if (modo === 'heroe') { await limpiar(); await pon('zombi', 4, 0, 'o'); for (const [dx, dy] of [[3, 0], [0, 3], [-2, 2], [0, 0]]) { await p.evaluate(([dx, dy]) => { const j = window.__juego(); window.__mundo.caminarA(j, window.__sitio[0] + dx, window.__sitio[1] + dy); }, [dx, dy]); await p.waitForTimeout(900); }
    await p.evaluate(() => { const j = window.__juego(), m = j.monstruos[0]; window.__mundo.usarHabilidad(j, 'ataque', m.x, m.y, m, false); }); await p.waitForTimeout(1500); }
  else { for (const id of ids) { await limpiar(); await pon(id, 0, 2, 's'); await p.waitForTimeout(2500); } }
  await p.clock.install(); await p.clock.pauseAt(new Date(Date.now() + 500)); for (let i = 0; i < 40; i++) await p.clock.runFor(40);
  const clip = async (nombre, cuadros, guion, caja, quien) => {
    const d = `${DIR}/${nombre}`; fs.rmSync(d, { recursive: true, force: true }); fs.mkdirSync(d, { recursive: true });
    const datos = []; for (let i = 0; i < 20; i++) await p.clock.runFor(40);
    for (let i = 0; i < cuadros; i++) {
      const g = guion[i]; let ev = null; if (g) ev = await p.evaluate(g[0], g[1]);
      await p.clock.runFor(40);
      await p.screenshot({ path: `${d}/f${String(i).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 95, clip: caja });
      datos.push(await p.evaluate(([quien, ev]) => { const j = window.__juego(), h = j.heroe, e = quien === 'h' ? h : j.monstruos[0]; const q = (e) => e ? { x: +e.x.toFixed(3), y: +e.y.toFixed(3), acc: e.acc, t: +(e.t ?? 0).toFixed(3), dir: e.dir, p: window.__aPant(e.x, e.y).map(Math.round), muerto: !!e.muerto, v: e.visto ? [e.visto.acc, e.visto.i, e.visto.n, e.visto.pu ? 1 : 0, e.visto.re ? 1 : 0, e.visto.dp ?? null] : null } : null;
        return { s: q(e), ev, jt: +j.t.toFixed(3) }; }, [quien, ev]));
    }
    try { execSync(`ffmpeg -y -loglevel error -framerate 25 -i ${d}/f%04d.jpg -c:v libx264 -pix_fmt yuv420p -crf 16 ${DIR}/${nombre}.mp4`); } catch (e) { console.log('ffmpeg', String(e).slice(0, 200)); }
    fs.writeFileSync(`${DIR}/${nombre}.json`, JSON.stringify({ caja, datos })); console.log('clip', nombre, cuadros);
  };
  // un golpe a `quien` desde el rumbo (rx, ry) del mundo: común, pesado o crítico
  const golpe = (quien, rx, ry, tipo) => [([quien, rx, ry, tipo]) => { const j = window.__juego(), h = j.heroe, M = window.__mundo;
    const v = quien === 'h' ? h : j.monstruos[0]; const f = quien === 'h' ? j.monstruos.find((m) => Math.abs(m.x - h.x - rx * 2.6) < 0.01 && Math.abs(m.y - h.y - ry * 2.6) < 0.01) : h;
    if (quien !== 'h') { h.x = v.x + rx * 4.5; h.y = v.y + ry * 4.5; h.acc = 'quieto'; }
    const max = v.vidaMax, n = tipo === 'pesado' ? max * 0.26 : max * 0.13; v.vida = max;
    M.danar(j, v, { min: n, max: n, elem: 'fisico', fuente: f, deHeroe: quien !== 'h', sinFallo: true, critico: tipo === 'critico' ? 100 : 0 });
    if (quien !== 'h') { v.estado = 'dormido'; v.objetivo = null; v.dir = 's'; v.vida = max; } else { h.vida = h.vidaMax; }
    return { tipo, rx, ry }; }, [quien, rx, ry, tipo]];
  const RUMBOS = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  if (modo === 'heroe') {
    await limpiar();
    const g = {}; let f = 4;
    const zombi = (dx, dy) => [([dx, dy]) => { const j = window.__juego(), h = j.heroe; return (async () => { const M = window.__mundo, D = await import('/src/datos/monstruos.ts'); const m = M.crearMonstruo(D.MONSTRUOS['zombi'], 10, h.x + dx, h.y + dy, 0, 0); m.vida = m.vidaMax = 1e5; m.estado = 'dormido'; m.cd = 999; j.monstruos.length = 0; j.monstruos.push(m); return 'zombi'; })(); }, [dx, dy]];
    const atacar = [() => { const j = window.__juego(), h = j.heroe, m = j.monstruos[0]; h.correr = false; h.objetivo = m; return 'atacar'; }, null];
    const ir = (dx, dy) => [([dx, dy]) => { const j = window.__juego(), h = j.heroe; h.objetivo = null; h.correr = false; window.__mundo.caminarA(j, h.x + dx, h.y + dy); return 'ir'; }, [dx, dy]];
    // caminar > atacar > quieto > caminar > quieto, en dos rumbos (zombi al este y al sur)
    for (const [dx, dy] of [[4.2, 0.3], [0.3, 4.2]]) { g[f] = zombi(dx, dy); f += 2; g[f] = atacar; f += 40; g[f] = ir(-dx * 0.7, -dy * 0.7); f += 34; g[f] = ir(dy * 0.6, dx * 0.6); f += 30; }
    // los golpes: cuatro zombis alrededor (1 a 4), uno por rumbo
    g[f] = [async () => { const j = window.__juego(), h = j.heroe, M = window.__mundo, D = await import('/src/datos/monstruos.ts'); j.monstruos.length = 0; const m0 = M.crearMonstruo(D.MONSTRUOS['zombi'], 10, h.x + 9, h.y + 9, 0, 0); m0.estado = 'dormido'; j.monstruos.push(m0);
      for (const [rx, ry] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) { const m = M.crearMonstruo(D.MONSTRUOS['zombi'], 10, h.x + rx * 2.6, h.y + ry * 2.6, 0, 0); m.vida = m.vidaMax = 1e5; m.estado = 'dormido'; m.cd = 999; j.monstruos.push(m); } h.dir = 'se'; return 'corro'; }, null]; f += 6;
    for (const [rx, ry] of RUMBOS) for (const tipo of ['comun', 'pesado', 'critico']) { g[f] = golpe('h', rx, ry, tipo); f += 16; }
    await clip(`heroe_${clase}`, f + 6, g, { x: 640 - 200, y: 300 - 190, width: 400, height: 330 }, 'h');
  } else {
    for (const id of ids) {
      await limpiar(); await pon(id, 0, 2, 's');
      const g = {}; let f = 4;
      for (const [rx, ry] of RUMBOS) for (const tipo of ['comun', 'pesado', 'critico']) { g[f] = golpe('m', rx, ry, tipo); f += 16; }
      await p.evaluate(() => { const j = window.__juego(); window.__camaraEn = null; });
      await clip(`golpes_${id}`, f + 6, g, { x: 640 - 230, y: 300 - 200, width: 460, height: 360 }, 'm');
    }
  }
  console.log('errs', errs.filter((e) => !/404/.test(e)).slice(0, 3)); await b.close();
})();
