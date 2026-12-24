// La voz del héroe reconoce sus avisos por una etiqueta puesta en el mismo arreglo [es, en] que se le pasa a msg, no por el
// texto: si alguien cambia la frase (o el juego está en inglés), la voz sigue oyéndola. Módulo chico y sin dependencias:
// lo importan mundo.ts y la interfaz sin traerse voz.ts.
export type MomentoAviso = 'sin_mana' | 'sin_furia' | 'bolsa_llena' | 'no_cargar' | 'no_usar';
const ETIQUETA = new WeakMap<object, MomentoAviso>();
/** Marca el arreglo del aviso con su momento de voz y lo devuelve igual (`msg(j, avisoVoz('bolsa_llena', [...]))`). */
export function avisoVoz<T extends [string, string]>(m: MomentoAviso, txt: T): T { ETIQUETA.set(txt, m); return txt; }
export const momentoDeAviso = (txt: unknown): MomentoAviso | undefined => (txt && typeof txt === 'object' ? ETIQUETA.get(txt) : undefined);
if (typeof window !== 'undefined') (window as any).__avisoVoz = avisoVoz;
