# Encargo: El Manglar Negro (`a3_pantano`), el plano en gris

Lee primero y nada más: `/tmp/w/acto3d/encargos/comun.md`; en `notas/plan_3d.md` «Qué es AAA para Rick», «Cómo tiene que verse» y la fila del Manglar en la Ronda 1; en `notas/acto3_3d.md` «La Selva» hasta «Lo medido» (el molde) y «El agua viva»; en `notas/acto1_3d_mapas.md` cómo se dibuja un plano. Definición en `juego/src/mundo/actos.ts` (`a3_pantano`, y su misión `m3_bruja`), la bitácora de Ama ahí mismo (`:653`), y lo del juego de pixel en `zona.ts:1470`: ids, salidas, entradas y textos no se tocan.

**La idea: te llaman por tu nombre.** Desde donde no hay nadie. El nombre de verdad, el que le pusiste a tu héroe, escrito en el aire de ese lado y dicho bajito. La tormenta está encima, el agua es negra y se mueve sola, y la niebla se cierra detrás.

**Lo que hace pensar, que es la tierra entera** (es la semilla, mejórala):
- **La voz miente, y se la puede agarrar.** Donde ella está, **las ranas se callan y las luciérnagas se apagan**. El que se da cuenta deja de mirar el cartel y escucha lo que falta: así se sabe por dónde anda, y por dónde no hay que ir. Nadie lo explica. La primera vez se ve clarísimo, en un claro lleno de ranas.
- **Seguirla te hunde.** El camino hacia la voz parece bueno y termina en barro que te traga hasta la rodilla, con los suyos esperando. Alejarse de la voz lleva por raíces feas que sí sostienen.
- **Usa voces que ya oíste**: la de Ysolde, la de Oyá, la de Auren, la de quien te haya dolido. Cada una se equivoca en algo que solo nota quien prestó atención (Ysolde nunca te dice por tu nombre, por ejemplo: busca en sus diálogos de verdad lo que cada uno nunca diría). El que lo nota, gana un camino.
- **Los que contestaron** siguen ahí: gente sentada en las raíces, mirando el agua, con la boca llena de barro. Tres son marineros de Oyá.
- **El barco de Ama**, varado entre las raíces desde hace años: se sube, se recorre, y su campana todavía suena. Desde arriba se ve, entre la niebla, la punta de la Ciudad Hundida.
- **La que Llama**: al final es una sala abierta de agua negra. Te habla desde cuatro sitios a la vez. Tres son suyos y solo una es ella: la que no tiene ranas cerca, la que no se refleja. Al acertarle se queda sin voz un rato, y sin voz no llama a los del agua. La lógica del jefe (`bruja` con nombre propio) se queda: lo nuevo es el guion de la sala.

**El mapa**: no más chico que la Selva. Raíces altas como arcos, pasarelas rotas, islas, tres pueblitos de palos abandonados. El agua sube y baja con los tambores (ya late en el Muelle) y cambia qué raíz se pisa. Dos bocas al fondo: el Templo y la Ciudad Hundida, que se ven desde lejos y no se confunden. Atajos de un lado, cinco o seis rincones que premian al que mira y dos secretos (van solo en el código, con «no contárselo a Rick»). Lugares con nombre en español e inglés.
**Conexión**: la niebla y la voz se cruzan con «el que te estudia» (`juego/estudia3d`, que acá aprende de ella). La bitácora de Ama se encuentra a pedazos en su barco.

**La ficha**, antes de dibujar: qué decide el que juega, qué le cuesta y por qué volvería.

**Lo que entregas**: `mapas/a3_pantano.ts`, `guion_manglar.ts` (la voz, el silencio de las ranas, la niebla, el barro que traga, la sala de ella), las medidas en su archivo, en gris y detrás de `__acto3`, con cuerpos prestados. El nombre en el aire con las letras de la casa (`texto_gotico`), nunca como un cartel de interfaz. Cuida que la niebla no tape al héroe ni un aviso de ataque.
Un bot que lo cruza creyéndole a la voz y otro que escucha a las ranas: nadie encerrado, todo se alcanza, cuánto tarda y cuánto sangra cada uno. Lámina del plano con sus nombres y otra con seis momentos, en `/tmp/w/acto3d/manglar/`. Puerto 5333. Notas: «El Manglar» en `notas/acto3_3d.md`, con lo que le toca al que lo vista.
