# Ficha de lectura: el nigromante novato (modo B)

Hoja: `referencias/nigromante_hoja.jpg` (el nigromante con su mejor equipo). El diseño base del B es el **novato** (decisión de Rick, 13 dic):
la identidad de la clase con ropa simple y el arma de salida. Las hombreras grandes de huesos en estrella, los brazales de hueso, la
espina de vértebras por la espalda, el cinto lleno de huesos y el báculo con la calavera de ojos verdes llegan con lo que cae.

## Silueta

Un hombre alto, flaco y derecho, la melena negra lacia que cae a los dos lados de la cara pálida hasta las clavículas, envuelto en
harapos negros que caen hasta los tobillos en tiras, con un manto corto roto sobre los hombros con un puñado de huesos claros encima,
y la daga de hueso en la diestra, baja, junto al muslo.

## Proporciones

- Adulto alto y enjuto, unas 7,5 cabezas (cabeza del maniquí a 0,88, figura a 1,08, piernas 1,32, torso 1,12, brazos 1,14). Hombros
  angostos (`ancho` 0,84 del cuerpo de la clase), sin músculo.
- La ropa es lo que da la masa: el ruedo de los harapos se abre abajo como una campana rota y llega casi al piso (`largo` 0,95), más
  largo atrás. El manto corto cae hasta medio pecho adelante y en punta hasta media espalda.
- La melena cae hasta las clavículas adelante y hasta los omóplatos atrás.
- La daga: hoja de una cuarta, mango de puño; colgando de la mano baja, la punta a media pierna.

## Paleta (muestreada de la hoja con PIL, percentil 15 / 50 / 85 o 90)

| qué | hoja | rampa del B |
| - | - | - |
| harapos negros | `#0c0703` / `#1d1b1c` / `#3a3531` | `b_ng_tela` (negro frío con un pelo de pardo) |
| manchas de óxido y barro | `#3b2a22` a `#6a5040` (a ojo: la hoja es casi negra) | `b_ng_mancha` |
| pelo negro lacio | `#0e0e0e` / `#1b1c1e` / `#3b3734` | `b_ng_pelo` |
| piel gris pálida | `#4e473f` / `#71655d` / `#978c84` | `b_ng_piel` (fría, un tono más clara que la del motor para que la cara se lea contra el pelo negro) |
| hueso | `#77695d` / `#918276` / `#b8aa9d` | `b_ng_hueso` (marfil sucio, el valor más claro del cuerpo) |
| cuero de botas, cinto y vendas | `#221d1a` / `#36312e` / `#4a423f` | `b_ng_cuero` |
| ojos de la calavera | `#68975a` / `#c3f4b6` | `fuego_verde` (emite) |

El negro del traje no es negro plano: va de `#0c0c0c` en lo hondo a un gris pardo en lo que mira a la luz, para que los pliegues y
las tiras se lean contra la cripta. La única luz de color es el verde de la calavera del cinto.

## Los 3 rasgos que se tienen que leer a escala de juego (unos 90 a 100 puntos)

1. **La cara pálida entre el pelo negro**: un óvalo gris claro, angosto, con dos cuencas hondas, enmarcado por dos cortinas negras
   que caen derechas. De espaldas, la melena negra sobre el manto.
2. **Los harapos negros en tiras**: la silueta se ensancha abajo en jirones y puntas desparejas, con agujeros y manchas pardas; nada
   liso ni de campana entera.
3. **El hueso claro sobre el negro**: el puñado de huesos en cada hombro (púas cortas que salen hacia arriba y afuera), la calavera
   del cinto con sus ojos verdes y la daga de hueso en la mano.

## El arma (la daga de hueso de salida, `arma.tipo: 'daga'`) por acción

- **Quieto, caminar, correr, herido, gesto**: en la diestra, baja, la hoja hacia adelante y abajo junto al muslo. La izquierda libre,
  la mano abierta.
- **Atacar**: la estocada corta (el directo de `Punch_Cross`): la daga sale adelante a la altura del pecho y vuelve.
- **Lanzar**: la daga queda en la diestra; la izquierda abre la garra hacia el piso (donde se levantan los muertos).
- **Morir**: se suelta como cualquier arma.
- Un báculo que cae se lleva como el de la hoja: de pie, tomado a la altura de la cadera.

## Lo que no va en el novato

Las hombreras grandes de huesos en estrella, los brazales de hueso, la espina de vértebras de la espalda, los huesos y la mano que
cuelgan del cinto, la bolsa, el puñal grande con vaina y el báculo con la calavera. Van con lo que cae.

## Cómo quedó (vueltas 1 a 4, 14 dic)

- **Diseño** en `disenos_b.json` (`nigromante`), lo de antes guardado en `antesNig`: `__nigromanteViejo` en la página vuelve al
  diseño de antes (el de la túnica de luto, el pelo blanco y el báculo). Para hornear el antes:
  `BANDERAS=__nigromanteViejo node hornear_b.cjs nigromante`.
- **Figura**: cabeza 0,88, figura 1,08, piernas 1,32, torso 1,12, brazos 1,14, pies 0,82. Pelo `b_ng_pelo` y piel `b_ng_piel` solo
  si el cuerpo trae los de la clase (un aspecto propio los cambia).
- **Pelo** (`peinado: 'nigro'`, `peloNigro`, `nigroPelo`: masa, largo, largoAtras, brillo, nAtras, abreAtras): la masa echada atrás
  (la frente a la vista), la raya al medio, dos cortinas de siete mechones finos y derechos que caen hasta la clavícula y ocho
  mechones atrás hasta los omóplatos.
- **Cara** (`cara: 'nigro'`, `caraNigroB`): cuencas hondas, el ojo oscuro adentro, cejas negras bajas, pómulo y su surco, nariz
  larga, boca apretada, mentón angosto.
- **Harapos**: el vestido en jirones hasta el tobillo (`torso.jirones`), encima el abrigo abierto en jirones hondos con manchas de
  óxido (`torso.abrigo`, `musgo: b_ng_mancha`) y sus mangas anchas, el manto corto roto sobre los hombros con mechas en el borde
  (`mantoDru`, sin musgo: las islas se leían como cajas) y la capa larga en jirones por la espalda (`capa.jirones`).
- **Huesos**: el puñado de púas en estrella de cada hombro (`hombrosNg`, `hombrosNigro`; se va con unas hombreras que caen,
  `equipoParaB` en heroe.ts, `__hombrosNgQuedan` lo de antes), el collar de vértebras en U con un colmillo (`prendas` `vertebras`),
  la calavera del cinto con los ojos verdes que brillan (`prendas` `craneo`, `craneoCinto`) y un colmillo colgado.
- **Arma**: la daga de hueso de salida (`daga`, `b_ng_hueso`, mango de cuero, `largoK` 0,55).
- Rampas nuevas en `datos_b.mts`: `b_ng_tela`, `b_ng_tela2`, `b_ng_mancha`, `b_ng_pelo`, `b_ng_piel`, `b_ng_hueso`, `b_ng_cuero`.
- El movimiento no se tocó (el de `MOV_HEROE.nigromante`).
