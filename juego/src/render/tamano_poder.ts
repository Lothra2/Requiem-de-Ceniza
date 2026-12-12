// Los poderes a su tamaño (11 dic 2026, rama `movimiento`). Lo lanzado tiene que leerse del tamaño de lo que pega: la caja de golpe
// de un proyectil es su radio (0,5 casilla, 0,75 si revienta) más el del enemigo (0,42), una elipse en el piso de unos 42 x 21 puntos,
// y el héroe del B mide unos 80. Antes la chispa de la arcanista era un nudo de 5 puntos (un tercio de una cabeza) y varios básicos
// de nivel 1 iban de 8 a 10. Aquí viven las escalas del dibujo (nunca de la lógica: daño, radio y alcance no cambian).
// `__tamanoViejo` vuelve a todo lo de antes; `__tamanoViejo_<clase>` solo a esa clase.
const W_ = () => window as any;
export const tamanoViejo = (clase?: string): boolean => { const w = W_(); return !!w.__tamanoViejo || (!!clase && !!w['__tamanoViejo_' + clase]); };

/** El dibujo del cometa de fuego de Doom de cada proyectil: cuánto crece su núcleo, su halo y su cola. */
const COMETA_K: Record<string, [string, number]> = {
  saeta_ignea: ['arcanista', 1.55], brasas_saltarinas: ['arcanista', 1.6],
};
export function kCometa(id: string | undefined): number { const e = id ? COMETA_K[id] : undefined; return e && !tamanoViejo(e[0]) ? e[1] : 1; }

/** El sprite que gira de un proyectil (astilla, pica, flecha...): cuánto crece. */
const SPRITE_K: Record<string, [string, number]> = {
  esquirla: ['arcanista', 1.55],
};
export function kSprite(id: string | undefined): number { const e = id ? SPRITE_K[id] : undefined; return e && !tamanoViejo(e[0]) ? e[1] : 1; }
