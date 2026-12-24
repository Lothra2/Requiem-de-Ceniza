// Las láminas de cada zona (24 dic 2026, `laminaZona` en motor/assets.ts): las piezas del mapa juntas en una o dos láminas en vez de veinte o treinta atlas abiertos. Entra a unas zonas y en cada una
//   - compara cada cuadro de la lámina con el de su atlas de siempre, punto por punto (color, y relieve y alto si la luz avanzada los trajo),
//   - anota la memoria de imágenes, cuántos atlas de objetos enteros quedaron abiertos y cuánto tardó en entrar.
// Uso: CHROMIUM=... GPU=1 URL='http://127.0.0.1:5190/?modo=b' node juego/herramientas/t5170_laminas.cjs [pc|movil] [zonas] (VIEJAS=1 el antes, sin comparar)
const { entrar } = require('./comun_pruebas.cjs');
const vista = process.argv[2] || 'movil', zs = (process.argv[3] || 'a1_refugio,a1_cementerio,a1_cata1,a4_glaciar,a5_rio,a1_refugio').split(',');
(async () => {
  const { b, p, errs } = await entrar(vista, 'templario', 40, process.env.URL, 'd.actosHechos=[1,2,3,4,5,6];d.acto=7;'); const filas = []; let mal = 0;
  for (const z of zs) {
    const t0 = Date.now(); await p.evaluate((q) => window.__ir(q), z); await p.waitForFunction((q) => window.__juego?.()?.zona?.id === q && window.__estado?.() !== 'zona' && (window.__estado?.()?.estado ?? 'juego') === 'juego', z, { timeout: 180000 }).catch(() => 0); const seg = (Date.now() - t0) / 1000;
    await p.waitForTimeout(+(process.env.ESPERA || 6000));
    const r = await p.evaluate(async (viejas) => {
      const A = window.__assets, M = A.manifiesto(), vivos = window.__atlasVivos(), o = vivos.filter((x) => /^o/.test(x[0])), lam = vivos.filter((x) => /^[zu]~/.test(x[0]));
      const f = { MB: Math.round(A.memoriaAtlas()), rel: Math.round(A.memoriaRel()), enteros: o.length, enterosMB: Math.round(o.reduce((t, x) => t + x[1], 0)), laminas: lam.length, laminasMB: Math.round(lam.reduce((t, x) => t + x[1], 0)), cuales: o.map((x) => x[0]).join(' ').slice(0, 160), otros: vivos.filter((x) => !/^(o|z~|u~)/.test(x[0])).sort((p, q) => q[1] - p[1]).slice(0, 14).map((x) => x[0] + ' ' + Math.round(x[1])).join(', '), n: 0, difColor: 0, difRel: 0, sinRel: 0, peor: '' };
      if (viejas) return f; /* (SIN_COMPARAR=1: solo tiempos y memoria; comparar pide los relieves y eso atrasa la zona que sigue) */ const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c.getContext('2d', { willReadFrequently: true }); }, lee = (im, e) => { const c = cv(e[3], e[4]); c.imageSmoothingEnabled = false; c.drawImage(im, e[1], e[2], e[3], e[4], 0, 0, e[3], e[4]); return c.getImageData(0, 0, e[3], e[4]).data; };
      const ks = Object.keys(M.o).filter((k) => { const i = k.indexOf('|'), m = window.__enLamina?.(k); return m; }); const orig = new Map(); let k = 0;
      for (const q of ks) { const i = q.indexOf('|'), m = A.objetoMeta(q.slice(0, i), q.slice(i + 1)), raw = M.o[q]; for (let n = 0; n < raw.f.length; n++) { const e = raw.f[n], c = m.f[n]; if (!/^z~/.test(c.atlas)) continue; if (!orig.has(e[0])) orig.set(e[0], []); orig.get(e[0]).push([q, e, [c.atlas, c.x, c.y, c.w, c.h]]); } }
      const dif = (a, b) => { let n = 0, mx = 0; for (let i = 0; i < a.length; i += 4) { const A = a[i + 3] / 255, B = b[i + 3] / 255, d = Math.max(Math.abs(a[i] * A - b[i] * B), Math.abs(a[i + 1] * A - b[i + 1] * B), Math.abs(a[i + 2] * A - b[i + 2] * B), Math.abs(a[i + 3] - b[i + 3])); /* (con el color ya multiplicado por su alfa: es lo que se ve) */ if (d > 2) n++; mx = Math.max(mx, d); } return [n, mx]; };
      const baja = async (u) => { const x = await fetch(u); return x.ok ? createImageBitmap(await x.blob()) : null; }, url = (a) => (a[0] === '@' ? './mov/' + a.slice(1) : (location.pathname.includes('prueba') ? '../assets/' : './assets/') + a);
      for (const [a, L] of orig) {
        if (++k > 40) break; A.cargarAtlas(a); for (let t = 0; t < 200 && !A.imagenDe(a); t++) await new Promise((s) => setTimeout(s, 50)); const im = A.imagenDe(a); if (!im) { f.peor = 'no bajó ' + a; continue; }
        const rn = {}; for (const s of ['_n', '_h']) { const v = M.rel?.[a + s]; if (v && v[0] !== '#') rn[s] = await baja(url(v[0])).catch(() => null); }
        for (const [q, e, c] of L.slice(0, 60)) { const l = A.imagenDe(c[0]); if (!l) { f.peor = 'sin lámina ' + c[0]; continue; } const [n, mx] = dif(lee(im, e), lee(l, c)); f.n++; if (n) { f.difColor++; f.peor = q + ' ' + n + ' puntos, hasta ' + mx; }
          for (const s of ['_n', '_h']) { const r1 = rn[s], r2 = A.relDe(c[0] + s); if (!r1) continue; if (!r2) { f.sinRel++; continue; } const [n2, m2] = dif(lee(r1, e), lee(r2, c)); if (n2) { f.difRel++; f.peor = q + s + ' ' + n2 + ' puntos, hasta ' + m2; } } }
        for (const s in rn) rn[s]?.close(); await new Promise((s) => setTimeout(s, 0));
      }
      return f;
    }, !!process.env.VIEJAS || !!process.env.SIN_COMPARAR);
    filas.push({ z, seg: +seg.toFixed(1), ...r }); if (r.difColor || r.difRel || (!process.env.VIEJAS && !process.env.SIN_COMPARAR && !r.n)) mal++; console.log(JSON.stringify(filas[filas.length - 1]));
    await p.screenshot({ path: `/tmp/requiem-pruebas/laminas/${process.env.VIEJAS ? 'antes' : 'ahora'}_${vista}_${z}.png` }).catch(() => 0);
  }
  console.table(filas.map(({ cuales, peor, otros, ...q }) => q)); console.log('errores', JSON.stringify(errs.slice(0, 6)), mal ? 'MAL ' + mal : 'todo igual'); await b.close(); process.exit(mal || errs.length ? 1 : 0);
})();
