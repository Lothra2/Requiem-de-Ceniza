// El héroe del modo B que no miente (prueba de movimiento, 4 dic 2026). Rick con un templario: llevaba una vara y nada en la mano
// izquierda, y en el mundo salía con espada y escudo: mientras el pintor del 3D (motor/pintor.ts, `pintarConB`) pintaba el equipo
// nuevo se veía el horneado de salida (o el equipo anterior), porque cada acción pasaba a lo nuevo recién con sus 8 rumbos.
// Ahora, con una firma que no es la horneada, lo que se dibuja es siempre de la firma de ahora: el rumbo pedido si ya está, si no
// el rumbo pintado más cercano de la misma acción, si no el reposo más cercano, y si todavía no hay nada, la silueta oscura con su
// canto de brasa (la de heroe_cuadros.ts). Además el pintor va primero por lo que se está viendo (`vistaHeroe`) y la página del
// 3D se calienta al entrar al juego, así el primer rumbo sale en 1 a 2 s. `__heroeMienteB` vuelve a lo de antes.
import type { Juego } from '../juego/mundo';
import type { Cuadro } from '../motor/assets';
import { cuadrosDeFirma, firmaVivosAhora, parcialB, deFirmaB } from '../motor/pintor';
import { motorB, armarB, cuadroB } from '../motor/pintor_b';
import { vueloActivo } from '../motor/vuelo_b';
import { cuerpoDe, equipoDibujo } from '../juego/heroe';
import { silueta } from './heroe_cuadros';
import { memoriaJusta } from '../motor/memoria_tactil';

const D8 = ['s', 'so', 'o', 'no', 'n', 'ne', 'e', 'se'];
const W_ = () => globalThis as any;
const modoB = () => W_().__modoAnim === 'b';
/** Lo que se ve del héroe en este cuadro (el pintor del B lo pinta primero). */
export const vistaHeroe = { acc: 'quieto', dir: 's', t: 0 };
/** Para las pruebas: de dónde salió lo dibujado en el último cuadro. */
export const fuenteVeraz = { ult: '', n: { propio: 0, vecino: 0, reposo: 0, silueta: 0 } as Record<string, number> };
const silLista = new WeakMap<Cuadro[], Cuadro[]>();
let caliente = false;

function cercano(firma: string, acc: string, dir: string): Cuadro[] | null {
  const i0 = D8.indexOf(dir); if (i0 < 0) return null;
  for (const k of [1, 7, 2, 6, 3, 5, 4]) { const v = cuadrosDeFirma(firma, acc, D8[(i0 + k) % 8]); if (v && v.length) return v; }
  return null;
}

