// La misión del acto 5 de «La piedra boca abajo» y lo que dice la gente después (24 dic 2026). Los textos viven en mundo/piedra.ts y lo que pasa
// en la zona, en juego/piedra.ts. Se suma a MISIONES y a DIALOGOS al importarse (desde actos67).
import { MISIONES } from './actos';
import { DIALOGOS, type Linea } from '../datos/npcs';
import { DESPUES, M_PIEDRA } from './piedra';

const con = () => !(globalThis as { __sinPiedra?: boolean }).__sinPiedra, M = M_PIEDRA;
// (va antes de los otros encargos de Odrán: al volver de la Fragua es lo primero que tiene que decir)
MISIONES.splice(MISIONES.findIndex((m) => m.id === 'm5_coro'), 0, {
  id: M.id, acto: 5, lateral: true, da: 'odran', requiere: ['m5_heraldo'], nombre: M.nombre, pedido: M.pedido, hecho: M.hecho,
  objetivo: { tipo: 'pistas', zona: 'a1_cementerio', pistas: M.pistas }, premio: {},
  eleccion: { pregunta: M.pregunta, opciones: [
    { ...M.opciones[0], premio: { habilidad: 1, vida: 20 }, decision: ['piedra', 'perdonar'] },
    { ...M.opciones[1], premio: { atributos: 6 }, decision: ['piedra', 'callar'] }] },
});

/** Se dice antes que lo que cambia con la Corona, que tapa todo lo demás. */
const linea = (npc: string, l: Linea) => { const ls = ((DIALOGOS[npc] ??= {}).lineas ??= []), k = ls.findIndex((q) => q.decision?.[0] === 'corona'); ls.splice(k < 0 ? ls.length : k, 0, l); };
linea('odran', { acto: 5, activa: M.id, si: con, texto: M.pedido });
// (Eskel primero dice lo de tu Marca, que es una hoja del Libro y arriba no hay otra ocasión de oírla)
const oyo = (d: unknown, pieza: string) => ((d as { libro?: { o?: string[] } }).libro?.o ?? []).includes(pieza);
// (Odrán, también en el Refugio: está al lado del camposanto y ahí se le puede entregar igual)
for (const q of DESPUES) for (const acto of q.npc === 'odran' ? [1, q.acto] : [q.acto]) linea(q.npc, { acto, hecha: [M.id], ...(q.piedra ? { decision: ['piedra', q.piedra] as [string, string] } : {}), si: q.npc === 'eskel' ? (d) => con() && oyo(d, 'sie_vael') : con, texto: q.texto });
