// perfil.cjs: hace correr CUALQUIERA de las pruebas de siempre desde el juego guardado en el equipo, con el servidor apagado. Se carga antes que la prueba y le cambia el navegador por uno con una copia del perfil que dejó `sin_red.cjs baja`.
//   PERFIL=/ruta/del/perfil URL=http://127.0.0.1:4197/acto1/ NODE_OPTIONS='--require ./juego/herramientas/acto3d/perfil.cjs' node juego/herramientas/acto3d/acto.cjs movil
// Al terminar dice qué se pidió y no estaba (tiene que ser nada).
const fs = require('fs'), PW = require('playwright'), BASE = process.env.PERFIL, abre = PW.chromium.launchPersistentContext.bind(PW.chromium);
if (BASE) PW.chromium.launch = async (o = {}) => {
  const L = [], cierra = async (x) => {
    if (x.__ido) return; x.__ido = true; let f = 'sin página'; for (const p of x.pages()) if (/\/acto1\//.test(p.url())) { f = await Promise.race([p.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration(new URL('../acto1/', document.baseURI).href); if (!r?.active) return 'sin guardián'; return new Promise((ok) => { const m = new MessageChannel(); m.port1.onmessage = (e) => ok(e.data); r.active.postMessage({ tipo: 'faltan' }, [m.port2]); }); }).catch((e) => String(e).slice(0, 80)), new Promise((ok) => setTimeout(() => ok('no contestó'), 6000))]); break; }
    console.log('SIN RED, faltó:', JSON.stringify(f).slice(0, 900)); await x.close().catch(() => 0); fs.rmSync(x.__d, { recursive: true, force: true });
  };
  return { newContext: async (c = {}) => { const d = fs.mkdtempSync(BASE + '_copia_'); fs.cpSync(BASE, d, { recursive: true }); const x = await abre(d, { ...o, ...c }); x.__d = d; L.push(x);
      // el navegador que dejó el perfil se cerró de golpe (es la prueba, no el juego): sin su marca no sale el cartel que tapa las pestañas de Opciones
      await x.addInitScript(() => { try { if (sessionStorage.getItem('__arnes')) return; sessionStorage.setItem('__arnes', '1'); for (const k of Object.keys(localStorage)) if (/marca\.(viva|fallos)$/.test(k)) localStorage.removeItem(k); } catch { /* otra página */ } }); return x; }, contexts: () => L, close: async () => { for (const x of L) await cierra(x); }, isConnected: () => true, on() { }, version: () => '' };
};
