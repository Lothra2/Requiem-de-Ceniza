# Encargo: el agua viva (el motor del acto 3, y después de los siete)

Lee primero y nada más: `/tmp/w/acto3d/encargos/comun.md`, en `notas/plan_3d.md` «Qué es AAA para Rick» (con su tabla de las doce técnicas) y «Cómo tiene que verse» de la Ronda 1, y `notas/acto3_3d.md` entero (es corto). Rick lo ha pedido con estas palabras: «un agua increíblemente realista», «agua más natural», «el juego debe ser mejor a Diablo 2 por mucho».

**Lo que hay**: `AguaClara` en `guion_oasis.ts:60` (el ojo de agua del Oasis, con ondas), el agua del Pozo, los charcos del Páramo (busca `ondas` en `terreno.ts` y `materia.ts`), y `nivel_agua.ts` (`Crecida`: sube y baja sin encerrar a nadie). El Muelle en gris (`a3_muelle`, detrás de `window.__acto3`) usa `AguaClara` teñida: es tu campo de pruebas, con sus tres alturas (`__rio = 'alto' | 'medio' | 'bajo'`).

## Lo que tiene que quedar: `juego/src/mundo3d/agua3d.ts` (nuevo), una sola agua para todo el juego
1. **El río**: corriente que se ve y se cree. Mapa de flujo calculado del plano (orillas, pilotes, piedras, barcos: el agua los rodea, se frena delante, se arremolina detrás y deja su estela de espuma). Normales que viajan con la corriente sin que se note la repetición. La corriente empuja un poco al que se mete.
2. **Lo hondo**: color por profundidad de verdad (absorción por metros, con el barro del río: verde negro y té), el fondo que se ve en lo bajo y se pierde, luz que baila en el fondo (cáusticas) solo donde llega la luz, y orilla mojada que se seca cuando el agua baja (la marca queda en la madera y en el barro).
3. **La superficie**: refleja lo que hay encima (cielo entre las copas, faroles, el casco, el fuego de los poderes) sin que cueste otra pasada entera del mundo: decide tú cómo (reflejo en pantalla, sondas, las luces a mano) y mídelo. Brillo de sol y de luna en puntos vivos, no una mancha blanca.
4. **Responde**: ondas de verdad donde pisa el héroe, cada enemigo, Thor, lo que cae, la lluvia, un golpe o un poder (una simulación de ondas en una grilla alrededor del héroe, con rebote en orillas y pilotes). Con el fuego sale vapor, con el frío se hace una costra que se quiebra, el rayo corre por encima. La sangre se va con la corriente en hilos.
5. **Quien se mete**: se ve mojado hasta donde le llegó y gotea un rato (ya existe algo de mojado en `materia.ts`: súmale, no lo dupliques), avanza más lento según la hondura, y su mitad de abajo se ve a través del agua, torcida y teñida.
6. **Sube y baja en vivo**: un nivel (`agua.y`) que cambia sin saltos y al que otros escuchan. Al bajar deja charcos, brillo y espuma; al subir, primero llegan los hilos por lo más bajo.
7. **Suena** según qué tan cerca y qué tan rápida va (mira qué grabaciones de agua trae ya el juego; nada pagado ni nuevo sin decirlo).

**Barato desde el primer día**: en el teléfono el agua a pantalla entera no puede costar más de 2 ms de la tarjeta en un iPhone de verdad (no tienes uno: cuenta lecturas de textura y operaciones por punto, compáralo con lo del Oasis, que ya corre, y pásale `juego/herramientas/acto3d/limites.cjs movil 2`). En PC con potencia, que se luzca.
**El acabado es de pixel**: puntos enteros, el mismo tamaño que el resto, sin ruido que titile al caminar. Míralo quieto y en movimiento.

**Y se lleva a lo que ya está** (es la regla de la paridad): al Oasis, al Pozo de los Nombres, a los Nombres Borrados, a los charcos del Páramo y a donde haya agua en los actos 1 y 2, con sus colores, sin cambiar por dónde se pisa. Si en alguna queda peor que la de hoy, se queda la de hoy y lo dices. Bandera `__aguaVieja`.

**Se aprueba** con: el Muelle en sus tres alturas y subiendo con el héroe adentro, el río contra los pilotes de cerca, una bola de fuego y un rayo sobre el agua, lluvia encima, y el Oasis y el Páramo antes y después. En PC y en iPhone. Láminas en `/tmp/w/acto3d/agua/`. Prueba `juego/herramientas/acto3d/agua.cjs movil|pc`: nadie queda encerrado al subir, sin errores, y cuánto cuesta por cuadro contra la de antes. Puerto de laboratorio 5321, página 4206 con tu propia carpeta de armado. Notas: sección «El agua viva» en `notas/acto3_3d.md`, con cómo se le pone agua a una tierra nueva en cinco renglones.
