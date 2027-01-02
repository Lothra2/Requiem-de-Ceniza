// La llegada a Hrimgard, sin un solo corte: el ojo pintado de la proa con escarcha en las pestañas y el hielo que aprieta el casco, la vista que trepa por la borda y encuentra, en la punta del muelle, una lámpara prendida, un banco y un plato
// que humea (nadie al lado), y se abre: el pueblo entero en la hora azul, con la montaña y la aurora detrás. Ahí se prenden las lámparas, una por una, de la montaña hacia el mar. Y baja hasta el que llega y Thor, de espaldas en la cubierta:
// desde ahí ya se juega. Es el mismo Fortín que se juega. Se ve una vez por héroe (`fortin3d.llego`). `__sinBarco4` lo quita. Quien la toque, que lea antes «La décima» en notas/acto4_3d.md: la del muelle ya estaba prendida.
import * as T from 'three';
import type { Ent, Juego } from '../juego/mundo';
import { MUSICA_ACTO } from '../mundo/actos';
import { Sonido } from '../audio/sonido';
import type { Mundo3D } from './escena3d';
import { Entrada3D, mz, s5, ss } from './entrada3d';
import { cel, EMPALIZADA, PUESTOS } from './fortin_forma';
import { calidad, type Pintor } from './luz';
import { A_CAMARA, PPC } from './medidas';
import { RUIDO_GLSL } from './materia';
import { NUBE } from './volumen';

type V3 = [number, number, number];
const G = globalThis as any, R = Math.random, rnd = (a: number, b: number) => a + R() * (b - a), S2 = Math.SQRT1_2, ef = (id: string, o: any) => { try { Sonido.efecto(id as any, o); } catch { /* sin sonido */ } };
/** Los encuadres: segundo, de dónde mira (a la derecha y hacia acá del centro, en celdas, y el alto), a qué, y el lente. */
const VISTAS: [number, V3, V3, number][] = [
  [0, [16.6, 94.6, 1.35], [12.5, 85.4, 1.75], 32], [1.6, [15.7, 93.7, 1.45], [12.3, 85.4, 1.8], 31], [3, [14.9, 92.3, 2.1], [11.9, 85.2, 2.05], 31], [4.5, [12.6, 84.4, 7.1], [4.4, 74.8, 3.4], 38], [5.7, [6.2, 77.9, 5.1], [1.3, 73.8, 2.9], 41], [6.8, [4, 79.6, 6.5], [0.6, 64, 6], 43],
  [8.4, [-2, 92, 11.5], [-0.5, 34, 9.6], 45], [11.2, [-6, 92.6, 8.3], [-1.9, 58, 6.9], 45], [12.1, [-6.2, 92.4, 8.2], [-2, 59, 6.7], 45], [15.4, [-4, 100, 26], [-4, 80, 3], 42],
];
/** En qué segundo se prende la lámpara de cada uno: de la montaña hacia el mar. La del muelle no está en la lista. */
const PRENDE: Record<string, number> = { padre: 7.7, perro: 8.15, familia: 8.55, sigrid: 8.9, siete: 9.3, eirik: 9.75, gemela: 10.25, guante: 10.7 }, NOTAS = [1.5, 1.335, 1.26, 1.122, 1, 0.944, 0.841, 0.749];

