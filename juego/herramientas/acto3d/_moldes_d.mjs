import { createServer } from 'vite';
const raiz = '/home/user/requiem-3d/juego/';
const v = await createServer({ root: raiz, configFile: raiz + 'vite.config.ts', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } });
globalThis.__acto3d = true; globalThis.matchMedia ??= () => ({ matches: false }); globalThis.window ??= globalThis; globalThis.document ??= { createElement: () => ({ getContext: () => null, style: {} }), addEventListener() {} }; globalThis.localStorage ??= { getItem: () => null, setItem() {} };
const C = await v.ssrLoadModule('/src/mundo3d/camposanto3d.ts');
const mira = (n, m) => { let mx = 0, my = 0, r = 0; const N = m.p.length / 3; for (let i = 0; i < N; i++) { mx = Math.max(mx, m.d[i * 2] || 0); my = Math.max(my, m.d[i * 2 + 1] || 0); r = Math.max(r, Math.abs(m.p[i * 3]), Math.abs(m.p[i * 3 + 1]), Math.abs(m.p[i * 3 + 2])); } console.log(n, 'puntos', N, 'd', m.d.length / 2, 'uv', m.uv.length / 2, 'c', m.c.length / 4, 'mt', m.mt ? m.mt.length / 4 : '-', 'n', m.n.length / 3, 'clase', mx, 'mece', my, 'radio', r.toFixed(1), 'imax', Math.max(...m.i), 'smax', m.s.length ? Math.max(...m.s) : 0); };
for (const q of ['redonda', 'ojival', 'hombros', 'cruz', 'celta', 'losa', 'rota', 'calavera', 'estela', 'cama', 'madera', 'obelisco', 'columna']) mira(q, C.lapidaMolde(q, 3));
mira('cipres', C.cipres(1, 11, 1.4, 1)); mira('verja', C.verjaMolde(1)); mira('verja v', C.verjaMolde(1, true)); mira('pilar', C.pilarMolde(1)); mira('tapia', C.tapiaMolde(1, 0)); mira('tapia r', C.tapiaMolde(2, 1)); mira('angel', C.angelMolde('llora', 1));
await v.close(); process.exit(0);
