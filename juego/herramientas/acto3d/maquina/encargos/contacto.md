# Encargo: el filo y el contacto (el golpe con arma de los seis héroes)

Lee primero y nada más: `/tmp/w/acto3d/encargos/comun.md` y `ojos.md`; en `notas/plan_3d.md` «Qué es AAA para Rick»; en `notas/acto1_3d_heroes.md` «Los golpes de verdad» (la sangre nueva, `recibe`, el peso) y lo que dice de `hachazo3d.ts`; la cabecera de `armas3d_golpe.ts` (cómo pega cada familia de arma). Es lo que se ve en pantalla en un juego de fantasía: nada se exporta ni se imprime.

**Lo que pidió Rick, con sus palabras**: «puedes mejorar movimientos de ataque para que se vean más épicos, pero los de ataque con arma. Me refiero a si pegas con espada el movimiento sea literal como de golpe de espada, y si le das secuencia, que continúe la dinámica de golpes».

**Lo que vio alguien que no sabe nada** (2 ene, doce láminas, `/tmp/w/miradas/ef1/`: la 01, 02, 07, 08, 09, 11 y 12 son las tuyas). El mundo sacó 7 y 8, la pelea 5,7: «los escenarios son de estudio grande y el golpe todavía no llega a su altura».
- «El hacha no se ve. El mango se mete detrás del cuerpo y el arco parece un chorro de agua, no un filo.» (01, 08, 11)
- «El filo debe verse delante, brillante, metido en el cuerpo. El arco debe nacer del filo, grueso cerca de él y afinándose hacia atrás, con un color de metal constante. El polvo, la nieve o el agua van como detalle secundario. **El modelo a seguir es la 09, abajo a la izquierda**: el hacha se ve, está donde debe y manda.»
- «Los personajes se enciman y se vuelven una mancha. Hace falta aire, medio cuerpo, entre el héroe y el enemigo.» (02, 07, 11, 12)
- «El golpeado debe salir despedido en la dirección del golpe, con el torso torcido, cada uno en pose distinta. Al morir debe quedar un cadáver del mismo tamaño, no solo una mancha u oro.»

## Lo que hay que lograr, en este orden

1. **En el instante del contacto el filo manda.** La cámara mira siempre desde el mismo lado, así que en tres o cuatro de los ocho rumbos el que recibe queda entre el arma y la cámara. Truco de oficio: desde un poco antes del contacto hasta que el arma sale, **el arma (solo el arma, del puño para arriba) se dibuja corrida hacia la cámara** lo que mide de grueso el que recibe. La cámara es ortográfica, así que es un corrimiento exacto de la hondura y no cambia su lugar en la pantalla. No debe pasar por delante de un muro ni del propio héroe cuando el arma va por detrás de él. Ahí mismo, dos o tres cuadros de aguante (mira el que ya existe antes de sumar otro) y un canto de luz que corre por la hoja.
2. **El arco nace del filo.** Grueso pegado a la hoja, se afina para atrás y se corta solo, del color del metal (o del fuego, el frío o la sombra del arma viva) y siempre del mismo. La lluvia, la arena o la nieve que se lleva por delante (`Arrastre` en `hachazo3d.ts`) es un detalle: que se lea después que el filo y no antes. Vale para la espada, la maza, el hacha, la vara, los puños. Una espada corta en raya fina y larga, una maza empuja el aire y casi no deja raya, un hacha deja una media luna pesada: cada familia se reconoce en la foto.
3. **Aire.** Mide primero, en el juego y con los bots, a qué distancia queda de verdad el que recibe en el instante del golpe (en las fotos la herramienta los pone a 1,55 celdas). La meta es que en la pantalla haya medio cuerpo entre los dos. Se gana con el que recibe, que el golpe lo echa hacia atrás, y con el paso del héroe, que pise al lado y no encima. Nada de cambiar alcances ni daño. Cuando corre y choca, el otro cede antes de que se toquen: nadie atraviesa a nadie.
4. **El que recibe.** `recibe` (`mente_ve3d.ts`) ya lo mueve. A los golpes fuertes y a los críticos les falta: el torso se tuerce para donde iba la hoja, da dos o tres pasos de verdad para no caerse (los pies pisan, **no patinan**) y tarda en volver. El que muere sale con lo que traía el golpe. Tres a la vez, tres distintos. Que el enemigo grande casi no ceda también es información.
5. **El cuerpo queda.** Del mismo tamaño, tendido donde cayó, hasta que uno se va lejos. En la 01 y la 09 no se ve en el último cuadro: averigua si se fue, si lo tapa el pasto o si la herramienta lo esconde.
6. **La secuencia.** Tres golpes seguidos son una frase y no tres palabras iguales: el segundo sale de donde terminó el primero, el tercero es el que pesa. Ya está hecho en los cuerpos: míralo en los ocho rumbos con el filo adelante y corrige donde la hoja pase por dentro del héroe.

**Los que no pegan con filo** siguen la misma ley: lo que toca se ve delante cuando toca. El puño del monje, la punta de la vara de la arcanista, el frasco de Lavit, la flecha que se queda clavada.

**Cuánto puede costar**: en el teléfono, ni una textura más por programa (estamos en el tope de 16) y a lo sumo 0,1 ms de procesador. Nada de programas nuevos en plena pelea: se preparan al entrar.

**Banderas**: `__filoDetras` (el arma como antes) y `__arcoViejo`. **Puerto** 5384. Láminas en `/tmp/w/acto3d/contacto/`.

**Hito temprano, a la hora**: el berserker y el templario, un golpe en los ocho rumbos, antes y ahora, al tamaño del juego.

**Se aprueba** con una lámina por héroe (ocho rumbos por tres golpes, al tamaño del juego, en piso claro y en piso oscuro), las seis láminas de `ef1` rehechas y cuatro de pelea de verdad contra seis enemigos. Limpias y numeradas en `/tmp/w/miradas/ct1/` (1 a 12, sin texto): pasa si alguien que no sabe nada ve el arma en todas y dice quién le pegó a quién. La herramienta es `sangre.cjs` (`FILAS`, `MS`, `REC`), y `vivos`, `limites movil`, `circulos` 0 y tipos como siempre. Notas: «El filo y el contacto» al final de «Los golpes de verdad».
