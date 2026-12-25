import { pilarNorte } from './hielos';
import { pilarObsidiana } from './obsidiana';
import { registrar, REGISTRO, huellaDe, type Arma, type Pieza, type V3 } from '../objeto';
import { girarPiezas } from '../render';

// Muros de obra nuevos para las mazmorras: sillería a la vista, hilada por hilada, con zócalo y cornisa, en los ocho
// estilos de los riscos (bordes.ts). Cuatro paños por estilo (liso con imposta, con pilastras, con arco ciego y roto)
// y cada uno en sus dos ejes. La mazmorra elige entre estos y los muros de siempre, así no todas se ven iguales.

const ESTILOS = ['paramo', 'cementerio', 'desierto', 'nieve', 'selva', 'infierno', 'ahogada', 'celestial'] as const;
type Estilo = (typeof ESTILOS)[number];
const ROCA: Record<Estilo, string> = { paramo: 'bor_paramo', cementerio: 'bor_cementerio', desierto: 'bor_desierto', nieve: 'bor_nieve_roca', selva: 'bor_selva', infierno: 'bor_infierno', ahogada: 'bor_ahogada', celestial: 'bor_celestial' };
const RUNA: Record<Estilo, string> = { paramo: 'dec_runa_verde', cementerio: 'dec_runa_fria', desierto: 'dec_runa_oro', nieve: 'dec_runa_fria', selva: 'dec_runa_verde', infierno: 'dec_brasa', ahogada: 'dec_runa_fria', celestial: 'dec_runa_oro' };
const PANOS = ['liso', 'pilastras', 'arco_ciego', 'roto'];
const L = 80, T = 14, H = 104, FILA = 13;

/** Lo propio de cada mundo sobre el paño: musgo, lianas, nieve y carámbanos, vetas de brasa, percebes, filetes de oro, banda pintada. */
function acento(a: Arma, ps: Pieza[], e: Estilo, alto: (x: number) => number, roto: boolean) {
  const f = T / 2 + 0.6;
  if (e === 'paramo') for (let i = 0; i < 6; i++) { const x = (a.r() - 0.5) * (L - 10); ps.push(a.elipsoide(x, 0, alto(x) + 1, 6 + a.r() * 4, 5, 1.8, { mat: 'bor_musgo', giro: a.r() * 180 })); }
  else if (e === 'selva') for (let i = 0; i < 8; i++) { const x = (a.r() - 0.5) * (L - 8); let p: V3 = [x, f, alto(x) + 1]; for (let k = 0; k < 4; k++) { const q: V3 = [p[0] + (a.r() - 0.5) * 3, f + 0.4, p[2] - 9 - a.r() * 9]; ps.push(a.palo(p, q, 1 - k * 0.15, { mat: 'bor_liana' })); p = q; } }
  else if (e === 'nieve') { for (let i = 0; i < 5; i++) { const x = -L / 2 + 8 + i * 16 + (a.r() - 0.5) * 6; ps.push(a.elipsoide(x, 0, alto(x), 9, 7.5, 3.2, { mat: 'bor_nieve' })); } for (let i = 0; i < 7; i++) { const x = (a.r() - 0.5) * (L - 8); ps.push(a.palo([x, f + 1, alto(x) + 1], [x, f + 1.4, alto(x) - 7 - a.r() * 9], 1.2, { mat: 'bor_nieve', r1: 0.2 })); } }
  else if (e === 'infierno') for (let i = 0; i < 4; i++) { const x = (a.r() - 0.5) * (L - 14), z = 12 + a.r() * 60; ps.push(a.caja(x, f, z, 1.6, 1, 14 + a.r() * 16, { mat: 'dec_brasa', incl: (a.r() - 0.5) * 30, inclEje: 'y' })); }
  else if (e === 'ahogada') for (let i = 0; i < 16; i++) { const x = (a.r() - 0.5) * (L - 6); ps.push(a.elipsoide(x, f, a.r() * 34, 1.7, 1.2, 1.6, { mat: 'bor_percebe' })); }
  else if (e === 'celestial') { if (roto) return; ps.push(a.caja(0, f, 62, L, 1, 2.4, { mat: 'bor_oro' })); ps.push(a.caja(0, f, 20, L, 1, 1.6, { mat: 'bor_oro' })); }
  else if (e === 'desierto') { if (roto) return; ps.push(a.caja(0, f, 70, L, 0.8, 7, { mat: 'bor_desierto', tono: -0.22 })); for (let i = 0; i < 9; i++) ps.push(a.caja(-L / 2 + 6 + i * 8.5, f + 0.5, 71.5, 3.4, 0.8, 4, { mat: 'dec_runa_oro' })); }
  else if (!roto) for (const x of [-22, 22]) { ps.push(a.caja(x, f, 50, 2.2, 1, 16, { mat: 'bor_cementerio', tono: 0.14 })); ps.push(a.caja(x, f, 59, 9, 1, 2.2, { mat: 'bor_cementerio', tono: 0.14 })); }
}

