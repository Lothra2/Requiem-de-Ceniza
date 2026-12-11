// Familias con firma (rama movimiento, 11 dic 2026): cada familia contra el héroe en el B, cuadro a cuadro a 25 por segundo con el
// reloj de la prueba. Escenas: agarre (zombis pegados; el héroe tironea a los 1,2 s), agarre2 (le pega al que agarra), rearme (un
// esqueleto cae y se vuelve a armar), remate (cae y el héroe lo pisa), manada (cinco lobos dormidos; el héroe entra en su vista),
// llamada (un cultista y un grupo dormido detrás), bruto (un ogro embiste contra unos barriles y después el pisotón), emboscada (arañas
// en el techo de la cripta) y aparecida (con el héroe encima). Guarda recortes y `datos.json` por escena y lo que contó cada firma
// (`__familias.cuenta`). Uso: CHROMIUM=... URL="http://127.0.0.1:5197/?modo=b" node -r mudo.cjs t3200_familias.cjs <etiqueta> [escenas]
// BANDERAS=__familiasViejas el antes. Salida: /tmp/requiem-pruebas/familias/<etiqueta>/<escena>/
const fs = require('fs'), { execSync } = require('child_process');
const { entrar } = require('./comun_pruebas.cjs');
const et = process.argv[2] || 'prueba', pedidas = (process.argv[3] || 'agarre,agarre2,rearme,remate,manada,llamada,bruto,emboscada,aparecida').split(',');
const VISTA = process.env.VISTA || 'pc';
const BASE = `/tmp/requiem-pruebas/familias/${et}` + (VISTA !== 'pc' ? '_' + VISTA : ''); fs.mkdirSync(BASE, { recursive: true });

// cada escena: zona, armado (en la página, recibe el punto libre g y la vista ancha), cuadros y lo que se hace en ciertos cuadros
const ESC = {
  agarre: { zona: 'a2_dunas', n: 110, cada: `if (j.agarre && !j.agarre.fin && j.agarre.t > 0.9 && !h.camino) M.caminarA(j, h.x - 4, h.y - 4);`, arma: `window.__agarreProb = 1; for (const [dx, dy] of [[0.95, 0.3], [-0.4, 1]]) poner('zombi', g[0] + dx, g[1] + dy, { estado: 'perseguir', cd: 0.1 });`,
    paso: {} },
  agarre2: { zona: 'a2_dunas', n: 110, arma: `window.__agarreProb = 1; poner('zombi', g[0] + 0.95, g[1] + 0.3, { estado: 'perseguir', cd: 0.1, vida: 1e6 });`,
    paso: {}, cada: `if (j.agarre && !j.agarre.fin && j.agarre.t > 0.5) M.danar(j, j.agarre.m, { min: 5, max: 5, elem: 'fisico', deHeroe: true, fuente: h, sinFallo: true, critico: 0 });` },
  rearme: { zona: 'a2_dunas', n: 150, arma: `poner('esqueleto', g[0] + 2.5, g[1] + 0.5, { estado: 'perseguir', cd: 99 });`,
    paso: { 5: `const z = j.monstruos.find((m) => !m.dueno && !m.muerto); M.danar(j, z, { min: z.vida + 1, max: z.vida + 1, elem: 'fisico', deHeroe: true, fuente: h, sinFallo: true, critico: 0 });`, 140: `const z = j.monstruos.find((m) => !m.dueno && !m.muerto); window.__xpAntes = h.d.xp; if (z) M.danar(j, z, { min: z.vida + 1, max: z.vida + 1, elem: 'fisico', deHeroe: true, fuente: h, sinFallo: true, critico: 0 });` } },
  remate: { zona: 'a2_dunas', n: 90, arma: `poner('esqueleto', g[0] + 2.5, g[1] + 0.5, { estado: 'perseguir', cd: 99 });`,
    paso: { 5: `const z = j.monstruos.find((m) => !m.dueno && !m.muerto); M.danar(j, z, { min: z.vida + 1, max: z.vida + 1, elem: 'fisico', deHeroe: true, fuente: h, sinFallo: true, critico: 0 });`, 40: `const z = j.monstruos.find((m) => !m.dueno); M.caminarA(j, z.x, z.y);` } },
  manada: { zona: 'a2_dunas', n: 125, arma: `for (const [dx, dy] of [[0, 0], [1.2, 0.4], [-0.6, 1.1], [0.5, -1.1], [-1.2, -0.5]]) poner('lobo_sombrio', g[0] + 8 + dx, g[1] + 8 + dy, { estado: 'dormido', camp: 77, vida: 1e6, cd: 999 });`,
    paso: { 3: `h.correr = false; M.caminarA(j, g[0] + 2, g[1] + 2);` } },
  llamada: { zona: 'a2_dunas', n: 110, arma: `poner('cultista', g[0] + 7, g[1] + 7, { estado: 'dormido', camp: 70, vida: 1e6, cd: 999 }); for (const [dx, dy] of [[0, 0], [1.1, 0.5], [-0.5, 1.2]]) poner('bandido', g[0] + 12 + dx, g[1] + 12 + dy, { estado: 'dormido', camp: 71, vida: 1e6, cd: 999 });`,
    paso: { 3: `h.correr = false; M.caminarA(j, g[0] + 1, g[1] + 1);` } },
  bruto: { zona: 'a2_dunas', n: 125, arma: `const o = poner('ogro', g[0] + 6.5, g[1] - 0.5, { estado: 'perseguir', vida: 1e6, cd: 99 }); o.manCd = 0.2; for (const k of [2.4, 3.6]) z.objetos.push({ id: 'com_urna', v: k < 3 ? 'entera' : 'alta', cx: g[0] + k, cy: g[1] - k * 0.08, hw: 1, hh: 1, bloquea: false });`,
    paso: { 70: `const o = j.monstruos.find((m) => !m.dueno && !m.muerto); o.x = h.x + 1.3; o.y = h.y + 0.6; o.man = undefined; o.manCd = 0; j.manT = -9; o.cd = 99;` } },
  emboscada: { zona: 'a1_cripta', n: 110, lejos: true, arma: `for (const [dx, dy] of [[0, 0], [1.4, 0.6], [-0.7, 1.4]]) poner('arana_cueva', g[0] + 4 + dx, g[1] + 4 + dy, { estado: 'dormido', camp: 33, vida: 1e6, cd: 999 });`,
    paso: { 4: `h.correr = false; M.caminarA(j, g[0] + 1.5, g[1] + 1.5);` } },
  aparecida: { zona: 'a2_dunas', n: 150, arma: `poner('aparecida', g[0] + 1.6, g[1] + 0.4, { estado: 'perseguir', vida: 1e6 });`, paso: {}, cada: `const a = j.monstruos.find((m) => !m.dueno); if (a && !a.pasa && Math.hypot(a.x - h.x, a.y - h.y) > 1.6 && j.t % 0.5 < 0.05) M.caminarA(j, a.x, a.y);` },
};

