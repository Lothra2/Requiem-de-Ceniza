// El cartel de cada vuelta al juego: la hoguera del Refugio a la altura de los ojos, con ella de espaldas mirando el fuego y el campamento encendido alrededor. Al tocar se da vuelta, la cámara sube (la misma grúa de la
// llegada, entrada3d.ts) y ya se está jugando. La primera vez de todas la llegada es la del Páramo.
import * as T from 'three';
import type { Juego } from '../juego/mundo';
import type { Mundo3D } from './escena3d';
import { Entrada3D, ss } from './entrada3d';

export class Fogata3D extends Entrada3D {
  private mira: number; private yo = 0;
  constructor(M: Mundo3D, j: Juego, fuego: [number, number]) {
    super(M, null, j); this.mira = Math.atan2(fuego[0] - this.x, fuego[1] - this.z); this.tomas = [{ t: 0, f: 5, d: 0.9, a: 2.6, az: 27, el: 2.4, D: 19, fov: 44, baja: 0.22 }, { t: 0.7, f: 4.6, d: 0.7, a: 2.6, az: 23, el: 3, D: 17.5, fov: 43, baja: 0.18 }]; this.hito = { sube: 0.75, fin: 3.7, nombre: [1.1, 1.8, 3.3, 4] };
    const th = j.monstruos.find((m) => (m as any).invocaId === 'thor'); if (th) { const v = this.en(1.6, 3.1, 0); th.x = v.x; th.y = v.z; th.dir = 'n' as any; th.acc = 'quieto'; }
  }
  override paso(dt: number, j: Juego) {
    this.t += dt; this.yo += dt; const M = this.M, t = this.t, H = M.heroe; j.heroe.x = this.x; j.heroe.y = this.z; j.heroe.dir = 's' as any; j.heroe.acc = 'quieto'; M.varaLuz = 0.55 + 0.45 * ss(0.6, 1.6, t);
    if (H) { let g = Math.PI / 4 - this.mira; g = Math.atan2(Math.sin(g), Math.cos(g)); const du = (H.c.md.clips.get('quieto') as any)?.dur ?? 4; H.actua = t < 1.9 ? { clip: 'quieto', t: this.yo % du, giro: this.mira + g * ss(0.7, 1.6, t) } : null; }
    this.una('sopla', 0.7, () => { const v = this.en(9, 0.6, 1.4); M.poder.chispas(v.x, v.y, v.z, 60, 4, [7, 3.4, 0.9], { dur: 1.6, gr: -1.5 }); this.suena?.('prende', 0.6); }); M.vistaCine = this.t < this.hito.fin;
  }
  override fuego(o: T.Vector4) { const v = this.en(60, -14, 0); o.set(v.x - this.cam.position.x, 0, v.z - this.cam.position.z, 0.35 * (1 - this.S)); return o; }
}
