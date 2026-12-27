// alterna.cjs: la misma partida con lo de antes y lo de ahora turnándose cada 0,6 s; el gasto de procesador por cuadro de cada hilo sale de los mismos segundos para los dos
const fs = require('fs'); let s = fs.readFileSync(__dirname + '/rend.cjs', 'utf8');
s = s.replace("'disabled-by-default-v8.gc'] }", "'disabled-by-default-v8.gc', 'blink.user_timing'] }");
s = s.replace("const h0 = await p.evaluate(() => {", `await p.evaluate((fl) => { let a = false; const F = fl.split(','); const pon = () => { a = !a; for (const f of F) window[f] = a; performance.mark(a ? 'ab:antes' : 'ab:ahora'); }; pon(); window.__altern = setInterval(pon, 600); }, E.FLAGS || '__relieveLienzo,__gotasSueltas,__tirasSueltas,__luzSinGuardar,__hypotLento,__sombrasLienzo,__luzDeADos');
  const h0 = await p.evaluate(() => {`);
s = s.replace("  out.fases = r.fases;", `  if (trazas.length) { const hil = {}; for (const e of trazas) if (e.ph === 'M' && e.name === 'thread_name') hil[e.pid + ':' + e.tid] = e.args.name;
    const M = trazas.filter((e) => /^ab:/.test(e.name)).sort((a, b) => a.ts - b.ts); const V = M.slice(0, -1).map((e, i) => ({ m: e.name.slice(3), a: e.ts + 150000, b: M[i + 1].ts, R: 0, G: 0, n: 0 }));
    const cu = {}; for (const e of trazas) if (e.ph === 'X' && e.name === 'FireAnimationFrame') cu[e.pid] = (cu[e.pid] || 0) + 1; const pid = +Object.entries(cu).sort((a, b) => b[1] - a[1])[0][0];
    const de = (ts) => { let l = 0, h = V.length - 1; while (l <= h) { const k = (l + h) >> 1; if (ts < V[k].a) h = k - 1; else if (ts >= V[k].b) l = k + 1; else return V[k]; } return null; };
    const porH = {}; for (const e of trazas) if (e.ph === 'X' && e.dur) { const n = hil[e.pid + ':' + e.tid]; if (n === 'CrRendererMain' && e.pid === pid || n === 'CrGpuMain') (porH[n] ??= []).push(e); }
    for (const n in porH) { const L = porH[n].sort((a, b) => a.ts - b.ts || b.dur - a.dur); let fin = 0; for (const e of L) if (e.ts >= fin) { fin = e.ts + e.dur; const v = de(e.ts); if (v) v[n === 'CrGpuMain' ? 'G' : 'R'] += (e.tdur || 0) / 1000; } if (n === 'CrRendererMain') for (const e of L) if (e.name === 'FireAnimationFrame' && (e.tdur || 0) > 800) { const v = de(e.ts); if (v) v.n++; } }
    const med = (v) => { v.sort((a, b) => a - b); return +(v[v.length >> 1] || 0).toFixed(2); }; out.alterna = {}; for (const m of ['antes', 'ahora']) { const w = V.filter((v) => v.m === m && v.n > 3); out.alterna[m] = { ventanas: w.length, juego: med(w.map((v) => v.R / v.n)), tarjeta: med(w.map((v) => v.G / v.n)), cuadros: w.reduce((t, v) => t + v.n, 0) }; } console.log('ALTERNA ' + ZONA + ' ' + ESC + ' ' + JSON.stringify(out.alterna)); }
  out.fases = r.fases;`);
fs.writeFileSync(__dirname + '/_alterna.cjs', s);
