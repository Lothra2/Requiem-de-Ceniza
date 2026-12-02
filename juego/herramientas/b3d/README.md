# Modo B: el maniquí con movimiento capturado, pasado a pixel art

Las hojas de sprites del modo B de la prueba de movimiento. El cuerpo es el maniquí de Quaternius (CC0, `/home/user/b3d_base`:
`UAL1_Standard_RM.glb`, `UAL2_Standard_RM.glb` con sus ~86 clips y `Mannequin_F.glb` para las mujeres, el mismo esqueleto),
vestido con el **Cuerpo y el Equipo del motor** (los mismos datos de `catalogo/personajes.ts`, `hornear_extra.ts` y `npcs.ts`;
los héroes con su equipo de salida, `equipoVisual(nuevoHeroe(clase))`), mirado con la cámara del juego y pintado con las
**rampas de los materiales del motor** (`materiales.json`). La salida va a `juego/public_prueba/mov/b/` (atlas webp y
`manifiesto.json` con las mismas claves y la misma cantidad de cuadros que el manifiesto de siempre).

## Regenerar todo

```
npx tsx juego/herramientas/b3d/datos_b.mts                            # datos_b.json y materiales.json desde el motor
NODE_PATH=$(npm root -g) HILOS=4 node juego/herramientas/b3d/hornear_b.cjs todo   # unos 15 a 20 min con 4 hilos
python3 juego/herramientas/b3d/empacar_b.py                            # atlas webp sin pérdida y manifiesto (con un número, con pérdida)
```

`hornear_b.cjs` acepta `todo`, `heroes`, `monstruos`, `gente` o una lista de ids (`templario,zombi`); `ACCS=atacar,lanzar` rehace
solo esas acciones y `FORZAR=1` rehace aunque ya estén. Los cuadros sueltos quedan en `/tmp/requiem-pruebas/b/cuadros/<id>/`
(`CUADROS_B=` otra carpeta). No hace falta servidor: `navegador.cjs` abre Chromium (WebGL por software) y le sirve la página y
los modelos con `page.route`.

## Cómo se pinta (pintar_b.html)

- **Cámara**: ortográfica a 30° sobre el piso mirando como `VISTA` del motor; 1 unidad del juego = √2 puntos, así
  `aPantalla = [x - y, (x + y)/2 - z·KZ]` sale exacto. El tamaño: la cadera del reposo (Idle_Loop) a `31 × alto` unidades, la
  misma cuenta que `zancadaA` de `mocap.ts` (los pies no patinan al caminar ni al correr; la raíz va sin desplazamiento).
- **Espejo**: el motor dibuja con el mundo espejado respecto de un modelo diestro (el arma de un héroe que mira a `s` se ve a la
  derecha de la imagen). Se pinta con el rumbo espejado (`90 - rumbo`) y se da vuelta la imagen, con la luz también espejada
  para que siga viniendo de arriba a la izquierda. Así el arma cae en la misma mano que el sprite de siempre en los 8 rumbos.
- **Tres pasadas** a 3 veces el tamaño: material (color de vértice: índice del material, tono y banderas), luz (lambert de la
  luz del motor en rojo y la contraluz fría en verde) y hondura. Se baja a 1 con la moda del material (lo fino, como hojas y
  astas, gana aunque cubra poco), el tono sale de la rampa del material con trama Bayer 4×4, la contraluz enfría el canto de
  atrás, lo que queda detrás de algo bastante más adelante baja dos tonos (el contorno de adentro) y va un borde oscuro de un
  punto por fuera, del color hundido del vecino.
- **La ropa**: cada cara del maniquí toma el material de su región (cabeza, cara, torso, brazos, manos, cadera, muslos, piernas,
  pies, el cinto) según el Equipo; malla, placas, harapos, tachas, parches, heridas y lo podrido con su grano. Encima, piezas
  rígidas pegadas a los huesos (pelo por peinado, barba, ojos, orejas, cuernos, cola, garras, capucha, cascos, yelmos, coronas,
  turbante, máscara, hombreras, carcaj, faja, delantal...) y tela con pesos de piel (falda, túnica, vestido, faldón, taparrabo,
  tabardo, capa). Los esqueletos adelgazan los huesos y abren huecos entre costillas; lo que flota pierde las piernas bajo la
  túnica y se alza.
- **Las armas** se arman en el marco del puño: la hoja sale del lado del pulgar (del meñique al índice) y se inclina hacia donde
  sigue el antebrazo, así en el reposo cuelga hacia adelante y abajo y en el golpe sigue al brazo. Las astas y báculos van casi a
  lo largo del antebrazo. `hoja` del manifiesto es del puño a la punta (sin arma, el puño).

## Qué clip va con cada acción (hornear_b.cjs)

