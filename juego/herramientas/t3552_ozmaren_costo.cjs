// Lo que cuesta dibujar lo de Ozmaren (render/jefe_ozmaren_mundo.ts) por cuadro, en el peor momento: la Sed avisando en la fase 3 con
// la sala llena de rescoldos (12), el piso del héroe caliente y la Herida abierta. Llama itemsJefes y dibuja todo en un lienzo aparte
// 300 veces y da los ms de JS por cuadro (mediana). También con el aliento en el chorro y el martillo con sus cinco grietas.
//   CHROMIUM=... URL="http://127.0.0.1:5249/?modo=b" node juego/herramientas/t3552_ozmaren_costo.cjs [pc|movil]
const { entrar } = require('./comun_pruebas.cjs');
(async () => {
  const vista = process.argv[2] || 'pc';
  const { b, p } = await entrar(vista, 'berserker', 44);
  await p.evaluate(() => window.__ir('a5_santuario2')); await p.waitForTimeout(5000);
  const r = await p.evaluate(async () => {
    const JM = await import('/src/render/jefes_mundo.ts');
    const j = window.__juego(), h = j.heroe; h.vida = h.vidaMax = 1e7; const m = j.monstruos.find((x) => x.def.id === 'senor_demonio'); j.monstruos = [m];
    m.estado = 'perseguir'; m.objetivo = h; h.x = m.x + 4; h.y = m.y + 3;
    for (let i = 0; i < 60 && !m.kit; i++) await new Promise((r) => setTimeout(r, 100));
    const e = m.kit; window.__sedQuieta = true;
    const cv = document.createElement('canvas'); cv.width = 1280; cv.height = 720; const c = cv.getContext('2d');
    const aP = (x, y) => [640 + (x - m.x - (y - m.y)) * 16, 300 + (x - m.x + (y - m.y)) * 8];
    const medir = (n) => { const ts = []; for (let k = 0; k < n; k++) { const t0 = performance.now(); const it = JM.itemsJefes(c, j, aP, k / 30); for (const q of it) q.draw(); ts.push(performance.now() - t0); } ts.sort((a, b) => a - b); return +ts[Math.floor(ts.length / 2)].toFixed(2); };
    const poner = (id, fase) => { m.vida = m.vidaMax * (fase === 2 ? 0.25 : fase === 1 ? 0.6 : 1); e.fase = fase; e.trans = null; e.d.blanco = fase >= 2; e.pozoK = fase >= 1 ? 1 : 0; e.d.rescoldos = []; for (let i = 0; i < 12; i++) e.d.rescoldos.push({ x: h.x + Math.cos(i) * (2 + i * 0.4), y: h.y + Math.sin(i) * (2 + i * 0.4), r: 1.15, t: 2, dur: 1e9, prox: 0.5 });
      e.d.calor = { ax: h.x, ay: h.y, c: 0.8, t: 0 }; e.at = null; for (const a of e.k.ataques) e.cd[a.id] = a.id === id ? 0 : 1e9; e.hueco = 0; };
    const res = {};
    const hasta = async (id, f) => { for (let i = 0; i < 80; i++) { const a = e.at; if (a && a.def.id === id && a.fase === f) return true; await new Promise((r) => setTimeout(r, 40)); } return false; };
    poner('sed', 2); if (await hasta('sed', 'aviso')) { await new Promise((r) => setTimeout(r, 1500)); res.sed = medir(300); }
    poner('aliento', 2); if (await hasta('aliento', 'accion')) res.aliento = medir(300);
    h.x = m.x + 1.8; h.y = m.y + 1.4; poner('martillo', 2); if (await hasta('martillo', 'accion')) res.martillo = medir(100);
    e.at = null; for (const a of e.k.ataques) e.cd[a.id] = 1e9; res.quieto = medir(300);
    return res;
  });
  console.log(vista, 'ms de JS por cuadro (mediana), lo de Ozmaren:', JSON.stringify(r));
  await b.close();
})();
