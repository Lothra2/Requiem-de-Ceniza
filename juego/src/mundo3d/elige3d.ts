// Con quién se juega: los cinco alrededor de la última fogata, cada uno en lo suyo, con Santa Oria ardiendo al otro lado del valle. Se mira a uno y la cámara se le arrima; se lo elige, muestra quién es, dice lo suyo y se va
// a jugar con él. Cada uno lleva puesto lo de su partida y dice por dónde va. Acá no se borra nada: empezar de cero pone una partida nueva delante y la de antes sigue estando.
import * as T from 'three';
import { ctx, E, W, H, MW, MH, ESCALA, SEGURO, enMundo, pulso } from '../nucleo/lienzo';
import { boton } from '../ui/comun';
import { medirGotico, textoGotico } from '../ui/texto_gotico';
import { Sonido } from '../audio/sonido';
import { ensayarVoz, decirUna, type Momento } from '../audio/voz';
import { crearJuego, crearThor, type Juego } from '../juego/mundo';
import type { DatosHeroe } from '../juego/heroe';
import { m3, RAIZ, entrar3d, alista3d, type Mundo3D } from './escena3d';
import { Entrada3D, ss, mz, type Toma } from './entrada3d';
import { Catedral3D } from './catedral3d';
import { HEROES3D, ponHeroe3d, sinCuerpo3d, type Heroe3D } from './heroes3d';
import { heroeActo1 } from './demo';
import { actoDe } from './muestra';
import { PLANOS3 } from './mapas/acto3';
import { PLANOS4 } from './mapas/lista4';
import { MISIONES } from '../mundo/actos';
import { zonaDibujada } from './mapas';
import { ECHADO, FOGATA, RAMA, SITIOS } from './mapas/fogata';
import { HalconHogar } from './halcon_hogar';
import { TIPO } from './materia';
import type { Ent } from '../juego/mundo';
import { METRO } from './medidas';
import { NUBE } from './volumen';

/** Lo que se dice de cada uno, y qué dice él al ser elegido (de sus frases grabadas: momento y cuál). */
const DICE: Record<string, { que: [string, string]; quien: [string, string]; voz: [Momento, number] }> = {
  arcanista: { que: ['Fuego, hielo y rayo. Pega de lejos y a muchos.', 'Fire, ice and lightning. She strikes many, from afar.'], quien: ['Escribió todo lo que sabe del fuego. Falta lo que el fuego sabe de ella.', 'She wrote down all she knows of fire. What fire knows of her is still missing.'], voz: ['jefe_visto', 1] },
  monje: { que: ['Las manos y nada más. Rápido, y pegado al enemigo.', 'His hands and nothing else. Fast, and up close.'], quien: ['Dejó de rezar la noche en que calló la campana. Desde entonces pega.', 'He stopped praying the night the bell fell silent. Since then, he hits.'], voz: ['legendario', 1] },
  alquimista: { que: ['Frascos, humo y virotes. Quema el terreno y remata.', 'Flasks, smoke and bolts. He burns the ground, then finishes.'], quien: ['Quiso destilar la muerte y le salió fuego. Le gustó más.', 'He tried to distill death and got fire instead. He liked it better.'], voz: ['legendario', 1] },
  cazadora: { que: ['Arco, trampas y un halcón. Mata de lejos y en silencio.', 'Bow, traps and a hawk. She kills from afar, in silence.'], quien: ['Siguió un rastro de ceniza hasta Santa Oria. Las huellas eran las suyas.', 'She followed a trail of ash to Santa Oria. The footprints were her own.'], voz: ['cadaver', 0] }, // «Seguí mi propio rastro»: cierra lo que dice su cartel
  templario: { que: ['Espada, escudo y fe. Aguanta delante de todos y no cede.', 'Sword, shield and faith. He stands in front of everyone and does not yield.'], quien: ['Enterró a su orden, uno por uno. Nadie lo relevó de la guardia.', 'He buried his order, one by one. No one ever relieved him of the watch.'], voz: ['nivel', 1] }, // «La orden vive en mí»
  berserker: { que: ['Hacha de dos manos, gritos y furia. Cuanto más sangra, más pega.', 'A two-handed axe, warcries and fury. The more he bleeds, the harder he hits.'], quien: ['Salió del norte con siete barcos y llegó uno. Canta por los otros seis.', 'He left the north with seven ships and one arrived. He sings for the other six.'], voz: ['nivel', 1] }, // «La sangre corre más caliente»
};
/** Lo que se dice si hay una partida de alguien que hoy no está. */
const NO_VINO: Record<string, [string, string]> = { cazadora: ['La cazadora hoy no vino al fuego. Su partida sigue guardada y te espera.', 'The huntress did not come to the fire today. Her save is kept and waits for you.'], templario: ['El templario hoy no vino al fuego. Su partida sigue guardada y te espera.', 'The templar did not come to the fire today. His save is kept and waits for you.'], berserker: ['El berserker hoy no vino al fuego. Su partida sigue guardada y te espera.', 'The berserker did not come to the fire today. His save is kept and waits for you.'] };
interface Uno { h: Heroe3D; partidas: DatosHeroe[]; cual: number; ent: Ent; x: number; z: number; y: number; giro: number; k: number; luz: { x: number; y: number; z: number; r: number; c: [number, number, number]; id: number }; caja: [number, number, number, number] }
/** Adónde mira la cámara: nadie elegido, alguien mirado, alguien elegido. */
/* (con el templario son cinco: la vista se corre a la derecha, se ladea menos hacia quien se mira y en una pantalla cuadrada se aleja más, para que entren todos) */ const CINCO = HEROES3D.length > 4, SEIS = HEROES3D.length > 5; /* (con el berserker, seis: los de la izquierda ceden hacia su orilla y la vista se corre con ellos) */
const LEJOS: Toma = { t: 0, f: 1, d: SEIS ? -0.1 : CINCO ? 0.72 : 0.1, a: 1.9, az: 0, el: 3.4, D: SEIS ? 16.3 : CINCO ? 15.7 : 15.5, fov: 40, baja: 0.02 }, CUADRA = SEIS ? 1.4 : 1.62 /* (con seis, en el iPad, la primera y el último quedaban cortados) */, aire5 = () => (CINCO ? Math.max(1, (1.78 * H) / W) / Math.max(1, (CUADRA * H) / W) : 1), vuelta = (x: number) => Math.atan2(Math.sin(x), Math.cos(x));
const ef = (id: string, o: any) => { try { Sonido.efecto(id, o); } catch { /* sin sonido */ } };

