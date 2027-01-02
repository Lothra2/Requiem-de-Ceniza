// La copia de la partida fuera del teléfono (24 dic 2026). A Rick se le perdió un héroe de nivel 30 al borrar el ícono de la pantalla de inicio: lo guardado
// en un teléfono vive solo ahí adentro y se va con el ícono. Dos cosas: se le pide al navegador que no lo borre por su cuenta (`storage.persist`), y al llegar a un
// pueblo, si el héroe creció desde la última copia, una placa ofrece guardar una en los archivos del teléfono (ui/traslado.ts, «Sacar la partida»). No corta el
// juego, se va sola a los 14 segundos y no vuelve a salir hasta dentro de ocho horas. Solo en el teléfono y el iPad. Lo que recuerda (cuándo fue la última copia y con qué nivel)
// va en su propia clave, `marca.resguardo`: la partida no se toca. `__sinResguardo` la apaga.
import { esTelefono } from '../motor/memoria_tactil';
import { abrirExportar, botonD, leerResguardo, escribirResguardo, trasladoAbierto } from './traslado';

const G = globalThis as any, HORAS = 8;
/** Que el navegador no borre lo guardado por falta de lugar o de uso (después del primer toque: Safari lo pide así). */
export function pedirPersistencia() { try { void navigator.storage?.persist?.().then((si) => { G.__persistente = si; }, () => { /* nada */ }); } catch { /* nada */ } }
const mayor = () => { try { const h = JSON.parse(localStorage.getItem('marca.heroes') ?? '[]') as { nivel?: number }[]; return h.reduce((a, q) => Math.max(a, q.nivel ?? 1), 0); } catch { return 0; } };
/** ¿Hace falta una copia? Desde el nivel 5, si nunca se hizo o si el héroe subió cuatro niveles desde la última. */
export function faltaCopia(ahora = Date.now()): boolean {
  if (G.__sinResguardo || !(esTelefono || G.__resguardoYa)) return false; const r = leerResguardo(), n = mayor(); if (n < 5) return false;
  return (r.n === undefined || n - r.n >= 4) && ahora - (r.av ?? 0) > HORAS * 3600e3;
}
let placa: HTMLDivElement | null = null;
const quitar = () => { const p = placa; placa = null; if (!p) return; p.style.transform = 'translate(-50%,-130%)'; setTimeout(() => p.remove(), 400); };
/** Al llegar a un pueblo. `libre`: que no haya un panel, un diálogo ni el mapa abiertos (la placa cae sobre la bolsa); si se abre uno con la placa a la vista, ella se va y vuelve en la próxima visita. */
export function ofrecerCopia(en: boolean, libre: () => boolean = () => true) {
  if (placa || trasladoAbierto() || !libre() || !faltaCopia()) return; const antes = leerResguardo().av; escribirResguardo({ av: Date.now() });
  const T = (a: string, b: string) => (en ? b : a), p = (placa = document.createElement('div')); p.id = 'resguardo';
  p.style.cssText = 'position:fixed;left:50%;top:max(6px,env(safe-area-inset-top));z-index:40;transform:translate(-50%,-130%);transition:transform .4s cubic-bezier(.2,1.2,.4,1);width:min(430px,62vw);padding:9px 16px 12px;box-sizing:border-box;text-align:center;color:#d8c8a0;font:15px/1.3 Alegreya,Georgia,serif;'
    + 'background:radial-gradient(ellipse at 50% 0%,rgba(255,150,70,0.12),rgba(0,0,0,0) 70%),linear-gradient(#2a241f,#1a1511 55%,#100c0a);border:2px solid #0a0806;box-shadow:0 0 0 1px #9a7a44,0 0 0 4px #2e2925,0 0 0 5px #6a5434,0 10px 30px rgba(0,0,0,0.8)';
  const t = document.createElement('div'); t.textContent = T('Tu partida vive solo en este aparato: si borras el juego, se va con él. Guarda una copia en tus archivos.', 'Your save lives only on this device: delete the game and it is gone. Keep a copy in your files.'); p.appendChild(t);
  const f = document.createElement('div'); f.style.cssText = 'display:flex;justify-content:center;flex-wrap:wrap'; p.appendChild(f);
  botonD(f, T('Guardar copia', 'Save a copy'), () => { quitar(); void abrirExportar(en); }, true); botonD(f, T('Luego', 'Later'), quitar);
  for (const ev of ['mousedown', 'mouseup', 'click', 'touchstart', 'touchend', 'touchmove', 'pointerdown', 'pointerup']) p.addEventListener(ev, (e) => e.stopPropagation());
  document.body.appendChild(p); requestAnimationFrame(() => requestAnimationFrame(() => { p.style.transform = 'translate(-50%,0)'; })); setTimeout(() => { if (placa === p) quitar(); }, 14000);
  const mira = setInterval(() => { if (placa !== p) { clearInterval(mira); return; } if (!libre()) { clearInterval(mira); quitar(); escribirResguardo({ av: antes ?? 0 }); } }, 120);
}
let baul = false;
/** En los actos en 3D (2 ene 2027) la placa no sale al llegar a un pueblo: caía encima de la llegada, que es lo primero que se ve de cada acto. Sale la primera vez que uno cierra su baúl, con la pantalla ya libre (main.ts la llama en cada cuadro), o al salir a la portada. */
export function copiaTrasBaul(abierto: boolean, en: boolean, libre: () => boolean) { if (baul && !abierto) setTimeout(() => ofrecerCopia(en, libre), 700); baul = abierto; }
if (typeof window !== 'undefined') { G.__ofrecerCopia = (en = false, libre?: () => boolean) => ofrecerCopia(en, libre); G.__faltaCopia = faltaCopia; }
