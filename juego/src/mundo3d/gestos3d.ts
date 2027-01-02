// Lo que acompaña a los gestos de los cuerpos (los momentos de cada clip, `Suceso.tipo === 'gesto'`): las gotas que se sacuden, los terrones del que sale de la tierra, la sangre del que se azota, la brasa que la arcanista sopla en la
// palma, el vaho de los vivos en el frío, la antorcha que el de la ronda deja caer y las llamas de lo que llevan en la mano. Nada cambia la lógica: solo se ve y se oye.
import { sonarEn, type Juego } from '../juego/mundo';
import { vidaDe } from '../juego/vida_monstruos';
import { Sonido } from '../audio/sonido';
import type { Mundo3D } from './escena3d';
import type { Actor, Suceso } from './actores';
import { calidad, type Luz } from './luz';
import { NUBE } from './volumen';
import { DE } from './solidos';
import { GESTOS } from './gestos_de'; import { DE_HEROES } from './gestos_heroes';

const R = Math.random, rnd = (a: number, b: number) => a + R() * (b - a), TAU = Math.PI * 2, KM = () => (calidad.movil ? 0.5 : calidad.tope ? 1.6 : 1), ARDE = 17;
/** Los que respiran (y echan vaho): los muertos no. */
const VIVOS = new Set(['arcanista', 'monje', 'alquimista', 'cazadora', 'templario', 'berserker', 'thor', 'bandido', 'penitente', 'lobo_sombrio', 'bandido_nieve']);
export class Gestos3D {
  private vaho = new Map<Actor, number>(); private brasa: { t: number; sopla: boolean } | null = null; private humo = 0;
  constructor(public M: Mundo3D) {
    // el trueno llega después de la luz: de cerca, encima y seco; de lejos, tarde y rodando (en la entrada los pone ella)
    M.alRayo = (k) => { if (M.vistaCine || !this.j) return; const d = 0.12 + R() * R() * 1.9; setTimeout(() => { try { Sonido.efecto('trueno', { vol: Math.max(0.16, (0.85 - d * 0.34) * k), tono: rnd(0.68, 1.02) - d * 0.06, dist: Math.min(1, d * 0.5), pan: rnd(-0.6, 0.6) }); } catch { /* sin sonido */ } }, d * 1000); };
  }
  /** Un sonido en su sitio (con su lado y su distancia, como los del juego). */
  son(id: string, x: number, z: number, vol: number, tono = 1) { const j = this.j; if (!j || Math.hypot(x - j.heroe.x, z - j.heroe.y) > 20) return; try { sonarEn(j, id, x, z, vol, tono); } catch { /* sin sonido */ } }
  private j: Juego | null = null; get juego() { return this.j; }
  private gotea(x: number, y: number, z: number, n: number, f: number, dx = 0, dz = 0) { for (let i = 0, N = Math.ceil(n * KM()); i < N; i++) { const a = R() * TAU, v = f * rnd(0.3, 1); this.M.motas.echa({ x, y, z, vx: Math.cos(a) * v * 0.6 + dx * f, vy: rnd(0.2, 1) * f * 0.7, vz: Math.sin(a) * v * 0.6 + dz * f, dur: 0.6, r: 0.34, g: 0.44, b: 0.52, ta: 0.022, gr: 17, roce: 0.4, cl: 1, rebota: 0 }); } }
  private terrones(x: number, z: number, n: number, f: number) { const y = this.M.altura(x, z), P = this.M.poder; P.sol.revienta(x, y + 0.1, z, Math.round(n * KM()), DE.tierra, f, 0.07, { dur: 6 }); P.nubes.echa({ x, y: y + 0.2, z, r: 0.45, dur: 0.9, cl: NUBE.polvo, k: 0.6, crece: 0.9, vy: 0.7 }); }
  suceso(s: Suceso, j: Juego) {
    this.j = j; const a = s.a, c = a.c, v = s.ev ?? '', M = this.M, sx = Math.sin(a.giro), cx = Math.cos(a.giro), G = GESTOS[a.id + ' ' + v] ?? DE_HEROES[a.id + ' ' + v]; if (G) { G(this, s, a); return; }
    if (/^sacude/.test(v)) { if (a.id === 'thor') { const p = c.hueso('lomo_3'); for (let i = 0; i < 5; i++) setTimeout(() => { if (M.heroe) this.gotea(p.x, p.y, p.z, 9, 3.4); }, i * 210); } else { const p = c.hueso('hand_l'); this.gotea(p.x, p.y, p.z, 9, 2.6, sx * 0.5, cx * 0.5); } return; }
    if (v === 'rompe' && a.c.arriba.c.n === 'surgir') { this.terrones(s.x, s.z, 11, 4.4); this.son('golpe_hueso', s.x, s.z, 0.4, 0.6); return; } if (/^mano|^pie$/.test(v) && a.c.arriba.c.n === 'surgir') { this.terrones(s.x + rnd(-0.5, 0.5), s.z + rnd(-0.5, 0.5), 4, 2.6); return; }
    if (/^azote/.test(v)) { const p = c.hueso('spine_03'), loco = !!(a.e as any).fm?.frenesi; M.poder.gotas(p.x - sx * 0.5, p.y, p.z - cx * 0.5, loco ? 16 : 7, 2.8, -sx, -cx); if (R() < 0.5) M.estado.sangra(s.x - sx * 0.7, s.z - cx * 0.7, 0.2, 0.6); if (!loco) this.son('penitente_azota', s.x, s.z, 0.34, rnd(0.9, 1.1)); return; }
    if (/^pecho/.test(v)) { this.son('golpe_hueso', s.x, s.z, 0.16, 0.45); return; }
    if (v === 'escarba') { for (let i = 0; i < 9 * KM(); i++) M.motas.echa({ x: s.x + sx * 0.9, y: s.y + 0.1, z: s.z + cx * 0.9, vx: -sx * rnd(1, 3) + rnd(-0.6, 0.6), vy: rnd(1.2, 3), vz: -cx * rnd(1, 3) + rnd(-0.6, 0.6), dur: 0.7, r: 0.05, g: 0.038, b: 0.028, ta: 0.03, gr: 15, roce: 0.3, cl: 1, rebota: 0.2 }); return; }
    if (v === 'aullido') { this.son('aullido_manada', s.x, s.z, 0.42, rnd(0.92, 1.08)); return; }
    if (v === 'arranca') { M.poder.gotas(s.x + sx, s.y + 0.5, s.z + cx, 6, 2.2); if (R() < 0.3) M.estado.sangra(s.x + sx * 1.1 + rnd(-0.4, 0.4), s.z + cx * 1.1 + rnd(-0.4, 0.4), 0.16, 0.7); return; }
    if (a.esHeroe && v === 'brasa') { this.brasa = { t: 0, sopla: false }; return; } if (a.esHeroe && v === 'sopla' && this.brasa) { this.brasa.sopla = true; const p = c.hueso('hand_l'); for (let i = 0; i < 20 * KM(); i++) M.motas.echa({ x: p.x, y: p.y + 0.12, z: p.z, vx: sx * rnd(1.4, 4.2) + rnd(-0.6, 0.6), vy: rnd(0.3, 1.7), vz: cx * rnd(1.4, 4.2) + rnd(-0.6, 0.6), dur: rnd(0.6, 1.7), r: 6, g: 2.2, b: 0.5, ta: 0.024, gr: -0.5, roce: 1.5 }); return; }
  }
  /** Las llamas y luces de lo que está en las manos o en el piso. */
  luces(L: Luz[], dt: number, j: Juego) {
    this.j = j;
    const M = this.M, ll = M.llamas, H = j.heroe; if (this.brasa) { const b = this.brasa, a = M.heroe; b.t += dt; if (!a || a.c.arriba.c.n !== 'quieto_4' || (b.sopla && b.t > 1.15)) this.brasa = null; else { const p = a.c.hueso('hand_l'), k = Math.min(1, b.t * 3) * (b.sopla ? Math.max(0, 1.15 - b.t) * 2.2 : 1); if (k > 0.05) { ll.pon(p.x, p.y + 0.06, p.z, 0.1 * Math.min(1.2, k), 0.3, 3, 1); L.push({ x: p.x, y: p.y + 0.3, z: p.z, r: 5.5, c: [6.5 * k, 2.5 * k, 0.6 * k], sombra: 0, baile: 1, id: 9 }); } } }
    // la antorcha que se le cae al de la ronda cuando te ve: rueda, arde un rato en el pasto y se apaga
    for (const [i, a] of vidaDe(j.zona).caidas.entries()) { const e = j.t - a.t0; if (e < 0 || e > ARDE || Math.abs(a.x - H.x) + Math.abs(a.y - H.y) > 34) continue; const k = Math.min(1, e * 4) * Math.min(1, (ARDE - e) / 6), y = M.altura(a.x, a.y) + Math.max(0, Math.sin(Math.min(1, e / 0.32) * Math.PI) * 0.5 + (e < 0.32 ? (1 - e / 0.32) * 1.7 : 0)); ll.pon(a.x, y + 0.02, a.y, 0.2 * k + 0.04, (i * 0.37) % 1, 0, 1); L.push({ x: a.x, y: y + 0.55, z: a.y, r: 9, c: [6.4 * k, 2.5 * k, 0.6 * k], sombra: 4 * k, baile: 1.3, id: 700 + i }); if (e > 0.3 && !(a as any).quemo) { (a as any).quemo = 1; M.estado.quema(a.x, a.y, 0.45, 0.6); } if (R() < dt * 5) M.motas.echa({ x: a.x, y: y + 0.3, z: a.y, vx: rnd(-0.4, 0.7), vy: rnd(1, 2.4), vz: rnd(-0.4, 0.5), dur: rnd(0.6, 1.2), r: 5, g: 1.8, b: 0.4, ta: 0.023, gr: -0.6, roce: 0.8 }); }
    // el vaho: cada uno a su ritmo, más seguido el que corre o está cansado
    // (en Sahrim no hace frío: a pleno sol el vaho parecía una estrella en el pecho. `__vahoSiempre`)
    this.humo += dt; if (this.humo > 0.1 && (!M.z.id.startsWith('a2_') || (globalThis as any).__vahoSiempre)) { const q = this.humo; this.humo = 0; for (const [e, a] of M.actores) { if (a.muerto || !a.visible || !(VIVOS.has(a.id) || (e.tipo === 'npc' && M.z.id.startsWith('a4_') && (e as any).npc !== 'nino_nieve')) /* (en el invierno se le ve el aliento a toda la gente. A uno no) */ || (e as any).congelado > 0 || (e as any).aguanta /* (Kari, cuando escucha) */) continue; if (M.vistaCine && a === M.heroe) continue; /* (en una toma de cerca el vaho le tapaba la cara) */ const d = Math.abs(e.x - H.x) + Math.abs(e.y - H.y); if (d > (calidad.movil ? 12 : 20)) continue; let t = (this.vaho.get(a) ?? R() * 3) - q; if (t <= 0) { const corre = a.v > 3.4, can = e.vida < e.vidaMax * 0.3; t = (corre ? 0.62 : can ? 1.1 : a.id === 'thor' ? 1.7 : 2.8) * rnd(0.85, 1.15); this.boca(a, corre ? 0.8 : 1); } this.vaho.set(a, t); } if (this.vaho.size > 60) for (const a of [...this.vaho.keys()]) if (!M.actores.has(a.e)) this.vaho.delete(a); }
  }
  private boca(a: Actor, k: number) { const c = a.c, n = c.md.ix.has('Head') ? 'Head' : 'cabeza', p = c.hueso(n), g = a.giro + (c.mira ? c.mira.giro * c.mira.w : 0), sx = Math.sin(g), cz = Math.cos(g), f = n === 'Head' ? 0.34 : 0.62; const pe = a.id === 'thor' && !(globalThis as any).__vahoSiempre; /* (el de Thor sale a la altura de la cadera del héroe: apenas un hilo, o se lee como una bola gris) */ this.M.poder.nubes.echa({ x: p.x + sx * f, y: p.y + (n === 'Head' ? 0.12 : -0.02), z: p.z + cz * f, r: pe ? 0.055 : 0.1, dur: pe ? 0.6 : 0.9, cl: NUBE.vapor, k: (pe ? 0.08 : 0.2) * k, crece: pe ? 1.1 : 1.9, vx: sx * 0.9, vy: 0.28, vz: cz * 0.9, lento: 2.2, /* (con el farol a un palmo tomaba toda su luz y de noche era una bolita blanca; `__vahoBola`) */ toma: pe || (globalThis as any).__vahoBola ? 1 : 0.16, est: pe || (globalThis as any).__vahoBola ? 0 : 0.7 }); }
}
