# Encargo: las cosas, segunda pasada: que pesen y que tengan años

Lee primero y nada más: `/tmp/w/acto3d/encargos/comun.md`, en `notas/plan_3d.md` «Qué es AAA para Rick», y en `notas/acto1_3d.md` la sección «Las cosas son cosas». Mira una vez `/tmp/w/acto3d/cosas/2_bolsa.png` (antes y ahora en el teléfono) y `/tmp/w/acto3d/cosas/1_familias.png`.

**Lo que está bien y no se toca**: la cosa de la bolsa es la misma que lleva puesta, las formas, cómo se arma y se guarda la foto, los dos por cuadro, `fotoCosa` y `giraCosa`.

**Lo que no llega** (revisión del coordinador): al lado del dibujo de antes, lo nuevo parece de juguete. El cuero, el acero y el oro son lisos, los colores son de plástico (botas amarillas, guantes turquesa, petos verde limpio), la luz es pareja, y la rareza es un halo de neón alrededor de la silueta. El juego es gótico: todo fue usado por alguien que se murió.

1. **Materia, por material** (`cosas3d_luz.ts`): acero con rayas, golpes y bordes gastados que brillan, hondo con hollín y un poco de óxido. Hierro más negro y picado. Cuero con su grano, arrugas donde se dobla, costuras y el borde raspado más claro. Tela con trama, pliegues y el ruedo sucio. Oro viejo: casi pardo en lo hondo, vivo solo en el filo. Hueso con grietas. Madera con veta. Terciopelo que se aclara al sesgo. Calculado por punto en el espacio de la cosa (con ruido en tres caras y la curvatura o la sombra de lo hondo), no con dibujos nuevos. A su tamaño en la bolsa se tiene que notar: detalle grueso primero, el fino solo en la ficha.
2. **Los colores, envejecidos, y los mismos en el cuerpo**: turquesa a cardenillo, amarillo a oro viejo, verde limpio a bronce oxidado, rojo a sangre seca, blanco a hueso o lino sucio. Una sola función, para la foto y para la ropa que lleva el héroe en el mundo (`colorDe` en `ropa3d.ts`), así siguen siendo la misma cosa. Cada uno se sigue reconociendo, y **el héroe no se oscurece**: se mide su claridad media antes y después en el Páramo de noche y en las Dunas, y no baja.
3. **La luz**: una vela de un lado, que se cae rápido, sombra de verdad y un filo frío del otro. Más contraste entre lo que mira a la vela y lo que no, sin llegar a negro.
4. **La rareza sin halo**: nada alrededor de la silueta. La cosa deja su luz sobre lo que tiene debajo (una mancha suave en el cuero, del color de siempre, más viva cuanto más rara), y lo legendario además arde por dentro: vetas, engastes, el filo. Que se distinga de un vistazo azul, amarillo, verde y oro en la bolsa llena. `fotoCosa` entrega esa luz aparte, como hace con la sombra, para que la mesa del inventario nuevo la ponga sobre el cuero.
5. Lo que más se mira: las armas legendarias, los petos y los yelmos. Ahí, el doble de cariño.

Bandera `__cosasNuevas1` vuelve a la primera pasada, y `__cosasViejas` sigue volviendo a los dibujos.

**Se aprueba** con la misma lámina de la bolsa en PC y en iPhone, en tres: el dibujo de antes, la primera pasada y esta. Si alguien prefiere el dibujo de antes, no está. Otra con seis héroes vestidos en el mundo, antes y después, con sus números de claridad. Y el costo por foto, que no suba más de un tercio. `cosas.cjs movil|pc` tiene que seguir en TODO BIEN.

Láminas en `/tmp/w/acto3d/cosas2/`. Puerto 5319, página 4204 con tu propia carpeta de armado. Suma lo que cambió a la sección de las notas.
