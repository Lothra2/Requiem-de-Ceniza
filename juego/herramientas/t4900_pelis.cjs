// Los cuadros vivos de las películas de acto (ui/cuadro_vivo.ts, ui/peli_acto<N>.ts): fotos de las tomas que se piden en los segundos que se piden, sin partida (el héroe de muestra
// o CLASE=), con el reloj parado. Uso:
//   GPU=1 node juego/herramientas/t4900_pelis.cjs <etiqueta> <acto|fin|intro|introc|llegada> ["toma:seg,seg;toma:seg"|todo] [pc|movil|ipad]
//   todo: tres momentos de cada cuadro vivo. MOTOR=1 también las tomas del motor (sin su `paso` integrado: para eso está t1400). DPR=, URL=, CLASE=, GENERO=h|m, S=2 (a la mitad, más rápido),
//   DECIDE=vigdis=salvar,brasa=destruir. Falla si la tarjeta no compila un pincel o si algo sale quieto. Salida: /tmp/requiem-pruebas/pelis/<etiqueta>/<vista>/<acto>_<toma>_<seg>.png
const { chromium } = require('playwright'); const fs = require('fs');
const VISTAS = { pc: [1280, 720, 1, false], pc1080: [1920, 1080, 1, false], movil: [844, 390, +(process.env.DPR || 2), true], ipad: [1180, 820, 1, true] };
(async () => {
  const [et = 'prueba', ac = '1', que = 'todo', vista = 'pc'] = process.argv.slice(2), [w, h, dpr, tac] = VISTAS[vista], DIR = `/tmp/requiem-pruebas/pelis/${et}/${vista}`; fs.mkdirSync(DIR, { recursive: true });
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined, args: process.env.GPU ? ['--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] : [] });
  const cx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, hasTouch: tac, isMobile: tac }), p = await cx.newPage(), errs = []; p.on('pageerror', (e) => errs.push(String(e).slice(0, 300))); p.on('console', (m) => { if (/error|pintura/i.test(m.type() + m.text()) && !/404|Failed to load/.test(m.text())) errs.push(m.text().slice(0, 600)); });
  await p.addInitScript(([s]) => { window.__portadaGL = true; if (s) window.__portadaS = s; try { localStorage.setItem('marca.intro', '1'); } catch { /* nada */ } }, [+(process.env.S || 0)]);
  await p.goto(process.env.URL || 'http://127.0.0.1:5195/?modo=b'); for (let i = 0; i < 240; i++) { await p.waitForTimeout(500); if (await p.evaluate(() => typeof window.__peli === 'function' && typeof window.__estado === 'function' && !!window.__estado())) break; } await p.waitForTimeout(1500);
  const dec = Object.fromEntries((process.env.DECIDE || '').split(',').filter(Boolean).map((x) => x.split('=')));
  await p.evaluate(([cl, ge, de]) => { window.__muestraCine = { clase: cl, genero: ge, decide: de }; }, [process.env.CLASE || '', process.env.GENERO || '', dec]);
  if (/^intro/.test(ac)) await p.evaluate((c) => { window.__peliIntroCorta = c; window.__peliIntro(); }, ac === 'introc'); else if (ac === 'llegada') await p.evaluate(() => window.__peliLlegada()); else if (ac === 'fin') await p.evaluate(() => window.__peliFin()); else await p.evaluate((a) => window.__peli(a), +ac);
  let t0 = Date.now(); for (let i = 0; i < 400; i++) { await p.waitForTimeout(400); if (await p.evaluate(() => window.__peliLista())) break; } console.log('lista en', ((Date.now() - t0) / 1000).toFixed(0), 's');
  const tomas = await p.evaluate((a) => { const g = /^intro/.test(a) ? window.__guionIntro() : a === 'llegada' ? window.__guionLlegada() : a === 'fin' ? window.__guionFin() : window.__guionActo(+a), e = window.__peliE?.(); return g.tomas.filter((t) => { try { return !(t.omitir && t.omitir(e ?? { heroe: window.__peliHeroe?.() })); } catch { return true; } }).map((t) => [t.id, t.dur, !!(t.cuadro || t.cuadros)]); }, ac);
  console.log(JSON.stringify(tomas), 'total', tomas.reduce((s, t) => s + t[1], 0));
  const pide = que === 'todo' ? Object.fromEntries(tomas.filter((t) => t[2] || process.env.MOTOR).map(([id, d]) => [id, [0.14, 0.5, 0.88].map((k) => +(d * k).toFixed(2))])) : Object.fromEntries(que.split(';').map((x) => { const [k, v] = x.split(':'); return [k, v.split(',').map(Number)]; }));
  await p.clock.install(); await p.clock.pauseAt(new Date(Date.now() + 5000)); let a0 = 0; const fotos = [];
  for (const [id, dur] of tomas) { for (const q of pide[id] ?? []) {
    for (let i = 0; i < 14; i++) { await p.evaluate((s) => window.__cineT(s), a0 + q - 0.02); await p.clock.runFor(20); const v = await p.evaluate(() => window.__cuadroVivo ?? null); if (!v || !v.quieto) break; await new Promise((r) => setTimeout(r, 400)); }
    const f = `${DIR}/${ac}_${id}_${String(Math.round(q * 100)).padStart(4, '0')}.png`; await p.screenshot({ path: f }); const v = await p.evaluate(() => window.__cuadroVivo ?? null); if (v?.quieto) errs.push('QUIETO ' + id + ' ' + q); fotos.push(f); console.log(id, q, JSON.stringify(v)); } a0 += dur; }
  const mal = await p.evaluate(() => window.__pinturaMal ?? ''); if (mal) console.log('PINCEL MAL', mal); console.log('errores', JSON.stringify([...new Set(errs)].slice(0, 8))); fs.writeFileSync(`${DIR}/fotos_${ac}.json`, JSON.stringify(fotos)); await b.close(); process.exit(errs.length || mal ? 1 : 0);
})().catch((e) => { console.log('FALLA', String(e).slice(0, 600)); process.exit(1); });
