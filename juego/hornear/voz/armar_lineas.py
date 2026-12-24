# Fuente de las líneas de la voz del héroe. Correr una vez para escribir lineas.json (lo que lee voz_generar.py).
import json
V = {  # voz por clase e idioma: id de FishAudio y su título (elegidas el 30 nov 2026, ver CLAUDE.md "Voz del héroe")
 'es': {'berserker': ('f35802b0656a4390a01e6231b8626dd8', 'Marcus'), 'templario': ('8d2c17a9b26d4d83888ea67a1ee565b2', 'Valentino Narración Biblica Fer'),
        'arcanista': ('edbe850c6b7d40f195edd8c043b18748', 'Voz de mujer muy real y no artificial'), 'cazadora': ('c34f5b3f8aca4192981d8e4325d8f7ca', 'Narradora'),
        'nigromante': ('f9488c0dd5b84b748fd51c6deda08846', 'Narrador Terror'), 'monje': ('dc0746cd45dd40deb6bca32dc87fd7f5', 'Elite'), 'druida': ('f53102becdf94a51af6d64010bc658f2', 'jesus narrador'),
        'alquimista': ('2a16794d7f324e73a71dffafdb688aab', 'Secreto de bruja')},
 'en': {'berserker': ('1d6c5254aad84af9a8089b6662435bec', 'Gritty Storyteller'), 'templario': ('bf322df2096a46f18c579d0baa36f41d', 'Adrian'), 'arcanista': ('e3cd384158934cc9a01029cd7d278634', 'Laura'),
        'cazadora': ('cb2f8b64574743a5ac1d6c95cd9795be', 'Shadow Huntress'), 'nigromante': ('ef9c79b62ef34530bf452c0e50e3c260', 'horror'), 'monje': ('0327fdb5da9e4fd782899a8058c8ae2b', 'Narrator'),
        'druida': ('d6f4a2aa61ed424693e81f01e1b46f5f', 'Mysterious Guide'), 'alquimista': ('26de115f3ab4476bbc529906d4675a6d', 'Grandma')},
}
# momento -> tono por omisión (marca de emoción de FishAudio, entre corchetes; no se lee en voz alta)
TONO = {'vida_baja': 'panting', 'jefe_visto': 'determined', 'zona_nueva': 'soft tone', 'sin_mana': 'resigned', 'sin_furia': 'frustrated'}
L = {}
def c(clase, **m): L[clase] = m
c('berserker',
  sin_mana=[('La sangre no alcanza para eso.', 'Not enough blood for that.'), ('Todavía no. Primero sangre.', 'Not yet. Blood first.')],
  sin_furia=[('La furia está fría.', 'My fury has gone cold.'), ('Necesito sangre para la furia.', 'I need blood to feed the rage.')],
  no_cargar=[('No me cabe ni un trago más.', 'Not one more draught.')],
  bolsa_llena=[('Llevo demasiado peso encima.', 'Too much weight on my back.'), ('No hay sitio. Algo se queda.', 'No room. Something stays.')],
  no_usar=[('Esto no es para mis manos.', 'Not for these hands.'), ('Todavía no puedo con esto.', 'I cannot wield this yet.')],
  nivel=[('Más fuerte. La Marca lo sabe.', 'Stronger. The Mark knows it.'), ('La sangre corre más caliente.', 'My blood runs hotter.')],
  zona_nueva=[('Huele a muerte vieja.', 'Smells of old death.'), ('Aquí nadie duerme tranquilo.', 'Nobody sleeps easy here.'), ('Que salgan. Los estoy esperando.', 'Come out. I am waiting.')],
  jefe_visto=[('Ahí estás. Ven a sangrar.', 'There you are. Come and bleed.', {'tono_en': 'angry'}), ('Grande. Mejor.', 'Big one. Good.')],
  jefe_muerto=[('Cayó. Como todos.', 'It fell. They all do.'), ('Mi abuelo habría cantado esto.', 'Grandfather would have sung of this.')],
  legendario=[('Eso brilla como una brasa.', 'That glows like an ember.'), ('Un arma con nombre. Mía.', 'A weapon with a name. Mine.')],
  vida_baja=[('Todavía... estoy en pie.', 'Still... standing.', {'tono_es': 'groaning', 'tono_en': 'groaning'}), ('La sangre se me va.', 'The blood is leaving me.')],
  cadaver=[('Lo que es mío, vuelve.', 'What is mine comes back.')],
  poder_nuevo=[('Otra forma de romper huesos.', 'Another way to break bones.')],
  relicario=[('Fundido. Como la brasa partida.', 'Melted down. Like the broken ember.')])