registrar({
  id: 'muro_obra', nombre: ['Muro de sillería', 'Ashlar wall'], tema: 'comun',
  variantes: ESTILOS.flatMap((e) => PANOS.flatMap((p) => [`${e}_${p}`, `${e}_${p}_y`])), huella: [5, 1], bloquea: true,
  armar: (v, _f, a) => {
    const ps: Pieza[] = [];
    const enY = v.endsWith('_y'), base = enY ? v.slice(0, -2) : v, e = ESTILOS.find((x) => base.startsWith(x + '_'))!, pano = base.slice(e.length + 1), mat = ROCA[e];
    let n = 0; for (const c of base) n += c.charCodeAt(0); for (let i = n % 29; i > 0; i--) a.r();
    const roto = pano === 'roto';
    // el perfil de arriba: entero, o mordido en escalera hacia un lado si está roto
    const lado = a.r() < 0.5 ? -1 : 1;
    const alto = (x: number) => (roto ? Math.max(FILA * 2, H - Math.max(0, x * lado + 8) * 1.5 - (Math.abs(x) % 9)) : H);
    ps.push(a.caja(0, 0, 0, L, T + 5, 8, { mat, tono: -0.1 }));
    // hiladas de sillares a matajunta
    for (let f = 0, z = 8; z < H; f++, z += FILA) {
      const piezas = f % 2 ? [-32, -16, 0, 16, 32] : [-36, -24, -8, 8, 24, 36], w = f % 2 ? 16 : 16;
      for (const cx of piezas) {
        const ancho = f % 2 ? w : Math.abs(cx) === 36 ? 8 : w;
        if (z + FILA > alto(cx) + 1) continue;
        ps.push(a.caja(cx, 0, z, ancho - 0.9, T - (a.r() < 0.2 ? 0.8 : 0), FILA - 0.8, { mat, tono: (a.r() - 0.5) * 0.14 }));
      }
    }
    // el alma del muro (se ve en las juntas, más oscura)
    ps.push(a.caja(0, 0, 8, L - 1, T - 2.5, (roto ? FILA * 2 : H - 8) - 1, { mat, tono: -0.22 }));
    if (!roto) { ps.push(a.caja(0, 0, H, L, T + 4, 5, { mat, tono: 0.07 })); ps.push(a.caja(0, 0, H + 5, L, T + 1, 2.4, { mat, tono: -0.04 })); }
    if (pano === 'liso') ps.push(a.caja(0, 0, 60, L, T + 2.4, 3.4, { mat, tono: 0.09 }));
    if (pano === 'pilastras') for (const x of [-27, 27]) { ps.push(a.caja(x, 0, 0, 12, T + 8, 10, { mat, tono: -0.06 })); ps.push(a.caja(x, 0, 10, 9, T + 6, H - 14, { mat, tono: 0.03 })); ps.push(a.caja(x, 0, H - 4, 13, T + 9, 5, { mat, tono: 0.1 })); ps.push(a.caja(x, T / 2 + 3.4, 64, 3, 1, 10, { mat: RUNA[e] })); }
    if (pano === 'arco_ciego') {
      // hornacina con arco de medio punto: fondo en sombra, dovelas alrededor y la clave encendida
      ps.push(a.caja(0, T / 2, 8, 30, 9, 52, { mat: 'negro', resta: true })); ps.push(a.cilindro(0, T / 2, 60, 15, 9, { mat: 'negro', resta: true, eje: [0, 1, 0] as V3 }));
      ps.push(a.caja(0, T / 2 - 5, 8, 30, 1, 66, { mat, tono: -0.3 }));
      for (let i = 0; i <= 8; i++) { const g = (i / 8) * Math.PI; ps.push(a.caja(Math.cos(g) * 18.5, T / 2 + 0.6, 60 + Math.sin(g) * 18.5 - 3, 6, 2, 6, { mat: i === 4 ? RUNA[e] : mat, tono: i === 4 ? 0 : 0.1, incl: 90 - (g * 180) / Math.PI, inclEje: 'y' })); }
      for (const x of [-18.5, 18.5]) ps.push(a.caja(x, T / 2 + 0.6, 8, 6, 2, 50, { mat, tono: 0.08 }));
    }
    if (roto) for (let i = 0; i < 9; i++) ps.push(a.caja(lado * (8 + a.r() * 34), T / 2 + 5 + a.r() * 12, 0, 7 + a.r() * 5, 6 + a.r() * 3, 4 + a.r() * 4, { mat, giro: a.r() * 90, tono: (a.r() - 0.5) * 0.14 }));
    acento(a, ps, e, alto, roto);
    ps.push(a.caja(0, 0, -80, 900, 900, 80, { mat: 'roca', resta: true }));
    return enY ? girarPiezas(ps, 90) : ps;
  },
});

