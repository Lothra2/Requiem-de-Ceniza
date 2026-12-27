// Los efectos de la biblioteca vieja, rehechos (23 dic 2026). Quedaban saliendo por todos lados: el pilar de fuego de bloques blancos, el aro lleno de
// rayitas naranjas, la silueta de muñeco que sube al morir un enemigo, el bloque de hielo de dibujo, la baba verde que rebota, los corazones de la presa,
// las hojas con garabatos verdes. Acá cada uno de esos nombres (`pfx:fx_...`) pide lo que le toca con la materia nueva: el fuego simulado, las púas de
// hielo, lo que salpica, las raíces, y para las muertes el propio cuerpo del que muere hecho alma o hecho ceniza. Se lanza una sola vez por efecto, lo
// pida un héroe, un monstruo o el mundo. `__pfxViejos` vuelve a la biblioteca.
import { E } from '../nucleo/lienzo';
import { lienzoTrabajo } from '../motor/lienzos';
import type { Efecto, Juego } from '../juego/mundo';
import { bolaDeFuego, ondaEn, estallidoEn, columnaEn, polvoEn, nubeEn, vorticeEn, remolinoEn, bolaEn, llamasListas, ponerFx, hogueraDe, type ElFx } from './llamas';
import { coronaEn } from './corona';
import { ondaAire } from './aire';
import { impactoEn } from './impacto';
import { estallaLuz, cortinaEn } from './reventones';
import { dobleDeLuz, pilarDeLuz } from './forma_luz';
import { raizViva } from './raices';
import { novaHielo } from './hielo';
import { prender } from './fuego_especial';

const G = globalThis as any;
export const hayPfxNuevos = () => !G.__pfxViejos && G.__modoAnim === 'b' && llamasListas();
type C2 = CanvasRenderingContext2D; type AP = (x: number, y: number) => [number, number]; interface It { prof: number; draw: () => void; ax: number; ay: number }
const hsh = (a: number, b: number) => { const x = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return x - Math.floor(x); };
const R = Math.random;
let jRef: Juego | null = null;

// ------------------------------------------------------------------ lo que queda en el mundo
interface N { k: 'alma' | 'ceniza' | 'pilar' | 'pluma' | 'enredo'; x: number; y: number; z: number; t: number; d: number; sem: number; w: number; ra: string; im?: { c: HTMLCanvasElement; ox: number; oy: number } | null; vx: number; vy: number; vz: number; sigue?: any }
const vivos: N[] = []; ((globalThis as any).__limpiadores ??= []).push(() => { vivos.length = 0; });
const meter = (q: Partial<N> & { k: N['k']; x: number; y: number; d: number }) => { if (vivos.length > (E.tactil ? 60 : 130)) vivos.shift(); vivos.push({ z: 0, t: 0, sem: Math.floor(R() * 1e5), w: 8, ra: 'oro', vx: 0, vy: 0, vz: 0, ...q }); };
export const pilarEn = (x: number, y: number, w: number, d: number, ra = 'oro', o: { t?: number; sigue?: any } = {}) => { meter({ k: 'pilar', x, y, w, d, ra, t: o.t ?? 0, sigue: o.sigue }); return true; };
export function moverNuevos(j: Juego, dt: number) { jRef = j; for (let i = vivos.length - 1; i >= 0; i--) { const q = vivos[i]; q.t += dt; if (q.t >= q.d) { vivos.splice(i, 1); continue; } if (q.t < 0) continue; if (q.sigue) { q.x = q.sigue.x; q.y = q.sigue.y; } if (q.k === 'pluma') { q.x += (q.vx + Math.sin(q.t * 4 + q.sem) * 0.5) * dt; q.y += (q.vy - Math.sin(q.t * 4 + q.sem) * 0.5) * dt; q.vx *= 1 - 2.4 * dt; q.vy *= 1 - 2.4 * dt; q.vz = Math.max(-26, q.vz - 200 * dt); q.z = Math.max(0, q.z + q.vz * dt); } } }
/** El que acaba de caer en ese sitio, con el último cuadro en que se lo vio de pie. */
function caido(x: number, y: number): any { let b: any = null, d = 1.2; for (const m of (jRef?.monstruos ?? []) as any[]) { if (!m.qVista) continue; const q = Math.hypot(m.x - x, m.y - y); if (q < d && (m.muerto || m.vida <= 0 || q < 0.3)) { d = q; b = m; } } return b; }
function almaDe(e: Efecto, ra: string, k: 'alma' | 'ceniza', d: number) { const m = caido(e.x, e.y); if (!m) return false; const q = m.qVista, im = q.img ? dobleDeLuz(q, ra) : null; if (!im) return false; meter({ k, x: m.x, y: m.y, d, ra, im, w: m.escVista ?? 1 }); return true; }
const ACERO = { o: '#14161c', c: '#aab4c4', l: '#f4f8ff', e: '#5a6474' }, ROJO = { o: '#200404', c: '#e03420', l: '#ffd890', e: '#8a140c' }, POLVO = { o: '#1c140c', c: '#c4a880', l: '#fff0d0', e: '#7a644a' }, ORO = { o: '#2a1604', c: '#f0a828', l: '#fff4c8', e: '#8a540c' };

