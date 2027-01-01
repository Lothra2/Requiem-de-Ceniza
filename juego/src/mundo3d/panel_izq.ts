// Los paneles que van a la izquierda (el viaje y las misiones) por la misma puerta que el personaje. El HUD, la cámara, el cartel de nivel y el mundo que no se dibuja ya le preguntan a `window.__per3d` cuánto tapa, cuánto corre y dónde está
// (ui/hud_pintado.ts, main.ts, render/escena.ts, momentos3d.ts). De ese lado hay un solo panel a la vez: el que esté abierto contesta, y nadie más se entera.
const G = globalThis as any;
export interface AlLado { /** cuántos puntos del lienzo tapa por la izquierda (0: nada) */ izq: () => number; /** cuánto corre la cámara ahora */ corre: () => number; /** tapa el mundo entero (teléfono y iPad) */ tapa: () => boolean; /** dónde está, en la interfaz */ rect: () => [number, number, number, number] | null }
const L: AlLado[] = []; let puesto: any = null;
export function alLado(q: AlLado) { L.push(q); engancha(); }
/** (el personaje puede llegar después: se vuelve a llamar antes de cada uso) */
export function engancha() {
  const p = (G.__per3d ??= { deMentira: true, manda() { /* el personaje todavía no llegó (ui/pide3d.ts lo pide igual: por eso `deMentira`) */ }, panel: () => false, viva: () => false }); if (p === puesto || p.__puerta) return; puesto = p; const de = { izq: p.izq, corre: p.corre, tapa: p.tapa, rect: p.rect }; p.__puerta = true;
  p.izq = () => de.izq?.() || L.reduce((s, q) => s || q.izq(), 0); p.corre = () => L.reduce((s, q) => s + q.corre(), de.corre?.() ?? 0); p.tapa = () => !!de.tapa?.() || L.some((q) => q.tapa()); p.rect = () => de.rect?.() ?? L.reduce((s, q) => s ?? q.rect(), null as [number, number, number, number] | null);
}