// ------------------------------------------------------------------ esquinas
// Donde dos muros de una mazmorra se juntan en V (la baldosa de atrás vacía y las tres de alrededor con piso), el muro
// en x termina en la esquina y el muro en y también: quedaba un hueco de un grueso de muro por lado entre las dos
// puntas, plano contra plano, con el negro de atrás asomando por la rendija y las dos cornisas cortadas cada una por su
// lado (Rick, 19 nov 2026). La esquina es el muro que sigue en cada eje (el mismo paño liso, corrido un largo), cortado
// a inglete por la diagonal que pasa por el cruce de los dos ejes: las hiladas, el zócalo, la imposta y la cornisa
// doblan la esquina como en una obra de verdad. Va en la celda del vértice (`esquinasMuro` en zona.ts); su origen es el
// centro de esa celda (o del bloque de 2 x 2 en los muros de dos celdas de grueso).

/** Variante de la esquina -> el muro, su paño en x y su paño en y (los lisos, sin arcos ni nichos que corten el inglete). */
export const ESQUINAS_MURO: Record<string, [string, string, string]> = {
  ...Object.fromEntries(ESTILOS.map((e) => [`obra_${e}`, ['muro_obra', `${e}_liso`, `${e}_liso_y`] as [string, string, string]])),
  mon_muro: ['mon_muro', 'izq', 'der'], mon_muro_vitral: ['mon_muro_vitral', 'izq', 'der'],
  cat_nichos: ['cat_nichos', 'izq', 'der'], cat2_loculos: ['cat2_loculos', 'sellados', 'sellados_der'],
  cat2_pasillo_osario: ['cat2_pasillo_osario', 'femures', 'femures_der'], cat2_pared_toba: ['cat2_pared_toba', 'lisa', 'lisa_der'],
  tum_muro: ['tum_muro', 'liso', 'liso_y'], tem_muro_glifos: ['tem_muro_glifos', 'entero', 'entero_y'],
  hie_muro: ['hie_muro', 'x', 'y'], cue_muro: ['cue_muro', 'x', 'y'], roca_muro: ['roca_muro', 'm1', 'm1_y'], min_pared_veta: ['min_pared_veta', 'hierro', 'hierro_y'],
  inf_muro_carne: ['inf_muro_carne', 'liso', 'liso_y'], for_muro_runas: ['for_muro_runas', 'recto', 'recto_y'],
  cri_muro: ['cri_muro', 'liso', 'liso_der'], cri_muro_nichos: ['cri_muro_nichos', 'huesos', 'huesos_der'], cri_osario_pared: ['cri_osario_pared', 'calaveras', 'calaveras_der'],
  for2_muralla: ['for2_muralla', 'recta', 'recta_y'], for2_almena: ['for2_almena', 'recta', 'recta_y'],
  // (acto 2: cada tumba con su muro, 22 nov 2026)
  a2_muro_pozo: ['a2_muro_pozo', 'nombres', 'nombres_y'], a2_muro_sol: ['a2_muro_sol', 'friso', 'friso_y'], a2_muro_dormidos: ['a2_muro_dormidos', 'sellado', 'sellado_y'], a2_muro_rey: ['a2_muro_rey', 'friso', 'friso_y'],
  // (acto 6)
  a6_muro_faro: ['a6_muro_faro', 'faja', 'faja_y'],
  tem_muro_musgo: ['tem_muro_musgo', 'con_raices', 'con_raices_y'],
  a3_muro_casas: ['a3_muro_casas', 'ventanas', 'ventanas_y'], a4_muro_tumulo: ['a4_muro_tumulo', 'piedra', 'piedra_y'], a4_muro_salon: ['a4_muro_salon', 'tallas', 'tallas_y'],
  a1_muro_claustro: ['a1_muro_claustro', 'arcos', 'arcos_y'], a5_muro_fragua: ['a5_muro_fragua', 'planchas', 'planchas_y'], a5_muro_obsidiana: ['a5_muro_obsidiana', 'liso', 'liso_y'], a3_muro_jade: ['a3_muro_jade', 'greca', 'greca_y'],
  // (acto 7)
  a7_muro_astros: ['a7_muro_astros', 'astros', 'astros_y'], a7_muro_relicario: ['a7_muro_relicario', 'vacio', 'vacio_y'], a7_muro_sed: ['a7_muro_sed', 'placas', 'placas_y'],
};