const V_HALO = /* glsl */ `precision highp float; uniform mat4 viewMatrix, projectionMatrix; uniform float uT; in vec3 position; in vec4 sitio; in float tam; out vec2 vP; out float vK;
void main() { float e = uT - sitio.w, on = smoothstep(0., .35, e); vK = on * (1. + 1.7 * exp(-max(e, 0.) * 2.6)) * (.9 + .1 * sin(uT * 7. + sitio.x * 3.)); vec4 c = viewMatrix * vec4(sitio.xyz, 1.); float s = tam > 0. ? tam * max(1., -c.z * .021) : 0.; vP = position.xy; if (tam < 0.) { vec3 q = sitio.xyz + vec3(position.x * -tam, 0., position.y * -tam); gl_Position = projectionMatrix * viewMatrix * vec4(q, 1.); gl_Position.z -= .0016 * gl_Position.w; vK *= -1.; } else { c.xy += position.xy * s; gl_Position = projectionMatrix * c; } }`;
/* (tam de más que cero: el halo de una llama, que mira a la cámara y de lejos no baja de un par de puntos. De menos: el charco tibio que deja en la nieve) */
const F_HALO = /* glsl */ `precision highp float; uniform float uK; in vec2 vP; in float vK; layout(location = 0) out vec4 o; void main() { float r = length(vP); if (r > 1.) discard; float a = vK < 0. ? pow(1. - r, 1.5) * .5 : exp(-r * r * 42.) * 3.6 + pow(1. - r, 2.6) * .8; o = vec4(vec3(1., .5, .17) * a * abs(vK) * uK, 0.); }`;
const V_AUR = /* glsl */ `precision highp float; uniform mat4 viewMatrix, projectionMatrix; uniform float uT; uniform vec3 uO; in vec3 position; out vec3 vQ;
${RUIDO_GLSL}
void main() { float u = position.x, v = position.y, i = position.z, pl = sin(u * 8.5 + uT * .10 + i * 2.1) * 30. + sin(u * 21. - uT * .17 + i) * 9., a = mix(-430., 430., u) + sin(u * 13. + uT * .07) * 16., b = -285. - i * 62. + pl, al = (96. + 46. * rn(vec2(u * 6. + uT * .05, i * 9.))) * (1. + .22 * i); vQ = vec3(u, v, i); vec3 p = uO + vec3((a + b) * .70711, 34. + i * 14. + 12. * sin(u * 5. + i) + v * al, (b - a) * .70711); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); gl_Position.z = min(gl_Position.z, gl_Position.w * .99998); }`;
const F_AUR = /* glsl */ `precision highp float; uniform float uT, uK; in vec3 vQ; layout(location = 0) out vec4 o;
${RUIDO_GLSL}
void main() { float u = vQ.x, v = vQ.y, i = vQ.z, hay = smoothstep(.34, .72, rn(vec2(u * 5.2 + uT * .045 + i * 4., i * 3. + uT * .02))), hi = .38 + .5 * rn(vec2(u * 150. + uT * .5, i * 7.)) + .42 * rn(vec2(u * 46. - uT * .35, i * 5. + 2.)), pie = smoothstep(0., .07, v), k = pie * pow(1. - v, 1.9) * hay * hi * smoothstep(0., .1, u) * smoothstep(1., .9, u); vec3 c = mix(vec3(.10, .82, .44), vec3(.34, .16, .74), smoothstep(.10, .78, v)) + vec3(.85, .22, .42) * (1. - smoothstep(.02, .11, v)) * .3; o = vec4(c * k * uK, 0.); }`;
const T_ADD = { transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneFactor, glslVersion: T.GLSL3 } as const;

