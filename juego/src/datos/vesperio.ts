// El cuerpo de Vesperio (23 dic 2026). El que mueve toda la historia salía con el cuerpo de un cura cualquiera del juego (el sacerdote caído, teñido y estirado), el mismo que se mata de a
// montones en el templo. Ahora tiene el suyo en el modo B, el de las pinturas del prólogo y de la portada: el hábito negro violeta del coro con la capucha caída, la cara pálida con lo negro que
// le corre de los ojos, la boca que alumbra cuando canta, la estola roja, las hojas de la partitura colgadas y la vela que no es de fuego (b3d/pintar_b.html, `mon2` tipo 'vesperio').
// Va horneado a su talla: no se estira ni se tiñe. Nada de la pelea cambia. `__vesperioViejo` vuelve al cura.
const G = globalThis as { __modoAnim?: string; __vesperioViejo?: boolean };
export const vesperioPropio = () => G.__modoAnim === 'b' && !G.__vesperioViejo;
export const spriteVesperio = () => (vesperioPropio() ? 'vesperio' : 'sacerdote_caido');
