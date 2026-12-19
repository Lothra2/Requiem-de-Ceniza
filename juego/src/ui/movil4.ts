// Lo flojo de la revisión de Fable cerrado (tanda 4, 19 dic 2026). Cada cosa con su bandera y una general:
// `__movil4Viejo` vuelve a todo lo de esta tanda de una vez.
const W_ = () => globalThis as any;
/** ¿Esta parte va como antes? (su bandera propia o la general de la tanda) */
export const viejo4 = (bandera: string): boolean => !!(W_().__movil4Viejo || W_()[bandera]);
