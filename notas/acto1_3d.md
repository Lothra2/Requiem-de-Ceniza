# El acto 1 en 3D con acabado de pixel (rama `acto1-3d`, diciembre 2026)

Rick (28 dic): "Quiero el acto uno completo con este enfoque, hazlo en three.js en una rama aparte para no tocar el juego, muéstrame cómo queda pero sorpréndeme". Eligió: PC y iPhone juntos, la
arcanista, **El Páramo primero** (se sigue con las demás zonas cuando le guste) y un link aparte en su misma página. Los tres momentos que le propuse: **la entrada** (a la altura de los ojos, sin corte), **tu
luz** (las sombras giran contigo y el rayo las tira por todo el campo) y **tus poderes** (queman, hielan y rompen el mundo).

## Qué es

El mundo es 3D de verdad por debajo (three.js 0.188) y sale en puntos del dibujo: la misma cámara isométrica, la misma lógica (`actualizar`), los mismos mapas, misiones y HUD. Solo cambia el dibujo del mundo.
Se prende con `window.__acto3d = true` antes de `prueba.ts` (lo hace `juego/acto1.html`) y solo en las zonas de `ZONAS3D` (`mundo3d/escena3d.ts`). `__sin3d` vuelve al 2D. En la página aparte la partida vive en
`acto1.*` y su IndexedDB en `acto1_*`: **los héroes de Rick no se tocan**.

- **Cuadro** (`luz.ts`): 1) geometría en tres láminas (color, normal, respuesta) a un punto por punto del dibujo, 2) luz por punto (luna y relámpago con sombra, hasta 20 luces con sombra por turnos, oclusión, aire que se
  recorre por pasos), 3) agua y contorno, 4) lo que brilla (`humo`: llamas, nubes, rayos, lluvia), 5) resplandor, 6) pocos colores con Bayer 4 x 4. La cámara va pegada a la grilla (`camara.ts`): nada hierve al caminar.
- **Medidas** (`medidas.ts`): Y arriba, x = columna, z = fila, 1 unidad = 1 celda = 16 unidades del motor, 1 metro = 2,19 celdas. Hacia la cámara es (+x, +z), a la derecha de la pantalla (1, 0, -1).
- **Módulos**: cada archivo de `juego/src/mundo3d/` dice en su primera línea qué hace. El terreno sale de la zona (`terreno.ts`), el piso de ocho capas pintadas (`suelo.ts`), la hierba hoja por hoja (`hierba.ts`), árboles y
  rocas por código (`taller.ts`), las piezas del catálogo ya en malla (`piezas.ts`), los cuerpos (`cuerpo.ts` los anima, `actores.ts` traduce la lógica), los poderes (`poderes3d.ts`, `volumen.ts`, `rayo3d.ts`, `solidos.ts`), lo que
  queda marcado en el campo (`estado.ts`), la llegada (`entrada3d.ts` la toma, `llegada.ts` el cartel y el paso al juego) y la vida suelta (`vigias3d.ts` espantapájaros, `cuervos3d.ts`, `muertos3d.ts`).
- **Cuerpos** (`.c3d`, formato en `juego/src/mundo3d/FORMATO.md`): se esculpen por código en Python (`juego/herramientas/acto3d/cuerpos/*.py`, la arcanista en `heroina*.py`) y cada uno trae su **ficha**
  `juego/src/mundo3d/cuerpos/<id>.json` (variantes, luces, clips por acción, eventos, cadenas de tela). **Una ficha nueva o cambiada pide reiniciar el servidor de desarrollo.**
- **Esculturas quietas**: un `.c3d` sin animar entra al libro de piezas en lugar de una vieja con `injerta` (`piezas.ts`), tabla `ESCULTURA` en `escena3d.ts`. La ficha puede traer `fuegos` (las mechas de sus velas) y
  `posaderos` (dónde se para un cuervo), en metros. Lo que en el mapa no estaba y el cuadro pide (las dos estatuas de la llegada) va en `vestir3d.ts`.
- **La pelea de la muestra**: el Páramo es de nivel 2 y la arcanista de la muestra es de 30, así que ahí los muertos van a su nivel (`nivel3d.ts`, `__nivelZonaViejo` lo de antes). Medido con
  `npx tsx juego/herramientas/acto3d/pelea_muestra.mts --niveles 22,30,36 --semillas 5`: a nivel 30, unos 6 s por grupo, 36 bajas por minuto, ninguna muerte y sustos de hasta un tercio de la vida. Lleva seis llaves
  (`demo.ts`): sin la curandera nadie las vende. Al empezar, los grupos en guardia se abren (`separa3d.ts`): los cuerpos son más anchos que los dibujos.
