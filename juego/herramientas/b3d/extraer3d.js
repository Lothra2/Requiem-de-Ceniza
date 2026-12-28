// Del pintor del B al mundo en 3D (28 dic 2026, el acto 1 en three.js, ver src/mundo3d/FORMATO.md). El cuerpo que `pintar_b.html` arma y mueve para
// hacer el pixel art de los héroes sale de acá como modelo vivo: una malla con piel, su esqueleto, las cadenas de lo que cuelga y los movimientos ya
// resueltos (la receta entera: mezcla de clips, porte, pies clavados, brazos por IK y el arma en la mano), en el formato `.c3d` del mundo.
// Sirve para cualquier clase y equipo: arma lo que diga `def` y no sabe de quién es. Se carga en la página del pintor (`__extraer3d(def, op)`) y no cambia
// cómo pinta. Los pasos: el cuerpo en reposo hecho sopa de triángulos (con de qué hueso es cada punto), las cadenas donde corren las cuerdas de `tramar`,
// los clips cuadro por cuadro con la tela andando, la malla (lo que nunca se ve se va, se aligera y se pinta: albedo, materia, oclusión) y el archivo.
//
// op: { id, metros (alto parado), clips: [ver `clip` abajo], simplifica (MeshoptSimplifier o de dónde traerlo), tris: [de jugar, liviano], cabeza (escala de la cabeza de la receta),
//       huesos (tope), valores ({ material: { k: altura en su rampa, c: cuánto se abren los tonos, s: cuánto color } }), espejo (el cuerpo dado vuelta, como sale en el dibujo del juego de siempre), testigos: [[clip, cuadro]...] (pruebas) }
// clip: { n, rc (receta del pintor), dur, cuadros (sin contar el que cierra), bucle, ev, zancada (celdas por ciclo), vel (metros por segundo hacia adelante: el aire en la tela), f0, f1 (tramo de la receta, por
//         omisión toda), ola (vueltas del aleteo por ciclo), golpe: { rumbo, grados } (lo que empuja un golpe), curva (cómo corre el tiempo de la receta), cae: { u, rumbo } (suelta la vara), guion (la pose de cada segundo, ver `ponGuion`),
//         antes (segundos que la tela viene andando antes de empezar) }
const TAU = Math.PI * 2, lim = (x, a, b) => (x < a ? a : x > b ? b : x), suave = (x) => { x = lim(x, 0, 1); return x * x * (3 - 2 * x); };

