// Llevar la partida de un sitio a otro. El guardado vive en el navegador y es de cada dirección web: al mudar el juego
// de sitio no viaja solo. Acá se saca como un código (o un enlace que lo lleva puesto) y se mete en el otro lado.
// Antes de pisar nada se deja un respaldo en 'marca.respaldo'.
import { Sonido } from '../audio/sonido';
import { lienzoGotico } from './letra_gotica';
const CLAVES = ['marca.heroes', 'marca.cofre', 'marca.ultimo', 'marca.opciones', 'marca.intro'];
const SITIO = 'https://lothra2.github.io/Requiem-de-Ceniza/';
const b64 = (u: Uint8Array) => { let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const deB64 = (s: string) => { const t = atob(s.replace(/-/g, '+').replace(/_/g, '/')); const u = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) u[i] = t.charCodeAt(i); return u; };
async function pasar(u: Uint8Array, tr: any): Promise<Uint8Array> { return new Uint8Array(await new Response(new Blob([u as any]).stream().pipeThrough(tr)).arrayBuffer()); }

export async function codigoPartida(): Promise<string> {
  const d: Record<string, string> = {};
  for (const k of CLAVES) { const v = localStorage.getItem(k); if (v !== null) d[k] = v; }
  const crudo = new TextEncoder().encode(JSON.stringify(d));
  try { if (typeof CompressionStream === 'function') return 'REQ2.' + b64(await pasar(crudo, new CompressionStream('gzip'))); } catch { /* sin compresión */ }
  return 'REQ1.' + b64(crudo);
}
/** Lee un código y devuelve lo que trae, o null si no sirve. No escribe nada. */
export async function leerCodigo(cod: string): Promise<Record<string, string> | null> {
  try {
    const c = cod.trim().replace(/\s+/g, ''); const m = /(REQ[12])\.([A-Za-z0-9_-]+)/.exec(c); if (!m) return null;
    let u: Uint8Array = deB64(m[2]); if (m[1] === 'REQ2') u = await pasar(u, new DecompressionStream('gzip'));
    const d = JSON.parse(new TextDecoder().decode(u)); if (!d || typeof d !== 'object') return null;
    const h = JSON.parse(d['marca.heroes'] ?? '[]'); if (!Array.isArray(h) || !h.length) return null;
    const r: Record<string, string> = {}; for (const k of CLAVES) if (typeof d[k] === 'string') r[k] = d[k];
    return r;
  } catch { return null; }
}
const heroesDe = (s: string | null | undefined): { nombre?: string; clase?: string; nivel?: number }[] => { try { const h = JSON.parse(s ?? '[]'); return Array.isArray(h) ? h : []; } catch { return []; } };
/** (24 dic 2026) Cuándo se sacó la última copia afuera y con qué nivel, y cuándo se avisó por última vez (ui/resguardo.ts). No es la partida. */
export function leerResguardo(): { t?: number; n?: number; av?: number } { try { return JSON.parse(localStorage.getItem('marca.resguardo') ?? '{}') ?? {}; } catch { return {}; } }
export function escribirResguardo(q: { t?: number; n?: number; av?: number }) { try { localStorage.setItem('marca.resguardo', JSON.stringify({ ...leerResguardo(), ...q })); } catch { /* nada */ } }
const sacada = () => escribirResguardo({ t: Date.now(), n: heroesDe(localStorage.getItem('marca.heroes')).reduce((a, h) => Math.max(a, h.nivel ?? 1), 0) });
const resumen = (s: string | null | undefined) => heroesDe(s).map((h) => `${h.nombre ?? '?'} (${h.clase ?? '?'} ${h.nivel ?? 1})`).join(', ');
function escribir(d: Record<string, string>) {
  (window as any).__sinGuardar = true; // (que el autoguardado no pise lo que se trae mientras la página se recarga)
  const antes: Record<string, string> = {}; for (const k of CLAVES) { const v = localStorage.getItem(k); if (v !== null) antes[k] = v; }
  if (antes['marca.heroes']) localStorage.setItem('marca.respaldo', JSON.stringify({ t: Date.now(), d: antes }));
  for (const k of CLAVES) if (k in d && k !== 'marca.opciones' && k !== 'marca.intro') localStorage.setItem(k, d[k]);
  if (!antes['marca.opciones'] && d['marca.opciones']) localStorage.setItem('marca.opciones', d['marca.opciones']);
  localStorage.setItem('marca.intro', '1');
}

