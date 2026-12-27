// El relieve de la luz, de un solo viaje (27 dic 2026, Rick: «no es fluido ni en el PC»).
//
// Con la imagen de Cine y la luz avanzada, cada dibujo del mundo deja además su relieve (hacia dónde mira cada punto) y su alto en dos lienzos del tamaño de la pantalla: con eso la luz conoce la
// forma de las cosas. Eran dos pegadas más por dibujo (en una pelea, 1.600 de las 2.800 imágenes de cada cuadro, y 1.500 cambios de transformación) y al final los dos lienzos enteros subían a la
// tarjeta. Aquí cada pegada es una fila de números: al terminar el mundo la tarjeta las pinta todas juntas, en el mismo orden, donde el pase de la luz las lee. Las láminas de relieve suben una
// sola vez. Da los mismos puntos (t5720_relieve_lote.cjs). `__relieveLienzo` vuelve a los dos lienzos.
//
// Un lienzo mezcla «encima» (lo nuevo más lo de abajo por uno menos su alfa) y «borrar» (lo de abajo por uno menos el alfa). La tarjeta no puede cambiar de mezcla en cada pieza sin cortar el lote:
// el alfa de cada blanco lleva solo CUÁNTO tapa la pieza, y el alfa de verdad del relieve y del alto van como un color más. Así las dos mezclas son la misma cuenta. Una última pasada los acomoda.
type Fuente = TexImageSource & { width: number; height: number };
interface Tex { t: WebGLTexture; w: number; h: number; v: number; us: number; b: number }

const MAXQ = 12000, F = 18; // (números por pieza: matriz 6, destino 4, origen 4, modo, alfa, corrimiento de la máscara 2)
const dat = new Float32Array(MAXQ * F), sn: (Tex | null)[] = new Array(MAXQ).fill(null), sa: (Tex | null)[] = new Array(MAXQ).fill(null);
let n = 0, abierto = false, cuadro = 0, g: WebGL2RenderingContext | null = null, masc: Tex | null = null;
let estable = new WeakMap<object, Tex>(), alfas = new WeakMap<object, Tex>(); const vivas: Tex[] = [], sueltas: Tex[] = [], usadas: Tex[] = []; let bytes = 0;
export const cuentaLote = { piezas: 0, tandas: 0, subidas: 0, dinamicas: 0, mb: 0, ms: 0 };
(globalThis as any).__loteRelieve = cuentaLote;

export const loteAbierto = () => abierto;
/** Empieza el cuadro. `gl` es el contexto donde vive el pase de la luz. */
export function abrirLote(gl: WebGL2RenderingContext) { if (gl !== g) { olvidarLote(); g = gl; } n = 0; abierto = true; cuadro++; grandes = 0; gasto = 0; esperaron = esperan; esperan = 0; const t = performance.now(); if (t - ultimo > 600) libre = cuadro + (ultimo ? 12 : 40); ultimo = t; cuentaLote.subidas = cuentaLote.dinamicas = 0; }
export function cerrarLote() { abierto = false; }
/** Se perdió la tarjeta: nada de lo subido vale. */
export function olvidarLote() { estable = new WeakMap(); alfas = new WeakMap(); vivas.length = sueltas.length = usadas.length = 0; bytes = 0; masc = null; prog = null; blancos = null; g = null; n = 0; abierto = false; }

