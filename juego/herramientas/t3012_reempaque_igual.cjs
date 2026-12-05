// ¿El reempaque del B (b3d/reempacar_b.py, agrupado por rumbo) sale idéntico? En Chromium de PC, como lo carga el juego (Image ->
// createImageBitmap -> drawImage en un lienzo), decodifica los atlas de antes y los de ahora y compara CADA cuadro de los cuerpos
// pedidos, punto por punto, del color y de sus dos relieves (_n, _h): mismos w, h, ax, ay y hoja, y los mismos RGBA. Falla si hay uno
// solo distinto. Uso: URL=http://127.0.0.1:5229/ node juego/herramientas/t3012_reempaque_igual.cjs [antes=b_viejo] [ahora=b] [cuerpos]
const { chromium } = require('playwright');
const antes = process.argv[2] || 'b_viejo', ahora = process.argv[3] || 'b';
const CUERPOS = (process.argv[4] || 'templario,berserker,demonio_alado,jefe_ozmaren,jefe_aun_saar,jefe_rey_escarcha,ogro,esqueleto').split(',');
(async () => {
  const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
  const p = await b.newPage(); await p.goto((process.env.URL || 'http://127.0.0.1:5229/') + 'mov/b/manifiesto.json');
  const r = await p.evaluate(async ([antes, ahora, CUERPOS]) => {
    const man = async (d) => (await fetch(`/mov/${d}/manifiesto.json`, { cache: 'no-store' })).json();
    const A = await man(antes), B = await man(ahora);
    const cache = new Map();
    const bm = async (d, arch) => { const k = d + '/' + arch; if (cache.has(k)) return cache.get(k); const im = new Image(); im.src = `/mov/${d}/${arch}`; await im.decode(); const x = await createImageBitmap(im); cache.set(k, x); return x; };
    // (cada atlas se decodifica una vez y se lee entero: el mismo camino del juego, Image -> ImageBitmap -> drawImage en un lienzo)
    const datos = new Map();
    const todo = async (d, arch) => { const k = d + '/' + arch; if (datos.has(k)) return datos.get(k); const x = await bm(d, arch); const cv = document.createElement('canvas'); cv.width = x.width; cv.height = x.height; const g = cv.getContext('2d', { willReadFrequently: true }); g.drawImage(x, 0, 0); const r = { w: x.width, d: g.getImageData(0, 0, x.width, x.height).data }; cv.width = cv.height = 0; datos.set(k, r); if (datos.size > 12) datos.delete(datos.keys().next().value); x.close(); cache.delete(k); return r; };
    const leer = async (d, arch, f) => { const a = await todo(d, arch), o = new Uint8ClampedArray(f[3] * f[4] * 4); for (let y = 0; y < f[4]; y++) o.set(a.d.subarray(((f[2] + y) * a.w + f[1]) * 4, ((f[2] + y) * a.w + f[1] + f[3]) * 4), y * f[3] * 4); return o; };
    const out = { cuadros: 0, distintos: 0, puntos: 0, ejemplos: [], porCuerpo: {} };
    for (const cid of CUERPOS) {
      let n = 0, mal = 0;
      for (const grp of ['h', 'm']) for (const k of Object.keys(A[grp]).filter((k) => k.startsWith(cid + '/'))) {
        const la = A[grp][k], lb = B[grp][k]; if (!lb || lb.length !== la.length) { mal++; out.ejemplos.push(k + ' lista'); continue; }
        for (let i = 0; i < la.length; i++) {
          const fa = la[i], fb = lb[i]; if (fa[3] <= 1) continue; n++;
          if (JSON.stringify(fa.slice(3)) !== JSON.stringify(fb.slice(3))) { mal++; out.ejemplos.push(k + ' ' + i + ' meta'); continue; }
          for (const suf of ['', '_n', '_h']) {
            const aa = suf ? A.rel[fa[0] + suf] : A.atlas[fa[0]], ab = suf ? B.rel[fb[0] + suf] : B.atlas[fb[0]];
            if (!aa && !ab) continue; if (!aa || !ab) { mal++; out.ejemplos.push(k + ' ' + i + suf + ' falta'); continue; }
            const da = await leer(antes, aa[0], fa), db = await leer(ahora, ab[0], fb);
            let d = 0; for (let j = 0; j < da.length; j++) if (da[j] !== db[j]) d++;
            if (d) { mal++; out.puntos += d; if (out.ejemplos.length < 12) out.ejemplos.push(k + ' ' + i + suf + ' ' + d + ' valores'); }
          }
        }
      }
      for (const x of cache.values()) x.close(); cache.clear(); datos.clear();
      out.porCuerpo[cid] = { cuadros: n, distintos: mal }; out.cuadros += n; out.distintos += mal;
    }
    return out;
  }, [antes, ahora, CUERPOS]);
  console.log(JSON.stringify(r, null, 1)); await b.close(); process.exit(r.distintos ? 1 : 0);
})();
