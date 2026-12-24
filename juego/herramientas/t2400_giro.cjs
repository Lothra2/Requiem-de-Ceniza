// El giro de los monstruos (rama dinamica-giro, 1 dic 2026): cada monstruo persigue al héroe invulnerable, que da vueltas a su
// alrededor y lo cruza por detrás (giros en diagonal, de 90° y de media vuelta). Reloj del juego controlado a 25 por segundo.
// Anota el rumbo en 16 con que se dibujó cada cuadro (`__dirVistos`, escena.ts) y cuenta los saltos entre un cuadro y el
// siguiente: de más de 22,5° (se saltó un rumbo), de 90° o más y de media vuelta. Guarda un recorte del monstruo por cuadro.
// Uso: node juego/herramientas/t2400_giro.cjs <etiqueta> [ids]   (BANDERAS=__giroSeco el antes; URL=, CHROMIUM=)
// Salida: /tmp/requiem-pruebas/dinamica/giro/<etiqueta>/<id>/f####.jpg y <etiqueta>.json
const { entrar } = require('./comun_pruebas.cjs');
const fs = require('fs');
const ET = process.argv[2] || 'x';
const IDS = (process.argv[3] || 'zombi,esqueleto,chacal,momia,hombre_cienaga,escarchado,diablillo,ahogado,angel_sediento,lobo_sombrio,arana_cueva,jefe_verdugo').split(',');
const OUT = `/tmp/requiem-pruebas/dinamica/giro/${ET}`;
(async () => {
  process.on('unhandledRejection', (e) => { console.log('FALLA', String(e).slice(0, 300)); process.exit(1); });
  fs.mkdirSync(OUT, { recursive: true });
  const { b, p, errs } = await entrar('pc', 'templario', 30);
  await p.evaluate(() => window.__ir('a2_dunas')); await p.waitForTimeout(5000);
  await p.evaluate(() => { const j = window.__juego(), z = j.zona, h = j.heroe; window.__sinLluvia = true; window.__sinAmbiente = true; window.__sinNumeros = true; window.__sinBarras = true; let mejor = null, md = 0;
    for (let y = 18; y < z.H - 18; y += 2) for (let x = 18; x < z.W - 18; x += 2) { let libre = true; for (let dy = -7; dy <= 7 && libre; dy++) for (let dx = -7; dx <= 7; dx++) if (z.bloq[(y + dy) * z.W + x + dx]) { libre = false; break; } if (!libre) continue;
      let d = 99; for (const o of z.objetos) d = Math.min(d, Math.hypot(o.cx - x, o.cy - y)); if (d > md) { md = d; mejor = [x, y]; } }
    if (!mejor) mejor = [Math.floor(h.x), Math.floor(h.y)];
    h.x = mejor[0] + 0.5; h.y = mejor[1] + 0.5; h.camino = null; window.__sitio = [h.x, h.y]; j.monstruos = []; j.npcs.length = 0; (h.d.thor ??= {}).descanso = 1e9; });
  // calentar los atlas de cada monstruo en tiempo real (si no, con el reloj quieto salen siluetas)
  for (const id of IDS) { await p.evaluate(async (id) => { const j = window.__juego(), h = j.heroe, M = window.__mundo, D = await import('/src/datos/monstruos.ts'); await import('/src/mundo/actos67.ts'); h.vida = h.vidaMax = 1e6; const df = D.MONSTRUOS[id] ?? Object.values(D.MONSTRUOS).find((x) => x.sprite === id); (h.d.jefesVistos ??= []).push(df.id); const m = M.crearMonstruo(df, 20, h.x + 3, h.y + 1, 0, 0); m.estado = 'perseguir'; m.objetivo = h; j.monstruos = [m]; }, id);
    for (const [dx, dy] of [[4, 0], [0, 4], [-4, 0], [0, -4]]) { await p.evaluate(([dx, dy]) => { const j = window.__juego(); window.__mundo.caminarA(j, window.__sitio[0] + dx, window.__sitio[1] + dy); }, [dx, dy]); await p.waitForTimeout(700); } }
  await p.clock.install(); await p.clock.pauseAt(new Date(Date.now() + 500)); for (let i = 0; i < 30; i++) await p.clock.runFor(40);
  // el guion del héroe: vuelta entera alrededor (a 4 casillas), cruzar por detrás, quieto, ir y volver
  const PUNTOS = [[4, 0], [3, 3], [0, 4], [-3, 3], [-4, 0], [-3, -3], [0, -4], [3, -3], [4, 0], [-4, 0], [0, 0], [0, 5], [0, -5], [5, 5], [-5, -5], [0, 0]];
  const res = {};
  for (const id of IDS) {
    const d = `${OUT}/${id}`; fs.rmSync(d, { recursive: true, force: true }); fs.mkdirSync(d, { recursive: true });
    await p.evaluate(async (id) => { const j = window.__juego(), h = j.heroe, M = window.__mundo, D = await import('/src/datos/monstruos.ts'); await import('/src/mundo/actos67.ts'); h.x = window.__sitio[0]; h.y = window.__sitio[1]; h.camino = null; h.destino = null; h.acc = 'quieto'; h.vida = h.vidaMax = 1e6;
      j.efectos.length = 0; j.particulas.length = 0; j.suelo.length = 0; j.proyectiles.length = 0; j.areas.length = 0;
      const df = D.MONSTRUOS[id] ?? Object.values(D.MONSTRUOS).find((x) => x.sprite === id); const m = M.crearMonstruo(df, 20, h.x + 5.5, h.y + 1, 0, 0); m.estado = 'perseguir'; m.objetivo = h; m.vida = m.vidaMax = 1e6; j.monstruos = [m]; window.__m = m; window.__dirVistos = new Map(); }, id);
    const datos = []; let pi = 0;
    const N = 25 * 22;
    for (let f = 0; f < N; f++) {
      if (f % 34 === 0 && pi < PUNTOS.length) { const [dx, dy] = PUNTOS[pi++]; await p.evaluate(([dx, dy]) => { const j = window.__juego(); j.heroe.vida = 1e6; window.__mundo.caminarA(j, window.__sitio[0] + dx, window.__sitio[1] + dy); }, [dx, dy]); }
      await p.clock.runFor(40);
      const q = await p.evaluate(() => { const m = window.__m, h = window.__juego().heroe; m.vida = 1e6; h.vida = 1e6; const k = window.__dirVistos.get(m.id); const [sx, sy] = window.__aPant(m.x, m.y); return { k: k ?? -1, dir: m.dir, acc: m.acc, x: +m.x.toFixed(3), y: +m.y.toFixed(3), sx: Math.round(sx), sy: Math.round(sy) }; });
      datos.push(q);
      if (process.env.FOTOS !== '0') await p.screenshot({ path: `${d}/f${String(f).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 85, clip: { x: q.sx - 80, y: q.sy - 130, width: 160, height: 160 } });
    }
    // saltos entre cuadros (en 16; un salto de 1 es 22,5°)
    let s2 = 0, s3 = 0, s4 = 0, s8 = 0, cambios = 0, max = 0;
    for (let i = 1; i < datos.length; i++) { const a = datos[i - 1].k, c = datos[i].k; if (a < 0 || c < 0) continue; const dd = Math.abs(((c - a + 24) % 16) - 8); if (dd) cambios++; if (dd >= 2) s2++; if (dd >= 3) s3++; if (dd >= 4) s4++; if (dd >= 8) s8++; max = Math.max(max, dd); }
    res[id] = { cuadros: datos.length, cambios, saltos2: s2, saltos67: s3, saltos90: s4, saltos180: s8, maxGrados: max * 22.5, datos };
    console.log(`${id.padEnd(16)} cambios ${String(cambios).padStart(3)}  >22,5° ${String(s2).padStart(3)}  >=67,5° ${String(s3).padStart(3)}  >=90° ${String(s4).padStart(3)}  180° ${String(s8).padStart(2)}  max ${max * 22.5}°`);
  }
  const tot = Object.values(res).reduce((a, r) => ({ c: a.c + r.cambios, s2: a.s2 + r.saltos2, s3: a.s3 + r.saltos67, s4: a.s4 + r.saltos90, s8: a.s8 + r.saltos180 }), { c: 0, s2: 0, s3: 0, s4: 0, s8: 0 });
  console.log('TOTAL', JSON.stringify(tot));
  fs.writeFileSync(`${OUT}.json`, JSON.stringify(res));
  console.log('errs', errs.filter((e) => !/404/.test(e)).slice(0, 3)); await b.close();
})();
