// El aspecto al crear el héroe (30 nov 2026): la pestaña «Aspecto» de la pantalla de crear (ui/seleccion.ts). Cuerpo (él o
// ella), piel, color de pelo, peinado y barba, con el héroe vivo junto a la fogata: el mismo grande de la vigilia
// (`heroeVigilia`, acción 'seleccion' del motor pintada por los obreros), así lo que se ve al elegir es lo que se ve después
// en la vigilia, y lo pintado queda en su caché.
//
// Mientras se pinta el aspecto nuevo se sigue viendo el anterior (nunca un hueco): el pedido nuevo sale recién cuando el
// aspecto se queda quieto 0,35 s (probar cinco peinados seguidos no pinta cinco héroes) y se muestra cuando ya tiene su
// boceto. `__aspectoViejo` lo apaga todo (sin pestaña, el héroe sale como su clase).
import { ctx, E, W, H } from '../nucleo/lienzo';
import { T, TT, texto, marco, boton, dentro, anotarToque, DEDO } from './comun';
import { textoGotico } from './texto_gotico';
import { menusViejos, dibujarPanel, pegar, zocalo } from './forja_menu';
import { Sonido } from '../audio/sonido';
import { nuevoHeroe, cuerpoDe, type DatosHeroe } from '../juego/heroe';
import { PIELES, PELOS, PEINADOS, BARBAS, aspectoVisto, aspectoPropio, aspectoAzar, aspectoApagado, claveAspecto, type Aspecto } from '../juego/aspecto';
import { heroeVigilia, pedidoGrande } from './vigilia';
import type { Clase } from '../juego/tipos_objetos';

/** Lo elegido por clase (cambiar de clase y volver no lo pierde). */
const elegido = new Map<string, Aspecto>();
let pestana: 'clase' | 'aspecto' = 'clase';
const vista = { pedido: '', tPedido: 0, mostrado: '' as string | null, tMostrado: 0, clase: '' };
const heroes = new Map<string, DatosHeroe>();

export const pestanaAspecto = () => !aspectoApagado() && pestana === 'aspecto';
export function reiniciarAspecto() { elegido.clear(); pestana = 'clase'; vista.mostrado = null; vista.pedido = ''; }
/** Lo que se guarda en el héroe al crearlo (solo lo distinto de su clase), o null. */
export function aspectoCreado(clase: Clase): Aspecto | null { return aspectoApagado() ? null : aspectoPropio(cuerpoDe(clase), elegido.get(clase)); }
/** ¿Se muestra el héroe vivo en vez del retrato horneado? (en la pestaña de aspecto, o si ya eligió algo propio) */
export const vistaViva = (clase: Clase) => !aspectoApagado() && (pestana === 'aspecto' || !!aspectoCreado(clase));
(window as any).__aspectoCrear = { get: (c: string) => elegido.get(c), set: (c: string, a: Aspecto) => elegido.set(c, a), pestana: (p: 'clase' | 'aspecto') => { pestana = p; }, vista };

/** Dónde quedó cada mando en este cuadro (centro en puntos lógicos), para las pruebas. */
const mandos: Record<string, [number, number]> = ((window as any).__aspectoMandos = {});
const reg = (id: string, x: number, y: number, w: number, h: number) => { mandos[id] = [x + w / 2, y + h / 2]; };
/** El héroe de muestra para un aspecto (uno por clave: la vigilia guarda su vestido por id). */
function muestra(clase: Clase, a: Aspecto | null): DatosHeroe {
  const k = clase + '|' + claveAspecto(cuerpoDe(clase), a);
  let d = heroes.get(k);
  if (!d) { d = nuevoHeroe(clase, ''); d.id = 'crear|' + k; if (a) d.aspecto = a; heroes.set(k, d); }
  return d;
}

