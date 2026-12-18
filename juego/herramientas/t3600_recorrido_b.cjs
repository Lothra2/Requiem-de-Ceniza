// Recorrido del B (Fase 5 del plan del 3D): las zonas con `?modo=b`, el héroe en los mismos puntos de t1032 y, en cada punto,
// hasta 5 monstruos de esa zona despiertos a 3 a 5 casillas (los de la zona tal cual, con su cuerpo del B o el de siempre si no
// lo tiene). El héroe no muere. Por zona anota: el modo (falla si no es 'b'), qué monstruos tiene y cuáles no tienen cuerpo B,
// los errores de consola de esa zona y, por foto, cuántos cuerpos se dibujaron sin atlas (silueta) y la altura de cada cuerpo.
//   CHROMIUM=... URL="http://127.0.0.1:5252/?modo=b" node juego/herramientas/t3600_recorrido_b.cjs <etiqueta> [zonas|todas] [puntos]
//   (/tmp/requiem-pruebas/b3d/recorrido/<etiqueta>, con informe.json; BANDERAS= el antes, PUNTOS= otro archivo de puntos)
const { entrar } = require('./comun_pruebas.cjs');
const fs = require('fs');
const et = process.argv[2] || 'ahora', N = +(process.argv[4] || 4);
const BASE = '/tmp/requiem-pruebas/b3d/recorrido', DIR = `${BASE}/${et}`, PUNTOS = process.env.PUNTOS || `${BASE}/puntos.json`; fs.mkdirSync(DIR, { recursive: true });
const puntos = fs.existsSync(PUNTOS) ? JSON.parse(fs.readFileSync(PUNTOS, 'utf8')) : {};
const INF = `${DIR}/informe.json`, informe = fs.existsSync(INF) ? JSON.parse(fs.readFileSync(INF, 'utf8')) : {};
(async () => {
  const { b, p, errs } = await entrar('pc', 'berserker', 40, process.env.URL || 'http://127.0.0.1:5252/?modo=b', "d.id = 'auditoria1'");
  if (process.env.BANDERAS) await p.evaluate((bs) => { for (const k of bs.split(',')) { const [a, v] = k.split('='); window[a] = v === undefined ? true : +v; } }, process.env.BANDERAS);
  const modo = await p.evaluate(() => window.__modoAnim); console.log('modo', modo); if (modo !== 'b' && !process.env.SIN_B) { console.log('NO ES B'); process.exit(1); }
  const bIds = await p.evaluate(async () => { const r = await fetch('./mov/b/manifiesto.json'); const m = await r.json(); return [...new Set(Object.keys(m.m).map((k) => k.split('/')[0]))]; });
  // el héroe no muere ni se queda sin maná, y los monstruos fuera salvo los que se ponen en el punto (window.__vivosR)
  await p.evaluate(() => setInterval(() => { const j = window.__juego && window.__juego(); if (!j || !j.heroe) return; const h = j.heroe; if (!h.__inv) { h.__inv = 1; Object.defineProperty(h, 'vida', { get() { return this.vidaMax; }, set() { /* invulnerable */ }, configurable: true }); } if (h.muerto) { h.muerto = false; h.acc = 'quieto'; h.t = 0; } j.heroe.vida = j.heroe.vidaMax; j.heroe.escudoHueso = 0; const v = window.__vivosR || []; for (const m of j.monstruos) if (!m.dueno && !v.includes(m)) { if (m._v0 === undefined) m._v0 = m.vel; m.estado = 'dormido'; m.vel = 0; m.x = -80; m.y = -80; } else if (v.includes(m)) m.vida = Math.max(m.vida, m.vidaMax * 0.6); }, 50));
  let ZONAS = process.argv[3] && process.argv[3] !== 'todas' ? process.argv[3].split(',') : await p.evaluate(async () => { const A = await import('/src/mundo/actos.ts'); return Object.keys(A.ZONAS); });
  for (const zid of ZONAS) {
    if (informe[zid] && puntos[zid] && puntos[zid].every((q, i) => fs.existsSync(`${DIR}/${zid}_${i}_${q.q}.png`))) continue;
    const e0 = errs.length; let dentro = false;
    try {
      await p.evaluate(() => { window.__vivosR = []; });
      await p.evaluate((z) => window.__ir(z, 'arriba'), zid);
      for (let k = 0; k < 60 && !dentro; k++) { await p.waitForTimeout(500); const e = await p.evaluate((z) => [window.__estado && window.__estado(), window.__juego && window.__juego() && window.__juego().zona && window.__juego().zona.id === z], zid); if (e[0] === 'juego' && e[1]) dentro = true; else if (e[0] && e[0] !== 'juego') { await p.mouse.click(640, 360); await p.keyboard.press('Escape'); } }
    } catch (e) { errs.push('recorrido: ' + e.message); }
    if (!dentro) { console.log(zid, 'no entra'); informe[zid] = { noEntra: true, errores: errs.slice(e0) }; fs.writeFileSync(INF, JSON.stringify(informe, null, 1)); continue; }
    await p.waitForTimeout(800);
    // los de la zona (por su cuerpo): la lista se toma una vez, antes de sacarlos
    const mons = await p.evaluate(() => { const j = window.__juego(); const c = {}; for (const m of j.monstruos) if (!m.dueno && m.def) { const s = m.def.sprite || m.def.id; c[s] = (c[s] || 0) + 1; } return c; });
    let pts = puntos[zid];
    if (!pts) {
      pts = await p.evaluate((N) => {
        const j = window.__juego(), z = j.zona, W = z.W, out = [];
        const libre = (x, y) => x > 1 && y > 1 && x < W - 2 && y < z.H - 2 && z.bloq[y * W + x] === 0;
        out.push({ q: 'entrada', x: Math.floor(j.heroe.x), y: Math.floor(j.heroe.y) });
        const sp = (z.spawns || []).filter((s) => s.tipo !== 'jefe').sort((a, b) => (b.grupos ?? 1) - (a.grupos ?? 1))[0]; if (sp) out.push({ q: 'campamento', x: Math.floor(sp.cx), y: Math.floor(sp.cy) });
        const jf = (z.spawns || []).find((s) => s.tipo === 'jefe'), hi = z.objetos.find((o) => o.id === 'acto_hito');
        if (hi) out.push({ q: 'hito', x: hi.cx + 7, y: hi.cy + 7 }); else if (jf) out.push({ q: 'jefe', x: Math.floor(jf.cx) + 3, y: Math.floor(jf.cy) + 3 });
        let s = 98765 + z.W * 7 + z.H; const rnd = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;
        for (let k = 0; k < 4000 && out.length < N; k++) { const x = Math.floor(rnd() * W), y = Math.floor(rnd() * z.H); if (!libre(x, y) || out.some((o) => Math.hypot(o.x - x, o.y - y) < 30)) continue; out.push({ q: 'azar', x, y }); }
        return out;
      }, N);
      puntos[zid] = pts; fs.writeFileSync(PUNTOS, JSON.stringify(puntos));
    }
    const fotos = [];
    for (let i = 0; i < pts.length; i++) {
      const r = await p.evaluate(async ([s, i]) => {
        const j = window.__juego(), z = j.zona; z.explorado.fill(1); const Z = await import('/src/mundo/zona.ts');
        const c = Z.libreCerca(z, s.x, s.y); j.heroe.x = c[0] + 0.5; j.heroe.y = c[1] + 0.5; j.heroe.camino = null; j.heroe.destino = null;
        // hasta 5 de la zona, distintos cuerpos primero, en corro a 3 a 5 casillas delante (abajo en pantalla) del héroe
        const todos = j.monstruos.filter((m) => !m.dueno && m.vida > 0 && m.def && m.def.calidad !== 4), vistos = new Set(), el = [];
        const off = i * 3; for (let k = 0; k < todos.length && el.length < 5; k++) { const m = todos[(k + off) % todos.length], sp = m.def.sprite || m.def.id; if (!vistos.has(sp)) { vistos.add(sp); el.push(m); } }
        for (let k = 0; k < todos.length && el.length < 5; k++) { const m = todos[(k + off) % todos.length]; if (!el.includes(m)) el.push(m); }
        el.forEach((m, n) => { const a = -1.2 + n * 0.6, d = 5 + (n % 2) * 1.8; const q = Z.libreCerca(z, Math.floor(j.heroe.x + Math.cos(a + 0.785) * d), Math.floor(j.heroe.y + Math.sin(a + 0.785) * d)); m.x = q[0] + 0.5; m.y = q[1] + 0.5; if (m._v0 === undefined) m._v0 = m.vel; m.estado = 'perseguir'; m.objetivo = j.heroe; m.vel = 0; m.camino = null; });
        window.__vivosR = el;
        return el.map((m) => m.def.sprite || m.def.id);
      }, [pts[i], i]);
      await p.waitForTimeout(1600); // (los atlas del B de cada cuerpo bajan quietos en su sitio)
      await p.evaluate(() => { for (const m of window.__vivosR || []) m.vel = m._v0 || 1; });
      await p.waitForTimeout(700);
      const pos = await p.evaluate(() => { const j = window.__juego(), h = j.heroe, a = (e) => window.__aPant(e.x, e.y).map(Math.round); return { heroe: a(h), mons: (window.__vivosR || []).filter((m) => !m.muerto).map((m) => [m.def.sprite || m.def.id, ...a(m)]) }; });
      await p.screenshot({ path: `${DIR}/${zid}_${i}_${pts[i].q}.png` });
      fotos.push({ q: pts[i].q, mons: r, pos });
    }
    await p.evaluate(() => { window.__vivosR = []; });
    const sinB = Object.keys(mons).filter((s) => !bIds.includes(s));
    informe[zid] = { mons, sinB, fotos, errores: errs.slice(e0) };
    fs.writeFileSync(INF, JSON.stringify(informe, null, 1));
    console.log(zid, pts.length, 'sinB', sinB.join(',') || '-', 'err', errs.length - e0);
  }
  console.log('errores', errs.length); await b.close();
})();
