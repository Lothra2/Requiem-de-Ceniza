// Los muertos del mapa con el cuerpo del modo B (23 dic 2026). Eran los muñecos del motor viejo (cuerpos de cera, nieve en bolas, un disco de pasto debajo hasta en el
// desierto) y al lado del héroe y los monstruos nuevos se leían de juguete. Acá salen los cuerpos: cada DISEÑO (quién era) en cada POSE (cómo quedó), en los rumbos
// pedidos, con su relieve y su alto. `empacar_muertos.py` los compone con lo suyo (sangre, nieve, brasa, sogas, la estaca) y los mete en el manifiesto con el nombre de
// siempre (`par_cadaver|soldado`...), así la generación de las zonas no cambia. Las poses están armadas hueso por hueso (`apunta` de pintar_b: x a la izquierda del
// cuerpo, y arriba, z adelante, ya volcado con `tumba`).
//   NODE_PATH=$(npm root -g) node juego/herramientas/b3d/hornear_muertos.cjs [diseño,...] [pose,...]     (SAL=/tmp/w/muertos/cuadros, HILOS=2, DIRS=se,so)
const fs = require('fs'), path = require('path'); const { abrir } = require('./navegador.cjs');
const MATS = JSON.parse(fs.readFileSync(path.join(__dirname, 'materiales.json'), 'utf8')), T = require(process.env.DATOS || './muertos_datos.cjs');
const SAL = process.env.SAL || '/tmp/w/muertos/cuadros', RUMBO = { se: 0, s: 45, so: 90, o: 135, no: 180, n: 225, ne: 270, e: 315 };
(async () => {
  const qd = process.argv[2] && process.argv[2] !== 'todo' ? process.argv[2].split(',') : Object.keys(T.DISENOS), qp = process.argv[3] ? process.argv[3].split(',') : null, dirs = (process.env.DIRS || Object.keys(RUMBO).join(',')).split(',');
  Object.assign(MATS, T.MATERIALES || {}); const cola = qd.slice(), t0 = Date.now();
  await Promise.all(Array.from({ length: Math.min(+(process.env.HILOS || 2), cola.length) }, async () => {
    const { b, p } = await abrir('pintar_b.html'); await p.waitForFunction(() => window.__listo, null, { timeout: 180000 }); await p.evaluate((m) => window.__preparar(m), MATS);
    for (let id; (id = cola.shift());) {
      const d = T.DISENOS[id], cu = { frente: 1, pulido: 1, ...d.cuerpo }, dir = path.join(SAL, id); fs.mkdirSync(dir, { recursive: true }); const mf = path.join(dir, 'meta.json'), meta = fs.existsSync(mf) ? JSON.parse(fs.readFileSync(mf, 'utf8')) : {};
      await p.evaluate((x) => window.__armar(x), { cuerpo: cu, equipo: d.equipo || {}, granoTodo: +(process.env.GRANO || 1.1) });
      for (const po of d.poses) { if (qp && !qp.includes(po)) continue; const P = T.POSES[po], z = Math.max(1, cu.alto ?? 1);
        const res = await p.evaluate((pd) => window.__cuadros(pd), { cuadros: [P.clip || ['Idle_Loop', 0]], rumbos: Object.fromEntries(dirs.map((k) => [k, RUMBO[k]])), porte: { '*': P.porte }, acc: 'muerto', escala: d.escala || 1, tam: Math.ceil((230 * z * Math.max(1, d.escala || 1)) / 2) * 2, ss: 3, cabeza: (cu.cabeza ?? 1) * 1.12, elevar: P.elevar || 0, relieve: true, sangre: d.sangre === null ? undefined : [d.sangre || { h: 0.9, c: 0, g: -1 }], ...(d.luz || {}) });
        if (process.env.VER) console.log(po, res.length, res.map((c) => c.dir + ':' + (c.png || '').length).join(' '));
        for (const c of res) { if (!c.png) continue; const f = `${po}_${c.dir}`; for (const [suf, u] of [['', c.png], ['_n', c.rel], ['_h', c.alt]]) fs.writeFileSync(path.join(dir, f + suf + '.png'), Buffer.from(u.split(',')[1], 'base64')); meta[f] = { w: c.w, h: c.h, ax: c.ax, ay: c.ay, toca: c.toca }; }
      }
      fs.writeFileSync(mf, JSON.stringify(meta)); console.log(id, Object.keys(meta).length, 'cuadros', ((Date.now() - t0) / 1000).toFixed(0) + ' s');
    }
    await b.close();
  }));
})();
