import { createServer } from 'vite'; import { fileURLToPath } from 'node:url'; import fs from 'node:fs'; import { execFileSync } from 'node:child_process';
const raiz = fileURLToPath(new URL('..', import.meta.url)); const s = await createServer({ configFile: raiz + 'vite.config.ts', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } });
const L: any = await s.ssrLoadModule('/src/render/lava_pintor.ts'), A: any = await s.ssrLoadModule('/src/render/agua_pintor.ts');
// una plancha plana: a = x, b = y
const W = 256, n = W * W, g: any = { est: +(process.env.EST || 0), pal: A.P_LAVA, n, idx: new Uint16Array(n), dep: new Uint8Array(n), c1: new Uint16Array(n), c2: new Uint16Array(n), ref: new Uint8Array(n), luz: new Uint8Array(n).fill(255), ori: new Uint8Array(n) };
for (let i = 0; i < n; i++) { const x = i & 255, y = i >> 8; g.idx[i] = i; g.dep[i] = +(process.env.DEP || 200); g.c1[i] = x | (((y * 2) & 255) << 8); g.c2[i] = x | (y << 8); }
const out = new Uint32Array(n); A.pintarAgua({ g: [g], x0: 0, y0: 0, w: 256, h: 256, tibio: [0, 0, 0], semilla: 1, fondo: new Uint32Array(n) }, +(process.env.T || 2), 0, [], out);
fs.writeFileSync('/tmp/w/costra.bin', Buffer.from(out.buffer)); execFileSync('python3', ['-c', "from PIL import Image\nImage.frombytes('RGBA',(256,256),open('/tmp/w/costra.bin','rb').read()).convert('RGB').resize((768,768),0).save('/tmp/w/costra.png')"]); await s.close(); process.exit(0);
