// El costo del HUD por cuadro con y sin una bandera, alternando en la misma página (con la nube cargada, medir dos
// corridas separadas da ruido de un milisegundo). Uso: node juego/herramientas/t958_hud_ab.cjs [vistas] [bandera] [vueltas]
const { entrar } = require('./comun_pruebas.cjs');
const VS = (process.argv[2] || 'pc,pc1080,movil').split(','), BAND = process.argv[3] || '__hudConceptoViejo', N = +(process.argv[4] || 8);
(async () => {
  for (const v of VS) {
    const s = await entrar(v, 'berserker', 30), { p } = s;
    await p.evaluate(() => window.__ir('a1_paramo')); await p.waitForTimeout(6000);
    await p.evaluate(() => { const j = window.__juego(), h = j.heroe; j.monstruos = j.monstruos.filter((m) => m.dueno); (h.d.thor ??= {}).descanso = 999; h.camino = null; h.objetivo = null;
      clearInterval(window.__fijo); window.__fijo = setInterval(() => { h.vida = h.vidaMax; h.mana = h.c.manaMax; h.furia = 40; }, 16); });
    if (!s.tactil) await p.mouse.move(s.L.l + s.L.W * 0.6 * s.L.k, s.L.t + s.L.H * 0.3 * s.L.k);
    const r = { con: [], sin: [] };
    for (let i = 0; i < N * 2; i++) {
      const con = i % 2 === 0;
      await p.evaluate(([b, c]) => { window[b] = c; }, [BAND, con]); await p.waitForTimeout(1200);
      await p.evaluate(() => window.__rendFases.ligero(true)); await p.waitForTimeout(1800);
      r[con ? 'con' : 'sin'].push(await p.evaluate(() => window.__rendFases.leer().interfaz));
    }
    const res = (a) => { a.sort((x, y) => x - y); return `mín ${a[0].toFixed(2)} mediana ${a[a.length >> 1].toFixed(2)}`; };
    console.log(v, `con ${BAND}: ${res(r.con)} | sin: ${res(r.sin)}`, 'errores', s.errs.length);
    await s.b.close();
  }
})().catch((e) => { console.error(e); process.exit(1); });
