// Maldiciones al héroe (reglas de Diablo 2, 29 nov 2026). Los chamanes (los de conjuro y los que levantan muertos) y los élites
// con el mod nuevo «Agorero» le echan al héroe una maldición corta: menos defensa, menos resistencias, el paso de plomo o la mano
// de cera (menos daño). Nunca a traición: el que maldice se para, alza la mano y abre un sello en el piso donde estaba el héroe;
// hay casi un segundo para salir del sello. Si le pegan fuerte o lo aturden mientras lo arma, se le deshace. Una maldición a la
// vez; en los pueblos se va. Va como una mejora de signo contrario (`h.buffs.mal_*`), así `calcular` la cuenta sola.
// `__maldicionesViejas` apaga todo.
import { R, entre, dist } from '../nucleo/azar';
import { lineaLibre } from '../mundo/zona';
import { Sonido } from '../audio/sonido';
import { recalc, msg, particulas, dirDe, type Juego, type Monstruo } from './mundo';

export const sinMaldiciones = () => !!(globalThis as any).__maldicionesViejas;

export type TipoMal = 'ceniza' | 'sed' | 'plomo' | 'cera';
export interface DefMal { nombre: [string, string]; efecto: [string, string]; color: string; glifo: string[] }
/** Las cuatro, con su nombre, lo que hacen, su color y su glifo de 5 x 5 (para la cabeza y el HUD). */
export const MALES: Record<TipoMal, DefMal> = {
  ceniza: { nombre: ['Carne de ceniza', 'Ash Flesh'], efecto: ['−40 % de defensa', '−40% defense'], color: '#d08a4a', glifo: ['.###.', '#.#.#', '#####', '.#.#.', '.#.#.'] },
  sed: { nombre: ['Sed del pozo', "Well's Thirst"], efecto: ['menos a todas las resistencias', 'lower all resistances'], color: '#e03058', glifo: ['..#..', '.###.', '#####', '#####', '.###.'] },
  plomo: { nombre: ['Plomo de campana', 'Bell Lead'], efecto: ['−30 % al paso, −15 % al ataque', '−30% move, −15% attack speed'], color: '#8ea0c8', glifo: ['..#..', '.###.', '.###.', '#####', '..#..'] },
  cera: { nombre: ['Mano de cera', 'Wax Hand'], efecto: ['−30 % de daño', '−30% damage'], color: '#e8d070', glifo: ['#.#.#', '#.#.#', '#####', '#####', '.###.'] },
};
const TIPOS: TipoMal[] = ['ceniza', 'sed', 'plomo', 'cera'];
function bonosDe(t: TipoMal, dif: number): Record<string, number> {
  if (t === 'ceniza') return { def_pct: -40 };
  if (t === 'sed') return { res_todo: dif >= 2 ? -35 : dif >= 1 ? -30 : -20 };
  if (t === 'plomo') return { vel_mover: -30, vel_ataque: -15 };
  return { dano_pct: -30, dano_hechizos: -30 };
}

/** Al poblar: quién sabe maldecir. Los chamanes desde el nivel 8 de Normal (antes no, para el que empieza) y los Agoreros siempre. */
export function asignarMaldiciente(m: Monstruo, nivelZona: number, dif: number) {
  if (sinMaldiciones() || m.dueno || m.def.jefe) return;
  const agorero = m.mods.includes('agorero');
  const chaman = m.def.ia === 'invocador' || m.def.ia === 'mago';
  if (!agorero && !(chaman && (dif >= 1 || nivelZona >= 8) && R() < (dif >= 1 ? 0.5 : 0.35))) return;
  const e = m.def.elem;
  const pref: TipoMal | null = agorero ? null : e === 'sombra' || e === 'sangre' ? 'sed' : e === 'fuego' ? 'ceniza' : e === 'frio' ? 'plomo' : e === 'veneno' ? 'cera' : TIPOS[Math.floor(R() * 4)];
  (m as any).maldice = { cd: entre(1.5, 4), pref };
}

export interface Lanzamiento { m: Monstruo; x: number; y: number; t: number; dur: number; tipo: TipoMal; r: number; fin?: 'cae' | 'esquiva' | 'corta'; tf?: number }
export const lanzamientos = (j: Juego): Lanzamiento[] => ((j as any).lanzaMal ??= []);
/** La maldición que lleva el héroe ahora (o null) y cuánto le queda. */
export function malActiva(j: Juego): { tipo: TipoMal; t: number; total: number } | null {
  for (const [k, b] of Object.entries(j.heroe.buffs)) if (k.startsWith('mal_')) return { tipo: k.slice(4) as TipoMal, t: b.t, total: (b as any).total ?? b.t };
  return null;
}

