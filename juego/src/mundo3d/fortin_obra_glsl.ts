// Lo que hacen las manos de Vel, en cuentas y sin una textura nueva: el tepe con su pasto, la tabla con la nieve a manchas, la brasa, el leño quemado y las lajas del patio.
// Por qué en cuentas: las piezas leen su pintura punto por punto y sin suavizar, y el canto de una tabla mide menos que un punto. Al caminar eso salta. Acá cada raya sabe cuánto mide un punto (fwidth) y, si es más fina, en vez de cortarse se apaga (`finaV`).
// Lo pide la pieza con su clase (fortin_talla.ts, `C`): 14 tepe · 15 tabla · 16 brasa y leño · 19 lo que nunca junta nieve (sogas, pelo, pasto suelto) · 26 el fleco de un alero · 27 la pizarra de adentro, sin nieve · 28 la nieve de un techo. De la 11 en adelante la nieve del programa (nieve_glsl.ts) no toca nada: cada una trae la suya.
// Los colores van en la escala de las pinturas (como se ven), no en luz. Qué lleva cada canal, arriba de cada una.

/** Lo que hace falta antes de las piezas. Va dentro de NIEVA y PIEZA. */
export const OBRA_FD = /* glsl */ `
#ifdef NIEVA
#ifdef PIEZA
/* una raya que no titila. d: a cuánto está, a: medio ancho, f: lo que mide un punto */
float finaV(float d, float a, float f) { float w = max(a, f * .85); return smoothstep(w, w * .15, abs(d)) * min(1., a / max(f * .85, 1e-5)); }
/* el dibujo de las cosas queda clavado al punto del mundo, como el del piso: si la cámara se corre un pedazo de punto, cada punto sigue leyendo su mismo sitio y nada salta. Con la cámara en puntos enteros (siempre, jugando) no cambia nada */
void clavaV(out vec2 uv, out vec3 W) { vec2 iso = vec2((vW.x - vW.z) * 16., (vW.x + vW.z) * 8. - vW.y * 19.5959); float s0 = abs(dFdx(iso.x)), s = s0 > .75 ? 1. : .5; vec2 dp = abs(s0 - s) < .02 ? (floor(iso / s) + .5) - iso / s : vec2(0.); /* (un punto, o medio en Fino. En la vista de cine no hay grilla: queda como está) */ uv = vUv + dFdx(vUv) * dp.x - dFdy(vUv) * dp.y; W = vW + dFdx(vW) * dp.x - dFdy(vW) * dp.y; }
/* para dónde crecen en el mundo las dos medidas de la pieza */
void ejesV(out vec3 T, out vec3 B) { vec3 dx = dFdx(vW), dy = dFdy(vW); vec2 ux = dFdx(vUv), uy = dFdy(vUv); float de = ux.x * uy.y - ux.y * uy.x; if (abs(de) < 1e-9) { T = vec3(.7071, 0., -.7071); B = vec3(0., -1., 0.); return; } T = normalize((dx * uy.y - dy * ux.y) / de); B = normalize((dy * ux.x - dx * uy.x) / de); }
/* un manojo de pasto seco que cuelga: x a lo largo, d desde donde nace. Todo para el mismo lado, que lo peinó un solo viento, y a mechones: hay pedazos pelados. Da cuánto tapa, su tono y de qué lado de la hebra está uno */
vec3 hebrasV(float x, float d, float fr, float la, float se, float f) {
  float q = (x - d * .52) * fr + se * 13.7; q += (rn(vec2(q * .41, d * 5. + se)) - .5) * .8; float i = floor(q), a = q - i - .5, r = h12(vec2(i, se + 3.)), cl = smoothstep(.25, .62, rn(vec2(i * .21 + se * 3.1, se)));
  float l = la * (.25 + .95 * r) * (.30 + .70 * cl) + 1e-3, t = clamp(d / l, 0., 1.), an = .58 * (1. - t * t) * (.68 + .45 * h12(vec2(i, se + 7.))), w = clamp(f * fr, .03, 1.2), k = smoothstep(an + w * .85, an - w * .85, abs(a)) * smoothstep(l, l * .86, d);
  return vec3(mix(k, min(1., an * 1.6), smoothstep(.55, 1., w)), h12(vec2(i, se + 9.)), a); }
/* la nieve que se pone sobre una cosa: la misma del piso, con sus lomos */
vec3 nieveV(vec2 p, out vec3 g) { float e = .22, a = rn(p * 1.05 + 11.), b = rn((p + vec2(e, 0.)) * 1.05 + 11.), c = rn((p + vec2(0., e)) * 1.05 + 11.); g = vec3(a - b, 0., a - c) * 1.15; return mix(vec3(.655, .725, .815), vec3(.760, .810, .870), a) * (.965 + .07 * rn(p * 3.1)); }

/* LA TABLA. vUv: a lo largo (en celdas, cada tabla con su número) y a lo ancho (desde el medio). vM.y cuánta nieve le toca (de -0,5 a 1), vM.z media tabla de ancho, vM.w cuánto la gastaron los pies */
void tablaV(inout vec4 c, inout vec4 m, inout vec3 n, inout float ao) {
  vec2 uv; vec3 W; clavaV(uv, W); float u = uv.x, h = uv.y, me = max(vM.z, .02), sn = vM.y * 1.5 - .5, ga = vM.w, fu = fwidth(vUv.x), fh = fwidth(vUv.y), d = me - abs(h), id = floor(u / 64.); vec3 T, B; ejesV(T, B); vec2 p = W.xz + W.y * vec2(.31, .17); float sj = smoothstep(0., max(.085, fh * 2.2), d); /* (en la junta todas son de un color y miran igual: el filo entre una clara y una oscura salta) */
  /* los nudos tuercen la veta */
  float kn = 0., hh = h; { float q = u / 2.3, i = floor(q), r1 = h12(vec2(i, id + 2.)), r2 = h12(vec2(i, id + 5.)); vec2 o = vec2((fract(q) - .2 - .6 * r1) * 2.3 * .42, h - (r2 - .5) * me * 1.3); float r = length(o) / (.05 + .05 * r2); if (r1 > .35) { hh += sign(o.y) * .07 * exp(-r * r * .35) * step(.0001, abs(o.y)); kn = smoothstep(1.25, .25, r) * smoothstep(.13, .05, fh); } }
  float v1 = mix(.5, rn(vec2(u * .55 + id * 3., hh * 5.2 + id)), smoothstep(.13, .03, fh)), v3 = mix(.5, rn(vec2(u * .42 + id * 9., h * 1.7 + 3.)), sj), g2 = smoothstep(.040, .018, fh), v2 = g2 > 0. ? rn(vec2(u * 1.3 + 7., hh * 21. + id * 5.)) : .5;
  v1 = mix(.5, v1, sj); vec3 w = mix(vec3(.385, .308, .244), vec3(.540, .450, .366), v1 * .62 + v3 * .38); w = mix(w, vec3(.486, .456, .428), smoothstep(.36, .80, v3) * .46 * (1. - ga)); w *= (.90 + .22 * mix(.5, v2, g2)) * (.92 + .16 * mix(.5, h12(vec2(id, 3.1)), sj)); w = mix(w, vec3(.170, .120, .088), kn * .6); w *= mix(vec3(.96), vC.rgb * 2., sj);
  /* la rajadura del frío, en unas sí y en otras no */ { float q = u * .33 + h12(vec2(id, 8.)) * 9., i = floor(q), y = (h12(vec2(i, id + 1.)) - .5) * me + (rn(vec2(u * 1.7, id)) - .5) * .07, l = smoothstep(.5, .28, abs(fract(q) - .5)); w *= 1. - .55 * finaV(h - y, .012, fh) * l * step(.55, h12(vec2(i, id + 6.))); }
  /* la junta: oscura, honda y sin una sola línea clara */
  float jo = smoothstep(max(.050, fh * 2.0), 0., d) * min(1., .085 / max(fh, .001)), bo = smoothstep(max(.10, fh * 2.6), 0., d); w *= (1. - .24 * jo) * (1. - .10 * bo); ao *= 1. - .12 * jo; n = normalize(n + B * sign(h) * bo * sj * .16 + B * (v1 - .5) * .12 + T * (v3 - .5) * .10);
  /* lo que se pisa queda más oscuro, liso y húmedo por el medio */ w *= 1. - .20 * ga * (.6 + .6 * v3); m = vec4(mix(.86, .50, ga * (.55 + .45 * v1)), 0., 0., 0.);
  /* la nieve: manchas blandas que pasan de una tabla a la otra, con su lomo. En las juntas aguanta un poco más, a pedazos, y por donde se pisa se borra */
  if (sn > -.30) { float b1 = rn(p * .58 + 3.), b2 = rn(p * 1.75 + 11.), q = sn * 1.30 + (b1 - .5) * .66 + (b2 - .5) * .30 + .11 * bo * smoothstep(.42, .66, b2); c.rgb = w; if (q > .25) { float b3 = rn(p * 4.3 + 5.); q += (b3 - .5) * .10; float ca = smoothstep(.53, .70, q), pe = smoothstep(.30, .56, q); vec3 gs, cn = nieveV(p, gs); float fi = ca * (1. - ca) * 4.;
    w = mix(w, vec3(.440, .500, .595) * (.86 + .28 * b3), pe * (1. - ca) * .62); w *= 1. - .16 * fi; c.rgb = mix(w, cn, ca); n = normalize(mix(n, normalize(vec3(0., 1., 0.) + gs * (1. + 1.3 * fi)), max(ca, pe * .35))); m.x = mix(m.x, .88, max(ca, pe * .6)); m.z = .40 * ca; ao = mix(ao, 1., ca * .85); } } else c.rgb = w;
}

/* EL TEPE. vUv: a lo largo (cada hilada con su número) y para abajo desde la junta de arriba. vM.y cuánta escarcha, vM.z lo alto de la hilada (0: es un techo, las hiladas se cuentan solas), vM.w cuánto pasto */
void tepeV(inout vec4 c, inout vec4 m, inout vec3 n, inout float ao) {
  vec2 uv; vec3 W; clavaV(uv, W); float fi = floor(uv.x / 64.), x = uv.x - fi * 64., h = vM.z, d = max(uv.y, 0.), fx = fwidth(vUv.x), fd = fwidth(vUv.y), pa = vM.w, es = vM.y; bool te = h < .02; vec3 N0 = n, T, B; ejesV(T, B);
  if (te) { float z = d + (rn(vec2(x * .55, d * .4 + fi)) - .5) * .9; h = .62; float k = floor(z / h); d = z - k * h; fi = k + fi * 17.; x += h12(vec2(k, 4.)) * 9.; }
  /* cada terrón cortado en sesgo, una hilada para un lado y la otra para el otro */
  float sk = mod(fi, 2.) < .5 ? .55 : -.55, xs = x + sk * (h * .5 - d), xw = xs * 1.12 + (rn(vec2(xs * .8, fi * 7.1)) - .5) * 1.0, i = floor(xw), f = xw - i, dj = min(f, 1. - f) * .88, t1 = h12(vec2(i, fi * 3.7)), t2 = h12(vec2(i * 1.7 + 5., fi)), la = (f < .5 ? -1. : 1.);
  float et = rn(vec2(x * .9 + t1 * 9., d * 14. + t2 * 6. + x * .5)), gr = rn(vec2(x * 3.7 + fi * 5., d * 4.6)), gf = fx > .035 ? .5 : rn(vec2(x * 11., d * 11. + fi * 3.));
  vec3 ti = mix(vec3(.352, .262, .190), vec3(.492, .382, .284), t1 * .7 + gr * .3); ti = mix(ti, vec3(.392, .354, .316), t2 * .5); ti *= (.84 + .32 * mix(.5, et, smoothstep(.052, .026, fd))) * (.80 + .40 * gr) * (.92 + .16 * mix(.5, gf, smoothstep(.050, .028, fx)));
  /* las piedras y las raíces que vinieron con la tierra */ { vec2 g = vec2(x, d) * vec2(2.3, 3.4), o = floor(g); float r0 = h12(o + fi * 5.); if (r0 > .80) { vec2 e = (fract(g) - vec2(.3 + .4 * fract(r0 * 37.), .5)) / vec2(.20 + .12 * fract(r0 * 91.), .22); float r = length(e), k = smoothstep(1., .75, r); ti = mix(ti, vec3(.330, .340, .360) * (.7 + .5 * fract(r0 * 53.)), k * .8); n = normalize(n + (T * e.x + B * e.y) * k * .5); } }
  /* la junta entre terrón y terrón, y el lomo de cada uno */ float jo = smoothstep(max(.060, fx * 1.3), 0., dj) * min(1., .08 / max(fx, .001)); ti *= 1. - .48 * jo; n = normalize(n + T * la * smoothstep(.20, 0., dj) * .55 + T * (gr - .5) * .5 + B * (et - .5) * .35);
  float sa = smoothstep(.13, .0, d), su = smoothstep(.10, 0., h - d); if (!te) { ti *= 1. - .40 * su - .30 * sa; ao *= 1. - .30 * su - .28 * sa; }
  float as = .95, pas = 0.;
  if (pa > .02) { float l = (te ? 1.05 : .40) * pa; vec3 a = hebrasV(x, d, te ? 5.2 : 6.4, l, fi, fx), b = hebrasV(x + .37, d, te ? 9.0 : 11.5, l * .80, fi + 41., fx); float so = fx > .035 ? smoothstep(l * .95, l * .2, d) * .6 : d > .05 ? hebrasV(x - .085, d - .05, te ? 5.2 : 6.4, l, fi, fx).x : 1.; /* (en el teléfono la sombra es de todo el mechón, no hebra por hebra) */ ti *= 1. - .30 * so * (te ? .7 : 1.);
    /* pardo y gris, más oscuro donde nace y seco en la punta */ float ba = .66 + .42 * smoothstep(0., l * .55, d); vec3 p1 = mix(vec3(.315, .262, .192), vec3(.420, .358, .266), a.y) * ba, p2 = mix(vec3(.400, .344, .258), vec3(.520, .456, .350), b.y); p2 = mix(p2, vec3(.470, .455, .434), step(.58, fract(b.y * 7.3)) * .8) * ba; ti = mix(ti, p1, a.x); ti = mix(ti, p2, b.x); float k = max(a.x, b.x); n = normalize(mix(n, N0 + T * (b.x > .5 ? b.z : a.z) * 1.0 + B * .12, k * .85)); pas = .16 * k; ao *= 1. - .10 * k; }
  /* la escarcha, donde no da nada: un velo, nunca una raya */ if (es > .01) { float q = es * 1.1 + (rn(vec2(x * .8 + fi * .37, W.y * 1.3 + W.z * .3)) - .5) * .9 + (gr - .5) * .35 + (te ? 0. : .25 * (sa - .4)), k = smoothstep(.50, .80, q), cv = smoothstep(.86, 1.02, q); ti = mix(ti, vec3(.520, .585, .680), k * .66); n = normalize(mix(n, N0, k * .5)); if (cv > .01) { vec3 gs; ti = mix(ti, nieveV(vW.xz, gs) / max(vC.rgb * 2., vec3(.2)), cv); n = normalize(mix(n, normalize(vec3(0., 1., 0.) + gs), cv * .9)); pas = mix(pas, .40, cv); } }
  c.rgb = ti * vC.rgb * 2.; m = vec4(as, 0., pas, 0.);
}

/* LA BRASA (vM.y menos de .5) y EL LEÑO que se quema (vM.y lleno). vUv: en celdas. vM.w cuánto calor tiene ahí */
vec3 cuerpoV(float t) { return t < .5 ? mix(vec3(.30, .030, .008), vec3(.94, .22, .030), t * 2.) : mix(vec3(.94, .22, .030), vec3(1., .66, .24), t * 2. - 1.); }
void brasaV(inout vec4 c, inout vec4 m, inout vec3 n, inout float ao) {
  float ca = vM.w, fx = max(fwidth(vUv.x), fwidth(vUv.y)); vec2 p = vUv; bool le = vM.y > .5; float rf = rn(vec2(p.x * .55 - uT * .42, p.y * .7 + uT * .11)) * .6 + rn(vec2(p.x * 1.7 + uT * .63, p.y * 1.9 - uT * .5)) * .4; /* el aire que le pasa por encima y la aviva de una punta a la otra */
  vec2 g = le ? vec2(p.x * 4.2, p.y * 5.6) : p * 5.0 + (vec2(rn(p * 2.1), rn(p * 2.1 + 9.)) - .5) * .9, o = floor(g), e = fract(g) - .5; vec2 mi = vec2(9.); float id = 0.; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 k = o + vec2(x, y); float h1 = h12(k + 3.1), h2 = h12(k + 17.7), r = length(vec2(x, y) + (vec2(h1, h2) - .5) * .8 - e); if (r < mi.x) { mi.y = mi.x; mi.x = r; id = h1; } else if (r < mi.y) mi.y = r; }
  float ra = mi.y - mi.x, gri = smoothstep(max(.16, fx * 6.), .0, ra), ce = rn(p * 2.9 + 31.) * .65 + rn(p * 8.1) * .35, k = clamp(ca * (.45 + .95 * rf), 0., 1.3);
  if (le) { /* la corteza entera en las puntas, cuadriculada y negra donde ya ardió, y la ceniza arriba */ float ve = rn(vec2(p.x * 1.3, p.y * 9.)), q = smoothstep(.10, .42, ca + (ce - .5) * .25); vec3 b = mix(mix(vec3(.205, .150, .112), vec3(.330, .258, .196), ve), vec3(.062, .056, .056), q); b = mix(b, vec3(.400, .385, .372) * (.8 + .4 * ce), q * smoothstep(.45, .95, n.y) * smoothstep(.42, .70, ce) * .8); float l = gri * q * smoothstep(.30, .80, k + (id - .5) * .5); c.rgb = mix(b, cuerpoV(clamp(k * .9, 0., 1.)), l); ao *= 1. - .3 * gri * q; m = vec4(.9, 0., 0., l * (.20 + .55 * k)); }
  else { /* trozos que se cubren de ceniza y se abren: lo que alumbra es la raja, y algunos enteros */ float vi = smoothstep(.62, .96, id * .55 + k * .62), l = max(gri * smoothstep(.12, .55, k), vi), t = clamp(k * .75 + .30 * vi - .18 * ce, 0., 1.); vec3 b = mix(vec3(.082, .072, .070), vec3(.360, .342, .330), smoothstep(.40, .74, ce + (.5 - k) * .5)); c.rgb = mix(b, cuerpoV(t), l); n = normalize(n + vec3(e.x, 0., e.y) * .5 * (1. - l)); m = vec4(.93, 0., 0., l * (.16 + .62 * t)); }
  c.rgb *= vC.rgb * 2.;
}
/* EL FLECO de un alero, una manta o una barda: una tira (vUv.y de 0 donde nace a 1 en la punta más larga, vM.z cuánto mide) recortada hebra por hebra. vM.w lo gruesas que son */
void flecoV(inout vec4 c, inout vec4 m, inout vec3 n, inout float ao) {
  vec2 uv; vec3 W; clavaV(uv, W); float l = max(vM.z * 2., .05), d = max(uv.y, 0.) * l, fi = floor(uv.x / 64.), x = uv.x, f = fwidth(vUv.x), fr = mix(13., 6., vM.w); vec3 a = hebrasV(x, d, fr * .62, l, fi, f), b = hebrasV(x + .31, d, fr, l * .86, fi + 23., f); if (max(a.x, b.x) < .5) discard;
  float ba = .52 + .60 * smoothstep(0., .6, vUv.y); vec3 T, B; ejesV(T, B); bool de = b.x > .5; vec3 p = de ? mix(vec3(.385, .332, .250), vec3(.545, .482, .372), b.y) : mix(vec3(.262, .218, .160), vec3(.385, .330, .245), a.y); if (de) p = mix(p, vec3(.470, .456, .436), step(.58, fract(b.y * 7.3)) * .8); c.rgb = p * ba * vC.rgb * 2.; n = normalize(n + T * (de ? b.z : a.z) * .9); m = vec4(.92, 0., .22, 0.);
}
#endif
#endif
`;
/** En las piezas, antes de la nieve del programa. */
export const OBRA_PIEZA = /* glsl */ `
#ifdef NIEVA
#ifdef PIEZA
  if (vClase > 1.5 && vClase < 2.5 && uPizarra.x > 1.5) { float l = dot(c.rgb, vec3(.30, .59, .11)); c.rgb = mix(c.rgb, l * vec3(1.03, 1.0, .95), .82 * smoothstep(.62, .48, l)); } /* (la pizarra, acá, es gris: la hora azul ya la pone la luna) */
  if (vClase > 13.5 && vClase < 28.5) { if (vClase < 14.5) tepeV(c, m, n, ao); else if (vClase < 15.5) tablaV(c, m, n, ao); else if (vClase < 16.5) brasaV(c, m, n, ao); else if (vClase > 25.5 && vClase < 26.5) flecoV(c, m, n, ao); else if (vClase > 27.5) { vec3 gs, N1 = normalize(gl_FrontFacing ? vN : -vN), cn = nieveV(vW.xz * .8 + vW.y * vec2(.4, .25), gs); float g1 = rn(vW.xz * 2.6 + 3.), g2 = 1. - g1; c.rgb = cn * vC.rgb / vec3(.729, .780, .847) * (.97 + .05 * g1); n = normalize(N1 + gs * .42 * smoothstep(.3, .8, N1.y) + vec3(g1 - .5, 0., g2 - .5) * .10); ao = c.a; m = vec4(.88, 0., .42, 0.); } else if (vClase > 26.5) { vec3 cp, np, N1 = normalize(gl_FrontFacing ? vN : -vN), N2 = normalize(vec3(N1.x, min(N1.y, .25), N1.z) + vec3(.70, 0., .70) * smoothstep(.55, .85, N1.y)); float ap, op, hv, nq; pizarra(vW, N2, 0., cp, np, ap, op, hv, nq); float l = dot(cp, vec3(.30, .59, .11)); c.rgb = mix(cp, l * vec3(1.03, 1.0, .95), .82) * vC.rgb * 2.; n = normalize(np - N2 + N1); ao = op * vC.a; m = vec4(ap, 0., 0., 0.); } }
#endif
#endif
`;

