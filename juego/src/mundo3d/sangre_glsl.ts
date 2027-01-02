// Cómo se ve la sangre de todos en el piso y encima de los cuerpos (2 ene 2027). Suelto a propósito: no trae nada, porque lo leen suelo.ts y materia.ts, que son de los primeros en armarse. Quién la pone y cuándo está en sangre_golpe3d.ts y sangre_piso3d.ts.
// `window.__sangreAstilla`, antes de cargar, vuelve a la de siempre (las púas, las manchas parejas y los óvalos).
export const SANGRE_VIEJA = !!(globalThis as any).__sangreAstilla;

/** El piso: la lámina de la sangre (`uSangreP`, 64 celdas que se repiten, sangre_piso3d.ts). r: qué tan adentro de la mancha está el punto (0 la orilla, 1 a un cuarto de celda o más). g: lo mojada que está. b: lo que empapó alrededor. */
export const SANGRE_PISO_FD = SANGRE_VIEJA ? '' : /* glsl */ `uniform sampler2D uSangreP; uniform float uClaro, uHaySangre;
`;
/** La orilla es un labio gordo que agarra la luz del lado de allá y hace sombra del de acá, el medio va más oscuro y devuelve pedazos de cielo, y se seca de afuera para adentro. En la nieve se hunde y la tiñe alrededor, la arena se la bebe, y entre las piedras corre por lo hondo. */
export const SANGRE_PISO = SANGRE_VIEJA ? '' : /* glsl */ `  if (uHaySangre > .5) { vec2 su = vW.xz / 64.; vec4 Sg = textureLod(uSangreP, su, 0.);
#ifdef NIEVA
    if (hie && Sg.a > .03) { /* el hielo quebrado: cada pedazo quedó un poco torcido, y la raja es fina, oscura adentro y clara en un solo canto */ float e = .034 / 64., ax = textureLod(uSangreP, su + vec2(e, 0.), 0.).a - textureLod(uSangreP, su - vec2(e, 0.), 0.).a, az = textureLod(uSangreP, su + vec2(0., e), 0.).a - textureLod(uSangreP, su - vec2(0., e), 0.).a, ra = smoothstep(.035, .10, abs(ax) + abs(az)), a2 = textureLod(uSangreP, su + vec2(.062) / 64., 0.).a, a3 = textureLod(uSangreP, su + vec2(.100) / 64., 0.).a, can = smoothstep(.04, .10, abs(a2 - a3)) * (1. - ra), id = floor(Sg.a * 32.); vec2 ti = vec2(fract(id * .377), fract(id * .613)) - .5; n = normalize(n + vec3(ti.x, 0., ti.y) * .30 * (1. - ra)); col = mix(col, col * (.70 + .75 * fract(id * .271)) + vec3(.012, .026, .030) * fract(id * .719), 1. - ra); col = mix(col, vec3(.62, .74, .80), can * .80); asp = mix(asp, .34, can); col = mix(col, vec3(.006, .018, .026), ra * .94); brilla *= 1. - ra; ao *= 1. - .5 * ra; /* las que mandan están abiertas: se ve la pared de allá, hielo partido, y el fondo negro. El canto de acá agarra la luz */ float ga = smoothstep(.962, .985, Sg.a), up = smoothstep(.962, .985, textureLod(uSangreP, su - vec2(.070) / 64., 0.).a), dn = smoothstep(.962, .985, textureLod(uSangreP, su + vec2(.060) / 64., 0.).a); col = mix(col, mix(vec3(.17, .36, .41) * (.7 + .6 * fract(sin(dot(floor(vW.xz * 9.), vec2(12.9, 78.2))) * 43758.5)), vec3(.004, .013, .021), up), ga); col = mix(col, vec3(.74, .85, .90), (1. - ga) * dn * .88); n = normalize(mix(n, N, ga)); asp = mix(asp, .5, ga); }
#endif
    if (Sg.b + Sg.r > .008) { bool snv = false;
#ifdef NIEVA
      snv = nv;
#endif
      bool sar = uArena.x > .5 && ((int(uArena.x + .5) >> c) & 1) == 1; float se = .05 / 64., sx = textureLod(uSangreP, su + vec2(se, 0.), 0.).r - textureLod(uSangreP, su - vec2(se, 0.), 0.).r, sz = textureLod(uSangreP, su + vec2(0., se), 0.).r - textureLod(uSangreP, su - vec2(0., se), 0.).r;
      float sgr = h12(vec2(q) + 5.) - .5, R = Sg.r + (bn - .5) * (snv ? .16 : .07) + sgr * (snv ? .20 : sar ? .15 : .05) - (A.a - .5) * (snv ? 0. : sar ? .05 : .42) * (1. - .8 * Sg.r);
      float cu = smoothstep(.05, .115, R) * step(.006, Sg.r), fo = smoothstep(.16, .74, Sg.r + (bn - .5) * .22), fr = smoothstep(.02, .30, Sg.g * 1.3 - (1. - fo) * .62 * (1. - Sg.g)), ri = cu * (1. - smoothstep(.26, .66, Sg.r)), pu = .72 + A.a * .5;
      if (snv) { /* la nieve: se hunde, hierve el borde y la tiñe */ float ha = smoothstep(.0, .95, Sg.b + (bn - .5) * .30 * Sg.b + sgr * .12 * Sg.b); col = mix(col, col * mix(vec3(1.02, .80, .83), vec3(1., .55, .60), ha), smoothstep(.0, .25, ha) * .9); col = mix(col, mix(mix(vec3(.66, .20, .235), vec3(.43, .030, .048), smoothstep(.04, .20, Sg.r)), vec3(.175, .006, .016), fo), cu * .97); n = normalize(mix(n, N, cu * .65) + vec3(sx, 0., sz) * 2.3 * ri); ao *= 1. - .34 * ri * step(0., -(sx + sz)); asp = mix(asp, mix(.60, .10, fr * smoothstep(.08, .34, Sg.r)), cu); }
      else if (sar) { /* la arena se la bebe: queda parda y mate, con la costra en la orilla. Brilla solo un momento */ float ha = smoothstep(.06, .70, Sg.b + (bn - .5) * .30), f2 = smoothstep(.70, .96, Sg.g); col = mix(col, col * vec3(.80, .60, .50), ha * .62); col = mix(col, mix(vec3(.47, .185, .115), mix(vec3(.225, .066, .050), vec3(.190, .020, .020), f2), fo) * (.74 + .52 * A.a), cu * .93); col *= 1. - .30 * cu * (1. - smoothstep(.10, .24, Sg.r)) * (1. - f2); n = normalize(n - vec3(sx, 0., sz) * .9 * ri); asp = mix(asp, mix(.84, .20, f2 * fo), cu); }
      else { float ha = smoothstep(.20, .95, Sg.b + (bn - .5) * .4), cla = smoothstep(.20, .46, dot(col, vec3(.3, .59, .11))) * (1. - .75 * fo); /* (en un piso claro, la nieve pisada o el mármol, lo fino se ve rojo y no pardo) */ col *= 1. - .20 * ha * (1. - cu); vec3 fre = mix(mix(vec3(.150, .010, .016), vec3(.052, .004, .008), fo), mix(vec3(.300, .016, .018), vec3(.100, .006, .009), fo), uClaro), sec = mix(vec3(.170, .044, .034), vec3(.110, .024, .020), fo) * mix(.52, 1., uClaro) * (1. - .42 * smoothstep(.05, .09, R) * (1. - smoothstep(.13, .26, Sg.r))); sec = mix(sec, vec3(.420, .052, .050), cla); fre = mix(fre, vec3(.440, .026, .036), cla); col = mix(col, mix(sec, fre, fr) * pu, cu * mix(.80, .96, fr)); n = normalize(mix(n, N, cu * fr * .88) - vec3(sx, 0., sz) * mix(.5, 2.1, fr) * ri); asp = mix(asp, mix(.80, .07, fr), cu); }
      if (fr > .01 && (!sar || Sg.g > .8)) { /* el brillo: el labio de allá agarra el cielo, el de acá queda en sombra, y el medio lo devuelve roto */ float le = dot(n.xz, vec2(-.7071)), la1 = smoothstep(.16, .46, le) * ri, me = smoothstep(.57, .70, rn(vW.xz * vec2(1.5, 1.1) + vec2(uT * .21, 3. - uT * .09)) * .66 + rn(vW.xz * 4.3 + 7. - uT * .13) * .34) * fo * .50; col *= 1. - .42 * smoothstep(.12, .45, -le) * ri * fr; float es = max(la1 * (.55 + .45 * smoothstep(.35, .6, rn(vW.xz * 5.1))), me * (snv ? .9 : 1.)) * cu * fr; col = mix(col, snv ? vec3(.93, .74, .78) : mix(vec3(.42, .48, .62), vec3(.62, .50, .53), uClaro), es * .78); asp = mix(asp, .20, es); if (!snv) brilla = max(brilla, es * .055 * (1. - uClaro)); } /* (de noche, vino muy oscuro: se ve por el filo frío y no por el color) */
      pasa *= 1. - cu; } }
`;

