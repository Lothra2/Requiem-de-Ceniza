/**
 * El orden de las piezas contra los cuerpos (7 dic 2026, Rick en el iPhone: la arcanista entre la fuente y una pila de tablas,
 * delante de la carpa redonda, se veía solo la cabeza: "Mi jugador debajo de los objetos? Tiene que ser perfecto, detrás cuando
 * toca, sobre o delante cuando toca").
 *
 * La causa: cada pieza se ordenaba entera con un número (la suma de su celda de adelante), y su dibujo trae horneado lo plano del
 * piso (el disco de tierra, la sombra, la alfombra) mucho más ancho que su huella. Al costado o detrás de una pieza grande el
 * cuerpo sumaba menos que la punta de adelante y la pieza entera, con su disco, se pintaba encima. `profHeroe` corría al héroe a
 * lo sumo 4,5 y las piezas del pueblo grande miden hasta 20 celdas; Thor, la gente y los monstruos no tenían ni eso.
 *
 * Ahora una pieza de dos celdas o más se pinta en tiras de 16 puntos, una por diagonal de celdas (x - y), cada una con la suma
 * de la celda de más adelante de su huella en esa diagonal: lo alto tapa solo a quien está detrás de verdad en esa columna. Y
 * lo plano de cada tira (debajo de la fila más baja que todavía es alta, medida en el alto horneado: `suelo_sprite.json`,
 * t3201_suelo_sprite.py) se pinta con lo plano del piso: nunca tapa un cuerpo. Sin DOM: lo usa escena.ts y la prueba t3200.
 */
export interface Tira { a: number; b: number; prof: number; y1: number; y0?: number; capa?: boolean }
export interface Recorte { a: number; b: number; y0: number }
export interface Partes { tiras: Tira[]; suelo: Recorte[] }

let SUELO: Record<string, string> | null = null;
export const fijarSuelo = (s: Record<string, string>) => { SUELO = s; };
// (lo de atrás dentro de cada tira: t3202_capas_sprite.py. Por tira cruda, los tramos de filas que van más atrás que la tira)
let CAPAS: Record<string, (number | string | null)[]> | null = null;
export const fijarCapas = (c: Record<string, (number | string | null)[]>) => { CAPAS = c; };
/** ¿Ya llegaron las dos tablas? (lo que se guarda calculado sin ellas se vuelve a calcular) */
export const ordenListo = () => !!(SUELO && CAPAS);
type Tramo = { y: number; p: number | null };
const cacheCapas = new Map<string, (Tramo[][] | null)[] | null>();
/** Los tramos de cada tira cruda de la pieza (null: la tira va entera con su número). */
/** Los tramos de cada tira cruda de la pieza (null: la tira va entera con su número). Una tira de las piezas finas viene partida
 *  en columnas de 4 puntos (cada una con sus tramos; vacía: con el número de la tira). */
export function capasDe(clave: string): (Tramo[][] | null)[] | null {
  let c = cacheCapas.get(clave); if (c !== undefined) return c;
  if (!CAPAS) return null;
  const e = CAPAS[clave];
  if (!e) c = null;
  else {
    const banda = (e[0] as number) % 1000; c = []; (c as any).sw = Math.floor((e[0] as number) / 1000) || 4;
    for (let i = 1; i < e.length; i++) {
      const t = e[i] as string | null; if (!t) { c.push(null); continue; }
      c.push(t.split('/').map((u) => {
        const tr: Tramo[] = [];
        for (let k = 0; k + 3 < u.length; k += 4) {
          const y = (B64.indexOf(u[k]) * 64 + B64.indexOf(u[k + 1])) * banda;
          tr.push({ y, p: u[k + 2] === '_' && u[k + 3] === '_' ? null : (B64.indexOf(u[k + 2]) * 64 + B64.indexOf(u[k + 3]) - 2048) / 4 });
        }
        return tr;
      }));
    }
  }
  cacheCapas.set(clave, c); return c;
}
const B64 = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ-_';
const cacheCols = new Map<string, Int16Array | null>();
/** La fila más baja que todavía es alta, por columna de 8 puntos del primer cuadro (-1: toda piso). Null si la pieza no tiene piso a la vista. */
export function colsSuelo(clave: string): Int16Array | null {
  let c = cacheCols.get(clave); if (c !== undefined) return c;
  if (!SUELO) return null; // (todavía no llegó: no se guarda)
  const s = SUELO[clave];
  if (!s) c = null;
  else { c = new Int16Array(s.length / 2); for (let i = 0; i < c.length; i++) c[i] = B64.indexOf(s[2 * i]) * 64 + B64.indexOf(s[2 * i + 1]) - 1; }
  cacheCols.set(clave, c); return c;
}

