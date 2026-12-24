// El tamaño de los poderes contra lo que pegan (11 dic 2026). Lanza cada proyectil de una clase con el reloj controlado y, a medio
// vuelo, saca dos fotos del mismo cuadro: con lo lanzado y sin él (se sacan los proyectiles y se repinta). La diferencia es el dibujo
// del proyectil: el núcleo (lo que cambia fuerte) y el total (con su brillo y su cola). Guarda las fotos y un json con la caja de
// golpe en pantalla (el radio del proyectil más el de un zombi, la elipse en el piso) y la altura del héroe.
// Uso: node t3200_tamanos.cjs <etiqueta> <clase> [ids] [nivelHab]   (BANDERAS=__tamanoViejo el antes; VISTA=movil)
// Salida: /tmp/requiem-pruebas/tamanos/<etiqueta>/<clase>/   y   python3 t3200_tamanos.py <etiqueta> [clases]
const { entrar } = require('./comun_pruebas.cjs');
const fs = require('fs');
(async () => {
  const et = process.argv[2] || 'ahora', clase = process.argv[3] || 'arcanista', soloIds = (process.argv[4] || '').split(',').filter(Boolean), nivelHab = +(process.argv[5] || 1);
  const vista = process.env.VISTA || 'pc';
  const { b, p, errs } = await entrar(vista, clase, 30, process.env.URL || 'http://127.0.0.1:5196/?modo=b');
  const D = `/tmp/requiem-pruebas/tamanos/${et}/${vista}/${clase}`; fs.mkdirSync(D, { recursive: true });
  await p.evaluate(() => window.__ir('a2_dunas')); await p.waitForTimeout(4500);
  const ids = await p.evaluate(async ([soloIds, nivelHab]) => { const j = window.__juego(), z = j.zona, h = j.heroe; window.__sinLluvia = true; window.__sinAmbiente = true; window.__sinViento = true; window.__sinAmbientePfx = true; window.__sinNumeros = true; window.__sinBarras = true; (h.d.thor ??= {}).descanso = 1e9;
    let mejor = null, md = 0; for (const RR of [9, 7, 5]) { if (mejor) break; for (let y = 20; y < z.H - 20; y += 2) for (let x = 20; x < z.W - 20; x += 2) { let libre = true; for (let dy = -RR; dy <= RR && libre; dy++) for (let dx = -RR; dx <= RR; dx++) if (z.bloq[(y + dy) * z.W + x + dx]) { libre = false; break; } if (!libre) continue; let d = 99; for (const o of z.objetos) d = Math.min(d, Math.hypot(o.cx - x, o.cy - y)); if (d > md) { md = d; mejor = [x, y]; } } }
    // el blanco a 11 casillas hacia la derecha de la pantalla (x+, y-): lo lanzado cruza la pantalla de lado, lejos del héroe
    window.__pos = { hx: mejor[0] - 5, hy: mejor[1] + 5, mx: mejor[0] + 5, my: mejor[1] - 5 };
    const C = await import('/src/datos/clases.ts'); const out = [];
    for (const x of C.HABILIDADES) if (x.clase === h.d.clase) { h.d.habs[x.id] = nivelHab; if (x.tipo === 'proyectil' && (!soloIds.length || soloIds.includes(x.id))) out.push(x.id); }
    return out; }, [soloIds, nivelHab]);
  await p.evaluate(() => { const j = window.__juego(); for (const k of ['sacudida', 'patada', 'congela']) Object.defineProperty(j, k, { get: () => (k === 'patada' ? null : 0), set() {}, configurable: true }); });
  const limpiar = () => p.evaluate(async () => { const j = window.__juego(), h = j.heroe, M = window.__mundo, Dm = await import('/src/datos/monstruos.ts'), P = window.__pos;
    j.monstruos = j.monstruos.filter(() => false); j.efectos.length = 0; j.proyectiles.length = 0; j.areas.length = 0; j.particulas.length = 0; j.numeros.length = 0; j.suelo.length = 0; j.torretas.length = 0; j.invocados && (j.invocados.length = 0);
    if (window.__limpiadores) for (const f of window.__limpiadores) try { f(); } catch {}
    h.x = P.hx; h.y = P.hy; h.camino = null; h.destino = null; h.vida = h.vidaMax = 1e6; h.mana = h.c.manaMax = 1e5; h.recargas = {}; h.acc = 'quieto'; h.furia = 100; h.frascos = 9; h.buffs = {}; h.dir = 'e';
    window.__ms = []; const m = M.crearMonstruo(Dm.MONSTRUOS['zombi'], 10, P.mx, P.my, 0, 0); m.vida = m.vidaMax = 1e7; m.estado = 'dormido'; m.vel = 0; m.cd = 99; j.monstruos.push(m); window.__ms.push(m); });
  const lanzar = (id) => p.evaluate((id) => { let s = 12345; Math.random = () => ((s = (s * 16807) % 2147483647) / 2147483647); const j = window.__juego(), m = window.__ms[0]; j.heroe.recargas = {}; j.heroe.acc = 'quieto'; window.__mundo.usarHabilidad(j, id, m.x, m.y, m, false); }, id);
  // ensayo en tiempo real: que bajen atlas y paquetes de cada poder, y que el pintor termine al héroe
  console.log('poderes', ids.join(','));
  await limpiar(); for (const id of ids) { await lanzar(id); await p.waitForTimeout(700); await limpiar(); }
  console.log('ensayo listo');
  await p.waitForTimeout(6000);
  await p.clock.install(); await p.clock.pauseAt(new Date(Date.now() + 500)); for (let i = 0; i < 20; i++) await p.clock.runFor(40);
  const res = [];
  for (const id of ids) {
    await limpiar(); for (let i = 0; i < 6; i++) await p.clock.runFor(40);
    await lanzar(id);
    // a medio vuelo: el primer cuadro con lo lanzado a 2,5 casillas o más del héroe (lejos de su cuerpo), como mucho 1 s
    let info = null;
    for (let i = 0; i < 28 && !info; i++) { await p.clock.runFor(40);
      info = await p.evaluate(() => { const j = window.__juego(), h = j.heroe; const ps = j.proyectiles.filter((q) => q.deHeroe && Math.hypot(q.x - h.x, q.y - h.y) > 4.2 && Math.hypot(q.x - window.__ms[0].x, q.y - window.__ms[0].y) > 2.2); if (!ps.length) return null;
        const c = document.getElementById('juego'), r = c.getBoundingClientRect(); const k = r.width / c.width;
        const zm = (window.__vista && window.__vista().zm) || 1;
        // la caja de golpe: el radio del proyectil más el del zombi, una elipse en el piso; y la altura del héroe en pantalla
        const caja = (q) => { const R = q.radio + window.__ms[0].radio; const a = window.__aPant(q.x, q.y), bx = window.__aPant(q.x + R / Math.SQRT2, q.y - R / Math.SQRT2), by = window.__aPant(q.x + R / Math.SQRT2, q.y + R / Math.SQRT2); return { cx: a[0], cy: a[1], rx: Math.abs(bx[0] - a[0]), ry: Math.abs(by[1] - a[1]), R }; };
        const u = window.__aPant(h.x + 1, h.y - 1), o = window.__aPant(h.x, h.y); const esc = (u[0] - o[0]) / 32; // puntos de pantalla por punto del mundo
        return { n: j.proyectiles.length, esc, ps: ps.map((q) => ({ ...caja(q), z: q.z ?? 0 })), heroe: window.__aPant(h.x, h.y) }; }); }
    if (!info) { console.log(id, 'sin proyectil a medio vuelo'); res.push({ id, nada: true }); continue; }
    await p.screenshot({ path: `${D}/${id}_con.png` });
    // el mismo cuadro sin lo lanzado: se guardan, se sacan, se repinta sin avanzar el mundo (un cuadro de 0 s) y se devuelven
    await p.evaluate(() => { window.__proyOcultos = true; window.__camaraLenta = 0; });
    await p.clock.runFor(40);
    await p.screenshot({ path: `${D}/${id}_sin.png` });
    await p.evaluate(() => { window.__proyOcultos = false; window.__camaraLenta = 1; });
    res.push({ id, ...info }); console.log(id, 'n', info.n, 'medidos', info.ps.length);
  }
  fs.writeFileSync(`${D}/datos.json`, JSON.stringify(res, null, 1));
  console.log('errores', errs.filter((e) => !/404/.test(e)).slice(0, 3)); await b.close();
})();
