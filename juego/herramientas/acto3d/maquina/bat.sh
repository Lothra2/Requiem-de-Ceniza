#!/bin/bash
# bat.sh: la bateria de antes de publicar contra la copia limpia (4196), en dos hileras
cd /home/user/requiem-3d; export URL=http://127.0.0.1:4196/acto1/ URGE=1; O=/tmp/w/acto3d/off; H=juego/herramientas/acto3d
va() { n=$1; s=$2; shift 2; /tmp/w/acto3d/turno.sh nav timeout $s "$@" > $O/$n.log 2>&1; echo "SALIDA $?" >> $O/$n.log; echo "$n $(tail -1 $O/$n.log) $(grep -c 'MAL\|NO CABE' $O/$n.log)"; }
( va b_lim1 1500 node $H/limites.cjs movil 1; va b_lim2 1500 node $H/limites.cjs movil 2; va b_lim3 1500 node $H/limites.cjs movil 3; va b_limM 900 node $H/limites.cjs movil menus ) &
( HEROE=templario CASOS=elige,sigue,sin va b_estreno 900 node $H/estreno.cjs movil; va b_vieja 700 node $H/partida_vieja.cjs movil; ACTO=2 HEROE=monje va b_acto2 2400 node $H/acto.cjs movil; HEROE=templario va b_acto1 2700 node $H/acto.cjs movil ) &
wait; echo FIN_BATERIA
