import { pose, TAU, GESTO_CUADROS, type Pose, type ArmaPose, type Presentacion, type ManoPose, type Porte } from './figura';

/**
 * El gesto del reposo (héroe vivo, 29 nov 2026): tras un rato quieto cada clase hace lo suyo, 24 cuadros a 8 por segundo.
 * Sale del reposo de su clase (la misma pose de `quieto`, que sigue respirando debajo), hace el gesto y vuelve al reposo:
 * el juego puede cortar en cualquier cuadro sin salto grande. Todo en ángulos de brazo (como el reposo), así el agarre del
 * arma no se rompe.
 * - berserker: rueda los hombros, cruje el cuello a un lado y al otro y suelta el aire;
 * - templario: se apoya en el escudo (o en la espada clavada) y baja la cabeza un momento;
 * - arcanista: alza la mano libre (o el remate de la vara) y mira la gema;
 * - nigromante: ladea la cabeza hacia el piso, escucha a los muertos y abre la garra sobre la tierra;
 * - cazadora: se hace sombra con la mano en la frente y otea de un lado al otro;
 * - monje: abre los brazos con una inspiración honda y los baja despacio;
 * - druida: se agacha y toca la tierra con la mano abierta;
 * - alquimista: alza un frasco a la altura de los ojos y lo agita.
 */
// (figura.ts importa este archivo y este importa figura: nada de figura se lee al cargar el módulo, solo al llamar)
const suave = (x: number) => { const t = Math.max(0, Math.min(1, x)); return t * t * (3 - 2 * t); };
/** El gesto de antes del templario y del nigromante (lo pasa el obrero: `__gestoSutil` en la página). */
const sutil = () => !!(globalThis as { __gestoSutil?: boolean }).__gestoSutil;
const clonar = (p: Pose): Pose => JSON.parse(JSON.stringify(p)) as Pose;
type Brazo = [number, number, number] | [number, number, number, number];
function mezclar(p: Pose, a: Pose, b: Pose, w: number) {
  const A = a as unknown as Record<string, unknown>, B = b as unknown as Record<string, unknown>, P = p as unknown as Record<string, unknown>;
  for (const k of new Set([...Object.keys(A), ...Object.keys(B)])) {
    const x = A[k], y = B[k];
    if (typeof x === 'number' && typeof y === 'number') P[k] = x + (y - x) * w;
    else if (Array.isArray(x) && Array.isArray(y) && x.every((q) => typeof q === 'number')) { const n = Math.max(x.length, y.length); P[k] = Array.from({ length: n }, (_, i) => { const q = (x[i] ?? y[i]) as number, r = (y[i] ?? x[i]) as number; return q + (r - q) * w; }); }
    else P[k] = w >= 0.5 ? (y ?? x) : (x ?? y);
  }
}
const br = (b: Brazo | undefined): number[] => [...(b ?? [8, 4, 14, 8])] as number[];
const add = (b: Brazo | undefined, d: number[]): Brazo => { const r = br(b); while (r.length < 4) r.push(0); return r.map((v, i) => v + (d[i] ?? 0)) as Brazo; };

