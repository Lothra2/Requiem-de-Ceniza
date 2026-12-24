// Lo que deja en la última fogata quien no vino («La piedra boca abajo», 24 dic 2026): un libro cerrado, un carbón con su hoja, un vaso de
// té, una lámpara del norte y una soga. Son cinco piezas chicas pintadas con el motor de siempre, pero no pasan por el catálogo ni por los
// atlas (así ninguna zona cambia y no hay que hornear nada): salen a `juego/src/render/faltas_datos.ts`, un carácter por punto.
//   npx tsx juego/hornear/piedra_faltas.mts [lamina.png]      solo la lámina, a Z veces (Z=6)
//   GUARDA=1 npx tsx juego/hornear/piedra_faltas.mts          escribe los datos
import { writeFileSync } from 'node:fs';
import { encode } from 'fast-png';
const raiz = new URL('../../src/engine/gotico/', import.meta.url).pathname;
const { registrar, pintarObjeto } = await import(raiz + 'objeto.ts');
const { MATERIALES } = await import(raiz + 'materiales.ts');
const { masa, bulto } = await import(raiz + 'render.ts');
type V3 = [number, number, number];

const M = MATERIALES as Record<string, unknown>;
M.pf_manta = { rampa: ['#1a120c', '#2a1e14', '#3c2c1e', '#503b29', '#654c36', '#7a5e45', '#8f7156'], ruido: 0.3, escala: 0.5 };
M.pf_manta_gris = { rampa: ['#17171a', '#25262a', '#36373c', '#494a50', '#5d5e64', '#727378'], ruido: 0.3, escala: 0.5 };
M.pf_anil = { rampa: ['#0a0f1c', '#121a30', '#1b2746', '#26365e', '#334776', '#435a8e'], ruido: 0.25, escala: 0.5 };
M.pf_piel = { rampa: ['#1c1712', '#30281f', '#483d30', '#635543', '#807058', '#9d8c70', '#b9a98a'], ruido: 0.6, escala: 0.7 };
M.pf_lona = { rampa: ['#24221d', '#39362e', '#514d41', '#6a6556', '#847e6c', '#9e9883'], ruido: 0.25, escala: 0.4 };
M.pf_tapa = { rampa: ['#160807', '#280e0b', '#3e1711', '#562118', '#6e2d20', '#863b2a'], ruido: 0.2, escala: 0.4 };
M.pf_hojas = { rampa: ['#4a3f2c', '#6b5d42', '#8e7e5b', '#af9f77', '#cbbd95', '#e2d7b4'], ruido: 0.12, escala: 0.8 };
M.pf_papel = { rampa: ['#5a5240', '#857a60', '#aca182', '#cbc1a0', '#e2d9ba', '#f0e9d0'], ruido: 0.06, escala: 0.4 };
M.pf_te = { rampa: ['#2a0f04', '#4a1d08', '#702f0c', '#9a4714', '#c2651f', '#e08a38'], ruido: 0.05, escala: 0.4, brillo: 0.8 };
M.pf_vaso = { rampa: ['#20302e', '#36504c', '#52736e', '#769893', '#9fbcb7', '#cfe2de'], ruido: 0.05, escala: 0.4, brillo: 0.9 };
M.pf_laton = { rampa: ['#21160a', '#3b2911', '#5a401b', '#7c5b28', '#a07a38', '#c49a4c', '#e4be6c'], ruido: 0.12, escala: 0.3, brillo: 0.7 };
M.pf_hierro = { rampa: ['#0b0c0f', '#16181c', '#24272c', '#353a41', '#4a5058', '#626973'], ruido: 0.2, escala: 0.4, brillo: 0.3 };
M.pf_cuerno = { rampa: ['#1d1a15', '#312c24', '#494236', '#645b4b', '#807662'], ruido: 0.2, escala: 0.4, brillo: 0.3 };
M.pf_nieve = { rampa: ['#6e7f92', '#8a9aab', '#a5b4c2', '#becbd6', '#d5dfe7', '#ebf1f6'], ruido: 0.12, escala: 0.25 };
M.pf_soga = { rampa: ['#2b2114', '#473720', '#66502f', '#866c41', '#a68856', '#c4a670'], ruido: 0.35, escala: 0.9 };
M.pf_carbon = { rampa: ['#050506', '#0c0c0e', '#151518', '#202024', '#2e2e33'], ruido: 0.4, escala: 0.8 };

