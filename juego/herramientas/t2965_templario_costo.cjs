// t2965: lo mismo para los poderes del templario (`__templarioMs`, render/templario.ts; TACTIL=1 la vista de teléfono).
// (de t2952) Lo que cuesta el peso de los poderes (render/peso_poder.ts) por cuadro: el héroe lanza un poder cada 0,35 s durante 8 s contra
// doce zombis y se suma el tiempo de JS de pesoHeroe, dibujarGolpesPoder, posturaPoder y desdeMano (`__pesoMs`).
// Uso: CHROMIUM=... URL=http://127.0.0.1:5211/?modo=b node t2952_peso_costo.cjs <clase> <ids>
const { entrar } = require('./comun_pruebas.cjs');
(async () => {
  const [lista] = process.argv.slice(2), clase = 'templario'; const ids = (lista || 'bola_fuego').split(',');
  const { b, p } = await entrar(process.env.TACTIL ? 'movil' : 'pc', 'templario', 30, process.env.URL || 'http://127.0.0.1:5213/?modo=b');
  await p.evaluate(() => window.__ir('a1_paramo')); await p.waitForTimeout(5000);
  await p.evaluate(async () => { const j = window.__juego(), h = j.heroe, M = window.__mundo, D = await import('/src/datos/monstruos.ts'), C = await import('/src/datos/clases.ts');
    for (const x of C.HABILIDADES) if (x.clase === h.d.clase) h.d.habs[x.id] = 10; (h.d.thor ??= {}).descanso = 1e9; j.monstruos = []; h.vida = h.vidaMax = 1e9; h.mana = h.c.manaMax = 1e7;
    for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.28, r = 2.5 + (i % 3) * 1.5, m = M.crearMonstruo(D.MONSTRUOS.zombi, 10, h.x + Math.cos(a) * r, h.y + Math.sin(a) * r, 0, 0); m.vida = m.vidaMax = 1e7; m.estado = 'dormido'; j.monstruos.push(m); } });
  for (const id of ids) {
    await p.evaluate(() => { window.__medirTemplario = true; window.__templarioMs = { ms: 0, cuadros: 0 }; window.__cuadros0 = window.__rend ? window.__rend().cuadros : 0; });
    const t0 = Date.now(); let k = 0;
    while (Date.now() - t0 < +(process.env.SEG || 10) * 1000) { await p.evaluate(([id, k]) => { const j = window.__juego(), h = j.heroe, m = j.monstruos[k % 12]; h.recargas = {}; h.mana = 1e7; if (h.acc !== 'lanzar' && h.acc !== 'atacar') window.__mundo.usarHabilidad(j, id, m.x, m.y, m, false); }, [id, k++]); await p.waitForTimeout(+(process.env.INTERVALO || 1600)); }
    const r = await p.evaluate(() => window.__templarioMs);
    console.log(id, 'ms de JS por cuadro', (r.ms / Math.max(1, r.cuadros)).toFixed(3), 'cuadros', r.cuadros, 'total ms', r.ms.toFixed(1), process.env.POR ? JSON.stringify(Object.fromEntries(Object.entries(r.por ?? {}).map(([k, v]) => [k, +(v / r.cuadros).toFixed(3)]))) : '');
  }
  await b.close();
})();