const restaV = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cruzV = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const puntoV = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/** Corre una pieza sobre el piso (dx, dy). */
function correr(p: Pieza, dx: number, dy: number): Pieza {
  const m = (v: V3): V3 => [v[0] + dx, v[1] + dy, v[2]];
  if (p.k === 'conv') return { ...p, planos: p.planos.map(([n, d]) => [n, d + n[0] * dx + n[1] * dy] as [V3, number]), pts: p.pts.map(m) };
  if (p.k === 'cono') return { ...p, o: m(p.o) };
  if (p.k === 'elip') return { ...p, c: m(p.c) };
  return { ...p, comps: p.comps.map((q) => (q.f === 'hueso' ? { ...q, a: m(q.a), b: m(q.b), sc: m(q.sc) } : { ...q, c: m(q.c), sc: m(q.sc) })), esf: [p.esf[0] + dx, p.esf[1] + dy, p.esf[2], p.esf[3]] };
}
/** Centro aproximado de una pieza (para decidir de qué lado del corte queda lo que no es un poliedro). */
function centroDe(p: Pieza): V3 {
  if (p.k === 'conv') { const c: V3 = [0, 0, 0]; for (const q of p.pts) { c[0] += q[0] / p.pts.length; c[1] += q[1] / p.pts.length; c[2] += q[2] / p.pts.length; } return c; }
  if (p.k === 'cono') return p.o;
  if (p.k === 'elip') return p.c;
  return [p.esf[0], p.esf[1], p.esf[2]];
}
/**
 * Deja de cada pieza lo que cumple n·p <= d. Los poliedros se cortan de verdad (un plano más y sus vértices de nuevo);
 * lo redondo (musgo, nieve, lianas, percebes) queda entero si su centro cae del lado bueno. Los huecos (`resta`) quedan
 * todos: solo cavan.
 */
