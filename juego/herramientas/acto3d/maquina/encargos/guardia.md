# Encargo: la caminada de guardia de los tres héroes, y repasar cómo se mueven

Lee primero y nada más: `/tmp/w/acto3d/encargos/comun.md`, en `notas/plan_3d.md` «Qué es AAA para Rick» y el punto «3A, 3A bis y 3B» entero (con su tabla de cómo camina cada uno y cómo se aprueba), y en `notas/acto1_3d_heroes.md` las secciones «El archivo de un héroe», «Los clips», «Cómo se mira y se prueba» y «Cómo andan y la tela viva». Es animación de personajes de un juego.

Rick: «los movimientos sean de cada héroe diferentes pero naturales», «no quiero que los personajes patinen, que si corren sean proporcional a sus zancadas», «quiero movimientos de ropa, movimientos acorde al personaje».

**Lo que tiene que quedar, para la arcanista, Rick el monje y Lavit:**
1. **La guardia.** Con un enemigo que ya los vio a menos de unas 14 casillas, cambian de cuerpo: más bajos, el peso repartido, las manos arriba (cada uno a su manera, con el arma que lleve: ahora llevan la de verdad, `armas3d.ts`), pasos más cortos, y **no le dan la espalda**: el torso y la cabeza siguen al más cercano mientras las piernas van para donde dice la palanca. De frente, de costado y para atrás con pasos de verdad para cada uno (al menos adelante, atrás y los dos costados, mezclados), con los pies clavados. Al terminar la pelea vuelven a lo suyo en medio segundo, con una salida (soltar el aire, bajar la vara, sacudir la mano).
   - Quieto en guardia no es una estatua: el peso pasa de un pie al otro, los hombros respiran más rápido, la mirada va del más cercano al que se mueve.
   - Corriendo a toda velocidad para irse sí da la espalda: nadie corre para atrás. Decide tú dónde está el corte y dilo.
   - No cambia la velocidad, ni el daño, ni a quién se le pega: es cómo se ve. Los golpes y los poderes salen igual de rápido y encajan desde la guardia sin saltos.
2. **La nota de los movimientos que ya están.** 28 de la arcanista, 49 del monje y 42 de Lavit. Mira la lámina de cada uno (`mira_ropa.py lamina`, pocas, chicas y juntas) y ponle una palabra: suyo, de cualquiera, o chimbo. Rehaz los chimbos que más se ven primero (parado, caminar, correr, frenar, darse vuelta, la cadena de golpes, recibir uno, abrir, recoger) hasta donde te alcance, y deja la tabla con lo que falta.
3. **Dos fallas anotadas**: la túnica del monje por delante va pegada al muslo, y en cinco de sus movimientos la faja le entra 1 a 4 cm en una pierna (`levantarse`, `campana_interior`, `loto_dorado`, `elegido`, `mil_palmas`).

Bandera `__sinGuardia`. Archivos tuyos: los `clips_*.py` de cada héroe que toques, `juego/src/mundo3d/guardia3d.ts` (nuevo), y ganchos de una línea en `cuerpo.ts` o `actores.ts`. No rehagas los pesos de la malla ni la ropa.

**Se aprueba** con los tres uno al lado del otro en guardia y andando alrededor de un enemigo (una lámina con ocho momentos por héroe): tapándoles la cara se sabe quién es quién. Con números: cuánto patina el pie apoyado por cuadro en cada dirección (la vara es la de «Cómo andan»), cuánto tarda en entrar y salir, y que ningún miembro se mete en el cuerpo ni el arma en el piso. Prueba `juego/herramientas/acto3d/guardia.cjs movil|pc` sobre la página armada.

Láminas en `/tmp/w/acto3d/guardia/`. Puerto 5320, página 4205 con tu propia carpeta de armado. Las notas, en `acto1_3d_heroes.md`, sección «La guardia».
