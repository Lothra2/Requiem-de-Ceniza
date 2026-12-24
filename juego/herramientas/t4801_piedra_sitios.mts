// «La piedra boca abajo» sin navegador (24 dic 2026): entra a cada zona del hilo en muchas semillas, con las otras misiones de esa zona empezadas, y revisa que
// cada huella esté entera, que las que van juntas vayan juntas, que se llegue a leerlas, que no le corten el paso a nadie, que nada las tape y que no caigan
// sobre una trampa ni sobre lo de otra misión. Y que la última fogata tenga sitio para los cinco. Correrla después de tocar la generación o las piezas.
//   npx tsx juego/herramientas/t4801_piedra_sitios.mts [semillas]     (con 40, unos 2 minutos; termina en BIEN o MAL)
import { createServer } from 'vite';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';
const nada: any = new Proxy(function () {}, { get: (_t, k) => (k === Symbol.toPrimitive ? () => 0 : nada), apply: () => nada, construct: () => nada });
(globalThis as any).document ??= nada; (globalThis as any).window ??= globalThis;
const raiz = fileURLToPath(new URL('..', import.meta.url)), N = +(process.argv[2] || 40);
const sv = await createServer({ root: raiz, configFile: false, logLevel: 'error', server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
const de = (f: string) => sv.ssrLoadModule('/src/' + f), HE = await de('juego/heroe.ts'), MU = await de('juego/mundo.ts'), HI = await de('juego/historia.ts'), PI = await de('juego/piedra.ts'), TX = await de('mundo/piedra.ts'), AC = await de('mundo/actos.ts'), SI = await de('mundo/siluetas.ts'), ST = await de('juego/sitios.ts');
const CAJAS = JSON.parse(readFileSync(raiz + '/src/mundo/cajas_sprite.json', 'utf8'));
type R4 = [number, number, number, number];
const rect = (o: any): R4 | null => { const c = CAJAS[o.id + '|' + o.v]; if (!c) return null; const X = (o.cx - o.cy) * 16 - c[2], Y = (o.cx + o.cy + 1) * 8 - c[3]; return [X, Y, X + c[0], Y + c[1]]; };
const region = (r: R4) => { const xs: number[] = [], ys: number[] = []; for (let y = r[1] + 4; y < r[3] - 3; y += 6) for (let x = r[0] + 6; x < r[2] - 9; x += 6) { xs.push(x); ys.push(y); } return { x: Float32Array.from(xs), y: Float32Array.from(ys), x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) }; };
const plano = (o: any) => !!ST.defPieza(o.id)?.plano, prof = (o: any) => o.cx + o.cy + (o.hw + o.hh) / 2 - 1;
/** Las celdas a las que se llega caminando desde cualquier puerta. */
const alcance = (z: any) => { const { W, H } = z, a = new Uint8Array(W * H), q: number[] = []; for (const [x, y] of Object.values(z.entradas) as [number, number][]) { const i = Math.floor(y) * W + Math.floor(x); if (!a[i]) { a[i] = 1; q.push(i); } } for (let k = 0; k < q.length; k++) { const i = q[k], x = i % W, y = (i / W) | 0; for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + u, Y = y + v, n = Y * W + X; if (X >= 0 && Y >= 0 && X < W && Y < H && !a[n] && (z.bloq[n] === 0 || z.bloq[n] === 3)) { a[n] = 1; q.push(n); } } } return a; };
/** Un muro se pinta por franjas, cada una con la profundidad de su celda (escena.ts): solo tapa al que está del otro lado. */
const ladoDeAca = (q: any, x: number, y: number) => Math.max(q.hw, q.hh) >= 3 && Math.min(q.hw, q.hh) <= Math.max(q.hw, q.hh) / 2 && (q.hw > q.hh ? y > q.cy : x > q.cx);
const medio = (l: number[]) => (l.length ? [...l].sort((a, b) => a - b)[l.length >> 1] : 0); let malas = 0;
const heroe = (id: string, nivel: number, mas: object = {}) => { const d = Object.assign(HE.nuevoHeroe('arcanista', 'Sim'), { id, nivel }, mas); MU.olvidarZonas(); return MU.crearJuego(d, 0); };

