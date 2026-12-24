// (no se sube) tomas de una película corridas de corrido con el reloj controlado y fotos en los segundos que se piden:
//   node _m_cine.cjs <etiqueta> <acto> "catedral:4.0,4.3,5;brasa:5.8,6.1" [vista]     (URL=, CLASE=, BANDERAS=, FINAL=, ROSTRO=1)
const { entrar } = require('./comun_pruebas.cjs'); const fs = require('fs'), { execSync } = require('child_process');
(async () => {
  const [et, ac, que, vista = 'pc'] = process.argv.slice(2), DIR = `/tmp/requiem-pruebas/cine2/${et}`; fs.mkdirSync(DIR, { recursive: true });
  process.on('unhandledRejection', (e) => { console.log('FALLA', String(e).slice(0, 400)); process.exit(1); });
  const { b, p, errs } = await entrar(vista, process.env.CLASE || 'templario', 30, process.env.URL || 'http://127.0.0.1:5197/', `d.finalElegido = ${JSON.stringify(process.env.FINAL || undefined) || 'undefined'};`);
  if (process.env.BANDERAS) await p.evaluate((bs) => { for (const x of bs.split(',')) window[x] = true; }, process.env.BANDERAS);
  await p.evaluate((a) => window.__peli(a), +ac); for (let i = 0; i < 500; i++) { await p.waitForTimeout(500); if (await p.evaluate(() => window.__peliLista() && window.__T.P.progresoPintura >= 1)) break; }
  await p.evaluate(() => window.__cineT(0)); await p.waitForTimeout(1200);
  const tomas = await p.evaluate(async (a) => { const M = await import('/src/ui/cine_acto' + a + '.ts'); const e = window.__peliE?.(); return M['CINE_ACTO' + a].tomas.filter((t) => { try { return !(t.omitir && t.omitir(e)); } catch { return true; } }).map((t) => [t.id, t.dur]); }, +ac);
  const pide = Object.fromEntries(que.split(';').map((x) => { const [k, v] = x.split(':'); return [k, v.split(',').map(Number)]; }));
  { let t0 = 0; for (const [id, dur] of tomas) { if (pide[id]) for (const k of [0.1, 0.5, 0.8]) { await p.evaluate((s) => window.__cineT(s), t0 + dur * k); await p.waitForTimeout(1500); } t0 += dur; } await p.evaluate(() => window.__cineT(0)); await p.waitForTimeout(800); }
  await p.clock.install(); await p.clock.pauseAt(new Date(Date.now() + 9000));
  let t0 = 0; for (const [id, dur] of tomas) { const L = pide[id]; if (L) { await p.evaluate(() => { for (const f of window.__limpiadores ?? []) f(); }); await p.evaluate((s) => window.__cineT(s), t0 + 0.01); let t = 0.01; for (const q of L) { while (t < q) { await p.clock.runFor(40); t += 0.04; } await p.screenshot({ path: `${DIR}/${ac}_${id}_${String(Math.round(q * 100)).padStart(4, '0')}.png` }); } console.log(id, 'listo'); } t0 += dur; }
  console.log('errores', JSON.stringify(errs.filter((e) => !/404/.test(e)).slice(0, 5))); await b.close(); })();
