# Plan: pulir el 3D del modo B de verdad, con revisiones, y el HUD

Para que lo ejecuten agentes sonnet, con revisores opus.

**Rick (13 dic): "arranca hasta el final, no esperes".** Donde dice **[Rick]** aprueba el coordinador con la revisión ciega. Rick ve todo junto al final, con láminas de antes y ahora por sujeto, y cada cambio queda con su bandera o su copia de atlas para volver atrás.

## Por qué hasta ahora quedó flojo

Pasó con la arcanista y se va a repetir si no cambia el método:

1. **No había una referencia aprobada antes de modelar.** Se modelaba de memoria y la referencia llegó tarde. Por eso hubo cuatro vueltas y el báculo de anoche salió contra la hoja.
2. **El mismo que modela se revisa a sí mismo.** El agente ve lo que quiere ver. Lo que encontré yo mirando las láminas (cara sin rasgos, pelo de casco, vara de escoba, espada parda) el agente lo había dado por bueno.
3. **Se revisaba en el laboratorio, no en el juego.** A escala real (unos 45 a 150 puntos de alto) cambia todo: lo que se lee en una lámina x6 desaparece jugando.
4. **No se probaba el equipo.** El diseño se veía bien con lo de salida y se rompía con lo que cae (espada parda, báculo agarrado del pie, escudo del diseño con una vara).
5. **No había una vara medible.** "Que se vea bien" no se puede revisar. Hace falta una lista concreta por sujeto.

El plan ataca esas cinco cosas.

## Las reglas del método (valen para todo el plan)

- **R0, referencia primero.** Ningún sujeto se modela sin su hoja de referencia aprobada por Rick: frente, perfil y espalda, en el estilo de la hoja de la arcanista, hecha con Higgsfield (Grok Imagine).
- **R1, ficha de lectura.** De cada hoja se escribe una ficha corta antes de modelar:
  - la silueta en una frase;
  - las proporciones (cabezas de alto, ancho de hombros, largo de la ropa);
  - la paleta (3 a 5 colores con su hex sacado de la hoja);
  - los **3 rasgos que tienen que leerse a escala de juego**;
  - el arma y cómo se agarra en quieto, caminando, atacando y lanzando.

  La ficha es lo que se revisa. Vive en `juego/herramientas/b3d/fichas/<id>.md`.
- **R2, revisión ciega.** Cada entrega la revisa un agente opus distinto. Recibe solo la hoja, la ficha y las láminas, nunca el informe del que modeló. Pone nota de 1 a 5 a cada punto de la ficha y a cuatro fijos: silueta, color, cara y manos, y arma. Pasa con 4 o más en todo. Si no pasa, vuelve al modelador con la lista. Como mucho 3 vueltas; a la tercera sube a Rick con lo que falta.
- **R3, revisión en el juego.** Después de pasar el laboratorio:
  - láminas en el juego a 720 y 1080, en 8 rumbos;
  - las acciones quieto, caminar, correr, atacar, lanzar, golpeado y morir;
  - sobre tres pisos: claro (dunas), oscuro (cripta) y uno de su acto;
  - y la prueba de lectura con 8 enemigos encima (t3400).
- **R4, revisión del equipo** (solo los héroes): la matriz de armas y armaduras de esa clase (la herramienta que está saliendo esta noche), con las armas vivas de cada elemento y los poderes de la clase (t223, t870, t975).
- **R5, regresión.** Cada entrega corre tsc, t500, t440, t450 y t223 de la clase. Además se comprueba que el diff del manifiesto toque solo ese sujeto.
- **R6, Rick aprueba en tandas.** Una lámina por sujeto, con la hoja al lado, antes y ahora, y un video corto en el juego. Nada se publica sin su visto.
- Todo cambio de código del juego lleva su bandera `__...Viejo`. Lo horneado deja copia de los atlas viejos.

## Fase 0: la foto de partida (1 agente sonnet, medio día)