function cortar(ps: Pieza[], n: V3, d: number): Pieza[] {
  const out: Pieza[] = [];
  for (const p of ps) {
    if (p.resta) { out.push(p); continue; }
    if (p.k !== 'conv') { if (puntoV(n, centroDe(p)) <= d) out.push(p); continue; }
    if (p.pts.every((q) => puntoV(n, q) <= d + 1e-6)) { out.push(p); continue; }
    if (p.pts.every((q) => puntoV(n, q) >= d - 1e-6)) continue;
    const planos: [V3, number][] = [...p.planos, [n, d]], pts: V3[] = [];
    for (let i = 0; i < planos.length; i++) for (let j = i + 1; j < planos.length; j++) for (let k = j + 1; k < planos.length; k++) {
      const [a, da] = planos[i], [b, db] = planos[j], [c, dc] = planos[k];
      const bc = cruzV(b, c), det = puntoV(a, bc); if (Math.abs(det) < 1e-9) continue;
      const ca = cruzV(c, a), ab = cruzV(a, b);
      const x: V3 = [(da * bc[0] + db * ca[0] + dc * ab[0]) / det, (da * bc[1] + db * ca[1] + dc * ab[1]) / det, (da * bc[2] + db * ca[2] + dc * ab[2]) / det];
      if (planos.every(([m, e]) => puntoV(m, x) <= e + 1e-5) && !pts.some((q) => Math.hypot(...restaV(q, x)) < 1e-4)) pts.push(x);
    }
    if (pts.length >= 4) out.push({ ...p, planos, pts });
  }
  return out;
}
const piezasDe = (r: Pieza[] | { piezas: Pieza[] }) => (Array.isArray(r) ? r : r.piezas);

registrar({
  id: 'muro_esquina', nombre: ['Esquina de muro', 'Wall corner'], tema: 'comun', variantes: Object.keys(ESQUINAS_MURO), huella: [1, 1], bloquea: false,
  armar: (v, _f, a) => {
    const [id, vx, vy] = ESQUINAS_MURO[v] ?? ESQUINAS_MURO.obra_cementerio, d = REGISTRO.find((x) => x.id === id);
    if (!d) return [];
    const [hwx, hhx] = huellaDe(d, vx), [hwy, hhy] = huellaDe(d, vy), g = Math.max(hhx, hwy);
    // dónde pone el juego cada muro (el centro de la celda de su `cx, cy` redondeado), en celdas desde la esquina de la
    // baldosa; la esquina va en la celda del vértice, o en el centro del bloque de 2 x 2 si el muro es de dos de grueso
    const oX: [number, number] = [-5 + Math.round((hwx - 1) / 2) + 0.5, Math.round((hhx - 1) / 2) + 0.5];
    const oY: [number, number] = [Math.round((hwy - 1) / 2) + 0.5, -5 + Math.round((hhy - 1) / 2) + 0.5];
    const oE = g > 1 ? 1.5 : 0.5, U = 16;
    // el muro que sigue a cada uno (corrido un largo, 5 celdas), en unidades desde el origen de la esquina
    let px = piezasDe(d.armar(vx, 0, a)).map((p) => correr(p, (oX[0] + 5 - oE) * U, (oX[1] - oE) * U));
    let py = piezasDe(d.armar(vy, 0, a)).map((p) => correr(p, (oY[0] - oE) * U, (oY[1] + 5 - oE) * U));
    // cada uno arranca donde termina el de verdad (el borde de la baldosa) y se corta a inglete por la diagonal que pasa
    // por el cruce de los dos ejes
    const borde = -oE * U, ex = (oY[0] - oE) * U, ey = (oX[1] - oE) * U, s = Math.SQRT1_2;
    px = cortar(cortar(px, [-1, 0, 0], -borde), [s, -s, 0], s * (ex - ey));
    py = cortar(cortar(py, [0, -1, 0], -borde), [-s, s, 0], -s * (ex - ey));
    return [...px, ...py];
  },
});

