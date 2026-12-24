// Aldeas vivas (24 dic 2026): lo que cuesta cada cosa nueva, en la misma escena y al mismo tiempo. En cada pueblo mide el JS de cada cuadro alternando con la gente nueva y sin
// ella (y con los fuegos nuevos y los de antes), se queda con el cuadro del 20 % más rápido de cada tanda (la máquina va cargada) y resta las medianas. También dice qué dibujos hay en memoria, los más pesados primero.
// Con SOLO_JS=1 las llamadas de dibujo se cuentan pero no pintan nada: queda el JavaScript a secas (en la nube Chromium pinta con el procesador y ese costo no es el del teléfono).
// Uso: ... node juego/herramientas/t5130_aldea_costo.cjs [movil|pc] [pueblos] [tandas=6] [cuadros por tanda=40]     (ATLAS=20 los que lista)
const { entrar } = require('./comun_pruebas.cjs');
const vista = process.argv[2] || 'movil', zs = (process.argv[3] || 'a1_refugio,a2_oasis,a3_muelle,a4_fortin,a5_bastion,a6_barco,a7_campamento').split(','), TA = +(process.argv[4] || 6), CU = +(process.argv[5] || 40);
(async () => {
  const { b, p, errs } = await entrar(vista, 'templario', 40, process.env.URL || 'http://127.0.0.1:5198/?modo=b', 'd.actosHechos=[1,2,3,4,5,6];d.acto=7;');
  await p.evaluate(() => { const o = window.requestAnimationFrame.bind(window); window.__mu = null; window.requestAnimationFrame = (f) => o((t) => { const a = performance.now(); f(t); const d = performance.now() - a, m = window.__mu; if (!m) return; if (window.__ut === t && m.length) m[m.length - 1] += d; else { window.__ut = t; m.push(d); } }); window.__ll = 0; const P = CanvasRenderingContext2D.prototype; for (const k of ['drawImage', 'fillRect', 'clearRect', 'fill', 'stroke', 'putImageData', 'fillText', 'strokeText', 'strokeRect']) { const v = P[k]; P[k] = function (...a) { window.__ll++; if (!window.__mudo) return v.apply(this, a); }; } });
  const filas = [];
  for (const z of zs) {
    await p.evaluate((q) => window.__ir(q, 'centro'), z); await p.waitForTimeout(9000);
    const r = await p.evaluate(async ([TA, CU, MUDO]) => {
      const j = window.__juego(), A = j.aldea; if (MUDO) window.__mudo = true; const LL = { con: 0, sin: 0, viejo: 0 }; let cual = 'con'; const mide = async () => { for (let i = 0; i < 4; i++) await new Promise((r) => setTimeout(r, 60)); window.__mu = []; window.__ll = 0; while (window.__mu.length < CU) await new Promise((r) => setTimeout(r, 30)); const m = window.__mu.sort((a, b) => a - b); window.__mu = null; LL[cual] = Math.round(window.__ll / m.length); return m[Math.floor(m.length * 0.2)]; }, G = { con: [], sin: [], viejo: [] };
      for (let k = 0; k < TA; k++) { j.aldea = A; cual = 'con'; G.con.push(await mide()); j.aldea = null; cual = 'sin'; G.sin.push(await mide()); window.__fuegosViejos = true; cual = 'viejo'; G.viejo.push(await mide()); window.__fuegosViejos = false; } j.aldea = A; window.__mudo = false;
      const med = (l) => l.sort((a, b) => a - b)[l.length >> 1]; return { LL, con: med(G.con), sin: med(G.sin), viejo: med(G.viejo), mem: window.__memoriaAtlas(), gente: A ? A.gente.length : 0, atlas: window.__atlasVivos().sort((a, b) => b[1] - a[1]) };
    }, [TA, CU, !!process.env.SOLO_JS]);
    filas.push({ z, gente: r.gente, 'JS con gente': +r.con.toFixed(2), 'sin gente': +r.sin.toFixed(2), 'la gente': +(r.con - r.sin).toFixed(2), 'fuegos de antes': +r.viejo.toFixed(2), 'los fuegos': +(r.sin - r.viejo).toFixed(2), 'llamadas con/sin/viejo': `${r.LL.con}/${r.LL.sin}/${r.LL.viejo}`, memMB: Math.round(r.mem) });
    const G = {}; for (const [n, mb] of r.atlas) { const k = n.replace(/[_\d]+$/, '').replace(/_(n|h)$/, '').split('_').slice(0, 2).join('_'); G[k] = (G[k] ?? 0) + mb; }
    console.log(z, 'por familia (MB):', Object.entries(G).sort((a, b) => b[1] - a[1]).slice(0, +(process.env.ATLAS || 20)).map(([k, v]) => k + ' ' + v.toFixed(0)).join(', '));
  }
  console.table(filas); console.log('errores', JSON.stringify(errs.slice(0, 5))); await b.close();
})();