function quitarMales(j: Juego) { let q = false; for (const k of Object.keys(j.heroe.buffs)) if (k.startsWith('mal_')) { delete j.heroe.buffs[k]; q = true; } if (q) recalc(j); }

/** Echa una maldición al héroe (también lo usan las pruebas, `__maldecir`). */
export function maldecir(j: Juego, tipo: TipoMal, dur?: number) {
  const h = j.heroe, dif = h.d.dificultad ?? 0;
  quitarMales(j);
  const total = dur ?? 5 + dif * 1.2;
  h.buffs['mal_' + tipo] = { t: total, bonos: bonosDe(tipo, dif), hab: 'mal_' + tipo, total } as any;
  recalc(j);
  const d = MALES[tipo];
  msg(j, [`Te maldicen: ${d.nombre[0]} (${d.efecto[0]}).`, `You are cursed: ${d.nombre[1]} (${d.efecto[1]}).`], d.color);
  j.numeros.push({ x: h.x, y: h.y, z: 74, txt: d.nombre[j.idi], color: d.color, t: 0, grande: true });
  particulas(j, h.x, h.y, 14, 'ceniza', d.color, 1.2, 50);
  if ((globalThis as any).__sonidosReglasViejos) { Sonido.efecto('sombra', { vol: 0.8, tono: 0.8 }); Sonido.susurro?.(); } else Sonido.efecto('maldicion_cae');
}

/** Cada cuadro: los que maldicen buscan su momento, los sellos que se arman, y la maldición que se va en el pueblo. */
export function pasoMaldiciones(j: Juego, dt: number) {
  if (sinMaldiciones()) return;
  const h = j.heroe, ls = lanzamientos(j), pueblo = j.zona.tipo === 'pueblo';
  if (pueblo && malActiva(j)) quitarMales(j);
  // los sellos en curso
  for (const l of ls) {
    if (l.fin) { l.tf = (l.tf ?? 0) + dt; continue; }
    l.t += dt;
    const m = l.m;
    // se deshace si el que maldice cae, lo aturden, lo congelan o le cortan el gesto
    if (m.muerto || m.congelado > 0 || m.aturdido > 0 || m.acc !== 'lanzar') { l.fin = 'corta'; l.tf = 0; Sonido.efecto('negado', { vol: 0.3, tono: 0.7 }); continue; }
    if (l.t >= l.dur) {
      if (!h.muerto && dist(h.x, h.y, l.x, l.y) <= l.r) { l.fin = 'cae'; maldecir(j, l.tipo); }
      else { l.fin = 'esquiva'; if (!(globalThis as any).__sonidosReglasViejos) Sonido.efecto('maldicion_esquiva', { vol: 1.3 }); j.numeros.push({ x: h.x, y: h.y, z: 66, txt: j.idi ? 'Evaded' : 'Esquivada', color: '#a0a0a0', t: 0, chico: true }); }
      l.tf = 0;
    }
  }
  (j as any).lanzaMal = ls.filter((l) => !l.fin || (l.tf ?? 0) < 0.5);
  if (pueblo || h.muerto) return;
  const ocupado = lanzamientos(j).some((l) => !l.fin), tiene = !!malActiva(j);
  for (const m of j.monstruos) {
    const q = (m as any).maldice as { cd: number; pref: TipoMal | null } | undefined; if (!q || m.muerto || m.dueno) continue;
    q.cd -= dt;
    if (q.cd > 0 || ocupado || tiene || m.estado !== 'perseguir' || m.objetivo !== h) continue;
    if (m.acc === 'atacar' || m.acc === 'lanzar' || m.acc === 'herido' || m.congelado > 0 || m.aturdido > 0 || (m as any).alerta > 0 || (m as any).man || (m as any).surgiendo > 0) continue;
    const d = dist(m.x, m.y, h.x, h.y); if (d > 9 || d < 1.2 || !lineaLibre(j.zona, m.x, m.y, h.x, h.y)) continue;
    q.cd = entre(9, 14);
    const tipo = q.pref ?? TIPOS[Math.floor(R() * 4)];
    // el gesto: se para, alza la mano y el sello se abre donde está el héroe (casi un segundo para salir)
    m.acc = 'lanzar'; m.t = 0; m.dur = 1.05; m.golpeEn = 99; m.golpeo = true;
    m.dir = dirDe(h.x - m.x, h.y - m.y);
    ls.push({ m, x: h.x, y: h.y, t: 0, dur: 0.95, tipo, r: 1.6 });
    (j as any).lanzaMal = ls;
    Sonido.efecto('sombra', { vol: 0.45, tono: 1.3 });
    break;
  }
}
/** Lo que la prueba usa para empujar al que maldice. */
export const intentarMaldecir = (m: Monstruo) => { const q = (m as any).maldice; if (q) q.cd = 0; };