export class LlegadaHielo extends Entrada3D {
  private vio: any; private thor: Ent | null; private tS = 0; private fin = false; private u = { uT: { value: 0 }, uK: { value: 0 }, uO: { value: new T.Vector3() } }; private uh = { uT: this.u.uT, uK: { value: 0 } }; private ma: T.Mesh[] = []; private ex: any; private cruje = 0;
  constructor(M: Mundo3D, j: Juego) {
    super(M, null, j); this.hito = { sube: 12.1, fin: 15.4, nombre: [7.8, 8.7, 11.2, 12.1] }; this.thor = (j.monstruos.find((m) => (m as any).invocaId === 'thor') as any) ?? null; if (this.thor) { const [x, y] = cel(-1.9, 82.7); this.thor.x = x; this.thor.y = y; }
    const A = M.ambiente; this.vio = { dia: A.dia, den: A.niebla.den, alto: A.niebla.alto, abre: A.niebla.abre, vin: A.vin }; A.niebla.abre = undefined;
    const [ox, oz] = cel(0, 0); this.u.uO.value.set(ox, 0, oz);
    /* los halos: la llama de cada uno, la de su palo en la empalizada (un pelo antes: la montaña primero) y su charco en la nieve. La del muelle, desde siempre */ const si: number[] = [], ta: number[] = [], pon = (a: number, b: number, y: number, t: number, s: number) => { const [x, z] = cel(a, b); si.push(x, y, z, t); ta.push(s); };
    for (const p of PUESTOS) { const t = p.id === 'tuya' ? -9 : PRENDE[p.id]; if (t === undefined) continue; const a = p.luz[0] + (p.a > p.luz[0] ? 0.5 : -0.5), b = p.luz[1], [x, z] = cel(a, b), y = M.altura(x, z); pon(a, b, y + (p.corto ? 2 : 4.5), t, p.corto ? 0.7 : 1.25); if (!p.corto) pon(a, b, y + 0.2, t, -8.5); if (p.gancho !== null && p.id !== 'tuya') pon(p.gancho, EMPALIZADA.b + 1.4, 12.2 + 5.95, t - 0.2, 1.25); }
    const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('sitio', new T.InstancedBufferAttribute(new Float32Array(si), 4)); g.setAttribute('tam', new T.InstancedBufferAttribute(new Float32Array(ta), 1)); g.instanceCount = ta.length;
    const q = new T.BufferGeometry(), p: number[] = [], ix: number[] = [], N = calidad.movil ? 60 : 130, V = 6, C = calidad.movil ? 2 : 3; for (let i = 0; i < C; i++) { const o = p.length / 3; for (let v = 0; v <= V; v++) for (let u = 0; u <= N; u++) p.push(u / N, (v / V) ** 1.5, i); for (let v = 0; v < V; v++) for (let u = 0; u < N; u++) { const a = o + v * (N + 1) + u; ix.push(a, a + 1, a + N + 2, a, a + N + 2, a + N + 1); } } q.setAttribute('position', new T.BufferAttribute(new Float32Array(p), 3)); q.setIndex(ix);
    this.ma = [new T.Mesh(q, new T.RawShaderMaterial({ ...T_ADD, vertexShader: V_AUR, fragmentShader: F_AUR, uniforms: this.u as any })), new T.Mesh(g, new T.RawShaderMaterial({ ...T_ADD, vertexShader: V_HALO, fragmentShader: F_HALO, uniforms: this.uh as any }))]; this.ma.forEach((m, i) => { m.frustumCulled = false; m.renderOrder = 1 + i; });
    this.ex = { paso() { /* lo mueve la toma */ }, entra: (p: Pintor) => { for (const m of this.ma) if (m.parent !== p.humo) p.humo.add(m); }, tira: () => { for (const m of this.ma) { m.removeFromParent(); m.geometry.dispose(); (m.material as T.Material).dispose(); } this.ma = []; } }; M.extra.push(this.ex); if (G.__pintor3d) this.ex.entra(G.__pintor3d); this.velas(0);
  }
  /** Lo que el guion del pueblo sabe de sus lámparas mientras dura la toma: apagadas hasta su hora, y las de lejos también se dibujan. */
  private velas(t: number) { const S = G.__fortin4?.S; if (!S) return; S.lejos = true; S.vela ??= {}; for (const k in PRENDE) S.vela[k] = ss(PRENDE[k], PRENDE[k] + 0.4, t); }
  override paso(dt: number, j: Juego) {
    const t = (this.t += dt), M = this.M, salta = dt === 0 || t - this.tS > 0.6 || t < this.tS, suena = !salta && !(M as any).mudo; this.tS = t; j.heroe.x = this.x; j.heroe.y = this.z; j.heroe.dir = 'n' as any; j.heroe.acc = 'quieto'; this.velas(t); M.varaLuz = 0.6;
    { const H = M.heroe; if (H) { const du = (H.c.md.clips.get('quieto') as any)?.dur ?? 4; H.actua = t < this.hito.fin - 0.1 ? { clip: 'quieto', t: t % du, giro: -Math.PI * 0.75 } : null; } } if (this.thor) { this.thor.dir = 'n' as any; (this.thor as any).acc = 'quieto'; }
    // el hielo que aprieta: cruje, y del casco salta un polvo blanco
    if (!(M as any).mudo) this.una('calla', 0, () => Sonido.musica(null as any)); if ((this.cruje -= dt) <= 0 && t < 11.8) { this.cruje = t < 3.4 ? rnd(0.7, 1.2) : rnd(1.8, 3.2); const k = 1 - ss(3.2, 6.8, t) * 0.7; if (suena) { ef('madera', { vol: 0.5 * k, tono: rnd(0.3, 0.46), dist: 4 }); if (R() < 0.6) ef('jefe_hielo_forma', { vol: 0.16 * k, tono: rnd(0.42, 0.6), dist: 6 }); } for (let i = 0; i < (calidad.movil ? 7 : 16); i++) { const [x, z] = cel(rnd(8, 14), rnd(85.4, 86.4)); M.motas.echa({ x, y: rnd(0.4, 2.8), z, vx: rnd(-0.3, 0.5), vy: rnd(-0.2, 0.5), vz: rnd(-0.1, 0.5), dur: rnd(0.8, 1.7), r: 0.62, g: 0.74, b: 0.9, ta: rnd(0.014, 0.03), gr: 2.2, roce: 1.4, rebota: 0, cl: 1 }); } }
    /* el plato del muelle humea */ if (t > 3.6 && t < 7.8 && R() < dt * 5) { const [x, z] = cel(0.75, 74.3); M.poder.nubes.echa({ x, y: M.altura(x, z) + 1.4, z, r: 0.14, dur: 2.2, cl: NUBE.vapor, k: 0.5, crece: 1.8, vx: 0.08, vy: 0.55, vz: 0.03 }); }
    // las lámparas, una por una: cada una con su nota, más grave cuanto más cerca del mar
    let n = 0; for (const k in PRENDE) { const i = n++; this.una('l_' + k, PRENDE[k], () => { if (!suena) return; ef('campanilla', { vol: 0.16 + i * 0.022, tono: NOTAS[i], dist: 16 - i }); ef('fuego_lanzar', { vol: 0.07 + i * 0.012, tono: 1.7, dist: 14 - i }); }); }
    this.una('musica', 7.2, () => { if (!(M as any).mudo) Sonido.musica(MUSICA_ACTO(4, 'pueblo') as any); });
    this.u.uT.value = t; this.uh.uK.value = 1 - ss(0.12, 0.7, this.S); this.u.uK.value = ss(5.4, 10.3, t) * 0.5 * (1 - ss(0.05, 0.5, this.S)); M.vistaCine = t < this.hito.fin;
  }
  /** La cámara: una sola curva por los encuadres, y al final la misma grúa de las otras llegadas. */
  override encuadra(cx: number, cy: number, w: number, h: number): T.PerspectiveCamera {
    const c = this.cam, t = this.t, V = VISTAS, L = this.hito; let i = 0; while (i + 2 < V.length && t >= V[i + 1][0]) i++; const A = V[i], B = V[i + 1], dt = B[0] - A[0], u = Math.min(1, (t - A[0]) / dt), ve = (k: number, f: (q: (typeof V)[number]) => number) => { const a = V[Math.max(0, k - 1)], b = V[Math.min(V.length - 1, k + 1)]; return k === 0 ? 0 : (f(b) - f(a)) / (b[0] - a[0]); }, he = (f: (q: (typeof V)[number]) => number) => { const u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * f(A) + (u3 - 2 * u2 + u) * dt * ve(i, f) + (-2 * u3 + 3 * u2) * f(B) + (u3 - u2) * dt * ve(i + 1, f); };
    const S = s5(L.sube, L.fin, t), tem = 1 - ss(0, 0.5, S), pu = (k: 1 | 2): T.Vector3 => { const [x, z] = cel(he((q) => q[k][0]), he((q) => q[k][1])); return new T.Vector3(x, he((q) => q[k][2]), z); }, O = pu(1), Q = pu(2); let fov = he((q) => q[3]); O.y += Math.sin(t * 0.8) * 0.04 * tem; Q.y += Math.sin(t * 0.66 + 1) * 0.035 * tem; if (O.y < 0.9) O.y = 0.9;
    { /* en lo más angosto (un teléfono de pie, un iPad) el lente se abre para que entre lo mismo a lo ancho */ const as = w / h; if (as < 1.6) fov = Math.min(74, (2 * Math.atan(Math.tan((fov * Math.PI) / 360) * (1.6 / as) ** 0.7) * 180) / Math.PI); }
    const d = O.clone().sub(Q); let D = d.length(), az = (Math.atan2(d.x, d.z) * 180) / Math.PI - 45, el = (Math.asin(d.y / D) * 180) / Math.PI; while (az < -180) az += 360; while (az > 180) az -= 360;
    if (S > 0) { const a = cx / 16, b = cy / 8, F = new T.Vector3((a + b) / 2, 0, (b - a) / 2), p0 = h / 2 / Math.tan((fov * Math.PI) / 360) / D, ppc = Math.exp(mz(Math.log(p0), Math.log(PPC), s5(0, 0.94, S))), f1 = Math.exp(mz(Math.log(fov), Math.log(0.55), ss(0.24, 1, S))); el = mz(el, 30, ss(0, 0.66, S)); az = mz(az, 0, ss(0, 0.94, S)); Q.lerp(F, ss(0, 1, S)); fov = f1; D = h / 2 / (ppc * Math.tan((fov * Math.PI) / 360)); }
    const ra = ((45 + az) * Math.PI) / 180, re = (el * Math.PI) / 180, di = new T.Vector3(Math.sin(ra) * Math.cos(re), Math.sin(re), Math.cos(ra) * Math.cos(re)); if (S >= 1) di.copy(A_CAMARA); c.fov = fov; c.aspect = w / h; c.near = Math.max(0.3, D - 170); c.far = D + 170 + 640 * (1 - ss(0, 0.6, S)); c.position.copy(Q).addScaledVector(di, D); c.up.set(0, 1, 0); c.lookAt(Q); c.updateProjectionMatrix(); c.projectionMatrixInverse.copy(c.projectionMatrix).invert(); c.updateMatrixWorld(true);
    this.S = S; const M = this.M; M.lejania = 1 - ss(0.16, 0.62, S); M.aireCine = mz(0.8, 1, S); M.fuegoCielo.set(-1, 0, 1, 0);
    /* el cielo de la hora azul, y el aire que se abre para que se vea el pueblo entero */ const E = M.ambiente as any, W = this.vio, f = ss(0.3, 0.96, S); E.niebla.den = mz(mz(0.011, 0.0042, ss(4.4, 8.2, t)), W.den, f); E.niebla.alto = mz(5, W.alto, f); E.vin = mz(0.3, W.vin, f); if (S > 0.97) E.dia = W.dia; else { const X = (E.dia ??= { horizonte: new T.Color(), cenit: new T.Color() }), g = ss(0.5, 0.94, S), N = E.niebla.c as T.Color; for (const [q, r, v, b] of [[X.horizonte, 0.085, 0.16, 0.3], [X.cenit, 0.012, 0.027, 0.082]] as const) q.setRGB(mz(r, N.r * 0.34, g), mz(v, N.g * 0.34, g), mz(b, N.b * 0.34, g)); } return c;
  }
  override tira() {
    if (this.fin) return; this.fin = true; const M = this.M, A = M.ambiente as any, V = this.vio, S = G.__fortin4?.S; A.dia = V.dia; A.niebla.den = V.den; A.niebla.alto = V.alto; A.niebla.abre = V.abre; A.vin = V.vin; M.lejania = 0; M.aireCine = 1; if (S) { S.vela = null; S.lejos = false; } const i = M.extra.indexOf(this.ex); if (i >= 0) M.extra.splice(i, 1); this.ex.tira(); super.tira(); void S2;
  }
}
