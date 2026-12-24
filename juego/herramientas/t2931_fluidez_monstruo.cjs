// La carrera de los monstruos a 60 cuadros por segundo (rama movimiento, 5 dic 2026, hornear2). Como t2930 pero con un monstruo: el
// reloj de la página lo lleva la prueba a 60 por segundo, el héroe quieto (la cámara no se mueve) y el monstruo corre a su paso por
// un pasillo libre de las dunas. En cada cuadro se anota dónde se dibujó el cuerpo (con el corrimiento de los pies clavados) y dónde
// está de verdad: el salto de esa diferencia de un cuadro al otro es lo que se ve como tirón (puntos de pantalla a 720).
// Uso: CHROMIUM=... URL=http://127.0.0.1:5222/ node juego/herramientas/t2931_fluidez_monstruo.cjs <etiqueta> <cuerpo,...> [caminar|correr]
//   BANDERAS=__correrCaminando el antes (corren con su andar). FOTOS=1 guarda los cuadros y el mp4.
//   Salida: /tmp/requiem-pruebas/pies/fluidez/<etiqueta>/<cuerpo>_<acc>/
const fs = require('fs'), { execSync } = require('child_process');
const { entrar } = require('./comun_pruebas.cjs');
const et = process.argv[2] || 'prueba', cuerpos = (process.argv[3] || 'esqueleto').split(','), acc = process.argv[4] || 'correr';
const URL = (process.env.URL || 'http://127.0.0.1:5222/') + '?modo=b';
(async () => {
  const { b, p } = await entrar('pc', 'templario', 30, URL);
  await p.evaluate(() => window.__ir('a2_dunas')); await p.waitForTimeout(6000);
  await p.evaluate(() => { const j = window.__juego(), z = j.zona, h = j.heroe; window.__sinLluvia = true; window.__sinAmbiente = true; window.__sinAmbientePfx = true; let mejor = null, md = -1;
    for (let y = 10; y < z.H - 10; y += 2) for (let x = 10; x < z.W - 40; x += 2) { let libre = true;
      for (let dy = -4; dy <= 4 && libre; dy++) for (let dx = -2; dx <= 34; dx++) if (z.bloq[(y + dy) * z.W + x + dx]) { libre = false; break; } if (!libre) continue;
      let d = 99; for (const o of z.objetos) { if (o.cx < x - 3 || o.cx > x + 37) continue; d = Math.min(d, Math.abs(o.cy - y)); } if (d > md) { md = d; mejor = [x, y]; } }
    h.x = mejor[0] + 14; h.y = mejor[1] + 3.5; h.camino = null; h.vida = h.vidaMax = 1e7; window.__sitio = [mejor[0] + 6, mejor[1] + 0.5]; j.monstruos = j.monstruos.filter(() => false); j.npcs.length = 0; (h.d.thor ??= {}).descanso = 1e9; });
  await p.clock.install(); await p.clock.pauseAt(new Date(Date.now() + 4000)); await p.evaluate(() => { window.__camaraLenta = 0; });
  for (const cu of cuerpos) {
    const DIR = `/tmp/requiem-pruebas/pies/fluidez/${et}/${cu}_${acc}`; fs.rmSync(DIR, { recursive: true, force: true }); fs.mkdirSync(DIR, { recursive: true });
    await p.evaluate(async ([cu, acc]) => { const j = window.__juego(), M = window.__mundo, D = await import('/src/datos/monstruos.ts');
      const def = Object.values(D.MONSTRUOS).find((x) => x.sprite === cu) ?? { ...D.MONSTRUOS.zombi, id: cu, sprite: cu };
      const e = M.crearMonstruo(def, 20, window.__sitio[0], window.__sitio[1], 0, 0); e.estado = 'dormido'; j.monstruos = [e]; window.__mon = e; e.recorrido = 0; e.acc = acc; e.accVis = acc; e.rumbo = Math.PI / 4; e.dir = 's'; window.__fl = []; }, [cu, acc]);
    // que bajen sus atlas
    for (let i = 0; i < 30; i++) { await p.clock.runFor(200); }
    const V = acc === 'correr' ? 4.6 : 2.4;
    for (let i = 0; i < 300; i++) {
      await p.evaluate(([V, acc]) => { const j = window.__juego(), e = window.__mon, dt = 1 / 60; j.t += 0;
        const a = Math.PI / 4, v = V * dt; e.x += Math.cos(a) * v; e.y += Math.sin(a) * v; e.recorrido += v; e.rumbo = a; e.acc = acc; e.accVis = acc; e.dir = 's'; e.muerto = false;
        if (e.x > window.__sitio[0] + 18) { e.x = window.__sitio[0]; e.y = window.__sitio[1]; window.__fl.push(null); } window.__piesLog = window.__piesLog || []; }, [V, acc]);
      await p.clock.runFor(i % 3 === 2 ? 17 : 16.5);
      await p.evaluate(() => { const e = window.__mon, L = (window.__piesLog || []).filter((q) => q.e === e.id), u = L.length ? L[L.length - 1] : null; window.__piesLog = [];
        const dib = u ? window.__aPant(u.x, u.y) : null, log = window.__aPant(e.x, e.y); window.__fl.push(dib ? [dib[0], dib[1], log[0], log[1], u.k, u.n] : null); });
      if (process.env.FOTOS === '1' && i < 120) await p.screenshot({ path: `${DIR}/f${String(i).padStart(4, '0')}.png` });
    }
    const f = await p.evaluate(() => window.__fl);
    fs.writeFileSync(`${DIR}/datos.json`, JSON.stringify(f));
    const rel = []; let cambios = 0, n = 0, ns = new Set();
    for (let i = 1; i < f.length; i++) { const a = f[i - 1], c = f[i]; if (!a || !c) continue; n++; ns.add(c[5]); if (c[4] !== a[4]) cambios++; rel.push(Math.hypot((c[0] - c[2]) - (a[0] - a[2]), (c[1] - c[3]) - (a[1] - a[3]))); }
    const q = (x, pp) => { const s = [...x].sort((a, b) => a - b); return s.length ? s[Math.floor(pp * (s.length - 1))] : 0; };
    console.log(`${cu} ${acc}: cuadros por ciclo ${[...ns].join(',')} | tirón medio ${(rel.reduce((a, b) => a + b, 0) / (rel.length || 1)).toFixed(2)} p95 ${q(rel, 0.95).toFixed(2)} máx ${q(rel, 1).toFixed(2)} | cambios de cuadro por segundo ${(cambios / (n / 60)).toFixed(1)}`);
    if (process.env.FOTOS === '1') try { execSync(`ffmpeg -y -loglevel error -framerate 60 -i ${DIR}/f%04d.png -c:v libx264 -pix_fmt yuv420p -crf 16 ${DIR}/video.mp4`); } catch (e) { console.log('ffmpeg', String(e).slice(0, 100)); }
  }
  await b.close();
})();
