// El tope de 255 materiales del pintor 3D del B: cada clase pintada en una página nueva contra la misma con 300 materiales ya registrados
// (una sesión larga cambiando de ropa). Tiene que salir igual punto por punto.
// Uso: CHROMIUM=... URL="http://127.0.0.1:5190/?modo=b" [BANDERAS=__materialesSinTope] node t4001_tope_materiales.cjs   (con la bandera, el antes: distinto)
const { entrar } = require('./comun_pruebas.cjs'); const fs = require('fs');
(async () => { const R = '/tmp/requiem-pruebas/forja/tope'; fs.mkdirSync(R, { recursive: true }); const et = process.env.BANDERAS ? 'antes' : 'ahora';
  const corre = async (llena) => { const { b, p } = await entrar('pc', 'templario', 60, process.env.URL || 'http://127.0.0.1:5190/?modo=b'); const out = {};
    for (const clase of ['nigromante', 'druida', 'monje', 'alquimista']) { out[clase] = await p.evaluate(async ([clase, llena]) => { const T = window.__T, d = T.H.nuevoHeroe(clase, 'x'), eq = T.H.equipoParaB(d), cu = T.H.cuerpoDe(d);
        const pag = () => [...document.querySelectorAll('iframe')].map((f) => f.contentWindow).find((w) => w?.__llenarMateriales); let n = 0;
        if (llena) { for (let i = 0; i < 100 && !pag(); i++) { if (!i) T.P.pintarSueltoB('templario', T.H.cuerpoDe(T.H.nuevoHeroe('templario', 'x')), T.H.equipoParaB(T.H.nuevoHeroe('templario', 'x')), 'z', 'quieto', 's', [0]); await new Promise((r) => setTimeout(r, 200)); } n = pag().__llenarMateriales(300); }
        const q = await T.P.pintarSueltoB(clase, cu, eq, 'tope' + clase, 'quieto', 's', [0]), i = q[0].img; return { n, w: i.width, d: [...i.getContext('2d').getImageData(0, 0, i.width, i.height).data], u: i.toDataURL() }; }, [clase, llena]); }
    await b.close(); return out; };
  const [A, B] = await Promise.all([corre(false), corre(true)]); let malas = 0;
  for (const c of Object.keys(A)) { let dif = 0; for (let i = 0; i < A[c].d.length; i += 4) if ([0, 1, 2, 3].some((k) => A[c].d[i + k] !== B[c].d[i + k])) dif++; if (dif) malas++; [A, B].forEach((X, i) => fs.writeFileSync(`${R}/${c}_${et}_${i}.png`, Buffer.from(X[c].u.split(',')[1], 'base64'))); console.log(c, 'materiales', B[c].n, 'puntos distintos', dif); }
  console.log(malas ? 'MAL' : 'BIEN'); })().catch((e) => { console.log('FALLO', e.message); process.exit(1); });
