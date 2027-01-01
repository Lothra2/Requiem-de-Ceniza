# Encargo: el Páramo y el Camposanto, compuestos (`a1_paramo`, `a1_cementerio`) y tres arreglos del Bosque (`a1_bosque`)

Lee primero y nada más: `/tmp/w/acto3d/encargos/comun.md` y `ojos.md`; en `notas/plan_3d.md` «Qué es AAA para Rick»; en `notas/paridad_ojos.md` «Lo del motor», «Para todas», «El Páramo», «El Bosque» y «El Camposanto»; en `notas/acto1_3d_mapas.md` cómo se dibuja un plano. Los planos: `mapas/paramo.ts`, `mapas/camposanto.ts`, `mapas/bosque.ts`. Lo del motor ya está puesto y no se vuelve a tocar: el pasto en campos y con poco contraste, la luz del héroe que ya no lava el piso, el filo suave de los enemigos, las lápidas vencidas, las copias que no se repiten, los bordes que caen al valle con niebla, las orillas de barro, el molino viejo. Mira cómo quedó antes de empezar.

Alguien que no sabe nada le puso **6 al Páramo y 5 al Camposanto**, y al claro con la ermita del Bosque 8. Dijo por qué, y es una sola cosa: «todo está repartido parejo, como si alguien lo hubiera tirado desde arriba. No hay a dónde mirar». **La meta es 7,5 de visual y 7,5 de ganas en las dos.** El Páramo es lo primero que ve el que paga.

**Componer** (esto es casi todo el encargo)
1. **Una cosa grande por pantalla, tres que la apoyan, piso tranquilo alrededor.** Recorre el plano lugar por lugar: lo chiquito que no cuenta nada se va (calcula que sobra cuatro de cada diez) y lo que queda se junta en escenas con sentido: la carreta con su muerto, su perro y su farol, no los cuatro regados.
2. **Caminos que llevan.** Uno principal que se lee desde la entrada hasta el final, hundido, con huellas de rueda, charcos adentro y cercas o muros bajos que lo acompañan, y desvíos angostos que prometen algo (una luz lejos, algo colgado). Nunca empieza ni termina de golpe.
3. **Algo lejos.** Desde las lomas se ve lo que viene: la torre de la abadía, las luces de Santa Oria, el cerro del Camposanto, recortados en la niebla del valle. Uno camina hacia lo que vio.
4. **Relieve**: lomas que tapan y destapan, una zanja que se cruza por un tablón, una terraza desde donde se ve abajo.
5. **La luz con motivo** guía: cada sitio bueno tiene la suya, y entre sitio y sitio hay oscuro de verdad.
6. Nada de pelea donde se entra a cada lugar: primero se mira, después viene.

**Lo que se talla de nuevo** (`esculpe3d.ts` o el Cantero, con el acabado de la ermita): en el Camposanto, **el mausoleo** en el medio de todo, grande, con puerta entornada, y las calles de tumbas que salen de él como rayos torcidos; en el Páramo, lo que haga falta para que la entrada sea una portada (propuesta: el árbol de los ahorcados contra el cielo claro, con el camino que pasa por debajo). El enemigo blanco de El Costado («una bola de pedazos quemada de luz») y los muros con la misma piedra que el piso, arreglados.

**Lo que hace pensar, una ley por tierra** (es la semilla: mejórala, dila en una frase y cruza que no choque con `notas/cine_historia.md` «Historia y canon». Las misiones, los textos y los secretos que ya tienen no se tocan, se suman)
- **El Páramo no está abandonado: lo dejaron servido.** En cada casa, en la feria, en la caravana, hay un puesto de más: un plato, una cama tendida, una silla. El que los cuenta se da cuenta de para quién son.
- **El Camposanto: a los muertos de Santa Oria los entierran con una cuerda en la mano**, y arriba una campanilla, por si acaso. Cuando no hay viento y suena una, alguien se arrepintió allá abajo. O quiere que vayas. Se aprende a distinguir, sin que nadie lo explique.

**El Bosque**: solo el portal que parece estampita (que alumbre el piso y tenga hondura), la carbonera lisa, y el cuadrado de puntitos al lado del perro en El Sendero que no Sale.

**No se toca**: ids de zona, nombres de entradas, misiones, números de enemigos, la posición de lo que ya es un secreto (`mundo/piedra.ts`) ni nada de la Catedral. Si mueves algo que una misión usa, corre su bot.
**Se aprueba** con cinco tomas limpias de cada una (`/tmp/w/acto3d/mio/lugares.cjs <carpeta> <zona> 5`, con `SOLO=` para unas), que las mira alguien que no sabe nada; `limites.cjs movil 1`; el coste en el teléfono igual o menor al de ahora; y el bot del acto 1 de punta a punta por las dos tierras. Bandera `__campoViejo`. Puerto 5348, láminas en `/tmp/w/acto3d/campo1/`. Notas: sus filas en `notas/paridad_ojos.md` y una sección corta en `notas/acto1_3d.md`.
