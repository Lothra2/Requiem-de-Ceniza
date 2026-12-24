"""Los íconos de los objetos pintados al óleo (24 dic 2026, Rick: "que las imágenes de los objetos y poderes quiero también queden AAA"). El motor 3D pone la forma en neutro (objetos.mts, una
por forma: ui/oleo_forma.ts) y el pintor libre la pinta encima, imagen a imagen. El juego le devuelve los colores de cada pieza (ui/oleo_objetos.ts).
Uso: objetos.py lista <sale.json> <claves separadas por coma | todo> <fuerza:semilla,...>   (encargos para /tmp/sd/tandas.py)
     objetos.py junta [claves]     (recorta lo pintado y lo deja en public_prueba/mov/extra/iconos/obj/<clave>.<huella>.webp: a la izquierda la pintura, a la derecha, en el alfa y a la mitad, qué zona es cada punto; índice en objetos.json)"""
import glob, hashlib, json, os, sys, numpy as np
from PIL import Image
R = os.path.dirname(os.path.abspath(__file__)); SAL = os.path.join(R, '../../public_prueba/mov/extra/iconos/obj'); MO = '/tmp/sd/objetos/molde'; PI = '/tmp/sd/objetos/pinta'; LI = '/tmp/sd/objetos/lienzo'; FO = '/tmp/w/formas.json'
FIN = ', single object centered on a plain dark background, game inventory icon, dark fantasy oil painting, dramatic rim light, highly detailed, sharp focus'
ARMA = dict(espada='an ornate gothic one-handed sword, polished steel blade with a fuller, leather wrapped grip, engraved crossguard', mandoble='a massive gothic two-handed greatsword, long steel blade, engraved crossguard, leather wrapped grip', daga='a slim gothic dagger, steel blade, leather grip', martillo='a heavy steel warhammer with a wooden shaft wrapped in leather', maza_estrella='a spiked morning star mace, steel head, wooden shaft', maza='a flanged steel mace, engraved, leather grip', alabarda='a long steel halberd with a wooden shaft', garras='a clawed steel gauntlet weapon with three curved blades and leather straps', mangual='a flail with a spiked iron ball on a chain and a wooden handle', lanza='a long spear with a leaf shaped steel head and a wooden shaft', guadana='a grim reaper scythe, long curved steel blade, dark wooden shaft', cimitarra='a curved scimitar, steel blade, leather grip, engraved guard', estoque='a slender rapier with an ornate steel swept hilt', jabalina='a steel tipped javelin with a wooden shaft', varita='an old carved wooden magic wand with a pale crystal at the tip', baculo='a carved wooden wizard staff with a pale crystal at the top', ballesta='a medieval wooden crossbow with steel fittings', cetro='an ornate royal steel scepter with a pale gem', katar='a steel katar punch dagger with an engraved handle', katana='a katana, polished steel blade, wrapped grip', arco_corto='a short wooden recurve bow with a leather grip', tridente='a steel trident with a wooden shaft', arco_largo='a tall wooden longbow with a leather grip', orbe_mano='a pale crystal orb held in a steel claw mount', gran_baculo='a great wizard staff, carved dark wood and steel, large pale crystal on top', hoz='a curved steel sickle with a wooden handle', hacha='a steel battle axe with a wooden handle wrapped in leather', frasco='an alchemist glass flask with a cork and leather straps, pale liquid', cestus='an iron studded leather cestus gauntlet', hacha_doble='a double bladed steel battle axe with a leather wrapped wooden handle', arco='a wooden recurve bow with a leather grip', falcata='a falcata, curved steel blade', lanza_dragon='an ornate dragon lance, steel and carved bone')
LIN = dict(placas='polished steel plate', malla='steel chainmail', cuero='dark gray worn leather', tachonado='studded gray leather', tela='gray heavy cloth', hueso='carved bone', legendario='ornate engraved legendary steel', ahogada='barnacled sea-worn metal and shells', celestial='white marble and gold filigree', escamas='overlapping steel scales', demoniaca='dark demonic horned metal', draconica='dragon scale and horn', elfica='elegant leaf-shaped elven steel', sagrado='holy engraved silver', oscuro='blackened iron')
VAR = dict(pieles='with a thick gray fur mantle', puas='with sharp steel spikes', camisa='a simple shirt', habito='a monk habit with a rope belt', vestido='a noble gothic gown', tunica='a long tunic', gran_yelmo='great helm', astado='horned helm', ciervo='stag skull helm with antlers', mascara='full face mask helm', gorro='cap', bacinete='bascinet helm with pointed visor', celada='sallet helm', cofia='mail coif', abierto='open faced helm', nasal='nasal helm', calavera='skull helm', capucha='hood', turbante='turban', rodela='small round buckler', banda='wide band', colgante='pendant')
GEMA = dict(emerald='green emerald', skull='small bone skull', topaz='golden topaz', ruby='red ruby', sapphire='blue sapphire', diamond='clear white diamond', amethyst='purple amethyst'); GN = ['', 'a chipped rough', 'a flawed', 'a clean cut', 'a flawless brilliant', 'a perfect glowing radiant']
PROPIO = dict(relicario_oria='an ornate silver reliquary casket shaped like a tiny gothic chapel, gold trim, gold cross on top, red ruby, glowing ember light inside three arched windows', trofeo_ceniza_pozo='an old cracked clay urn full of gray ashes, one glowing ember crack, thin smoke rising', trofeo_sombra_rey='a glass bottle with a golden stopper, glowing violet mist inside, the black silhouette of a crowned king trapped inside pressing his hands against the glass', trofeo_diente_madre='a huge cracked human molar tooth, yellowed ivory enamel, two long roots with bloody red tips', cirio_abad='a thick white wax altar candle with a small golden cross, burning flame, melted wax, brass dish', thor_collar='a thick brown leather dog collar with steel studs and a round golden medallion with a glowing paw print', thor_barda='a tan war hound standing in profile wearing steel plate barding with golden trim, spiked gorget, red gem on the chest')
POC = dict(health='red healing potion', mana='blue mana potion', antidoto='pale green antidote', thawing='amber warming potion', aguante='white milky stamina potion', rejuv='purple rejuvenation potion')
def pedido(d):
    if 'arma' in d: return ARMA[d['arma']['tipo']] + (', set with a pale gem' if d['arma'].get('gema') else '') + FIN
    p, l, v, n = d['pieza'], LIN.get(d.get('linea'), ''), d.get('variante'), int(d.get('nivel') or 1); rico = ['', 'plain old ', 'sturdy ', 'finely made ', 'ornate engraved ', 'legendary ornate engraved '][min(5, n)]; ge = ', set with a pale gem' if d.get('gema') else ''
    if p == 'gema': return f'{GN[min(5, n)]} {GEMA.get(v, "crystal")}' + (', glowing eye sockets' if v == 'skull' and n > 3 else ', faceted, inner light') + FIN
    if p == 'runa': return 'an ancient weathered rune stone tablet, chipped slate, one deeply carved norse rune glowing pale blue' + FIN
    if p == 'propio': return PROPIO[v] + FIN
    if p == 'llave': return 'an old heavy iron skeleton key with an ornate round bow, worn dark metal' + FIN
    if p == 'talisman': return ('an old wax candle melted on a small brass holder, tiny flame, relic' if v == 'cera' else 'a small shrunken bone skull talisman with cords and beads') + FIN
    if p == 'pocion': return ('a glass vial of ' + POC.get(v, 'burning orange liquid, fire flask' if v == '#ff6a20' else 'bubbling toxic green liquid, poison flask') + ', cork stopper, wax seal, glowing liquid') + FIN
    if p == 'pergamino': return ('a rolled parchment scroll with a glowing blue portal sigil, wax seal' if v == 'portal' else 'a rolled parchment scroll with a red wax seal and arcane writing') + FIN
    if p == 'libro': return f'a {rico}old leather bound grimoire with metal corners and clasps' + FIN
    if p == 'orbe': return f'a {rico}pale crystal orb in a steel mount, swirling light inside' + FIN
    if p in ('hacha', 'hacha_doble'): return ARMA[p] + FIN
    que = dict(anillo='metal ring', guantes='pair of gauntlets', pecho='body armor, chest piece', amuleto='amulet necklace', cinturon='belt with a metal buckle', casco='helmet', botas='pair of tall boots', escudo_torre='tower shield', corona='crown', escudo_cometa='kite shield', capucha='hood', escudo_redondo='round shield').get(p, p)
    mat = l if p not in ('anillo', 'amuleto', 'corona') else 'pale silver'; va = VAR.get(v, '')
    if p == 'casco' and va: que = va
    elif p == 'capucha' and va: que = va
    elif p == 'pecho' and v in ('camisa', 'habito', 'vestido', 'tunica'): que = va; va = ''
    elif va: que += ', ' + va
    return f'a {rico}{que}, made of {mat}{ge}' + FIN