/**
 * Las tiras de una pieza (o = su centro y huella como en la zona; q = el cuadro: ancho, alto y ancla). `cols`: lo de colsSuelo
 * (o null: sin piso aparte). Null si va entera (una celda).
 */
export function partesPieza(o: { cx: number; cy: number; hw: number; hh: number }, q: { w: number; h: number; ax: number; ay: number }, cols: Int16Array | null, capas: (Tramo[][] | null)[] | null = null): Partes | null {
  // (una celda va entera, salvo que su dibujo eche algo bien atrás de ella: la copa de un árbol)
  if (o.hw * o.hh < 2 && !capas) return null;
  const x0 = Math.round(o.cx - (o.hw - 1) / 2), y0 = Math.round(o.cy - (o.hh - 1) / 2), x1 = x0 + o.hw - 1, y1 = y0 + o.hh - 1;
  const dc = o.cx - o.cy, dmin = x0 - y1, dmax = x1 - y0;
  // la suma de la celda de más adelante de la huella en la diagonal d (x - y = d): x = min(x1, y1 + d)
  const frente = (d: number) => { if (d < dmin || d > dmax) return -Infinity; const x = Math.min(x1, y1 + d); return x + (x - d); };
  const crudas: { a: number; b: number; prof: number }[] = [];
  // (lo que el dibujo echa más allá de la huella a los lados también va en tiras de una diagonal, con el número de la punta de su
  // lado: así cada una tiene sus tramos de lo de atrás, t3202. Antes una sola tira llegaba hasta el borde del cuadro)
  const K = Math.ceil(q.w / 16) + 1;
  for (let d = dmin - 1 - K; d <= dmax + 1 + K; d++) {
    const c = q.ax + (d - dc) * 16;
    let a = Math.round(c - 8), b = Math.round(c + 8);
    a = Math.max(0, a); b = Math.min(q.w, b); if (b <= a) continue;
    // (la tira cubre la mitad del rombo de las diagonales de al lado: vale la de más adelante de las tres)
    let p = Math.max(frente(d - 1), frente(d), frente(d + 1));
    if (p === -Infinity) p = frente(d < dmin ? dmin : dmax);
    crudas.push({ a, b, prof: p });
  }
  if (crudas.length) { crudas[0].a = 0; crudas[crudas.length - 1].b = q.w; }
  if (!crudas.length) return null;
  const tiras: Tira[] = [], suelo: Recorte[] = [];
  const base = o.cx + o.cy;
  for (let i = 0; i < crudas.length; i++) {
    const t = crudas[i];
    // la fila más baja que todavía es alta en esta tira (la mayor de sus columnas de 8 puntos)
    let L = q.h - 1;
    if (cols) { L = -1; for (let k = Math.floor(t.a / 8); k <= Math.floor((t.b - 1) / 8) && k < cols.length; k++) L = Math.max(L, cols[k]); }
    const y1 = L + 1;
    const tr = capas && capas.length === crudas.length ? capas[i] : null;
    if (y1 > 0 && tr) {
      // lo de atrás de esta tira, por tramos de filas, cada uno con su número (nunca más adelante que la tira)
      for (let s = 0; s < tr.length; s++) {
        const sw = (capas as any).sw ?? 4, sa = tr.length === 1 ? t.a : t.a + s * sw, sb = tr.length === 1 || s === tr.length - 1 ? t.b : Math.min(t.b, t.a + (s + 1) * sw); if (sb <= sa) continue;
        const ts = tr[s];
        if (!ts.length) { tiras.push({ a: sa, b: sb, prof: t.prof - 0.1, y1, y0: 0, capa: false }); continue; }
        for (let k = 0; k < ts.length; k++) {
          const ya = k === 0 ? 0 : ts[k].y, yb = Math.min(y1, k + 1 < ts.length ? ts[k + 1].y : y1); if (yb <= ya) continue;
          const p = ts[k].p === null ? t.prof - 0.1 : Math.min(t.prof - 0.1, base + ts[k].p!);
          tiras.push({ a: sa, b: sb, prof: p, y1: yb, y0: ya, capa: ts[k].p !== null });
        }
      }
    } else if (y1 > 0) {
      const u = tiras[tiras.length - 1];
      if (u && !u.y0 && !u.capa && u.b === t.a && u.prof === t.prof - 0.1 && u.y1 === y1) u.b = t.b; else tiras.push({ a: t.a, b: t.b, prof: t.prof - 0.1, y1 });
    }
    if (y1 < q.h) { const u = suelo[suelo.length - 1]; if (u && u.b === t.a && u.y0 === y1) u.b = t.b; else suelo.push({ a: t.a, b: t.b, y0: y1 }); }
  }
  // (las de las puntas, sin celda de la huella, ya llevan la de su vecina por el max de arriba)
  return { tiras, suelo };
}