for (const zid of [...new Set(TX.HUELLAS.map((h: any) => h.zona))] as string[]) {
  const hs = TX.HUELLAS.filter((h: any) => h.zona === zid), otras = AC.MISIONES.filter((m: any) => m.objetivo.zona === zid && m.id !== PI.MISION_PIEDRA).map((m: any) => m.id), ms: number[] = [], lejos: number[] = []; let mal = 0;
  for (let s = 0; s < N; s++) {
    const j = heroe('sitio' + s, 20); for (const m of otras) j.heroe.d.misiones[m] = 1; const salidas = AC.ZONAS[zid].salidas; MU.entrarZona(j, zid, 'salida_' + salidas[s % salidas.length].destino);
    const z = j.zona, antes = alcance(z), habia = new Set(z.objetos), t0 = performance.now(); HI.historiaEntrar(j); ms.push(performance.now() - t0);
    const despues = alcance(z), zp = PI.piedraDe(z), p: string[] = [], suyos = (Object.values(zp?.piezas ?? {}) as any[][]).flat(), debajo = new Set<number>();
    for (const h of hs) {
      const l = zp?.piezas[h.id] ?? [], c = zp?.sitios[h.id]; if (!c || l.length !== 1 + (h.con ?? []).length) { p.push('falta ' + h.id); continue; }
      if (typeof h.sitio === 'object') { const b = zp.sitios[h.sitio.cerca]; if (!b || Math.hypot(c[0] - b[0] - h.sitio.dx, c[1] - b[1] - h.sitio.dy) > 0.1) p.push(h.id + ' no está junto a ' + h.sitio.cerca); }
      if (h.sitio === 'desvio') { const q = (z.lugares ?? []).find((l: any) => l.papel === 'desvio'); if (q) lejos.push(Math.hypot(q.cx - c[0], q.cy - c[1])); }
    }
    for (const o of z.objetos) if (!habia.has(o) && o.bloquea) for (let b = Math.round(o.cy - (o.hh - 1) / 2), B = b + o.hh; b < B; b++) for (let a = Math.round(o.cx - (o.hw - 1) / 2), A = a + o.hw; a < A; a++) debajo.add(b * z.W + a);
    let corta = 0; antes.forEach((v, i) => { if (v && !despues[i] && !debajo.has(i)) corta++; }); if (corta) p.push(`corta ${corta} celdas`);
    for (const o of suyos) {
      let llega = false; for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) if (Math.hypot(a, b) <= 2 && despues[(Math.round(o.cy) + b) * z.W + Math.round(o.cx) + a]) llega = true; if (!llega) p.push(`no se llega a ${o.id}`);
      const r = rect(o); if (!r) { p.push(`sin caja de dibujo: ${o.id}|${o.v}`); continue; } const cerca = z.objetos.filter((q: any) => !suyos.includes(q) && Math.abs(q.cx - o.cx) < 30 && Math.abs(q.cy - o.cy) < 30 && !ladoDeAca(q, o.cx, o.cy));
      const k = SI.cubierta(region(r), prof(o), cerca, plano); if (k > 0.4) p.push(`${o.id} tapada ${Math.round(k * 100)} %`);
      for (const q of cerca) { if (q.capa === 'trampa' && Math.hypot(q.cx + (q.hw - 1) / 2 - o.cx, q.cy + (q.hh - 1) / 2 - o.cy) < 1 + Math.max(q.hw, q.hh) / 2) p.push(`${o.id} sobre una trampa`); if (q.dato?.mision && Math.hypot(q.cx - o.cx, q.cy - o.cy) < 2.5) p.push(`${o.id} con lo de ${q.dato.mision} encima`); }
    }
    if (p.length) { mal++; console.log(zid, s, p.join(' | ')); }
  }
  malas += mal; console.log(`${zid} (${hs.map((h: any) => h.id).join(', ')}) con ${otras.join(', ') || 'ninguna otra misión'}: ${N - mal} de ${N} bien${lejos.length ? `, a ${medio(lejos).toFixed(0)} casillas del rincón escondido (la que más, ${Math.max(...lejos).toFixed(0)})` : ''}, ${medio(ms).toFixed(0)} ms`);
}
// la última fogata, con todos
{
  const zid = 'a7_escaleras', ms: number[] = [], baja: number[] = [], salen: number[] = []; let mal = 0;
  for (let s = 0; s < N; s++) {
    const j = heroe('final' + s, 60, { acto: 7, misiones: { m1_hambre: 3 }, decisiones: { piedra: 'perdonar', vigdis: 'salvar' }, elecciones: { m1_reliquia: 0, m2_nombres: 0, m3_tunde: 0 } }); MU.entrarZona(j, zid, 'arriba');
    const n0 = j.monstruos.length, t0 = performance.now(); HI.historiaEntrar(j); ms.push(performance.now() - t0); const z = j.zona, f = z.fogataPiedra, p: string[] = []; if (!f) { mal++; console.log(zid, s, 'sin sitio'); continue; }
    salen.push(n0 - j.monstruos.length); const a = alcance(z), sa = z.salidas.find((q: any) => q.destino === 'a7_trono'); baja.push(Math.hypot(sa.cx - f.x, sa.cy - f.y)); const g = j.npcs.filter((n: any) => n.miraA); if (g.length !== 5) p.push(`hay ${g.length} de 5`);
    for (const n of g) {
      if (!a[Math.floor(n.y) * z.W + Math.floor(n.x)]) p.push(`${n.npc} donde no se llega`); if (g.some((q: any) => q !== n && Math.hypot(q.x - n.x, q.y - n.y) < 1)) p.push(`${n.npc} encima de otro`);
      const k = SI.cubierta(SI.regionCuerpo(n.x, n.y), n.x + n.y, z.objetos.filter((q: any) => Math.abs(q.cx - n.x) < 30 && Math.abs(q.cy - n.y) < 30 && q.capa !== 'fogata' && !ladoDeAca(q, n.x, n.y)), plano); if (k > 0.4) p.push(`${n.npc} tapado ${Math.round(k * 100)} %`);
    }
    if (p.length) { mal++; console.log(zid, s, p.join(' | ')); }
  }
  malas += mal; console.log(`${zid} (la última fogata): ${N - mal} de ${N} bien, a ${medio(baja).toFixed(0)} casillas de la bajada, se apartan ${medio(salen)} monstruos (lo más, ${Math.max(...salen)}), ${medio(ms).toFixed(0)} ms`);
}
console.log(malas ? `MAL ${malas}` : 'BIEN'); await sv.close(); process.exit(malas ? 1 : 0);