registrar({
  id: 'piedra_falta', nombre: ['Lo que dejaron', 'What they left'], tema: 'cementerio' as any, variantes: ['odran', 'tomas', 'nahla', 'vigdis', 'oya'], huella: [1, 1], bloquea: false,
  armar: (v: string, _f: number, a: any) => {
    const ps: any[] = [], c = a.caja, cl = a.cilindro, pl = a.palo;
    if (v === 'odran') {
      // la manta doblada en cuatro y, encima, el libro cerrado con sus dos broches y la cinta que asoma
      ps.push(c(0, 0, 0, 19, 13, 1.5, { mat: 'pf_manta', giro: 14, tono: -0.12 }), c(0.5, -0.3, 1.5, 17.5, 12, 1.5, { mat: 'pf_manta', giro: 12 }));
      const g = 24; ps.push(c(0.5, 0, 3, 12.5, 9, 0.7, { mat: 'pf_tapa', giro: g }), c(0.7, 0.1, 3.7, 11.4, 8, 2.5, { mat: 'pf_hojas', giro: g }), c(0.5, 0, 6.2, 12.5, 9, 0.8, { mat: 'pf_tapa', giro: g, tono: 0.08 }));
      const s = Math.sin((g * Math.PI) / 180), q = Math.cos((g * Math.PI) / 180), en = (x: number, y: number): [number, number] => [0.5 + x * q - y * s, x * s + y * q];
      { const [x, y] = en(-6, 0); ps.push(c(x, y, 3, 0.9, 9, 4, { mat: 'pf_tapa', giro: g, tono: -0.1 })); }
      for (const u of [-2.6, 2.6]) { const [x, y] = en(6, u); ps.push(c(x, y, 3.2, 1.3, 1.5, 3.6, { mat: 'pf_laton', giro: g })); const [x2, y2] = en(4, u); ps.push(c(x2, y2, 6.9, 4, 1.5, 0.5, { mat: 'pf_laton', giro: g })); }
      { const [x, y] = en(-1.4, 0); ps.push(cl(x, y, 6.9, 1.9, 0.6, { mat: 'pf_laton' })); }
      { const [x, y] = en(1, 4.4), [x2, y2] = en(1.6, 8); ps.push(pl([x, y, 4], [x2, y2, 3.2], 0.5, { mat: 'tela_roja', tono: 0.2 })); }
    }
    if (v === 'tomas') {
      // la manta chica, la hoja en blanco sin una raya y el carbón partido en dos encima de lo que iba a dibujar
      ps.push(c(0, 0, 0, 16, 12, 1.4, { mat: 'pf_manta_gris', giro: -16, tono: -0.1 }), c(0.4, 0.2, 1.4, 14.6, 10.8, 1.2, { mat: 'pf_manta_gris', giro: -13 }));
      ps.push(c(-0.4, 0.4, 2.6, 11.5, 8.4, 0.35, { mat: 'pf_papel', giro: -30, tono: -0.2 }));
      ps.push(c(3.8, -2.2, 2.9, 2.6, 2.2, 0.3, { mat: 'pf_papel', giro: -30, incl: 12, tono: -0.3 }));
      ps.push(pl([-2.2, 3.4, 3.6], [1.4, 2.2, 3.6], 0.95, { mat: 'pf_carbon' }), pl([3, 3.6, 3.5], [5.4, 5.6, 3.3], 0.9, { mat: 'pf_carbon' }));
      for (const [x, y] of [[2.2, 3.3], [2.6, 2.1], [1.7, 4.1]]) ps.push(a.esfera(x, y, 3.0, 0.4, { mat: 'pf_carbon' }));
    }
    if (v === 'nahla') {
      // el paño de añil, la bandeja de latón y el vaso servido hasta arriba, que nadie tocó
      ps.push(c(0, 0, 0, 17, 14, 1.1, { mat: 'pf_anil', giro: 20, tono: -0.05 })); for (const k of [-5.6, 5.6]) ps.push(c(k * Math.cos(0.35), k * Math.sin(0.35), 1.1, 1, 13.6, 0.25, { mat: 'pf_laton', giro: 20, tono: -0.12 }));
      ps.push(cl(0, 0, 1.3, 5.9, 0.7, { mat: 'pf_laton', r1: 6.4 }), cl(0, 0, 2, 5.5, 0.35, { mat: 'pf_laton', tono: -0.16 }));
      ps.push(cl(0, 0, 2.3, 1.9, 1.6, { mat: 'pf_te', r1: 1.6 }), cl(0, 0, 3.9, 1.6, 3.6, { mat: 'pf_te', r1: 2.3 }), cl(0, 0, 7.5, 2.3, 1, { mat: 'pf_vaso', r1: 2.4 }), cl(0, 0, 8.3, 1.9, 0.35, { mat: 'pf_te', tono: 0.3 }));
      ps.push(cl(0, 0, 5.4, 2.25, 0.5, { mat: 'pf_laton', tono: 0.1 }));
    }
    if (v === 'vigdis') {
      // la lámpara apagada, de hierro y láminas de cuerno, parada en un redondel de nieve que el fuego no derrite
      ps.push(masa([bulto([0, 0, 0], [11, 9.4, 1.5]), bulto([-5, 5, 0], [6, 4.4, 1.3]), bulto([5, -5.4, 0], [5.6, 4, 1.4]), bulto([3, 4.6, 0], [5, 4, 1.7]), bulto([-4.4, -4, 0.2], [4.6, 4, 2.3]), bulto([9.6, 2.2, 0], [2.6, 1.8, 0.9]), bulto([-10.2, -1.6, 0], [2.4, 2, 1]), bulto([-1.4, 9.2, 0], [3, 1.6, 0.9]), bulto([1.4, -9.4, 0], [2.8, 1.5, 0.9])], { mat: 'pf_nieve', suave: 1.6 }));
      ps.push(c(0, 0, 1.2, 6.6, 6.6, 1.2, { mat: 'pf_hierro', giro: 10 }), c(0, 0, 2.4, 5, 5, 6.6, { mat: 'pf_cuerno', giro: 10 }));
      for (const [x, y] of [[-2.7, -2.7], [2.7, -2.7], [2.7, 2.7], [-2.7, 2.7]] as [number, number][]) { const r = (10 * Math.PI) / 180, X = x * Math.cos(r) - y * Math.sin(r), Y = x * Math.sin(r) + y * Math.cos(r); ps.push(pl([X, Y, 2.2], [X, Y, 9.2], 0.55, { mat: 'pf_hierro' })); }
      ps.push(c(0, 0, 5.4, 5.9, 5.9, 0.5, { mat: 'pf_hierro', giro: 10 }), c(0, 0, 9, 6.8, 6.8, 0.9, { mat: 'pf_hierro', giro: 10, tono: 0.08 }));
      ps.push(cl(0, 0, 9.9, 3.6, 2.6, { mat: 'pf_hierro', r1: 0.9, tono: 0.05 }), cl(0, 0, 12.4, 1, 0.8, { mat: 'pf_hierro' }));
      for (let i = 0; i < 9; i++) { const t0 = Math.PI * (i / 9), t1 = Math.PI * ((i + 1) / 9); ps.push(pl([Math.cos(t0) * 2.4, -Math.cos(t0) * 0.6, 12.8 + Math.sin(t0) * 3], [Math.cos(t1) * 2.4, -Math.cos(t1) * 0.6, 12.8 + Math.sin(t1) * 3], 0.66, { mat: 'pf_hierro', tono: 0.2 })); }
      // (la nieve se le subió al techo)
      ps.push(masa([bulto([-0.6, 0.6, 10.6], [2.6, 2.4, 1.1]), bulto([1.4, -1, 10.2], [1.8, 1.6, 0.9])], { mat: 'pf_nieve', suave: 1 }));
    }
    if (v === 'oya') {
      // la soga adujada en plano, como se deja en cubierta: vueltas bien echadas de afuera hacia el medio, otra camada encima y el cabo cruzado
      const vuelta = (R: number, z: number, r: number, t: number, cx = 0, cy = 0) => { const n = Math.max(12, Math.round(R * 3.6)); for (let i = 0; i < n; i++) { const a0 = (i / n) * 6.2832, a1 = ((i + 1) / n) * 6.2832; ps.push(pl([cx + Math.cos(a0) * R, cy + Math.sin(a0) * R, z], [cx + Math.cos(a1) * R, cy + Math.sin(a1) * R, z], r, { mat: 'pf_soga', tono: t + (i % 2 ? 0.08 : -0.1) })); } };
      ps.push(cl(0, 0, 0, 8.2, 0.5, { mat: 'pf_carbon' }));
      vuelta(7.7, 1.2, 1.15, -0.04); vuelta(7.5, 3, 1.15, 0.06, 0.1, -0.1); vuelta(7.2, 4.7, 1.1, 0.16, -0.1, 0.1); vuelta(4.8, 1.3, 1.05, 0.04); vuelta(2.4, 1.3, 1, 0); ps.push(a.esfera(0, 0, 1.3, 1, { mat: 'pf_soga', tono: 0.04 }));
      const cabo: V3[] = [[-4, 5.7, 5.6], [-1.2, 3.1, 4], [2.1, 0.4, 3.6], [5.2, -2.2, 5.7], [7.5, -3.4, 5.9], [9.7, -2.8, 2.7], [10.8, -0.4, 1.1], [11, 2.4, 1.1]]; for (let i = 0; i < cabo.length - 1; i++) ps.push(pl(cabo[i], cabo[i + 1], 1.1, { mat: 'pf_soga', tono: 0.16 }), a.esfera(cabo[i + 1][0], cabo[i + 1][1], cabo[i + 1][2], 1.1, { mat: 'pf_soga', tono: 0.16 }));
      ps.push(cl(11, 2.6, 0.4, 1.5, 1.4, { mat: 'pf_lona', tono: 0.1 }));
    }
    return ps;
  },
} as any);