const TABLA: Record<string, (e: Efecto, s: number) => unknown> = {
  // fuego
  fx_anillo_fuego: (e, s) => ondaEn(e.x, e.y, 3 * s, 'fuego', 0.8), fx_pilar_llamas: (e, s) => { columnaEn(e.x, e.y, s > 0.6); coronaEn(e.x, e.y, 0.9 * Math.max(0.6, s), 'lava', { alto: 34 }); bolaDeFuego(e.x, e.y, 22 * Math.max(0.7, s), 'fuego', { luz: 0.7 }); },
  fx_tornado_fuego: (e, s) => { remolinoEn(e.x, e.y, 30 * s, 1.3, 'fuego', { luz: 0.8 }); ondaEn(e.x, e.y, 1.6 * s); }, fx_meteoro: (e, s) => estallidoEn(e.x, e.y, 2.2 * s), fx_gran_explosion: (e, s) => { estallidoEn(e.x, e.y, 3 * s); ondaAire(e.x, e.y, 5 * s, { z: 20, amp: 1.5, rgb: [255, 170, 90] }); },
  fx_explosion_barril: (e, s) => { estallidoEn(e.x, e.y, 2.3 * s); ondaAire(e.x, e.y, 3.6 * s, { z: 12, amp: 1.15, rgb: [255, 170, 90] }); }, fx_explosion_chica: (e, s) => bolaDeFuego(e.x, e.y, 24 * s, 'fuego', { z: 10 }), fx_aliento_fuego: (e, s) => aliento(e, s, 'fuego'),
  // tierra y aire
  fx_golpe_piso: (e, s) => golpe(e.x, e.y, 2.4 * s), fx_aterrizaje: (e, s) => golpe(e.x, e.y, 1.8 * s), fx_temblor: (e, s) => golpe(e.x, e.y, 2.8 * s), fx_explosion_tierra: (e, s) => { golpe(e.x, e.y, 2 * s); coronaEn(e.x, e.y, 0.9 * s, 'barro', { alto: 34 }); },
  fx_golpe_seco: (e, s) => { impactoEn(e.x, e.y, 26, 1.1 * s, undefined, POLVO); polvoEn(e.x, e.y, 1, null, 0.6); }, fx_humareda: (e, s) => nubeEn(e.x, e.y, 1.3 * s, 0.9, 'ceniza', 0.7), fx_impacto_muro: (e, s) => { impactoEn(e.x, e.y, (e as any).z ?? 30, 0.8 * s, undefined, ORO); polvoEn(e.x, e.y, 0.9, null, 0.5); },
  fx_torbellino_hojas: (e, s) => { vorticeEn(e.x, e.y, 1.35 * s, 0.8, 'hoja', { alfa: 0.5 }); }, fx_tornado: (e, s) => remolinoEn(e.x, e.y, 28 * s, 1.4, 'tierra'), fx_raices_atrapan: (e, s) => meter({ k: 'enredo', x: e.x, y: e.y, d: Math.max(0.8, e.dur ?? 1.6), w: s }),
  // frío y agua
  fx_nova_escarcha: (e, s) => ondaEn(e.x, e.y, 3 * s, 'frio'), fx_vortice_ventisca: (e, s) => vorticeEn(e.x, e.y, 2.4 * s, 1.3, 'nieve'), fx_congelar: (e, s) => { bolaDeFuego(e.x, e.y, 20 * Math.max(0.8, s), 'frio', { z: 16 }); novaHielo(e.x, e.y, 0.85, { quedan: 0.5, alto: 22 }); }, fx_puas_hielo: (e, s) => novaHielo(e.x, e.y, 1.6 * s, { quedan: 0.7 }),
  fx_estallido_hielo: (e, s) => bolaDeFuego(e.x, e.y, 24 * s, 'frio', { z: 14 }), fx_estallido_copos: (e, s) => { bolaDeFuego(e.x, e.y, 22 * s, 'frio', { z: 14 }); polvoEn(e.x, e.y, 1.6 * s, 'nieve', 0.8); }, fx_caida_carambano: (e, s) => { bolaDeFuego(e.x, e.y, 20 * s, 'frio', { z: 6 }); novaHielo(e.x, e.y, 0.9, { quedan: 0.4 }); },
  fx_salpicadura: (e, s) => { coronaEn(e.x, e.y, 0.95 * s, 'agua', { alto: 34, gotas: 30 }); coronaEn(e.x, e.y, 0.5 * s, 'agua', { alto: 52, t: -0.08 }); }, fx_baba: (e, s) => { coronaEn(e.x, e.y, 0.9 * s, 'barro', { alto: 30, gotas: 26 }); coronaEn(e.x, e.y, 0.55 * s, 'veneno', { alto: 44, t: -0.07 }); nubeEn(e.x, e.y, 1, 1.1, 'veneno', 0.5); },
  // sombra y luz
  fx_grieta_invocacion: (e, s) => abre(e.x, e.y, 1.35 * s), fx_surge_del_piso: (e, s) => abre(e.x, e.y, 1.5 * s), fx_explosion_oscura: (e, s) => { bolaDeFuego(e.x, e.y, 34 * s, 'sombra', { z: 14 }); ondaEn(e.x, e.y, 2.2 * s, 'sombra'); }, fx_implosion: (e, s) => { if (!almaDe(e, 'violeta', 'ceniza', 1.2)) bolaDeFuego(e.x, e.y, 20 * s, 'sombra', { z: 20 }); coronaEn(e.x, e.y, 0.8 * s, 'oscuro', { alto: 30, t: -0.1 }); },
  fx_curacion: (e) => cura(e.x, e.y, 'jade'), fx_flor_curativa: (e) => cura(e.x, e.y, 'jade'), fx_curacion_area: (e, s) => { cortinaEn(e.x, e.y, 2.4 * s, 'luz'); cura(e.x, e.y, 'jade'); }, fx_bendicion: (e) => cura(e.x, e.y, 'oro'), fx_aureola: (e) => cura(e.x, e.y, 'oro'),
  fx_ascenso: (e) => { const h = jRef?.heroe as any; pilarEn(e.x, e.y, 15, 1.5, 'oro', { sigue: h && Math.hypot(h.x - e.x, h.y - e.y) < 0.5 ? h : undefined }); cortinaEn(e.x, e.y, 3.2, 'luz'); cortinaEn(e.x, e.y, 1.8, 'luz', { t: -0.22 }); ondaAire(e.x, e.y, 4.6, { z: 26, d: 0.7, amp: 1.5, rgb: [255, 220, 130] }); estallaLuz(e.x, e.y, 34, { z: 46 }); vorticeEn(e.x, e.y, 1.6, 1.3, 'luz', { luz: 0.6 }); },
  fx_aparecer: (e, s) => { pilarEn(e.x, e.y, 7 * s, 0.5, 'espectro'); polvoEn(e.x, e.y, 1.3 * s, null, 0.7); }, fx_desaparecer: (e, s) => { pilarEn(e.x, e.y, 7 * s, 0.45, 'espectro'); }, fx_recoger: (e) => estallaLuz(e.x, e.y, 11, { z: 26 }),
  // el ladrido de Thor: tres golpes de aire desde el pecho del perro, el polvo que levanta y la luz que sube por el héroe (el escudo que le da)
  fx_ladrido: (e) => { const h = jRef?.heroe as any; ondaAire(e.x, e.y, 4.6, { z: 16, n: 3, cada: 0.15, amp: 1.1, rgb: [176, 208, 255] }); polvoEn(e.x, e.y, 1.6, null, 0.75); estallaLuz(e.x, e.y, 13, { z: 22, alfa: 0.7 }); if (h) { pilarEn(h.x, h.y, 11, 0.95, 'azul', { t: -0.12, sigue: h }); cortinaEn(h.x, h.y, 1.5, 'luz', { t: -0.12, alfa: 0.7 }); } },
  // el golpe
  fx_critico: (e, s) => impactoEn(e.x, e.y, (e as any).z || 34, 1.7 * s, undefined, ROJO), fx_chispa_golpe: (e, s) => impactoEn(e.x, e.y, (e as any).z || 30, 1.1 * s, undefined, ORO), fx_parada: (e, s) => { impactoEn(e.x, e.y, (e as any).z || 40, 1.5 * s, undefined, ACERO); }, fx_bloqueo_escudo: (e, s) => impactoEn(e.x, e.y, (e as any).z || 38, 1.3 * s, undefined, ACERO),
  // las muertes: el cuerpo que se vio de pie
  fx_alma_sube: (e) => almaDe(e, 'animas', 'alma', 1.7), fx_desintegrar: (e) => almaDe(e, 'espectro', 'ceniza', 1.3), fx_muerte_helada: (e) => { almaDe(e, 'hielo', 'ceniza', 0.6); bolaDeFuego(e.x, e.y, 26, 'frio', { z: 22 }); novaHielo(e.x, e.y, 0.9, { quedan: 0.7, alto: 20 }); },
  fx_plumas: (e) => { for (let i = 0; i < 14; i++) { const a = R() * 6.28, v = 0.8 + 2.2 * R(); meter({ k: 'pluma', x: e.x, y: e.y, z: 24 + 20 * R(), d: 1.4 + R(), vx: Math.cos(a) * v, vy: Math.sin(a) * v, vz: 30 + 60 * R(), ra: 'pluma' }); } polvoEn(e.x, e.y, 0.9, 'ceniza', 0.5); },
};
/** Los que ya cuenta otro (la marca de la presa, la carga del rayo, el robo de vida, los que solo eran un muñeco alrededor del héroe). */
const FUERA = new Set(['fx_aturdido', 'fx_presteza', 'fx_furia', 'fx_presa_marcada', 'fx_robo_vida', 'fx_esporas', 'fx_ardiendo', 'fx_arco_chispas']);
function golpe(x: number, y: number, r: number) { polvoEn(x, y, r); ondaAire(x, y, r * 1.3, { z: 5, amp: 1 }); }
function cura(x: number, y: number, ra: string) { const h = jRef?.heroe as any; pilarEn(x, y, 9, 0.85, ra, { sigue: h && Math.hypot(h.x - x, h.y - y) < 0.5 ? h : undefined }); if (ra === 'oro') cortinaEn(x, y, 1.2, 'luz'); }
/** El piso que se abre para que salga alguien: la brea que salta, las lenguas moradas en corro y el humo negro que gira adentro. */
function abre(x: number, y: number, r: number) { coronaEn(x, y, r * 0.8, 'oscuro', { alto: 26 }); vorticeEn(x, y, r, 0.9, 'sombra', { alfa: 0.75 }); polvoEn(x, y, r * 1.1, 'sombra', 0.6); for (let i = 0; i < 7; i++) { const a = (i / 7) * 6.283 + R() * 0.4, [h] = hogueraDe(10 + 7 * R(), i); ponerFx(h, 'sombra', x + Math.cos(a) * r * 0.85, y + Math.sin(a) * r * 0.85, { t: -0.04 * i, d: 0.9 + 0.5 * R(), luz: i % 3 ? 0 : 0.6, sem: i * 37 }); } }
/** Un chorro desde el sitio hacia `dir` (ocho rumbos): bolas cada vez más grandes que se encienden una tras otra. */
function aliento(e: Efecto, s: number, el: ElFx) { if ((e as any).hab === 'palma_dragon') return; const a = ((e.dir ?? 0) * Math.PI) / 4, vx = Math.cos(a), vy = Math.sin(a); for (let i = 0; i < 6; i++) bolaDeFuego(e.x + vx * (0.7 + i * 0.62), e.y + vy * (0.7 + i * 0.62), (11 + i * 4.2) * s, el, { z: 26 - i * 2, t: -i * 0.045, luz: i % 2 ? 0 : 0.7 }); }