// ------------------------------------------------------------------ cuentas: cuaterniones [x, y, z, w] en arreglos
const qMul = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
const qInv = (q) => [-q[0], -q[1], -q[2], q[3]];
const qGira = (q, v) => { const [x, y, z, w] = q, tx = 2 * (y * v[2] - z * v[1]), ty = 2 * (z * v[0] - x * v[2]), tz = 2 * (x * v[1] - y * v[0]); return [v[0] + w * tx + y * tz - z * ty, v[1] + w * ty + z * tx - x * tz, v[2] + w * tz + x * ty - y * tx]; };
const qNor = (q) => { const l = Math.hypot(...q) || 1; return [q[0] / l, q[1] / l, q[2] / l, q[3] / l]; };
const qMez = (a, b, k) => { const s = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0 ? -1 : 1; return qNor([a[0] + (s * b[0] - a[0]) * k, a[1] + (s * b[1] - a[1]) * k, a[2] + (s * b[2] - a[2]) * k, a[3] + (s * b[3] - a[3]) * k]); };
const res = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], sum = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], por = (a, k) => [a[0] * k, a[1] * k, a[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], largoV = (a) => Math.hypot(a[0], a[1], a[2]), uni = (a) => { const l = largoV(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
/** El giro que lleva los ejes del mundo a x, y, z (ortogonales, de largo 1). */
const qBase = (x, y, z) => { const t = x[0] + y[1] + z[2]; let q; if (t > 0) { const s = 0.5 / Math.sqrt(t + 1); q = [(y[2] - z[1]) * s, (z[0] - x[2]) * s, (x[1] - y[0]) * s, 0.25 / s]; } else if (x[0] > y[1] && x[0] > z[2]) { const s = 2 * Math.sqrt(1 + x[0] - y[1] - z[2]); q = [0.25 * s, (y[0] + x[1]) / s, (z[0] + x[2]) / s, (y[2] - z[1]) / s]; } else if (y[1] > z[2]) { const s = 2 * Math.sqrt(1 + y[1] - x[0] - z[2]); q = [(y[0] + x[1]) / s, 0.25 * s, (z[1] + y[2]) / s, (z[0] - x[2]) / s]; } else { const s = 2 * Math.sqrt(1 + z[2] - x[0] - y[1]); q = [(z[0] + x[2]) / s, (z[1] + y[2]) / s, 0.25 * s, (x[1] - y[0]) / s]; } return qNor(q); };
/** El marco de un tramo de tela: el eje Y a lo largo, el X a lo ancho (hacia la columna de al lado) y el Z hacia afuera. */
const marco = (y, x) => { y = uni(y); let u = res(x, por(y, dot(x, y))); if (largoV(u) < 1e-5) u = Math.abs(y[0]) < 0.8 ? [1, 0, 0] : [0, 0, 1]; u = uni(res(u, por(y, dot(u, y)))); return qBase(u, y, cruz(u, y)); };
/** El giro y el sitio de una matriz (por columnas), sin su tamaño. */
const deMat = (e) => { const a = Math.hypot(e[0], e[1], e[2]) || 1, b = Math.hypot(e[4], e[5], e[6]) || 1, c = Math.hypot(e[8], e[9], e[10]) || 1; return { q: qBase([e[0] / a, e[1] / a, e[2] / a], [e[4] / b, e[5] / b, e[6] / b], [e[8] / c, e[9] / c, e[10] / c]), p: [e[12], e[13], e[14]] }; };

// ------------------------------------------------------------------ el esqueleto que queda
const MEDIO = ['pelvis', 'spine_01', 'spine_02', 'spine_03', 'neck_01', 'Head'], LADO = ['clavicle', 'upperarm', 'lowerarm', 'hand', 'thumb_01', 'middle_01', 'middle_02', 'thigh', 'calf', 'foot', 'ball'];
/** A cuál de los que quedan va cada hueso del maniquí (los cuatro dedos largos van juntos: a la escala del juego un dedo mide un punto). */
function mapaHuesos(H) {
  const quedan = [...MEDIO, ...['l', 'r'].flatMap((s) => LADO.map((n) => n + '_' + s))].filter((n) => H.hueso[n]), S = new Set(quedan), de = {};
  for (const [n, b] of Object.entries(H.hueso)) { let m; if (S.has(n)) de[n] = n; else if ((m = /^(index|middle|ring|pinky)_0(\d).*_([lr])$/.exec(n)) && S.has('middle_01_' + m[3])) de[n] = (m[2] === '1' ? 'middle_01_' : 'middle_02_') + m[3]; else if ((m = /^thumb_.*_([lr])$/.exec(n)) && S.has('thumb_01_' + m[1])) de[n] = 'thumb_01_' + m[1]; else { let q = b.parent; while (q && !(q.isBone && S.has(q.name))) q = q.parent; de[n] = q ? q.name : 'pelvis'; } }
  const padre = {}; for (const n of quedan) { let q = H.hueso[n].parent; while (q && !(q.isBone && S.has(q.name))) q = q.parent; padre[n] = q ? q.name : null; }
  // (de arriba abajo: nadie antes que su padre)
  const orden = []; const pon = (n) => { orden.push(n); for (const h of quedan) if (padre[h] === n) pon(h); }; for (const n of quedan) if (!padre[n]) pon(n); return { orden, padre, de };
}
const LADO_DE = (n) => (/_l$/.test(n) ? 'l' : /_r$/.test(n) ? 'r' : '');
/** La parte del cuerpo de cada hueso (los números de FORMATO.md). */
function parteDe(n) { const s = LADO_DE(n) === 'l' ? 0 : 2; if (/^(Head|neck)/.test(n)) return 1; if (/^upperarm/.test(n)) return 2 + s; if (/^(lowerarm|hand|thumb|middle|escudo|antorcha)/.test(n)) return 3 + s; if (/^thigh/.test(n)) return 6 + s; if (/^(calf|foot|ball)/.test(n)) return 7 + s; if (/^(arma|luz_vara)/.test(n)) return 11; if (/^pelo_/.test(n)) return 1; if (/^tela_/.test(n)) return 10; return 0; }

// ------------------------------------------------------------------ la sopa: cada malla del cuerpo, punto por punto
function sopa(X) {
  const { H, THREE } = X, mallas = [], movil = new Map(X.moviles.map(([n, g]) => [g, n])), heridas = new Set(H.sangre?.heridas || []);
  H.raiz.traverse((o) => { if (!o.isMesh || heridas.has(o) || !o.geometry?.attributes.color) return; for (let q = o; q; q = q.parent) if (!q.visible) return;
    let h = null, mov = null; for (let q = o.parent; q && q !== H.raiz; q = q.parent) { if (movil.has(q)) mov = movil.get(q); if (q.isBone) { h = q.name; break; } } mallas.push({ o, hueso: mov || h || 'pelvis', mov, piel: !!o.isSkinnedMesh }); });
  const cl = { falda: 1, capa: 2, manto: 3, pelo: 4 }, deTela = new Map(); for (const g of H.trama?.gr || []) for (const m of g.ms) deTela.set(m, cl[g.tipo]);
  let n = 0; for (const m of mallas) n += m.o.geometry.index ? m.o.geometry.index.count : m.o.geometry.attributes.position.count;
  // un punto por sitio dentro de cada malla; el color va por esquina
  const loc = [], mi = [], si = [], sw = [], nI = [], nW = [], tri = new Int32Array(n), eM = new Uint8Array(n), eT = new Float32Array(n), eF = new Uint8Array(n), tP = new Uint16Array(n / 3); let e = 0; const suelto = [];
  mallas.forEach((m, k) => { const g = m.o.geometry, P = g.attributes.position, C = g.attributes.color, I = g.index, S = g.attributes.skinIndex, W = g.attributes.skinWeight, A = g.attributes.nI, B = g.attributes.nW, ya = new Map(), N = I ? I.count : P.count; m.tipo = deTela.get(m.o) || 0; m.de = e / 3;
    for (let q = 0; q < N; q++) { const i = I ? I.getX(q) : q, x = P.getX(i), y = P.getY(i), z = P.getZ(i), c = Math.round(x * 20000) + ',' + Math.round(y * 20000) + ',' + Math.round(z * 20000); let v = ya.get(c);
      if (v === undefined) { v = mi.length; ya.set(c, v); loc.push(x, y, z); mi.push(k); for (let r = 0; r < 4; r++) { si.push(S ? S.getComponent(i, r) : 0); sw.push(W ? W.getComponent(i, r) : r ? 0 : 1); nI.push(A ? A.getComponent(i, r) : 0); nW.push(B ? B.getComponent(i, r) : 0); } }
      tri[e] = v; eM[e] = Math.round(C.getX(i) * 255); eT[e] = C.getY(i) - 0.5; eF[e] = Math.round(C.getZ(i) * 255); tP[(e / 3) | 0] = k; e++; }
    m.hasta = e / 3; });
  void THREE; void suelto; return { mallas, n: mi.length, nt: n / 3, loc: Float32Array.from(loc), mi: Uint16Array.from(mi), si: Uint16Array.from(si), sw: Float32Array.from(sw), nI: Uint16Array.from(nI), nW: Float32Array.from(nW), tri, eM, eT, eF, tP };
}
/** Las matrices que llevan cada punto de la sopa a su sitio en la pose de ahora. */
function matrices(X) {
  const S = X.S, M4 = X.THREE.Matrix4, R = []; const t = X._t ||= new M4();
  for (const m of S.mallas) { const o = m.o; if (!m.piel) { R.push([Float64Array.from(o.matrixWorld.elements)]); continue; } const L = m.K ||= o.skeleton.bones.map(() => new Float64Array(16)), usa = m.usa ||= (() => { const u = new Set(), k = S.mallas.indexOf(m); for (let i = 0; i < S.n; i++) if (S.mi[i] === k) for (let q = 0; q < 4; q++) if (S.sw[i * 4 + q] > 0) u.add(S.si[i * 4 + q]); return [...u]; })();
    for (const b of usa) { t.multiplyMatrices(o.skeleton.bones[b].matrixWorld, o.skeleton.boneInverses[b]).multiply(o.bindMatrix); L[b].set(t.elements); } R.push(L); }
  return R;
}
/** Dónde está cada punto de la lista (o todos) en la pose de ahora, en metros del maniquí con el piso en 0 (la raíz va agrandada `esc` veces). */
function sitios(X, M, lista, esc, tela, sal) {
  const S = X.S, N = lista ? lista.length : S.n, o = sal || new Float32Array(N * 3), D = X.D.DESP, ie = 1 / esc;
  for (let j = 0; j < N; j++) { const i = lista ? lista[j] : j, a = i * 3, x = S.loc[a], y = S.loc[a + 1], z = S.loc[a + 2], L = M[S.mi[i]]; let X0 = 0, Y0 = 0, Z0 = 0;
    if (L.length === 1) { const e = L[0]; X0 = e[0] * x + e[4] * y + e[8] * z + e[12]; Y0 = e[1] * x + e[5] * y + e[9] * z + e[13]; Z0 = e[2] * x + e[6] * y + e[10] * z + e[14]; }
    else for (let q = 0; q < 4; q++) { const w = S.sw[i * 4 + q]; if (w <= 0) continue; const e = L[S.si[i * 4 + q]]; X0 += w * (e[0] * x + e[4] * y + e[8] * z + e[12]); Y0 += w * (e[1] * x + e[5] * y + e[9] * z + e[13]); Z0 += w * (e[2] * x + e[6] * y + e[10] * z + e[14]); }
    if (tela) for (let q = 0; q < 4; q++) { const w = S.nW[i * 4 + q]; if (w > 0) { const k = S.nI[i * 4 + q] * 4; X0 += D[k] * w; Y0 += D[k + 1] * w; Z0 += D[k + 2] * w; } }
    o[j * 3] = X0 * ie; o[j * 3 + 1] = Y0 * ie; o[j * 3 + 2] = Z0 * ie; }
  return o;
}

// ------------------------------------------------------------------ lo que cuelga: las cadenas, donde corren las cuerdas de `tramar`
const LETRA = 'abcdefghijklmnop';
/** Un nudo de cadena: qué puntos de la prenda lo rodean y cuánto pesa cada uno (el mismo promedio da su sitio en cualquier pose). */
function nudo(X, V, cerca, tope = 16) {
  let L = []; for (const i of V) { const w = cerca(i); if (w > 1e-3) L.push([i, w]); } if (L.length > tope) { const paso = L.length / tope, M = []; for (let k = 0; k < tope; k++) { const a = Math.floor(k * paso), b = Math.floor((k + 1) * paso); let w = 0; for (let q = a; q < b; q++) w += L[q][1]; M.push([L[(a + b) >> 1][0], w]); } L = M; }
  let s = 0; const p = [0, 0, 0]; for (const [, w] of L) s += w; for (const e of L) { e[1] /= s; for (let q = 0; q < 3; q++) p[q] += X.P0[e[0] * 3 + q] * e[1]; } return L.length ? { p, i: L.map((e) => e[0]), w: L.map((e) => e[1]) } : null;
}
/**
 * Una prenda que rodea el cuerpo (falda, capa, manto): `nC` columnas alrededor y `nF` huesos hacia abajo. `V` son sus puntos, `libre(i)` cuánto cuelga cada uno (0 cosido).
 * Cada punto queda entre dos columnas y dos huesos; arriba se funde con lo que lo llevaba en el maniquí.
 */
function prenda(X, V, nombre, padre, nC, nF, libre) {
  const P = X.P0, y = (i) => P[i * 3 + 1]; let cx = 0, cz = 0, mx = 0, mz = 0; for (const i of V) { cx += P[i * 3]; cz += P[i * 3 + 2]; } cx /= V.length; cz /= V.length; for (const i of V) { mx = Math.max(mx, Math.abs(P[i * 3] - cx)); mz = Math.max(mz, Math.abs(P[i * 3 + 2] - cz)); } cx = 0;
  const ang = new Map(), A = (i) => ang.get(i); for (const i of V) ang.set(i, Math.atan2((P[i * 3] - cx) / mx, (P[i * 3 + 2] - cz) / mz));
  // ¿da toda la vuelta o se abre? el hueco más ancho sin tela (mirado en la mitad de abajo)
  const ys = V.map(y).sort((a, b) => a - b), yAb = ys[Math.floor(ys.length * 0.02)], yLi = Math.max(...V.filter((i) => libre(i) >= 0.5).map(y)), oc = new Uint8Array(72); for (const i of V) if (y(i) < (yAb + yLi) / 2) oc[Math.floor(((A(i) + TAU) % TAU) / TAU * 72) % 72] = 1;
  let mejor = [0, 0]; for (let a = 0; a < 72; a++) if (!oc[a]) { let n = 0; while (n < 72 && !oc[(a + n) % 72]) n++; if (n > mejor[1]) mejor = [a, n]; } const abierta = mejor[1] >= 5, a0 = abierta ? (mejor[0] + mejor[1]) / 72 * TAU : 0, vuelta = abierta ? TAU * (1 - mejor[1] / 72) : TAU, dA = vuelta / nC;
  const col = (i) => { let a = A(i) - a0; a = ((a % TAU) + TAU) % TAU; if (!abierta) return a / dA; if (a > vuelta + (TAU - vuelta) / 2) a -= TAU; return a / dA - 0.5; }; // (abierta: las columnas en el medio de su tajada)
  const cuelga = X.cae[nombre] ?? 0.05, yT = yLi - cuelga, dif = (f, c) => { let d = f - c; if (!abierta) { d = ((d % nC) + nC) % nC; if (d > nC / 2) d -= nC; } return Math.abs(d); };
  const C = []; for (let c = 0; c < nC; c++) { const Vc = V.filter((i) => dif(col(i), c) < 0.62), bajos = Vc.map(y).sort((a, b) => a - b), yB = bajos.length ? bajos[Math.floor(bajos.length * 0.06)] : yAb, dh = (yT - yB) / nF, J = [];
    for (let r = 0; r <= nF; r++) { const yr = yT - dh * r; J.push(nudo(X, Vc, (i) => Math.max(0, 1 - Math.abs(y(i) - yr) / (dh * (r === nF ? 0.45 : 0.5))) * Math.max(0, 1 - dif(col(i), c) / 0.62)) || nudo(X, V, (i) => Math.exp(-(((y(i) - yr) / dh) ** 2) * 4 - (dif(col(i), c) ** 2) * 3))); }
    C.push({ n: nombre + '_' + LETRA[c], padre, J, dh, yT, yB, ang: ((a0 + (abierta ? (c + 0.5) * dA : c * dA) + Math.PI) % TAU) - Math.PI }); }
  C.forEach((k, c) => { k.vec = abierta ? [Math.max(0, c - 1), Math.min(nC - 1, c + 1)] : [(c - 1 + nC) % nC, (c + 1) % nC]; k.vec = nC > 1 ? k.vec.map((q) => C[q]) : null; }); const base = X.cadenas.length; X.cadenas.push(...C);
  for (const i of V) { const f = col(i), c0 = Math.floor(f), ka = f - c0, cs = abierta ? [[lim(c0, 0, nC - 1), 1 - ka], [lim(c0 + 1, 0, nC - 1), ka]] : [[((c0 % nC) + nC) % nC, 1 - ka], [(((c0 + 1) % nC) + nC) % nC, ka]]; let suelta = 0; const L = [];
    for (const [c, w] of cs) { if (w < 1e-4) continue; const k = C[c], u = libre(i) * suave((k.yT + 0.05 - y(i)) / 0.12), g = (k.yT - y(i)) / k.dh - 0.5, r0 = Math.floor(g), kr = suave(g - r0); suelta += u * w; L.push([base + c, lim(r0, 0, nF - 1), w * u * (1 - kr)], [base + c, lim(r0 + 1, 0, nF - 1), w * u * kr]); } X.atado.set(i, { L, fijo: 1 - suelta }); }
}
/** Un mechón, una barba, una manga: una sola cadena que cuelga. */
function mecha(X, V, nombre, padre, nF, libre, hacia) {
  const P = X.P0, y = (i) => (hacia ? -(P[i * 3] * hacia[0] + P[i * 3 + 1] * hacia[1] + P[i * 3 + 2] * hacia[2]) : P[i * 3 + 1]), sueltos = V.filter((i) => libre(i) > 0.05); if (sueltos.length < 6) return false;
  const ys = sueltos.map(y).sort((a, b) => a - b), yB = ys[Math.floor(ys.length * 0.03)], yT = ys[ys.length - 1] - (X.cae[nombre] ?? 0.02), dh = (yT - yB) / nF; if (dh < 0.015) return false; const J = []; for (let r = 0; r <= nF; r++) { const yr = yT - dh * r, q = nudo(X, V, (i) => Math.max(0, 1 - Math.abs(y(i) - yr) / (dh * 0.55))); if (!q) return false; J.push(q); }
  const k = { n: nombre, padre, J, dh, yT, yB, ang: 0, vec: null }, b = X.cadenas.length; X.cadenas.push(k);
  for (const i of V) { const u = libre(i) * suave((yT + 0.03 - y(i)) / 0.07), g = (yT - y(i)) / dh - 0.5, r0 = Math.floor(g), kr = suave(g - r0); X.atado.set(i, { L: [[b, lim(r0, 0, nF - 1), u * (1 - kr)], [b, lim(r0 + 1, 0, nF - 1), u * kr]], fijo: 1 - u }); } return true;
}
/** De qué hueso cuelga un mechón: el que lleva la mayor parte de lo que se mueve (la cola de la espalda no sigue a la cabeza). */
function quienLleva(X, V, libre) { const c = new Map(); for (const i of V) { const h = X.map.de[X.S.mallas[X.S.mi[i]].hueso] ?? 'Head', w = libre(i); if (w > 0) c.set(h, (c.get(h) || 0) + w); } return [...c].sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'Head'; }
/** Qué cuelga en este cuerpo y con cuántos huesos, dentro del tope. */
function cadenas(X) {
  const S = X.S, libre = (i) => Math.min(1, S.nW[i * 4] + S.nW[i * 4 + 1] + S.nW[i * 4 + 2] + S.nW[i * 4 + 3]), de = (t) => { const L = []; for (let i = 0; i < S.n; i++) if (S.mallas[S.mi[i]].tipo === t) L.push(i); return L; }, uno = () => 1;
  X.cadenas = []; X.atado = new Map(); X.cae = { tela_falda: 0.07, tela_capa: 0.1, tela_manto: 0.02, ...(X.op.cae || {}) }; const falda = de(1), capa = de(2), manto = de(3), pelo = de(4), P = X.P0;
  // el pelo se reparte por de dónde cuelga: la melena o la cola de atrás, los lados de la cara, la barba
  const mechas = { atras: [], lado_l: [], lado_r: [], barba: [] }; for (const i of pelo) { const m = S.mallas[S.mi[i]], c = m.centro ||= (() => { const k = S.mi[i]; let a = 0, b = 0, n = 0, yb = 9; for (const q of pelo) if (S.mi[q] === k) { if (P[q * 3 + 1] < yb) yb = P[q * 3 + 1]; } for (const q of pelo) if (S.mi[q] === k && P[q * 3 + 1] < yb + 0.12) { a += P[q * 3]; b += P[q * 3 + 2]; n++; } const an = Math.atan2(a / n, b / n + 0.02); return /spine/.test(m.hueso) || Math.abs(an) > 2.45 ? 'atras' : Math.abs(an) < 0.8 ? 'barba' : an > 0 ? 'lado_l' : 'lado_r'; })(); mechas[c].push(i); }
  const mangas = {}; for (let i = 0; i < S.n; i++) { const s = S.mallas[S.mi[i]].o.userData.manga; if (s) (mangas[s] ||= []).push(i); }
  // cuántos huesos: lo que cabe
  const alto = (V) => { let a = 9, b = -9; for (const i of V) if (libre(i) > 0.4 || V === falda) { a = Math.min(a, P[i * 3 + 1]); b = Math.max(b, P[i * 3 + 1]); } return b - a; }, plan = { falda: falda.length ? (alto(falda) > 0.5 ? [8, 3] : alto(falda) > 0.3 ? [7, 2] : [6, 2]) : [0, 0], capa: capa.length ? [4, alto(capa) > 0.7 ? 4 : 3] : [0, 0], manto: manto.length ? [5, 2] : [0, 0], manga: Object.keys(mangas).length ? [Object.keys(mangas).length, 2] : [0, 0] };
  for (const k in mechas) plan[k] = mechas[k].length ? [1, lim(Math.round(alto(mechas[k]) / 0.13), 2, k === 'atras' ? 4 : 2)] : [0, 0]; Object.assign(plan, X.op.cadenas || {});
  const total = () => Object.values(plan).reduce((s, [a, b]) => s + a * b, 0), hay = X.tope - X.fijos; const baja = [['falda', 0, 7], ['manto', 0, 4], ['capa', 1, 3], ['falda', 0, 6], ['atras', 1, 2], ['falda', 1, 2], ['falda', 0, 5], ['capa', 0, 3], ['manga', 0, 0]]; for (const [k, q, v] of baja) if (total() > hay && plan[k][q] > v) plan[k][q] = v;
  X.plan = plan; if (plan.falda[0]) prenda(X, falda, 'tela_falda', 'pelvis', ...plan.falda, uno); if (plan.capa[0]) prenda(X, capa, 'tela_capa', 'spine_03', ...plan.capa, uno); if (plan.manto[0]) prenda(X, manto, 'tela_manto', 'spine_03', ...plan.manto, libre);
  for (const [k, n] of [['atras', 'pelo_cola'], ['lado_l', 'pelo_lado_l'], ['lado_r', 'pelo_lado_r'], ['barba', 'pelo_barba']]) if (plan[k][0]) mecha(X, mechas[k], n, quienLleva(X, mechas[k], libre), plan[k][1], libre);
  // la manga: de medio antebrazo a la boca, lo que cae por debajo (en la pose de armado, hacia abajo)
  if (plan.manga[0]) for (const s in mangas) { const E = X.R0['lowerarm_' + s].p, W = X.R0['hand_' + s].p, eje = uni(res(W, E)), lar = largoV(res(W, E)); mecha(X, mangas[s], 'tela_manga_' + s, 'lowerarm_' + s, plan.manga[1], (i) => { const p = [P[i * 3] - E[0], P[i * 3 + 1] - E[1], P[i * 3 + 2] - E[2]], q = dot(p, eje) / lar; return suave((q - 0.25) / 0.45) * suave((-p[1] + 0.015) / 0.06); }, uni([eje[0] * 0.55, -1, eje[2] * 0.55])); }
}

// ------------------------------------------------------------------ los movimientos: la receta entera, cuadro por cuadro, con la tela andando
/** La pierna hacia un tobillo (el muslo y la pantorrilla; la rodilla hacia donde iba), para dejar los pies en su sitio cuando el cuerpo se va con un golpe. */
function pierna(X, s, T, qPie) {
  const { H, D, THREE } = X, V = () => new THREE.Vector3(), up = H.hueso['thigh_' + s], lo = H.hueso['calf_' + s], fo = H.hueso['foot_' + s], al = () => H.raiz.updateMatrixWorld(true), hacia = (b, de, a) => { const q = new THREE.Quaternion().setFromUnitVectors(de.normalize(), a.normalize()), e = new THREE.Vector3(q.x, q.y, q.z), l = e.length(); if (l > 1e-7) D.girarMundo(b, e.divideScalar(l), 2 * Math.atan2(l, q.w)); }; al();
  const h = up.getWorldPosition(V()), k = lo.getWorldPosition(V()), w = fo.getWorldPosition(V()), a = h.distanceTo(k), b = k.distanceTo(w), dv = T.clone().sub(h), d = lim(dv.length(), Math.abs(a - b) + 1e-3, (a + b) * 0.998), n = dv.normalize(), ca = lim((a * a + d * d - b * b) / (2 * a * d), -1, 1), po = k.clone().sub(h); po.addScaledVector(n, -po.dot(n)); if (po.lengthSq() < 1e-6) po.set(0, 0, 1); po.normalize();
  const k2 = h.clone().addScaledVector(n, a * ca).addScaledVector(po, a * Math.sqrt(1 - ca * ca)); hacia(up, k.clone().sub(h), k2.clone().sub(h)); al(); const k3 = lo.getWorldPosition(V()); hacia(lo, fo.getWorldPosition(V()).sub(k3), h.clone().addScaledVector(n, d).sub(k3)); al(); fo.quaternion.copy(lo.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(qPie)); al();
}
/**
 * La vara que se suelta al morir: en el dibujo gira en la mano y termina cruzándole la cabeza. Un asta larga que nadie sostiene se queda parada un instante sobre su pie y cae como un árbol, hacia su costado
 * y adelante (el cuerpo cae para atrás), rebota apenas y queda. `cae`: { u (cuándo la suelta), rumbo (grados desde el frente hacia su derecha) }.
 */
function varaCae(X, c, u) {
  const { H, D, THREE } = X, g = H.arma.grupo, A = H.arma, V = (x, y, z) => new THREE.Vector3(x, y, z), piso = () => (H.bajada || 0) - D.piernasAlza(); g.updateMatrixWorld(true); const K = c.cae; if (u < K.u) { K.v = null; return; } const es = g.getWorldScale(V()).y;
  if (!K.v) { const dt = 1 / 240, L = (A.largo - pieDe(X)) * es, d = V(0, 1, 0).applyQuaternion(g.getWorldQuaternion(new THREE.Quaternion())).normalize(), pie = V(0, pieDe(X), 0).applyMatrix4(g.matrixWorld), caja = new THREE.Box3().setFromObject(g); void caja; let th = Math.max(0.1, Math.acos(lim(d.y, -1, 1))), w = 0.55, R = K.gordo ?? 0.085; const fin = Math.PI / 2 - Math.asin(lim((R - 0.02) / L, 0, 0.5)), L0 = [th]; for (let i = 0; i < 1200; i++) { w += (1.5 * 9.8 / L) * Math.sin(th) * dt; th += w * dt; if (th > fin) { th = fin; w = -w * 0.22; if (Math.abs(w) < 0.12) w = 0; } L0.push(th); } K.v = { L0, dt, pie, az0: Math.atan2(d.x, d.z), y0: pie.y - piso(), q0: g.getWorldQuaternion(new THREE.Quaternion()), p0: g.getWorldPosition(V()) }; }
  const v = K.v, t = (u - K.u) * c.dur, th = v.L0[Math.min(v.L0.length - 1, Math.round(t / v.dt))], az1 = -K.rumbo * Math.PI / 180, da = ((az1 - v.az0 + Math.PI * 3) % (Math.PI * 2)) - Math.PI, az = v.az0 + da * suave(t / 0.45), dir = V(Math.sin(th) * Math.sin(az), Math.cos(th), Math.sin(th) * Math.cos(az)), r = 0.02 * suave((th - 0.9) / 0.6);
  // (el pie baja al piso si estaba en el aire y resbala un poco; el giro propio de la vara no cambia)
  const pie = V(v.pie.x - Math.sin(az) * 0.12 * suave(t / 0.6), piso() + Math.max(0, v.y0 - 4.9 * t * t) + r, v.pie.z - Math.cos(az) * 0.12 * suave(t / 0.6)), d0 = V(0, 1, 0).applyQuaternion(v.q0), q = new THREE.Quaternion().setFromUnitVectors(d0, dir).multiply(v.q0), p = pie.clone().addScaledVector(dir, -pieDe(X) * es), M = new THREE.Matrix4().compose(p, q, V(es, es, es)); M.premultiply(g.parent.matrixWorld.clone().invert()); M.decompose(g.position, g.quaternion, g.scale); g.updateMatrixWorld(true);
}
/** El cuerpo en un momento del clip (0 a 1), como lo pinta el juego: la receta, el golpe que lo empuja y el tamaño del héroe. Deja la raíz mirando a +Z. */
function posa(X, c, u) {
  if (c.guion) return ponGuion(X, c, u);
  const { D, H, THREE } = X, rc = c.rc, N = X.nRc(rc), f0 = c.f0 ?? 0, f1 = c.f1 ?? (c.bucle ? N : N - 1), f = f0 + (f1 - f0) * (c.curva ? c.curva(u) : u); H.raiz.rotation.set(0, 0, 0); H.raiz.quaternion.identity(); const pd = D.posarEn(rc, f, 0), G = c.golpe; if (c.cae && H.arma?.asta) varaCae(X, c, u);
  if (!G) { D.pararCuerpo(pd, 0, '', 0); return; }
  // el golpe: el cuerpo se va hacia donde lo empujan, parado en sus pies (las mismas cuentas de heroe_vuelo.ts)
  const k = G.curva(u) * G.grados, r = Math.PI / 180, ad = Math.cos(G.rumbo), de = Math.sin(G.rumbo), inc = ad * k, ba = de * k, pe = -Math.abs(ad) * k * 0.4 * (G.pecho ?? 1), gm = D.girarMundo, v = (x, y, z) => new THREE.Vector3(x, y, z), pies = {};
  gm(H.hueso.spine_02, v(1, 0, 0), pe * 0.55 * r); gm(H.hueso.spine_03, v(1, 0, 0), pe * 0.45 * r); gm(H.hueso.Head, v(1, 0, 0), -pe * 0.5 * r); gm(H.hueso.spine_02, v(0, 0, 1), -ba * 0.3 * r); gm(H.hueso.Head, v(0, 0, 1), -ba * 0.45 * r);
  D.pararCuerpo(pd, 0, '', 0); for (const s of ['l', 'r']) pies[s] = { p: H.hueso['foot_' + s].getWorldPosition(v()), q: H.hueso['foot_' + s].getWorldQuaternion(new THREE.Quaternion()) };
  H.raiz.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(v(0, 0, 1), ba * r)).multiply(new THREE.Quaternion().setFromAxisAngle(v(1, 0, 0), inc * r)); H.raiz.updateMatrixWorld(true); for (const s of ['l', 'r']) pierna(X, s, pies[s].p, pies[s].q);
}
/** Dónde termina de verdad el asta por abajo (a lo largo de ella, desde el puño): lo que dice `arma.base` se queda corto. */
function pieDe(X) { const { H, THREE } = X, A = H.arma; if (A.pieY !== undefined) return A.pieY; const g = A.grupo, v = new THREE.Vector3(), M = new THREE.Matrix4(); g.updateMatrixWorld(true); const I = g.matrixWorld.clone().invert(); let y = 0; g.traverse((o) => { const P = o.isMesh && o.geometry?.attributes.position; if (!P) return; M.multiplyMatrices(I, o.matrixWorld); for (let i = 0; i < P.count; i++) y = Math.min(y, v.fromBufferAttribute(P, i).applyMatrix4(M).y); }); return (A.pieY = y); }
/** El brazo `s` a un punto del mundo por dos huesos: el codo hacia `codo`, la mano girada como venía. `w` mezcla con donde estaba. */
function brazoA(X, s, T, codo, w = 1) {
  if (w <= 0) return; const { H, D, THREE } = X, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion(), al = () => H.raiz.updateMatrixWorld(true), h = (n) => H.hueso[n]; al(); const up = h('upperarm_' + s), lo = h('lowerarm_' + s), ha = h('hand_' + s), a0 = up.getWorldPosition(V()), k0 = lo.getWorldPosition(V()), w0 = ha.getWorldPosition(V()), qh = ha.getWorldQuaternion(Q()), t = w0.clone().lerp(T, w), a = a0.distanceTo(k0), b = k0.distanceTo(w0), dv = t.clone().sub(a0), d = lim(dv.length(), Math.abs(a - b) + 1e-3 * a, (a + b) * 0.995), n = dv.normalize(), ca = lim((a * a + d * d - b * b) / (2 * a * d), -1, 1), cur = k0.clone().sub(a0), po = cur.clone().addScaledVector(n, -cur.dot(n)).normalize().multiplyScalar(1 - w).addScaledVector(V(...codo).normalize(), w); po.addScaledVector(n, -po.dot(n)); if (po.lengthSq() < 1e-6) po.set(0, -1, 0); po.normalize(); const k2 = a0.clone().addScaledVector(n, a * ca).addScaledVector(po, a * Math.sqrt(1 - ca * ca)), gira = (b2, de, ha2) => { const q = Q().setFromUnitVectors(de.normalize(), ha2.normalize()), e = V(q.x, q.y, q.z), l = e.length(); if (l > 1e-7) D.girarMundo(b2, e.divideScalar(l), 2 * Math.atan2(l, q.w)); };
  gira(up, cur.clone(), k2.clone().sub(a0)); al(); const k3 = lo.getWorldPosition(V()); gira(lo, ha.getWorldPosition(V()).sub(k3), a0.clone().addScaledVector(n, d).sub(k3)); al(); ha.quaternion.copy(lo.getWorldQuaternion(Q()).invert().multiply(qh)); al();
}
/** La mano `s` con la palma hacia `hacia` y los dedos hacia `dedos` (vectores del mundo). */
function palmaA(X, s, hacia, dedos, w = 1) {
  if (w <= 0) return; const { H, THREE } = X, Q = () => new THREE.Quaternion(); H.raiz.updateMatrixWorld(true); const ha = H.hueso['hand_' + s], sg = Math.sign(H.hueso['thumb_01_' + s].position.x) || 1, y = dedos.clone().normalize(), n = hacia.clone(); n.addScaledVector(y, -n.dot(y)).normalize(); const x = n.multiplyScalar(sg), z = x.clone().cross(y), q = Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)), qw = ha.getWorldQuaternion(Q()).slerp(q, w); ha.quaternion.copy(ha.parent.getWorldQuaternion(Q()).invert().multiply(qw)); H.raiz.updateMatrixWorld(true);
}
/**
 * La vara llevada a otro lado con el puño de verdad alrededor del asta: el pie en `F` (punto del mundo), el asta hacia `d`, la mano a `puno` metros del pie (el asta corre por la mano lo que haga falta).
 * La muñeca queda derecha con el antebrazo: los dedos van hacia donde apunta el codo, y el pulgar para el lado del cristal.
 */
