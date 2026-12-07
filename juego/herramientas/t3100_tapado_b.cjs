// Mide cuánto se montan los poderes sobre lo que tienen DELANTE (un muro o una casa), en el modo B (por omisión) o el actual.
// Es t781_tapado con la casa y el héroe detrás. Escenarios (3er argumento):
//   muro       el muro del cementerio en campo abierto del desierto, el blanco detrás y el héroe delante a un costado (el de t781)
//   muro_tras  el héroe y el blanco detrás del muro
//   casa       una casa de dos pisos, el héroe delante de su cara derecha y el blanco detrás
//   casa_tras  una casa de dos pisos, el héroe en su esquina de atrás y el blanco a su lado, los dos tapados
// Saca la silueta de la pieza (cuadro con y sin ella), lanza cada habilidad y compara el relieve de la pieza (brillo medio por
// bloques de 4 puntos, cada bloque contra su vecino) con el del cuadro limpio a los 0,3 / 0,55 / 0,9 / 1,4 s: 0 intacto, 100
// irreconocible. La luz que la tiñe no cuenta. Con el héroe detrás, la ventana de lo alto alrededor de su pecho no cuenta.
// Por habilidad: `antes` con `__poderesEncima` (lo de antes) y `ahora` sin la bandera. `UNA=1` solo `ahora`.
// Uso: node t3100_tapado_b.cjs <clase> [escenario] [b|actual]   (SOLO=a,b  FOTO=1  CON_BUFF=1)
const { entrar } = require('./comun_pruebas.cjs');
const fs = require('fs');
(async () => {
  const clase = process.argv[2] || 'arcanista', esc = process.argv[3] || 'casa_tras', modo = process.argv[4] || 'b';
  const base = process.env.URL || 'http://127.0.0.1:5196/';
  const { b, p, errs } = await entrar('pc', clase, 30, base + '?modo=' + modo);
  const dirF = `/tmp/requiem-pruebas/tapado_b/${clase}_${esc}`; if (process.env.FOTO) fs.mkdirSync(dirF, { recursive: true });
  let molde = null;
  if (esc.startsWith('muro')) {
    await p.evaluate(() => window.__ir('a1_cementerio')); await p.waitForTimeout(4500);
    molde = await p.evaluate(() => { const z = window.__juego().zona; const o = z.objetos.find((q) => q.id === 'cem_muro' && q.v === 'x') || z.objetos.find((q) => q.id === 'cem_muro'); return o ? JSON.parse(JSON.stringify({ ...o, obj: undefined })) : null; });
  } else molde = { id: 'casa_dos_pisos', v: 'intacta', hw: 9, hh: 7, cx: 0, cy: 0 };
  await p.evaluate(() => window.__ir('a2_dunas')); await p.waitForTimeout(4500);
  const ok = await p.evaluate(async ([molde, esc]) => { const j = window.__juego(), z = j.zona, h = j.heroe; if (!molde) return null; window.__sinLluvia = true; window.__sinAmbiente = true; window.__sinViento = true; window.__sinAmbientePfx = true; window.__sinNumeros = true; (h.d.thor ??= {}).descanso = 1e9;
    const R = 6;
    let mejor = null, md = 0; for (let y = 20; y < z.H - 20; y += 2) for (let x = 20; x < z.W - 20; x += 2) { let libre = true; for (let dy = -R; dy <= R && libre; dy++) for (let dx = -R; dx <= R; dx++) if (z.bloq[(y + dy) * z.W + x + dx]) { libre = false; break; } if (!libre) continue; let d = 99; for (const o of z.objetos) d = Math.min(d, Math.hypot(o.cx - x, o.cy - y)); if (d > md) { md = d; mejor = [x, y]; } }
    if (!mejor) return null; if (esc.startsWith('casa')) { z.objetos = z.objetos.filter((q) => Math.hypot(q.cx - mejor[0], q.cy - mejor[1]) > 15); for (let y = mejor[1] - 14; y <= mejor[1] + 14; y++) for (let x = mejor[0] - 14; x <= mejor[0] + 14; x++) if (z.bloq[y * z.W + x] && z.bloq[y * z.W + x] !== 1) z.bloq[y * z.W + x] = 0; } const o = { ...molde, cx: mejor[0], cy: mejor[1], tag: undefined, bloquea: false, dato: undefined }; z.objetos.push(o); window.__o = o;
    // (la pieza bloquea su huella como en el juego: si no, la casa grande se pinta como suelo, ver pisable en escena.ts)
    { const bx = Math.round(o.cx - (o.hw - 1) / 2), by = Math.round(o.cy - (o.hh - 1) / 2); for (let y = by; y < by + o.hh; y++) for (let x = bx; x < bx + o.hw; x++) z.bloq[y * z.W + x] = 1; }
    // dónde van el héroe y el blanco
    const x0 = Math.round(o.cx - (o.hw - 1) / 2), y0 = Math.round(o.cy - (o.hh - 1) / 2);
    window.__pos = esc === 'muro' ? { hx: o.cx + 3.8, hy: o.cy + 0.8, mx: o.cx - 1, my: o.cy - 1 }
      : esc === 'muro_tras' ? (o.hw >= o.hh ? { hx: o.cx + 0.6, hy: y0 - 1.3, mx: o.cx - 1.8, my: y0 - 1.7 } : { hx: x0 - 1.3, hy: o.cy + 0.6, mx: x0 - 1.7, my: o.cy - 1.8 })
      : esc === 'casa' ? { hx: x0 + o.hw + 1.4, hy: o.cy + 0.5, mx: x0 - 1.4, my: o.cy - 0.5 }
      : { hx: x0 - 1.2, hy: y0 + 1.2, mx: x0 - 1.6, my: y0 + 3.6 };
    const C = await import('/src/datos/clases.ts'); for (const x of C.HABILIDADES) if (x.clase === h.d.clase) h.d.habs[x.id] = 5; h.x = window.__pos.hx; h.y = window.__pos.hy; h.camino = null; h.dir = 'o';
    const sinBuff = !window.__conBuff;
    return { obj: o.id + '|' + o.v, ids: C.HABILIDADES.filter((x) => x.clase === h.d.clase && x.tipo !== 'pasiva' && x.tipo !== 'teleporte' && !(sinBuff && ['buff', 'forma'].includes(x.tipo))).map((x) => x.id) }; }, [molde, esc]);
  if (!ok) { console.log(clase, 'sin objeto'); await b.close(); return; }
  if (process.env.SOLO) ok.ids = ok.ids.filter((x) => process.env.SOLO.split(',').includes(x));
  // sin temblor ni empujón de cámara: corren la imagen un par de puntos y arruinan la comparación
  await p.evaluate(() => { const j = window.__juego(); for (const k of ['sacudida', 'patada', 'congela']) Object.defineProperty(j, k, { get: () => (k === 'patada' ? null : 0), set() {}, configurable: true }); });
  await p.waitForTimeout(2500);
  const limpiar = (conMon) => p.evaluate(async (conMon) => { const j = window.__juego(), h = j.heroe, M = window.__mundo, D = await import('/src/datos/monstruos.ts'), P = window.__pos;
    j.monstruos = j.monstruos.filter(() => false); j.efectos.length = 0; j.proyectiles.length = 0; j.areas.length = 0; j.particulas.length = 0; j.numeros.length = 0; j.suelo.length = 0; j.torretas.length = 0; j.manchas.length = 0; j.sacudida = 0; j.invocados && (j.invocados.length = 0);
    if (window.__limpiadores) for (const f of window.__limpiadores) try { f(); } catch {}
    h.x = P.hx; h.y = P.hy; h.camino = null; h.destino = null; h.vida = h.vidaMax = 1e6; h.mana = h.c.manaMax = 1e5; h.recargas = {}; h.acc = 'quieto'; h.furia = 100; h.frascos = 9; h.buffs = {}; h.dir = 'o'; h.aura = null; h.huracan = 0; h.d.aura = null;
    if (conMon) { const m = M.crearMonstruo(D.MONSTRUOS['zombi'], 10, P.mx, P.my, 0, 0); m.vida = m.vidaMax = 1e7; m.estado = 'dormido'; m.dir = 's'; m.vel = 0; m.cd = 99; j.monstruos.push(m); window.__m = m; } }, conMon);
  await limpiar(false); await p.waitForTimeout(1200);
  // la caja: alrededor del dibujo de la pieza, recortada al lienzo
  const caja = await p.evaluate((esc) => { const cv = document.getElementById('juego'), r = cv.getBoundingClientRect(), o = window.__o, c = window.__aPant(o.cx + 0.5, o.cy + 0.5);
    const wpx = esc.startsWith('casa') ? 220 : 80, arriba = esc.startsWith('casa') ? 360 : 140;
    let x = Math.round(c[0]) - wpx, y = Math.round(c[1]) - arriba, w = wpx * 2, hh = arriba + 30;
    const L = r.left, T = r.top; if (x < L) { w -= L - x; x = L; } if (y < T) { hh -= T - y; y = T; } w = Math.min(w, r.right - x); hh = Math.min(hh, r.bottom - 110 - y);
    return { x, y, width: w, height: hh }; }, esc);
  await p.evaluate((caja) => { const cv = document.getElementById('juego'), r = cv.getBoundingClientRect(), k = cv.width / r.width;
    window.__w = Math.round(caja.width * k); window.__k = k;
    window.__foto = () => cv.getContext('2d').getImageData(Math.round((caja.x - r.left) * k), Math.round((caja.y - r.top) * k), Math.round(caja.width * k), Math.round(caja.height * k)).data;
    window.__dist = (A, B, i) => Math.abs(A[i * 4] - B[i * 4]) + Math.abs(A[i * 4 + 1] - B[i * 4 + 1]) + Math.abs(A[i * 4 + 2] - B[i * 4 + 2]);
    window.__caja = caja; }, caja);
  // silueta de la pieza: con y sin ella (con el héroe ya en su sitio: la ventana de lo alto también se aparta)
  await p.evaluate(() => { window.__con = window.__foto(); });
  await p.evaluate(() => { const z = window.__juego().zona; window.__i = z.objetos.indexOf(window.__o); z.objetos.splice(window.__i, 1); }); await p.waitForTimeout(500); await p.evaluate(() => { window.__sin = window.__foto(); });
  await p.evaluate(() => { window.__juego().zona.objetos.splice(window.__i, 0, window.__o); }); await p.waitForTimeout(600);
  const nm = await p.evaluate((esc) => { const N = window.__con.length / 4, mk = new Uint8Array(N), W = window.__w, k = window.__k, cj = window.__caja; let n = 0;
    // la ventana de lo alto (con el héroe detrás) no cuenta: ahí se ve lo de atrás a propósito
    const h = window.__juego().heroe, hp = window.__aPant(h.x, h.y), zm = (window.__vista?.().zm ?? window.__vista?.().ZM ?? 1);
    const ex = (hp[0] - cj.x) * k, ey = (hp[1] - cj.y) * k - 34 * k * zm, rx = 46 * k * zm, ry = 60 * k * zm;
    for (let i = 0; i < N; i++) if (window.__dist(window.__con, window.__sin, i) > 45) { if (esc !== 'muro') { const x = i % W, y = (i / W) | 0; if (((x - ex) / rx) ** 2 + ((y - ey) / ry) ** 2 < 1) continue; } mk[i] = 1; n++; }
    window.__mask = mk; return n; }, esc);
  await limpiar(true); await p.waitForTimeout(1200); await p.evaluate(() => { window.__base = window.__foto(); });
  if (process.env.FOTO) await p.screenshot({ path: `${dirF}/base.png`, clip: caja });
  ok.ids.unshift('(nada)');
  const res = [], modos = process.env.UNA ? [false] : [true, false];
  for (const id of ok.ids) { const fila = { id };
    for (const viejo of modos) { await limpiar(true); await p.waitForTimeout(400);
      await p.evaluate(async ([id, viejo]) => { const j = window.__juego(), h = j.heroe, M = window.__mundo, C = await import('/src/datos/clases.ts'), hb = C.HABILIDADES.find((x) => x.id === id) || {}; window.__poderesEncima = viejo; window.__bajoLoAltoN = 0; window.__bajoLoAltoMs = { ms: 0, n: 0 };
        if (id !== '(nada)') M.usarHabilidad(j, id, window.__m.x, window.__m.y, window.__m, false); }, [id, viejo]);
      let peor = 0, nf = 0, peorF = -1; for (const ms of [300, 250, 350, 500]) { await p.waitForTimeout(ms);
        const fr = await p.evaluate(() => {
          const f = window.__foto(), B = window.__base, mk = window.__mask, W = window.__w, H = mk.length / W, Q = 4, bw = Math.floor(W / Q), bh = Math.floor(H / Q);
          const bloques = (D) => { const o = new Float32Array(bw * bh).fill(-1); for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) { let s = 0, n = 0; for (let dy = 0; dy < Q; dy++) for (let dx = 0; dx < Q; dx++) { const i = (y * Q + dy) * W + x * Q + dx; if (mk[i]) { s += D[i * 4] * 0.3 + D[i * 4 + 1] * 0.6 + D[i * 4 + 2] * 0.1; n++; } } if (n >= Q * Q * 0.75) o[y * bw + x] = s / n; } return o; };
          const a = bloques(B), c = bloques(f); let sab = 0, saa = 0, scc = 0;
          for (let y = 0; y < bh; y++) for (let x = 0; x < bw - 1; x++) { const i = y * bw + x; if (a[i] < 0 || a[i + 1] < 0) continue; const da = a[i] - a[i + 1], dc = c[i] - c[i + 1]; sab += da * dc; saa += da * da; scc += dc * dc; }
          for (let y = 0; y < bh - 1; y++) for (let x = 0; x < bw; x++) { const i = y * bw + x; if (a[i] < 0 || a[i + bw] < 0) continue; const da = a[i] - a[i + bw], dc = c[i] - c[i + bw]; sab += da * dc; saa += da * da; scc += dc * dc; }
          return 1 - Math.max(0, sab / Math.sqrt(Math.max(1, saa * scc))); });
        if (process.env.FOTO && id !== '(nada)') await p.screenshot({ path: `${dirF}/${viejo ? 'antes' : 'ahora'}_${id}_${nf}.png`, clip: caja });
        if (fr > peor) { peor = fr; peorF = nf; } nf++; }
      fila[viejo ? 'na' : 'nn'] = await p.evaluate(() => window.__bajoLoAltoN); if (!viejo) fila.ms = await p.evaluate(() => +(window.__bajoLoAltoMs.ms / Math.max(1, window.__bajoLoAltoMs.n)).toFixed(3)); fila[viejo ? 'antes' : 'ahora'] = Math.round(peor * 100); fila[viejo ? 'fa' : 'fn'] = peorF; await p.waitForTimeout(600); }
    res.push(fila); }
  await p.evaluate(() => { window.__poderesEncima = false; });
  console.log(clase, esc, modo, ok.obj, 'silueta', nm, 'px');
  for (const r of res) console.log('  ' + r.id.padEnd(24), r.antes !== undefined ? 'antes ' + String(r.antes).padStart(3) + '%' : '', ' ahora', String(r.ahora).padStart(3) + '%', '  montadas', r.na ?? '-', ' ms', r.ms ?? '-', r.ahora >= 25 ? '  <<<' : '');
  fs.mkdirSync('/tmp/requiem-pruebas/tapado_b', { recursive: true });
  fs.writeFileSync(`/tmp/requiem-pruebas/tapado_b/${clase}_${esc}_${process.env.ET || 'r'}.json`, JSON.stringify({ clase, esc, modo, nm, res }, null, 1));
  if (errs.length) console.log('errores', errs.slice(0, 3)); await b.close(); })();
