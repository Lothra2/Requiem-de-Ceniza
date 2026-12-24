import { createServer } from 'vite'; process.chdir('/home/user/requiem-mov');
const s = await createServer({ configFile: 'juego/vite.config.ts', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', logLevel: 'error' });
globalThis.window = globalThis; const Z = await s.ssrLoadModule('/src/mundo/zona.ts'), A = await s.ssrLoadModule('/src/mundo/actos.ts');
for (const id of ['a4_picos','a4_glaciar']) { const z = Z.generarZona(A.ZONAS[id], 12345); const c = {}; for (const o of z.objetos) if (/fogata|hoguera|brasero|pira|brasa|antorcha|fuego|asador/.test(o.id)) c[o.id + '|' + o.v] = (c[o.id + '|' + o.v] || 0) + 1; console.log(id, JSON.stringify(c)); }
await s.close(); process.exit(0);
