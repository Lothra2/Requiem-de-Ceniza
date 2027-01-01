# Encargo: se abre el Manglar Negro

Lee primero y nada más: `/tmp/w/acto3d/encargos/comun.md`; en `notas/acto3_3d.md` «El Manglar Negro» entera, de «El Nido de la Araña» o «Las Cavernas Inundadas» solo cómo se abrieron, y «Se abre Yhuantl». La prueba que se amplía es `yhuantl.cjs` (ya tiene `inundadas`, `ixel` y quizás `nido`: copia esa manera).

El plano, la vestida y los cuerpos están hechos y aprobados. Falta que la gente entre. Es un trabajo de revisar y conectar, no de inventar.

1. **Jugarlo de verdad**: los cinco héroes (arcanista, monje, Lavit, cazadora y templario, que ya se elige) entran caminando desde la calzada de la Selva, aprenden la regla en el Claro de las Ranas, llegan al Espejo Negro y le ganan. Con los bots del gris enteros, el que entiende y el que no. Mide siempre con `&acto=3` (sin eso el banco pone la gente del acto 1 y los números no sirven).
2. **La misión `m3_bruja`** la da Oyá y abre lo que sigue: pedirla, ganarle a La que Llama, volver, entregar, y que se abran `m3_escalones` y `m3_idolo` (Jorun) diciendo la verdad: hasta que estén el Templo y la Ciudad, sus bocas están cerradas por su propia razón y el rastreador lo dice sin romper el encanto. Quien ya tenía la misión aceptada la sigue sin empezar de nuevo.
3. **El nombre del héroe**: lo escribe cada quien. Prueba uno de dos letras, uno de dieciséis, uno con acentos y eñe, y uno con espacios. En español e inglés.
4. **La dificultad** con `sim.mjs`: pociones cada cien bajas y vida mínima de los cinco héroes contra la Selva y las Inundadas. Que sea la que más aprieta de las cuatro tierras abiertas, por poco, y que nadie gaste el doble que los otros (`CLASE_EN` en `nivel3d.ts`). El que juega sin sonido gana igual: un bot que solo mira las luciérnagas lo demuestra.
5. **Abrirlo**: fuera `gris`, la calzada se abre (el río negro baja: que se vea por qué), su piedra de viaje, su mapa grande y minimapa, su cama de sonido, las voces, y la guía de la misión que lleva hasta adentro.
6. **Ella no se refleja en ninguna parte** (`sinReflejo` en `luz.ts`, lo mueve el guion): confírmalo en la primera lección, en un relámpago y en la sala, y que al salir de la tierra se apague.
7. **Sin internet**: `compartido.mjs` con lo nuevo, y cuánto suma.

**Se aprueba** con `yhuantl.cjs` y el caso `manglar` en PC y en modo teléfono (entrar, la primera lección, contestarle mal y bien, ganarle, entregar, guardar y abrir ahí adentro), los bots con los cinco, `claridad.cjs` con los cinco (el piso cambió el 2 de enero: ahora hay charcas negras, «La turba viva» en las notas), `limites.cjs movil` con esa tierra, 100 acciones al azar por héroe en modo teléfono sin un error, y una partida de antes con la misión a medias. Una sola lámina de seis momentos jugados, en `/tmp/w/acto3d/manglar3/`. Puerto 5333, página armada 4215. Notas al día: «El Manglar Negro», con lo que se midió.
