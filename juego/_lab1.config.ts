import { defineConfig } from 'vite'; import base from './vite.config';
// El servidor del laboratorio del acto 1 en 3D (no se publica): `npx vite --config juego/_lab1.config.ts`
const b: any = typeof base === 'function' ? (base as any)({ command: 'serve', mode: 'development' }) : base;
// (28 dic: un solo servidor para muchos. Las fichas nuevas o cambiadas entran al abrir la página, sin reiniciarlo)
const frescas = { name: 'fichas-frescas', configureServer(s: any) { s.middlewares.use((q: any, _r: any, n: any) => { if (/\.html(\?|$)/.test(q.url || '')) for (const [id, m] of s.moduleGraph.idToModuleMap) if (/mundo3d\/(cuerpos\/|fichas\.ts)/.test(id)) s.moduleGraph.invalidateModule(m); n(); }); } };
export default defineConfig({ ...b, plugins: [...(b.plugins ?? []), frescas], esbuild: { ...(b.esbuild || {}), sourcemap: false }, publicDir: process.env.PUB || '/home/user/requiem-mov/juego/public', server: { port: +(process.env.PUERTO || 5300), strictPort: true, host: '127.0.0.1', hmr: false, watch: { ignored: ['**/public/**', '**/acto1/**', '**/node_modules/**', '**/dist/**', '**/cuerpos/**'] } }, cacheDir: process.env.VCACHE || '/tmp/w/acto3d/vite' });
