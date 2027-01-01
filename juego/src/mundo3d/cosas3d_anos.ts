// Los años de las cosas (cosas3d.ts, segunda pasada, 1 ene 2027): de qué está hecho cada pedazo y qué le hizo el tiempo. Todo lo de este juego lo usó alguien que se murió: el acero tiene rayas, golpes y óxido, el hierro está picado,
// el oro es casi pardo y vive solo en el filo, el cuero se dobló mil veces donde se dobla, la tela arrastró el ruedo. Se calcula por punto en el espacio de la cosa (ruido en volumen, rayas y trama por la cara que mira), así no
// depende de ningún dibujo. Lo grueso se agranda hasta que se lea en una casilla de 29 puntos, y lo fino (el grano, la trama, la veta) entra solo cuando hay lugar: en la ficha. Lo que depende de la forma (el borde gastado, el hollín
// de lo hondo, la costura) lo pone después la luz (LUZ en cosas3d_luz.ts), que es la que sabe qué sobresale: acá solo queda dicho qué materia es y cuánto se gastó.
export const CLM = { nada: 0, acero: 1, hierro: 2, oro: 3, bronce: 4, cardenillo: 5, esmalte: 6, cuero: 7, tela: 8, tercio: 9, hueso: 10, madera: 11, piel: 12, malla: 13, piedra: 14, galon: 15, escama: 16 } as const;