/**
 * (25 dic 2026) Los del mundo, sin `pfx:` (los que piden los monstruos, los jefes y el piso): aros de neón de un punto, el pentagrama morado, la mancha de fuego difusa que quedaba cortada
 * en franjas contra una estatua (las puntas de las llamas por detrás aunque el fuego estuviera delante). Cada uno pide su materia, y el piso que arde son llamas paradas cada una en su sitio
 * (`prender`), que se frenan contra lo alto (mundo/tapa.ts). Los de un poder con su propio dibujo no llegan acá: los para antes el de su clase. `__fxMundoViejos` vuelve a los de antes.
 */
const HUESO = { o: '#1c1610', c: '#d8ccb0', l: '#fffaf0', e: '#8a7c60' }, rayoCae = (x: number, y: number, s: number) => { const j = jRef as any; ondaEn(x, y, 1.3 * s, 'rayo'); estallaLuz(x, y, 16 * s, { z: 8 }); if (j) j.efectos.push({ id: 'arco_cadena', x: x + (R() - 0.5), y: y - 0.8, x2: x, y2: y, t: 0, dir: 0, escala: 1, z: 0, dur: 0.32, za: 240 + R() * 60, zb: 0, suelo: true, cielo: true, sem: Math.floor(R() * 1e6) }); };
const MUNDO: Record<string, (e: Efecto, s: number) => unknown> = {
  onda_aterrizaje: (e, s) => golpe(e.x, e.y, 1.5 * s), grito_guerra: (e, s) => { ondaAire(e.x, e.y, 3.2 * s, { z: 18, n: 3, cada: 0.12, amp: 1.05 }); polvoEn(e.x, e.y, 1.5 * s, null, 0.6); }, polvo_carga: (e, s) => polvoEn(e.x, e.y, 0.9 * s, null, 0.7), tornado: (e, s) => remolinoEn(e.x, e.y, 28 * s, 1.4, 'tierra'),
  suelo_ardiente: (e) => prender(e.x, e.y, Math.max(0.9, Math.min(3.4, 2.1 * (e.escala || 1))), false, undefined, e.dur ?? 3), crater_ardiente: (e) => prender(e.x, e.y, Math.max(0.9, Math.min(3, 1.7 * (e.escala || 1))), false, undefined, e.dur ?? 3), llanto_animas: (e) => prender(e.x, e.y, Math.max(0.9, Math.min(3, 1.7 * (e.escala || 1))), true, undefined, e.dur ?? 2.4),
  explosion_fuego: (e, s) => { if (!(e as any).hab) { estallidoEn(e.x, e.y, 1.7 * s); ondaAire(e.x, e.y, 3 * s, { z: 14, amp: 1.05, rgb: [255, 170, 90] }); } }, pilar_infernal: (e, s) => { columnaEn(e.x, e.y, s > 0.7); coronaEn(e.x, e.y, 0.9 * Math.max(0.6, s), 'lava', { alto: 34 }); }, aliento_infernal: (e, s) => aliento(e, s, 'fuego'),
  // (27 dic 2026) Cómo sube lo que llama cada jefe: salía el mismo aro de llamas violetas en los seis. Ozmaren rompe la roca al rojo, la Abadesa lo levanta de la ceniza y el incienso, Khamer-Ul de
  // la arena, Hjaldur del hielo, la Campana del agua y Aun-Saar de un haz de su luz.
  surge_brasa: (e, s) => { columnaEn(e.x, e.y); coronaEn(e.x, e.y, 1.1 * s, 'lava', { alto: 36, gotas: 26 }); polvoEn(e.x, e.y, 1.5 * s, 'ceniza', 0.7); prender(e.x, e.y, 0.9, false, undefined, 1.5); ondaAire(e.x, e.y, 2.6 * s, { z: 8, amp: 1, rgb: [255, 130, 60] }); },
  surge_ceniza: (e, s) => { bolaDeFuego(e.x, e.y, 20 * s, 'vela', { z: 6, luz: 0.8 }); polvoEn(e.x, e.y, 1.7 * s, 'ceniza', 0.85); nubeEn(e.x, e.y, 1.2 * s, 1.5, 'incienso', 0.65); coronaEn(e.x, e.y, 0.8 * s, 'oscuro', { alto: 26, gotas: 16 }); },
  surge_arena: (e, s) => { remolinoEn(e.x, e.y, 26 * s, 1.1, 'arena'); polvoEn(e.x, e.y, 1.9 * s, 'arena', 0.9); golpe(e.x, e.y, 1.3 * s); },
  surge_escarcha: (e, s) => { novaHielo(e.x, e.y, 1.15 * s, { quedan: 0.7, alto: 26 }); bolaDeFuego(e.x, e.y, 22 * s, 'frio', { z: 8 }); polvoEn(e.x, e.y, 1.7 * s, 'nieve', 0.8); },
  surge_marea: (e, s) => { coronaEn(e.x, e.y, 1.35 * s, 'agua', { alto: 40, gotas: 34 }); coronaEn(e.x, e.y, 0.7 * s, 'agua', { alto: 64, t: -0.08 }); vorticeEn(e.x, e.y, 1.5 * s, 1, 'agua', { alfa: 0.7 }); },
  surge_gloria: (e, s) => { pilarEn(e.x, e.y, 9 * s, 0.75, 'oro'); cortinaEn(e.x, e.y, 1.6 * s, 'luz'); estallaLuz(e.x, e.y, 18 * s, { z: 10 }); polvoEn(e.x, e.y, 1.3 * s, null, 0.6); },
  circulo_invocacion: (e, s) => abre(e.x, e.y, 1.05 * s), maldicion_sombra: (e, s) => { vorticeEn(e.x, e.y, 1.3 * s, 0.9, 'sombra', { alfa: 0.8 }); coronaEn(e.x, e.y, 0.9 * s, 'oscuro', { alto: 24 }); }, paso_sombrio: (e, s) => { nubeEn(e.x, e.y, 0.9 * s, 0.7, 'sombra', 0.8); pilarEn(e.x, e.y, 6 * s, 0.4, 'violeta'); },
  destello_teleporte: (e, s) => { pilarEn(e.x, e.y, 9 * s, 0.5, 'violeta'); estallaLuz(e.x, e.y, 12 * s, { z: 30 }); polvoEn(e.x, e.y, 1.1 * s, 'sombra', 0.6); }, pilar_luz: (e, s) => { pilarEn(e.x, e.y, 13 * s, 1, 'oro'); cortinaEn(e.x, e.y, 1.5 * s, 'luz'); }, castigo: (e, s) => { pilarEn(e.x, e.y, 10 * s, 0.6, 'oro'); estallaLuz(e.x, e.y, 18 * s, { z: 10 }); polvoEn(e.x, e.y, 1.2 * s, null, 0.7); },
  chispas_curacion: (e) => cura(e.x, e.y, 'jade'), subida_nivel: (e, s) => TABLA.fx_ascenso(e, s), alma_ascendente: (e, s) => TABLA.fx_alma_sube(e, s), nova_escarcha: (e, s) => ondaEn(e.x, e.y, 2.6 * s, 'frio'), impacto_rayo: (e, s) => { ondaEn(e.x, e.y, 1 * s, 'rayo'); estallaLuz(e.x, e.y, 12 * s, { z: 14 }); }, relampago: (e, s) => rayoCae(e.x, e.y, s), trueno: (e, s) => rayoCae(e.x, e.y, 1.2 * s),
  nube_veneno: (e, s) => nubeEn(e.x, e.y, 1.3 * s, Math.max(0.8, e.dur ?? 1.6), 'veneno', 0.8), estallido_cadaver: (e, s) => { coronaEn(e.x, e.y, 1.1 * s, 'sangre', { alto: 40, gotas: 30 }); coronaEn(e.x, e.y, 0.6 * s, 'sangre', { alto: 58, t: -0.06 }); polvoEn(e.x, e.y, 1, 'sangre', 0.5); }, estallido_enredaderas: (e, s) => { meter({ k: 'enredo', x: e.x, y: e.y, d: Math.max(0.9, e.dur ?? 1.5), w: 1.5 * s }); polvoEn(e.x, e.y, 1.3 * s, 'hoja', 0.7); },
  muro_llamas: (e) => { if (!(e as any).hab) prender(e.x, e.y, Math.max(0.8, Math.min(2.6, 1.2 * (e.escala || 1))), false, undefined, e.dur ?? 2.5); },
  estallido_esquirlas: (e, s) => { bolaDeFuego(e.x, e.y, 20 * s, 'frio', { z: 14 }); novaHielo(e.x, e.y, 0.8 * s, { quedan: 0.5, alto: 18 }); }, nova_veneno: (e, s) => { ondaEn(e.x, e.y, 2.4 * s, 'veneno'); coronaEn(e.x, e.y, 1.6 * s, 'veneno', { alto: 22 }); }, impacto_veneno: (e, s) => coronaEn(e.x, e.y, 0.7 * s, 'veneno', { alto: 30, gotas: 20 }),
  impacto_sagrado: (e, s) => { estallaLuz(e.x, e.y, 14 * s, { z: 24 }); cortinaEn(e.x, e.y, 0.9 * s, 'luz'); }, nova_sangre: (e, s) => { coronaEn(e.x, e.y, 2 * s, 'sangre', { alto: 30, gotas: 34 }); polvoEn(e.x, e.y, 1.8 * s, 'sangre', 0.5); }, chispas_metal: (e, s) => impactoEn(e.x, e.y, (e as any).z || 34, 1 * s, undefined, ACERO),
  impacto_hueso: (e, s) => impactoEn(e.x, e.y, (e as any).z || 30, 1.1 * s, undefined, HUESO), chispas_carne: (e, s) => impactoEn(e.x, e.y, (e as any).z || 30, 0.9 * s, undefined, ROJO), salpicadura_sangre: (e, s) => coronaEn(e.x, e.y, 0.5 * s, 'sangre', { alto: 26, gotas: 18, z: (e as any).z || 0 }),
};
const hechos = new WeakSet<object>();
/** true si este efecto de la biblioteca vieja ya no se dibuja (y, la primera vez, lanza lo que va en su lugar). */
export function pfxNuevo(e: Efecto): boolean {
  if (!hayPfxNuevos()) return false; if (!e.id.startsWith('pfx:')) { const f = G.__fxMundoViejos ? undefined : MUNDO[e.id]; if (!f) return false; if (!hechos.has(e)) { hechos.add(e); if (e.t < 0.5) f(e, Math.max(0.4, Math.min(1.8, e.escala || 1))); } return true; } const id = e.id.slice(4); if (FUERA.has(id)) return true; const f = TABLA[id]; if (!f) return false; if (!hechos.has(e)) { hechos.add(e); if (e.t < 0.5) f(e, Math.max(0.4, Math.min(1.8, e.escala || 1))); } return true;
}