function llevaVara(X, F, d, puno, codo, w = 1, dedos = null) {
  const { H, THREE } = X, A = H.arma; if (!A?.grupo || w <= 0) return; const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion(), g = A.grupo, h = (n) => H.hueso[n]; H.raiz.updateMatrixWorld(true); const es = g.getWorldScale(V()).y, m = H.raiz.scale.x, ba = -pieDe(X) * es;
  const q0 = g.getWorldQuaternion(Q()), d0 = V(0, 1, 0).applyQuaternion(q0), f0 = V(0, pieDe(X), 0).applyMatrix4(g.matrixWorld), q1 = Q().setFromUnitVectors(d0, d).multiply(q0), q = q0.clone().slerp(q1, w), dir = V(0, 1, 0).applyQuaternion(q), f = f0.lerp(F, w), p = ba + (puno * m - ba) * w, G = f.clone().addScaledVector(dir, p); let y = null, n = null;
  for (let v = 0; v < 4; v++) { // (la muñeca y el codo se persiguen: tres vueltas alcanzan)
    const e = h('lowerarm_r').getWorldPosition(V()), fo = dedos ? V(...dedos) : G.clone().sub(e); fo.addScaledVector(dir, -fo.dot(dir)).normalize(); y = fo; n = dir.clone().cross(y).normalize(); // (con la vara parada y los dedos al frente, la palma mira a su izquierda)
    brazoA(X, 'r', G.clone().addScaledVector(y, -0.082 * m).addScaledVector(n, -0.026 * m), codo, v ? 1 : w); if (w < 1) break; }
  palmaA(X, 'r', n, y.clone().addScaledVector(dir, 0.18), w); const P = f.clone().addScaledVector(dir, ba), M = new THREE.Matrix4().compose(P, q, g.getWorldScale(V())); M.premultiply(g.parent.matrixWorld.clone().invert()); M.decompose(g.position, g.quaternion, g.scale); g.updateMatrixWorld(true);
}
/**
 * Un clip con guion: en vez de una receta sola, `guion(t, G)` arma la pose del segundo `t` con lo que sabe hacer el pintor y tres manos de más. `G`: `pose(rc, f)`, `mezcla(rcA, fA, rcB, fB, w)`,
 * `encima({ pecho, cabeza, cuello, mira, ladeo, ladeoCab, hombros })` en grados, `mano(s)` y `pie(s)` (dónde están, en metros del maniquí con el piso en 0), `brazo(s, [x, y, z], [codo], w)`, `vara(pie, { a, puno, codo, dedos, w })` (la vara llevada con el puño alrededor), `palma(s, hacia, dedos, w)`,
 * `abre(s, w)` (los dedos), `planta(s, { p, q })`, `corre(z)` (lo que avanza el cuerpo de verdad) y `guarda` (lo que recuerda entre cuadro y cuadro).
 */
function ponGuion(X, c, u) {
  const { D, H, THREE } = X, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion(), R = Math.PI / 180, h = (n) => H.hueso[n], gm = D.girarMundo, al = () => H.raiz.updateMatrixWorld(true); let pd = null, z = 0; H.raiz.rotation.set(0, 0, 0); H.raiz.quaternion.identity();
  const piso = () => (H.bajada || 0) - D.piernasAlza(), fuera = (v) => [v.x, v.y - piso(), v.z], cosasG = () => [...Object.values(H.hueso), ...X.moviles.map((m) => m[1])];
  const G = { guarda: (c.guarda ||= {}), THREE,
    pose(rc, f) { pd = D.posarEn(rc, f, 0); al(); }, mezcla(a, fa, b, fb, w) { if (w <= 0) return G.pose(a, fa); G.pose(b, fb); if (w >= 1) return; const L = cosasG().map((q) => [q, q.position.clone(), q.quaternion.clone(), q.scale.clone()]), ba = H.bajada; G.pose(a, fa); for (const [q, p, r, s] of L) { q.position.lerp(p, w); q.quaternion.slerp(r, w); q.scale.lerp(s, w); } H.bajada = H.bajada * (1 - w) + ba * w; al(); },
    encima(g) { if (g.pecho) { gm(h('spine_02'), V(1, 0, 0), g.pecho * 0.6 * R); gm(h('spine_03'), V(1, 0, 0), g.pecho * 0.4 * R); } if (g.ladeo) gm(h('spine_03'), V(0, 1, 0), g.ladeo * R); if (g.vaiven) { gm(h('spine_01'), V(0, 0, 1), g.vaiven * 0.5 * R); gm(h('spine_03'), V(0, 0, 1), g.vaiven * 0.5 * R); gm(h('Head'), V(0, 0, 1), -g.vaiven * 0.7 * R); } if (g.hombros) for (const s of [1, -1]) gm(h(s > 0 ? 'clavicle_l' : 'clavicle_r'), V(0, 0, 1), s * g.hombros * R); if (g.cuello) gm(h('neck_01'), V(1, 0, 0), g.cuello * R); if (g.cabeza) gm(h('Head'), V(1, 0, 0), g.cabeza * R); if (g.mira) { gm(h('neck_01'), V(0, 1, 0), g.mira * 0.4 * R); gm(h('Head'), V(0, 1, 0), g.mira * 0.6 * R); } if (g.ladeoCab) gm(h('Head'), V(0, 0, 1), g.ladeoCab * R); al(); },
    mano: (s) => fuera(h('hand_' + s).getWorldPosition(V())), pie: (s) => ({ p: fuera(h('foot_' + s).getWorldPosition(V())), q: h('foot_' + s).getWorldQuaternion(Q()) }), cabeza: () => fuera(h('Head').getWorldPosition(V())), hombro: (s) => fuera(h('upperarm_' + s).getWorldPosition(V())),
    /** el brazo a un punto, con la mano girada como venía (así lo que lleva no se tuerce) */
    brazo(s, T, codo = [s === 'l' ? 0.6 : -0.6, -1, -0.2], w = 1) { brazoA(X, s, V(T[0], T[1] + piso(), T[2]), codo, w); },
    /** la vara: el pie en `F`, el asta hacia `d` (o hacia el punto `a`), el puño a `puno` metros del pie, el codo hacia `codo` y los dedos hacia `dedos` */
    vara(F, { d, a, puno = 0.93, codo = [-0.6, -0.7, -0.5], dedos, w = 1 } = {}) { const f = V(F[0], F[1] + piso(), F[2]), dir = d ? V(...d) : V(a[0], a[1] + piso(), a[2]).sub(f); llevaVara(X, f, dir.normalize(), puno, codo, w, dedos); },
    /** hacia dónde mira la palma y hacia dónde van los dedos */
    palma(s, hacia, dedos, w = 1) { palmaA(X, s, V(...hacia), V(...dedos), w); },
    abre(s, w, curva = 0.12) { if (w <= 0) return; for (const [b, , q] of X.cero) if (new RegExp('^(index|middle|ring|pinky|thumb)_.*_' + s + '$').test(b.name)) b.quaternion.slerp(q.clone().multiply(Q().setFromAxisAngle(V(0, 0, 1), /thumb/.test(b.name) ? 0 : curva * (Math.sign(h('thumb_01_' + s).position.x) || 1))), w); al(); },
    planta(s, e) { al(); pierna(X, s, V(e.p[0], e.p[1] + piso(), e.p[2]), e.q); }, corre(q) { z = q; } };
  c.guion(u * c.dur, G); D.pararCuerpo(pd, 0, '', 0); if (z) { H.raiz.position.z += z * H.raiz.scale.x; al(); }
}
/**
 * La vara por fuera del cuerpo. En el dibujo el asta pasa por adentro de la cadera y de la falda (a 80 puntos nadie lo ve, en 3D sí). Con las poses del clip ya hechas, en cada cuadro se mira contra los muslos, las
 * piernas, el torso, la cabeza y la falda: si la línea del asta queda metida (o debajo del piso), o del otro lado de donde está la mano, se corre lo justo entre girarla en el puño y separar la mano. Lo corregido se suaviza en el tiempo
 * y se vuelve a mirar, así no salta. Si la otra mano también la agarraba, va con ella.
 */
