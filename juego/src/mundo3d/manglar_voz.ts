// La voz del Manglar: lo que dice y con la voz de quién, el nombre de tu héroe escrito en el aire con las letras de la casa, y el susurro que lo dice bajito. El susurro se hace acá mismo, letra por letra: susurrar es soplar con la boca
// puesta en forma de vocal, así que cualquier nombre que le hayan puesto al héroe se puede decir sin grabarlo.
import * as T from 'three';
import { Sonido } from '../audio/sonido';
import { rasterGotico } from '../ui/letra_gotica';
import type { Mundo3D } from './escena3d';
import { comunes, RUIDO_GLSL } from './materia';
import type { Pintor } from './luz';
import type { P2 } from './manglar_forma';

export type Par = [string, string];
/** Cada vez que llama desde un sitio fijo. `en`: dónde tiene que estar el héroe (a, b, radio). `boca`: dónde queda la voz, del otro lado del barro, sobre el agua: hacia ahí nunca hay camino. El camino, y lo que no quiere que se encuentre, está del lado contrario. */
export interface Llamado { id: string; de: 'nadie' | 'ysolde' | 'tomas' | 'oya' | 'edrin' | 'tuya'; en: [number, number, number]; boca: P2; dice: Par[]; /** cómo suena: más grave o más agudo, más lento */ tono: number; /** el barro que hay en el medio */ barro: string }
/**
 * Las voces que ya se oyeron, y en qué se equivoca cada una (está en sus líneas de verdad, `datos/npcs.ts` y `mundo/actos.ts`). Nadie lo explica.
 * Ysolde nunca te dice por tu nombre: te dice «tu carta». Tomás es mudo. Oyá te mandó a taparte los oídos y seguir caminando, nunca a quedarte. Las ovejas de Edrin volvieron solas: el que no volvió fue él. Y la última es la tuya.
 */
export const LLAMADOS: Llamado[] = [
  { id: 'claro', de: 'nadie', en: [-112, 6, 13], boca: [-80, 44], tono: 1, barro: 'l1', dice: [['{n}.', '{n}.'], ['{n}. Por aquí.', '{n}. Over here.'], ['Aquí está seco, {n}.', 'It is dry here, {n}.']] },
  { id: 'palo', de: 'ysolde', en: [-80, -44, 17], boca: [-41, -25], tono: 0.92, barro: 'l5', dice: [['{n}. Salió tu carta. Es por aquí.', '{n}. Your card came up. It is this way.'], ['Ven a verla, {n}.', 'Come and see it, {n}.']] },
  { id: 'casas', de: 'tomas', en: [-72, 51, 17], boca: [-38, 27], tono: 1.5, barro: 'l2', dice: [['¡{n}! ¡{n}!', '{n}! {n}!'], ['¡{n}, me perdí! ¡Estoy aquí!', '{n}, I got lost! I am here!']] },
  { id: 'sentados', de: 'oya', en: [-29, 10, 19], boca: [34, 7], tono: 0.84, barro: 'l3', dice: [['{n}. No te muevas de ahí.', '{n}. Stay right where you are.'], ['Ya voy por ti, {n}. Espérame.', 'I am coming for you, {n}. Wait for me.']] },
  { id: 'sordos', de: 'edrin', en: [40, -91, 16], boca: [81, -73], tono: 0.72, barro: 'l7', dice: [['{n}. Dile a Brannoc que estoy bien.', '{n}. Tell Brannoc I am fine.'], ['Las ovejas están conmigo, {n}. Todas.', 'The sheep are with me, {n}. All of them.']] },
  { id: 'arcos', de: 'edrin', en: [25, 47, 17], boca: [73, 62], tono: 0.72, barro: 'l6', dice: [['{n}. Tengo frío.', '{n}. I am cold.'], ['Brannoc dijo que vendrías, {n}.', 'Brannoc said you would come, {n}.']] },
  { id: 'seco', de: 'tuya', en: [60, -5, 16], boca: [95, -2], tono: 0.96, barro: 'l4', dice: [['Ya contesté por ti, {n}.', 'I already answered for you, {n}.'], ['{n}. Ya falta poco.', '{n}. Almost there.']] },
];
/** Lo que dice cuando te perdió el rastro: llama a donde te oyó por última vez. */
export const SUELTA: Par[] = [['{n}.', '{n}.'], ['{n}...', '{n}...'], ['¿{n}?', '{n}?'], ['{n}, ¿sigues ahí?', '{n}, are you still there?'], ['{n}. Ven.', '{n}. Come.']];
/** Los que todavía están. Ninguno sabe cómo te llamas. Lo primero, lo que dicen al sentirte; lo segundo, cuando les sacas el barro. */
export const DICEN: Record<string, [Par, Par]> = {
  s1: [['¿Hay alguien? No me digas cómo te llamas.', 'Is someone there? Do not tell me your name.'], ['Me llamó con la voz de mi mujer. Estaba parada en lo hondo. Mi mujer no sabe nadar.', 'It called me in my wife\'s voice. She was standing where it is deep. My wife cannot swim.']],
  s2: [['Aquí. Todavía respiro.', 'Here. I am still breathing.'], ['Cuando suena la campana me acuerdo de cómo me decían.', 'When the bell rings I remember what they used to call me.']],
  s3: [['Quien seas. Camina más callado.', 'Whoever you are. Walk softer.'], ['No la mires a ella. Mira el agua.', 'Do not look at her. Look at the water.']],
};
/** Cuando suena la campana del barco, solo contestan los que todavía son alguien. */ export const RESPONDEN: Par = ['¿Capitana?', 'Captain?'];
/** (un secreto: no contárselo a Rick) lo único que dice sin el nombre de nadie. */ export const SUYA: Par = ['¿Y a mí quién me llama?', 'And who calls for me?'];