/** Los cuerpos: hasta cinco golpes, cada uno donde entró y hacia dónde fue (`uSan` el sitio en su reposo y el tamaño en metros, `uSanD` el rumbo y los segundos que pasaron). Salpica para allá, a lenguas y gotas, y después chorrea. */
export const SANGRE_CUERPO_VD = SANGRE_VIEJA ? '' : /* glsl */ `#ifdef CUERPO
out vec3 vRs;
#endif
`;
export const SANGRE_CUERPO_VM = SANGRE_VIEJA ? '' : /* glsl */ `#ifdef CUERPO
  vRs = position;
#endif
`;
export const SANGRE_CUERPO_FD = SANGRE_VIEJA ? '' : /* glsl */ `#ifdef CUERPO
#ifdef SIN_REPOSO
#define vRs vW /* (las cosas de la mesa traen su propio vértice, cosas3d_luz.ts: no sangran) */
#else
in vec3 vRs;
#endif
uniform vec4 uSan[5], uSanD[5]; uniform float uSanN, uClaroS;
/* (al que no le pegaron no le cuesta nada) */ float sangreVieja(vec3 p) { float w = uEstados.w; if (w < .002) return 0.; return smoothstep(.0, .09, w * .20 - .74 + rn3(p * vec3(13., 4.1, 13.)) * .62 + rn3(p * vec3(37., 15., 37.) + 9.) * .38); }
/* x cuánto tapa, y lo gruesa, z lo fresca */
vec3 sangreEn(vec3 p) { vec3 K = vec3(0.);
  for (int i = 0; i < 5; i++) { if (float(i) > uSanN - .5) break; vec4 S = uSan[i], D = uSanD[i]; vec3 d = p - S.xyz; float r = S.w, se = float(i) * 7.3, fre = exp(-D.w / 16.); if (dot(d, d) > r * r * 7.5) continue;
    float al = dot(d, D.xyz), la = length(d - D.xyz * al), x = al / (al > 0. ? r * 1.35 : r * .34), y = la / (r * (.30 + .52 * smoothstep(-.1, 1., al / r))), q = x * x + y * y;
    if (q < 1.9) { vec3 s = d - D.xyz * al * .74; float k = 1.10 - q * .78 + (rn3(s * 17. + se) - .5) * 1.05 + (rn3(s * 44. + se) - .5) * .66, z = smoothstep(.50, .60, k); K.x = max(K.x, z); K.y = max(K.y, smoothstep(.72, 1.35, k)); K.z = max(K.z, z * fre); }
    float l2 = length(S.xz); if (l2 > .015 && dot(p.xz, S.xz) > 0. && d.y < r * .2) { /* y chorrea: cada hilo por su lado, a su paso, con la gota en la punta */ float h = dot(d.xz, vec2(-S.z, S.x)) / l2 + (rn(vec2(d.y * 11. + se, se)) - .5) * .034, co = h * 27. + se, ce = floor(co), az = h12(vec2(ce, se + 3.)), baja = r * (.35 + 2.3 * az * az) * (1. - exp(-D.w * (.35 + .9 * az))), pu = smoothstep(.055, .0, abs(d.y + baja)), an = .15 + .17 * pu, z = step(.36, az) * step(abs(h), r * .46) * smoothstep(an, an - .09, abs(fract(co) - .5)) * step(-baja - .012, d.y); K.x = max(K.x, z); K.y = max(K.y, z * (.45 + .55 * pu)); K.z = max(K.z, z * fre); } }
  return K; }
#endif
`;
/** La de la ropa vieja (`uEstados.w`: la que se le va juntando a cualquiera que pelea): corrida hacia abajo y en su reposo, para que no le nade por encima al moverse. */
export const SANGRE_CUERPO_VIEJA = SANGRE_VIEJA ? 'smoothstep(.55, .7, r)' : 'sangreVieja(vRs)';
export const SANGRE_CUERPO_FM = SANGRE_VIEJA ? '' : /* glsl */ `  if (uSanN > .5 && uEstados.w > 0.) { vec3 K = sangreEn(vRs); if (K.x > .003) { float fr = clamp(K.z / max(K.x, .01), 0., 1.); vec3 b = mix(mix(vec3(.160, .046, .034), vec3(.100, .022, .018), K.y), mix(vec3(.235, .013, .015), vec3(.100, .005, .008), K.y), smoothstep(.12, .6, fr)) * (1. + .55 * uClaroS); c.rgb = mix(c.rgb, b * (.82 + .5 * dot(c.rgb, vec3(.333))), K.x * .95); m.x = mix(m.x, mix(.66, .14 + .12 * (1. - K.y), fr), K.x); m.y *= 1. - K.x; } }
`;