def caja(d, w, h):
    """El lienzo de cada molde y dónde va adentro: cuadrado de 512 para lo que cabe en un cuadro y, para lo largo (las armas), de pie y a 832 de alto: finas y a 512 la hoja no le da al pintor."""
    if not ('arma' in d or d['pieza'].startswith('hacha')): W = H = 512; e = min(452 / h, 452 / w)
    else:
        # (tres lienzos y no más: el pintor arma su memoria para cada tamaño nuevo)
        W, H = (320, 896) if w / h <= .32 else (448, 896) if w / h <= .47 else (640, 704); e = min((H - 64) / h, (W - 56) / w)
    w2, h2 = max(1, round(w * e)), max(1, round(h * e)); return W, H, (W - w2) // 2, (H - h2) // 2, w2, h2
def fondo(W, H): Y, X = np.mgrid[0:H, 0:W]; g = np.clip(1 - np.hypot((X - W / 2) / W, (Y - H * .47) / H) / .74, 0, 1)[..., None]; return np.float32([14, 13, 17]) + g * np.float32([26, 23, 28])
def lienzo(k, d):
    """El molde en su lienzo: fondo oscuro con un pelo de luz detrás."""
    os.makedirs(LI, exist_ok=True); f = f'{LI}/{k}.png'; m = Image.open(f'{MO}/{k}.png').convert('RGBA'); W, H, x, y, w2, h2 = caja(d, *m.size); b = Image.fromarray(fondo(W, H).astype(np.uint8)); m = m.resize((w2, h2), Image.LANCZOS); b.paste(m, (x, y), m); b.save(f); return f, W, H
