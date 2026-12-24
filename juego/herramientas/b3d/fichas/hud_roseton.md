# Ficha: HUD Rosetón (Fase 4, tercera vuelta)

La vara es `referencias/hud/concepto_2.jpg` (la arcada en ruinas que eligió Rick) con la gárgola y la doliente de
`concepto_0.jpg`. No se pega la imagen: se talla en pixel con el `Taller` (`ui/roseton_panel.ts`).

## Qué se toma del concepto

- La piedra gris en ruinas con musgo en lo que mira al cielo, cantos mordidos y sillares toscos (`M.RUINA`, `musgo`,
  `romper`).
- El rosetón grande al centro, engastado en un bloque de sillares entre dos pilares de punta rota: rueda de piedra con
  dovelas, ocho pétalos de plomo y la cruz de brasa flordelisada en vidrio rojo.
- Los vitrales ojivales de colores, en el orden del concepto: verde, ámbar, gris, morado y azul.
- Los orbes en las esquinas, cada uno en un aro de piedra y hierro con un remate alto en punta (con su trébol de hierro),
  pilares con pináculo y púas de hierro en cruz.
- Los arbotantes que unen cada orbe con el rosetón: un nervio de piedra con musgo, una cinta de hierro debajo, eses de
  hierro entre las dos y espinas.
- La gárgola (sobre el orbe de vida) y la doliente con su vela (sobre el maná), encaramadas al pilar de adentro de cada
  marco, detrás del remate.

## Dónde va cada función

| Función | Dónde |
| - | - |
| La Marca (late, arde al subir, sigue encendida al morir) | el vidrio del rosetón y su cruz se encienden con la brasa; el sello del nivel es el corazón de la cruz |
| Nivel y experiencia | el sello en el centro del rosetón; la canaleta de la cornisa, partida por el rosetón |
| Poder izquierdo y derecho (con el botón del ratón) | dos vitrales altos que rompen la cornisa (rojo de brasa y azul), siempre encendidos |
| Diez atajos con su tecla | diez vitrales, cinco a cada lado en el orden del concepto; con poder el vidrio se enciende y la tecla es de latón |
| Orbes, grietas de vida baja, estados en el aro, el trago | los orbes de siempre (`forja_orbe.ts`) en sus marcos nuevos; las grietas en la piedra del marco |
| Vela del maná | la vela de la doliente (`velaMana`) |
| Racha, ceniza del jefe, dintel del jefe | como en el forjado, sobre la piedra nueva |
| Reliquia de la clase | el nicho bajo el rosetón |
| Cinturón en dos pares | las mismas bandejas, en hierro |
| Placas del menú, aguante, maldiciones, cambio de armas | igual que en el forjado (misma geometría y los mismos ganchos) |

## Táctil

Las mismas medidas y toques que el forjado táctil. Cambia la piedra (ruinas, musgo, remates, púas), el rosetón de la
Marca en la punta de la casa de la vida, la banda de la rueda y la bandeja en piedra y hierro, y los aros de los
medallones en hierro. La gárgola y la doliente solo en el iPad (en el teléfono cada punto cuenta). Sin arbotantes: el
pulgar izquierdo tiene que quedar libre.
