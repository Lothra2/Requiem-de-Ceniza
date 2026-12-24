import { createServer } from 'vite'; import { fileURLToPath } from 'node:url';
const raiz='/home/user/requiem-mov/juego/';
const s = await createServer({ configFile: raiz + 'vite.config.ts', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } });
const ZO = await s.ssrLoadModule('/src/mundo/zona.ts'), A = await s.ssrLoadModule('/src/mundo/actos.ts');
for (const zid of ['a1_paramo','a5_rio']) for (const sem of [12345, 4242, 777]) { const z = ZO.generarZona(A.ZONAS[zid], sem); const r = z.objetos.filter(o=>/^(par_(arroyo|puente)|inf2_(rio_lava|puente))$/.test(o.id)).map(o=>[Math.floor((o.cy+.5)/5),Math.floor((o.cx+.5)/5),/puente/.test(o.id)?'P':'.',o.v]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]); console.log(zid,sem,z.tw,z.th,r.map(q=>q.join(' ')).join(' | '), 'puentes', JSON.stringify(z.puentes?.slice(0,8))); }
await s.close();
