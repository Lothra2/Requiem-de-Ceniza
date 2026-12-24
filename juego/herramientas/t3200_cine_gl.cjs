// La imagen de cine (render/cine_gl.ts): la misma escena con la imagen Clásica y con la de Cine, lado a lado, y lo que cuesta.
// Uso: node juego/herramientas/t3200_cine_gl.cjs <etiqueta> [pc|movil] [refugio,paramo,pelea] (GPU=1 el lienzo por SwiftShader)
// Capturas en /tmp/requiem-pruebas/cine_gl/<etiqueta>/<vista>_<escena>_{clasica,cine}.png y costo.json. COSTO=1 mide 4 s por modo.
const { entrar } = require('./comun_pruebas.cjs');
const fs = require('fs');
const [, , et = 'ahora', vista = 'pc', esc = 'refugio,paramo,pelea'] = process.argv;
const DIR = `/tmp/requiem-pruebas/cine_gl/${et}`; fs.mkdirSync(DIR, { recursive: true });
(async () => {
  const { b, p, errs } = await entrar(vista, 'arcanista', 24);
  const res = { vista, escenas: {} };
  const ir = async (zona) => { await p.evaluate((z) => { const j = window.__juego(); const e = window.__T?.ACTOS ? null : null; void e; window.__ir(z, j.zona.id === z ? 'o' : undefined); }, zona); for (let i = 0; i < 60; i++) { await p.waitForTimeout(400); if (await p.evaluate((z) => window.__juego().zona.id === z && window.__estado() === 'juego', zona)) break; } await p.waitForTimeout(2500); };
  // el héroe junto al fuego más cercano al centro del mapa (fogata, hoguera, brasero, farol), a dx, dy
  const alFuego = (dx, dy, re) => p.evaluate(([dx, dy, re]) => { const j = window.__juego(), z = j.zona, h = j.heroe; const R = new RegExp(re);
    const fs = z.objetos.filter((o) => R.test(o.id)); if (!fs.length) return 'sin fuego';
    const cx = z.ancho / 2, cy = z.alto / 2; fs.sort((a, b) => Math.hypot(a.cx - h.x, a.cy - h.y) - Math.hypot(b.cx - h.x, b.cy - h.y));
    const f = fs[0]; h.x = f.cx + dx; h.y = f.cy + dy; h.camino = null; h.destino = null; h.objetivo = null; h.dir = 'n'; h.vida = h.vidaMax = 1e6; j.monstruos = j.monstruos.filter((m) => Math.hypot(m.x - h.x, m.y - h.y) > 25);
    return f.id + ' ' + f.cx + ',' + f.cy; }, [dx, dy, re]);
  const foto = async (nom) => {
    // (el juego casi quieto mientras se sacan las dos: el mismo cuadro con y sin la imagen de cine, también los mensajes)
    const cl = await p.evaluate(() => { const v = window.__camaraLenta; window.__camaraLenta = 0.0001; return v ?? 1; });
    for (const modo of ['clasica', 'cine']) {
      await p.evaluate((m) => { window.__cine = m === 'cine'; }, modo); await p.waitForTimeout(450);
      await p.screenshot({ path: `${DIR}/${vista}_${nom}_${modo}.png` });
    }
    await p.evaluate((v) => { window.__camaraLenta = v; }, cl);
    const info = await p.evaluate(() => ({ cine: window.__cineGL.ultimo, ms: +window.__cineGL.ms.toFixed(2), mem: +(window.__memoriaCine?.() ?? 0).toFixed(1), gpu: window.__gpu }));
    res.escenas[nom] = info; console.log(nom, JSON.stringify(info));
  };
  const costo = async (nom) => {
    if (!process.env.COSTO) return;
    const r = {};
    for (const modo of ['clasica', 'cine']) {
      r[modo] = await p.evaluate(async (m) => { window.__cine = m === 'cine'; await new Promise((ok) => setTimeout(ok, 800)); const ts = []; let t0 = performance.now(); await new Promise((ok) => { const f = (t) => { ts.push(t - t0); t0 = t; if (ts.length < 90) requestAnimationFrame(f); else ok(); }; requestAnimationFrame(f); });
        ts.sort((a, b) => a - b); const pr = (k) => +ts[Math.floor(ts.length * k)].toFixed(1); return { med: pr(0.5), p90: pr(0.9), msCine: +window.__cineGL.ms.toFixed(2) }; }, modo);
    }
    res.escenas[nom].costo = r; console.log(' costo', nom, JSON.stringify(r));
  };
  await p.evaluate(() => { window.__cineSinGuardia = true; });
  const ES = esc.split(',');
  if (ES.includes('refugio')) { await ir('a1_refugio'); console.log(await alFuego(2, 3, 'fogata|hoguera|brasero|farol|antorcha|fuego')); await p.waitForTimeout(1500); await foto('refugio'); await costo('refugio'); }
  if (ES.includes('paramo') || ES.includes('pelea')) { await ir('a1_paramo'); console.log(await alFuego(2, 2, '^(?!.*restos).*(fogata|hoguera|pira)')); await p.waitForTimeout(1500); }
  if (ES.includes('paramo')) { await foto('paramo'); await costo('paramo'); }
  if (ES.includes('pelea')) {
    for (const [nom, ids] of [['pelea_fuego', ['muro_fuego', 'bola_fuego', 'combustion']], ['pelea_rayo', ['rayo_cadena', 'jabalina_rayo', 'chispa']]]) {
      await p.evaluate(async (ids) => { const j = window.__juego(), h = j.heroe, M = window.__mundo, D = await import('/src/datos/monstruos.ts');
        h.recargas = {}; h.mana = h.c.manaMax = 1e5; for (const id of ids) h.d.habs[id] = 8; j.monstruos = j.monstruos.filter((m) => Math.hypot(m.x - h.x, m.y - h.y) > 25);
        const ms = []; for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; const m = M.crearMonstruo(D.MONSTRUOS['zombi'], 20, h.x + 3 + Math.cos(a) * 1.6, h.y + 2 + Math.sin(a) * 1.6, 0, 0); m.vida = m.vidaMax = 1e5; j.monstruos.push(m); ms.push(m); }
        window.__camaraLenta = 1; let k = 0; for (const id of ids) { setTimeout(() => { h.recargas = {}; h.acc = 'quieto'; const ok = M.usarHabilidad(j, id, ms[k % 6].x, ms[k % 6].y, ms[k % 6], false); (window.__lanzados ??= []).push(id + ':' + ok); k++; }, k * 260); k++; } k = 0; }, ids);
      await p.waitForTimeout(820); await p.evaluate(() => { window.__camaraLenta = 0.02; });
      console.log('lanzados', await p.evaluate(() => (window.__lanzados || []).splice(0).join(' ')));
      await foto(nom); await p.evaluate(() => { window.__camaraLenta = 1; }); await costo(nom); await p.waitForTimeout(1500);
    }
  }
  fs.writeFileSync(`${DIR}/${vista}_costo.json`, JSON.stringify(res, null, 1));
  console.log('errores', errs.filter((e) => !/favicon/.test(e)).slice(0, 5));
  await b.close();
})();
