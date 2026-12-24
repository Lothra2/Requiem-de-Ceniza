// El informe de la sesión (11 dic 2026, rama movimiento). Rick juega en el iPhone y lo que falla ahí no llegaba a quien lo arregla:
// `marca.fallos` vivía solo en el teléfono. Pausa, "Enviar informe" junta en un texto corto lo que hace falta para diagnosticar
// (versión, modo, aparato, cuadros por segundo de la sesión, los cuadros más lentos con su zona, la memoria de imágenes, las
// fallas guardadas) y lo comparte con la hoja de compartir del teléfono (WhatsApp, correo, notas) o lo copia; si no hay ninguna
// de las dos, lo muestra en un recuadro para copiarlo a mano. No lleva el nombre del héroe ni nada de la partida.
// El medidor de cuadros es un requestAnimationFrame propio y barato (una resta y un contador por cuadro). `__informeViejo` lo apaga.
import { memoriaAtlas, memoriaRel } from '../motor/assets';

declare const __VERSION__: string;
const G = globalThis as any;
const ver = () => { try { return __VERSION__; } catch { return '?'; } };

// --- medidor de cuadros de toda la sesión (en el fondo de la página no cuenta: Safari para el rAF)
const CUBETAS = [16.7, 20, 25, 33.4, 50, 100, 250, Infinity]; // ms
const hist = new Array(CUBETAS.length).fill(0);
let nCuadros = 0, sumaMs = 0, ultimo = 0, arranque = 0;
const peores: { ms: number; zona: string; t: number }[] = []; // los 8 más lentos de la sesión (sin contar cambios de pestaña)
const zonas = new Map<string, { n: number; ms: number; lentos: number }>();
function cuadro(ahora: number) {
  if (G.__informeViejo) return;
  if (!arranque) arranque = ahora;
  if (ultimo && !document.hidden) try {
    const dt = ahora - ultimo;
    if (dt < 2000) { // más que eso es la pestaña escondida o el teléfono bloqueado
      nCuadros++; sumaMs += dt;
      let i = 0; while (dt > CUBETAS[i]) i++; hist[i]++;
      const est = typeof G.__estado === 'function' ? G.__estado() : 'menú';
      const z = (est === 'juego' && typeof G.__juego === 'function' ? G.__juego()?.zona?.id : null) ?? String(est ?? 'menú');
      const zz = zonas.get(z) ?? { n: 0, ms: 0, lentos: 0 }; zz.n++; zz.ms += dt; if (dt > 50) zz.lentos++; zonas.set(z, zz);
      if (dt > 60 && (peores.length < 8 || dt > peores[peores.length - 1].ms)) {
        peores.push({ ms: Math.round(dt), zona: String(z), t: Math.round((ahora - arranque) / 1000) }); peores.sort((a, b) => b.ms - a.ms); peores.length = Math.min(8, peores.length);
      }
    }
  } catch { /* el medidor nunca corta su propio bucle */ }
  ultimo = ahora; requestAnimationFrame(cuadro);
}
if (typeof requestAnimationFrame !== 'undefined' && !G.__informeViejo) requestAnimationFrame(cuadro);

const leerJ = (k: string, d: any) => { try { return JSON.parse(localStorage.getItem(k) ?? '') ?? d; } catch { return d; } };

