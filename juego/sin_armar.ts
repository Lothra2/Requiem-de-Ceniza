import ts from 'typescript';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
/**
 * (24 dic 2026, entrar más rápido) El juego usa del catálogo de piezas (src/engine/gotico/catalogo) solo la ficha de cada una: su id, sus variantes, cuánto pisa. Cómo se arma en 3D lo usa el horneador, que
 * corre en el taller. Al empaquetar el juego se quita ese armado (`armar`, `pintar`) y con él todo lo que solo él usaba: eran 4 MB de código que el teléfono bajaba, leía y guardaba para nada.
 */
/** Las curvas de luz de los poderes de fuego, ya hechas (juego/hornear/curvas_doom.mts), si el fuego sigue siendo el mismo. */
function curvas(): Record<string, number[]> | null {
  try { const g = (f: string) => readFileSync(fileURLToPath(new URL('../src/engine/gotico/' + f, import.meta.url)), 'utf8'), d = JSON.parse(readFileSync(fileURLToPath(new URL('./curvas_doom.json', import.meta.url)), 'utf8')); if (createHash('sha1').update(g('poderes_doom.ts')).update(g('fuego_doom.ts')).digest('hex').slice(0, 12) === d.huella) return d.curvas; } catch { /* sin ellas */ }
  console.warn('sin-armar: las curvas de los poderes de fuego no están al día (npx tsx juego/hornear/curvas_doom.mts): el juego las calcula al abrir'); return null;
}
export function sinArmar() {
  const medida = { archivos: 0, antes: 0, quitado: 0 };
  return {
    name: 'sin-armar', apply: 'build' as const, enforce: 'pre' as const,
    transform(code: string, id: string) {
      if (/src\/engine\/gotico\/luz_efectos\.ts$/.test(id.split('?')[0]!)) { const C = curvas(); return C ? { code: code.replace(/curvaDoom\('(\w+)'\)/g, (t, i) => (C[i] ? JSON.stringify(C[i]) : t)), map: null } : null; }
      if (!/src\/engine\/gotico\/catalogo\/[^/]+\.ts$/.test(id.split('?')[0]!)) return null;
      const f = ts.createSourceFile('x.ts', code, ts.ScriptTarget.ES2022, true), R: [number, number, string][] = [];
      const ficha = (o: ts.Node) => ts.isObjectLiteralExpression(o) && o.properties.some((p) => p.name && ts.isIdentifier(p.name) && (p.name.text === 'variantes' || p.name.text === 'tema' || p.name.text === 'huella'));
      // (y el que se pasa por parámetro a la función que registra: `obj('cem2_x', ..., (v, f, g) => {...})`)
      const por = new Map<string, number>(); const mira = (n: ts.Node) => { const q = ts.isFunctionDeclaration(n) && n.name ? [n.name.text, n.parameters] as const : ts.isVariableDeclaration(n) && ts.isIdentifier(n.name) && n.initializer && (ts.isArrowFunction(n.initializer) || ts.isFunctionExpression(n.initializer)) ? [n.name.text, n.initializer.parameters] as const : null; if (q) { const i = q[1].findIndex((p) => ts.isIdentifier(p.name) && p.name.text === 'armar'); if (i >= 0 && n.getText(f).includes('registrar(')) por.set(q[0], i); } if (n === f || ts.isVariableStatement(n) || ts.isVariableDeclarationList(n)) ts.forEachChild(n, mira); };
      mira(f);
      const ve = (n: ts.Node) => {
        if (ts.isCallExpression(n) && ts.isIdentifier(n.expression) && por.has(n.expression.text)) { const x = n.arguments[por.get(n.expression.text)!]; if (x) { R.push([x.getStart(f), x.getEnd(), 'undefined as any']); n.arguments.forEach((y) => { if (y !== x) ve(y); }); return; } }
        if ((ts.isPropertyAssignment(n) || ts.isMethodDeclaration(n) || ts.isShorthandPropertyAssignment(n)) && ts.isIdentifier(n.name) && (n.name.text === 'armar' || n.name.text === 'pintar') && ficha(n.parent)) { R.push([n.getStart(f), n.getEnd(), `${n.name.text}: undefined as any`]); return; }
        ts.forEachChild(n, ve);
      };
      ve(f); if (!R.length) return null; let s = code; for (const [a, b, t] of R.sort((p, q) => q[0] - p[0])) s = s.slice(0, a) + t + s.slice(b);
      medida.archivos++; medida.antes += code.length; medida.quitado += code.length - s.length; return { code: s, map: null };
    },
    buildEnd() { if (medida.archivos) console.log(`sin-armar: ${medida.archivos} archivos del catálogo, ${(medida.quitado / 1e6).toFixed(2)} de ${(medida.antes / 1e6).toFixed(2)} MB afuera`); },
  };
}
