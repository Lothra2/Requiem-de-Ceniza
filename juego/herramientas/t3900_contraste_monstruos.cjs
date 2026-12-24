// Lo leve del B (19 dic 2026): los monstruos fríos sobre el hielo y la nieve (acto 4) y los blancos o dorados sobre el mármol y el oro
// (acto 7) se perdían. Esta prueba mide, en el juego y con `?modo=b`, cuánto se despega cada monstruo del piso que tiene alrededor:
//   - `sil`: la diferencia de luminancia (0 a 255) entre la silueta entera y el piso a 3 a 6 puntos de pantalla por fuera;
//   - `borde`: la diferencia entre el canto de adentro (2 puntos) y lo que queda justo afuera (1 a 2 puntos: el piso o el contorno);
//   - `dE`: la distancia de color (RGB) entre la silueta y el piso de alrededor.
// En cada punto pone hasta 5 monstruos de la zona en fila delante del héroe, quietos, y mide el mismo cuadro con lo de antes
// (`__monstruoLegibleViejo`) y con lo de ahora; guarda las dos fotos. COSTO=1 suma una pelea de 40 cuerpos encima del héroe y mide lo que
// cuesta por cuadro (`__monLegible()`).
//   CHROMIUM=... URL="http://127.0.0.1:5258/?modo=b" node juego/herramientas/t3900_contraste_monstruos.cjs <etiqueta> [zonas] [vista]
//   (/tmp/requiem-pruebas/visual5/contraste/<etiqueta>/<vista>, con medidas.json)
const { entrar } = require('./comun_pruebas.cjs');
const fs = require('fs');
const et = process.argv[2] || 'ahora', vista = process.argv[4] || 'pc';
const ZONAS = (process.argv[3] || 'a4_glaciar,a4_grieta,a4_hielo1,a4_hielo2,a4_picos,a7_escaleras,a7_islas1,a7_islas2,a7_cielo,a7_jardin,a1_paramo,a3_selva').split(',');
const DIR = `/tmp/requiem-pruebas/visual5/contraste/${et}/${vista}`; fs.mkdirSync(DIR, { recursive: true });
const PUNTOS = JSON.parse(fs.readFileSync('/tmp/requiem-pruebas/b3d/recorrido/puntos.json', 'utf8'));

