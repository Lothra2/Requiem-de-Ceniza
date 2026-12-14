// Fase 0, los héroes que no se pudieron pintar en el juego (cuerpo con el género que no es el de la clase: el 3D los pinta en vivo y la nube
// cargada mataba la página antes de terminar). Mismo camino del juego que t3300_matriz_b: equipoParaB + cuerpoDe + pintarSueltoB, solo los
// cuadros que se miden (5 acciones x 8 rumbos). Guarda en /tmp/requiem-pruebas/fase0/_tomas/lab_<clase>_<gen>/.
// Uso: CHROMIUM=... URL=... node t3500_heroes_lab.cjs clase:gen,clase:gen
const fs = require('fs');
const { entrar } = require('./comun_pruebas.cjs');
const OUT = '/tmp/requiem-pruebas/fase0/_tomas';
const lista = (process.argv[2] || 'arcanista:h,cazadora:h,alquimista:h,nigromante:m,monje:m,druida:m').split(',');
const ACCS = [['quieto', 'quieto'], ['caminar', 'caminar'], ['atacar', 'atacar'], ['golpeado', 'herido'], ['morir', 'morir']];
const DIRS = ['n', 'ne', 'e', 'se', 's', 'so', 'o', 'no'];
(async () => {
  const { b, p, errs } = await entrar('pc', 'berserker', 30, process.env.URL || 'http://127.0.0.1:5194/?modo=b');
  for (const sj of lista) {
    const [clase, gen] = sj.split(':'); const dir = `${OUT}/lab_${clase}_${gen}`; fs.mkdirSync(dir, { recursive: true });
    const meta = { sujeto: sj, clase, gen, tomas: [] };
    for (const [acc, accB] of ACCS) for (const d of DIRS) {
      const r = await Promise.race([p.evaluate(async ([clase, gen, accB, d]) => {
        const T = window.__T, H = T.H, dd = H.nuevoHeroe(clase, 'x'); dd.nivel = 30; dd.aspecto = { genero: gen };
        const eq = H.equipoParaB(dd), cu = H.cuerpoDe(dd), rc = window.__capaB?.recetas?.[clase]?.[accB];
        const n = rc?.n ?? 8; const i = accB === 'atacar' ? (rc?.impacto ?? Math.round(n * 0.5)) : accB === 'quieto' ? 0 : accB === 'caminar' ? Math.round(n * 0.25) : Math.round(n * (accB === 'morir' ? 0.5 : 0.4));
        try { const q = await T.P.pintarSueltoB(clase, cu, eq, 'fase0|' + clase + gen, accB, d, [i]); const f = q?.[0]; if (!f?.img) return { err: 'sin cuadro' }; return { url: f.img.toDataURL('image/png'), w: f.img.width, h: f.img.height, ax: f.ax, ay: f.ay, keys: Object.keys(f), n, i }; } catch (e) { return { err: String(e).slice(0, 80) }; }
      }, [clase, gen, accB, d]), new Promise((ok) => setTimeout(() => ok({ err: 'colgado' }), 120000))]);
      if (r.err) { console.log(sj, acc, d, r.err); meta.tomas.push({ acc, dir: d, err: r.err }); continue; }
      const ruta = `${dir}/${acc}_${d}.png`; fs.writeFileSync(ruta, Buffer.from(r.url.split(',')[1], 'base64'));
      meta.tomas.push({ acc, dir: d, ruta: ruta.replace(OUT + '/', ''), w: r.w, h: r.h, ax: r.ax, ay: r.ay, n: r.n, i: r.i });
    }
    fs.writeFileSync(`${dir}/meta.json`, JSON.stringify(meta)); console.log('listo', sj, meta.tomas.filter((t) => t.ruta).length);
  }
  console.log('errores', errs.filter((e) => !/favicon|404/.test(e)).slice(0, 3));
  await b.close();
})();
