// La memoria en el teléfono y el iPad (rama movimiento, 5 dic 2026). Rick: "/prueba/?modo=b no abre en el iPhone". Safari de iOS mata
// la página (el proceso WebContent) cuando pasa de cierta memoria ("A problem repeatedly occurred"); en noviembre, con el modo de
// siempre, eso pasaba con 600 a 720 MB de imágenes decodificadas. El B pesa más: sus atlas son de 2048 x 2048 (17 MB cada uno
// decodificado), cada clase trae 3 o 4, y con la luz avanzada (el iPhone tiene tarjeta de verdad, así que se enciende sola) cada
// atlas suma sus dos gemelos de relieve, que nadie soltaba nunca. Además el héroe con equipo se pinta en vivo con el 3D.
// Todo lo de acá vale SOLO en el teléfono y el iPad (`esTelefono`: puntero grueso al cargar o iOS); en un PC, aunque tenga pantalla
// táctil, nada cambia. `__memoriaTactilVieja` vuelve a todo lo de antes (también en el teléfono).
const G = globalThis as any;
const coarse = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
const nav: any = typeof navigator !== 'undefined' ? navigator : {};
/** iPhone, iPod o iPad (el iPad se presenta como Mac con pantalla táctil). */
export const esIOS = /iPhone|iPad|iPod/.test(nav.userAgent ?? '') || (nav.platform === 'MacIntel' && (nav.maxTouchPoints ?? 0) > 1);
/** Un teléfono o una tableta: puntero grueso al cargar la página, o iOS. Un PC con pantalla táctil no lo es. */
export const esTelefono = coarse || esIOS;
/** ¿Se cuida la memoria como en el teléfono? */
export const memoriaJusta = (): boolean => esTelefono && !G.__memoriaTactilVieja;
/**
 * El tope de imágenes decodificadas (atlas de color más sus relieves) en el teléfono, en MB. El de noviembre (380, solo color) se
 * midió en el modo de siempre; ahora cuenta también los relieves. Con el resto de la página (pila de JS unos 150 a 200 MB, lienzos
 * unos 100 a 150, el héroe pintado en vivo, lo propio de WebKit unos 150) el proceso queda en unos 750 a 850 MB: un 20 a 30 % por
 * debajo de donde Safari mataba la página en noviembre (unos 1.000 a 1.100 MB con 600 a 720 de imágenes). `__topeImagenes` lo cambia.
 */
export const TOPE_IMAGENES_MB = 400;
export const topeImagenes = () => G.__topeImagenes ?? TOPE_IMAGENES_MB;

// ------------------------------------------------------------------ lo que se anota para el informe de fallos (nucleo/fallos_pantalla.ts)
/** La última foto de la memoria, para saber con cuánto se cerró la página si Safari la mató (se guarda cada pocos segundos). */
export const fotoMemoria: Record<string, number | string> = {};
