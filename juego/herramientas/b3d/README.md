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

La carrera de 48 de los héroes (el cuarto y los tres cuartos del paso, `correr@<k>a` y `@<k>b`) va aparte, con la receta de correr
ya horneada: `CORRER48=1 NODE_PATH=$(npm root -g) HILOS=3 node juego/herramientas/b3d/hornear_b.cjs berserker,templario,...` y después
empacar. `empacar_b.py` copia three.js a `mov/b3d/lib3/` (no a node_modules, que git ignora) y apunta ahí el importmap de la página.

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

## Monstruos con diseño propio (18 dic 2026)

Zombi, bandido, guardia corrompido, penitente y desollado llevan `mon1` en su diseño (`mon1B` y `mon1Mat` de pintar_b.html) y el
murciélago gigante sale de `murcielagoB` (bestias.ts, sin registrar). Los diseños de antes en `disenos_viejos_b.json`; `BANDERAS=__<id>Viejo`
al hornear los vuelve a sacar idénticos. Fichas en `fichas/<id>.md`. Ver CLAUDE.md, "Monstruos del acto 1 en el B, primera tanda".

Tanda 2 (18 dic 2026): sin rostro, sacerdote caído y necrófago llevan `mon2` (`mon2B` y `mon2Mat`); el lobo sombrío, la gárgola y el
cangrejo de cripta salen de `loboB`, `gargolaB` y `cangrejoB` (bestias.ts, sin registrar, `bestiaB2Armado`) con luz fija (`LUZ_B2` en
hornear_bestias.cjs). `BANDERAS=__<id>Viejo` los vuelve a sacar idénticos. Ver CLAUDE.md, "Monstruos del acto 1 en el B, segunda tanda".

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

## Las bestias (2 dic 2026)

Thor (thor_0 a thor_5), lobo sombrío, lobo del druida, oso pardo, perro del infierno, jabalí demonio, araña de cueva, araña
reina, escorpión, cangrejo de cripta, cangrejo relicario, gusano de arena, murciélago, dragón de hueso, mano dorada y gólem.

- **El esqueleto y el movimiento son los de cada bestia del motor** (`catalogo/bestias.ts`, `thor.ts`, `monstruos67.ts`): ya
  tienen su armazón por tipo (cuadrúpedo con IK de patas, marcha en diagonal y galope, arañas con dos grupos de patas que
  alternan, escorpión, cangrejos de lado, gusano que ondula, alas que baten, gólem de rocas) y su animación hecha a mano con
  claves (mordida con salto, embestida, zarpazo del oso alzado, aullido, caídas de costado). `bestias_datos.mts` llama al
  `armar` de cada acción cuadro a cuadro (los mismos `f` que hornear.mts: andar al doble de cuadros, morir con 22) en el rumbo
  'se' y guarda las piezas 3D (masas, elipsoides, conos, poliedros) en `/tmp/requiem-pruebas/b/bestias_piezas/<id>.json`.
  Los demás rumbos son la misma figura girada (se comprobó que coincide salvo motas sembradas por posición).
- **pintar_bestias.html** vuelve malla cada masa (superficie de red sobre la distancia con signo del motor, con su unión suave,
  el material del componente más cercano, el grano del material y su relieve en la normal), lo restado (la garganta del
  gusano; el piso bajo el gusano y la mano va por un plano de corte) y lo demás como mallas exactas, y la pinta con la cámara,
  las tres pasadas y `componer` de pintar_b.html (copiados, sin espejo: la figura ya viene en el marco del motor). Lo que
  brilla va a media rampa (los ojos arriba). Sangre del B: chorro al recibir el golpe, heridas que se abren y charco al
  morir; icor verde en arañas y escorpión, negro en cangrejos y gusano; astillas en el dragón (hueso), el gólem (roca) y la
  mano (oro). `hoja` es del cuerpo a la boca o la garra de adelante (el aguijón del escorpión: lo más alto).
- `zb`: la zancada que el juego ya usaba para cada una (zancada_monstruos.json; Thor, 0,55 de la del humanoide); el cangrejo
  relicario, el gusano y la mano no traen (el juego sigue con su cuenta de siempre).

```
NODE_PATH=$(npm root -g) HILOS=4 node juego/herramientas/b3d/hornear_bestias.cjs todo     # unos 40 min (saca las piezas primero)
python3 juego/herramientas/b3d/lamina_bestias.py acciones <id> <dir> <salida.png> [esc] [acc,...]
python3 juego/herramientas/b3d/lamina_bestias.py rumbos <id> <acc> <cuadro> <salida.png> [esc]
python3 juego/herramientas/b3d/lamina_bestias.py todos <acc> <dir> <cuadro> <salida.png> [esc] [ids]
```