// ------------------------------------------------------------------ lo que vuela
const PROY: Record<string, { el: ElFx; r: number; hielo?: boolean }> = { fx_aliento_fuego: { el: 'fuego', r: 11 }, fx_bola_fuego: { el: 'fuego', r: 9 }, fx_aliento_escarcha: { el: 'nieve', r: 11, hielo: true }, fx_chorro_agua: { el: 'agua', r: 10 }, fx_rayo_arcano: { el: 'gas', r: 9 }, fx_drenar_almas: { el: 'animas', r: 10 }, fx_proyectil_magico: { el: 'sombra', r: 8 }, fx_orbe_vacio: { el: 'sombra', r: 10 }, fx_orbe_agua: { el: 'agua', r: 9 } };
export function proyectilNuevo(ctx: C2, p: any, px: number, py: number): boolean {
  if (!hayPfxNuevos() || typeof p.efecto !== 'string' || !p.efecto.startsWith('pfx:')) return false; const q = PROY[p.efecto.slice(4)]; if (!q) return false; const y = py - 34 - (p.z ? 0 : 0), nace = Math.min(1, 0.4 + p.t * 6);
  ctx.save(); ctx.globalCompositeOperation = 'source-over'; ctx.imageSmoothingEnabled = false; bolaEn(ctx, q.el, px, y, p.vx, p.vy, q.r * nace, p.t + (p.id ?? 0) * 0.13);
  if (q.hielo) { const sx = p.vx - p.vy, sy = (p.vx + p.vy) / 2, l = Math.hypot(sx, sy) || 1; for (let i = 0; i < 5; i++) { const v = ((p.t * 3 + i * 0.21) % 1), X = Math.round(px - (sx / l) * v * 30 + Math.sin(i * 2.4 + p.t * 9) * 5), Y = Math.round(y - (sy / l) * v * 30 + Math.cos(i * 3.1 + p.t * 9) * 4); ctx.globalAlpha = 1 - v; ctx.fillStyle = '#16385a'; ctx.fillRect(X - 1, Y - 1, 4, 4); ctx.fillStyle = '#bfe6fa'; ctx.fillRect(X, Y, 2, 2); ctx.fillStyle = '#ffffff'; ctx.fillRect(X, Y, 1, 1); } }
  ctx.restore(); return true;
}