- quieto `Idle_Loop` (zombis `Zombie_Idle_Loop`, escudo `Idle_Shield_Loop`, antorcha `Idle_Torch_Loop`), caminar `Walk_Loop`
  (zombis `Zombie_Walk_Fwd_Loop`, su zancada es un 5 % más larga que la que usa el juego), correr `Jog_Fwd_Loop`, herido
  `Hit_Chest`, morir `Death01` (0,5 a 1,45 s, cae de espaldas).
- atacar: espadas, hachas, mazas, martillos, mayales y varas, **el hachazo**: del reposo al arma en alto (el final de
  `Sword_Regular_A`) y ese clip al revés hasta abajo en el cuadro del golpe del juego, y de vuelta al reposo. Lanza, alabarda,
  daga y varita: la estocada (`Sword_Regular_B` + su recuperación). Guadaña: `Sword_Regular_A`. Puños `Punch_Cross`; zombis y
  garras `Zombie_Scratch`. **Arco y ballesta: aproximado** con el apuntar y el tiro de pistola (`Pistol_Aim_Neutral` mezclado
  desde el reposo y `Pistol_Shoot`): el brazo se estira con el arma, pero no hay tensar la cuerda.
- lanzar: `Spell_Simple_Enter` + `Shoot` + `Exit`; la alquimista `OverhandThrow`, la cazadora el tiro.
- Lo que no es ciclo se deforma en el tiempo para que el momento de más velocidad de la mano caiga en el cuadro de impacto del
  juego (`ANIM_HEROE[clase].impacto`; en los monstruos el 4 de 8) y arranca y termina mezclado con el reposo.
- Los oficios de la gente (`of_*`): forjar `TreeChopping_Loop`, vigilar `Idle_FoldArms_Loop`, orbe `Spell_Simple_Idle_Loop`,
  cantar y leer `Idle_Talking_Loop`, rezar `Idle_No_Loop`, remover `Farm_Watering`. Son aproximaciones.

## Láminas

- `lamina_b.py acciones <id> <dir> <salida> [esc] [acc,...]`: cada acción, el de siempre arriba y el nuevo abajo.
- `lamina_b.py rumbos <id> <acc> <cuadro> <salida> [esc]`: los 8 rumbos.
- `lamina_todos.py <salida> <acc> <dir> <cuadro> [ids] [esc]`: muchos cuerpos lado a lado.
- `prueba.cjs` pinta un clip suelto (`ZOOM=3` de cerca).

## Lo que quedó fuera

- `senor_demonio` (alas, cola y 2,6 de alto), `abadesa` (alas de tela) y `auren` de la gente (alas): el maniquí no tiene alas y
  sin ellas no son ellos. Siguen con el sprite de siempre.
- Las bestias (lobos, arañas, escorpiones, murciélagos, gusanos, cangrejos, jabalí, perros, Thor, las formas del druida), los
  jefes con cuerpo propio (`jefe_*`, los de `catalogo/jefes*.ts`) y los humanoides de los actos 6 y 7 armados
  a mano como bestias (`monstruos67.ts`: ahogado_campanero, marinero_percebe, sirena_hueca, sacerdote_marea,
  suplicante_animado, angel_sediento, guardian_halo, sediento): no pasan por Cuerpo y Equipo, así que no hay de dónde vestir
  al maniquí. Siguen con el sprite de siempre.
- La gente con `sprite` propio (dibujada con el cuerpo de otro) tampoco va.

## Lo flojo

- El maniquí es más largo de piernas y más chico de cabeza que el cuerpo del motor (la cabeza va a 1,25 en los héroes y 1,12 en
  los demás); las caras son lisas (ojos y barba, sin rasgos tallados).
- Arco y ballesta: el tiro de pistola, sin tensar la cuerda.
- Los oficios de la gente salen de clips que se parecen (rezar es `Idle_Rail_Call`, manos juntas; remover la olla es
  `Idle_Rail_Loop`; leer es sostener la linterna).
- Las mezclas entre clips (de quieto al golpe y de vuelta) interpolan rotaciones: en algún cuadro el arma barre ancho.
- Las faldas largas al caer quedan como un disco (la tela va pegada a los muslos con pesos fijos).
- Los esqueletos llevan costillas de anillo y la columna; de cerca se leen bien, a 1x poco.

## B2: diseño propio, volumen y luz (2 dic 2026)

- Los héroes van con `disenos_b.json` (su diseño de clase) en vez del equipo de salida (`DISENO=0` lo de antes).
- La ropa sobresale según el material (`VOL`), el sobretodo es un caparazón con piel (`sobreCuerpo`) y faldas partidas.
- La luz sale de un ShaderMaterial: rojo la principal con relleno de frente, verde la contraluz, azul el brillo del metal.
- `ZOOM_B=3` hornea de cerca (para videos, no para el juego). `?sinVolumen` en la página apaga el volumen.
