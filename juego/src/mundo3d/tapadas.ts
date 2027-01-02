// Dónde, estando quieto todo, hay algo entre la vista y el que juega: una peña, la montaña, una casa. Ahí se le abre la ventana (escena3d.ts, `tapado`), también en el terreno (suelo.ts, `VENTANA`).
// Se calcula de una vez, pintando la tierra entera y preguntándole a la tarjeta celda por celda: `HORNEA=1 tapados.cjs <salida.png> <zona>` reescribe su renglón de abajo. **Si cambia el plano de una tierra de esta lista, hay que volver a correrlo.**
// Lo que se mueve (una puerta que sube) lo dice el guion de cada tierra con `tapaMas`. `__sinTapadas` lo apaga.
/* (cada renglón: cuántas celdas seguidas no, cuántas sí, cuántas no... de a siete bits, en base 64) */
const T: Record<string, string> = {
  // <<TAPADAS
  a4_fortin: 'pw0BlAEDkgEDBgEMAX8CCAGaBwHvEwGWAQEJAYwBAZwBAZYBAQMBkgEBAwGMAQEFAY4BAwIBAgGMAQICAQECAgGQAQEFAZABAZYBAZYBAd8BAQEBkwEEkwEEkAEFNwEFAVMEOQFTAQMDPAFVA5IBAzkBBgEYATgDQgFQAkQBTwJFAU4BIQEcATEBRQEdAjEBXwEEAXQBFQEGAQQBLAGWAQFfAjUBVgEIAY0BAQQCAgGNAQEDAgMBBQGLAQEKAYcBAZYBASsBZAEFAXsBEwEBAQQBewETATEBUAFFAYcCASkDAQGNAwGVAQKVAQHoAwFPAZQBApMBApMBApMBApQBAQYCiwEBlgEBBQGQAQEDAjcBWQEDAjUBWwICATQBXQEDAZYBAecCAWIBuAEClAEB/wIB/QMBlAECFwHyBQFxAQkBGgF5ARwBdwEeAXUBIAHEAwGUAQEBAZMBAgEBkgEDkwECkg0=',
  a4_picos: '8hMF3wEE4QEC5AEB5AEC5AEC5AEB5QEB5QEBNgHlAQLkAQPjAQTjAQKjAwFmAX8B5gED5wECKgEuAi4DhQEBLAMvA4QBAS0DLwPgAQECBN8BCN8BBAMB3wEBswQC5QEB5QEC5QEE4QEG4QEEVgKLAQFYAwEC4QEEAQFtAXIHbQFrAQYHbQFoCQEG1AEMAQbTAQwCBtMBBwkDCQPHAQYMAggDxwEFFgEBAcgBBBgByQED4wED4gEE4wEC5AEC5QEB5QEBhQcDiQECWQNGAUAEWARGAT8FVwWFAQZWBoUBAlcFyQECFwPKAQMWA8sBARgC0wYBAQHiAQEBAQEB4AEBAQPgAQEBBgIB2gEBAQEBAgEDAQHZAQEBBWkCdQJuAnQDbQNyAQECbgNyAQECbQVxAQECbQNzAQECbQEDAXEBAQHkAQH6DgLlAQLkAQLNDQLTAQMOAtMBBAwD0wEGCgPTAQECA+ABAQMC4QEB5QEC5QEBaQF7AmgBTgEsA2UFTAIrAmYGPAEPA5IBBjwBDgRhAgIBKwU8Aw4BYwIBBGsDcAhpAQIDNgE5CGkCAQFxCWgBcwYEAdwBBKsBATcBggIBjgEBVwKMAQFYAlcBMwFXBVYCOQFPBVYDNwFRA1gDjgEBVASFAQIGAVQEhgEBXATTAQINBeIBBSoBtwECAgEqAmABAQGAAQReAQEBAQEgAV8EXAEBAwEBIAFfBFoBAQECAiECWgEDBRsBPAEBAgQCHwQwAScBBQQaAjoBAQIGAR8FLwEoAQUEGgIXASICKAUrAzAEGgIXASABAQInAgMBKwIqAQYEGQM4AQECVwUmAwYEGQM4AQEBVwYlBQUEGAU3AVYJJAIBAwUFFwWNAQojAQMEBAICARYHjAEJKAQfB4oBCicGAwEbBokBCgIBJAgeB4kBCQECJQcfB4gBCAEDJQgeCIgBAQEDAgQmBiAIjQEEKQMhCn4CCgUqASMFAgJVASkCBgEBBk4EBQFSASsDBQhPAwYBQgE6AgcHTwJJARMCMAZQAUkCEAUxBJsBARAGMgKcAQEQBjIBrgEGFwHIAQcXAcEBAQYHBwEOAokBATcBBQgHAQ0DiQEBNwEFCQUCCQICA8cBCQEHBgQBBMcBDgUCAgnGAQ0FEMQBDQURwwENBBLDAQ4CFBEBsAEeAwMQAQECRwNjHwMEEwFHA2IfAwULAQcCRgNZAgciBAETAkUCWgUEDgINFQEIAaEBFiYBqQEEARAoAagBAgUBAwkpAqYBAwoHKwK0AQSJFg==',
  // TAPADAS>>
};
const ya = new Map<string, Uint8Array>();
export const hayTapadas = (id: string): boolean => !!T[id] && !(globalThis as any).__sinTapadas;
/** Un 1 en cada celda tapada, o nada si esa tierra no tiene ninguna. */
export function tapadasDe(id: string, n: number): Uint8Array | null {
  if (!hayTapadas(id)) return null; let m = ya.get(id); if (m && m.length === n) return m; m = new Uint8Array(n); const s = atob(T[id]); let i = 0, v = 0, k = 0, c = 0; for (let q = 0; q < s.length; q++) { const b = s.charCodeAt(q); c |= (b & 127) << k; k += 7; if (b & 128) continue; if (v) m.fill(1, i, i + c); i += c; v ^= 1; c = k = 0; } ya.clear(); ya.set(id, m); return m;
}
