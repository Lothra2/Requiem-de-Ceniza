// Ordenar por profundidad sin fabricar basura (27 dic 2026, Rick: «no es fluido ni en el PC»). `sort` con una resta arma un número suelto por comparación: unas once mil por cuadro. Este hace lo mismo
// que él (estable: a igual número queda el orden que traían) sobre dos arreglos de números que se usan siempre.
let K = new Float64Array(2048), A = new Int32Array(2048), B = new Int32Array(2048); const paso: any[] = [];
export function porProf<T extends { prof: number }>(L: T[]): T[] {
  const n = L.length; if (n < 2) return L; if (K.length < n) { K = new Float64Array(n * 2); A = new Int32Array(n * 2); B = new Int32Array(n * 2); }
  let ya = true; for (let i = 0; i < n; i++) { K[i] = L[i]!.prof; A[i] = i; if (i && !(K[i]! >= K[i - 1]!)) ya = false; } if (ya) return L;
  // de a 12 por inserción, y después se funden de a pares
  for (let i0 = 0; i0 < n; i0 += 12) { const i1 = Math.min(n, i0 + 12); for (let i = i0 + 1; i < i1; i++) { const x = A[i]!, k = K[x]!; let j = i - 1; while (j >= i0 && K[A[j]!]! > k) { A[j + 1] = A[j]!; j--; } A[j + 1] = x; } }
  let a = A, b = B; for (let t = 12; t < n; t *= 2) { for (let i0 = 0; i0 < n; i0 += t * 2) { const m = Math.min(n, i0 + t), f = Math.min(n, i0 + t * 2); let i = i0, j = m, o = i0; while (i < m && j < f) { if (K[a[j]!]! < K[a[i]!]!) b[o++] = a[j++]!; else b[o++] = a[i++]!; } while (i < m) b[o++] = a[i++]!; while (j < f) b[o++] = a[j++]!; } const c = a; a = b; b = c; }
  for (let i = 0; i < n; i++) paso[i] = L[a[i]!]; for (let i = 0; i < n; i++) { L[i] = paso[i]; paso[i] = undefined; } return L;
}
