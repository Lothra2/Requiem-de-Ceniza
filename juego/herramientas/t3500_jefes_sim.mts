// Pelea contra cada jefe (auditoría de dinámicas, 13 dic 2026): el héroe típico de t1010 a 8 casillas del jefe, el jugador simple
// pega al jefe (o al esbirro pegado), poción al 45 %, y con ESQUIVA=1 sale de toda marca de maniobra o aliento en aviso.
// Reparte el daño recibido: jefe o esbirro, cuerpo, tiro, maniobra (lo que tuvo aviso) y área.
// (18 dic, jefes flojo) DIAGJ=1: de dónde sale el daño que recibe el jefe y en qué se le va el tiempo al héroe. REACCION=0.3 (segundos que
// tarda en reaccionar el que esquiva), TOPE='{"ozmaren":0.009}' (el aguante de cada jefe), GLOBALES='{"__kTope":0.3}', SIM_UNICO_VIEJO=1 y
// SIM_ARMA_VIEJA=1 (el equipo de antes).
//   JEFES=a1_pozo,... ESQUIVA=1 MAS=0 SALIDA=x.json npx tsx juego/herramientas/t3500_jefes_sim.mts --clases a,b --semillas 2

// Balance con campamentos, sin pantalla: un héroe típico (el de balance.mts) entra de verdad a una zona real (poblar del
// juego) y la limpia encuentro por encuentro con un jugador simple (va al más cercano, pega con su poder, toma pociones).
// Mide por tramo de pelea (mientras haya alguien persiguiéndolo): cuerpos encima a la vez, duración, pociones, vida mínima
// y muertes. Sirve igual con el trazado de antes: RAIZ=/otra/copia/juego corre el mismo jugador contra otra copia del repo.
//
//   npx tsx juego/herramientas/t1010_campamentos.mts [--clases a,b] [--niveles 1,5,10,20,35,50] [--semillas 3]
//       [--muertes 45] [--salida res.json] [--md tabla.md] [--inicio] [--banderas __vistaVieja,...]
//   --inicio: los primeros minutos de un héroe nuevo (nivel 1, equipo de salida, descuidado) entrando al páramo por su puerta.
import { createServer } from 'vite';
import { fileURLToPath } from 'node:url';
import { writeFileSync } from 'node:fs';

function mulberry(seed: number) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
let azar = mulberry(1);
Math.random = () => azar();
const sembrar = (...k: (string | number)[]) => { let h = 2166136261; for (const c of k.join('|')) h = Math.imul(h ^ c.charCodeAt(0), 16777619); azar = mulberry(h >>> 0); };
const arg = (n: string, d: string) => { const i = process.argv.indexOf('--' + n); return i >= 0 ? process.argv[i + 1] : d; };
const SEMILLAS = +arg('semillas', '3');
const CLASES_SIM = arg('clases', 'berserker,templario,arcanista,cazadora,nigromante,monje,druida,alquimista').split(',');
const NIVELES = arg('niveles', '1,5,10,20,35,50').split(',').map(Number);
const MUERTES = +arg('muertes', '45');
const INICIO = process.argv.includes('--inicio');
const DIAG = process.argv.includes('--diag');
const diag = { n: 0, pg: 0, el: 0, ti: 0, pgMax: 0, h: new Array(10).fill(0) };
for (const b of arg('banderas', '').split(',').filter(Boolean)) (globalThis as any)[b] = true;