/** El pasto: se moja de abajo para arriba, hoja por hoja y cada una hasta donde le tocó. Lo mojado agarra un filo de luna que se mueve con ella. Alrededor, algunas salpicadas. */
export const SANGRE_PASTO_VD = SANGRE_VIEJA ? '' : /* glsl */ `uniform sampler2D uSangreP; flat out vec2 vSa;
`;
export const SANGRE_PASTO_VM = SANGRE_VIEJA ? '' : /* glsl */ `  vSa = vec2(0.); if (E.z > .004) { /* (donde no anotó nadie ni se lee: son miles de hojas) */ vec4 Sg = textureLod(uSangreP, sitio.xz / 64., 0.); float hz = fract(cual.z * 37.7 + cual.x * 3.1); vSa = vec2(Sg.r > .012 ? (.14 + .96 * smoothstep(.02, .55, Sg.r)) * (.30 + .95 * hz) : step(.34, Sg.b) * step(.70, hz) * (.2 + .5 * fract(hz * 7.3)), Sg.g); }
`;
export const SANGRE_PASTO_FD = SANGRE_VIEJA ? '' : /* glsl */ `flat in vec2 vSa; uniform float uClaro;
`;
export const SANGRE_PASTO_FM = SANGRE_VIEJA ? '' : /* glsl */ `  float mojS = 0., filS = 0.; if (vSa.x > .01) { mojS = smoothstep(vSa.x + .04, vSa.x - .08, t + .07 * sin(vW.y * 31. + vQ.z * 40.)); vec3 nS = normalize(vN); float baS = smoothstep(.20, .75, t / max(vSa.x, .12)); filS = mojS * baS * smoothstep(.10, .5, vSa.y + .12) * smoothstep(.880, .975, dot(nS, vec3(-.262, .928, -.262)) + .05 * (fract(vQ.z * 91.) - .5)); c = mix(c, mix(vec3(.040, .005, .009), vec3(.145, .010, .018), t) * (1. + 1.3 * uClaro) * (1. + .25 * sin(vQ.z * 50.)), mojS * .95); c = mix(c, mix(vec3(.46, .54, .70), vec3(.92, .76, .70), uClaro), filS * .80); br = max(br, filS * .085 * (1. - uClaro)); }
`;