export const ANOS_VD = /* glsl */ `
#ifdef ANOS
out vec3 vNo;
#ifdef ROPA
out vec3 vLp; flat out int vGru;
#endif
#endif
`;
export const ANOS_VM = /* glsl */ `
#ifdef ANOS
  vNo = normal;
#ifdef ROPA
  vLp = position; vGru = int(parte.y + .5);
#endif
#endif
`;
export const ANOS_FD = /* glsl */ `
in vec3 vNo; uniform vec4 uCosa; /* metros por punto de la foto, su dado, dónde empieza por abajo y cuánto mide de alto */ uniform vec4 uLeg; /* lo que le arde por dentro: de qué color y cuánto */ uniform float uEsc; /* lo chico tiene el grano chico */ uniform float uPin; /* es un escudo: lo que en otra arma sería una tela, acá es pintura sobre tabla */
#ifdef ROPA
in vec3 vLp; flat in int vGru; uniform vec4 uCl[8]; /* de qué es cada zona (CLM), si se sabe por su nombre */
#endif
/* un detalle de \`l\` metros, pero nunca más fino que \`p\` puntos de la foto */
float lam(float l, float p) { return max(l * uEsc, uCosa.x * p); }
/* ¿cabe? lo fino entra de a poco cuando mide más de dos puntos */
float cabe(float l) { return smoothstep(1.5, 3.2, l * uEsc / uCosa.x); }
/* (el ruido va torcido: derecho con la cosa se le notaba la cuadrícula) */ const mat3 TU = mat3(.00, .80, .60, -.80, .36, -.48, -.60, -.48, .64);
float raja(vec3 p) { return 1. - abs(rn3(p) * 2. - 1.); }
/* un rasguño por casilla, cada uno con su rumbo y su largo. x: el tajo; y: el labio que levanta */
vec2 raya(vec2 u, float an, float cuantos) { vec2 i = floor(u), f = fract(u) - .5; if (h12(i + 2.9) > cuantos) return vec2(0.); float a = h12(i + 7.3) * 6.2832, l = .10 + .34 * h12(i + 3.1); vec2 d = vec2(cos(a), sin(a)); f -= (vec2(h12(i + 1.7), h12(i + 9.2)) - .5) * (1. - 2. * l); float t = dot(f, d), q = dot(f, vec2(-d.y, d.x)); return vec2(smoothstep(an, an * .25, abs(q)), smoothstep(an, 0., abs(q - an * 1.4))) * (1. - smoothstep(.55, 1., abs(t) / l)); }
/* qué metal es, por su color */
int metalDe(vec3 q) { float M = max(q.r, max(q.g, q.b)), sa = (M - min(q.r, min(q.g, q.b))) / max(M, .02), L = dot(q, vec3(.3, .59, .11)); if (sa > .36 && q.r >= M - .002 && q.g > q.r * .56 && q.g > q.b * 1.1) return L > .42 ? 3 : 4; if (sa > .22 && q.g > q.r * 1.06 && q.g > q.b * .94) return 5; return sa > .30 ? 6 : L < .44 ? 2 : 1; }
#ifdef ROPA
int claseDe(float me, vec3 q) {
  int g = vGru, z = vZona, cu = z & 3, no = z > 0 && z < 32 ? int(uCl[z >> 2][z & 3] + .5) : 0; float L = dot(q, vec3(.3, .59, .11));
  if (vPrende > .5) return 0; if (g == 9 && cu == 2) return 13; if (g == 10 && cu == 2 && abs(vLp.x) > .190 && vLp.y > 1.05 && vLp.y < 1.42) return 13; /* (debajo de la hombrera, la manga es de malla) */ if (g == 14) return 12; if (g == 42 || (g == 41 && z != 9) || (g == 39 && z == 0) || (g == 12 && z == 6)) return 10;
  if (me > .30 || (cu == 2 && z > 3)) { if (no == 16 || no == 14 || no == 10) return no; if (no == 3 || no == 4 || no == 5) return no; if (g == 40 && L > .60) return 10; return metalDe(q); }
  if (cu == 3 && z > 3) { float M = max(q.r, max(q.g, q.b)); if (no == 0 && L < .56 && (M - min(q.r, min(q.g, q.b))) < M * .42) return g == 7 || g == 21 || g == 26 || g == 34 ? 7 : 8; return 15; } if (no == 16) return 16; if (no == 14 || no == 11 || no == 12 || no == 10) return no;
  if (no == 7 || z == 9 || z == 0 || g == 7 || g == 21 || g == 22 || g == 26 || g == 27 || g == 29 || g == 30 || g == 34 || g == 10 || g == 18) return 7; return g == 15 && z == 28 ? 9 : 8;
}
#endif
/* el relieve de una altura sin dibujo ni coordenadas: lo que cambia de un punto al de al lado */
vec3 relieve(vec3 n, float h) { vec3 dx = dFdx(vW), dy = dFdy(vW), a = cross(dy, n), b = cross(n, dx); float de = dot(dx, a); vec3 g = (dFdx(h) * a + dFdy(h) * b) / (abs(de) + 1e-12) * sign(de); float l = length(g); return normalize(n - g * min(1., .85 / max(l, 1e-4))); }
float anos(inout vec4 c, inout vec4 m, inout vec3 n, inout float ao) {
  vec3 q = c.rgb, c0 = c.rgb; int k;
#ifdef ARMA
  int vm = int(vMk + .5); k = vm == 1 ? 11 : vm == 2 ? 7 : vm == 3 ? metalDe(vC.rgb) : vm == 5 ? 10 : vm == 6 ? 8 : vm == 9 ? 14 : 0; if (k == 6) k = 1; if (k == 8 && uPin > .5) k = 6; if (k == 0) { if (vm == 4 || vm == 12) m.w = min(1., m.w * (1. + uLeg.a)); return 0.; } vec3 tono = q;
#else
  vec3 tono = vZona > 0 && vZona < 32 && uTela[vZona].a > 0. ? uTela[vZona].rgb : vC.rgb; k = claseDe(m.y, tono); if (k == 0) return 0.;
#endif
  vec3 s = vec3(uCosa.y, uCosa.y * 1.7, uCosa.y * .6), p = vLp, e = abs(vNo); vec2 u = (e.z >= max(e.x, e.y) ? p.xy : e.x >= e.y ? p.zy : p.xz) + s.xy;
  float px = uCosa.x, l1 = lam(.046, 6.5), l2 = lam(.013, 2.6), N1 = rn3(TU * p / l1 + s), N2 = rn3(p * TU / l2 + s + 11.), man = clamp((N1 * .58 + N2 * .42 - .5) * 1.55 + .5, 0., 1.), hon = 1. - smoothstep(.50, .97, ao), h = 0., gas = .5 + (N2 - .5) * 1.1;
  if (k < 7) { q = mix(q, tono * (.40 + .48 * ao), k == 5 ? .2 : .35); /* (la pintura del cuerpo está pensada para verse de lejos: acá se calma) */ /* ---- los metales: lo pulido y lo opaco a manchas, los golpes anchos que tuercen la luz y las rayas */
    float l3 = lam(.058, 9.), pul = smoothstep(.28, .72, man), lr = lam(.052, 10.), an = max(.0007 * uEsc, px * .52) / lr, pat = 1. - pul; h += (rn3(TU * p / l3 + s + 23.) - .5) * l3 * (k == 1 ? .13 : k == 3 ? .07 : .12); vec2 r = raya(u / lr, an, .46) + raya(u / (lr * .61) + 5., an * 1.5, .40) * .7;
    if (k < 3) { float pic = k == 2 ? smoothstep(.56, .92, rn3(TU * p / lam(.0046, 1.9) + 7.)) * (.35 + .65 * N1) : 0., ox = clamp(smoothstep(.62, .84, rn3(TU * p / lam(.022, 3.6) + 41.)) * (1. - .85 * pul) * (k == 2 ? 1.1 : .34) + hon * .50, 0., 1.);
      c.rgb = q * (k == 1 ? mix(.66, .86, pul) : mix(.60, .98, pul)) * (1. - .55 * pic); m.x = k == 1 ? mix(.44, .23, pul) : mix(.62, .36, pul); m.y = .95; h -= pic * lam(.0046, 1.9) * .16; c.rgb = mix(c.rgb, vec3(.315, .185, .11) * (.60 + .8 * N2), ox * .64); m.y *= 1. - .72 * ox; m.x = mix(m.x, .84, ox); gas -= ox * .25; }
    else if (k == 3) { float a = clamp(pat * .52 + hon * .75, 0., 1.); c.rgb = mix(q * 1.10, q * vec3(.50, .41, .27), a); m.x = mix(.24, .50, pat); m.y = .95; }
    else if (k == 4) { float a = clamp(pat * .74 + hon * .5, 0., 1.), vv = hon * smoothstep(.42, .68, N1) * .7; c.rgb = mix(mix(q * 1.06, q * vec3(.46, .385, .32), a), vec3(.33, .43, .355), vv); m.x = mix(mix(.33, .62, pat), .9, vv); m.y = .95 - .8 * vv; }
    else if (k == 5) { /* (el cardenillo chorrea para abajo, se junta en lo hondo y deja ver el bronce donde se roza) */ float go = rn3(vec3(p.x, p.y * .20, p.z) / lam(.015, 2.4) + s + 33.), cu = smoothstep(.14, .60, N1 * .42 + N2 * .22 + go * .36 + hon * .35); c.rgb = mix(vec3(.45, .335, .225) * (.60 + .62 * N2), q * (.72 + .54 * go), cu); c.rgb = mix(c.rgb, q * 1.18 + .035, smoothstep(.55, .80, N2) * cu * .5); m.x = mix(.40, .90, cu); m.y = mix(.9, .04, cu); h += (N2 - .5) * l2 * .08 * cu; r *= 1. - .6 * cu; }
    else { float sal = smoothstep(.70, .80, N2 * .62 + N1 * .38 + hon * .1); float ve = uPin > .5 ? rn3(vec3(p.x / lam(.0062, 1.8), p.y / (lam(.0062, 1.8) * 14.), 3.) + s) : 0.; if (uPin > .5) { sal = smoothstep(.66, .76, N2 * .46 + N1 * .36 + ve * .20 + hon * .12); } c.rgb = mix(q * mix(.66, 1.12, man) * (1. - .22 * ve), (uPin > .5 ? vec3(.265, .195, .135) * (.45 + 1. * ve) : vec3(.30, .285, .27) * (.6 + .7 * N1)), sal); m.x = mix(mix(.52, .34, pul), uPin > .5 ? .78 : .46, sal); m.y = uPin > .5 ? 0. : mix(.22, .9, sal); h -= sal * l2 * .11 + ve * lam(.0062, 1.8) * .10; r *= uPin > .5 ? 1.3 : 1.; }
    c.rgb = c.rgb * (1. - .26 * r.x) + r.y * (k == 5 ? vec3(.10, .07, .04) : k == 3 || k == 4 ? vec3(.22, .155, .07) : k == 6 ? vec3(.09) : vec3(.17)); h -= r.x * an * lr * .24;
#ifdef ROPA
    if (k == 3 && (vZona & 3) == 3) { float lf = .0165 * uEsc, hf = cabe(.0060); if (hf > 0.) { vec2 w = u / lf * 6.2832; float g = abs(sin(w.x * .5 + 1.5 * sin(w.y * .5 + .8 * sin(w.x * .5)))), t = smoothstep(.34, .10, g) * hf; c.rgb *= 1. - .52 * t; h -= t * lf * .035; } } /* (el ribete de oro va cincelado: volutas que se ven de cerca) */
#endif
  } else if (k == 13) { /* ---- la malla: aros de verdad, en filas corridas, con lo negro en el medio */
    float la = lam(.0115, 3.3); vec2 a = u / la; a.y *= 1.16; a.x += .5 * mod(floor(a.y), 2.); vec2 f = fract(a) - .5; float d = length(f * vec2(1., .94) + vec2(0., .08)), aro = smoothstep(.21, .07, abs(d - .36)), ox = smoothstep(.56, .78, N1) * .5 + hon * .3; c.rgb = mix(tono * mix(.66, 1.16, man), vec3(.315, .185, .11), ox * .55) * mix(.13, 1.12, aro); m.y = mix(.25, .95, aro) * (1. - .5 * ox); m.x = mix(.9, mix(.44, .30, man), aro); h += aro * la * .30; ao = (.40 + .60 * ao) * mix(.58, 1., aro);
  } else if (k == 16) { /* ---- la escama: filas montadas una sobre otra, la punta gastada y la raíz negra */
    float la = lam(.030, 5.2); vec2 a = u / la; a.y *= 1.45; float fi = floor(a.y); a.x += .5 * mod(fi, 2.); vec2 f = fract(a); float y0 = .5 - sqrt(max(.25 - (f.x - .5) * (f.x - .5), 0.)), t = f.y - y0; if (t < 0.) t += 1.; t = clamp(t, 0., 1.); float id = h12(vec2(floor(a.x), fi)); c.rgb = mix(q, tono, .45) * mix(1.42, .92, smoothstep(.0, .30, t)) * mix(1., .30, smoothstep(.58, .98, t)) * mix(.80, 1.14, id * .6 + man * .4); m.x = mix(.34, .66, t) + .1 * (1. - man); m.y = .28; h += (1. - t) * la * .24; ao *= mix(1., .62, smoothstep(.55, 1., t));
  } else if (k == 7) { /* ---- el cuero: manchado de manos, doblado donde se dobla, pelado y más claro donde roza */
    float lg = lam(.0040, 1.5), g = rn3(p / lg + 3.), la = lam(.056, 8.), dobla = .35;
#ifdef ROPA
    dobla = vGru == 26 || vGru == 27 ? .12 + .88 * exp(-pow((p.y - .125) / .050, 2.)) : vGru == 7 ? .16 + .74 * smoothstep(.20, .30, abs(p.x)) : vGru == 21 || vGru == 22 ? .55 : .30;
#endif
    float ar = smoothstep(.74, .99, raja(TU * vec3(p.x, p.y * 2.7, p.z) / la + s + 51.)) * dobla * smoothstep(.30, .60, N1 + dobla * .2), ra = smoothstep(.56, .82, N2 * .68 + N1 * .32 + (ao - .85) * .5); c.rgb = q * mix(.70, 1.12, man) * (1. + (g - .5) * .34 * cabe(.0040)); c.rgb = mix(c.rgb, c.rgb * vec3(1.42, 1.35, 1.25) + vec3(.035, .026, .018), ra * mix(.24, .50, cabe(.0060))); c.rgb *= 1. - .34 * ar; h += (g - .5) * lg * .26 + (N2 - .5) * l2 * .13 - ar * la * .055; m.x = clamp(mix(.40, .74, ra) + (g - .5) * .14, .3, .9); m.y = 0.; gas += ar * .2;
  } else if (k == 8 || k == 9) { /* ---- la tela: los pliegues que caen, la trama de cerca, el ruedo que arrastró barro */
    float fu = .30, pl = .5, lp = lam(.058, 8.), su = 0.;
#ifdef ROPA
    float baj = clamp(1. - (p.y - uCosa.z) / uCosa.w, 0., 1.), lar = vGru == 5 || vGru == 6 || vGru == 11 || vGru == 15 ? 1. : 0.; fu = mix(vGru == 32 || vGru == 33 || vGru == 31 ? .46 : .26, .62, smoothstep(.38, .95, baj) * lar); su = smoothstep(.74, 1.04, baj + (N1 - .5) * .36 + (N2 - .5) * .14) * lar;
#endif
    pl = rn3(vec3(p.x, p.y * .20, p.z) / lp + s + 61.); h += (pl - .5) * lp * fu; float lc = lam(.080, 11.), cr = smoothstep(.66, .99, raja(TU * vec3(p.x * .7, p.y * 1.8, p.z) / lc + s + 81.)) * smoothstep(.42, .66, N1); h -= cr * lc * .024; c.rgb = q * mix(.78, 1.10, man) * mix(1., .70 + .58 * pl, .85) * (1. - .16 * cr); c.rgb = mix(c.rgb, c.rgb * .40 + vec3(.062, .046, .032), su * .88); m.x = .92; m.y = 0.;
    if (k == 8) { float lt = .0021, ht = cabe(lt); if (ht > 0.) { vec2 w = u / (lt * uEsc), b = abs(fract(w) - .5); float sobre = mod(floor(w.x) + floor(w.y), 2.), t = mix(b.x, b.y, sobre); c.rgb *= 1. - ht * .34 * smoothstep(.18, .5, t); h += (.5 - t) * lt * uEsc * .30 * ht; } } else { float g = rn3(p / lam(.0030, 1.5) + 9.); c.rgb *= 1. + (g - .5) * .3; m.x = .96; }
  } else if (k == 10) { /* ---- el hueso: amarillo de viejo, rajado a lo largo, mugre en los poros */
    float la = lam(.036, 6.5), gr = smoothstep(.87, .985, raja(p * vec3(1., .36, 1.) / la + s + 71.)) * smoothstep(.34, .58, N1), po = smoothstep(.66, .82, rn3(p / lam(.0052, 1.8) + 13.)) * cabe(.0052); c.rgb = q * mix(vec3(.62, .52, .395), vec3(1.07, 1.04, .99), man); c.rgb = mix(c.rgb, c.rgb * vec3(.44, .335, .235), clamp(hon * .9 + po * .55, 0., 1.)); c.rgb *= 1. - .70 * gr; h -= gr * la * .06 + po * .0012 * uEsc; m.x = mix(.76, .42, man); m.y = 0.;
  } else if (k == 11) { /* ---- la madera: la veta corre a lo largo, se abre donde se secó y se lustra donde se agarra */
    float lv = lam(.0062, 1.8), v = rn3(vec3(p.x / lv, p.y / (lv * 14.), p.z / lv) + s), b = rn3(vec3(p.x, p.y * .09, p.z) / lam(.021, 4.2) + s + 5.), t = v * .55 + b * .45, ra = smoothstep(.74, .86, b * .6 + v * .4); c.rgb = q * mix(.40, 1.34, smoothstep(.18, .82, t)) * mix(.84, 1.08, N1); c.rgb *= 1. - .62 * ra; h += (v - .5) * lv * .30 - ra * lv * .5; m.x = mix(.86, .52, t); m.y = 0.;
  } else if (k == 12) { /* ---- las pieles: mechones para abajo, la punta clara y la raíz negra */
    float lv = lam(.0085, 1.8), v = rn3(vec3(p.x / lv, p.y / (lv * 5.5), p.z / lv) + s), b = rn3(vec3(p.x, p.y * .4, p.z) / lam(.030, 5.) + s + 5.); c.rgb = q * mix(.34, 1.50, smoothstep(.20, .85, v * .62 + b * .38)); h += (v - .5) * lv * .60 + (b - .5) * lam(.030, 5.) * .35; m.x = .95; m.y = 0.;
  } else if (k == 14) { float g = rn3(p / lam(.0075, 1.9) + 9.), sa = smoothstep(.72, .88, N2); c.rgb = q * mix(.56, 1.14, man) * (.86 + .28 * g); c.rgb = mix(c.rgb, c.rgb * vec3(.62, .60, .50), smoothstep(.5, .9, hon + N1 * .5)); c.rgb *= 1. - .35 * sa; h += (g - .5) * lam(.0075, 1.9) * .26 - sa * l2 * .14; m.x = clamp(m.x + (g - .5) * .3, .3, 1.); m.y = 0.; }
  else { /* ---- el galón: hilo de oro trenzado, pardo entre hilo e hilo */ float la = lam(.0050, 2.2), t = abs(fract((u.x + abs(fract(u.y / (la * 2.6)) - .5) * la * 2.6) / la) - .5) * 2.; c.rgb = mix(q * vec3(.60, .49, .35), q * 1.12, smoothstep(.10, .85, t) * (.40 + .60 * man)); h += t * la * .16; m.x = .54; m.y = .55; }
#ifdef ROPA
  if (!gl_FrontFacing) { c.rgb *= .40; m.y *= .3; m.x = max(m.x, .7); } /* (por dentro: forro y sudor) */
#endif
  c.rgb = mix(c.rgb, c0, smoothstep(.05, .32, m.w));
  /* ---- lo legendario arde por dentro: una brasa que se ve por las rajas, donde la materia ya no aguanta. Alrededor de cada raja, lo quemado */
  if (uLeg.a > 0. && k != 15) {
    float lv = lam(.082, 15.), v = 0., que = 0., la = .72 + .28 * sin(uT * 2.1 + N1 * 9.);
#ifdef ROPA
    if (k == 8 || k == 9) { /* (la tela se quema por el ruedo y la raya de brasa sube) */ float bq = clamp(1. - (p.y - uCosa.z) / uCosa.w, 0., 1.) + (N1 - .5) * .30 + (N2 - .5) * .16 - .86, an = clamp(px * 1.1 / uCosa.w, .007, .030); v = smoothstep(an * 2., an * .3, abs(bq)) * smoothstep(.30, .50, N2 + .1); que = smoothstep(-.11, .01, bq); } else
#endif
    { vec3 w = p / lv + s + 91.; w += (N2 - .5) * .20 + (N1 - .5) * .35; float g = raja(w), zo = smoothstep(.50, .68, rn3(p / (lv * 1.3) + s + 17.) + hon * .30), an = clamp(px * .62 / lv, .006, .055); v = smoothstep(1. - an * 2.4, 1. - an * .5, g) * zo; que = smoothstep(1. - an * 7., 1. - an * 1.5, g) * zo * .8; }
    c.rgb *= 1. - .72 * que; m.y *= 1. - .6 * que; c.rgb = mix(c.rgb, mix(uLeg.rgb, vec3(1., .60, .17), v * v * .6), v); m.w = max(m.w, v * uLeg.a * .40 * la); m.x = mix(m.x, .9, max(v, que)); h -= que * lv * .012;
  }
  n = relieve(n, h); m.z = clamp(gas, 0., 1.); return float(k);
}
`;
/** Lo que la forma le hace a cada materia (lineal). Lo que sobresale se gasta: su color propio y cuánto, cuánto se aclara el que ya tenía y qué tan liso queda. Lo hondo junta mugre: su color y cuánto. Y cuánto se aclara al sesgo (el terciopelo). En el orden de CLM. */
export const DESGASTE: { filo: number[]; claro: number; liso: number; hondo: number[]; sesgo: number }[] = [
  { filo: [0, 0, 0, 0], claro: 1, liso: 0.5, hondo: [0, 0, 0, 0], sesgo: 0 }, /* acero */ { filo: [0.34, 0.33, 0.31, 0.90], claro: 1.5, liso: 0.20, hondo: [0.014, 0.011, 0.009, 0.86], sesgo: 0 }, /* hierro */ { filo: [0.17, 0.16, 0.15, 0.80], claro: 1.6, liso: 0.30, hondo: [0.010, 0.008, 0.007, 0.90], sesgo: 0 },
  /* oro */ { filo: [0.20, 0.125, 0.045, 1], claro: 2.2, liso: 0.18, hondo: [0.034, 0.019, 0.008, 0.92], sesgo: 0 }, /* bronce */ { filo: [0.20, 0.11, 0.05, 0.90], claro: 2.0, liso: 0.24, hondo: [0.024, 0.015, 0.009, 0.90], sesgo: 0 }, /* cardenillo */ { filo: [0.42, 0.25, 0.12, 0.72], claro: 0.5, liso: 0.32, hondo: [0.016, 0.026, 0.021, 0.78], sesgo: 0 },
  /* esmalte */ { filo: [0.40, 0.38, 0.36, 0.82], claro: 0.2, liso: 0.28, hondo: [0.009, 0.007, 0.007, 0.84], sesgo: 0 }, /* cuero */ { filo: [0.052, 0.037, 0.025, 0.74], claro: 1.75, liso: 0.66, hondo: [0.009, 0.006, 0.004, 0.84], sesgo: 0 }, /* tela */ { filo: [0.012, 0.010, 0.008, 0.50], claro: 1.45, liso: 0.95, hondo: [0.010, 0.008, 0.007, 0.66], sesgo: 0.10 },
  /* terciopelo */ { filo: [0.010, 0.008, 0.008, 0.45], claro: 1.5, liso: 0.95, hondo: [0.006, 0.004, 0.005, 0.72], sesgo: 1 }, /* hueso */ { filo: [0.10, 0.085, 0.060, 0.66], claro: 1.25, liso: 0.40, hondo: [0.036, 0.021, 0.011, 0.84], sesgo: 0 }, /* madera */ { filo: [0.058, 0.038, 0.021, 0.70], claro: 1.6, liso: 0.50, hondo: [0.010, 0.006, 0.004, 0.86], sesgo: 0 },
  /* pieles */ { filo: [0.02, 0.018, 0.014, 0.45], claro: 1.5, liso: 0.95, hondo: [0.008, 0.006, 0.005, 0.70], sesgo: 0.35 }, /* malla */ { filo: [0.16, 0.155, 0.145, 0.45], claro: 1.4, liso: 0.28, hondo: [0.008, 0.007, 0.006, 0.80], sesgo: 0 }, /* piedra */ { filo: [0.05, 0.048, 0.044, 0.60], claro: 1.45, liso: 0.60, hondo: [0.014, 0.012, 0.009, 0.80], sesgo: 0 },
  /* galón */ { filo: [0.17, 0.105, 0.04, 0.85], claro: 1.9, liso: 0.34, hondo: [0.030, 0.018, 0.008, 0.88], sesgo: 0 }, /* escama */ { filo: [0.085, 0.060, 0.042, 0.70], claro: 1.7, liso: 0.30, hondo: [0.009, 0.006, 0.005, 0.86], sesgo: 0 },
];
