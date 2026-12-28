// huellas.mjs '<regex>' ['<regex>'...]: qué piezas del catálogo hay con ese nombre, sus variantes con su huella en celdas, y si bloquean.
import { createServer } from 'vite'; import { fileURLToPath } from 'node:url';
const raiz = fileURLToPath(new URL('../..', import.meta.url)), G = globalThis; G.window ??= G; G.document ??= { baseURI: 'http://x/', createElement: () => ({ getContext: () => null, style: {} }), addEventListener() {} };
const s = await createServer({ root: raiz, configFile: raiz + 'vite.config.ts', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } }), M = await s.ssrLoadModule(raiz + '../src/engine/gotico/index.ts'), q = process.argv.slice(2).map((x) => new RegExp(x));
for (const d of M.REGISTRO) if (q.some((r) => r.test(d.id))) { const V = d.variantes.map((v) => [v, M.huellaDe(d, v).join('x')]), t = new Set(V.map((v) => v[1])); console.log(d.id, t.size === 1 ? `[${[...t][0]}] ${V.map((v) => v[0]).join(' ')}` : V.map((v) => v.join(':')).join(' '), d.bloquea ? 'BLOQUEA' : '', d.plano ? 'plano' : ''); }
await s.close(); process.exit(0);