/** El héroe vivo de la pantalla de crear: los pies en (hx, hy). `tc`, segundos desde que se eligió la clase. */
export function heroeAspecto(clase: Clase, hx: number, hy: number, alto: number, t: number, tc: number, chico: boolean) {
  const a = aspectoPropio(cuerpoDe(clase), elegido.get(clase)), k = claveAspecto(cuerpoDe(clase), a), ahora = performance.now() / 1000;
  if (vista.clase !== clase) { vista.clase = clase; vista.mostrado = null; vista.pedido = k; vista.tPedido = ahora - 1; }
  if (k !== vista.pedido) { vista.pedido = k; vista.tPedido = ahora; }
  // el pedido nuevo, cuando el aspecto se quedó quieto; se muestra cuando tiene algo pintado (el boceto)
  if (vista.mostrado !== k && ahora - vista.tPedido > 0.35) {
    const p = pedidoGrande(muestra(clase, a), 3, alto);
    if (p.boceto || p.hechos > 0 || vista.mostrado === null) { vista.mostrado = k; vista.tMostrado = t; }
  }
  const mk = vista.mostrado ?? k, am = mk === k ? a : heroes.get(clase + '|' + mk)?.aspecto ?? null;
  heroeVigilia(muestra(clase, am), hx, hy, alto, t, Math.max(tc, t - vista.tMostrado), chico);
  // mientras llega el nuevo, una brasa chica junto a los pies dice que se está forjando
  if (mk !== k) { const pul = 0.5 + 0.5 * Math.sin(t * 6); ctx.fillStyle = `rgba(255,150,60,${0.5 + 0.4 * pul})`; for (let i = 0; i < 3; i++) ctx.fillRect(Math.round(hx - 10 + i * 8), Math.round(hy + 14 - ((t * 20 + i * 7) % 12)), 2, 2); }
}

