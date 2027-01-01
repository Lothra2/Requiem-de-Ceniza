# Encargo: se abren las Cavernas Inundadas

Lee primero y nada más: `/tmp/w/acto3d/encargos/comun.md`; en `notas/acto3_3d.md` «Las Cavernas Inundadas» entera, «Los cuerpos de la tanda 2» (Bocaferro) y «Se abre Yhuantl» (cómo se abrió la primera parte y su prueba, `yhuantl.cjs`).

El plano, la vestida y los cuerpos están hechos y aprobados. Falta que la gente entre. Es un trabajo de revisar y conectar, no de inventar.

1. **Los bots que se traban.** `inundadas_bot.cjs recorre` no llega a la alcoba de las gradas, y `entiende` se queda bajo el arco. Con la bandera del gris también fallan, y cuando se aprobó el gris pasaban enteros: algo de lo que entró después los frena (los cuerpos nuevos, más anchos que los prestados, son lo primero que miraría: `git log` desde `bc2b70ca`). Encuentra la causa y arréglala donde nace, no en el bot. Si a un bot lo frena, a una persona también.
2. **Jugarla de verdad**: los cuatro héroes de la gente (arcanista, monje, Lavit, cazadora) entran caminando desde la Selva, llegan a Bocaferro por cada una de las tres puertas, le ganan, sacan la campana y se la llevan a Ixel. La decisión de Ixel con sus dos finales, y que el agua del Muelle baje después como ya sabe. Quien ya tenía la misión aceptada la sigue sin empezar de nuevo.
3. **La dificultad** con `sim.mjs`: que apriete más que la Selva y que con el agua de su lado se note la diferencia. Hoy la ventaja de la baja es chica: pelear con el agua que le conviene a uno tiene que valer la pena de verdad (menos daño, pelea más corta), y pelear con la de él, costar. Los números de Bocaferro se pueden tocar en su guion, solo para la página en 3D.
4. **Abrirla**: fuera `gris`, la boca de la Selva se abre, su piedra, su mapa grande, minimapa, música y las voces en su sitio. La guía de la misión lleva hasta adentro.
5. **Sin internet**: `compartido.mjs` con lo nuevo, y cuánto suma.

**Se aprueba** con `yhuantl.cjs` ampliado con el caso `inundadas` en PC y en modo teléfono (entrar, mover el agua, ganarle, entregar, las dos decisiones, guardar y abrir ahí adentro), los bots enteros, `limites.cjs movil`, 150 acciones al azar por héroe en modo teléfono sin un error, y una partida de antes que tenía la misión a medias. Una sola lámina de seis momentos jugados, en `/tmp/w/acto3d/inundadas3/`. Puerto 5331, página armada 4213. Notas al día: «Las Cavernas Inundadas», con lo que se midió.