// ------------------------------------------------------------------ pilares
// (23 dic 2026, Rick: "mosca con las esquinas de los escenarios, si pones esquinas que sean reales") Un muro que arranca o termina contra la nada quedaba
// cortado a cuchillo, y la V a inglete era un canto pelado. En una obra de verdad ahí va un pilar: sillares a soga y tizón (el largo de un lado es el corto
// del otro), zócalo en dos gradas, collarino, capitel volado y su remate. Se arma solo con la piedra, el alto y el grueso de cada familia de muro, así que es de
// ese muro. Tres por familia: entero, con remate y roto. Va encima del final del muro (su celda ya es del muro) sin ocupar piso (`pilaresMuro` en zona.ts).
/** Sin pilar: la roca viva, la toba, el hielo, la carne y la almena baja. */
const SIN_PILAR = /^(hie_muro|cue_muro|roca_muro|min_pared_veta|inf_muro_carne|cat2_pared_toba|for2_almena)$/;
export const PILARES = Object.keys(ESQUINAS_MURO).filter((k) => !SIN_PILAR.test(k));
/** Lo que remata y ensucia el pilar según la tierra de su muro. */
const TIERRA: [RegExp, Estilo][] = [[/desierto|^tum_|^a2_/, 'desierto'], [/selva|^tem_|^a3_/, 'selva'], [/nieve|^a4_/, 'nieve'], [/infierno|^a5_/, 'infierno'], [/ahogada|^a6_/, 'ahogada'], [/celestial|^a7_/, 'celestial'], [/paramo|claustro/, 'paramo']];
/** Alto, grueso y piedra de un muro, medidos en sus propias piezas. */
function medirMuro(ps: Pieza[]): { alto: number; grueso: number; mat: string } {
  const vol = new Map<string, number>(), cs: { z: number; g: number; v: number }[] = [];
  for (const p of ps) { if (p.resta || p.k !== 'conv') continue; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, z0 = 1e9, z1 = -1e9; for (const q of p.pts) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); z0 = Math.min(z0, q[2]); z1 = Math.max(z1, q[2]); } if (x1 - x0 > 200) continue; const v = (x1 - x0) * (y1 - y0) * (z1 - z0); vol.set(p.mat, (vol.get(p.mat) ?? 0) + v); if (x1 - x0 > 6) cs.push({ z: z1, g: Math.max(Math.abs(y0), Math.abs(y1)) * 2, v }); }
  const mat = [...vol].sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'bor_cementerio', alto = Math.max(...cs.map((c) => c.z)), tot = cs.reduce((s, c) => s + c.v, 0); let ac = 0, grueso = 16; for (const c of cs.sort((a, b) => a.g - b.g)) { ac += c.v; grueso = c.g; if (ac > tot * 0.72) break; }
  return { alto, grueso: Math.max(12, Math.min(20, grueso)), mat };
}
registrar({
  id: 'muro_pilar', nombre: ['Pilar de esquina', 'Corner pier'], tema: 'comun', variantes: PILARES.flatMap((k) => [k, k + '_remate', k + '_roto']), huella: [1, 1], bloquea: false,
  armar: (v, _f, a) => {
    const clase = /_(remate|roto)$/.exec(v)?.[1] ?? 'entero', fam = v.replace(/_(remate|roto)$/, ''), [id, vx] = ESQUINAS_MURO[fam] ?? ESQUINAS_MURO.obra_cementerio, d = REGISTRO.find((x) => x.id === id); if (!d) return [];
    let n = 0; for (const c of v) n += c.charCodeAt(0); for (let i = n % 31; i > 0; i--) a.r();
    if (/^a4_muro_(salon|tumulo)$/.test(fam)) { const { alto, grueso } = medirMuro(piezasDe(d.armar(vx, 0, a))), P = pilarNorte(a, clase, fam === 'a4_muro_salon', alto, grueso); if (P) return P; }
    if (fam === 'a5_muro_obsidiana') { const { alto, grueso } = medirMuro(piezasDe(d.armar(vx, 0, a))), P = pilarObsidiana(a, clase, Math.min(alto, 104), Math.min(grueso, 14)); if (P) return P; }
    const { alto, grueso, mat } = medirMuro(piezasDe(d.armar(vx, 0, a))), e = TIERRA.find(([re]) => re.test(fam))?.[1] ?? 'cementerio', S = grueso + 7, roto = clase === 'roto', H1 = roto ? alto * (0.50 + a.r() * 0.18) : alto + 4, ps: Pieza[] = [], sg = Math.max(9, Math.min(14, alto / 8));
    // el zócalo: dos gradas y el bocel
    ps.push(a.caja(0, 0, 0, S + 7, S + 7, 6, { mat, tono: -0.12 }), a.caja(0, 0, 6, S + 3.6, S + 3.6, 5, { mat, tono: -0.03 }), a.caja(0, 0, 11, S + 1.2, S + 1.2, 2, { mat, tono: 0.08 }));
    // el fuste a soga y tizón, hilada por hilada, con el alma oscura en las juntas
    ps.push(a.caja(0, 0, 10, S - 1.6, S - 1.6, H1 - 12, { mat, tono: -0.30 }));
    for (let f = 0, z = 13; z < H1 - 2; f++, z += sg) {
      const h = Math.min(sg, H1 - z) - 0.9, l = S * 0.62, c = S - l, t = () => (a.r() - 0.5) * 0.20, m = () => (a.r() < 0.16 ? 0.9 : 0); if (h < 3) break;
      // (la cara que mira a +x y la que mira a +y se ven: el sillar largo de una hilada en una cara es el corto de la otra)
      if (f % 2) ps.push(a.caja(S / 2 - l / 2, 0, z, l - 0.8, S - m(), h, { mat, tono: t() }), a.caja(-S / 2 + c / 2, 0, z, c - 0.8, S - m(), h, { mat, tono: t() }));
      else ps.push(a.caja(0, S / 2 - l / 2, z, S - m(), l - 0.8, h, { mat, tono: t() }), a.caja(0, -S / 2 + c / 2, z, S - m(), c - 0.8, h, { mat, tono: t() }));
    }
    if (roto) {
      // la rotura: sillares sueltos en escalera arriba y dos o tres caídos al pie
      for (let i = 0; i < 4; i++) ps.push(a.caja((i % 2 ? 1 : -1) * S * 0.22, (i < 2 ? -1 : 1) * S * 0.22, H1 - 2, S * 0.5, S * 0.48, 3 + a.r() * sg * (i === 0 ? 1.7 : 0.9), { mat, giro: (a.r() - 0.5) * 12, tono: (a.r() - 0.5) * 0.2 }));
      for (let i = 0; i < 3; i++) { const an = -0.4 + a.r() * 2.3, q = S * 0.75 + a.r() * 5; ps.push(a.caja(Math.cos(an) * q, Math.sin(an) * q, 0, 6 + a.r() * 5, 5 + a.r() * 4, 4 + a.r() * 3, { mat, giro: a.r() * 90, tono: (a.r() - 0.5) * 0.2 })); }
    } else {
      // collarino, capitel volado y la tapa en declive
      ps.push(a.caja(0, 0, H1 - 9, S + 1.4, S + 1.4, 2.4, { mat, tono: 0.10 }), a.caja(0, 0, H1 - 1, S + 3, S + 3, 3, { mat, tono: 0.02 }), a.caja(0, 0, H1 + 2, S + 7, S + 7, 4.4, { mat, tono: 0.11 }), a.caja(0, 0, H1 + 6.4, S + 4, S + 4, 2, { mat, tono: -0.05 }));
      const q = (S + 3) / 2, z = H1 + 8.4; ps.push(a.poliedro([[-q, -q, z], [q, -q, z], [q, q, z], [-q, q, z], [-3.4, -3.4, z + 6], [3.4, -3.4, z + 6], [3.4, 3.4, z + 6], [-3.4, 3.4, z + 6]], { mat, tono: 0.05 }));
      if (clase === 'remate') {
        const zt = z + 6;
        if (e === 'desierto') ps.push(a.poliedro([[-4.6, -4.6, zt], [4.6, -4.6, zt], [4.6, 4.6, zt], [-4.6, 4.6, zt], [0, 0, zt + 13]], { mat: 'bor_oro', tono: -0.08 }));
        else if (e === 'celestial') ps.push(a.cilindro(0, 0, zt, 2.2, 3, { mat: 'bor_oro' }), a.esfera(0, 0, zt + 7, 5, { mat: 'bor_oro' }));
        else if (e === 'infierno') for (const [x, y, h] of [[0, 0, 17], [4.4, 1, 10], [-3.4, 3.4, 9], [0.6, -4.2, 8]]) ps.push(a.palo([x, y, zt - 2], [x * 1.6, y * 1.6, zt + h], 1.9, { r1: 0.25, mat: 'bor_infierno', tono: -0.15 }));
        else if (e === 'nieve') ps.push(a.elipsoide(0, 0, zt, S * 0.56, S * 0.56, 4.6, { mat: 'bor_nieve' }), ...[0, 1, 2, 3, 4].map((i) => { const t = (i / 5 - 0.4) * S; return i % 2 ? a.palo([S / 2 + 2.6, t, H1 + 2], [S / 2 + 2.6, t, H1 - 5 - a.r() * 7], 1.3, { r1: 0.2, mat: 'bor_nieve' }) : a.palo([t, S / 2 + 2.6, H1 + 2], [t, S / 2 + 2.6, H1 - 5 - a.r() * 7], 1.3, { r1: 0.2, mat: 'bor_nieve' }); }));
        else if (e === 'selva') ps.push(a.caja(0, 0, zt - 1, 9, 9, 9, { mat, tono: 0.02 }), a.caja(4.6, 0, zt + 3.6, 1, 6, 1.6, { mat, tono: -0.4 }), a.caja(0, 4.6, zt + 3.6, 6, 1, 1.6, { mat, tono: -0.4 }), a.caja(0, 0, zt + 8, 11, 11, 2.4, { mat, tono: 0.08 }));
        else { // el pináculo: la aguja con sus cuatro hojas y la bola
          ps.push(a.caja(0, 0, zt - 1, 7, 7, 4, { mat, tono: -0.02 }), a.poliedro([[-3, -3, zt + 3], [3, -3, zt + 3], [3, 3, zt + 3], [-3, 3, zt + 3], [0, 0, zt + 17]], { mat, tono: 0.05 }), a.esfera(0, 0, zt + 17, 1.9, { mat, tono: 0.12 }));
          for (const [x, y] of [[3, 3], [-3, 3], [3, -3], [-3, -3]]) ps.push(a.elipsoide(x, y, zt + 7, 1.5, 1.5, 1.9, { mat, tono: 0.08 }));
        }
      }
    }
    // lo de su tierra: musgo y hiedra, percebes, la veta de brasa, la banda pintada, el filete de oro
    const top = roto ? H1 : H1 + 6;
    if (e === 'paramo' || e === 'cementerio' || e === 'selva') for (let i = 0; i < (e === 'cementerio' ? 2 : 4); i++) ps.push(a.elipsoide((a.r() - 0.5) * S, (a.r() - 0.5) * S, top + (roto ? 2 : 0.5), 4 + a.r() * 3, 3 + a.r() * 2, 1.4, { mat: 'bor_musgo', giro: a.r() * 180 }));
    if (e === 'ahogada') for (let i = 0; i < 9; i++) { const enX = a.r() < 0.5, t = (a.r() - 0.5) * S, z = 12 + a.r() * 30; ps.push(a.elipsoide(enX ? S / 2 + 0.6 : t, enX ? t : S / 2 + 0.6, z, 1.6, 1.6, 1.6, { mat: 'bor_percebe' })); }
    if (e === 'infierno') for (let i = 0; i < 2; i++) { const t = (a.r() - 0.5) * S * 0.6, z = 16 + a.r() * Math.max(6, H1 - 50); ps.push(i ? a.caja(S / 2, t, z, 1, 1.4, 14, { mat: 'dec_brasa', incl: 12, inclEje: 'x' }) : a.caja(t, S / 2, z, 1.4, 1, 14, { mat: 'dec_brasa', incl: 14, inclEje: 'y' })); }
    if (e === 'celestial' && !roto) ps.push(a.caja(0, 0, H1 * 0.55, S + 1, S + 1, 1.8, { mat: 'bor_oro' }));
    if (e === 'desierto' && !roto) ps.push(a.caja(0, 0, H1 - 17, S + 0.9, S + 0.9, 5, { mat, tono: -0.24 }), a.caja(0, 0, H1 - 11.4, S + 1.1, S + 1.1, 1, { mat: 'bor_oro', tono: -0.1 }));
    ps.push(a.caja(0, 0, -80, 900, 900, 80, { mat: 'roca', resta: true }));
    return ps;
  },
});
