// El taller de los atlas por rumbo (24 dic 2026, motor/cuerpos_grandes.ts): arma un atlas chico con los cuadros que se piden, recortados de los
// atlas grandes en que vienen regados. Cada atlas grande se baja y se decodifica una sola vez para todos los pedidos que lo esperan, se copian
// sus cuadros y se suelta. No sabe nada del juego ni del DOM: corre en un obrero (motor/mini.worker.ts) o, si no se puede, en la página.
/** De dónde sale cada cuadro en el atlas grande, cuánto mide y dónde cae en el chico. */
export type Pegue = [sx: number, sy: number, w: number, h: number, dx: number, dy: number];
export interface Pedido { id: string; w: number; h: number; de: { u: string; p: Pegue[] }[] }
type Lienzo = OffscreenCanvas | HTMLCanvasElement;
interface Obra { w: number; h: number; cv: Lienzo | null; c: OffscreenCanvasRenderingContext2D | CanvasRenderingContext2D | null; falta: Map<string, Pegue[]>; ok: (b: ImageBitmap | null) => void }
export class Taller {
  private obras = new Map<string, Obra>(); private en = new Set<string>(); private mal = new Map<string, number>(); private aMano: { u: string; im: ImageBitmap; t: number }[] = []; private n = 0; private reloj: ReturnType<typeof setTimeout> | null = null;
  /** `max` cuántos atlas grandes se decodifican a la vez y `quedan` cuántos se guardan un momento por si el pedido que viene es del mismo. */
  constructor(private max: number, private quedan: number, private lienzo: (w: number, h: number) => Lienzo, private baja: (u: string) => Promise<ImageBitmap | null>) {}
  pedir(p: Pedido): Promise<ImageBitmap | null> {
    return new Promise((ok) => { this.obras.set(p.id, { w: p.w, h: p.h, cv: null, c: null, falta: new Map(p.de.map((d) => [d.u, d.p])), ok }); for (const g of this.aMano.slice()) this.reparte(g.u, g.im); this.sigue(); });
  }
  /** Del pedido más viejo, el atlas grande que más pedidos esperan. */
  private toca(): string | null {
    for (const o of this.obras.values()) { let mejor: string | null = null, m = 0; for (const u of o.falta.keys()) { if (this.en.has(u)) continue; let k = 0; for (const q of this.obras.values()) if (q.falta.has(u)) k++; if (k > m) { m = k; mejor = u; } } if (mejor) return mejor; }
    return null;
  }
  private sigue() { while (this.n < this.max) { const u = this.toca(); if (!u) return; this.en.add(u); this.n++; void this.fuente(u); } }
  private async fuente(u: string) {
    let im: ImageBitmap | null = null; try { im = await this.baja(u); } catch { im = null; }
    this.en.delete(u); this.n--;
    if (!im) { const k = (this.mal.get(u) ?? 0) + 1; this.mal.set(u, k); if (k < 5) { this.en.add(u); setTimeout(() => { this.en.delete(u); this.sigue(); }, 250 * 2 ** k); } else { this.mal.delete(u); for (const [id, o] of [...this.obras]) if (o.falta.has(u)) { this.obras.delete(id); o.ok(null); } } this.sigue(); return; }
    this.mal.delete(u); this.reparte(u, im); this.aMano.push({ u, im, t: Date.now() }); while (this.aMano.length > this.quedan) this.aMano.shift()!.im.close(); this.limpia(); this.sigue();
  }
  private limpia() { if (this.reloj) return; this.reloj = setTimeout(() => { this.reloj = null; const t = Date.now(); while (this.aMano.length && t - this.aMano[0]!.t > 2500) this.aMano.shift()!.im.close(); if (this.aMano.length) this.limpia(); }, 1200); }
  private reparte(u: string, im: ImageBitmap) {
    for (const [id, o] of [...this.obras]) {
      const p = o.falta.get(u); if (!p) continue; if (!o.cv) { o.cv = this.lienzo(o.w, o.h); o.c = o.cv.getContext('2d') as any; o.c!.imageSmoothingEnabled = false; }
      for (const [sx, sy, w, h, dx, dy] of p) o.c!.drawImage(im, sx, sy, w, h, dx, dy, w, h);
      o.falta.delete(u); if (o.falta.size) continue; this.obras.delete(id); const cv = o.cv as any;
      if (typeof cv.transferToImageBitmap === 'function') o.ok(cv.transferToImageBitmap()); else createImageBitmap(cv).then((b) => { cv.width = cv.height = 0; o.ok(b); }, () => o.ok(null));
    }
  }
}
/** Baja un atlas y lo decodifica de una vez desde el archivo. */
export async function bajaBitmap(u: string): Promise<ImageBitmap | null> { const r = await fetch(u); if (!r.ok) return null; return createImageBitmap(await r.blob()); }