for (const b of (process.env.BANDERAS ?? '').split(',').filter(Boolean)) (globalThis as any)[b] = true;
if (process.env.GLOBALES) Object.assign(globalThis, JSON.parse(process.env.GLOBALES)); // (pruebas: `{"__frascoGolpe":2.5}`)
if (process.env.TOPE) (globalThis as any).__topeJefe = JSON.parse(process.env.TOPE); // (jefes flojo: el aguante de cada jefe, `{"khamer":0.012}`)
const nada: any = new Proxy(function () {}, { get: (_t, k) => (k === Symbol.toPrimitive ? () => 0 : nada), apply: () => nada, construct: () => nada });
(globalThis as any).document ??= nada; (globalThis as any).window ??= globalThis;
const raiz = process.env.RAIZ ?? fileURLToPath(new URL('..', import.meta.url));
const sv = await createServer({ root: raiz, configFile: false, logLevel: 'error', server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
const carga = (p: string) => sv.ssrLoadModule(p) as Promise<any>;
const HE = await carga('/src/juego/heroe.ts');
const MU = await carga('/src/juego/mundo.ts');
const OB = await carga('/src/juego/objetos.ts');
const OD = await carga('/src/datos/objetos_datos.ts');
const CL = await carga('/src/datos/clases.ts');
const AC = await carga('/src/mundo/actos.ts');
const ZO = await carga('/src/mundo/zona.ts');
const JF = await carga('/src/juego/jefes.ts');

// ------------------------------------------------------------------ el héroe típico (igual que balance.mts)
interface Plan { armas: (n: number) => string[]; izq?: (b: any) => boolean; atrib: { fue: number; des: number; vit: number; ene: number }; habs: string[]; principal: (habs: Record<string, number>) => string }
const PLANES: Record<string, Plan> = {
  berserker: { armas: (n) => (n >= 11 ? ['hacha_doble'] : ['hacha']), atrib: { fue: 0.4, des: 0.15, vit: 0.45, ene: 0 }, habs: ['tajo_salvaje', 'maestria_hachas', 'doble_golpe', 'piel_curtida', 'frenesi'], principal: () => 'tajo_salvaje' },
  templario: { armas: () => ['espada'], izq: (b) => b.familia === 'escudo' && !b.clase, atrib: { fue: 0.35, des: 0.2, vit: 0.45, ene: 0 }, habs: ['golpe_sagrado', 'voto_acero', 'disciplina', 'filo_alba'], principal: () => 'golpe_sagrado' },
  arcanista: { armas: () => ['varita'], izq: (b) => b.familia === 'orbe', atrib: { fue: 0.1, des: 0.05, vit: 0.55, ene: 0.3 }, habs: ['bola_fuego', 'saeta_ignea', 'maestria_fuego', 'ceniza_venas'], principal: (h) => (h.bola_fuego ? 'bola_fuego' : 'saeta_ignea') },
  cazadora: { armas: () => ['arco'], atrib: { fue: 0.15, des: 0.45, vit: 0.4, ene: 0 }, habs: ['flecha_certera', 'pulso_firme', 'aljaba_viva', 'ojo_halcon'], principal: () => 'flecha_certera' },
  nigromante: { armas: () => ['varita', 'daga'], izq: (b) => b.familia === 'escudo' && b.clase === 'nigromante', atrib: { fue: 0.15, des: 0.05, vit: 0.5, ene: 0.3 }, habs: ['lanza_hueso', 'espiral_huesos', 'armadura_hueso', 'medula_negra'], principal: () => 'lanza_hueso' },
  monje: { armas: () => ['garras'], atrib: { fue: 0.2, des: 0.35, vit: 0.45, ene: 0 }, habs: ['puno_rayo', 'puno_eco', 'nudillos_hierro', 'arte_remate', 'tercer_ojo'], principal: (h) => (h.puno_eco ? 'puno_eco' : 'puno_rayo') },
  druida: { armas: () => ['baculo'], atrib: { fue: 0.15, des: 0.1, vit: 0.5, ene: 0.25 }, habs: ['invocar_lobo', 'corazon_salvaje', 'oso_espiritu', 'rafaga_artica', 'ojo_nube'], principal: (h) => (h.rafaga_artica ? 'rafaga_artica' : 'ataque') },
  alquimista: { armas: () => ['ballesta'], izq: () => false, atrib: { fue: 0.2, des: 0.3, vit: 0.4, ene: 0.1 }, habs: ['bomba_ignea', 'bandolera', 'bomba_cluster', 'polvora_negra'], principal: (h) => (h.bomba_cluster ? 'bomba_cluster' : 'bomba_ignea') },
};
const premioHab = (n: number) => Math.round(23 * Math.min(1, n / 60));
const premioAtr = (n: number) => Math.round(110 * Math.min(1, n / 60));
function aprenderHasta(d: any, plan: Plan, nivel: number) {
  let gastados = Object.values<number>(d.habs).reduce((a, b) => a + b, 0);
  const aprender = (id: string): boolean => {
    const hb = CL.HABILIDADES.find((x: any) => x.id === id); if (!hb) return false;
    for (const r of hb.req ?? []) if (!d.habs[r]) { if (!aprender(r)) return false; if (d.puntosHab <= 0) return false; }
    d.puntosHab = Math.max(d.puntosHab, 0);
    if (d.puntosHab <= 0 || !HE.puedeAprender(d, hb)) return false;
    d.habs[id] = (d.habs[id] ?? 0) + 1; d.puntosHab--; gastados++;
    return true;
  };
  for (let n = 1; n <= nivel; n++) {
    d.nivel = n; d.puntosHab = n + 1 + premioHab(n) - gastados;
    let otra = true;
    while (d.puntosHab > 0 && otra) { otra = false; for (const id of plan.habs) if (aprender(id)) { otra = true; break; } }
  }
  d.puntosHab = 0;
}
function armarHeroe(clase: string, nivel: number, nivelObj: number, semilla: number) {
  const plan = PLANES[clase];
  const d = HE.nuevoHeroe(clase, 'Sim');
  sembrar('heroe', clase, nivel, semilla);
  d.habs = {}; d.cinturon = [null, null, null, null]; d.bolsa = [];
  const primera = CL.HABILIDADES.find((x: any) => x.clase === clase && x.nivelReq === 1 && x.tipo !== 'pasiva' && x.tipo !== 'aura' && x.tipo !== 'buff');
  if (primera) d.habs[primera.id] = 1;
  aprenderHasta(d, plan, nivel);
  const puntos = 5 * (nivel - 1) + premioAtr(nivel);
  for (const k of ['fue', 'des', 'vit', 'ene'] as const) d[k] += Math.floor(puntos * (plan.atrib as any)[k]);
  // (DIF=1 o 2: Pesadilla o Infierno, para medir las inmunidades; elegir las zonas con --zonas y el nivel con --niveles)
  d.dificultad = +(process.env.DIF ?? 0); d.nivel = nivel; d.xp = -1e15;
  sembrar('equipo', clase, nivel, semilla);
  const cabe = (b: any) => (b.req.fue ?? 0) <= d.fue && (b.req.des ?? 0) <= d.des && (b.req.nivel ?? 1) <= nivel && (!b.clase || b.clase === clase);
  const tirar = (filtro: (b: any) => boolean) => {
    for (let i = 0; i < 8; i++) {
      const q = azar();
      const rar = i > 4 ? 'magico' : q < 0.5 ? 'magico' : q < 0.92 ? 'raro' : 'unico';
      const o = OB.crearObjeto(nivelObj, rar, (b: any) => filtro(b) && cabe(b));
      const b = OB.baseDe(o);
      // (18 dic, jefes flojo: un único muy por debajo del nivel no lo lleva nadie: la cazadora de nivel 44 con el arco corto único de
      //  daño 12 a 37 tardaba 365 s contra Ozmaren. `SIM_UNICO_VIEJO=1` lo de antes)
      if (b && filtro(b) && cabe(b) && HE.reqNivel(o) <= nivel && (process.env.SIM_UNICO_VIEJO || rar !== 'unico' || (b.nivel ?? 1) >= nivel - 20)) return o;
    }
    const bs = OD.BASES.filter((b: any) => filtro(b) && cabe(b) && b.nivel <= Math.max(1, nivelObj)).sort((a: any, b: any) => b.nivel - a.nivel);
    return bs.length ? OB.crearBase(bs[0], nivelObj) : null;
  };
  const fams = plan.armas(nivel);
  d.equipo = {};
  // (18 dic, jefes flojo: el arma es la mejor de cuatro tiradas, como el jugador que se queda con la mejor que encontró. Con una sola
  //  tirada el monje de nivel 21 peleaba con garras de cuero de daño 2 a 7 y el ruido del equipo pesaba más que la clase.
  //  `SIM_ARMA_VIEJA=1` lo de antes)
  const filArma = (b: any) => b.ranura === 'arma' && fams.includes(b.familia);
  let arma = tirar(filArma);
  if (!process.env.SIM_ARMA_VIEJA) {
    const media = (o: any) => { if (!o) return -1; d.equipo = { arma: o }; const c = HE.calcular(d); return (c.dano[0] + c.dano[1]) / 2 + Object.values<number>(c.elem ?? {}).reduce((a, b) => a + b, 0) + (c.st?.dano_hechizos ?? 0) * 3; };
    let mejor = media(arma);
    for (let i = 0; i < 3; i++) { const o = tirar(filArma), v = media(o); if (v > mejor) { mejor = v; arma = o; } }
    d.equipo = {};
  }
  if (arma) d.equipo.arma = arma;
  const ba = arma ? OB.baseDe(arma) : null;
  if (plan.izq && !ba?.dosManos) { const o = tirar((b) => b.ranura === 'izq' && plan.izq!(b)); if (o) d.equipo.izq = o; }
  for (const [cas, ran] of [['cabeza', 'cabeza'], ['torso', 'torso'], ['manos', 'manos'], ['cinturon', 'cinturon'], ['pies', 'pies'], ['amuleto', 'amuleto'], ['anillo1', 'anillo'], ['anillo2', 'anillo']]) {
    const o = tirar((b) => b.ranura === ran && (ran !== 'cabeza' || !b.clase));
    if (o) d.equipo[cas] = o;
  }
  return d;
}

// ------------------------------------------------------------------ la pelea contra el jefe (auditoría de dinámicas, no se sube)
const DT = 1 / 30;
const ZO2 = ZO;
const JEFES: [string, number][] = (process.env.JEFES ?? 'a1_guarida,a1_pozo,a2_tumbas2,a3_templo2,a4_hielo2,a5_santuario2,a6_catedral2,a7_trono').split(',').map((z) => [z, 0]);
const ESQUIVA = process.env.ESQUIVA === '1';
const MAS = +(process.env.MAS ?? 0);
const REACCION = +(process.env.REACCION ?? 0.3);
let fuente: Record<string, number> = {}, golpes: Record<string, { n: number; s: number; mx: number }> = {}, vidaRef2 = 1, jefeRef: any = null;
(globalThis as any).__danoHeroe = (g: any, total: number) => {
  const f = g.fuente; let k = 'area';
  if (f && f.def) {
    const quien = f === jefeRef ? 'jefe' : 'esbirro';
    const man = f.man && f.man.fase !== 'aviso' ? 'maniobra' : f.aliento ? 'aliento' : '';
    const d = jefeRef && f.x !== undefined ? Math.hypot(f.x - jefeRef.__hx, f.y - jefeRef.__hy) : 0;
    k = quien + ' ' + (g.avisado ? 'maniobra' : man || (d > f.radio + 0.42 + 1.3 ? 'tiro' : 'cuerpo'));
  } else if (g.avisado) k = 'jefe maniobra';
  { const kk = g.avisado ? 'kit ' + g.avisado : k, q = (golpes[kk] ??= { n: 0, s: 0, mx: 0 }), fr = total / vidaRef2; q.n++; q.s += fr; q.mx = Math.max(q.mx, fr); }
  fuente[k] = (fuente[k] ?? 0) + total / vidaRef2;
};
// (DIAGJ=1, 18 dic, jefes flojo: de dónde sale el daño que recibe el jefe y en qué se le va el tiempo al héroe)
let dd: any = null;
(globalThis as any).__danoDado = (v: any, g: any, total: number) => {
  if (!dd || v !== jefeRef) return; const f = g.fuente; const k = !f ? 'otro' : f.tipo === 'heroe' ? 'heroe' : f.dueno ? 'invocado' : 'otro';
  dd[k] = (dd[k] ?? 0) + total; if (g.tiroArma) dd.nTiro = (dd.nTiro ?? 0) + 1; if (k === 'heroe') { dd.nG = (dd.nG ?? 0) + 1; dd.el ??= {}; dd.el[g.elem] = (dd.el[g.elem] ?? 0) + total; }
};
function peligro(j: any, h: any): [number, number] | null {
  { const k = JF.peligroKit(j, h); if (k) return k; } // (jefes con kit propio: jefes.ts)
  for (const m of j.monstruos) {
    if (m.muerto || m.dueno) continue; const mn = m.man;
    const al = m.aliento;
    if (al && al.fase === 'aviso' && MU.enCono(m, al, h.x, h.y)) { const a = al.ang + Math.PI / 2; return [h.x + Math.cos(a) * 3, h.y + Math.sin(a) * 3]; }
    if (!mn || mn.fase !== 'aviso') continue;
    const sal = (cx: number, cy: number, r: number) => { const d = Math.hypot(h.x - cx, h.y - cy); if (d > r + 0.5) return null; const a = d > 0.05 ? Math.atan2(h.y - cy, h.x - cx) : Math.random() * 6.28; return [cx + Math.cos(a) * (r + 1.4), cy + Math.sin(a) * (r + 1.4)] as [number, number]; };
    if (mn.tipo === 'pisoton' || mn.tipo === 'golpazo' || mn.tipo === 'salto') { const r = sal(mn.x, mn.y, mn.radio + 0.4); if (r) return r; }
    if (mn.tipo === 'charcos') for (const [x, y] of mn.puntos ?? []) { const r = sal(x, y, mn.radio + 0.3); if (r) return r; }
    if (mn.tipo === 'embestida' || mn.tipo === 'abanico') { const a = mn.ang + Math.PI / 2; return [h.x + Math.cos(a) * 2.6, h.y + Math.sin(a) * 2.6]; }
  }
  return null;
}
function pelea(clase: string, zid: string, nivel: number, sem: number) {
  const d = armarHeroe(clase, nivel, nivel, sem);
  sembrar('pelea', clase, zid, nivel, sem);
  const j = MU.crearJuego(d, 0); MU.olvidarZonas?.();
  MU.entrarZona(j, zid, 'viaje');
  const h = j.heroe; vidaRef2 = h.vidaMax; MU.reiniciarMecanicas(h);
  const jefe = j.monstruos.find((m: any) => m.def.jefe || m.jefeZona || (m.def.ia === 'jefe' && m.calidad >= 2)); if (!jefe) return null;
  jefeRef = jefe; fuente = {}; golpes = {};
  // fuera todo lo que no sea el jefe (la escolta llega sola por oleadas)
  j.monstruos = j.monstruos.filter((m: any) => m === jefe);
  for (const id of Object.keys(d.habs)) { const hb = MU.habilidadDe(id); if (!hb || hb.tipo !== 'invocar' || hb.definitiva || ['alzar_esqueleto', 'mago_hueso', 'marcha_fosa'].includes(id)) continue; const n = HE.nivelHab(d, id, h.c), mx = Math.max(1, Math.floor(hb.max[0] + hb.max[1] * (n - 1))); for (let k = 0; k < mx; k++) { h.mana = h.c.manaMax; MU.usarHabilidad(j, id, h.x + 1, h.y, null); for (let t = 0; t < 1.5; t += DT) MU.actualizar(j, DT); } }
  // el héroe a 8 casillas del jefe
  let pos: [number, number] | null = null;
  for (let r = 8; r < 14 && !pos; r++) for (let a = 0; a < 6.28 && !pos; a += 0.3) { const x = jefe.x + Math.cos(a) * r, y = jefe.y + Math.sin(a) * r; if (ZO.pasable(j.zona, x, y) && ZO.lineaLibre(j.zona, x, y, jefe.x, jefe.y)) pos = [x, y]; }
  if (!pos) return null; h.x = pos[0]; h.y = pos[1]; h.camino = null;
  for (const m of j.monstruos) if (m.dueno) { m.x = h.x + 0.5; m.y = h.y; }
  const hab = PLANES[clase].principal(d.habs);
  const kAt = new Set<any>();
  const r: any = { ataques: {}, t: 0, muertes: 0, pociones: 0, man: 0, fases: 0, gano: false, vidaMin: 1, esquivas: 0, adds: 0 };
  let tPoc = -9, tMan = 0, fase0 = 0, lastMan: any = null, tPel = 0;
  dd = { heroe: 0, invocado: 0, otro: 0, tAtk: 0, tCam: 0, tEsq: 0, tTrans: 0, tVul: 0, tLejos: 0, tAtaque: 0, vida0: jefe.vida, invVivos: 0 };
  const manVistos = new Set<any>();
  for (let t = 0; t < 600; t += DT) {
    r.t = t; jefe.__hx = h.x; jefe.__hy = h.y;
    if (jefe.muerto) { r.gano = true; break; }
    if (h.muerto) { r.muertes++; if (r.muertes >= 6) break; h.muerto = false; h.vida = h.vidaMax; h.acc = 'quieto'; h.camino = null; tPoc = t; }
    if (h.vida < h.vidaMax * 0.45 && t - tPoc > 2.5) { tPoc = t; h.vida = Math.min(h.vidaMax, h.vida + h.vidaMax * 0.45); r.pociones++; }
    r.vidaMin = Math.min(r.vidaMin, h.vida / h.vidaMax);
    if (jefe.man && !manVistos.has(jefe.man)) { manVistos.add(jefe.man); r.man++; }
    if (jefe.fase > fase0) { fase0 = jefe.fase; r.fases++; }
    { const ek = jefe.kit; if (ek) { if (ek.fase > fase0) { fase0 = ek.fase; r.fases++; } if (ek.at && !kAt.has(ek.at)) { kAt.add(ek.at); r.man++; r.ataques[ek.at.def.id] = (r.ataques[ek.at.def.id] ?? 0) + 1; } } }
    if (hab !== 'ataque' && h.mana < MU.costoMana(j, MU.habilidadDe(hab))) h.mana = h.c.manaMax;
    { const ek = jefe.kit; if (ek?.trans) dd.tTrans += DT; if (ek?.vul > 0) dd.tVul += DT; if (ek?.at) dd.tAtaque += DT; if (h.acc === 'atacar' || h.acc === 'lanzar') dd.tAtk += DT; else if (h.acc === 'caminar' || h.acc === 'correr') dd.tCam += DT; if (Math.hypot(jefe.x - h.x, jefe.y - h.y) > 7.5) dd.tLejos += DT; dd.invVivos += DT * j.monstruos.filter((m: any) => m.dueno && !m.muerto).length; }
    // (18 dic, jefes flojo: el que esquiva reacciona como una persona, 0,3 s después de que aparece el aviso; antes salía en el mismo cuadro y
    //  ningún aviso lo alcanzaba. `REACCION=0` lo de antes)
    let pel = ESQUIVA ? peligro(j, h) : null;
    if (pel) { tPel += DT; if (tPel < REACCION) pel = null; } else tPel = 0;
    if (pel) dd.tEsq += DT;
    if (pel) { if (lastMan !== pel) { r.esquivas++; } h.acc = h.acc === 'atacar' || h.acc === 'lanzar' ? h.acc : h.acc; MU.caminarA(j, pel[0], pel[1]); lastMan = pel; }
    else if (!(h.acc === 'atacar' || h.acc === 'lanzar' || h.acc === 'herido') && !h.salto && !(h.torbellino > 0)) {
      let obj: any = jefe, bd = Math.hypot(jefe.x - h.x, jefe.y - h.y);
      for (const m of j.monstruos) if (!m.muerto && !m.dueno && m !== jefe) { const dd = Math.hypot(m.x - h.x, m.y - h.y); if (dd < Math.min(bd, 2.2)) { bd = dd; obj = m; } }
      const hb = MU.habilidadDe(hab), c = h.c, melee = esMelee(hb ?? { tipo: 'golpe' }, c, hab === 'ataque');
      const alc = melee ? obj.radio + h.radio + 0.9 : 7;
      if (bd > alc || !ZO.lineaLibre(j.zona, h.x, h.y, obj.x, obj.y)) MU.caminarA(j, obj.x, obj.y);
      else { h.camino = null; if (!MU.usarHabilidad(j, hab, obj.x, obj.y, obj) && hab !== 'ataque') MU.usarHabilidad(j, 'ataque', obj.x, obj.y, obj); }
    }
    MU.actualizar(j, DT);
  }
  r.log = (jefe.kit?.log ?? []).reduce((a: any, k: string) => { a[k] = (a[k] ?? 0) + 1; return a; }, {});
  r.adds = j.monstruos.filter((m: any) => m !== jefe && !m.dueno && m.muerto).length;
  const tot = dd.vida0 - Math.max(0, jefe.vida); dd.resto = tot - dd.heroe - dd.invocado - dd.otro; dd.tot = tot; r.dd = dd; dd = null;
  if (process.env.DIAGJ) console.log('  diag2', clase, 'golpes/s', ((r.dd.nG ?? 0) / r.t).toFixed(2), 'por golpe', ((r.dd.heroe) / Math.max(1, r.dd.nG ?? 0)).toFixed(0), JSON.stringify(r.dd.el), 'c', JSON.stringify({ dano: h.c.dano, elem: h.c.elem, vel: h.c.vel_ataque, crit: h.c.critico, apl: h.c.golpe_aplastante, prec: h.c.precision, arma: d.equipo.arma?.base, rar: d.equipo.arma?.rareza }), 'jefe def', jefe.defensa, JSON.stringify(jefe.res), 'hab', hab, MU.habilidadDe(hab)?.tipo);
  if (process.env.DIAGJ) console.log("  diag3", clase, "virotes del alquimista que entraron", r.dd.nTiro ?? 0);
  if (process.env.DIAGJ) console.log('  diag', clase, 't', r.t.toFixed(0), Object.entries(r.dd).map(([k, v]: any) => k + ' ' + (k.startsWith('t') || k === 'invVivos' ? (v / r.t).toFixed(2) : (v / Math.max(1, tot)).toFixed(2))).join(' '));
  return { ...r, fuente: { ...fuente }, golpes: JSON.parse(JSON.stringify(golpes)), nivelJefe: jefe.nivel, vidaJefe: Math.round(jefe.vidaMax), id: jefe.def.id };
}
function esMelee(hb: any, c: any, basico: boolean) { return (hb.tipo === 'golpe' && !(basico && c.distancia)) || hb.tipo === 'salto' || hb.tipo === 'carga' || hb.tipo === 'torbellino'; }
const res: any[] = [];
for (const [zid] of JEFES) {
  const zd = AC.ZONAS[zid];
  const niv = (zd?.nivel ?? 10) + MAS;
  for (const clase of CLASES_SIM) for (let s = 1; s <= SEMILLAS; s++) {
    const p = pelea(clase, zid, niv, s); if (!p) { console.log('sin jefe', zid); continue; }
    res.push({ zid, clase, s, niv, ...p });
    console.log(zid, p.id, 'nj', p.nivelJefe, 'vj', p.vidaJefe, clase, 'hn', niv, 's', s, '| t', p.t.toFixed(1), 'gano', p.gano, 'muertes', p.muertes, 'poc', p.pociones, 'man', p.man, 'fases', p.fases, 'adds', p.adds, 'vmin', p.vidaMin.toFixed(2), 'esq', p.esquivas, '|', Object.entries(p.fuente).map(([k, v]) => k + ' ' + (v as number).toFixed(2)).join(', '));
  }
}
writeFileSync(process.env.SALIDA ?? '/tmp/requiem-pruebas/dinamicas/jefes.json', JSON.stringify(res));
await sv.close(); process.exit(0);