function aparta(X, c, poses) {
  const { H, THREE } = X, A = H.arma, N = c.cuadros, dbg = X.op.varaAdentro; if (dbg || c.guion || !A?.grupo || (A.largo || 0) - pieDe(X) < 1.25) return; const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion(), g = A.grupo, h = (n) => H.hueso[n], p = (n) => h(n).getWorldPosition(V());
  const n = c.bucle ? N : N + 1, F = [], es = () => H.raiz.scale.x; for (let i = 0; i < n; i++) { ponPose(X, poses[i]); const e = es(), k = g.getWorldScale(V()).y, P = {}; for (const b of ['pelvis', 'spine_03', 'neck_01', 'Head', 'thigh_l', 'thigh_r', 'calf_l', 'calf_r', 'foot_l', 'foot_r', 'upperarm_l', 'upperarm_r', 'lowerarm_l', 'hand_l']) P[b] = p(b).divideScalar(e);
    const hem = P.calf_l.clone().add(P.calf_r).multiplyScalar(0.5).lerp(P.foot_l.clone().add(P.foot_r).multiplyScalar(0.5), 0.45), up = V(0, 1, 0).applyQuaternion(h('Head').getWorldQuaternion(Q())), G = g.getWorldPosition(V()).divideScalar(e), q = g.getWorldQuaternion(Q()), d = V(0, 1, 0).applyQuaternion(q);
    const caps = [[P.thigh_l, P.thigh_r, 0.15, 0.15], [P.pelvis, P.spine_03, 0.15, 0.17], [P.spine_03, P.neck_01, 0.16, 0.1], [P.upperarm_l, P.spine_03, 0.09, 0.12], [P.Head, P.Head.clone().addScaledVector(up, 0.2), 0.13, 0.15], [P.thigh_l, P.calf_l, 0.13, 0.09], [P.thigh_r, P.calf_r, 0.13, 0.09], [P.calf_l, P.foot_l, 0.09, 0.08], [P.calf_r, P.foot_r, 0.09, 0.08], [P.pelvis, hem, 0.17, 0.29]];
    const pl = P.hand_l.clone().add(V(0, 0.09, 0).applyQuaternion(h('hand_l').getWorldQuaternion(Q()))), sl = pl.clone().sub(G).dot(d), agarra = Math.abs(sl) < 1.2 && pl.distanceTo(G.clone().addScaledVector(d, sl)) < 0.075; F.push({ caps, G, d, a: pieDe(X) * k / e, b: (A.largo + 0.06) * k / e, h: V(), t: V(), m: 0, agarra }); }
  const HH = 0.012, TT = 0.09, gira = (v, t) => { const a = t.length(); return a < 1e-6 ? v.clone() : v.clone().applyAxisAngle(t.clone().divideScalar(a), a); };
  const busca = (f, vueltas) => { let peor = 0; for (let v = 0; v < vueltas; v++) { const d = gira(f.d, f.t), G = f.G.clone().add(f.h); let me = 0.002, mm = null, ms = 0; for (const [A0, B0, ra, rb] of f.caps) {
        // la distancia entre la línea del asta y el eje de la cápsula, medida para el lado de la mano
        const u = B0.clone().sub(A0), L = u.length(); if (L < 1e-3) continue; u.divideScalar(L); const w = G.clone().sub(A0), b = d.dot(u), D = 1 - b * b, dw = d.dot(w), uw = u.dot(w); let s0 = D > 0.02 ? (b * uw - dw) / D : -dw; s0 = lim(s0, f.a, f.b); let t0 = lim(b * s0 + uw, 0, L); s0 = lim(t0 * b - dw, f.a, f.b); const pA = G.clone().addScaledVector(d, s0), pB = A0.clone().addScaledVector(u, t0), r = ra + ((rb - ra) * t0) / L + 0.035, dif = pA.clone().sub(pB), dis = dif.length(); if (dis >= r) continue;
        let m = d.clone().cross(u); if (m.lengthSq() < 0.03) m = dif.clone(); const cG = A0.clone().addScaledVector(u, lim(uw, 0, L)), lado = G.clone().sub(cG); lado.addScaledVector(d, -lado.dot(d)); if (m.lengthSq() < 1e-8) m = lado.clone(); m.normalize(); if (m.dot(lado) < 0) m.negate(); if (Math.abs(s0) < 0.1 && lado.length() < 0.02) continue; const falta = r - dif.dot(m); if (falta > me) { me = falta; mm = m; ms = s0; } }
      for (const [s1, r] of [[f.a, 0.02], [f.b, 0.07]]) { const falta = r - (G.y + d.y * s1); if (falta > me) { me = falta; mm = V(0, 1, 0); ms = s1; } } // (ni debajo del piso)
      if (!mm) { peor = 0; break; } peor = me; const la = Math.min(me, 0.08) / (HH + TT * ms * ms); f.h.addScaledVector(mm, la * HH); f.t.addScaledVector(d.clone().cross(mm), la * TT * ms); if (f.h.length() > 0.26) f.h.setLength(0.26); if (f.t.length() > 1.1) f.t.setLength(1.1); } return peor; };
  const pesa = (i) => (c.cae ? 1 - suave((i / N - c.cae.u + 0.12) / 0.1) : 1), ks = [0.06, 0.24, 0.4, 0.24, 0.06]; let antes = 0; for (let v = 0; v < 5; v++) { for (const f of F) { const q = busca(f, 24); if (!v) antes = Math.max(antes, f.h.length() + f.t.length()); f.m = q; } const S = F.map((_, i) => { const a = V(), b = V(); ks.forEach((k, j) => { const e = F[c.bucle ? (i + j - 2 + n * 2) % n : lim(i + j - 2, 0, n - 1)]; a.addScaledVector(e.h, k); b.addScaledVector(e.t, k); }); return [a, b]; }); S.forEach(([a, b], i) => { F[i].h.copy(a); F[i].t.copy(b); }); }
  if (antes < 0.004) return; let hm = 0, tm = 0; F.forEach((f, i) => { const w = pesa(i); f.h.multiplyScalar(w); f.t.multiplyScalar(w); hm = Math.max(hm, f.h.length()); tm = Math.max(tm, f.t.length()); if (f.h.length() + f.t.length() < 0.002) return; ponPose(X, poses[i]); const e = es(), an = f.t.length(), R = an > 1e-6 ? Q().setFromAxisAngle(f.t.clone().divideScalar(an), an) : Q();
    const G0 = f.G.clone().multiplyScalar(e), G1 = f.G.clone().add(f.h).multiplyScalar(e), lleva = (x) => x.sub(G0).applyQuaternion(R).add(G1), qg = g.getWorldQuaternion(Q()).premultiply(R), sg = g.getWorldScale(V()), codoDe = (s) => { const a = p('upperarm_' + s), k = p('lowerarm_' + s), m = p('hand_' + s).sub(a).normalize(), o = k.sub(a); o.addScaledVector(m, -o.dot(m)); return o.lengthSq() < 1e-9 ? [0, -1, 0] : o.normalize().toArray(); };
    const mueve = (s, w2) => { const b = h('hand_' + s), T = lleva(p('hand_' + s)), qm = b.getWorldQuaternion(Q()); qm.slerp(qm.clone().premultiply(R), w2); brazoA(X, s, T, codoDe(s), 1); b.quaternion.copy(b.parent.getWorldQuaternion(Q()).invert().multiply(qm)); H.raiz.updateMatrixWorld(true); }; mueve('r', 0.7); if (f.agarra) mueve('l', 0.7);
    const M = new THREE.Matrix4().compose(G1, qg, sg); M.premultiply(g.parent.matrixWorld.clone().invert()); M.decompose(g.position, g.quaternion, g.scale); g.updateMatrixWorld(true); poses[i] = guardaPose(X); }); if (c.bucle) poses[N] = poses[0]; (X.inf.aparta ||= {})[c.n] = [+(hm * 100).toFixed(1), +(tm * 180 / Math.PI).toFixed(1)];
}
const cosas = (X) => X._cosas ||= [X.H.raiz, ...Object.values(X.H.hueso), ...X.moviles.map((m) => m[1])];
function guardaPose(X) { const L = cosas(X), o = new Float64Array(L.length * 10); L.forEach((b, i) => { const k = i * 10, p = b.position, q = b.quaternion, s = b.scale; o[k] = p.x; o[k + 1] = p.y; o[k + 2] = p.z; o[k + 3] = q.x; o[k + 4] = q.y; o[k + 5] = q.z; o[k + 6] = q.w; o[k + 7] = s.x; o[k + 8] = s.y; o[k + 9] = s.z; }); return o; }
function ponPose(X, o) { cosas(X).forEach((b, i) => { const k = i * 10; b.position.set(o[k], o[k + 1], o[k + 2]); b.quaternion.set(o[k + 3], o[k + 4], o[k + 5], o[k + 6]); b.scale.set(o[k + 7], o[k + 8], o[k + 9]); }); X.H.raiz.updateMatrixWorld(true); }
/** Graba un clip: por cuadro, dónde y cómo está cada hueso y cada nudo de las cadenas (metros del maniquí, el piso en 0). `fotos` son los cuadros en que hace falta la malla entera. */
function graba(X, c) {
  const { D, H } = X, N = c.cuadros, dt = c.dur / N, poses = [], G = { hu: [], mo: [], nu: [], fotos: new Map(), esc: 1 }, fis = (i, o) => ({ dt, ux: 0, uz: c.vel || 0, wx: 0, wz: 0, ola: (c.ola ?? 0) * (i / N), ...o }); const tela = H.trama?.gr?.length > 0;
  const nombres = X.orden, tN = X.nudosV; // (los puntos que rodean a los nudos, todos juntos)
  for (let i = 0; i <= N; i++) { if (c.bucle && i === N) { poses.push(poses[0]); break; } posa(X, c, i / N); poses.push(guardaPose(X)); }
  aparta(X, c, poses);
  // la tela. En los ciclos da vueltas hasta que una se parece a la de antes (la falda al correr nunca repite del todo: se busca el momento en que dos vueltas seguidas más coinciden y se cierra ahí, fundiendo
  // el último tercio). En lo demás empieza asentada en la primera pose
  const nD = tela ? H.trama.gr.reduce((m, g) => Math.max(m, g.base + g.n), 0) * 4 : 0; let vuelta = null;
  if (tela) { ponPose(X, poses[0]); D.moverTela(fis(0, { dt: 0, nuevo: true })); if (!c.bucle && c.antes) { const M = Math.round(c.antes / dt); for (let i = -M; i <= 0; i++) { posa(X, c, i / N); D.moverTela(fis(0, i === -M ? { dt: 0, nuevo: true } : {})); } } else if (!c.bucle) for (let i = 0; i < 12; i++) D.moverTela(fis(0, { dt: 0.05 })); }
  if (tela && c.bucle) { const L = [D.DESP.slice(0, nD)], es = H.raiz.scale.x, dis = (a, b) => { let m = 0; for (let q = 0; q < nD; q += 4) m += (a[q] - b[q]) ** 2 + (a[q + 1] - b[q + 1]) ** 2 + (a[q + 2] - b[q + 2]) ** 2; return Math.sqrt(m * 4 / nD) / es; }; let me = 9, p = N;
    for (let v = 1; v <= (c.vueltas ?? 14); v++) { for (let i = 1; i <= N; i++) { ponPose(X, poses[i % N]); D.moverTela(fis(i)); L.push(D.DESP.slice(0, nD)); } if (v < 3) continue; for (let q = (v - 2) * N + 1; q <= (v - 1) * N; q++) { const d = dis(L[q], L[q + N]); if (d < me) { me = d; p = q; } } if (me < 0.004) break; }
    vuelta = new Array(N + 1); const w = Math.round(N * 0.35); for (let i = 0; i < N; i++) { const s = i > N - w ? suave((i - N + w) / w) : 0, a = L[p + i]; let o = a; if (s) { const b = L[p + i - N]; o = new Float32Array(nD); for (let q = 0; q < nD; q++) o[q] = a[q] * (1 - s) + b[q] * s; } vuelta[(p + i) % N] = o; } vuelta[N] = vuelta[0]; (X.inf.vuelta ||= {})[c.n] = [+(me * 100).toFixed(2), (L.length - 1) / N]; }
  for (let i = 0; i <= N; i++) { ponPose(X, poses[i]); if (vuelta) D.DESP.set(vuelta[i]); else if (tela && i) D.moverTela(fis(i)); const esc = H.raiz.scale.x; G.esc = esc;
    G.hu.push(nombres.map((n) => { const m = deMat(H.hueso[n].matrixWorld.elements); m.p = por(m.p, 1 / esc); return m; })); G.mo.push(X.moviles.map(([, g]) => { const m = deMat(g.matrixWorld.elements); m.p = por(m.p, 1 / esc); return m; }));
    G.nu.push(sitios(X, matricesTela(X), tN, esc, tela)); if (c.fotos?.includes(i)) G.fotos.set(i, sitios(X, matrices(X), null, esc, tela)); }
  D.telaQuieta(); return G;
}
/** Las matrices solo de las mallas que tienen nudos (lo demás no hace falta en cada cuadro). */
function matricesTela(X) { const S = X.S, usa = X._usa ||= new Set(Array.from(X.nudosV, (i) => S.mi[i])); const L = S.mallas; if (!X._otras) { X._otras = L.map((m, k) => (usa.has(k) ? m : null)); } const t = X._t ||= new X.THREE.Matrix4(); return L.map((m, k) => { if (!usa.has(k)) return null; if (!m.piel) return [m.o.matrixWorld.elements]; if (!m.K) { m.K = m.o.skeleton.bones.map(() => new Float64Array(16)); const u = new Set(); for (let i = 0; i < S.n; i++) if (S.mi[i] === k) for (let q = 0; q < 4; q++) if (S.sw[i * 4 + q] > 0) u.add(S.si[i * 4 + q]); m.usa = [...u]; } for (const b of m.usa) { t.multiplyMatrices(m.o.skeleton.bones[b].matrixWorld, m.o.skeleton.boneInverses[b]).multiply(m.o.bindMatrix); m.K[b].set(t.elements); } return m.K; }); }

// ------------------------------------------------------------------ el esqueleto que sale y cada clip pasado a giros por hueso
/** El giro más corto que lleva `a` a `b`. */
const arco = (a, b) => { a = uni(a); b = uni(b); const w = 1 + dot(a, b); if (w < 1e-6) { const x = uni(Math.abs(a[0]) < 0.8 ? cruz(a, [1, 0, 0]) : cruz(a, [0, 1, 0])); return [x[0], x[1], x[2], 0]; } const c = cruz(a, b); return qNor([c[0], c[1], c[2], w]); };
/** La lista de huesos en orden (nadie antes que su padre), con su reposo en metros del maniquí: el cuerpo, lo que va en la mano, las luces y las cadenas. */
function esqueleto(X) {
  const hu = [], ix = new Map(), mete = (n, padre, w, d) => { ix.set(n, hu.length); hu.push({ n, p: padre ? ix.get(padre) : -1, p0: w.p, q0: w.q, ...d }); return hu.length - 1; };
  for (const n of X.orden) mete(n, X.map.padre[n], X.R0[n], { cl: 0 }); X.moviles.forEach(([n], m) => mete(n, X.lleva[n], X.R0[n], { cl: 1, m })); for (const [n, de, p] of X.luces) mete(n, de, { p, q: X.R0[de]?.q || hu[ix.get(de)].q0 }, { cl: 2 });
  X.cadenas.forEach((k, c) => { const nF = k.J.length - 1; k.h = []; for (let r = 0; r < nF; r++) { const a = k.J[r].p, b = k.J[r + 1].p, x = k.vec ? res(sum(k.vec[0].J[r].p, k.vec[0].J[r + 1].p), sum(k.vec[1].J[r].p, k.vec[1].J[r + 1].p)) : k.padre === 'Head' ? [1, 0, 0] : [0, 0, 1]; k.h.push(mete(k.n + '_' + (r + 1), r ? k.n + '_' + r : k.padre, { p: a, q: marco(res(b, a), x) }, { cl: 3, c, r })); } });
  for (const b of hu) { const P = b.p < 0 ? null : hu[b.p]; b.t = P ? qGira(qInv(P.q0), res(b.p0, P.p0)) : b.p0; b.q = P ? qNor(qMul(qInv(P.q0), b.q0)) : b.q0; } X.hu = hu; X.ix = ix;
  // cada nudo, a la lista de puntos que hay que mirar en cada cuadro
  const V = [], de = new Map(); for (const k of X.cadenas) for (const j of k.J) j.k = j.i.map((i) => { let q = de.get(i); if (q === undefined) { q = V.length; V.push(i); de.set(i, q); } return q; }); X.nudosV = V;
}
/** De lo grabado (dónde está cada hueso en el mundo) a lo que guarda el archivo: la pelvis corrida y un giro por hueso respecto de su padre. */
function hornea(X, c, G) {
  const hu = X.hu, nh = hu.length, F = c.cuadros + 1, K = X.K, Q = new Float64Array(F * nh * 4), raiz = new Float32Array(F * 3), pis = new Map(), falla = new Map(), W = new Array(nh), P = new Array(nh), T = X.cadenas.map((k) => new Array(k.J.length));
  for (let i = 0; i < F; i++) { const nu = G.nu[i]; X.cadenas.forEach((k, ci) => k.J.forEach((j, r) => { let x = 0, y = 0, z = 0; for (let q = 0; q < j.k.length; q++) { const a = j.k[q] * 3, w = j.w[q]; x += nu[a] * w; y += nu[a + 1] * w; z += nu[a + 2] * w; } T[ci][r] = [x, y, z]; }));
    for (let h = 0; h < nh; h++) { const b = hu[h]; let q, p = b.p < 0 ? null : sum(P[b.p], qGira(W[b.p], b.t));
      if (b.cl === 0) { const r = G.hu[i][h]; q = r.q; if (b.p < 0) { p = r.p; for (let e = 0; e < 3; e++) raiz[i * 3 + e] = (r.p[e] - b.p0[e]) * K; } else { const d = largoV(res(p, r.p)); if (d > (falla.get(b.n) || 0)) falla.set(b.n, d); } }
      else if (b.cl === 1) { const r = G.mo[i][b.m]; q = r.q; let L = pis.get(h); if (!L) pis.set(h, (L = new Float32Array(F * 3))); const d = qGira(qInv(W[b.p]), res(r.p, p)); for (let e = 0; e < 3; e++) L[i * 3 + e] = d[e] * K; p = r.p; }
      else if (b.cl === 2) q = qNor(qMul(W[b.p], b.q));
      else { const k = X.cadenas[b.c], y = res(T[b.c][b.r + 1], p), qp = W[b.p], qr = qNor(qMul(qp, b.q)), libre = qNor(qMul(arco(qGira(qr, [0, 1, 0]), y), qr)); // (`libre`: apunta sin torcerse)
        if (k.vec) { const A = T[X.cadenas.indexOf(k.vec[0])], B = T[X.cadenas.indexOf(k.vec[1])], x = res(sum(A[b.r], A[b.r + 1]), sum(B[b.r], B[b.r + 1])); q = marco(y, x); const co = Math.abs(q[0] * libre[0] + q[1] * libre[1] + q[2] * libre[2] + q[3] * libre[3]), an = 2 * Math.acos(Math.min(1, co)); q = qMez(libre, q, an > 0.9 ? 0.9 / an : 1); } else q = libre; }
      W[h] = q; P[h] = p; const l = b.p < 0 ? q : qMul(qInv(W[b.p]), q), o = (i * nh + h) * 4; let s = 1; if (i) { const a = o - nh * 4; if (Q[a] * l[0] + Q[a + 1] * l[1] + Q[a + 2] * l[2] + Q[a + 3] * l[3] < 0) s = -1; } for (let e = 0; e < 4; e++) Q[o + e] = l[e] * s; } }
  // un ciclo cierra exacto: lo que le faltó a la tela para volver a donde empezó se reparte por todo el ciclo
  if (c.bucle) for (let h = 0; h < nh; h++) { const z = (F - 1) * nh * 4 + h * 4, a = h * 4, l0 = [Q[a], Q[a + 1], Q[a + 2], Q[a + 3]], lN = [Q[z], Q[z + 1], Q[z + 2], Q[z + 3]], e = qMul(qInv(lN), l0); if (hu[h].cl === 3) { const an = 2 * Math.acos(Math.min(1, Math.abs(e[3]))); X.cierre = Math.max(X.cierre || 0, an); for (let i = 1; i < F; i++) { const o = i * nh * 4 + a, q = qNor(qMul([Q[o], Q[o + 1], Q[o + 2], Q[o + 3]], qMez([0, 0, 0, 1], e, i / (F - 1)))); for (let w = 0; w < 4; w++) Q[o + w] = q[w]; } } for (let w = 0; w < 4; w++) Q[z + w] = l0[w]; }
  for (const [h, L] of pis) { let m = 0; for (const x of L) m = Math.max(m, Math.abs(x)); if (m < 0.0025) pis.delete(h); }
  return { raiz, Q, pis, falla };
}

