// El templario con cinco armas (y con y sin escudo) en el modo B: espera a que el 3D lo pinte con cada una, lanza un golpe de poder
// (atacar) y un poder (lanzar) en cámara lenta y guarda cada cuadro. Sirve para ver que el arma de cada cuadro de atacar y lanzar es
// la que lleva (forma, tamaño, color, elemento) y que la de nivel alto luce más que la común.
// Uso: CHROMIUM=... URL=http://127.0.0.1:5197/?modo=b node t2951_templario_armas.cjs <etiqueta> [armas] [poderes]
// Salida /tmp/requiem-pruebas/poderes_b/<etiqueta>/armas. BANDERAS= el antes.
const { entrar } = require('./comun_pruebas.cjs');
const fs = require('fs');
const ARMAS = { espada: ['espada_corta', 1, 'normal', 1], maza: ['maza_abad', 25, 'magico', 1], lanza: ['lanza_obsidiana', 53, 'raro', 0], cetro: ['cetro_llama_santa', 48, 'unico', 1], martillo: ['martillo_juicio', 58, 'legendario', 1], mandoble: ['mandoble_eclipse', 53, 'legendario', 0] };
(async () => {
  const [et, lista, pod] = process.argv.slice(2);
  const armas = (lista || 'espada,maza,lanza,cetro,martillo,mandoble').split(','), poderes = (pod || 'golpe_sagrado,espadas_votivas').split(',');
  const D = `/tmp/requiem-pruebas/poderes_b/${et}/armas`; fs.mkdirSync(D, { recursive: true });
  const { b, p, errs } = await entrar('pc', 'templario', 60, process.env.URL || 'http://127.0.0.1:5197/?modo=b');
  await p.evaluate(() => window.__ir('a2_dunas')); await p.waitForTimeout(5000);
  await p.evaluate(() => { const j = window.__juego(), z = j.zona, h = j.heroe; window.__sinLluvia = true; window.__sinAmbientePfx = true; let mejor = null, md = 0;
    for (let y = 18; y < z.H - 18; y += 2) for (let x = 18; x < z.W - 18; x += 2) { let libre = true; for (let dy = -6; dy <= 6 && libre; dy++) for (let dx = -6; dx <= 6; dx++) if (z.bloq[(y + dy) * z.W + x + dx]) { libre = false; break; } if (!libre) continue;
      let lejos = true; for (const sa of z.salidas) if (Math.hypot(sa.cx - x, sa.cy - y) < 22) lejos = false; if (!lejos) continue;
      let d = 99; for (const o of z.objetos) d = Math.min(d, Math.hypot(o.cx - x, o.cy - y)); if (d > md) { md = d; mejor = [x, y]; } }
    h.x = mejor[0] + 0.5; h.y = mejor[1] + 0.5; window.__sitio = [h.x, h.y]; j.monstruos = []; j.npcs.length = 0; j.portal = null; z.objetos = z.objetos.filter((o) => Math.hypot(o.cx + 0.5 - h.x, o.cy + 0.5 - h.y) > 12); });
  if (process.env.BANDERAS) await p.evaluate((bs) => { for (const x of bs) window[x] = true; }, process.env.BANDERAS.split(',').filter(Boolean));
  const resumen = {};
  for (const a of armas) {
    const [base, nivel, rareza, escudo] = ARMAS[a];
    await p.evaluate(([base, nivel, rareza, escudo]) => { const T = window.__T, j = window.__juego(), d = j.heroe.d, B = T.D.BASES;
      const o = T.O.crearBase(B.find((x) => x.id === base), nivel); o.rareza = rareza; if (rareza === 'legendario') o.vivo = 'fuego'; d.equipo.arma = o;
      d.equipo.izq = escudo ? T.O.crearBase(B.find((x) => x.id === 'escudo_cometa') || B.find((x) => x.ranura === 'izq' && /escudo/.test(x.id)), 20) : null;
      window.__mundo.recalc(j); j.heroe.dir = 'se'; }, [base, nivel, rareza, escudo]);
    const t0 = Date.now(); let listo = false;
    const MAX = +(process.env.ESPERA || 420); for (let i = 0; i < MAX / 5 && !listo; i++) { await p.waitForTimeout(5000); const r = await Promise.race([p.evaluate(() => { const P = window.__T.P, j = window.__juego(); return { ok: !!j.firma && j.firma !== 'base' && !!P.cuadrosDeFirma(j.firma, 'atacar', 'se') && !!P.cuadrosDeFirma(j.firma, 'lanzar', 'se'), pr: P.progresoPintura, f: String(j.firma).slice(0, 30) }; }), new Promise((r) => setTimeout(() => r({ ok: false, pr: 'colgado' }), 20000))]); listo = r.ok; if (i % 6 === 0) console.log('  esperando', a, Math.round((Date.now() - t0) / 1000), JSON.stringify(r)); }
    const firma = await p.evaluate(() => window.__juego().firma);
    resumen[a] = { listo, s: Math.round((Date.now() - t0) / 1000), firma: String(firma).slice(0, 40) }; console.log(a, JSON.stringify(resumen[a]));
    for (const id of poderes) {
      await p.evaluate(async (id) => { const j = window.__juego(), h = j.heroe, M = window.__mundo, Dm = await import('/src/datos/monstruos.ts'), C = await import('/src/datos/clases.ts');
        for (const x of C.HABILIDADES) if (x.clase === 'templario') h.d.habs[x.id] = 5; h.x = window.__sitio[0]; h.y = window.__sitio[1]; h.camino = null; h.destino = null; h.acc = 'quieto'; h.t = 0; h.vida = h.vidaMax = 1e6; h.mana = h.c.manaMax = 1e5; h.recargas = {}; h.dir = 'se'; (h.d.thor ??= {}).descanso = 1e9;
        j.monstruos = []; j.invocados && (j.invocados.length = 0); j.efectos.length = 0; j.proyectiles.length = 0; j.areas.length = 0; j.particulas.length = 0; j.numeros.length = 0; for (const f of window.__limpiadores ?? []) f();
        const hb = C.HABILIDADES.find((x) => x.id === id), lejos = hb && hb.anim === 'lanzar';
        window.__ms = [[lejos ? 3.0 : 1.2, lejos ? -1.6 : -0.6], [lejos ? 3.6 : 1.7, -0.9]].map(([dx, dy]) => { const m = M.crearMonstruo(Dm.MONSTRUOS['zombi'], 10, h.x + dx, h.y + dy, 0, 0); m.vida = m.vidaMax = 1e5; m.estado = 'dormido'; j.monstruos.push(m); return m; }); }, id);
      await p.waitForTimeout(800);
      await p.evaluate((id) => { const j = window.__juego(), m = window.__ms[0]; window.__camaraLenta = 0.12; window.__t0 = j.t; window.__mundo.usarHabilidad(j, id, m.x, m.y, m, false); }, id);
      for (let i = 0; i < 18; i++) {
        await p.waitForFunction(([t]) => window.__juego().t - window.__t0 >= t, [0.035 * (i + 1)], { timeout: 20000, polling: 5 }).catch(() => {});
        await p.screenshot({ path: `${D}/${a}_${id}_${String(i).padStart(3, '0')}.png`, clip: { x: 640 - 130, y: 300 - 120, width: 260, height: 190 } });
      }
      await p.evaluate(() => { window.__camaraLenta = 1; });
    }
  }
  fs.writeFileSync(`${D}/resumen.json`, JSON.stringify(resumen));
  console.log('errores', errs.filter((e) => !/404/.test(e)).slice(0, 3));
  await b.close();
})();
