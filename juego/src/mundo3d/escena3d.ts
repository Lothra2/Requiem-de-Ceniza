// El mundo en 3D dentro del juego: arma la zona, lleva a los actores, el clima, el fuego y las luces, y deja el cuadro listo para que el juego le ponga encima sus letreros, barras y números.
import * as T from 'three';
import type { Zona, ObjZ } from '../mundo/zona';
import { ZONAS } from '../mundo/actos';
import type { Ent, Juego, Monstruo } from '../juego/mundo';
import { hacerTerreno, MARGEN, pisarDesde, type Terreno } from './terreno';
import { cargarCapas, hacerSuelo, olvidaCapas, type Suelo } from './suelo';
import { abrirLibro, injerta, ponerPiezas, type Injerto, type Libro, type Piezas } from './piezas';
import { sembrar, type Hierba } from './hierba';
import { Repite } from './arboleda3d';
import { vestirMonte, type Sitio } from './taller';
import { vestirBosque } from './arboleda3d';
import { vestirCamposanto } from './camposanto3d';
import { Llamas, Lluvia, Motas } from './fuego';
import { juntaLuces, Pintor, calidad, ambienteBase, type Luz } from './luz';
import { A_CAMARA, DERECHA, PPC, PUNTOS_ALTO, METRO } from './medidas';
import { comunes, mojado, TIPO } from './materia';
import { Estado } from './estado';
import { Actor, cuerpoDeMonstruo, modeloDe, pedirModelo, soltarModelos, type Suceso } from './actores';
import { VA_SOLO } from './reglas';
import { Poderes3D } from './poderes3d';
import { Portales3D, arcosDe } from './portal3d';
import { Objetos3D } from './objetos3d';
import { Mapa3D } from './mapa3d';
import { Nubes, NUBE } from './volumen';
import { Vigias3D } from './vigias3d';
import { Caida3D } from './caida3d';
import { vestir3d } from './vestir3d';
import { Cuervos3D } from './cuervos3d';
import { Gestos3D } from './gestos3d';
import { Muertos3D, grupoDe } from './muertos3d';
import { fichaDe } from './fichas';
import { Fluidez3D } from './fluidez3d';
import { mideAparato } from './potencia3d';
import { PLANOS, planoDe } from './mapas/index';
import { caminoCerrado } from './muestra';
import { temaDe, type Tema3D } from './temas3d';
import { hacerTerrenoPlano, type TerrenoPlano } from './terreno_plano';
import { bocasCueva, vestirCueva } from './caverna3d';
import { Obra, OBRAS, SUELTAN } from './obra3d';
import { cuerposDelPlano, type LuzFija } from './mapas/reparto3d';
import { seEsconde } from './acecho3d';
import { Guion3D } from './guion3d';
import { Haces3D } from './haces3d';
import { Espantos3D } from './espantos3d';
import { precargaMuneco } from './muneco3d';
import { cuerpoHeroe, heroe3d, heroeAhora } from './heroes3d';
import { traePoderes } from './poderes_clase';
import { vestirHeroe } from './ropa3d';
import type { DatosHeroe } from '../juego/heroe';
import { Fauna3D } from './fauna3d';
import { RES, ZM } from '../nucleo/lienzo';
import './guion_mina';
import './guion_abadia'; import './guion_claustro';
import './vivo_bosque';
import './guion_hondo'; import './guion_pozo'; import './guion_cripta';
import './guion_camposanto';
import './guion_paramo';
import { ponerEnseres } from './enseres3d';
import { cuerpoGente, vecinos3d } from './gente3d';
import { Abadesa3D, conAbadesa3d, pedirAbadesa } from './abadesa3d';

const G = globalThis as any;
/** Qué zonas ya están en 3D y con qué piezas. */
export const ZONAS3D: Record<string, { libro: string; cuerpos: string[] }> = { a1_paramo: { libro: 'paramo_chico', cuerpos: ['arcanista', 'zombi', 'bandido', 'penitente', 'lobo_sombrio', 'necrofago', 'thor'] } };
/** De dónde salen las piezas, los suelos y los cuerpos: en el taller, la carpeta juego/acto1; publicado, al lado de la página (acto1.config.ts). */
export let RAIZ = import.meta.env.DEV ? '/acto1/' : new URL('../acto1/datos/', document.baseURI).href; export const fijarRaiz = (r: string) => { RAIZ = r; };
export const puede3d = (id: string) => !!G.__acto3d && !G.__sin3d && (!!ZONAS3D[id] || (!!PLANOS[id] && !G.__sinPlanos));

let EXP0 = 1.38, FL: Fluidez3D | null = null, tupida = 1; let P: Pintor | null = null, lienzo: HTMLCanvasElement | null = null; const libros = new Map<string, Promise<Libro>>();
function pintor(): Pintor { if (!P) { if (G.__m3dMovil ?? (typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches)) Object.assign(calidad, { movil: true, luces: 12, conSombra: 2, sombraLuna: 1024, sombraLuz: 256, aire: 7, turnos: 1, cadaLuna: 2 }); mideAparato(); const cv = (lienzo = document.createElement('canvas')); P = new Pintor(cv); cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); if (cv === lienzo) void vuelveASubir(); }); G.__pintor3d = P; } return P; }

/** Cuántos puntos finos por punto del dibujo. 1: el pixel de siempre. 2: el mismo encuadre con el doble de detalle en cada figura (Opciones, Detalle, solo en PC), si la pantalla los tiene. */
const finura = (): number => (calidad.movil ? 1 : Math.max(1, Math.min(2, Math.round(G.__fino3d ?? 1), G.__banco ? 2 : Math.floor(RES * ZM + 0.05))));
/** Cuánta hierba se siembra: en el PC a tope, casi el doble. */
const SIEMBRA = () => (calidad.puede ? 1.7 : undefined);
/** (afuera de `arma` a propósito: adentro se quedaba abrazado al primer mundo entero, 115 MB que nunca se soltaban) */
const ralea = (q: { hierba: number }) => { tupida = q.hierba; m3.M?.siega(); };
/** Los libros de piezas de otras tierras que ya no caben. */
async function sueltaLibros(usa: string, tope: number): Promise<void> { const yo = libros.get(usa); if (yo) { libros.delete(usa); libros.set(usa, yo); } const L = [...libros.keys()].filter((k) => k !== usa); for (const k of L.slice(0, Math.max(0, L.length - tope))) { const q = libros.get(k)!; libros.delete(k); try { const b = await q; b.atlas.dispose(); (b.atlas.image as any)?.close?.(); } catch { /* nunca llegó */ } } }