const VS = ['odran', 'tomas', 'nahla', 'vigdis', 'oya'], rs = VS.map((v) => { const r = pintarObjeto('piedra_falta', v, 0, 1); return { v, w: r.img.w, h: r.img.h, d: r.img.data as Uint8ClampedArray, ax: Math.round(r.ancla[0]), ay: Math.round(r.ancla[1]) }; });
for (const r of rs) console.log(r.v, r.w, 'x', r.h, 'ancla', r.ax, r.ay);
// la lámina: cada pieza a Z veces sobre el mármol de las Escaleras, y a su tamaño arriba con una persona de 75 puntos
{ const Z = +(process.env.Z || 6), CW = 60, CH = 56, W = CW * 5, H = CH, buf = new Uint8Array(W * Z * H * Z * 4);
  const F = [104, 98, 88]; for (let y = 0; y < H * Z; y++) for (let x = 0; x < W * Z; x++) { const X = Math.floor(x / Z), Y = Math.floor(y / Z), i = (y * W * Z + x) * 4; let c = F; rs.forEach((r, n) => { const sx = X - (n * CW + 30 - r.ax), sy = Y - (36 - r.ay); if (sx >= 0 && sy >= 0 && sx < r.w && sy < r.h) { const k = (sy * r.w + sx) * 4, al = r.d[k + 3] / 255; if (al) c = [0, 1, 2].map((q) => r.d[k + q] * al + c[q] * (1 - al)); } }); buf[i] = c[0]; buf[i + 1] = c[1]; buf[i + 2] = c[2]; buf[i + 3] = 255; }
  const out = process.argv[2] || '/tmp/requiem-pruebas/piedra/faltas.png'; writeFileSync(out, encode({ width: W * Z, height: H * Z, data: buf, channels: 4 })); console.log(out); }

