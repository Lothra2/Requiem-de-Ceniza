// El héroe pegado a cada pieza alta por sus cuatro lados (4 dic 2026, Rick: "estoy parado sobre la tienda", el Refugio). Para cada
// pieza con dibujo alto (caja de más de 40 puntos) pone al héroe a 0,6 celdas de su huella por detrás (−x, −y) y por delante (+x, +y),
// donde se puede pisar, y compara el orden de pintado (el `prof` de escena.ts) con lo que debería ser: detrás, la pieza lo tapa; delante,
// él la tapa. Solo cuenta si el dibujo del héroe y el de la pieza se pisan en pantalla. `encima` = el héroe se pinta sobre algo que
// debería taparlo (lo de Rick); `tapado` = una pieza que está detrás lo tapa. Además se mira que el héroe no esté parado sobre una celda
// que bloquea. Uso: node juego/herramientas/t2950_heroe_piezas.cjs <etiqueta> [zonas|pueblos|exteriores|todas] (FOTOS=n: capturas
// de los n peores y una muestra; BANDERAS=__pisableViejo el antes). Salida: /tmp/requiem-pruebas/veraz/tienda/<etiqueta>/
const { entrar } = require('./comun_pruebas.cjs');
const fs = require('fs');
const ET = process.argv[2] || 'x', OUT = '/tmp/requiem-pruebas/veraz/tienda/' + ET;
const PUEBLOS = 'a1_refugio,a2_oasis,a3_muelle,a4_fortin,a5_bastion,a6_barco,a7_campamento', EXT = 'a1_bosque,a1_cementerio,a1_paramo,a2_dunas,a2_oasis_muerto,a2_ruinas,a3_pantano,a3_selva,a4_glaciar,a4_picos,a5_llanuras,a5_rio,a6_arrecife,a6_barrio1,a6_barrio2,a6_costa,a7_cielo,a7_jardin';
const arg = process.argv[3] || 'pueblos', ZONAS = (arg === 'pueblos' ? PUEBLOS : arg === 'exteriores' ? EXT : arg === 'todas' ? PUEBLOS + ',' + EXT : arg).split(',');
const FOTOS = +(process.env.FOTOS || 0);
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const cajas = JSON.parse(fs.readFileSync(__dirname + '/../src/mundo/cajas_sprite.json', 'utf8'));
  let { b, p, errs } = await entrar('pc', 'templario', 20, process.env.URL || 'http://127.0.0.1:5196/');
  const total = { casos: 0, encima: 0, tapado: 0, sobreBloq: 0 }, malos = [];
  for (let zi = 0, intentos = 0; zi < ZONAS.length; zi++) { const zn = ZONAS[zi]; try {
    await p.evaluate((zn) => window.__ir(zn), zn); await p.waitForTimeout(3500);
    const r = await p.evaluate(([cajas, viejo]) => {
      const j = window.__juego(), z = j.zona, out = [];
      const pisable = (o) => { let l = 0, t = 0; if (o.hw * o.hh < 12) return false; if (!viejo && /toldo|pabellon|carpa|tienda|lona|dosel|porche|puesto|mercado/.test(o.id)) return false; if (viejo) { for (let y = Math.floor(o.cy - (o.hh - 1) / 2); y <= o.cy + (o.hh - 1) / 2; y++) for (let x = Math.floor(o.cx - (o.hw - 1) / 2); x <= o.cx + (o.hw - 1) / 2; x++) { t++; if (!z.bloq[y * z.W + x]) l++; } } else { const x0 = Math.round(o.cx - (o.hw - 1) / 2), y0 = Math.round(o.cy - (o.hh - 1) / 2); for (let y = y0; y < y0 + o.hh; y++) for (let x = x0; x < x0 + o.hw; x++) { t++; if (!z.bloq[y * z.W + x]) l++; } } return t > 0 && l / t > 0.33; };
      for (const o of z.objetos) {
        const c = cajas[o.id + '|' + o.v]; if (!c || c[3] < 40) continue; // [w, h, ax, ay]
        const x0 = Math.round(o.cx - (o.hw - 1) / 2), y0 = Math.round(o.cy - (o.hh - 1) / 2), x1 = x0 + o.hw, y1 = y0 + o.hh, xm = (x0 + x1) / 2, ym = (y0 + y1) / 2;
        const pis = pisable(o), prof = pis ? o.cx + o.cy - (o.hw + o.hh) / 2 + 1 : o.cx + o.cy + (o.hw + o.hh) / 2 - 1;
        for (const [lado, hx, hy, detras] of [['n', xm, y0 - 0.6, true], ['o', x0 - 0.6, ym, true], ['s', xm, y1 + 0.6, false], ['e', x1 + 0.6, ym, false]]) {
          const ix = Math.floor(hx), iy = Math.floor(hy); if (ix < 0 || iy < 0 || ix >= z.W || iy >= z.H || z.bloq[iy * z.W + ix]) continue;
          // ¿se pisan los dibujos? (pantalla: x 16 por celda en x−y, y 8 por celda en x+y)
          const px = (o.cx - o.cy) * 16, py = (o.cx + o.cy) * 8, hxp = (hx - hy) * 16, hyp = (hx + hy) * 8;
          const pa = [px - c[2], py - c[3], px - c[2] + c[0], py - c[3] + c[1]], ha = [hxp - 12, hyp - 56, hxp + 12, hyp];
          const solapa = Math.min(pa[2], ha[2]) - Math.max(pa[0], ha[0]) > 4 && Math.min(pa[3], ha[3]) - Math.max(pa[1], ha[1]) > 8;
          if (!solapa) continue;
          out.push({ prof, despuesBase: hx + hy > prof, id: o.id, v: o.v, cx: o.cx, cy: o.cy, lado, hx, hy, detras, pis, bloquea: !!o.bloquea });
        }
      }
      return out; }, [cajas, !!process.env.PISABLE_VIEJO || (process.env.BANDERAS || '').includes('__pisableViejo')]);
    // el orden de verdad: el héroe se pone ahí, se pinta un cuadro y se lee el número con que se ordenó (escena.ts, profHeroe)
    await p.evaluate(async (r) => { const j = window.__juego(), h = j.heroe; j.monstruos = [];
      const cuadro = () => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)));
      for (const x of r) { h.x = x.hx; h.y = x.hy; h.camino = null; window.__profHeroeUlt = undefined; await cuadro();
        const ph = window.__profHeroeUlt ?? h.x + h.y; let prof = x.prof; for (const k of window.__subirTrasUlt ?? []) { const [id, cx, cy, pp] = k.split('|'); if (id === x.id && +cx === x.cx && +cy === x.cy) prof = Math.max(prof, +pp); } const despues = ph > prof; x.ph = ph; x.dbg = window.__profHeroeDbg;
        x.mal = x.detras && despues ? 'encima' : !x.detras && !despues ? 'tapado' : ''; } window.__r2950 = r; }, r);
    r.splice(0, r.length, ...(await p.evaluate(() => window.__r2950)));
    const enc = r.filter((x) => x.mal === 'encima'), tap = r.filter((x) => x.mal === 'tapado');
    total.casos += r.length; total.encima += enc.length; total.tapado += tap.length;
    const porPieza = (l) => Object.entries(l.reduce((a, x) => ((a[x.id] = (a[x.id] || 0) + 1), a), {})).map(([k, v]) => k + ' ' + v).join(', ');
    console.log(zn, 'casos', r.length, 'encima', enc.length, enc.length ? '(' + porPieza(enc) + ')' : '', 'tapado', tap.length, tap.length ? '(' + porPieza(tap) + ')' : '');
    for (const x of [...enc, ...tap]) malos.push({ zn, ...x });
    // fotos: los malos y una muestra de los buenos de esta zona (carpas, tiendas, toldos, mesas, puestos primero)
    if (FOTOS) {
      const mues = [...enc, ...tap].filter((x) => !process.env.PIEZA || new RegExp(process.env.PIEZA).test(x.id)).slice(0, FOTOS); const buenos = r.filter((x) => !x.mal && new RegExp(process.env.PIEZA || 'carpa|tienda|toldo|lona|mesa|puesto|jaula|mercado').test(x.id));
      for (const pz of [...new Set(buenos.map((x) => x.id + '|' + x.cx + '|' + x.cy))].slice(0, 2)) for (const x of buenos.filter((y) => y.id + '|' + y.cx + '|' + y.cy === pz)) mues.push(x);
      for (const x of mues) {
        await p.evaluate(([hx, hy]) => { const j = window.__juego(), h = j.heroe; j.monstruos = []; h.x = hx; h.y = hy; h.camino = null; h.acc = 'quieto'; h.dir = 's'; }, [x.hx, x.hy]);
        await p.waitForTimeout(500);
        const q = await p.evaluate(() => { const h = window.__juego().heroe; return window.__aPant(h.x, h.y); });
        await p.screenshot({ path: `${OUT}/${zn}_${x.id}_${x.cx}_${x.cy}_${x.lado}${x.mal ? '_' + x.mal : ''}.png`, clip: { x: Math.max(0, q[0] - 110), y: Math.max(0, q[1] - 150), width: 220, height: 200 } });
      }
    }
  } catch (e) { // (el servidor de desarrollo recarga la página si otro toca el código: se vuelve a entrar y se repite la zona)
    if (++intentos > 4) throw e; console.log('  (se cayó, otra vez)', String(e).slice(0, 80)); try { await b.close(); } catch { /* nada */ } ({ b, p, errs } = await entrar('pc', 'templario', 20, process.env.URL || 'http://127.0.0.1:5196/')); zi--; } }
  console.log('TOTAL', JSON.stringify(total));
  fs.writeFileSync(OUT + '/malos.json', JSON.stringify(malos, null, 1));
  console.log('errs', errs.filter((e) => !/404/.test(e)).slice(0, 3)); await b.close();
  process.exit(total.encima ? 1 : 0);
})();
