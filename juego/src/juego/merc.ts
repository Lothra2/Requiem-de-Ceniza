// El Ceniciento (reglas de Diablo 2, 29 nov 2026): un acompañante humano que se contrata en el pueblo de cada acto con Hald,
// el capitán de los Cenicientos (la gente del Refugio que va donde va la brasa). Tres oficios: la ballestera (tira de lejos),
// el lancero (aguanta adelante) y la Vela (lanza fuego). Se le pone arma, casco y pecho en su panel (junto al de Thor), sube de
// nivel con el héroe, pelea con la misma cabeza que Thor y los invocados (sigue al héroe como Thor, del otro lado), y si cae se
// revive pagando a Hald. Convive con Thor. El cuerpo es el de un humano que ya está horneado (el ballestero, el guardia, el
// cultista), teñido de ceniza: no se hornea nada. Se guarda en el campo opcional `merc`. `__mercViejo` lo apaga.
import { MONSTRUOS, type DefMonstruo } from '../datos/monstruos';
import { NPCS, GENTE, FIGURA_HALD } from '../datos/npcs';
import { baseDe, type Objeto } from './objetos';
import { R } from '../nucleo/azar';
import { libreCerca } from '../mundo/zona';
import { Sonido } from '../audio/sonido';
import { crearMonstruo, msg, efecto, thorDe, soltar, type Juego, type Monstruo } from './mundo';
import { meterEnBolsa, reqNivel, type MercGuardado, type DatosHeroe } from './heroe';
import type { Elemento } from './tipos_objetos';

export const sinMerc = () => !!(globalThis as any).__mercViejo;
export type TipoMerc = MercGuardado['tipo'];
export interface DefOficio { nombre: [[string, string], [string, string]]; sprite: string; ia: DefMonstruo['ia']; rango?: number; proyectil?: string; elem?: Elemento; armas: string[]; kVida: number; dano: [number, number, number, number]; tinte: string; desc: [string, string] }
export const OFICIOS: Record<TipoMerc, DefOficio> = {
  tirador: { nombre: [['ballestera', 'crossbowwoman'], ['ballestero', 'crossbowman']], sprite: 'ballestero_oscuro', ia: 'distancia', rango: 8, proyectil: 'flecha', armas: ['arco', 'ballesta'], kVida: 0.9, dano: [2, 0.9, 5, 1.7], tinte: '#a89a86',
    desc: ['Tira de lejos y se aparta si lo apuran. Lleva arco o ballesta.', 'Shoots from afar and backs off when pressed. Takes a bow or crossbow.'] },
  lancero: { nombre: [['lancera', 'spearwoman'], ['lancero', 'spearman']], sprite: 'guardia_corrupto', ia: 'normal', armas: ['lanza', 'alabarda', 'guadana'], kVida: 1.35, dano: [3, 1.0, 6, 1.9], tinte: '#9a9488',
    desc: ['Aguanta adelante y se lleva los golpes. Lleva lanza, alabarda o guadaña.', 'Holds the front and takes the blows. Takes a spear, halberd or scythe.'] },
  vela: { nombre: [['Vela', 'Candle'], ['Vela', 'Candle']], sprite: 'cultista', ia: 'mago', rango: 7, proyectil: 'fuego', elem: 'fuego', armas: ['baculo', 'varita', 'cetro'], kVida: 0.8, dano: [3, 1.1, 6, 2.0], tinte: '#b0a490',
    desc: ['Lleva la llama del Refugio y la tira. Lleva báculo, varita o cetro.', 'Carries the Refuge flame and hurls it. Takes a staff, wand or sceptre.'] },
};
const NOMBRES: [string, 0 | 1][] = [['Ilsa', 0], ['Corvin', 1], ['Mael', 1], ['Ansa', 0], ['Gaudel', 1], ['Rhosa', 0], ['Bertram', 1], ['Neva', 0], ['Odil', 1], ['Teodra', 0], ['Ulme', 1], ['Saya', 0]];

