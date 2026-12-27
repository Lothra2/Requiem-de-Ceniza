// El héroe al vuelo con las matrices sin repetir (b3d/pintar_b.html) contra las de antes: los mismos cuadros, punto por punto, y cuánto tarda cada uno.
// Uso: node juego/herramientas/t5730_matrices.cjs [clases]   (abre el juego dos veces por clase: con `__matricesTodas` y sin ella. URL=, GPU=2)
process.env.GPU ||= '2'; const base = process.env.BANDERAS || '__atlasLienzo';
const { entrar } = require('./comun_pruebas.cjs');
(async () => {
  const clases = (process.argv[2] || 'alquimista,templario').split(','), mal = [];
  for (const clase of clases) {
    const R = {}; for (const modo of ['antes', 'ahora']) {
      process.env.BANDERAS = base + (modo === 'antes' ? ',__matricesTodas' : ''); delete require.cache[require.resolve('./comun_pruebas.cjs')]; const E2 = require('./comun_pruebas.cjs').entrar;
      const { b, p, errs } = await E2('pc', clase, 30, process.env.URL || 'http://127.0.0.1:5190/?modo=b', "d.id='mat1';");
      await p.waitForFunction(() => window.__vueloEstado && window.__vueloEstado().estado === 'listo', null, { timeout: 120000 }).catch(() => {});
      R[modo] = await p.evaluate(async (clase) => {
        const w = [...document.querySelectorAll('iframe')].map((f) => f.contentWindow).find((x) => { try { return typeof x.__vuelo === 'function'; } catch { return false; } }); if (!w) return { falla: 'sin página del 3D: ' + JSON.stringify(window.__vueloEstado?.()) };
        window.requestAnimationFrame = () => 0; await new Promise((r) => setTimeout(r, 400)); // (el juego quieto: la página es una sola)
        const RC = window.__capaB.recetas[clase], L = [], cv = document.createElement('canvas'), g = cv.getContext('2d', { willReadFrequently: true }); const t = { n: 0, ms: 0 }, m0 = { ...w.__vueloMs() };
        const una = (v) => { const a = performance.now(), r = w.__vuelo(v); t.ms += performance.now() - a; t.n++; if (!r) { L.push('nada'); return; } const gl = w.__vueloLienzo(); cv.width = gl.width; cv.height = gl.height; g.drawImage(gl, 0, 0); const d = g.getImageData(0, 0, cv.width, cv.height).data; let h = 2166136261, n = 0; for (let i = 0; i < d.length; i++) { h = Math.imul(h ^ d[i], 16777619); if ((i & 3) === 3 && d[i]) n++; } L.push([h >>> 0, n, r.hoja.join(), r.caja.join()].join(' ')); };
        for (const acc of ['quieto', 'caminar', 'correr', 'atacar', 'lanzar', 'especial', 'herido', 'morir']) { const rc = RC[acc]; if (!rc) continue; const N = rc.cuadros.length; for (let i = 0; i < 5; i++) una({ rc, f: (i * N) / 5 + 0.37, grados: (i * 77) % 360, relieve: true, banca: i === 2 ? 6 : 0, inclina: i === 3 ? 5 : 0, mira: i === 1 ? 20 : 0, de: i === 4 && RC.quieto ? { rc: RC.quieto, f: 1.2, w: 0.45 } : undefined }); }
        // la tela en el aire, un paso detrás del otro
        for (let i = 0; i < 24; i++) una({ rc: RC.correr, f: i * 0.31, grados: 90 + i * 4, relieve: true, fis: { t: 1 + i / 60, dt: 1 / 60, x: i * 0.06, y: i * 0.02, vx: 3.6, vy: 1.2 } });
        const m1 = w.__vueloMs(); return { L, ms: +(t.ms / t.n).toFixed(2), pose: +((m1.pose - m0.pose) / (m1.n - m0.n)).toFixed(2), dibujo: +((m1.dibujo - m0.dibujo) / (m1.n - m0.n)).toFixed(2), tela: w.__telaFallo || '' };
      }, clase); if (errs.length) mal.push(clase + ' ' + modo + ': ' + errs[0]); await b.close();
    }
    if (R.antes.falla || R.ahora.falla) { mal.push(clase + ' ' + (R.antes.falla || R.ahora.falla)); continue; }
    const dif = R.antes.L.map((x, i) => (x === R.ahora.L[i] ? -1 : i)).filter((i) => i >= 0); console.log(clase, 'cuadros', R.antes.L.length, 'distintos', dif.length, dif.slice(0, 12).join(','), '| antes ms', R.antes.ms, 'pose', R.antes.pose, 'dibujo', R.antes.dibujo, '| ahora ms', R.ahora.ms, 'pose', R.ahora.pose, 'dibujo', R.ahora.dibujo, R.ahora.tela);
    if (dif.length) { mal.push(clase + ': ' + dif.length + ' cuadros distintos'); console.log('  ', R.antes.L[dif[0]], '\n  ', R.ahora.L[dif[0]]); }
  }
  console.log(mal.length ? 'MAL ' + mal.join(' · ') : 'todo igual'); process.exit(mal.length ? 1 : 0);
})().catch((e) => { console.log('FALLA', String(e.stack || e).slice(0, 600)); process.exit(1); });
