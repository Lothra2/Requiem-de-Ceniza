import { writeFileSync } from 'node:fs';
import { crearObjeto, crearUnico, crearConjunto, crearPocion, POCIONES, crearGema, crearRuna, crearPergamino, baseDe } from '../../src/juego/objetos';
import { aLoot, arma3dDe } from '../../src/ui/loot'; import { iconoDeLoot, iconoDeArma } from '../../../src/engine/gotico/iconos3d'; import { claveForma, canonica } from '../../src/ui/oleo_forma';
const F = new Map<string, { n: number; d: any; w: number; h: number; ej: Set<string> }>();
const suma = (o: any, tag: string) => { if (!o) return; const b: any = baseDe(o); let d: any; try { if (b?.ranura === 'arma') { const a = arma3dDe(o); d = a ? (iconoDeArma(a as any) ?? { arma: a }) : null; } else d = iconoDeLoot(aLoot(o)); } catch { d = null; } if (!d) return; const k = claveForma(d), e = F.get(k) ?? { n: 0, d: canonica(d), w: o.w, h: o.h, ej: new Set() }; e.n++; if (e.ej.size < 4) e.ej.add(tag + ':' + (o.base ?? '')); F.set(k, e); };
for (let i = 0; i < 24000; i++) { const nv = 1 + (i % 85); suma(crearObjeto(nv, (['normal', 'magico', 'raro', 'gris'] as any)[(i >> 1) % 4]), 'o'); if (i % 3 === 0) { suma(crearUnico(nv, i % 2 === 0), 'u'); suma(crearConjunto(nv), 'c'); suma(crearGema(nv), 'g'); suma(crearRuna(nv), 'r'); } }
for (const p of POCIONES) suma(crearPocion(p.pocion as any, p.tam), 'p'); for (const t of ['portal', 'olvido', 'identificar'] as const) suma(crearPergamino(t), 's');
const L = [...F.entries()].sort((a, b) => b[1].n - a[1].n); const por: Record<string, number> = {}; for (const [k] of L) { const p = k.split('_')[0]; por[p] = (por[p] ?? 0) + 1; }
console.log(L.length, 'formas', JSON.stringify(por)); let s = 0; const T = L.reduce((q, x) => q + x[1].n, 0); for (const n of [50, 100, 200, 300, 400]) console.log(n, 'formas cubren', (100 * L.slice(0, n).reduce((q, x) => q + x[1].n, 0) / T).toFixed(1), '%'); void s;
writeFileSync('/tmp/w/formas.json', JSON.stringify(L.map(([k, e]) => ({ k, n: e.n, d: e.d, w: e.w, h: e.h, ej: [...e.ej] })), null, 0));
