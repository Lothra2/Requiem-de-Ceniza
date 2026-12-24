// El informe de fallos en pantalla (rama movimiento, 5 dic 2026), para que Rick le pueda sacar una foto en el iPhone. Solo en el
// teléfono y el iPad (motor/memoria_tactil.ts, `memoriaJusta`); en el PC nada cambia. `__sinAvisoFallos` lo apaga.
// - Los errores que se escapan (window 'error' y 'unhandledrejection', también antes de que arranque el juego) se anotan en
//   `marca.fallos` como los de `reportarFallo` de main.ts (las últimas 12; no es la partida) y se muestran en un recuadro arriba.
// - Si Safari mata la página por memoria no corre nada más: por eso, mientras se juega, se anota cada 5 s una foto de la memoria
//   (`marca.memoria`) y una marca de "abierto" (`marca.viva`) que se borra al cerrar o esconder la página. Si al abrir la marca sigue
//   ahí, la vez anterior se cerró de golpe: se avisa con la última foto de la memoria.
import { memoriaJusta } from '../motor/memoria_tactil';
import { memoriaAtlas, memoriaRel } from '../motor/assets';

declare const __VERSION__: string;
const G = globalThis as any;
const ver = () => { try { return __VERSION__; } catch { return '?'; } };
const leerJ = (k: string, d: any) => { try { return JSON.parse(localStorage.getItem(k) ?? '') ?? d; } catch { return d; } };
const escribirJ = (k: string, v: any) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* sin espacio */ } };
const activo = () => memoriaJusta() && !G.__sinAvisoFallos && typeof document !== 'undefined';

let caja: HTMLDivElement | null = null;
const lineas: string[] = [];
function mostrar(titulo: string, texto: string) {
  if (!activo()) return;
  lineas.push(texto); while (lineas.length > 6) lineas.shift();
  const pintar = () => {
    if (!document.body) { setTimeout(pintar, 200); return; }
    if (!caja) {
      caja = document.createElement('div');
      caja.style.cssText = 'position:fixed;left:8px;right:8px;top:8px;z-index:99999;background:rgba(18,8,6,.93);color:#f0d8b8;border:1px solid #a0502a;font:12px/1.35 monospace;padding:8px 52px 8px 10px;max-height:46vh;overflow:auto;white-space:pre-wrap;word-break:break-word;border-radius:4px';
      const x = document.createElement('button'); x.textContent = '×'; x.setAttribute('aria-label', 'Cerrar');
      x.style.cssText = 'position:absolute;right:2px;top:2px;width:44px;height:44px;font:24px sans-serif;color:#f0d8b8;background:none;border:0';
      x.onclick = (e) => { e.stopPropagation(); caja?.remove(); caja = null; lineas.length = 0; };
      caja.appendChild(x); caja.appendChild(document.createElement('div'));
      document.body.appendChild(caja);
    }
    (caja.lastChild as HTMLDivElement).textContent = titulo + '\n' + lineas.join('\n') + `\n(versión ${ver()}. Sácale una foto y mándasela a Claude)`;
  };
  pintar();
}
/** Lo llama `reportarFallo` de main.ts: el mismo fallo, en el recuadro. */
export function avisoFallo(donde: string, m: string, pila = '') { mostrar('Fallo del juego', `${new Date().toLocaleTimeString()} ${donde}: ${m}${pila ? '\n  ' + pila : ''}`); }

/** Lo que no es un fallo del juego (el audio sin permiso, una descarga cortada, un script de otro dominio). */
const ruido = (m: string) => /NotAllowedError|AbortError|play\(\)|The operation was aborted|^Script error\.?$|ResizeObserver/i.test(m);
function anotar(donde: string, e: any) {
  // (el nombre y el mensaje por separado: juntos, con el nombre vacío, " Script error." no casaba con ^Script y salía el recuadro en el iPhone)
  if (ruido(String(e?.name ?? '')) || ruido(String(e?.message ?? e ?? '').trim())) return;
  const m = String(e?.message ?? e ?? '').slice(0, 160), pila = String(e?.stack ?? '').split('\n').slice(1, 3).map((l) => l.trim().replace(/\(.*\/(.*?):(\d+):\d+\)/, '$1:$2')).join(' < ');
  const a = leerJ('marca.fallos', []); a.push({ v: ver(), f: new Date().toISOString(), donde, zona: G.__juego?.()?.zona?.id, m, pila, mem: { ...foto() } }); escribirJ('marca.fallos', a.slice(-12));
  avisoFallo(donde, m, pila);
}
function foto() {
  const o: Record<string, number | string> = { atlas: Math.round(memoriaAtlas()), rel: Math.round(memoriaRel()) };
  const pm = (performance as any).memory; if (pm) o.heap = Math.round(pm.usedJSHeapSize / 1e6);
  o.pintor = document.querySelector('iframe[src*="pintar_b"]') ? 1 : 0;
  try { o.zona = G.__juego?.()?.zona?.id ?? ''; o.estado = G.__estado?.() ?? ''; } catch { /* nada */ }
  return o;
}
let ultimaFoto = 0;
/** Cada 1,5 s desde `cuidarMemoria` (main.ts); escribe como mucho cada 5 s. */
export function anotarMemoria() {
  if (!activo()) return;
  const t = performance.now(); if (t - ultimaFoto < 5000) return; ultimaFoto = t;
  escribirJ('marca.memoria', { t: Date.now(), v: ver(), ...foto() });
  escribirJ('marca.viva', { t: Date.now(), v: ver() });
}

if (typeof window !== 'undefined' && memoriaJusta()) {
  // ¿la vez anterior se cerró de golpe?
  const viva = leerJ('marca.viva', null), mem = leerJ('marca.memoria', null);
  if (viva && Date.now() - viva.t < 7 * 864e5) {
    const cuando = new Date(viva.t).toLocaleString();
    const a = leerJ('marca.fallos', []); a.push({ v: viva.v, f: new Date(viva.t).toISOString(), donde: 'cierre', m: 'la página se cerró de golpe (¿memoria?)', mem }); escribirJ('marca.fallos', a.slice(-12));
    setTimeout(() => mostrar('La última vez el juego se cerró de golpe', `${cuando}: ${mem ? `atlas ${mem.atlas} MB, relieves ${mem.rel} MB${mem.heap ? ', JS ' + mem.heap + ' MB' : ''}, pintor 3D ${mem.pintor ? 'abierto' : 'cerrado'}, ${mem.estado} ${mem.zona}` : 'sin foto de la memoria'}`), 1500);
  }
  try { localStorage.removeItem('marca.viva'); } catch { /* nada */ }
  const limpio = () => { try { localStorage.removeItem('marca.viva'); } catch { /* nada */ } };
  window.addEventListener('pagehide', limpio);
  document.addEventListener('visibilitychange', () => { if (document.hidden) limpio(); else ultimaFoto = 0; });
  window.addEventListener('error', (ev) => { if (ev?.error || ev?.message) anotar('error', ev.error ?? ev.message); });
  window.addEventListener('unhandledrejection', (ev) => anotar('promesa', (ev as PromiseRejectionEvent).reason));
  G.__avisoFallo = mostrar;
}
