# El ícono del juego (dic 2026, Rick eligió el encapuchado con la Marca): de la ilustración a los tamaños que piden el iPhone,
# Android, la pestaña y la app instalada. Recorta un poco al encapuchado, levanta las sombras para que el capuchón se lea en chico
# y afila según el tamaño. Uso: python3 juego/hornear/icono/icono.py
from PIL import Image, ImageEnhance, ImageFilter
import os
R = os.path.dirname(os.path.abspath(__file__)); J = os.path.dirname(os.path.dirname(R))
im = Image.open(os.path.join(R, 'origen_monje.png')).convert('RGB')
w, h = im.size; k = 0.86  # un poco más cerca: el encapuchado llena el cuadro
c = im.crop((int(w * (1 - k) / 2), int(h * (1 - k) * 0.35), int(w * (1 + k) / 2), int(h * (1 - k) * 0.35) + int(h * k)))
# las sombras arriba un pelo (curva suave: el negro sigue negro, el gris del manto se despega del fondo)
c = c.point(lambda v: int(255 * ((v / 255) ** 0.88)))
c = ImageEnhance.Contrast(c).enhance(1.08)
for carpeta in ('public', 'public_prueba'):
    for nombre, s in (('icono', 64), ('icono_180', 180), ('icono_192', 192), ('icono_512', 512)):
        t = c.resize((s, s), Image.LANCZOS)
        if s <= 192: t = t.filter(ImageFilter.UnsharpMask(radius=1.2, percent=70 if s > 64 else 110, threshold=2))
        t.save(os.path.join(J, carpeta, nombre + '.png'), optimize=True)
print('listo', c.size)