/** Lo que Oyá suma a su saludo cuando ella ya no llama: cuántos de sus tres siguen con la boca llena de barro. Una vez por cada cuenta (`visto3d`). */
const SUYOS: Par[] = [['Ella ya no llama. Los míos siguen allá, sentados en el barro, con la boca llena.', 'She no longer calls. My men are still out there, sitting in the mud, with their mouths full.'], ['A uno le sacaste el barro de la boca. Quedan dos.', 'You cleared the mud from one man\'s mouth. Two are still waiting.'], ['A dos les sacaste el barro de la boca. Queda uno.', 'You cleared the mud from two mouths. One is still waiting.'], ['A mis tres les sacaste el barro de la boca. Ahora callan porque quieren.', 'You cleared the mud from all three of my men. Now they keep quiet because they choose to.']];
let conto = { k: '', t: 0 }; (globalThis as any).__colaManglar3d = (npc: string, d: any): Par | null => { if (!(globalThis as any).__acto3d || npc !== 'oya' || d.acto !== 3 || d.misiones?.m3_bruja !== 3) return null; const V = (d.visto3d ??= []) as string[], n = ['s1', 's2', 's3'].filter((q) => V.includes('manglar_' + q)).length, k = 'manglar_cuenta' + n; if (V.includes(k) && !(conto.k === k && Date.now() - conto.t < 40000)) return null; if (!V.includes(k)) V.push(k); conto = { k, t: Date.now() }; return SUYOS[n]; };

