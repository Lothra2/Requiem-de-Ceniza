// (no se sube) ¿Las piezas altas del pueblo del B mueven alguna zona? Genera todas con y sin ellas en el catálogo.
import { createServer } from 'vite';
import { fileURLToPath } from 'node:url';
const raiz = fileURLToPath(new URL('..', import.meta.url)), sem = +(process.argv[2] || 12345);
const huella = async (quitar) => {
  const s = await createServer({ configFile: raiz + 'vite.config.ts', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } });
  if (quitar) globalThis.__puebloViejo = true; else delete globalThis.__puebloViejo;
  const Z = await s.ssrLoadModule('/src/mundo/zona.ts'), A = await s.ssrLoadModule('/src/mundo/actos.ts'), O = await s.ssrLoadModule('/../src/engine/gotico/objeto.ts'), out = {};
  if (quitar) for (let i = O.REGISTRO.length - 1; i >= 0; i--) if (O.REGISTRO[i].tema === 'pueblo_b') O.REGISTRO.splice(i, 1);
  console.log('altas', O.REGISTRO.filter((d) => /_alta$/.test(d.id)).map((d) => d.id).join(','));
  for (const d of Object.values(A.ZONAS)) { const z = Z.generarZona(d, sem); out[d.id] = JSON.stringify([z.objetos.map((o) => [o.id, o.v, o.cx, o.cy]), z.pisos.map((p) => p?.id ?? 0), z.spawns]); }
  await s.close(); return out;
};
const a = await huella(false), b = await huella(true);
const dif = Object.keys(a).filter((k) => a[k] !== b[k]);
console.log('zonas', Object.keys(a).length, 'distintas', dif.length, dif.join(','));
process.exit(dif.length ? 1 : 0);