const nuevaTex = (): WebGLTexture => { const t = g!.createTexture()!; g!.bindTexture(g!.TEXTURE_2D, t); for (const [k, v] of [[g!.TEXTURE_MIN_FILTER, g!.NEAREST], [g!.TEXTURE_MAG_FILTER, g!.NEAREST], [g!.TEXTURE_WRAP_S, g!.CLAMP_TO_EDGE], [g!.TEXTURE_WRAP_T, g!.CLAMP_TO_EDGE]]) g!.texParameteri(g!.TEXTURE_2D, k, v); return t; };
const sube = (t: Tex, s: Fuente) => {
  g!.activeTexture(g!.TEXTURE0); g!.bindTexture(g!.TEXTURE_2D, t.t); g!.pixelStorei(g!.UNPACK_FLIP_Y_WEBGL, false); g!.pixelStorei(g!.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  if (t.w === s.width && t.h === s.height) g!.texSubImage2D(g!.TEXTURE_2D, 0, 0, 0, g!.RGBA, g!.UNSIGNED_BYTE, s); else { g!.texImage2D(g!.TEXTURE_2D, 0, g!.RGBA, g!.RGBA, g!.UNSIGNED_BYTE, s); bytes += (s.width * s.height - t.w * t.h) * 4; t.w = s.width; t.h = s.height; t.b = t.w * t.h * 4; }
  g!.pixelStorei(g!.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); cuentaLote.subidas++;
};
// (27 dic 2026) Una lámina de relieve de 2048 x 2048 son 16 MB, y cada sitio nuevo trae varias: subir una entera en un cuadro era un tirón. Entran de a franjas de 256 filas, hasta PRES bytes por cuadro
// entre todas, y la pieza espera sin su relieve hasta que la suya está entera (unos pocos cuadros). Recién llegado a un sitio (detrás del fundido) entran sin medida. `__subidaEntera` lo de antes.
// (27 dic 2026, segunda vuelta) La fila de la tarjeta tiene sitio para una o dos franjas: la tercera del mismo cuadro se quedaba esperando a que la tarjeta terminara de pintar (40 ms por cuadro recién llegado).
// Jugando entra una franja por cuadro, y mientras la pantalla del viaje tapa (`loteOculto`) entran todas. `__subidaDeATres` lo de antes.
const FR = 256, presupuesto = () => ((globalThis as any).__subidaDeATres ? 6 : 2) * 1048576; let gasto = 0, libre = 40, ultimo = 0, oculto = false, esperan = 0, esperaron = 0; const parte = new WeakMap<object, number>();
const conMedida = () => !oculto && cuadro >= libre;
/** Con la pantalla del viaje puesta las láminas entran sin medida. Al quitarla, de a poco desde el primer cuadro que se ve. */
export function loteOculto(si: boolean) { oculto = si; if (!si) { libre = cuadro; ultimo = performance.now(); } }
/** Cuántas piezas del último cuadro se quedaron sin su relieve porque su lámina todavía está entrando. */
export const loteEsperan = () => esperaron;
const deAFranjas = (s: Fuente) => s.width * s.height >= 500000 && s instanceof ImageBitmap && !(globalThis as any).__subidaEntera;
/** Sube lo que quepa en este cuadro de esa lámina. Devuelve si ya está entera. */
function adelanta(s: Fuente): boolean {
  const v = (s as any).__rv ?? 0; let t = estable.get(s); if (t && t.t && t.v === v && t.w === s.width && t.h === s.height) return true;
  const PRES = presupuesto(); if (conMedida() && gasto >= PRES) return false; const gl = g!;
  if (!t || !t.t) { t = { t: nuevaTex(), w: 0, h: 0, v: -1, us: 0, b: 0 }; estable.set(s, t); vivas.push(t); parte.delete(t); }
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t.t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  if (t.w !== s.width || t.h !== s.height || !parte.has(t)) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, s.width, s.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); bytes += s.width * s.height * 4 - t.b; t.w = s.width; t.h = s.height; t.b = t.w * t.h * 4; t.v = -1; parte.set(t, 0); }
  let y = parte.get(t)!; while (y < t.h && (!conMedida() || gasto < PRES)) { const h = Math.min(FR, t.h - y); gl.pixelStorei(gl.UNPACK_SKIP_ROWS, y); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, y, t.w, h, gl.RGBA, gl.UNSIGNED_BYTE, s); y += h; gasto += t.w * h * 4; }
  gl.pixelStorei(gl.UNPACK_SKIP_ROWS, 0); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); parte.set(t, y); t.us = cuadro; cuentaLote.subidas++; if (y < t.h) return false; t.v = v; parte.delete(t); return true;
}
/** Una lámina o un dibujo que no cambia (o que avisa con `__rv` cuando se vuelve a pintar): sube una vez. */
function deLamina(s: Fuente): Tex {
  const v = (s as any).__rv ?? 0; let t = estable.get(s); if (!t || !t.t) { t = { t: nuevaTex(), w: 0, h: 0, v: -1, us: 0, b: 0 }; estable.set(s, t); vivas.push(t); }
  if (t.v !== v || t.w !== s.width || t.h !== s.height) { sube(t, s); t.v = v; } t.us = cuadro; return t;
}
/** Un dibujo que puede cambiar en el mismo cuadro (un lienzo de trabajo): sube en el acto y a una textura propia. */
function suelta(s: Fuente): Tex { const t = sueltas.pop() ?? { t: nuevaTex(), w: 0, h: 0, v: 0, us: 0, b: 0 }; sube(t, s); t.us = cuadro; usadas.push(t); cuentaLote.dinamicas++; return t; }
/** De una lámina de color solo hace falta cuánto tapa cada punto: se guarda en un canal. */
function deAlfa(s: Fuente): Tex {
  const v = (s as any).__rv ?? 0; let t = alfas.get(s); if (t && t.t && t.v === v && t.w === s.width && t.h === s.height) { t.us = cuadro; return t; }
  if (!t || !t.t) { t = { t: nuevaTex(), w: 0, h: 0, v: -1, us: 0, b: 0 }; alfas.set(s, t); vivas.push(t); }
  const gl = g!, P = armar(), paso: Tex = { t: nuevaTex(), w: 0, h: 0, v: 0, us: 0, b: 0 }; sube(paso, s); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, s.width, s.height, 0, gl.RED, gl.UNSIGNED_BYTE, null); bytes += s.width * s.height - t.b; t.w = s.width; t.h = s.height; t.b = t.w * t.h; t.v = v; t.us = cuadro;
  gl.bindFramebuffer(gl.FRAMEBUFFER, P.fa); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t.t, 0); gl.viewport(0, 0, t.w, t.h); gl.disable(gl.BLEND); gl.useProgram(P.alfa); gl.bindTexture(gl.TEXTURE_2D, paso.t); gl.uniform1i(P.uAlfa, 0); gl.bindVertexArray(P.vacio); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindVertexArray(null); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteTexture(paso.t); bytes -= paso.b;
  return t;
}