// ------------------------------------------------------------------ los estados sobre el cuerpo (maldito, con miedo, sangrando)
const CAL = ['.#####.', '#######', '#..#..#', '#..#..#', '###.###', '.#####.', '.#.#.#.'];
/** Un cráneo de siete puntos con los ojos encendidos. */
function craneo(ctx: C2, x: number, y: number, c: string, s: string, ojo: string, a: number) { x = Math.round(x) - 3; y = Math.round(y) - 3; const a0 = ctx.globalAlpha; ctx.globalAlpha = a0 * a; ctx.fillStyle = '#08040c'; ctx.fillRect(x, y - 1, 7, 9); ctx.fillRect(x - 1, y, 9, 6); CAL.forEach((f, j) => { for (let i = 0; i < 7; i++) if (f[i] === '#') { ctx.fillStyle = i > 4 || j > 4 ? s : c; ctx.fillRect(x + i, y + j, 1, 1); } }); ctx.fillStyle = ojo; ctx.fillRect(x + 1, y + 3, 1, 1); ctx.fillRect(x + 5, y + 3, 1, 1); ctx.globalAlpha = a0; }
/** true si el estado lo dibuja este módulo. `alto` del cuerpo en pantalla, `cab` la fila de la cabeza. */
export function estadoNuevo(ctx: C2, id: string, sem: number, px: number, py: number, ancho: number, cab: number, t: number): boolean {
  if (!hayPfxNuevos()) return false; const alto = Math.max(20, py - cab);
  if (id === 'fx_maldito') { // jirones negros con el filo morado que le dan la vuelta y la calavera chica encima
    ctx.save(); for (let i = 0; i < 4; i++) { const g = t * (1.5 + 0.2 * i) + i * 1.57 + sem, base = py - alto * (0.2 + 0.2 * i); for (let k = 0; k < 9; k++) { const a = g - k * 0.13, s = Math.sin(a); if (s < -0.25) continue; const X = Math.round(px + Math.cos(a) * ancho * 0.56), Y = Math.round(base + s * 4 - k * 0.6), w = Math.max(1, Math.round(3.2 - k * 0.32)); ctx.globalAlpha = (1 - k / 9) * Math.min(1, (s + 0.25) * 2.4) * 0.85; ctx.fillStyle = '#0c0614'; ctx.fillRect(X - 1, Y - 1, w + 2, w + 1); ctx.fillStyle = k < 3 ? '#a868e8' : '#5c2c98'; ctx.fillRect(X, Y, w, 1); } }
    ctx.globalAlpha = 1; craneo(ctx, px, cab - 9 + Math.sin(t * 2.2 + sem) * 1.5, '#b8a8c8', '#6c5c84', Math.sin(t * 6 + sem) > -0.3 ? '#e090ff' : '#8038c0', 0.92); ctx.restore(); return true; }
  if (id === 'fx_confundido') { // el miedo: el aire helado que le sale de encima, a tirones
    ctx.save(); for (let i = 0; i < 5; i++) { const v = (t * 0.9 + i * 0.2 + sem * 0.13) % 1, x0 = px + (hsh(i, sem) - 0.5) * ancho * 0.9, y0 = cab + 8 - v * 26; for (let k = 0; k < 8; k++) { const X = Math.round(x0 + Math.sin(k * 0.9 + t * 11 + i * 2) * 1.6), Y = Math.round(y0 + k * 1.6); ctx.globalAlpha = Math.sin(v * Math.PI) * (1 - k / 8) * 0.85; ctx.fillStyle = '#0c1018'; ctx.fillRect(X - 1, Y, 3, 2); ctx.fillStyle = k < 3 ? '#e8f0ff' : '#8c9cc4'; ctx.fillRect(X, Y, 1, 2); } } ctx.restore(); return true; }
  if (id === 'fx_sangrando') { // la herida que gotea: caen de verdad y revientan en el piso
    ctx.save(); for (let i = 0; i < 4; i++) { const f = t * 1.15 + i * 0.27 + sem * 0.31, n = Math.floor(f), v = f - n, x0 = Math.round(px + (hsh(n * 3 + i, sem) - 0.5) * ancho * 0.6), h0 = alto * (0.4 + 0.3 * hsh(i, n)), tc = 0.62; if (v < tc) { const u = v / tc, Y = Math.round(py - h0 * (1 - u * u)); ctx.fillStyle = '#2a0204'; ctx.fillRect(x0 - 1, Y - 2, 3, 5); ctx.fillStyle = '#a81414'; ctx.fillRect(x0, Y - 2, 1, 4); ctx.fillStyle = '#ff6a50'; ctx.fillRect(x0, Y, 1, 1); } else { const u = (v - tc) / (1 - tc), w = Math.round(1 + 4 * u); ctx.globalAlpha = 1 - u; ctx.fillStyle = '#7a0c0c'; ctx.fillRect(x0 - w, py, w * 2 + 1, 1); ctx.fillStyle = '#c42418'; ctx.fillRect(x0 - w, py - 1 - Math.round(3 * u * (1 - u) * 4), 1, 1); ctx.fillRect(x0 + w, py - 1 - Math.round(3 * u * (1 - u) * 4), 1, 1); ctx.globalAlpha = 1; } } ctx.restore(); return true; }
  return id === 'fx_presa_marcada' || id === 'fx_ralentizado';
}