c('templario',
  sin_mana=[('Mi fe está seca.', 'My faith runs dry.'), ('La luz me pide tiempo.', 'The light asks for time.'), ('Todavía no me alcanza la luz.', 'Not enough light in me yet.')],
  no_cargar=[('El cinturón ya va lleno.', 'My belt is full.')],
  bolsa_llena=[('No puedo cargar más.', 'I can carry no more.'), ('Mi carga está completa.', 'My burden is complete.')],
  no_usar=[('Todavía no soy digno de esto.', 'I am not worthy of this yet.'), ('Mi juramento no llega tan lejos.', 'My oath does not reach this far.')],
  nivel=[('El juramento pesa menos.', 'The oath weighs less now.'), ('La orden vive en mí.', 'The order lives in me.')],
  zona_nueva=[('Que la luz guarde este lugar.', 'May the light keep this place.'), ('Aquí se rompió algún sello.', 'A seal was broken here.'), ('Hay ceniza en el aire.', 'Ash hangs in the air.')],
  jefe_visto=[('Por los sellos. Ven y enfréntame.', 'By the seals. Come and face me.'), ('Abominación. Ven a mí.', 'Abomination. Come to me.')],
  jefe_muerto=[('Descansa. Ya no tienes sed.', 'Rest. Your thirst is over.'), ('Un juramento cumplido.', 'One oath fulfilled.')],
  legendario=[('Una reliquia de los antiguos.', 'A relic of the old ones.'), ('Esto lo forjó alguien con fe.', 'Someone faithful forged this.')],
  vida_baja=[('Señor... dame un poco más.', 'Lord... give me a little more.', {'tono_en': 'groaning'}), ('El escudo pesa. Resiste.', 'The shield grows heavy. Hold.', {'tono_en': 'groaning'})],
  cadaver=[('Recojo lo que juré llevar.', 'I reclaim what I swore to carry.')],
  poder_nuevo=[('Otra forma de cumplir el juramento.', 'Another way to keep the oath.')],
  relicario=[('Así partieron la brasa los hermanos.', 'So the brothers broke the ember.')])
c('arcanista',
  sin_mana=[('Mi mente está vacía.', 'My mind is empty.'), ('Todavía no. Debo concentrarme.', 'Not yet. I must focus.'), ('El flujo se agotó.', 'The flow has run out.')],
  no_cargar=[('No caben más frascos.', 'No room for more flasks.')],
  bolsa_llena=[('No puedo llevar más.', 'I cannot carry any more.'), ('Demasiado peso. Me distrae.', 'Too much weight. It distracts me.')],
  no_usar=[('Eso no me obedece.', 'That will not obey me.'), ('Aún no domino esto.', 'I have not mastered this yet.')],
  nivel=[('Entiendo un poco más.', 'I understand a little more.'), ('La brasa se aclara.', 'The ember grows clearer.')],
  zona_nueva=[('Fascinante. Y peligroso.', 'Fascinating. And dangerous.'), ('La ceniza aquí es más espesa.', 'The ash is thicker here.'), ('Anoto este lugar.', 'I will make a note of this place.')],
  jefe_visto=[('Ahí está la fuente.', 'There is the source.'), ('Veamos de qué estás hecho.', 'Let us see what you are made of.')],
  jefe_muerto=[('Una variable menos.', 'One less variable.'), ('Lo que ardía en ti se apagó.', 'Whatever burned in you is out.')],
  legendario=[('Esto guarda un secreto.', 'This holds a secret.'), ('Una pieza digna de estudio.', 'A piece worth studying.')],
  vida_baja=[('Esto... no estaba previsto.', 'This... was not foreseen.'), ('Mi cuerpo falla antes que mi mente.', 'My body fails before my mind.')],
  cadaver=[('Mi propio cuerpo. Qué desagradable.', 'My own body. How unpleasant.')],
  poder_nuevo=[('Otra fórmula aprendida.', 'Another formula learned.')],
  relicario=[('La materia se rinde al calor.', 'Matter yields to heat.')])