/** El texto del informe: corto arriba para leerlo de un vistazo y los datos en JSON abajo. */
export function textoInforme(): string {
  const j = typeof G.__juego === 'function' ? G.__juego() : null;
  const h = j?.heroe?.d;
  const fps = sumaMs ? Math.round((nCuadros * 1000) / sumaMs) : 0;
  const pct = (n: number) => (nCuadros ? Math.round((n * 1000) / nCuadros) / 10 : 0);
  const lentos = hist.slice(4).reduce((a, b) => a + b, 0); // más de 33 ms
  const mem: any = (performance as any).memory;
  const z = [...zonas.entries()].sort((a, b) => b[1].n - a[1].n).slice(0, 8).map(([k, v]) => `${k} ${Math.round((v.n * 1000) / v.ms)} cps (${v.lentos} lentos)`);
  const fallos = leerJ('marca.fallos', []) as any[];
  const modo = new URLSearchParams(location.search).get('modo') ?? (G.__modoMov ?? '');
  const datos = {
    v: ver(), modo, fecha: new Date().toISOString(), ua: navigator.userAgent,
    pantalla: `${screen.width}x${screen.height} @${devicePixelRatio}`, ventana: `${innerWidth}x${innerHeight}`,
    tactil: 'ontouchstart' in window, nucleos: navigator.hardwareConcurrency, ramGB: (navigator as any).deviceMemory,
    sesionMin: Math.round(((ultimo - arranque) / 60000) * 10) / 10, cuadros: nCuadros, cpsMedio: fps,
    hist: Object.fromEntries(CUBETAS.map((c, i) => [c === Infinity ? '>250' : `<=${c}`, hist[i]])), peores,
    zona: j?.zona?.id, clase: h?.clase, nivel: h?.nivel, dif: h?.dificultad,
    atlasMB: Math.round(memoriaAtlas()), relievesMB: Math.round(memoriaRel()),
    jsHeapMB: mem ? Math.round(mem.usedJSHeapSize / 1e6) : undefined,
    imagenesCerradas: G.__imagenesCerradas ?? 0, ultimaMemoria: leerJ('marca.memoria', null),
    fallos: fallos.slice(-8),
  };
  const cab = [
    `Réquiem de Ceniza · informe ${ver().split('-')[0]}${modo ? ' · modo ' + modo : ''}`,
    `Sesión ${datos.sesionMin} min · ${fps} cuadros por segundo de media · ${pct(lentos)} % de cuadros lentos (más de 33 ms)`,
    peores.length ? `Más lentos: ${peores.slice(0, 4).map((p) => `${p.ms} ms en ${p.zona}`).join(', ')}` : 'Sin cuadros muy lentos',
    `Memoria: atlas ${datos.atlasMB} MB, relieves ${datos.relievesMB} MB${datos.jsHeapMB ? `, JS ${datos.jsHeapMB} MB` : ''}`,
    fallos.length ? `Fallas guardadas: ${fallos.length} (la última: ${String(fallos[fallos.length - 1]?.m ?? '').slice(0, 90)})` : 'Sin fallas guardadas',
    z.length ? `Por zona: ${z.join(' · ')}` : '',
  ].filter(Boolean);
  return cab.join('\n') + '\n\n' + JSON.stringify(datos);
}

let caja: HTMLDivElement | null = null;
/** Comparte el informe: la hoja de compartir del teléfono, si no el portapapeles, y si no un recuadro para copiar a mano. */
export async function enviarInforme(aviso: (s: string) => void): Promise<'compartido' | 'copiado' | 'mostrado' | 'cancelado'> {
  const texto = textoInforme();
  G.__informeUltimo = texto;
  const nav: any = navigator;
  if (nav.share && !G.__informeSinCompartir) {
    try { await nav.share({ title: 'Informe de Réquiem de Ceniza', text: texto }); aviso('Informe listo para enviar.'); return 'compartido'; }
    catch (e: any) { if (e?.name === 'AbortError') return 'cancelado'; }
  }
  if (nav.clipboard?.writeText && !G.__informeSinCopiar) {
    try { await nav.clipboard.writeText(texto); aviso('Informe copiado: pégalo en un mensaje.'); return 'copiado'; } catch { /* sigue */ }
  }
  mostrarCaja(texto); return 'mostrado';
}
function mostrarCaja(texto: string) {
  caja?.remove();
  caja = document.createElement('div');
  caja.style.cssText = 'position:fixed;inset:10px;z-index:99999;background:rgba(14,8,6,.96);border:1px solid #a0502a;display:flex;flex-direction:column;padding:10px;gap:8px';
  const t = document.createElement('textarea'); t.value = texto; t.readOnly = true;
  t.style.cssText = 'flex:1;width:100%;background:#1a100c;color:#f0d8b8;font:12px/1.35 monospace;border:1px solid #5a3a28';
  const b = document.createElement('button'); b.textContent = 'Cerrar';
  b.style.cssText = 'min-height:44px;font:16px Alegreya, Georgia,serif;color:#f0d8b8;background:#3a2014;border:1px solid #a0502a';
  b.onclick = () => { caja?.remove(); caja = null; };
  caja.append(t, b); document.body.append(caja); t.focus(); t.select();
}
G.__informe = textoInforme;