/** ¿Este dibujo es una lámina guardada? (assets.ts les pone `__rv`; el piso lo sube cada vez que vuelve a pintar un trozo). Lo demás se toma como un lienzo de trabajo. */
const esLamina = (s: unknown): boolean => !(s instanceof HTMLCanvasElement) || (s as any).__rv !== undefined;
/** (las láminas grandes suben de a dos por cuadro: si no, llegar a un sitio nuevo daba un tirón. La que espera se queda un cuadro o dos sin su relieve) */
let grandes = 0; const espera = (s: Fuente, alfa = false): boolean => { if (!alfa && deAFranjas(s)) return !adelanta(s); if (s.width * s.height < 500000 || !conMedida()) return false; const t = (alfa ? alfas : estable).get(s); if (t && t.t && t.v === ((s as any).__rv ?? 0) && t.w === s.width) return false; return ++grandes > 2; };

/** Una pieza: `rn` y `ra` su relieve y su alto (o null), `im` su dibujo (para borrar lo de abajo donde no hay relieve). `tr` la transformación del lienzo. `mx`, `my`: con la ventana abierta alrededor del héroe. */
export function meter(tr: DOMMatrix, rn: Fuente | null, ra: Fuente | null, im: Fuente | null, sx: number, sy: number, sw: number, sh: number, dx: number, dy: number, dw: number, dh: number, alfa: number, heroe: boolean, mascara: Fuente | null = null, mx = 0, my = 0) {
  if (n >= MAXQ || alfa <= 0) return; let modo: number, a: Tex | null, b: Tex | null = null;
  if (rn && !(rn as any).width || ra && !(ra as any).width) return;
  if (rn && espera(rn) || ra && rn && espera(ra)) { esperan++; return; }
  if (rn && ra) { modo = heroe ? 1 : 0; a = deLamina(rn); b = deLamina(ra); }
  else { if (!im || !(im as any).width) return; const lam = esLamina(im); if (lam && espera(im, true)) return; const c = lam ? deAlfa(im) : suelta(im); if (rn) { modo = 2; a = deLamina(rn); b = c; } else { modo = 3; a = c; } if (!lam) modo |= 16; }
  if (mascara) { modo |= 8; masc ??= deLamina(mascara); masc.us = cuadro; }
  const o = n * F; dat[o] = tr.a; dat[o + 1] = tr.b; dat[o + 2] = tr.c; dat[o + 3] = tr.d; dat[o + 4] = tr.e; dat[o + 5] = tr.f; dat[o + 6] = dx; dat[o + 7] = dy; dat[o + 8] = dw; dat[o + 9] = dh; dat[o + 10] = sx; dat[o + 11] = sy; dat[o + 12] = sw; dat[o + 13] = sh; dat[o + 14] = modo; dat[o + 15] = alfa; dat[o + 16] = mx; dat[o + 17] = my;
  sn[n] = a; sa[n] = b; n++;
}

