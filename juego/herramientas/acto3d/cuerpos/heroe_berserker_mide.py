"""Los números de los movimientos del berserker, sin dibujar nada (2 ene 2027): TMP3D=<taller> python heroe_berserker_mide.py [clip,...]. Por movimiento: lo que le falta al brazo para llegar (cm), lo que resbalan los pies apoyados (cm), lo más bajo del hierro (cm), cuánto se aparta el filo de su camino
(grados, mientras va a más de 4 m/s), lo más que dobla la muñeca, a cuánto va la hoja en el golpe y lo más justo que pasa el hacha de cada parte del cuerpo (cm, contra cápsulas: negativo es adentro), con su segundo."""
import sys, os, pickle, numpy as np
import heroe_berserker as H
from comun_cuerpos import cu
from gente import qmat, sin_raiz
from heroe_berserker_hacha import capsulas, saca
def mundo(p, c):
    nb = c['q'].shape[1]; q = np.concatenate([c['q'], np.broadcast_to(p.esq.q[nb:p.nb], (len(c['q']), p.nb - nb, 4))], 1) if nb < p.nb else c['q']; T, Q = p.esq.mundo(q, c['r']); T = sin_raiz(p.esq, T, c['r']); i = p.esq.i['arma']; pa = p.esq.p[i]; R = qmat(Q); A = T[:, i] + (np.einsum('fij,fj->fi', R[:, pa], c['pistas']['arma']) if 'arma' in c.get('pistas', {}) else 0); return T, R, A, R[:, i]
def mide(p, c):
    T, R, A, RA = mundo(p, c); T0, Q0 = p.esq.mundo(); R0 = qmat(Q0); ix = p.esq.i; n, fps = len(T), c['fps']; g = lambda y, z: A + np.einsum('fij,j->fi', RA, np.array([0, y, z], float)); O = dict(n=c['n'], dur=c['dur'])
    pts = np.stack([g(y, 0) for y in np.linspace(-.215, .90, 24)] + [g(y, z) for y in (.47, .6, .75, .9) for z in (.08, .16, .225)], 1); O['piso'] = float(pts[..., 1].min() * 100); O['peor'] = {}
    for k, a, b, r in capsulas(p, T, R):
        O['suelo'] = min(O.get('suelo', (99, 0)), (float((np.minimum(a[:, 1], b[:, 1]) - r).min() * 100), float((np.minimum(a[:, 1], b[:, 1]) - r).argmin() / fps))) if k != 'cuernos' and not k.startswith('canilla') else O.get('suelo', (99, 0)); q, _ = saca(pts, a, b, r); v = (float(-q.max() * 100), float(q.argmax() / fps)); O['peor'][k] = min(v, O['peor'].get(k, (99, 0)))
    C = g(.70, .12); v = np.gradient(C, axis=0) * fps; y = RA[..., 1]; v = v - y * (v * y).sum(1)[:, None]; s = np.linalg.norm(v, axis=1); e = [v_ for k_, v_ in c['ev'].items() if (k_.startswith('golpe') and not k_.startswith('golpea') and c['n'] not in ('salto_lobo', 'torrente_sangre')) or (k_ == 'cae' and c['n'] in ('salto_lobo', 'torrente_sangre'))]; tt = np.arange(n) / fps; ra = (s > 3) & np.any([(tt > x - .09) & (tt < x + .05) for x in e], 0) if e else s > 99; f = RA[..., 2]; an = np.degrees(np.arccos(np.clip((v * f).sum(1) / np.maximum(s, 1e-6), -1, 1))); O['filo'] = (float(an[ra].max()) if ra.any() else 0, float(an[ra].mean()) if ra.any() else 0); e = c['ev'].get('golpe', c['ev'].get('suelta')); O['vel'] = float(s[min(n - 1, int(round(e * fps)))]) if e is not None else 0
    O['muneca'] = max((float(x_.max()), float(x_.argmax() / fps)) for x_ in (np.degrees(np.arccos(np.clip((np.einsum('fij,j->fi', R[:, ix[f'hand_{l}']], np.array([0, 1., 0])) * cu.unit(T[:, ix[f'hand_{l}']] - T[:, ix[f'lowerarm_{l}']])).sum(1), -1, 1))) for l in 'lr')); res = 0
    for l in 'lr': b = T[:, ix[f'ball_{l}']]; ap = (b[1:, 1] < .035) & (b[:-1, 1] < .035); res += float(np.linalg.norm((b[1:] - b[:-1])[:, [0, 2]], axis=1)[ap].sum() * 100)
    O['pies'] = res; q = T[:, ix['hand_r']]; O['salto'] = float(np.linalg.norm(np.diff(q, 2, axis=0), axis=1).max() * 100); return O
def dice(O): print(f"{O['n']:16s} {O['dur']:.2f}s pies {O['pies']:5.1f} piso {O['piso']:6.1f} filo {O['filo'][0]:4.0f}/{O['filo'][1]:3.0f} cuerpo {O['suelo'][0]:4.0f}@{O['suelo'][1]:.2f} muñeca {O['muneca'][0]:4.0f}@{O['muneca'][1]:.2f} tirón {O['salto']:4.1f} va {O['vel']:4.1f} | " + ' '.join(f'{k} {v[0]:.0f}@{v[1]:.2f}' for k, v in O['peor'].items() if v[0] < 3))
if __name__ == '__main__':
    p = H.vuelve(); K = pickle.load(open(f'{p.D}/clips.pkl', 'rb')); solo = sys.argv[1].split(',') if len(sys.argv) > 1 else None
    for c in K:
        if solo is None or any(c['n'] == s or (s.endswith('*') and c['n'].startswith(s[:-1])) for s in solo): dice(mide(p, c))