(async () => {
  const { b, p, errs } = await entrar(vista, 'berserker', 40, process.env.URL || 'http://127.0.0.1:5258/?modo=b', "d.id = 'auditoria1'");
  const modo = await p.evaluate(() => window.__modoAnim); if (modo !== 'b') { console.log('NO ES B', modo); process.exit(1); }
  await p.evaluate(() => setInterval(() => { const j = window.__juego && window.__juego(); if (!j || !j.heroe) return; const h = j.heroe; if (!h.__inv) { h.__inv = 1; Object.defineProperty(h, 'vida', { get() { return this.vidaMax; }, set() {}, configurable: true }); } if (h.muerto) { h.muerto = false; h.acc = 'quieto'; } h.escudoHueso = 0; const v = window.__vivosR || []; for (const m of j.monstruos) if (!m.dueno && !v.includes(m)) { m.estado = 'dormido'; m.vel = 0; m.x = -80; m.y = -80; } else if (v.includes(m)) { m.vida = Math.max(m.vida, m.vidaMax * 0.9); m.vel = 0; m.camino = null; m.destino = null; } }, 50));
  // la medida, en la página: el cuadro siguiente con las cajas de lo dibujado (escena.ts, `__cajas`)
  await p.evaluate(() => {
    // (con el reloj quieto: `__armarContraste` y un cuadro de reloj, después `__leerContraste`: antes y ahora en la misma pose)
    window.__armarContraste = () => { window.__cajas = []; };
    window.__leerContraste = () => {
      const cajas = window.__cajas || []; window.__cajas = null;
      const c = document.getElementById('juego'), W = c.width, H = c.height, d = c.getContext('2d').getImageData(0, 0, W, H).data;
      const of = document.createElement('canvas'); of.width = W; of.height = H; const o = of.getContext('2d', { willReadFrequently: true });
      const L = (i) => 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
      const out = [];
      for (const k of cajas) { if (k.tipo !== 'monstruo' || !k.q || !k.q.img) continue;
        o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, W, H); o.setTransform(k.m); o.imageSmoothingEnabled = false;
        const q = k.q; try { o.drawImage(q.img, q.x, q.y, q.w, q.h, k.x - q.ax * k.esc, k.y - q.ay * k.esc, q.w * k.esc, q.h * k.esc); } catch { continue; }
        // la caja en pantalla
        const M = k.m, pts = [[k.x - q.ax * k.esc, k.y - q.ay * k.esc], [k.x + (q.w - q.ax) * k.esc, k.y + (q.h - q.ay) * k.esc]].map(([x, y]) => [M.a * x + M.c * y + M.e, M.b * x + M.d * y + M.f]);
        const x0 = Math.max(0, Math.floor(Math.min(pts[0][0], pts[1][0])) - 8), x1 = Math.min(W, Math.ceil(Math.max(pts[0][0], pts[1][0])) + 8), y0 = Math.max(0, Math.floor(Math.min(pts[0][1], pts[1][1])) - 8), y1 = Math.min(H, Math.ceil(Math.max(pts[0][1], pts[1][1])) + 8);
        if (x1 - x0 < 4 || y1 - y0 < 4) continue;
        const ww = x1 - x0, hh = y1 - y0, a = o.getImageData(x0, y0, ww, hh).data, mk = new Uint8Array(ww * hh);
        for (let i = 0; i < ww * hh; i++) mk[i] = a[i * 4 + 3] >= 128 ? 1 : 0;
        // distancia (en puntos, chebyshev) a la silueta por fuera y al borde por dentro, hasta 6
        const dist = new Uint8Array(ww * hh).fill(99);
        for (let y = 0; y < hh; y++) for (let x = 0; x < ww; x++) if (mk[y * ww + x]) for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= ww || Y >= hh || mk[Y * ww + X]) continue; const dd = Math.max(Math.abs(dx), Math.abs(dy)), ii = Y * ww + X; if (dd < dist[ii]) dist[ii] = dd; }
        let sIn = 0, nIn = 0, sE = 0, nE = 0, sO = 0, nO = 0, sF = 0, nF = 0; const cIn = [0, 0, 0], cF = [0, 0, 0];
        for (let y = 0; y < hh; y++) for (let x = 0; x < ww; x++) { const ii = y * ww + x, gi = ((y + y0) * W + x + x0) * 4, l = L(gi);
          if (mk[ii]) { sIn += l; nIn++; for (let t = 0; t < 3; t++) cIn[t] += d[gi + t];
            let borde = false; for (let dy = -2; dy <= 2 && !borde; dy++) for (let dx = -2; dx <= 2; dx++) { const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < ww && Y < hh && !mk[Y * ww + X]) { borde = true; break; } }
            if (borde) { sE += l; nE++; } }
          else if (dist[ii] <= 2) { sO += l; nO++; }
          else if (dist[ii] >= 3 && dist[ii] <= 6) { sF += l; nF++; for (let t = 0; t < 3; t++) cF[t] += d[gi + t]; } }
        if (nIn < 30 || nF < 30) continue;
        const li = sIn / nIn, lf = sF / nF, le = sE / Math.max(1, nE), lo = sO / Math.max(1, nO);
        const dE = Math.hypot(...cIn.map((v, t) => v / nIn - cF[t] / nF));
        out.push({ sp: k.sp, id: k.id, sil: Math.abs(li - lf), borde: Math.abs(le - lo), dE, lin: li, lpiso: lf, n: nIn });
      }
      return out;
    };
  });
  await p.clock.install();
  const medir = async () => { await p.evaluate(() => window.__armarContraste()); await p.clock.runFor(20); return p.evaluate(() => window.__leerContraste()); };
  const medidas = fs.existsSync(`${DIR}/medidas.json`) ? JSON.parse(fs.readFileSync(`${DIR}/medidas.json`, 'utf8')) : {};
  for (const zid of ZONAS) {
    let dentro = false;
    await p.evaluate(() => { window.__vivosR = []; });
    await p.evaluate((z) => window.__ir(z, 'arriba'), zid);
    for (let k = 0; k < 60 && !dentro; k++) { await p.waitForTimeout(500); const e = await p.evaluate((z) => [window.__estado && window.__estado(), window.__juego && window.__juego() && window.__juego().zona && window.__juego().zona.id === z], zid); if (e[0] === 'juego' && e[1]) dentro = true; else if (e[0] && e[0] !== 'juego') { await p.keyboard.press('Escape'); } }
    if (!dentro) { console.log(zid, 'no entra'); continue; }
    await p.waitForTimeout(800);
    const pts = (PUNTOS[zid] || [{ q: 'entrada', x: 0, y: 0 }]).slice(0, 3);
    medidas[zid] = [];
    for (let i = 0; i < pts.length; i++) {
      await p.evaluate(async ([s, i]) => {
        const j = window.__juego(), z = j.zona; z.explorado.fill(1); const Z = await import('/src/mundo/zona.ts');
        if (s.x) { const c = Z.libreCerca(z, s.x, s.y); j.heroe.x = c[0] + 0.5; j.heroe.y = c[1] + 0.5; } j.heroe.camino = null; j.heroe.destino = null;
        const todos = j.monstruos.filter((m) => !m.dueno && m.vida > 0 && m.def && m.def.calidad !== 4 && !m.def.jefe && m !== j.jefe), vistos = new Set(), el = [];
        const off = i * 2; for (let k = 0; k < todos.length && el.length < 5; k++) { const m = todos[(k + off) % todos.length], sp = m.def.sprite || m.def.id; if (!vistos.has(sp)) { vistos.add(sp); el.push(m); } }
        // en fila a lo ancho de la pantalla, 4 casillas delante (abajo) del héroe, a 2,6 casillas uno de otro
        el.forEach((m, n) => { const u = (n - (el.length - 1) / 2) * 2.6, q = Z.libreCerca(z, Math.floor(j.heroe.x + 3 + u), Math.floor(j.heroe.y + 3 - u)); m.x = q[0] + 0.5; m.y = q[1] + 0.5; m.estado = 'dormido'; m.objetivo = null; m.vel = 0; m.camino = null; m.acc = 'quieto'; });
        window.__vivosR = el;
      }, [pts[i], i]);
      await p.waitForTimeout(1900);
      // (el reloj quieto: las dos medidas en el mismo cuadro de cada cuerpo; el contorno ya fundido)
      await p.clock.pauseAt(new Date(Date.now() + 200));
      await p.evaluate(() => { window.__monK = {}; });
      const ahora = await medir();
      const ks = await p.evaluate(() => window.__monK);
      await p.screenshot({ path: `${DIR}/${zid}_${i}_ahora.png` });
      await p.evaluate(() => { window.__monstruoLegibleViejo = true; });
      const antes = await medir();
      await p.screenshot({ path: `${DIR}/${zid}_${i}_antes.png` });
      await p.evaluate(() => { window.__monstruoLegibleViejo = false; });
      await p.clock.resume();
      const pos = await p.evaluate(() => (window.__vivosR || []).map((m) => [m.def.sprite || m.def.id, ...window.__aPant(m.x, m.y).map(Math.round)]));
      medidas[zid].push({ q: pts[i].q, antes, ahora, pos, ks });
      const r = (xs, k) => xs.length ? (xs.reduce((s, v) => s + v[k], 0) / xs.length).toFixed(1) : '-';
      console.log(zid, i, 'antes sil', r(antes, 'sil'), 'borde', r(antes, 'borde'), '| ahora sil', r(ahora, 'sil'), 'borde', r(ahora, 'borde'), '|', ahora.map((m) => `${m.sp}:${(antes.find((x) => x.id === m.id) || {}).borde?.toFixed(0)}→${m.borde.toFixed(0)} k${ks[m.id] ? ks[m.id].k : '-'}`).join(' '));
    }
    fs.writeFileSync(`${DIR}/medidas.json`, JSON.stringify(medidas, null, 1));
  }
  if (process.env.COSTO) {
    // 40 cuerpos despiertos encima del héroe, en la zona que más pide (el Glaciar): lo que cuesta por cuadro, con y sin
    const zc = process.env.ZONA_COSTO || 'a4_glaciar';
    await p.evaluate((z) => window.__ir(z, 'arriba'), zc); await p.waitForTimeout(5000);
    await p.evaluate(async () => { const j = window.__juego(), z = j.zona, Z = await import('/src/mundo/zona.ts'); const el = j.monstruos.filter((m) => !m.dueno && m.def && m.def.calidad !== 4).slice(0, 40);
      el.forEach((m, n) => { const a = n * 2.4, d = 2 + (n % 5) * 1.1, q = Z.libreCerca(z, Math.floor(j.heroe.x + Math.cos(a) * d), Math.floor(j.heroe.y + Math.sin(a) * d)); m.x = q[0] + 0.5; m.y = q[1] + 0.5; m.estado = 'perseguir'; m.objetivo = j.heroe; });
      window.__vivosR = el; });
    await p.waitForTimeout(3000);
    for (const viejo of [false, true, false, true]) {
      await p.evaluate((v) => { window.__monstruoLegibleViejo = v; window.__monLegible && window.__monLegible(); }, viejo);
      await p.waitForTimeout(4000);
      const r = await p.evaluate(() => window.__monLegible ? window.__monLegible() : null);
      console.log('costo', viejo ? 'antes' : 'ahora', JSON.stringify(r));
    }
  }
  fs.writeFileSync(`${DIR}/colores.json`, JSON.stringify(await p.evaluate(() => window.__colMonstruo && window.__colMonstruo()), null, 1));
  console.log('errores', errs.length, errs.slice(0, 5).join(' | ')); await b.close();
})();
