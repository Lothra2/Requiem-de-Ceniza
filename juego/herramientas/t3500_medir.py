#!/usr/bin/env python3
"""Fase 0 del pulido del 3D del modo B: de las tomas crudas de t3500_fase0.cjs saca las medidas por sujeto y las láminas.

Uso: python3 juego/herramientas/t3500_medir.py [monstruos|heroes] [id,id,...]
Entrada: /tmp/requiem-pruebas/fase0/_tomas (lo deja t3500_fase0.cjs). Salida:
  /tmp/requiem-pruebas/fase0/laminas/<sujeto>_<vista>.jpg   (8 rumbos x 5 acciones, piso claro arriba y oscuro abajo)
  /tmp/requiem-pruebas/fase0/med/<sujeto>.json              (las medidas de ese sujeto)
Máscara del sujeto = lo que cambia entre la toma con él y la misma toma sin él (el fondo `_fondo/<vista>_<piso>_D.png` o la `D` del
héroe): diferencia máxima por canal mayor que UMBRAL. La sombra del piso también cambia pero poco: el umbral la deja afuera casi toda.
"""
import json, os, sys, glob
import numpy as np
from PIL import Image, ImageDraw

R = '/tmp/requiem-pruebas/fase0'
TOM = f'{R}/_tomas'
UMBRAL = 36
ACCS = ['quieto', 'caminar', 'atacar', 'golpeado', 'morir']
DIRS = ['n', 'ne', 'e', 'se', 's', 'so', 'o', 'no']
modo = sys.argv[1] if len(sys.argv) > 1 else 'monstruos'
solo = sys.argv[2].split(',') if len(sys.argv) > 2 else None
os.makedirs(f'{R}/laminas', exist_ok=True); os.makedirs(f'{R}/med', exist_ok=True)


def carga(ruta):
    return np.asarray(Image.open(ruta).convert('RGB'), dtype=np.int16)


def lum(a):
    return 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]


def dilata(m, r):
    out = m.copy()
    for dy in range(-r, r + 1):
        for dx in range(-r, r + 1):
            if dx * dx + dy * dy > r * r + 1:
                continue
            out |= np.roll(np.roll(m, dy, 0), dx, 1)
    return out


def erosiona(m, r=1):
    return ~dilata(~m, r)


def mascara(con, fondo):
    d = np.abs(con - fondo).max(axis=2)
    m = d > UMBRAL
    # (la sombra del sujeto en el piso: el mismo color del piso, más oscuro por parejo; no es del sujeto)
    r = con / np.maximum(fondo, 1)
    sombra = (r.max(axis=2) < 0.93) & (r.min(axis=2) > 0.40) & ((r.max(axis=2) - r.min(axis=2)) < 0.16)
    m &= ~sombra
    # (el polvo suelto: los puntos sin vecinos no cuentan)
    v = sum(np.roll(np.roll(m, dy, 0), dx, 1).astype(np.int8) for dy in (-1, 0, 1) for dx in (-1, 0, 1))
    m = m & (v >= 3)
    # (apertura de 3 x 3: las motas y los hilos de partículas del ambiente, de uno o dos puntos de ancho, no son del sujeto)
    return dilata(erosiona(m, 1), 1) & m


def colores90(px):
    """cuántos colores (4 bits por canal) cubren el 90 % de los puntos de la lista (N x 3)"""
    if len(px) == 0:
        return 0, 0
    q = (px[:, 0] >> 4) * 256 + (px[:, 1] >> 4) * 16 + (px[:, 2] >> 4)
    _, c = np.unique(q, return_counts=True)
    c = np.sort(c)[::-1]
    cum = np.cumsum(c) / c.sum()
    return int(np.searchsorted(cum, 0.9) + 1), int(len(c))


def zonas(m):
    """quita lo que no es del mundo: el minimapa, la misión, el registro y la barra del jefe (arriba al centro)"""
    H, W = m.shape; m = m.copy()
    m[:int(H * 0.30), int(W * 0.855):] = False
    m[:int(H * 0.13), :int(W * 0.22)] = False
    m[:int(H * 0.085), :] = False
    m[int(H * 0.82 * 0.83):, :int(W * 0.36)] = False
    return m