export class Mundo3D {
  escena = new T.Scene(); cam = new T.OrthographicCamera(); t!: Terreno; suelo!: Suelo; pz!: Piezas; hierba!: Hierba; llamas = new Llamas(420); motas = new Motas(); lluvia!: Lluvia; estado!: Estado; actores = new Map<Ent, Actor>(); arboles: Sitio[] = []; colgar: { x: number; y: number; z: number; n: number }[] = []; altoCam = 0; /** cuánta luz de los demás le llega a la heroína (suave) */ sobra = 0; private rayo = { sig: 3.5, t: 99, k: 1 }; luces: (Luz & { vive: number; dura: number; c0: [number, number, number] })[] = []; tiempo = 0; sucesos: Suceso[] = []; alRayo: ((k: number) => void) | null = null; alSuceso: ((s: Suceso) => void) | null = null; extra: { paso(dt: number, j: Juego, m: Mundo3D): void; tira?(): void }[] = []; w = 0; h = 0; ventana = 0; heroe: Actor | null = null; ms = { cpu: 0 }; poder!: Poderes3D; portales!: Portales3D; objetos!: Objetos3D; gestos!: Gestos3D; muertos!: Muertos3D; vigias!: Vigias3D; caida!: Caida3D; espantos: Espantos3D | null = null; cuervos!: Cuervos3D; guion!: Guion3D; vientoAhora: [number, number] = [0, 0]; /** la vara mientras conjura: el elemento y cuánto lleva cargado */ vara = { el: '', k: 0 }; /** corre todo menos la tarjeta (las pruebas) */ mudo = false; /** la cámara está a ras del piso (entrada3d.ts): se ve más lejos y el campo no sopla solo */ vistaCine = false; /** cuánto alumbra la vara (la entrada la prende) */ varaLuz = 1; private luzMano = new T.Vector3(); /** sin gente (una toma que no la quiere) */ sinGente = false; /** otros héroes que también están (la pantalla de elegir, elige3d.ts): quién, con qué cuerpo y con qué puesto */ elenco: [Ent, string, any][] | null = null; private vestidos = new WeakSet<Actor>(); lejania = 0; aireCine = 1; /** el centro de la última vista del juego (la llegada termina ahí) */ ultima: [number, number] | null = null; fuegoCielo = new T.Vector4(0, 0, 1, 0); /** piezas que nada rompe (las de una misión) */ fijo: ((o: any) => boolean) | null = null; /** la tierra de los mapas dibujados (temas3d.ts) y las luces que nadie apaga */ tema: Tema3D | null = null; fijas: LuzFija[] = [];
  constructor(public z: Zona) {}
  static async arma(z: Zona, avance: (k: number) => void = () => {}): Promise<Mundo3D> {
    const pl = planoDe(z), T3 = temaDe(pl?.tema), def = pl && T3 ? { libro: T3.libro, cuerpos: cuerposDelPlano(z, pl) } : ZONAS3D[z.id], M = new Mundo3D(z), p = pintor(); M.tema = T3; let hechos = 0; const total = def.cuerpos.length + 2, cuenta = <X,>(q: Promise<X>) => q.then((v) => { avance(++hechos / (total + 1)); return v; });
    soltarModelos(new Set([...def.cuerpos, 'cuervo', 'cadaver', 'colgado', 'espantapajaros', 'cruz_paramo', 'estatua', 'calaveras']), calidad.movil ? 0 : 14); await sueltaLibros(def.libro, calidad.movil ? 0 : 3);
    let lp = libros.get(def.libro); if (!lp) libros.set(def.libro, (lp = abrirLibro(RAIZ + 'piezas/' + def.libro))); const [capas, libro] = await Promise.all([cuenta(cargarCapas(RAIZ + 'suelos', p.r, T3?.capas)), cuenta(lp), ...def.cuerpos.map((c) => cuenta(pedirModelo(c))), traePoderes(heroeAhora()), ...(llevaAbadesa(z.id) ? [pedirAbadesa().catch(() => null)] : [])]);
    if (!(libro as any).injertado) { (libro as any).injertado = true; await injertosDe(libro); }
    comunes.uMusgo.value = !T3 || T3.hierba ? 1 : 0; G.__donde3d = pl?.tema ?? ''; M.t = T3 ? hacerTerrenoPlano(z, T3, { mas: arcosDe(z) }) : hacerTerreno(z, { mas: arcosDe(z) }); await respiro(); M.suelo = hacerSuelo(M.t, capas); M.pz = ponerPiezas(z, libro, M.t, (o) => !VA_SOLO.test(o.id) && !/^m3_/.test(o.id), arcosDe(z)); await respiro();
    if (T3 && T3.forma !== 'campo') { const pon = (x: number, y: number, w: number, r: number, c: [number, number, number], id: number) => { M.fijas.push({ x, y, z: w, r, c, id }); }; if (T3.forma === 'roca') { vestirCueva(z, M.t as TerrenoPlano, M.pz); bocasCueva(z, M.t as TerrenoPlano, M.pz, pon); } else { const O = new (OBRAS[pl?.tema ?? ''] ?? Obra)(z, M.t as TerrenoPlano, T3, M.pz); let n = 950; O.luz = (x, y, w, r, c) => pon(x, y, w, r, c, n++); O.arma(); } } else { if (pl?.tema === 'bosque') { const bo = vestirBosque(z, M.t as TerrenoPlano, M.pz); M.arboles = bo.arboles; M.colgar = bo.colgar; (M as any).bosque = bo; M.extra.push(bo.extra); } else if (pl?.tema === 'camposanto') { const ca = vestirCamposanto(z, M.t as TerrenoPlano, M.pz, (x, y, w, r, c, id) => M.fijas.push({ x, y, z: w, r, c, id })); M.arboles = ca.arboles; M.colgar = ca.colgar; (M as any).camposanto = ca; M.extra.push(ca.extra); } else { const RE = pl && !G.__sinCopias ? new Repite(M.pz, M.pz.grupo) : null, mo = vestirMonte(z, M.t, M.pz, RE); M.arboles = mo.arboles; M.colgar = mo.colgar; if (RE) M.extra.push(RE); } } if (pl) ponerEnseres(z, M.t, M.pz, (x, y, w, r, c, id) => M.fijas.push({ x, y, z: w, r, c, id })); await respiro(); M.hierba = sembrar(z, M.t, SIEMBRA()); await respiro(); M.guion = new Guion3D(M); void M.mapa; await respiro(); M.estado = new Estado(M.t, M.pz, z.lluvia ? 0.8 : 0.1); M.lluvia = new Lluvia(M.t, MARGEN); M.poder = new Poderes3D(M, p); M.portales = new Portales3D(M, p); M.objetos = new Objetos3D(M, p); M.gestos = new Gestos3D(M); M.muertos = new Muertos3D(M); M.vigias = new Vigias3D(M); M.cuervos = new Cuervos3D(M); M.guion.engancha(); M.extra.push(M.poder, M.portales, M.objetos, M.muertos, M.vigias, M.cuervos, M.guion, new Haces3D(M, pl?.extra.haces ?? []), ...(pl ? [new Fauna3D(M, pl.extra.fauna)] : [])); if (llevaAbadesa(z.id)) M.extra.unshift(new Abadesa3D(M)); /* (antes que los poderes: lo que suelta ella lo dibuja ella) */
    M.escena.add(M.suelo.grupo, M.pz.grupo, M.hierba.grupo); p.amb = ambienteBase(); T3?.amb(p.amb); EXP0 = p.amb.exp; M.caida = new Caida3D(M); M.extra.push(M.caida); M.espantos = new Espantos3D(M); M.extra.push(M.espantos as any); FL ??= new Fluidez3D(ralea); M.siega(); avance(1); return M;
  }
  /** El mapa pintado con esta tierra (el chico y el grande). */
  private humoT = 0; private humoI = 0; private _mapa: Mapa3D | null = null; get mapa(): Mapa3D { return (this._mapa ??= new Mapa3D(this.z, this.t)); }
  /** Cuán tupida va la hierba (las matas están barajadas: quitar las del final la ralea pareja). */
  siega() { for (const q of this.hierba.mallas) { const g = q.geometry as T.InstancedBufferGeometry, n = (g.userData.n ??= g.instanceCount) as number; g.instanceCount = Math.min(n, Math.ceil((n * tupida) / (calidad.puede ? SIEMBRA()! : 1))); } }
  /** Se vuelve el mundo que se ve. */
  toma() { const p = pintor(); p.olvida(); p.suya = (antes) => { const h = this.heroe; if (!h || (globalThis as any).__varaTapa) return; const c = h.c.u.uCortes, b = 1 << 11; if (antes) { this.varaCorta = !(c.value & b); if (this.varaCorta) c.value = (c.value | b) >>> 0; } else if (this.varaCorta) c.value = (c.value & ~b) >>> 0; (h.c.s as any).uniformsNeedUpdate = true; }; p.lanzan = [...this.suelo.mallas.map((m) => ({ o: m, m: this.suelo.m, s: this.suelo.s, lejos: true })), ...this.pz.mallas.map((m) => ({ o: m, m: this.pz.m, s: this.pz.s, gs: m.geometry.userData.sombra })), ...[...this.actores.values()].map((a) => a.L)]; p.humo.clear(); p.humo.add(this.llamas.malla, this.motas.malla, this.lluvia.malla); for (const e of this.extra) (e as any).entra?.(p); comunes.uEstado.value = this.estado.tex; comunes.uVentanaR.value.set(...(this.tema?.ventana ?? [46, 60])); comunes.uMapa.value.set(1 / this.t.W, 1 / this.t.H, 0, 0); mojado.value = this.tema ? this.tema.mojado : this.z.lluvia ? 0.8 : 0.1; }
  /** El primer cuadro pinta también lo que todavía no existe (el fuego con cuerpo, los rayos, los pedazos), con tamaño cero: la tarjeta termina de prepararlo ahora y no con el primer poder (`__frio3d` como antes). */
  private tibio = false; private prende(p: Pintor): (() => void) | null { if (this.tibio || G.__frio3d) return null; this.tibio = true; const V: [T.Mesh, boolean, number][] = []; for (const e of [this.escena, p.humo]) e.traverse((o) => { const m = o as T.Mesh, g = m.geometry as T.InstancedBufferGeometry; if (!m.isMesh || !g?.isInstancedBufferGeometry || (m.visible && g.instanceCount > 0)) return; V.push([m, m.visible, g.instanceCount]); m.visible = true; g.instanceCount = 1; }); return () => { for (const [m, v, n] of V) { m.visible = v; (m.geometry as T.InstancedBufferGeometry).instanceCount = n; } }; }
  altura = (x: number, y: number) => this.t.altura(x, y) + this.enPuente(x, y);
  /** La altura de lo que se pisa por encima del vacío: puentes de tablas, la jaula de la mina (guion_mina.ts). -99 donde no hay. */ tablas: ((x: number, y: number) => number) | null = null;
  private enPuente(x: number, y: number): number { if (this.tablas) { const h = this.tablas(x, y); if (h > -90) return Math.max(0, h - this.t.altura(x, y)); } for (const p of this.t.puentes) if (Math.abs(x - p.x) < 3.4 && Math.abs(y - p.z) < 2.6) return Math.max(0, p.y - this.t.altura(x, y)); return 0; }
  pisar = (x: number, y: number) => pisarDesde(this.tablas ? ({ altura: this.altura } as Terreno) : this.t, x, y);
  luz(x: number, y: number, z: number, r: number, c: [number, number, number], dura: number, sombra = 0) { if (this.luces.length > 40) this.luces.shift(); const l = { x, y, z, r, c: [...c] as [number, number, number], c0: c, vive: 0, dura, sombra, baile: 0.3 }; this.luces.push(l); return l; }
  /** Puntos finos por punto del dibujo en este cuadro. */ get finura() { return this.h ? pintor().h / this.h : 1; }
  /** Cuánto alumbra el relámpago ahora mismo. */
  get destello() { return pintor().amb.rayo; }
  /** Cómo se ve el aire y el color de este cuadro (luz.ts). */
  get ambiente() { return pintor().amb; }
  /** De dónde viene la luz del rayo de ahora. */
  rayoDe(x: number, y: number, z: number) { pintor().amb.rayoD.set(x, y, z).normalize(); }
  relampago(k = 1) { this.rayo.t = 0; this.rayo.k = k; const p = pintor(), a = Math.random() * 6.283; p.amb.rayoD.set(Math.cos(a), 0.55 + Math.random() * 0.35, Math.sin(a)).normalize(); this.alRayo?.(k); }
  private actor(e: Ent, id: string, op: any = {}): Actor | null { let a = this.actores.get(e); if (a) return a; const md = modeloDe(id); if (!md) { void pedirModelo(id); return null; } a = new Actor(e, id, md, op); this.actores.set(e, a); this.escena.add(a.c.o); if (!op?.sinSombra) pintor().lanzan.push(a.L); return a; }
  private saca(e: Ent, a: Actor) { this.actores.delete(e); this.escena.remove(a.c.o); const L = pintor().lanzan, i = L.indexOf(a.L); if (i >= 0) L.splice(i, 1); a.tira(); }
  /** Pinta el mundo. `sx`, `sy`: el punto del dibujo (plano del juego) que queda en el centro; `w`, `h`: cuántos puntos se ven. Devuelve el lienzo y cuánto correrlo. */
  dibuja(j: Juego, dt: number, sx: number, sy: number, w: number, h: number, quieto = false, cine: T.PerspectiveCamera | null = null): { img: HTMLCanvasElement; rx: number; ry: number; w: number; h: number } {
    const p = pintor(), t0 = performance.now(), A = p.amb; if (!G.__banco && !cine) FL?.cuadro(t0); w = Math.ceil(w) + 2; h = Math.ceil(h) + 2; if (w % 2) w++; if (h % 2) h++; this.w = w; this.h = h; const FI = finura(); p.tamano(w * FI, h * FI); this.tiempo += dt; const T0 = this.tiempo; comunes.uT.value = T0; const H = j.heroe, hy = this.altura(H.x, H.y);
    // el viento: ráfagas que vienen y van
    const vi = comunes.uViento.value; vi.set(0.86, 0.5, 0.42 + 0.22 * Math.sin(T0 * 0.31) + 0.1 * Math.sin(T0 * 0.83 + 1), 0.3 + 0.3 * Math.max(0, Math.sin(T0 * 0.47 + 2))); const vx = vi.x * (vi.z + vi.w), vz = vi.y * (vi.z + vi.w); this.vientoAhora = [vx, vz];
    // la tormenta
    const R = this.rayo; R.t += dt; if (this.z.lluvia && !quieto && !cine) { R.sig -= dt; if (R.sig <= 0) { R.sig = 7 + Math.random() * 13; this.relampago(0.55 + Math.random() * 0.45); } } { const q = R.t; const f = q < 0.05 ? 1 : q < 0.1 ? 0.25 : q < 0.16 ? 0.85 : q < 0.75 ? 0.6 * Math.exp(-(q - 0.16) * 6.5) : 0; A.rayo = f * R.k * (G.__destellosK ?? 1); }
    // los actores: los que se ven y un poco más
    const alc = cine ? 40 : Math.hypot(w, h * 1.6) / 2 / 16 / 1.414 + 6, vistos = new Set<Ent>(); this.sucesos.length = 0; const cerca = (e: Ent) => Math.abs(e.x - H.x) + Math.abs(e.y - H.y) < alc * 1.5; const lista: [Ent, string, any][] = [[H as Ent, cuerpoHeroe(H.d), { tipo: TIPO.heroe, tinte: [1, 1, 1], talla: heroe3d(H.d).talla, ropa: true }]]; for (const m of j.monstruos) if (cerca(m) && !seEsconde(m as Monstruo) && !(m as any).suyo3d) lista.push([m, cuerpoDeMonstruo(m as Monstruo), m.calidad >= 1 ? { talla: 1.08 + m.calidad * 0.05 } : (m as Monstruo).invocaId === 'merc' ? { tinte: [1, 1, 1], talla: 1 } : {}]); for (const n of [...j.npcs, ...vecinos3d(j)] as Ent[]) if (cerca(n) && !this.sinGente) { const q = cuerpoGente(n); lista.push([n, q.id, q.op]); } if (!cine && this.espantos) for (const q of this.espantos.gente(j)) lista.push(q); if (this.elenco) lista.push(...this.elenco); /* (los fantasmas, el que cruza lo oscuro y los que sacan medio cuerpo del piso) */
    for (const [e, id, op] of lista) { const a = this.actor(e, id, op); if (!a) continue; vistos.add(e); if (e === H) { this.heroe = a; this.viste(H.d, a); } else if (op.d && !this.vestidos.has(a)) { this.vestidos.add(a); try { const v = vestirHeroe(op.d, a.id); a.viste(v.grupos, v.grupos2, v.tintes); } catch (x) { console.warn('sin vestir', x); } } const d = Math.hypot(e.x - H.x, e.y - H.y); a.calor = a.id === 'thor' && this.pz.focos.some((f) => Math.abs(f.x - e.x) + Math.abs(f.z - e.y) < 5); a.malla(e === H || op.cerca ? (cine ? 2 : calidad.movil ? 1 : 0) : (cine && d < 14) || (calidad.tope && d < 16) ? 0 : 1); a.paso(dt, j, { ...this.t, altura: this.altura } as Terreno, [vx * 2, vz * 2], d < (calidad.movil ? 9 : 26), this.sucesos); } for (const [e, a] of this.actores) if (!vistos.has(e)) this.saca(e, a); for (const s of this.sucesos) { if (s.tipo === 'gesto') this.gestos.suceso(s, j); else this.poder.suceso(s, j); this.alSuceso?.(s); }
    // quién aparta la hierba
    { const q = comunes.uPisa.value, L = [...this.actores.values()].filter((a) => !a.muerto || a.tMuerto < 4).sort((a, b) => Math.hypot(a.x - H.x, a.z - H.y) - Math.hypot(b.x - H.x, b.z - H.y)); const so = this.poder.soplos; for (let i = 0; i < 12; i++) { const a = L[i], b = so[11 - i]; if (b) { const f = b.t / b.dur; q[i].set(b.x, b.y, b.z, b.r * Math.min(1, f * 5) * (1 - f * f * 0.75)); } else if (a) q[i].set(a.c.x, a.c.y, a.c.z, a.muerto ? 1.5 : 0.95 * a.c.talla); else q[i].set(0, -99, 0, 0); } }
    // las luces y las llamas
    const luces: Luz[] = [], ll = this.llamas; ll.empieza(); if (this.heroe && !this.heroe.muerto) { const q = this.heroe.luces[0], LH = heroe3d(H.d).luz, suya = H.d.clase === 'arcanista'; const v = q ? this.heroe.c.hueso(q.h) : new T.Vector3(H.x, hy + METRO * 1.5, H.y); if (!suya) { /* (sin vara: la luz va delante del pecho y a la altura de la cara, apenas arrastrada por la mano que la lleva: en el puño saltaba con cada golpe) */ const gi = this.heroe.giro, bx = H.x + Math.sin(gi) * 0.9, bz = H.y + Math.cos(gi) * 0.9, by = hy + METRO * 1.62; if (q) v.set(bx + (v.x - bx) * 0.3, by + (v.y - by) * 0.3, bz + (v.z - bz) * 0.3); else v.set(bx, by, bz); this.luzMano.lerp(v, this.luzMano.distanceToSquared(v) > 9 ? 1 : Math.min(1, dt * 9)); v.copy(this.luzMano); } const k = this.vara.k, E = VARA[this.vara.el] ?? VARA.arcano, c = [0, 1, 2].map((i) => LH[i] + (E[i] - LH[i]) * k) as [number, number, number]; /* (28 dic 2026: donde ya hay mucha luz la vara afloja, como el ojo que se acostumbra. Con toda la fuerza al lado de un fuego y cuatro velas el piso quedaba en blanco. `__varaPareja` lo de antes) */ const vl = this.varaLuz * ((globalThis as any).__varaPareja ? 1 : 1 / (1 + Math.max(0, this.sobra - 2.5) * 0.15)); if (vl > 0.01) luces.push({ x: v.x, y: v.y + 0.25, z: v.z, r: 17 + k * 4, c: [c[0] * vl, c[1] * vl, c[2] * vl], sombra: 9, baile: 0.35 + k * 0.4, id: 1 }); } let hay = 0; for (const f of this.fijas) { const d = Math.hypot(f.x - H.x, f.z - H.y); if (d < f.r) hay += Math.max(f.c[0], f.c[1], f.c[2]) * (1 - d / f.r) ** 2; if (d < alc + 8) luces.push({ x: f.x, y: f.y, z: f.z, r: f.r, c: f.c, sombra: 5 - d * 0.08, baile: 0.12, id: f.id }); } { const i0 = luces.length; for (const [e, a] of this.actores) if (e !== H) a.alumbra(luces, 4, ll); juntaLuces(luces, i0); } this.gestos.luces(luces, dt, j);
    for (const f of this.pz.fuegos) if (!this.guion.apagados.has(f.n) && Math.abs(f.x - H.x) + Math.abs(f.z - H.y) < alc * 1.7 && this.pz.estado.image.data![f.n * 4 + 3] < 128) ll.pon(f.x, f.y - f.r * 0.6, f.z, Math.max(0.12, f.r), (f.x * 7.3 + f.z * 3.1) % 1, /azul/.test(f.mat) ? 1 : /verde/.test(f.mat) ? 2 : f.r < 0.22 ? 3 : 0, 1);
    for (const f of this.pz.focos) { if (this.guion.apagados.has(f.n)) continue; const d = Math.hypot(f.x - H.x, f.z - H.y); if (d > alc + 6) continue; const k = Math.min(1, 0.42 + Math.sqrt(f.f) * 0.62); if (d < 8 + k * 9) hay += 8 * k * (1 - d / (8 + k * 9)) ** 2; luces.push({ x: f.x, y: f.y + 0.9, z: f.z, r: 8 + k * 9, c: f.c ? [f.c[0] * k, f.c[1] * k, f.c[2] * k] : /azul/.test(f.mat) ? [1.2 * k, 2.6 * k, 6 * k] : [8.4 * k, 3.3 * k, 0.8 * k], sombra: 5 * k - d * 0.06, baile: 1, id: f.n + 10 }); if (f.f > 0.25 && Math.random() < dt * 9) this.motas.echa({ x: f.x + (Math.random() - 0.5) * 0.7, y: f.y + 0.4 + Math.random() * 0.8, z: f.z + (Math.random() - 0.5) * 0.7, vx: vx * 0.5, vy: 1.6 + Math.random() * 2, vz: vz * 0.5, dur: 1 + Math.random() * 1.5, r: 5, g: 1.8, b: 0.4, ta: 0.026, gr: -0.6, roce: 0.8 }); }
    this.sobra += (hay - this.sobra) * Math.min(1, dt * 2.6);
    // el humo de los rescoldos: bocanadas con volumen que se lleva el viento, solo las de cerca
    this.humoT -= dt; if (this.humoT <= 0 && !quieto) { this.humoT = calidad.movil ? 0.42 : 0.2; const L = this.pz.humos.filter((q) => Math.abs(q.x - H.x) + Math.abs(q.z - H.y) < 24 && this.pz.estado.image.data![q.n * 4 + 3] < 128), n = Math.min(L.length, calidad.movil ? 2 : 4); if (n) { const q = L[this.humoI++ % n]; this.poder.nubes.echa({ x: q.x + (Math.random() - 0.5) * 0.3, y: q.y + 0.1, z: q.z + (Math.random() - 0.5) * 0.3, r: 0.16, dur: 2.3 + Math.random() * 0.8, cl: NUBE.humo, k: 0.4, crece: 1.25, vx: vx * 0.55, vy: 1.25 + Math.random() * 0.4, vz: vz * 0.55, lento: 0.25 }); } }
    // el fuego que corre por la hierba
    this.estado.paso(dt, vx, vz); { const B = this.estado.brasas; let cx = 0, cz = 0, n = 0; for (const b of B) { const y = this.t.altura(b.x, b.z); ll.pon(b.x, y - 0.05, b.z, 0.26 + ((b.x * 13.7 + b.z * 7.1) % 1) * 0.24, (b.x * 3.3 + b.z * 5.7) % 1, 0, 1); cx += b.x; cz += b.z; n++; if (Math.random() < dt * 2.2) this.motas.echa({ x: b.x, y: y + 0.3, z: b.z, vx: vx * 1.2, vy: 1.5 + Math.random() * 2.4, vz: vz * 1.2, dur: 0.7 + Math.random() * 1.3, r: 5, g: 1.6, b: 0.3, ta: 0.024, gr: -0.7, roce: 0.6 }); if (Math.random() < dt * 0.9) this.motas.echa({ x: b.x, y: y + 0.6, z: b.z, vx: vx * 0.8, vy: 1.4, vz: vz * 0.8, dur: 1.6 + Math.random(), r: 0.06, g: 0.055, b: 0.055, ta: 0.32, gr: -0.35, roce: 0.4, cl: 2 }); } if (n > 3) { /* hasta tres luces, por grupos */ const g: { x: number; z: number; n: number }[] = []; for (const b of B) { let q = g.find((o) => Math.hypot(o.x - b.x, o.z - b.z) < 5); if (!q) { if (g.length > 3) q = g[0]; else g.push((q = { x: b.x, z: b.z, n: 0 })); } q.n++; q.x += (b.x - q.x) / q.n; q.z += (b.z - q.z) / q.n; } for (const q of g) { const k = Math.min(1.3, 0.3 + q.n * 0.05); luces.push({ x: q.x, y: this.t.altura(q.x, q.z) + 1.4, z: q.z, r: 9 + k * 5, c: [8.5 * k, 3.1 * k, 0.6 * k], sombra: 6 * k, baile: 1.4, id: 500 + Math.round(q.x) }); } } void cx; void cz; }
    for (let i = this.luces.length - 1; i >= 0; i--) { const l = this.luces[i]; l.vive += dt; const f = 1 - l.vive / l.dura; if (f <= 0) { this.luces.splice(i, 1); continue; } l.c = [l.c0[0] * f * f, l.c0[1] * f * f, l.c0[2] * f * f]; luces.push(l); }
    for (const e of this.extra) e.paso(dt, j, this); this.portales.luces(luces); this.objetos.luces(luces, H.x, H.y, alc); this.vigias.luces(luces); this.caida.luces(luces); this.guion.luces(luces, H.x, H.y); ll.termina(); this.motas.mueve(dt, this.t, vx * 1.5, vz * 1.5); this.estado.sube(p.r); { const L = this.lluvia.u; L.uCaja.value.set(H.x, hy, H.y, Math.max(w, h * 1.4) / PPC / 2 * 1.45); L.uAlto.value = hy; L.uCae.value = A.lluvia; this.lluvia.malla.visible = !!this.z.lluvia; if (cine) { const f = cine.getWorldDirection(new T.Vector3()), D = cine.position.distanceTo(new T.Vector3(H.x, hy, H.y)), q = Math.min(1, Math.max(0, (D - 30) / 60)); if (q < 1) { const e = 15 * (1 - q) + 27 * q; L.uCaja.value.set((cine.position.x + f.x * e * 0.9) * (1 - q) + H.x * q, hy, (cine.position.z + f.z * e * 0.9) * (1 - q) + H.y * q, e); } comunes.uOjo.value.set(cine.position.x, cine.position.y, cine.position.z, q < 1 ? 1 : 0); } else comunes.uOjo.value.w = 0; for (const m of this.hierba.mallas) { const b = m.geometry.boundingSphere!; m.visible = !cine || Math.hypot(b.center.x - H.x, b.center.z - H.y) < (calidad.movil ? 34 : 62); } }
    p.lejania = cine ? this.lejania : 0; A.aire = cine ? this.aireCine : 1; if (cine) p.fuego.copy(this.fuegoCielo);
    // la cámara, pegada a la grilla
    if (!cine) this.ultima = [sx, sy]; const S = cine ? { rx: 0, ry: 0, pix: [0, 0] as [number, number] } : encuadraIso(this.cam, sx, sy, w, h); { const [ix, iy] = [(H.x - H.y) * 16, (H.x + H.y) * 8 - hy * PUNTOS_ALTO - 36]; const ho = new T.Vector3(H.x, hy, H.y).dot(HONDO); this.ventana += ((this.tapado(H.x, hy, H.y) ? 1 : 0) - this.ventana) * Math.min(1, dt * 6); comunes.uVentana.value.set(ix, iy, ho, this.ventana > 0.02 && !cine ? this.ventana * 0.92 : 0); }
    { const O = p.u.uOnda.value as T.Vector4[], V = this.poder.ondas; for (let i = 0; i < 4; i++) { const o = V[i]; if (!o) { O[i].set(0, 0, 0, 0); continue; } const f = o.t / o.dur, X = (o.x - o.z) * 16 - Math.round(sx) + w / 2, Y = h / 2 - ((o.x + o.z) * 8 - o.y * PUNTOS_ALTO - Math.round(sy)); O[i].set(X * FI, Y * FI, o.r * PPC * 0.72 * (1 - (1 - f) * (1 - f)) * FI, o.f * (1 - f) * (1 - f) * FI); } } A.exp = EXP0 * (1 - 0.62 * this.poder.apaga) * (1 - 0.42 * Math.min(1, A.rayo)); /* (el ojo se cierra con el relámpago: lo que queda en sombra se ve más negro que antes) */ this.ms.cpu = performance.now() - t0; const foco = new T.Vector3((sx / 16 + sy / 8) / 2, hy, (sy / 8 - sx / 16) / 2).addScaledVector(new T.Vector3(1, 0, 1), (hy * PUNTOS_ALTO) / 16); const frio = this.mudo ? null : this.prende(p); if (!this.mudo) p.pinta(this.escena, cine ?? this.cam, (Nubes.luces = luces.filter((l) => l.r > 0)), cine ? new T.Vector3(H.x, hy, H.y) : foco, cine ? 34 : Math.hypot(w, h) / PPC / 2 + 5, T0, [(S.pix[0] * FI) % 4, (S.pix[1] * FI) % 4]); frio?.(); this.ms.cpu = performance.now() - t0; return { img: lienzo!, rx: S.rx, ry: S.ry, w, h };
  }
  /** ¿Hay algo alto entre la cámara y el héroe? (árboles y casas cercanas, a ojo) */
  /** Lo alto que no es árbol ni pieza del catálogo y también puede tapar al héroe (guion_mina.ts: los puntales). */ tapaMas: ((x: number, y: number, z: number) => boolean) | null = null;
  private tapado(x: number, y: number, z: number): boolean { if (this.tapaMas?.(x, y, z)) return true; for (const s of this.arboles) { const dx = s.x - x, dz = s.z - z, a = (dx + dz) / 2, b = (dx - dz) / 2; if (a > 0.6 && a < 13 && Math.abs(b) < 4.2 * s.talla && s.y + s.m.alto * s.talla > y + a * 0.816) return true; } const ix = (x - z) * 16, iy = (x + z) * 8 - y * PUNTOS_ALTO - 34; for (const p of (this.altas ??= this.pz.puestas.filter((p) => (this.pz.libro.piezas[p.k]?.c[5] ?? 0) > 40))) { if (p.x + p.z < x + z + 1 || (p.o as any).__roto) continue; const c = this.cajaDe(p), X = ix - (p.x - p.z) * 16, Y = iy - ((p.x + p.z) * 8 - p.y * PUNTOS_ALTO); if (X > c[0] + 6 && X < c[2] - 6 && Y > c[1] + 10 && Y < c[3]) return true; } return false; }
  /** Dónde se ve la cabeza de un ser (en puntos del dibujo por encima de sus pies). */
  altoDe(e: Ent): number { if ((e as any).alto3d) return (e as any).alto3d; const a = this.actores.get(e); return a ? a.c.md.alto * METRO * a.c.talla * PUNTOS_ALTO : 78; }
  /** Lo que se toca y no es una pieza quieta (los espantapájaros vivos, los muertos): se toca igual, con una caja de su tamaño. */
  /** Lo que lleva puesto el héroe: se vuelve a vestir solo cuando cambia algo de lo suyo (ropa3d.ts). */
  /** (banco.ts: vestido a mano) */ vestidoFijo = false; private viste(d: DatosHeroe, a: Actor) { if (this.vestidoFijo) return; const q = d as any, L = q.equipo ?? {}; let k = String(q.traje3d ?? '') + a.id; for (const c of ['torso', 'cabeza', 'manos', 'pies', 'cinturon', 'arma', 'izq']) { const o = L[c]; k += '|' + (o ? o.uid + ':' + o.rareza + ':' + (o.identificado === false ? 0 : 1) : ''); } if (k === this.vestidoK && a === this.vestidoA) return; this.vestidoK = k; this.vestidoA = a; try { const v = vestirHeroe(d, a.id); a.viste(v.grupos, v.grupos2, v.tintes); } catch (e) { console.warn('sin vestir', e); } }
  private vestidoK = ''; private vestidoA: Actor | null = null;
  private varaCorta = false; private _su: ObjZ[] | null = null; get sueltos(): ObjZ[] { return (this._su ??= (() => { const S = new Set<any>(this.pz.puestas.map((p) => p.o)); return this.z.objetos.filter((o) => o.tag && !S.has(o)); })()); }
  private altas: Piezas['puestas'] | null = null; private cajas = new Map<number, [number, number, number, number]>();
  /** La caja en pantalla de una pieza, respecto de su sitio (puntos del dibujo). */
  cajaDe(p: { k: string; n: number }): [number, number, number, number] { let c = this.cajas.get(p.n); if (c) return c; const q = this.pz.libro.piezas[p.k]?.c ?? [-8, -8, 0, 8, 8, 24]; c = [1e9, 1e9, -1e9, -1e9]; for (const x of [q[0], q[3]]) for (const y of [q[1], q[4]]) for (const z of [q[2], q[5]]) { const X = x - y, Y = (x + y) / 2 - (z * PUNTOS_ALTO) / 16; c[0] = Math.min(c[0], X); c[1] = Math.min(c[1], Y); c[2] = Math.max(c[2], X); c[3] = Math.max(c[3], Y); } this.cajas.set(p.n, c); return c; }
  /** Lo que se dibuja encima del mundo, en el lienzo del juego. */
  encima: ((c: CanvasRenderingContext2D, j: Juego, aPant: (x: number, y: number) => [number, number]) => void) | null = null;
  tira(rehace = false) { if (!rehace) for (const f of SUELTAN) f(); for (const [e, a] of [...this.actores]) this.saca(e, a); this.suelo.suelta(); this.pz.suelta(); this.hierba.suelta(); this.lluvia.suelta(); this.estado.tira(); this.llamas.malla.geometry.dispose(); this.motas.malla.geometry.dispose(); for (const e of this.extra) e.tira?.(); }
}
/** ¿En esta tierra manda la Abadesa? (`__conAbadesa3d` la deja probar en cualquiera) */
const llevaAbadesa = (id: string) => conAbadesa3d() && (ZONAS[id]?.jefe === 'abadesa' || !!G.__conAbadesa3d);
/** La luz que lleva la arcanista en la vara, y a qué color se va mientras conjura. */
/** Las esculturas nuevas y la pieza vieja en cuyo lugar van: [clave, cuerpo, variante, hacia dónde mira]. */
const ESCULTURA: [string, string, string | null, number][] = [['acto_hito|a1_cruz', 'cruz_paramo', null, Math.PI / 4], ['par_huesos|craneos', 'calaveras', 'monton', 0.6], ['par_huesos|dispersos', 'calaveras', 'dispersos', 0.4], ['par_cabezas_picas|calaveras', 'calaveras', 'estacas', 0], ['par_cabezas_picas|mezcla', 'calaveras', 'estacas', Math.PI], ['hor_cabezas_picas|una', 'calaveras', 'estaca', Math.PI / 4], ['cem_velas|con_calavera', 'calaveras', 'vela', Math.PI / 4], ['tie_estatua|paramo_a', 'estatua', 'caida', Math.PI / 4], ['cem2_obelisco_velado|urna_velada', 'estatua', 'velada', Math.PI / 4]];
async function injertosDe(L: Libro) { const I: Injerto[] = []; for (const [k, id, n, giro] of ESCULTURA) { const F = fichaDe(id) as any; if (!F.id || (n && !(F.variantes ?? []).some((v: any) => v.n === n))) continue; const md = await pedirModelo(id); if (!md) continue; const fu = (F.fuegos ?? []) as any[], f = Array.isArray(fu) ? fu.filter((q) => !q.variante || !n || q.variante === n).map((q) => (q.p ?? q) as [number, number, number]) : ((fu as any)[n ?? ''] as [number, number, number][] | undefined); I.push({ k, md, g: grupoDe(id, n, 0).g, giro, fuegos: f?.length ? f : undefined, posa: (F.posaderos as any[] | undefined)?.filter((q) => !q.variante || !n || q.variante === n).map((q) => q.p) }); } injerta(L, I); }
const VARA: Record<string, [number, number, number]> = { fuego: [19, 7.6, 1.8], frio: [5.4, 11, 18], rayo: [8, 10.5, 24], arcano: [9, 5, 14] };
const respiro = () => new Promise<void>((r) => setTimeout(r, 0)), HONDO = new T.Vector3(0.61237, 0.5, 0.61237);
/** La cámara del juego sobre un punto del plano dibujado (el (x - z) · 16, (x + z) · 8 de siempre). */
export function encuadraIso(cam: T.OrthographicCamera, ix: number, iy: number, w: number, h: number, largo = 220): { rx: number; ry: number; pix: [number, number] } {
  const sx = Math.round(ix), sy = Math.round(iy), a = sx / 16, b = sy / 8, px = (a + b) / 2, pz = (b - a) / 2; cam.left = -w / 2 / PPC; cam.right = w / 2 / PPC; cam.top = h / 2 / PPC; cam.bottom = -h / 2 / PPC; cam.near = 0.5; cam.far = largo; cam.position.set(px, 0, pz).addScaledVector(A_CAMARA, largo * 0.5); cam.up.set(0, 1, 0); cam.lookAt(px, 0, pz); cam.updateMatrixWorld(true); cam.updateProjectionMatrix(); void DERECHA; return { rx: ix - sx, ry: iy - sy, pix: [(((sx - w / 2) % 4) + 4) % 4, (((-(sy + h / 2)) % 4) + 4) % 4] };
}
/** El mundo 3D de ahora (uno solo a la vez). */
export const m3: { M: Mundo3D | null; /** la tarjeta se reinició y el mundo se está volviendo a subir (el juego espera) */ rehace: boolean } = { M: null, rehace: false }; G.__m3 = m3;
/** La tarjeta se reinició (el teléfono volvió de otra aplicación, el PC cambió de tarjeta): se arma todo de nuevo en un lienzo nuevo, con lo quemado, lo helado y lo roto como estaba. */
async function vuelveASubir() {
  if (m3.rehace || !m3.M) return; m3.rehace = true; const v = m3.M;
  for (let i = 0; i < 40; i++) { await new Promise((r) => setTimeout(r, i ? 700 : 200)); if (document.hidden) { i = 0; continue; } try { P = null; lienzo = null; olvidaCapas(); libros.clear(); const M = await Mundo3D.arma(v.z); M.estado.hereda(v.estado); { const a = v.pz.estado.image.data as Uint8Array, b = M.pz.estado.image.data as Uint8Array; for (const p of M.pz.puestas) { for (let k = 0; k < 3; k++) b[p.n * 4 + k] = a[p.n * 4 + k]; if ((p.o as any).__roto) b[p.n * 4 + 3] = 255; } M.pz.estado.needsUpdate = true; } M.toma(); G.__llegada3d?.corta?.(); if (m3.M === v) m3.M = M; else M.tira(); break; } catch { P = null; lienzo = null; } }
  m3.rehace = false; try { v.tira(true); } catch { /* ya no hay dónde soltarlo */ }
}
export async function entrar3d(z: Zona, avance: (k: number) => void = () => {}): Promise<boolean> { if (!puede3d(z.id)) { salir3d(); return false; } if (m3.M?.z === z) { m3.M.toma(); return true; } const viejo = m3.M; m3.M = null; viejo?.tira(); vestir3d(z); const M = await Mundo3D.arma(z, avance); M.toma(); m3.M = M; return true; }
/** En el PC, mientras se juega, se bajan las piezas y los cuerpos de las tierras vecinas (una cosa por vez, cuando el aparato está libre): al cruzar ya no se espera a la red. En el teléfono no: ahí manda la memoria. `__sinPrecarga` como antes. */
let turnoPre = 0;
export function precarga(z: Zona) {
  if (!G.__banco) setTimeout(precargaMuneco, 3000); const turno = ++turnoPre; if (calidad.movil || G.__sinPrecarga || G.__banco) return; const cola = [...new Set(z.salidas.map((s) => s.destino))].filter((id) => puede3d(id) && !!PLANOS[id] && !caminoCerrado(z.id, id)), libre = (f: () => void) => ((window as any).requestIdleCallback ? (window as any).requestIdleCallback(f, { timeout: 4000 }) : setTimeout(f, 400));
  const sigue = () => { const id = cola.shift(); if (!id || turno !== turnoPre || m3.M?.z !== z) return; try { const q = PLANOS[id](ZONAS[id], 4242), T1 = temaDe(q.tema), C = cuerposDelPlano({ id } as Zona, q); if (T1 && !libros.has(T1.libro)) libros.set(T1.libro, abrirLibro(RAIZ + 'piezas/' + T1.libro)); const baja = async () => { try { if (T1) await libros.get(T1.libro); } catch { /* se baja al entrar */ } for (const c of C) { if (turno !== turnoPre) return; if (!modeloDe(c)) { await Promise.resolve(pedirModelo(c)).catch(() => null); await new Promise<void>((r) => libre(r)); } } libre(sigue); }; void baja(); } catch { libre(sigue); } };
  setTimeout(() => libre(sigue), 7000);
}
/** Con la pantalla de carga puesta: la tarjeta deja armados todos sus programas (`__frio3d` como antes, sobre la marcha). */
export async function alista3d(tope = calidad.puede ? 20000 : 8000) { if (m3.M && !G.__frio3d) try { G.__alista3d = await pintor().alista(m3.M.escena, m3.M.cam, tope); } catch { /* se arman solos, sobre la marcha */ } }
export function salir3d() { if (m3.M) { const v = m3.M; m3.M = null; v.tira(); } }
export const mundo3dDe = (z: Zona) => (m3.M && m3.M.z === z ? m3.M : null);