let capa: HTMLDivElement | null = null;
export const trasladoAbierto = () => !!capa;
export function cerrar() { capa?.remove(); capa = null; }
/** Los paneles de la partida y de instalar: una placa de hierro forjado con filete de latón que baja con su velo (Rick, 3 dic
 *  2026: los menús estaban tibios). `__menusViejos` vuelve a la caja plana de antes. Esc cierra. */
const forjaD = () => !(window as any).__menusViejos;
export function abrir(titulo: string): HTMLDivElement {
  cerrar();
  capa = document.createElement('div');
  const f = forjaD();
  capa.style.cssText = 'position:fixed;inset:0;z-index:50;background:rgba(0,0,0,0.82);display:flex;align-items:center;justify-content:center;font-family:Alegreya, Georgia,serif;padding:12px;box-sizing:border-box'
    + (f ? ';background:radial-gradient(ellipse at 50% 45%,rgba(20,8,4,0.62),rgba(0,0,0,0.9));opacity:0;transition:opacity .22s ease-out' : '');
  const caja = document.createElement('div');
  caja.style.cssText = f
    ? 'position:relative;color:#d8c8a0;width:min(580px,100%);max-height:100%;overflow:auto;padding:18px 24px 20px;box-sizing:border-box;'
      + 'background:radial-gradient(ellipse at 30% 0%,rgba(255,170,90,0.07),rgba(0,0,0,0) 60%),repeating-linear-gradient(0deg,rgba(0,0,0,0.13) 0 1px,rgba(0,0,0,0) 1px 26px),linear-gradient(#2a241f,#1a1511 55%,#100c0a);'
      + 'border:2px solid #0a0806;box-shadow:0 0 0 1px #9a7a44,0 0 0 5px #2e2925,0 0 0 6px #6a5434,0 0 0 8px #0a0806,0 24px 70px #000,inset 0 1px 0 rgba(255,220,160,0.12),inset 0 0 50px rgba(0,0,0,0.75);'
      + 'transform:translateY(-26px);transition:transform .3s cubic-bezier(.2,1.4,.4,1)'
    : 'background:#17120d;border:1px solid #b08a4a;box-shadow:0 0 40px #000;color:#d8c8a0;width:min(560px,100%);max-height:100%;overflow:auto;padding:16px 18px;box-sizing:border-box';
  const h = document.createElement('div'); h.textContent = titulo;
  h.style.cssText = f
    ? 'font:700 21px "Cinzel",Alegreya, Georgia,serif;color:#f0c870;text-align:center;letter-spacing:2px;text-transform:uppercase;margin:0 0 12px;padding-bottom:9px;text-shadow:0 0 12px rgba(255,120,30,0.55),0 2px 0 #000;'
      + 'background:linear-gradient(90deg,rgba(176,138,74,0),#b08a4a 30%,#f0c870 50%,#b08a4a 70%,rgba(176,138,74,0)) bottom/100% 1px no-repeat'
    : 'font-size:20px;color:#f0c870;text-align:center;letter-spacing:1px;margin-bottom:10px';
  if (f) try { // (el título en la letra gótica de pixel de los menús, en oro, a puntos dobles sin suavizar; antes Cinzel liso)
    const lg = lienzoGotico(titulo, 'oro').c, im = document.createElement('img'); im.src = lg.toDataURL(); im.alt = titulo;
    im.style.cssText = `display:block;margin:0 auto;height:${lg.height * 2}px;width:${lg.width * 2}px;max-width:100%;image-rendering:pixelated;filter:drop-shadow(0 0 6px rgba(255,120,30,0.45))`;
    h.textContent = ''; h.appendChild(im); h.style.paddingBottom = '11px';
  } catch { /* sigue el título de texto */ }
  caja.appendChild(h); capa.appendChild(caja); document.body.appendChild(capa);
  if (f) { // los remaches de latón de las esquinas y la entrada: el velo entra y la placa baja con un rebote corto
    for (const [l, t] of [[6, 6], [-1, 6], [6, -1], [-1, -1]]) { const r = document.createElement('div'); r.style.cssText = `position:absolute;width:6px;height:6px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#f8dc98,#9a7434 60%,#3a2810);box-shadow:0 1px 1px #000;${l >= 0 ? 'left' : 'right'}:6px;${t >= 0 ? 'top' : 'bottom'}:6px`; caja.appendChild(r); }
    const c0 = capa; requestAnimationFrame(() => requestAnimationFrame(() => { c0.style.opacity = '1'; caja.style.transform = 'none'; }));
    try { Sonido.efecto('equipar', { vol: 0.5, tono: 0.55 }); } catch { /* nada */ }
  }
  for (const ev of ['mousedown', 'mouseup', 'click', 'touchstart', 'touchend', 'keydown', 'keyup', 'wheel']) capa.addEventListener(ev, (e) => e.stopPropagation());
  capa.addEventListener('keydown', (e) => { if ((e as KeyboardEvent).key === 'Escape' && (e.target as HTMLElement)?.tagName !== 'TEXTAREA') cerrar(); });
  capa.tabIndex = -1; capa.style.outline = 'none'; try { capa.focus({ preventScroll: true }); } catch { /* nada */ }
  return caja;
}
export const parrafo = (c: HTMLElement, s: string, color = '#b8a888') => { const p = document.createElement('div'); p.textContent = s; p.style.cssText = `font-size:14px;line-height:1.35;margin:6px 0;color:${color}`; c.appendChild(p); return p; };
export const botonD = (c: HTMLElement, s: string, f: () => void, fuerte = false) => {
  const b = document.createElement('button'); b.textContent = s;
  if (!forjaD()) b.style.cssText = `font:15px Alegreya, Georgia,serif;padding:9px 14px;margin:6px 6px 0 0;cursor:pointer;color:${fuerte ? '#fff0c0' : '#d8c8a0'};background:${fuerte ? '#5a2a10' : '#1e1812'};border:1px solid ${fuerte ? '#f0b858' : '#6e5a38'}`;
  else { // una placa de hierro con filete de latón; con el puntero encima la brasa la calienta
    const base = `font:700 14px "Cinzel",Alegreya, Georgia,serif;letter-spacing:1px;min-height:44px;padding:10px 18px;margin:8px 8px 0 0;cursor:pointer;color:${fuerte ? '#ffe2a0' : '#d8c8a0'};border:1px solid #0a0806;transition:box-shadow .15s,color .15s;`
      + `background:linear-gradient(${fuerte ? '#6a3414,#3a1a08 55%,#24100a' : '#3a332c,#25201b 55%,#17130f'});text-shadow:0 1px 0 #000;`;
    const sh = (enc: boolean) => `box-shadow:0 0 0 1px ${enc || fuerte ? '#e0b060' : '#7a6038'},inset 0 1px 0 rgba(255,220,160,${enc ? 0.25 : 0.12}),0 3px 6px rgba(0,0,0,0.7)${enc ? ',0 0 14px rgba(255,120,30,0.55)' : ''}`;
    b.style.cssText = base + sh(false);
    b.onmouseenter = () => { b.style.cssText = base + sh(true) + ';color:#fff0c8'; };
    b.onmouseleave = () => { b.style.cssText = base + sh(false); };
  }
  b.onclick = () => { try { Sonido.efecto('click', { vol: 0.45 }); } catch { /* nada */ } f(); }; c.appendChild(b); return b;
};
const cajaTexto = (c: HTMLElement, v: string, soloLeer: boolean) => { const t = document.createElement('textarea'); t.value = v; t.readOnly = soloLeer; t.spellcheck = false; t.style.cssText = 'width:100%;height:90px;box-sizing:border-box;background:#0b0907;color:#c8b890;border:1px solid #4e4028;font:12px monospace;padding:6px;margin-top:6px;word-break:break-all'; c.appendChild(t); return t; };

