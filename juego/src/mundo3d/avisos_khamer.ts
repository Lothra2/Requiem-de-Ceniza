// Lo que anuncia Khamer-Ul en el piso de su cámara (juego/jefe_khamer.ts). Con él no arde la losa: se enciende el oro hundido en el basalto. En el medio, el ojo del sol, cerrado mientras duerme y abierto desde que llama al mediodía (y
// te sigue con la mirada). El juicio del cetro es un renglón de su escritura que se prende signo por signo hacia ti; la hora sin sombra baña de oro toda la sala y deja frías las cuñas de sombra que tiran las columnas, que son las de
// verdad: la misma cuenta que decide quién se salva. Va en las tres láminas del piso, así lo alumbran las luces de la sala y lo que está parado encima lo tapa. Todo borde es un canto claro con su contorno negro: se lee sobre basalto y sobre oro.
import * as T from 'three';
import type { Mundo3D } from './escena3d';
import { comunes } from './materia';
import { calienta3d } from './cuerpo_fj';

/** Cómo es cada redondel: la sombra que te arranca, el que sale de la arena, un refugio suelto (sin columnas), el oro que se enfría, la sombra suya que asoma. */
export const EST = { robada: 0, llamada: 1, refugio: 2, enfria: 3, asoma: 4 } as const;
const ND = 14, NC = 10, NL = 3;
const VERT = /* glsl */ `precision highp float; precision highp int; uniform mat4 viewMatrix, projectionMatrix; in vec3 position; out vec3 vW; void main() { vW = position; vec4 v = viewMatrix * vec4(position, 1.), a = projectionMatrix * v, b = projectionMatrix * (v + vec4(0., 0., .34, 0.)); a.z = b.z / b.w * a.w; gl_Position = a; }`;
const FRAG = /* glsl */ `precision highp float; precision highp int; precision highp sampler3D; in vec3 vW; uniform float uT, uFino, uBrillo; uniform sampler3D tRu; uniform int uDn, uLn, uCn; uniform vec4 uOjo, uDi[${ND}], uDk[${ND}], uLi[${NL}], uLk[${NL}], uLe, uAb, uAc, uHo, uHk, uCo[${NC}], uVa, uMo; layout(location = 0) out vec4 g0; layout(location = 1) out vec4 g1; layout(location = 2) out vec4 g2;
const vec3 ORO = vec3(1., .74, .32), PALIDO = vec3(1., .93, .74), COBRE = vec3(.86, .4, .1), BRASA = vec3(.8, .13, .025), NEGRO = vec3(.010, .008, .011), VIOLA = vec3(.62, .46, 1.), NOCHE = vec3(.016, .021, .058), FRIO = vec3(.5, .72, 1.), ARENA = vec3(.72, .5, .27); const float PI = 3.14159265;
vec3 C = vec3(0.); float E = 0., A = 0., Me = 0.;
void pon(vec3 c, float e, float a) { a = clamp(a, 0., 1.); C = c * a + C * (1. - a); E = e * a + E * (1. - a); Me *= 1. - a; A = a + A * (1. - a); }
/* oro de verdad, hundido en la piedra: sin luz propia, lo encienden los fuegos de la sala */
void oro(vec3 c, float e, float a) { a = clamp(a, 0., 1.); pon(c, e, a); Me += a; }
float sm(float a, float b, float x) { float t = clamp((x - a) / (b - a), 0., 1.); return t * t * (3. - 2. * t); }
/* cuántos puntos del dibujo mide una celda yendo hacia allá (el piso se ve de costado: a lo hondo, la mitad) */
float puntos(vec2 n) { return uFino / max(length(vec2((n.x - n.y) / 32., (n.x + n.y) / 16.)), 1e-4); }
float dif(float a, float b) { return mod(a - b + PI, 2. * PI) - PI; }
float h11(float n) { return fract(sin(n * 91.7) * 4373.3); }
/* lo que se rajó el oro: filo entre pedazos, y el número de cada uno */
vec2 raja(vec2 q) { vec4 a = texture(tRu, vec3(q * .23, .31)); vec2 w = (a.rg - .5) * .1; vec4 b = texture(tRu, vec3(q * .105 + w, .62)); return vec2(b.a, a.b); }
float seg(vec2 p, vec2 a, vec2 b) { vec2 v = b - a, w = p - a; return length(w - v * clamp(dot(w, v) / dot(v, v), 0., 1.)); }
/* su escritura (en un cuadro de -1 a 1): el ojo cerrado, el sol que mira hacia abajo, la corona de placas, las manos sobre la cara, el nudo de cuerda */
float signo(vec2 p, int k) { vec2 m = vec2(abs(p.x), p.y); float d;
  if (k == 0) { d = min(seg(m, vec2(0., -.22), vec2(.45, -.1)), seg(m, vec2(.45, -.1), vec2(.85, .2))); d = min(d, min(seg(m, vec2(0., -.24), vec2(0., -.75)), seg(m, vec2(.42, -.12), vec2(.62, -.58)))); return min(d, seg(m, vec2(0., .62), vec2(.5, .55))); }
  if (k == 1) { d = abs(length(p - vec2(0., .38)) - .34); d = min(d, seg(m, vec2(0., -.1), vec2(0., -.8))); return min(d, seg(m, vec2(.3, -.02), vec2(.62, -.66))); }
  if (k == 2) { d = seg(m, vec2(0., -.66), vec2(.72, -.66)); d = min(d, seg(m, vec2(0., -.5), vec2(0., .8))); d = min(d, seg(m, vec2(.3, -.5), vec2(.36, .5))); return min(d, seg(m, vec2(.6, -.5), vec2(.72, .15))); }
  if (k == 3) { d = seg(m, vec2(.78, -.7), vec2(.2, .3)); d = min(d, seg(m, vec2(.46, -.75), vec2(.08, .02))); d = min(d, seg(m, vec2(.95, -.3), vec2(.42, .62))); return min(d, abs(length(p - vec2(0., .1)) - .92) + step(p.y, .35) * 9.); }
  d = abs(m.x + abs(p.y) - .52) * .72; d = min(d, seg(m, vec2(.5, 0.), vec2(.95, -.55))); return min(d, length(p) - .06); }
float trazo(float d, float an) { return clamp((an - d) * 15. * uFino + .5, 0., 1.); }
void canto(float b, vec3 c, float e, float a, float fin, float an) { pon(mix(c, PALIDO, fin * .75), mix(e, .8, fin), a * clamp(an * uFino + .5 - abs(b - an * .5 * uFino), 0., 1.)); }
bool afuera(float b, float al) { if (b >= 0.) return false; pon(NEGRO, 0., al * .85 * clamp(b + 3.4 * uFino, 0., 1.)); return true; }

/* ---------------------------------------------------------------- el ojo del sol */
void ojoSol(vec2 q) { vec2 v = q - uAb.xy; float R = uAb.z, r = length(v); if (r > R + .5) return; vec2 s = vec2(v.x - v.y, -(v.x + v.y)) * .70711, n = v / max(r, 1e-3); float k = uAb.w, luz = uAc.x, br = uAc.y, pn = puntos(n), an = atan(v.y, v.x), sucio = texture(tRu, vec3(q * .19, .5)).r, gas = sm(.34, .62, sucio + .1); vec3 inc = mix(vec3(.15, .085, .03), vec3(.62, .41, .14), gas), vivo = mix(mix(COBRE, ORO, luz), BRASA, br);
  /* la rueda: dos aros y veinticuatro rayos, uno largo y uno corto */
  float a1 = clamp(1.3 * uFino + .5 - abs(r - R) * pn, 0., 1.), a2 = clamp(.8 * uFino + .5 - abs(r - R * .765) * pn, 0., 1.), f = an * 24. / (2. * PI), i = floor(f), tri = abs(fract(f) - .5) * 2., lar = mod(i, 2.) < .5 ? 1. : .55, ra = sm(.06, -.06, tri - .86 * (1. - (r - R * .79) / (R * .2 * lar))) * step(R * .785, r) * step(r, R * .985);
  float on = max(a1, max(a2, ra)); pon(NEGRO, 0., .5 * sm(R + .1, R - .1, r) * (1. - .4 * k)); float lat = .75 + .25 * sin(uT * 2.1 - r * 1.4); oro(mix(inc, vivo, luz * .85), .55 * luz * lat, on * (.55 + .45 * gas + luz)); if (r > R * .77) return;
  /* el ojo: dos párpados. Cerrado, un solo arco con sus pestañas hacia abajo */
  float an2 = R * .66, u = s.x / an2, w = 1. - u * u, up = 11.3 * uFino, yl = -R * .27 * w, yu = mix(yl, R * .4 * w, k); if (w > 0.) {
    float bl = (s.y - yl) * up, bu = (yu - s.y) * up, in_ = min(bl, bu);
    if (in_ > 0. && k > .02) { vec2 c = vec2(uAc.z, uAc.w) * R * .16 * k + vec2(0., (yl + yu) * .5 * .6); float d = length((s - c) * vec2(1., 1.12)), ri = R * .3, pu = R * mix(.13, .1, luz), bi = (ri - d) * 15. * uFino, bp = (pu - d) * 15. * uFino, fl = texture(tRu, vec3(s * .16 + vec2(0., -uT * .05), uT * .04)).r;
      pon(mix(mix(ORO, PALIDO, luz * .5), BRASA, br), mix(.18, .62, luz) * (.75 + .5 * fl) * (1. - .45 * br), 1.); if (bi > -1.5 * uFino) { float ry = .5 + .5 * sin(atan(s.y - c.y, s.x - c.x) * 13. + fl * 5.); pon(mix(mix(vec3(.5, .24, .05), COBRE, ry), BRASA * .6, br), .34 * (.6 + .5 * ry), clamp(bi + .5, 0., 1.)); pon(NEGRO, 0., clamp(1.2 * uFino + .5 - abs(bi), 0., 1.)); } pon(vec3(.004, .003, .006), 0., clamp(bp + .5, 0., 1.)); pon(mix(PALIDO, BRASA, br), .9, clamp(uFino + .5 - abs(bp - 2.5 * uFino), 0., 1.) * .8);
      float so = sm(5. * uFino, 0., bu); pon(NEGRO, 0., so * .5); }
    float gr = 1.35 * uFino + .5; pon(NEGRO, 0., .8 * clamp(gr + 1.6 * uFino - abs(bl), 0., 1.)); oro(mix(inc * 1.25, vivo, luz), .5 * luz * lat, clamp(gr - abs(bl), 0., 1.) * (.7 + .3 * gas)); if (k > .04) { pon(NEGRO, 0., .8 * clamp(gr + 1.6 * uFino - abs(bu), 0., 1.)); oro(mix(inc * 1.25, vivo, luz), .5 * luz * lat, clamp(gr - abs(bu), 0., 1.)); } }
  { float pe = 1e3; for (int q2 = -3; q2 < 4; q2++) { float x = float(q2) / 3.6, y = -R * .27 * (1. - x * x); vec2 o = vec2(x * an2, y - .1), t = normalize(vec2(x * 1.05, -1.)); pe = min(pe, seg(s, o + t * .06, o + t * R * (.17 - .03 * abs(x)))); } oro(mix(inc, vivo, luz * .7), .35 * luz, trazo(pe, .07) * (.6 + .4 * gas)); }
}

/* ---------------------------------------------------------------- el juicio del cetro */
void juicio(vec2 q, vec4 l, vec4 k, float sem) { vec2 d = vec2(cos(l.z), sin(l.z)), nn = vec2(-d.y, d.x), v = q - l.xy; float a = dot(v, d), p = dot(v, nn), W = .75, L = l.w; if (a < -1.2 || a > L + .8 || abs(p) > W + .6) return; float al = k.z, pr = k.x, pn = puntos(nn), pl = puntos(d), b = min((W - abs(p)) * pn, min((a + .2) * pl, (L - a) * pl)); if (afuera(b, al)) return; float u = a / L;
  /* hacia dónde se lee: siempre derecho para quien mira */
  float ar = nn.x + nn.y < 0. ? 1. : -1.; float paso = 1.22, n = floor(a / paso), N = L / paso; vec2 g = vec2((fract(a / paso) - .5) * paso * ar, p * ar) / .52; float sg = signo(g, int(mod(floor(h11(n + sem * 7.) * 50.), 5.)));
  if (k.w < 0.) { /* se escribe */
    float on = pr * (N + 1.4) - n, li = sm(0., .45, on), nu = li * sm(1.5, .3, on); vec2 ra = raja(q); pon(NEGRO, 0., al * .74); pon(mix(BRASA * .35, COBRE, pr), .05 + .12 * pr, al * li * (.16 + .34 * pr) * (.55 + .9 * ra.y)); pon(ORO, .5, al * li * pr * pr * sm(.09, .02, ra.x) * .7);
    float t = trazo(sg, .15); pon(NEGRO, 0., al * trazo(sg, .27) * .8); pon(mix(vec3(.34, .2, .07), mix(ORO, PALIDO, nu), li), .04 + li * (.5 + .25 * pr) + nu * .5, al * t);
    float y = (abs(p) - W + .2) * pn; pon(ORO, .3 * li, al * li * .8 * clamp(.6 * uFino + .5 - abs(y), 0., 1.)); float fr = clamp(2. * uFino + .5 - abs(a - pr * (L + .8)) * pl, 0., 1.); pon(PALIDO, .8, al * fr * step(pr, .97)); canto(b, mix(COBRE, ORO, sm(0., .5, pr)), .4 + .4 * pr, al, k.y, 1.9); return; }
  /* cayó: una hoja de sol corre hasta el muro y el oro queda derretido, enfriándose, con los signos quemados en negro */
  float x = k.w * L - a; if (x < 0.) { pon(ORO, .5, al * .7); return; } vec2 ra = raja(q + .3); float ed = uLe.x + x * .012, ca = exp(-ed * 2.3), ho = clamp(ca * (.75 + .6 * ra.y) + sm(.8, 0., x) * .8, 0., 1.2); vec3 c = ho > .7 ? mix(ORO, PALIDO, sm(.7, 1.05, ho)) : mix(BRASA, ORO, sm(.12, .7, ho)); pon(NEGRO, 0., al * .8); pon(c, .1 + 1.05 * ho, al * sm(.02, .2, ho)); pon(NEGRO, 0., al * trazo(sg, .13) * .85 * (1. - sm(.9, 1.1, ho))); pon(ORO, .7, al * sm(.12, .03, ra.x) * sm(.1, .4, ho)); canto(b, mix(COBRE, PALIDO, ca), .3 + .6 * ca, al, 0., 1.6); }

/* ---------------------------------------------------------------- la hora sin sombra */
/* cuántos puntos hacia adentro de la sombra de la columna está (con el sol a esa altura: lo mismo que hace la luz) */
float sombraDe(vec2 w, vec4 c, vec2 o, float alto, out float hon) { vec2 d = c.xy - o; float D = length(d); vec2 u = d / D, pe = vec2(-u.y, u.x); float a = dot(w, u), t = abs(dot(w, pe)), L = c.w < alto - .2 ? D * alto / (alto - c.w) : 99.; hon = (a - D) / max(c.z, .1); return min((c.z * a / D - t) * puntos(pe) * .985, min((a - D) * puntos(u), (L - a) * puntos(u))); }
void hora(vec2 q) { vec2 v = q - uHo.xy; float r = length(v), R = uHo.z, al = uHk.z, p = uHk.x; if (r > R + .6 || al <= .01) return; vec2 n = v / max(r, 1e-3); float so = -1e3, ho = 0., hc = 0.; vec4 cq = vec4(0.); for (int i = 0; i < ${NC}; i++) { if (i >= uCn) break; float h, b = sombraDe(v, uCo[i], uHo.xy, uHo.w, h); if (b > so) { so = b; ho = h; cq = uCo[i]; } } float bo = (R - r) * puntos(n); if (afuera(bo, al)) return;
  if (so > 0.) { /* a la sombra de la columna: noche, con el canto frío */
    vec2 u = normalize(cq.xy - uHo.xy); float a = dot(v, u), D = length(cq.xy - uHo.xy), f = fract((a - D) * .42 - uT * .55 + abs(dot(v, vec2(-u.y, u.x))) * .3); pon(NOCHE, .05 + .05 * p, al * .86); pon(FRIO, .3, al * .5 * sm(.14, .05, abs(f - .5)) * sm(0., 7. * uFino, so));
    vec2 w = q - (cq.xy + u * 2.45), s = vec2(w.x - w.y, -(w.x + w.y)) * .70711; float lt = .7 + .3 * sin(uT * 6.), sg = signo(s / .74, 0); pon(NOCHE * .4, 0., al * trazo(sg, .3)); pon(mix(FRIO, PALIDO, .55), .62 * lt + .2 * uHk.y, al * trazo(sg, .13)); canto(so, mix(FRIO, PALIDO, .35), .6 + .25 * uHk.y, al, 0., 2.); return; }
  if (so > -3.4 * uFino) { pon(NEGRO, 0., al * .9 * clamp(so + 3.4 * uFino + .5, 0., 1.)); return; }
  vec2 ra = raja(q); float fr = uHk.w;
  if (fr < 0.) { /* sube el sol: el piso entero se va poniendo de oro en olas que salen del ojo */ float o = sm(.55, 1., sin(r * 1.35 - uT * (3.4 + 5. * p))), k = p * (.35 + .65 * o * p); pon(mix(BRASA * .5, COBRE, p), .05 + .2 * k, al * (.1 + .5 * p) * (.6 + .6 * ra.y)); pon(ORO, .2 + .4 * p, al * o * p * .4); pon(mix(ORO, PALIDO, p), .3 + .45 * p, al * sm(.02 + .11 * p, .01 + .03 * p, ra.x) * sm(.1, .7, p)); }
  else { float x = fr - r; if (x < 0.) { pon(ORO, .4, al * .55); } else { float ca = exp(-x * .16) * exp(-max(0., fr - R) * .07), h = clamp(ca * (.7 + .5 * ra.y), 0., 1.); pon(mix(BRASA, mix(COBRE, ORO, sm(.45, .9, h)), sm(.08, .55, h)), .08 + .5 * h, al * sm(.02, .25, h) * .92); pon(PALIDO, .85 * h, al * h * sm(.13, .03, ra.x)); } }
  canto(bo, mix(COBRE, ORO, p), .35 + .4 * p, al, uHk.y, 1.8); }

/* ---------------------------------------------------------------- los redondeles */
void disco(vec2 q, vec4 d, vec4 k) { vec2 v = q - d.xy; float r = length(v), R = d.z, u = r / R, p = k.x, fin = k.y, al = k.z, s = k.w; int est = int(d.w + .5); if (r > R + .5) return; vec2 n = v / max(r, 1e-3); float b = (R - r) * puntos(n), an = atan(v.y, v.x), ne = texture(tRu, vec3(q * .16 + s, uT * .06)).r;
  if (est == 4) { /* su sombra asoma: un charco negro que da vueltas */ float w = sin(an * 3. + u * 6. - uT * 3. + ne * 7.); if (r > R) return; float a = al * sm(1., .7, u + .18 * (ne - .5) + (1. - p) * .5); pon(vec3(.004, .003, .009), 0., a); pon(VIOLA * .5, .16, a * sm(.55, .95, w) * .6 * u); pon(VIOLA, .5, al * p * clamp(1.4 * uFino + .5 - abs((R * (.55 + .4 * p) - r) * puntos(n) + 3. * (ne - .5)), 0., 1.)); return; }
  if (est == 3) { vec2 ra = raja(q + s); float h = p * (.6 + .7 * ra.y); if (r > R) return; float a = al * sm(1., .78, u + .2 * (ne - .5)); pon(NEGRO, 0., a * .7); pon(mix(BRASA, ORO, sm(.2, .8, h)), .08 + .7 * h, a * sm(.03, .4, h)); pon(ORO, .7 * p, a * sm(.1, .02, ra.x) * p); return; }
  if (afuera(b, al)) return;
  if (est == 0) { /* te arranca la sombra: los dedos se cierran sobre tus pies */ float gi = an + .5 * p * p + s, f = abs(fract(gi * 5. / (2. * PI)) - .5) * 2., ga = mix(1.05, .3, p); pon(vec3(.008, .005, .016), 0., al * (.62 + .25 * p)); float de = sm(.05, -.05, f - .42 * sm(ga - .1, 1., u)) * step(ga, u); pon(VIOLA * .32, .1 + .1 * p, al * .8 * de); float bd = (f - .42 * sm(ga - .1, 1., u)) * r * 9. * uFino; pon(VIOLA, .55, al * step(ga, u) * clamp(uFino * .7 + .5 - abs(bd), 0., 1.)); pon(VIOLA, .4 + .4 * p, al * clamp(1.1 * uFino + .5 - abs((r - R * (1. - p)) * puntos(n)), 0., 1.)); canto(b, mix(VIOLA, vec3(.85, .78, 1.), .4), .55 + .25 * p, al, fin, 1.9); return; }
  if (est == 1) { /* por acá sale uno de los que duermen: la arena se hunde y gira */ float w = sin(an * 2. + u * 9. - uT * 6. + ne * 5.); pon(vec3(.06, .04, .022), 0., al * .85); pon(ARENA * .55, .06, al * (.3 + .6 * sm(-.2, .9, w))); pon(ARENA, .22, al * sm(.72, .98, w) * .8); pon(vec3(.012, .008, .006), 0., al * sm(.45 * p + .06, .4 * p - .06, u)); canto(b, mix(ARENA, ORO, .4), .4 + .2 * p, al, fin, 1.6); return; }
  /* una sombra suelta, cuando no hay columnas */ pon(NOCHE, .05, al * .86); { vec2 w = vec2(v.x - v.y, -(v.x + v.y)) * .70711; float sg = signo(w / .8, 0); pon(mix(FRIO, PALIDO, .5), .65, al * trazo(sg, .13)); } canto(b, mix(FRIO, PALIDO, .35), .65, al, 0., 2.); }

/* AHORA se le pega: el oro del piso le cierra anillos alrededor y tres arcos se gastan con el tiempo que queda */
void abierta(vec2 q) { vec2 v = q - uVa.xy; float r = length(v), R = uVa.z; if (uVa.w <= 0. || r > R + .5) return; vec2 n = v / max(r, 1e-3); float pn = puntos(n), b = (R - r) * pn, an = atan(v.y, v.x) + uT * .5, k = sm(0., .12, uVa.w); if (b > 0.) { vec2 ra = raja(q + 3.); float ce = sm(R, .4, r); pon(ORO, .07, k * (.1 + .16 * ce)); pon(ORO, .4, k * sm(.1, .02, ra.x) * (.35 + .5 * ce)); for (int i = 0; i < 2; i++) { float f = fract(uT * 1.5 + float(i) * .5), x = (r - mix(R, .45, f)) * pn; pon(ORO, .42, k * .85 * sm(0., .18, f) * (1. - f * .55) * clamp(1.3 * uFino + .5 - abs(x), 0., 1.)); } }
  float on = step(abs(fract(an * 3. / (2. * PI)) - .5) * 2., uVa.w * .94); pon(NEGRO, 0., .85 * on * clamp(4.7 * uFino + .5 - abs(b - 1.6), 0., 1.)); pon(mix(ORO, PALIDO, .35), .5 + .16 * sin(uT * 11.), on * clamp(2.9 * uFino + .5 - abs(b - 1.6), 0., 1.)); }
void main() { vec2 q = vW.xz; ojoSol(q); for (int i = 0; i < ${ND}; i++) { if (i >= uDn) break; if (uDi[i].w > 2.5) disco(q, uDi[i], uDk[i]); } hora(q); for (int i = 0; i < ${NL}; i++) { if (i >= uLn) break; juicio(q, uLi[i], uLk[i], float(i) + uLe.y); } for (int i = 0; i < ${ND}; i++) { if (i >= uDn) break; if (uDi[i].w < 2.5) disco(q, uDi[i], uDk[i]); } abierta(q);
  /* la arena en que se deshizo: tapa el oro y se riega alrededor (el montón de verdad va encima) */ if (uMo.w > .01) { float r = length(q - uMo.xy), ne = texture(tRu, vec3(q * .21, .77)).r, n2 = texture(tRu, vec3(q * .9, .12)).g, k = uMo.w * sm(uMo.z, uMo.z * .42, r + (ne - .5) * 2.2 + (n2 - .5) * .9); pon(vec3(.3, .215, .125) * (.72 + .6 * n2), 0., k * .93); A *= sm(uMo.z * .34, uMo.z * .5, r); }
  if (A < .008) discard; g0 = vec4(C / A, A); g1 = vec4(vec3(.5, 1., .5), A * .55); g2 = vec4(Me / A, 0., clamp(E / A * uBrillo, 0., 1.), A); }`;

