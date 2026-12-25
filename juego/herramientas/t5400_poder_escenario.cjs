// (25 dic 2026) Los poderes contra el escenario (Rick: "lancé una bomba con la alquimista y parte del fuego quedó detrás de una estatua"). Busca una pieza alta de la zona, para al
// héroe del lado de acá y tira el poder pegado a cada una de sus ocho caras. Mira, cuadro a cuadro: llamas nacidas adentro de algo que bloquea, llamas del otro lado de lo alto, y
// piezas de poder que nacen DELANTE de lo alto y se pintan antes (debajo). Uso: node t5400_poder_escenario.cjs <etiqueta> <clase> <poder,...> [zona:regex;...] [pc|movil]
//   BANDERAS=__poderesCruzan,__poderesEnteros el antes.  FOTO=1 una foto por cara, CARAS="1,1;-1,-1" solo esas.  Sale con 1 si algo queda mal.
const { entrar } = require('./comun_pruebas.cjs'); const fs = require('fs');
const [et, clase, ids, sitios = 'a4_glaciar:^acto_hito;a4_picos:^dec_hito.*estatua;a4_barbaro:^bar_|^nie2_runa_viva|estatua', VI = 'pc'] = process.argv.slice(2), DIR = '/tmp/requiem-pruebas/escenario/' + et + '/' + VI; fs.mkdirSync(DIR, { recursive: true });
(async () => {
  const { b, p, errs } = await entrar(VI, clase, 40, process.env.URL || 'http://127.0.0.1:5195/?modo=b', `d.id = 'escenario1'`);
  await p.evaluate(() => { window.__sinNumeros = true; window.__ordenDbg = 1; setInterval(() => { const j = window.__juego && window.__juego(); if (!j || !j.heroe) return; const h = j.heroe; h.vida = h.vidaMax; h.mana = h.c.manaMax; h.recargas = {}; for (const m of j.monstruos) if (!m.dueno) { m.estado = 'dormido'; m.vel = 0; m.x = -80; m.y = -80; } }, 40); });
  let malas = 0; const filas = [];
  for (const s of sitios.split(';')) {
    const [zid, re] = [s.slice(0, s.indexOf(':')), s.slice(s.indexOf(':') + 1)]; await p.evaluate((z) => window.__ir(z, 'arriba'), zid).catch(() => 0);
    for (let t = 0; t < 80; t++) { await p.waitForTimeout(500); if (await p.evaluate((z) => window.__estado() === 'juego' && window.__juego()?.zona?.id === z, zid).catch(() => 0)) break; } await p.waitForTimeout(2500); await p.evaluate(async () => { const C = await import('/src/datos/clases.ts'), j = window.__juego(); for (const x of C.HABILIDADES) if (x.clase === j.heroe.d.clase) j.heroe.d.habs[x.id] = 5; window.__mundo.recalc(j); });
    for (const id of ids.split(',')) {
      const caras = process.env.CARAS ? process.env.CARAS.split(';').map((q) => q.split(',').map(Number)) : [[1, 1], [1, 0], [1, -1], [0, 1], [-1, 1], [0, -1], [-1, 0], [-1, -1]]; let foto = 0;
      for (const [cx, cy] of caras) {
        const r = await p.evaluate(async ({ re, cx, cy, id }) => {
          const j = window.__juego(), z = j.zona, h = j.heroe, M = window.__mundo, R = new RegExp(re); z.explorado.fill(1); const Z = await import('/src/mundo/zona.ts');
          const L = z.objetos.filter((o) => o.bloquea && Math.min(o.hw, o.hh) >= 1 && R.test(o.id + '|' + o.v)); if (!L.length) return null; const o = L[Math.floor(L.length / 2)], mx = o.cx + 0.5, my = o.cy + 0.5;
          const px = mx + cx * (o.hw / 2 + 0.7), py = my + cy * (o.hh / 2 + 0.7), c = Z.libreCerca(z, Math.floor(mx + cx * (o.hw / 2 + 3.5) + (cx && cy ? 0 : cy * 1.5)), Math.floor(my + cy * (o.hh / 2 + 3.5) + (cx && cy ? 0 : cx * 1.5)));
          h.x = c[0] + 0.5; h.y = c[1] + 0.5; h.camino = null; h.destino = null; h.acc = 'quieto'; h.recargas = {}; await new Promise((r) => setTimeout(r, 350)); j.areas.length = 0; j.proyectiles.length = 0; if (window.__llamas?.mundo) window.__llamas.mundo.length = 0; try { window.__apagarSuelos?.(); for (const f of window.__limpiadores ?? []) f(); } catch { /* nada */ } const previas = [...(window.__llamas?.mundo ?? [])]; const ok = M.usarHabilidad(j, id, px, py, null, false); window.__pieza = o; window.__punto = [px, py];
          const mal = { adentro: 0, cruza: 0, debajo: 0, n: 0, cuadros: 0, ej: [] }, T = await import('/src/mundo/tapa.ts'), vis = new Set(previas), t0 = performance.now(), T0 = j.t;
          while (j.t - T0 < 2.3 && performance.now() - t0 < 60000) { await new Promise((r) => requestAnimationFrame(r)); mal.cuadros++;
            for (const q of (window.__llamas?.mundo ?? [])) { if (vis.has(q) || !/hoguera|columna|nube/.test(q.n) || q.sigue) continue; vis.add(q); if (Math.hypot(q.x - px, q.y - py) > 7) continue; mal.n++; const b = z.bloq[Math.floor(q.y) * z.W + Math.floor(q.x)]; if (b === 1 || b === 2) { mal.adentro++; if (mal.ej.length < 3) mal.ej.push(['adentro', q.n, +q.x.toFixed(1), +q.y.toFixed(1)]); } else if (T.tapaTiro(z, px, py) === false && !T.alcanzaGolpe(z, px, py, q.x, q.y, 0.1)) { mal.cruza++; if (mal.ej.length < 5) mal.ej.push(['cruza', q.n, +(q.x - mx).toFixed(2), +(q.y - my).toFixed(2), 'golpe', +(px - mx).toFixed(2), +(py - my).toFixed(2)]); } }
            const O = window.__ordenUlt ?? []; if (mal.cuadros % 4 === 0) { const x0 = Math.round(o.cx - (o.hw - 1) / 2), y0 = Math.round(o.cy - (o.hh - 1) / 2), x1 = x0 + o.hw, y1 = y0 + o.hh, [ox, oy] = window.__aPant ? window.__aPant(mx, my) : [0, 0];
              const suyas = O.filter((q) => q.t === 'objetos' && q.o === o.id && q.p > -1e5 && q.cx === o.cx && q.cy === o.cy); for (const q of O) { if (q.ax === undefined || q.t === 'objetos' || q.p < -1e5 || q.b) continue; if (!((q.ax >= x1 || q.ay >= y1) && !(q.ax < x0 || q.ay < y0)) || Math.hypot(q.ax - mx, q.ay - my) > 8) continue; const d = (q.ax - q.ay) - (mx - my);
                for (const s of suyas) if (s.p > q.p && d * 16 > s.l - 10 && d * 16 < s.r + 10) { mal.debajo++; if (mal.ej.length < 6) mal.ej.push(['debajo', q.d.slice(0, 40), +q.ax.toFixed(1), +q.ay.toFixed(1), +q.p.toFixed(1), +s.p.toFixed(1)]); break; } } }
          }
          return { ok, pieza: o.id + '|' + o.v + ' ' + o.hw + 'x' + o.hh, ...mal };
        }, { re, cx, cy, id });
        if (!r) { console.log(zid, id, 'sin pieza', re); break; } const m = r.adentro + r.cruza + r.debajo; malas += m; filas.push([zid, id, cx, cy, r.pieza, r.n, r.adentro, r.cruza, r.debajo].join(' ')); console.log(zid, id, `cara ${cx},${cy}`, r.pieza, `llamas ${r.n} adentro ${r.adentro} cruza ${r.cruza} debajo ${r.debajo}`, r.ok ? '' : 'NO SALIO', m ? JSON.stringify(r.ej) : '');
        if (process.env.FOTO) { await p.evaluate(({ id }) => { const j = window.__juego(); j.heroe.recargas = {}; window.__mundo.usarHabilidad(j, id, window.__punto[0], window.__punto[1], null, false); }, { id }); await p.evaluate((e) => new Promise((r) => { const j = window.__juego(), T0 = j.t, k = () => (j.t - T0 > e ? r() : requestAnimationFrame(k)); k(); }), +(process.env.ESPERA || 1.15)); await p.screenshot({ path: `${DIR}/${zid}_${id}_${foto++}.png`, timeout: 120000 }); await p.waitForTimeout(1500); }
      }
    }
  }
  console.log(malas ? `MAL: ${malas}` : 'OK', 'errores', errs.slice(0, 4)); fs.writeFileSync(DIR + '/filas_' + clase + '.txt', filas.join('\n')); await b.close(); process.exit(malas ? 1 : 0);
})();
