// Pies sin deslizar: el banco (rama movimiento, 4 dic 2026). Cada cuerpo camina y corre en varios rumbos (también cruzados
// respecto de los 16 que se dibujan) con el reloj del juego controlado (25 por segundo) y la lógica quieta: el banco mueve el
// cuerpo como lo mueve `moverHacia` (posición, lo recorrido, el rumbo y la dirección). En cada cuadro el juego anota dónde
// dibujó el cuerpo y qué pies tiene apoyados en el cuadro que se ve (`__piesLog`, render/pies_clavados.ts). De ahí sale, por
// cada pie apoyado, cuánto se mueve en la pantalla mientras sigue apoyado (puntos de pantalla a 720 de alto).
//
// Uso: CHROMIUM=... URL=http://127.0.0.1:5196/ node juego/herramientas/t2910_pies.cjs <etiqueta> [b|actual] [cuerpos|heroes|todo]
//   CUERPOS=zombi,lobo_sombrio...  (los ids de sprite; por omisión todos los que tienen pies medidos)
//   CLASES=berserker,...           (los héroes; por omisión las ocho)
//   BANDERAS=__piesViejos          (el antes)   RUMBOS=0,11.25,...   LENTO=0.42 (multiplica la velocidad)
// Salida: /tmp/requiem-pruebas/pies/<etiqueta>/<modo>/{log_*.json, tabla.json}
const fs = require('fs');
const { entrar } = require('./comun_pruebas.cjs');
const et = process.argv[2] || 'prueba', modo = process.argv[3] || 'b', que = process.argv[4] || 'todo';
const DIR = `/tmp/requiem-pruebas/pies/${et}/${modo}`; fs.mkdirSync(DIR, { recursive: true });
const URL = (process.env.URL || 'http://127.0.0.1:5196/') + (modo === 'b' ? '?modo=b' : '?modo=actual');
const RUMBOS = (process.env.RUMBOS || '0,11.25,33.75,67.5,101.25,146.25,202.5,258.75,303.75').split(',').map(Number);
const LENTO = +(process.env.LENTO || 1);
const BANDERAS = (process.env.BANDERAS || '').split(',').filter(Boolean);