// ------------------------------------------------------------------ las pestañas y los mandos
/** Las dos pestañas sobre la ficha (Clase, Aspecto). */
export function pestanas(x: number, y: number, w: number) {
  if (aspectoApagado()) return;
  const bw = Math.floor(w / 2) - 3, bh = E.tactil ? 30 : 26;
  for (const [id, nom] of [['clase', T('Clase', 'Class')], ['aspecto', T('Aspecto', 'Looks')]] as const) {
    const bx = x + (id === 'clase' ? 0 : bw + 6); reg('pest_' + id, bx, y, bw, bh);
    if (boton(nom, bx, y, bw, bh, { tam: 13, gotico: true, tono: pestana === id ? 'oro' : 'ceniza', id: 'pest_' + id })) { E.clicIzq = false; if (pestana !== id) { pestana = id; Sonido.efecto('click'); } }
    if (pestana === id) { ctx.fillStyle = '#e8ba64'; ctx.fillRect(Math.round(bx + 10), Math.round(y + bh + 1), bw - 20, 2); }
  }
}
function fijar(clase: Clase, cambio: Aspecto) {
  const v = aspectoVisto(cuerpoDe(clase), elegido.get(clase));
  elegido.set(clase, { ...v, ...cambio });
  Sonido.efecto('click');
}
/** Una fila de pastillas de color (piel o pelo). */
function pastillas(clase: Clase, campo: 'piel' | 'pelo', ops: { id: string; c: string; n: [string, string] }[], x: number, y: number, w: number, actual: string, lado: number) {
  const n = ops.length, sep = Math.max(4, Math.floor((w - n * lado) / Math.max(1, n - 1)));
  ops.forEach((o, i) => {
    const px = x + i * (lado + sep), es = o.id === actual, enc = dentro(px, y, lado, lado);
    anotarToque(campo + i, lado, lado); reg(campo + i, px, y, lado, lado);
    if (!menusViejos()) pegar(zocalo(lado + 8, lado + 8), px - 4 - 2, y - 4 - 2);
    ctx.fillStyle = '#000'; ctx.fillRect(px - 1, y - 1, lado + 2, lado + 2);
    const g = ctx.createLinearGradient(px, y, px, y + lado); g.addColorStop(0, o.c); g.addColorStop(1, '#0c0806'); ctx.fillStyle = o.c; ctx.fillRect(px, y, lado, lado);
    ctx.fillStyle = g; ctx.globalAlpha = 0.45; ctx.fillRect(px, y + lado * 0.5, lado, lado * 0.5); ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(255,240,210,0.25)'; ctx.fillRect(px + 2, y + 2, lado - 4, 2);
    ctx.lineWidth = es ? 2 : 1; ctx.strokeStyle = es ? '#ffd070' : enc ? '#c09a58' : '#5e4c30'; ctx.strokeRect(px + 0.5, y + 0.5, lado - 1, lado - 1); ctx.lineWidth = 1;
    if (es && !menusViejos()) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const pl = 0.7 + 0.3 * Math.sin(performance.now() / 300); ctx.strokeStyle = `rgba(255,120,30,${0.6 * pl})`; ctx.lineWidth = 2; ctx.strokeRect(px - 2, y - 2, lado + 4, lado + 4); ctx.restore(); }
    if (es) { ctx.fillStyle = '#ffb050'; ctx.beginPath(); ctx.moveTo(px + lado / 2, y + lado + 3); ctx.lineTo(px + lado / 2 + 4, y + lado + 7); ctx.lineTo(px + lado / 2 - 4, y + lado + 7); ctx.closePath(); ctx.fill(); }
    if (enc && E.clicIzq) { E.clicIzq = false; fijar(clase, { [campo]: o.id }); }
  });
}
/** ‹ muestra › para la piel y el pelo en el táctil: la pastilla del color con su nombre debajo. */
function selectorColor(clase: Clase, campo: 'piel' | 'pelo', ops: { id: string; c: string; n: [string, string] }[], x: number, y: number, w: number, actual: string, alto: number) {
  const i = Math.max(0, ops.findIndex((o) => o.id === actual)), bw = alto;
  reg(campo + '_menos', x, y, bw, alto); reg(campo + '_mas', x + w - bw, y, bw, alto);
  const mover = (d: number) => fijar(clase, { [campo]: ops[(i + d + ops.length) % ops.length].id } as Aspecto);
  if (boton('‹', x, y, bw, alto, { tam: 16, gotico: true, id: campo + '_menos' })) { E.clicIzq = false; mover(-1); }
  if (boton('›', x + w - bw, y, bw, alto, { tam: 16, gotico: true, id: campo + '_mas' })) { E.clicIzq = false; mover(1); }
  const lado = Math.round(alto * 0.5), px = Math.round(x + w / 2 - lado / 2), py = Math.round(y + 3);
  ctx.fillStyle = '#000'; ctx.fillRect(px - 1, py - 1, lado + 2, lado + 2); ctx.fillStyle = ops[i].c; ctx.fillRect(px, py, lado, lado);
  ctx.fillStyle = 'rgba(255,240,210,0.25)'; ctx.fillRect(px + 2, py + 2, lado - 4, 2); ctx.strokeStyle = '#ffd070'; ctx.strokeRect(px + 0.5, py + 0.5, lado - 1, lado - 1);
  textoGotico(TT(ops[i].n), x + w / 2, y + alto - 7, 11, { alin: 'center', medio: true, tono: 'hueso', max: w - bw * 2 - 4 });
}
/** ◄ nombre ► para el peinado y la barba. */
function selector(clase: Clase, campo: 'peinado' | 'barba', ops: { id: string; n: [string, string] }[], x: number, y: number, w: number, actual: string, activo: boolean, alto: number) {
  const i = Math.max(0, ops.findIndex((o) => o.id === actual)), bw = alto;
  reg(campo + '_menos', x, y, bw, alto); reg(campo + '_mas', x + w - bw, y, bw, alto);
  const mover = (d: number) => fijar(clase, { [campo]: ops[(i + d + ops.length) % ops.length].id } as Aspecto);
  if (activo && boton('‹', x, y, bw, alto, { tam: 16, gotico: true, id: campo + '_menos' })) { E.clicIzq = false; mover(-1); }
  if (activo && boton('›', x + w - bw, y, bw, alto, { tam: 16, gotico: true, id: campo + '_mas' })) { E.clicIzq = false; mover(1); }
  textoGotico(activo ? TT(ops[i].n) : TT(ops[0].n), x + w / 2, y + alto / 2, 14, { alin: 'center', medio: true, tono: activo ? 'hueso' : 'ceniza', max: activo ? w - bw * 2 - 8 : w - 8 });
}
/**
 * La ficha del aspecto en (x, y, w, h). Devuelve la altura usada. En el teléfono (`chico`) va más apretada y los mandos
 * miden al menos 44 puntos de pantalla.
 */
