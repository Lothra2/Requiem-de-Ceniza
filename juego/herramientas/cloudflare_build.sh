#!/bin/sh
# Arma el sitio para Cloudflare en dist-cf: el juego de siempre en la raíz y la prueba de movimiento en /prueba/
# (la prueba lee del juego de siempre sus atlas por ../assets/, igual que en GitHub Pages).
set -e
rm -rf dist-cf
npm run build
mv juego/dist dist-cf
PRUEBA=1 npm run build
mv juego/dist dist-cf/prueba
echo "dist-cf: $(find dist-cf -type f | wc -l) archivos, $(du -sh dist-cf | cut -f1)"
find dist-cf -type f -size +25M | head -3
