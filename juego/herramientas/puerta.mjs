// La puerta de la dirección principal (26 dic 2026): la raíz del sitio abre el mismo juego que /prueba/, con los mismos archivos y la misma partida.
//   node juego/herramientas/puerta.mjs <carpeta del sitio, que ya trae prueba/ y assets/>
// Escribe en la raíz la página (la de /prueba/ con <base>: todo lo relativo sale de ahí), el service worker, el manifiesto, los íconos y la versión (la
// página de antes la mira cada tanto y se recarga sola). No toca assets/ ni lista.json: son los atlas de siempre, que el juego lee desde /prueba/ por ../assets/.
import { readFileSync, writeFileSync, copyFileSync, existsSync } from 'node:fs';
const S = process.argv[2]; if (!S || !existsSync(S + '/prueba/index.html')) { console.error('falta la carpeta del sitio con prueba/index.html'); process.exit(1); }
let h = readFileSync(S + '/prueba/index.html', 'utf8');
const una = (a, b) => { const n = h.split(a).length - 1; if (n !== 1) { console.error(`la página no trae una sola vez «${a}» (${n})`); process.exit(1); } h = h.replace(a, () => b); };
una('<head>', '<head>\n    <base href="./prueba/" />');
una('href="./manifest.webmanifest"', 'href="../manifest.webmanifest"'); // (el de la raíz: instala la dirección principal)
if (/(?:src|href)="\/(?!\/)/.test(h)) { console.error('la página trae una ruta desde la raíz del dominio'); process.exit(1); }
// La página que había en la raíz sigue viva en /antes.html, con su propia partida (los héroes que se jueguen ahí también se suman, nucleo/unir_partidas.ts)
if (existsSync(S + '/index.html') && !readFileSync(S + '/index.html', 'utf8').includes('<base href="./prueba/"')) copyFileSync(S + '/index.html', S + '/antes.html');
writeFileSync(S + '/index.html', h);
copyFileSync(S + '/prueba/sw.js', S + '/sw.js');
const m = JSON.parse(readFileSync(S + '/prueba/manifest.webmanifest', 'utf8'));
writeFileSync(S + '/manifest.webmanifest', JSON.stringify({ ...m, name: 'Réquiem de Ceniza', short_name: 'Réquiem', start_url: './', scope: './', id: './' }, null, 2) + '\n');
for (const i of ['icono.png', 'icono_180.png', 'icono_192.png', 'icono_512.png']) copyFileSync(S + '/prueba/' + i, S + '/' + i);
copyFileSync(S + '/prueba/version.json', S + '/version.json');
if (!existsSync(S + '/assets/manifiesto.json') || !existsSync(S + '/lista.json')) { console.error('en la raíz faltan los atlas de siempre (assets/ y lista.json): sin ellos no abre ninguna de las dos'); process.exit(1); }
console.log('puerta lista:', JSON.parse(readFileSync(S + '/version.json', 'utf8')).v);