// ------------------------------------------------------------------ la malla: lo que se ve, aligerado y pintado
/** Una cámara de lejos: `rumbo` y `alto` en grados, dónde está ella. */
const vista = (rumbo, alto) => { const a = rumbo * Math.PI / 180, b = alto * Math.PI / 180, d = [-Math.cos(b) * Math.sin(a), -Math.sin(b), -Math.cos(b) * Math.cos(a)], r = Math.abs(d[1]) > 0.999 ? [1, 0, 0] : uni(cruz(d, [0, 1, 0])); return { d, r, u: cruz(r, d) }; };
/** Una lámina de hondura: lo más cercano en cada punto y qué triángulo es. `k` son puntos por metro. */
function lamina(L, P, T, nt, v, k, quien) {
  const n = P.length / 3, { W, H, Z, I } = L, A = (L.A ||= new Float32Array(n + 64)).length >= n ? L.A : (L.A = new Float32Array(n)), B = (L.B ||= new Float32Array(n + 64)).length >= n ? L.B : (L.B = new Float32Array(n)), C = (L.C ||= new Float32Array(n + 64)).length >= n ? L.C : (L.C = new Float32Array(n)), [rx, ry, rz] = v.r, [ux, uy, uz] = v.u, [dx, dy, dz] = v.d, ox = W / 2 - (rx * L.c[0] + ry * L.c[1] + rz * L.c[2]) * k, oy = H / 2 - (ux * L.c[0] + uy * L.c[1] + uz * L.c[2]) * k;
  let y0m = 1e9, y1m = -1e9; for (let i = 0, a = 0; i < n; i++, a += 3) { const x = P[a], y = P[a + 1], z = P[a + 2], b = (ux * x + uy * y + uz * z) * k + oy; A[i] = (rx * x + ry * y + rz * z) * k + ox; B[i] = b; C[i] = dx * x + dy * y + dz * z; if (b < y0m) y0m = b; if (b > y1m) y1m = b; }
  L.de = Math.max(0, Math.floor(y0m)) * W; L.a = Math.min(H, Math.ceil(y1m) + 1) * W; Z.fill(1e9, L.de, L.a); if (quien) I.fill(-1, L.de, L.a); // (solo las filas que ocupa el cuerpo)
  for (let t = 0, e = 0; t < nt; t++, e += 3) { const a = T[e], b = T[e + 1], c = T[e + 2], x0 = A[a], y0 = B[a], x1 = A[b], y1 = B[b], x2 = A[c], y2 = B[c], ar = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0); if (ar > -1e-9 && ar < 1e-9) continue;
    const xa = Math.max(0, Math.ceil(Math.min(x0, x1, x2) - 0.5)), xb = Math.min(W - 1, Math.floor(Math.max(x0, x1, x2) - 0.5)); if (xa > xb) continue; const ya = Math.max(0, Math.ceil(Math.min(y0, y1, y2) - 0.5)), yb = Math.min(H - 1, Math.floor(Math.max(y0, y1, y2) - 0.5)); if (ya > yb) continue;
    const ia = 1 / ar, z0 = C[a], z1 = C[b], z2 = C[c], e1x = -(y2 - y0) * ia * -1, e1y = -(x2 - x0) * ia, e2x = -(y1 - y0) * ia, e2y = (x1 - x0) * ia; // (cuánto pesan b y c en cada punto)
    for (let y = ya; y <= yb; y++) { const py = y + 0.5 - y0; let px = xa + 0.5 - x0, w1 = px * e1x + py * e1y, w2 = px * e2x + py * e2y, q = y * W + xa; for (let x = xa; x <= xb; x++, q++, w1 += e1x, w2 += e2x) { if (w1 < -1e-5 || w2 < -1e-5 || w1 + w2 > 1.00001) continue; const z = z0 + (z1 - z0) * w1 + (z2 - z0) * w2; if (z < Z[q]) { Z[q] = z; if (quien) I[q] = t; } } } }
  return L;
}
const hoja = (X, alto, ancho, k, c) => ({ W: Math.ceil(ancho * k), H: Math.ceil(alto * k), Z: new Float32Array(Math.ceil(ancho * k) * Math.ceil(alto * k)), I: new Int32Array(Math.ceil(ancho * k) * Math.ceil(alto * k)), c });
/** El medio y el tamaño de una pose. */
function medida(P) { const a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9]; for (let i = 0; i < P.length; i += 3) for (let e = 0; e < 3; e++) { if (P[i + e] < a[e]) a[e] = P[i + e]; if (P[i + e] > b[e]) b[e] = P[i + e]; } return { c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], r: Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 2 }; }
/** Qué triángulos se ven alguna vez, desde las ocho cámaras del juego en varias poses, y en las dos primeras también desde más arriba y más abajo (lo tapado por la ropa no viaja). */
function visibles(X, T, nt, poses) {
  const ve = new Uint8Array(nt), k = X.op.finura ?? 160, vs = [...[0, 45, 90, 135, 180, 225, 270, 315].map((g) => vista(g, 30)), ...[20, 110, 200, 290].map((g) => vista(g, 62)), ...[65, 155, 245, 335].map((g) => vista(g, 4))]; let faltan = nt;
  // (los triángulos que miran a otro lado o quedan tapados no cambian de una pose a la otra en su mayoría: se pinta todo, pero solo se pregunta por los que todavía nadie vio)
  let L0 = Int32Array.from({ length: nt }, (_, t) => t); poses.forEach((P, ip) => { const m = medida(P), L = hoja(X, m.r * 2 + 0.05, m.r * 2 + 0.05, k, m.c); vs.forEach((v, iv) => { if (ip > 1 && (iv >= 8 || (iv + ip) % 2)) return; lamina(L, P, T, nt, v, k, true); const { I, Z, A, B, C, W, H } = L; for (let q = L.de; q < L.a; q++) if (I[q] >= 0) ve[I[q]] = 1;
    // (los más chicos que un punto: su centro está a la vista)
    let n = 0; for (let j = 0; j < faltan; j++) { const t = L0[j]; if (ve[t]) continue; const e = t * 3, a = T[e], b = T[e + 1], c = T[e + 2], x = Math.floor((A[a] + A[b] + A[c]) / 3), y = Math.floor((B[a] + B[b] + B[c]) / 3); if (x >= 0 && y >= 0 && x < W && y < H && (C[a] + C[b] + C[c]) / 3 <= Z[y * W + x] + 0.0009) { ve[t] = 1; continue; } L0[n++] = t; } faltan = n; }); });
  return ve;
}
/** Las normales: suaves donde la forma sigue y cortadas donde dobla de golpe (cada materia con su filo). Devuelve por esquina a qué grupo pertenece, y la normal de cada grupo. */
function normales(P, T, nt, corte) {
  const N = new Float32Array(nt * 3), pa = new Int32Array(nt * 3), raiz = (i) => { while (pa[i] !== i) { pa[i] = pa[pa[i]]; i = pa[i]; } return i; }; for (let i = 0; i < nt * 3; i++) pa[i] = i; const ar = new Float32Array(nt);
  for (let t = 0; t < nt; t++) { const a = T[t * 3] * 3, b = T[t * 3 + 1] * 3, c = T[t * 3 + 2] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = Math.hypot(x, y, z); ar[t] = l; if (l > 0) { N[t * 3] = x / l; N[t * 3 + 1] = y / l; N[t * 3 + 2] = z / l; } }
  const ari = new Map(), n = P.length / 3; for (let t = 0; t < nt; t++) for (let e = 0; e < 3; e++) { const i = t * 3 + e, j = t * 3 + (e + 1) % 3, a = T[i], b = T[j], k = a < b ? a * n + b : b * n + a, o = ari.get(k); if (o === undefined) { ari.set(k, a < b ? [i, j] : [j, i]); continue; } const [oi, oj] = o, u = (oi / 3) | 0, co = N[u * 3] * N[t * 3] + N[u * 3 + 1] * N[t * 3 + 1] + N[u * 3 + 2] * N[t * 3 + 2]; if (co < Math.max(corte[t], corte[u])) continue; const [x, y] = a < b ? [i, j] : [j, i]; pa[raiz(x)] = raiz(oi); pa[raiz(y)] = raiz(oj); }
  const S = new Float32Array(nt * 9); for (let i = 0; i < nt * 3; i++) { const t = (i / 3) | 0, r = raiz(i); pa[i] = r; const e = i % 3, a = T[i] * 3, b = T[t * 3 + (e + 1) % 3] * 3, c = T[t * 3 + (e + 2) % 3] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2], an = Math.acos(lim((ux * vx + uy * vy + uz * vz) / ((Math.hypot(ux, uy, uz) || 1) * (Math.hypot(vx, vy, vz) || 1)), -1, 1)); for (let q = 0; q < 3; q++) S[r * 3 + q] += N[t * 3 + q] * an; }
  for (let i = 0; i < nt * 3; i++) if (pa[i] === i) { const l = Math.hypot(S[i * 3], S[i * 3 + 1], S[i * 3 + 2]) || 1; S[i * 3] /= l; S[i * 3 + 1] /= l; S[i * 3 + 2] /= l; } return { de: pa, S };
}

/** De qué está hecho cada material del pintor: [aspereza, metal, cuánto deja pasar la luz, cuánto emite]. Las banderas: 2 brilla, 4 piel, 8 metal a media. */
function materiaDe(X, n, fl, cuelga) {
  const D = X.D, brilla = (fl & 2) || D.EMISIVOS.test(n); if (brilla) return /ojo/.test(n) ? [0.2, 0, 0, 0.1] : [0.24, 0, 0.55, /brasa|fuego|lava|chispa|llama/.test(n) ? 0.46 : /hielo|escarcha/.test(n) ? 0.12 : /cristal|rayo|luz|runa|magia/.test(n) ? 0.4 : 0.3];
  if (/_labio/.test(n)) return [0.4, 0, 0.35, 0]; if ((fl & 4) || /^cu_piel/.test(n)) return [0.52, 0, 0.4, 0]; if (/cu_ojo/.test(n)) return [0.1, 0, 0, 0]; if (/pelo|melena|barba|canas/.test(n)) return [0.46, 0, 0.35, 0];
  if (/pelaje|piel_|lana|pluma|lobo|oso|plumon|mechon/.test(n)) return [0.9, 0, 0.25, 0]; if (/cristal|vidrio|gema|rubi|zafiro|esmeralda|amatista|topacio|diamante|ambar|hielo|escarcha|resina/.test(n)) return [0.12, 0, 0.6, 0];
  if (D.METAL.test(n) || /filigrana|cobre|hollin/.test(n)) { const m = fl & 8 ? 0.6 : 1; return /oxido|viejo|verdin|hollin/.test(n) ? [0.62, 0.75 * m, 0, 0] : /oro|laton|bronce|cobre|filigrana/.test(n) ? [0.34, m, 0, 0] : /acero|plata|placa/.test(n) ? [0.33, m, 0, 0] : /malla|cota/.test(n) ? [0.45, 0.9 * m, 0, 0] : [0.5, 0.9 * m, 0, 0]; }
  if (/cuero|cinto|bota|correa|cordon|badana/.test(n)) return [0.56, 0, 0.04, 0]; if (/madera|tronco|corteza|ebano|tejo|raiz|corcho/.test(n)) return [0.74, 0, 0.02, 0]; if (/hueso|cuerno|marfil|diente|garra|craneo|concha|nacar/.test(n)) return [0.55, 0, 0.18, 0];
  if (/papel|pergamino|hoja|pagina/.test(n)) return [0.86, 0, 0.35, 0]; if (/seda|terciopelo|raso/.test(n)) return [0.55, 0, 0.4, 0]; if (/piedra|roca|sillar|marmol|losa|carbon|ceniza/.test(n)) return [0.88, 0, 0, 0]; if (/sangre|carne/.test(n)) return [0.3, 0, 0.15, 0]; return [0.87, 0, cuelga ? 0.42 : 0.14, 0];
}
/** A qué altura de su rampa va cada familia de materiales (0 lo más hondo, 1 lo más claro), cuánto se abren sus tonos y cuánto color tiene: lo que separa la piel del pelo, el pelo de la lana y la tela del cuero cuando mide 80 puntos. */
const VALOR = { piel: [0.8, 1.2, 1.12], labio: [0.62, 1, 1.1], pelo: [0.6, 1.6, 1.08], ojo: [0.7, 1, 1], lana: [0.45, 1.3, 1], cuero: [0.5, 1.5, 1.05], metal: [0.62, 1.3, 1], hueso: [0.8, 1.2, 1], madera: [0.66, 1, 1], tela: [0.6, 1.5, 1.08], brilla: [0.72, 1, 1], otro: [0.6, 1.2, 1] };
function familia(X, n, fl) { if (/_labio/.test(n)) return 'labio'; if (/ojo|^negro$/.test(n)) return 'ojo'; if ((fl & 2) || X.D.EMISIVOS.test(n)) return 'brilla'; if ((fl & 4) || /_piel|^cu_piel/.test(n)) return 'piel'; if (/pelo|melena|barba|canas/.test(n)) return 'pelo'; if (X.D.METAL.test(n)) return 'metal'; if (/cuero|cinto|bota|correa/.test(n)) return 'cuero'; if (/hueso|cuerno|marfil|diente|garra|craneo/.test(n)) return 'hueso'; if (/madera|corteza|ebano|raiz/.test(n)) return 'madera'; if (/lana|pelaje|piel_|pluma/.test(n)) return 'lana'; if (/tela|lino|seda|venda|terciopelo|arpillera/.test(n)) return 'tela'; return 'otro'; }
const valorDe = (X, i, fl) => { const n = X.D.nombres[i], k = i * 256 + fl; let v = (X.valores ||= new Map()).get(k); if (!v) { const f = familia(X, n, fl), q = { ...(X.op.valores?.[f] || {}), ...(X.op.valores?.[n] || {}) }, d = VALOR[f]; X.valores.set(k, (v = { f, k: q.k ?? d[0], c: q.c ?? d[1], s: q.s ?? d[2] })); } return v; };
/** El color sin luz de un material (sRGB, 0 a 255) a cierta altura `L` de su rampa. Nada pasa de 0,62 salvo la piel y el metal, y nada llega a negro. */
function colorDe(X, i, L, fl) {
  const V = valorDe(X, i, fl), R = X.D.rampa(i), f = lim(L * (R.length - 1), 0, R.length - 1), a = Math.floor(f), b = Math.min(R.length - 1, a + 1), w = f - a, c = [0, 1, 2].map((e) => R[a][e] + (R[b][e] - R[a][e]) * w), g = c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11; for (let e = 0; e < 3; e++) c[e] = Math.max(0, g + (c[e] - g) * V.s);
  const m = Math.max(...c), tope = V.f === 'piel' ? 232 : V.f === 'metal' ? 220 : 158; if (m > tope) for (let e = 0; e < 3; e++) c[e] *= tope / m; const pi = 23; if (m < pi) { const k = (pi - m) * 0.9; c[0] += k; c[1] += k * 0.94; c[2] += k; } return c;
}
/** Con qué huesos se mueve un punto de la sopa: hasta cuatro, que suman 255. */
function pesosDe(X, i) {
  const S = X.S, m = S.mallas[S.mi[i]], W = new Map(), mas = (h, w) => { if (h !== undefined && w > 0) W.set(h, (W.get(h) || 0) + w); }, at = X.atado.get(i), k = at ? at.fijo : 1;
  if (k > 0) { if (m.piel) { const B = m.o.skeleton.bones; for (let q = 0; q < 4; q++) mas(X.ix.get(X.map.de[B[S.si[i * 4 + q]].name] ?? 'pelvis'), S.sw[i * 4 + q] * k); } else mas(X.ix.get(m.mov ? m.hueso : X.map.de[m.hueso] ?? 'pelvis'), k); }
  if (at) for (const [c, r, w] of at.L) mas(X.cadenas[c].h[r], w); const L = [...W].sort((a, b) => b[1] - a[1]).slice(0, 4); let s = 0; for (const e of L) s += e[1]; if (!s) return [[X.ix.get('pelvis'), 255]]; let q = 255; const o = L.map(([h, w]) => { const v = Math.round(w / s * 255); q -= v; return [h, v]; }); o[0][1] += q; return o.filter((e) => e[1] > 0);
}

