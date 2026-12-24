import { createServer } from 'vite'; process.chdir('/home/user/requiem-mov');
const s = await createServer({ configFile: 'juego/vite.config.ts', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', logLevel: 'error' });
globalThis.window = globalThis; const Z = await s.ssrLoadModule('/src/mundo/zona.ts'), A = await s.ssrLoadModule('/src/mundo/actos.ts');
let tot = 0, dos = 0, con = 0; const mal = [];
const todas = Object.values(A.ZONAS ?? A.zonas ?? {}); console.log('zonas', todas.length);
for (const d of todas) { if (!d.jefe) continue; for (const sem of [12345, 777, 4242]) { for (const viejo of [true, false]) { globalThis.__dosTronos = viejo; const z = Z.generarZona(d, sem); const n = z.objetos.filter((o) => o.id === 'mis_trono_huesos').length; if (viejo) { tot += n; } else { con += n; if (n > 1) mal.push(d.id + ':' + n); } } } }
console.log('tronos de hueso antes', tot, 'ahora', con, 'con dos', mal.join(' ')); await s.close(); process.exit(0);
