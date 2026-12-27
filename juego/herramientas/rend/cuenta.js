// cuenta lo que se le pide al lienzo por cuadro: cuántas, de quién, a qué lienzo y desde qué fuente
(() => {
  const C = window.__cta = { on: false, n: {}, por: new Map(), fue: {}, des: {}, k: 0, cuadros: 0, ctx: new Map(), crea: new Map() };
  const quien = (sal) => { const st = new Error().stack.split('\n').slice(2); const L = []; for (const l of st) { const x = /at (?:new )?(?:async )?([^ ]+) .*\/([a-zA-Z0-9_]+\.ts)[^:]*:(\d+):\d+/.exec(l) || /\/([a-zA-Z0-9_]+\.ts)[^:]*:(\d+):\d+/.exec(l); if (!x) continue; const f = x.length === 4 ? [x[1], x[2], x[3]] : ['(anon)', x[1], x[2]]; if (sal.test(f[1])) continue; L.push(f[0].replace(/^Object\./, '') + ' ' + f[1] + ':' + f[2]); if (L.length >= 3) break; } return L.join(' < '); };
  const P = CanvasRenderingContext2D.prototype; let main = null;
  for (const m of ['drawImage', 'fillRect', 'fill', 'stroke', 'clip', 'putImageData', 'fillText', 'save', 'restore', 'setTransform', 'createLinearGradient', 'createRadialGradient', 'clearRect', 'getImageData', 'beginPath']) {
    const o = P[m]; P[m] = function (...a) { if (C.on) { C.n[m] = (C.n[m] || 0) + 1; if (m === 'drawImage') { main ??= document.getElementById('juego'); const s = a[0], f = s instanceof HTMLCanvasElement ? 'lienzo' : s instanceof ImageBitmap ? 'bitmap' : s instanceof OffscreenCanvas ? 'offscreen' : 'imagen'; C.fue[f] = (C.fue[f] || 0) + 1; const d = this.canvas === main ? 'pantalla' : this.canvas.__rel ? 'relieve' : `otro`; C.des[d] = (C.des[d] || 0) + 1; }
      if ((m === 'drawImage' || m === 'fillRect' || m === 'fill' || m === 'putImageData') && (C.k++ & 15) === 0) { const k = m + ' ' + quien(/imagen_cerrada|luz_gpu_nunca/); C.por.set(k, (C.por.get(k) || 0) + 16); } } return o.apply(this, a); }; }
  const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (...a) { if (C.on) { const k = quien(/nada/); C.ctx.set(k, (C.ctx.get(k) || 0) + 1); } return g.apply(this, a); };
  const c = document.createElement.bind(document); document.createElement = (t, ...r) => { if (C.on && t === 'canvas') { const k = quien(/nada/); C.crea.set(k, (C.crea.get(k) || 0) + 1); } return c(t, ...r); };
  const f = () => { if (C.on) C.cuadros++; requestAnimationFrame(f); }; requestAnimationFrame(f);
})();
