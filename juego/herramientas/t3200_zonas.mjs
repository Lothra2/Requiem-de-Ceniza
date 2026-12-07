// t3200: vuelca las zonas para la prueba del héroe tapado (t3200_heroe_tapado.py): objetos, huellas, bloqueo y anclas.
// Uso: node juego/herramientas/t3200_zonas.mjs <salida.json> [semilla]  (HEROE=<id> la semilla de ese héroe en cada zona)  (BANDERAS=__puebloViejo el pueblo de antes)
import { createServer } from 'vite';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
const raiz = fileURLToPath(new URL('..', import.meta.url)), sem = +(process.argv[3] || 12345);
for (const b of (process.env.BANDERAS || '').split(',').filter(Boolean)) globalThis[b] = true;
const s = await createServer({ configFile: raiz + 'vite.config.ts', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } });
const Z = await s.ssrLoadModule('/src/mundo/zona.ts'), A = await s.ssrLoadModule('/src/mundo/actos.ts');
const F = await s.ssrLoadModule('/../src/engine/gotico/datos/fuegos_doom.ts'), AZ = await s.ssrLoadModule('/src/nucleo/azar.ts');
// (HEROE=<id>: la semilla con que ese héroe ve cada zona, como mundo.ts; así las fotos del juego caen en los mismos sitios)
const semDe = (id) => process.env.HEROE ? (AZ.hashTxt(process.env.HEROE + id) % 100000) + (AZ.hashTxt(id + process.env.HEROE + 0) % 1000) : sem;
const ZONAS = (process.env.ZONAS || 'a1_refugio,a2_oasis,a3_muelle,a4_fortin,a5_bastion,a6_barco,a7_campamento,a1_paramo,a1_cementerio,a2_dunas,a2_ruinas,a3_selva,a4_glaciar,a5_rio,a1_mina1,a1_cripta,a2_sol,a6_costa,a7_jardin').split(',');
const out = { fuegos: Object.keys(F.FUEGOS_DOOM), zonas: {} };
for (const id of ZONAS) {
  const z = Z.generarZona(A.ZONAS[id], semDe(id)), anclas = new Set(z.salidas.flatMap((q) => q.piezas ?? []));
  out.zonas[id] = { W: z.W, H: z.H, tipo: z.tipo, bloq: Buffer.from(z.bloq).toString('base64'), objetos: z.objetos.map((o) => [o.id, o.v, o.cx, o.cy, o.hw, o.hh, o.bloquea ? 1 : 0, anclas.has(o) ? 1 : 0]) };
}
fs.writeFileSync(process.argv[2], JSON.stringify(out));
await s.close(); process.exit(0);
