#!/bin/bash
# turno.sh <nav|taller|sim> <comando...>: hace fila de verdad (4 núcleos y 16 GB para muchos): el primero que llega es el primero que pasa, a lo sumo 4 navegadores (nav), 2 talleres de escultura (taller: Blender, numba) o 3 juegos sin navegador (sim: sim.mjs, khamer_sim, prev.mjs, lab.mjs y todo lo que cargue el juego en node, 1,2 GB cada uno) a la vez.
#   Un turno, un minuto y medio: lo largo (bots, hojas de muchas tomas) va partido en tandas para que los demás no esperen diez minutos. URGE=1 pasa adelante (solo con permiso de main). El cuarto navegador tiene su propia fila (la de los que lanzaron con esta versión).
q=$1; shift; n=3; [ "$q" = taller ] && n=2; D=/tmp/w/acto3d/turnos; T=$D/cola_$q; T4=$D/cola4; mkdir -p $T $T4; k=1; [ -n "$URGE" ] && k=0
id=$k$(date +%s%N)_$$; yo=$T/$id; yo4=$T4/$id; echo "$*" | cut -c1-200 > $yo; [ "$q" = nav ] && cp $yo $yo4; trap 'rm -f $yo $yo4' EXIT
corre() { rm -f $yo $yo4; trap - EXIT; if [ "$q" = nav ]; then nice -n -5 "$@"; else nice -n 3 "$@"; fi; exit $?; }
puesto() { pos=0; for f in $(ls $1 | sort); do p=${f##*_}; if ! kill -0 $p 2>/dev/null; then rm -f $1/$f; continue; fi; [ "$f" = "$id" ] && return; pos=$((pos + 1)); done; }
while true; do M=$(awk '/MemAvailable/{print int($2/1024)}' /proc/meminfo); if [ $M -gt 2600 ]; then
  puesto $T; if [ $pos -lt $n ]; then for i in $(seq 1 $n); do exec 9>$D/$q$i; flock -n 9 && corre "$@"; done; fi
  if [ "$q" = nav ]; then puesto $T4; if [ $pos -lt 1 ]; then exec 9>$D/nav4; flock -n 9 && corre "$@"; fi; fi; fi; sleep 1; done