// ------------------------------------------------------------------ el susurro
type Son = { f: [number, number, number]; g: [number, number, number]; d: number; /** soplido: centro, ancho, fuerza */ s?: [number, number, number]; /** antes, un silencio */ corta?: number; /** el estallido de los labios o la lengua */ pum?: number };
const VO: Record<string, [number, number, number]> = { a: [820, 1350, 2650], e: [500, 1950, 2650], i: [330, 2350, 3050], o: [520, 960, 2550], u: [370, 820, 2450] };
const CO: Record<string, Partial<Son>> = {
  s: { s: [6200, 2600, 0.5], d: 0.13 }, z: { s: [5600, 2600, 0.42], d: 0.12 }, f: { s: [3800, 5200, 0.16], d: 0.11 }, v: { f: [360, 1100, 2400], g: [0.3, 0.2, 0.1], s: [2600, 3800, 0.08], d: 0.07 }, j: { s: [1650, 1300, 0.5], d: 0.12 }, h: { s: [1500, 1900, 0.16], d: 0.07 }, x: { corta: 0.04, s: [5200, 2800, 0.42], d: 0.14 }, C: { corta: 0.05, pum: 0.5, s: [3300, 1700, 0.5], d: 0.12 }, S: { s: [3100, 1700, 0.5], d: 0.14 },
  p: { corta: 0.075, pum: 0.35, s: [900, 1200, 0.2], d: 0.03 }, t: { corta: 0.07, pum: 0.55, s: [4200, 2600, 0.3], d: 0.035 }, k: { corta: 0.075, pum: 0.5, s: [1900, 1300, 0.35], d: 0.04 }, b: { corta: 0.045, f: [330, 850, 2300], g: [0.3, 0.12, 0.05], d: 0.045 }, d: { corta: 0.035, f: [350, 1700, 2600], g: [0.3, 0.16, 0.08], s: [3800, 2200, 0.08], d: 0.045 }, g: { corta: 0.035, f: [330, 1500, 2300], g: [0.3, 0.2, 0.05], d: 0.05 },
  m: { f: [270, 1000, 2200], g: [0.34, 0.1, 0.04], d: 0.1 }, n: { f: [290, 1550, 2500], g: [0.32, 0.14, 0.05], d: 0.09 }, l: { f: [370, 1250, 2700], g: [0.42, 0.26, 0.12], d: 0.085 }, r: { f: [430, 1350, 1900], g: [0.42, 0.34, 0.1], d: 0.07, corta: 0.018 }, R: { f: [430, 1300, 1800], g: [0.4, 0.3, 0.1], s: [2600, 2400, 0.14], d: 0.13 },
};
/** Las letras de un nombre, como suenan. */
export function suenan(nombre: string): string[] {
  const t = nombre.toLowerCase().replace(/(^| )x/g, '$1s').replace(/ñ/g, 'ny').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z ]/g, '').replace(/ch/g, 'C').replace(/sh/g, 'S').replace(/ph/g, 'f').replace(/th/g, 't').replace(/qu(?=[ei])/g, 'k').replace(/gu(?=[ei])/g, 'g').replace(/g(?=[ei])/g, 'j').replace(/c(?=[ei])/g, 's').replace(/ll/g, 'y').replace(/rr|^r| r/g, 'R').replace(/[cq]/g, 'k').replace(/h/g, '').replace(/w/g, 'u').replace(/y/g, 'i').replace(/(.)\1/g, '$1');
  return [...t].slice(0, 26);
}
/** El nombre, soplado: una sola onda de `sr` puntos por segundo. */
export function susurroDe(nombre: string, sr = 22050, lento = 1): Float32Array {
  const L = suenan(nombre), Q: { son: Son; vocal: boolean }[] = []; let ant: [number, number, number] = VO.e; const ultV = Math.max(...L.map((c, i) => (VO[c] ? i : -1)));
  L.forEach((c, i) => { if (c === ' ') { Q.push({ son: { f: ant, g: [0, 0, 0], d: 0.13 }, vocal: false }); return; } const v = VO[c]; if (v) { ant = v; Q.push({ son: { f: v, g: [1, 0.9, 0.42], d: (i === ultV ? 0.36 : 0.17) * (VO[L[i - 1]] ? 0.8 : 1) }, vocal: true }); return; } const q = CO[c]; if (!q) return; const sig = VO[L[i + 1]] ?? ant; Q.push({ son: { f: q.f ?? sig, g: q.g ?? [0, 0, 0], d: q.d!, s: q.s, corta: q.corta, pum: q.pum }, vocal: false }); });
  const n = Math.ceil(sr * (Q.reduce((a, q) => a + (q.son.d + (q.son.corta ?? 0)) * lento, 0) + 0.28)), o = new Float32Array(n); if (!Q.length) return o; let s = 9; const R = () => { s = (s * 16807) % 2147483647; return s / 1073741823.5 - 1; };
  /* tres cuerdas de aire en paralelo (las formas de la boca), más el soplido */ const res = () => ({ a: 0, b: 0, f: 500, w: 90 }), F = [res(), res(), res()], S0 = { a: 0, b: 0 }, paso = (q: { a: number; b: number }, x: number, f: number, w: number) => { const r = Math.exp((-Math.PI * w) / sr), c = 2 * r * Math.cos((2 * Math.PI * Math.min(f, sr * 0.46)) / sr), y = x * (1 - r) * 2.2 + c * q.a - r * r * q.b; q.b = q.a; q.a = y; return y; };
  const f = [...Q[0].son.f], g = [0, 0, 0], so = [3000, 2000, 0]; let k = 0, en = 0, i = 0, sale = 0; const AN = [120, 150, 230];
  while (i < n) { const q = Q[Math.min(k, Q.length - 1)].son, cor = (q.corta ?? 0) * lento, t = en / sr, fin = k >= Q.length, calla = fin || t < cor, suave = 1 - Math.exp(-1 / (sr * 0.022)), rap = 1 - Math.exp(-1 / (sr * 0.009));
    for (let e = 0; e < 3; e++) { f[e] += (q.f[e] - f[e]) * suave; g[e] += ((calla ? 0 : q.g[e]) - g[e]) * rap; } const S1 = calla ? 0 : q.s?.[2] ?? 0; if (q.s) { so[0] += (q.s[0] - so[0]) * suave * 2; so[1] += (q.s[1] - so[1]) * suave * 2; } so[2] += (S1 - so[2]) * rap;
    const x = R(); let y = 0; for (let e = 0; e < 3; e++) y += paso(F[e], x, f[e], AN[e]) * g[e]; y += paso(S0, R(), so[0], so[1]) * so[2] * 1.7 + R() * 0.006 * (g[0] + so[2]); if (q.pum && !calla && t < cor + 0.016) y += R() * q.pum * (1 - (t - cor) / 0.016) * 0.5; sale = y; o[i++] = sale; en++; if (!fin && en >= (q.d * lento + cor) * sr) { k++; en = 0; } }
  let mx = 1e-4; for (const v of o) mx = Math.max(mx, Math.abs(v)); for (let e = 0; e < n; e++) o[e] *= (0.9 / mx) * Math.min(1, e / (sr * 0.03)) * Math.min(1, (n - e) / (sr * 0.1)); return o;
}
const dichos = new Map<string, AudioBuffer>();
/** Lo dice bajito de ese lado: `pan` de -1 (izquierda) a 1. Con un eco corto, como si diera en el agua. */
export function susurra(nombre: string, pan: number, vol: number, tono = 1, tarda = 0) {
  (globalThis as any).__susurros = ((globalThis as any).__susurros ?? 0) + 1; const s = Sonido.vozSalida(); if (!s || (globalThis as any).__sinSusurro) return; try { const { ac, bus } = s; let b = dichos.get(nombre); if (!b) { const d = susurroDe(nombre, 22050, 1.12); b = ac.createBuffer(1, d.length, 22050); b.getChannelData(0).set(d); if (dichos.size > 6) dichos.clear(); dichos.set(nombre, b); }
    const q = ac.createBufferSource(), g = ac.createGain(), de = ac.createDelay(1), ge = ac.createGain(), fi = ac.createBiquadFilter(), pa = (ac as any).createStereoPanner?.() as StereoPannerNode | undefined; q.buffer = b; q.playbackRate.value = tono; g.gain.value = vol; de.delayTime.value = 0.21; ge.gain.value = 0.3; fi.type = 'lowpass'; fi.frequency.value = 2600; q.connect(g); g.connect(de); de.connect(fi); fi.connect(ge); ge.connect(de); const sal = pa ?? g; if (pa) { pa.pan.value = Math.max(-1, Math.min(1, pan)); g.connect(pa); ge.connect(pa); pa.connect(bus); } else { g.connect(bus); ge.connect(bus); } void sal; q.start(ac.currentTime + tarda); } catch { /* sin sonido */ }
}