/** Lo que cuesta contratar y revivir (sube con el nivel del héroe, como en Diablo 2). */
export const precioContrato = (nivel: number) => Math.round(120 + nivel * 45 + nivel * nivel * 1.2);
export const precioRevivir = (nivel: number) => Math.round(60 + nivel * 25 + nivel * nivel * 0.6);

export function nuevoMerc(tipo: TipoMerc): MercGuardado {
  /* (en 3D cada oficio tiene un solo cuerpo: la ballestera es ella y el lancero es él) */ const suyo = (globalThis as any).__acto3d ? NOMBRES.filter((q) => (tipo === 'tirador' ? q[1] === 0 : tipo === 'lancero' ? q[1] === 1 : true)) : NOMBRES, [n, g] = suyo[Math.floor(R() * suyo.length)], of = OFICIOS[tipo];
  return { tipo, nombre: [`${n}, ${of.nombre[g][0]} de los Cenicientos`, `${n}, ${of.nombre[g][1]} of the Ashen`], equipo: {} };
}
/** ¿Esta pieza le sirve? Arma de su oficio, casco o pecho, y el nivel que pide (no mira fuerza ni destreza). */
export function sirveMerc(mg: MercGuardado, cas: 'arma' | 'cabeza' | 'torso', o: Objeto, nivel: number): boolean {
  if (o.tipo !== 'equipo') return false;
  const b = baseDe(o); if (!b) return false;
  if (cas === 'arma') { if (b.ranura !== 'arma' || !OFICIOS[mg.tipo].armas.includes((b as any).arma ?? b.familia)) return false; }
  else if (b.ranura !== cas) return false;
  if (b.clase) return false;
  return Math.max(b.req.nivel ?? 1, reqNivel(o)) <= nivel;
}