export function veraz(j: Juego, fs: Cuadro[], acc: string, dir: string): Cuadro[] {
  if (!modoB() || W_().__heroeMienteB || !fs.length) return fs;
  // (teléfono, 5 dic: si el 3D no puede andar en este aparato, motor/pintor_b.ts, va lo horneado del diseño en vez de la silueta para siempre)
  if (W_().__pintorBMuerto) return fs;
  Object.assign(vistaHeroe, { acc, dir, t: performance.now() / 1000 });
  // la página del 3D se calienta al entrar: se carga y pinta un cuadro (el primero de todos compila los sombreadores, 1,5 a 2 s)
  // (teléfono: no se calienta para el héroe horneado: la página del 3D son 100 a 150 MB justo al entrar a la zona; se abre cuando hay equipo que pintar)
  if (!caliente && !W_().__motorBFrio && !(memoriaJusta() && ((j as any).firma ?? 'base') === 'base')) { caliente = true; const d = j.heroe.d; setTimeout(() => { if (vueloActivo() && !W_().__calentarDoble) return; /* (27 dic 2026: con el héroe en vuelo la página ya está caliente, y armarlo aquí con otra clave obligaba a armarlo de nuevo en el cuadro siguiente: un cuarto de segundo parado a los 2,5 s de entrar) */ void motorB().then((w) => { const rc = W_().__capaB?.recetas?.[d.clase]?.quieto; if (!rc) return; const t0 = performance.now(); try { armarB(w, d.clase, cuerpoDe(d), equipoDibujo(d)); cuadroB(w, rc, 0, 's', 45); } catch { /* nada */ } W_().__calentarB = Math.round(performance.now() - t0); }).catch(() => { caliente = false; }); }, 2500); }
  const firma = (j as any).firma as string | undefined;
  if (!firma || firma === 'base') return fs;
  const q0 = fs[0];
  // ¿lo que va a salir ya es de esta firma? (cualquier rumbo: caminando escena.ts puede tomar el de al lado o el fino)
  const mio = (a: string) => { for (const d of D8) { const v = cuadrosDeFirma(firma, a, d); if (v && v.includes(q0)) return true; } return false; };
  // (la corrida del B: el rumbo fino impar de este equipo también es suyo, render/carrera_fina.ts; `__corridaVieja` lo de antes)
  if (!q0.atlas && !W_().__corridaVieja && deFirmaB(q0) === firma) { fuenteVeraz.ult = 'propio'; fuenteVeraz.n.propio++; return fs; }
  if (!q0.atlas && (mio(acc) || firmaVivosAhora() === firma)) { fuenteVeraz.ult = 'propio'; fuenteVeraz.n.propio++; return fs; }
  const v = cuadrosDeFirma(firma, acc, dir);
  if (v && v.length) { fuenteVeraz.ult = 'propio'; fuenteVeraz.n.propio++; return v; }
  // (lo que va pintado de este rumbo, aunque le falten cuadros: el primero sale en cuanto está)
  const pa = W_().__sinParcialB ? null : parcialB(firma, acc, dir) ?? (acc !== 'quieto' && !cercano(firma, acc, dir) ? parcialB(firma, 'quieto', dir) : null);
  if (pa && pa.length) { fuenteVeraz.ult = 'parcial'; fuenteVeraz.n.parcial = (fuenteVeraz.n.parcial ?? 0) + 1; return pa; }
  // (23 dic 2026, video de Rick en el iPhone: "va como de lado") el rumbo manda: si falta esta acción en este rumbo, va otra del mismo rumbo
  // (la carrera con su andar, el andar con su carrera, el golpe con su reposo) antes que el cuerpo girado a 45°. `__vecinoVeraz` lo de antes
  if (!W_().__vecinoVeraz) for (const a of acc === 'correr' ? ['caminar', 'quieto'] : acc === 'caminar' ? ['correr', 'quieto'] : ['quieto']) { const s = cuadrosDeFirma(firma, a, dir); if (s && s.length) { fuenteVeraz.ult = 'suplente'; fuenteVeraz.n.suplente = (fuenteVeraz.n.suplente ?? 0) + 1; return s; } }
  const c = cercano(firma, acc, dir);
  if (c) { fuenteVeraz.ult = 'vecino'; fuenteVeraz.n.vecino++; return c; }
  const r = cuadrosDeFirma(firma, 'quieto', dir) ?? cercano(firma, 'quieto', dir);
  if (r && r.length) { fuenteVeraz.ult = 'reposo'; fuenteVeraz.n.reposo++; return r; }
  // (18 dic 2026, Rick en el iPhone: "sigo teniendo al personaje en negro cuando cambia algo en la ropa". En el teléfono el 3D tarda
  // mucho más que en el PC, y si su página se cae no termina nunca: la silueta oscura se quedaba todo ese rato. Ahora, mientras se pinta,
  // va lo de antes (el equipo anterior o el diseño de la clase), nunca negro. `__siluetaVerazB` vuelve a la silueta)
  if (!W_().__siluetaVerazB) { fuenteVeraz.ult = 'anterior'; fuenteVeraz.n.anterior = (fuenteVeraz.n.anterior ?? 0) + 1; return fs; }
  fuenteVeraz.ult = 'silueta'; fuenteVeraz.n.silueta++;
  // (sin `hoja`: el arma viva iba pintada donde estaba el arma de otro equipo; sin el equipo no hay arma que arda)
  let sl = silLista.get(fs); if (!sl) { sl = fs.map((q) => (W_().__siluetaConArma ? silueta(q) : { ...silueta(q), hoja: undefined })); silLista.set(fs, sl); }
  return sl;
}
(globalThis as any).__fuenteVeraz = fuenteVeraz;
(globalThis as any).__vistaHeroeB = vistaHeroe;