export function fichaAspecto(clase: Clase, x: number, y: number, w: number, h: number, chico: boolean) {
  const v = aspectoVisto(cuerpoDe(clase), elegido.get(clase)), m = Math.max(chico ? DEDO() : 26, 26), lado = Math.max(chico ? DEDO() : 30, 30);
  if (menusViejos()) marco(x, y, w, h, 0.9); else dibujarPanel(x, y, w, h);
  const ix = x + 16, iw = w - 32;
  let yy = y + (chico ? 10 : 18);
  const rot = (s: string) => { textoGotico(s, ix, yy + 8, chico ? 10 : 12, { tono: 'ceniza', talla: 'menuda' }); yy += chico ? 12 : 16; };
  // cuerpo
  rot(T('Cuerpo', 'Body'));
  { const bw = Math.floor(iw / 2) - 4;
    for (const [g, nom] of [['h', T('Él', 'He')], ['m', T('Ella', 'She')]] as const) if ((reg('cuerpo_' + g, ix + (g === 'h' ? 0 : bw + 8), yy, bw, m), true) && boton(nom, ix + (g === 'h' ? 0 : bw + 8), yy, bw, m, { tam: 14, gotico: true, tono: v.genero === g ? 'oro' : 'ceniza', id: 'cuerpo_' + g })) { E.clicIzq = false; fijar(clase, { genero: g }); }
    yy += m + (chico ? 6 : 10); }
  if (chico) {
    // en el táctil: dos columnas de selectores (‹ muestra ›), cada mando de 44 pt o más
    const cw = Math.floor(iw / 2) - 6, sx = ix + cw + 12;
    const col = (x0: number, nom: string, f: () => void) => { const y0 = yy; textoGotico(nom, x0, y0 + 8, 10, { tono: 'ceniza', talla: 'menuda' }); yy = y0 + 12; f(); yy = y0; };
    col(ix, T('Piel', 'Skin'), () => selectorColor(clase, 'piel', PIELES, ix, yy, cw, v.piel, m));
    col(sx, T('Pelo', 'Hair'), () => selectorColor(clase, 'pelo', PELOS, sx, yy, cw, v.pelo, m));
    yy += 12 + m + 8;
    col(ix, T('Peinado', 'Hair style'), () => selector(clase, 'peinado', PEINADOS, ix, yy, cw, v.peinado, true, m));
    col(sx, T('Barba', 'Beard'), () => selector(clase, 'barba', BARBAS, sx, yy, cw, v.barba, v.genero === 'h', m));
    yy += 12 + m + 10;
  } else {
    rot(T('Piel', 'Skin') + ' · ' + TT(PIELES.find((p) => p.id === v.piel)?.n ?? ['', ''])); pastillas(clase, 'piel', PIELES, ix, yy, iw, v.piel, lado); yy += lado + 14;
    rot(T('Pelo', 'Hair') + ' · ' + TT(PELOS.find((p) => p.id === v.pelo)?.n ?? ['', ''])); pastillas(clase, 'pelo', PELOS, ix, yy, iw, v.pelo, lado); yy += lado + 14;
    rot(T('Peinado', 'Hair style')); selector(clase, 'peinado', PEINADOS, ix, yy, iw, v.peinado, true, m); yy += m + 10;
    rot(T('Barba', 'Beard')); selector(clase, 'barba', BARBAS, ix, yy, iw, v.barba, v.genero === 'h', m); yy += m + 14;
  }
  // al azar y como la clase
  const bw = Math.floor(iw / 2) - 4;
  reg('aspecto_azar', ix, yy, bw, m); reg('aspecto_clase', ix + bw + 8, yy, bw, m);
  if (boton(T('Al azar', 'Random'), ix, yy, bw, m, { tam: 13, gotico: true, id: 'aspecto_azar' })) { E.clicIzq = false; elegido.set(clase, aspectoAzar(cuerpoDe(clase))); Sonido.efecto('click'); }
  if (boton(T('Como la clase', 'Class default'), ix + bw + 8, yy, bw, m, { tam: 13, gotico: true, id: 'aspecto_clase', activo: !!aspectoCreado(clase) })) { E.clicIzq = false; elegido.delete(clase); Sonido.efecto('click'); }
  yy += m + 8;
  if (!chico) texto(T('Así lo verán el mundo, el inventario y la vigilia. Los cascos y las capuchas tapan el pelo.', 'This is how the world, the inventory and the vigil will see them. Helms and hoods hide the hair.'), x + w / 2, Math.min(y + h - 12, yy + 10), { tam: 10, alin: 'center', color: '#8a7a60', max: w - 24 });
  return yy - y;
}
void W; void H;
