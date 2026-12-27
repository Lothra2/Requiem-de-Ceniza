// El taller de los atlas por rumbo (24 dic 2026, motor/cuerpos_grandes.ts): arma un atlas chico con los cuadros que se piden, recortados de los
// atlas grandes en que vienen regados. Cada atlas grande se baja y se decodifica una sola vez para todos los pedidos que lo esperan, se copian
// sus cuadros y se suelta. No sabe nada del juego ni del DOM: corre en un obrero (motor/mini.worker.ts) o, si no se puede, en la página.
/** De dónde sale cada cuadro en el atlas grande, cuánto mide y dónde cae en el chico. */
export type Pegue = [sx: number, sy: number, w: number, h: number, dx: number, dy: number];
/** `c`: las capas que van encima de ese atlas grande antes de recortar (motor/discos.ts): lo que se borra y lo que sigue por debajo. */
export interface Pedido { id: string; w: number; h: number; de: { u: string; p: Pegue[]; c?: string[] }[] }
type Lienzo = OffscreenCanvas | HTMLCanvasElement;
interface Obra { w: number; h: number; cv: Lienzo | null; c: OffscreenCanvasRenderingContext2D | CanvasRenderingContext2D | null; falta: Map<string, { p: Pegue[]; c?: string[] }>; ok: (b: ImageBitmap | null) => void; de: number }
export class Taller {
  /** Cuántos de sus atlas grandes lleva pegados cada pedido (para la barra de carga). */ avisa: ((id: string, k: number) => void) | null = null;
  /** (25 dic 2026) Un archivo que ya no existe en el sitio: salió otra versión con el juego abierto. Quien escucha busca la versión nueva. */ falto: ((u: string) => void) | null = null;
  private obras = new Map<string, Obra>(); private en = new Set<string>(); private mal = new Map<string, number>(); private aMano: { u: string; im: ImageBitmap; c: (ImageBitmap | null)[]; t: number }[] = []; private n = 0; private reloj: ReturnType<typeof setTimeout> | null = null; private listos: { u: string; b: Blob }[] = []; private bajan = 0;
  /**
   * `max` cuántos atlas grandes se abren a la vez y `quedan` cuántos se guardan un momento por si el pedido que viene es del mismo. Las descargas van adelante (`red`, seis a la vez): cerrado, un atlas pesa
   * medio MB y no 16, y así esperar a la red no le ocupa el lugar a uno abierto.
   */
  constructor(private max: number, private quedan: number, private lienzo: (w: number, h: number) => Lienzo, private baja: (u: string) => Promise<Blob | null | 'no'>, private abre: (b: Blob) => Promise<ImageBitmap | null> = (b) => createImageBitmap(b), private red = 6) {}
  pedir(p: Pedido): Promise<ImageBitmap | null> {
    return new Promise((ok) => { this.obras.set(p.id, { w: p.w, h: p.h, cv: null, c: null, falta: new Map(p.de.map((d) => [d.u, { p: d.p, c: d.c }])), ok, de: p.de.length }); for (const g of this.aMano.slice()) this.reparte(g.u, g.im, g.c); this.sigue(); });
  }
  /** Del pedido más viejo, el atlas grande que más pedidos esperan. */
  private toca(): string | null {
    for (const o of this.obras.values()) { let mejor: string | null = null, m = 0; for (const u of o.falta.keys()) { if (this.en.has(u)) continue; let k = 0; for (const q of this.obras.values()) if (q.falta.has(u)) k++; if (k > m) { m = k; mejor = u; } } if (mejor) return mejor; }
    return null;
  }
  private sigue() {
    while (this.bajan < this.red) { const u = this.toca(); if (!u) break; this.en.add(u); this.bajan++; void this.trae(u); }
    while (this.n < this.max && this.listos.length) { this.n++; const x = this.listos.shift()!; void this.fuente(x.u, x.b); }
  }
  private async trae(u: string) { let b: Blob | null | 'no' = null; try { b = await this.baja(u); } catch { b = null; } this.bajan--; if (b === 'no') this.noEsta(u); else if (b) this.listos.push({ u, b }); else this.falla(u); this.sigue(); }
  /**
   * (25 dic 2026) El sitio dice que ese archivo no existe (se publicó otra versión con el juego abierto). Antes, al quinto intento la lámina ENTERA de la zona salía vacía: un pueblo o una cripta sin
   * muros ni piezas. Se pregunta una segunda vez a los 2 s y, si sigue sin estar, la lámina se arma sin esa pieza: falta una cosa, no el mundo.
   */
  private noEsta(u: string) {
    const k = (this.mal.get(u) ?? 0) + 3; this.mal.set(u, k); if (k < 5) { setTimeout(() => { this.en.delete(u); this.sigue(); }, 2000); return; }
    this.mal.delete(u); this.en.delete(u); this.falto?.(u); for (const [id, o] of [...this.obras]) if (o.falta.delete(u) && !o.falta.size) this.entrega(id, o);
  }
  private entrega(id: string, o: Obra) {
    this.obras.delete(id); const cv = o.cv as any; if (!cv) { o.ok(null); return; }
    // (27 dic 2026: con la memoria de la tarjeta al tope `transferToImageBitmap` tira un error, y esa lámina no llegaba nunca: se copia, y si tampoco se puede la página usa el atlas entero)
    if (typeof cv.transferToImageBitmap === 'function') { let b: any = null; try { b = cv.transferToImageBitmap(); } catch { b = null; } if (b) { o.ok(b); return; } }
    try { createImageBitmap(cv).then((b) => { cv.width = cv.height = 0; o.ok(b); }, () => o.ok(null)); } catch { o.ok(null); }
  }
  /** No bajó o no abrió: se intenta otra vez, cada vez más tarde, y a la quinta el pedido se devuelve vacío (la página usa el atlas entero). */
  private falla(u: string) {
    const k = (this.mal.get(u) ?? 0) + 1; this.mal.set(u, k); if (k < 5) { setTimeout(() => { this.en.delete(u); this.sigue(); }, 250 * 2 ** k); return; }
    this.mal.delete(u); this.en.delete(u); for (const [id, o] of [...this.obras]) if (o.falta.has(u)) { this.obras.delete(id); o.ok(null); }
  }
  private async fuente(u: string, b: Blob) {
    let im: ImageBitmap | null = null; try { im = await this.abre(b); } catch { im = null; }
    const c: (ImageBitmap | null)[] = []; if (im) for (const o of this.obras.values()) { const f = o.falta.get(u); if (f?.c) { for (const q of f.c) { try { const d = await this.baja(q); c.push(d && d !== 'no' ? await this.abre(d) : null); } catch { c.push(null); } } break; } }
    this.n--; if (!im) { this.falla(u); this.sigue(); return; }
    this.en.delete(u); this.mal.delete(u); this.reparte(u, im, c); this.aMano.push({ u, im, c, t: Date.now() }); while (this.aMano.length > this.quedan) this.cierra(this.aMano.shift()!); this.limpia(); this.sigue();
  }
  private limpia() { if (this.reloj) return; this.reloj = setTimeout(() => { this.reloj = null; const t = Date.now(); while (this.aMano.length && t - this.aMano[0]!.t > 2500) this.cierra(this.aMano.shift()!); if (this.aMano.length) this.limpia(); }, 1200); }
  private cierra(g: { im: ImageBitmap; c: (ImageBitmap | null)[] }) { g.im.close(); for (const q of g.c) q?.close(); }
  private reparte(u: string, im: ImageBitmap, c: (ImageBitmap | null)[]) {
    for (const [id, o] of [...this.obras]) {
      const f = o.falta.get(u); if (!f) continue; const p = f.p; if (!o.cv) { o.cv = this.lienzo(o.w, o.h); o.c = o.cv.getContext('2d') as any; o.c!.imageSmoothingEnabled = false; }
      for (const [sx, sy, w, h, dx, dy] of p) o.c!.drawImage(im, sx, sy, w, h, dx, dy, w, h);
      if (f.c && c[0]) { // (el borde de los discos de tierra: se borra lo que dice la primera capa y por debajo sigue la segunda, cada recorte en lo suyo)
        o.c!.globalCompositeOperation = 'destination-out'; for (const [sx, sy, w, h, dx, dy] of p) o.c!.drawImage(c[0], sx, sy, w, h, dx, dy, w, h);
        if (c[1]) { o.c!.globalCompositeOperation = 'destination-over'; for (const [sx, sy, w, h, dx, dy] of p) o.c!.drawImage(c[1], sx, sy, w, h, dx, dy, w, h); } o.c!.globalCompositeOperation = 'source-over';
      }
      o.falta.delete(u); this.avisa?.(id, 1 - o.falta.size / o.de); if (!o.falta.size) this.entrega(id, o);
    }
  }
}
/** Baja un atlas sin abrirlo. 'no': el sitio dice que no existe (o devolvió una página en vez de una imagen); null: falló la red, se puede volver a probar. */
export async function bajaBlob(u: string): Promise<Blob | null | 'no'> { const r = await fetch(u); if (r.status === 404 || r.status === 410) return 'no'; if (!r.ok) return null; const b = await r.blob(); return /^text\//.test(b.type) ? 'no' : b; }
