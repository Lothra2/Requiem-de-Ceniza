// El laboratorio de Aun-Saar (su cuerpo no pasa por lab.html: los huesos los mueve render/aun_vivo.ts). El motor y la materia de verdad, con el dios vivo un rato antes de la foto.
//   node aun_lab.cjs <salida.png> '{}'                                        retrato: la escultura de las películas, cámara con perspectiva
//   node aun_lab.cjs a.png '{"vistas":[{"gira":-24},{"gira":60}]}'            varios lados en una hoja (también z, lado, lejos, fov, pica: la cámara)
//   node aun_lab.cjs b.png '{"juego":1,"w":290,"h":330,"ox":145,"oy":305}'    como en la pelea: la escultura liviana, ortogonal, a su grano (amplia: 3 lo agranda a puntos enteros)
// fj: otro archivo de escultura (PRE= en aunsaar.py lo saca con otro nombre). glsl: una carpeta con mas.glsl y hace.glsl que reemplazan la materia sin tocar jefes3d/aunsaar.ts.
// luz: { ld, lc, rd, rc, cielo, piso, recorte } en el marco de la cámara (derecha, hacia ella, arriba). extra: lo que recibe AunVivo.paso (pose, boca, muestra...). fase, aura, fondo, sinLlamas, sinBrasas, sinHalos.
const { chromium } = require('playwright'), fs = require('fs');
const pinta = async (o) => { // (corre adentro de la página)
  const { Tarjeta, vistaJuego, OJO_JUEGO } = await import('/src/motor/forja/tarjeta.ts'), { bajarModelo } = await import('/src/motor/forja/modelo.ts'), Q = await import('/src/render/jefes3d/aunsaar.ts'), { PM } = await import('/src/render/jefes3d/tipos.ts');
  const T = new Tarjeta(), m = await bajarModelo(o.fj ?? (o.juego ? 'aun_pelea' : 'aunsaar')); if (o.mas) { Q.MATERIA.mas = o.mas; Q.MATERIA.hace = o.hace; }
  T.materia(Q.MATERIA); while (!T.lista()) { if (globalThis.__forjaMal) return { mal: globalThis.__forjaMal }; await new Promise((r) => setTimeout(r, 50)); }
  const A = new Q.Viva(m), gl = T.subir(m, Q.MATERIA), im = []; T.semillas(gl, A.semillas(o.brasas ?? 700)); let W = 0, H = 0, S;
  const E = { t: 20, dt: 1 / 60, x: 0, y: 0, g: 45, acc: 'quieto', u: 0, ta: 0, dur: 0, golpeEn: 0, fase: o.fase ?? 0, vida: 1, at: null, trans: 0, vul: 0, rodillas: false, golpe: null, muerto: false, tm: 0, alto: 0, hx: null, hy: null };
  for (const v of o.vistas ?? [{}]) {
    const q = { ...o, ...v }, w = q.w ?? 800, h = q.h ?? 1200, g = q.g ?? 45; E.g = g; A.extra = q.extra ?? {};
    for (let i = 0, n = Math.round((q.t ?? (im.length ? 0.02 : 2)) * 60); i < Math.max(1, n); i++) { E.t += 1 / 60; S = A.paso(E); T.huesos(gl, A.c.H, A.c.A, E.t); }
    gl.poca = !!q.juego; let ok; const comun = { w, h, ss: q.ss ?? 2, centro: S.centro, radio: S.radio, cuerpo: gl, huesos: A.c.H, antes: A.c.A, ab: { ...S.ab }, t: E.t, dt: 1 / 60, obturador: 0.008, deshace: S.deshace, furia: q.furia ?? S.furia, calor: S.calor, familias: q.sinBrasas ? [] : S.familias, llamas: q.sinLlamas ? [] : q.juego ? Q.fuegosAun(A.meta, A.V, 0, 0, E.t, A.V.brazo, true) : S.llamas, halos: q.sinHalos ? [] : S.halos, sombra: true };
    if (q.juego) { const a = Q.ambienteAun(A.V, 0, 0), u = q.u ?? 1; ok = T.jefe({ ...comun, ab: a.ab, ss: 3, vp: vistaJuego(w, h, PM * u, q.ox ?? w / 2, q.oy ?? h * 0.835, [0, 0, 0]), ojo: OJO_JUEGO, orto: true, canto: a.canto, px: u, pm: PM * 2.36 * u, nitido: 0.35, brillo: 0.13, radio: 3.9, centro: [0, 0, 2.7] }); }
    else {
      const rad = Math.PI / 180, az = (g + (q.gira ?? 0)) * rad, pi = (q.pica ?? 2) * rad, R = q.lejos ?? 9, F = 1 / Math.tan((q.fov ?? 26) * rad / 2), ri = [Math.sin(az), -Math.cos(az), 0], f = [-Math.cos(az) * Math.cos(pi), -Math.sin(az) * Math.cos(pi), -Math.sin(pi)];
      let up = [ri[2] * f[1] - ri[1] * f[2], ri[0] * f[2] - ri[2] * f[0], ri[1] * f[0] - ri[0] * f[1]]; if (up[2] < 0) up = up.map((x) => -x);
      const me = [0, 0, (q.z ?? 1.45) * A.k * 0.8].map((x, i) => x + ri[i] * (q.lado ?? 0)), ojo = me.map((x, i) => x - f[i] * R), d = (a) => a[0] * ojo[0] + a[1] * ojo[1] + a[2] * ojo[2], X = ri.map((x) => x * F * h / w), Y = up.map((x) => x * F), n = 0.5, fa = 60, za = (fa + n) / (fa - n), zb = -2 * fa * n / (fa - n);
      const vp = new Float32Array([X[0], Y[0], f[0] * za, f[0], X[1], Y[1], f[1] * za, f[1], X[2], Y[2], f[2] * za, f[2], -d(ri) * F * h / w, -d(up) * F, -d(f) * za + zb, -d(f)]), ab = comun.ab, e = (v) => [0, 1, 2].map((i) => ri[i] * v[0] - f[i] * v[1] + up[i] * v[2]);
      if (q.luz) { Object.assign(ab, q.luz); if (q.luz.ld) ab.ld = e(q.luz.ld); if (q.luz.rd) ab.rd = e(q.luz.rd); }
      ok = T.jefe({ ...comun, vp, ojo, orto: false, piso: false, px: q.px ?? 2, pm: h * F / 2 / R * A.k });
    }
    if (!ok) return { mal: globalThis.__forjaMal || 'no pintó' };
    const am = q.amplia ?? 1, cv = document.createElement('canvas'), c = cv.getContext('2d'); cv.width = w * am; cv.height = h * am; c.fillStyle = q.fondo ?? (q.juego ? '#8a6c3e' : '#0b0b0c'); c.fillRect(0, 0, w * am, h * am);
    if (q.juego && q.aura) { const ci = A.V.cima, al = (ci * 1.42 + 30) * am, gr = c.createRadialGradient(0, 0, 4, 0, 0, 96); for (const [p, k] of [[0, 0.80], [0.34, 0.70], [0.62, 0.38], [0.84, 0.11], [1, 0]]) gr.addColorStop(p, `rgba(7,4,13,${k * 0.86 * q.aura})`); c.save(); c.translate((q.ox ?? w / 2) * am, ((q.oy ?? h * 0.835) - ci * 0.56) * am); c.scale(al * 1.02 / 192, al / 192); c.fillStyle = gr; c.fillRect(-96, -96, 192, 192); c.restore(); } // (el hueco oscuro que le pone aun_escena.ts)
    c.imageSmoothingEnabled = false; if (q.juego) c.drawImage(T.lienzo, w * 2, 0, w, h, 0, 0, w * am, h * am); c.drawImage(T.lienzo, 0, 0, w, h, 0, 0, w * am, h * am); c.globalCompositeOperation = 'lighter'; c.drawImage(T.lienzo, w, 0, w, h, 0, 0, w * am, h * am); im.push(cv); W += cv.width; H = Math.max(H, cv.height);
  }
  const O = document.createElement('canvas'); O.width = W; O.height = H; let x = 0; for (const i of im) { O.getContext('2d').drawImage(i, x, 0); x += i.width; } return { url: O.toDataURL('image/png'), tri: m.cab.ni / 3 };
};
(async () => {
  const [sal, js] = process.argv.slice(2), o = JSON.parse(js || '{}'), er = []; if (o.glsl) { o.mas = fs.readFileSync(o.glsl + '/mas.glsl', 'utf8'); o.hace = fs.readFileSync(o.glsl + '/hace.glsl', 'utf8'); }
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 400, height: 300 } }); p.on('pageerror', (e) => er.push(String(e).slice(0, 400)));
  try { await p.goto((process.env.URL || 'http://127.0.0.1:5190/') + 'herramientas/forja3d/lab.html'); await p.waitForFunction(() => window.__pronto, null, { timeout: 30000 }); const r = await p.evaluate(pinta, o); if (r.mal) { console.log('MAL', String(r.mal).slice(0, 900), ...er); process.exitCode = 1; } else { fs.writeFileSync(sal, Buffer.from(r.url.split(',')[1], 'base64')); console.log(sal, 'triángulos', r.tri, ...er); } } finally { await b.close(); }
})().catch((e) => { console.log('FALLA', String(e).slice(0, 500)); process.exit(1); });
