// La dirección principal abre este mismo juego (26 dic 2026). La página de antes guardaba en `marca.*` y esta guarda en `prueba.marca.*`: lo que solo
// vivía en la partida de antes se suma acá, para que nadie abra la dirección de siempre y no encuentre a su héroe.
//  - Un héroe que falta (por su id) entra al final de la lista.
//  - Si el mismo héroe está en las dos y en la de antes se jugó más, entran los dos: el de antes con otro id, así que su mundo sale distinto y arranca
//    desde la entrada de su zona con el mapa por descubrir. Lo demás (nivel, equipo, misiones, viajes) va igual.
//  - Del baúl de antes, lo que no esté en ningún lado de acá queda en `marca.cofre_extra`, y main.ts lo acomoda donde haya lugar.
// Nada se reemplaza ni se borra: `marca.*` queda como estaba. Corre una vez por cada estado de la partida de antes (`prueba.unida`).
type Leer = (k: string) => string | null;
type ObjG = { uid?: number; base?: string; rareza?: string; nombre?: string[] };
type HeroeG = { id: string; clase?: string; jugado?: number; pos?: unknown; mapas?: unknown };
const huella = (s: string) => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0; return s.length + '.' + h.toString(36); };
/** La lista guardada, o null si está y no se entiende (dañada: no se toca). */
const lista = <T>(s: string | null): T[] | null => { if (s === null || s === '') return []; try { const a = JSON.parse(s); return Array.isArray(a) ? a : null; } catch { return null; } };
export function unirPartidas(leer: Leer, escribir: (k: string, v: string) => void): number {
  const crudo = leer('marca.heroes'); if (!crudo || crudo === '[]') return 0;
  const firma = huella(crudo); if (leer('prueba.unida') === firma) return 0;
  const antes = lista<HeroeG>(crudo), actual = leer('prueba.marca.heroes'), aca = lista<HeroeG>(actual); if (!antes || !aca) return 0;
  const por = new Map(aca.filter((h) => h?.id).map((h) => [h.id, h])); let n = 0;
  for (const h of antes) {
    if (!h?.id || !h.clase) continue; const q = por.get(h.id);
    if (!q) aca.push(h); else if ((h.jugado ?? 0) > (q.jugado ?? 0) + 60 && !por.has(h.id + 'a')) { const c = { ...h, id: h.id + 'a' }; delete c.pos; delete c.mapas; aca.push(c); } else continue;
    n++;
  }
  if (n) {
    // (el número de un objeto no es único entre partidas: vale junto con su base, su rareza y su nombre)
    const seña = (o: ObjG) => [o.uid, o.base, o.rareza, o.nombre?.[0]].join('|'), tiene = new Set<string>();
    const andar = (v: unknown) => { if (!v || typeof v !== 'object') return; if ((v as ObjG).uid !== undefined) tiene.add(seña(v as ObjG)); for (const q of Object.values(v)) andar(q); };
    const extra = lista<unknown>(leer('prueba.marca.cofre_extra')) ?? []; andar(aca); andar(lista(leer('prueba.marca.cofre'))); andar(extra);
    const faltan = (lista<{ o?: ObjG }>(leer('marca.cofre')) ?? []).filter((e) => e?.o?.uid !== undefined && !tiene.has(seña(e.o)));
    if (faltan.length) escribir('prueba.marca.cofre_extra', JSON.stringify([...extra, ...faltan]));
    escribir('prueba.marca.heroes', JSON.stringify(aca));
  }
  escribir('prueba.unida', firma); return n;
}
