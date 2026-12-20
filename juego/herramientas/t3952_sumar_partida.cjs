// Sumar héroes a una partida sin borrar los que ya hay. Traer (Opciones, Partida, Traer) REEMPLAZA la lista entera de héroes
// del aparato: para agregar uno, se saca primero la partida de ese aparato (Opciones, Partida, Sacar) y se junta acá con el
// código que trae los héroes nuevos. Sale un código que lleva los de los dos; el baúl, las opciones y el último jugado son los
// del aparato. Un héroe con el mismo id no se duplica (gana el del aparato).
//   node juego/herramientas/t3952_sumar_partida.cjs <codigo_del_aparato.txt> <codigo_a_sumar.txt> [salida.txt]
// No abre el juego: lee y escribe el mismo formato que codigoPartida y leerCodigo (ui/traslado.ts), REQ2 (gzip) o REQ1.
const fs = require('fs'), zlib = require('zlib');
const leer = (t) => {
  const m = /(REQ[12])\.([A-Za-z0-9_-]+)/.exec(t.replace(/\s+/g, '')); if (!m) throw new Error('código que no sirve');
  let u = Buffer.from(m[2].replace(/-/g, '+').replace(/_/g, '/'), 'base64'); if (m[1] === 'REQ2') u = zlib.gunzipSync(u);
  return JSON.parse(u.toString('utf8'));
};
const escribir = (d) => 'REQ2.' + zlib.gzipSync(Buffer.from(JSON.stringify(d), 'utf8')).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
function sumar(aca, nuevo) {
  const ha = JSON.parse(aca['marca.heroes'] ?? '[]'), hn = JSON.parse(nuevo['marca.heroes'] ?? '[]');
  const ids = new Set(ha.map((h) => String(h.id)));
  const out = { ...nuevo, ...aca, 'marca.heroes': JSON.stringify([...ha, ...hn.filter((h) => !ids.has(String(h.id)))]) };
  if (!aca['marca.cofre'] && nuevo['marca.cofre']) out['marca.cofre'] = nuevo['marca.cofre'];
  return out;
}
module.exports = { leer, escribir, sumar };
if (require.main === module) {
  const [a, n, s] = process.argv.slice(2);
  if (!a || !n) { console.log('uso: node t3952_sumar_partida.cjs <codigo_del_aparato.txt> <codigo_a_sumar.txt> [salida.txt]'); process.exit(1); }
  const r = sumar(leer(fs.readFileSync(a, 'utf8')), leer(fs.readFileSync(n, 'utf8')));
  const cod = escribir(r);
  if (s) fs.writeFileSync(s, cod); else process.stdout.write(cod + '\n');
  console.error('héroes:', JSON.parse(r['marca.heroes']).map((h) => `${h.nombre} (${h.clase} ${h.nivel})`).join(', '), '·', cod.length, 'caracteres');
}