/** Las lajas del patio y de la sala (la pintura 4), solo en el Fortín (`uPizarra.x` en 2). Cada una de su tamaño, apenas volcada, pulida donde se pisa. La junta es fina y despareja: barro y hielo sucio por donde pasa la gente, un resto de nieve donde no pasa nadie. */
export const PATIO_SUELO = /* glsl */ `
#ifdef NIEVA
  if ((c == 7 || c == 2) && uPizarra.x > 1.5) { float l = dot(col, vec3(.30, .59, .11)); col = mix(col, l * vec3(1.03, 1.0, .95), .82 * smoothstep(.62, .48, l));
    if (c == 2) { /* lo que asoma entre la nieve del pueblo: la roca sale a pedazos blandos, no como papel roto */ float a = rn(vW.xz * .62 + 3.), b = rn(vW.xz * 1.9 + 7.), q2 = N.y * .58 + a * .42 + b * .20, ca = smoothstep(.62, .80, q2); col = mix(col, mix(vec3(.60, .675, .775), vec3(.735, .785, .85), a) * (.96 + .07 * b), ca); n = normalize(mix(n, normalize(N + vec3(a - .5, 0., b - .5) * .3), ca)); asp = mix(asp, .88, ca); ao = mix(ao, 1., ca); pasa = mix(pasa, .40, ca); } }
  if (c == 3 && uPizarra.x > 1.5) { float l = dot(col, vec3(.30, .59, .11)), a = rn(vW.xz * 1.1 + 5.), b = rn(vW.xz * 3.3 + 9.); col = mix(col, mix(vec3(.205, .160, .124), vec3(.385, .318, .240), smoothstep(.02, .46, l) * .6 + a * .4) * (.88 + .24 * b), .84); n = normalize(mix(n, N, .35)); } /* (la tierra pisada de adentro de las casas, con su paja: parda y de una pieza, no a chispas amarillas) */
  if (c == 1 && uPizarra.x > 1.5) { float ju = smoothstep(.02, .62, mejor - seg + (rn(vW.xz * 1.3) - .5) * .22), a = rn(vW.xz * .34 + 11.); col = mix(mix(vec3(.66, .728, .818), vec3(.735, .785, .85), a), col, ju); n = normalize(mix(N, n, .25 + .75 * ju)); ao = mix(1., ao / (.62 + .38 * junto), ju); } /* (lo pisado se pierde en la nieve de al lado, sin borde de tijera) */
  if (c == 4 && uPizarra.x > 1.5) {
    vec3 X; { float s0 = abs(dFdx(iso.x)), s = s0 > .75 ? 1. : .5; vec2 dp = abs(s0 - s) < .02 ? (floor(iso / s) + .5) - iso / s : vec2(0.); X = vW + dFdx(vW) * dp.x - dFdy(vW) * dp.y; } /* (clavadas al punto del mundo, como la pintura) */
    vec2 p = X.xz * 1.14; p += (vec2(rn(p * 1.9 + 3.), rn(p.yx * 1.9 + 19.)) - .5) * .34; vec2 o = floor(p), e = fract(p), mr = vec2(0.), mg = vec2(0.); float md = 9.; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(x, y), r = g + .5 + (vec2(h12(o + g + 1.7), h12(o + g + 23.1)) - .5) * .86 - e; float l = dot(r, r); if (l < md) { md = l; mr = r; mg = g; } }
    float bo = 9.; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = mg + vec2(x, y); if (x == 0 && y == 0) continue; vec2 r = g + .5 + (vec2(h12(o + g + 1.7), h12(o + g + 23.1)) - .5) * .86 - e, k = r - mr; if (h12((o + g) + (o + mg) + 61.3) < .24) continue; /* (esa y esta son la misma laja) */ bo = min(bo, dot(.5 * (mr + r), normalize(k))); } bo /= 1.14;
    vec2 id = o + mg; float i1 = h12(id + 5.3), i2 = h12(id + 41.9), i3 = h12(id + 77.1), fw = max(fwidth(vW.x) + fwidth(vW.z), .02), ma = rn(X.xz * .9 + i1 * 30.), mf = rn(X.xz * 3.4 + i2 * 9.), nz = rn(X.xz * .19 + 31.) * .62 + rn(X.xz * .47 + 5.) * .38;
    float fu = smoothstep(.02, .34, w[0]), tr = 1. - smoothstep(.42, .70, nz * .50 + fu * .78); /* (w[0]: cuánta nieve tiene cerca; adentro de la sala, ninguna) */ bool sal = w[0] < .004;
    vec3 pi = mix(vec3(.236, .240, .254), vec3(.366, .364, .366), i1); pi = mix(pi, vec3(.318, .300, .280), i3 * .5); pi *= (.84 + .30 * ma) * (.92 + .16 * mf); pi *= 1. + .16 * tr * smoothstep(.10, .34, bo);
    { float q = dot(X.xz, vec2(cos(i2 * 6.28), sin(i2 * 6.28))) + (rn(X.xz * 1.6) - .5) * .35 - dot(id / 1.14, vec2(cos(i2 * 6.28), sin(i2 * 6.28))), ww = max(.012, fw * .6); pi *= 1. - .42 * smoothstep(ww, 0., abs(q - .6)) * min(1., .018 / ww) * step(.74, i3); } /* (alguna está partida) */
    float jw = .028 + .050 * rn(X.xz * 1.3 + 7.), ja = max(jw, fw * .62), ju = smoothstep(ja * 1.5, ja * .15, bo) * min(1., jw * 2.0 / ja), lo = smoothstep(jw + .16, jw, bo);
    vec3 ba = mix(vec3(.172, .138, .112), vec3(.240, .222, .208), mf), hi = vec3(.300, .352, .392), jc = mix(ba, hi, smoothstep(.52, .74, rn(X.xz * .7 + 50.)) * (sal ? 0. : .8)); if (sal) jc = mix(vec3(.130, .114, .106), vec3(.215, .200, .190), mf);
    col = mix(pi, jc, ju * (sal ? .62 : .74)); n = normalize(N + vec3(i1 - .5, 0., i2 - .5) * .30 * (1. - ju) + vec3(ma - .5, 0., mf - .5) * .14); { vec2 k = normalize(mr + 1e-4); n = normalize(n - vec3(k.x, 0., k.y) * lo * (1. - ju) * .22); } asp = mix(mix(.80, .52, tr * smoothstep(.06, .30, bo)), .92, ju); ao = 1. - .22 * ju - .10 * lo; pasa = 0.;
    if (!sal) { /* la nieve que quedó: a manchas blandas contra lo que no se pisa, y un resto en las juntas de ahí */ float q = (1. - tr) * .66 + (rn(X.xz * .62 + 13.) - .5) * .62 + (mf - .5) * .16 + .10 * lo * (1. - tr), ca = smoothstep(.56, .74, q), ve = smoothstep(.30, .60, q); col = mix(col, vec3(.440, .505, .600), ve * (1. - ca) * .55); col = mix(col, mix(vec3(.655, .725, .815), vec3(.745, .795, .860), ma), ca); n = normalize(mix(n, N, ca * .85)); asp = mix(asp, .88, max(ca, ve * .6)); ao = mix(ao, 1., ca); pasa = .40 * ca;
      /* el hielo sucio de lo que se derritió y volvió a helar */ float he = smoothstep(.60, .78, rn(X.xz * .36 + 77.) * .7 + rn(X.xz * 1.1 + 3.) * .3) * tr * (1. - ca); col = mix(col, vec3(.250, .292, .322), he * .45); asp = mix(asp, .16, he * .8); n = normalize(mix(n, N, he * .7)); }
  }
#endif
`;
