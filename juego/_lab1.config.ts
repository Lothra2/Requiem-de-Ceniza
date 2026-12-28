import { defineConfig } from 'vite'; import base from './vite.config';
// El servidor del laboratorio del acto 1 en 3D (no se publica): `npx vite --config juego/_lab1.config.ts`
const b: any = typeof base === 'function' ? (base as any)({ command: 'serve', mode: 'development' }) : base;
export default defineConfig({ ...b, publicDir: process.env.PUB || '/home/user/requiem-mov/juego/public', server: { port: +(process.env.PUERTO || 5300), strictPort: true, host: '127.0.0.1', hmr: false, watch: { ignored: ['**/public/**', '**/acto1/**', '**/node_modules/**', '**/dist/**', '**/cuerpos/**'] } }, cacheDir: process.env.VCACHE || '/tmp/w/acto3d/vite' });
