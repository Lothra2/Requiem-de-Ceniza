#!/bin/bash
# turno.sh <nav|taller|sim> <comando...>: hace fila de verdad (4 núcleos y 14 GB para todos): el primero que llega es el primero que pasa, a lo sumo 3 navegadores (nav) y un cuarto solo si sobra memoria, 2 talleres de escultura (taller: Blender, numba) o 3 juegos sin navegador (sim: sim.mjs, khamer_sim, prev.mjs, lab.mjs y todo lo que cargue el juego en node, 1,2 GB cada uno) a la vez.
#   Un turno, un minuto y medio: lo largo (bots, hojas de muchas tomas) va partido en tandas para que los demás no esperen diez minutos. URGE=1 pasa adelante (solo con permiso de main).
#   Nadie arranca si queda menos memoria de la que va a usar: el 1 de enero el sistema mató dos navegadores a mitad de prueba por eso (el tope de verdad es el del grupo del contenedor, no el de /proc/meminfo).
q=$1; shift; n=3; pide=3400; [ "$q" = taller ] && n=2 && pide=3000; [ "$q" = sim ] && pide=2400; D=/tmp/w/acto3d/turnos; T=$D/cola_$q; T4=$D/cola4; mkdir -p $T $T4; k=1; [ -n "$URGE" ] && k=0
G=/sys/fs/cgroup/memory$(sed -n 's/^[0-9]*:memory://p' /proc/self/cgroup)
libre() { a=$(awk '/MemAvailable/{print int($2/1024)}' /proc/meminfo); if [ -r $G/memory.usage_in_bytes ]; then b=$(awk -v l=$(cat $G/memory.limit_in_bytes) -v u=$(cat $G/memory.usage_in_bytes) '/^total_(inactive|active)_file /{c+=$2} END{print int((l-u+c)/1048576)}' $G/memory.stat); [ "$b" -lt "$a" ] && a=$b; fi; echo $a; }
id=$k$(date +%s%N)_$$; yo=$T/$id; yo4=$T4/$id; echo "$*" | cut -c1-200 > $yo; [ "$q" = nav ] && cp $yo $yo4; trap 'rm -f $yo $yo4' EXIT
corre() { rm -f $yo $yo4; trap - EXIT; case "$*" in *typescript*|*/tsc*) nice -n 3 flock $D/tipos1 "$@"; exit $?;; esac; if [ "$q" = nav ]; then nice -n -5 "$@"; else nice -n 3 "$@"; fi; exit $?; }  # (revisar los tipos come 2,3 GB: de a uno en toda la máquina, sea el árbol que sea)
puesto() { pos=0; for f in $(ls $1 | sort); do p=${f##*_}; if ! kill -0 $p 2>/dev/null; then rm -f $1/$f; continue; fi; [ "$f" = "$id" ] && return; pos=$((pos + 1)); done; }
while true; do M=$(libre); if [ $M -gt $pide ]; then
  puesto $T; if [ $pos -lt $n ]; then for i in $(seq 1 $n); do exec 9>$D/$q$i; flock -n 9 && { sleep 0.$((RANDOM % 9)); corre "$@"; }; done; fi
  if [ "$q" = nav ] && [ $M -gt 6500 ]; then puesto $T4; if [ $pos -lt 1 ]; then exec 9>$D/nav4; flock -n 9 && corre "$@"; fi; fi; fi; sleep 2; done