- Una lámina por cada sujeto del B en el juego a escala real: 8 héroes con aspecto de él y de ella, y los monstruos y jefes del B (unos 50 cuerpos).
- Para cada uno, medidas que se puedan comparar después:
  - alto en puntos a 720;
  - contraste de la silueta contra tres pisos;
  - cuántos colores distintos se leen;
  - si la cara y el arma se distinguen (un revisor opus pone nota de 1 a 5).
- **Ranking de lo peor a lo mejor, pesado por cuánto se ve en pantalla.** El héroe pesa más que todo. Los monstruos del acto 1 pesan más que los del 7, porque todo jugador los ve.
- **[Rick]** mira el ranking y fija el orden.

## Fase 1: las 7 clases que faltan (lo que más se ve)

**Decisión de Rick (13 dic): "comenzar desde algo simple e ir incorporando su armadura. Así en todos".** El diseño base de cada clase en el B es el **novato** de su hoja: la identidad de la clase (colores, la cruz, la piel de lobo, la capucha) con ropa simple y el arma de salida, sin yelmos, placas ni grebas. La armadura se ve cuando se equipa lo que cae. La hoja completa queda como la vara del aspecto de la clase con su mejor equipo. Pendiente: que las piezas altas que caen para la clase se parezcan a la hoja.

Por clase, en este orden de trabajo:

1. **Hoja con Higgsfield.**
   - 2 o 3 imágenes por clase, con el mismo prompt base que la arcanista y el arte de la clase de la portada como guía de paleta.
   - Él y ella en la misma hoja, o dos hojas si no entran.
   - **[Rick]** aprueba la hoja.
2. Ficha de lectura (R1).
3. Modelado en `pintar_b.html` y `disenos_b.json`, solo la clave de esa clase, y horneado y empacado solo de esa clase.
4. R2, revisión ciega en el laboratorio.
5. R3 y R4, en el juego y con el equipo.
6. R5, regresión.
7. **[Rick]** en tandas de 2 o 3 clases.

Orden propuesto: templario y berserker (cuerpo a cuerpo, los que más se juegan), después nigromante, cazadora, monje, druida y alquimista. La arcanista se cierra hoy con la vara de la hoja.

Costo de Higgsfield: unas 25 imágenes.

## Fase 2: los monstruos que más se ven

- Los 12 primeros del ranking de la fase 0. Seguro entran zombi, esqueleto, los del acto 1 y los jefes de acto.
- El mismo ciclo, pero la hoja es de una vista de tres cuartos más una de perfil (los monstruos no necesitan espalda).
- La matriz de equipo no aplica. En cambio, la revisión en el juego incluye la pelea en grupo: que se distinga cada uno en un montón de 8, y que la muerte con intermedios se lea.
- Costo: unas 25 imágenes.

## Fase 3: el movimiento (lo que dijiste: "no siento salto, no se siente fluido")

Va en paralelo con las fases 1 y 2, otro agente, porque es otro problema: no es cómo se ve, es cómo se mueve.

- Medir por acción y por clase cuántos cuadros hay, si están los 16 rumbos de verdad (no 8 copiados), y si hay anticipación, golpe y recuperación.
- Revisar el congelado del golpe y el retroceso.
- Comparar cuadro a cuadro con videos de referencia de Diablo 2 que tú elijas. Yo no puedo ver Diablo 2 corriendo; tú me pasas los clips o capturas.
- Lo que no se puede medir en la nube: **la fluidez en tu PC**. Necesito tu "Enviar informe" jugando, si no esta parte va a ciegas.


## Fase 3b: poderes, auras y pasivas que se vean de otro nivel

Rick (13 dic): "en los poderes pasivos o auras también debería ser mejor cómo se ven". Lo mismo para todo lo que lanza el héroe.

- **Auditoría primero.** Láminas de cada aura, cada mejora, cada pasiva visible y cada poder de las 8 clases, en el juego (t760, t975, t970). Tienen que estar sobre el héroe B rehecho, de día y de noche, a 720 y a 1080.
- **Nota de 1 a 5 de un revisor ciego** en cuatro cosas:
  - que se lea qué es;
  - que tenga materia propia (no un aro genérico);
  - que no tape al héroe ni lave la pantalla;
  - que se sienta de un juego premium.
