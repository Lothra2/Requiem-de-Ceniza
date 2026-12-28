#!/bin/sh
# Arma el sitio para Cloudflare en dist-cf, igual que en GitHub Pages: el juego en /prueba/, los atlas de siempre en assets/ (los lee por
# ../assets/) y, en la raíz, la página que abre ese mismo juego (puerta.mjs, 26 dic 2026).
set -e
rm -rf dist-cf
npm run build
mv juego/dist dist-cf
PRUEBA=1 npm run build
mv juego/dist dist-cf/prueba
node juego/herramientas/puerta.mjs dist-cf
sh juego/herramientas/acto1_sitio.sh dist-cf  # la página aparte del acto 1 en 3D (/acto1/): si falla, el sitio sale igual sin ella
echo "dist-cf: $(find dist-cf -type f | wc -l) archivos, $(du -sh dist-cf | cut -f1)"
find dist-cf -type f -size +25M | head -3