def medir_mascara(con, fondo, m):
    ys, xs = np.nonzero(m)
    if len(ys) < 12:
        return None
    y0, y1 = np.percentile(ys, [0.5, 99.5]).astype(int); x0, x1 = np.percentile(xs, [0.5, 99.5]).astype(int)
    L, Lf = lum(con), lum(fondo)
    ring = dilata(m, 7) & ~dilata(m, 1)
    borde = m & ~erosiona(m, 1)
    anillo_f = Lf[ring].mean() if ring.any() else Lf.mean()
    ls = L[m].mean()
    # contraste de borde: la luminancia del contorno del sujeto contra la del piso que lo rodea (el anillo del fondo sin él)
    cb = float(np.abs(L[borde] - anillo_f).mean() / 255) if borde.any() else 0.0
    c90, cdist = colores90(con[m].astype(np.int32))
    return dict(alto=int(y1 - y0 + 1), ancho=int(x1 - x0 + 1), area=int(m.sum()), bbox=[int(x0), int(y0), int(x1), int(y1)],
                lum_sujeto=round(float(ls), 1), lum_piso=round(float(anillo_f), 1), contraste=round(float(abs(ls - anillo_f) / 255), 3),
                contraste_borde=round(cb, 3), colores90=c90, colores_distintos=cdist)


def prom(lst, k):
    v = [x[k] for x in lst if x]
    return round(float(np.median(v) if os.environ.get('MEDIANA') else np.mean(v)), 3) if v else None