export interface ColSol { x: number; z: number; r: number; h: number }
export class AvisosKhamer {
  malla: T.Mesh; u: Record<string, { value: any }>; private n = 0; private nl = 0; private cavas = 0; private fria = 0;
  constructor(public M: Mundo3D, public cx: number, public cz: number, ruido: T.Texture, r: T.WebGLRenderer, R = 15.5) {
    const v4 = () => new T.Vector4(0, 0, 0, 0), L = (n: number) => ({ value: Array.from({ length: n }, v4) }); this.u = { uT: comunes.uT, uOjo: comunes.uOjo, uFino: { value: 1 }, uBrillo: { value: 0.42 }, tRu: { value: ruido }, uDn: { value: 0 }, uDi: L(ND), uDk: L(ND), uLn: { value: 0 }, uLi: L(NL), uLk: L(NL), uLe: { value: v4() }, uAb: { value: v4() }, uAc: { value: v4() }, uHo: { value: v4() }, uHk: { value: v4() }, uCn: { value: 0 }, uCo: L(NC), uVa: { value: v4() }, uMo: { value: v4() } };
    // una sábana que sigue el piso, con los mismos escalones de medio paso que el terreno
    const x0 = Math.floor((cx - R) * 2) / 2, z0 = Math.floor((cz - R) * 2) / 2, n = Math.ceil(R * 4) + 1, P = new Float32Array(n * n * 3), I = new Uint16Array((n - 1) * (n - 1) * 6); let c = 0; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = x0 + i / 2, z = z0 + j / 2, o = (j * n + i) * 3; P[o] = x; P[o + 1] = M.altura(x, z) + 0.01; P[o + 2] = z; if (i && j) { const a = j * n + i; I.set([a - n - 1, a - 1, a - n, a - n, a - 1, a], c); c += 6; } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setIndex(new T.BufferAttribute(I, 1)); g.computeBoundingSphere();
    // (la mezcla deja quieto lo que el piso guarda en el cuarto canal de cada lámina: aspereza, oclusión y qué es)
    this.malla = new T.Mesh(g, new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: VERT, fragmentShader: FRAG, uniforms: this.u, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.SrcAlphaFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor })); this.malla.visible = false; this.malla.renderOrder = 2; M.escena.add(this.malla); if (calienta3d(r)) this.fria = 2;
  }
  /** Un poder cavó el piso: la sábana baja con él. */
  private sigue() { const c = ((this.M.t as any).cavas ?? 0) as number; if (c === this.cavas) return; this.cavas = c; const a = this.malla.geometry.getAttribute('position') as T.BufferAttribute, P = a.array as Float32Array; for (let i = 0; i < P.length; i += 3) P[i + 1] = this.M.altura(P[i], P[i + 2]) + 0.01; a.needsUpdate = true; }
  empieza(fino: number) { this.sigue(); const u = this.u; this.n = this.nl = 0; u.uFino.value = fino; u.uHk.value.set(0, 0, 0, -1); u.uHo.value.z = 0; u.uVa.value.w = 0; u.uMo.value.w = 0; u.uAb.value.set(this.cx, this.cz, 0, 0); }
  /** Se hizo arena ahí: cuánto se regó (celdas) y cuánta hay (0 a 1). */
  arena(x: number, z: number, r: number, k: number) { this.u.uMo.value.set(x, z, r, k); }
  /** El ojo del sol: cuánto está abierto, cuánto alumbra, cuánto se apagó a brasa, y hacia dónde mira (celdas). */
  ojo(r: number, abre: number, luz: number, brasa: number, mx: number, mz: number) { const u = this.u, l = Math.hypot(mx, mz), k = l > 0.01 ? Math.min(1, l / 7) / l : 0, x = mx * k, z = mz * k; u.uAb.value.set(this.cx, this.cz, r, abre); u.uAc.value.set(luz, brasa, (x - z) * 0.70711 * 1.7, -(x + z) * 0.70711 * 1.1); }
  /** Un renglón del juicio: `frente` (0 a 1) es hasta dónde llegó el golpe; menos de 0, todavía se escribe. `edad`: segundos desde que cayó. */
  linea(x: number, z: number, ang: number, largo: number, k: number, fin: number, al: number, frente: number, edad = 0, sem = 0) { if (this.nl >= NL || al < 0.01) return; const i = this.nl++; this.u.uLi.value[i].set(x, z, ang, largo); this.u.uLk.value[i].set(k, fin, al, frente); this.u.uLe.value.set(edad, sem, 0, 0); }
  /** El mediodía: `alto` es la altura del sol y `cols` quién tira sombra. `frente`: hasta dónde llegó la ola (menos de 0, todavía sube). */
  hora(x: number, z: number, r: number, alto: number, cols: ColSol[], k: number, fin: number, al: number, frente: number) { const u = this.u, n = Math.min(NC, cols.length); u.uHo.value.set(x, z, r, alto); u.uHk.value.set(k, fin, al, frente); u.uCn.value = n; for (let i = 0; i < n; i++) u.uCo.value[i].set(cols[i].x, cols[i].z, cols[i].r, cols[i].h); }
  disco(x: number, z: number, r: number, est: number, k: number, fin = 0, al = 1, s = 0) { if (this.n >= ND || al <= 0.01) return; const i = this.n++; this.u.uDi.value[i].set(x, z, r, est); this.u.uDk.value[i].set(Math.max(0, Math.min(1, k)), fin, al, s); }
  abierta(x: number, z: number, r: number, k: number) { if (k > 0) this.u.uVa.value.set(x, z, r, k); }
  termina() { this.u.uDn.value = this.n; this.u.uLn.value = this.nl; const f = this.fria > 0; if (f && !this.M.mudo) this.fria--; this.malla.frustumCulled = !f; this.malla.visible = f || this.n > 0 || this.nl > 0 || this.u.uAb.value.z > 0 || this.u.uHk.value.z > 0 || this.u.uVa.value.w > 0 || this.u.uMo.value.w > 0; }
  tira() { this.M.escena.remove(this.malla); this.malla.geometry.dispose(); (this.malla.material as T.Material).dispose(); }
}
/** ¿Está (x, y) a la sombra de alguna columna cuando el sol queda a `alto` sobre (ox, oy)? La misma cuenta que pinta el piso. `aire`: cuánto se le perdona (celdas). */
export function aLaSombra(x: number, y: number, ox: number, oy: number, alto: number, cols: ColSol[], aire = 0): boolean { const wx = x - ox, wy = y - oy; for (const c of cols) { const dx = c.x - ox, dy = c.z - oy, D = Math.hypot(dx, dy), ux = dx / D, uy = dy / D, a = wx * ux + wy * uy, t = Math.abs(-wx * uy + wy * ux), L = c.h < alto - 0.2 ? (D * alto) / (alto - c.h) : 99; if (a > D - aire && a < L + aire && t < (c.r * a) / D + aire) return true; } return false; }
