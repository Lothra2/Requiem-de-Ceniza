# Ficha de lectura: la cazadora novata (modo B)

Hoja: `referencias/cazadora_hoja.jpg` (la cazadora con su mejor equipo). El diseño base del B es el **novato** (decisión de Rick, 13 dic):
la identidad de la clase con ropa simple y el arma de salida. La daga del cinto, el cinto doble con su hebilla grande, las correas en X
sobre el pecho, el arco largo recurvo y las botas altas cruzadas de la hoja llegan con lo que cae.

## Silueta

Una mujer delgada y derecha, envuelta en una capa gris musgo que cae en jirones hasta el tobillo, la capucha honda y en punta que le
deja la cara en sombra, una esclavina corta sobre los hombros, el jubón de cuero oscuro con su faldón hasta medio muslo, las piernas
envueltas y el arco de pie en la mano del costado, con el carcaj a la espalda asomando sobre el hombro.

## Proporciones

- Adulta delgada, unas 7,5 cabezas (cabeza 0,93, figura 1,04, piernas 1,24, torso y brazos 1,1, hombros angostos `ancho` 0,86, pies 0,86).
  Unos 85 puntos hasta la punta de la capucha en quieto (el berserker, 80; la de antes, 79).
- La capucha suma poco al alto (la punta, unos 3 puntos) y le da a la cabeza una masa de una cabeza y media de ancho.
- La esclavina llega a medio pecho adelante y a media espalda atrás; la capa, al tobillo, más ancha abajo; el faldón del jubón, a medio muslo.
- El arco corto (el de salida, `arco_corto`): unas 0,6 veces su alto, el puño en la mano a la altura de la cadera.

## Paleta (muestreada de la hoja con PIL, percentil 10 / 50 / 90 sobre zonas sin fondo)

| qué | hoja | rampa del B |
| - | - | - |
| capa, capucha y esclavina gris musgo | `#11120d` / `#272822` / `#3f362d`; lo verde `#282b24` / `#32352c` / `#3e4138` | `b_cz_capa` (gris verdoso apagado), `b_cz_capa2` el borde, `b_cz_gastada` lo gastado, `b_cz_hondo` el forro |
| jubón de cuero acolchado | `#14130f` / `#2e2b22` / `#544d45` | `b_cz_jubon` (rombos: la costura honda, el relleno con luz) |
| correas y cinto | `#2f261f` / `#3c2f26` / `#5a4a3e` | `b_cz_correa`, hebilla `b_cz_hebilla` |
| piel | `#5a4437` / `#7b5749` / `#a58570` | `b_cz_piel` (tibia, un pelo rojiza) |
| pelo castaño oscuro | `#2e2015` / `#453631` | `b_cz_pelo` |
| calzas y vendas de las piernas | `#14110c` / `#2e2923` | `b_cz_calza`, `b_cz_venda` |
| botas | `#3b342a` | `b_cz_bota` |
| madera del arco | `#373632` a `#716a62` | `b_cz_arco` (pardo, un punto más claro que la hoja: a escala del juego el arco oscuro desaparecía contra la capa) |
| sangre seca de la capa | `#1f100b` / `#221713` | `b_cz_sangre` (queda en la paleta; la capa no la usa, ver abajo) |

El verde de la capa es casi gris: el verde vivo de la cazadora de antes era lo que más se alejaba de la hoja.

## Los 3 rasgos que se tienen que leer a escala de juego (unos 85 puntos)

1. **La capucha en punta con la cara en sombra**: una masa gris musgo sobre la cabeza con el óvalo de la cara adentro, el forro oscuro
   alrededor, dos cejas oscuras y los ojos (nada de antifaz). Los mechones castaños asoman en la frente.
2. **La capa y la esclavina en jirones**: la silueta se abre abajo en puntas desparejas; de espaldas la capa domina, con el carcaj encima.
3. **El arco y el carcaj**: el arco de pie al costado, con la cuerda clara; el carcaj de cuero en diagonal a la espalda con las plumas
   grises que asoman sobre el hombro.

## El arma (el arco corto de salida, `arma.tipo: 'arco'`, base `arco_corto` de `nuevoHeroe`) por acción

- **Quieto**: de pie, el arco vertical en la mano del costado, bajo y un poco afuera del cuerpo (`arcoBajo` con `arcoAbre` 0,2), la otra
  mano suelta. Antes lo tenía alzado delante del pecho con el reposo de pistola.
- **Caminar y correr**: el arco bajo al costado (`arcoBajo` de siempre), la mano se mece con el paso.
- **Atacar**: tensa: el brazo del arco tendido al blanco, la mano de la cuerda llega a la cara (la cuerda se abre en dos tramos), suelta
  en el cuadro del golpe y vuelve (`arquero` de siempre).
- **Lanzar**: lo mismo con el arco alzado 20 grados (tiro al aire).
- **Morir**: sigue a la mano y se suelta como cualquier arma.
- Una ballesta o un arco que cae se lleva igual (la geometría propia, `recurvo`, es solo del arco del diseño).

## Lo que no va en la novata

La daga del cinto, el cinto doble, las correas en X, el arco largo, las botas cruzadas altas y la sangre de la capa. Van con lo que cae.

## Cómo quedó (14 dic)

- **Diseño** en `disenos_b.json` (`cazadora`), lo de antes en `antesCz`: `__cazadoraVieja` en la página vuelve al diseño de antes. Para
  hornear el antes: `BANDERAS=__cazadoraVieja node hornear_b.cjs cazadora` (también vuelve el reposo con el arco alzado, `Pistol_Idle_Loop`;
  `CAZADORA_VIEJA=1` hace lo mismo).
- **Capucha** (`cabeza.tipo: 'capucha_cz'`, `capuchaCz`): dos cáscaras (la tela y el forro hondo) con la boca cortada en óvalo, pliegues que
  se abren abajo, el canto doblado alrededor de la boca, la punta corta que cae atrás. El cuello y la nuca bajo la capucha van de tela honda.
- **Pelo** (`peinado: 'cazadora'`, `peloCazadora`): tres mechones por lado en la frente y la trenza (13 lóbulos que alternan, con su atadura
  y la punta suelta) que cae por delante del hombro. Con casco abierto queda la trenza; con yelmo cerrado, nada.
- **Cara** (`cara: 'cazadora'`, `caraCazadoraB`): cuencas en piel, el ojo y la ceja **finos** (bandera 1: si no, al bajar de tamaño los borra
  la piel), el párpado en sombra, la nariz, los pómulos, la boca en rosa apagado y la cicatriz de la mejilla. Va 7 mm más adelante que las caras
  del maniquí de hombre (la cara del maniquí de mujer está más alta y más adelante).
- **Ropa**: el jubón de cuero acolchado en rombos (`torso.acolchado`), su faldón en jirones (`torso.jirones`), los antebrazos envueltos
  (`manos.antebrazo`), las calzas con vendas, las botas con vendas cruzadas, el cinto ancho con hebilla, la esclavina (`mantoDru` con `corto`
  0,78: la esclavina corta de verdad, sin tocar las otras), la capa en jirones con lo gastado más claro (`capa.jirones`).
- **Carcaj** (`carcajCz`) y **tahalí** (`tahaliCz`) en `prendas`.
- **Arco** (`arma.recurvo`): palas gruesas, las puntas que se vuelven, el puño en vueltas de cuero y los culatines.
- Rampas nuevas en `datos_b.mts` (`b_cz_*`), metidas en `materiales.json` sin regenerar `datos_b.json` (regenerarlo hoy cambia a la gente).
