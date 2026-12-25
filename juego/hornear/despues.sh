#!/bin/bash
# (25 dic 2026) Todo lo que hay que correr despues de hornear piezas del mapa (GRUPOS=o), en orden. Uso: bash juego/hornear/despues.sh
#   el plato de tierra de debajo fuera, las cajas, que tapa y que es piso, las siluetas, los altos para la luz, la copia de /prueba y cada pieza en su archivo chico. Al final, que no falte nada.
#   Lo que no depende de lo otro corre a la vez (`junto`); lo que dijo cada uno queda en /tmp/w/despues. CON_USO=1 no vuelve a contar que piezas salen en los mapas (si no cambio la generacion).
set -e; cd "$(dirname "$0")/../.."; U=/tmp/w/uso.json; D=/tmp/w/despues; mkdir -p $D
junto() { local p=() r=0 i c; for c in "$@"; do ( eval "$c" ) > "$D/$(echo "$c" | tr -c 'a-zA-Z0-9_\n' '_' | cut -c1-80).log" 2>&1 & p+=($!); done; i=1; for c in "${p[@]}"; do wait "$c" || { echo "FALLO: ${!i}"; r=1; }; i=$((i + 1)); done; [ $r = 0 ] && echo "hecho $(date +%T): $# a la vez"; return $r; }
if [ -z "$CON_USO" ]; then
  junto "node juego/herramientas/t4640_uso.mjs $D/uso0.json ${SEMILLAS:-10} 0/3" "node juego/herramientas/t4640_uso.mjs $D/uso1.json ${SEMILLAS:-10} 1/3" "node juego/herramientas/t4640_uso.mjs $D/uso2.json ${SEMILLAS:-10} 2/3"
  python3 -c "
import json; U={}
for i in range(3):
    for k,e in json.load(open(f'$D/uso{i}.json')).items(): u=U.setdefault(k,{'n':0,'z':{}}); u['n']+=e['n']; u['z'].update(e['z'])
json.dump(U,open('$U','w')); print('piezas distintas',len(U))"
fi
# (la sombra de lo que flota, fuera de la pieza vecina)
python3 juego/hornear/sombras_sueltas.py
# (y la de lo grande, en su propia lamina: va en la capa unica del piso)
python3 juego/hornear/sombras_aparte.py
# (el disolver empieza siempre de cero: con una lista a medias las demas piezas vuelven a tener su plato de tierra, paso el 25 dic. Va con el uso entero y las hojas iguales conservan su archivo)
[ -n "$SIN_DISCOS" ] || python3 juego/herramientas/disolver_discos.py hornear $U
# (la copia de /prueba va antes que las siluetas y los altos: leen de ella, y con la de antes salian las piezas viejas)
junto "node juego/herramientas/t1013_cajas.mjs" "python3 juego/herramientas/t3201_suelo_sprite.py && python3 juego/herramientas/t3202_capas_sprite.py" "python3 juego/herramientas/capa_extra.py"
junto "python3 juego/hornear/siluetas.py" "python3 juego/hornear/altos_celda.py" "python3 juego/hornear/piezas_sueltas.py"
# (y que ningún relieve haya perdido su transparencia: con la luz avanzada cada pieza llevaría un rectángulo oscuro)
# (y que ninguna gemela de fuego se haya quedado con el modelo de antes de su pieza)
junto "node juego/herramientas/t5195_manifiestos.mjs" "python3 juego/herramientas/t5196_relieves.py rapido" "python3 juego/herramientas/t5522_gemelas.py"
echo DESPUES LISTO