// ------------------------------------------------------------------ la tarjeta
const VS = `#version 300 es
layout(location=0) in vec2 pos; layout(location=1) in vec4 tex; layout(location=2) in vec4 dat; out vec2 vT, vM; flat out ivec3 vU; flat out float vA;
void main() { vT = tex.xy; vM = tex.zw; vU = ivec3(dat.xyz + 0.5); vA = dat.w; gl_Position = vec4(pos, 0.0, 1.0); }`;
const FS = `#version 300 es
precision highp float; precision highp int; in vec2 vT, vM; flat in ivec3 vU; flat in float vA; uniform sampler2D T[16];
layout(location=0) out vec4 o0; layout(location=1) out vec4 o1; layout(location=2) out vec4 o2;
vec4 lee(int u, ivec2 p) {
  switch (u) {
    case 0: return texelFetch(T[0], p, 0); case 1: return texelFetch(T[1], p, 0); case 2: return texelFetch(T[2], p, 0); case 3: return texelFetch(T[3], p, 0);
    case 4: return texelFetch(T[4], p, 0); case 5: return texelFetch(T[5], p, 0); case 6: return texelFetch(T[6], p, 0); case 7: return texelFetch(T[7], p, 0);
    case 8: return texelFetch(T[8], p, 0); case 9: return texelFetch(T[9], p, 0); case 10: return texelFetch(T[10], p, 0); case 11: return texelFetch(T[11], p, 0);
    case 12: return texelFetch(T[12], p, 0); case 13: return texelFetch(T[13], p, 0); default: return texelFetch(T[14], p, 0);
  }
}
void main() {
  ivec2 p = ivec2(floor(vT)); float al = vA; int k = vU.x & 7; if ((vU.x & 8) != 0) al *= 1.0 - texelFetch(T[15], ivec2(floor(vM)), 0).a;
  vec4 a = lee(vU.y, p);
  if (k == 3) { float f = ((vU.x & 16) != 0 ? a.a : a.r) * al; o0 = o1 = o2 = vec4(0.0, 0.0, 0.0, f); return; } // (sin relieve: borra lo de abajo donde tapa)
  a *= al; o0 = a; vec4 b = lee(vU.z, p);
  if (k == 2) { float f = ((vU.x & 16) != 0 ? b.a : b.r) * al; o1 = vec4(0.0, 0.0, 0.0, f); o2 = vec4(a.a, 0.0, 0.0, a.a); return; }
  b *= al; float s = k == 1 ? min(1.0, a.a * 2.0) : 0.0; // (el héroe deja su silueta en el azul del alto: la luz de atrás no lo hunde)
  o1 = vec4(b.rg, min(1.0, b.a + s), b.a); o2 = vec4(a.a, min(1.0, b.b + s), 0.0, a.a);
}`;
const VSL = `#version 300 es
void main() { gl_Position = vec4(gl_VertexID == 1 ? 3.0 : -1.0, gl_VertexID == 2 ? 3.0 : -1.0, 0.0, 1.0); }`;
const FSA = `#version 300 es
precision highp float; uniform sampler2D t; out vec4 o; void main() { o = vec4(texelFetch(t, ivec2(gl_FragCoord.xy), 0).a, 0.0, 0.0, 1.0); }`;
const FSF = `#version 300 es
precision highp float; uniform sampler2D a, b, c; layout(location=0) out vec4 oN; layout(location=1) out vec4 oA;
void main() { ivec2 p = ivec2(gl_FragCoord.xy); vec4 A = texelFetch(a, p, 0), B = texelFetch(b, p, 0), C = texelFetch(c, p, 0); oN = C.r > 0.0 ? vec4(min(A.rgb / C.r, 1.0), C.r) : vec4(0.0); oA = B.b > 0.0 ? vec4(min(vec3(B.rg, C.g) / B.b, 1.0), B.b) : vec4(0.0); }`;
interface Prog { p: WebGLProgram; alfa: WebGLProgram; fin: WebGLProgram; uAlfa: WebGLUniformLocation | null; vao: WebGLVertexArrayObject; vacio: WebGLVertexArrayObject; vb: WebGLBuffer; fa: WebGLFramebuffer }
let prog: Prog | null = null, blancos: { w: number; h: number; f: WebGLFramebuffer; t: WebGLTexture[]; ff: WebGLFramebuffer; N: WebGLTexture | null; A: WebGLTexture | null } | null = null;
const V = 10; let vert = new Float32Array(1024 * 4 * V);
function armar(): Prog {
  if (prog) return prog; const gl = g!; const sh = (t: number, s: string) => { const x = gl.createShader(t)!; gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error('relieve_lote: ' + gl.getShaderInfoLog(x)); return x; };
  const pr = (v: string, f: string) => { const p = gl.createProgram()!; gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('relieve_lote: ' + gl.getProgramInfoLog(p)); return p; };
  const p = pr(VS, FS), alfa = pr(VSL, FSA), fin = pr(VSL, FSF), vao = gl.createVertexArray()!, vacio = gl.createVertexArray()!, vb = gl.createBuffer()!, ib = gl.createBuffer()!;
  gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, vb); const s = V * 4; gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, s, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, s, 8); gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.FLOAT, false, s, 24);
  const ix = new Uint16Array(MAXQ * 6); for (let i = 0; i < MAXQ; i++) ix.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 1, i * 4 + 3], i * 6); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW);
  gl.bindVertexArray(null); gl.useProgram(p); gl.uniform1iv(gl.getUniformLocation(p, 'T[0]'), Array.from({ length: 16 }, (_, i) => i)); gl.useProgram(fin); ['a', 'b', 'c'].forEach((k, i) => gl.uniform1i(gl.getUniformLocation(fin, k), i));
  return (prog = { p, alfa, fin, uAlfa: gl.getUniformLocation(alfa, 't'), vao, vacio, vb, fa: gl.createFramebuffer()! });
}
function blanco(w: number, h: number, N: WebGLTexture, A: WebGLTexture) {
  const gl = g!; let B = blancos; if (B && B.w === w && B.h === h && B.N === N && B.A === A) return B;
  B ??= { w: 0, h: 0, f: gl.createFramebuffer()!, t: [nuevaTex(), nuevaTex(), nuevaTex()], ff: gl.createFramebuffer()!, N: null, A: null };
  for (const t of [...B.t, N, A]) { gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); }
  gl.bindFramebuffer(gl.FRAMEBUFFER, B.f); B.t.forEach((t, i) => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t, 0)); gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1, gl.COLOR_ATTACHMENT2]);
  gl.bindFramebuffer(gl.FRAMEBUFFER, B.ff); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, N, 0); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, A, 0); gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
  B.w = w; B.h = h; B.N = N; B.A = A; return (blancos = B);
}
/** Los dos blancos cambiaron por otro lado (se subió un lienzo encima): hay que volver a armarlos. */
export const soltarBlancos = () => { if (blancos) blancos.w = 0; };