if (process.env.GUARDA) {
  // una paleta para las cinco (hasta 90 tonos: se juntan los más parecidos) y la sombra aparte, en ocho pasos de negro
  const cuenta = new Map<string, number>(); const clave = (r: number, g: number, b: number) => `${r},${g},${b}`;
  for (const r of rs) for (let i = 0; i < r.d.length; i += 4) if (r.d[i + 3] > 200) { const k = clave(r.d[i], r.d[i + 1], r.d[i + 2]); cuenta.set(k, (cuenta.get(k) ?? 0) + 1); }
  let pal = [...cuenta].map(([k, n]) => ({ c: k.split(',').map(Number), n }));
  while (pal.length > 78) { let bi = 0, bj = 1, bd = 1e9; for (let i = 0; i < pal.length; i++) for (let j = i + 1; j < pal.length; j++) { const d = (pal[i].c[0] - pal[j].c[0]) ** 2 * 0.6 + (pal[i].c[1] - pal[j].c[1]) ** 2 + (pal[i].c[2] - pal[j].c[2]) ** 2 * 0.4, e = d * Math.min(pal[i].n, pal[j].n); if (e < bd) { bd = e; bi = i; bj = j; } } const A = pal[bi], B = pal[bj], n = A.n + B.n; pal[bi] = { c: A.c.map((q, k) => Math.round((q * A.n + B.c[k] * B.n) / n)), n }; pal.splice(bj, 1); }
  pal.sort((a, b) => a.c[0] + a.c[1] * 2 + a.c[2] - b.c[0] - b.c[1] * 2 - b.c[2]);
  const L = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz!#$%&()*+,-/:;<=>?@[]^_{|}~', S = '.12345678';
  const cerca = (r: number, g: number, b: number) => { let m = 0, md = 1e9; pal.forEach((p, i) => { const d = (p.c[0] - r) ** 2 * 0.6 + (p.c[1] - g) ** 2 + (p.c[2] - b) ** 2 * 0.4; if (d < md) { md = d; m = i; } }); return m; };
  const filas = rs.map((r) => { const f: string[] = []; for (let y = 0; y < r.h; y++) { let l = ''; for (let x = 0; x < r.w; x++) { const i = (y * r.w + x) * 4, al = r.d[i + 3]; l += al > 200 ? L[cerca(r.d[i], r.d[i + 1], r.d[i + 2])] : S[Math.min(8, Math.round((al / 200) * 8))]; } f.push(l); } return f; });
  // (sin filas ni columnas vacías)
  const rec = rs.map((r, n) => { const f = filas[n]; let y0 = 0, y1 = f.length - 1, x0 = 0, x1 = r.w - 1; const va = (l: string) => /^\.*$/.test(l), col = (x: number) => f.every((l) => l[x] === '.'); while (va(f[y0])) y0++; while (va(f[y1])) y1--; while (col(x0)) x0++; while (col(x1)) x1--; return { v: r.v, ax: r.ax - x0, ay: r.ay - y0, f: f.slice(y0, y1 + 1).map((l) => l.slice(x0, x1 + 1)) }; });
  const ts = `// Hecho por juego/hornear/piedra_faltas.mts (no se edita a mano): lo que deja en la última fogata quien no vino. Un carácter por punto: las letras y\n// signos son de la paleta y los números, la sombra en octavos. \`ancla\` es el centro de la casilla.\nexport const PALETA_FALTAS = '${pal.map((p) => p.c.map((q) => q.toString(16).padStart(2, '0')).join('')).join('')}';\nexport const LETRAS_FALTAS = ${JSON.stringify(L.slice(0, pal.length))};\nexport const FALTAS: Record<string, { ancla: [number, number]; f: string[] }> = {\n${rec.map((r) => `  ${r.v}: { ancla: [${r.ax}, ${r.ay}], f: [\n${r.f.map((l) => `    ${JSON.stringify(l)},`).join('\n')}\n  ] },`).join('\n')}\n};\n`;
  writeFileSync(new URL('../src/render/faltas_datos.ts', import.meta.url), ts); console.log('faltas_datos.ts', ts.length, 'letras,', pal.length, 'tonos');
}
process.exit(0);