def lamina(celdas, ruta, filas_pisos, cw, ch):
    """celdas[(piso, acc, dir)] = imagen RGB recortada; arma la rejilla piso x acc (filas) por 8 rumbos"""
    pisos = [p for p in ('claro', 'oscuro') if any(k[0] == p for k in celdas)]
    W, H = cw * 8 + 70, (ch * 5 + 4) * len(pisos) + 24
    L = Image.new('RGB', (W, H), (20, 18, 16)); dr = ImageDraw.Draw(L)
    y = 0
    for piso in pisos:
        dr.text((4, y + 2), f'piso {piso}', fill=(230, 200, 140)); y += 14
        for acc in ACCS:
            dr.text((4, y + ch // 2), acc[:7], fill=(210, 210, 210))
            for i, d in enumerate(DIRS):
                im = celdas.get((piso, acc, d))
                if im is not None:
                    L.paste(Image.fromarray(im.astype(np.uint8)), (66 + i * cw, y))
                if acc == 'quieto' and piso == pisos[0]:
                    pass
            y += ch + 4
        y += 2
    L.save(ruta, quality=86)


def tira(rec, ruta, titulo, alto=150):
    """una tira para mirar: quieto en los 8 rumbos (piso claro, a escala real de 720) y después atacar, golpeado y morir de lado y quieto en el oscuro"""
    sel = [('claro', 'quieto', d) for d in DIRS] + [('claro', 'atacar', 'se'), ('claro', 'golpeado', 'se'), ('claro', 'morir', 'se'), ('oscuro', 'quieto', 'se'), ('oscuro', 'atacar', 'se')]
    ims = [rec.get(k) for k in sel]
    ims = [i for i in ims if i is not None]
    if not ims:
        return
    esc = min(1.0, alto / ims[0].shape[0])
    ims = [Image.fromarray(i.astype(np.uint8)).resize((max(1, int(i.shape[1] * esc)), max(1, int(i.shape[0] * esc))), Image.NEAREST) for i in ims]
    W = sum(i.width for i in ims) + 2 * len(ims); H = ims[0].height + 14
    T = Image.new('RGB', (W, H), (20, 18, 16)); ImageDraw.Draw(T).text((2, 1), titulo, fill=(240, 210, 150))
    x = 0
    for i in ims:
        T.paste(i, (x, 14)); x += i.width + 2
    os.makedirs(f'{R}/tiras', exist_ok=True); T.save(ruta, quality=88)


def armar_rec(celdas, rect=False):
    """los recortes de cada celda: el sujeto con un anillo de su piso y el resto plano, centrado por el pie, del mismo tamaño en todo el sujeto"""
    bx = [r['bbox'] for (_, _, r) in celdas.values() if r]
    if not bx:
        return None, 0, 0
    cw = max(b[2] - b[0] for b in bx) + 16; ch = max(b[3] - b[1] for b in bx) + 16
    rec = {}
    for kk, (c, m, r) in celdas.items():
        im = np.full((ch, cw, 3), 24, np.int16)
        if r:
            x0, y0, x1, y1 = r['bbox']; cx = (x0 + x1) // 2
            vis = np.ones_like(m) if rect else dilata(m, 5)
            px0, py0 = cx - cw // 2, y1 - ch + 8
            for yy in range(ch):
                sy = py0 + yy
                if sy < 0 or sy >= c.shape[0]:
                    continue
                a, b = max(0, px0), min(c.shape[1], px0 + cw)
                if b > a:
                    fila = np.where(vis[sy, a:b, None], c[sy, a:b], 24)
                    im[yy, a - px0:b - px0] = fila
        rec[kk] = im
    return rec, cw, ch


def procesa_monstruo(id_):
    d = f'{TOM}/{id_}'
    out = dict(id=id_, vistas={})
    for vista in ('pc', 'pc1080'):
        celdas = {}; anchos = []; altos = []
        res = {}
        for piso in ('claro', 'oscuro'):
            mf = f'{d}/meta_{vista}_{piso}.json'
            if not os.path.exists(mf):
                continue
            meta = json.load(open(mf)); k = meta['k']
            fd = meta.get('fondo', '_fondo'); fondo = carga(f'{TOM}/{fd}/{vista}_{piso}_D.png')
            for t in meta['tomas']:
                con = carga(f'{TOM}/{t["ruta"]}')
                mfull = zonas(mascara(con, fondo))
                for it in t['pos']:
                    sp = meta['sp']; hh = int(meta['tam']['h'] * meta['esc'] * k * 1.15) + 20
                    x0, x1 = int(max(0, it['sx'] - sp / 2)), int(min(con.shape[1], it['sx'] + sp / 2))
                    y0, y1 = int(max(0, it['sy'] - hh)), int(min(con.shape[0], it['sy'] + 45))
                    c, f = con[y0:y1, x0:x1], fondo[y0:y1, x0:x1]
                    m = mfull[y0:y1, x0:x1]
                    r = medir_mascara(c, f, m)
                    if r:  # (los bbox quedan en coordenadas del recorte)
                        pass
                    res[(piso, t['acc'], it['dir'])] = r
                    celdas[(piso, t['acc'], it['dir'])] = (c, m, r)
        out['vistas'][vista] = {}
        if not celdas:
            continue
        rec, cw, ch = armar_rec(celdas)
        if rec is None:
            out['vistas'][vista]['sin_dibujo'] = True
            continue
        lamina(rec, f'{R}/laminas/{id_}_{vista}.jpg', None, cw, ch)
        if vista == 'pc':
            tira(rec, f'{R}/tiras/{id_}.jpg', id_)
        v = out['vistas'][vista]
        for piso in ('claro', 'oscuro'):
            q = [res.get((piso, 'quieto', dd)) for dd in DIRS]
            v[piso] = dict(
                alto_quieto=prom(q, 'alto'), ancho_quieto=prom(q, 'ancho'), contraste=prom(q, 'contraste'), contraste_borde=prom(q, 'contraste_borde'),
                lum_sujeto=prom(q, 'lum_sujeto'), lum_piso=prom(q, 'lum_piso'), colores90=prom(q, 'colores90'), colores_distintos=prom(q, 'colores_distintos'),
                alto_por_accion={a: prom([res.get((piso, a, dd)) for dd in DIRS], 'alto') for a in ACCS},
                rumbos_sin_dibujo=[dd for dd in DIRS if not res.get((piso, 'quieto', dd))])
        # grupo de 8 encima del héroe (solo a 720)
        if vista == 'pc':
            for piso in ('claro', 'oscuro'):
                mf = f'{d}/meta_{vista}_{piso}.json'
                if not os.path.exists(mf):
                    continue
                meta = json.load(open(mf))
                if 'grupo' not in meta:
                    continue
                fd = meta.get('fondo', '_fondo')
                A, B = carga(f'{TOM}/{meta["grupo"]["A"]}'), carga(f'{TOM}/{meta["grupo"]["B"]}')
                Dn, C = carga(f'{TOM}/{fd}/pc_{piso}_D.png'), carga(f'{TOM}/{fd}/pc_{piso}_C.png')
                heroe_solo = zonas(mascara(C, Dn)).sum()
                heroe_visto = zonas(mascara(A, B)).sum()
                union = zonas(mascara(B, Dn)).sum()
                unicos = [res.get((piso, 'atacar', dd)) for dd in DIRS]
                singular = np.mean([x['area'] for x in unicos if x]) if any(unicos) else 0
                v[piso]['grupo'] = dict(heroe_visible=round(float(heroe_visto / max(1, heroe_solo)), 3),
                                        solapamiento=round(float(1 - union / max(1, 8 * singular)), 3) if singular else None,
                                        area_union=int(union), area_sola=round(float(singular), 0))
    return out


def procesa_heroe(sj):
    d = f'{TOM}/heroe_{sj.replace(":", "_")}'
    meta = json.load(open(f'{d}/meta_final.json'))
    out = dict(id=sj, clase=meta['clase'], gen=meta['gen'], propio=meta['propio'], espera_pintor=round(meta['espera']), vistas={})
    for vista in ('pc', 'pc1080'):
        celdas = {}; res = {}
        for piso in ('claro', 'oscuro'):
            fp = f'{d}/{vista}_{piso}_D.png'
            if not os.path.exists(fp):
                continue
            fondo = carga(fp)
            for t in meta['tomas']:
                if t['vista'] != vista or t['piso'] != piso:
                    continue
                con = carga(f'{TOM}/{t["ruta"]}')
                m = mascara(con, fondo)
                r = medir_mascara(con, fondo, m)
                res[(piso, t['acc'], t['dir'])] = r; celdas[(piso, t['acc'], t['dir'])] = (con, m, r)
        out['vistas'][vista] = {}
        rec, cw, ch = armar_rec(celdas, True)
        if rec is None:
            out['vistas'][vista]['sin_dibujo'] = True
            continue
        lamina(rec, f'{R}/laminas/heroe_{sj.replace(":", "_")}_{vista}.jpg', None, cw, ch)
        if vista == 'pc':
            tira(rec, f'{R}/tiras/heroe_{sj.replace(":", "_")}.jpg', sj, 200)
        v = out['vistas'][vista]
        for piso in ('claro', 'oscuro'):
            q = [res.get((piso, 'quieto', dd)) for dd in DIRS]
            v[piso] = dict(alto_quieto=prom(q, 'alto'), ancho_quieto=prom(q, 'ancho'), contraste=prom(q, 'contraste'), contraste_borde=prom(q, 'contraste_borde'),
                           lum_sujeto=prom(q, 'lum_sujeto'), lum_piso=prom(q, 'lum_piso'), colores90=prom(q, 'colores90'), colores_distintos=prom(q, 'colores_distintos'),
                           alto_por_accion={a: prom([res.get((piso, a, dd)) for dd in DIRS], 'alto') for a in ACCS},
                           rumbos_sin_dibujo=[dd for dd in DIRS if not res.get((piso, 'quieto', dd))])
        if vista == 'pc':
            for g in meta.get('grupos', []):
                if g['vista'] != 'pc':
                    continue
                piso = g['piso']
                A, B, C, Dn = (carga(f'{TOM}/{g[x]}') for x in 'ABCD')
                v[piso]['grupo'] = dict(heroe_visible=round(float(mascara(A, B).sum() / max(1, mascara(C, Dn).sum())), 3))
    fuentes = sorted({t.get('fuente') for t in meta['tomas'] if t.get('fuente')})
    out['fuente_cuadros'] = fuentes
    return out


def procesa_lab(sj):
    """héroes pintados por el 3D fuera del juego (t3500_heroes_lab.cjs): el cuadro con su alfa pegado a escala del juego sobre el piso del héroe del otro género"""
    clase, gen = sj.split(':'); d = f'{TOM}/lab_{clase}_{gen}'
    meta = json.load(open(f'{d}/meta.json')); otro = 'h' if gen == 'm' else 'm'
    out = dict(id=sj, clase=clase, gen=gen, propio=True, lab=True, vistas={})
    for vista, k in (('pc', 2), ('pc1080', 3)):
        celdas = {}; res = {}
        for piso in ('claro', 'oscuro'):
            fp = f'{TOM}/heroe_{clase}_{otro}/{vista}_{piso}_D.png'
            if not os.path.exists(fp):
                continue
            fondo = carga(fp); H, W = fondo.shape[:2]; fx, fy = 90 * k, 120 * k
            for t in meta['tomas']:
                if 'ruta' not in t:
                    continue
                im = Image.open(f'{TOM}/{t["ruta"]}').convert('RGBA'); im = im.resize((im.width * k, im.height * k), Image.NEAREST)
                a = np.asarray(im, dtype=np.int16); con = fondo.copy(); m = np.zeros((H, W), bool)
                ox, oy = fx - t['ax'] * k, fy - t['ay'] * k
                for yy in range(a.shape[0]):
                    for_y = oy + yy
                    if for_y < 0 or for_y >= H:
                        continue
                    x0, x1 = max(0, ox), min(W, ox + a.shape[1])
                    if x1 <= x0:
                        continue
                    fila = a[yy, x0 - ox:x1 - ox]; op = fila[:, 3] > 128
                    con[for_y, x0:x1][op] = fila[op, :3]; m[for_y, x0:x1] = op
                r = medir_mascara(con, fondo, m)
                res[(piso, t['acc'], t['dir'])] = r; celdas[(piso, t['acc'], t['dir'])] = (con, m, r)
        out['vistas'][vista] = {}
        rec, cw, ch = armar_rec(celdas, True)
        if rec is None:
            out['vistas'][vista]['sin_dibujo'] = True
            continue
        lamina(rec, f'{R}/laminas/heroe_{clase}_{gen}_{vista}.jpg', None, cw, ch)
        if vista == 'pc':
            tira(rec, f'{R}/tiras/heroe_{clase}_{gen}.jpg', sj + ' (3D fuera del juego)', 200)
        v = out['vistas'][vista]
        for piso in ('claro', 'oscuro'):
            q = [res.get((piso, 'quieto', dd)) for dd in DIRS]
            v[piso] = dict(alto_quieto=prom(q, 'alto'), ancho_quieto=prom(q, 'ancho'), contraste=prom(q, 'contraste'), contraste_borde=prom(q, 'contraste_borde'),
                           lum_sujeto=prom(q, 'lum_sujeto'), lum_piso=prom(q, 'lum_piso'), colores90=prom(q, 'colores90'), colores_distintos=prom(q, 'colores_distintos'),
                           alto_por_accion={a: prom([res.get((piso, a, dd)) for dd in DIRS], 'alto') for a in ACCS},
                           rumbos_sin_dibujo=[dd for dd in DIRS if not res.get((piso, 'quieto', dd))])
    return out


if modo == 'lab':
    ids = solo or sorted(os.path.basename(p)[4:].replace('_', ':', 1) for p in glob.glob(f'{TOM}/lab_*'))
    for i in ids:
        r = procesa_lab(i)
        json.dump(r, open(f'{R}/med/heroe_{i.replace(":", "_")}.json', 'w'), indent=1)
        print('medido', i, json.dumps({v: {p: (r['vistas'][v].get(p) or {}).get('alto_quieto') for p in ('claro', 'oscuro')} for v in r['vistas']}))
elif modo == 'monstruos':
    ids = solo or sorted(os.path.basename(p) for p in glob.glob(f'{TOM}/*') if not os.path.basename(p).startswith(('_', 'heroe_')))
    for i in ids:
        r = procesa_monstruo(i)
        json.dump(r, open(f'{R}/med/{i}.json', 'w'), indent=1)
        print('medido', i, json.dumps({v: {p: (r['vistas'][v].get(p) or {}).get('alto_quieto') for p in ('claro', 'oscuro')} for v in r['vistas']}))
else:
    ids = solo or sorted(os.path.basename(p)[6:].replace('_', ':', 1) for p in glob.glob(f'{TOM}/heroe_*'))
    for i in ids:
        r = procesa_heroe(i)
        json.dump(r, open(f'{R}/med/heroe_{i.replace(":", "_")}.json', 'w'), indent=1)
        print('medido', i, json.dumps({v: {p: (r['vistas'][v].get(p) or {}).get('alto_quieto') for p in ('claro', 'oscuro')} for v in r['vistas']}))
