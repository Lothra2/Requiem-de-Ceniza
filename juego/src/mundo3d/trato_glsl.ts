// De qué está hecho lo que pintó trato_lamina.ts (`que` 5 de mesa_piedra.ts): el color viene de la lámina y acá se le pone el grano, la mugre de las juntas, el brillo de los cantos y cómo contesta a la vela según sea tela, hierro, bronce,
// terciopelo, vidrio o brasa. Va antes de las materias de siempre: la piedra (0) y la cera siguen siendo las del altar.
export const PANO_GLSL = /* glsl */ `if (q == 1 || q >= 20) { ivec2 tp = textureSize(uPin, 0); vec4 t = texelFetch(uPin, clamp(ivec2((p - uR.xy) / uR.zw * vec2(tp)), ivec2(0), tp - 1), 0); c = t.rgb * (.94 + .12 * gr); asp = clamp(t.a, .07, 1.);
    c = mix(c, c * vec3(.40, .34, .32), clamp(-cu * .50, 0., .55)); c = mix(c, min(c * 1.30 + .015, vec3(1.)), clamp(cu * .35, 0., .40));
    if (q == 21) { metal = .80; c = min(c * 1.28, vec3(1.)); n = normalize(n + vec3(rn(u * 5.) - .5, rn(u * 5. + 9.) - .5, 0.) * .30); }
    else if (q == 22) { metal = .66; c = min(c * 1.22, vec3(1.)); br = .006; }
    else if (q == 23) { ao = mix(ao, 1., .25); }
    else if (q == 24) { float f = rn(u * 6.); br = .55 + .40 * f; asp = .9; }
    else if (q == 25) { n = normalize(n + vec3(rn(u * 1.9) - .5, rn(u * 1.9 + 7.) - .5, 0.) * .12); br = .012; ao = mix(ao, 1., .3); }
    else { n = normalize(n + vec3((rn(u * 17.) - .5) * .14, (rn(u * 17. + 5.) - .5) * .14, 0.)); br = .004; }
  } else`;
