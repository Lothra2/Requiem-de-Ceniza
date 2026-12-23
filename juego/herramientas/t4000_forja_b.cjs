// La forja del B: cada familia del arsenal en sus cinco niveles, en la mano de su clase, pintada con el 3D vivo (el camino del juego).
// Uso: CHROMIUM=... URL="http://127.0.0.1:5190/?modo=b" [BANDERAS=__armasForja] node t4000_forja_b.cjs <etiqueta> [familias]
// Salida /tmp/requiem-pruebas/forja/<etiqueta>/<fam>_<nivel>__<cuadro>.png. Lámina: t4000_lamina.py <antes> <ahora> [familias]
const { entrar } = require('./comun_pruebas.cjs'); const fs = require('fs');
const CLASE = { espada: 'templario', mandoble: 'berserker', hacha: 'berserker', gran_hacha: 'berserker', maza: 'templario', guadana: 'nigromante', baculo: 'druida', ballesta: 'alquimista', garra: 'monje' };
const ELS = { espada: 'fuego', mandoble: 'sombra', hacha: 'sangre', gran_hacha: 'fuego', maza: 'sagrado', guadana: 'veneno', baculo: 'hielo', ballesta: 'veneno', garra: 'rayo' };
(async () => { const et = process.argv[2], fams = (process.argv[3] || Object.keys(CLASE).join(',')).split(','), R = `/tmp/requiem-pruebas/forja/${et}`; fs.mkdirSync(R, { recursive: true });
  const { b, p, errs } = await entrar('pc', 'templario', 60, process.env.URL || 'http://127.0.0.1:5190/?modo=b');
  await p.evaluate(() => { window.__sinLluvia = true; window.__sinAmbientePfx = true; }); console.log('modo', await p.evaluate(() => window.__modoAnim), 'forja', await p.evaluate(() => !!window.__armasForja));
  for (const fam of fams) for (const n of [1, 2, 3, 4, 5]) {
    const r = await p.evaluate(async ([fam, n, clase, el]) => { const T = window.__T, H = T.H, O = T.O, B = T.D.BASES.filter((x) => x.arsenal && x.arsenal.familia === fam && x.arsenal.nivel === n);
      const x = B.find((x) => x.arsenal.elemento === el) ?? B.find((x) => x.arsenal.elemento) ?? B[0]; if (!x) return { err: 'sin base' };
      const d = H.nuevoHeroe(clase, 'x'); d.nivel = 90; const o = O.crearBase(x, Math.max(x.nivel, 1)); o.rareza = 'normal'; o.uid = 1000 + n; o.identificado = true; d.equipo.arma = o; if (/mandoble|baculo|guadana|gran_hacha|ballesta/.test(fam)) d.equipo.izq = undefined;
      const eq = H.equipoParaB(d), cu = H.cuerpoDe(d), rc = window.__capaB?.recetas?.[clase], imp = rc?.atacar?.impacto ?? Math.round((rc?.atacar?.n ?? 8) * 0.5), fr = {};
      for (const [acc, dir, i] of [['quieto', 's', 0], ['quieto', 'so', 0], ['atacar', 'se', imp], ['atacar', 'se', Math.max(0, imp - 2)]]) { const q = await T.P.pintarSueltoB(clase, cu, eq, 'forja|' + fam + n + (window.__armasForja ? 'f' : ''), acc, dir, [i]); const c = q?.[0]?.img; fr[acc + '_' + dir + (i === imp ? '' : '_' + i)] = c ? c.toDataURL('image/png') : null; }
      return { id: x.id, arma: eq.arma, fr: Object.values(fr) }; }, [fam, n, CLASE[fam], ELS[fam]]).catch((e) => ({ err: String(e).slice(0, 200) }));
    if (r.err) { console.log(fam, n, r.err); continue; } r.fr.forEach((u, i) => u && fs.writeFileSync(`${R}/${fam}_${n}__${i}.png`, Buffer.from(u.split(',')[1], 'base64'))); console.log(fam, n, r.id, JSON.stringify(r.arma).slice(0, 160)); }
  console.log('errores', errs.filter((e) => !/404/.test(e)).slice(0, 4)); await b.close(); })().catch((e) => { console.log('FALLO', e.message); process.exit(1); });