/**
 * (25 dic 2026) Las partes de un cuadro que no es el primero. Lo que es piso y lo que va atrás se midió en el primer cuadro de cada pieza, y en una pieza animada cada cuadro
 * tiene su tamaño y su ancla (la torre que se desmorona, un brasero con su llama, la gota que cae): los cortes caían corridos y hasta leían filas de otra pieza. Se arman con el
 * primero y se corren lo que va de un ancla a la otra; lo que llegaba al borde sigue llegando al borde.
 */
export function correrPartes(pp: Partes, q0: { w: number; h: number; ax: number; ay: number }, q: { w: number; h: number; ax: number; ay: number }): Partes {
  const dx = q.ax - q0.ax, dy = q.ay - q0.ay; if (!dx && !dy && q.w === q0.w && q.h === q0.h) return pp;
  const X = (x: number) => (x <= 0 ? 0 : x >= q0.w ? q.w : Math.max(0, Math.min(q.w, x + dx))), Y = (y: number) => (y <= 0 ? 0 : y >= q0.h ? q.h : Math.max(0, Math.min(q.h, y + dy)));
  return { tiras: pp.tiras.map((t) => ({ ...t, a: X(t.a), b: X(t.b), y0: Y(t.y0 ?? 0), y1: Y(t.y1) })).filter((t) => t.b > t.a && t.y1 > t.y0), suelo: pp.suelo.map((r) => ({ a: X(r.a), b: X(r.b), y0: Y(r.y0) })).filter((r) => r.b > r.a && r.y0 < q.h) };
}

/**
 * (25 dic 2026) Las cajas que de verdad obligan a partir una pieza: un cuerpo que está detrás de todas las tiras que lo cruzan ya queda tapado con la pieza entera. Partirla ahí no
 * cambiaba nada contra él y sí contra lo que va pegado a la obra: la gloria de la Escalera al Trono se pintaba encima de un cuadro del halo porque había un monstruo cincuenta celdas más
 * atrás. `cajas` de a cuatro (x0, y0, x1, y1 en pantalla), `num(i)` el número de la caja i, `X` e `Y` la esquina del cuadro en pantalla. `__tirasDeMas` lo de antes.
 */