class Elige3D extends Entrada3D {
  v: Toma = { ...LEJOS }; foco = 0; elegido = -1; te = 0; private yo = 0; private rx = 0; private ry = 0; private hogar: Uno['luz']; halcon: HalconHogar | null = null;
  constructor(M: Mundo3D, cat: Catedral3D | null, j: Juego, public U: Uno[]) {
    super(M, null, j); this.cat = cat; if (cat) { M.escena.add(cat.o); cat.prende(M.poder.nubes); for (let i = 0; i < 90; i++) { cat.paso(0.1, M.poder.nubes); M.poder.nubes.mueve(0.1, 1.2, 0.6); } this.abreVista(); }
    for (const u of U) M.fijas.push(u.luz); M.varaLuz = 0.5;
    // la luz del fuego, que late (las lenguas son de la hoguera), y un resplandor que se le mueve adentro
    const [qx, qz] = ((M.z as any).plano?.extra.fuego ?? [this.x, this.z]) as [number, number], y = M.altura(qx + 0.5, qz + 0.5); M.poder.nubes.echa({ x: qx + 0.5, y: y + 0.6, z: qz + 0.5, r: 0.8, cl: NUBE.bola, k: 0.16, est: 0.9, vy: 1, dur: 1e9, fija: true }); this.hogar = { x: qx + 0.9, y: y + 3, z: qz + 0.9, r: 30, c: [8, 3.2, 0.85], id: 8099 }; M.fijas.push(this.hogar);
  }
  /** Los árboles que se cruzan delante de la catedral no salen: a los lados la enmarcan. */
  private abreVista() { const M = this.M, g = this.cat!, c = this.encuadra(0, 0, 1280, 720).position.clone(), an = (x: number, z: number) => Math.atan2(x - c.x, z - c.z), q = g.punto(0, 0, 24), m = an(q.x, q.z); let a0 = 0, a1 = 0; for (const x of [-17, 17]) for (const z of [0, 58]) { const p = g.punto(x, 0, z), d = vuelta(an(p.x, p.z) - m); a0 = Math.min(a0, d); a1 = Math.max(a1, d); } for (const s of M.arboles) { if (s.n === undefined) continue; const l = Math.hypot(s.x - c.x, s.z - c.z), d = vuelta(an(s.x, s.z) - m), r = (s.m.alto * s.talla * 0.36) / Math.max(1, l); if (d + r > a0 && d - r < a1) { this.quitados.push(s.n); M.pz.pon(s.n, 3, 1); } } }
  private clip(e: Ent, ...n: string[]): { c: string; dur: number } { const a = this.M.actores.get(e); for (const q of n) { const k = a?.c.md.clips.get(q) as any; if (k) return { c: q, dur: k.dur }; } return { c: 'quieto', dur: (a?.c.md.clips.get('quieto') as any)?.dur ?? 4 }; }
  override paso(dt: number, j: Juego) {
    this.t += dt; this.yo += dt; const M = this.M, U = this.U; this.cat?.paso(dt, M.poder.nubes); M.vistaCine = true; if (this.elegido >= 0) this.te += dt;
    U.forEach((u, i) => {
      const e = u.ent as any, a = M.actores.get(u.ent), es = i === this.elegido, f = es ? 1 : this.elegido >= 0 ? 0 : i === this.foco ? 0.7 : 0.16; u.k += (f - u.k) * Math.min(1, dt * 5); e.x = u.x; e.y = u.z; e.dir = 's'; e.acc = 'quieto'; u.luz.c = (u as any).brasa ? [1.5 + 2.9 * u.k, 0.74 + 1.5 * u.k, 0.30 + 0.72 * u.k] : [2.6 * u.k, 2.3 * u.k, 2.1 * u.k];
      if (a) { if (es) { /* (ella todavía no tiene el suyo: levanta la vara y la prende contra el piso, como al llegar) */ const q = this.clip(u.ent, 'elegido', 'entrada', 'quieto_2'), t0 = q.c === 'entrada' ? 2.75 : 0; a.actua = { clip: q.c, t: Math.min(q.dur - 0.02, t0 + this.te), giro: u.giro + vuelta(Math.PI / 4 - u.giro) * ss(0, 0.7, this.te) }; } else { const q = this.clip(u.ent, 'fogata', 'quieto'), r = this.clip(u.ent, 'fogata_2', 'quieto'), y = this.yo + i * 1.7, v = r.c === 'fogata_2' ? y % (q.dur * 2 + r.dur) : 0; /* (quien tiene dos cosas que hacer junto al fuego hace una dos veces y después la otra: el templario limpia la hoja y reza) */ a.actua = v > q.dur * 2 ? { clip: r.c, t: v - q.dur * 2, giro: u.giro } : { clip: q.c, t: (v || y) % q.dur, giro: u.giro }; } }
    });
    if (this.halcon) { const i = U.findIndex((u) => u.h.clase === 'cazadora'), f = this.elegido >= 0 ? this.elegido : this.foco, th = j.monstruos.find((m) => (m as any).invocaId === 'thor'); this.ojo.copy(f === i ? this.cam.position : this.ojo.set(U[f].x, U[f].y + 2.5, U[f].z)); this.halcon.paso(dt, this.ojo, th ?? null, this.elegido === i ? this.te : -1, Math.PI * 0.75 + 0.3); /* (se va por delante, hacia Santa Oria) */ }
    M.varaLuz = mz(0.1, 0.55, U.find((u) => u.ent === (j.heroe as any))?.k ?? 0);
    { const th = j.monstruos.find((m) => (m as any).invocaId === 'thor'), a = th && M.actores.get(th as any); if (th && a) { const v = this.en(ECHADO.f, ECHADO.d, 0); /* (al lado del monje, con el fuego de costado: delante de las llamas el resplandor lo lavaba) */ th.x = v.x; th.y = v.z; th.acc = 'quieto'; const q = this.clip(th as any, 'echado', 'quieto'); a.actua = { clip: q.c, t: this.yo % q.dur, giro: Math.PI / 4 + ECHADO.gira }; } }
    for (let n = Math.random() < dt * 26 ? 1 : 0; n--;) { const v = this.en(-6 + Math.random() * 20, (Math.random() - 0.5) * 26, 0.4 + Math.random() * 9), q = Math.random() < 0.3; M.motas.echa({ x: v.x, y: v.y, z: v.z, vx: 0.5 + Math.random() * 0.5, vy: q ? 0.5 : -0.35 - Math.random() * 0.3, vz: 0.2 + Math.random() * 0.4, dur: 3 + Math.random() * 3, r: q ? 5 : 0.2, g: q ? 1.7 : 0.19, b: q ? 0.35 : 0.2, ta: q ? 0.024 : 0.032, gr: 0, roce: 0.2 }); }
    { const t = this.yo, q = 1 + 0.1 * Math.sin(t * 9.1) + 0.07 * Math.sin(t * 14.7 + 1) + 0.05 * Math.sin(t * 23 + 2); this.hogar.c = [8 * q, 3.2 * q, 0.85 * q]; if (Math.random() < dt * 14) M.motas.echa({ x: this.hogar.x - 0.4 + (Math.random() - 0.5), y: this.hogar.y - 1.4 + Math.random(), z: this.hogar.z - 0.4 + (Math.random() - 0.5), vx: 0.5, vy: 2 + Math.random() * 2, vz: 0.3, dur: 1.2 + Math.random() * 1.8, r: 6, g: 2.1, b: 0.4, ta: 0.024, gr: -0.6, roce: 0.6 }); }
    // la cámara: se arrima a quien se mira, y al elegido lo busca de frente
    const u = U[this.elegido >= 0 ? this.elegido : this.foco], s = SITIOS[u.h.clase], X: Toma = this.elegido >= 0 ? { ...LEJOS, f: s.f, d: s.d, a: 2.75, az: 7, el: 2.4, D: 8.2, fov: 36, baja: 0.1, ...(u.h.clase === 'monje' || u.h.clase === 'berserker' ? { D: 10.4, fov: 28.6, az: u.h.clase === 'monje' ? 4 : -9 } : null) /* (junto a él arde el fuego: de más lejos y con más tele queda fuera del cuadro, que de cerca eran tablas de color) */ } : { ...LEJOS, d: LEJOS.d + s.d * (CINCO ? 0.06 : 0.14), az: -s.d * 0.6, D: (SEIS ? 15.6 : CINCO ? 14.9 : 14.7) * aire5() }, k = Math.min(1, dt * (this.elegido >= 0 ? 2.6 : 2)); for (const n of ['f', 'd', 'a', 'az', 'el', 'D', 'fov', 'baja'] as const) this.v[n] += (X[n] - this.v[n]) * k;
    if (!E.tactil && this.elegido < 0) { this.rx += ((E.x / W - 0.5) * 1.6 - this.rx) * Math.min(1, dt * 2); this.ry += ((E.y / H - 0.5) * 1 - this.ry) * Math.min(1, dt * 2); } else { this.rx *= 1 - Math.min(1, dt * 2); this.ry *= 1 - Math.min(1, dt * 2); }
  }
  override encuadra(_x: number, _y: number, w: number, h: number): T.PerspectiveCamera {
    const c = this.cam, q = this.v, t = this.yo, Q = this.en(q.f, q.d + Math.sin(t * 0.5) * 0.05, q.a + Math.sin(t * 0.7 + 2) * 0.03), az = q.az + Math.sin(t * 0.31) * 0.35 - (this.rx ?? 0), el = q.el + Math.sin(t * 0.43 + 4) * 0.14 + (this.ry ?? 0), ra = ((45 + az) * Math.PI) / 180, re = (el * Math.PI) / 180, D = q.D * Math.max(1, CUADRA / (w / h)) /* (en una pantalla cuadrada se aleja para que entren los tres) */;
    c.fov = q.fov; c.aspect = w / h; c.near = 0.3; c.far = D + 810; c.position.copy(Q).add(new T.Vector3(Math.sin(ra) * Math.cos(re), Math.sin(re), Math.cos(ra) * Math.cos(re)).multiplyScalar(D)); { const g = this.M.t.altura(c.position.x, c.position.z) + 0.6; if (c.position.y < g) c.position.y = g; } c.up.set(0, 1, 0); c.lookAt(Q); c.updateProjectionMatrix(); c.projectionMatrix.elements[9] = 2 * (q.baja - (E.tactil && this.elegido < 0 ? 0.055 : 0)); /* (en el teléfono los letreros ocupan más: todo un poco más arriba) */ c.projectionMatrixInverse.copy(c.projectionMatrix).invert(); c.updateMatrixWorld(true); this.S = 0; this.M.lejania = 1; this.M.aireCine = 0.24; if (this.cat) { this.fuego(this.M.fuegoCielo); } return c;
  }
  private ojo = new T.Vector3();
  override tira() { this.halcon?.tira(); this.halcon = null; super.tira(); }
  /** Dónde se ve cada uno (en puntos de la interfaz), para tocarlo y para poner su nombre. */
  cajas() { const c = this.cam, v = new T.Vector3(), P = (x: number, y: number, z: number): [number, number] => { v.set(x, y, z).project(c); return [(v.x * 0.5 + 0.5) * W, (0.5 - v.y * 0.5) * H]; }; for (const u of this.U) { const al = 1.8 * METRO * u.h.talla, a = P(u.x, u.y, u.z), b = P(u.x, u.y + al, u.z), l = Math.abs(P(u.x + 0.85, u.y + 1, u.z - 0.85)[0] - a[0]); u.caja = [a[0] - l, b[1] - H * 0.02, l * 2, a[1] - b[1] + H * 0.03]; } }
}

