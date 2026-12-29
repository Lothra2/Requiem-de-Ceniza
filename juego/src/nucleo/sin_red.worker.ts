// El hilo que baja el juego entero para jugar sin internet (sin_red.ts). Va aparte de la página: son 1.650 archivos, casi todos de pocos KB, y en la página cada uno esperaba cuatro veces su turno detrás del dibujo.
// Cada archivo se pide con su huella en la dirección, se comprueba contra ella y recién entonces se guarda. Los grandes van de a pocos y los chicos de a muchos, a la vez.
interface Pedido { sitio: string; caja: string; falta: [rel: string, huella: string, peso: number][]; grandes: number; chicos: number }
const CRUDA = { cache: 'no-store', headers: { 'x-requiem': '1' } } as RequestInit; // (la marca le dice al guardián que esto va a la red)
const huella = async (b: ArrayBuffer) => [...new Uint8Array(await crypto.subtle.digest('SHA-1', b))].slice(0, 6).map((q) => q.toString(16).padStart(2, '0')).join(''), pausa = (ms: number) => new Promise<void>((ok) => setTimeout(ok, ms));
self.onmessage = async (e: MessageEvent<Pedido>) => {
  const { sitio, caja, falta, grandes, chicos } = e.data; let mal = '' as '' | 'red' | 'lugar' | 'sitio', va = 0, cortado = 0, dije = 0;
  const cuenta = () => { if (va || cortado !== dije) { self.postMessage({ va, cortado: cortado > 0 }); va = 0; dije = cortado; } }, reloj = setInterval(cuenta, 180);
  try {
    const c = await caches.open(caja);
    const mano = async (cola: Pedido['falta']) => {
      while (cola.length && !mal) {
        const [rel, h, n] = cola.shift()!, suyo = rel.startsWith('acto1/'), u = sitio + rel + '?h=' + h; let espera = 0;
        for (let k = 0; ; k++) {
          let b: ArrayBuffer | null = null, tipo = '', st = 0; try { const r = await fetch(u, CRUDA); st = r.status; tipo = r.headers.get('content-type') ?? ''; if (r.ok) b = await r.arrayBuffer(); } catch { /* se cortó */ }
          if (b && (await huella(b)) !== h && (suyo || k < 1)) { b = null; st = 409; } // (el sitio todavía da otra versión de este archivo. Lo compartido se acepta: el juego de pixel lo puede haber retocado)
          if (b) { try { await c.put(u, new Response(b, { headers: { 'content-type': tipo || 'application/octet-stream' } })); } catch (x: any) { mal = x?.name === 'QuotaExceededError' || /quota/i.test(String(x)) ? 'lugar' : 'sitio'; } if (!mal) va += n; break; }
          if (st === 404 && !suyo) { va += n; break; } // (algo compartido que ya no está en el sitio: con red tampoco se ve)
          if (k >= 4) { mal = st ? 'sitio' : 'red'; break; } if (mal) break; if (!st && !espera) { espera = 1; cortado++; } await pausa(900 * (k + 1) * (0.8 + Math.random() * 0.4));
        }
        if (espera) cortado--;
      }
    };
    const G = falta.filter((q) => q[2] > 150e3), C = falta.filter((q) => q[2] <= 150e3); await Promise.all([...Array.from({ length: grandes }, () => mano(G)), ...Array.from({ length: chicos }, () => mano(C))]);
  } catch { mal = mal || 'sitio'; }
  clearInterval(reloj); cuenta(); self.postMessage({ fin: mal });
};
export {};
