// Lo que se pide a la red se vuelve a pedir solo (25 dic 2026).
//
// Los primeros segundos después de publicar una versión, GitHub Pages contesta 503 a ratos, mientras calienta sus copias (medido en la dirección real: unas decenas de archivos). Las piezas
// del mapa ya se volvían a pedir (motor/assets.ts), pero lo que se pide UNA vez (el mapa del HUD, los índices de íconos y de objetos, las fichas del sonido, los pisos, el 3D del héroe) quedaba
// sin cargar toda la sesión: el juego caía a lo viejo y parecía roto. Acá todo lo propio del sitio se repite hasta cuatro veces, cada vez con más pausa.
//  - `fetch`: con 5xx, 429 o sin respuesta. Un 404 de verdad no se repite: el archivo no existe y quien pidió sabe qué hacer.
//  - las imágenes sueltas (`new Image()`): el aviso de error se guarda hasta agotar los intentos, y `decode()` espera al intento bueno.
//  - los hilos (`new Worker()`): se abren cuando su programa ya bajó.
// `__redVieja` (desde el arranque) lo apaga. `__red` cuenta lo repetido.
const G = globalThis as any, PAUSAS = [450, 1200, 2800, 6000];
export const red = { pedidas: 0, salvadas: 0, perdidas: 0 }; G.__red = red;
const espera = (k: number) => new Promise<void>((ok) => setTimeout(ok, PAUSAS[Math.min(k, PAUSAS.length - 1)]! * (0.75 + Math.random() * 0.5)));
// (la dirección principal abre el juego desde otra carpeta, con <base>: lo relativo va contra la base de la página, no contra su dirección)
const propia = (u: string): URL | null => { try { const x = new URL(u, typeof document !== 'undefined' ? document.baseURI : location.href); return x.origin === location.origin && /^https?:$/.test(x.protocol) ? x : null; } catch { return null; } };
if (typeof window !== 'undefined' && typeof window.fetch === 'function' && !G.__redVieja) {
  const crudo = window.fetch.bind(window);
  const firme = async (input: any, init?: RequestInit): Promise<Response> => {
    const esObj = input && typeof input === 'object' && typeof input.url === 'string', u = propia(esObj ? input.url : String(input)), m = String(init?.method ?? (esObj ? input.method : 'GET')).toUpperCase();
    // (la versión se pregunta seguido y sola: no hace falta insistir)
    if (!u || m !== 'GET' || /version\.json$/.test(u.pathname)) return crudo(input, init);
    for (let k = 0; ; k++) {
      let r: Response | null = null, mal: unknown = null;
      try { r = await crudo(esObj ? u.href : input, esObj && !init ? { headers: input.headers, credentials: input.credentials } : init); } catch (e) { mal = e; }
      if (r && (r.ok || (r.status < 500 && r.status !== 429))) { if (k) red.salvadas++; return r; }
      if (k >= PAUSAS.length || init?.signal?.aborted || (mal as any)?.name === 'AbortError') { red.perdidas++; if (r) return r; throw mal; }
      red.pedidas++; await espera(k);
    }
  };
  window.fetch = firme as typeof window.fetch; G.__fetchFirme = firme;

  // Los hilos (la luz con forma, el agua, la lectura de dibujos, los cuerpos grandes, los pintores): si lo que no baja es su programa, el hilo muere sin arrancar y lo suyo se pierde o se hace en
  // la página, a tirones. Se abre recién cuando su programa bajó bien (queda en la memoria del navegador) y lo que se le manda mientras tanto espera en fila, en orden.
  if (typeof Worker === 'function') {
    const Hilo = Worker, sanos = new Map<string, Promise<void> | true>();
    const sano = (u: string) => { let q = sanos.get(u); if (!q) sanos.set(u, (q = firme(u).then((r) => (r.ok ? r.arrayBuffer() : null)).then(() => { /* bajó */ }, () => { /* que lo diga el hilo */ }).then(() => { sanos.set(u, true); }))); return q; };
    class HiloFirme {
      onmessage: any = null; onmessageerror: any = null; onerror: any = null; w: Worker | null = null; fila: [any, any][] = []; oyen: [string, any, any][] = []; fin = false;
      constructor(url: string | URL, op?: WorkerOptions) {
        const abrir = () => {
          if (this.fin) return; let w: Worker; try { w = new Hilo(url, op); } catch { this.onerror?.(new Event('error')); return; }
          this.w = w; w.onmessage = (e) => this.onmessage?.(e); w.onmessageerror = (e) => this.onmessageerror?.(e); w.onerror = (e) => this.onerror?.(e);
          for (const [t, f, o] of this.oyen) w.addEventListener(t, f, o); for (const [m, t] of this.fila.splice(0)) w.postMessage(m, t);
        };
        const u = propia(String(url)); const q = u ? sano(u.href) : true; if (q === true) abrir(); else void q.then(abrir);
      }
      postMessage(m: any, t?: any) { if (this.w) this.w.postMessage(m, t); else if (!this.fin) this.fila.push([m, t]); }
      terminate() { this.fin = true; this.fila.length = 0; this.w?.terminate(); }
      addEventListener(t: string, f: any, o?: any) { this.oyen.push([t, f, o]); this.w?.addEventListener(t, f, o); }
      removeEventListener(t: string, f: any, o?: any) { this.oyen = this.oyen.filter((q) => q[0] !== t || q[1] !== f); this.w?.removeEventListener(t, f, o); }
    }
    window.Worker = HiloFirme as unknown as typeof Worker;
  }
}
if (typeof HTMLImageElement !== 'undefined' && !G.__redVieja) {
  const P = HTMLImageElement.prototype, D = Object.getOwnPropertyDescriptor(P, 'src');
  if (D?.set && D.get) {
    interface Pedido { url: string; k: number; fin: Promise<boolean>; ok: (v: boolean) => void }
    const vivos = new WeakMap<HTMLImageElement, Pedido>();
    const quitar = (im: HTMLImageElement, v: boolean) => { const q = vivos.get(im); if (q) { vivos.delete(im); q.ok(v); } };
    Object.defineProperty(P, 'src', { configurable: true, enumerable: true, get: D.get, set(this: HTMLImageElement, v: string) {
      const im = this; if (vivos.has(im)) quitar(im, false); const u = v ? propia(String(v)) : null;
      if (u) { let ok!: (v: boolean) => void; const fin = new Promise<boolean>((r) => { ok = r; }), q: Pedido = { url: u.href, k: 0, fin, ok }; vivos.set(im, q);
        const alCargar = () => { if (vivos.get(im) !== q) return; if (q.k) red.salvadas++; soltar(); quitar(im, true); };
        // (en captura: va antes que los avisos de quien la pidió, que solo se enteran si de verdad no hubo caso)
        const alFallar = (e: Event) => { if (vivos.get(im) !== q) { soltar(); return; } if (q.k >= 3) { red.perdidas++; soltar(); quitar(im, false); return; }
          e.stopImmediatePropagation(); red.pedidas++; const k = q.k++; void espera(k).then(() => { if (vivos.get(im) === q) D.set!.call(im, q.url + (q.url.includes('?') ? '&' : '?') + 'r=' + q.k); }); };
        const soltar = () => { im.removeEventListener('load', alCargar, true); im.removeEventListener('error', alFallar, true); };
        im.addEventListener('load', alCargar, true); im.addEventListener('error', alFallar, true); }
      D.set!.call(im, v);
    } });
    const dec = P.decode;
    if (dec) P.decode = function (this: HTMLImageElement) { return dec.call(this).catch(async (e) => { await new Promise((r) => setTimeout(r, 0)); const q = vivos.get(this); if (!q || !(await q.fin)) throw e; return dec.call(this); }); };
  }
}
// (el juego abrió: index.html vuelve a tener sus cuatro intentos)
try { sessionStorage.removeItem('abre-otra-vez'); } catch { /* sin memoria de sesión */ }
export {};
