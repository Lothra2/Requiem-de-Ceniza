# Reglas para todo ayudante (léelas primero, son cortas)
- Árbol: `/home/user/requiem-3d`, rama `acto1-3d`. Empieza cada comando con `cd /home/user/requiem-3d`. Otros tres ayudantes trabajan a la vez en el mismo árbol: toca solo tus archivos y, en los compartidos, ganchos de una línea.
- Es un juego de navegador en three.js 0.188. Lo que se hace es arte y código de un videojuego: todo se ve en pantalla, nada se exporta ni se imprime.
- La vara de Rick está en `notas/plan_3d.md`, sección «Qué es AAA para Rick». Léela entera. Él no quiere: héroes oscuros o negros, aros sin motivo, luz roja sin explicación, cosas que flotan o atraviesan, movimientos iguales para todos.
- **Se paga cada paso, y lo que más se paga es releer**: lo que imprimes o miras una vez se vuelve a pagar en todos los pasos que siguen. Por eso: ninguna salida de más de 60 líneas (`grep -n`, `sed -n`, `cut -c1-300`), nunca un archivo entero de más de 200, varias cosas en un comando, y a lo sumo 12 láminas miradas en todo el encargo, de 900 px de ancho o menos (junta varias tomas en una). Cuenta con unos 130 pasos: si en el 100 no está, cierra lo que haya bien y di qué falta. Nada de baterías enteras: la prueba de lo que cambiaste.
- Máquina: 4 núcleos y 16 GB para todos. Navegadores y Blender siempre por la fila: `/tmp/w/acto3d/turno.sh nav <cmd>` o `turno.sh taller <cmd>`. Ningún comando en primer plano de más de 90 s (lo largo, en segundo plano con su log).
- **Nunca `pkill`, `killall` ni matar por nombre**: hoy se apagaron así dos páginas de otros. Guarda el número de lo que prendes (`echo $!`) y cierra solo ese.
- Al hacer `git add` de un archivo compartido mira con `git diff --cached` que entre solo lo tuyo (`git add -p` o `git apply --cached`). Lo que guardes tiene que armar solo: un enganche ajeno a medias rompe el armado de todos.
- Tipos: `/tmp/w/acto3d/tipos.sh; tail -3 /tmp/w/acto3d/tipos.log` (tiene que decir `FIN 0`). Laboratorio: tu propio servidor `PUERTO=<el tuyo> npx vite --config juego/_lab1.config.ts` (mira `juego/_lab1.config.ts`) y el banco `juego/herramientas/acto3d/banco.cjs` (su cabecera dice cómo). Python del taller: `/tmp/w/acto3d/py/bin/python` (bpy 5.3.1, numba, scipy).
- Lo nuevo lleva bandera en `window` para volver a lo de antes. La partida guardada no se toca (solo campos opcionales nuevos). El juego de pixel (`/home/user/requiem-mov`) no se toca.
- Los textos que ve el jugador van en español y en inglés. Sin rayas largas ni punto y coma.
- Al cerrar: para lo que prendiste (por su número de proceso), `git add` solo de tus rutas y commit con `git -c user.name=Claude -c user.email=noreply@anthropic.com commit`, que termine con estas dos líneas:
  `Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>`
  `Claude-Session: https://claude.ai/code/session_01TUBSgsj7JCqSuEQz1pitVA`
  No hagas push. Nada privado en el código ni en los commits (el repositorio es público).
- Tu respuesta final, en 25 líneas o menos: qué quedó, archivos, bandera, rutas de las láminas, las cinco preguntas de la vara en una línea cada una, qué se probó con números, y lo flojo dicho sin adornos.