const firma = (d: DatosHeroe) => JSON.stringify([d.nivel, d.merc?.tipo, d.merc?.equipo.arma?.uid, d.merc?.equipo.cabeza?.uid, d.merc?.equipo.torso?.uid, d.dificultad]);
/** Sus números: base de su oficio y su nivel (el del héroe), más lo que lleva. */
export function statsMerc(j: Juego, m: Monstruo) {
  const d = j.heroe.d, mg = d.merc!, of = OFICIOS[mg.tipo], n = d.nivel;
  const st: Record<string, number> = {};
  let def = 0, armaD: [number, number] | null = null;
  for (const o of [mg.equipo.arma, mg.equipo.cabeza, mg.equipo.torso]) { if (!o || (o.durabMax > 0 && o.durab <= 0)) continue; for (const [k, v] of o.stats) st[k] = (st[k] ?? 0) + v; if (o.def) def += o.def; if (o.dano && o === mg.equipo.arma) armaD = [o.dano[0], o.dano[1]]; }
  const pct = m.vidaMax ? m.vida / m.vidaMax : 1;
  m.vidaMax = Math.round(((60 + n * 22) * of.kVida + (st.vida ?? 0) + (st.vit ?? 0) * 2) * (1 + (st.vida_pct ?? 0) / 100) * (1 + (d.dificultad ?? 0) * 0.35));
  m.vida = Math.max(1, Math.round(m.vidaMax * pct));
  const k = 1 + (st.dano_pct ?? 0) / 100, tarde = 1 + Math.max(0, n - 40) * 0.01;
  const b: [number, number] = [of.dano[0] + n * of.dano[1], of.dano[2] + n * of.dano[3]];
  m.dano = [(b[0] + (armaD ? armaD[0] * 0.6 : 0)) * k * tarde, (b[1] + (armaD ? armaD[1] * 0.6 : 0)) * k * tarde];
  const pen = [0, -30, -60][d.dificultad ?? 0] ?? 0, rt = st.res_todo ?? 0;
  m.res = { fuego: Math.min(75, rt + (st.res_fuego ?? 0) + pen + 20), frio: Math.min(75, rt + (st.res_frio ?? 0) + pen + 20), rayo: Math.min(75, rt + (st.res_rayo ?? 0) + pen + 20), veneno: Math.min(75, rt + (st.res_veneno ?? 0) + pen + 20), sombra: Math.min(75, rt + (st.res_sombra ?? 0) + pen + 20) };
  // la armadura le quita daño (como la barda a Thor), hasta la mitad
  (m as any).reduMerc = Math.min(0.5, def / (def + 30 + n * 12));
  m.vel = 4.6 * (1 + (st.vel_mover ?? 0) / 100);
  (m as any).firmaMerc = firma(d);
  m.nombre = mg.nombre;
}
function crearMerc(j: Juego): Monstruo {
  const h = j.heroe, mg = h.d.merc!, of = OFICIOS[mg.tipo];
  const base = MONSTRUOS[of.sprite];
  const def: DefMonstruo = { ...base, id: 'merc_' + mg.tipo, sprite: of.sprite, nombre: mg.nombre, ia: of.ia, rango: of.rango, proyectil: of.proyectil, elem: of.elem ?? 'fisico', xp: 0, jefe: false, res: {}, invoca: undefined, surge: false };
  const q = libreCerca(j.zona, h.x - 1, h.y + 1);
  const m = crearMonstruo(def, h.d.nivel, q[0] + 0.5, q[1] + 0.5, 0, 0);
  m.tipo = 'invocado'; m.dueno = true; m.invocaId = 'merc'; m.estado = 'deambular'; m.tinte = of.tinte; (m as any).tinteK = 0.2;
  m.vidaMax = 0; statsMerc(j, m); m.vida = m.vidaMax;
  // del otro lado que Thor (los dos siguen al héroe con la misma cabeza)
  const th = thorDe(j); (m as any).lado = th ? -((th as any).lado ?? 1) : -1;
  j.monstruos.push(m);
  return m;
}
export const mercDe = (j: Juego) => j.monstruos.find((m) => m.dueno && m.invocaId === 'merc' && !m.muerto) ?? null;
export const esMerc = (m: Monstruo) => m.invocaId === 'merc';

/** Cada cuadro: que esté si está contratado y vivo, con sus números al día; si no, que no esté. */
export function actualizarMerc(j: Juego, dt: number) {
  const h = j.heroe, mg = h.d.merc;
  let m = mercDe(j);
  if (sinMerc() || !mg || mg.muerto) { if (m) { m.muerto = true; m.vida = 0; m.tMuerto = 999; } return; }
  if (!m) { if (h.muerto) return; m = crearMerc(j); efecto(j, 'circulo_invocacion', m.x, m.y, 0, 0.5); return; }
  if ((m as any).firmaMerc !== firma(h.d)) statsMerc(j, m);
  // en el pueblo se repone entero, y fuera de pelea despacio
  if (j.zona.tipo === 'pueblo') m.vida = m.vidaMax; else if (j.t - h.tCombate > 5) m.vida = Math.min(m.vidaMax, m.vida + m.vidaMax * 0.01 * dt);
}
/** Cae el Ceniciento: queda muerto hasta que lo revivan en el pueblo. */
export function mercMuere(j: Juego, _m: Monstruo) {
  const mg = j.heroe.d.merc; if (!mg) return;
  mg.muerto = true;
  msg(j, [`Cae ${mg.nombre[0]}. Hald puede pagar a los Cenicientos para que lo levanten.`, `${mg.nombre[1]} falls. Hald can pay the Ashen to raise them.`], '#c08070');
  Sonido.efecto('muerte_monstruo', { vol: 0.7, tono: 0.8 });
}

