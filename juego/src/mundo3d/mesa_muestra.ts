// La partida de muestra de las láminas del inventario (no se publica, no toca ninguna partida): el monje de nivel 30 bien vestido, un arma legendaria puesta y otra en la bolsa, la bolsa a medio llenar. Con azar fijo: siempre sale lo mismo.
import { BOLSA_W, BOLSA_H, pila, type Casilla, type DatosHeroe } from '../juego/heroe';
import { crearGema, crearObjeto, crearObjetoThor, crearPergamino, crearPocion, crearRuna, crearUnico, sirveA, type Objeto } from '../juego/objetos';
import { BASES } from '../datos/objetos_datos';

/** Con qué azar sale la muestra (`__semMuestra` prueba otra). */
const SEM = +((globalThis as any).__semMuestra ?? 17);
/** Azar con semilla mientras dura `f`. */
function conAzar<R>(sem: number, f: () => R): R { const de = Math.random; let a = sem >>> 0; Math.random = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; try { return f(); } finally { Math.random = de; } }
/** Pone `o` en la bolsa en esa casilla (o en la primera que le quede). */
function guarda(d: DatosHeroe, o: Objeto | null, x: number, y: number): boolean { if (!o) return false; const cabe = (X: number, Y: number) => X >= 0 && Y >= 0 && X + o.w <= BOLSA_W && Y + o.h <= BOLSA_H && !d.bolsa.some((e) => (e.b ?? 0) === 0 && X < e.x + e.o.w && X + o.w > e.x && Y < e.y + e.o.h && Y + o.h > e.y); if (!cabe(x, y)) { let ok = false; for (let i = 0; i < BOLSA_W * BOLSA_H && !ok; i++) { x = i % BOLSA_W; y = (i / BOLSA_W) | 0; ok = cabe(x, y); } if (!ok) return false; } d.bolsa.push({ o, x, y, b: 0 }); return true; }
export function visteMuestra(d: DatosHeroe, vacia = false): DatosHeroe {
  (globalThis as any).__semilla?.(SEM); return conAzar(SEM, () => {
    const q = d as any, si = (o: Objeto | null) => { if (o) o.identificado = true; return o; }, mia = sirveA(d.clase); d.nivel = 30; d.oro = 12480; q.fue = 74; q.des = 118; q.vit = 96; q.ene = 40;
    const de = (ran: string, rar: any, fam?: RegExp) => { const L = BASES.filter((b) => b.ranura === ran && b.nivel <= 30 && (b.nivel >= 12 || /anillo|amuleto|talisman/.test(ran)) && (mia(b) || /anillo|amuleto/.test(ran)) && (!fam || fam.test(b.id + ' ' + (b as any).familia))).sort((a, b) => b.nivel - a.nivel).slice(0, 3); const b = L[Math.floor(Math.random() * L.length)]; return b ? si(crearObjeto(30, rar, (x) => x === b)) : null; };
    const E = d.equipo as Partial<Record<Casilla, Objeto>>; for (const [c, r, rar] of [['cabeza', 'cabeza', 'raro'], ['torso', 'torso', 'unico'], ['manos', 'manos', 'raro'], ['cinturon', 'cinturon', 'magico'], ['pies', 'pies', 'raro'], ['amuleto', 'amuleto', 'raro'], ['anillo1', 'anillo', 'raro'], ['anillo2', 'anillo', 'magico'], ['talisman', 'talisman', 'raro'], ['izq', 'izq', 'raro']] as const) { let o: Objeto | null = null; try { o = rar === 'unico' ? si(crearUnico(30, false, (b) => b.ranura === r && mia(b))) : null; o ??= de(r, rar === 'unico' ? 'raro' : rar); } catch { o = null; } if (o) E[c] = o; }
    const arma = (b: any) => b.ranura === 'arma' && b.arma === 'garras', palo = (b: any) => b.ranura === 'arma' && b.arma !== 'garras' && mia(b); const l1 = si(crearUnico(30, true, palo)) ?? si(crearUnico(30, true)); if (l1) E.arma = l1;
    d.bolsa = []; if (!vacia) {
      guarda(d, si(crearUnico(30, true, arma) ?? crearUnico(28, true)), 0, 0); guarda(d, de('torso', 'raro'), 2, 0); guarda(d, de('cabeza', 'magico'), 4, 0); guarda(d, de('pies', 'raro'), 6, 0); guarda(d, de('anillo', 'raro'), 8, 0); guarda(d, de('amuleto', 'magico'), 9, 0);
      guarda(d, pila(crearPocion('vida', 2), 6), 4, 2); guarda(d, pila(crearPocion('mana', 2), 4), 5, 2); guarda(d, crearGema(30), 6, 2); guarda(d, crearRuna(30), 7, 2); guarda(d, crearPergamino('portal'), 8, 1); guarda(d, crearPergamino('identificar'), 9, 1); guarda(d, de('manos', 'magico'), 4, 3); guarda(d, crearGema(24), 8, 2); guarda(d, de('cinturon', 'raro'), 2, 3);
    }
    try { q.thor ??= {}; q.thor3dMuestra = { collar: crearObjetoThor('collar', 30), barda: crearObjetoThor('barda', 30) }; } catch { /* sin eso */ }
    // el tema de la ropa sale del número de cada pieza (visual.ts): acá va fijo para que el monje salga siempre igual, de blanco y azul
    { let n = 41000 + (+((globalThis as any).__uidMuestra ?? 0)) * 1000; for (const o of [...Object.values(E), ...d.bolsa.map((e) => e.o)]) if (o) o.uid = n++; }
    return d;
  });
}
