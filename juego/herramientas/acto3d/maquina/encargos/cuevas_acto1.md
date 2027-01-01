# Encargo: las tres cuevas del acto 1, a la altura del Nido (`a1_pastor`, `a1_guarida1`, `a1_guarida`)

Lee primero y nada más: `/tmp/w/acto3d/encargos/comun.md` y `ojos.md`; en `notas/plan_3d.md` «Qué es AAA para Rick»; en `notas/paridad_ojos.md` lo del motor, «La cueva del Pastor» y «Las Madrigueras y la Guarida»; en `notas/acto1_3d_mapas.md` cómo se dibuja un plano; en `notas/acto3_3d.md` «El Nido de la Araña» (las telas, la luz pintada). Los planos están en `mapas/cuevas.ts`, lo que hace algo en `guion_cueva*.ts` y lo del motor ya está puesto (la roca donde había nada negra, charcas con fondo, el filo de los enemigos, la tierra sin sellos, las copias que no se repiten): mira cómo quedaron antes de tocar.

Alguien que no sabe nada les puso **5 de 10 y 5 de ganas**: «otra cueva de arañas, y seguiría de largo». Son de las primeras mazmorras del juego: ahí se pierde al que llega. La misma persona le puso 8 de ganas al Nido del acto 3, que es lo mismo bien hecho. La meta es **7,5 y 7,5 las tres**.

**Lo que hace pensar, una por cueva** (es la semilla, mejórala y dila en una frase; los textos, misiones, salidas y entradas que ya tienen no se tocan, y lo que agregues va en español y en inglés):
- **El Pastor** perdió su rebaño y lo siguió buscando adentro. Los cencerros suenan en lo oscuro, y solo los suyos son de verdad. El que sigue el sonido correcto encuentra lo que él no encontró.
- **Las Madrigueras** son una despensa. Todo lo que cuelga está ordenado, del más viejo al más fresco: caminar hacia adentro es ir hacia ayer. El último todavía tibio es del pueblo, y uno lo saludó en Santa Oria.
- **La Guarida de la Madre**: es una casa. Hay cunas. Ella no guarda comida, guarda hijos, y la sala lo dice antes de que ella aparezca: por eso pelea así.

**Lo que se ve**
1. **Tres cuevas y no una.** Hoy comparten los conos de ladrillo, el par con capullos y el costillar blanco. Cada una con su roca, su forma y su luz: la del Pastor, seca y angosta, de cera y lana; las Madrigueras, mojadas, de techo bajo y agua que refleja los hongos; la Guarida, alta, blanca de seda, con la luna que entra por un solo hoyo.
2. **La seda del Nido** (`nido_talla.ts`, `seda_glsl.ts`, `nido_hebra.ts`): sube por las paredes, tapa bocas, cuelga, cede. Nada de rayitas en el piso. Cuenta texturas: no suma ninguna.
3. **Relieve.** Se baja, se sube, se cruza por encima de lo que se vio abajo. Un abismo muestra algo en el fondo.
4. **Una cosa memorable por cueva**, grande, hecha con `esculpe3d.ts`, y piso tranquilo alrededor. Lo demás la apoya.
5. Los costillares, los conos y los garabatos de huesos se rehacen o se van.
6. **La luz guía**: desde cada sitio se ve a dónde ir, sin flechas.

**No se toca**: la pelea de la Madre (`guion` de su sala), los números de los enemigos ni los ids. Si mueves un cuerpo o una salida, corre los bots de siempre.
**Se aprueba** con cinco tomas de cada una con `lugares.cjs` (limpias, para dárselas a alguien que no sabe nada), `limites.cjs movil 1`, el coste en el teléfono igual o menor al de ahora, y las tres jugadas de punta a punta por el bot del acto 1 (`acto1_bot.cjs` o el que use la casa: búscalo). Bandera `__cuevasViejas`. Puerto 5347, láminas en `/tmp/w/acto3d/cuevas1/`. Notas: sus filas en `notas/paridad_ojos.md` y una sección en `notas/acto1_3d.md`.
