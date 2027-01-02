// A qué suena el Templo de Yhuantl. El tambor de siempre se va metiendo adentro de un cuerpo a medida que se baja; las manos de raíz crujen y aprietan, los dedos de piedra rozan; y en el Vientre hay alguien que canta con la boca cerrada, mece con el tambor, y de lejos no se sabe si es una voz. Cuando ella canta de verdad (su nana, en la pelea), tapa todo lo demás.
// Los hace juego/hornear/sonido/templo3d.py. `__sinNana3` calla la nana.
import { enBanco, precalentar, sumaGrupo } from '../audio/banco';
import { Sonido } from '../audio/sonido';
import { RAIZ } from './escena3d';
import type { Guion3D } from './guion3d';
import BANCO from './te_banco.json';

const G = globalThis as any, PRE = 0.25, DURA = 24, lim = (a: number, b: number, v: number) => Math.max(a, Math.min(b, v)); let pedido = false, nana: AudioBuffer | null = null;
export interface SuenaTemplo { va(id: string, x: number, z: number, v: number, t?: number): boolean; /** `cuanto`: qué tan cerca está ella (0 a 1); `canta`: la está cantando de verdad; `fin`: se calló para siempre */ arrulla(dt: number, cuanto: number, canta: boolean, fin: boolean): void; tira(): void; readonly nivel: number }
export function suenaTemplo(g: Guion3D): SuenaTemplo {
  if (!pedido) { pedido = true; void sumaGrupo('te3', RAIZ + 'sonido/te.bin', BANCO as unknown as Record<string, number[][]>).then(() => precalentar(['golpe', 'fuerte', 'abre', 'cierra', 'dedo'].map((k) => 'te3_' + k), 2)); } let n: { s: AudioBufferSourceNode; g: GainNode; f: BiquadFilterNode; ac: AudioContext } | null = null, baja = false, vol = 0, ab = 0, fuera = false;
  const corta = () => { if (!n) return; try { n.s.stop(); n.g.disconnect(); n.f.disconnect(); } catch { /* ya */ } n = null; };
  return { get nivel() { return vol; }, va(id, x, z, v, t = 1) { if (!enBanco('te3_' + id)) return false; g.suena('te3_' + id, x, z, v, t); return true; },
    arrulla(dt, cuanto, canta, fin) {
      if (G.__sinNana3 || fuera) { corta(); return; } const o = Sonido.vozSalida(); if (!o) return; const { ac, bus } = o; if (!nana) { if (!baja) { baja = true; fetch(RAIZ + 'sonido/te_nana.mp3').then((r) => r.arrayBuffer()).then((b) => ac.decodeAudioData(b)).then((b) => { nana = b; }).catch(() => { setTimeout(() => { baja = false; }, 20000); }); } return; }
      if (n && n.ac !== ac) corta(); if (!n) { if (fin) return; const s = ac.createBufferSource(), ga = ac.createGain(), f = ac.createBiquadFilter(); s.buffer = nana; s.loop = true; s.loopStart = PRE; s.loopEnd = PRE + DURA; ga.gain.value = 0; f.type = 'lowpass'; f.frequency.value = 260; f.Q.value = 0.5; s.connect(f); f.connect(ga); ga.connect(bus); s.start(0, PRE); n = { s, g: ga, f, ac }; }
      const q = fin ? 0 : lim(0, 1, cuanto), m = fin ? 0 : canta ? 1.05 : 0.05 + 0.36 * q * q, k = canta ? 1 : q; vol += (m - vol) * Math.min(1, dt * (canta ? 2.4 : 0.7)); ab += (k - ab) * Math.min(1, dt * (canta ? 2.4 : 0.6)); n.g.gain.setTargetAtTime(vol, ac.currentTime, 0.05); n.f.frequency.setTargetAtTime(240 + 4200 * ab * ab * ab, ac.currentTime, 0.08); },
    tira() { fuera = true; corta(); } };
}
