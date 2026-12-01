// En qué orden pinta el pintor del héroe un equipo nuevo (rama dinamica-giro, 1 dic 2026). Lo llama pintor.ts con una sola
// línea marcada `/*sin huella*/` (vite.config.ts no la cuenta en `__PINTOR__`: no cambia lo que sale, solo cuándo).
//
// Antes: el reposo, caminar, correr y atacar hacia donde mira, después el reposo, caminar y correr en todos los rumbos y al final
// el resto; y cada acción se cambiaba al equipo nuevo recién con sus 8 rumbos pintados: peleando se veía el equipo viejo casi
// todo el tiempo de la pintura (atacar es de los últimos). Ahora va primero lo que hace en ese momento y el reposo hacia donde
// mira, después sus vecinos, después caminar, atacar y correr, y lo demás de a anillos (lo que más se ve antes). Lo muestra
// render/equipo_nuevo.ts de a rumbo apenas está. `__pintorEnBloque` vuelve al orden y a la muestra de antes.

/** Los rumbos en el orden del pintor (en círculo: cada uno es vecino del siguiente). */
export const RUMBOS = ['s', 'so', 'o', 'no', 'n', 'ne', 'e', 'se'];
/** El último pedido: de qué firma, hacia dónde miraba, qué hacía y cuándo empezó (para la muestra y las pruebas). */
export const orden = { firma: '', dir: 's', acc: 'quieto', t0: 0, lista: [] as string[] };
let accPedida = 'quieto';
/** main.ts dice qué hace el héroe justo antes de pedir la pintura. */
export const accionPreferida = (acc: string) => { accPedida = acc === 'correr' || acc === 'caminar' || acc === 'atacar' || acc === 'lanzar' ? acc : 'quieto'; };
export const anilloDe = (d: string, d0: string) => { const i = RUMBOS.indexOf(d), i0 = RUMBOS.indexOf(d0); if (i < 0 || i0 < 0) return 9; const k = Math.abs(i - i0) % 8; return Math.min(k, 8 - k); };
/** El peso de cada acción dentro de su anillo: lo que hace ahora y el reposo primero. */
const PESO: Record<string, number> = { quieto: 0, caminar: 1, atacar: 1.5, correr: 2 };

export function ordenarTrabajos(tr: { acc: string; dir: string }[], dirPref: string, firma: string) {
  Object.assign(orden, { firma, dir: dirPref, acc: accPedida, t0: performance.now() / 1000 });
  if (!(globalThis as any).__pintorEnBloque && RUMBOS.includes(dirPref)) {
    // lo que hace y el reposo hacia donde mira, después sus dos vecinos; después caminar, atacar y correr de a anillos
    const clave = (t: { acc: string; dir: string }, i: number) => {
      const a = anilloDe(t.dir, dirPref), w = PESO[t.acc];
      if ((t.acc === accPedida || t.acc === 'quieto') && a <= 1) return a * 0.5 + (t.acc === accPedida ? 0 : 0.1) + i * 1e-4;
      return w === undefined ? 100 + i : 1 + a * 2 + w + i * 1e-4;
    };
    const k = tr.map((t, i) => [clave(t, i), t] as const).sort((a, b) => a[0] - b[0]);
    for (let i = 0; i < tr.length; i++) tr[i] = k[i][1];
  }
  orden.lista = tr.map((t) => t.acc + '/' + t.dir);
  (globalThis as any).__ordenPintor = orden;
}
