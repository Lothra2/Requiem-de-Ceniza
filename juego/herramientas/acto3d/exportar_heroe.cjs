// El héroe del modo B como cuerpo vivo del mundo en 3D (28 dic 2026): arma en la página del pintor el cuerpo de la clase con su equipo, y saca la malla con piel, el esqueleto, lo que cuelga y los
// movimientos en un `.c3d` (ver juego/src/mundo3d/FORMATO.md). El trabajo lo hace `extraer3d.js`, el mismo módulo que puede correr el juego cuando el héroe se cambia de ropa.
//   NODE_PATH=$(npm root -g) node juego/herramientas/acto3d/exportar_heroe.cjs [clase] [equipo] [salida]
// La arcanista sale de acá solo como base: la malla la esculpe `heroina.py` (la salida por omisión es una carpeta temporal y al final dice el comando que sigue).
// equipo: `lujo` (por omisión: la ropa de su diseño con la mejor vara de fuego), `diseno` (el diseño tal cual) o un `.json` con el equipo del B. salida: la carpeta del `.c3d` (la ficha va a src/mundo3d/cuerpos).
// SOLO=quieto,caminar (solo esos clips), ESPEJO=1 (el cuerpo dado vuelta, como sale en el dibujo de siempre), METROS=1.75, TRIS=16500,5200, PRUEBA=ruta.json (los puntos donde los deja el pintor, para comparar)
const fs = require('fs'), path = require('path');
const RAIZ = path.resolve(__dirname, '../../..'), B3D = path.join(RAIZ, 'juego/herramientas/b3d');
const { abrir } = require(path.join(B3D, 'navegador.cjs'));
const lee = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
/** Las recetas del B que usa el juego: las de esta copia o las del paquete público. */
const MANIFIESTOS = [process.env.MANIFIESTO, path.join(RAIZ, 'juego/public_prueba/mov/b/manifiesto.json'), '/home/user/requiem-mov/juego/public_prueba/mov/b/manifiesto.json'].filter(Boolean);
/** Las varas de lujo de cada clase que lanza (las demás van con el arma de su diseño). */
const LUJO = { arcanista: { tipo: 'baculo', nivel: 5, mat: 'hierro', mango: 'abo_madera_quemada', gema: 'a1_brasa', abre: 0.3, adelante: 0.35, bajar: 0.5, forma: 'baculo', encanto: 'fuego' } };
/** Los valores de cada diseño (altura en su rampa, cuánto se abren los tonos, cuánto color), para que se lea a 80 puntos de alto: la cara clara, el delantal más claro que el abrigo, el manto y el cuero hondos. */
const VALORES = { arcanista: { b_tela_gris: { k: 0.76, c: 1.5 }, b_tela_buey: { k: 0.58, c: 1.6, s: 1.16 }, b_lana_carbon: { k: 0.44, c: 1.35 }, b_pelo_cobre: { k: 0.6, c: 1.7, s: 1.1 }, cu_cuero_oscuro: { k: 0.42, c: 1.6 }, cu_cuero_negro: { k: 0.5, c: 1.6 }, cu_cuero: { k: 0.74, c: 1.4 }, cu_cuero_tenido: { k: 0.56 }, abo_madera_quemada: { k: 0.82 }, cu_hueso: { k: 0.8 }, cu_cuerno: { k: 0.66, c: 1.5 } } };
/** Las que después se esculpen de nuevo sobre este esqueleto: lo que sale de acá es solo la base (huesos, clips, cadenas y ficha) y no se pone en el juego. */
const ESCULPIDAS = { arcanista: 'heroina.py' };
function defDe(clase, equipo) {
  const DS = lee(path.join(B3D, 'disenos_b.json')), DA = lee(path.join(B3D, 'datos_b.json')); if (!DA.heroes[clase]) throw new Error('no hay clase ' + clase);
  let eq = JSON.parse(JSON.stringify(DS[clase] ?? DA.heroes[clase].equipo ?? {})); if (/\.json$/.test(equipo)) eq = lee(equipo); else if (equipo === 'lujo' && LUJO[clase]) eq.arma = { ...LUJO[clase] };
  return { cuerpo: { ...DA.heroes[clase].cuerpo }, equipo: eq, liso: true, semilla: [...clase].reduce((s, c) => s * 31 + c.charCodeAt(0), 7) & 0xffff, clase };
}
async function preparar(clase, op = {}) {
  const { b, p } = await abrir('pintar_b.html');
  const paq = require('esbuild').buildSync({ entryPoints: [path.join(RAIZ, 'juego/src/motor/clips_b3d.ts')], bundle: true, format: 'esm', write: false, logLevel: 'error', loader: { '.json': 'json' } }).outputFiles[0].text;
  await p.route('http://b3d.local/clips_b3d.js', (r) => r.fulfill({ status: 200, body: paq, headers: { 'content-type': 'text/javascript' } }));
  await p.route('http://b3d.local/meshopt_simplifier.js', (r) => r.fulfill({ status: 200, body: fs.readFileSync(path.join(RAIZ, 'node_modules/meshoptimizer/meshopt_simplifier.js')), headers: { 'content-type': 'text/javascript' } }));
  await p.waitForFunction(() => window.__listo || window.__falloB, null, { timeout: 180000 }); const mal = await p.evaluate(() => window.__falloB); if (mal) throw new Error(mal);
  await p.evaluate((m) => window.__preparar(m), lee(path.join(B3D, 'materiales.json'))); const man = MANIFIESTOS.find((f) => fs.existsSync(f)); if (!man) throw new Error('faltan las recetas del B (MANIFIESTO=)');
  await p.evaluate((R) => { window.__recetasB = R; }, lee(man).recetas); void op; void clase; return { b, p };
}
/** Saca el cuerpo: `{ buf, json, ms, inf, razon, poderes }`. */
async function extraer(p, def, o) {
  const r = await p.evaluate(async ([def, o]) => {
    const m = await import('/clips_b3d.js'); let dat; const arma = def.equipo?.arma?.forma ?? def.equipo?.arma?.tipo;
    const q = await window.__extraer3d(def, { id: o.id, metros: o.metros, tris: o.tris, espejo: o.espejo, huesos: o.huesos, testigos: o.testigos, valores: o.valores, ...(o.mas || {}), clips: (w, mide) => { dat = m.clipsVivos(w, window.__recetasB, mide, { clase: def.clase, arma, metros: o.metros, solo: o.solo }); window.__vivos = dat; return dat.clips; } }); dat.K = q.inf.K;
    const a64 = (b) => { const u = new Uint8Array(b); let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); };
    return { buf: a64(q.buf), json: q.json, ms: q.ms, inf: q.inf, razon: dat.razon, poderes: dat.poderes, testigos: (q.testigos || []).map((t) => ({ n: t.n, i: t.i, P: a64(t.P.buffer) })) };
  }, [def, o]); r.buf = Buffer.from(r.buf, 'base64'); return r;
}
module.exports = { VALORES, defDe, preparar, extraer, RAIZ, B3D };
if (require.main === module) (async () => {
  const [clase = 'arcanista', equipo = 'lujo', salida = ESCULPIDAS[process.argv[2] || 'arcanista'] ? path.join(require('os').tmpdir(), 'heroes3d') : path.join(RAIZ, 'juego/acto1/cuerpos')] = process.argv.slice(2), E = process.env, t0 = Date.now(), { b, p } = await preparar(clase);
  try {
    const def = defDe(clase, equipo), r = await extraer(p, def, { id: clase, metros: +(E.METROS || 1.75), tris: E.TRIS ? E.TRIS.split(',').map(Number) : undefined, espejo: E.ESPEJO === '1', solo: E.SOLO?.split(','), testigos: E.TESTIGOS ? E.TESTIGOS.split(',').map((q) => { const [n, i] = q.split(':'); return [n, +i]; }) : undefined, valores: VALORES[clase], mas: E.MAS ? JSON.parse(E.MAS) : undefined });
    fs.mkdirSync(salida, { recursive: true }); const f = path.join(salida, clase + '.c3d'); fs.writeFileSync(f, r.buf); const J = r.json;
    if (E.PRUEBA) fs.writeFileSync(E.PRUEBA, JSON.stringify({ def, testigos: r.testigos, inf: r.inf }));
    const ficha = { id: clase, nota: 'La escribe herramientas/acto3d/exportar_heroe.cjs: no tocar a mano.', talla: 1, alto: J.alto, cortes: false, tallaDeHoy: +(1 / r.razon).toFixed(3), bytes: r.buf.length, triangulos: J.lods.map((l) => l.n / 3), clips: Object.fromEntries(J.clips.map((c) => [c.n, { dur: c.dur, bucle: c.bucle, ...(Object.keys(c.ev).length ? { ev: c.ev } : {}), ...(c.zancada ? { zancada: c.zancada } : {}), ...(c.avance ? { avance: c.avance } : {}) }])), poderes: r.poderes, vara: J.vara, luces: J.vara?.luz ? { [J.vara.luz]: { color: [2.6, 1.05, 0.28], alcance: 7 } } : {}, cadenas: J.cadenas, capsulas: J.capsulas };
    const fj = path.join(RAIZ, 'juego/src/mundo3d/cuerpos', clase + '.json'); if (!E.SIN_FICHA) { fs.mkdirSync(path.dirname(fj), { recursive: true }); fs.writeFileSync(fj, JSON.stringify(ficha, null, 1).replace(/\[\s+([^[\]{}]+?)\s+\]/g, (_, q) => '[' + q.replace(/\s+/g, ' ') + ']') + '\n'); }
    console.log(JSON.stringify(r.inf)); console.log('ms', JSON.stringify(r.ms)); console.log(f, r.buf.length, 'bytes en', Date.now() - t0, 'ms'); if (ESCULPIDAS[clase]) console.log(`falta esculpirla: python juego/herramientas/acto3d/${ESCULPIDAS[clase]} ${f} juego/acto1/cuerpos/${clase}.c3d --ficha`);
  } finally { await b.close(); }
})().catch((e) => { console.log('FALLO', e.stack); process.exit(1); });
