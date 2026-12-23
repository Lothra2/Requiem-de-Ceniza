// Lo que cuestan el piso vivo y la luz con forma (23 dic 2026): en cada zona camina al héroe en línea por lo libre y mide el JS por cuadro de los tramos 'piso' y 'luz' (medidor F3),
// lo que tarda cada trozo y cada lámpara en su hilo y cuántas veces faltó un trozo a la vista. Con y sin lo nuevo en la misma sesión.
// Uso: CHROMIUM=... node juego/herramientas/t4111_suelo_costo.cjs <zona,zona>   VISTA=movil|pc
const { entrar } = require('./comun_pruebas.cjs'); const VISTA = process.env.VISTA || 'movil';
(async () => { const { b, p, errs } = await entrar(VISTA, process.env.CLASE || 'templario', 30, process.env.URL || 'http://127.0.0.1:5190/?modo=b', "d.id = 'auditoria1';");
  await p.evaluate(() => { window.__sinGuardiaLuz = window.__cineSinGuardia = true; setInterval(() => { const j = window.__juego && window.__juego(); if (!j?.heroe) return; j.heroe.vida = j.heroe.vidaMax; j.heroe.muerto = false; j.monstruos = j.monstruos.filter((m) => m.dueno); }, 60); });
  for (const zid of (process.argv[2] || 'a1_cripta').split(',')) {
    const t0 = Date.now(); await p.evaluate((z) => window.__ir(z), zid); await p.waitForFunction((z) => window.__estado() === 'juego' && window.__juego().zona.id === z, zid, { timeout: 25000 }); const carga = Date.now() - t0; await p.waitForTimeout(700);
    const listo = await p.evaluate(() => window.__suelo()); const f = {};
    for (const [n, k] of [['nuevo', null], ['viejo', ['__sueloViejo', '__luzRedonda']]]) {
      await p.evaluate((k) => { delete window.__sueloViejo; delete window.__luzRedonda; if (k) for (const q of k) window[q] = true; }, k); await p.waitForTimeout(k ? 2500 : 800);
      f[n] = await p.evaluate(async () => { const R = window.__rendFases, j = window.__juego(), h = j.heroe, z = j.zona; R.ligero(true); await new Promise((r) => setTimeout(r, 300)); let falta = 0, cu = 0; const tr = {}; const ms = []; const libre = (x, y) => !z.bloq[(y | 0) * z.W + (x | 0)];
        const dirs = [[1, 0], [0, 1], [-1, 0], [0, -1]]; let d = 0, x0 = h.x, y0 = h.y; const fin = performance.now() + 5000; let ult = performance.now();
        while (performance.now() < fin) { await new Promise((r) => requestAnimationFrame(r)); const t = performance.now(), dt = Math.min(0.05, (t - ult) / 1000); ult = t; const q = 7 * dt; for (let i = 0; i < 4; i++) { const [a, c] = dirs[d]; if (libre(h.x + a * (q + 0.6), h.y + c * (q + 0.6))) { h.x += a * q; h.y += c * q; break; } d = (d + 1) % 4; } cu++; const s = window.__suelo(); if (s.faltan > 0) falta++; const g = R.leer(); if (g) for (const [k, v] of Object.entries(g)) (tr[k] ??= []).push(v); }
        const med = (a) => { const s = [...a].sort((x, y) => x - y); return +s[s.length >> 1].toFixed(2); }; const o = {}; for (const k in tr) o[k] = med(tr[k]); return { cuadros: cu, falta, tramos: o, llaves: Object.keys(R) }; });
    }
    console.log(zid, 'carga', carga + 'ms', JSON.stringify({ msTrozo: +listo.msMedio.toFixed(1), max: +listo.msMax.toFixed(1), n: listo.trozos }), 'lamparas', JSON.stringify(await p.evaluate(() => window.__lamparas())), '\n  nuevo', JSON.stringify(f.nuevo), '\n  viejo', JSON.stringify(f.viejo));
  }
  console.log('errores', [...new Set(errs)].filter((e) => !/404/.test(e)).slice(0, 3).map((e) => e.slice(0, 200))); await b.close(); })().catch((e) => { console.log('FALLO', e.message.slice(0, 400)); process.exit(1); });
