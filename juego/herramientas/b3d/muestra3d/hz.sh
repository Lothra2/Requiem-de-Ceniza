# hz.sh <etiqueta> [accs separadas por coma]: cada acción en su proceso, a la vez
S=.; cd $S/pin; cp ../w/alquimista3d.* .; export NODE_PATH=$(npm root -g) FORZAR=1
for a in $(echo ${2:-quieto,caminar,atacar}|tr , ' '); do CUADROS_B=$S/a_$1_$a ACCS=$a HILOS=1 timeout 280 node hornear_b.cjs alquimista & done; [ -z "$3" ] && ZOOM_B=4 CUADROS_B=$S/z_$1 ACCS=quieto HILOS=1 timeout 280 node hornear_b.cjs alquimista & wait
