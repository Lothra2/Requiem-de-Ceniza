const { entrar } = require('/home/user/requiem-mov/juego/herramientas/comun_pruebas.cjs');
(async () => { const { b, p } = await entrar('pc', 'templario', 30, 'http://127.0.0.1:5190/?modo=b', "d.id = 'auditoria1';");
  const r = await p.evaluate(async () => { const m = await import('/src/render/pfx.ts'); const o = []; for (const e of m.todosPfx()) for (const u of e.uso ?? []) if (u.tipo === 'clima' || u.tipo === 'ambiente') o.push([e.id, u.tipo, (u.zonas ?? u.actos ?? []).join(' ')]); return o; });
  for (const q of r) console.log(q.join(' | ')); await b.close(); })().catch((e) => { console.log('FALLO', e.message.slice(0, 300)); process.exit(1); });
