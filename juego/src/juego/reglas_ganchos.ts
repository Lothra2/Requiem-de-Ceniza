// Ganchos de prueba de las reglas de Diablo 2 (29 nov 2026): `window.__reglas` (t1600_reglas.cjs). Importar los módulos desde
// la prueba puede dar otra copia si Vite recargó: por eso van por window.
import { maldecir, malActiva, lanzamientos } from './maldiciones';
import { asignarInmunidad, resMonstruo, inmunesDe, rotaInmunidad } from './inmunes';
import { aguanteDe } from './aguante';
import { cambiarArmas, juegoActivo } from './armas2';
import { cadaveresEn, recuperarCadaver, dejarCadaverDe } from './cadaveres';
import { contratar, revivirMerc, mercDe, sirveMerc } from './merc';
if (typeof window !== 'undefined') (window as any).__reglas = { maldecir, malActiva, lanzamientos, asignarInmunidad, resMonstruo, inmunesDe, rotaInmunidad, aguanteDe, cambiarArmas, juegoActivo, cadaveresEn, recuperarCadaver, dejarCadaverDe, contratar, revivirMerc, mercDe, sirveMerc };
