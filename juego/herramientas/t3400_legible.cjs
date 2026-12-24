// El héroe que se lee y la luz que no quema (12 dic 2026, rama movimiento). Dos medidas con el reloj quieto:
//  1) PELEA: el héroe (berserker, invulnerable, quieto) con 8 zombis encima en a1_paramo de día y de noche y en a1_cripta. Por
//     escena tres fotos del mismo instante (el mundo casi quieto con `__camaraLenta`): con el héroe, sin su cuerpo (`__sinCuerpoHeroe`)
//     y, sin los zombis, con y sin el héroe. Lo que cambia entre con y sin es lo que se ve del héroe: t3400_legible.py lo cuenta.
//  2) FUEGO: el héroe a 3 casillas de una fogata (a1_paramo de noche, a1_refugio) y de un brasero (a1_cripta), en Clásica y con la
//     luz avanzada forzada (`__lab.on`), y cuenta los puntos quemados (los tres canales en 245 o más) alrededor del fuego.
// Uso: CHROMIUM=... URL="http://127.0.0.1:5199/?modo=b" node juego/herramientas/t3400_legible.cjs <etiqueta> [pc|pc1080] [pelea,fuego]
//   BANDERAS=__heroeLegibleViejo,__luzQuemaViejo el antes. Salida: /tmp/requiem-pruebas/legible/<etiqueta>/<vista>/
const fs = require('fs');
const { entrar } = require('./comun_pruebas.cjs');
const et = process.argv[2] || 'prueba', vista = process.argv[3] || 'pc', partes = (process.argv[4] || 'pelea,fuego').split(',');
const DIR = `/tmp/requiem-pruebas/legible/${et}/${vista}`;
// (antes y ahora en la misma sesión y el mismo sitio: las zonas salen distintas en cada sesión)
const MODOS = [['antes', (process.env.VIEJAS || '__heroeLegibleViejo,__luzQuemaViejo').split(',')], ['ahora', []]];
const TODAS = MODOS[0][1]; fs.mkdirSync(DIR, { recursive: true });
(async () => {
  const { b, p, errs } = await entrar(vista, 'berserker', 30, process.env.URL || 'http://127.0.0.1:5199/?modo=b');
  const info = {};
  const ir = async (z) => { await p.evaluate(() => { window.__camaraLenta = 1; }); await p.evaluate((z) => window.__ir(z), z); await p.waitForTimeout(5500); };
  const cuadro = async () => { await p.waitForTimeout(250); };
  const foto = async (nombre, cx, cy, w, h) => p.screenshot({ path: `${DIR}/${nombre}.png`, clip: { x: Math.max(0, cx - w / 2), y: Math.max(0, cy - h / 2), width: w, height: h } });
  const W = vista === 'pc1080' ? 1920 : 1280, Hh = vista === 'pc1080' ? 1080 : 720, CW = vista === 'pc1080' ? 420 : 300, CH = vista === 'pc1080' ? 380 : 270;
  if (partes.includes('pelea')) for (const [nombre, zona, osc] of [['paramo_dia', 'a1_paramo', 0.25], ['paramo_noche', 'a1_paramo', 0.85], ['cripta', 'a1_cripta', null]]) {
    await ir(zona);
    await p.evaluate(async ([osc]) => {
      const j = window.__juego(), h = j.heroe, M = window.__mundo; h.vida = h.vidaMax = 1e7; h.d.agresivo = false; window.__sinLluvia = true; if (osc !== null) j.zona.oscuridad = osc;
      j.monstruos.forEach((o) => { if (!o.dueno) { o.vida = 0; o.muerto = true; o.tMuerto = 999; o.reventado = true; } else { o.x += 40; o.y += 40; } });
      // un claro: el héroe en la celda más cercana con 9 x 9 libres alrededor (lejos del hito y de lo alto, que abren su ventana)
      const z = j.zona, libre = (x, y) => x >= 0 && y >= 0 && x < z.W && y < z.H && !z.bloq[y * z.W + x] && z.pisos[((y / 5) | 0) * z.tw + ((x / 5) | 0)];
      // (en los mundos abiertos, el medio de un claro de pelea: está libre a propósito)
      const cl = (z.lugares || []).filter((l) => l.papel === 'claro').sort((a, b) => Math.hypot(a.cx - h.x, a.cy - h.y) - Math.hypot(b.cx - h.x, b.cy - h.y))[0];
      if (cl) { h.x = cl.cx + 0.5; h.y = cl.cy + 0.5; }
      let mejor = null; for (let r = 0; r < 60 && !mejor; r++) for (let dy = -r; dy <= r && !mejor; dy++) for (let dx = -r; dx <= r; dx++) { if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue; const x = Math.floor(h.x) + dx, y = Math.floor(h.y) + dy; let ok = true; for (let yy = -8; yy <= 8 && ok; yy++) for (let xx = -8; xx <= 8; xx++) if (!libre(x + xx, y + yy)) { ok = false; break; } if (ok && !z.salidas.some((sa) => Math.hypot(sa.cx - x, sa.cy - y) < 16) && !(z.lugares || []).some((l) => l.papel === 'hito' && Math.hypot(l.cx - x, l.cy - y) < 16) && !z.objetos.some((o) => Math.abs(o.cx - x) < 8 && Math.abs(o.cy - y) < 8 && !/sangre|charco|mancha|hierba|pasto|mata|flor/.test(o.id))) { mejor = [x, y]; break; } }
      if (mejor) { h.x = mejor[0] + 0.5; h.y = mejor[1] + 0.5; }
      for (let by = 0; by < z.th; by++) for (let bx = 0; bx < z.tw; bx++) if (Math.hypot(bx * 5 - h.x, by * 5 - h.y) < 40) z.explorado[by * z.tw + bx] = 1;
      const D = await import('/src/datos/monstruos.ts');
      for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283 + 0.3, r = 0.95 + (i % 3) * 0.35; const m = M.crearMonstruo(D.MONSTRUOS.zombi, 30, h.x + Math.cos(a) * r, h.y + Math.sin(a) * r, 0, 0); m.vida = m.vidaMax = 1e7; m.estado = 'perseguir'; m.objetivo = h; m.alerta = 0; j.monstruos.push(m); }
    }, [osc]);
    await p.waitForTimeout(2600);
    await p.evaluate(() => { window.__camaraLenta = 0.00001; const j = window.__juego(); j.heroe.tCombate = j.t; });
    await p.waitForTimeout(400);
    const [cx, cy] = await p.evaluate(() => { const h = window.__juego().heroe; const [x, y] = window.__aPant(h.x, h.y); return [x, y - 30]; });
    for (const [mo, fl] of MODOS) {
      await p.evaluate(([todas, fl]) => { for (const k of todas) window[k] = fl.includes(k); }, [TODAS, fl]); await p.waitForTimeout(600);
      await foto(`${mo}_${nombre}_con`, cx, cy, CW, CH);
      await p.screenshot({ path: `${DIR}/${mo}_${nombre}_entera.png` });
      await p.evaluate(() => { window.__sinCuerpoHeroe = true; }); await cuadro(); await foto(`${mo}_${nombre}_sin`, cx, cy, CW, CH); await p.evaluate(() => { window.__sinCuerpoHeroe = false; });
    }
    await p.evaluate(() => { const j = window.__juego(); j.monstruos.forEach((o) => { if (!o.dueno) { o.vida = 0; o.muerto = true; o.reventado = true; } }); }); await cuadro();
    for (const [mo, fl] of MODOS) {
      await p.evaluate(([todas, fl]) => { for (const k of todas) window[k] = fl.includes(k); }, [TODAS, fl]); await p.waitForTimeout(900);
      await foto(`${mo}_${nombre}_solo_con`, cx, cy, CW, CH);
      await p.evaluate(() => { window.__sinCuerpoHeroe = true; }); await cuadro(); await foto(`${mo}_${nombre}_solo_sin`, cx, cy, CW, CH); await p.evaluate(() => { window.__sinCuerpoHeroe = false; });
    }
    info[nombre] = { cx, cy };
  }
  if (partes.includes('fuego')) for (const [nombre, zona, idf, osc] of [['f_paramo', 'a1_paramo', /par_fogata_bandidos|sed_brasa/, 0.85], ['f_refugio', 'a1_refugio', /camp_fogata|pue_fogata/, null], ['f_cripta', 'a1_cripta', /cri_brasero_huesos/, null]]) {
    await ir(zona);
    const r = await p.evaluate(([src, osc]) => {
      const re = new RegExp(src), j = window.__juego(), h = j.heroe; h.vida = h.vidaMax = 1e7; h.d.agresivo = false; window.__sinLluvia = true; if (osc !== null) j.zona.oscuridad = osc;
      j.monstruos.forEach((o) => { if (!o.dueno) { o.vida = 0; o.muerto = true; o.reventado = true; } });
      const fs = j.zona.objetos.filter((o) => re.test(o.id)); if (!fs.length) return null;
      fs.sort((a, b) => (/restos/.test(a.id) - /restos/.test(b.id)) || Math.hypot(a.cx - h.x, a.cy - h.y) - Math.hypot(b.cx - h.x, b.cy - h.y)); const f = fs[0];
      // a 3 casillas al sur de la fogata (delante en pantalla), en una celda que se pise si la hay
      let best = null; for (const [dx, dy] of [[3, 2], [2, 3], [3, 3], [-2, 3], [3, -2], [4, 1], [1, 4]]) { const x = f.cx + dx, y = f.cy + dy; if (window.__mundo.pasable ? window.__mundo.pasable(j.zona, x, y) : true) { best = [x, y]; break; } }
      if (!best) best = [f.cx + 3, f.cy + 2];
      h.x = best[0] + 0.5; h.y = best[1] + 0.5; h.dir = 'no'; const z = j.zona; for (let by = 0; by < z.th; by++) for (let bx = 0; bx < z.tw; bx++) if (Math.hypot(bx * 5 - h.x, by * 5 - h.y) < 40) z.explorado[by * z.tw + bx] = 1;
      return { id: f.id, cx: f.cx, cy: f.cy };
    }, [idf.source, osc]);
    if (!r) { console.log('sin fuego en', zona); continue; }
    await p.waitForTimeout(1800);
    await p.evaluate(() => { window.__camaraLenta = 0.00001; });
    await p.waitForTimeout(400);
    const [cx, cy] = await p.evaluate(([x, y]) => { const [a, b] = window.__aPant(x + 0.5, y + 0.5); return [a, b - 20]; }, [r.cx, r.cy]);
    for (const modo of ['clasica', 'avanzada']) for (const [mo, fl] of MODOS) {
      await p.evaluate(([m, todas, fl]) => { window.__lab.on = m === 'avanzada'; for (const k of todas) window[k] = fl.includes(k); }, [modo, TODAS, fl]); await p.waitForTimeout(500);
      const on = await p.evaluate(() => window.__lab.on);
      await foto(`${mo}_${nombre}_${modo}`, cx, cy, vista === 'pc1080' ? 640 : 460, vista === 'pc1080' ? 460 : 330);
      await p.screenshot({ path: `${DIR}/${mo}_${nombre}_${modo}_entera.png` });
      info[`${mo}_${nombre}_${modo}`] = { fuego: r.id, cx, cy, avanzada: on };
    }
    await p.evaluate(() => { window.__lab.on = false; });
  }
  // costo: la fase del mundo con 8 zombis encima en el páramo de noche, 90 cuadros
  if (partes.includes('costo')) {
    await ir('a1_paramo');
    await p.evaluate(async () => { const j = window.__juego(), h = j.heroe, M = window.__mundo; h.vida = h.vidaMax = 1e7; h.d.agresivo = false; window.__sinLluvia = true; j.zona.oscuridad = 0.85;
      const D = await import('/src/datos/monstruos.ts'); for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283; const m = M.crearMonstruo(D.MONSTRUOS.zombi, 30, h.x + Math.cos(a) * 1.1, h.y + Math.sin(a) * 1.1, 0, 0); m.vida = m.vidaMax = 1e7; m.estado = 'perseguir'; m.objetivo = h; j.monstruos.push(m); } });
    await p.waitForTimeout(3000);
    // (alternando antes y ahora, tres veces: la nube va y viene)
    info.costo = {}; await p.evaluate(() => window.__rendFases.ligero(true));
    for (let vuelta = 0; vuelta < (+process.env.VUELTAS || 3); vuelta++) for (const [mo, fl] of MODOS) {
      await p.evaluate(([todas, fl]) => { for (const k of todas) window[k] = fl.includes(k); const j = window.__juego(); j.heroe.tCombate = j.t; }, [TODAS, fl]); await p.waitForTimeout(3500);
      await p.evaluate(() => window.__legible()); await p.waitForTimeout(2000); const m = await p.evaluate(() => ({ f: window.__rendFases.leer(), l: window.__legible() })); (info.costo[mo] ||= []).push({ mundo: m.f.mundo, luz: m.f['m.luz'], legibleMs: +m.l.msCuadro.toFixed(3), nec: +m.l.nec.toFixed(2), rim: +m.l.rim.toFixed(2), fan: +m.l.fan.toFixed(2), msRim: +m.l.msRim.toFixed(3), msFan: +m.l.msFan.toFixed(3) });
    }
  }
  info.errs = errs.slice(0, 8);
  fs.writeFileSync(`${DIR}/info.json`, JSON.stringify(info, null, 1));
  console.log(JSON.stringify(info));
  await b.close();
})();