const RC = 16, RF = 32;
export function cajasQueParten(pp: Partes, q: { w: number; h: number }, cajas: number[], num: (i: number) => number, X: number, Y: number, margen = 3): number[] {
  const P = pp as Partes & { min?: Float32Array }, nx = Math.ceil(q.w / RC), ny = Math.ceil(q.h / RF); let m = P.min;
  if (!m || m.length !== nx * ny) { m = P.min = new Float32Array(nx * ny).fill(Infinity); for (const t of pp.tiras) for (let j = Math.max(0, Math.floor((t.y0 ?? 0) / RF)); j < ny && j * RF < t.y1; j++) for (let i = Math.max(0, Math.floor(t.a / RC)); i < nx && i * RC < t.b; i++) if (t.prof < m[j * nx + i]) m[j * nx + i] = t.prof; }
  const r: number[] = [];
  for (let c = 0; c < cajas.length; c += 4) {
    const i0 = Math.max(0, Math.floor((cajas[c] - X) / RC)), i1 = Math.min(nx - 1, Math.floor((cajas[c + 2] - X) / RC)), j0 = Math.max(0, Math.floor((cajas[c + 1] - Y - 8) / RF)), j1 = Math.min(ny - 1, Math.floor((cajas[c + 3] - Y + 8) / RF)); let v = Infinity;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) v = Math.min(v, m[j * nx + i]);
    if (num(c / 4) + margen >= v) r.push(cajas[c], cajas[c + 1], cajas[c + 2], cajas[c + 3]);
  }
  return r;
}

/**
 * Lo mismo para las franjas de los muros y lo largo (franjasDe en escena.ts): cada franja se corta en la fila más baja que todavía
 * es alta y lo de abajo (la sombra horneada, el disco del pie) va con lo plano del piso. Sin `cols` quedan como estaban.
 */
export function cortarFranjas(fr: { a: number; b: number; prof: number }[], q: { h: number; ax: number; ay: number }, cols: Int16Array | null, q0: { ax: number; ay: number } = q): Partes {
  if (!cols) return { tiras: fr.map((f) => ({ ...f, y1: q.h })), suelo: [] };
  const tiras: Tira[] = [], suelo: Recorte[] = [], dx = q.ax - q0.ax, dy = q.ay - q0.ay; // (los datos son del cuadro q0: ver correrPartes)
  for (const f of fr) {
    let L = -1; for (let k = Math.max(0, Math.floor((f.a - dx) / 8)); k <= Math.floor((f.b - 1 - dx) / 8) && k < cols.length; k++) L = Math.max(L, cols[k]);
    const y1 = L < 0 ? 0 : Math.max(0, Math.min(q.h, L + 1 + dy));
    if (y1 > 0) tiras.push({ a: f.a, b: f.b, prof: f.prof, y1 });
    if (y1 < q.h) { const u = suelo[suelo.length - 1]; if (u && u.b === f.a && u.y0 === y1) u.b = f.b; else suelo.push({ a: f.a, b: f.b, y0: y1 }); }
  }
  return { tiras, suelo };
}

/**
 * (costo) Solo lo que está debajo de un cuerpo necesita ir partido: las tiras cuyo tramo de pantalla no toca ninguna caja de cuerpo
 * se juntan en un solo trozo de alto entero (con su piso) y el número de la pieza entera; las que tocan quedan como están, con su
 * piso aparte. `toca(a, b, y0, y1)`: ¿la columna [a, b) del cuadro, filas [y0, y1), pisa un cuerpo?
 */
