// La arcanista con la que se prueba el acto 1 en 3D: lista para pelear, con sus poderes repartidos y una vara que alumbra.
import { nuevoHeroe, meterEnBolsa, pila, type DatosHeroe } from '../juego/heroe';
import { crearBase, crearObjeto, crearPocion, crearUnico } from '../juego/objetos';
import { crearLlave } from '../juego/objetos_d2';
import { BASES } from '../datos/objetos_datos';
import { HABILIDADES } from '../datos/clases';
export function heroeActo1(): DatosHeroe {
  const d = nuevoHeroe('arcanista', 'Arcanista'); d.id = 'acto1-3d'; d.nivel = 30; d.xp = 0; d.acto = 1; d.zona = 'a1_paramo'; d.oro = 5000; d.misiones = { m1_hambre: 1 }; (d as any).vioCarta1 = true; d.viajes = ['a1_refugio', 'a1_paramo'];
  d.ene += 70; d.vit += 60; d.des += 20; for (const h of HABILIDADES) if (h.clase === 'arcanista') d.habs[h.id] = h.definitiva ? 3 : h.tipo === 'pasiva' ? 3 : 5;
  const vara = crearUnico(30, true, (b) => b.arma === 'baculo') ?? crearUnico(30, false, (b) => b.arma === 'baculo'); const base = BASES.filter((b) => b.arma === 'baculo' && b.nivel <= 30).sort((a, b) => b.nivel - a.nivel)[0]; const o = vara ?? (base ? crearObjeto(30, 'raro', (b) => b === base) : null); if (o) { o.identificado = true; d.equipo.arma = o; }
  for (const [c, f] of [['pecho', (b: any) => b.casilla === 'pecho' || b.tipo === 'pecho'], ['botas', (b: any) => b.casilla === 'botas' || b.tipo === 'botas']] as const) { try { const q = crearObjeto(28, 'raro', (b) => f(b) && b.nivel <= 30); if (q) { q.identificado = true; (d.equipo as any)[c] = q; } } catch { /* sin eso */ } }
  d.izq = 'ataque'; d.der = 'bola_fuego'; d.atajos = ['bola_fuego', 'meteoro', 'nova_escarcha', 'rayo_cadena', 'muro_fuego', 'ventisca', 'tempestad', 'combustion', 'paso_tormenta', 'furia_firmamento']; d.cinturon = [pila(crearPocion('vida', 2), 4), pila(crearPocion('vida', 2), 4), pila(crearPocion('mana', 2), 4), pila(crearPocion('mana', 2), 4)]; meterEnBolsa(d, pila(crearPocion('vida', 2), 10)); void crearBase; return d;
}
/** Los caminos al Refugio están cerrados y sin la curandera no hay quien venda llaves: una sola vez se le dan seis, para los cofres que las piden. */
export function conLlaves(d: DatosHeroe) { const q = d as any; if (q.llaves3d) return; q.llaves3d = 1; meterEnBolsa(d, crearLlave(6)); }