c('cazadora',
  sin_mana=[('Me falta aliento para eso.', 'No breath left for that.'), ('Espera. Respira.', 'Wait. Breathe.'), ('Todavía no tengo fuerzas.', 'Not strong enough yet.')],
  no_cargar=[('El cinturón no da para más.', 'My belt cannot hold more.')],
  bolsa_llena=[('Voy demasiado cargada.', 'I am carrying too much.'), ('Pesa mucho. Me hace lenta.', 'Too heavy. It slows me down.')],
  no_usar=[('No es para mí.', 'Not for me.'), ('No sabría usar esto.', 'I would not know how to use this.')],
  nivel=[('Mi puntería se afina.', 'My aim grows sharper.'), ('El bosque me enseña.', 'The forest teaches me.')],
  zona_nueva=[('Huellas frescas. Muchas.', 'Fresh tracks. Many of them.'), ('Aquí no cantan los pájaros.', 'No birds sing here.'), ('Huele a ceniza fresca.', 'Fresh ash on the wind.')],
  jefe_visto=[('Esa es la presa.', 'That is the quarry.'), ('Algo enorme. Despacio.', 'Something huge. Slowly.')],
  jefe_muerto=[('Cayó la presa.', 'The quarry falls.'), ('El bosque puede respirar.', 'The forest can breathe again.')],
  legendario=[('Eso vale el rastro.', 'That was worth the trail.'), ('Mira cómo brilla.', 'Look how it shines.')],
  vida_baja=[('Sangro... rápido.', 'I am bleeding... fast.'), ('Tengo que alejarme.', 'I have to back off.')],
  cadaver=[('Seguí mi propio rastro.', 'I followed my own trail.')],
  poder_nuevo=[('Otra flecha para el carcaj.', 'Another arrow for the quiver.')],
  relicario=[('Lo fundió. Como a la brasa.', 'Melted. Like the ember.')])
c('nigromante',
  sin_mana=[('Los muertos piden paciencia.', 'The dead ask for patience.'), ('Mi poder está agotado.', 'My power is spent.'), ('Todavía no. Espera.', 'Not yet. Wait.')],
  no_cargar=[('No cabe un frasco más.', 'No room for another flask.')],
  bolsa_llena=[('Ya cargo suficiente.', 'I carry enough already.'), ('Los muertos viajan ligeros.', 'The dead travel light.')],
  no_usar=[('Esto rechaza mi mano.', 'This rejects my hand.'), ('Todavía no puedo usarlo.', 'I cannot use this yet.')],
  nivel=[('El velo se adelgaza.', 'The veil grows thinner.'), ('Los muertos me escuchan mejor.', 'The dead hear me better.')],
  zona_nueva=[('Cuántos muertos sin descanso.', 'So many restless dead.'), ('Aquí la tierra está inquieta.', 'The ground is uneasy here.'), ('Huele a tumba abierta.', 'It smells of an open grave.')],
  jefe_visto=[('Tú también vas a dormir.', 'You will sleep too.'), ('Otro que olvidó morir.', 'Another who forgot to die.')],
  jefe_muerto=[('Ahora sí, descansa.', 'Now, rest.'), ('Uno más acostado.', 'One more laid down.')],
  legendario=[('Esto tuvo dueño. Ya no.', 'This had an owner. No longer.'), ('Lo dejaron para mí.', 'They left this for me.')],
  vida_baja=[('Siento el frío del otro lado.', 'I feel the cold of the other side.'), ('Todavía no es mi hora.', 'It is not my hour yet.')],
  cadaver=[('Mi cuerpo. No era mi hora.', 'My body. It was not my time.')],
  poder_nuevo=[('Otro secreto de los muertos.', 'Another secret of the dead.')],
  relicario=[('Lo que entra, sale cambiado.', 'What goes in comes out changed.')])
