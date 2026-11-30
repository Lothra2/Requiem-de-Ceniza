// Los íconos de pixel de los objetos nuevos de Diablo 2 (29 nov 2026): el Relicario de Santa Oria, los tres trofeos de los
// guardianes y los dos frascos que se tiran. Con el mismo pintor que los íconos de habilidad (icono_pintor.ts: formas por
// distancia, rampas de 6 tonos, la luz de arriba a la izquierda, sombra que cae, contorno selectivo), al tamaño exacto de la
// casilla y sin fondo (se ven sobre la celda como los íconos 3D de la Forja). Sin DOM: devuelve los puntos RGBA, así lo usa
// el juego y también el laboratorio sin servidor (t1503_iconos_lab.mts).
import { Pintor, circ, elip, caja, poli, trazo, curva, union, resta, corte, estrella } from './icono_pintor';

/** Los objetos que pintan acá. */
export const ICONOS_D2 = ['relicario_oria', 'trofeo_ceniza_pozo', 'trofeo_sombra_rey', 'trofeo_diente_madre', 'frasco_fuego', 'frasco_veneno', 'cirio_abad'] as const;

const RECETA: Record<string, { el: string; pinta: (p: Pintor, f: number) => void }> = {
  // el relicario: una arqueta de plata con techo a dos aguas, como una capilla chica; por las tres ventanas ojivales se ve la
  // brasa que todavía arde adentro, y la tapa no cierra del todo (la junta encendida)
  relicario_oria: { el: 'fuego', pinta: (p, f) => {
    for (const x of [7.5, 24.5]) p.dib(poli(x - 2, 29, x + 2, 29, x + 1.2, 26, x - 1.2, 26), { m: 'oro', b: 0.8 });
    p.dib(caja(16, 20.5, 22, 11, 1), { m: 'acero', b: 1.6, trama: true });
    // las tres ventanas, huecas, con la brasa adentro (late con el cuadro)
    for (const x of [10, 16, 22]) {
      p.dib(union(caja(x, 22, 3.6, 5), circ(x, 19.6, 1.8)), { m: 'silueta', t: 0, sinSombra: true });
      p.dib(union(caja(x, 22.6, 2.4, 3.8), circ(x, 20.4, 1.2)), { m: 'e_fuego', e: true, b: 1.4, luz: 0.4 + 0.5 * Math.sin(f * 0.8 + x), brillo: 1.3 });
    }
    p.dib(caja(16, 26.2, 24, 2), { m: 'oro', b: 0.9 });
    p.dib(caja(16, 15, 24.5, 2.2), { m: 'oro', b: 0.9 });
    // la junta de la tapa: un hilo de brasa
    p.dib(caja(16, 16.4, 20, 0.7), { m: 'e_fuego', e: true, b: 0.5, brillo: 0.8 });
    // el techo a dos aguas con tejas de plata y la cresta de oro
    p.dib(poli(3.5, 14.2, 28.5, 14.2, 22.5, 6.6, 9.5, 6.6), { m: 'acero', b: 1.2, luz: 0.5 });
    for (let k = 0; k < 3; k++) p.dib(caja(16, 9 + k * 2, 14 + k * 4, 0.5), { m: 'acero', t: 2, sinBorde: true });
    p.dib(caja(16, 6.4, 14, 1.6), { m: 'oro', b: 0.8 });
    for (const x of [9, 23]) p.dib(circ(x, 5.6, 1.5), { m: 'oro', b: 1 });
    // la cruz de Santa Oria y la gema del frente del techo
    p.dib(union(caja(16, 3.2, 1.4, 5), caja(16, 2.6, 4, 1.3)), { m: 'oro', b: 0.6 });
    p.dib(circ(16, 10.8, 1.7), { m: 'rubi', b: 1.2 });
    p.punto(15.3, 10.1, 'rubi', 5);
    p.chispa(22, 22.4, 'e_fuego');
  } },
  // la Ceniza del Pozo: una urna de barro con la tapa corrida, la ceniza que sobresale con una brasa y el hilo de incienso
  trofeo_ceniza_pozo: { el: 'fuego', pinta: (p, f) => {
    p.dib(trazo(curva(16, 9, 13, 5, 18, 3, 15, -1), 0.7, 0.2), { m: 'humo', sinBorde: true, sinSombra: true, t: 3 });
    p.dib(elip(16, 21, 8, 8.2), { m: 'tierra', b: 2.2, trama: true });
    p.dib(caja(16, 12.8, 7.4, 3.4, 0.8), { m: 'tierra', b: 1 });
    p.dib(elip(16, 11, 5.4, 1.6), { m: 'tierra', b: 0.8, luz: 0.5 });
    p.dib(elip(16, 10.2, 4.2, 1.6), { m: 'ceniza', b: 1, luz: 0.6 });
    p.dib(caja(16, 19.5, 15.6, 1.2), { m: 'lava', t: 1, sinBorde: true });
    p.dib(trazo([11, 24, 13, 22, 12.5, 19.5], 0.4), { m: 'e_fuego', e: true, b: 0.4, luz: 0.3 * Math.sin(f) });
    p.chispa(15, 9.6, 'e_fuego'); p.chispa(18, 10.1, 'e_fuego');
  } },
  // la Sombra seca del Rey: una redoma alta con tapón de oro; adentro una silueta negra que se aprieta contra el vidrio
  trofeo_sombra_rey: { el: 'sombra', pinta: (p, f) => {
    p.dib(caja(16, 19, 10, 19, 4.2), { m: 'vidrio', b: 1.4, t: 1 });
    const d = Math.sin(f * 0.7) * 0.6;
    p.dib(union(circ(16 + d, 13.5, 2.6), poli(12 + d, 27, 20 + d, 27, 18.5 + d, 16, 13.5 + d, 16)), { m: 'sombra', b: 1.6, t: 0 });
    p.dib(union(trazo([13.5 + d, 18, 11.6, 22.5, 12, 25], 0.8, 0.4), trazo([18.5 + d, 18, 20.4, 21, 19.4, 24.5], 0.8, 0.4)), { m: 'sombra', t: 1 });
    p.punto(15.2 + d, 13.2, 'e_sombra', 5, true); p.punto(16.8 + d, 13.2, 'e_sombra', 5, true);
    p.dib(elip(12.4, 14, 0.8, 3.2), { m: 'vidrio', t: 5, sinBorde: true, sinSombra: true });
    p.dib(caja(16, 8.4, 5.4, 3, 0.6), { m: 'oro', b: 1 });
    p.dib(elip(16, 6.6, 3.4, 1.4), { m: 'oro', b: 0.8, luz: 0.5 });
    p.brillo(16, 19, 9, 0.8);
  } },
  // el Diente de la Madre: una muela de leche del tamaño de un puño, con las dos raíces rojas y una grieta
  trofeo_diente_madre: { el: 'sangre', pinta: (p, f) => {
    p.dib(poli(9, 17, 14.5, 17, 13.4, 28, 11, 29), { m: 'hueso', b: 1.2, luz: -0.4 });
    p.dib(poli(17.5, 17, 23, 17, 21, 29, 18.6, 28), { m: 'hueso', b: 1.2, luz: -0.4 });
    p.dib(union(caja(16, 13.5, 16, 10, 4.5), circ(11, 8.6, 3.4), circ(21, 8.6, 3.4), circ(16, 9.2, 3)), { m: 'hueso', b: 2.4, trama: true });
    p.dib(resta(caja(16, 7.4, 4.4, 2.4, 1), circ(16, 9.5, 1.8)), { m: 'hueso', t: 2, sinBorde: true });
    p.dib(trazo([18, 6, 17, 10, 19, 13, 18, 16.5], 0.35), { m: 'silueta', t: 0, sinBorde: true, sinSombra: true });
    // la sangre solo en la punta de las raíces (arrancada, no cortada) y una gota que cae
    p.dib(union(poli(10.6, 25.5, 14, 25.5, 13.4, 28, 11, 29), poli(18.2, 25.5, 21.6, 25.5, 21, 29, 18.6, 28)), { m: 'sangre', b: 0.8 });
    const g = 29.4 + (f % 8) * 0.25;
    p.dib(elip(12, g, 0.7, 1), { m: 'sangre', b: 0.5 });
    p.punto(13, 10, 'hueso', 5);
  } },
  // el Cirio del Primer Abad (héroe propio, 30 nov 2026): un cirio alto de cera de abeja vieja en su palmatoria de latón, con la
  // cruz de Santa Oria grabada, la cera corrida por un costado y la llama chica y quieta (arde una sola vez)
  cirio_abad: { el: 'fuego', pinta: (p, f) => {
    p.dib(elip(16, 27.5, 9, 2.6), { m: 'oro', b: 1.2, luz: 0.3 });
    p.dib(caja(16, 25.6, 6.4, 2.4, 0.8), { m: 'oro', b: 0.8 });
    p.dib(caja(16, 16.4, 6.2, 17, 1.2), { m: 'hueso', b: 1.6, trama: true });
    p.dib(union(caja(13.6, 12.5, 1.4, 6, 0.7), circ(13.6, 15.6, 0.9)), { m: 'hueso', b: 0.6, luz: 0.4 });
    p.dib(elip(16, 8.2, 3.1, 1), { m: 'hueso', b: 0.6, luz: 0.6 });
    p.dib(union(caja(16, 17, 0.9, 5), caja(16, 16, 3.2, 0.9)), { m: 'oro', t: 2, sinBorde: true });
    p.dib(trazo([16, 8, 16, 6.4], 0.35), { m: 'silueta', t: 0, sinBorde: true, sinSombra: true });
    const h = 1 + 0.12 * Math.sin(f * 1.1);
    p.dib(union(elip(16, 4.4 - h * 0.4, 1.5, 2.6 * h), circ(16, 5.6, 1.2)), { m: 'e_fuego', e: true, b: 1, brillo: 1.3 });
    p.dib(elip(16, 5, 0.6, 1), { m: 'e_fuego', e: true, t: 5 });
    p.brillo(16, 5, 6, 0.6);
  } },
  // el frasco que arde: redoma de vidrio con aceite que brilla, el trapo atado al cuello y la mecha encendida
  frasco_fuego: { el: 'fuego', pinta: (p, f) => {
    p.dib(circ(16, 21.5, 8.2), { m: 'vidrio', b: 2, t: 1 });
    p.dib(corte(circ(16, 21.8, 7.3), caja(16, 26, 18, 12)), { m: 'e_fuego', e: true, b: 2.8, luz: -0.6 + 0.2 * Math.sin(f) });
    p.dib(caja(16, 12, 4.6, 5.5, 1), { m: 'vidrio', b: 1, t: 2 });
    p.dib(poli(12.2, 10.5, 19.8, 10.5, 19, 13.5, 13, 13.5), { m: 'tela', b: 0.8 });
    p.dib(trazo(curva(18.6, 12.5, 22, 15, 21, 19), 0.8, 0.4), { m: 'tela', b: 0.6, luz: -0.4 });
    const h = 1 + 0.25 * Math.sin(f * 1.3);
    p.dib(union(elip(16, 6.4 - h, 2.4, 3.6 * h), circ(16, 8.3, 2)), { m: 'e_fuego', e: true, b: 1.6, brillo: 1.4 });
    p.dib(elip(16, 7.4, 1, 1.6), { m: 'e_fuego', e: true, t: 5 });
    p.dib(elip(12, 18, 1.1, 2.4), { m: 'vidrio', t: 5, sinBorde: true, sinSombra: true });
    p.chispa(13.5, 3.5 - h, 'e_fuego'); p.chispa(18.6, 2.4, 'e_fuego');
  } },
  // el frasco de veneno: botella chata con el líquido verde que alumbra, el tapón de madera con lacre, la calavera grabada y
  // la miasma que se escapa
  frasco_veneno: { el: 'veneno', pinta: (p, f) => {
    p.dib(elip(16, 21.5, 8.6, 7.4), { m: 'vidrio', b: 2, t: 1 });
    p.dib(corte(elip(16, 21.8, 7.7, 6.6), caja(16, 25.5, 18, 11)), { m: 'e_veneno', e: true, b: 2.6, luz: -0.7 });
    p.dib(union(circ(16, 21.5, 2.3), caja(16, 23.6, 2.4, 1.4)), { m: 'hueso', b: 0.6 });
    p.punto(15.2, 21.4, 'silueta', 0); p.punto(16.8, 21.4, 'silueta', 0);
    p.dib(caja(16, 12.5, 4.4, 4.4, 1), { m: 'vidrio', b: 1, t: 2 });
    p.dib(caja(16, 9.6, 5, 3.6, 0.8), { m: 'madera', b: 0.8 });
    p.dib(elip(16, 11.6, 3.4, 1), { m: 'cera', b: 0.5 });
    const u = (f % 8) / 8;
    p.dib(union(circ(14 - u * 2, 6 - u * 4, 1.6 - u * 0.6), circ(18 + u, 4.5 - u * 3, 1.1), circ(16, 1.5 + (1 - u) * 2, 0.8)), { m: 'e_veneno', e: true, b: 1, sinBorde: true, brillo: 0.9, luz: -0.5 });
    p.dib(elip(11.8, 18.8, 1.1, 2.2), { m: 'vidrio', t: 5, sinBorde: true, sinSombra: true });
    void estrella;
  } },
};

/** El ícono del objeto `id` en s × s puntos, cuadro f (los que alumbran laten). null si no es de los nuevos. */
export function pintarIconoD2(id: string, s: number, f = 0): Uint8ClampedArray | null {
  const r = RECETA[id]; if (!r) return null;
  const p = new Pintor(s, r.el, 7);
  r.pinta(p, f);
  return p.final({ soloGlifo: true });
}
/** Qué receta de ícono le toca a un objeto del juego (por su base o por su poción). */
export function idIconoD2(o: { tipo: string; base: string; pocion?: string }): string | null {
  if (o.tipo === 'relicario') return 'relicario_oria';
  if (o.base === 'cirio_abad') return 'cirio_abad';
  if (o.tipo === 'trofeo') return RECETA[o.base] ? o.base : null;
  if (o.tipo === 'pocion' && o.pocion === 'fuego') return 'frasco_fuego';
  if (o.tipo === 'pocion' && o.pocion === 'veneno') return 'frasco_veneno';
  return null;
}