La gárgola va fuera de `todo`: la hornea hornear_b.cjs con el maniquí. Su versión de bestia se pide por nombre a otra carpeta.

### Bestias, segunda vuelta (2 dic 2026)

- El grano y el relieve del material van en cada punto, en los sombreadores (MAT_ID y MAT_LUZ de pintar_bestias.html): el fbm
  del motor a la escala de cada material entra al tono y `relieveDe` (copiado de render.ts) tuerce la normal. Pesan 2,6 y 2,2
  (`GRANO_PX`, `GRANO=` y `RELIEVE=` para probar); el metal lleva menos.
- El metal en la clave baja del motor (tope 0,56 y poca contraluz fría). El brillo de cada material (quitina, cuerno, garra)
  se suma a la luz como en el motor.
- Lo que emite va a 0,8 de su rampa. El resplandor de cada cuadro (`res` en las piezas: la boca del perro, el veneno de la
  reina, el núcleo del dragón, el escudo de Thor) tiñe y aclara lo que tiene cerca, con su propia pasada.
- El chorro sale de arriba del cuerpo, en un reguero de gotas de 2 a 3 puntos. Las astillas de oro de la mano son más grandes y brillan.
- Exposición por bestia: la luz media del reposo igual a la del sprite de siempre (`lum_viejo.py` → `lum_viejo.json`,
  `meta.expo`; `EXPO=1` la apaga).
- Lámina de tres filas (el de siempre, el B de antes y el de ahora): `CUADROS_ANTES=<carpeta> lamina_bestias.py compara`.

### Jefes, alados y bestias, cuarta vuelta (2 dic 2026)

- **La clave dura** (`pd.duro`, `pd.piv`): la luz se abre alrededor de un punto (la mediana de la luz del cuerpo en los jefes,
  0,5 o `piv` en las bestias) antes de pasar a la rampa; el grano del tono no se agranda. Se calibra con la luz media y el
  contraste (p90 - p10) del reposo del sprite de siempre (`lum_viejo.py` escribe `lum_viejo.json` y `con_viejo.json`, ahora
  también de los jefes). Bestias: `meta.expo` y `meta.duro` (`DURO=0` lo apaga, `DURO=<n>` lo fija). Jefes y alados (`CALIBRAR`
  en hornear_b.cjs): `meta.luz` (`LUZ_JEFE=0` lo apaga, con `ACCS` reusa la calibración del meta salvo `RECALIBRAR=1`). Con la
  clave dura la oclusión honda baja dos tonos (las juntas entre las rocas del gólem).
- **El metal con su tope por bestia** (`META_EXTRA` en hornear_bestias.cjs: la mano de oro con `metalTope` 0,82; el gólem con
  `piv` 0,68): ninguna queda en el borde de la exposición.
- **Las alas que acompañan** (`alas.sigue` en disenos_b.json, 0 a 1): en atacar, lanzar, especial y herido el ala sigue solo
  esa parte del giro del cuerpo desde el primer cuadro (el reposo), contra el mundo y alrededor de su raíz entre los omóplatos.
  El señor demonio 0,35, el demonio alado 0,35, Ozmaren 0,4. Lanzar, especial, herido y morir salen del reposo de las alas.
- **Ozmaren abierto**: cuatro costillas por lado, gruesas, de hueso con luz y el canto al rojo, contra el hueco oscuro; el
  corazón de lóbulos que reciben la luz y una sola brasa. `__ozCostillasE6` en la página vuelve a lo de antes.

## Hornear lo que faltaba (5 dic 2026)

- **La carrera de todos los humanoides que corren**: `CORRER_TODOS=1 ACCS=correr FORZAR=1 NODE_PATH=$(npm root -g) HILOS=3 node
  hornear_b.cjs <ids>` agrega `correr` (los mismos 16 rumbos del andar, 32 cuadros por ciclo) con la carrera de `CORRER_ENEMIGO`
  (pesados: trote con el andar cargado; ligeros: esprint; soldados: trote; túnica: trote con el andar formal; lo que flota: su andar
  echado adelante). Sin `CORRER_TODOS` nada cambia. La gárgola (bestia) y lo que se desliza (Aun-Saar, la Campana, la Madre, la sirena)
  no van.
- **Patas parejas** (`patasParejas` en hornear_bestias.cjs, escorpión y cangrejo relicario; `PATAS_B10=1` lo de antes): las puntas
  apoyadas van derechas hacia atrás al paso común y el meta lleva `pies.caminar` para que el juego las clave.
- **Ozmaren con las manos a la rodilla** (`BRAZO_LARGO` y `estFn` de jefe_ozmaren; `OZ_MANOS_B10=1` lo de antes). `MEDIR_MANOS=1`
  imprime a qué altura quedan las muñecas (contra rodilla y cadera).
