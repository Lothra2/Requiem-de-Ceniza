// t3203: ninguna estructura sobre el agua (7 dic 2026, Rick en el iPhone: "tengo ahora una casa sobre el río, mosca con esos
// detalles"). Genera las zonas SIN navegador y cuenta lo que tiene la huella sobre un río (arroyo o lava) o un puente, o, si es una casa, una boca de mazmorra, un monumento o un hito, a menos de 2 celdas del cauce.
// Uso: node juego/herramientas/t3203_estructuras_rio.mjs [zonas|todas] [semillas]  (BANDERAS=__casaSobreRio el antes, SEMS=a,b,c)
// Falla (código 1) si queda alguna.
import { createServer } from 'vite';
import { fileURLToPath } from 'node:url';
const raiz = fileURLToPath(new URL('..', import.meta.url));
for (const b of (process.env.BANDERAS || '').split(',').filter(Boolean)) globalThis[b] = true;
const s = await createServer({ configFile: raiz + 'vite.config.ts', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } });
const Z = await s.ssrLoadModule('/src/mundo/zona.ts'), A = await s.ssrLoadModule('/src/mundo/actos.ts');
const zs = process.argv[2] && process.argv[2] !== 'todas' ? process.argv[2].split(',') : Object.keys(A.ZONAS);
const N = +(process.argv[3] || 3);
const sems = process.env.SEMS ? process.env.SEMS.split(',').map(Number) : Array.from({ length: N }, (_, i) => 12345 + i * 7919);
const AGUA = /^(par_arroyo|inf2_rio_lava)$/, PUENTE = /^(par_puente|inf2_puente)$/;
const GRANDE = /^(casa_|cem_entrada_cripta|tum_entrada|cue_entrada|tem_escalinata|inf_portal_rojo|com_cueva|acto_hito|mon_(sol|yh|yhuantl|hr|hrim|fr|fragua|ys|ysmeral|es|escalera)_)/;
const caja = (o) => [Math.round(o.cx - (o.hw - 1) / 2), Math.round(o.cy - (o.hh - 1) / 2)];
let total = 0, malos = [];
for (const id of zs) {
  for (const sem of sems) {
    const z = Z.generarZona(A.ZONAS[id], sem);
    const agua = new Uint8Array(z.W * z.H); // 1 río, 2 puente
    for (const o of z.objetos) {
      const m = AGUA.test(o.id) ? 1 : PUENTE.test(o.id) ? 2 : 0; if (!m) continue;
      const [x0, y0] = caja(o); for (let y = y0; y < y0 + o.hh; y++) for (let x = x0; x < x0 + o.hw; x++) if (x >= 0 && y >= 0 && x < z.W && y < z.H) agua[y * z.W + x] = Math.max(agua[y * z.W + x], m);
    }
    // (la lava del piso, `lava_grietas`, es roca rajada que se pisa: la lava que corre es el río `inf2_rio_lava`)
    if (!agua.some((v) => v)) continue;
    const salida = new Set(z.salidas.flatMap((q) => [q.obj, ...(q.piezas ?? [])]).filter(Boolean));
    for (const o of z.objetos) {
      if (AGUA.test(o.id) || PUENTE.test(o.id)) continue;
      const grande = GRANDE.test(o.id) || salida.has(o);
      if (!grande && !o.bloquea) continue;
      const m = grande ? 2 : 0, [x0, y0] = caja(o); let pisa = 0, que = '';
      for (let y = y0 - m; y < y0 + o.hh + m; y++) for (let x = x0 - m; x < x0 + o.hw + m; x++) { if (x < 0 || y < 0 || x >= z.W || y >= z.H) continue; const v = agua[y * z.W + x]; if (v) { pisa++; que = v === 1 ? 'rio' : v === 2 ? 'puente' : 'lava'; } }
      if (pisa) { total++; malos.push([id, sem, o.id, o.v, o.cx, o.cy, que, pisa, grande ? 'estructura' : 'bloquea']); }
    }
  }
}
const por = {}; for (const m of malos) por[m[2]] = (por[m[2]] || 0) + 1;
console.log('zonas', zs.length, 'semillas', sems.length, 'sobre el agua', total);
console.log(JSON.stringify(Object.entries(por).sort((a, b) => b[1] - a[1]).slice(0, 30)));
for (const m of malos.slice(0, Number(process.env.VER || 25))) console.log('  ', m.join(' '));
await s.close(); process.exit(total ? 1 : 0);
