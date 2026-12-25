#!/bin/bash
# (25 dic 2026) Todo lo que hay que correr despues de hornear piezas del mapa (GRUPOS=o), en orden. Uso: bash juego/hornear/despues.sh
#   el plato de tierra de debajo fuera, las cajas, que tapa y que es piso, las siluetas, los altos para la luz, la copia de /prueba y cada pieza en su archivo chico. Al final, que no falte nada.
set -e; cd "$(dirname "$0")/../.."; U=/tmp/w/uso.json; mkdir -p /tmp/w
node juego/herramientas/t4640_uso.mjs $U ${SEMILLAS:-10}
# (el disolver empieza siempre de cero: con una lista a medias las demas piezas vuelven a tener su plato de tierra, paso el 25 dic. Va con el uso entero y las hojas iguales conservan su archivo)
[ -n "$SIN_DISCOS" ] || python3 juego/herramientas/disolver_discos.py hornear $U
node juego/herramientas/t1013_cajas.mjs
python3 juego/herramientas/t3201_suelo_sprite.py
python3 juego/herramientas/t3202_capas_sprite.py
# (la copia de /prueba va antes: las siluetas y los altos leen de ella, y con la de antes salian las piezas viejas)
python3 juego/herramientas/capa_extra.py
python3 juego/hornear/siluetas.py
python3 juego/hornear/altos_celda.py
python3 juego/hornear/piezas_sueltas.py
node juego/herramientas/t5195_manifiestos.mjs
# (y que ningún relieve haya perdido su transparencia: con la luz avanzada cada pieza llevaría un rectángulo oscuro)
python3 juego/herramientas/t5196_relieves.py rapido
echo DESPUES LISTO
