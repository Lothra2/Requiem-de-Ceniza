// La versión armada, servida como en GitHub Pages y sin copiar lo público (1 GB): /prueba/ es lo armado más juego/public_prueba, y lo demás juego/public.
//   PRUEBA=1 npx vite build --config juego/vite.config.ts --outDir /tmp/armado/prueba --emptyOutDir   (con `publicDir: false`, ver juego/herramientas/armar_prueba.sh)
//   node juego/herramientas/servidor_armado.mjs [puerto 5199] [carpeta /tmp/armado/prueba]
// `/__malo?on=1` contesta 503 a la primera petición de dos de cada tres archivos y a la segunda de uno de cada seis (`&pagina=1`: la página siempre), `/__malo?on=0` lo apaga y `/__cuenta` dice cómo fue.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const O = fileURLToPath(new URL('..', import.meta.url)).replace(/\/$/, ''), PUERTO = +(process.argv[2] || 5199), A = process.argv[3] || '/tmp/armado/prueba';
const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.css': 'text/css', '.webmanifest': 'application/manifest+json', '.mp3': 'audio/mpeg', '.svg': 'image/svg+xml' };
const huella = (u) => [...u].reduce((h, x) => (h * 31 + x.charCodeAt(0)) >>> 0, 0), primera = (u) => huella(u) % 3 !== 0;
let malo = false, pagina = false, malos = 0; const veces = new Map(), ultima = new Map();
http.createServer((q, r) => {
  const U = new URL(q.url, 'http://x');
  if (U.pathname === '/__malo') { malo = U.searchParams.get('on') === '1'; pagina = U.searchParams.get('pagina') === '1'; veces.clear(); ultima.clear(); malos = 0; r.end('ok'); return; }
  if (U.pathname === '/__cuenta') { r.writeHead(200, { 'content-type': 'application/json' }); r.end(JSON.stringify({ malos, archivos: veces.size, sinBajar: [...ultima].filter(([, s]) => s === 503).map(([k]) => k) })); return; }
  let u = decodeURIComponent(U.pathname); if (u.endsWith('/')) u += 'index.html';
  if (malo && !/version\.json|lista\.json|\/sw\.js|icono/.test(u)) { const n = (veces.get(u) ?? 0) + 1; veces.set(u, n); const mal = u.endsWith('/prueba/index.html') ? pagina || (primera(u) && n === 1) : (n === 1 && primera(u)) || (n === 2 && huella(u) % 6 === 1); ultima.set(u, mal ? 503 : 200);
    if (mal) { malos++; r.writeHead(503, { 'content-type': 'text/html' }); r.end('<html><body>ocupado</body></html>'); return; } }
  for (const f of u.startsWith('/prueba/') ? [A + u.slice(7), O + '/public_prueba' + u.slice(7)] : [O + '/public' + u]) { if (f.includes('..')) break; try { const s = fs.statSync(f); if (!s.isFile()) continue; r.writeHead(200, { 'content-type': T[path.extname(f)] || 'application/octet-stream', 'content-length': s.size, 'cache-control': 'max-age=600' }); fs.createReadStream(f).pipe(r); return; } catch { /* el otro */ } }
  r.writeHead(404); r.end('no');
}).listen(PUERTO, '127.0.0.1', () => console.log('armado en http://127.0.0.1:' + PUERTO + '/prueba/?modo=b'));
