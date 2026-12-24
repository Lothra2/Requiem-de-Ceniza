// Pueblo vivo en el juego (1 dic 2026): en los siete pueblos, cada PNJ con oficio trabaja junto a su taller, los que
// caminan van y vuelven por su ruta sin meterse en nada ni irse lejos, al acercarse el héroe lo miran, y se les puede hablar
// con un clic (o un toque) de verdad mientras trabajan o caminan: dejan lo suyo, lo miran y vuelven a lo suyo al irse.
// Uso: CHROMIUM=... URL=http://127.0.0.1:5206/ node juego/herramientas/t2500_pueblo_vivo.cjs [pc|movil] [zonas] [etiqueta]
//   FOTOS=1 saca las tiras de cada PNJ (12 cuadros) y la vista de cada pueblo en /tmp/requiem-pruebas/dinamica/pueblo/<etiqueta>.
//   BANDERAS=__puebloQuieto el antes (no se revisa el oficio, solo los clics).
const { entrar } = require('./comun_pruebas.cjs');
const fs = require('fs');
const vista = process.argv[2] || 'pc';
const ZONAS = (process.argv[3] || 'a1_refugio,a2_oasis,a3_muelle,a4_fortin,a5_bastion,a6_barco,a7_campamento').split(',');
const ET = process.argv[4] || 'ahora';
const DIR = `/tmp/requiem-pruebas/dinamica/pueblo/${ET}_${vista}`; fs.mkdirSync(DIR, { recursive: true });
const ANTES = (process.env.BANDERAS || '').includes('__puebloQuieto');
let fallas = 0; const ok = (n, c, x = '') => { console.log((c ? 'ok   ' : 'FALLA') + ' ' + n + ' ' + (typeof x === 'string' ? x : JSON.stringify(x))); if (!c) fallas++; };
(async () => {
  const { b, p, tap, errs, tactil } = await entrar(vista, 'templario', 40, process.env.URL || 'http://127.0.0.1:5206/', 'd.actosHechos=[1,2,3,4,5,6];d.acto=7;d.misiones=Object.assign(d.misiones||{}, {});');
  const est = () => p.evaluate(() => window.__pueblo());
  // el héroe a un sitio libre a `r` celdas de (x, y) por el lado de la cámara (así queda en pantalla y lejos del panel)
  const ponerHeroe = (x, y, r) => p.evaluate(([x, y, r]) => { const j = window.__juego(), z = j.zona; for (let k = 0; k < 40; k++) { const a = 0.6 + k * 0.37, X = Math.floor(x + Math.cos(a) * r), Y = Math.floor(y + Math.sin(a) * r); if (X > 2 && Y > 2 && X < z.W - 2 && Y < z.H - 2 && !z.bloq[Y * z.W + X]) { const h = j.heroe; h.x = X + 0.5; h.y = Y + 0.5; h.camino = null; h.destino = null; h.hablar = null; return [X, Y]; } } return null; }, [x, y, r]);
  // (la nube va cargada y el juego corre a veces a un tercio: se espera en tiempo del juego, no del reloj)
  const esperar = (seg) => p.evaluate(async (seg) => { const t0 = window.__juego().t, r0 = performance.now(); while (window.__juego().t - t0 < seg && performance.now() - r0 < seg * 6000) await new Promise((r) => setTimeout(r, 50)); }, seg);
  const resumen = [];
  for (const zid of ZONAS) {
    await p.evaluate((z) => window.__ir(z, 'centro'), zid); await p.waitForTimeout(2500);
    let e0 = await est();
    // el héroe lejos de todos (a 16 del medio del pueblo) para ver a cada uno en lo suyo
    const cx = e0.reduce((a, n) => a + n.x, 0) / e0.length, cy = e0.reduce((a, n) => a + n.y, 0) / e0.length;
    await p.evaluate(([x, y]) => { const j = window.__juego(), z = j.zona, h = j.heroe; let mejor = null, md = -1;
      // el sitio libre a 15 a 24 del medio que quede más lejos de todos los PNJ y de las rutas de los que caminan
      const gente = window.__pueblo().flatMap((n) => n.ruta ? [[n.ruta[0][0], n.ruta[0][1]], [n.ruta[1][0], n.ruta[1][1]], [n.x, n.y]] : [[n.x, n.y]]);
      for (let k = 0; k < 160; k++) { const a = k * 0.39, r = 15 + (k % 10), X = Math.floor(x + Math.cos(a) * r), Y = Math.floor(y + Math.sin(a) * r); if (X < 3 || Y < 3 || X > z.W - 3 || Y > z.H - 3 || z.bloq[Y * z.W + X]) continue; const d = Math.min(...gente.map(([a, b]) => Math.hypot(a - X, b - Y))); if (d > md) { md = d; mejor = [X, Y]; } }
      if (mejor) { h.x = mejor[0] + 0.5; h.y = mejor[1] + 0.5; h.camino = null; h.destino = null; } }, [cx, cy]); await esperar(4);
    // 24 s de muestras cada 0,25 s: dónde está cada uno, qué hace y si pisa algo
    // (7 dic 2026) y en cada muestra, las siluetas que se dibujaron de verdad (la caja del cuadro que se ve, `__cajas` de escena.ts):
    // ningún par de PNJ ni un PNJ con el baúl, la piedra de viaje o una salida pueden pisarse en la pantalla
    const solapesVistos = [];
    const muestras = await p.evaluate(async () => { const out = [], sol = []; const caja = (c) => { const e = c.esc || 1, q = c.q; return [c.x - q.ax * e, c.y - q.ay * e, c.x + (q.w - q.ax) * e, c.y + (q.h - q.ay) * e]; };
      for (let i = 0; i < 96; i++) { const t0 = window.__juego().t, r0 = performance.now(); while (window.__juego().t - t0 < 0.25 && performance.now() - r0 < 2000) await new Promise((r) => setTimeout(r, 30)); const j = window.__juego(), z = j.zona; out.push(window.__pueblo().map((n) => ({ ...n, bloq: z.bloq[Math.floor(n.y) * z.W + Math.floor(n.x)] })));
        window.__cajas = []; await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); const cs = [...new Map((window.__cajas || []).filter((c) => c.tipo === 'npc').map((c) => [c.id, c])).values()]; window.__cajas = null; // (dos cuadros: el último de cada uno)
        const ids = new Map(j.npcs.map((n) => [n.id, n])), bs = cs.map((c) => ({ n: ids.get(c.id), b: caja(c), c })).filter((o) => o.n);
        for (let a = 0; a < bs.length; a++) for (let b = a + 1; b < bs.length; b++) { const A = bs[a].b, B = bs[b].b, va = (n) => /va|fuego|vuelve/.test(n.vivo?.rut?.q ?? '') || n.vivo?.accVis === 'caminar'; if (va(bs[a].n) || va(bs[b].n)) continue; if (A[0] < B[2] && B[0] < A[2] && A[1] < B[3] && B[1] < A[3]) sol.push(bs[a].n.npc + '/' + bs[b].n.npc); }
        // lo fijo en el mismo espacio del dibujo: el corrimiento sale de un PNJ dibujado
        const fj = window.__cajasPueblo()?.fijos ?? [];
        if (bs.length) { const o = bs[0], ox = o.c.x - (o.n.x - o.n.y) * 16, oy = o.c.y - (o.n.x + o.n.y) * 8;
          for (const f of fj) { const fx = ox + (f.x - f.y) * 16, fy = oy + (f.x + f.y) * 8, F = [fx + f.c[0], fy + f.c[1], fx + f.c[2], fy + f.c[3]]; for (const q of bs) { if (/va|fuego|vuelve/.test(q.n.vivo?.rut?.q ?? '') || q.n.vivo?.accVis === 'caminar') continue; const A = q.b; if (A[0] < F[2] && F[0] < A[2] && A[1] < F[3] && F[1] < A[3]) sol.push(q.n.npc + '/fijo@' + f.x.toFixed(0) + ',' + f.y.toFixed(0)); } } } }
      window.__solapesMuestra = [...new Set(sol)]; return out; });
    solapesVistos.push(...(await p.evaluate(() => window.__solapesMuestra)));
    // y sin depender de quién quedó en la pantalla: cada PNJ (todas sus acciones y rumbos) contra los demás y lo fijo, también en
    // cada punto de la ruta del que camina, cada cuarto de celda
    const estatico = await p.evaluate(() => { const c = window.__cajasPueblo(), out = []; const px = (x, y) => [(x - y) * 16, (x + y) * 8];
      const pisa = (a, x1, y1, b, x2, y2) => { const [ax, ay] = px(x1, y1), [bx, by] = px(x2, y2); return ax + a[0] < bx + b[2] && bx + b[0] < ax + a[2] && ay + a[1] < by + b[3] && by + b[1] < ay + a[3]; };
      const puntos = (g) => { if (!g.ruta) return [[g.x, g.y]]; const r = [], R = g.ruta; for (let k = 1; k < R.length; k++) { const [x0, y0] = R[k - 1], [x1, y1] = R[k], l = Math.hypot(x1 - x0, y1 - y0), m = Math.max(1, Math.ceil(l * 4)); for (let q = 0; q <= m; q++) r.push([x0 + (x1 - x0) * q / m, y0 + (y1 - y0) * q / m]); } return r; };
      for (let a = 0; a < c.gente.length; a++) { const A = c.gente[a], pa = puntos(A);
        for (let b = a + 1; b < c.gente.length; b++) { const B = c.gente[b], pb = puntos(B); if (pa.some(([x, y]) => pb.some(([X, Y]) => pisa(A.c, x, y, B.c, X, Y)))) out.push(A.id + '/' + B.id); }
        for (const f of c.fijos) if (pa.some(([x, y]) => pisa(A.c, x, y, f.c, f.x, f.y))) out.push(A.id + '/fijo@' + f.x.toFixed(0) + ',' + f.y.toFixed(0)); }
      return out; });
    if (!ANTES) { ok(`${zid} nadie se pisa en la pantalla (lo dibujado, 24 s)`, !solapesVistos.length, [...new Set(solapesVistos)]); ok(`${zid} nadie se pisa en la pantalla (cada acción, rumbo y punto de la ruta)`, !estatico.length, estatico); }
    const ids = muestras[0].map((n) => n.id);
    // (el pueblo grande, 7 dic 2026: todo está 1,7 veces más lejos, la ruta también)
    const K = await p.evaluate(() => (window.__juego().zona.objetos.some((o) => /_g$/.test(o.id)) ? 1.7 : 1));
    for (const id of ids) {
      const s = muestras.map((m) => m.find((n) => n.id === id)).filter(Boolean);
      const of = s[0].oficio, ruta = s[0].ruta;
      const accs = [...new Set(s.map((n) => n.acc))];
      const pisa = s.filter((n) => n.bloq === 1 || n.bloq === 2).length;
      const x0 = Math.min(...s.map((n) => n.x)), x1 = Math.max(...s.map((n) => n.x)), y0 = Math.min(...s.map((n) => n.y)), y1 = Math.max(...s.map((n) => n.y));
      const anda = s.filter((n) => n.acc === 'caminar').length;
      let pasos = 0; for (let i = 1; i < s.length; i++) pasos += Math.hypot(s[i].x - s[i - 1].x, s[i].y - s[i - 1].y);
      resumen.push({ zid, id, of, accs, ruta: ruta ? ruta[2] : 0, pasos: +pasos.toFixed(1), caja: +Math.max(x1 - x0, y1 - y0).toFixed(1) });
      ok(`${zid} ${id} no pisa nada`, pisa === 0, `${pisa} muestras sobre algo`);
      if (ANTES) continue;
      // (24 dic 2026, las aldeas vivas: cada tanto deja el oficio un momento, `rutina`: se estira, levanta la cabeza, conversa o va al fuego y vuelve. Entre el oficio y sus
      //  rutinas tiene que estar casi todo el tiempo, y si no se fue al fuego, más de la mitad en lo suyo)
      if (of) { const enOf = s.filter((n) => n.acc === of).length, enRu = s.filter((n) => n.acc !== of && n.rutina).length, fue = s.some((n) => /va|fuego|vuelve/.test(n.rutina || '')); ok(`${zid} ${id} trabaja (${of})`, enOf + enRu > s.length * 0.85 && (fue || enOf > s.length * 0.5), `${accs} oficio ${enOf}, rutina ${enRu} de ${s.length}${fue ? ' (fue al fuego)' : ''}`); }
      if (ruta) { ok(`${zid} ${id} camina`, anda > 10 && pasos > 6, `anda ${anda}/${s.length}, ${pasos.toFixed(1)} celdas`); ok(`${zid} ${id} no se va lejos`, Math.max(x1 - x0, y1 - y0) < 17 * K, `caja ${Math.max(x1 - x0, y1 - y0).toFixed(1)}`); }
      if (!of && !ruta && !ANTES) console.log(`     ${zid} ${id}: en su reposo`);
    }
    // ¿tiene cada pueblo quien camine?
    if (!ANTES) ok(`${zid} alguien camina`, resumen.some((r) => r.zid === zid && r.ruta > 0));
    if (process.env.FOTOS) {
      await p.screenshot({ path: `${DIR}/${zid}_lejos.png` });
      // tiras: 12 cuadros de cada PNJ (cada 0,14 s), recortados alrededor de él
      for (const id of ids) {
        const pos = await p.evaluate((id) => { const n = window.__juego().npcs.find((q) => q.npc === id); return n ? [n.x, n.y] : null; }, id); if (!pos) continue;
        await ponerHeroe(pos[0], pos[1], 9); await esperar(3.2);
        for (let k = 0; k < 12; k++) {
          const c = await p.evaluate((id) => { const n = window.__juego().npcs.find((q) => q.npc === id); return window.__aPant(n.x, n.y - 0.9); }, id);
          await p.screenshot({ path: `${DIR}/tira_${zid}_${id}_${String(k).padStart(2, '0')}.png`, clip: { x: Math.max(0, c[0] - 70), y: Math.max(0, c[1] - 90), width: 140, height: 150 } });
          await esperar(0.14);
        }
      }
    }
    // clic de verdad en cada uno mientras trabaja o camina: le habla, deja lo suyo y lo mira; al irse vuelve a lo suyo
    for (const id of ids) {
      const pos = await p.evaluate((id) => { const n = window.__juego().npcs.find((q) => q.npc === id); return [n.x, n.y]; }, id);
      await ponerHeroe(pos[0], pos[1], 5.6); await esperar(3);
      const antes = (await est()).find((n) => n.id === id);
      const c = await p.evaluate((id) => { const n = window.__juego().npcs.find((q) => q.npc === id), v = window.__vista(), k = (document.getElementById('juego').getBoundingClientRect().width / v.W) * (v.ZM || 1), a = window.__aPant(n.x, n.y); return [a[0], a[1] - 26 * k]; }, id); // (al cuerpo, que es adonde va el dedo: apuntando a los pies de uno que camina, cuando el toque llega ya no está)
      const toca = async (c) => { if (tactil) await p.touchscreen.tap(c[0], c[1]); else { await p.mouse.move(c[0], c[1]); await p.waitForTimeout(120); await p.mouse.click(c[0], c[1]); } };
      await toca(c); let abierto = false;
      // (al que camina se le puede errar con la nube a tres cuadros por segundo: para cuando el toque llega ya dio dos pasos. Como haría cualquiera, se lo vuelve a tocar donde está, hasta dos veces más)
      for (let v = 0; v < 3 && !abierto; v++) {
        if (v) { if (antes.acc !== 'caminar') break; const q = await p.evaluate((id) => { const n = window.__juego().npcs.find((q) => q.npc === id), v = window.__vista(), k = (document.getElementById('juego').getBoundingClientRect().width / v.W) * (v.ZM || 1), a = window.__aPant(n.x, n.y), h = window.__juego().heroe; return [a[0], a[1] - 26 * k, Math.hypot(n.x - h.x, n.y - h.y)]; }, id); if (q[2] > 8) await ponerHeroe(...(await p.evaluate((id) => { const n = window.__juego().npcs.find((q) => q.npc === id); return [n.x, n.y]; }, id)), 5.6), await esperar(1); await toca(await p.evaluate((id) => { const n = window.__juego().npcs.find((q) => q.npc === id), v = window.__vista(), k = (document.getElementById('juego').getBoundingClientRect().width / v.W) * (v.ZM || 1), a = window.__aPant(n.x, n.y); return [a[0], a[1] - 26 * k]; }, id)); }
        for (let k = 0; k < (v ? 40 : antes.acc === 'caminar' ? 30 : 60) && !abierto; k++) { await p.waitForTimeout(200); abierto = await p.evaluate((id) => window.__ui.npc === id && !!(window.__ui.izq || window.__ui.der), id); }
      }
      let mientras = (await est()).find((n) => n.id === id);
      let mira = 180; for (let k = 0; k < 14 && (mira > 46 || mientras.acc !== 'quieto'); k++) { if (k) { await p.waitForTimeout(140); mientras = (await est()).find((n) => n.id === id); } mira = await p.evaluate((id) => { const j = window.__juego(), n = j.npcs.find((q) => q.npc === id), h = j.heroe; const a = Math.atan2(h.y - n.y, h.x - n.x), V = { se: [1, 0], s: [1, 1], so: [0, 1], o: [-1, 1], no: [-1, 0], n: [-1, -1], ne: [0, -1], e: [1, -1] }[n.dir]; const b = Math.atan2(V[1], V[0]); return Math.abs(((a - b) * 180 / Math.PI + 540) % 360 - 180); }, id); } // (se da vuelta marcando el paso, de a un rumbo: se le da poco más de un segundo)
      const pk = abierto ? null : await p.evaluate(() => [window.__pick && window.__pick(), window.__ui.izq, window.__ui.der, window.__ui.npc]);
      if (!abierto) await p.screenshot({ path: `${DIR}/falla_${zid}_${id}.png` });
      ok(`${zid} ${id} se le habla con ${tactil ? 'un toque' : 'un clic'} mientras ${antes.acc}`, abierto, abierto ? antes.acc : { acc: antes.acc, pick: pk });
      if (!ANTES && abierto) ok(`${zid} ${id} deja lo suyo y mira al héroe`, mientras.acc === 'quieto' && mira <= 46, `${mientras.acc}, ${mira.toFixed(0)}°`);
      if (process.env.FOTOS && abierto) await p.screenshot({ path: `${DIR}/habla_${zid}_${id}.png` });
      await p.evaluate(() => { window.__ui.izq = null; window.__ui.mapa = false; window.__ui.der = null; window.__ui.npc = null; });
      if (!ANTES && (antes.oficio || antes.ruta)) {
        const hp = await p.evaluate(() => [window.__juego().heroe.x, window.__juego().heroe.y]);
        await ponerHeroe(hp[0], hp[1], 0.01); await p.evaluate((id) => { const j = window.__juego(), n = j.npcs.find((q) => q.npc === id), h = j.heroe; const dx = h.x - n.x, dy = h.y - n.y, l = Math.hypot(dx, dy) || 1; for (let k = 0; k < 48; k++) { const r = [12, 10, 8][k % 3], an = Math.atan2(dy, dx) + Math.floor(k / 3) * 0.4 * (k % 2 ? 1 : -1), X = Math.floor(n.x + Math.cos(an) * r), Y = Math.floor(n.y + Math.sin(an) * r); if (X > 1 && Y > 1 && X < j.zona.W - 1 && Y < j.zona.H - 1 && !j.zona.bloq[Y * j.zona.W + X]) { h.x = X + 0.5; h.y = Y + 0.5; h.camino = null; h.destino = null; return; } } }, id);
        let vuelve = false; for (let k = 0; k < 80 && !vuelve; k++) { await p.waitForTimeout(250); const n = (await est()).find((q) => q.id === id); vuelve = n.acc !== 'quieto' || (n.ruta && !n.conHeroe); }
        ok(`${zid} ${id} vuelve a lo suyo`, vuelve);
      }
    }
  }
  fs.writeFileSync(`${DIR}/resumen.json`, JSON.stringify(resumen, null, 1));
  const malos = errs.filter((e) => !/favicon|ERR_ABORTED/.test(e)); ok('sin errores en la página', !malos.length, malos.slice(0, 4));
  console.log(fallas ? `${fallas} FALLAS` : 'TODO BIEN'); await b.close(); process.exit(fallas ? 1 : 0);
})();
