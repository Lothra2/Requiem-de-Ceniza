// Reiniciar los puntos (30 nov 2026, como en Diablo 2): devuelve todos los puntos de habilidad y de atributo. Tres caminos:
// - la curandera de cada campamento lo hace gratis una vez por dificultad (Normal, Pesadilla, Infierno); se recuerda en
//   `reinicios` (las dificultades gastadas, a lo sumo 3);
// - el Cirio del Primer Abad, que se funde en el Relicario de Santa Oria (receta `cirio`) y se enciende con clic derecho;
// - la Lágrima del Olvido de siempre (premio de tres misiones), que ahora pasa por la misma cuenta.
//
// La cuenta: los atributos vuelven a la base de la clase más lo que dieron las misiones de vida (`vitDon`: esa vitalidad no
// era un punto y no se devuelve; antes la Lágrima la devolvía como puntos). Las habilidades vuelven a la de arranque (el don
// de la clase, que no costó punto). Se van las mejoras y el aura, las formas del druida y los invocados de habilidades
// (Thor y el Ceniciento no), y los atajos y botones quedan con la de arranque. `__reinicioViejo` vuelve a la Lágrima de antes.
import type { DatosHeroe } from './heroe';
import { CLASES, HABILIDADES } from '../datos/clases';
import { MISIONES } from '../mundo/actos';
import { recalc, type Juego } from './mundo';

/** La habilidad con que arranca la clase (el don, gratis). */
export const habArranque = (clase: string) => HABILIDADES.find((x) => x.clase === clase && x.nivelReq === 1 && x.tipo !== 'pasiva' && x.tipo !== 'aura' && x.tipo !== 'buff');
export const reinicioViejo = () => !!(globalThis as any).__reinicioViejo;

/**
 * La vitalidad que dieron las misiones. Desde ahora se anota al darse (`sumarVitDon`); en una partida de antes se estima una
 * vez: lo de las misiones hechas en esta vuelta (con la opción elegida) y, por cada vuelta anterior, lo de la cadena principal.
 */
export function vitDonDe(d: DatosHeroe): number {
  if (d.vitDon !== undefined) return d.vitDon;
  const v3 = (n?: number) => (n ? Math.round(n / 3) : 0);
  const el = ((d as any).elecciones ?? {}) as Record<string, number>;
  let s = 0, vuelta = 0;
  for (const m of MISIONES) {
    const op = m.eleccion?.opciones, opV = op ? Math.min(...op.map((o) => v3(o.premio.vida))) : 0;
    if ((d.misiones[m.id] ?? 0) >= 3) s += v3(m.premio.vida) + (op && el[m.id] !== undefined ? v3(op[el[m.id]]?.premio.vida) : opV);
    if (!m.lateral) vuelta += v3(m.premio.vida) + opV;
  }
  s += (d.ciclo ?? 0) * vuelta;
  const base = CLASES.find((c) => c.id === d.clase)?.base.vit ?? d.vit;
  return Math.max(0, Math.min(s, d.vit - base));
}
/** Antes de entregar una misión: deja anotada la vitalidad de antes (estimada si la partida es vieja). */
export function prepararVitDon(d: DatosHeroe) { if (d.vitDon === undefined) d.vitDon = vitDonDe(d); }
/** La misión da `vida` (se suma un tercio a la vitalidad, como siempre). */
export function sumarVitDon(d: DatosHeroe, vida: number) { d.vitDon = vitDonDe(d) + Math.round(vida / 3); }

/** Lo que devolvería un reinicio ahora: puntos de atributo y de habilidad que quedarían libres (para la confirmación). */
export function cuentaReinicio(d: DatosHeroe): { atrib: number; hab: number } {
  const base = CLASES.find((c) => c.id === d.clase)!.base, don = vitDonDe(d), pr = habArranque(d.clase);
  const atrib = d.puntosAtrib + Math.max(0, d.fue - base.fue) + Math.max(0, d.des - base.des) + Math.max(0, d.vit - base.vit - don) + Math.max(0, d.ene - base.ene);
  const gastados = Object.values(d.habs).reduce((a, b) => a + b, 0) - (pr && d.habs[pr.id] ? 1 : 0);
  return { atrib, hab: d.puntosHab + Math.max(0, gastados) };
}
/** ¿Tiene algo que reiniciar? (si no gastó nada, la curandera no se lo cobra) */
export const hayQueReiniciar = (d: DatosHeroe) => { const c = cuentaReinicio(d); return c.atrib > d.puntosAtrib || c.hab > d.puntosHab; };

/** Reinicia de verdad. Devuelve lo que quedó libre. */
export function reiniciarPuntos(j: Juego): { atrib: number; hab: number } {
  const h = j.heroe, d = h.d, base = CLASES.find((c) => c.id === d.clase)!.base, pr = habArranque(d.clase);
  const c = cuentaReinicio(d), don = vitDonDe(d);
  d.vitDon = don;
  d.fue = base.fue; d.des = base.des; d.vit = base.vit + don; d.ene = base.ene;
  d.puntosAtrib = c.atrib; d.puntosHab = c.hab;
  d.habs = pr ? { [pr.id]: 1 } : {};
  d.izq = 'ataque'; d.der = pr?.id ?? 'ataque'; d.atajos = Array(10).fill(null); if (pr) d.atajos[0] = pr.id; d.aura = undefined;
  // lo vivo de las habilidades: mejoras, aura, formas e invocados (Thor y el Ceniciento se quedan)
  for (const k of Object.keys(h.buffs)) if ((h.buffs as any)[k]?.hab || k.startsWith('forma_') || k.startsWith('aura_')) delete h.buffs[k];
  for (const m of j.monstruos as any[]) if (m.dueno && !m.muerto && m.invocaId !== 'thor' && m.invocaId !== 'merc') m.tVida = Math.min(m.tVida ?? 0.05, 0.05);
  recalc(j);
  h.vida = Math.min(h.vida, h.vidaMax); h.mana = Math.min(h.mana, h.c.manaMax);
  return c;
}

// ------------------------------------------------------------------ el reinicio gratis de la curandera
/** ¿Le queda el reinicio gratis de esta dificultad? */
export const reinicioGratis = (d: DatosHeroe) => !(d.reinicios ?? []).includes(d.dificultad ?? 0);
export function gastarGratis(d: DatosHeroe) { const r = (d.reinicios ??= []); const k = d.dificultad ?? 0; if (!r.includes(k)) r.push(k); }

export { CIRIO, esCirio, esOlvido, crearCirio, RECETA_CIRIO, recetaCirio } from './cirio';
