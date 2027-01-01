// Lo que da un encargo, dicho en pocas palabras: para el pergamino que se firma (charla3d.ts) y los clavados en la madera (misiones3d.ts). Sale de los mismos datos con que se paga (`darPremio` en ui/juego_ui.ts): si allá cambia algo, acá se ve solo.
import { IDI, T as TX, TT } from '../ui/comun';
import { EPILOGOS } from '../mundo/decisiones';
import { finalCompleto } from '../juego/historia';
import { UNICOS } from '../datos/objetos_datos';
import type { DatosHeroe } from '../juego/heroe';
import type { Mision, Premio } from '../mundo/actos';

const unico = (id: string): string => { const n = UNICOS.find((u) => u.id === id)?.nombre; return n ? TT(n as [string, string]) : TX('Una legendaria', 'A legendary'); };
const miles = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, IDI === 1 ? ',' : ' ');
function de(p: Premio): string[] {
  const L: string[] = []; if (p.unico) L.push(unico(p.unico)); if (p.objeto) L.push(p.objeto === 'unico' ? TX('Una pieza legendaria', 'A legendary piece') : p.objeto === 'conjunto' ? TX('Una pieza de conjunto', 'A set piece') : TX('Una pieza rara', 'A rare piece')); if (p.habilidad) L.push(`+${p.habilidad} ${TX('de habilidad', p.habilidad === 1 ? 'skill point' : 'skill points')}`); if (p.atributos) L.push(`+${p.atributos} ${TX('de atributos', 'attribute points')}`); if (p.vida) L.push(`+${p.vida} ${TX('de vida', 'life')}`); if (p.resistencia) L.push(`+${p.resistencia} ${TX('a resistencias', 'resistances')}`); if (p.olvido) L.push(TX('Una Lágrima del Olvido', 'A Tear of Oblivion')); if (p.huecos) L.push(TX('Abrirte huecos en una pieza', 'Sockets opened in a piece')); if (p.forjar) L.push(TX('Forjarte una pieza', 'A piece forged for you')); if (p.relicario) L.push(TX('El Relicario', 'The Reliquary')); if (p.oro) L.push(`${miles(p.oro)} ${TX('de oro', 'gold')}`); return L;
}
/** Con decisión por tomar no se sabe todavía: lo fijo y «según lo que elijas». */
export function premioTxt(m: Mision, d: DatosHeroe): string[] { const L = de(m.premio), e = (d as any).elecciones?.[m.id]; if (m.eleccion) { if (typeof e === 'number') L.unshift(...de(m.eleccion.opciones[e].premio)); else L.push(TX('y según lo que elijas', 'and whatever you choose')); } if (m.final && (d.misiones[m.id] ?? 0) >= 3) { const u = EPILOGOS[finalCompleto(d)]?.unico; if (u) L.unshift(unico(u)); } return L; }
