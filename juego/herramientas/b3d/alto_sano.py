"""El alto de los cuerpos (los gemelos `_h` de la luz avanzada), siempre SIN pérdida.

El alto va en dos canales: rojo el entero y verde la fracción. Con WebP con pérdida los dos se mezclan (el color se guarda cada dos puntos y el verde es casi
ruido): filas que debían decir 28, 27, 26 volvían 79, 0, 82 y la luz avanzada rayaba a todos los cuerpos (25 dic 2026). Un alto redondeado a medio punto y sin
pérdida pesa además menos de la mitad. Todo el que empaque un `_h` pasa por `guarda_alto`. La prueba: t5196_relieves.py."""
import numpy as np
from PIL import Image

PASOS = 2  # (medio punto del juego: la luz cambia menos de 1 nivel de 255)


def redondea(z, m):
    """De un alto en unidades del juego (y su máscara) a los dos canales."""
    q = np.where(m, np.clip(np.round(z * PASOS) / PASOS, 0, 255), 0); n = np.floor(q); o = np.zeros(z.shape + (4,), np.uint8)
    o[..., 0] = n; o[..., 1] = np.round((q - n) * 255); o[..., 3] = np.where(m, 255, 0); return Image.fromarray(o, 'RGBA')


def guarda_alto(im, ruta, metodo=6):
    """Guarda una lámina de alto (Image RGBA con rojo el entero y verde la fracción) redondeada y sin pérdida."""
    a = np.asarray(im.convert('RGBA')).astype(np.float32); redondea(a[..., 0] + a[..., 1] / 255, a[..., 3] > 100).save(ruta, 'WEBP', lossless=True, method=metodo)
