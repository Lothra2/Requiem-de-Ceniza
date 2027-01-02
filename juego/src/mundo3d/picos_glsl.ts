// La pizarra de la montaña, en cuentas y sin una textura nueva: todas las láminas caen para el mismo lado, como las hojas de un libro tirado, y el último sol les pega de costado. La llevan el terreno (las cuestas paradas) y las piezas de clase 2, con las mismas cuentas, así que no se nota dónde termina uno y empieza la otra.
// Solo en las tierras que la piden (`uPizarra.x`, lo prende el guion y lo suelta al salir). Con `__picosGris` no se prende.
//   uPizarra   x: prendida · y: cuánto óxido · z: cuánto líquen · w: cuánta nieve se queda en las repisas
// El clivaje (`PZ`) mira a la izquierda, hacia arriba y un poco hacia acá: es la cara que agarra el sol. Lo que se ve de frente es el canto roto de las láminas, en sombra azul. Está escrito también en picos_talla.ts (`S`, en celdas de pantalla): si cambia uno, cambia el otro.

import { PIZARRA_VIEJA } from './picos_vieja_glsl';
/** (la pieza que trae medido su filo lo avisa con el brillo: `losa` y `caida` en picos_talla.ts) */ const PIEZA_VA = (globalThis as any).__picosPi1 ? '' : 'pzFilo = vM.w > .1 ? vUv.x - 1024. : 9.; ';

