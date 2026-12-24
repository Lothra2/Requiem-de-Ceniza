// Coherencia de los cuerpos con el mundo (modo B contra el de siempre): por zona pone al héroe, a los enemigos más cercanos, al
// jefe (si la zona tiene) y a la gente (en los pueblos) en cuadro, pinta el mundo con el reloj quieto y mide cada cuerpo contra lo
// que tiene alrededor: luz media, saturación, calidez (r - b), el salto de luz en el canto de la silueta y lo oscuro del contorno.
// Uso: CHROMIUM=... URL=http://127.0.0.1:5196/ node juego/herramientas/t2800_coherencia.cjs <etiqueta> [b|actual] [zonas]
//   NOCHE=1 sube la oscuridad de las zonas de afuera a 0,85, LUZ=1 fuerza la luz avanzada (en la nube va por software, lento),
//   BANDERAS=__x,__y desde el arranque. Salida: /tmp/requiem-pruebas/coherencia/<etiqueta>/<modo>/{datos.json,<zona>.png}
const fs = require('fs');
const { entrar } = require('./comun_pruebas.cjs');
const et = process.argv[2] || 'prueba', modo = process.argv[3] || 'b';
const ZONAS = (process.argv[4] || 'a1_paramo,a1_paramo@noche,a1_cripta,a1_cata1,a1_guarida1,a1_mina1,a1_guarida,a2_dunas,a3_selva,a4_picos,a5_llanuras,a6_criptas,a7_cielo,a1_refugio,a2_oasis').split(',');
const DIR = `/tmp/requiem-pruebas/coherencia/${et}/${modo}`; fs.mkdirSync(DIR, { recursive: true });
(async () => {
  const base = (process.env.URL || 'http://127.0.0.1:5196/') + (modo === 'b' ? '?modo=b' : '');
  let { b, p, errs } = await entrar('pc', 'templario', 20, base);
  if (process.env.LUZ) await p.evaluate(() => { window.__lab.on = true; });
  const res = {};
  // (si Vite recarga la página a mitad, otra sesión editando: se vuelve a entrar y se repite la zona)
  for (const zz of ZONAS) for (let intento = 0; intento < 3; intento++) try { await medirZona(zz); break; } catch (e) {
    console.log('  (se repite', zz, String(e.message).slice(0, 80) + ')'); try { await b.close(); } catch { /* nada */ }
    for (let k = 0; k < 4; k++) try { ({ b, p, errs } = await entrar('pc', 'templario', 20, base)); break; } catch { /* otra vez */ } if (process.env.LUZ) await p.evaluate(() => { window.__lab.on = true; });
  }
  async function medirZona(zz) {
    const [zona, var_] = zz.split('@');
    await p.evaluate((z) => { window.__camaraLenta = 1; window.__ir(z, ''); }, zona);
    for (let i = 0; i < 60; i++) { await p.waitForTimeout(500); const ok = await p.evaluate((z) => window.__estado() === 'juego' && window.__juego().zona.id === z, zona); if (ok) break; }
    await p.waitForTimeout(2500);
    // los cuerpos en cuadro: los 4 enemigos más cercanos (y el jefe) alrededor del héroe, la gente del pueblo ya está
    await p.evaluate((noche) => {
      const j = window.__juego(), h = j.heroe; const z = j.zona;
      if (noche) z.oscuridad = 0.85;
      h.dir = 's';
      // el héroe lejos de la puerta (su luz manda), en un claro de 7 x 7 a 8 a 16 casillas
      const libre = (x, y) => { const cx = Math.floor(x), cy = Math.floor(y); if (cx < 0 || cy < 0 || cx >= z.W || cy >= z.H) return false; const b = z.bloq[cy * z.W + cx]; return b === 0 || b === 3; };
      const claro = (x, y) => { for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) if (!libre(x + dx, y + dy)) return false; return true; };
      if (z.tipo !== 'pueblo') { let hecho = false; for (let r = 8; r <= 16 && !hecho; r++) for (let a = 0; a < 24 && !hecho; a++) { const x = Math.floor(h.x + r * Math.cos(a / 24 * 6.283)) + 0.5, y = Math.floor(h.y + r * Math.sin(a / 24 * 6.283)) + 0.5; if (claro(x, y)) { h.x = x; h.y = y; hecho = true; } } }
      h.vida = h.vidaMax ?? h.vida; return 0; }, var_ === 'noche');
    await p.waitForTimeout(1600);
    await p.evaluate(() => { window.__camaraLenta = 0; }); // (el mundo quieto: nadie pelea mientras se mide)
    const info = await p.evaluate(() => {
      const j = window.__juego(), h = j.heroe; const z = j.zona;
      const vivos = j.monstruos.filter((m) => !m.muerto && !m.dueno);
      vivos.sort((a, c) => Math.hypot(a.x - h.x, a.y - h.y) - Math.hypot(c.x - h.x, c.y - h.y));
      const jefe = vivos.find((m) => m.def.jefe || m.calidad >= 3);
      // (los mismos tipos en cada corrida: uno de cada tipo de la zona, por nombre; la población cambia de sesión a sesión)
      const tipos = new Map(); for (const m of vivos) if (m !== jefe && !tipos.has(m.def.sprite)) tipos.set(m.def.sprite, m);
      const elegidos = [...tipos.keys()].sort().slice(0, 4).map((k) => tipos.get(k)); if (jefe) elegidos.push(jefe);
      const offs = [[-2.5, 1.5], [2, -2.5], [2.8, 1.6], [-1.5, -3], [3.2, 3.4]];
      elegidos.forEach((m, i) => { const [dx, dy] = offs[i]; m.x = h.x + dx; m.y = h.y + dy; m.acc = 'quieto'; m.estado = 'dormido'; m.dir = 's'; m.t = 0; });
      return { n: elegidos.length, ids: elegidos.map((m) => m.id), tipos: elegidos.map((m) => m.def.sprite), jefe: jefe?.def?.sprite ?? null, npcs: j.npcs.length, osc: z.oscuridad };
    });
    // que bajen los atlas de los que se movieron
    for (let i = 0; i < 6; i++) { await p.evaluate(() => { const j = window.__juego(); window.__pintarMundo(j, false, false, 100); }); await p.waitForTimeout(700); }
    const med = await p.evaluate((ids) => {
      const j = window.__juego(); const cv = document.getElementById('juego'); window.__cajas = [];
      window.__pintarMundo(j, false, false, 100);
      const cajas = window.__cajas; window.__cajas = null;
      const W = cv.width, H = cv.height, px = cv.getContext('2d').getImageData(0, 0, W, H).data;
      const dueno = new Int16Array(W * H).fill(-1);
      const mc = document.createElement('canvas'); mc.width = W; mc.height = H; const g = mc.getContext('2d');
      const cuerpos = [];
      cajas.forEach((c, k) => {
        const q = c.q; const im = q.img; if (!im) return;
        g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.setTransform(c.m); g.imageSmoothingEnabled = false;
        const e = c.esc; if (e === 1) g.drawImage(im, q.x, q.y, q.w, q.h, Math.round(c.x - q.ax), Math.round(c.y - q.ay), q.w, q.h); else g.drawImage(im, q.x, q.y, q.w, q.h, c.x - q.ax * e, c.y - q.ay * e, q.w * e, q.h * e);
        const a = g.getImageData(0, 0, W, H).data;
        let x0 = W, y0 = H, x1 = -1, y1 = -1;
        for (let i = 0; i < W * H; i++) if (a[i * 4 + 3] > 128) { dueno[i] = k; const x = i % W, y = (i / W) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
        if (x1 < 0) return;
        const pie = c.m.f + c.y * c.m.d; // (el ancla en el lienzo)
        cuerpos.push({ k, tipo: c.tipo, sp: c.sp, x0, y0, x1, y1, pie: Math.round(pie) });
      });
      const L = (i) => 0.2126 * px[i * 4] + 0.7152 * px[i * 4 + 1] + 0.0722 * px[i * 4 + 2];
      const S = (i) => { const r = px[i * 4], gg = px[i * 4 + 1], bb = px[i * 4 + 2], mx = Math.max(r, gg, bb), mn = Math.min(r, gg, bb); return mx > 6 ? (mx - mn) / mx : 0; };
      const RB = (i) => px[i * 4] - px[i * 4 + 2];
      const hc = cuerpos.find((c) => c.tipo === 'heroe'); const hx = hc ? (hc.x0 + hc.x1) / 2 : W / 2, hy = hc ? hc.pie : H / 2;
      for (let i = cuerpos.length - 1; i >= 0; i--) { const c = cuerpos[i]; if (c.tipo === 'monstruo' && !ids.includes(cajas[c.k].id)) { cuerpos.splice(i, 1); continue; } if (Math.abs((c.x0 + c.x1) / 2 - hx) > 330 || Math.abs(c.pie - hy) > 230) cuerpos.splice(i, 1); }
      const sal = [];
      for (const c of cuerpos) {
        let n = 0, sl = 0, ss = 0, srb = 0, ne = 0, se = 0, nb = 0, sb = 0, nr = 0, rl = 0, rs = 0, rrb = 0;
        const ls = [];
        for (let y = c.y0; y <= c.y1; y++) for (let x = c.x0; x <= c.x1; x++) {
          const i = y * W + x; if (dueno[i] !== c.k) continue;
          n++; const l = L(i); sl += l; ss += S(i); srb += RB(i); ls.push(l);
          // el canto: un vecino que no es de ningún cuerpo
          for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue; const q = yy * W + xx; if (dueno[q] >= 0) continue; if (yy > c.pie - 3) continue; ne++; se += Math.abs(l - L(q)); nb++; sb += l; break; }
        }
        // el anillo de alrededor: de 3 a 14 puntos de la caja, fuera de todo cuerpo y por arriba de los pies (sin la sombra)
        const m = 14;
        for (let y = Math.max(0, c.y0 - m); y <= Math.min(H - 1, c.pie - 3); y++) for (let x = Math.max(0, c.x0 - m); x <= Math.min(W - 1, c.x1 + m); x++) {
          const i = y * W + x; if (dueno[i] >= 0) continue;
          const dx = x < c.x0 ? c.x0 - x : x > c.x1 ? x - c.x1 : 0, dy = y < c.y0 ? c.y0 - y : 0; const d = Math.max(dx, dy);
          if (d < 3 && (x >= c.x0 && x <= c.x1)) { /* dentro de la caja pero fuera del cuerpo: también vale */ }
          nr++; rl += L(i); rs += S(i); rrb += RB(i);
        }
        if (n < 40 || nr < 40) continue;
        ls.sort((a, b) => a - b);
        sal.push({ tipo: c.tipo, sp: c.sp, n, luz: sl / n, con: ls[Math.floor(n * 0.9)] - ls[Math.floor(n * 0.1)], sat: ss / n, rb: srb / n, canto: ne ? se / ne : 0, borde: nb ? sb / nb : 0, fondo: rl / nr, fsat: rs / nr, frb: rrb / nr });
      }
      return { sal, hx, hy, W, H };
    }, info.ids);
    await p.screenshot({ path: `${DIR}/${zz.replace('@', '_')}.png` });
    res[zz] = { info, med: med.sal, hx: med.hx, hy: med.hy, W: med.W, H: med.H };
    const f = (v) => v.toFixed(0);
    console.log(zz, JSON.stringify(info), med.sal.map((c) => `${c.tipo[0]}:${c.sp.slice(0, 10)} luz ${f(c.luz)}/${f(c.fondo)} canto ${f(c.canto)} borde ${f(c.borde)} sat ${c.sat.toFixed(2)}/${c.fsat.toFixed(2)} rb ${f(c.rb)}/${f(c.frb)}`).join(' | '));
  }
  await p.evaluate(() => { window.__camaraLenta = 1; });
  fs.writeFileSync(`${DIR}/datos.json`, JSON.stringify(res, null, 1));
  if (errs.length) console.log('errores', errs.slice(0, 5));
  await b.close();
})();
