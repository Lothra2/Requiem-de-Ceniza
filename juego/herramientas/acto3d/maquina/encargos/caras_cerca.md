# Encargo: las caras de la gente, de cerca

Lee primero y nada más: `/tmp/w/acto3d/encargos/comun.md`; en `notas/plan_3d.md` «Qué es AAA para Rick»; en `notas/acto1_3d_cuerpos.md` lo de las caras (`grep -n "cara\|ojos"`); y en `notas/acto1_3d_heroes.md` cómo se hizo la cara de la cazadora (`heroina_cazadora_cara.py`, la mejor que tenemos). Son personajes de un juego, en pantalla.

Hasta hoy a la gente de los pueblos se la veía de lejos. Desde hoy, al hablar y al comprar, **su cara llena un tercio de la pantalla**, y varias no aguantan. Mira `/tmp/w/acto3d/charla/caras.jpg` y `/tmp/w/acto3d/mio/ch3.jpg`: la barba de Brannoc es una bola roja lisa que parece una nariz, y la boca de Ysolde sale como un hocico. A Rick le molesta mucho una cara mal hecha: de la del menú dijo «patético», y se rehízo.

**Haz que cada uno sea alguien.** La gente de los actos 1 y 2 que habla o vende (haz la lista: Odrán, Lys, Brannoc, Ysolde, Tomás, Ciro, Hald, Qadir, Barzin, Nahla y los que falten), empezando por los peores. A distancia de conversación, en PC y en iPhone:
1. **La forma**: proporciones de persona de verdad, cráneo, pómulos, mandíbula y cuello propios. Labios del tamaño de labios. Nariz con hueso. Asimetría leve. La edad y el oficio en la cara: el que forja tiene quemaduras, la que cura no duerme, la que lee cartas sabe algo.
2. **Los ojos**: húmedos, con párpado que pesa, iris con fondo, mirando a algo. Nunca dos puntos ni dos manchas.
3. **Barbas, cejas y pelo** en mechones con dirección, de la raíz a la punta, con huecos y canas. Nada de masas lisas. Que se muevan con la cabeza si cuelgan.
4. **La piel**: poros, arrugas donde corresponde, manchas, sudor u hollín, con la luz de la vela que se mete un poco. Nada de plástico ni de cera.
5. **La boca se mueve al hablar** y la cara acompaña: el ceño, las mejillas. Lo que ya hace (párpados, ceja, mirada) se queda.

Lo mejor sale de mejorar la pieza común (`gente_cara.py`) y que todos ganen, y después lo propio de cada uno. El cuerpo, los clips, las medidas de la cabeza, las cejas que mueve la tienda (`MERCADERES` en `trato_gente.ts`) y los huesos no cambian de sitio, o se corrigen allá. De lejos, a la distancia del juego, tienen que verse igual o mejor: mídelo.
El teléfono usa el nivel de jugar (0) también de cerca: la cara tiene que estar bien ahí, no solo en el fino. Peso por cuerpo: hasta 150 KB más si se justifica.

**Se aprueba** con una lámina de todos, antes y ahora, a la misma distancia y luz, en la conversación de verdad (PC) y otra en iPhone; los cinco que venden, en su tienda; dos cuadros de cada uno hablando y escuchando; y todos en su pueblo a la distancia del juego. Si al taparles la ropa alguien no sabe quién es quién, no están. Láminas en `/tmp/w/acto3d/caras/`. Puerto 5336. Bandera `__carasViejas` solo si el cambio se puede volver atrás sin guardar dos cuerpos: si no, dilo. Notas: «Las caras de cerca» en `notas/acto1_3d_cuerpos.md`.
