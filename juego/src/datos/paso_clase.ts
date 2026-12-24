// Qué tan rápido anda cada clase respecto de lo normal (5,4 casillas por segundo corriendo y 3,4 caminando): los livianos un poco más, los de
// armadura un poco menos. Lo usan la lógica (juego/mundo.ts) y la zancada con que se pinta (motor/andares_b.ts): tienen que ser el mismo número o los pies patinan.
export const PASO_CLASE: Record<string, number> = { monje: 1.07, cazadora: 1.05, arcanista: 1.0, alquimista: 1.0, druida: 1.0, nigromante: 0.98, berserker: 0.98, templario: 0.95 };
