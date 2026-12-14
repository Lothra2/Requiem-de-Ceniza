// def_clase.cjs <clase> [salida.json]: el def del héroe como lo arma hornear_b.cjs (datos + su diseño), para prueba.cjs
const fs = require('fs'), path = require('path');
const D = JSON.parse(fs.readFileSync(path.join(__dirname, 'datos_b.json'), 'utf8')), DS = JSON.parse(fs.readFileSync(path.join(__dirname, 'disenos_b.json'), 'utf8'));
const id = process.argv[2], d = D.heroes[id]; const eq = DS[id] || d.equipo, def = { ...d, clase: id, equipo: eq, cabeza: eq.figura?.cabeza ?? 1.25 };
fs.writeFileSync(process.argv[3] || `/tmp/def_${id}.json`, JSON.stringify(def)); console.log('ok');