// ------------------------------------------------------------------ el nombre en el aire
const V = /* glsl */ `precision highp float; uniform mat4 viewMatrix, projectionMatrix; uniform vec3 uP; uniform vec2 uTam; uniform float uT; in vec3 position; out vec2 vU; void main() { vec3 D = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), A = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]); vec2 q = position.xy; vU = q * .5 + .5; float on = sin(uT * .8 + q.x * 2.1) * .11 + sin(uT * 1.6 + q.x * 5.3) * .045; gl_Position = projectionMatrix * viewMatrix * vec4(uP + D * q.x * uTam.x + A * (q.y * uTam.y + on), 1.); }`;
const F = /* glsl */ `precision highp float; precision highp int; in vec2 vU; uniform sampler2D uTx; uniform vec2 uTam; uniform float uT, uK, uSe; layout(location = 0) out vec4 o; ${RUIDO_GLSL}
void main() { vec2 p = vU * uTam; float r = rn(p * 1.3 + vec2(uT * .17, uSe)) * .6 + rn(p * 3.1 - vec2(uT * .31, uSe * 2.)) * .4, tr = (1. - uK) * 1.25; vec2 u = vU + (vec2(rn(p * 1.1 + uSe), rn(p * 1.1 + 9.)) - .5) * vec2(.03, .09) * (.18 + (1. - uK) * 2.2); float m = texture(uTx, u).r, ha = texture(uTx, u, 3.2).r; float a = m * smoothstep(tr - .28, tr + .06, r + .02), g = ha * uK * uK * .32; vec3 c = mix(vec3(.5, .74, .66), vec3(.95, 1., .9), m) ; float k = clamp(a * .92 + g, 0., 1.); if (k < .004) discard; o = vec4(c * (a * 1.15 + g * .55), k * .8); }`;
/** Un nombre colgado en el aire: se junta de la niebla, tiembla y se deshace. Está en el mundo (lo tapa lo que tenga delante), no en la interfaz. */
export class Letras {
  private m: T.Mesh; private tx: T.DataTexture | null = null; private s = ''; u = { uP: { value: new T.Vector3() }, uTam: { value: new T.Vector2(1, 1) }, uT: comunes.uT, uK: { value: 0 }, uSe: { value: Math.random() * 40 }, uTx: { value: null as T.Texture | null } }; /** hasta cuándo está */ meta = 0; private k = 0; private dur = 0;
  constructor(M: Mundo3D) { const g = new T.PlaneGeometry(2, 2); this.m = new T.Mesh(g, new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: V, fragmentShader: F, uniforms: this.u, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor })); this.m.frustumCulled = false; this.m.visible = false; this.m.renderOrder = 7; M.extra.push({ paso() { /* lo mueve el guion */ }, entra: (p: Pintor) => { if (!p.humo.children.includes(this.m)) p.humo.add(this.m); }, tira: () => { this.m.parent?.remove(this.m); g.dispose(); this.tx?.dispose(); (this.m.material as T.Material).dispose(); } } as any); }
  /** Escribe eso ahí, tantos segundos. `alto`: cuánto mide la letra, en celdas. */
  di(s: string, x: number, y: number, z: number, dur: number, alto = 1.5, cabe = 7.5) { if (s !== this.s) { this.s = s; const r = rasterGotico(s, 'grande'), w = (r.w + 15) & ~3, h = r.h + 12, d = new Uint8Array(w * h); for (let v = 0; v < r.h; v++) for (let u = 0; u < r.w; u++) d[(h - 7 - v) * w + u + 6] = r.tinta[v * r.w + u] ? 255 : 0; this.tx?.dispose(); const t = new T.DataTexture(d, w, h, T.RedFormat); t.unpackAlignment = 1; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; this.tx = t; this.u.uTx.value = t; const k = alto / Math.max(1, r.alto); this.u.uTam.value.set((w * k) / 2, (h * k) / 2); } const an = this.u.uTam.value.x; if (an > cabe) this.u.uTam.value.multiplyScalar(cabe / an); this.u.uP.value.set(x, y, z); this.dur = dur; this.meta = 1; }
  lleva(x: number, y: number, z: number) { this.u.uP.value.set(x, y, z); } calla() { this.dur = 0; } get vive() { return this.dur > 0 || this.k > 0.02; } get dice() { return this.s; }
  paso(dt: number) { this.dur -= dt; this.k = this.dur > 0 ? Math.min(1, this.k + dt * 1.15) : Math.max(0, this.k - dt * 0.9); this.u.uK.value = this.k; this.m.visible = this.k > 0.01; }
}
