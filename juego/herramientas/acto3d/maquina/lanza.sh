#!/bin/bash
# lanza.sh <nombre> <segundos> <comando...>: una prueba en segundo plano, en la fila de navegadores, contra $URL (por omisión 4196)
n=$1; s=$2; shift 2; cd /home/user/requiem-3d; export URL=${URL:-http://127.0.0.1:4196/acto1/}; (URGE=1 nohup /tmp/w/acto3d/turno.sh nav timeout $s "$@" > /tmp/w/acto3d/off/$n.log 2>&1; echo "SALIDA $?" >> /tmp/w/acto3d/off/$n.log) > /dev/null 2>&1 &