/** Las caras grandes de las losas sueltas, tan lisas, parecían una foto estirada. La pizarra se abre en lascas: pedazos de orilla derecha, uno más alto que el otro, cada uno con su tono entero, y el canto del que asoma agarra la luz. `__losaLisa`, antes de cargar: como antes. */ const LASCAS = (globalThis as any).__losaLisa ? '' : 'if ((vM.z > .1 && vM.w > .1) || (uPizarra.x > 1.5 && length(fwidth(vN)) < .03)) { vec3 N1 = normalize(vN), T1 = normalize(cross(vec3(.28, .31, .91), N1)), U1 = cross(N1, T1); vec2 q1 = vec2(dot(vW, T1), dot(vW, U1)), g1, g2; float d1, h1, k1, d2, h2, k2; hojaP(q1 * vec2(.42, .95) + 5., d1, h1, k1, g1); hojaP(q1 * vec2(1.15, 2.3) + 17., d2, h2, k2, g2); float s1 = h1 - k1, s2 = h2 - k2, r1 = smoothstep(.075, .0, d1) * smoothstep(.10, .45, abs(s1)), r2 = smoothstep(.11, .0, d2) * smoothstep(.15, .5, abs(s2)); cp *= (.74 + .46 * h1) * (.90 + .20 * h2) * (1. + r1 * (s1 > 0. ? .55 : -.45)) * (1. + r2 * (s2 > 0. ? .26 : -.24)); np = normalize(np + (T1 * g1.x + U1 * g1.y) * r1 * (s1 > 0. ? .55 : -.30) + (T1 * g2.x + U1 * g2.y) * r2 * (s2 > 0. ? .28 : -.16)); nq = max(nq, .85 * smoothstep(.10, .03, d1) * step(s1, -.22) * step(.42, h2)); cp = mix(cp, vec3(.62, .69, .78), .85 * smoothstep(.10, .03, d1) * step(s1, -.22) * step(.42, h2)); } ';
/** Lo que hace falta antes. Va dentro de NIEVA. */
export const PIZARRA_FD = /* glsl */ `
#ifdef NIEVA
uniform vec4 uPizarra;
const vec3 PZ = vec3(-.311, .480, .820), PZT = vec3(.935, .0, .355), PZU = vec3(.170, .877, -.449);
` + ((globalThis as any).__picosPi1 ? PIZARRA_VIEJA : /* glsl */ `
/* por dónde se partió una capa: pedazos de a lo sumo celda y pico, cada capa girada a su manera. Sale cuánto asoma el pedazo (0 metido, 1 afuera) y a cuánto está su orilla */
vec2 trozoP(vec2 q, float j) { float a = h12(vec2(j, 3.3)) * 3.1416, c = cos(a), s = sin(a); q = vec2(q.x * c + q.y * s, q.y * c - q.x * s) + vec2(j * 7.31, j * 3.17); float y = q.y * 1.1, r = floor(y), k = .78 + .62 * h12(vec2(r, j + 5.)), x = q.x * k + h12(vec2(j, r)) * 5., u = fract(x), v = y - r; return vec2(h12(vec2(floor(x) + r * 17.3, j + 9.)), min(min(u, 1. - u) / k, min(v, 1. - v) / 1.1)); }
/* las hojas vistas de plano: de orillas rectas, cada una de su tamaño. A cuánto está la orilla, qué tan alta quedó esta y qué tan alta la de al lado, y hacia dónde queda la otra */
void hojaP(vec2 p, out float d, out float h, out float k, out vec2 g) { vec2 i = floor(p), f = p - i, A = vec2(9.), B = vec2(8.); float a = 99., b = 99.; h = k = 0.; for (int y = -1; y < 2; y++) for (int x = -1; x < 2; x++) { vec2 c = vec2(x, y); float w = h12(i + c + 3.7); vec2 r = c + .5 + (vec2(w, fract(w * 71.7)) - .5) * .92 - f; float q = dot(r, r); if (q < a) { b = a; B = A; k = h; a = q; A = r; h = fract(w * 913.3); } else if (q < b) { b = q; B = r; k = fract(w * 913.3); } } g = normalize(B - A); d = (b - a) * .5 / max(length(B - A), 1e-3); }
/* el canto entre dos capas, solo donde una asoma más que la otra (así la raya se corta con el pedazo). f: en qué parte de la capa va, l: lo gorda que es, d: cuánto más asoma la vecina, w: hasta dónde llega la sombra, p: lo que mide un punto. Sale: la sombra de la que me tapa, mi filo gastado, la repisa donde se junta el polvo, la raya de abajo */
vec4 filoP(float f, float l, float d, float w, float p) { float s = smoothstep(.10, .48, abs(d)), a = (1. - f) * l, b = f * l; return f > .5 ? (d > 0. ? vec4(s * smoothstep(w, 0., a), 0., 0., 0.) : vec4(0., s * smoothstep(.065 + p, 0., a), 0., 0.)) : (d > 0. ? vec4(0., 0., s * smoothstep(w, 0., b), 0.) : vec4(0., 0., 0., s * smoothstep(.05 + p, 0., b))); }
float pzFilo = 9.; /* a cuántas celdas está el filo vivo de la losa (lo trae la pieza) */
/* P el punto, N la cara como es, pla 1 si es piso (la laja barrida por el viento: la nieve le queda solo en las juntas) y 2 si es una losa suelta (su cara es la cara por donde se partió, mire a donde mire); sale el color, la normal quebrada, la aspereza, la sombra de las grietas y cuánto hielo viejo hay en ellas.
   Mirado en pizarra de verdad: la cara por donde se abre es lisa, mate, casi sin nada, con dos o tres escalones de hoja que empiezan y se acaban; el canto es un montón de hojitas cortas, unas metidas y otras salidas; y el polvo de piedra la aclara en las repisas */
void pizarra(vec3 P, vec3 N, float pla, out vec3 col, out vec3 n, out float asp, out float ao, out float hv, out float nve) {
  vec3 wx = dFdx(P), wy = dFdy(P), Z = PZ, T = PZT, U = PZU; float sue = step(1.5, pla), px = max(length(wx), length(wy)); pla = mix(pla, .8, sue); if (sue > .5) { Z = N; T = normalize(cross(vec3(.28, .31, .91), N)); U = cross(N, T); }
  float gr = rn3(P * .26 + 3.), gf = rn3(P * 1.15 + 11.), gm = rn3(P * 5.1 + 31.), pa = rn3(P * .17 + 21.); vec2 q = vec2(dot(P, T), dot(P, U)); float as = rn(q * 4.6 + 7.) - .5; q += as * vec2(.20, -.16); /* (el canto astillado) */
  float tt = dot(P, Z) + (gr - .5) * .46 + (gf - .5) * .12, ft = fwidth(tt); vec3 r1 = cross(wy, N), r2 = cross(N, wx); float de = dot(wx, r1); vec3 g = abs(de) > 1e-7 ? (dFdx(tt) * r1 + dFdy(tt) * r2) / de : vec3(0.); float lg = length(g), par = mix(smoothstep(.36, .70, lg), 0., sue), cla = mix(max(smoothstep(.66, .93, dot(N, Z)), 1. - par), 1., sue), ca = 1. - cla; g /= lg + .22; /* (par: donde la cara va casi paralela a la hoja, lo que se dibuja por capas se estira y es veta: ahí no va) */
  /* el banco (gordo) y la lámina (fina), cada uno partido en pedazos */
  float kb = tt * .80 + rn(vec2(tt * .62, 4.)) * 1.3, ib = floor(kb), fb = kb - ib, cb = smoothstep(1., .35, ft * .8); vec2 B = trozoP(q * .92, ib), Bv = trozoP(q * .92, ib + (fb > .5 ? 1. : -1.));
  float kf = tt * 3.1 + rn(vec2(tt * 1.7, 9.)) * 1.5 + floor(B.x * 7.) * .37 + as * .5, jf = floor(kf), ff = kf - jf, cf = smoothstep(.95, .35, ft * 3.1), sj = floor(B.x * 13.) * 29.; vec2 L = trozoP(q * 1.3, jf + sj), Lv = trozoP(q * 1.3, jf + sj + (ff > .5 ? 1. : -1.));
  vec4 eb = filoP(fb, 1.15, Bv.x - B.x, .36, px) * cb * (1. - .9 * cla), el = filoP(ff, .3, Lv.x - L.x, .13, px) * cf * ca;
  float gb = smoothstep(.05 + px * .7, .01, B.y / .92 + (gm - .5) * .05) * step(.46, fract(B.x * 19.7)) * cb * (1. - .78 * cla) * smoothstep(.30, .56, rn(q * 1.3 + 17.)), gl = smoothstep(.03 + px * .7, 0., L.y / 1.3) * step(.5, L.x) * cf * ca; /* las grietas que cruzan */
  vec3 fa = vec3(fract(B.x * 57.3), fract(B.x * 131.7), fract(B.x * 317.1)) - .5, fl = (vec3(fract(L.x * 57.3), fract(L.x * 131.7), fract(L.x * 317.1)) - .5) * cf * ca; /* cada pedazo quedó un poco virado */
  float hR = 0., hS = 0., hT = 0.; vec3 dS = vec3(0.); if (cla > .02) { float d, h, k; vec2 g2; hojaP(q * .47 + ib * 5.3, d, h, k, g2); d /= .47; float e = floor(h * 2.6) - floor(k * 2.6), s = min(1., abs(e) * .7) * cla * smoothstep(.34, .60, rn(q * 1.6 + 3.)); if (e > 0.) hR = s * smoothstep(.05 + px, 0., d); else if (e < 0.) hS = s * smoothstep(.17, 0., d); dS = (T * g2.x + U * g2.y) * hR * .8; hT = (floor(h * 2.6) - .8) * cla; } /* de plano: las hojas que se le fueron yendo */
  float fv = smoothstep(.075 + px * .6, 0., pzFilo + (gm - .5) * .10 + as * .05); /* el filo de la losa, mellado */
  float he = smoothstep(.018 + px * .9, px * .2, min(ff, 1. - ff) * .3) * smoothstep(.06, .34, abs(Lv.x - L.x)) * cf * ca, hb = smoothstep(.03 + px * .9, px * .2, min(fb, 1. - fb) * 1.15) * smoothstep(.06, .30, abs(Bv.x - B.x)) * cb * ca; /* la raya misma: un pelo, y se corta con el pedazo */
  float so = min(1., eb.x * .8 + el.x * .6), ri = max(max(eb.y, el.y * .7), max(hR * .8, fv)), po = max(eb.z, el.z * .7), ab = max(eb.w, el.w * .8);
#ifdef PIEZA
  const float KV = .24;
#else
  const float KV = .40; /* (el terreno es redondo: los bloques lo quiebran) */
#endif
  n = normalize(N + fa * KV + fl * .34 + g * (ri * .45 + po * .4 - ab * .45 - so * .2) + dS + (vec3(gm, rn(q * 3.1 + 40.), gf) - .5) * .22);
  /* gris tibio donde le pega el sol y gris azulado en la sombra: el sol es naranja y el cielo azul, así que la piedra se compensa según para dónde mira (sin esto, violeta) */
  float sl = smoothstep(-.15, .50, dot(n, vec3(-.845, .343, .411))), ho = px < .055 ? (rn3(vec3(q * 2.3, tt * 12.5)) - .5) * smoothstep(.055, .028, px) : 0.;
  vec3 cu0 = mix(vec3(.388, .382, .336), vec3(.212, .256, .280), sl), cu1 = mix(vec3(.510, .500, .440), vec3(.280, .330, .352), sl); col = mix(cu0, cu1, mix(smoothstep(.2, .8, B.x * .45 + gr * .55), smoothstep(.25, .75, fract(B.x * 5.3) * .35 + gr * .65), cla));
  col *= (1. - .30 * so - .22 * ab) * (1. - .46 * max(he, hb)) * (1. + ((B.x - .5) * .16 + (L.x - .5) * .40 * cf + ho * .66) * ca + hT * .07 + (gm - .5) * .18 + (gf - .5) * .16);
  vec3 polvo = mix(vec3(.520, .505, .440), vec3(.350, .406, .424), sl) * (.92 + .16 * gf); col = mix(col, polvo, min(.75, .60 * ri + .46 * po + .26 * smoothstep(.50, .95, N.y) * gf + .20 * cla * smoothstep(.55, .85, gr * .5 + gm * .5))); /* el polvo de piedra: en las repisas, en lo mellado y raspado en la cara */
  /* el óxido sale de una grieta y chorrea: arriba cargado, abajo se pierde */
  float cu = dot(P.xz, vec2(.7071, -.7071)) * 1.5 + (rn(vec2(P.y * 1.1, 5.)) - .5) * .8, cc = floor(cu), cv = P.y * .42 + h12(vec2(cc, 2.)) * 7. + (gf - .5) * .5, cw = floor(cv), f1 = cv - cw, hc = h12(vec2(cc, cw)), cho = smoothstep(.5, .10, abs(cu - cc - .5 + (hc - .5) * .3) / (.28 + .8 * f1)) * smoothstep(0., .9, f1) * smoothstep(1., .9, f1) * step(.45, hc) * smoothstep(.85, .45, N.y) * (.45 + 1.1 * gm), ox = max(cho, .8 * smoothstep(.55, .72, gf * .62 + gm * .38)) * smoothstep(.50, .70, pa) * uPizarra.y; col = mix(col, mix(vec3(.300, .200, .134), vec3(.215, .158, .122), gm) * (1. - .3 * so), min(.5, ox * .46));
  float li = smoothstep(.60, .66, gf * .50 + gm * .50) * smoothstep(.42, .28, pa) * smoothstep(-.1, .5, N.y + cla * .3) * uPizarra.z; if (li > .004) col = mix(col, mix(vec3(.372, .398, .332), vec3(.392, .356, .262), step(.80, rn3(P * .9 + 7.))) * (.80 + .45 * gm), li * .55);
  ao = (1. - .50 * so) * (1. - .22 * ab) * (1. - .55 * max(gb, gl * .7)) * (1. - .26 * (1. - B.x) * cb * ca) * (1. - .20 * (1. - L.x) * cf * ca) * (1. - .36 * hS); asp = mix(.93, .70, cla * (1. - li)) + .1 * po; hv = 0.;
  float hi = gb * smoothstep(.50, .64, gr) * smoothstep(.85, .6, N.y); if (hi > .02) { col = mix(col, mix(vec3(.170, .290, .350), vec3(.370, .500, .555), gf), hi); asp = mix(asp, .12, hi); ao = mix(ao, .95, hi); n = normalize(mix(n, N, hi * .7)); hv = hi; } /* el hielo viejo que quedó en la grieta */
  col *= 1.24; /* (todo esto va en la escala de las pinturas) */ float y1 = n.y * .34 + N.y * .74 + (gr - .5) * .34 + (gf - .5) * .26 + (eb.z + eb.y * .5 + el.z * .35) * max(g.y, 0.) * .34 - gb * .2 * smoothstep(.85, .6, N.y) - pla * (.30 + .24 * step(.4, fract(B.x * 7.7)) + .22 * (1. - eb.z)) + pla * .46 * smoothstep(.22, .02, B.y / .92 + (gm - .5) * .34) * smoothstep(.44, .62, gf) - sue * .10 - .30 * step(.56, fract(B.x * 3.3)) * (1. - pla) * (.5 + gm); nve = smoothstep(.62, .72, y1 * (.55 + .45 * uPizarra.w)) * step(.01, uPizarra.w); /* la nieve se junta donde se juntaría: arriba, y en la repisa de lo que asoma */
  if (nve > 0.) { col = mix(col, mix(vec3(.60, .675, .775), vec3(.745, .79, .85), smoothstep(.3, .9, N.y)) * (.95 + .08 * gf), nve); n = normalize(mix(n, normalize(vec3(N.x * .4, 1., N.z * .4) + vec3(gf - .5, 0., gr - .5) * .9), nve * .88)); asp = mix(asp, .88, nve); ao = mix(ao, 1., nve * .85); hv *= 1. - nve; }
}
`) + /* glsl */ `
/* la nieve con espesor (labios, mantos, ventisqueros, la cornisa): la misma costra que talla el viento en el piso, y en lo parado las capas de cada nevada */
float pzH(float a, float t) { vec2 p = vec2(a * .17 + rn(vec2(t * .33, a * .07)) * 1.7, t * .74); float f = rn(p) * .68 + rn(p * vec2(2.4, 2.2) + 5.) * .32, k = f * 4.4, i = floor(k); return (i + smoothstep(0., .3, k - i)) * .227; }
void nieveP(vec3 P, vec3 N, vec2 ru, out vec3 col, out vec3 n, out float asp, out float ao) {
  float al = dot(P.xz, ru), tv = dot(P.xz, vec2(-ru.y, ru.x)), ma = rn(P.xz * .043 + 7.) * .62 + rn(P.xz * .14 + 3.) * .38, pl = smoothstep(.60, .95, N.y), co = smoothstep(.43, .61, ma) * pl, e = .1, h = pzH(al, tv), ga = (pzH(al + e, tv) - h) / e, gt = (pzH(al, tv + e) - h) / e, so = rn(P.xz * .34 + 11.) - .5, so2 = rn(P.zx * .37 + 29.) - .5;
  vec3 gn = vec3(ru.x * ga - ru.y * gt, 0., ru.y * ga + ru.x * gt) * .3 * mix(.16, 1., co) * pl; col = mix(vec3(.735, .785, .85), vec3(.575, .655, .765), co * (.85 - .6 * h)) * (.955 + .07 * rn(P.xz * 1.1)); n = normalize(N - gn + vec3(so, 0., so2) * .34 * (1. - co));
  float y = P.y * 2.7 + rn(P.xz * .6) * 1.3, f = fract(y), b = h12(vec2(floor(y), 7.)), li = smoothstep(.16, .02, f) * (1. - pl) * smoothstep(.75, .35, N.y); col *= (1. - .20 * li) * (1. - .10 * b * (1. - pl)); n = normalize(n + vec3(0., li * .5 - smoothstep(.7, 1., f) * (1. - pl) * .3, 0.)); asp = mix(.9, .58, co); ao = 1. - .18 * li;
}
#endif
`;
/** En el terreno: la pintura 7 (la cuesta que no se sostiene) deja de ser una lámina repetida. */
export const PIZARRA_SUELO = /* glsl */ `
#ifdef NIEVA
  if (c == 1 && uPizarra.x > .5) { float q = rn(vW.xz * .55) * .55 + rn(vW.xz * 1.7 + 5.) * .45, s = smoothstep(.34, .66, q + (A.a - .5) * .7); col = mix(col * .96, vec3(.70, .75, .825), s * .8); } /* (lo pisoteado no es una mancha: es la misma nieve, rota y sucia a pedazos) */
  if (c == 4 && uPizarra.x > .5) { float q = rn(vW.xz * .8) * .6 + rn(vW.xz * 2.6 + 5.) * .4, s = smoothstep(.42, .60, q + (.55 - A.a) * .5); col = mix(col * 2.1 + vec3(.02, .03, .05), vec3(.68, .735, .815), s); n = normalize(mix(n, N, s * .7)); asp = mix(asp, .88, s); } /* (los escalones de la subida vieja: se les barrió la nieve pisándolos) */
  if ((c == 7 || c == 2) && uPizarra.x > .5) { float hv, nq, a0 = ao; pizarra(vW, N, c == 2 ? 1. : 0., col, n, asp, ao, hv, nq); { float or = smoothstep(.45, .37, w[c] - w[0] + (rn(vW.xz * 2.3 + 9.) - .5) * .40 + (rn(vW.xz * 6.7) - .5) * .18) * (1. - nq) * smoothstep(.25, .7, N.y); col = mix(col, vec3(.70, .75, .825), or); n = normalize(mix(n, N, or * .8)); asp = mix(asp, .88, or); ao = mix(ao, 1., or); nq = max(nq, or); } ao *= .9 + .1 * a0; pasa = max(hv * .8, nq * .4); }
#endif
`;
/** En las piezas: la clase 2, teñida por su tinte (128 es la roca tal cual). La oclusión de la pieza manda. */
export const PIZARRA_PIEZA = /* glsl */ `
#ifdef NIEVA
#ifdef PIEZA
  if (vClase > 1.5 && vClase < 2.5 && uPizarra.x > .5) { vec3 cp, np; float ap, op, hv, nq; ${PIEZA_VA}pizarra(vW, normalize(gl_FrontFacing ? vN : -vN), vM.z > .1 && vM.w > .1 ? 2. : 0., cp, np, ap, op, hv, nq); ${LASCAS}c.rgb = mix(cp * vC.rgb * 2., cp, max(nq, hv)); n = np; ao = op * vC.a; m = vec4(ap, 0., max(hv * .8, nq * .4), 0.); }
  else if (vClase > 8.5 && vClase < 9.5 && uPizarra.x > .5 && abs(vM.x - .8863) < .003 && abs(vM.z - .3922) < .003) { vec3 cp, np; float ap, op; nieveP(vW, normalize(gl_FrontFacing ? vN : -vN), uRumbo, cp, np, ap, op); c.rgb = cp * vC.rgb / vec3(.729, .780, .847); n = np; ao = op * vC.a; m = vec4(ap, 0., .42, 0.); }
#endif
#endif
`;
