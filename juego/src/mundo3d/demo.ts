// Los héroes con que se empieza el acto en 3D: de nivel 30, con sus poderes repartidos, su arma, su traje y lo de salida en el cinturón.
import { nuevoHeroe, meterEnBolsa, pila, type DatosHeroe } from '../juego/heroe';
import { crearBase, crearObjeto, crearPocion, crearUnico } from '../juego/objetos';
import { crearLlave } from '../juego/objetos_d2';
import { BASES } from '../datos/objetos_datos';
import { HABILIDADES } from '../datos/clases';
import { MISIONES } from '../mundo/actos';
import { heroe3d } from './heroes3d';
interface Salida { /** familia del arma */ arma: string; mas: Partial<Record<'fue' | 'des' | 'vit' | 'ene', number>>; der: string; atajos: string[]; izq?: string; /** de qué nivel de arma para arriba: al azar le podía tocar el arco corto del nivel 1, con la décima parte del golpe */ desde?: number }
const SALIDA: Record<string, Salida> = {
  arcanista: { arma: 'baculo', mas: { ene: 70, vit: 60, des: 20 }, der: 'bola_fuego', atajos: ['bola_fuego', 'meteoro', 'nova_escarcha', 'rayo_cadena', 'muro_fuego', 'ventisca', 'tempestad', 'combustion', 'paso_tormenta', 'furia_firmamento'] },
  monje: { arma: 'garras', mas: { des: 60, vit: 70, fue: 20 }, der: 'puno_rayo', atajos: ['puno_rayo', 'patada_voladora', 'palma_dragon', 'ciclon', 'mil_palmas', 'paso_viento', 'campana_interior', 'loto_dorado', 'puno_dios', 'ojo_tifon'] },
  alquimista: { arma: 'ballesta', mas: { des: 70, vit: 55, ene: 25 }, der: 'bomba_ignea', atajos: ['bomba_ignea', 'frasco_rayo', 'frasco_helado', 'nube_toxica', 'bomba_cluster', 'torreta', 'virote_explosivo', 'elixir', 'gran_crisol', 'virote_dragon'], izq: 'libro' },
  templario: { arma: 'espada', desde: 18, mas: { fue: 60, vit: 75, des: 20 }, der: 'golpe_sagrado', atajos: ['golpe_sagrado', 'carga', 'golpe_escudo', 'celo', 'juicio', 'aura_fuerza', 'saeta_fe', 'campana_penitencia', 'sentencia_final', 'cielo_abierto'], izq: 'escudo' },
  cazadora: { arma: 'arco', desde: 20, mas: { des: 75, vit: 55, ene: 20 }, der: 'flecha_certera', atajos: ['llamar_halcon', 'flecha_ignea', 'lluvia_flechas', 'andanada', 'picada', 'flecha_helada', 'mina_brasa', 'jabalina_rayo', 'flecha_cometa', 'caceria_salvaje'] }, // (los tres primeros son los del teléfono: el halcón, el fuego y el cielo)
};
export function heroeActo1(clase = 'arcanista'): DatosHeroe {
  const h3 = heroe3d(clase), S = SALIDA[h3.clase] ?? SALIDA.arcanista, d = nuevoHeroe(h3.clase as any, h3.nombre); d.id = h3.clase === 'arcanista' ? 'acto1-3d' : 'acto1-3d-' + h3.clase; d.nivel = 30; d.xp = 0; d.acto = 1; d.zona = 'a1_paramo'; d.oro = 5000; d.misiones = { m1_hambre: 1 }; (d as any).vioCarta1 = true; d.viajes = ['a1_refugio', 'a1_paramo']; (d as any).viste3d = 1;
  if (h3.genero) (d as any).aspecto = { ...(d as any).aspecto, genero: h3.genero }; for (const k in S.mas) (d as any)[k] += (S.mas as any)[k]; for (const h of HABILIDADES) if (h.clase === h3.clase) d.habs[h.id] = h.definitiva ? 3 : h.tipo === 'pasiva' ? 3 : 5;
  const de = (b: any) => b.arma === S.arma && b.nivel >= (S.desde ?? 0); const buena = crearUnico(30, true, de) ?? crearUnico(30, false, de), base = BASES.filter((b) => de(b) && b.nivel <= 30).sort((a, b) => b.nivel - a.nivel)[0]; const o = buena ?? (base ? crearObjeto(30, 'raro', (b) => b === base) : null); if (o) { o.identificado = true; d.equipo.arma = o; }
  if (S.izq) { try { const q = crearObjeto(28, 'raro', (b: any) => b.ranura === 'izq' && b.familia === S.izq && b.nivel <= 30 && (!b.clase || b.clase === h3.clase)); if (q) { q.identificado = true; (d.equipo as any).izq = q; } } catch { /* sin eso */ } }
  d.izq = 'ataque'; d.der = S.der; d.atajos = [...S.atajos]; d.cinturon = [pila(crearPocion('vida', 2), 4), pila(crearPocion('vida', 2), 4), pila(crearPocion('mana', 2), 4), pila(crearPocion('mana', 2), 4)]; meterEnBolsa(d, pila(crearPocion('vida', 2), 10)); void crearBase; return d;
}
/** El mismo héroe a las puertas de Sahrim: el acto 1 hecho, seis niveles más, y en la bolsa ropa de cada tipo para probarse (la armadura, la malla, el cuero, un yelmo cerrado, una capucha...). Para ir directo al acto 2 sin tocar la partida de nadie. */
export function heroeActo2(clase = 'arcanista'): DatosHeroe {
  const d = heroeActo1(clase), q = d as any, ni = 36; d.id = 'acto2-' + d.clase + '-' + Date.now().toString(36); d.nivel = ni; d.acto = 2; d.zona = 'a2_oasis'; d.oro = 9000; d.actosHechos = [1]; q.llego3d = 1; q.llegoSahrim3d = 0; for (const m of MISIONES) if (m.acto === 1) (d.misiones as any)[m.id] = 3; d.viajes = ['a1_refugio', 'a1_paramo', 'a1_bosque', 'a1_cementerio', 'a1_abadia1', 'a1_cata1', 'a2_oasis'];
  const P: Record<string, [number, number, number, number]> = { arcanista: [0, 4, 10, 16], monje: [4, 12, 14, 0], alquimista: [0, 14, 10, 6], cazadora: [0, 16, 10, 4] }, [f, e, v, n] = P[d.clase] ?? P.arcanista; q.fue += f; q.des += e; q.vit += v; q.ene += n; d.puntosHab = 6;
  // la ropa para probarse: de cada tipo una, y sin pedir fuerza (casi), que es para mirarse
  const ROPA: Record<string, string[]> = { arcanista: ['habito_ceremonial', 'cuero_tachonado_ronda', 'loriga_guardia'], monje: ['placas_templo', 'cuero_tachonado_ronda', 'habito_ceremonial'], alquimista: ['placas_templo', 'loriga_guardia', 'habito_ceremonial'], cazadora: ['cuero_tachonado_ronda', 'loriga_guardia', 'habito_ceremonial'] };
  for (const id of [...(ROPA[d.clase] ?? ROPA.monje), 'yelmo_cruzado', 'turbante_desierto', 'guanteletes_malla', 'botas_montar', 'cinturon_malla']) try { const o = crearObjeto(36, 'raro', (b) => b.id === id); if (o.base !== id) continue; o.identificado = true; if (!o.stats.some((q) => q[0] === 'reduc_req')) o.stats.push(['reduc_req', 90] as any); meterEnBolsa(d, o); } catch { /* sin esa base */ }
  return d;
}
/** El mismo héroe a las puertas del Muelle de Kesh: los dos primeros actos hechos, otros seis niveles, y en la bolsa ropa de esa altura para probarse. Todavía no llegó en el barco (`llegoYhuantl3d`): lo primero que ve es esa toma. No toca la partida de nadie. */
export function heroeActo3(clase = 'arcanista'): DatosHeroe {
  const d = heroeActo2(clase), q = d as any, ni = 42; d.id = 'acto3-' + d.clase + '-' + Date.now().toString(36); d.nivel = ni; d.acto = 3; d.zona = 'a3_muelle'; d.oro = 14000; d.actosHechos = [1, 2]; q.llegoYhuantl3d = 0; for (const m of MISIONES) if (m.acto === 2) (d.misiones as any)[m.id] = 3; d.viajes = [...d.viajes, 'a2_dunas', 'a2_ruinas', 'a2_tumbas1', 'a3_muelle'];
  const P: Record<string, [number, number, number, number]> = { arcanista: [0, 4, 10, 16], monje: [4, 12, 14, 0], alquimista: [0, 14, 10, 6], cazadora: [0, 16, 10, 4] }, [f, e, v, n] = P[d.clase] ?? P.monje; q.fue += f; q.des += e; q.vit += v; q.ene += n; d.puntosHab = 12;
  const S = SALIDA[d.clase] ?? SALIDA.arcanista, de = (b: any) => b.arma === S.arma && b.nivel >= 30; { const o = crearUnico(ni, true, de) ?? crearUnico(ni, false, de); if (o) { o.identificado = true; d.equipo.arma = o; } }
  d.bolsa = []; meterEnBolsa(d, pila(crearPocion('vida', 3), 10)); d.cinturon = [pila(crearPocion('vida', 3), 4), pila(crearPocion('vida', 3), 4), pila(crearPocion('mana', 3), 4), pila(crearPocion('mana', 3), 4)];
  const ROPA: Record<string, string[]> = { arcanista: ['vestido_luto', 'placas_templo'], monje: ['placas_templo', 'vestido_luto'], alquimista: ['placas_templo', 'vestido_luto'], cazadora: ['cuero_tachonado_ronda', 'placas_templo'] };
  for (const id of [...(ROPA[d.clase] ?? ROPA.monje), 'yelmo_ahogada', 'mascara_funeraria', 'guanteletes_ahogada', 'botas_ahogada', 'cinturon_malla']) try { const o = crearObjeto(ni, 'raro', (b) => b.id === id); if (o.base !== id) continue; o.identificado = true; if (!o.stats.some((q) => q[0] === 'reduc_req')) o.stats.push(['reduc_req', 90] as any); meterEnBolsa(d, o); } catch { /* sin esa base */ }
  return d;
}
/** Los caminos al Refugio están cerrados y sin la curandera no hay quien venda llaves: una sola vez se le dan seis, para los cofres que las piden. */
export function conLlaves(d: DatosHeroe) { const q = d as any; if (!q.viste3d) { q.viste3d = 1; if (d.clase === 'arcanista') q.traje3d ??= 'mio'; } /* (la arcanista de antes de los trajes sigue como estaba: con la percha del inventario se ve lo que lleva) */ if (q.llaves3d) return; q.llaves3d = 1; meterEnBolsa(d, crearLlave(6)); }
