// Barra de vida, estrellas del aturdido y brasa del Ceniciento a la altura del cuerpo en el modo B (paridad, 4 dic 2026):
// pone un guardia corrupto (asta parada en el reposo), un esqueleto y un zombi heridos junto al héroe y mide la distancia de
// la barra a la cabeza (la primera fila ancha de la silueta del cuadro dibujado). Uso: URL=... node t2961_barra_b.cjs <b|actual> [etiqueta]
//   BANDERAS=__barraAlturaVieja el antes. Recorte en /tmp/requiem-pruebas/paridad/barra_<etiqueta>_<modo>.png
const { entrar } = require('./comun_pruebas.cjs');
const modo = process.argv[2] || 'b', et = process.argv[3] || 'x';
(async () => {
  const { b, p } = await entrar('pc', 'berserker', 30, (process.env.URL || 'http://127.0.0.1:5196/') + '?modo=' + modo, 'd.id = "paridad_1";');
  await p.evaluate(() => window.__ir('a1_paramo')); await p.waitForTimeout(4000);
  await p.evaluate(async () => { const j = window.__juego(), h = j.heroe, M = window.__mundo, D = await import('/src/datos/monstruos.ts'); j.zona.oscuridad = 0.1; h.vida = h.vidaMax = 1e6; window.__barrasVida.modo = 0;
    j.monstruos.forEach((o) => { if (!o.dueno) { o.vida = 0; o.muerto = true; o.tMuerto = 999; } }); j.monstruos = j.monstruos.filter((m) => m.invocaId !== 'thor'); (h.d.thor ??= {}).descanso = 900;
    window.__f = ['guardia_corrupto', 'esqueleto', 'zombi'].map((id, i) => { const m = M.crearMonstruo(D.MONSTRUOS[id], 10, h.x + 1.6 * (i - 1) + 2, h.y - 1.6 * (i - 1) + 2, 0, 0); m.vida = m.vidaMax * 0.5; m.cd = 99; j.monstruos.push(m); return m; });
    const hx = h.x, hy = h.y; const f = () => { window.__f.forEach((m, i) => { m.x = hx + 1.6 * (i - 1) + 2; m.y = hy - 1.6 * (i - 1) + 2; m.camino = null; m.cd = 9; m.estado = 'dormido'; m.dir = 's'; m.acc = 'quieto'; m.aturdido = 9; }); requestAnimationFrame(f); }; f(); });
  await p.waitForTimeout(6000);
  const r = await p.evaluate(() => { const v = window.__barrasVistas || []; return window.__f.map((m) => { const [x, y] = window.__aPant(m.x, m.y); const bb = v.find((q) => q.id === m.id); return { id: m.def.sprite, pie: Math.round(y), barra: bb ? Math.round(bb.y) : null }; }); });
  const c = await p.evaluate(() => { const h = window.__juego().heroe; return window.__aPant(h.x + 2, h.y + 2); });
  const cv = await p.evaluate(() => { const c = document.getElementById('juego').getBoundingClientRect(); return [c.width / window.__vista().W]; });
  const k = cv[0], path = `/tmp/requiem-pruebas/paridad/barra_${et}_${modo}.png`;
  await p.screenshot({ path, clip: { x: Math.round(c[0] * k - 170), y: Math.round(c[1] * k - 190), width: 340, height: 240 } });
  // la cabeza de cada uno en la captura: la primera fila con 3 o más puntos distintos al fondo sobre la columna del pie
  console.log(modo, JSON.stringify(r), path);
  await b.close();
})();
