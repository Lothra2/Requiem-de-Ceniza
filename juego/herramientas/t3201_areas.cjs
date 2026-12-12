// Las áreas a su radio (11 dic 2026): lanza cada poder de área (nova, área, grito, maldición, bomba, aura, trampa) en campo abierto
// sin nadie alrededor, con el reloj controlado, y compara cada cuadro contra el de antes de lanzar (el héroe tapado). El ancho de lo
// que cambió en el piso, de lado a lado del centro, contra el radio de verdad (22,6 puntos por casilla a cada lado).
// Uso: node t3201_areas.cjs <etiqueta> <clase> [ids] [nivelHab]   ->  /tmp/requiem-pruebas/tamanos/<et>/<vista>/<clase>/areas/
// y python3 t3201_areas.py <etiqueta> [vista] [clases]
const { entrar } = require('./comun_pruebas.cjs');
const fs = require('fs');
(async () => {
  const et = process.argv[2] || 'ahora', clase = process.argv[3] || 'arcanista', soloIds = (process.argv[4] || '').split(',').filter(Boolean), nivelHab = +(process.argv[5] || 1);
  const vista = process.env.VISTA || 'pc';
  const { b, p, errs } = await entrar(vista, clase, 30, process.env.URL || 'http://127.0.0.1:5196/?modo=b');
  const D = `/tmp/requiem-pruebas/tamanos/${et}/${vista}/${clase}/areas`; fs.mkdirSync(D, { recursive: true });
  await p.evaluate(() => window.__ir('a2_dunas')); await p.waitForTimeout(4500);
  await p.evaluate(([b, o]) => { window.__conBlancos = b; window.__osoPrueba = o; }, [!!process.env.BLANCOS, !!process.env.OSO]);
  const ids = await p.evaluate(async ([soloIds, nivelHab]) => { const j = window.__juego(), z = j.zona, h = j.heroe; window.__sinLluvia = true; window.__sinAmbiente = true; window.__sinViento = true; window.__sinAmbientePfx = true; window.__sinNumeros = true; window.__sinBarras = true; (h.d.thor ??= {}).descanso = 1e9;
    let mejor = null, md = 0; for (const RR of [10, 7, 5]) { if (mejor) break; for (let y = 20; y < z.H - 20; y += 2) for (let x = 20; x < z.W - 20; x += 2) { let libre = true; for (let dy = -RR; dy <= RR && libre; dy++) for (let dx = -RR; dx <= RR; dx++) if (z.bloq[(y + dy) * z.W + x + dx]) { libre = false; break; } if (!libre) continue; let d = 99; for (const o of z.objetos) d = Math.min(d, Math.hypot(o.cx - x, o.cy - y)); if (d > md) { md = d; mejor = [x, y]; } } }
    window.__pos = { hx: mejor[0], hy: mejor[1] };
    const C = await import('/src/datos/clases.ts'); const out = [];
    for (const x of C.HABILIDADES) if (x.clase === h.d.clase) { h.d.habs[x.id] = nivelHab; if ((soloIds.length || (['nova', 'area', 'grito', 'maldicion', 'bomba', 'trampa'].includes(x.tipo) && (x.radio || x.explota))) && (!soloIds.length || soloIds.includes(x.id))) out.push(x.id); }
    return out; }, [soloIds, nivelHab]);
  await p.evaluate(() => { const j = window.__juego(); for (const k of ['sacudida', 'patada', 'congela']) Object.defineProperty(j, k, { get: () => (k === 'patada' ? null : 0), set() {}, configurable: true }); });
  const limpiar = () => p.evaluate(() => { const j = window.__juego(), h = j.heroe, P = window.__pos;
    j.monstruos = j.monstruos.filter(() => false); j.efectos.length = 0; j.proyectiles.length = 0; j.areas.length = 0; j.particulas.length = 0; j.numeros.length = 0; j.suelo.length = 0; j.torretas.length = 0; j.invocados && (j.invocados.length = 0);
    if (window.__limpiadores) for (const f of window.__limpiadores) try { f(); } catch {}
    h.x = P.hx; h.y = P.hy; h.camino = null; h.destino = null; h.vida = h.vidaMax = 1e6; h.mana = h.c.manaMax = 1e5; h.recargas = {}; h.acc = 'quieto'; h.furia = 100; h.frascos = 9; h.buffs = {}; h.dir = 's'; });
  // el blanco del poder: en el héroe si nace ahí, si no a 4 casillas hacia abajo a la derecha de la pantalla
  const prep = (id) => p.evaluate(async (id) => { const C = await import('/src/datos/clases.ts'); const hb = C.HABILIDADES.find((x) => x.id === id); const j = window.__juego(), h = j.heroe; h.recargas = {}; h.acc = 'quieto';
    const enH = hb.tipo === 'nova' || hb.tipo === 'grito' || hb.enHeroe; const gol = hb.tipo === 'golpe'; const tx = enH ? h.x : h.x + (gol ? 1.5 : 4), ty = enH ? h.y : h.y; window.__centro = [tx, ty];
    // BLANCOS=1: cuatro zombis vivos y tres cadáveres alrededor del centro (las maldiciones y lo que pide cadáveres pintan sobre ellos); OSO=1 en forma de oso
    if (window.__conBlancos) { const M = window.__mundo, Dm = await import('/src/datos/monstruos.ts'); window.__ms = [];
      for (const [dx, dy] of (gol ? [[0, 0], [1.1, 0.6], [0.8, -1.0], [1.6, -0.2]] : [[1.2, 0.3], [-0.9, 0.8], [0.4, -1.3], [-1.1, -0.7]])) { const m = M.crearMonstruo(Dm.MONSTRUOS['zombi'], 10, tx + dx, ty + dy, 0, 0); m.vida = m.vidaMax = 1e7; m.estado = 'dormido'; m.vel = 0; m.cd = 99; j.monstruos.push(m); window.__ms.push(m); }
      for (const [dx, dy] of [[0.2, 0.9], [-0.6, -0.2], [1.0, -0.8]]) { const c = M.crearMonstruo(Dm.MONSTRUOS['zombi'], 10, tx + dx, ty + dy, 0, 0); c.vida = 0; c.muerto = true; c.acc = 'morir'; c.t = 5; c.tMuerto = 5; j.monstruos.push(c); } }
    if (window.__osoPrueba) h.buffs.forma_oso = { t: 30, bonos: {}, hab: 'x' }; return hb.radio ?? hb.explota ?? (gol ? 1.6 : 0); }, id);
  const lanzar = async (id, puesto) => { const r = puesto ?? await prep(id); await p.evaluate(async (id) => { let s = 12345; Math.random = () => ((s = (s * 16807) % 2147483647) / 2147483647); const C = await import('/src/datos/clases.ts'); const hb = C.HABILIDADES.find((x) => x.id === id); const j = window.__juego(); const [tx, ty] = window.__centro;
    window.__mundo.usarHabilidad(j, id, tx, ty, window.__conBlancos && hb.tipo !== 'area' && window.__ms ? window.__ms[0] : null, false); }, id); return r; };
  await limpiar(); for (const id of ids) { await lanzar(id); await p.waitForTimeout(900); await limpiar(); }
  await p.waitForTimeout(5000);
  await p.clock.install(); await p.clock.pauseAt(new Date(Date.now() + 500)); for (let i = 0; i < 20; i++) await p.clock.runFor(40);
  const res = [];
  for (const id of ids) {
    await limpiar(); for (let i = 0; i < 10; i++) await p.clock.runFor(40);
    const radio0 = await prep(id); for (let i = 0; i < 6; i++) await p.clock.runFor(40);
    await p.screenshot({ path: `${D}/${id}_0.png` });
    const radio = await lanzar(id, radio0);
    const info = await p.evaluate(() => { const [x, y] = window.__centro, h = window.__juego().heroe; const a = window.__aPant(x, y), u = window.__aPant(x + 1, y - 1); return { c: a, heroe: window.__aPant(h.x, h.y), esc: (u[0] - a[0]) / 32 }; });
    const tomas = [];
    const TOM = process.env.LARGO ? [8, 16, 24, 34, 46, 60] : [3, 6, 10, 15, 22, 30]; for (let i = 1; i <= TOM[5]; i++) { await p.clock.runFor(40); if (TOM.includes(i)) { await p.screenshot({ path: `${D}/${id}_${i}.png` }); tomas.push(i); } }
    res.push({ id, radio, ...info, tomas }); console.log(id, 'radio', radio);
  }
  fs.writeFileSync(`${D}/datos.json`, JSON.stringify(res, null, 1));
  console.log('errores', errs.filter((e) => !/404/.test(e)).slice(0, 3)); await b.close();
})();