c('monje',
  sin_mana=[('Mi espíritu necesita calma.', 'My spirit needs stillness.'), ('Respira primero.', 'Breathe first.'), ('El viento no responde aún.', 'The wind does not answer yet.')],
  no_cargar=[('El cinturón está completo.', 'My belt is full.')],
  bolsa_llena=[('Llevo más de lo que necesito.', 'I carry more than I need.'), ('Demasiado. Hay que soltar.', 'Too much. Let something go.')],
  no_usar=[('Este no es mi camino.', 'This is not my path.'), ('Mis manos no están listas.', 'My hands are not ready.')],
  nivel=[('Veo un poco más lejos.', 'I see a little farther.'), ('El cuerpo aprende. El espíritu también.', 'The body learns. So does the spirit.')],
  zona_nueva=[('Hay ira en este aire.', 'There is anger in this air.'), ('Silencio. Escucha.', 'Silence. Listen.'), ('Este lugar no respira.', 'This place does not breathe.')],
  jefe_visto=[('Una tormenta con forma.', 'A storm with a shape.'), ('Calma. Mira cómo se mueve.', 'Calm. Watch how it moves.')],
  jefe_muerto=[('El viento se lo lleva.', 'The wind carries it away.'), ('Hecho. Respira.', 'Done. Breathe.')],
  legendario=[('Hay fuerza dormida en esto.', 'There is strength asleep in this.'), ('Esto me estaba esperando.', 'This was waiting for me.')],
  vida_baja=[('Respira... no caigas.', 'Breathe... do not fall.'), ('El cuerpo cede. El espíritu no.', 'The body yields. The spirit will not.')],
  cadaver=[('El cuerpo es prestado. Lo recupero.', 'The body is borrowed. I take it back.')],
  poder_nuevo=[('Una nueva forma del golpe.', 'A new shape for the strike.')],
  relicario=[('El fuego transforma. Como a mí.', 'Fire transforms. As it did me.')])
c('druida',
  sin_mana=[('La tierra necesita tiempo.', 'The earth needs time.'), ('Las raíces no responden.', 'The roots do not answer.'), ('Todavía no. Paciencia.', 'Not yet. Patience.')],
  no_cargar=[('No me cabe otra poción.', 'No room for another potion.')],
  bolsa_llena=[('Ni un oso cargaría tanto.', 'Not even a bear could carry this.'), ('No hay sitio para más.', 'No room for more.')],
  no_usar=[('Esto es cosa de ciudades.', 'This is a thing of cities.'), ('Mis manos no lo aceptan.', 'My hands will not take it.')],
  nivel=[('El bosque crece en mí.', 'The forest grows in me.'), ('Las raíces llegan más hondo.', 'The roots reach deeper.')],
  zona_nueva=[('Aquí nada crece hacia arriba.', 'Nothing here grows upward.'), ('La tierra está enferma.', 'The earth is sick.'), ('Algo llama desde abajo.', 'Something calls from below.')],
  jefe_visto=[('Eso no debería existir.', 'That should not exist.'), ('Una herida en la tierra.', 'A wound in the earth.')],
  jefe_muerto=[('Vuelve a la tierra.', 'Return to the earth.'), ('Ahora algo podrá crecer.', 'Now something can grow.')],
  legendario=[('Tiene la fuerza de un roble viejo.', 'It has the strength of an old oak.'), ('Esto está vivo.', 'This thing is alive.')],
  vida_baja=[('Me arrancan de raíz.', 'I am being torn out by the roots.'), ('Todavía tengo raíces.', 'I still have roots.')],
  cadaver=[('Mi cuerpo. La tierra me lo devuelve.', 'My body. The earth gives it back.')],
  poder_nuevo=[('El bosque me enseña otra cosa.', 'The forest teaches me something else.')],
  relicario=[('Ceniza que vuelve a ser algo.', 'Ash becoming something again.')])
c('alquimista',
  sin_mana=[('Sin reactivos. Espera.', 'No reagents. Wait.'), ('La mezcla no está lista.', 'The mixture is not ready.'), ('Perdí la concentración.', 'I have lost my focus.')],
  no_cargar=[('No hay hueco para otro frasco.', 'No room for another flask.')],
  bolsa_llena=[('La bolsa revienta.', 'The bag is bursting.'), ('No cabe nada más. Descarta algo.', 'Nothing else fits. Discard something.')],
  no_usar=[('Mal hecho para mí.', 'Badly made for me.'), ('No sé qué hacer con esto. Todavía.', 'I do not know what to do with this. Yet.')],
  nivel=[('La fórmula mejora.', 'The formula improves.'), ('Un paso más cerca de destilarla.', 'One step closer to distilling it.')],
  zona_nueva=[('Muestras por todas partes.', 'Samples everywhere.'), ('Este aire se puede embotellar.', 'This air could be bottled.'), ('Huele a azufre y a muerto.', 'Sulfur, and the dead.')],
  jefe_visto=[('Qué espécimen.', 'What a specimen.'), ('Quiero un frasco de su sangre.', 'I want a flask of its blood.')],
  jefe_muerto=[('Muestra tomada.', 'Sample taken.'), ('Muerto. Ahora, a diseccionar.', 'Dead. Now, the dissection.')],
  legendario=[('Esto vale más que mi crisol.', 'Worth more than my crucible.'), ('Composición desconocida. Me encanta.', 'Unknown composition. I love it.')],
  vida_baja=[('Necesito un antídoto. Ya.', 'I need an antidote. Now.', {'tono_en': 'groaning'}), ('Mala reacción. Muy mala.', 'Bad reaction. Very bad.')],
  cadaver=[('Mi cuerpo, todavía tibio.', 'My body, still warm.')],
  poder_nuevo=[('Receta nueva.', 'A new recipe.')],
  relicario=[('Fundido limpio. Perfecto.', 'A clean melt. Perfect.')])