/** La malla entera: qué queda, sus normales, sus puntos (uno por sitio, normal y material), las dos versiones aligeradas y lo que tapa la luz. */
async function malla(X, poses) {
  const S = X.S, ms = X.ms, D = X.D; let t = performance.now(); const paso = (n) => { const q = performance.now(); ms[n] = +((ms[n] || 0) + q - t).toFixed(1); t = q; };
  // lo que se ve, y algo más según qué es: la tela viaja entera (el viento la da vuelta), el cuerpo con una vuelta de vecinos (la ropa se corre), lo rígido solo con los huecos de adentro tapados
  const T0 = S.tri, ve = X.op.todo ? new Uint8Array(S.nt).fill(1) : visibles(X, T0, S.nt, poses), toca = new Uint8Array(S.n), P0 = X.P0; for (let q = 0; q < S.nt; q++) if (ve[q]) for (let e = 0; e < 3; e++) toca[T0[q * 3 + e]] = 1;
  const pide = new Uint8Array(S.nt); S.mallas.forEach((m) => { const v = m.tipo && m.tipo < 4 ? 0 : m.piel ? 1 : 3; for (let q = m.de; q < m.hasta; q++) pide[q] = v === 1 && /hand|middle|thumb|Head|neck/.test(domina(X, T0[q * 3])) ? 3 : v; });
  const tr = []; for (let q = 0; q < S.nt; q++) { const a = T0[q * 3], b = T0[q * 3 + 1], c = T0[q * 3 + 2]; if (a === b || b === c || a === c || toca[a] + toca[b] + toca[c] < pide[q]) continue; const u = [P0[b * 3] - P0[a * 3], P0[b * 3 + 1] - P0[a * 3 + 1], P0[b * 3 + 2] - P0[a * 3 + 2]], v = [P0[c * 3] - P0[a * 3], P0[c * 3 + 1] - P0[a * 3 + 1], P0[c * 3 + 2] - P0[a * 3 + 2]]; if (largoV(cruz(u, v)) < 1e-9) continue; tr.push(q); }
  const nt = tr.length, T = new Int32Array(nt * 3); tr.forEach((q, i) => { for (let e = 0; e < 3; e++) T[i * 3 + e] = T0[q * 3 + e]; }); paso('se ve');
  // el filo de cada materia
  const corte = new Float32Array(nt), COR = new Map(); tr.forEach((q, i) => { const m = S.eM[q * 3], fl = S.eF[q * 3], k = m * 256 + fl; let c = COR.get(k); if (c === undefined) { const n = D.nombres[m], g = (fl & 2) && !(fl & 4) ? 22 : D.METAL.test(n) ? 42 : /madera|hueso|cuerno/.test(n) ? 46 : /cuero|cinto/.test(n) ? 52 : /pelo/.test(n) ? 58 : 66; COR.set(k, (c = Math.cos(g * Math.PI / 180))); } corte[i] = c; });
  const N = normales(P0, T, nt, corte); paso('normales');
  // los puntos de la malla: un sitio, una normal, un material (y el tono, el promedio de sus esquinas)
  const de = new Map(), I = new Uint32Array(nt * 3), org = [], gru = [], mat = [], fla = [], sTon = [], nTon = []; tr.forEach((q, i) => { for (let e = 0; e < 3; e++) { const c = i * 3 + e, o = q * 3 + e, g = N.de[c], k = g * 256 + S.eM[o]; let v = de.get(k); if (v === undefined) { v = org.length; de.set(k, v); org.push(T[c]); gru.push(g); mat.push(S.eM[o]); fla.push(S.eF[o]); sTon.push(0); nTon.push(0); } sTon[v] += S.eT[o]; nTon[v]++; I[c] = v; } });
  const n = org.length, pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3), ex = medida(P0).r * 2; for (let v = 0; v < n; v++) { const a = org[v] * 3, g = gru[v] * 3, va0 = valorDe(X, mat[v], fla[v]), c = colorDe(X, mat[v], va0.k + 0.6 * va0.c * sTon[v] / nTon[v], fla[v]); for (let e = 0; e < 3; e++) { pos[v * 3 + e] = P0[a + e]; nor[v * 3 + e] = N.S[g + e]; col[v * 3 + e] = c[e]; } }
  // aligerar: se miran a la vez la forma, la normal, el color y dónde queda cada punto en otras poses (así un codo o una rodilla no se quedan sin anillos)
  const otras = X.poses2, al = 6 + otras.length * 3, A = new Float32Array(n * al), pe = [0.55, 0.55, 0.55, 0.5, 0.5, 0.5]; for (const _ of otras) pe.push(0.8, 0.8, 0.8); for (let v = 0; v < n; v++) { const o = v * al, a = org[v] * 3; for (let e = 0; e < 3; e++) { A[o + e] = nor[v * 3 + e]; A[o + 3 + e] = col[v * 3 + e] / 255; } otras.forEach((Q, q) => { for (let e = 0; e < 3; e++) A[o + 6 + q * 3 + e] = Q[a + e] / ex; }); }
  const gr = grupos(X, T, nt, tr), LOD = [], SI = await simplificador(X), [t0, t1] = X.op.tris ?? [16500, 5200]; X.inf.triangulos = { dibujo: S.nt, seVen: nt, puntos: n }; const reparte = (cu, tot) => { const o = {}; let falta = tot, pide = Object.keys(cu); while (pide.length) { const s = pide.reduce((q, k) => q + GRUPO_PESO[k], 0), sobra = pide.filter((k) => cu[k] <= falta * GRUPO_PESO[k] / s); if (!sobra.length) { for (const k of pide) o[k] = Math.floor(falta * GRUPO_PESO[k] / s); break; } for (const k of sobra) { o[k] = cu[k]; falta -= cu[k]; } pide = pide.filter((k) => !sobra.includes(k)); } return o; };
  let Ls = {}; for (const k in gr) { const L = new Uint32Array(gr[k].length * 3); gr[k].forEach((q, i) => { for (let e = 0; e < 3; e++) L[i * 3 + e] = I[q * 3 + e]; }); Ls[k] = L; }
  for (const [lod, tot] of [[0, t0], [1, t1]]) { const cu = Object.fromEntries(Object.entries(Ls).map(([k, L]) => [k, L.length / 3])), pl = reparte(cu, tot), o = {}; for (const k in Ls) { if (pl[k] >= cu[k]) { o[k] = Ls[k]; continue; } const w = pe.slice(); if (lod) for (let e = 0; e < 6; e++) w[e] *= 0.45; const [L, err] = SI.simplifyWithAttributes(Ls[k], pos, 3, A, al, w, null, pl[k] * 3, lod ? 0.2 : 0.06, lod ? ['Permissive', 'Prune'] : ['Permissive']); o[k] = L; (X.inf.aligera ||= []).push([lod, k, cu[k], L.length / 3, +(err * ex * 1000).toFixed(1)]); } Ls = o; const tt = Object.values(o).reduce((s, L) => s + L.length, 0), R = new Uint32Array(tt); let q = 0; for (const k in o) { R.set(o[k], q); q += o[k].length; } LOD.push(R); }
  // solo los puntos que se usan, en el orden en que aparecen
  const va = new Int32Array(n).fill(-1), sale = []; for (const R of LOD) for (let i = 0; i < R.length; i++) { let v = va[R[i]]; if (v < 0) { v = va[R[i]] = sale.length; sale.push(R[i]); } R[i] = v; } paso('aligerar');
  const m = sale.length, M = { n: m, lods: LOD, org: Int32Array.from(sale, (v) => org[v]), pos: new Float32Array(m * 3), nor: new Float32Array(m * 3), col: new Float32Array(m * 3), mat: sale.map((v) => mat[v]), fla: sale.map((v) => fla[v]), ton: Float32Array.from(sale, (v) => sTon[v] / nTon[v]), ao: new Float32Array(m) }; sale.forEach((v, i) => { for (let e = 0; e < 3; e++) { M.pos[i * 3 + e] = pos[v * 3 + e]; M.nor[i * 3 + e] = nor[v * 3 + e]; M.col[i * 3 + e] = col[v * 3 + e]; } });
  oclusion(X, M); paso('oclusión'); pinta(X, M); paso('pintar'); return M;
}
/** Cuánto pesa cada grupo al repartir los triángulos (la cara, las manos y lo del arma mandan). */
const GRUPO_PESO = { cabeza: 1.6, mano: 0.75, arma: 1, tela: 1.7, cuerpo: 2 };
function grupos(X, T, nt, tr) { const S = X.S, o = {}; for (let i = 0; i < nt; i++) { const m = S.mallas[S.tP[tr[i]]]; let g; if (m.mov) g = 'arma'; else if (m.tipo && m.tipo < 4) g = 'tela'; else { const h = m.piel ? domina(X, T[i * 3]) : X.map.de[m.hueso] ?? 'pelvis'; g = m.tipo === 4 || /Head|neck/.test(h) ? 'cabeza' : /hand|middle|thumb/.test(h) ? 'mano' : 'cuerpo'; } (o[g] ||= []).push(i); } return o; }
function domina(X, i) { const S = X.S, B = S.mallas[S.mi[i]].o.skeleton.bones; let b = 0, h = 0; for (let q = 0; q < 4; q++) if (S.sw[i * 4 + q] > b) { b = S.sw[i * 4 + q]; h = S.si[i * 4 + q]; } return X.map.de[B[h].name] ?? 'pelvis'; }
/**
 * El color de cada punto. No es solo el material: lleva algo de luz pintada, como un personaje pintado a mano, para que se lea también cuando la luz del lugar es pareja. Lo que mira arriba y los cantos van
 * más claros, los huecos y lo que queda debajo de otra prenda más hondos, y el ruedo está sucio de camino. Todo corre por la rampa del material, así lo hondo se va al frío y lo claro al cálido.
 */
