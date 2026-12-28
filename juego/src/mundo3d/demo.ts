// Los héroes con que se empieza el acto en 3D: de nivel 30, con sus poderes repartidos, su arma, su traje y lo de salida en el cinturón.
import { nuevoHeroe, meterEnBolsa, pila, type DatosHeroe } from '../juego/heroe';
import { crearBase, crearObjeto, crearPocion, crearUnico } from '../juego/objetos';
import { crearLlave } from '../juego/objetos_d2';
import { BASES } from '../datos/objetos_datos';
import { HABILIDADES } from '../datos/clases';
import { heroe3d } from './heroes3d';
interface Salida { /** familia del arma */ arma: string; mas: Partial<Record<'fue' | 'des' | 'vit' | 'ene', number>>; der: string; atajos: string[]; izq?: string }
const SALIDA: Record<string, Salida> = {
  arcanista: { arma: 'baculo', mas: { ene: 70, vit: 60, des: 20 }, der: 'bola_fuego', atajos: ['bola_fuego', 'meteoro', 'nova_escarcha', 'rayo_cadena', 'muro_fuego', 'ventisca', 'tempestad', 'combustion', 'paso_tormenta', 'furia_firmamento'] },
  monje: { arma: 'garras', mas: { des: 60, vit: 70, fue: 20 }, der: 'puno_rayo', atajos: ['puno_rayo', 'patada_voladora', 'palma_dragon', 'ciclon', 'mil_palmas', 'paso_viento', 'campana_interior', 'loto_dorado', 'puno_dios', 'ojo_tifon'] },
  alquimista: { arma: 'ballesta', mas: { des: 70, vit: 55, ene: 25 }, der: 'bomba_ignea', atajos: ['bomba_ignea', 'frasco_rayo', 'frasco_helado', 'nube_toxica', 'bomba_cluster', 'torreta', 'virote_explosivo', 'elixir', 'gran_crisol', 'virote_dragon'], izq: 'libro' },
};
export function heroeActo1(clase = 'arcanista'): DatosHeroe {
  const h3 = heroe3d(clase), S = SALIDA[h3.clase] ?? SALIDA.arcanista, d = nuevoHeroe(h3.clase as any, h3.nombre); d.id = h3.clase === 'arcanista' ? 'acto1-3d' : 'acto1-3d-' + h3.clase; d.nivel = 30; d.xp = 0; d.acto = 1; d.zona = 'a1_paramo'; d.oro = 5000; d.misiones = { m1_hambre: 1 }; (d as any).vioCarta1 = true; d.viajes = ['a1_refugio', 'a1_paramo'];
  if (h3.genero) (d as any).aspecto = { ...(d as any).aspecto, genero: h3.genero }; for (const k in S.mas) (d as any)[k] += (S.mas as any)[k]; for (const h of HABILIDADES) if (h.clase === h3.clase) d.habs[h.id] = h.definitiva ? 3 : h.tipo === 'pasiva' ? 3 : 5;
  const de = (b: any) => b.arma === S.arma; const buena = crearUnico(30, true, de) ?? crearUnico(30, false, de), base = BASES.filter((b) => de(b) && b.nivel <= 30).sort((a, b) => b.nivel - a.nivel)[0]; const o = buena ?? (base ? crearObjeto(30, 'raro', (b) => b === base) : null); if (o) { o.identificado = true; d.equipo.arma = o; }
  if (S.izq) { try { const q = crearObjeto(28, 'raro', (b: any) => b.ranura === 'izq' && b.familia === S.izq && b.nivel <= 30 && (!b.clase || b.clase === h3.clase)); if (q) { q.identificado = true; (d.equipo as any).izq = q; } } catch { /* sin eso */ } }
  d.izq = 'ataque'; d.der = S.der; d.atajos = [...S.atajos]; d.cinturon = [pila(crearPocion('vida', 2), 4), pila(crearPocion('vida', 2), 4), pila(crearPocion('mana', 2), 4), pila(crearPocion('mana', 2), 4)]; meterEnBolsa(d, pila(crearPocion('vida', 2), 10)); void crearBase; return d;
}
/** Los caminos al Refugio están cerrados y sin la curandera no hay quien venda llaves: una sola vez se le dan seis, para los cofres que las piden. */
export function conLlaves(d: DatosHeroe) { const q = d as any; if (q.llaves3d) return; q.llaves3d = 1; meterEnBolsa(d, crearLlave(6)); }
