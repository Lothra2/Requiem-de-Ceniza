# El acto 1 en 3D: reglas y formatos (28 dic 2026, rama `acto1-3d`)

Rick: «Quiero el acto uno completo con este enfoque, hazlo en three.js en una rama aparte para no tocar el juego, muéstrame cómo queda pero sorpréndeme incluso llevando a AAA los mobs, enemigos
y NPCs. Quiero un juego que valga la pena pagar.» Decidió: PC y iPhone a la vez, con la arcanista, El Páramo primero, y un link aparte para jugarlo.

**La idea**: el mundo es 3D de verdad (three.js) y sale en pixel art. Se pinta chico (unas 540 filas en PC, 390 en el teléfono) con la cámara pegada a la grilla, sombras de verdad, y se agranda sin
suavizar. La lógica del juego (misiones, botín, enemigos, HUD, guardado) es la de siempre: `juego/src/mundo3d/` solo reemplaza cómo se pinta el mundo.

## Medidas

- three.js, **Y arriba**. `x` del mundo = columna del juego (`cx`), `z` = fila (`cy`). **1 unidad = 1 celda** = 16 unidades del motor viejo.
- Una persona de 1,75 m mide 3,83 celdas: `METRO = 2.19` celdas por metro. En pantalla son **75 puntos** del dibujo (1 punto = 2,3 cm).
- Cámara ortográfica, 30° sobre el piso, mirando a (-1, -0.8165, -1). 22,627 puntos por celda. La luz principal viene de arriba a la izquierda de la pantalla.
- Los colores se escriben en sRGB. Apagados, nunca chillones. La noche es azul y verde, lo vivo es brasa.

## Cuerpos (`.c3d`)

Un archivo por cuerpo en `juego/acto1/cuerpos/<id>.c3d`. En **metros**, Y arriba, pies en y = 0, **mira a +Z** y su mano izquierda está en +X.
`[4 bytes 'C3D1'][uint32 largo del JSON][JSON en utf8, rellenado con espacios a múltiplo de 4][binario]`. Los desplazamientos del JSON son desde el comienzo del binario y múltiplos de 4.

```jsonc
{ "v": 1, "id": "zombi", "alto": 1.72,
  "vertices": 6200,
  "atr": {                                       // todos intercalados NO: un bloque por atributo
    "position":   { "off": 0, "tipo": "i16", "esc": [sx,sy,sz], "ori": [ox,oy,oz] },  // p = i16 * esc + ori   (4 componentes, la cuarta es relleno)
    "normal":     { "off": 0, "tipo": "i8" },    // xyz / 127, cuarta relleno
    "color":      { "off": 0, "tipo": "u8" },    // rgb sRGB del albedo, a = oclusión (255 = al aire)
    "mat":        { "off": 0, "tipo": "u8" },    // r aspereza, g metal, b deja pasar la luz (piel fina, tela, oreja), a emite (color * a * 6)
    "skinIndex":  { "off": 0, "tipo": "u8" }, "skinWeight": { "off": 0, "tipo": "u8" },   // 4 huesos, suman 255
    "parte":      { "off": 0, "tipo": "u8" } },  // (4 componentes) r = parte del cuerpo, g = grupo de variante, b = rigidez de tela, a = libre
  "lods": [ { "off": 0, "n": 27000, "t": "u16" }, { "off": 0, "n": 9000, "t": "u16" } ],   // índices: [0] el de jugar, [1] el liviano (sombras y teléfono)
  "huesos": [ { "n": "pelvis", "p": -1, "t": [x,y,z], "q": [x,y,z,w] } ],                  // reposo local
  "inv": 0,                                      // f32: 16 por hueso, la inversa del reposo en columnas (como three.js)
  "clips": [ { "n": "caminar", "dur": 1.2, "fps": 30, "cuadros": 37, "bucle": true, "ev": { "golpe": 0.45 }, "zancada": 1.4,
               "off": 0 } ],                     // por cuadro: raíz (3 x f32: corrimiento de la pelvis respecto del reposo, en metros) y por hueso un cuaternión local i16 x 4 (/32767)
  "partes": { "0": "torso", "1": "cabeza", "2": "brazo_l", "3": "antebrazo_l", "4": "brazo_r", "5": "antebrazo_r", "6": "muslo_l", "7": "pierna_l", "8": "muslo_r", "9": "pierna_r", "10": "ropa", "11": "arma" } }
```

- **Partes y cortes**: todo punto lleva su parte. Las tapas de carne y hueso que se ven cuando algo se corta van como mallas chicas ya puestas en su sitio con `parte.r = 100 + la parte que falta`: el juego
  las esconde hasta que esa parte se corta. Con eso un golpe le vuela la cabeza o un brazo a cualquiera.
- **Variantes**: `parte.g` = 0 va siempre; 1, 2, 3... son grupos que se prenden o se apagan (dos cabezas, con y sin manto, la antorcha en la mano). Un grupo de enemigos nunca son clones.
- **Huesos de humanoides**: los nombres del maniquí UAL (`pelvis, spine_01, spine_02, spine_03, neck_01, Head, clavicle_l, upperarm_l, lowerarm_l, hand_l, thigh_l, calf_l, foot_l, ball_l`, y su `_r`), más los propios
  para lo que cuelga: `tela_<x>_<n>`, `pelo_<x>_<n>`, `cola_<n>` (cadenas de 2 a 5 huesos: el juego las mueve con resortes, viento y choque). Hasta 80 huesos en total. Lo que ilumina va en un hueso propio (`luz_<x>`).
- **Bestias**: `root, pelvis` (la cadera, donde va el corrimiento del clip), `lomo_2..5, cuello_1..2, cabeza, quijada, cola_1..5` (ojo: con `raiz` y `lomo_1` el corrimiento se sumaba dos veces y al morir la cadera quedaba clavada), patas `pata_dl_1..4` (delantera izquierda: escápula, húmero, radio, mano), `pata_dr`, `pata_tl`, `pata_tr`.
- **Peso**: la malla de jugar de un enemigo, de 8 a 11 mil triángulos; la liviana, 2,5 a 3,5 mil. El archivo por debajo de 900 KB. El color va en los puntos (no hay texturas): a 75 puntos de alto, un punto de malla cada
  2 a 3 cm alcanza y sobra, y la pintura se hace por código sobre el esculpido denso y se pasa a la liviana.
- **Clips que pide el juego** (los nombres son fijos): `quieto` (2 a 4 s, respira y hace algo propio), `quieto_2` (otro gesto de espera), `alerta` (te vio), `caminar`, `correr`, `atacar_1`, `atacar_2` (evento `golpe` en el segundo exacto en que
  pega), `herido_f`, `herido_b` (de frente y por la espalda, 0,35 s), `aturdido` (bucle), `morir_1`, `morir_2`, y lo especial de cada uno. Los bucles cierran exactos. `zancada`: celdas que avanza un ciclo a su talla.