function pinta(X, M) {
  const T = M.lods[0], n = M.n, P = new Float32Array(n * 3), N = new Float32Array(n * 3), Q = X.posesAO[0], K = X.K, por1 = new Map(); for (let i = 0; i < n; i++) for (let e = 0; e < 3; e++) P[i * 3 + e] = Q[M.org[i] * 3 + e];
  for (let t = 0; t < T.length; t += 3) { const a = T[t] * 3, b = T[t + 1] * 3, c = T[t + 2] * 3, x = cruz([P[b] - P[a], P[b + 1] - P[a + 1], P[b + 2] - P[a + 2]], [P[c] - P[a], P[c + 1] - P[a + 1], P[c + 2] - P[a + 2]]); for (const o of [a, b, c]) for (let e = 0; e < 3; e++) N[o + e] += x[e]; }
  // (los que comparten sitio comparten normal: el canto de una placa es canto de los dos lados)
  for (let i = 0; i < n; i++) { const e = por1.get(M.org[i]) || [0, 0, 0, 0, 0]; for (let q = 0; q < 3; q++) e[q] += N[i * 3 + q]; por1.set(M.org[i], e); } for (const e of por1.values()) { const l = Math.hypot(e[0], e[1], e[2]) || 1; for (let q = 0; q < 3; q++) e[q] /= l; }
  for (let t = 0; t < T.length; t += 3) for (let e = 0; e < 3; e++) { const i = T[t + e], j = T[t + (e + 1) % 3], d = [P[i * 3] - P[j * 3], P[i * 3 + 1] - P[j * 3 + 1], P[i * 3 + 2] - P[j * 3 + 2]], l = largoV(d) || 1; for (const [a, s] of [[i, 1], [j, -1]]) { const g = por1.get(M.org[a]); g[3] += s * (d[0] * g[0] + d[1] * g[1] + d[2] * g[2]) / l; g[4]++; } }
  for (let i = 0; i < n; i++) { const g = por1.get(M.org[i]), V = valorDe(X, M.mat[i], M.fla[i]), y = P[i * 3 + 1] * K, cv = lim(g[3] / (g[4] || 1), -0.6, 0.6), ao = M.ao[i], l = Math.hypot(N[i * 3], N[i * 3 + 1], N[i * 3 + 2]) || 1, up = lim(N[i * 3 + 1] / l, -1, 1); let L = V.k + 0.6 * V.c * M.ton[i];
    if (V.f !== 'brilla' && V.f !== 'ojo') { L += up * (V.f === 'piel' ? 0.05 : 0.06) + cv * (V.f === 'pelo' ? 0.1 : 0.2) - Math.pow(1 - ao, 1.25) * (V.f === 'piel' ? 0.16 : 0.3); if (V.f === 'tela') L -= 0.13 * suave((0.5 - y) / 0.42); if (V.f === 'cuero') L -= 0.06 * suave((0.16 - y) / 0.16); }
    const c = colorDe(X, M.mat[i], lim(L, 0.06, 1), M.fla[i]); for (let e = 0; e < 3; e++) M.col[i * 3 + e] = c[e]; if (V.f === 'piel') M.ao[i] = ao + (1 - ao) * 0.4; }
}
let SIMP = null; async function simplificador(X) { let q = X.op.simplifica; if (!q || typeof q === 'string') q = SIMP ||= (await import(q || './meshopt_simplifier.js')).MeshoptSimplifier; await q.ready; return q; }
/** Cuánto cielo le llega a cada punto (0 a 1): desde 40 rumbos se mira si algo del cuerpo lo tapa, en varias poses. Lo que es de una sola capa se toma por el lado que da al aire. */
function oclusion(X, M) {
  const nD = X.op.rayos ?? 40, T = M.lods[0], nt = T.length / 3, a = new Float32Array(M.n), b = new Float32Array(M.n), sa = new Float32Array(M.n), sb = new Float32Array(M.n), k = 130; const P = new Float32Array(M.n * 3), Nn = new Float32Array(M.n * 3);
  X.posesAO.forEach((Q, iq) => { for (let i = 0; i < M.n; i++) for (let e = 0; e < 3; e++) P[i * 3 + e] = Q[M.org[i] * 3 + e]; // (las normales de esta pose, de la malla ya liviana)
    Nn.fill(0); for (let t = 0; t < nt; t++) { const A = T[t * 3] * 3, B = T[t * 3 + 1] * 3, C = T[t * 3 + 2] * 3, ux = P[B] - P[A], uy = P[B + 1] - P[A + 1], uz = P[B + 2] - P[A + 2], vx = P[C] - P[A], vy = P[C + 1] - P[A + 1], vz = P[C + 2] - P[A + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; for (const o of [A, B, C]) { Nn[o] += x; Nn[o + 1] += y; Nn[o + 2] += z; } } for (let i = 0; i < M.n; i++) { const o = i * 3, l = Math.hypot(Nn[o], Nn[o + 1], Nn[o + 2]) || 1; Nn[o] /= l; Nn[o + 1] /= l; Nn[o + 2] /= l; }
    const me = medida(P), L = hoja(X, me.r * 2 + 0.05, me.r * 2 + 0.05, k, me.c); for (let d = 0; d < nD; d++) { const y = 1 - 2 * (d + 0.5) / nD, r = Math.sqrt(1 - y * y), g = d * 2.399963 + iq, v = { d: [-r * Math.sin(g), -y, -r * Math.cos(g)] }; v.r = Math.abs(y) > 0.99 ? [1, 0, 0] : uni(cruz(v.d, [0, 1, 0])); v.u = cruz(v.r, v.d); lamina(L, P, T, nt, v, k, false); const { Z, W, H, A, B, C } = L, piso = y < 0 ? 0.55 : 1;
      for (let i = 0; i < M.n; i++) { const o = i * 3, c = -(Nn[o] * v.d[0] + Nn[o + 1] * v.d[1] + Nn[o + 2] * v.d[2]), ac = Math.abs(c); if (ac < 0.05) continue; const s = c > 0 ? 0.012 : -0.012, dx = (Nn[o] * v.r[0] + Nn[o + 1] * v.r[1] + Nn[o + 2] * v.r[2]) * s * k, dy = (Nn[o] * v.u[0] + Nn[o + 1] * v.u[1] + Nn[o + 2] * v.u[2]) * s * k, x = Math.floor(A[i] + dx), yy = Math.floor(B[i] + dy), libre = x < 0 || yy < 0 || x >= W || yy >= H || C[i] - 0.012 * ac <= Z[yy * W + x] + 0.009 ? ac * piso : 0; if (c > 0) { a[i] += libre; sa[i] += ac * piso; } else { b[i] += libre; sb[i] += ac * piso; } } } });
  for (let i = 0; i < M.n; i++) M.ao[i] = lim(Math.max(a[i] / (sa[i] || 1), b[i] / (sb[i] || 1)), 0, 1);
  // (los que comparten sitio y grupo quedan iguales: un borde de material no se ve en la sombra)
  const s = new Map(); for (let i = 0; i < M.n; i++) { const e = s.get(M.org[i]) || [0, 0]; e[0] += M.ao[i]; e[1]++; s.set(M.org[i], e); } for (let i = 0; i < M.n; i++) { const e = s.get(M.org[i]); M.ao[i] = e[0] / e[1]; }
}

// ------------------------------------------------------------------ el archivo
const PARTES = { 0: 'torso', 1: 'cabeza', 2: 'brazo_l', 3: 'antebrazo_l', 4: 'brazo_r', 5: 'antebrazo_r', 6: 'muslo_l', 7: 'pierna_l', 8: 'muslo_r', 9: 'pierna_r', 10: 'ropa', 11: 'arma' }, OTRO = [0, 1, 4, 5, 2, 3, 8, 9, 6, 7, 10, 11];
/** Todo junto en un `.c3d` (ver FORMATO.md). Con `espejo` el cuerpo sale dado vuelta: la mano derecha pasa a ser la izquierda. */
function empaca(X, M, hechos) {
  const K = X.K, op = X.op, es = !!op.espejo, sx = es ? -1 : 1, hu = X.hu, nh = hu.length, n = M.n, trozos = []; let off = 0; const mete = (a) => { const o = off; trozos.push([o, new Uint8Array(a.buffer, a.byteOffset, a.byteLength)]); off = (off + a.byteLength + 3) & ~3; return o; };
  const R5 = (x) => +x.toFixed(6), nom = (s) => (es ? s.replace(/_(l|r)(?=_|$)/, (_, q) => (q === 'l' ? '_r' : '_l')) : s), qE = (q) => (es ? [q[0], -q[1], -q[2], q[3]] : q), vE = (v) => (es ? [-v[0], v[1], v[2]] : v), ap = (v) => por(vE(v), K);
  // los puntos
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], Q = new Float32Array(n * 3); for (let i = 0; i < n * 3; i += 3) { const p = ap([M.pos[i], M.pos[i + 1], M.pos[i + 2]]); for (let e = 0; e < 3; e++) { Q[i + e] = p[e]; lo[e] = Math.min(lo[e], p[e]); hi[e] = Math.max(hi[e], p[e]); } } const esc = lo.map((a, e) => (hi[e] - a) / 65534 || 1e-6), ori = lo.map((a, e) => (a + hi[e]) / 2);
  const po = new Int16Array(n * 4), no = new Int8Array(n * 4), co = new Uint8Array(n * 4), ma = new Uint8Array(n * 4), si = new Uint8Array(n * 4), sw = new Uint8Array(n * 4), pa = new Uint8Array(n * 4), u8 = (x) => Math.round(lim(x, 0, 1) * 255), MA = new Map(), S = X.S;
  for (let i = 0; i < n; i++) { const o = i * 4, v = M.org[i], ms = S.mallas[S.mi[v]], W = pesosDe(X, v), nm = X.D.nombres[M.mat[i]], km = M.mat[i] * 512 + M.fla[i] * 2 + (ms.tipo && ms.tipo < 4 ? 1 : 0); let mt = MA.get(km); if (!mt) MA.set(km, (mt = materiaDe(X, nm, M.fla[i], ms.tipo && ms.tipo < 4)));
    for (let e = 0; e < 3; e++) { po[o + e] = Math.round((Q[i * 3 + e] - ori[e]) / esc[e]); no[o + e] = Math.round(M.nor[i * 3 + e] * 127) * (e ? 1 : sx); co[o + e] = Math.round(M.col[i * 3 + e]); } co[o + 3] = Math.round(lim(M.ao[i], 0, 1) * 255); for (let e = 0; e < 4; e++) ma[o + e] = u8(mt[e]);
    W.forEach(([h, w], e) => { si[o + e] = h; sw[o + e] = w; }); const b = hu[W[0][0]]; let p = parteDe(b.cl === 3 && /manga/.test(b.n) ? b.n.replace(/tela_manga(_[lr]).*/, 'lowerarm$1') : b.n); if (es) p = OTRO[p]; pa[o] = ms.mov === 'arma' ? 11 : p; const cu = b.cl === 3 ? W.filter(([h]) => hu[h].cl === 3).reduce((s, [, w]) => s + w, 0) : 0; pa[o + 2] = 255 - Math.round(cu * 0.8); if ((M.fla[i] & 2) || X.D.EMISIVOS.test(nm)) pa[o + 3] = ms.mov === 'arma' ? 255 : 128; } // (`parte.a`: 255 lo que se prende y se apaga con la vara, 128 lo que arde siempre)
  const atr = { position: { off: mete(po), tipo: 'i16', esc: esc.map((x) => +x.toPrecision(9)), ori: ori.map(R5) }, normal: { off: mete(no), tipo: 'i8' }, color: { off: mete(co), tipo: 'u8' }, mat: { off: mete(ma), tipo: 'u8' }, skinIndex: { off: mete(si), tipo: 'u8' }, skinWeight: { off: mete(sw), tipo: 'u8' }, parte: { off: mete(pa), tipo: 'u8' } };
  const lods = M.lods.map((L) => { const g = new Uint16Array(L); if (es) for (let i = 0; i < g.length; i += 3) { const q = g[i + 1]; g[i + 1] = g[i + 2]; g[i + 2] = q; } return { off: mete(g), n: g.length, t: 'u16' }; });
  // los huesos y la inversa de su reposo
  const huesos = hu.map((b) => ({ n: nom(b.n), p: b.p, t: ap(b.t).map(R5), q: qE(b.q).map(R5) })), inv = new Float32Array(nh * 16), G = []; huesos.forEach((h, i) => { const P = h.p < 0 ? null : G[h.p], q = P ? qMul(P.q, h.q) : h.q, p = P ? sum(P.p, qGira(P.q, h.t)) : h.t; G.push({ q, p }); const qi = qInv(q), ex = qGira(qi, [1, 0, 0]), ey = qGira(qi, [0, 1, 0]), ez = qGira(qi, [0, 0, 1]), t = qGira(qi, por(p, -1)); inv.set([...ex, 0, ...ey, 0, ...ez, 0, ...t, 1], i * 16); }); const oi = mete(inv);
  // los clips: por cuadro, la pelvis corrida (3 x f32) y un giro por hueso (4 x i16)
  const conPista = new Set(hechos.flatMap(({ H }) => [...H.pis.keys()])); let ceros = null; // (si un clip corre un hueso, todos llevan su pista: así al pasar de uno a otro la mezcla sale de cero y no salta)
  const clips = hechos.map(({ c, H }) => { const F = c.cuadros + 1, paso = 12 + nh * 8, b = new ArrayBuffer(F * paso), dv = new DataView(b); for (let i = 0; i < F; i++) { const o = i * paso; for (let e = 0; e < 3; e++) dv.setFloat32(o + e * 4, H.raiz[i * 3 + e] * (e ? 1 : sx), true); for (let h = 0; h < nh; h++) for (let e = 0; e < 4; e++) dv.setInt16(o + 12 + h * 8 + e * 2, Math.round(lim(H.Q[(i * nh + h) * 4 + e] * (es && (e === 1 || e === 2) ? -1 : 1), -1, 1) * 32767), true); }
    const r = { n: c.n, dur: +c.dur.toFixed(5), fps: +(c.cuadros / c.dur).toFixed(4), cuadros: F, bucle: !!c.bucle, ev: c.ev ?? {}, off: mete(new Uint8Array(b)) }; if (es && r.ev.pie_l !== undefined) r.ev = { ...r.ev, pie_l: r.ev.pie_r, pie_r: r.ev.pie_l }; if (c.zancada) r.zancada = +c.zancada.toFixed(4); if (c.avance) r.avance = +c.avance.toFixed(4); if (conPista.size) r.pistas = [...conPista].map((h) => { const L = H.pis.get(h); if (!L) return { hueso: huesos[h].n, t: (ceros ??= mete(new Float32Array(3 * Math.max(...hechos.map((q) => q.c.cuadros + 1))))) }; const g = new Float32Array(L); if (es) for (let i = 0; i < g.length; i += 3) g[i] = -g[i]; return { hueso: huesos[h].n, t: mete(g) }; }); return r; });
  const J = { v: 1, id: op.id ?? 'cuerpo', alto: +(X.alto * K).toFixed(4), vertices: n, atr, lods, huesos, inv: oi, clips, partes: PARTES, ...ficha(X, nom, huesos, G) };
  let s = JSON.stringify(J), j = new TextEncoder().encode(s); const pad = (4 - (j.length & 3)) & 3; if (pad) { s += ' '.repeat(pad); j = new TextEncoder().encode(s); } const buf = new ArrayBuffer(8 + j.length + off), U = new Uint8Array(buf), dv = new DataView(buf); dv.setUint32(0, 0x31443343, true); dv.setUint32(4, j.length, true); U.set(j, 8); for (const [o, a] of trozos) U.set(a, 8 + j.length + o); return { buf, json: J };
}
/** Lo que el juego necesita para mover lo que cuelga y para saber dónde está la punta del arma. */
function ficha(X, nom, huesos, G) {
  const K = X.K, D = X.D, H = X.H, o = {}, tp = D.HUESOS_TOPE, corr = (n) => X.map.de[n] ?? n;
  o.capsulas = tp.filter(([a, b]) => X.ix.has(corr(a)) && X.ix.has(corr(b))).map(([a, b, r]) => ({ de: nom(corr(a)), a: nom(corr(b)), radio: +(r * (1 + 0.12 * ((H.cu.ancho ?? 1) - 1)) * K).toFixed(4) }));
  const topes = (l) => l.map((i) => tp[i]).filter(([a, b]) => X.ix.has(corr(a)) && X.ix.has(corr(b))).map(([a, b]) => o.capsulas.findIndex((c) => c.de === nom(corr(a)) && c.a === nom(corr(b)))), RIG = { falda: 42, capa: 32, manto: 72, manga: 46, cola: 40, lado: 60, barba: 72 }, TOP = { falda: D.TOPES_DE.falda, capa: D.TOPES_DE.capa, manto: D.TOPES_DE.manto, manga: [2, 3, 4], cola: D.TOPES_DE.pelo, lado: D.TOPES_DE.pelo, barba: [5] };
  o.cadenas = X.cadenas.map((k) => { const t = /_(falda|capa|manto|manga|cola|lado|barba)/.exec(k.n)[1], h = k.h.map((i) => huesos[i].n), u = k.J.length - 1, l = largoV(res(k.J[u].p, k.J[u - 1].p)); return { n: nom(k.n), huesos: h, padre: nom(k.padre), rigidez: RIG[t], radio: +((t === 'falda' ? 0.03 : 0.012) * K).toFixed(4), choca: topes(TOP[t]), punta: +(l * K).toFixed(4) }; });
  if (X.ix.has('arma')) { const q = X.ix.get('arma'), A = H.arma, e = H.arma.grupo.scale.x || 1; o.vara = { hueso: 'arma', mano: huesos[huesos[q].p].n, largo: +((A.largo || 0) * e * K).toFixed(4), punta: [0, +((A.largo || 0) * e * K).toFixed(4), 0], pie: [0, +(pieDe(X) * e * K).toFixed(4), 0], ...(X.luces.length ? { luz: 'luz_vara' } : {}) }; } void G; return o;
}

