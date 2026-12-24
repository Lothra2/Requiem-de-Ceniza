// (jefes como su retrato, 24 dic 2026) El escultor del B: masas que se funden (un campo de distancias) pasadas a malla, tela con
// caída, dientes en el ruedo y mechones. Los jefes de acto se armaban con esferas y cajas pegadas al maniquí (la cabeza de Khamer-Ul
// era una bola dorada); con esto se esculpen caras, costillas, barbas y cuernos de una sola pieza, con el hueco oscuro y el canto claro
// puestos en el tono de cada vértice. Vive aparte de pintar_b.html (la página que carga el juego): solo lo trae el horneador
// (`__cargarJefes`), y lo usa jefes_b.js.
//
// Todo va en el espacio del maniquí de pie en T (metros, mira a +Z, la izquierda es +X, los brazos a lo largo de X a 1,441 de alto).

export function crearEscultor(T) {
  const { THREE, V, cod, MAT_ID } = T;
  const H = () => T.cuerpo();

  // ------------------------------------------------------------------ las formas
  /** Elipsoide: centro, radios (número o [x, y, z]) y lo demás (`k` lo ancho de la fusión, `m` material, `t` tono, `fl` banderas, `op`). */
  const el = (c, r, o = {}) => ({ f: 'e', c, r: typeof r === 'number' ? [r, r, r] : r, ...o });
  /** Cápsula que se afina de `a` a `b`. `ap` y `n`: aplastada a lo largo de n. */
  const cp = (a, b, r0, r1 = r0, o = {}) => ({ f: 'c', a, b, r0, r1, ...o });
  /** Caja redondeada: centro, medias medidas, `re` el redondeo, `g` el giro. */
  const cj = (c, h, o = {}) => ({ f: 'b', c, h, re: o.re ?? 0.006, ...o });
  /** Aro (el eje es Y antes de girar): centro, radio y grueso. `arco`: solo un tramo (radianes a cada lado de +Z). */
  const ar = (c, R, r, o = {}) => ({ f: 't', c, R, r, ...o });
  /** Hebra: puntos con su radio [[x, y, z, r], ...] (mechones, tendones, raíces, vendas con `ap` y `n`). */
  const he = (pts, o = {}) => ({ f: 'k', pts, ...o });
  /** Curva suave por puntos de control [[x,y,z,r],...] con `n` tramos (para pasar a `he`). */
  const curva = (pts, n = 10) => { const P = pts.map((p) => V(p[0], p[1], p[2])), c = new THREE.CatmullRomCurve3(P, false, 'centripetal'), L = []; for (let i = 0; i <= n; i++) { const u = i / n, q = c.getPoint(u), w = u * (pts.length - 1), j = Math.min(pts.length - 2, Math.floor(w)), t = w - j; L.push([q.x, q.y, q.z, pts[j][3] + (pts[j + 1][3] - pts[j][3]) * t]); } return L; };

  const _q = new THREE.Quaternion(), _e = new THREE.Euler();
  /** Deja cada forma lista: su giro al revés y la esfera que la encierra. */
  function preparar(p, kg) {
    const o = { ...p, k: p.k ?? kg, op: p.op || '+' };
    const rot = (g) => { _e.set(g[0], g[1], g[2]); _q.setFromEuler(_e).invert(); const m = new THREE.Matrix4().makeRotationFromQuaternion(_q).elements; return [m[0], m[4], m[8], m[1], m[5], m[9], m[2], m[6], m[10]]; };
    if (o.g) o.Q = rot(o.g);
    if (o.f === 'e') { o.bc = o.c; o.br = Math.max(...o.r); }
    else if (o.f === 'c') { o.bc = [(o.a[0] + o.b[0]) / 2, (o.a[1] + o.b[1]) / 2, (o.a[2] + o.b[2]) / 2]; o.br = Math.hypot(o.b[0] - o.a[0], o.b[1] - o.a[1], o.b[2] - o.a[2]) / 2 + Math.max(o.r0, o.r1); }
    else if (o.f === 'b') { o.bc = o.c; o.br = Math.hypot(...o.h); }
    else if (o.f === 't') { o.bc = o.c; o.br = o.R + o.r; }
    else if (o.f === 'k') { let a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9]; for (const q of o.pts) for (let i = 0; i < 3; i++) { a[i] = Math.min(a[i], q[i] - q[3]); b[i] = Math.max(b[i], q[i] + q[3]); } o.bc = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]; o.br = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 2;
      const S = []; for (let i = 0; i + 1 < o.pts.length; i++) { const A = o.pts[i], B = o.pts[i + 1], d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], L2 = d[0] * d[0] + d[1] * d[1] + d[2] * d[2]; S.push([A[0], A[1], A[2], d[0], d[1], d[2], L2 > 1e-12 ? 1 / L2 : 0, A[3], B[3] - A[3]]); } o.S = S; }
    else if (o.f === 'x') { /* función propia: trae bc y br */ }
    return o;
  }
  /** La distancia de un punto a una forma (negativa adentro). */
  function dist(p, x, y, z) {
    if (p.f === 'c' || p.f === 'k') {
      const S = p.f === 'c' ? (p.S1 ||= [[p.a[0], p.a[1], p.a[2], p.b[0] - p.a[0], p.b[1] - p.a[1], p.b[2] - p.a[2], 1 / Math.max(1e-12, (p.b[0] - p.a[0]) ** 2 + (p.b[1] - p.a[1]) ** 2 + (p.b[2] - p.a[2]) ** 2), p.r0, p.r1 - p.r0]]) : p.S;
      let m = 1e9; for (let i = 0; i < S.length; i++) { const s = S[i], ax = x - s[0], ay = y - s[1], az = z - s[2]; let t = (ax * s[3] + ay * s[4] + az * s[5]) * s[6]; t = t < 0 ? 0 : t > 1 ? 1 : t;
        let dx = ax - s[3] * t, dy = ay - s[4] * t, dz = az - s[5] * t; const r = s[7] + s[8] * t; let d;
        if (p.ap) { const n = p.n, q = dx * n[0] + dy * n[1] + dz * n[2]; const e = q / p.ap - q; dx += n[0] * e; dy += n[1] * e; dz += n[2] * e; d = (Math.sqrt(dx * dx + dy * dy + dz * dz) - r) * Math.min(1, p.ap * 1.4); }
        else d = Math.sqrt(dx * dx + dy * dy + dz * dz) - r;
        if (d < m) m = d; } return m; }
    if (p.f === 'x') return p.fn(x, y, z);
    let lx = x - p.c[0], ly = y - p.c[1], lz = z - p.c[2];
    if (p.Q) { const R = p.Q, a = R[0] * lx + R[1] * ly + R[2] * lz, b = R[3] * lx + R[4] * ly + R[5] * lz; lz = R[6] * lx + R[7] * ly + R[8] * lz; lx = a; ly = b; }
    if (p.f === 'e') { const r = p.r, a = lx / r[0], b = ly / r[1], c = lz / r[2], k0 = Math.sqrt(a * a + b * b + c * c); if (k0 < 1e-6) return -Math.min(r[0], r[1], r[2]); const a2 = a / r[0], b2 = b / r[1], c2 = c / r[2]; return k0 * (k0 - 1) / Math.sqrt(a2 * a2 + b2 * b2 + c2 * c2); }
    if (p.f === 'b') { const re = p.re, qx = Math.abs(lx) - p.h[0] + re, qy = Math.abs(ly) - p.h[1] + re, qz = Math.abs(lz) - p.h[2] + re, mx = Math.max(qx, 0), my = Math.max(qy, 0), mz = Math.max(qz, 0); return Math.sqrt(mx * mx + my * my + mz * mz) + Math.min(Math.max(qx, qy, qz), 0) - re; }
    if (p.f === 't') { const h = Math.sqrt(lx * lx + lz * lz); if (p.arco && Math.abs(Math.atan2(lx, lz)) > p.arco) { const s = lx < 0 ? -1 : 1, ex = Math.sin(p.arco) * p.R * s, ez = Math.cos(p.arco) * p.R; return Math.hypot(lx - ex, ly, lz - ez) - p.r; } const q = h - p.R; return Math.sqrt(q * q + (ly / (p.ap || 1)) ** 2) - p.r; }
    return 1e9;
  }
  /** El campo entero en un punto. */
  function campoDe(prims, rug) {
    const n = prims.length;
    const f = (x, y, z) => { let d = 1e9;
      for (let i = 0; i < n; i++) { const p = prims[i], bx = x - p.bc[0], by = y - p.bc[1], bz = z - p.bc[2], b = Math.sqrt(bx * bx + by * by + bz * bz) - p.br;
        if (p.op === '+') { if (b > d + p.k + 0.002) continue; let e = dist(p, x, y, z); if (p.rug) e += p.rug[0] * (T.fbmV(x * p.rug[1], y * p.rug[1], z * p.rug[1]) - 0.5) * 2;
          if (d > 1e8) { d = e; continue; } const k = p.k; if (k > 1e-6) { const h = Math.max(k - Math.abs(d - e), 0) / k; d = Math.min(d, e) - h * h * k * 0.25; } else d = Math.min(d, e); }
        else if (p.op === '-') { if (b > 0.0 && -b < d - p.k - 0.002) continue; const e = -dist(p, x, y, z), k = p.k; if (k > 1e-6) { const h = Math.max(k - Math.abs(d - e), 0) / k; d = Math.max(d, e) + h * h * k * 0.25; } else d = Math.max(d, e); }
        else if (p.op === '&') { d = Math.max(d, dist(p, x, y, z)); } }
      if (rug) d += rug[0] * (T.fbmV(x * rug[1], y * rug[1] + 3.3, z * rug[1]) - 0.5) * 2;
      return d; };
    /** De qué forma es la superficie en un punto (para el material): la de '+' más cercana, o la que cava ahí si trae material. */
    const quien = (x, y, z) => { let m = 1e9, g = prims[0]; for (const p of prims) { if (p.op !== '+') continue; const bx = x - p.bc[0], by = y - p.bc[1], bz = z - p.bc[2]; if (Math.sqrt(bx * bx + by * by + bz * bz) - p.br > m) continue; const e = dist(p, x, y, z) - (p.gana || 0); if (e < m) { m = e; g = p; } }
      for (const p of prims) if (p.op === '-' && p.m && Math.abs(dist(p, x, y, z)) < (p.borde ?? 0.006)) return p; return g; };
    return { f, quien };
  }
  /**
   * Esculpe las formas y las pega a un hueso (o al cuerpo entero con pesos, `hueso: 'piel'`).
   * o: { paso (m), m, t, fl (de lo que no lo trae), k (fusión por omisión), rug: [cuánto, frecuencia], hueco (cuánto oscurece lo hondo),
   *      canto (cuánto aclara el canto), tinte: (p, n, forma) => tono de más o [material, tono], pesos: { solo: /regex de huesos/ } }
   */
  function esculpir(hueso, formas, o = {}) {
    const kg = o.k ?? 0.012, prims = formas.filter(Boolean).map((p) => preparar(p, kg)), { f, quien } = campoDe(prims, o.rug), h = o.paso ?? 0.011;
    let a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9]; for (const p of prims) if (p.op === '+') { const R = p.f === 'e' && !p.Q ? p.r : [p.br, p.br, p.br]; for (let i = 0; i < 3; i++) { a[i] = Math.min(a[i], p.bc[i] - R[i]); b[i] = Math.max(b[i], p.bc[i] + R[i]); } }
    const mg = h * 2 + kg * 0.3 + (o.rug ? o.rug[0] : 0); for (let i = 0; i < 3; i++) { a[i] -= mg; b[i] += mg; }
    const N = [0, 1, 2].map((i) => Math.max(4, Math.ceil((b[i] - a[i]) / h) + 1)), nx = N[0], ny = N[1], nz = N[2], G = new Float32Array(nx * ny * nz).fill(1), ix = (i, j, k) => i + nx * (j + ny * k);
    // por bloques de 5 celdas: lejos de la superficie no se mide
    const B = 5; for (let kz = 0; kz < nz; kz += B) for (let ky = 0; ky < ny; ky += B) for (let kx = 0; kx < nx; kx += B) {
      const cx = a[0] + (kx + (B - 1) / 2) * h, cy = a[1] + (ky + (B - 1) / 2) * h, cz = a[2] + (kz + (B - 1) / 2) * h, d = f(cx, cy, cz), lejos = Math.abs(d) > B * h * 0.95 * 1.6 + (o.rug ? o.rug[0] : 0);
      for (let k = kz; k < Math.min(nz, kz + B); k++) for (let j = ky; j < Math.min(ny, ky + B); j++) for (let i = kx; i < Math.min(nx, kx + B); i++) G[ix(i, j, k)] = lejos ? d : f(a[0] + i * h, a[1] + j * h, a[2] + k * h); }
    // superficie por redes: un vértice por celda que cruza el cero
    const idx = new Int32Array(nx * ny * nz).fill(-1), P = [], g = new Float32Array(8);
    for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
      let m = 0; for (let q = 0; q < 8; q++) { g[q] = G[ix(i + (q & 1), j + ((q >> 1) & 1), k + (q >> 2))]; if (g[q] < 0) m |= 1 << q; }
      if (m === 0 || m === 255) continue; let sx = 0, sy = 0, sz = 0, c = 0;
      for (let e = 0; e < 12; e++) { const [q0, q1] = ARISTAS[e]; if (((m >> q0) & 1) === ((m >> q1) & 1)) continue; const t = g[q0] / (g[q0] - g[q1]); sx += (q0 & 1) + ((q1 & 1) - (q0 & 1)) * t; sy += ((q0 >> 1) & 1) + (((q1 >> 1) & 1) - ((q0 >> 1) & 1)) * t; sz += (q0 >> 2) + ((q1 >> 2) - (q0 >> 2)) * t; c++; }
      idx[ix(i, j, k)] = P.length / 3; P.push(a[0] + (i + sx / c) * h, a[1] + (j + sy / c) * h, a[2] + (k + sz / c) * h); }
    const nv = P.length / 3, Nn = new Float32Array(nv * 3), To = new Float32Array(nv), ep = h * 0.6, hu = o.hueco ?? 0.32, ca = o.canto ?? 0.16, ho = o.radio ?? h * 3.2;
    for (let i = 0; i < nv; i++) { let x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2]; let dx = f(x + ep, y, z) - f(x - ep, y, z), dy = f(x, y + ep, z) - f(x, y - ep, z), dz = f(x, y, z + ep) - f(x, y, z - ep); const L = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1; dx /= L; dy /= L; dz /= L;
      const d0 = f(x, y, z); x -= dx * d0; y -= dy * d0; z -= dz * d0; P[i * 3] = x; P[i * 3 + 1] = y; P[i * 3 + 2] = z; // (pegado a la superficie de verdad)
      Nn[i * 3] = dx; Nn[i * 3 + 1] = dy; Nn[i * 3 + 2] = dz;
      const hondo = Math.max(0, Math.min(1, 1 - f(x + dx * ho, y + dy * ho, z + dz * ho) / ho)), filo = Math.max(0, Math.min(1, 1 + f(x - dx * ho * 0.6, y - dy * ho * 0.6, z - dz * ho * 0.6) / (ho * 0.6)));
      To[i] = -hu * hondo + ca * Math.max(0, filo - 0.25) * 1.33; }
    const pos = [], nor = [], col = [], vs = [], vv = V(), nn = V();
    const cara = (i0, i1, i2) => { const c = [0, 1, 2].map((q) => (P[i0 * 3 + q] + P[i1 * 3 + q] + P[i2 * 3 + q]) / 3), p = quien(c[0], c[1], c[2]); let m = p.m ?? o.m ?? 'piel', t = p.t ?? o.t ?? 0; const fl = p.fl ?? o.fl ?? 0;
      // el sentido: que mire para afuera
      const ux = P[i1 * 3] - P[i0 * 3], uy = P[i1 * 3 + 1] - P[i0 * 3 + 1], uz = P[i1 * 3 + 2] - P[i0 * 3 + 2], wx = P[i2 * 3] - P[i0 * 3], wy = P[i2 * 3 + 1] - P[i0 * 3 + 1], wz = P[i2 * 3 + 2] - P[i0 * 3 + 2];
      const fx = uy * wz - uz * wy, fy = uz * wx - ux * wz, fz = ux * wy - uy * wx, s = fx * Nn[i0 * 3] + fy * Nn[i0 * 3 + 1] + fz * Nn[i0 * 3 + 2]; const T3 = s < 0 ? [i0, i2, i1] : [i0, i1, i2];
      // (el material va por cara; el tono, por vértice: así las vendas, las rajas y las cuentas salen con el borde limpio y no en dientes)
      let tv = null; if (o.tinte) { vv.set(c[0], c[1], c[2]); nn.set(Nn[i0 * 3], Nn[i0 * 3 + 1], Nn[i0 * 3 + 2]); const tm = o.tinte(vv, nn, p); if (Array.isArray(tm)) m = tm[0];
        tv = T3.map((i) => { vv.set(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); nn.set(Nn[i * 3], Nn[i * 3 + 1], Nn[i * 3 + 2]); const q = o.tinte(vv, nn, p); return Array.isArray(q) ? (q[1] ?? t) : t + (q || 0); }); }
      T3.forEach((i, q) => { pos.push(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); nor.push(Nn[i * 3], Nn[i * 3 + 1], Nn[i * 3 + 2]); col.push(...cod(m, (tv ? tv[q] : t) + To[i] * (p.liso ? 0.4 : 1), fl)); vs.push(i); }); };
    for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) { const s0 = G[ix(i, j, k)] < 0;
      if (j > 0 && k > 0 && (G[ix(i + 1, j, k)] < 0) !== s0) cuad(idx[ix(i, j, k)], idx[ix(i, j - 1, k)], idx[ix(i, j - 1, k - 1)], idx[ix(i, j, k - 1)]);
      if (i > 0 && k > 0 && (G[ix(i, j + 1, k)] < 0) !== s0) cuad(idx[ix(i, j, k)], idx[ix(i - 1, j, k)], idx[ix(i - 1, j, k - 1)], idx[ix(i, j, k - 1)]);
      if (i > 0 && j > 0 && (G[ix(i, j, k + 1)] < 0) !== s0) cuad(idx[ix(i, j, k)], idx[ix(i - 1, j, k)], idx[ix(i - 1, j - 1, k)], idx[ix(i, j - 1, k)]); }
    function cuad(p, q, r, s) { if (p < 0 || q < 0 || r < 0 || s < 0) return; cara(p, q, r); cara(p, r, s); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    return hueso === 'geo' ? geo : ponerMalla(hueso, geo, o, P, vs);
  }
  const ARISTAS = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  /** Pega una geometría ya pintada a un hueso, o al cuerpo entero con los pesos de la piel más cercana (`'piel'`). */
  function ponerMalla(hueso, geo, o = {}, P = null, vs = null) {
    const h = H();
    if (hueso !== 'piel') { const m = new THREE.Mesh(geo, MAT_ID); h.raiz.add(m); m.updateMatrixWorld(true); h.hueso[hueso].attach(m); return m; }
    const m0 = h.raiz.getObjectByProperty('isSkinnedMesh', true), inv = m0.matrixWorld.clone().invert(), pos = geo.attributes.position, n = pos.count, v = V(), sk = m0.skeleton;
    if (!P) { P = []; vs = []; const mapa = new Map(); for (let i = 0; i < n; i++) { const c = `${Math.round(pos.getX(i) * 2000)},${Math.round(pos.getY(i) * 2000)},${Math.round(pos.getZ(i) * 2000)}`; let q = mapa.get(c); if (q === undefined) { q = P.length / 3; mapa.set(c, q); P.push(pos.getX(i), pos.getY(i), pos.getZ(i)); } vs.push(q); } }
    const { bi, bw } = pesosDe(P, o.pesos), nv = P.length / 3; void nv;
    const si = new Uint16Array(n * 4), sw = new Float32Array(n * 4); for (let i = 0; i < n; i++) { const q = vs[i]; for (let k = 0; k < 4; k++) { si[i * 4 + k] = bi[q * 4 + k]; sw[i * 4 + k] = bw[q * 4 + k]; } v.fromBufferAttribute(pos, i).applyMatrix4(inv); pos.setXYZ(i, v.x, v.y, v.z); }
    const nm = new THREE.Matrix3().getNormalMatrix(inv), no = geo.attributes.normal; for (let i = 0; i < n; i++) { v.fromBufferAttribute(no, i).applyMatrix3(nm).normalize(); no.setXYZ(i, v.x, v.y, v.z); }
    geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
    const s = new THREE.SkinnedMesh(geo, MAT_ID); s.frustumCulled = false; m0.parent.add(s); s.bind(sk, m0.bindMatrix); return s;
  }
  /** Los pesos de la piel del maniquí que cada punto tiene más cerca (seis vecinos). `solo`: solo esos huesos; `fn(p) => {hueso: peso}` a mano. */
  let MUESTRA = null;
  function muestra() { const h = H(); if (MUESTRA && MUESTRA.h === h) return MUESTRA; const L = [], v = V(); h.raiz.updateMatrixWorld(true);
    // (del maniquí entero: al cuerpo ya armado se le quitaron las regiones que se esculpen)
    const aqui = h.raiz.getObjectByProperty('isSkinnedMesh', true).skeleton.bones.map((b) => b.name); // (cada malla del maniquí trae sus huesos en su orden: el índice se pasa por el nombre)
    const B = T.base(); B.updateMatrixWorld(true); B.traverse((o) => { if (!o.isSkinnedMesh) return; const mapa = o.skeleton.bones.map((b) => Math.max(0, aqui.indexOf(b.name))), g = o.geometry, p = g.attributes.position, si = g.attributes.skinIndex, sw = g.attributes.skinWeight; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); L.push([v.x, v.y, v.z, [0, 1, 2, 3].map((k) => mapa[si.getComponent(i, k)]), [0, 1, 2, 3].map((k) => sw.getComponent(i, k))]); } });
    const c = 0.06, M = new Map(); for (const q of L) { const k = `${Math.floor(q[0] / c)},${Math.floor(q[1] / c)},${Math.floor(q[2] / c)}`; (M.get(k) || M.set(k, []).get(k)).push(q); } MUESTRA = { h, L, M, c }; return MUESTRA; }
  function pesosDe(P, ps = {}) {
    const h = H(), sk = h.raiz.getObjectByProperty('isSkinnedMesh', true).skeleton, nb = sk.bones.length, nombre = sk.bones.map((b) => b.name), ib = (n) => nombre.indexOf(n), n = P.length / 3, bi = new Uint16Array(n * 4), bw = new Float32Array(n * 4), W = new Float32Array(nb);
    const S = ps?.fn ? null : muestra(), ok = nombre.map((x) => !ps?.solo || ps.solo.test(x));
    const vale = (q) => { for (let k = 0; k < 4; k++) if (ok[q[3][k]] && q[4][k] > 0.02) return true; return false; }; // (junto a la muñeca lo más cercano son los dedos: sin esto la punta del antebrazo se iba al pecho)
    for (let i = 0; i < n; i++) { W.fill(0); const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2];
      if (ps?.fn) { const w = ps.fn(V(x, y, z)); for (const [k, q] of Object.entries(w)) { const j = ib(k); if (j >= 0) W[j] += q; } }
      else { const cx = Math.floor(x / S.c), cy = Math.floor(y / S.c), cz = Math.floor(z / S.c); let C = []; for (let r = 1; r < 7 && C.length < 14; r++) { C = []; for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) for (let c = -r; c <= r; c++) { const L = S.M.get(`${cx + a},${cy + b},${cz + c}`); if (L) for (const q of L) if (vale(q)) C.push(q); } } if (!C.length) C = S.L.filter(vale); if (!C.length) C = S.L;
        const D = C.map((q) => [(q[0] - x) ** 2 + (q[1] - y) ** 2 + (q[2] - z) ** 2, q]).sort((a, b) => a[0] - b[0]).slice(0, ps?.vecinos ?? 10);
        for (const [d, q] of D) { const w = 1 / (d + 0.0004); for (let k = 0; k < 4; k++) if (ok[q[3][k]]) W[q[3][k]] += q[4][k] * w; } }
      const O = Array.from(W.keys()).filter((j) => W[j] > 0).sort((a, b) => W[b] - W[a]).slice(0, 4); let s = 0; for (const j of O) s += W[j]; if (!O.length) { O.push(Math.max(0, ib(ps?.sino || 'spine_03'))); W[O[0]] = 1; s = 1; } O.forEach((j, k) => { bi[i * 4 + k] = j; bw[i * 4 + k] = W[j] / s; }); }
    return { bi, bw };
  }

  // ------------------------------------------------------------------ la tela
  /** Una tela: fn(u, v) da el punto (u a lo ancho, v de arriba abajo), con dientes en el ruedo, agujeros y sus pesos.
   *  o: { nu, nv, m (material o fn(p, u, v) => [mat, tono, banderas]), t, pesos: fn(p, u, v) => { hueso: peso }, hu: fn(u, v) => cierto si falta, hueso (si es rígida) } */
  function tela(fn, o) {
    const { nu, nv } = o, h = H(), pos = [], col = [], P = [], W = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const p = fn(i / nu, j / nv); P.push(p); if (o.pesos) W.push(o.pesos(p, i / nu, j / nv)); }
    const N = P.map(() => V()), T3 = [], at = (i, j) => j * (nu + 1) + i, a = V(), b = V();
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { if (o.hu && o.hu((i + 0.5) / nu, (j + 0.5) / nv, i, j)) continue; const p = at(i, j), q = at(i + 1, j), r = at(i + 1, j + 1), s = at(i, j + 1); for (const t of [[p, s, q], [q, s, r]]) { a.copy(P[t[1]]).sub(P[t[0]]); b.copy(P[t[2]]).sub(P[t[0]]); a.cross(b); if (a.lengthSq() < 1e-14) continue; for (const k of t) N[k].add(a); T3.push([t, (i + 0.5) / nu, (j + 0.5) / nv]); } }
    if (o.cerrada) for (let j = 0; j <= nv; j++) { N[at(0, j)].add(N[at(nu, j)]); N[at(nu, j)].copy(N[at(0, j)]); }
    N.forEach((v) => v.normalize()); const nor = [], vs = [];
    for (const [t, u, v] of T3) { const c = V().add(P[t[0]]).add(P[t[1]]).add(P[t[2]]).multiplyScalar(1 / 3), M = typeof o.m === 'function' ? o.m(c, u, v) : [o.m, o.t ?? 0, 0];
      for (const k of t) { const p = P[k], n = N[k]; pos.push(p.x, p.y, p.z); nor.push(n.x, n.y, n.z); const tv = o.tv ? o.tv(p, (k % (nu + 1)) / nu, Math.floor(k / (nu + 1)) / nv) : 0; col.push(...cod(M[0], (M[1] ?? 0) + tv, M[2] ?? 0)); vs.push(k); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    if (o.hueso) return ponerMalla(o.hueso, g);
    const Q = []; for (const p of P) Q.push(p.x, p.y, p.z); const s = ponerMalla('piel', g, { pesos: o.pesos ? { fn: null } : o.pesosDe }, Q, vs); if (o.pesos) { const sk = s.skeleton, si = s.geometry.attributes.skinIndex, sw = s.geometry.attributes.skinWeight; vs.forEach((k, i) => { const w = Object.entries(W[k]).filter((x) => x[1] > 0).sort((x, y) => y[1] - x[1]).slice(0, 4); let t = 0; for (const x of w) t += x[1]; for (let q = 0; q < 4; q++) { si.setComponent(i, q, w[q] ? Math.max(0, sk.bones.findIndex((b) => b.name === w[q][0])) : 0); sw.setComponent(i, q, w[q] ? w[q][1] / t : 0); } }); }
    s.userData.esculpida = true; if (o.cae !== false) (h.telas ||= []).push(s); return s;
  }
  /** Los dientes del ruedo: cuánto se corta cada columna (0 a 1), en jirones de anchos distintos. */
  function jirones(n, hondo, sem, anchos = [2, 6]) { const r = T.rnd(sem), o = new Float32Array(n + 1); let i = 0; while (i <= n) { const w = anchos[0] + Math.floor(r() * (anchos[1] - anchos[0] + 1)), a = r(); for (let k = 0; k < w && i + k <= n; k++) { const t = (k + 0.5) / w; o[i + k] = hondo * (0.25 + 0.75 * a) * (0.35 + 0.65 * Math.abs(t - 0.5) * 2) + hondo * 0.15 * r(); } i += w; } return o; }
  /** Un mechón o tira plana: cinta que sigue los puntos [[x,y,z,ancho],...], con su grueso, mirando afuera de `C`. */
  function mechon(hueso, pts, m, o = {}) { const q = pts.map((p) => V(p[0], p[1], p[2])), w0 = pts[0][3] || 0.02; return T.pieza(H(), hueso, T.cintaCurva(q, w0, (t) => { const w = t * (pts.length - 1), j = Math.min(pts.length - 2, Math.floor(w)); return Math.max(0.03, (pts[j][3] + (pts[j + 1][3] - pts[j][3]) * (w - j)) / w0); }, o.ap ?? 0.5, V(...(o.C || [0, 1.6, 0])), o.ts ?? 14, o.rs ?? 6), m, V(0, 0, 0), [0, 0, 0], [1, 1, 1], o.t ?? 0, o.fl ?? 0); }

  return { el, cp, cj, ar, he, curva, esculpir, ponerMalla, tela, jirones, mechon, campoDe, preparar, dist };
}