- **Caer** (`caida3d.ts`, `__caida3dVieja` el cartel de antes): el color se va del mundo y queda la brasa del pecho, los que comen se arrodillan y los demás se apartan para que se vea, y el título arde.
- **Lo que se toca**: todo lo que trae `tag` tiene su blanco, también lo que no es pieza (`sueltos` en `escena3d.ts`: el espantapájaros con restos no respondía al clic).
- **Delante de un hito** no va un árbol alto (`vestirMonte`), y en el teléfono la vista se abre (`ajustar` en `nucleo/lienzo.ts`).
- **El cuadro del golpe** de la arcanista es la cabeza de su vara (`acto1/iconos/golpe_arcanista.webp`, `icono_vara.py`, `iconos_oleo.ts`).

## Trabajar

```
npx vite --config juego/_lab1.config.ts                      # puerto 5300 (no se sube): /acto1.html el juego, /acto1_banco.html el banco
node juego/herramientas/acto3d/banco.cjs sal.png <json>      # la lógica de verdad con el mundo 3D y el reloj en la mano: fotos en segundos
node juego/herramientas/acto3d/peli.cjs sal.png 1.2,2.7 640 360 3 1   # la llegada en los segundos que se pidan
npm run build:acto1                                          # arma la página aparte en juego/dist-acto1 (unos 36 MB)
```

Pruebas en el juego de verdad (fotos en `/tmp/requiem-pruebas/acto3d`; las tres primeras contra lo armado, servido en el puerto 4190 junto con el sitio): `juega.cjs pc|movil` (llegar, pelear con seis poderes, el camino cerrado,
volver), `camina.cjs pc|movil` (caminar con clics), `pierde.cjs pc` (la tarjeta se reinicia, `PELI=1` en plena llegada), `toca.cjs pc|movil [filtro]` (toca con clics de verdad cada cofre, altar, urna, barril, piedra y resto y dice
cuál no responde, contra el servidor de desarrollo), `muere.cjs pc|movil` (caer y levantarse) `hito.cjs pc|movil "x,y;x,y"` (el juego con el héroe parado ahí) y `paseo.cjs 20 <semilla>` (veinte puntos repartidos por el mapa en una sola lámina: así salió que el techo de la posada no se abría). En la nube el juego va en cámara lenta: el clic para levantarse se repite.

- Hornear las piezas del catálogo: `juego/herramientas/acto3d/mallas.mts` con las claves de `piezas_paramo.txt` (una por línea) y `empacar_atlas.py`. Los suelos: `suelos.py` y `empacar_suelos.py`.
- Banderas: `__fluidezFija = 0..3` fija la calidad, `__sinLlegada3d` salta la llegada, `__mapa3dViejo` el mapa de líneas, `__ciegos` nadie te ve, `__destellosK` la fuerza del relámpago.
- **Fluidez** (`fluidez3d.ts`): cuatro escalones, baja uno si el percentil 60 pasa de 19,6 ms en 100 cuadros. Medido en la nube: PC 960 x 540 unos 600 dibujos, 2,5 millones de triángulos y 6 ms de procesador. Teléfono
  838 x 392: 271 dibujos, 0,95 millones y 4 ms.
- **Si la tarjeta se reinicia** (el iPhone vuelve de otra aplicación) `vuelveASubir` arma el mundo en un lienzo nuevo con lo quemado y lo roto como estaba. El juego espera mientras tanto (`m3.rehace`).

## Publicar

La página vive en `/acto1/` de las dos direcciones. La arma `juego/herramientas/acto1_sitio.sh` de `main` y `movimiento` desde el commit que dice `juego/herramientas/acto1_commit.txt`: **para publicar una versión nueva se
empuja `acto1-3d`, se pone su commit ahí y se empujan `main` y `movimiento`**. Si falla, el sitio sale igual, sin ella. Usa las letras, el HUD y los sonidos de `/prueba/` por `<base>` y lo suyo de `/acto1/datos/`.

## Lo que falta

- Verlo en un iPhone y en un PC con tarjeta de verdad, y que alguien oiga los sonidos de la llegada.
- Las otras 13 zonas del acto 1. Mientras tanto los caminos del Páramo avisan que están cerrados (`muestra.ts`) y al caer se despierta en el arco.
