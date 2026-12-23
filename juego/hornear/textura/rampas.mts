// Saca las rampas de todos los materiales del motor y del catálogo (juego/hornear/textura/enriquecer.py las usa para saber de qué material es cada punto).
import { readdirSync, writeFileSync } from 'node:fs';
const raiz = new URL('../../../src/engine/gotico/', import.meta.url).pathname;
for (const f of readdirSync(raiz + 'catalogo')) await import(raiz + 'catalogo/' + f);
const { MATERIALES } = await import(raiz + 'materiales.ts');
const o: Record<string, { r: string[]; e: boolean; b: number }> = {};
for (const [k, m] of Object.entries(MATERIALES) as any) o[k] = { r: m.rampa, e: !!m.emite, b: m.brillo ?? 0 };
const { REGISTRO } = await import(raiz + 'objeto.ts'), t: Record<string, string> = {}; for (const d of REGISTRO as any[]) t[d.id] = d.tema;
writeFileSync(process.argv[2], JSON.stringify({ mat: o, tema: t })); console.log(Object.keys(o).length, 'materiales', Object.keys(t).length, 'piezas');
