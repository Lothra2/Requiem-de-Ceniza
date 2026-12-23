// Las obras de la orquesta, tocadas fuera de línea: WAV de cada una y lo que hizo (nota por nota), para medirlas y verlas sin oídos.
//   node juego/herramientas/t4170_obras.cjs <id,id,...> [segundos] [intensidad de la pelea]     (jefe1 a jefe7 la pelea con ese jefe)
// WAV y .txt en /tmp/requiem-pruebas/sonidos/obras. Después: python3 juego/herramientas/t4171_obras.py <id,id,...>
const { chromium } = require('playwright'), fs = require('fs'); const DIR = '/tmp/requiem-pruebas/sonidos/obras/'; fs.mkdirSync(DIR, { recursive: true });
(async () => {
  const ids = (process.argv[2] || 'acto1').split(','), seg = +(process.argv[3] || 60), I = +(process.argv[4] || 0);
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined, args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] }), p = await b.newPage(); p.on('pageerror', (e) => console.log('error', e.message));
  await p.goto((process.env.URL || 'http://127.0.0.1:5190/') + '?modo=b'); await p.waitForFunction(() => window.__renderMusica, null, { timeout: 60000 });
  for (const q of ids) {
    const m = /^jefe(\d)$/.exec(q), t0 = Date.now(); const r = await p.evaluate(async ([id, seg, I, acto]) => {
      const x = await window.__renderMusica(id, seg, I, acto), n = x.izq.length, d = new Int16Array(n * 2); let pico = 0; for (let i = 0; i < n; i++) { const a = x.izq[i], c = x.der[i]; pico = Math.max(pico, Math.abs(a), Math.abs(c)); d[2 * i] = Math.max(-1, Math.min(1, a)) * 32767; d[2 * i + 1] = Math.max(-1, Math.min(1, c)) * 32767; }
      const u = new Uint8Array(d.buffer); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return { b: btoa(s), hizo: x.hizo, sr: x.sr, pico, o: window.__orquesta() };
    }, [m ? 'jefe' : q, seg, I, m ? +m[1] : 0]);
    const pcm = Buffer.from(r.b, 'base64'), h = Buffer.alloc(44); h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(2, 22); h.writeUInt32LE(r.sr, 24); h.writeUInt32LE(r.sr * 4, 28); h.writeUInt16LE(4, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(pcm.length, 40);
    const n = q + (I ? '_pelea' : ''); fs.writeFileSync(DIR + n + '.wav', Buffer.concat([h, pcm])); fs.writeFileSync(DIR + n + '.txt', r.hizo.join('\n')); console.log(n, 'pico', r.pico.toFixed(3), 'mb', r.o.mb, `${((Date.now() - t0) / 1000).toFixed(1)} s`, JSON.stringify(r.o.notas));
  }
  await b.close();
})();
