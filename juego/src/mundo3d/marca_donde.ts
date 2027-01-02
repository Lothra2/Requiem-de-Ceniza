// Dónde le late la Marca a cada uno y lo alto que es su cabeza, para los primeros planos de los finales de acto (cierre3d.ts, cierre_acto2.ts). Un héroe nuevo es un renglón en cada tabla: se buscan con herramientas/acto3d/previa_marca.mts.
type V3 = [number, number, number];
/** De la base de la cabeza a lo más alto, con el pelo (celdas). */
export const PELO: Record<string, number> = { arcanista: 0.52, monje: 0.5, alquimista: 0.7, cazadora: 0.62, templario: 0.9 /* (con el yelmo) */, berserker: 1.06 /* (con las puntas del casco, que al levantar la cabeza suben) */ };
/** Dónde lleva la Marca cada uno, desde el hueso del pecho: cuánto más arriba, a qué costado y cuánto más afuera, para que quede sobre la ropa y a la vista (medido con herramientas/acto3d/previa_marca.mts). */
export const MARCA: Record<string, V3> = { arcanista: [0.02, -0.05, 0.3], monje: [0.07, 0, 0.46], alquimista: [0.09, 0, 0.43], cazadora: [0.06, 0, 0.45], templario: [0.08, 0, 0.49], berserker: [-0.02, 0, 0.57] };
