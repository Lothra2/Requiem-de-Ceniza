// Fase 3: cuántas reacciones (`herido`) y qué congelado salen en N golpes de cada tamaño, al héroe y a un zombi común.
// Daño directo con `danar` (el héroe de vida 400, el zombi de vida 1e6 curado); 40 golpes por tamaño, 25 cuadros de 40 ms entre uno y otro.
// Uso: CHROMIUM=... URL="http://127.0.0.1:5193/?modo=b" BANDERAS=... node -r <mudo.cjs> fase3_reacciones.cjs <clase> [N]  -> JSON por consola
const { entrar } = require('../comun_pruebas.cjs');
const clase = process.argv[2] || 'templario', N = +(process.argv[3] || 40);
(async () => {
  const { b, p } = await entrar('pc', clase, 12);
  await p.evaluate(() => window.__ir('a2_dunas')); await p.waitForTimeout(4000);
  await p.evaluate(async () => { const j = window.__juego(), h = j.heroe, M = window.__mundo, D = await import('/src/datos/monstruos.ts'); window.__sinNumeros = true; (h.d.thor ??= {}).descanso = 1e9; j.monstruos = []; j.npcs.length = 0;
    const m = M.crearMonstruo(D.MONSTRUOS.zombi, 10, h.x + 3, h.y + 3, 0, 0); m.estado = 'dormido'; m.cd = 999; j.monstruos.push(m); window.__m = m; });
  await p.waitForTimeout(1500); await p.clock.install(); await p.clock.pauseAt(new Date(Date.now() + 500));
  const res = {};
  for (const quien of ['heroe', 'zombi']) for (const pct of [3, 5, 7.5, 10, 15, 30]) {
    let her = 0, cong = [];
    for (let i = 0; i < N; i++) {
      const r = await p.evaluate(([quien, pct]) => { const j = window.__juego(), h = j.heroe, m = window.__m, M = window.__mundo; h.vidaMax = h.vida = 400; h.acc = 'quieto'; h.t = 0; m.vida = m.vidaMax = 1000; m.acc = 'quieto'; m.t = 0; m.estado = 'dormido'; j.congela = 0; m.calidad = 0;
        const v = quien === 'heroe' ? h : m, dmg = (quien === 'heroe' ? 400 : 1000) * pct / 100; if (quien === 'heroe') M.danar(j, h, { min: dmg, max: dmg, elem: 'fisico', fuente: m }); else M.danar(j, m, { min: dmg, max: dmg, elem: 'fisico', fuente: h, deHeroe: true, arma: true });
        return { her: v.acc === 'herido', cong: j.congela ?? 0 }; }, [quien, pct]);
      if (r.her) her++; cong.push(r.cong);
      for (let k = 0; k < 14; k++) await p.clock.runFor(40);
    }
    res[`${quien} ${pct}%`] = { reacciones: `${her}/${N}`, congelado_medio_s: +(cong.reduce((a, c) => a + c, 0) / N).toFixed(3), congelado_max_s: Math.max(...cong) };
  }
  console.log(JSON.stringify({ clase, res })); await b.close();
})().catch((e) => { console.log('FALLA', String(e).slice(0, 400)); process.exit(1); });