// ------------------------------------------------------------------ Hald, el capitán de los Cenicientos (en los siete pueblos)
NPCS['hald'] = {
  id: 'hald', nombre: ['Hald, capitán de los Cenicientos', 'Hald, captain of the Ashen'], oficio: 'relato',
  // (su figura propia, horneada con `GRUPOS=n SOLO=hald`; `__haldViejo` vuelve al cuerpo del bandido)
  get sprite() { return (globalThis as any).__haldViejo ? 'bandido' : undefined; },
  cuerpo: FIGURA_HALD.cuerpo, equipo: FIGURA_HALD.equipo,
  saludo: [
    ['«Los Cenicientos vamos donde va la brasa. Algunos todavía saben pelear. Por un poco de oro, uno camina contigo.»', '"The Ashen go where the ember goes. Some of us still know how to fight. For a little gold, one walks with you."'],
    ['«No te doy un héroe. Te doy a alguien que no va a huir. Eso vale más.»', '"I am not giving you a hero. I am giving you someone who will not run. That is worth more."'],
    ['«Si cae, me lo traes en la memoria y lo levantamos. Cuesta. Todo cuesta.»', '"If they fall, bring them back in your memory and we will raise them. It costs. Everything costs."'],
  ],
  relato: ['«Quemaron mi aldea la noche de las campanas. Desde entonces junto a los que quedaron con las manos firmes. Ninguno sabe por qué sigue vivo. Yo creo que es para esto.»', '"They burned my village the night of the bells. Since then I gather the ones left with steady hands. None of them knows why they are still alive. I think it is for this."'],
};
for (const a of [1, 2, 3, 4, 5, 6, 7]) if (GENTE[a] && !GENTE[a].includes('hald') && !sinMerc()) GENTE[a].push('hald');

/** Contratar (también lo usan las pruebas, `__contratarMerc`). Devuelve el error o null. */
export function contratar(j: Juego, tipo: TipoMerc, gratis = false): [string, string] | null {
  const d = j.heroe.d, p = precioContrato(d.nivel);
  if (!gratis && d.oro < p) return ['No te alcanza el oro.', 'You do not have enough gold.'];
  if (!gratis) d.oro -= p;
  // el que estaba se despide y devuelve lo suyo a la bolsa (o al piso)
  const viejo = d.merc; d.merc = nuevoMerc(tipo);
  if (viejo) { const m = mercDe(j); if (m) { m.muerto = true; m.tMuerto = 999; } d.merc.equipo = viejo.equipo; for (const cas of ['arma', 'cabeza', 'torso'] as const) { const o = d.merc.equipo[cas]; if (o && !sirveMerc(d.merc, cas, o, d.nivel)) { delete d.merc.equipo[cas]; if (!meterEnBolsa(d, o)) soltar(j, j.heroe.x, j.heroe.y, [{ obj: o } as any]); } } }
  if ((globalThis as any).__sonidosReglasViejos) { Sonido.efecto('oro'); Sonido.efecto('mision', { vol: 0.6 }); } else Sonido.efecto('merc_contrata');
  msg(j, [`${d.merc.nombre[0]} se suma. «Donde vayas.»`, `${d.merc.nombre[1]} joins you. "Wherever you go."`], '#d8c8a0');
  return null;
}
export function revivirMerc(j: Juego, gratis = false): [string, string] | null {
  const d = j.heroe.d, mg = d.merc; if (!mg?.muerto) return null;
  const p = precioRevivir(d.nivel); if (!gratis && d.oro < p) return ['No te alcanza el oro.', 'You do not have enough gold.'];
  if (!gratis) d.oro -= p;
  mg.muerto = false;
  Sonido.efecto('santuario', { vol: 0.7 });
  msg(j, [`Los Cenicientos levantan a ${mg.nombre[0]}. Vuelve con ceniza en la boca y las manos firmes.`, `The Ashen raise ${mg.nombre[1]}. They come back with ash in their mouth and steady hands.`], '#d8c8a0');
  return null;
}