/** Pinta todo lo juntado en `N` (relieve) y `A` (alto), del tamaño del lienzo. */
export function volcarLote(N: WebGLTexture, A: WebGLTexture, w: number, h: number) {
  const gl = g!, t0 = performance.now(), P = armar(), B = blanco(w, h, N, A); abierto = false; if (vert.length < n * 4 * V) vert = new Float32Array(Math.ceil(n * 1.3) * 4 * V);
  // las esquinas de cada pieza y a qué toma va cada lámina (15 por tanda; la 16 es la máscara de la ventana)
  const cortes: number[] = [0], tomas: Tex[][] = [[]]; let T = tomas[0]!, kx = 2 / w, ky = 2 / h, marca = 0; const enTanda = (t: Tex) => ((t as any).k === marcaDe + marca ? (t as any).u as number : -1), marcaDe = cuadro * 4096;
  const pon = (t: Tex) => { (t as any).k = marcaDe + marca; (t as any).u = T.length; T.push(t); return T.length - 1; };
  for (let i = 0, v = 0; i < n; i++) {
    const a = sn[i]!, b = sa[i], o = i * F; let ua = enTanda(a), ub = b ? enTanda(b) : 0;
    if (T.length + (ua < 0 ? 1 : 0) + (ub < 0 ? 1 : 0) > 15) { marca++; cortes.push(i); tomas.push((T = [])); ua = -1; ub = b ? -1 : 0; }
    if (ua < 0) ua = pon(a); if (ub < 0) ub = b === a ? ua : pon(b!);
    const m0 = dat[o]!, m1 = dat[o + 1]!, m2 = dat[o + 2]!, m3 = dat[o + 3]!, m4 = dat[o + 4]!, m5 = dat[o + 5]!, x0 = dat[o + 6]!, y0 = dat[o + 7]!, x1 = x0 + dat[o + 8]!, y1 = y0 + dat[o + 9]!, u0 = dat[o + 10]!, v0 = dat[o + 11]!, u1 = u0 + dat[o + 12]!, v1 = v0 + dat[o + 13]!, mo = dat[o + 14]!, al = dat[o + 15]!, mx = dat[o + 16]!, my = dat[o + 17]!;
    for (let e = 0; e < 4; e++) { const X = e & 1 ? x1 : x0, Y = e & 2 ? y1 : y0, U = e & 1 ? u1 : u0, W = e & 2 ? v1 : v0; vert[v++] = (m0 * X + m2 * Y + m4) * kx - 1; vert[v++] = (m1 * X + m3 * Y + m5) * ky - 1; vert[v++] = U; vert[v++] = W; vert[v++] = U - mx; vert[v++] = W - my; vert[v++] = mo; vert[v++] = ua; vert[v++] = ub; vert[v++] = al; }
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER, B.f); gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.useProgram(P.p); gl.bindVertexArray(P.vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, P.vb); gl.bufferData(gl.ARRAY_BUFFER, vert.subarray(0, n * 4 * V), gl.STREAM_DRAW); gl.enable(gl.BLEND); gl.blendEquation(gl.FUNC_ADD); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  if (masc) { gl.activeTexture(gl.TEXTURE15); gl.bindTexture(gl.TEXTURE_2D, masc.t); }
  for (let k = 0; k < cortes.length; k++) { const i0 = cortes[k]!, i1 = k + 1 < cortes.length ? cortes[k + 1]! : n; if (i1 <= i0) continue; tomas[k]!.forEach((t, u) => { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, t.t); }); gl.drawElements(gl.TRIANGLES, (i1 - i0) * 6, gl.UNSIGNED_SHORT, i0 * 12); }
  gl.disable(gl.BLEND); gl.bindVertexArray(P.vacio); gl.bindFramebuffer(gl.FRAMEBUFFER, B.ff); gl.useProgram(P.fin); B.t.forEach((t, u) => { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, t); }); gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.bindVertexArray(null); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  cuentaLote.piezas = n; cuentaLote.tandas = cortes.length; for (let i = 0; i < n; i++) sn[i] = sa[i] = null; n = 0; limpiar(); cuentaLote.mb = Math.round(bytes / 1048576); cuentaLote.ms = cuentaLote.ms * 0.9 + (performance.now() - t0) * 0.1;
}
/** Las de trabajo vuelven a la bolsa; de las láminas, las que no se usan hace rato se van cuando se pasa del tope. */
function limpiar() {
  while (usadas.length) sueltas.push(usadas.pop()!); while (sueltas.length > 40) { const t = sueltas.shift()!; g!.deleteTexture(t.t); bytes -= t.b; }
  if (cuadro % 120) return; const tope = ((globalThis as any).__topeLote ?? 420) * 1048576;
  // (los dibujos de un solo cuadro, como el héroe que se pinta al vuelo, se van a los dos segundos)
  for (let i = vivas.length - 1; i >= 0; i--) { const t = vivas[i]!; if (t === masc) continue; const v = cuadro - t.us; if (v > 1800 || v > 120 && (t.b < 600000 || bytes > tope)) { g!.deleteTexture(t.t); bytes -= t.b; t.w = t.h = t.b = 0; t.v = -1; t.t = null as any; vivas.splice(i, 1); } }
}

// ------------------------------------------------------------------ para la capa de sombras (render/sombras_lote.ts): la misma tarjeta y los mismos dibujos, solo cuánto tapa cada punto
/** La tarjeta donde está abierto el lote, o null. */
export const tarjetaLote = () => (abierto ? g : null);
/** Cuánto tapa cada punto de ese dibujo: la textura y en qué canal viene (0 rojo, 3 alfa). Null si todavía no puede (espera su turno para subir). */
export function alfaLote(im: Fuente): { t: WebGLTexture; canal: 0 | 3 } | null {
  if (!abierto || !im || !im.width) return null; if ((im as any).__fijo) return { t: deLamina(im).t, canal: 3 }; if (!esLamina(im)) return { t: suelta(im).t, canal: 3 }; if (espera(im, true)) return null; return { t: deAlfa(im).t, canal: 0 };
}
export const nuevoPrograma = (vs: string, fs: string): WebGLProgram => { const gl = g!, sh = (t: number, s: string) => { const x = gl.createShader(t)!; gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error('lote: ' + gl.getShaderInfoLog(x)); return x; }, p = gl.createProgram()!; gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('lote: ' + gl.getProgramInfoLog(p)); return p; };