/** Las hebras del borde deshilachado cuelgan más abajo que el ruedo de su manto (a la talla del dibujo son puntitos, en un cuerpo vivo flotan): cada una sube hasta tocar la tela. */
function coser(X) {
  const S = X.S, P = X.P0, tela = []; for (let i = 0; i < S.n; i++) { const m = S.mallas[S.mi[i]]; if (m.tipo === 3 && m.o.userData.lienzo) tela.push(i); } if (!tela.length) return; const de = S.mallas.map(() => []); for (let i = 0; i < S.n; i++) de[S.mi[i]].push(i); let n = 0; const M = new X.THREE.Matrix4(), v = new X.THREE.Vector3();
  S.mallas.forEach((m, k) => { if (m.piel || m.mov || m.o.userData.lienzo || m.hasta - m.de > 14 || !/spine|clavicle/.test(m.hueso)) return; const L = de[k], ba = m.o.geometry.boundingBox || (m.o.geometry.computeBoundingBox(), m.o.geometry.boundingBox), d3 = [ba.max.x - ba.min.x, ba.max.y - ba.min.y, ba.max.z - ba.min.z].sort((x, y) => x - y); if (d3[1] > 0.0085 || d3[2] < d3[1] * 2.5 || (S.eF[m.de * 3] & 2)) return; let y1 = -9; for (const i of L) y1 = Math.max(y1, P[i * 3 + 1]); // (una hebra es una tira de 7 por 4 milímetros)
    const c = [0, 0, 0]; let w = 0; for (const i of L) if (P[i * 3 + 1] > y1 - 0.004) { for (let e = 0; e < 3; e++) c[e] += P[i * 3 + e]; w++; } for (let e = 0; e < 3; e++) c[e] /= w; let d = 9, b = -1; for (const i of tela) { const q = Math.hypot(P[i * 3] - c[0], (P[i * 3 + 1] - c[1]) * 0.6, P[i * 3 + 2] - c[2]); if (q < d) { d = q; b = i; } } if (d < 0.012 || d > 0.12 || P[b * 3 + 1] < c[1]) return;
    const g = [P[b * 3] - c[0], P[b * 3 + 1] - c[1] + 0.008, P[b * 3 + 2] - c[2]]; M.copy(m.o.matrixWorld).invert(); const e = M.elements, l = [e[0] * g[0] + e[4] * g[1] + e[8] * g[2], e[1] * g[0] + e[5] * g[1] + e[9] * g[2], e[2] * g[0] + e[6] * g[1] + e[10] * g[2]]; for (const i of L) for (let q = 0; q < 3; q++) { S.loc[i * 3 + q] += l[q]; P[i * 3 + q] += g[q]; } m.o.userData.cosida = true; n++; }); void v; X.inf.cosidas = n;
}
/**
 * Lo fino, a la medida en que se lee. El pintor le da el punto a lo marcado `fino` aunque cubra dos novenos de él (los cuernos de una vara, un cristal, los ojos): de ahí que en el dibujo se vea más grueso
 * que su forma. Acá se engorda la forma esa misma media línea, y lo que no llega a medio punto de ancho (una hebra) se lleva a algo más, que si no titila al moverse. Lo que va apoyado en el cuerpo engorda menos que lo que
 * va al aire (en el dibujo solo crece hacia los lados, y acá saldría de la ropa).
 */
function engorda(X) {
  const S = X.S, P = X.P0, G = (X.op.fino ?? 0.0065) / X.K, MIN = (X.op.hebra ?? 0.0125) / X.K, de = S.mallas.map(() => []); for (let i = 0; i < S.n; i++) de[S.mi[i]].push(i); const N = new Float32Array(S.n * 3), D = new Float32Array(S.n * 2); let n = 0;
  S.mallas.forEach((m, k) => { if (m.piel || m.tipo === 1 || m.tipo === 2 || m.o.userData.lienzo) return; let f = 0, t = 0; for (let e = m.de * 3; e < m.hasta * 3; e++) { if (S.eF[e] & 1) f++; t++; } const L = de[k], a = [9, 9, 9], b = [-9, -9, -9]; for (const i of L) for (let q = 0; q < 3; q++) { a[q] = Math.min(a[q], S.loc[i * 3 + q]); b[q] = Math.max(b[q], S.loc[i * 3 + q]); } const E = m.o.matrixWorld.elements, d = [0, 1, 2].map((q) => (b[q] - a[q]) * Math.hypot(E[q * 4], E[q * 4 + 1], E[q * 4 + 2])).sort((x, y) => x - y);
    const g = f * 2 > t ? G * (m.mov ? 1 : /Head|neck/.test(m.hueso) ? 0.6 : 0.22) : m.o.userData.cosida && d[1] < MIN ? (MIN - d[1]) / 2 : 0; if (g <= 0) return; n++; // (cada punto se corre por el medio de las caras que lo rodean, lo justo para que cada cara avance `g`)
    for (let q = m.de; q < m.hasta; q++) { const [i, j, l] = [S.tri[q * 3], S.tri[q * 3 + 1], S.tri[q * 3 + 2]], u = [P[j * 3] - P[i * 3], P[j * 3 + 1] - P[i * 3 + 1], P[j * 3 + 2] - P[i * 3 + 2]], v = [P[l * 3] - P[i * 3], P[l * 3 + 1] - P[i * 3 + 1], P[l * 3 + 2] - P[i * 3 + 2]], c = cruz(u, v), h = largoV(c); if (h < 1e-10) continue; for (const w of [i, j, l]) for (let e = 0; e < 3; e++) N[w * 3 + e] += c[e]; }
    for (const i of L) { const h = Math.hypot(N[i * 3], N[i * 3 + 1], N[i * 3 + 2]) || 1; for (let e = 0; e < 3; e++) N[i * 3 + e] /= h; } for (let q = m.de; q < m.hasta; q++) { const [i, j, l] = [S.tri[q * 3], S.tri[q * 3 + 1], S.tri[q * 3 + 2]], c = uni(cruz([P[j * 3] - P[i * 3], P[j * 3 + 1] - P[i * 3 + 1], P[j * 3 + 2] - P[i * 3 + 2]], [P[l * 3] - P[i * 3], P[l * 3 + 1] - P[i * 3 + 1], P[l * 3 + 2] - P[i * 3 + 2]])); for (const w of [i, j, l]) { D[w * 2] += c[0] * N[w * 3] + c[1] * N[w * 3 + 1] + c[2] * N[w * 3 + 2]; D[w * 2 + 1]++; } }
    const M = new X.THREE.Matrix4().copy(m.o.matrixWorld).invert().elements; for (const i of L) { const co = lim(D[i * 2] / (D[i * 2 + 1] || 1), 0.45, 1), r = g / co, v = [N[i * 3] * r, N[i * 3 + 1] * r, N[i * 3 + 2] * r]; for (let q = 0; q < 3; q++) { P[i * 3 + q] += v[q]; S.loc[i * 3 + q] += M[q] * v[0] + M[4 + q] * v[1] + M[8 + q] * v[2]; } } }); X.inf.finos = n;
}
/** En qué cuadros de cada clip se mira qué queda a la vista (los que más destapan: parada, andando, con los brazos arriba, rodando, en el piso). */
const MIRA = (n, N) => { const f = { quieto: [0], caminar: [0, 0.35, 0.7], correr: [0, 0.5], atacar_1: [0.3], atacar_2: [0.52], atacar_3: [0.3], lanzar: [0.45], al_cielo: [0.4], nova: [0.62], rodar: [0.3, 0.55], morir_1: [1], levantarse: [0.3] }[n] ?? []; return f.map((q) => Math.round(q * N)); };
/** Cuándo apoya cada pie (en segundos) y cuánto patina: apoyado, el pie va hacia atrás lo mismo que el cuerpo hacia adelante. */
function pisadas(X, c, G) {
  const N = c.cuadros, v = (c.zancada * X.K0) / c.dur, ix = (n) => X.orden.indexOf(n); c.ev ||= {}; for (const s of ['l', 'r']) { const f = ix('foot_' + s), b = ix('ball_' + s); if (f < 0 || b < 0) continue; const z = [], y = []; for (let i = 0; i < N; i++) { z.push(G.hu[i][b].p[2]); y.push(Math.min(G.hu[i][b].p[1] - X.R0['ball_' + s].p[1], G.hu[i][f].p[1] - X.R0['foot_' + s].p[1])); }
    // apoyado: abajo y yéndose para atrás al paso del cuerpo
    const dv = z.map((q, i) => ((z[(i + 1) % N] - z[(i + N - 1) % N]) * N) / (2 * c.dur)), y0 = Math.min(...y), pi = dv.map((d, i) => d < -0.55 * v && y[i] < y0 + 0.045); let k = -1; for (let i = 0; i < N; i++) if (pi[i] && !pi[(i + N - 1) % N] && (k < 0 || pi[(i + 2) % N])) k = i; if (k < 0) continue; c.ev['pie_' + s] = +((k / N) * c.dur).toFixed(4); let m = 0, q = 0; for (let i = 0; i < N; i++) if (pi[i] && pi[(i + 1) % N] && pi[(i + N - 1) % N]) { m += Math.abs(dv[i] + v); q++; } (X.inf.patina ||= {})[c.n + '_' + s] = [+((m / Math.max(1, q) / v) * 100).toFixed(1), q]; }
}
/**
 * El cuerpo entero en un `.c3d`: `{ buf, json, ms, inf }`. `def` es lo mismo que pide `__armar`. `op.clips` puede ser la lista o una función que la da con el cuerpo ya armado
 * (el paso firme se mide con el cuerpo de verdad). Ver las opciones arriba.
 */
export async function extraer3d(def, op = {}) {
  const D = window.__dentro, THREE = D.THREE, ms = {}, t00 = performance.now(); let t = t00; const paso = (n) => { const q = performance.now(); ms[n] = +(q - t).toFixed(1); t = q; };
  window.__armar(def); const H = D.cuerpo(), X = { D, H, THREE, op, ms, inf: {}, tope: op.huesos ?? 78, nRc: (rc) => rc.cuadros.length }, cero = (X.cero = Object.values(H.hueso).map((b) => [b, b.position.clone(), b.quaternion.clone(), b.scale.clone()])); paso('armar');
  D.escalar(); H.escVuelo = true; D.telaQuieta(); D.tramar(); X.map = mapaHuesos(H); X.orden = X.map.orden;
  // lo que va en la mano tiene su hueso
  X.moviles = []; X.lleva = {}; for (const [n, g] of [['arma', H.arma?.grupo], ['escudo', H.escudoG], ['antorcha', H.antorcha]]) if (g) { let h = g.parent; while (h && !h.isBone) h = h.parent; X.moviles.push([n, g]); X.lleva[n] = X.map.de[h?.name] ?? 'hand_r'; }
  // parado, para saber cuánto mide (de la coronilla al piso, sin el arma)
  const mide = (rc) => { posa(X, { rc, bucle: true }, 0); const S = (X.S ||= sopa(X)), esc = H.raiz.scale.x, P = sitios(X, matrices(X), null, esc, false); let a = 0; for (let i = 0; i < S.n; i++) if (!S.mallas[S.mi[i]].mov && P[i * 3 + 1] > a) a = P[i * 3 + 1]; return { alto: a, esc }; };
  const clips = typeof op.clips === 'function' ? await op.clips(window, mide) : op.clips; { const m = mide(clips[0].rc); X.alto = m.alto; X.esc = m.esc; X.inf.altoDibujo = +(m.alto * m.esc / 16 * 19.6).toFixed(1); } X.K = (op.metros ?? 1.75) / X.alto; X.K0 = 1 / (X.K * (op.metro ?? 2.19)); const S = X.S, S0 = X.esc; paso('recetas');
  posa(X, clips[0], 0); const mano = X.moviles.map(([, g]) => [g, g.position.clone(), g.quaternion.clone(), g.scale.clone()]), sitio = new Map(Object.entries(H.hueso).filter(([n]) => n !== 'root' && n !== 'pelvis').map(([, b]) => [b, b.position.clone()]));
  // el reposo: los brazos en cruz, los pies en el piso y el arma en la mano como la lleva parada. Lo que la figura estira o encoge ya va puesto: cada hueso está donde lo ponen los clips (que traen el
  // hombro y el brazo a otra medida que el maniquí), así un clip es solo giros
  for (const [b, p, q, s] of cero) { b.position.copy(sitio.get(b) ?? p); b.quaternion.copy(q); b.scale.copy(s); } for (const [n, k] of Object.entries(H.cu.escalaHueso || {})) H.hueso[n]?.scale.setScalar(k); { const k = op.cabeza ?? clips[0].rc.cabeza; if (k && k !== 1) H.hueso.Head.scale.setScalar(k); } for (const [g, p, q, s] of mano) { g.position.copy(p); g.quaternion.copy(q); g.scale.copy(s); }
  H.raiz.scale.setScalar(1); H.raiz.quaternion.identity(); H.raiz.position.set(0, D.piernasAlza(), 0); H.raiz.updateMatrixWorld(true); X.P0 = sitios(X, matrices(X), null, 1, false); X.R0 = {}; for (const n of X.orden) X.R0[n] = deMat(H.hueso[n].matrixWorld.elements); for (const [n, g] of X.moviles) X.R0[n] = deMat(g.matrixWorld.elements);
  coser(X); engorda(X);
  // la luz de la vara: el medio de lo que brilla en ella
  X.luces = []; if (H.arma?.grupo) { const c = [0, 0, 0]; let w = 0; S.mallas.forEach((m) => { if (m.mov !== 'arma') return; for (let e = m.de * 3; e < m.hasta * 3; e++) if ((S.eF[e] & 2) || D.EMISIVOS.test(D.nombres[S.eM[e]])) { const v = S.tri[e] * 3; for (let q = 0; q < 3; q++) c[q] += X.P0[v + q]; w++; } }); const pu = new THREE.Vector3(0, H.arma.largo || 0, 0).applyMatrix4(H.arma.grupo.matrixWorld); X.luces.push(['luz_vara', 'arma', w ? por(c, 1 / w) : [pu.x, pu.y, pu.z]]); }
  X.fijos = X.orden.length + X.moviles.length + X.luces.length; cadenas(X); esqueleto(X); paso('reposo y cadenas');
  // los clips
  const hechos = [], poses = [], falla = {}; X.poses2 = []; X.posesAO = []; X.fotos = {}; for (const c of clips) { const N = c.cuadros; c.fotos = (c.ve ?? MIRA(c.n, N)).slice(); for (const [n, i] of op.testigos || []) if (n === c.n && !c.fotos.includes(i)) c.fotos.push(i);
    const G = graba(X, c), B = hornea(X, c, G); hechos.push({ c, H: B }); if (c.pisa) pisadas(X, c, G); let m = 0, q = ''; for (const [n, d] of B.falla) if (d > m) { m = d; q = n; } falla[c.n] = [+(m * X.K * 1000).toFixed(1), q]; X.fotos[c.n] = G.fotos; for (const i of c.ve ?? MIRA(c.n, N)) if (G.fotos.has(i)) poses.push(G.fotos.get(i)); }
  const una = (n, k) => { const f = X.fotos[n]; if (!f) return; const L = [...f.values()]; return L[Math.min(L.length - 1, k)]; }; for (const P of [una('quieto', 0), una('correr', 1), una('atacar_1', 0) ?? una('lanzar', 0)]) if (P) X.poses2.push(P); if (!X.poses2.length) X.poses2.push(poses[0]); X.posesAO = [una('quieto', 0) ?? poses[0], una('caminar', 1)].filter(Boolean); X.inf.falla = falla; X.inf.cierre = +((X.cierre || 0) * 180 / Math.PI).toFixed(1); paso('clips');
  const M = await malla(X, poses); t = performance.now(); const r = empaca(X, M, hechos); paso('archivo'); ms.todo = +(performance.now() - t00).toFixed(1);
  Object.assign(X.inf, { huesos: X.hu.length, plan: X.plan, K: +X.K.toFixed(5), escala: +S0.toFixed(4), lods: r.json.lods.map((l) => l.n / 3), vertices: M.n, bytes: r.buf.byteLength });
  // (pruebas) dónde deja el pintor cada punto de la malla en los cuadros pedidos, en metros del archivo
  if (op.testigos) r.testigos = op.testigos.filter(([n, i]) => X.fotos[n]?.has(i)).map(([n, i]) => { const P = X.fotos[n].get(i), o = new Float32Array(M.n * 3); for (let v = 0; v < M.n; v++) { const a = M.org[v] * 3; o[v * 3] = P[a] * X.K * (op.espejo ? -1 : 1); o[v * 3 + 1] = P[a + 1] * X.K; o[v * 3 + 2] = P[a + 2] * X.K; } return { n, i, P: o }; });
  return { ...r, ms, inf: X.inf };
}
