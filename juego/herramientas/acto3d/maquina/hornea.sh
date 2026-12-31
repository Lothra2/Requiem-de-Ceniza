#!/bin/bash
# hornea.sh <libro> <lista>: hornea las piezas del catalogo de una tierra y las deja en juego/acto1/piezas
cd /home/user/requiem-3d && PY=/tmp/claude-0/-home-user/84e57615-231a-5153-a2c5-888b23959ce6/scratchpad/bl/v/bin/python
npx tsx juego/herramientas/acto3d/mallas.mts /tmp/w/acto3d/pz/$1 $2 && $PY juego/herramientas/acto3d/empacar_atlas.py /tmp/w/acto3d/pz/$1.png /tmp/w/acto3d/pz/$1.webp && cp /tmp/w/acto3d/pz/$1.bin /tmp/w/acto3d/pz/$1.json /tmp/w/acto3d/pz/$1.webp juego/acto1/piezas/ && echo LISTO $1