(async () => {
  const { b, p, errs, L } = await entrar(VISTA, 'berserker', 30);
  const vp = p.viewportSize(), CW = Math.min(480, vp.width), CH = Math.min(340, vp.height);
  const resumen = {};
  let reloj = false;
  const esperar = async (ms) => { if (!reloj) return p.waitForTimeout(ms); for (let k = 0; k < ms / 200; k++) { await p.clock.runFor(200); await p.waitForTimeout(40); } };
  for (const nom of pedidas) {
    const E = ESC[nom]; if (!E) continue;
    const DIR = `${BASE}/${nom}`; fs.rmSync(DIR, { recursive: true, force: true }); fs.mkdirSync(DIR, { recursive: true });
    await p.evaluate((z) => window.__ir(z), E.zona); await esperar(6500);
    await p.evaluate(async ([arma, lejos]) => {
      const j = window.__juego(), z = j.zona, h = j.heroe, M = window.__mundo, D = await import('/src/datos/monstruos.ts');
      window.__sinLluvia = true; window.__sinAmbientePfx = true; window.__sinNumeros = true; window.__agarreProb = undefined;
      const R0 = 7; let g = null;
      const cx0 = z.W >> 1, cy0 = z.H >> 1, cand = []; for (let y = 12; y < z.H - 20; y += 1) for (let x = 12; x < z.W - 20; x += 1) cand.push([x, y]); cand.sort((a, b) => Math.hypot(a[0] - cx0, a[1] - cy0) - Math.hypot(b[0] - cx0, b[1] - cy0)); const lejosSal = (x, y) => (z.salidas || []).every((s) => Math.hypot((s.x ?? s.cx ?? -99) - x, (s.y ?? s.cy ?? -99) - y) > 14); for (const [x, y] of cand) { if (g) break; if (!lejosSal(x, y)) continue; let ok = true; for (let dy = -R0; dy <= R0 + 9 && ok; dy++) for (let dx = -R0; dx <= R0 + 9; dx++) if (z.bloq[(y + dy) * z.W + x + dx]) { ok = false; break; } if (ok) g = [x + 0.5, y + 0.5]; }
      if (!g) for (let y = 10; y < z.H - 12 && !g; y += 1) for (let x = 10; x < z.W - 12 && !g; x += 1) { let ok = true; for (let dy = -4; dy <= 8 && ok; dy++) for (let dx = -4; dx <= 8; dx++) if (z.bloq[(y + dy) * z.W + x + dx]) { ok = false; break; } if (ok) g = [x + 0.5, y + 0.5]; }
      window.__g = g; z.explorado && z.explorado.fill && z.explorado.fill(1);
      h.x = g[0] - (lejos ? 14 : 0); h.y = g[1] - (lejos ? 14 : 0); h.camino = null; h.vida = h.vidaMax = 1e7; h.dir = 'se'; (h.d.thor ??= {}).descanso = 1e9;
      j.monstruos = j.monstruos.filter((o) => o.dueno && (o.x = -500, o.y = -500, o.vel = 0, o.__banco = true, true)); j.agarre = null; h.empujeF = null;
      const poner = (id, x, y, o = {}) => { const m = M.crearMonstruo(D.MONSTRUOS[id], 20, x, y, 0, 0); m.pensar = 99; m.__banco = !lejos; Object.assign(m, o); if (o.vida) m.vidaMax = o.vida; if (m.estado === 'perseguir') m.objetivo = h; m.dir = 'no'; j.monstruos.push(m); return m; };
      new Function('j', 'z', 'h', 'M', 'g', 'poner', arma)(j, z, h, M, g, poner);
      for (const k of Object.keys(window.__familias.cuenta)) delete window.__familias.cuenta[k];
    }, [E.arma, !!E.lejos]);
    await esperar(4500);
    if (!reloj) { await p.clock.install(); await p.clock.pauseAt(new Date(Date.now() + 2000)); reloj = true; }
    if (E.lejos) await p.evaluate(() => { const j = window.__juego(), g = window.__g; j.heroe.x = g[0] - 4; j.heroe.y = g[1] - 4; j.heroe.camino = null; });
    const datos = [];
    for (let i = 0; i < E.n; i++) {
      if (i === 0) await p.evaluate(() => { for (const m of window.__juego().monstruos) if (!m.dueno) delete m.__banco; });
      if (E.cada) await p.evaluate(([c]) => { const j = window.__juego(), h = j.heroe, M = window.__mundo, g = window.__g; new Function('j', 'h', 'M', 'g', c)(j, h, M, g); }, [E.cada]);
      if (E.paso[i]) await p.evaluate(([c]) => { const j = window.__juego(), h = j.heroe, M = window.__mundo, g = window.__g; new Function('j', 'h', 'M', 'g', c)(j, h, M, g); }, [E.paso[i]]);
      await p.evaluate(() => { const h = window.__juego().heroe; h.vida = Math.max(h.vida, h.vidaMax * 0.5); });
      await p.clock.runFor(40);
      datos.push(await p.evaluate(() => { const j = window.__juego(), h = j.heroe; return { t: +j.t.toFixed(2), h: [+h.x.toFixed(2), +h.y.toFixed(2), h.acc], agarre: j.agarre ? (j.agarre.fin ? 'suelta:' + j.agarre.como : 'agarra') : null, m: j.monstruos.filter((m) => !m.dueno).map((m) => [m.def.id, +m.x.toFixed(2), +m.y.toFixed(2), m.acc, m.estado, m.muerto ? 1 : 0, +(m.alto ?? 0).toFixed(0), m.manada ? 'arco' : '', m.llama ? 'llama' : '', m.emb ? m.emb.fase : '', m.pasa ? 'pasa' : '', m.rearmado ? 'rearmado' : '']), xp: h.d.xp }; }));
      const c = await p.evaluate(() => { const j = window.__juego(), ms = j.monstruos.filter((m) => !m.dueno); let x = j.heroe.x, y = j.heroe.y, n = 1; for (const m of ms) { x += m.x; y += m.y; n++; } const q = window.__aPant(x / n, y / n); return [q[0], q[1] - 20]; }).then((q) => [L.l + q[0] * L.k, L.t + q[1] * L.k]);
      await p.screenshot({ path: `${DIR}/f${String(i).padStart(3, '0')}.png`, clip: { x: Math.max(0, Math.min(vp.width - CW, c[0] - CW / 2)), y: Math.max(0, Math.min(vp.height - CH, c[1] - CH * 0.6)), width: CW, height: CH } });
    }
    const cuenta = await p.evaluate(() => ({ ...window.__familias.cuenta }));
    fs.writeFileSync(`${DIR}/datos.json`, JSON.stringify(datos));
    resumen[nom] = cuenta; console.log(nom, JSON.stringify(cuenta));
    try { execSync(`ffmpeg -y -loglevel error -framerate 25 -i ${DIR}/f%03d.png -c:v libx264 -pix_fmt yuv420p -crf 20 ${DIR}/video.mp4`); } catch (e) { /* sin ffmpeg */ }
  }
  fs.writeFileSync(`${BASE}/resumen.json`, JSON.stringify(resumen, null, 1));
  if (errs.length) console.log('errores:', errs.slice(0, 5));
  await b.close();
})();