async function preparar(p) {
  await p.evaluate(() => window.__ir('a2_dunas')); await p.waitForTimeout(5000);
  await p.evaluate((B) => { const j = window.__juego(), z = j.zona, h = j.heroe; window.__sinLluvia = true; window.__sinAmbiente = true; window.__sinAmbientePfx = true;
    for (const b of B) window[b.split('=')[0]] = b.includes('=') ? +b.split('=')[1] : true;
    let mejor = null, md = 0;
    for (let y = 22; y < z.H - 22; y += 2) for (let x = 22; x < z.W - 22; x += 2) { let libre = true; for (let dy = -7; dy <= 7 && libre; dy++) for (let dx = -7; dx <= 7; dx++) if (z.bloq[(y + dy) * z.W + x + dx]) { libre = false; break; } if (!libre) continue;
      let d = 99; for (const o of z.objetos) d = Math.min(d, Math.hypot(o.cx - x, o.cy - y)); if (d > md) { md = d; mejor = [x, y]; } }
    if (!mejor) mejor = [Math.floor(h.x), Math.floor(h.y)];
    h.x = mejor[0] + 0.5; h.y = mejor[1] + 0.5; h.camino = null; h.vida = h.vidaMax = 1e7; window.__sitio = [h.x, h.y]; j.monstruos = j.monstruos.filter(() => false); j.npcs.length = 0; (h.d.thor ??= {}).descanso = 1e9; }, BANDERAS);
  await p.waitForTimeout(1500);
}
// un lote: cada cuerpo con su rumbo y su acción camina 3 casillas desde su punto y vuelve a empezar
async function lote(p, casos, cuadros) {
  await p.evaluate(async (casos) => {
    const j = window.__juego(), h = j.heroe, M = window.__mundo, D = await import('/src/datos/monstruos.ts');
    j.monstruos = j.monstruos.filter(() => false); window.__casos = [];
    const base = D.MONSTRUOS.zombi;
    casos.forEach((c, n) => {
      let e;
      if (c.cu === 'H') e = h;
      else { const def = Object.values(D.MONSTRUOS).find((x) => x.sprite === c.cu) ?? { ...base, id: c.cu, sprite: c.cu, jefe: c.cu.startsWith('jefe_') ? true : undefined }; e = M.crearMonstruo(def, 20, 0, 0, 0, 0); e.estado = "dormido"; e.__banco = true; e.escala = c.esc ?? e.escala ?? 1; j.monstruos.push(e); }
      const fil = Math.floor(n / 3), col = n % 3;
      const x0 = window.__sitio[0] - 4.5 + col * 4.2 - Math.cos(c.ang) * 1.4, y0 = window.__sitio[1] - 3 + fil * 3.2 - Math.sin(c.ang) * 1.4;
      // (como en el juego, moverHacia: el cuerpo camina por uno de los rumbos que tiene pintados; MARCHA_LIBRE=1 en cualquiera)
      if (!c.libre) { const n = c.cu === 'H' ? window.__rumbosHeroe(c.acc) : window.__rumbosCuerpo(c.cu, c.acc), p = Math.PI * 2 / n; c.ang = Math.round(c.ang / p) * p; }
      window.__casos.push({ e, x0, y0, c, d: 0 }); e.x = x0; e.y = y0; e.recorrido = 0;
    });
  }, casos);
  await p.evaluate(() => { window.__piesLog = []; });
  for (let f = 0; f < cuadros; f++) {
    await p.evaluate((dt) => { const j = window.__juego(); j.t += dt;
      const D8 = ['se', 's', 'so', 'o', 'no', 'n', 'ne', 'e'];
      for (const k of window.__casos) { const { e, c } = k; const v = c.v * dt; k.d += v;
        if (k.d > 3.2) { k.d = 0; e.x = k.x0; e.y = k.y0; }
        else { e.x += Math.cos(c.ang) * v; e.y += Math.sin(c.ang) * v; }
        e.recorrido = (e.recorrido ?? 0) + v; e.rumbo = c.ang; e.acc = c.acc; e.accVis = c.acc; e.t += dt; e.muerto = false;
        e.dir = D8[((Math.round(c.ang / (Math.PI / 4)) % 8) + 8) % 8]; if (e.tipo === 'heroe') { e.camino = [[e.x + Math.cos(c.ang) * 60, e.y + Math.sin(c.ang) * 60]]; e.destino = null; e.correr = c.acc === 'correr'; } }
    }, 0.04);
    await p.clock.runFor(40);
  }
  return p.evaluate(() => { const L = window.__piesLog; window.__piesLog = []; const ids = new Map(window.__casos.map((k, i) => [k.e.id, i])); return L.filter((r) => ids.has(r.e)).map((r) => ({ ...r, caso: ids.get(r.e) })); });
}
(async () => {
  const salida = { modo, banderas: BANDERAS, casos: [] };
  const heroes = que === 'heroes' || que === 'todo', cuerpos = que === 'cuerpos' || que === 'todo';
  if (cuerpos) {
    const { b, p } = await entrar('pc', 'templario', 30, URL);
    await preparar(p);
    let lista = await p.evaluate(async () => { const P = (await import('/src/datos/pies_motor.json')).default; const m = (await import('/src/motor/assets.ts')).manifiesto(); return { motor: Object.keys(P), b: m ? Object.keys(m.pies ?? {}) : [] }; });
    let ids = process.env.CUERPOS ? process.env.CUERPOS.split(',') : [...new Set([...lista.motor, ...lista.b])].filter((x) => !['tomas', 'nerea', 'qadir', 'ixel', 'odran', 'eskel', 'nino_nieve'].includes(x) || true);
    // la acción: caminar siempre; correr si tiene
    const accs = await p.evaluate(async (ids) => { const P = (await import('/src/datos/pies_motor.json')).default; const A = await import('/src/motor/assets.ts'); return Object.fromEntries(ids.map((id) => [id, ['caminar', 'correr'].filter((a) => A.cuadrosMonstruo(id, a, 's').length)])); }, ids);
    await p.clock.install(); await p.clock.pauseAt(new Date(Date.now() + 4000)); await p.evaluate(() => { window.__camaraLenta = 0; });
    const casos = [];
    for (const id of ids) for (const acc of accs[id] ?? []) for (const g of RUMBOS.slice(0, acc === 'correr' ? 2 : 3)) casos.push({ cu: id, acc, ang: ((g + 37 * ids.indexOf(id)) % 360) * Math.PI / 180, v: (acc === 'correr' ? 4.6 : 2.4) * LENTO, libre: !!process.env.MARCHA_LIBRE });
    // (la página junta atlas de todos los cuerpos y se cae por memoria: se vuelve a entrar cada 10 lotes o si se cae)
    let pb = { b, p }, hechos = 0;
    const otraVez = async () => { try { await pb.b.close(); } catch { /* nada */ } const n = await entrar('pc', 'templario', 30, URL); await preparar(n.p); await n.p.clock.install(); await n.p.clock.pauseAt(new Date(Date.now() + 4000)); await n.p.evaluate(() => { window.__camaraLenta = 0; }); pb = n; };
    for (let c0 = 0; c0 < casos.length; c0 += 9) {
      const cs = casos.slice(c0, c0 + 9);
      if (hechos && hechos % 10 === 0) await otraVez();
      for (let intento = 0; intento < 3; intento++) try { await lote(pb.p, cs, 10); const log = await lote(pb.p, cs, +(process.env.CUADROS || 48)); salida.casos.push({ casos: cs, log }); break; } catch (e) { console.log('(se repite el lote', String(e).slice(0, 80) + ')'); await otraVez(); }
      hechos++;
      process.stdout.write(c0 + '/' + casos.length + ' ');
    }
    await pb.b.close();
  }
  if (heroes) {
    for (const clase of (process.env.CLASES || 'berserker,templario,arcanista,cazadora,nigromante,monje,druida,alquimista').split(',')) {
      const { b, p } = await entrar('pc', clase, 30, URL);
      await preparar(p);
      // que el pintor termine (los 16 rumbos y los medios cuadros) en tiempo real, caminando un poco
      for (let i = 0; i < 16; i++) { await p.evaluate(([i]) => { const j = window.__juego(), h = j.heroe; h.correr = i % 2 === 1; window.__mundo.caminarA(j, window.__sitio[0] + 3 * Math.cos(i * 0.4), window.__sitio[1] + 3 * Math.sin(i * 0.4)); }, [i]); await p.waitForTimeout(700); }
      // (la carrera de 48, render/carrera_fina.ts: que estén los 16 rumbos, hasta 4 min)
      if (!BANDERAS.some((x) => x.startsWith('__correrCorto'))) for (let i = 0; i < 160; i++) { const c = await p.evaluate(() => window.__carreraFina?.()); if (!c || c.hechos >= 32 || c.horneados > 0) break; /* (o horneada en el paquete) */ await p.waitForTimeout(1500); }
      await p.clock.install(); await p.clock.pauseAt(new Date(Date.now() + 4000)); await p.evaluate(() => { window.__camaraLenta = 0; });
      for (const acc of ['caminar', 'correr']) for (const g of (process.env.RUMBOS_H || '0,67.5,146.25,202.5,292.5').split(',').map(Number)) {
        const cs = [{ cu: 'H', clase, acc, ang: (g * Math.PI) / 180, v: (acc === 'correr' ? 5.4 : 3.4) * LENTO, libre: !!process.env.MARCHA_LIBRE }];
        await lote(p, cs, 6); const log = await lote(p, cs, +(process.env.CUADROS || 44));
        salida.casos.push({ casos: cs, log });
      }
      process.stdout.write(clase + ' ');
      await b.close();
    }
  }
  fs.writeFileSync(`${DIR}/log_${que}.json`, JSON.stringify(salida));
  console.log('\nlisto', `${DIR}/log_${que}.json`, salida.casos.length);
})();