- **Ranking por uso.** Lo que se ve todo el tiempo va primero: las auras del templario, las mejoras, las formas, las invocaciones y el golpe básico con cada elemento.
- **Rehacer lo peor**, con referencias de Higgsfield cuando ayude: un cuadro de concepto por familia de efecto (aura sagrada, escarcha, sangre, hueso, naturaleza, rayo, fuego, veneno). Se pasa a pixel por código, en `render/presencias.ts`, `poderes_vivos.ts` y `tajos.ts`, siempre con su bandera.
- **Revisión.** Antes y ahora en cámara lenta y a velocidad real (t975), con el blanco medido (t996_blanco) y el costo por cuadro (t971). Pasan t223 y t760 de cada clase.

## Fase 4: el HUD con Higgsfield

Honesto: pegar una imagen de IA como HUD se ve mal. No calza con el pixel ni con la escala, se ve borrosa a 1080 y no se puede animar (vida que baja, grietas, la Marca que late). Lo que sí sirve:

1. **Concepto.** 3 a 4 imágenes de Higgsfield del HUD entero (las casas de los orbes, la gárgola, la doliente, la consola, la Marca), en el estilo del juego. **[Rick]** elige una dirección.
2. **Texturas de material.** Imágenes de piedra, hierro y latón gastados de donde se sacan las rampas de color y el patrón del tallado del `Taller` (`ui/forja_taller.ts`). Se sigue tallando por código, pero con la materia de una referencia de verdad.
3. **Retallado por código** (hecho el 13 dic 2026 en la rama `hud-concepto`: ver "HUD de la catedral" en CLAUDE.md) de lo que el concepto cambie, con el mismo método: ficha, revisión ciega, el juego a 720, 1080 y en el teléfono (t950, t953, t955) y el costo por cuadro (t956).
4. **[Rick]** aprueba.

Costo: unas 10 imágenes.

## Fase 5: cerrar

- El recorrido de las 97 zonas con el B (t1032) para ver que nada choque con los mundos.
- Resumen con láminas para Rick.

**Decisión de Rick (13 dic):** Higgsfield da la idea y nosotros la pixelamos por código. El concepto aprobado es la vara, igual que la hoja lo es para un héroe. El HUD se talla en pixel con el `Taller`, siguiendo esa imagen, y la revisión ciega compara lo tallado contra el concepto.

## Presupuesto de Higgsfield

- **Gastado:** 2,77 USD hasta el 12 dic, medido con `GET api.higgsfield.ai/models/usage`. Fueron 32 imágenes de Grok a 0,08 cada una y 1 de Recraft a 0,21.
- **Queda:** unos 11,90 USD, o sea unas 148 imágenes de Grok a 2k.
- **Precio:** sale de `POST api.higgsfield.ai/estimate/xai/grok-imagine-image-2.0` (0,08 USD).
- **Necesario:** el plan pide unas 60 imágenes, unos 4,80 USD. Alcanza con margen para reintentos.

## Cómo se reparte el trabajo

- **Ejecutores sonnet**, uno por sujeto a la vez. Cada uno en su worktree y su rama (`b3d-<id>`), con su servidor en su puerto, para que no se pisen.
- **Revisores opus**, uno nuevo por revisión, sin el contexto del ejecutor.
- **Yo coordino.** Paso las hojas a Rick, armo cada encargo con su ficha, junto las ramas que pasan en `movimiento` y publico.
- No más de 3 ejecutores a la vez: la nube se carga y los horneados se vuelven lentos.

## Riesgos

- **Una hoja de IA no siempre es consistente entre vistas.** Se arregla en la ficha: manda el frente y la ficha dice qué tomar de cada vista.
- **Sonnet modela peor que opus en lo fino** (cara, manos). Por eso la revisión ciega. Si un sujeto se traba 3 vueltas, lo toma un opus.
- **La nube no tiene tarjeta gráfica.** La luz avanzada y la fluidez solo se ven de verdad en tu PC.
- **Tiempo.** Un héroe bien hecho son unas 4 a 6 horas de agente con las revisiones. Las 7 clases son un par de días de trabajo de agentes, no una noche.
