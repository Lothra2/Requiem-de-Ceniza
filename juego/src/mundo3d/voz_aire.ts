// El aire que empuja una voz (2 ene 2027): los gritos del berserker. Suelto a propósito, como berserker_mango.ts: no trae nada del mundo, porque lo lee actores.ts (la ropa y el pelo de todos) y lo escribe poderes_berserker3d_b.ts.
// En la tarjeta la misma cuenta está en `olaV` (materia.ts): la leen el pasto, las telas, la lluvia y los copos.
export interface Frente { x: number; z: number; /** por dónde va */ r: number; /** con cuánto empuja (negativo, vuelve) */ f: number; /** hacia dónde, y cuánto se cierra el abanico (0, para todos lados) */ ux: number; uz: number; ab: number; /** qué tan angosta (0,85 la de siempre) */ an?: number }
export const AIRE = { frentes: [] as Frente[], /** la ráfaga que se lleva cada uno en la espalda */ suyo: new Map<object, { x: number; z: number; t: number; dur: number }>() };
/** Cuánto viento es un grito entero para una tela (el de siempre anda por 1). */ const TELA = 17;
/** Cuánto empuja la voz en un lugar ahora mismo. */
export function empujeEn(x: number, z: number): [number, number] {
  let a = 0, b = 0; for (const o of AIRE.frentes) { const gx = x - o.x, gz = z - o.z, r = Math.hypot(gx, gz), q = (r - o.r) * (o.an ?? 0.85), nx = gx / (r + 0.05), nz = gz / (r + 0.05); let c = 1; if (o.ab > 0) { let k = Math.max(0, Math.min(1, nx * o.ux + nz * o.uz + 0.25)); k = k * k * (3 - 2 * k); c = 1 - o.ab + o.ab * k; } const f = o.f * c * (Math.exp(-q * q) - 0.3 * Math.exp(-(q + 1.9) * (q + 1.9))); a += nx * f; b += nz * f; }
  return [a, b];
}
/** El viento que siente la ropa de ese cuerpo: el del campo, el de la voz que le pasa y el que se lleva puesto. */
/** A cada uno le da a su manera: más o menos fuerte, un poco de costado, y le late a su paso. Tres capas infladas iguales son la misma capa tres veces. */ const SUYA = new WeakMap<object, [number, number, number]>();
export function airea(e: object, x: number, z: number, v: [number, number]): [number, number] {
  if (!AIRE.frentes.length && !AIRE.suyo.size) return v; const [a, b] = empujeEn(x, z), s = AIRE.suyo.get(e), k = s ? Math.max(0, 1 - s.t / s.dur) : 0; let q = SUYA.get(e); if (!q) SUYA.set(e, (q = [0.45 + 0.95 * Math.random(), (Math.random() - 0.5) * 1.3, Math.random() * 6.28])); const la = s ? 0.72 + 0.42 * Math.sin(s.t * (15 + 7 * q[0]) + q[2]) : 0.9 + 0.2 * Math.sin(q[2] + (x + z) * 2), X = (a * TELA + (s ? s.x * k : 0)) * q[0] * la, Z = (b * TELA + (s ? s.z * k : 0)) * q[0] * la, c = Math.cos(q[1]), w = Math.sin(q[1]); return [v[0] + X * c - Z * w, v[1] + X * w + Z * c];
}
