# Muestra: el alquimista modelado en Blender (22 dic 2026)

Rick pidió probar un personaje modelado en 3D de verdad y ver si mejora. **No está en el juego**: es una muestra para que decida.

- Cuerpo: `GEO-body_male_realistic` de Human Base Meshes 1.4.1 (Blender, CC0), no se sube. Se baja de
  download.blender.org/demo/asset-bundles/human-base-meshes/ y se descomprime en `dl/hbm`. `pip install bpy numpy pillow` (Python 3.13).
- Orden, desde una carpeta de trabajo con estos archivos en `w/`: `cuerpo.py`, `base.py` (usa `ajuste.py`: lleva el cuerpo a los huesos
  del maniquí UAL y guarda pesos y matrices), `modelo.py` (la ropa, en la pose A), `exporta.py` (oclusión, pose T y malla con material,
  tono y pesos), y `hz.sh <etiqueta> [acciones]` (hornea con una copia del pintor en `pin/` con `pintar_b.parche` y las rampas de
  `rampas.json`). `mira.py todo|cara|torso` lo pinta en Cycles, `final.py` arma la lámina y los cuadros del video.
- Mismo esqueleto, mismas animaciones, misma cámara y mismo pintor que el B: solo cambia la malla (y las rampas `b_aq_*`).
- Flojo: unos 170.000 triángulos (para pintar en el teléfono hay que bajarla), la ballesta es la de siempre, el equipo que cae no está
  resuelto sobre esta malla, la falda va con los huesos (sin tela simulada) y no se vio dentro del juego.
