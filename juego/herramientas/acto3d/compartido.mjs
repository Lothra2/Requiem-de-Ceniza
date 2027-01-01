// compartido.mjs <carpeta juego/ del juego publicado> [pedidos.txt]: escribe juego/acto1_compartido.json, lo que la página en 3D toma del juego de pixel (letras, barra, íconos, sonidos, voces, Thor en su ficha y el botín del piso),
// con la huella y el peso de cada archivo. De ahí lo saca lista.json (acto1.config.ts) para quien baja el juego entero y juega sin internet (src/nucleo/sin_red.ts).
//   Con pedidos.txt (una línea por archivo, «200 <peso> <ruta>», lo que anota el servidor de pruebas mientras se juega) dice si algo que se pidió no está en la lista. Correrlo si la página empieza a usar algo nuevo de allá, o si allá cambia algo de esto.
//   node juego/herramientas/acto3d/compartido.mjs /home/user/requiem-mov/juego /tmp/pedidos.txt
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'; import { createHash } from 'node:crypto'; import { fileURLToPath } from 'node:url';
const [, , DE, PED] = process.argv, SALE = fileURLToPath(new URL('../../acto1_compartido.json', import.meta.url));
const TOMA = [
  /^assets\/(manifiesto\.json|fx\/efectos_pfx\.json|portada\/portada\.json|voz\/indice\.json)$/, /^assets\/voz\/(arcanista|monje|alquimista|cazadora)(_[hm])?\/(es|en)\/[^/]+$/, // (con un héroe nuevo en 3D: sumar su voz)
  /^prueba\/icono(_180)?\.png$/, /^prueba\/mov\/b\/((manifiesto|poses_poder)\.json|b_thor_\d_0\.[0-9a-f]+\.webp)$/, /^prueba\/mov\/extra\/(manifiesto\.json|discos\/discos\.json|fx\/fx_columna_botin\.webp)$/,
  /^prueba\/mov\/extra\/pz\/(pz\.json|(arma|oro|gema|botin)_[^/]+\.webp)$/, /^prueba\/mov\/extra\/iconos\/(obj\/)?[^/]+$/, /^prueba\/mov\/extra\/audio\/((orquesta|bucles)\/)?(?!final_|intro\.)[^/]+$/,
  /^prueba\/mov\/extra\/portada\/((ilustrada|nombre|jefes)\/[^/]+|pixel3\/urraca_vuelo\.png|pelis\/a[123]\.webp)$/, /^prueba\/mov\/extra\/(hud|portales|letra)\/[^/]+$/, // (con el acto 3 en 3D: sumar la carta a4)
];
const out = {}, anda = (q, pre) => { for (const e of readdirSync(q).sort()) { const p = q + '/' + e, rel = pre + e; if (statSync(p).isDirectory()) { if (!/^(prueba\/mov\/(forja|vivo|b3d|fx)|assets\/.*atlas)$/.test(rel)) anda(p, rel + '/'); } else if (TOMA.some((r) => r.test(rel))) { const c = readFileSync(p); out[rel] = [createHash('sha1').update(c).digest('hex').slice(0, 12), c.length]; } } };
anda(DE + '/public/assets', 'assets/'); anda(DE + '/public_prueba', 'prueba/'); writeFileSync(SALE, JSON.stringify(out).replace(/\],/g, '],\n') + '\n');
const d = {}; for (const k in out) { const c = k.split('/').slice(0, 4).join('/'); d[c] = (d[c] || 0) + out[k][1]; } console.log(Object.keys(out).length, 'archivos,', (Object.values(out).reduce((a, q) => a + q[1], 0) / 1e6).toFixed(1), 'MB'); console.log(Object.entries(d).sort((a, b) => b[1] - a[1]).slice(0, 14).map(([k, v]) => k + ' ' + (v / 1e6).toFixed(1)).join('  '));
if (PED) { const f = readFileSync(PED, 'utf8').split('\n').map((l) => l.split(' ')).filter((l) => l[0] === '200' && !l[2].startsWith('/acto1/')).map((l) => l.slice(2).join(' ').slice(1)).filter((r) => !out[r] && !/(^|\/)(lista|version)\.json$/.test(r)); console.log('pedidos que no están en la lista:', f.length, f.slice(0, 40).join(' ')); }
