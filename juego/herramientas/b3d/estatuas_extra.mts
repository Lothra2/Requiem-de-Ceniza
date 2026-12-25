// (25 dic 2026) Lo que acompaña a las estatuas y no es cuerpo: los pedestales de cada tierra (catalogo/pedestales.ts), y en piedra gris lo que tienen en la mano (la asta, el farol, el libro, la
// losa del que descansa). `empacar_estatuas.py` lo junta con los cuerpos y le da la piedra. Todo son láminas del juego.
//   npx tsx juego/herramientas/b3d/estatuas_extra.mts [ids]        (deja /tmp/w/estatuas/extra/<nombre>.png, _n, _h y .json)
import { writeFileSync, mkdirSync, readdirSync } from 'node:fs'; import { encode } from 'fast-png'; import type { Arma, Pieza } from '../../../src/engine/gotico/objeto';
(globalThis as any).__relieve = true; const raiz = new URL('../../../src/engine/gotico/', import.meta.url).pathname; for (const f of readdirSync(raiz + 'catalogo')) await import(raiz + 'catalogo/' + f);
const { pintarObjeto, REGISTRO } = await import(raiz + 'objeto.ts'), { MATERIALES } = await import(raiz + 'materiales.ts'), { TIERRAS_ESTATUA } = await import(raiz + 'catalogo/pedestales.ts');
const SAL = '/tmp/w/estatuas/extra/'; mkdirSync(SAL, { recursive: true });
(MATERIALES as any).est_gris = { rampa: ['#1c1c1c', '#2f2f2f', '#444444', '#5a5a5a', '#717171', '#888888', '#9f9f9f', '#b5b5b5', '#cacaca'], ruido: 0.25, escala: 0.6, brillo: 0.12 };
const V: Record<string, (a: Arma) => Pieza[]> = {
  // la hoja de piedra clavada entre las manos: una losa angosta con su cruz (solo se lee la forma)
  losa_cruz: (a) => { const m = 'est_gris'; return [a.caja(0, 0, 0, 3.6, 1.6, 30, { mat: m }), a.caja(0, 0, 30, 12, 2.2, 2.4, { mat: m, tono: 0.08 }), a.caja(0, 0, 32, 2, 2, 7, { mat: m, tono: -0.06 }), a.elipsoide(0, 0, 40, 2, 2, 2, { mat: m, tono: 0.1 })]; },
  // la asta plantada, con el aro arriba
  asta: (a) => { const m = 'est_gris', ps: Pieza[] = [a.palo([0, 0, 0], [0, 0, 84], 1.5, { mat: m })]; for (let i = 0; i < 14; i++) { const g = (i / 14) * 6.2832, h = ((i + 1) / 14) * 6.2832; ps.push(a.palo([Math.cos(g) * 6, 0, 91 + Math.sin(g) * 6], [Math.cos(h) * 6, 0, 91 + Math.sin(h) * 6], 1.2, { mat: m, tono: 0.06 })); } ps.push(a.elipsoide(0, 0, 91, 2, 2, 2, { mat: m, tono: 0.12 })); return ps; },
  // el cetro corto
  cetro: (a) => { const m = 'est_gris'; return [a.palo([0, 0, 0], [0, 0, 26], 1.3, { mat: m }), a.elipsoide(0, 0, 28, 3.2, 3.2, 3.2, { mat: m, tono: 0.1 }), a.caja(0, 0, 31, 1.6, 1.6, 4, { mat: m })]; },
  // el farol apagado, colgado de su aro
  farol: (a) => { const m = 'est_gris'; return [a.caja(0, 0, 0, 7, 7, 1.4, { mat: m }), a.caja(0, 0, 9, 7, 7, 1.4, { mat: m }), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, y]) => a.palo([x * 2.7, y * 2.7, 1], [x * 2.7, y * 2.7, 9.4], 0.6, { mat: m })), a.elipsoide(0, 0, 5, 1.9, 1.9, 1.9, { mat: m, tono: 0.2 }), a.palo([0, 0, 10], [0, 0, 15], 0.6, { mat: m })]; },
  // el libro abierto
  libro: (a) => { const m = 'est_gris'; return [a.caja(-3.2, 0, 0, 6, 8, 1.6, { mat: m }), a.caja(3.2, 0, 0, 6, 8, 1.6, { mat: m, tono: 0.08 }), a.caja(0, 0, 0, 1, 8.4, 1, { mat: m, tono: -0.2 })]; },
  // la llave del santo portero y la urna de la que llora
  llave: (a) => { const m = 'est_gris', ps: Pieza[] = [a.palo([0, 0, 0], [0, 0, 13], 1.1, { mat: m })]; for (let i = 0; i < 10; i++) { const g = (i / 10) * 6.2832, h = ((i + 1) / 10) * 6.2832; ps.push(a.palo([Math.cos(g) * 3.2, 0, 16 + Math.sin(g) * 3.2], [Math.cos(h) * 3.2, 0, 16 + Math.sin(h) * 3.2], 0.9, { mat: m })); } ps.push(a.caja(2, 0, 0.4, 3.4, 1.4, 1.6, { mat: m }), a.caja(2, 0, 3.4, 2.6, 1.4, 1.4, { mat: m })); return ps; },
  urna: (a) => { const m = 'est_gris'; return [a.elipsoide(0, 0, 6.4, 5, 5, 5.6, { mat: m }), a.cilindro(0, 0, 0, 2.6, 2, { mat: m, tono: -0.05 }), a.cilindro(0, 0, 11, 3.4, 1.6, { mat: m, tono: 0.08 }), a.elipsoide(0, 0, 13.6, 2.6, 2.6, 1.6, { mat: m, tono: 0.05 }), a.elipsoide(0, 0, 15.6, 1, 1, 1.2, { mat: m, tono: 0.12 })]; },
};
const pide = process.argv[2]?.split(','); let sem = 1;
const guarda = (n: string, r: any) => { const im = r.img ?? r; for (const [suf, b] of [['', im.data], ['_n', r.rel?.data], ['_h', r.alt?.data]] as const) if (b) writeFileSync(SAL + n + suf + '.png', encode({ width: im.w, height: im.h, data: new Uint8Array(b), channels: 4 })); writeFileSync(SAL + n + '.json', JSON.stringify({ w: im.w, h: im.h, ax: r.ancla[0], ay: r.ancla[1] })); console.log(n, im.w, im.h); };
for (const [n, f] of Object.entries(V)) REGISTRO.push({ id: 'ex_' + n, nombre: ['', ''], tema: 'muertos', variantes: ['a'], huella: [1, 1], bloquea: false, armar: (_v: string, _f: number, a: any) => f(a) } as any);
for (const v of Object.keys(V)) if (!pide || pide.includes(v)) guarda(v, pintarObjeto('ex_' + v, 'a', 0, sem++));
for (const e of TIERRAS_ESTATUA) for (const t of ['grande', 'medio', 'chico', 'roca', 'sepulcro']) if (!pide || pide.includes('pedestal')) guarda(`ped_${e}_${t}`, pintarObjeto('est_pedestal', `${e}_${t}`, 0, 1));
// lo que ya existía y sigue valiendo, sin sus muñecos: los cristales del que se congeló, el jardín y la isla de los que pidieron, el árbol de oro
const DE: [string, string, string, number, boolean][] = [['cris_a', 'hie2_cristal', 'cumulo', 0, false], ['cris_b', 'hie_cristales', 'grupo', 0, false], ['cris_c', 'hie_cristales', 'anillo', 0, false], ['cris_d', 'hie2_cristal', 'inclinado', 0, false], ['jardin', 'cel_jardin_estatuas', 'tres', 0, true], ['jardin_arbol', 'cel_jardin_estatuas', 'con_arbol', 0, true], ...Array.from({ length: 8 }, (_, f) => [['isla_' + f, 'cel_isla_ruinas', 'con_estatua', f, true], ['islita_' + f, 'cel_isla_ruinas', 'chica', f, true]] as any).flat()];
for (const [n, id, v, f, sin] of DE) if (!pide || pide.includes(n) || pide.includes('de')) { (globalThis as any).__sinPetrificados = sin; guarda(n, pintarObjeto(id, v, f, 1)); (globalThis as any).__sinPetrificados = false; }
for (const k of ['piedra', 'musgo', 'hiedra']) if (!pide || pide.includes('estela')) guarda('estela_' + k, pintarObjeto('est_pedestal', 'estela_' + k, 0, 1));