sua = lambda v, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1)); lum = lambda a: a @ np.float32([.3, .59, .11])
CLASE = np.float32([[0, 0, 0], [255, 0, 0], [0, 255, 0], [0, 0, 255], [255, 255, 0], [255, 0, 255]])  # (en el orden de ZONAS de ui/oleo_forma.ts)
def junta(k, x, f, s):
    """Lo pintado, recortado: el canto sale del molde y de lo que el pintor sacó afuera de él (un cuerno, un pliegue), sin el halo del fondo. Lo que se tiñe queda casi gris: el color se lo pone el juego."""
    d = x['d']; p = Image.open(f'{PI}/{k}__{f}_{s}.png').convert('RGB'); m = Image.open(f'{MO}/{k}.png').convert('RGBA'); W, H, x0, y0, w2, h2 = caja(d, *m.size); P = np.asarray(p, np.float32); A = np.zeros((H, W), np.float32); A[y0:y0 + h2, x0:x0 + w2] = np.asarray(m.resize((w2, h2), Image.LANCZOS))[..., 3] / 255.
    r = max(5, round(max(w2, h2) * .030)); e = lambda q: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * q + 1, 2 * q + 1)); cerca = cv2.dilate(A, e(r)); lejos = cv2.dilate(A, e(r * 2)) < .02; w = cv2.GaussianBlur(lejos.astype(np.float32), (0, 0), 26) + 1e-4; F = np.dstack([cv2.GaussianBlur(P[..., i] * lejos, (0, 0), 26) / w for i in range(3)])
    dif = np.abs(P - F).max(2); hay = sua(cv2.GaussianBlur(dif, (0, 0), .7), 14, 38); den = cv2.erode(A, e(max(2, r // 3)))
    # (lo oscuro sobre lo oscuro, la cota de un yelmo o la boca de un guante, no se separa por color solo: lo decide el corte por colores y bordes, arrancando del molde)
    c = np.full((H, W), cv2.GC_BGD, np.uint8); c[cerca > .3] = cv2.GC_PR_BGD; c[(A > .5) & (hay > .10)] = cv2.GC_PR_FGD; c[(den > .5) & (hay > .10)] = cv2.GC_PR_FGD; c[(cerca > .3) & (hay > .85)] = cv2.GC_PR_FGD; c[(den > .5) & (hay > .85)] = cv2.GC_FGD; c[lejos] = cv2.GC_BGD
    try: g = np.zeros((1, 65)); q = np.zeros((1, 65)); cv2.setRNGSeed(5); cv2.grabCut(np.clip(P * 1.5, 0, 255).astype(np.uint8)[..., ::-1].copy(), c, None, g, q, 4, cv2.GC_INIT_WITH_MASK); gc = ((c == cv2.GC_FGD) | (c == cv2.GC_PR_FGD)).astype(np.float32)
    except cv2.error: gc = (den > .5).astype(np.float32)
    if gc.sum() < .55 * (A > .5).sum(): gc = np.maximum(gc, (den > .5).astype(np.float32))
    gc = cv2.morphologyEx(gc, cv2.MORPH_OPEN, e(2)); gc = cv2.morphologyEx(gc, cv2.MORPH_CLOSE, e(3)); so = cv2.GaussianBlur(gc, (0, 0), 1.1); a = np.maximum(so, np.minimum(hay, cv2.GaussianBlur(cv2.dilate(gc, e(2)), (0, 0), 1.0)))
    # (las islas sueltas del fondo se van y los huecos chicos de adentro se llenan: sombras tan oscuras como el fondo)
    n, lab, st, _ = cv2.connectedComponentsWithStats((a > .35).astype(np.uint8), connectivity=8); ok = np.zeros(n, bool); ok[1:] = [(st[i, 4] > .02 * st[1:, 4].max()) and (A[lab == i] > .5).mean() > .15 for i in range(1, n)]; a = a * cv2.GaussianBlur(cv2.dilate(ok[lab].astype(np.float32), e(2)), (0, 0), .8)
    hue = cv2.connectedComponentsWithStats((a < .5).astype(np.uint8), connectivity=4); 
    for i in range(1, hue[0]):
        if hue[2][i, 4] < .004 * W * H and (A[hue[1] == i] > .5).mean() > .6: a[hue[1] == i] = 1
    a = np.clip(a * 1.04 - .02, 0, 1)
    z = np.zeros((H, W), np.uint8); fz = f'/tmp/sd/objetos/zona/{k}.png'
    if os.path.exists(fz):
        q = np.asarray(Image.open(fz).convert('RGBA').resize((w2, h2), Image.NEAREST), np.float32); c = np.linalg.norm(q[..., None, :3] - CLASE[None, None], axis=3).argmin(2).astype(np.uint8); c[q[..., 3] < 100] = 255; g = np.full((H, W), 255, np.uint8); g[y0:y0 + h2, x0:x0 + w2] = c
        # (lo que el pintor sacó afuera del molde es de la zona que tiene más cerca)
        _, il = cv2.distanceTransformWithLabels((g == 255).astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL); ys, xs = np.nonzero(g != 255); lut = np.zeros(il.max() + 1, np.uint8); lut[il[ys, xs]] = g[ys, xs]; z = cv2.medianBlur(lut[il], 5)
        # (y lo que el pintor hizo dorado, o una piedra de color, en una pieza gris, se queda como lo pintó)
        if 'arma' not in d or d['arma'].get('nivel'): mx, mn = P.max(2), P.min(2); sat = cv2.GaussianBlur((mx - mn) / np.maximum(mx, 24), (0, 0), 1.5); viva = cv2.morphologyEx(((sat > .42) & (mx > 60)).astype(np.uint8), cv2.MORPH_CLOSE, e(2)); z[(viva > 0) & (z > 0)] = 0
        t = cv2.GaussianBlur(((z == 1) & ('arma' not in d)).astype(np.float32) + (z == 2) + (z == 3) + (z == 4) + (z == 5), (0, 0), 1.2)[..., None]; P = P * (1 - .82 * t) + lum(P)[..., None] * .82 * t
    # (el color de debajo del canto no trae el fondo oscuro: se corre desde adentro)
    y1, x1 = np.nonzero(a > .04); y1, y2, x1, x2 = y1.min(), y1.max() + 1, x1.min(), x1.max() + 1; so = (a > .92).astype(np.float32); w = cv2.GaussianBlur(so, (0, 0), 2.2) + 1e-4; D = np.dstack([cv2.GaussianBlur(P[..., i] * so, (0, 0), 2.2) / w for i in range(3)]); u = np.clip(a[..., None] * 1.15, 0, 1) ** 2; P = np.where(w[..., None] > .02, P * u + D * (1 - u), P)
    P, a, z = P[y1:y2, x1:x2], a[y1:y2, x1:x2], z[y1:y2, x1:x2]; hh, ww = a.shape; e = min(1, 146 * x['h'] / hh, 146 * x['w'] / ww); W2, H2 = max(8, round(ww * e)), max(8, round(hh * e)); pm = cv2.resize(np.dstack([P * a[..., None], a * 255]), (W2, H2), interpolation=cv2.INTER_AREA); q = pm[..., :3] / np.maximum(pm[..., 3:] / 255, 1e-3)
    # (un pelo más de luz y de filo: en la casilla se ve chico y sobre oscuro)
    v = np.percentile(q[pm[..., 3] > 200].max(1), 97) if (pm[..., 3] > 200).any() else 200; q = q * np.clip(222 / max(60, v), .95, 1.45); q = np.clip(q + (q - cv2.GaussianBlur(q, (0, 0), 1.1)) * .45, 0, 255)
    zw, zh = (W2 + 1) // 2, (H2 + 1) // 2; zz = cv2.resize(z, (zw, zh), interpolation=cv2.INTER_NEAREST); o = np.zeros((H2, W2 + zw, 4), np.uint8); o[:, :W2] = np.dstack([q, pm[..., 3]]).clip(0, 255).astype(np.uint8); o[:zh, W2:, 3] = zz * 51
    os.makedirs(SAL, exist_ok=True); t = f'{SAL}/_{k}.webp'; Image.fromarray(o, 'RGBA').save(t, quality=90, method=6, alpha_quality=100); n = f'{k}.{hashlib.md5(open(t, "rb").read()).hexdigest()[:6]}.webp'
    for v in glob.glob(f'{SAL}/{glob.escape(k)}.*.webp'): os.remove(v)
    os.replace(t, f'{SAL}/{n}'); return [n, W2, H2]
if __name__ == '__main__':
    F = {x['k']: x for x in json.load(open(FO))}; o = sys.argv[1]
    if o == 'lista':
        ks = [k for k in F if os.path.exists(f'{MO}/{k}.png')] if sys.argv[3] == 'todo' else sys.argv[3].split(','); J = []
        for fs in sys.argv[4].split(','):
            f, s = fs.split(':')
            for k in ks:
                sale = f'{PI}/{k}__{f}_{s}.png'
                if os.path.exists(sale): continue
                de, W, H = lienzo(k, F[k]['d']); J.append(dict(id=f'obj_{k}_{f}_{s}', que=pedido(F[k]['d']), semilla=int(s), n=6, guia=8.0, w=W, h=H, de=de, fuerza=float(f) / 100, sale=sale))
        J.sort(key=lambda j: (j['w'], j['h'])); json.dump(J, open(sys.argv[2], 'w')); print(len(J), 'encargos')
    else:
        # junta [claves] : la que va de cada forma la dice elegidos_obj.json ({"clave": "57_1"}); si no está ahí, la primera de ORDEN que exista
        import cv2; globals()['cv2'] = cv2; el = json.load(open(f'{R}/elegidos_obj.json')) if os.path.exists(f'{R}/elegidos_obj.json') else {}; ix = f'{SAL}/../objetos.json'; I = json.load(open(ix)) if os.path.exists(ix) else {}; ks = sys.argv[2].split(',') if len(sys.argv) > 2 else list(F); ORDEN = os.environ.get('ORDEN', '56_1,57_1,50_1,42_1').split(','); n = 0
        for k in ks:
            v = next((q for q in ([el[k]] if k in el else []) + ORDEN if os.path.exists(f'{PI}/{k}__{q}.png')), None)
            if not v: continue
            try: I[k] = junta(k, F[k], *v.split('_')); n += 1
            except Exception as err: print('MAL', k, repr(err)[:160])
        json.dump({k: I[k] for k in sorted(I)}, open(ix, 'w'), separators=(',', ':')); print(n, 'juntadas de', len(I), 'en el índice', sum(os.path.getsize(q) for q in glob.glob(f'{SAL}/*.webp')) // 1024, 'KB')
