#!/bin/sh
# La página aparte del acto 1 en 3D (28 dic 2026): sh juego/herramientas/acto1_sitio.sh <carpeta del sitio>
# Trae la rama `acto1-3d` en el commit que dice acto1_commit.txt (sin los atlas, que ya están en el sitio), la arma y la deja en <sitio>/acto1. El juego de siempre no la usa ni la espera: si algo falla se avisa y el
# sitio sale igual, sin ella. Para publicar una versión nueva: poner su commit en acto1_commit.txt y empujar.
D=$(cd "$1" && pwd) || exit 0; C=$(cat "$(dirname "$0")/acto1_commit.txt" | tr -d ' \n'); T=$(mktemp -d); R=https://github.com/Lothra2/requiem-de-ceniza
arma() {
  git init -q "$T/r" && cd "$T/r" && git remote add origin "$R" && git config core.sparseCheckout true && printf '/*\n!/juego/public/\n!/juego/public_prueba/\n!/docs/\n' > .git/info/sparse-checkout &&
  git fetch -q --depth 1 --filter=blob:none origin "$C" && git checkout -q FETCH_HEAD && npm ci --no-audit --no-fund --loglevel=error && npm run build:acto1 && test -f juego/dist-acto1/index.html && test -f juego/dist-acto1/datos/piezas/paramo.bin &&
  rm -rf "$D/acto1" && cp -r juego/dist-acto1 "$D/acto1"
}
if (arma); then echo "acto1: lista en $D/acto1 ($(du -sh "$D/acto1" | cut -f1)), commit $C"; else echo "acto1: no se pudo armar, el sitio sale sin ella"; fi
rm -rf "$T"; exit 0
