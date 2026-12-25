// (25 dic 2026) La vista que se abre delante de lo grande, en el PC y en el teléfono: con calma y frente a un hito o a un monumento que no entra, el mundo se aleja lo justo; en pelea o lejos vuelve.
//   CHROMIUM=... URL=http://127.0.0.1:5196/?modo=b node juego/herramientas/t5510_vista_obras.cjs <etiqueta> [pc|pc1080|movil] [zonas]     BANDERAS=__vistaHitoVieja,__vistaMonPcVieja el antes
const { entrar } = require('./comun_pruebas.cjs'); const fs = require('fs');
const et = process.argv[2] || 'ahora', VISTA = process.argv[3] || 'pc', ZONAS = (process.argv[4] || 'a2_ruinas,a4_glaciar').split(','), DIR = `/tmp/requiem-pruebas/vista_obras/${et}`; fs.mkdirSync(DIR, { recursive: true });
(async () => {
  const { b, p, errs } = await entrar(VISTA, 'berserker', 40, process.env.URL, "d.id = 'vistaobras1'"); const malos = [];
  if (process.env.BANDERAS) await p.evaluate((q) => { for (const k of q.split(',')) window[k] = true; }, process.env.BANDERAS);
  await p.evaluate(() => setInterval(() => { const j = window.__juego && window.__juego(); if (j && j.heroe) { j.heroe.vida = j.heroe.vidaMax; for (const m of j.monstruos) if (!m.dueno) { m.estado = 'dormido'; m.vel = 0; m.x = 3; m.y = 3; } } }, 50));
  const v = () => p.evaluate(() => ({ zm: +window.__vista().ZM.toFixed(3), res: +(window.__vista().RES || 1).toFixed(3) })), T = async () => { const q = await v(); return +(q.zm * q.res).toFixed(2); };
  const pon = (que, d) => p.evaluate(([que, d]) => { const j = window.__juego(), z = j.zona; z.explorado.fill(1); let c; if (que === 'hito') { const o = z.objetos.find((o) => o.id === 'acto_hito'); c = [o.cx, o.cy]; } else { const s = z.salidas.find((q) => q.piezas && q.piezas.length); c = s ? [s.cx, s.cy] : null; } if (!c) return false;
    const libre = (x, y) => x > 1 && y > 1 && x < z.W - 1 && y < z.H - 1 && z.bloq[y * z.W + x] === 0; for (let k = 0; k < 14; k++) for (const [a, e] of [[0, 0], [1, -1], [-1, 1], [2, -2], [-2, 2], [3, -3], [-3, 3]]) { const x = Math.round(c[0] + d + k + a), y = Math.round(c[1] + d + k + e); if (libre(x, y)) { j.heroe.x = x + 0.5; j.heroe.y = y + 0.5; j.heroe.camino = null; j.heroe.destino = null; return true; } } return false; }, [que, d]);
  for (const z of ZONAS) {
    await p.evaluate((z) => window.__ir(z, 'arriba'), z); await p.waitForFunction((z) => window.__estado() === 'juego' && window.__juego().zona.id === z, z, { timeout: 60000 }); await p.waitForTimeout(2500); const T0 = await T();
    for (const que of ['hito', 'monumento']) {
      // (llega caminando: el plano de llegada mira la obra hasta que el héroe se mueve 2 celdas. Después se cuenta por cuadros y no por reloj: en la nube van dos o tres por segundo)
      const D = que === 'hito' ? 5 : 8, cuadros = (n) => p.evaluate((n) => new Promise((ya) => { const f = () => (n-- > 0 ? requestAnimationFrame(f) : ya(true)); f(); }), n);
      if (!(await pon(que, D + 3))) { console.log(z, que, 'no hay'); continue; } await cuadros(9); await pon(que, D); await cuadros(12);
      const hy = await p.evaluate(() => new Promise((ya) => { let a = -1, n = 0, q = 0; const f = () => { const h = window.__juego().heroe, c = window.__aPant(h.x, h.y), r = document.getElementById('juego').getBoundingClientRect(), y = c[1] / r.height; n = window.__panoT === undefined && Math.abs(y - a) < 0.0015 ? n + 1 : 0; a = y; if (n >= 6 || ++q > 260) ya(y); else requestAnimationFrame(f); }; requestAnimationFrame(f); }));
            if (hy > 0.93 || hy < 0.3) malos.push(z + ' ' + que + ' el héroe a ' + hy.toFixed(2) + ' del alto'); const T1 = await T(); await p.screenshot({ path: `${DIR}/${VISTA}_${z}_${que}.png` });
      // una pelea la cierra; y al volver la calma, la del monumento se abre de nuevo
      await p.evaluate(() => { const j = window.__juego(); window.__pelea = setInterval(() => { j.heroe.tCombate = j.t; }, 100); }); await p.waitForTimeout(1500); const T2 = await T(); await p.evaluate(() => clearInterval(window.__pelea)); await p.waitForTimeout(400);
      const lejos = await p.evaluate(() => { const j = window.__juego(), z = j.zona, e = Object.values(z.entradas)[0]; j.heroe.x = e[0] + 0.5; j.heroe.y = e[1] + 0.5; j.heroe.tCombate = -99; return true; }); await p.waitForTimeout(1600); const T3 = await T();
      const ok = T1 <= T0 && T2 >= T1 && T3 === T0; console.log(z, que, 'siempre', T0, 'delante', T1, 'en pelea', T2, 'lejos', T3, ok ? '' : 'MAL'); if (!ok) malos.push(z + ' ' + que);
    }
  }
  console.log('malos', malos.length, malos, 'errores', errs.slice(0, 3)); await b.close(); process.exit(malos.length || errs.length ? 1 : 0);
})();
