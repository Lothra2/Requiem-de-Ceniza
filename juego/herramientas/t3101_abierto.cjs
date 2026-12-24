// Los poderes en campo abierto con y sin `__poderesEncima` (lo de antes), para ver que en lo abierto se ven igual.
// Uso: node t3101_abierto.cjs <clase> <ids,...> [b|actual]   (fotos en /tmp/requiem-pruebas/tapado_b/abierto/<clase>)
// Lámina: python3 t3101_lamina.py <clase,...>
const { entrar } = require('./comun_pruebas.cjs');
const fs = require('fs');
(async () => {
  const clase = process.argv[2] || 'arcanista', ids = (process.argv[3] || '').split(',').filter(Boolean), modo = process.argv[4] || 'b';
  const base = process.env.URL || 'http://127.0.0.1:5196/';
  const { b, p, errs } = await entrar('pc', clase, 30, base + '?modo=' + modo);
  const dir = `/tmp/requiem-pruebas/tapado_b/abierto/${clase}`; fs.mkdirSync(dir, { recursive: true });
  await p.evaluate(() => window.__ir('a2_dunas')); await p.waitForTimeout(4500);
  await p.evaluate(async () => { const j = window.__juego(), z = j.zona, h = j.heroe; window.__sinLluvia = true; window.__sinAmbiente = true; window.__sinViento = true; window.__sinAmbientePfx = true; window.__sinNumeros = true; (h.d.thor ??= {}).descanso = 1e9;
    let mejor = null, md = 0; for (let y = 20; y < z.H - 20; y += 2) for (let x = 20; x < z.W - 20; x += 2) { let libre = true; for (let dy = -6; dy <= 6 && libre; dy++) for (let dx = -6; dx <= 6; dx++) if (z.bloq[(y + dy) * z.W + x + dx]) { libre = false; break; } if (!libre) continue; let d = 99; for (const o of z.objetos) d = Math.min(d, Math.hypot(o.cx - x, o.cy - y)); if (d > md) { md = d; mejor = [x, y]; } }
    window.__pos = { hx: mejor[0] + 1.2, hy: mejor[1] + 0.6, mx: mejor[0] - 0.1, my: mejor[1] - 0.6 };
    const C = await import('/src/datos/clases.ts'); for (const x of C.HABILIDADES) if (x.clase === h.d.clase) h.d.habs[x.id] = 5; });
  await p.evaluate(() => { const j = window.__juego(); for (const k of ['sacudida', 'patada', 'congela']) Object.defineProperty(j, k, { get: () => (k === 'patada' ? null : 0), set() {}, configurable: true }); });
  const limpiar = () => p.evaluate(async () => { const j = window.__juego(), h = j.heroe, M = window.__mundo, D = await import('/src/datos/monstruos.ts'), P = window.__pos;
    j.monstruos = j.monstruos.filter(() => false); j.efectos.length = 0; j.proyectiles.length = 0; j.areas.length = 0; j.particulas.length = 0; j.numeros.length = 0; j.suelo.length = 0; j.torretas.length = 0; j.invocados && (j.invocados.length = 0);
    if (window.__limpiadores) for (const f of window.__limpiadores) try { f(); } catch {}
    h.x = P.hx; h.y = P.hy; h.camino = null; h.destino = null; h.vida = h.vidaMax = 1e6; h.mana = h.c.manaMax = 1e5; h.recargas = {}; h.acc = 'quieto'; h.furia = 100; h.frascos = 9; h.buffs = {}; h.dir = 'o';
    window.__ms = []; for (const [dx, dy] of [[0, 0], [-1.2, 0.6], [0.5, -1.3]]) { const m = M.crearMonstruo(D.MONSTRUOS['zombi'], 10, P.mx + dx, P.my + dy, 0, 0); m.vida = m.vidaMax = 1e7; m.estado = 'dormido'; m.dir = 's'; m.vel = 0; m.cd = 99; j.monstruos.push(m); window.__ms.push(m); } });
  await limpiar(); await p.waitForTimeout(1500);
  const c = await p.evaluate(() => window.__aPant(window.__pos.hx - 1.5, window.__pos.hy - 1)); const caja = { x: Math.max(0, Math.round(c[0]) - 170), y: Math.max(0, Math.round(c[1]) - 190), width: 340, height: 260 };
  for (const id of ids) for (const viejo of [true, false]) {
    await limpiar(); await p.waitForTimeout(500);
    // (el mismo azar en las dos: se fija Math.random antes de lanzar)
    await p.evaluate(([id, viejo]) => { let s = 12345; Math.random = () => ((s = (s * 16807) % 2147483647) / 2147483647); window.__poderesEncima = viejo; const j = window.__juego(), m = window.__ms[0]; window.__mundo.usarHabilidad(j, id, m.x, m.y, m, false); }, [id, viejo]);
    let n = 0; for (const ms of [300, 300, 400]) { await p.waitForTimeout(ms); await p.screenshot({ path: `${dir}/${viejo ? 'antes' : 'ahora'}_${id}_${n++}.png`, clip: caja }); }
    await p.waitForTimeout(800);
  }
  await p.evaluate(() => { window.__poderesEncima = false; });
  console.log(clase, 'listo', ids.join(','));
  if (errs.length) console.log('errores', errs.slice(0, 3)); await b.close(); })();
