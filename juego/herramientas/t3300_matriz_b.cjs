// La matriz del equipo en el modo B: cada base de arma, escudo, orbe, libro y armadura que cae, puesta en el héroe de varias clases
// y pintada con el 3D vivo (el mismo camino del juego: equipoParaB + cuerpoDe + pintarSueltoB). Guarda un PNG por celda y cuadro.
// Uso: CHROMIUM=... URL="http://127.0.0.1:5195/?modo=b" node t3300_matriz_b.cjs <etiqueta> [grupos] [solo]
//   grupos: armas,izq,torso,cabeza,manos,pies,cinturon,unicos (por omisión todos)
//   solo: lista de ids de base (o de únicos) para rehacer solo esas
// Salida /tmp/requiem-pruebas/matriz_b/<etiqueta>/<grupo>/<celda>__<cuadro>.png y celdas.json. BANDERAS= el antes.
const { entrar } = require('./comun_pruebas.cjs');
const fs = require('fs');
const CUERPO = ['berserker', 'nigromante'];
const TODAS = ['berserker', 'templario', 'arcanista', 'cazadora', 'nigromante', 'monje', 'druida', 'alquimista'];
(async () => {
  const [et, gs, solo] = process.argv.slice(2);
  const grupos = (gs || 'armas,izq,torso,cabeza,manos,pies,cinturon,unicos').split(',');
  const soloIds = solo ? new Set(solo.split(',')) : null;
  const R = `/tmp/requiem-pruebas/matriz_b/${et}`;
  // (la página se cae por memoria tras unos cientos de cuerpos armados: se abre otra cada 200 celdas y al caerse, y se retoma)
  let b, p, errs = [], usadas = 0;
  const abrir = async () => { try { await b?.close(); } catch { /* nada */ }
    ({ b, p, errs } = await entrar('pc', 'templario', 60, process.env.URL || 'http://127.0.0.1:5195/?modo=b')); usadas = 0;
    await p.evaluate(() => { window.__sinLluvia = true; window.__sinAmbientePfx = true; });
    const modo = await p.evaluate(() => window.__modoAnim);
    if (modo !== 'b') { console.log('NO ES MODO B', modo); process.exit(1); } };
  await abrir();
  // las celdas: [grupo, nombre, clase, casillas {casilla: [base | 'u:<unico>', nivel, rareza]}]
  const celdas = await p.evaluate(([grupos, CUERPO, TODAS]) => {
    const B = window.__T.D.BASES, out = [];
    const armas = B.filter((x) => x.ranura === 'arma');
    if (grupos.includes('armas')) for (const x of armas) {
      let clases = [...CUERPO];
      if (x.clase && !clases.includes(x.clase)) clases = [x.clase, ...clases.slice(0, 1)];
      if (/arco|ballesta/.test(x.familia) && !clases.includes('cazadora')) clases.push('cazadora');
      if (x.familia === 'garras' && !clases.includes('monje')) clases = ['monje', 'berserker'];
      for (const c of clases) out.push(['armas', x.id + '_' + c, c, { arma: [x.id, x.nivel, 'normal'] }]);
    }
    if (grupos.includes('izq')) for (const x of B.filter((x) => x.ranura === 'izq')) {
      const clases = x.clase ? [x.clase === 'arcanista' ? 'nigromante' : x.clase, 'templario'] : ['templario', 'nigromante'];
      const arma = x.familia === 'escudo' ? 'espada_ancha' : null;
      for (const c of [...new Set(clases)]) out.push(['izq', x.id + '_' + c, c, { izq: [x.id, x.nivel, 'normal'], ...(arma ? { arma: [arma, 20, 'normal'] } : {}) }]);
    }
    const piezas = { torso: TODAS, cabeza: TODAS, manos: ['berserker', 'monje', 'templario'], pies: ['berserker', 'cazadora', 'templario'], cinturon: ['berserker', 'alquimista', 'nigromante'] };
    for (const [cas, clases] of Object.entries(piezas)) if (grupos.includes(cas)) for (const x of B.filter((x) => x.ranura === cas)) {
      if (x.clase && !clases.includes(x.clase)) { out.push([cas, x.id + '_' + x.clase, x.clase, { [cas]: [x.id, x.nivel, 'normal'] }]); continue; }
      for (const c of (x.clase ? [x.clase] : clases)) out.push([cas, x.id + '_' + c, c, { [cas]: [x.id, x.nivel, 'normal'] }]);
      // los trajes: la misma base mágica y rara a otro nivel (otro color, otro metal, otro ribete), en dos clases
      if (cas === 'torso' || cas === 'cabeza') for (const [rz, nv, c] of [['magico', Math.max(x.nivel, 30), 'berserker'], ['raro', Math.max(x.nivel, 55), 'nigromante']]) out.push([cas, x.id + '_' + rz + nv + '_' + c, c, { [cas]: [x.id, nv, rz] }]);
    }
    if (grupos.includes('unicos')) { const R = window.__T.D.RELIQUIAS ?? window.__T.D.UNICOS ?? [];
      for (const u of R) { const bb = B.find((x) => x.id === u.base); if (!bb) continue; const cas = bb.ranura; if (!['arma', 'izq', 'torso', 'cabeza', 'manos', 'pies'].includes(cas)) continue;
        const c = bb.clase && bb.clase !== 'arcanista' ? bb.clase : cas === 'arma' && /arco|ballesta/.test(bb.familia) ? 'cazadora' : bb.familia === 'garras' ? 'monje' : cas === 'arma' && /varita|baculo|cetro/.test(bb.familia) ? 'nigromante' : 'berserker';
        out.push(['unicos', u.id + '_' + c, c, { [cas]: ['u:' + u.id, Math.max(bb.nivel, u.nivel ?? 1), u.legendario ? 'legendario' : 'unico'] }]); } }
    return out;
  }, [grupos, CUERPO, TODAS]);
  const lista = soloIds ? celdas.filter((c) => soloIds.has(c[1]) || [...soloIds].some((s) => c[1].startsWith(s + '_'))) : celdas;
  console.log('celdas', lista.length, 'de', celdas.length);
  const hechas = [];
  const t0 = Date.now();
  for (const [g, nombre, clase, cas] of lista) {
    fs.mkdirSync(`${R}/${g}`, { recursive: true });
    if (++usadas > 200) await abrir();
    let r; for (let intento = 0; intento < 2; intento++) { try { r = await Promise.race([p.evaluate(async ([clase, cas, nombre]) => {
      const T = window.__T, B = T.D.BASES, H = T.H, O = T.O;
      const d = H.nuevoHeroe(clase, 'x'); d.nivel = 90;
      for (const [k, [id, nv, rz]] of Object.entries(cas)) {
        let o;
        if (id.startsWith('u:')) { o = O.crearUnicoId(id.slice(2), nv); if (!o) return { err: 'sin unico ' + id }; }
        else { o = O.crearBase(B.find((x) => x.id === id), nv); o.rareza = rz; }
        // (el traje sale del uid: uno fijo por celda, así dos corridas visten igual y el antes y el ahora se comparan)
        o.uid = [...(nombre + k)].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7) % 1e7 + 1;
        o.identificado = true; d.equipo[k] = o;
      }
      const eq = H.equipoParaB(d), cu = H.cuerpoDe(d), rc = window.__capaB?.recetas?.[clase];
      const imp = (rc?.atacar?.impacto ?? Math.round((rc?.atacar?.n ?? 8) * 0.5));
      const fr = {};
      const pedir = [['quieto', 's', 0], ['atacar', 'se', imp], ['quieto', 'no', 0]];
      for (const [acc, dir, i] of pedir) {
        const q = await T.P.pintarSueltoB(clase, cu, eq, 'matriz|' + nombre, acc, dir, [i]);
        const c = q?.[0]?.img; fr[acc + '_' + dir] = c ? c.toDataURL('image/png') : null;
      }
      return { fr, arma: eq.arma, izq: eq.izq, torso: eq.torso, cabeza: eq.cabeza, manos: eq.manos, pies: eq.pies, cinturon: eq.cinturon, imp };
    }, [clase, cas, nombre]), new Promise((ok) => setTimeout(() => ok({ err: 'colgado' }), 120000))]); } catch (e) { r = { err: String(e).slice(0, 80) }; }
      if (r.err) { console.log('  reabro tras', nombre, r.err); await abrir(); } else break; }
    if (r.err) { console.log('  ', nombre, r.err); hechas.push({ g, nombre, clase, err: r.err }); continue; }
    for (const [k, u] of Object.entries(r.fr)) if (u) fs.writeFileSync(`${R}/${g}/${nombre}__${k}.png`, Buffer.from(u.split(',')[1], 'base64'));
    const { fr, ...resto } = r; hechas.push({ g, nombre, clase, cas, ...resto });
    if (hechas.length % 10 === 0) { console.log(hechas.length, '/', lista.length, Math.round((Date.now() - t0) / 1000) + ' s'); fs.writeFileSync(`${R}/celdas.json`, JSON.stringify(hechas, null, 1)); }
  }
  fs.writeFileSync(`${R}/celdas${soloIds ? '_solo' : ''}.json`, JSON.stringify(hechas, null, 1));
  console.log('listo', hechas.length, Math.round((Date.now() - t0) / 1000) + ' s', 'errores', errs.filter((e) => !/404/.test(e)).slice(0, 4));
  await b.close();
})();
