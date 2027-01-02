// A qué suena el Palacio Ahogado. Abajo hay una boda con su música, y solo se oye entera con el agua quieta: mientras uno anda llega tapada, como desde el fondo de una tina; al que corre o pega se le corta de golpe y queda la gotera de arriba. Cuando el agua vuelve a ser un espejo, se destapa.
// La canción dura lo que dura el baile de ella (32 s): en su sala va con sus pasos. Los hace juego/hornear/sonido/palacio3d.py. `__sinBoda3` la calla.
import { enBanco, precalentar, sumaGrupo } from '../audio/banco';
import { Sonido } from '../audio/sonido';
import { RAIZ } from './escena3d';
import type { Guion3D } from './guion3d';
import { precargaCueva } from './inundadas_suena';
import BANCO from './pa_banco.json';
import { CANCION } from './palacio_forma';

const G = globalThis as any, PRE = 0.25, lim = (a: number, b: number, v: number) => Math.max(a, Math.min(b, v)), R = Math.random, ids = ['rompe', 'junta', 'suda', 'cede', 'respiro', 'pasa']; let pedido = false, boda: AudioBuffer | null = null;
export interface SuenaPalacio { /** `quieto`: cuánto se ve lo de abajo donde uno está (0 a 1). `seg`: el segundo de la canción, si tiene que ir con el baile. `fin`: se acabó la fiesta */ paso(dt: number, x: number, z: number, quieto: number, seg: number | null, fin: boolean): void; va(id: string, x: number, z: number, v: number, t?: number): boolean; gota(x: number, z: number): void; tira(): void; readonly nivel: number }
export function suenaPalacio(g: Guion3D): SuenaPalacio {
  precargaCueva(); if (!pedido) { pedido = true; void sumaGrupo('pa3', RAIZ + 'sonido/pa.bin', BANCO as unknown as Record<string, number[][]>).then(() => precalentar(ids.map((k) => 'pa3_' + k), 2)); } let n: { s: AudioBufferSourceNode; g: GainNode; f: BiquadFilterNode; t0: number; ac: AudioContext } | null = null, baja = false, vol = 0, abre = 0, rota = false, tR = 0, fuera = false;
  const va = (id: string, x: number, z: number, v: number, t = 1) => { if (!enBanco('pa3_' + id)) return false; g.suena('pa3_' + id, x, z, v, t); return true; }, corta = () => { if (!n) return; try { n.s.stop(); n.g.disconnect(); n.f.disconnect(); } catch { /* ya */ } n = null; }, suena = (ac: AudioContext, bus: AudioNode, seg: number) => { const s = ac.createBufferSource(), ga = ac.createGain(), f = ac.createBiquadFilter(); s.buffer = boda!; s.loop = true; s.loopStart = PRE; s.loopEnd = PRE + CANCION; ga.gain.value = 0; f.type = 'lowpass'; f.frequency.value = 300; f.Q.value = 0.4; s.connect(f); f.connect(ga); ga.connect(bus); s.start(0, PRE + (seg % CANCION)); n = { s, g: ga, f, t0: ac.currentTime - (seg % CANCION), ac }; };
  return { va, get nivel() { return vol; }, gota(x, z) { const id = R() < 0.6 ? 'in3_gota_agua' : 'in3_gota_piedra'; if (enBanco(id)) g.suena(id, x, z, 0.34 + 0.3 * R() + 0.2 * (1 - abre), 0.8 + R() * 0.45); },
    paso(dt, x, z, quieto, seg, fin) {
      /* el agua, que se rompe y que se junta */ tR -= dt; if (!rota && quieto < 0.3) { rota = true; if (tR <= 0) { va('rompe', x, z, 0.8, 0.9 + R() * 0.2); tR = 0.7; } } else if (rota && quieto > 0.92) { rota = false; if (!fin) va('junta', x, z, 0.7); }
      if (G.__sinBoda3 || fuera) { corta(); return; } const o = Sonido.vozSalida(); if (!o) return; const { ac, bus } = o; if (!boda) { if (!baja) { baja = true; fetch(RAIZ + 'sonido/pa_boda.mp3').then((r) => r.arrayBuffer()).then((b) => ac.decodeAudioData(b)).then((b) => { boda = b; }).catch(() => { setTimeout(() => { baja = false; }, 20000); }); } return; }
      if (n && n.ac !== ac) corta(); if (!n) { if (fin) return; suena(ac, bus, seg ?? 0); } const N = n!; if (seg !== null) { const d = ((ac.currentTime - N.t0 - seg) % CANCION + CANCION * 1.5) % CANCION - CANCION / 2; if (Math.abs(d) > 0.3 && vol < 0.12) { corta(); suena(ac, bus, seg); return; } }
      /* se corta de golpe, y vuelve de a poco */ const q = fin ? 0 : lim(0, 1, quieto), m = fin ? 0 : 0.045 + 0.40 * q * q; abre += (q - abre) * Math.min(1, dt * (q < abre ? 11 : 0.9)); vol += (m - vol) * Math.min(1, dt * (m < vol ? 9 : 0.8)); N.g.gain.setTargetAtTime(vol, ac.currentTime, 0.03); N.f.frequency.setTargetAtTime(230 + 8600 * abre * abre * abre, ac.currentTime, 0.05); },
    tira() { fuera = true; corta(); } };
}
