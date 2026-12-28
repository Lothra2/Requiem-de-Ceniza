// El acto 1 en 3D como página aparte (la dirección /acto1/ del mismo sitio): `npm run build:acto1` deja en juego/dist-acto1 la página, su código y sus datos (unos 25 MB). Se pone en <sitio>/acto1/ y todo lo demás
// (HUD, letras, sonidos, íconos) lo lee de ../prueba/ y ../assets/, que ya están publicados: por eso la página lleva <base href="../prueba/">. El juego de siempre no cambia ni se entera, y la partida es otra (`acto1.*`).
import { fileURLToPath } from 'node:url';
import { cpSync, readFileSync, readdirSync, statSync, writeFileSync, rmSync, existsSync } from 'node:fs';
import { defineConfig, type Plugin } from 'vite';
process.env.PRUEBA = '1';
const { default: base } = (await import('./vite.config')) as { default: any }, aqui = (r: string) => fileURLToPath(new URL(r, import.meta.url)), SALE = 'dist-acto1';
const VERSION = JSON.parse(base.define.__VERSION__) as string;
const pagina = (): Plugin => ({ name: 'acto1', apply: 'build', closeBundle() {
  const d = aqui('./' + SALE); let h = readFileSync(d + '/acto1.html', 'utf8'); const una = (a: string, b: string) => { if (h.split(a).length !== 2) throw new Error('la página no trae una sola vez «' + a + '»'); h = h.replace(a, () => b); };
  h = h.replace(/(src|href)="\.\/assets\//g, '$1="../acto1/assets/'); una('<meta charset="UTF-8" />', '<meta charset="UTF-8" />\n    <base href="../prueba/" />'); una('    <link rel="manifest" href="./manifest.webmanifest" />\n', ''); if (/(?:src|href)="\/(?!\/)/.test(h)) throw new Error('la página trae una ruta desde la raíz del dominio');
  writeFileSync(d + '/index.html', h); rmSync(d + '/acto1.html'); cpSync(aqui('./acto1'), d + '/datos', { recursive: true }); writeFileSync(d + '/version.json', JSON.stringify({ v: VERSION }));
  let n = 0, b = 0; const anda = (q: string) => { for (const f of readdirSync(q)) { const p = q + '/' + f, s = statSync(p); if (s.isDirectory()) anda(p); else { n++; b += s.size; } } }; anda(d); console.log(`acto1: ${n} archivos, ${(b / 1e6).toFixed(1)} MB, versión ${VERSION}`); if (!existsSync(d + '/datos/piezas/paramo.bin')) throw new Error('faltan los datos');
} });
export default defineConfig({ ...base, publicDir: false, plugins: [...(base.plugins as Plugin[]).filter((p) => p.name !== 'version'), pagina()], build: { ...base.build, outDir: SALE, emptyOutDir: true, rollupOptions: { input: aqui('./acto1.html') } } });
