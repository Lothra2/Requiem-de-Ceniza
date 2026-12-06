import { masa, hueso, type Comp, type Pieza, type V3 } from '../render';

/**
 * Las piezas altas del pueblo del B (camp_carpa_alta, des_casa_alta...) se agrandan con la misma escala que sus gemelas de
 * siempre (ESCALA_OBRA en objeto.ts), pero acá, en el catálogo: así tocarlas no cambia `__PINTOR__` y nadie se repinta.
 * Es la misma cuenta que `escalarPiezas` de objeto.ts.
 */
export function escalarPueblo(ps: Pieza[], s: number): Pieza[] {
  if (s === 1) return ps;
  const P = (v: V3): V3 => [v[0] * s, v[1] * s, v[2] * s];
  return ps.map((p): Pieza => {
    if (p.k === 'conv') return { ...p, planos: p.planos.map(([n, d]) => [n, d * s] as [V3, number]), pts: p.pts.map(P) };
    if (p.k === 'cono') return { ...p, o: P(p.o), h: p.h * s, r0: p.r0 * s, r1: p.r1 * s };
    if (p.k === 'elip') return { ...p, c: P(p.c), r: P(p.r) };
    const comps = p.comps.map((q): Comp => (q.f === 'hueso'
      ? hueso(P(q.a), P(q.b), q.r0 * s, q.r1 * s, { mat: q.mat, tono: q.tono, k: q.k === undefined ? undefined : q.k * s })
      : { ...q, c: P(q.c), sc: P(q.sc), sr: q.sr * s, r: P(q.r), k: q.k === undefined ? undefined : q.k * s }));
    return masa(comps, { mat: p.mat, tono: p.tono, suave: p.suave * s });
  });
}
