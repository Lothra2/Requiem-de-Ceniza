// (25 dic 2026) Un poliedro con todos sus puntos en un mismo plano (el pico de abajo del cuervo, la hoja de la palmera, el diente de un cráneo, el paño de una pala) le queda al motor como medio espacio
// recortado por su esfera: se pintaba un cuadro o un disco del color de la pieza. `render.ts` no se toca (es de la huella de `__PINTOR__`: los héroes con equipo se repintarían en todos lados), así que
// quien hornea piezas del mapa llama a `sanar(REGISTRO)` después de cargar el catálogo y cada armado sale con esas láminas de 0,6 de grueso. `SIN_SANAR=1` las deja como eran.
type V3 = [number, number, number];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cruz = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], punto = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/** La normal del plano si todos los puntos caen en él; null si la pieza tiene cuerpo. */
export function planoDe(P: V3[]): V3 | null {
  for (let i = 1; i < P.length; i++) for (let j = i + 1; j < P.length; j++) { const c = cruz(sub(P[i], P[0]), sub(P[j], P[0])), l = Math.hypot(...c); if (l < 1e-6) continue; const n: V3 = [c[0] / l, c[1] / l, c[2] / l]; return P.every((q) => Math.abs(punto(n, sub(q, P[0]))) < 1e-3) ? n : null; }
  return null;
}
/** Envuelve el armado de cada pieza del registro. `solo`: ids (o `id|variante`) que se sanan; sin eso, todas. `menos`: las que quedan como estaban porque así se leen mejor. */
export function sanar(REGISTRO: any[], poliedro: (pts: V3[], o: any) => any, menos: string[] = ['cem2_mausoleo_gotico|profanado', 'hor_mesa_tortura|vacia', 'hor_mesa_tortura|brasero'], e = 0.3) {
  if (process.env.SIN_SANAR) return 0; let n = 0;
  for (const d of REGISTRO) { if (!d.armar || d.__sana) continue; const viejo = d.armar; d.__sana = true; n++;
    d.armar = (v: string, ...r: any[]) => { const s = viejo.call(d, v, ...r); if (menos.includes(d.id + '|' + v)) return s; const ps: any[] = Array.isArray(s) ? s : s?.piezas; if (!ps) return s;
      for (let i = 0; i < ps.length; i++) { const p = ps[i]; if (p.k !== 'conv' || !p.pts || p.pts.length < 3) continue; const nn = planoDe(p.pts); if (!nn) continue; const mv = (q: V3, k: number): V3 => [q[0] + nn[0] * k, q[1] + nn[1] * k, q[2] + nn[2] * k]; ps[i] = { ...poliedro([...p.pts.map((q: V3) => mv(q, e)), ...p.pts.map((q: V3) => mv(q, -e))], { mat: p.mat, tono: p.tono, resta: p.resta }) }; }
      return s; }; }
  return n;
}