let vivo = new Uint8Array(64), fil = new Int32Array(64);
export function soloDondeHayCuerpo(pp: Partes, q: { w: number; h: number }, prof: number, toca: (a: number, b: number, y0: number, y1: number) => boolean, memo?: { cortes?: number[]; h1?: number; h2?: number; prof?: number; r?: Partes }, filas?: (a: number, b: number) => number): Partes {
  const cortes = memo?.cortes ?? [...new Set([0, q.w, ...pp.tiras.flatMap((t) => [t.a, t.b]), ...pp.suelo.flatMap((s) => [s.a, s.b])])].sort((x, y) => x - y);
  if (memo) memo.cortes = cortes;
  // (`filas`: de qué fila a qué fila pisan los cuerpos esa columna, en un solo número: la primera por 8192 más la última; menos uno si ninguna. 27 dic: antes esto armaba dos listas y un texto por pieza y por cuadro)
  const n = cortes.length - 1; if (vivo.length < n) { vivo = new Uint8Array(n * 2); fil = new Int32Array(n * 2); } let h1 = 7, h2 = 11;
  for (let i = 0; i < n; i++) { const v = toca(cortes[i], cortes[i + 1], 0, q.h), f = v && filas ? filas(cortes[i], cortes[i + 1]) : -1; vivo[i] = v ? 1 : 0; fil[i] = f; const x = v ? f + 3 : 1; h1 = (Math.imul(h1, 31) + x) | 0; h2 = (Math.imul(h2 ^ x, 0x01000193) + i) | 0; }
  // (lo mismo que el cuadro anterior: sin armar nada)
  if (memo && memo.r && memo.h1 === h1 && memo.h2 === h2 && memo.prof === prof) return memo.r;
  const esVivo = (a: number, b: number) => { for (let i = 0; i + 1 < cortes.length; i++) if (cortes[i] < b && cortes[i + 1] > a && vivo[i]) return true; return false; };
  const tiras: Tira[] = [], suelo: Recorte[] = [];
  // los trozos muertos: tramos seguidos de columnas sin cuerpo, enteros
  for (let i = 0; i + 1 < cortes.length; ) {
    if (vivo[i]) { i++; continue; }
    let j = i; while (j + 1 < cortes.length && !vivo[j]) j++;
    tiras.push({ a: cortes[i], b: cortes[j], prof, y1: q.h, y0: 0 }); i = j;
  }
  // (las vivas que se tocan con el mismo número y las mismas filas, en un solo trozo: una llamada menos cada una)
  // (en una columna viva, lo que queda por encima o por debajo de los cuerpos no necesita su número de tramo: va con el de la
  //  pieza entera y se junta con lo de al lado, así una tira con veinte tramos de lo de atrás queda en tres o cuatro llamadas)
  const filasDe = (a: number, b: number) => { let y0 = Infinity, y1 = -Infinity; for (let i = 0; i + 1 < cortes.length; i++) if (cortes[i] < b && cortes[i + 1] > a && fil[i]! >= 0) { y0 = Math.min(y0, Math.floor(fil[i]! / 8192)); y1 = Math.max(y1, fil[i]! % 8192); } return y1 > y0 ? [y0, y1] : null; };
  const crudas = pp.tiras.filter((t) => esVivo(t.a, t.b)).map((t) => { const f = filas ? filasDe(t.a, t.b) : null; return f && (t.y1 <= f[0] || (t.y0 ?? 0) >= f[1]) ? { ...t, prof, capa: false } : t; });
  // (en vertical: lo de una misma columna con el mismo número, seguido, en un trozo)
  crudas.sort((x, y) => x.a - y.a || x.b - y.b || (x.y0 ?? 0) - (y.y0 ?? 0));
  const vert: Tira[] = [];
  for (const t of crudas) { const u = vert[vert.length - 1]; if (u && u.a === t.a && u.b === t.b && u.y1 === (t.y0 ?? 0) && u.prof === t.prof && !!u.capa === !!t.capa) u.y1 = t.y1; else vert.push({ ...t, y0: t.y0 ?? 0 }); }
  const vivas = vert.sort((x, y) => (x.y0 ?? 0) - (y.y0 ?? 0) || x.y1 - y.y1 || x.prof - y.prof || x.a - y.a);
  for (const t of vivas) { const u = tiras[tiras.length - 1]; if (u && u.b === t.a && (u.y0 ?? 0) === (t.y0 ?? 0) && u.y1 === t.y1 && u.prof === t.prof && !!u.capa === !!t.capa) u.b = t.b; else tiras.push({ ...t }); }
  for (const s of pp.suelo) {
    // (el piso de una tira viva va aparte; el de las muertas ya va en su trozo entero)
    for (let i = 0; i + 1 < cortes.length; i++) { if (!vivo[i]) continue; const a = Math.max(s.a, cortes[i]), b = Math.min(s.b, cortes[i + 1]); if (b > a) { const u = suelo[suelo.length - 1]; if (u && u.b === a && u.y0 === s.y0) u.b = b; else suelo.push({ a, b, y0: s.y0 }); } }
  }
  const r = { tiras, suelo }; if (memo) { memo.h1 = h1; memo.h2 = h2; memo.prof = prof; memo.r = r; }
  return r;
}
