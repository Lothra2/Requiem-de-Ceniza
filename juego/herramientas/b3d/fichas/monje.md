# Ficha de lectura: el monje novato (modo B)

Hoja: `referencias/monje_hoja.jpg`. La hoja ya es casi el novato (decisión de Rick, 13 dic): nada de armadura, solo la ropa de la orden,
las vendas y las cuentas. Lo que llega con lo que cae son las garras (`garras_cuero` y las demás), los brazales y lo que se ponga encima.

## Silueta

Un hombre rapado, recto y fibroso, descalzo y plantado con los pies abiertos, con una túnica color óxido que le deja un hombro y medio
pecho al aire, ceñida por una faja morada ancha con el nudo y las colas al costado, el ruedo roto en pico hasta medio muslo, un calzón
gris pardo muy holgado que se infla en la rodilla y se recoge en vendas sobre la pantorrilla, los antebrazos y los puños vendados con
sangre, y un rosario de cuentas grandes que le cae en U sobre el pecho.

## Proporciones

- Adulto de unas 7,5 cabezas: la cabeza rapada chica (`cabeza` 0,85 del maniquí), figura 1,05, torso y brazos 1,1, piernas 1,24.
  Hombros parejos (`ancho` 0,9), brazos fuertes pero no de bruto. Unos 86 puntos hasta la coronilla en quieto (berserker 80, cazadora 87).
- La túnica llega a medio muslo, con la punta del ruedo un palmo más abajo adelante y atrás.
- La faja: una mano de ancho, a la cintura; las colas, hasta media pierna.
- El calzón: se infla del muslo a la rodilla (1,5 veces la pierna) y se recoge en la pantorrilla; las vendas suben del tobillo a media
  pantorrilla. Los pies descalzos, chicos (0,66 del pie del maniquí: a escala de juego un pie de maniquí desnudo se leía como zapato).

## Paleta (muestreada de la hoja con PIL, percentil 10 / 50 / 90 sobre zonas sin fondo; la hoja es oscura: la rampa sube un poco para el juego)

| qué | hoja | rampa del B |
| - | - | - |
| túnica color óxido | `#1d1513` / `#4d2c1b` / `#6c3e27` (lo vivo `#5d3221`) | `b_mj_tunica` (de `#0e0705` a `#955231`), `b_mj_tunica2` el ruedo |
| faja morada | `#0f0402` / `#311f1f` / `#563a36` | `b_mj_faja` (vino morado) |
| calzón gris pardo | `#170f0c` / `#28201d` / `#3c2c2d` | `b_mj_pantalon` |
| piel morena | `#34231b` / `#5f4836` / `#805d49` (la coronilla `#7d5c4b`) | `b_mj_piel` |
| vendas de lino sucio | `#1f1410` / `#5a4436` / `#6d6a63` | `b_mj_venda` (brazos), `b_mj_venda2` (lo hondo y las piernas) |
| sangre de las vendas | (a ojo, roja oscura) | `b_mj_sangre` |
| cuentas de madera | `#0d0805` / `#291f15` / `#655139` | `b_mj_cuenta` (más rojiza: contra la piel se perdía) |
| tinta de los brazos | `#241913` / `#463428` | `b_mj_tinta` |

## Los 3 rasgos que se tienen que leer a escala de juego (unos 86 puntos)

1. **La túnica óxido de un solo hombro con la faja morada**: el color de la clase; el hombro derecho y medio pecho de piel, el izquierdo
   tapado con la manga corta rota, y la banda morada que corta la figura en la cintura.
2. **El calzón holgado y los pies descalzos**: la silueta se ensancha en las rodillas, se angosta en las vendas y termina en pies de piel.
3. **La cabeza rapada y los puños vendados**: la bola de piel sin pelo arriba y las dos manchas claras de lino en los antebrazos.

El rosario se lee de cerca (en la vigilia y el muñeco); a 86 puntos son unos puntos oscuros sobre el pecho.

## Los puños (el arma de salida: `arma.tipo: 'puno'`, no hay base de arma, `nuevoHeroe` no le da nada en la mano)

- **Quieto**: de pie, derecho, los pies abiertos y los puños vendados colgando a los costados (`Idle_Loop` con el porte de siempre).
  Antes iba con los brazos cruzados (`Idle_FoldArms_Loop`); la hoja lo pone con los puños abajo, listo.
- **Caminar y correr**: los brazos se mecen con el paso (el `Sprint_Loop` de siempre al correr).
- **Atacar**: el combo de tres golpes de siempre (directo, cruzado, directo), sin tocar.
- **Lanzar**: planta los pies y suelta las palmas adelante (sin tocar).
- **Morir**: cae para atrás (sin tocar).
- Unas garras que caen se arman en el puño derecho como siempre (`armar`, el katar).

## Cómo quedó (17 dic)

- **Diseño** en `disenos_b.json` (`monje`), lo de antes en `antesMj`: `__monjeViejo` en la página vuelve al diseño de antes. Para hornear el
  antes: `BANDERAS=__monjeViejo node hornear_b.cjs monje` (también vuelve el reposo de brazos cruzados; `MONJE_VIEJO=1` hace lo mismo).
- **Túnica de un hombro** (`torso.unHombro`: lado, cuello, axila, manga): en `matDe` la diagonal del cuello al sobaco deja el hombro, el
  pecho y el brazo de un lado en piel; del otro, la manga corta hasta `manga`. `pliegue` arma el borde enrollado como tubo (apagado:
  se leía como una correa).
- **Ruedo en pico** (`torso.jirones.punta`: [caída adelante, ángulo, caída atrás]) y `cadera` (la cadera y lo alto del muslo de túnica,
  si no el calzón asomaba por debajo de la faja).
- **Calzón holgado** (`piernas.holgado`: muslo, rodilla, abajo): la pierna se ensancha por altura y se recoge sobre las vendas.
- **Pies descalzos** (`pies.descalzo`, `pieTono`) con las vendas en cruz hasta `vendasAlto`.
- **Vendas con sangre** (`manos.sangre`, `sangreU`) y **tinta** en los brazos (`tatuajes`: filas de trazos cortos; casi no se ven a 86).
- **Cara** (`cara: 'monje'`, `caraMonjeB`): cuencas en piel, el ojo fino, el arco de la ceja que agarra luz, la ceja oscura corta, la
  arruga de la frente, pómulos, nariz ancha, la boca dura, el mentón y la quijada, las orejas pegadas.
- **Faja** (`prendas` `fajaMj`): la banda ancha con pliegues, el canto enrollado arriba y abajo, el nudo al costado y las dos colas.
- **Rosario** (`prendas` `rosarioMj`): treinta cuentas alrededor del cuello que caen en U hasta el esternón, con la borla.
- Rampas nuevas en `datos_b.mts` (`b_mj_*`), metidas en `materiales.json` sin regenerar `datos_b.json`.