# (30 nov 2026) El héroe puede elegir el otro cuerpo al crearse (aspecto.genero): cada clase tiene una segunda voz del otro
# género, con las mismas líneas (las pocas que llevan género en español se cambian). Clave: <clase>_h (hombre) o <clase>_m (mujer).
ALT = {
 'es': {'berserker_m': ('ae02302b7595492eb90c7b75153dd9ba', 'Dama Oscura'), 'templario_m': ('a422a93284444af6940a6ba676b682d8', 'Bruja (voz espiritual serena)'),
        'nigromante_m': ('e2fea74b8b1d4e57b4d7f9763b68e6e0', 'anciana misteriosa'), 'monje_m': ('4a2b3a14d6854c83954759f6a062891c', 'Julianna Sabia'),
        'druida_m': ('40b173f0b3ad45e58f5cbbd615bfbe39', 'Anciana sabia'), 'arcanista_h': ('46bfb46832754b6aa5715c95c9b24f94', 'Voz Narrativa Misteriosa'),
        'cazadora_h': ('2b4db48e9839408eb53bbaf7c293f67a', 'Sombra Misteriosa'), 'alquimista_h': ('7d3c67fef27e42b8bd81b163c1c479de', 'viejo')},
 'en': {'berserker_m': ('c658211cfb424cdb98589550e2a89010', 'Commanding Warrior Voice'), 'templario_m': ('71559f976d224015a32329a1a6eec3fe', 'Island Priestess'),
        'nigromante_m': ('d056e4cabd094165b66a1acd65e00cc0', 'Witch'), 'monje_m': ('866a2a22a0d5450c9186cdde6c553548', 'priestess'),
        'druida_m': ('343741ff232043e59418cd26aa16606f', 'Old Woman'), 'arcanista_h': ('d81ec0b7872747f9ac31e73e638076d7', 'Mysterious Narrator'),
        'cazadora_h': ('d01e60ed7363400b8d9a501f03235dfe', 'Mysterious Baritone'), 'alquimista_h': ('8c499bed99de472790d5cb25d8597206', 'Wise Alchemist')},
}
CAMBIO_GENERO = {'druida_m': {'No me cabe otra poción.': 'No me cabe ni un frasco más.'}, 'cazadora_h': {'Voy demasiado cargada.': 'Voy demasiado cargado.', 'Pesa mucho. Me hace lenta.': 'Pesa mucho. Me hace lento.'}}
for i, d in ALT.items(): V[i].update(d)
for k in ALT['es']:
    base = k.rsplit('_', 1)[0]; cam = CAMBIO_GENERO.get(k, {})
    L[k] = {m: [((cam.get(l[0], l[0]),) + tuple(l[1:])) for l in v] for m, v in L[base].items()}
out = {'voces': {i: {k: {'id': a, 'titulo': b} for k, (a, b) in d.items()} for i, d in V.items()}, 'tono': TONO, 'lineas': {}}
for cl, ms in L.items():
    out['lineas'][cl] = {m: [{'es': l[0], 'en': l[1], **(l[2] if len(l) > 2 else {})} for l in v] for m, v in ms.items()}
json.dump(out, open('lineas.json', 'w'), ensure_ascii=False, indent=1)
n = sum(len(v) for ms in L.values() for v in ms.values()); print('lineas por idioma', n, 'por clase', {k: sum(len(v) for v in m.values()) for k, m in L.items()})
