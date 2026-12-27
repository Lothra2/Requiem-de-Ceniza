// La letra forjada nueva contra la de antes: cada letra, cada color, las dos tallas, punto por punto, y cuánto tarda cada una.
// Uso: node juego/herramientas/t5731_letra.cjs   (URL=http://127.0.0.1:5190/)
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}), p = await b.newPage(); const U = process.env.URL || 'http://127.0.0.1:5190/'; await p.goto(U + 'version.json').catch(() => {}); await p.goto(U + 'src/ui/letra_gotica.ts').catch(() => {});
  const r = await p.evaluate(async () => {
    document.documentElement.innerHTML = '<body><canvas id="juego" width="1280" height="720"></canvas></body>'; const A = await import('/src/ui/letra_forjada.ts?prueba=1'), B = await import('/src/ui/letra_forjada.ts?prueba=2'); const S = "ABCDEFGHIJKLMNÑOPQRSTUVWXYZÁÉÍÓÚÜ0123456789.,:;!¡?¿+-%'«»()/", tonos = ['hierro', 'brasa', 'oro', 'hueso', 'ceniza', 'sangre', [255, 138, 40], [150, 226, 84]];
    const lee = (c) => c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0, mal = [], tA = 0, tB = 0, peorA = 0, peorB = 0;
    for (const talla of ['grande', 'menuda']) for (const t of tonos) for (const ch of S) { let a, c; window.__letraLenta = true; let t0 = performance.now(); try { a = A.lienzoForjado(ch, t, talla, 3).c; } catch (e) { a = null; } let d = performance.now() - t0; tA += d; peorA = Math.max(peorA, d);
      window.__letraLenta = false; t0 = performance.now(); try { c = B.lienzoForjado(ch, t, talla, 3).c; } catch (e) { mal.push(ch + t + talla + ' ' + String(e).slice(0, 80)); continue; } d = performance.now() - t0; tB += d; peorB = Math.max(peorB, d); if (!a) continue; n++;
      const x = lee(a), y = lee(c); if (x.length !== y.length) { mal.push(ch + t + talla + ' mide distinto'); continue; } let m = 0; for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) m++; if (m) mal.push(`${ch} ${t} ${talla}: ${m}`); }
    // y el mismo texto en otro tamaño, ya forjado: lo que cuesta una cifra más grande
    let t0 = performance.now(); for (const k of [2, 2.5, 3.5, 4]) B.lienzoForjado('1234567890', 'hueso', 'grande', k); const otro = performance.now() - t0; window.__letraLenta = true; t0 = performance.now(); for (const k of [2, 2.5, 3.5, 4]) A.lienzoForjado('1234567890', 'hueso', 'grande', k);
    return { n, mal: mal.length, cuales: mal.slice(0, 8), msAntes: +(tA / n).toFixed(2), msAhora: +(tB / n).toFixed(2), peorA: +peorA.toFixed(1), peorB: +peorB.toFixed(1), cuatroTamanos: { antes: +(performance.now() - t0).toFixed(1), ahora: +otro.toFixed(1) } };
  }); console.log(JSON.stringify(r)); console.log(r.mal ? 'MAL' : 'todo igual'); await b.close(); process.exit(r.mal ? 1 : 0);
})().catch((e) => { console.log('FALLA', String(e.stack || e).slice(0, 500)); process.exit(1); });