export function gesto(p: Pose, f: number, arma: ArmaPose, estilo?: Presentacion, mano?: ManoPose, porte?: Porte): void {
  const u = Math.max(0, Math.min(1, f / GESTO_CUADROS));
  // el reposo de siempre sigue respirando debajo (un ciclo de reposo dura 1,6 s: dos y pico en el gesto)
  const base = pose('quieto', ((u * 3 / 1.6) % 1) * 8, arma, estilo, mano, porte);
  const t = clonar(base);
  // entra en 0,6 s, se sostiene y vuelve en 0,55 s; s es el avance del gesto mientras se sostiene
  const w = u < 0.2 ? suave(u / 0.2) : u > 0.8 ? suave((1 - u) / 0.2) : 1;
  const s = Math.max(0, Math.min(1, (u - 0.12) / 0.76));
  const va = (k: number) => Math.sin(s * TAU * k);
  switch (estilo) {
    case 'rugido': {
      // los hombros ruedan atrás dos veces (suben hasta las orejas, van atrás y bajan), el cuello cruje a un lado y al otro
      // con la cabeza bien ladeada, el brazo libre se sacude suelto y al final suelta el aire con el pecho
      const r1 = Math.sin(s * TAU * 2), r2 = Math.cos(s * TAU * 2), cuello = Math.sin(s * TAU * 1.5);
      t.hombros = [0.3 + 2.6 * Math.max(0, r1), 0.3 + 2.6 * Math.max(0, r1 * 0.5 + r2 * 0.5)];
      t.giroTorso = (base.giroTorso ?? 0) + 10 * r2;
      t.ladeoCabeza = 22 * cuello; t.giroCabeza = (base.giroCabeza ?? 0) - 10 * cuello;
      t.cabeza = (base.cabeza ?? 0) + 6 * Math.max(0, Math.sin(s * TAU));
      t.respira = 0.5 + 0.5 * Math.sin(s * TAU * 1.5);
      t.bajar = (base.bajar ?? 0) + 1.2 * Math.max(0, -va(1.5));
      t.hombroI = add(base.hombroI, [30 * Math.sin(s * TAU * 2 + 1), 14, 30 + 20 * Math.max(0, r2)]);
      break;
    }
    case 'guardia': {
      if (sutil()) {
        // (el de antes: se apoya apenas y baja la cabeza; a la escala del juego casi no se leía)
        const hondo = Math.sin(Math.PI * s);
        t.torso = (base.torso ?? 0) + 9; t.bajar = (base.bajar ?? 0) + 1.6; t.avanza = (base.avanza ?? 0) + 1.2;
        t.cabeza = (base.cabeza ?? 0) + 12 * suave(s / 0.3) - 6 * suave((s - 0.7) / 0.3);
        t.respira = 0.3 + 0.7 * hondo; t.hombros = [0.6 * hondo, 0.6 * hondo];
        if (mano === 'escudo') t.hombroI = add(base.hombroI, [6, -2, -28, 0]);
        t.hombroD = add(base.hombroD, [10, 2, 6, 0]);
        break;
      }
      // la vela de armas (30 nov 2026): clava el arma delante, punta al piso, apoya las dos manos en el pomo (o la de la
      // espada en el pomo y el escudo plantado al lado) y hinca una rodilla con la cabeza bien gacha; respira hondo una vez y
      // se levanta. Se lee de lejos: la figura baja casi un tercio y el arma queda vertical delante del cuerpo.
      const hinca = suave(s / 0.22) * (1 - suave((s - 0.8) / 0.2)), hondo = Math.sin(Math.PI * s);
      base.manoD = base.manoD ?? [4, 7, 30]; base.armaD = base.armaD ?? [150, -4];
      t.bajar = (base.bajar ?? 0) + 9 * hinca; t.torso = (base.torso ?? 0) + 14 * hinca; t.avanza = (base.avanza ?? 0) + 0.6 * hinca;
      t.plantado = true; t.pasos = [-5 * hinca + (base.pasos?.[0] ?? 0) * (1 - hinca), 2.4 * hinca + (base.pasos?.[1] ?? 0) * (1 - hinca)];
      t.puntillas = [hinca, 0];
      t.cabeza = (base.cabeza ?? 0) + 30 * hinca * (s < 0.72 ? 1 : 0.6); t.ladeoCabeza = 3 * hinca;
      t.manoD = [13, 1.5, 33 - 7 * hinca]; t.armaD = [172, 0]; t.pisoArma = 1; t.filoAbajo = 1;
      t.respira = 0.2 + 0.8 * hondo; t.hombros = [0.8 * hondo, 0.8 * hondo];
      if (mano === 'escudo') t.hombroI = add(base.hombroI, [24, 4, -18, 0]);
      else { base.manoI = base.manoI ?? [3, -8, 30]; t.manoI = [13, -0.5, 35 - 7 * hinca]; t.codoI = [-0.2, -1, -0.3]; }
      break;
    }
    case 'conjuro': {
      // la mano libre sube hasta la cara y la mira de cerca; la gema le da vueltas entre los dedos
      if (arma === 'baculo') { t.hombroD = add(base.hombroD, [18, 0, 30, 0]); t.cabeza = (base.cabeza ?? 0) - 10; t.giroCabeza = 10; }
      else { t.hombroI = [58 + 4 * va(2), 2, 128 + 6 * va(3), 60]; t.cabeza = (base.cabeza ?? 0) + 9; t.giroCabeza = -16 + 4 * va(1); }
      t.torso = (base.torso ?? 0) + 2; t.ladeoCabeza = 6;
      break;
    }
    case 'invoca': {
      if (sutil()) {
        t.ladeoCabeza = 16; t.cabeza = (base.cabeza ?? 0) + 14; t.giroCabeza = 12;
        t.torso = (base.torso ?? 0) + 6; t.hombros = [0.2, 0.9];
        if (arma !== 'dos' && arma !== 'baculo') t.hombroI = [34 + 2 * va(4), 14, 46 + 3 * va(5), 10];
        break;
      }
      // escucha a los muertos (30 nov 2026, más marcado): se encorva sobre la tierra con la cabeza ladeada hasta el hombro,
      // la garra baja abierta casi a la rodilla y tiembla, y después sube despacio hasta el pecho (no más: por encima de la cabeza se leía como un saludo) como si tirara de algo de abajo, con el
      // brazo bien afuera del cuerpo; al final la sacude y vuelve.
      const baja = suave(s / 0.25), tira = suave((s - 0.45) / 0.35), tiembla = (s > 0.2 && s < 0.85 ? 1 : 0) * Math.sin(s * TAU * 11);
      t.ladeoCabeza = 26 * baja; t.cabeza = (base.cabeza ?? 0) + 22 * baja - 10 * tira; t.giroCabeza = 18 * baja;
      t.torso = (base.torso ?? 0) + 16 * baja - 6 * tira; t.bajar = (base.bajar ?? 0) + 3.2 * baja - 1.2 * tira; t.ladeo = -6 * baja;
      t.hombros = [0.2, 1.4 * baja]; t.giroTorso = (base.giroTorso ?? 0) + 8 * baja;
      if (arma !== 'dos' && arma !== 'baculo') {
        base.manoI = base.manoI ?? [3, -8, 30];
        t.manoI = [12 + 5 * tira, -12 - 4 * tira + 0.6 * tiembla, 22 + 10 * tira + 0.8 * tiembla]; t.codoI = [-0.2, -1, 0.2];
      }
      break;
    }
    case 'apunta': {
      // la mano de la cuerda a la frente, haciéndose sombra, y la mirada que barre el horizonte de un lado al otro
      base.manoD = base.manoD ?? [3, 8, 30]; t.manoD = [7.5, 1.5, 61]; t.codoD = [-0.2, 1, -0.4]; t.giroCabeza = -26 * Math.cos(s * Math.PI); t.cabeza = (base.cabeza ?? 0) - 3;
      t.giroTorso = (base.giroTorso ?? 0) - 6 * Math.cos(s * Math.PI); t.bajar = (base.bajar ?? 0) + 0.6;
      break;
    }
    case 'kata': {
      // inspira abriendo los brazos hasta los hombros y los baja despacio con el aire, palmas abajo
      const sube = Math.sin(Math.PI * Math.min(1, s * 1.15));
      // (el reposo del monje lleva los puños en guardia con las manos puestas, no con ángulos: el gesto va igual)
      if (base.manoD && base.manoI) { t.manoD = [3 + 4 * sube, 10 + 13 * sube, 30 + 22 * sube]; t.manoI = [3 + 4 * sube, -10 - 13 * sube, 30 + 22 * sube]; t.codoD = [-0.3, 1, -0.4]; t.codoI = [-0.3, -1, -0.4]; }
      else { t.hombroD = [10 + 10 * sube, 14 + 62 * sube, 18 + 10 * sube, 0]; t.hombroI = [10 + 10 * sube, 14 + 62 * sube, 18 + 10 * sube, 0]; }
      t.respira = sube; t.cabeza = (base.cabeza ?? 0) - 6 * sube; t.torso = (base.torso ?? 0) - 2 * sube; t.bajar = (base.bajar ?? 0) + 1.2 * (1 - sube);
      break;
    }
    case 'naturaleza': {
      // se agacha y apoya la mano en la tierra; la cabeza baja con la mano y vuelve a mirar al frente
      const baja = suave(s / 0.3) * (1 - suave((s - 0.75) / 0.25));
      t.bajar = (base.bajar ?? 0) + 7 * baja; t.torso = (base.torso ?? 0) + 24 * baja; t.cabeza = (base.cabeza ?? 0) + 10 * baja - 6 * (1 - baja);
      base.manoI = base.manoI ?? [3, -8, 30]; t.manoI = [3 + 11 * baja, -8 + 3 * baja, 30 - 27 * baja]; t.codoI = [-0.3, -1, -0.5];
      t.pasos = [(base.pasos?.[0] ?? -1.4) - 2 * baja, (base.pasos?.[1] ?? 2.2) + 2 * baja];
      break;
    }
    case 'frasco': {
      // alza el frasco (la mano libre) a la altura de los ojos y lo agita, mirándolo de reojo
      const agita = Math.sin(s * TAU * 7) * (s > 0.2 && s < 0.85 ? 1 : 0);
      base.manoI = base.manoI ?? [3, -8, 30]; base.objetoI = 'frasco'; t.objetoI = 'frasco'; base.pegaI = 0; t.pegaI = 0;
      t.manoI = [9 + 0.8 * agita, -3, 56 + 1.6 * agita]; t.torso = (base.torso ?? 0) - 4; t.cabeza = -24; t.giroCabeza = -8; t.ladeoCabeza = 11;
      t.hombros = [0.3, 0.6];
      break;
    }
    default: break;
  }
  mezclar(p, base, t, w);
}