// ------------------------------------------------------------------ dibujo
/** Un paño de ruido para deshacer algo a puntos: ocho grados, de casi nada a todo. */
let panos: HTMLCanvasElement[] | null = null;
function pano(g: number) { if (!panos) { panos = []; const v = new Float32Array(64 * 64); for (let i = 0; i < v.length; i++) { const x = i & 63, y = i >> 6; v[i] = hsh(x >> 1, y >> 1) * 0.65 + hsh(x, y + 90) * 0.35; } for (let k = 1; k <= 8; k++) { const c = document.createElement('canvas'); c.width = c.height = 64; const g2 = c.getContext('2d')!, im = g2.createImageData(64, 64), o = new Uint32Array(im.data.buffer); for (let i = 0; i < o.length; i++) if (v[i] < k / 8.2 || k === 8) o[i] = 0xffffffff; g2.putImageData(im, 0, 0); panos.push(c); } } return panos[Math.max(0, Math.min(7, g))]; }
function dib(ctx: C2, q: N, aP: AP, parte: number) {
  const [X, Y] = aP(q.x, q.y), px = Math.round(X), py = Math.round(Y), u = q.t / q.d; ctx.save(); ctx.imageSmoothingEnabled = false; ctx.globalCompositeOperation = 'source-over';
  if (q.k === 'pilar') { const a = Math.min(1, q.t / 0.07) * Math.min(1, (1 - u) * 2.2), w = q.w * (u > 0.6 ? 1 - (u - 0.6) * 1.6 : 0.7 + 0.3 * Math.min(1, q.t / 0.12)); pilarDeLuz(ctx, px, py, w, 246 * Math.min(1, q.t / 0.08), q.t, q.ra, a); }
  else if (q.k === 'pluma') { const g = Math.sin(q.t * 5 + q.sem), a = Math.min(1, (q.d - q.t) * 2.5), y = py - Math.round(q.z); ctx.globalAlpha = a; ctx.fillStyle = '#0c0a0c'; ctx.fillRect(px - 3, y - 1, 7, 3); ctx.fillStyle = q.sem % 3 ? '#4a4650' : '#8a848c'; ctx.fillRect(px - 2, y + (g > 0 ? 0 : 1), 5, 1); ctx.fillStyle = '#c8c2c4'; ctx.fillRect(px + (g > 0 ? 0 : -1), y, 2, 1); }
  else if (q.k === 'enredo') { const sube = Math.min(1, q.t / 0.13), baja = Math.max(0, (q.t - (q.d - 0.28)) / 0.28); for (let i = 0; i < 8; i++) { const an = (i / 8) * 6.2832 + (q.sem % 7) * 0.4, sa = Math.sin(an); if ((parte === 1) === sa > 0) continue; const rx = Math.cos(an) * 11 * q.w, h = (26 + 14 * hsh(i, q.sem)) * q.w, s = raizViva(h, 3.2 * q.w + 1, -Math.sign(rx || 1) * (0.6 + 0.4 * hsh(q.sem, i)), i + (q.sem % 5), { savia: 0.7 }), hv = Math.round(s.oy * Math.max(0, Math.min(1, sube * 1.2 - i * 0.02)) * (1 - baja)); if (hv < 3) continue; ctx.drawImage(s.c, 0, 0, s.c.width, hv, Math.round(px + rx - s.ox), Math.round(py + sa * 5.5 * q.w - hv), s.c.width, hv); } }
  else if (q.im) { const s = q.im, W = s.c.width, H = s.c.height, e = q.w, x0 = Math.round(px - s.ox * e), y0 = Math.round(py - s.oy * e);
    if (q.k === 'alma') { // el alma: su mismo cuerpo de luz que se despega, sube ondeando y se afina por abajo
      const z = 104 * u ** 1.35, a = Math.min(1, q.t / 0.18) * Math.min(1, (1 - u) * 1.8) * 0.66, paso = 2, fila = (y: number) => Math.round(y0 + y * e - z + (y / H) ** 2 * 26 * u); for (let y = 0; y < H; y += paso) { const v = y / H, o = Math.sin(q.t * 4.2 + y * 0.09) * (1 + 7 * u) * (0.35 + 0.8 * v), aa = a * Math.max(0, 1 - Math.max(0, v - (1 - u * 0.75)) * 3.2); if (aa < 0.04) continue; ctx.globalAlpha = aa; const f0 = fila(y), f1 = fila(Math.min(H, y + paso)); if (f1 > f0) ctx.drawImage(s.c, 0, y, W, Math.min(paso, H - y), Math.round(x0 + o), f0, Math.round(W * e), f1 - f0); } // (de fila a fila sin hueco: al estirarse quedaban rayas negras)
      ctx.globalAlpha = a; for (let i = 0; i < 9; i++) { const v = (q.t * 0.7 + hsh(i, q.sem)) % 1; ctx.fillStyle = i & 1 ? '#d0fcf0' : '#44b0ac'; ctx.fillRect(Math.round(px + (hsh(q.sem, i) - 0.5) * 34 * e + Math.sin(q.t * 3 + i) * 4), Math.round(py - 10 - v * (60 + z)), i % 3 ? 1 : 2, i % 3 ? 1 : 2); } }
    else { // la ceniza: el cuerpo encendido se deshace de los pies a la cabeza y sus pedazos suben
      const t = lienzoTrabajo(W, H); t.c.globalCompositeOperation = 'copy'; t.c.drawImage(s.c, 0, 0); t.c.globalCompositeOperation = 'destination-out'; const n = 10, hh = Math.ceil(H / n); for (let i = 0; i < n; i++) { const g = Math.floor((u * 1.9 - (1 - (i + 0.5) / n) * 0.85) * 8); if (g < 0) continue; const p = pano(g); for (let X2 = 0; X2 < W; X2 += 64) t.c.drawImage(p, 0, 0, 64, Math.min(64, hh), X2, i * hh, 64, Math.min(64, hh)); } t.c.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = Math.min(1, (1 - u) * 3); ctx.drawImage(t.cv, 0, 0, W, H, x0, y0 - Math.round(u * 5), Math.round(W * e), Math.round(H * e)); const C = q.ra === 'hielo' ? ['#dcf2fc', '#68a4cc'] : q.ra === 'violeta' ? ['#e8ccff', '#9450ec'] : ['#d4e0ff', '#6484e8']; for (let i = 0; i < 26; i++) { const v0 = hsh(i, q.sem), t0 = (1 - v0) * 0.45, v = (u - t0) / 0.55; if (v < 0 || v > 1) continue; ctx.globalAlpha = 1 - v; ctx.fillStyle = C[i & 1]; const g = i % 4 ? 1 : 2; ctx.fillRect(Math.round(px + (hsh(q.sem, i) - 0.5) * W * e * 0.6 + Math.sin(q.t * 4 + i) * 5 * v + v * 10 * (hsh(i, 3) - 0.3)), Math.round(py - v0 * H * e * 0.85 - v * 38), g, g); } } }
  ctx.restore();
}
export function itemsNuevos(ctx: C2, aP: AP): It[] { const out: It[] = []; for (const q of vivos) { if (q.t < 0) continue; if (q.k === 'enredo') { out.push({ prof: q.x + q.y - 0.05, ax: q.x, ay: q.y, draw: () => dib(ctx, q, aP, 1) }, { prof: q.x + q.y + 0.14, ax: q.x, ay: q.y, draw: () => dib(ctx, q, aP, 2) }); continue; } out.push({ prof: q.x + q.y + (q.k === 'pilar' ? -0.06 : 0.12), ax: q.x, ay: q.y, ...(q.k === 'pilar' ? { caja: [-q.w - 34, -256, q.w + 34, 34] } : {}), draw: () => dib(ctx, q, aP, 0) }); } return out; }
const CL: Record<string, [number, number, number]> = { oro: [255, 212, 120], jade: [110, 230, 150], espectro: [130, 160, 255], azul: [90, 140, 255], animas: [96, 216, 208], violeta: [160, 100, 255], hielo: [150, 210, 255] };
export function lucesNuevos(aP: AP): { id: string; x: number; y: number; h: number; r: number; c: [number, number, number]; k: number }[] { return vivos.filter((q) => q.t >= 0 && (q.k === 'pilar' || q.k === 'alma' || q.k === 'ceniza')).slice(0, 10).map((q) => { const [x, y] = aP(q.x, q.y), u = q.t / q.d; return { id: 'nu' + q.sem, x, y, h: q.k === 'pilar' ? 40 : 40 + 90 * u, r: q.k === 'pilar' ? 70 + q.w * 7 : 74, c: CL[q.ra] ?? CL.oro, k: Math.min(1, q.t / 0.08) * (1 - u) * (q.k === 'pilar' ? 0.85 : 0.5) }; }); }
G.__pfxNuevos = { TABLA, vivos, pilarEn };
