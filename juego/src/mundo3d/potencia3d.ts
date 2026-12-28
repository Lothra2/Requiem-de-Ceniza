// ¿Cuánto da este aparato? El PC con tarjeta de sobra arranca con el tope de luz.ts (la luz rebota, lo mojado refleja, ocho fuegos con su sombra, el doble de hierba y de lluvia). El que no se sabe qué tiene arranca como
// siempre y, si jugando se ve que a la tarjeta le sobra tiempo, la próxima vez que se abre el juego sube solo. El teléfono nunca pasa de lo suyo. `__tope3d` (true o false) manda.
import { calidad } from './luz';

const G = globalThis as any, CLAVE = 'marca.tope3d';
/** Tarjetas que lo llevan de sobra, por el nombre que da el navegador. */
const FUERTE = /\bRTX\b|GTX\s?(1[06]\d0|9[78]0)|RX\s?(5[5-9]|6|7|9)\d\d|Radeon Pro|\bArc\b|Apple M\d+ (Pro|Max|Ultra)|Quadro|\bTitan\b/i;
/** Antes de armar el pintor: qué se reserva en la tarjeta. */
export function mideAparato() {
  if (calidad.movil) return; let si = FUERTE.test(String(G.__gpu?.que ?? '')); try { if (localStorage.getItem(CLAVE) === '1') si = true; } catch { /* sin memoria */ } if (G.__tope3d !== undefined) si = !!G.__tope3d;
  if (si) Object.assign(calidad, { puede: true, tope: true, luces: 40, conSombra: 8, sombraLuna: 4096, sombraLuz: 512, aire: 20, turnos: 3, cadaLuna: 1 });
}
/** El reloj de la tarjeta: cuánto tarda ella en un cuadro (de tanto en tanto, sin esperarla nunca). */
export class RelojTarjeta {
  ms = 0; private ex: any; private q: WebGLQuery | null = null; private corre = false; private n = 0; private espera = 0; private L: number[] = [];
  constructor(private gl: WebGL2RenderingContext) { this.ex = gl.getExtension('EXT_disjoint_timer_query_webgl2'); }
  empieza() { if (!this.ex || this.q || ++this.n < 24) return; this.n = 0; this.q = this.gl.createQuery(); if (!this.q) return; this.gl.beginQuery(this.ex.TIME_ELAPSED_EXT, this.q); this.corre = true; }
  termina() {
    const { gl, ex } = this; if (this.corre) { gl.endQuery(ex.TIME_ELAPSED_EXT); this.corre = false; this.espera = 3; return; } if (!this.q || this.espera-- > 0) return; this.espera = 3;
    if (gl.getQueryParameter(this.q, gl.QUERY_RESULT_AVAILABLE)) { if (!gl.getParameter(ex.GPU_DISJOINT_EXT)) { this.L.push(gl.getQueryParameter(this.q, gl.QUERY_RESULT) / 1e6); if (this.L.length > 14) this.L.shift(); this.ms = this.L.slice().sort((a, b) => a - b)[this.L.length >> 1]; } gl.deleteQuery(this.q); this.q = null; this.sobra(); }
  }
  /** Le sobra de verdad (menos de 4 ms por cuadro con todo lo de siempre): la próxima vez arranca con el tope. */
  private sobra() { if (calidad.movil || calidad.puede || this.L.length < 14 || this.ms > 4) return; try { if (localStorage.getItem(CLAVE) === null) localStorage.setItem(CLAVE, '1'); } catch { /* sin memoria */ } }
}
/** El tope no aguantó en este aparato: no se vuelve a probar solo. */
export function noAguanta() { try { localStorage.setItem(CLAVE, '0'); } catch { /* sin memoria */ } }
