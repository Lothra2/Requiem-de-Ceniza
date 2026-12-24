/**
 * (24 dic 2026, entrar más rápido) La curva de luz de cada poder de fuego (luz_efectos.ts) sale de correr su llama entera cuadro por cuadro, y el juego lo hacía al abrir: medio segundo del teléfono para nueve listas de
 * números que son siempre las mismas. Acá se corren una vez y `sinArmar` (juego/sin_armar.ts) las pone ya hechas al empaquetar. Si cambia el fuego (la huella no coincide), el juego vuelve a calcularlas solo.
 * Uso: npx tsx juego/hornear/curvas_doom.mts
 */
import { readFileSync, writeFileSync } from 'node:fs'; import { createHash } from 'node:crypto'; import { fileURLToPath } from 'node:url';
import { curvaDoom } from '../../src/engine/gotico/poderes_doom';
const g = (f: string) => readFileSync(fileURLToPath(new URL('../../src/engine/gotico/' + f, import.meta.url)), 'utf8'), ids = [...new Set([...g('luz_efectos.ts').matchAll(/curvaDoom\('(\w+)'\)/g)].map((m) => m[1]!))];
const huella = createHash('sha1').update(g('poderes_doom.ts')).update(g('fuego_doom.ts')).digest('hex').slice(0, 12), curvas = Object.fromEntries(ids.map((i) => [i, curvaDoom(i)]));
writeFileSync(fileURLToPath(new URL('../curvas_doom.json', import.meta.url)), JSON.stringify({ huella, curvas })); console.log(ids.length, 'curvas', huella);
