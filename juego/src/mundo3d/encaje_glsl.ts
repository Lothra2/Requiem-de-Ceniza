// El encaje de espuma, uno solo para todos: el borde del vestido de la Novia y el borde del río cuando entra a la Ciudad Hundida son la misma tela. Lo usan agua3d.ts (la orilla del agua que sube, `uEncaje`), suelo.ts (la ola que viene por la
// calle) y quien esculpa a la Novia. Sin láminas: todo sale de cuentas. Necesita `h12(vec2)` y nada más.
//   encaje(q, roto) -> cuánto hilo hay en ese punto (0, un hueco; 1, hilo). `q.x` corre a lo largo del borde y `q.y` hacia adentro, en celdas: 0 es la punta de las ondas, 1,3 donde ya es tul y se pierde. `roto` (0 a 1): cuánto le falta.
//   De la punta para adentro: las ondas con su picot, un ojal grande en cada onda con su flor de cinco hilos, el cordón, una fila de ojos chicos, y el tul que se abre.
export const ENCAJE_GLSL = /* glsl */ `
float encaje(vec2 q, float roto) {
  float P = .62, i = floor(q.x / P), x = (q.x / P - i - .5), y = q.y / P, hilo = 0., az = h12(vec2(i, 4.7)); y += (az - .5) * .22 * (1. - smoothstep(.0, 1.6, y));
  /* la onda: medio círculo hacia afuera, con su picot */ float on = length(vec2(x, max(.52 - y, 0.) * 1.02)) , borde = y < .52 ? on : abs(x) * .0; float fuera = y < .52 ? smoothstep(.50, .46, on) : 1.; if (y < .52) { hilo = max(hilo, smoothstep(.10, .04, abs(on - .43))); float w = atan(x, .52 - y); hilo = max(hilo, smoothstep(.05, .02, abs(length(vec2(fract(w * 2.55) - .5, (on - .5) * 2.6)) - .0) * .5)); fuera = max(fuera, step(abs(on - .5), .05) * step(.25, fract(w * 2.55)) * step(fract(w * 2.55), .75)); }
  /* la flor del ojal */ { vec2 c = vec2(x, y - .5); float r = length(c), w = atan(c.y, c.x) + az * 6.28; hilo = max(hilo, smoothstep(.055, .02, abs(r - .07))); hilo = max(hilo, smoothstep(.30, .12, abs(fract(w * .7958) - .5)) * step(.07, r) * step(r, .34)); hilo = max(hilo, smoothstep(.06, .02, abs(r - .34))); }
  /* el cordón y los ojos chicos */ hilo = max(hilo, smoothstep(.085, .04, abs(y - 1.0))); if (y > 1.) { vec2 c = vec2(fract(q.x / P * 2.) - .5, (y - 1.28) * 2.); hilo = max(hilo, step(y, 1.58) * smoothstep(.13, .05, abs(length(c) - .36))); hilo = max(hilo, smoothstep(.075, .03, abs(y - 1.58))); }
  /* el tul */ if (y > 1.58) { vec2 g = vec2(q.x * 4.2 + q.y * 4.2, q.x * 4.2 - q.y * 4.2), f = abs(fract(g) - .5); hilo = max(hilo, smoothstep(.34, .46, max(f.x, f.y)) * .8); }
  /* lo que le falta: se abre de adentro para afuera */ vec2 h = floor(q * vec2(2.3, 2.9)); float fa = h12(h + 31.); return hilo * fuera * step(roto * .9 + smoothstep(1.2, 3.4, y) * .75, fa * .96 + .04);
}
`;
