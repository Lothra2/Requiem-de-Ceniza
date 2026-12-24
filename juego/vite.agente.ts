import base from './vite.config';
import { mergeConfig } from 'vite';
export default mergeConfig(base as any, { server: { hmr: false, watch: null, port: 5193, strictPort: true, fs: { allow: ['..', '/home/user/requiem-mov'] } }, cacheDir: '/tmp/vite-piedra' });
