// Edificios especiales limpios (23 dic 2026, Rick: "que no estén montados sobre otras cosas"). En los mundos abiertos y los pueblos mide, por cada monumento, hito, casa, boca y
// carpa grande: qué le pisa la huella, cuánto de su dibujo queda detrás de otra cosa que no es suya y si se apoya en el agua. Sin navegador.
// Uso: node juego/herramientas/t4142_edificios.mjs [etiqueta] [semillas]   (SOLO=a2_ruinas  BANDERAS=__x  N=40)
import { createServer } from 'vite';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';

const raiz = fileURLToPath(new URL('..', import.meta.url));
const etiqueta = process.argv[2] || 'ahora', semillas = (process.argv[3] || '12345,777,4242').split(',').map(Number);
const DIR = `/tmp/requiem-pruebas/edificios/${etiqueta}`; fs.mkdirSync(DIR, { recursive: true });
for (const b of (process.env.BANDERAS || '').split(',').filter(Boolean)) globalThis[b] = true;
const s = await createServer({ configFile: raiz + 'vite.config.ts', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } });
const Z = await s.ssrLoadModule('/src/mundo/zona.ts'), A = await s.ssrLoadModule('/src/mundo/actos.ts');
const man = JSON.parse(fs.readFileSync(raiz + 'public/assets/manifiesto.json', 'utf8'));
const solo = process.env.SOLO ? new Set(process.env.SOLO.split(',')) : null;
// (el mismo criterio que `pisable` en render/escena.ts: lo grande que se pisa por dentro se ordena por su borde de atrás)
// (4 dic) la huella donde zona.ts la bloquea (Math.round), como escena.ts; PISABLE_VIEJO=1 la de antes (floor, corrida en las pares)
const pisable = (z, o) => { let libres = 0, total = 0; if (!process.env.PISABLE_VIEJO && /toldo|pabellon|carpa|tienda|lona|dosel|porche|puesto|mercado/.test(o.id)) return false; if (o.hw * o.hh >= 12) { if (process.env.PISABLE_VIEJO) { for (let y = Math.floor(o.cy - (o.hh - 1) / 2); y <= o.cy + (o.hh - 1) / 2; y++) for (let x = Math.floor(o.cx - (o.hw - 1) / 2); x <= o.cx + (o.hw - 1) / 2; x++) { total++; if (x >= 0 && y >= 0 && x < z.W && y < z.H && !z.bloq[y * z.W + x]) libres++; } } else { const x0 = Math.round(o.cx - (o.hw - 1) / 2), y0 = Math.round(o.cy - (o.hh - 1) / 2); for (let y = y0; y < y0 + o.hh; y++) for (let x = x0; x < x0 + o.hw; x++) { total++; if (x >= 0 && y >= 0 && x < z.W && y < z.H && !z.bloq[y * z.W + x]) libres++; } } } return total > 0 && libres / total > 0.33; };
const X = JSON.parse(fs.readFileSync(raiz + 'public_prueba/mov/extra/manifiesto.json', 'utf8')); Object.assign(man.o, X.o ?? {});
const { regionPieza, tapa, profDe } = await s.ssrLoadModule('/src/mundo/siluetas.ts');
const ESP = /^(casa_|cem_entrada_cripta|tum_entrada|cue_entrada|tem_escalinata|inf_portal_rojo|com_cueva|acto_hito|mon_|abo_catedral|ahg_casco_pueblo|camp_pabellon|camp_carpa|des2_tienda|des_tienda|cem2_capilla|cem_mausoleo|cem2_mausoleo|dec_ruina|par_molino|par_torre)/, relleno = (o) => /^dec_ruina/.test(o.id) && o.capa !== 'relleno', plano = (o) => { const m = man.o[o.id + '|' + o.v]; return !m || m.plano; };
let nE = 0; const malos = [], por = {};
for (const d of Object.values(A.ZONAS)) {
  if (solo ? !solo.has(d.id) : d.tipo === 'mazmorra') continue;
  for (const sem of semillas) {
    const z = Z.generarZona(d, sem), grupo = new Map(); for (const sa of z.salidas) for (const o of sa.piezas ?? []) grupo.set(o, sa.destino);
    const x0 = (o) => Math.round(o.cx - (o.hw - 1) / 2), y0 = (o) => Math.round(o.cy - (o.hh - 1) / 2), agua = new Set(); for (let y = 0; y < z.H; y++) for (let x = 0; x < z.W; x++) { const p = z.pisos[Math.floor(y / 5) * z.tw + Math.floor(x / 5)]; if (p && /agua$|^agua|negra$|lava_viva/.test(p.id)) agua.add(y * z.W + x); }
    for (const o of z.objetos) if (/^(par_arroyo|inf2_rio_lava)$/.test(o.id)) for (let y = y0(o); y < y0(o) + o.hh; y++) for (let x = x0(o); x < x0(o) + o.hw; x++) agua.add(y * z.W + x);
    for (const e of z.objetos) {
      if (!ESP.test(e.id) || plano(e) || e.hw * e.hh < 9 || relleno(e)) continue; nE++; const g = grupo.get(e), r = regionPieza(e.id, e.v, e.cx, e.cy); if (!r) continue; const m = new Uint8Array(r.x.length), quien = [], pisan = []; let mojadas = 0;
      for (let y = y0(e); y < y0(e) + e.hh; y++) for (let x = x0(e); x < x0(e) + e.hw; x++) if (agua.has(y * z.W + x)) mojadas++;
      for (const o of z.objetos) { if (o === e || plano(o) || (g && grupo.get(o) === g) || o.capa === 'monumento' || Math.abs(o.cx - e.cx) > 60 || Math.abs(o.cy - e.cy) > 60 || /muro|empaliz|muralla|estacad|palizad/.test(o.id)) continue;
        if (x0(o) < x0(e) + e.hw && x0(o) + o.hw > x0(e) && y0(o) < y0(e) + e.hh && y0(o) + o.hh > y0(e)) pisan.push(o.id + '|' + o.v + ':' + (o.capa ?? '-'));
        if (profDe(o) > profDe(e)) { const n = tapa(o, o.cx, o.cy, r, m); if (n > r.x.length * 0.02) quien.push([Math.round(100 * n / r.x.length), o.id + '|' + o.v, o.capa ?? '-']); } }
      let c = 0; for (const v of m) c += v; const k = c / r.x.length; if (k > 0.14 || pisan.length || mojadas > 2) { quien.sort((a, b) => b[0] - a[0]); malos.push([Math.round(100 * k), d.id, sem, e.id + '|' + e.v, e.capa ?? '-', quien.slice(0, 3), pisan.slice(0, 4), mojadas]); por[d.id] = (por[d.id] ?? 0) + 1; }
    }
  }
}
await s.close(); malos.sort((a, b) => b[0] + b[6].length * 20 - a[0] - a[6].length * 20); console.log(nE, 'edificios,', malos.length, 'con algo encima, delante o en el agua', JSON.stringify(por)); for (const m of malos.slice(0, +(process.env.N || 40))) console.log(JSON.stringify(m)); process.exit(malos.length ? 1 : 0);
