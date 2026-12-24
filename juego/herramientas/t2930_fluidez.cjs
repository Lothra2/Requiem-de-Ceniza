// Pies sin deslizar: ¿se ve fluido a velocidad real? (rama movimiento, 4 dic 2026). El héroe camina y corre con el reloj de
// verdad (sin controlar), la cámara como en el juego, y en cada cuadro que se pinta (requestAnimationFrame) se anota dónde se
// dibujó el cuerpo en la pantalla (con su corrimiento de pies clavados), dónde está el cuerpo de la lógica y dónde cae un punto
// fijo del piso (el fondo). Graba el video de la página.
// Uso: CHROMIUM=... URL=http://127.0.0.1:5196/ node juego/herramientas/t2930_fluidez.cjs <etiqueta> [b|actual] [clase]
//   BANDERAS=__piesViejos el antes. RELOJ=60: el reloj de la página lo lleva la prueba a 60 cuadros por segundo exactos (en la nube
//   el lienzo por software no pasa de 12 a 16 de verdad) y guarda cada cuadro entero: el video sale a 60 de verdad. Salida: /tmp/requiem-pruebas/pies/fluidez/<etiqueta>/<modo>_<clase>/{datos.json, *.webm, *.mp4}
const fs = require('fs'), { execSync } = require('child_process');
const { chromium } = require('playwright');
const et = process.argv[2] || 'prueba', modo = process.argv[3] || 'b', clase = process.argv[4] || 'berserker';
const DIR = `/tmp/requiem-pruebas/pies/fluidez/${et}/${modo}_${clase}`; fs.rmSync(DIR, { recursive: true, force: true }); fs.mkdirSync(DIR, { recursive: true });
const URL = (process.env.URL || 'http://127.0.0.1:5196/') + (modo === 'b' ? '?modo=b' : '?modo=actual');
(async () => {
  const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
  const R60 = process.env.RELOJ === '60';
  const c = await b.newContext(R60 ? { viewport: { width: 1280, height: 720 } } : { viewport: { width: 1280, height: 720 }, recordVideo: { dir: DIR, size: { width: 1280, height: 720 } } });
  const p = await c.newPage();
  await p.addInitScript(() => { localStorage.setItem('marca.intro', '1'); });
  if (process.env.BANDERAS) await p.addInitScript((bs) => { for (const k of bs) window[k] = true; }, process.env.BANDERAS.split(','));
  const menu = async () => { for (let i = 0; i < 90; i++) { await p.waitForTimeout(500); if (await p.evaluate(() => window.__estado && window.__estado()) === 'menu') return; } };
  await p.goto(URL); await menu();
  await p.waitForFunction(() => window.__T && window.__T.H, null, { timeout: 90000 });
  await p.evaluate((cl) => { const d = window.__T.H.nuevoHeroe(cl, 'Prueba'); d.nivel = 30; d.misiones = { m1_hambre: 3, m1_campanas: 2 }; localStorage.setItem('marca.heroes', JSON.stringify([d])); }, clase);
  await p.reload(); await menu(); await p.waitForTimeout(4000);
  const L = await p.evaluate(() => { const cv = document.getElementById('juego'), r = cv.getBoundingClientRect(), v = window.__vista(); return { k: r.width / v.W, l: r.left, t: r.top }; });
  { const cc = await p.evaluate(() => window.__menuFilas.continuar); await p.mouse.click(L.l + cc[0] * L.k, L.t + cc[1] * L.k); }
  for (let i = 0; i < 90; i++) { await p.waitForTimeout(400); if (await p.evaluate(() => window.__estado()) === 'juego') break; }
  await p.evaluate(() => window.__ir('a2_dunas')); await p.waitForTimeout(6000);
  // un pasillo libre de 50 celdas hacia +x en las dunas, lejos de toda salida (si no, el héroe se va de zona por la boca del oasis)
  const sitio = await p.evaluate(() => { const j = window.__juego(), z = j.zona, h = j.heroe; window.__sinLluvia = true; let mejor = null, md = -1;
    const sal = z.salidas || [];
    for (let y = 8; y < z.H - 8; y += 2) for (let x = 8; x < z.W - 38; x += 2) { let libre = true;
      for (let dy = -3; dy <= 3 && libre; dy++) for (let dx = -2; dx <= 32; dx++) if (z.bloq[(y + dy) * z.W + x + dx]) { libre = false; break; } if (!libre) continue;
      let ds = 1e9; for (const q of sal) { const px = Math.max(x - 2, Math.min(x + 32, q.cx)); ds = Math.min(ds, Math.hypot(q.cx - px, q.cy - y)); } if (ds < 16) continue;
      let d = 99; for (const o of z.objetos) { if (o.cx < x - 3 || o.cx > x + 35) continue; d = Math.min(d, Math.abs(o.cy - y)); } if (d > md) { md = d; mejor = [x, y]; } }
    if (!mejor) return [z.id];
    h.x = mejor[0] + 0.5; h.y = mejor[1] + 0.5; h.camino = null; h.vida = h.vidaMax = 1e7; window.__sitio = [h.x + 4, h.y]; j.monstruos = j.monstruos.filter(() => false); j.npcs.length = 0; (h.d.thor ??= {}).descanso = 1e9; return [z.id, mejor, md]; });
  console.log('sitio', JSON.stringify(sitio)); if (!sitio || !sitio[1]) { console.log('sin pasillo'); process.exit(1); }
  // que el pintor y los finos estén
  for (let i = 0; i < 12; i++) { await p.evaluate((i) => { const j = window.__juego(); j.heroe.correr = i % 2 === 1; window.__mundo.caminarA(j, window.__sitio[0] + 3 * Math.cos(i * 0.5), window.__sitio[1] + 3 * Math.sin(i * 0.5)); }, i); await p.waitForTimeout(900); }
  // (la carrera de 48, render/carrera_fina.ts: que esté pintado el rumbo 'se' antes de medir; corre de ida y vuelta mientras tanto)
  if (!/__correrCorto/.test(process.env.BANDERAS || '')) { const t0 = Date.now();
    for (let i = 0; i < 400; i++) { const ok = await p.evaluate((i) => { const c = window.__carreraFina?.(); if (!c) return true; if ((c.claves.includes('0§a') && c.claves.includes('0§b')) || (c.listos && c.listos[0] !== undefined)) return true; // (o horneada en el paquete, o leída de la IndexedDB)
      const j = window.__juego(); j.heroe.correr = true; window.__mundo.caminarA(j, window.__sitio[0] + (i % 2 ? 6 : -6), window.__sitio[1]); return false; }, i); if (ok) break; await p.waitForTimeout(1500); }
    console.log('carrera fina', JSON.stringify(await p.evaluate(() => { const c = window.__carreraFina?.(); return c && { hechos: c.hechos, cuadros: c.cuadros, msMedio: Math.round(c.msMedio) }; })), ((Date.now() - t0) / 1000).toFixed(0) + ' s'); }
  const res = {};
  if (R60) { await p.clock.install(); await p.clock.pauseAt(new Date(Date.now() + 4000)); }
  for (const acc of ['caminar', 'correr']) {
    await p.evaluate(([acc]) => { const j = window.__juego(), h = j.heroe; h.x = window.__sitio[0] - 4; h.y = window.__sitio[1]; h.camino = null; h.correr = acc === 'correr'; window.__piesLog = []; }, [acc]);
    if (R60) await p.clock.runFor(1200); else await p.waitForTimeout(1200);
    // a la derecha y abajo de la pantalla (rumbo 'se', el mundo +x): 6 s (con el destino muy lejos)
    await p.evaluate(() => { const j = window.__juego(), h = j.heroe; window.__mundo.caminarA(j, h.x + 34, h.y); window.__fl = []; const f0 = [h.x + 3, h.y + 3];
      const tok = (window.__flTok = (window.__flTok || 0) + 1); const paso = () => { if (tok !== window.__flTok) return; const h = window.__juego().heroe, L = (window.__piesLog || []).filter((q) => q.e === h.id), u = L.length ? L[L.length - 1] : null; window.__piesLog = [];
        const dib = u && u.e === h.id ? window.__aPant(u.x, u.y) : null, log = window.__aPant(h.x, h.y), fon = window.__aPant(f0[0], f0[1]);
        window.__fl.push([performance.now(), dib ? dib[0] : null, dib ? dib[1] : null, log[0], log[1], fon[0], fon[1], u ? u.k : -1, h.acc, u ? u.n : -1]); if (window.__fl.length < 2000) requestAnimationFrame(paso); };
      requestAnimationFrame(paso); });
    if (!R60) await p.waitForTimeout(6000);
    else {
      // el reloj de la página a 60 por segundo: un cuadro, una foto
      fs.mkdirSync(`${DIR}/${acc}`, { recursive: true });
      let t = 0;
      for (let i = 0; i < 360; i++) { const t1 = Math.round(((i + 1) * 1000) / 60); await p.clock.runFor(t1 - t); t = t1; await p.screenshot({ path: `${DIR}/${acc}/f${String(i).padStart(4, '0')}.png` }); }
    }
    res[acc] = await p.evaluate(() => { const f = window.__fl; window.__fl = []; return f; });
    if (R60) try { execSync(`ffmpeg -y -loglevel error -framerate 60 -i ${DIR}/${acc}/f%04d.png -c:v libx264 -pix_fmt yuv420p -crf 16 ${DIR}/${acc}.mp4`); } catch (e) { console.log('ffmpeg', String(e).slice(0, 100)); }
  }
  console.log('zona al final', await p.evaluate(() => window.__juego().zona.id));
  fs.writeFileSync(`${DIR}/datos.json`, JSON.stringify(res));
  await c.close(); await b.close();
  // el video que graba la página
  const w = fs.readdirSync(DIR).find((f) => f.endsWith('.webm')); if (w) try { execSync(`ffmpeg -y -loglevel error -i ${DIR}/${w} -c:v libx264 -pix_fmt yuv420p -crf 18 ${DIR}/video.mp4`); } catch (e) { console.log('ffmpeg', String(e).slice(0, 100)); }
  // las medidas (en puntos de la página: a 1280 x 720 son puntos de pantalla a 720)
  for (const [acc, f] of Object.entries(res)) {
    const v = f.filter((r) => r[1] !== null && /caminar|correr/.test(r[8]));
    const dt = [], dh = [], df = [], rel = [], cambios = [];
    for (let i = 1; i < v.length; i++) { const a = v[i - 1], b2 = v[i]; dt.push(b2[0] - a[0]); dh.push(Math.hypot(b2[1] - a[1], b2[2] - a[2])); df.push(Math.hypot(b2[5] - a[5], b2[6] - a[6])); rel.push(Math.hypot((b2[1] - b2[3]) - (a[1] - a[3]), (b2[2] - b2[4]) - (a[2] - a[4]))); if (b2[7] !== a[7]) cambios.push(b2[0]); }
    const q = (x, p) => { const s = [...x].sort((a, b) => a - b); return s.length ? s[Math.floor(p * (s.length - 1))] : 0; }, med = (x) => x.reduce((a, b) => a + b, 0) / (x.length || 1);
    // el cuerpo contra la cámara: lo que el cuerpo dibujado se corre respecto de donde está de verdad (la cámara sigue a ese)
    const off = v.map((r) => [r[1] - r[3], r[2] - r[4]]), pp = off.length ? Math.max(...off.map((o) => o[0])) - Math.min(...off.map((o) => o[0])) : 0;
    console.log(`  cuadros por ciclo: ${[...new Set(v.map((r) => r[9]))].join(',')}`);
    console.log(`${acc}: ${v.length} cuadros pintados, ${(1000 / med(dt)).toFixed(1)} por segundo; cuadro de la animación cambia ${(cambios.length / ((v[v.length - 1][0] - v[0][0]) / 1000)).toFixed(1)} veces por segundo`);
    console.log(`  fondo   por cuadro pintado: medio ${med(df).toFixed(2)} px, p95 ${q(df, 0.95).toFixed(2)}`);
    console.log(`  héroe   por cuadro pintado: medio ${med(dh).toFixed(2)} px, p95 ${q(dh, 0.95).toFixed(2)}, máx ${q(dh, 1).toFixed(2)}`);
    console.log(`  héroe respecto de la cámara (lo que se ve temblar): por cuadro medio ${med(rel).toFixed(2)} px, p95 ${q(rel, 0.95).toFixed(2)}, máx ${q(rel, 1).toFixed(2)}; vaivén en x ${pp.toFixed(2)} px`);
  }
})();
