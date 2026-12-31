#!/bin/sh
# espera a que las dos direcciones sirvan /acto1/version.json con el commit pedido
C="$1"; A=${SITIO_CF} B=https://lothra2.github.io/Requiem-de-Ceniza; a=0; b=0; i=0
while [ $i -lt 60 ]; do
  va=$(curl -s -m 15 "$A/acto1/version.json?t=$(date +%s)" | cut -c1-80); vb=$(curl -s -m 15 "$B/acto1/version.json?t=$(date +%s)" | cut -c1-80)
  case "$va" in *"$C"*) [ $a = 0 ] && echo "Cloudflare listo $(date -u +%H:%M:%S) $va" && a=1;; esac
  case "$vb" in *"$C"*) [ $b = 0 ] && echo "Pages listo $(date -u +%H:%M:%S) $vb" && b=1;; esac
  [ $a = 1 ] && [ $b = 1 ] && exit 0
  i=$((i+1)); sleep 25
done
echo "se acabo la espera: cloudflare=$a pages=$b ($va / $vb)"