export interface AlElegir { /** a jugar: con esta partida, o con una nueva de esta clase (`acto`: por cuál empieza la nueva) */ juega(clase: string, d: DatosHeroe | null, acto?: number): void; /** de vuelta a la portada */ vuelve: (() => void) | null }
let L: Elige3D | null = null, J: Juego | null = null, al: AlElegir | null = null, entra = 0, sale = 0, pregunta: false | 'cero' | 'dos' = false, falta = '', nueva = false, acto = 1, botones: [number, number, number, number][] = [];
export const eligiendo = () => !!L;
const copia = <X,>(q: X): X => JSON.parse(JSON.stringify(q));
/** Con la pantalla de carga puesta: el sitio, los cinco con lo suyo puesto y la catedral. */
export async function armaElige(partidas: DatosHeroe[], idi: 0 | 1, hace: AlElegir, avance: (k: number) => void) {
  cierraElige(); al = hace; falta = partidas.find(sinCuerpo3d)?.clase ?? ''; const de = (c: string) => partidas.filter((p) => p.clase === c), z = zonaDibujada(FOGATA, 4242)!, F = [z.W / 2 + 0.5, z.H / 2 + 0.5]; ponHeroe3d('arcanista');
  const U = HEROES3D.map((h): Uno => { const s = SITIOS[h.clase], P = de(h.clase); return { h, partidas: P, cual: 0, ent: null as any, x: F[0] - 0.7071 * s.f + 0.7071 * s.d, z: F[1] - 0.7071 * s.f - 0.7071 * s.d, y: 0, giro: Math.PI / 4 - (s.mira * Math.PI) / 180, k: 0, luz: null as any, caja: [0, 0, 0, 0] }; });
  const juego = (u: Uno) => crearJuego(copia(u.partidas[0] ?? heroeActo1(u.h.clase)), idi); J = juego(U[0]); J.zona = z; U.forEach((u, i) => { u.ent = (i ? juego(u).heroe : J!.heroe) as any; u.ent.x = u.x; u.ent.y = u.z; if (u.h.clase === 'berserker' && !u.partidas[0]) (u.ent as any).d.equipo.arma = undefined; /* (sin partida asa la carne en su hacha de siempre, y no en la que le toque al empezar) */ }); crearThor(J);
  await entrar3d(z, (k) => avance(k * 0.9)); const M = m3.M!; for (const u of U) { u.y = M.altura(u.x, u.z); const s = SITIOS[u.h.clase], x = F[0] - 0.7071 * (s.f - 3.4) + 0.7071 * (s.d * 0.86), w = F[1] - 0.7071 * (s.f - 3.4) - 0.7071 * (s.d * 0.86); u.luz = { x, y: u.y + 5.6, z: w, r: 10, c: [0, 0, 0], id: 8100 + U.indexOf(u) }; }
  /* (el berserker mira el fuego con la cabeza baja: su luz no le cae de arriba, que era darle en la espalda y en el casco. Sale de la brasa, baja, adelante y cálida, y está siempre) */ for (const u of U) if (u.h.clase === 'berserker') { const s = SITIOS.berserker, f = s.f - 2.2, d = s.d + 1.5; u.luz.x = F[0] - 0.7071 * f + 0.7071 * d; u.luz.z = F[1] - 0.7071 * f - 0.7071 * d; u.luz.y = u.y + 1.5; u.luz.r = 6.5; (u as any).brasa = true; }
  M.elenco = U.slice(1).map((u) => [u.ent, u.h.clase, { tipo: TIPO.heroe, tinte: [1, 1, 1], talla: u.h.talla, ropa: true, cerca: true, d: (u.ent as any).d }]);
  const X = J.heroe.x, Y = J.heroe.y; J.heroe.x = F[0]; J.heroe.y = F[1]; const y0 = M.altura(F[0], F[1]), S = 40, D = 262; let cat: Catedral3D | null = null; try { cat = await Catedral3D.trae(RAIZ + 'catedral.bin', F[0] - 0.7071 * D + 0.7071 * S, y0 + 13, F[1] - 0.7071 * D - 0.7071 * S); } catch (e) { console.warn('sin catedral', e); }
  L = new Elige3D(M, cat, J, U); { const r = (z as any).plano?.extra.rama as [number, number] | undefined, rx = (r?.[0] ?? 0) + 0.5, rz = (r?.[1] ?? 0) + 0.5; if (r) L.halcon = await HalconHogar.trae(M, RAIZ, rx, M.altura(rx, rz) + 3.62, rz, Math.atan2(...RAMA.mira)).catch(() => null); } J.heroe.x = X; J.heroe.y = Y; L.foco = Math.max(0, U.findIndex((u) => u.partidas.includes(partidas[0]))); if (!partidas.length) L.foco = 1; entra = 0; sale = 0; pregunta = false; nueva = false; acto = 1; for (const u of U) ensayarVoz((u.ent as any).d, idi, ...DICE[u.h.clase].voz);
  avance(0.94); await alista3d(); cuadro(0.016, true); cuadro(0.016, true); avance(1);
}
export function cierraElige() { if (L) { try { L.tira(); } catch { /* era de otro mundo */ } } L = null; J = null; al = null; }
function cuadro(dt: number, tapado = false) { const e = L!, M = m3.M!, j = J!; e.paso(dt, j); enMundo(() => { const w = Math.ceil(MW) + 2, h = Math.ceil(MH) + 2, c = e.encuadra(0, 0, w + (w % 2), h + (h % 2)), f = M.dibuja(j, dt, (j.heroe.x - j.heroe.y) * 16, (j.heroe.x + j.heroe.y) * 8 - 30, MW, MH, false, c); if (tapado) return; ctx.save(); ctx.imageSmoothingEnabled = false; ctx.globalCompositeOperation = 'copy'; ctx.drawImage(f.img, MW / 2 - f.w / 2 - f.rx, MH / 2 - f.h / 2 - f.ry, f.w, f.h); ctx.restore(); }); e.cajas(); }
const horas = (d: DatosHeroe) => { const m = Math.floor(((d as any).jugado ?? 0) / 60); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}`; }, hechas = (d: DatosHeroe, a: number) => MISIONES.filter((m) => m.acto === a && (d.misiones as any)?.[m.id] === 3).length;
const ROMANO = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
/** A qué actos se puede saltar con alguien nuevo: los que ya se pisan. */
const SALTA = (): { a: number; a_: string; id: string }[] => [{ a: 2, a_: 'Sahrim', id: 'elige_si' }, ...(PLANOS3.a3_muelle ? [{ a: 3, a_: 'Yhuantl', id: 'elige_tres' }] : []), ...(PLANOS4.a4_fortin ? [{ a: 4, a_: 'Hrimgard', id: 'elige_cuatro' }] : [])];
const enFila = (L: string[], y: string) => (L.length < 2 ? L[0] : L.slice(0, -1).join(', ') + y + L[L.length - 1]);
/** Por dónde va una partida: nivel, tiempo y misiones del acto en que está. */
export const resumenDe = (d: DatosHeroe): [string, string] => { const a = actoDe(d), n = MISIONES.filter((m) => m.acto === a).length, r = ROMANO[a - 1], h = hechas(d, a); return [`Nivel ${d.nivel} · Acto ${r} · ${horas(d)} · ${h} de ${n} misiones`, `Level ${d.nivel} · Act ${r} · ${horas(d)} · ${h} of ${n} quests`]; };
/** Un cuadro de la pantalla. */
export function pasoElige(dt: number) {
  const e = L, j = J, M = m3.M; if (!e || !j || !M) return; const en = j.idi === 1, T2 = (q: [string, string]) => q[en ? 1 : 0]; entra += dt; const clic = E.clicIzq && entra > 0.5 && !sale; E.clicIzq = E.clicDer = false; cuadro(dt); const U = e.U, u = U[e.foco];
  const l = (v: number) => v / ESCALA, ta = E.tactil, bh = Math.max(ta ? l(44) : 32, H * 0.055), ml = Math.max(16, l(Math.max(SEGURO.l, ta ? 24 : 0))), mr = Math.max(16, l(Math.max(SEGURO.r, ta ? 24 : 0))), mb = Math.max(ta ? 10 : 18, l(SEGURO.b + (ta ? 4 : 0))), tb = ta ? Math.max(15, l(12.5)) : Math.max(12, Math.min(19, H * 0.0255));
  botones = []; const en1 = (b: [number, number, number, number]) => E.x >= b[0] && E.x <= b[0] + b[2] && E.y >= b[1] && E.y <= b[1] + b[3], pon = (s: string, x: number, y: number, w: number, tono: string, id: string) => { botones.push([x, y, w, bh]); const antes = E.clicIzq; E.clicIzq = clic; const si = boton(s, x, y, w, bh, { gotico: true, tono: tono as any, tam: tb, id }); E.clicIzq = antes; if (si) ef('click', { vol: 0.8 }); return si; };
  const elige = (cero: boolean, a = 1) => { if (sale) return; nueva = cero || !u.partidas.length; acto = a; e.elegido = e.foco; e.te = 0; sale = 0.0001; pregunta = false; ef('campana', { vol: 0.5, tono: 0.5 }); ef('fuego_lanzar', { vol: 0.5, tono: 0.8 }); setTimeout(() => decirUna((u.ent as any).d, j.idi, ...DICE[u.h.clase].voz), 380); }, va = (n: number) => { if (sale || n === e.foco) return; e.foco = n; ef('click', { vol: 0.35, tono: 0.7 }); };
  const kE = ss(0.1, 0.9, entra) * (sale ? 1 - ss(0, 0.35, sale) : 1); ctx.save();
  if (kE > 0.01) {
    // la sombra de abajo, para leer
    { const g = ctx.createLinearGradient(0, H * 0.66, 0, H); g.addColorStop(0, 'rgba(2,2,4,0)'); g.addColorStop(0.42, 'rgba(2,2,4,.66)'); g.addColorStop(1, 'rgba(2,2,4,.93)'); ctx.globalAlpha = kE; ctx.fillStyle = g; ctx.fillRect(0, H * 0.66, W, H * 0.34 + 2); }
    const tt = Math.max(16, Math.min(38, H * 0.05)); textoGotico(T2(['¿Quién lleva la Marca?', 'Who bears the Mark?']), W / 2, Math.max(tt * 1.5, l(SEGURO.t ?? 0) + tt * 1.3), tt, { alin: 'center', tono: 'hueso' as any, max: W * 0.8 });
    if (falta) textoGotico(T2(NO_VINO[falta] ?? NO_VINO.cazadora), W / 2, Math.max(tt * 1.5, l(SEGURO.t ?? 0) + tt * 1.3) + tt * 0.95, Math.max(ta ? l(11) : 12, Math.min(20, H * 0.0255)), { alin: 'center', tono: 'oro' as any, max: W * 0.9 }); // (`__sinCazadora3d` o `__sinTemplario3d`, con una partida de quien no está)
    // el nombre de cada uno, sobre su cabeza (el mirado va abajo en grande)
    { const t = Math.max(12, Math.min(22, H * 0.03)), L = U.filter((_, i) => i !== e.foco).map((q) => ({ q, x: q.caja[0] + q.caja[2] / 2, w: medirGotico(q.h.nombre, t).w })).sort((a, b) => a.x - b.x), m0 = Math.max(6, l(SEGURO.l)), m1 = W - Math.max(6, l(SEGURO.r)); ctx.globalAlpha = kE * 0.8;
      for (let n = 0; n < 5; n++) { for (let k = 1; k < L.length; k++) { const a = L[k - 1], b = L[k], f = (a.w + b.w) / 2 + t - (b.x - a.x); if (f > 0) { a.x -= f / 2; b.x += f / 2; } } for (const o of L) o.x = Math.max(m0 + o.w / 2, Math.min(m1 - o.w / 2, o.x)); } /* (son cinco: dos nombres nunca se tocan ni se salen, aunque sus dueños estén cerca del borde) */
      for (const o of L) textoGotico(o.q.h.nombre, o.x, o.q.caja[1] - t * 0.6, t, { alin: 'center', tono: 'ceniza' as any }); ctx.globalAlpha = kE; }
    const d = u.partidas[u.cual] ?? null, tn = Math.max(22, Math.min(54, H * 0.07)), ts = Math.max(ta ? l(11) : 12, Math.min(20, H * 0.0255)), yB = H - mb - bh, y3 = yB - ts * 0.95, y2 = y3 - ts * 1.5, yN = y2 - ts * 1.6, nom = T2(u.h.elige);
    if (!pregunta) {
      textoGotico(nom, W / 2, yN, tn, { alin: 'center', tono: 'brasa' as any, brillo: 0.55, max: W * 0.66 }); textoGotico(T2(DICE[u.h.clase].que), W / 2, y2, ts, { alin: 'center', tono: 'hueso' as any, max: W * 0.86 });
      ctx.globalAlpha = kE * 0.8; textoGotico(d ? T2(resumenDe(d)) : T2(DICE[u.h.clase].quien), W / 2, y3, ts, { alin: 'center', tono: (d ? 'oro' : 'ceniza') as any, max: W * 0.9 }); ctx.globalAlpha = kE;
      const bw = Math.max(H * 0.34, l(ta ? 150 : 0)), be = Math.max(H * 0.25, l(ta ? 118 : 0)), g = Math.max(10, H * 0.018); if (pon(d ? T2(['Seguir', 'Continue']) : T2(['Empezar', 'Begin']), W / 2 - bw / 2, yB, bw, 'brasa', 'elige_va')) elige(false);
      if (d && pon(T2(['De cero', 'Start over']), W / 2 + bw / 2 + g, yB, be, 'ceniza', 'elige_cero')) pregunta = 'cero'; if (!(globalThis as any).__sinActo2directo && pon(T2(PLANOS3.a3_muelle ? ['Otro acto', 'Other act'] : ['Acto II', 'Act II']), W / 2 + bw / 2 + g + (d ? be + g : 0), yB, be * 0.86, 'oro', 'elige_dos')) pregunta = 'dos'; if (u.partidas.length > 1 && pon(T2([`Partida ${u.cual + 1} de ${u.partidas.length}`, `Save ${u.cual + 1} of ${u.partidas.length}`]), W / 2 - bw / 2 - g - be, yB, be, 'ceniza', 'elige_otra')) u.cual = (u.cual + 1) % u.partidas.length;
      if (al?.vuelve && (pon(T2(['Volver', 'Back']), ml, yB, Math.min(be, W / 2 - bw / 2 - 2 * g - be - ml > be ? be : Math.max(l(ta ? 74 : 90), W / 2 - bw / 2 - 2 * g - be - ml)), 'ceniza', 'elige_volver') || pulso('Escape')) && !sale) { sale = 0; al.vuelve(); ctx.restore(); return; }
      void mr;
      const al1 = (q: number) => { const o = U.map((_, i) => i).sort((a, b) => U[a].caja[0] - U[b].caja[0]); va(o[Math.max(0, Math.min(o.length - 1, o.indexOf(e.foco) + q))]); }; if (pulso('ArrowLeft') || pulso('a')) al1(-1); if (pulso('ArrowRight') || pulso('d')) al1(1); /* (las flechas van por donde están parados, no por el orden de la lista) */ if ((pulso('Enter') || pulso(' ')) && entra > 0.5) elige(false);
      // tocarlos: con el ratón encima ya se lo mira y el clic lo elige; con el dedo, el primer toque lo mira y el segundo lo elige
      const so = botones.some(en1) ? -1 : U.map((q, i) => ({ i, d: en1(q.caja) ? Math.abs(E.x - q.caja[0] - q.caja[2] / 2) : 1e9 })).sort((a, b) => a.d - b.d).find((q) => q.d < 1e8)?.i ?? -1; if (so >= 0 && !sale) { if (!ta && entra > 0.9) { va(so); if (clic) elige(false); } else if (clic) { if (so === e.foco) elige(false); else va(so); } }
    } else {
      const dos = pregunta === 'dos', VA = dos ? SALTA() : [], mas = VA.length > 1; textoGotico(mas ? T2([`¿Más adelante con ${u.h.nombre}?`, `Further along with ${u.h.nombre}?`]) : dos ? T2([`¿Directo a Sahrim con ${u.h.nombre}?`, `Straight to Sahrim with ${u.h.nombre}?`]) : T2([`¿${u.h.nombre} empieza de cero?`, `Start over with ${u.h.nombre}?`]), W / 2, yN, tn * 0.8, { alin: 'center', tono: 'brasa' as any, brillo: 0.5, max: W * 0.86 });
      textoGotico(mas ? T2([`${enFila(VA.map((q) => q.a_), ' o ')}. Con lo de antes hecho y ropa nueva en la bolsa.`, `${enFila(VA.map((q) => q.a_), ' or ')}. With what came before done and new clothes in the bag.`]) : dos ? T2(['Nivel 36, con el acto I hecho y ropa nueva en la bolsa.', 'Level 36, with Act I done and new clothes in the bag.']) : T2(['La partida de ahora no se borra.', 'The current save is not erased.']), W / 2, y2, ts, { alin: 'center', tono: 'hueso' as any, max: W * 0.86 }); textoGotico(dos ? T2(['Es una partida aparte. Las tuyas no se tocan.', 'It is a separate save. Yours stay as they are.']) : T2(['Queda aparte y vuelves a ella desde acá.', 'It stays aside and you can return to it from here.']), W / 2, y3, ts, { alin: 'center', tono: 'hueso' as any, max: W * 0.86 });
      // un botón por acto, y Volver: los que hagan falta, al ancho que quepa
      const B: [string, string, number][] = dos ? VA.map((q) => [T2([`Al acto ${ROMANO[q.a - 1]}`, `To Act ${ROMANO[q.a - 1]}`]), q.id, q.a]) : [[T2(['Sí, de cero', 'Yes, start over']), 'elige_si', 1]], g = Math.max(12, W * 0.02), bw = Math.min(Math.max(H * 0.34, l(ta ? 150 : 0)), (W * 0.95 - g * B.length) / (B.length + 1)), x0 = W / 2 - (bw * (B.length + 1) + g * B.length) / 2; let va4 = 0; B.forEach(([t, id, a], i) => { if (pon(t, x0 + (bw + g) * i, yB, bw, 'brasa', id)) va4 = a; }); if (va4) elige(true, va4); else if (pon(T2(['Volver', 'Back']), x0 + (bw + g) * B.length, yB, bw, 'ceniza', 'elige_no') || pulso('Escape')) pregunta = false; if (pulso('Enter')) elige(true, B[B.length - 1][2]);
    }
  }
  ctx.restore(); const neg = Math.max(1 - ss(0, 0.9, entra), ss(2.1, 2.75, sale)); if (neg > 0.004) { ctx.save(); ctx.globalAlpha = neg; ctx.fillStyle = '#020204'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  if (sale) { sale += dt; if (sale > 2.85) { const f = al, d = nueva ? null : u.partidas[u.cual] ?? null, c = u.h.clase; L = null; J = null; al = null; f?.juega(c, d, acto); } }
}
/** (las pruebas) */
(globalThis as any).__elige3d = { estado: () => (L ? { W, H, foco: L.foco, cual: L.U[L.foco].cual, elegido: L.elegido, entra, sale, pregunta, cajas: L.U.map((u) => u.caja), botones } : null), foco: (n: number) => { if (L) L.foco = n; }, listo: () => { if (L) { entra = 5; for (let i = 0; i < 60; i++) L.paso(0.1, J!); } }, elige: (n: number) => { if (L) { L.foco = n; sale = 0.0001; L.elegido = n; L.te = 0; } }, de: (n: number, t: number) => { if (L) { L.foco = n; L.elegido = n; L.te = 0; for (let i = 0; i < 40; i++) L.paso(t / 40, J!); } }, L: () => L };
