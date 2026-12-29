"""Cómo camina y corre un héroe, en números y sin abrir el navegador (29 dic 2026, Rick: «Lavit corre como raro, no tiene movimiento en ropas»). Lee el .c3d del juego. Unos segundos.

    python mide_marcha.py [héroe ...]          sin nada: los tres que hay

Por marcha: lo que barre cada pie adelante y atrás, la velocidad del pie apoyado (zancada sin patinar), lo que se mueven las manos, lo que sube y baja la cadera, lo que se inclina, y lo que recorre la punta de cada cosa que cuelga
con el atraso de esa punta contra su raíz, en partes de un ciclo de andar (una tela de verdad va atrasada: si da 0, es una tabla). Un clip puede traer dos o tres ciclos (los dicen sus eventos `pie_dr` y `pie_tr`). Todo en cm respecto de la cadera. Se mira junto con `mira_ropa.py lamina`: los números no aprueban solos."""
import os, sys, numpy as np, mira_ropa as R
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../acto1/cuerpos/'); amp = lambda a: float(np.linalg.norm(np.ptp(a, axis=0))) * 100
def atraso(r, p):
    """Cuánto del ciclo tarda la punta en repetir lo que hace la raíz (0 a 1), por correlación en el eje en que más se mueve."""
    k = int(np.argmax(np.ptp(p, axis=0))); a, b = r[:, k] - r[:, k].mean(), p[:, k] - p[:, k].mean(); n = len(a); return int(np.argmax([float(a @ np.roll(b, -i)) for i in range(n)])) / n if a.std() > 1e-4 else 0.
for n in sys.argv[1:] or ['arcanista', 'monje', 'alquimista']:
    s = R.Ropa(D + n + '.c3d', {'cabeza'}); H = [h['n'] for h in s.H]; fam = {}
    for i, h in enumerate(H):
        if h.startswith(('tela_', 'cuelga_', 'pelo_')) and not h.startswith('tela_ropa'): fam.setdefault(h.rsplit('_', 1)[0], []).append(i)
    for cl in ('caminar', 'correr'):
        c = s.C[cl]; P = []
        for f in range(c['cuadros']): s.pose(c, f); P.append(s.mundo.copy())
        P = np.array(P); pel = P[:, s.i['pelvis']]; Q = P - pel[:, None]; dt = c['dur'] / (len(P) - 1); pie = []; ci = 1 + ('pie_dr' in c['ev']) + ('pie_tr' in c['ev'])
        for k in ('foot_l', 'foot_r'):
            p = P[:, s.i[k]]; piso = p[:, 1] < p[:, 1].min() + .035; v = np.linalg.norm(np.diff(p[:, [0, 2]], axis=0), axis=1) / dt; m = piso[:-1] & piso[1:]; pie.append((round(float(np.ptp(Q[:, s.i[k], 2])) * 100), round(float(np.median(v[m])) * c['dur'], 2) if m.any() else None))
        sp = Q[:, s.i['spine_03']]; print(f"{n} {cl} ({c['dur']:.2f} s{f', {ci} ciclos' if ci > 1 else ''}): barre el pie {pie[0][0]} y {pie[1][0]} cm, zancada sin patinar {pie[0][1]} y {pie[1][1]} m, manos {amp(Q[:, s.i['hand_l']]):.0f} y {amp(Q[:, s.i['hand_r']]):.0f}, cadera sube {np.ptp(pel[:, 1]) * 100:.1f}, inclina {np.degrees(np.arctan2(np.linalg.norm(sp[:, [0, 2]], axis=1), sp[:, 1])).mean():.0f}°")
        print('   cuelga:', ', '.join(f"{b} {amp(Q[:, I[-1]]):.0f}" + (f" ({atraso(Q[:, I[0]], Q[:, I[-1]]) * ci % 1:.2f})" if len(I) > 1 else '') for b, I in fam.items()))
