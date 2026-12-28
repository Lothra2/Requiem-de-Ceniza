// Lo que se oye en el menú y nadie canta: un coro al revés, muy bajo. Se arma una vez (tres acordes con voz de garganta, la iglesia vacía detrás), se da vuelta y suena de a ratos: crece de la nada y se corta de golpe.
import { Sonido } from '../audio/sonido';

let hecho: Promise<AudioBuffer> | null = null;
/** El coro, ya dado vuelta. Lo pinta el propio navegador, aparte: no traba el dibujo. */
function arma(ac: BaseAudioContext): Promise<AudioBuffer> {
  const sr = 22050, D = 8.5, C = (globalThis as any).OfflineAudioContext ?? (globalThis as any).webkitOfflineAudioContext, o: OfflineAudioContext = new C(1, Math.floor(sr * D), sr), sal = o.createGain(); sal.gain.value = 0.5;
  const ir = o.createBuffer(1, Math.floor(sr * 2.6), sr), q = ir.getChannelData(0); let m = 0; for (let i = 0; i < q.length; i++) { const t = i / q.length; m += (Math.random() * 2 - 1 - m) * (0.5 - 0.36 * t); q[i] = m * Math.pow(1 - t, 2.6); } const eco = o.createConvolver(); eco.buffer = ir; const ge = o.createGain(); ge.gain.value = 0.9; sal.connect(o.destination); sal.connect(eco); eco.connect(ge); ge.connect(o.destination);
  const re = new Float32Array(16), im = new Float32Array(16); for (let n = 1; n < 16; n++) im[n] = 1 / Math.pow(n, 1.15); const onda = o.createPeriodicWave(re, im);
  // re menor, si bemol mayor, la (sin tercera): graves y de iglesia
  const A: [number, number, number[]][] = [[0.05, 3.1, [73.4, 110, 146.8, 174.6]], [2.7, 3.0, [58.3, 116.5, 146.8, 174.6]], [5.2, 3.2, [55, 110, 164.8, 220]]];
  for (const [t0, l, N] of A) N.forEach((f, k) => { for (const des of [-7, 5]) { const s = o.createOscillator(); s.setPeriodicWave(onda); s.frequency.value = f; s.detune.value = des + (Math.random() - 0.5) * 8; const v = o.createOscillator(), gv = o.createGain(); v.frequency.value = 4.4 + Math.random() * 1.1; gv.gain.value = 9; v.connect(gv); gv.connect(s.detune); const g = o.createGain(); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(0.10 / (1 + k * 0.25), t0 + 0.07); g.gain.exponentialRampToValueAtTime(0.0006, t0 + l); for (const [fo, Q, am] of [[430, 6, 1], [820, 8, 0.55], [2500, 9, 0.10]] as const) { const b = o.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = fo * (1 + (Math.random() - 0.5) * 0.06); b.Q.value = Q; const ga = o.createGain(); ga.gain.value = am * 2.4; s.connect(b); b.connect(ga); ga.connect(g); } g.connect(sal); s.start(t0); s.stop(t0 + l + 0.1); v.start(t0); v.stop(t0 + l + 0.1); } });
  return o.startRendering().then((b) => { const d = b.getChannelData(0); let p = 0; for (const x of d) p = Math.max(p, Math.abs(x)); const r = ac.createBuffer(1, d.length, sr), w = r.getChannelData(0), k = p > 0 ? 0.9 / p : 1; for (let i = 0; i < d.length; i++) w[i] = d[d.length - 1 - i] * k * Math.min(1, i / 4000); return r; });
}
export class Coro {
  private sig = 3; private suena: AudioBufferSourceNode | null = null; private g: GainNode | null = null; private fuera = false;
  /** `vol`: los efectos del jugador (0 a 1). `cerca`: cuánto crece (0 a 1). */
  paso(dt: number, vol: number, cerca: number) {
    this.sig -= dt; if (this.sig > 0 || this.fuera) return; const s = Sonido.vozSalida(); if (!s || vol < 0.01) { this.sig = 0.5; return; } this.sig = 13 + Math.random() * 7; hecho ??= arma(s.ac);
    void hecho.then((b) => { if (this.fuera) return; try { const f = s.ac.createBufferSource(), g = s.ac.createGain(), lp = s.ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 760 + 900 * cerca; f.buffer = b; f.playbackRate.value = 0.86 + Math.random() * 0.1; g.gain.value = (0.055 + 0.055 * cerca) * vol; f.connect(lp); lp.connect(g); g.connect(s.bus); f.start(); this.suena = f; this.g = g; } catch { /* sin sonido */ } }).catch(() => { hecho = null; });
  }
  calla() { this.fuera = true; try { const g = this.g, f = this.suena; if (g && f) { g.gain.setTargetAtTime(0, g.context.currentTime, 0.12); f.stop(g.context.currentTime + 0.7); } } catch { /* ya terminó */ } }
}