export async function abrirExportar(en: boolean) {
  const T = (a: string, b: string) => (en ? b : a);
  const c = abrir(T('Sacar la partida', 'Export save'));
  const hay = heroesDe(localStorage.getItem('marca.heroes')).length;
  if (!hay) { parrafo(c, T('Todavía no hay ninguna partida guardada acá.', 'There is no saved game here yet.')); botonD(c, T('Cerrar', 'Close'), cerrar); return; }
  parrafo(c, T('Tu partida: ', 'Your save: ') + resumen(localStorage.getItem('marca.heroes')), '#e8d8b0');
  parrafo(c, T('El guardado vive en este navegador y en esta dirección. Para seguir en otro sitio o en otro aparato, copia este código y pégalo allá en Opciones, Partida, Traer.', 'The save lives in this browser and at this address. To continue on another site or device, copy this code and paste it there under Options, Save, Import.'));
  const cod = await codigoPartida(); if (!capa) return;
  const t = cajaTexto(c, cod, true); t.onfocus = () => t.select();
  const aviso = parrafo(c, '', '#90d090');
  // (teléfono e iPad: la hoja de compartir del sistema, con «Guardar en Archivos», iCloud, el correo o un mensaje a uno mismo)
  const arch = typeof File === 'function' ? new File([cod], `requiem-partida-${new Date().toISOString().slice(0, 10)}.txt`, { type: 'text/plain' }) : null;
  if (arch && (navigator as any).canShare?.({ files: [arch] })) botonD(c, T('Guardar en mis archivos', 'Save to my files'), () => { navigator.share({ files: [arch], title: 'Réquiem de Ceniza' }).then(() => { sacada(); aviso.textContent = T('Listo. Para volver a ella: Opciones, Partida, Traer, y elige ese archivo.', 'Done. To go back to it: Options, Save, Import, and pick that file.'); }, () => { /* se cerró la hoja sin elegir */ }); }, true);
  botonD(c, T('Copiar el código', 'Copy code'), async () => { try { await navigator.clipboard.writeText(cod); sacada(); aviso.textContent = T('Copiado.', 'Copied.'); } catch { t.focus(); t.select(); try { document.execCommand('copy'); aviso.textContent = T('Copiado.', 'Copied.'); } catch { aviso.textContent = T('Mantén apretado el texto y elige Copiar.', 'Press and hold the text and choose Copy.'); } } }, true);
  botonD(c, T('Bajar como archivo', 'Download as file'), () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([cod], { type: 'text/plain' })); a.download = 'requiem-partida.txt'; a.click(); sacada(); });
  if (!/github\.io$/.test(location.hostname)) {
    const a = document.createElement('a'); a.href = SITIO + '#partida=' + cod; a.target = '_blank'; a.rel = 'noopener'; a.textContent = T('Abrir el sitio nuevo con mi partida puesta', 'Open the new site with my save loaded');
    a.style.cssText = 'display:block;margin-top:12px;color:#ffc060;font-size:15px'; c.appendChild(a);
  }
  botonD(c, T('Cerrar', 'Close'), cerrar);
}
export function abrirImportar(en: boolean, inicial = '') {
  const T = (a: string, b: string) => (en ? b : a);
  const c = abrir(T('Traer una partida', 'Import save'));
  parrafo(c, T('Pega acá el código que sacaste del otro sitio (o elige el archivo que bajaste).', 'Paste the code you exported from the other site (or pick the file you downloaded).'));
  const t = cajaTexto(c, inicial, false);
  const f = document.createElement('input'); f.type = 'file'; f.accept = '.txt,text/plain'; f.style.cssText = 'margin-top:8px;color:#b8a888;font-size:13px;display:block'; c.appendChild(f);
  f.onchange = async () => { const a = f.files?.[0]; if (a) { t.value = await a.text(); revisar(); } };
  const aviso = parrafo(c, '', '#e8d8b0');
  let listo: Record<string, string> | null = null;
  const cargar = botonD(c, T('Cargar esta partida', 'Load this save'), () => { if (!listo) return; escribir(listo); location.hash = ''; location.reload(); }, true);
  cargar.style.display = 'none';
  const revisar = async () => {
    listo = t.value.trim() ? await leerCodigo(t.value) : null; cargar.style.display = listo ? '' : 'none';
    if (!t.value.trim()) { aviso.textContent = ''; return; }
    if (!listo) { aviso.style.color = '#e08060'; aviso.textContent = T('Ese código no sirve o está incompleto.', 'That code is invalid or incomplete.'); return; }
    const aca = resumen(localStorage.getItem('marca.heroes'));
    aviso.style.color = '#e8d8b0';
    aviso.textContent = T('Trae: ', 'Contains: ') + resumen(listo['marca.heroes']) + '. ' + (aca ? T(`Reemplaza la partida de acá (${aca}). Queda un respaldo de la de acá por si acaso.`, `It replaces the save here (${aca}). A backup of the current one is kept just in case.`) : '');
  };
  t.oninput = revisar; if (inicial) void revisar();
  botonD(c, T('Cancelar', 'Cancel'), () => { cerrar(); if (/partida=/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search); });
}
/** Al arrancar: si la dirección trae una partida (#partida=...), se ofrece cargarla. Si acá no hay ninguna, entra sola. */
export async function partidaEnEnlace(en: boolean) {
  const m = /[#&]partida=([A-Za-z0-9_.-]+)/.exec(location.hash); if (!m) return;
  const d = await leerCodigo(m[1]); if (!d) return;
  if (!heroesDe(localStorage.getItem('marca.heroes')).length) { escribir(d); history.replaceState(null, '', location.pathname + location.search); location.reload(); return; }
  if (localStorage.getItem('marca.heroes') === d['marca.heroes']) { history.replaceState(null, '', location.pathname + location.search); return; }
  abrirImportar(en, m[1]);
}

/** Las copias automáticas de la partida (main.ts, copiaRotativa): ver cuándo son y volver a una. */
export function abrirCopias(en: boolean) {
  const T = (a: string, b: string) => (en ? b : a);
  const c = abrir(T('Copias de la partida', 'Save backups'));
  parrafo(c, T('El juego guarda solo una copia de tu partida de hace un rato y otra del día anterior. Si algo salió mal, vuelve a una de ellas. La partida de ahora queda de respaldo por si acaso.', 'The game keeps a copy of your save from a while ago and another from the day before. If something went wrong, go back to one. The current save is kept as a backup just in case.'));
  parrafo(c, T('Ahora: ', 'Now: ') + (resumen(localStorage.getItem('marca.heroes')) || '-'), '#e8d8b0');
  let hay = false;
  for (const [k, nom] of [['marca.copia1', T('Copia reciente', 'Recent copy')], ['marca.copia2', T('Copia del día anterior', 'Previous day copy')], ['marca.respaldo', T('Antes de traer otra partida', 'Before importing a save')]] as const) {
    let cp: any = null; try { cp = JSON.parse(localStorage.getItem(k) ?? 'null'); } catch { /* nada */ }
    const h = cp?.h ?? cp?.d?.['marca.heroes'], cofre = cp?.c ?? cp?.d?.['marca.cofre'];
    if (!h || !heroesDe(h).length) continue;
    hay = true;
    const fecha = new Date(cp.t).toLocaleString(en ? 'en' : 'es', { dateStyle: 'medium', timeStyle: 'short' });
    parrafo(c, `${nom} (${fecha}): ${resumen(h)}`, '#d8c8a0');
    botonD(c, T('Volver a esta copia', 'Restore this copy'), () => { const d: Record<string, string> = { 'marca.heroes': h }; if (cofre) d['marca.cofre'] = cofre; escribir(d); location.reload(); });
  }
  if (!hay) parrafo(c, T('Todavía no hay copias: se hacen solas mientras juegas.', 'No copies yet: they are made automatically while you play.'));
  botonD(c, T('Cerrar', 'Close'), cerrar);
}
