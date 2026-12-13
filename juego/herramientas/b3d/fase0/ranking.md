# Fase 0: la foto de partida del modo B

Foto en el juego (`?modo=b`) a 720 y 1080, 8 rumbos, quieto, caminar, atacar, golpeado y morir, sobre un piso claro (a2_dunas) y uno oscuro (a1_cripta, con la oscuridad en 0,5 para que la fila se vea). Cada sujeto tiene su lámina en `laminas/`. Los números salen de comparar la toma con el sujeto contra la misma sin él.

**Prioridad = peso x (5 - calidad)**; calidad = 0,7 x nota mirada (promedio de silueta, color, cara y manos, arma o garras, de 1 a 5) + 0,3 x nota de números. Pesos: héroe 5; monstruo del acto 1 pesa 3, de los actos 2 y 3 pesa 2, del resto 1; jefe de acto 2.

| # | sujeto | peso | calidad | sil | col | cara | arma | alto 720 | alto 1080 | contraste borde (claro / oscuro) | colores 90 % | grupo de 8: lo que se ve del héroe / del sujeto | por qué |
|--|--|--|--|--|--|--|--|--|--|--|--|--|--|
| 1 | druida (él) | 5 | 1.94 | 2 | 2 | 2 | 2 | 176 | 284 | 0.129 / 0.087 | 15.2 | 39 % / - % | pequeño, verde oliva y marrón apagado, bastón casi invisible |
| 2 | druida (ella) (3D fuera del juego) | 5 | 2.03 | 2 | 2 | 2 | 2 | 194 | 290 | 0.154 / 0.085 | 16.5 | - | pequeño, verde oliva y marrón apagado, bastón casi invisible |
| 3 | monje (ella) (3D fuera del juego) | 5 | 2.13 | 2 | 2 | 2 | 2 | 168 | 252 | 0.137 / 0.105 | 19.5 | - | cuerpo tubular beige sobre arena, brazos cruzados, cabeza lisa sin rasgos y las garras no se ven |
| 4 | alquimista (él) (3D fuera del juego) | 5 | 2.22 | 3 | 2 | 2 | 2 | 168 | 252 | 0.143 / 0.096 | 17.0 | - | capa corta y ropa marrón sobre arena marrón, el martillo y el frasco son chicos |
| 5 | alquimista (ella) | 5 | 2.25 | 3 | 2 | 2 | 2 | 159 | 254 | 0.125 / 0.111 | 17.5 | 50 % / - % | capa corta y ropa marrón sobre arena marrón, el martillo y el frasco son chicos |
| 6 | monje (él) | 5 | 2.34 | 2 | 2 | 2 | 2 | 169 | 255 | 0.134 / 0.103 | 25.8 | 92 % / - % | cuerpo tubular beige sobre arena, brazos cruzados, cabeza lisa sin rasgos y las garras no se ven |
| 7 | arcanista (ella) | 5 | 2.62 | 4 | 3 | 2 | 3 | 176 | 264 | 0.139 / 0.088 | 17.5 | 34 % / - % | túnica larga vino y gris, vara corta fina con punta naranja; el pelo largo tapa la cara |
| 8 | nigromante (él) | 5 | 2.8 | 4 | 2 | 3 | 3 | 174 | 260 | 0.172 / 0.139 | 20.2 | 40 % / - % | túnica negra con pelo blanco y ojos verdes; en el piso oscuro se pierde, la vara es muy fina |
| 9 | arcanista (él) (3D fuera del juego) | 5 | 2.85 | 4 | 3 | 2 | 3 | 186 | 278 | 0.189 / 0.101 | 17.0 | - | túnica larga vino y gris, vara corta fina con punta naranja; el pelo largo tapa la cara |
| 10 | nigromante (ella) (3D fuera del juego) | 5 | 2.92 | 4 | 2 | 3 | 3 | 173 | 260 | 0.199 / 0.142 | 16.0 | - | túnica negra con pelo blanco y ojos verdes; en el piso oscuro se pierde, la vara es muy fina |
| 11 | cazadora (ella) | 5 | 2.93 | 4 | 4 | 1 | 4 | 168 | 262 | 0.177 / 0.075 | 16.0 | 60 % / - % | capa verde contra la arena y arco bien legible; la capucha esconde la cara |
| 12 | cazadora (él) (3D fuera del juego) | 5 | 2.99 | 4 | 4 | 1 | 4 | 180 | 270 | 0.197 / 0.084 | 16.5 | - | capa verde contra la arena y arco bien legible; la capucha esconde la cara |
| 13 | berserker (ella) | 5 | 3.25 | 4 | 3 | 3 | 4 | 166 | 262 | 0.155 / 0.112 | 22.5 | 56 % / - % | cuernos y hacha doble se leen, la piel pareja con la arena baja el contraste en el piso claro |
| 14 | bandido | 3 | 2.12 | 2 | 2 | 1 | 2 | 192 | 425 | 0.184 / 0.099 | 12.1 | 38 % / 139 % | marrón sobre arena: casi no se separa del piso, sin cara ni arma clara |
| 15 | murcielago_gigante | 3 | 2.21 | 3 | 2 | 1 | 2 | 60 | 100 | 0.194 / 0.087 | 8.0 | 96 % / 111 % | una V fina y baja de contraste, a veces falta de un rumbo |
| 16 | templario (él) | 5 | 3.46 | 5 | 5 | 1 | 4 | 149 | 264 | 0.151 / 0.135 | 39.5 | 48 % / - % | acero, capa roja y escudo con cruz: la mejor silueta y el mejor color; el yelmo cerrado no deja cara y la espada es fina |
| 17 | sin_rostro | 3 | 2.44 | 3 | 2 | 2 | 2 | 222 | 450 | 0.177 / 0.14 | 8.4 | 62 % / 97 % | negro con cara lisa a propósito |
| 18 | guardia_corrupto | 3 | 2.48 | 3 | 2 | 1 | 3 | 181 | 307 | 0.158 / 0.117 | 13.4 | 67 % / 102 % | oscuro y delgado con lanza fina |
| 19 | berserker (él) | 5 | 3.49 | 4 | 3 | 3 | 4 | 161 | 261 | 0.174 / 0.136 | 24.0 | 84 % / - % | cuernos y hacha doble se leen, la piel pareja con la arena baja el contraste en el piso claro |
| 20 | templario (ella) | 5 | 3.49 | 5 | 5 | 1 | 4 | 175 | 263 | 0.182 / 0.12 | 31.2 | 48 % / - % | acero, capa roja y escudo con cruz: la mejor silueta y el mejor color; el yelmo cerrado no deja cara y la espada es fina |
| 21 | gargola | 3 | 2.49 | 3 | 2 | 2 | 2 | 188 | 472 | 0.159 / 0.138 | 12.1 | 51 % / 94 % | gris verdoso que se mimetiza, alas poco claras |
| 22 | lobo_sombrio | 3 | 2.52 | 4 | 2 | 2 | 2 | 110 | 254 | 0.156 / 0.081 | 9.2 | 52 % / 113 % | silueta de lobo clara, gris azulada poco saturada |
| 23 | penitente | 3 | 2.53 | 2 | 2 | 2 | 2 | 154 | 187 | 0.172 / 0.161 | 20.8 | 23 % / 85 % | encorvado y tosco, color pardo apagado |
| 24 | sacerdote_caido | 3 | 2.55 | 3 | 2 | 2 | 2 | 178 | 340 | 0.15 / 0.154 | 16.2 | 73 % / 76 % | túnica gris sin rasgos |
| 25 | desollado | 3 | 2.59 | 3 | 3 | 2 | 2 | 145 | 222 | 0.179 / 0.065 | 12.2 | 76 % / 136 % | rojo carne se separa, anatomía confusa, sin manos |
| 26 | zombi | 3 | 2.59 | 3 | 2 | 2 | 2 | 134 | 190 | 0.166 / 0.129 | 17.6 | 46 % / 87 % | verde oliva apagado, silueta encorvada; es el enemigo que más se ve y el más pobre |
| 27 | cangrejo_cripta | 3 | 2.6 | 3 | 2 | 2 | 3 | 116 | 320 | 0.176 / 0.151 | 11.7 | 88 % / 68 % | beige aplastado contra la arena, solo los ojos verdes lo marcan |
| 28 | necrofago | 3 | 2.65 | 3 | 3 | 2 | 2 | 137 | 223 | 0.148 / 0.115 | 14.0 | 75 % / 114 % | gris azulado con taparrabos, sin manos |
| 29 | carcelero | 3 | 2.67 | 3 | 2 | 2 | 2 | 232 | 280 | 0.184 / 0.155 | 25.5 | 30 % / 62 % | pardo sobre arena, la antorcha es lo único que se lee |
| 30 | ahogado | 3 | 2.84 | 3 | 3 | 2 | 3 | 142 | 226 | 0.169 / 0.076 | 15.7 | 141 % / 104 % | bulto azul saturado que se distingue, sin cara ni manos legibles |
| 31 | caballero_muerto | 3 | 2.91 | 3 | 3 | 2 | 3 | 170 | 256 | 0.166 / 0.115 | 20.1 | 51 % / 72 % | capa roja lee, la espada es una línea fina |
| 32 | monja_hueca | 3 | 2.92 | 4 | 2 | 3 | 2 | 166 | 233 | 0.174 / 0.151 | 14.6 | 44 % / 89 % | hábito negro, cara pálida; poco color |
| 33 | esqueleto_arquero | 3 | 2.96 | 3 | 2 | 3 | 3 | 163 | 251 | 0.158 / 0.152 | 17.3 | 32 % / 99 % | muy fino, el arco es un trazo |
| 34 | aparecida | 3 | 3.02 | 4 | 3 | 3 | 2 | 144 | 230 | 0.14 / 0.152 | 13.0 | 104 % / 81 % | vestido largo claro y cara azul visibles; manos sin definir |
| 35 | cultista | 3 | 3.05 | 4 | 4 | 1 | 3 | 160 | 232 | 0.17 / 0.08 | 17.2 | 45 % / 85 % | capucha roja lee perfecto, la cara es un hueco |
| 36 | ballestero_oscuro | 3 | 3.08 | 4 | 2 | 2 | 4 | 162 | 249 | 0.176 / 0.138 | 14.6 | 66 % / 111 % | yelmo y ballesta se leen, el resto es negro grisáceo sobre piso oscuro |
| 37 | jabali_demonio | 2 | 2.28 | 2 | 2 | 2 | 2 | 96 | 166 | 0.207 / 0.099 | 10.0 | 51 % / 114 % | pardo sobre arena, cuadrúpedo que casi no se separa del piso |
| 38 | ogro | 3 | 3.24 | 4 | 3 | 3 | 3 | 254 | 382 | 0.138 / 0.121 | 17.2 | 24 % / 81 % | cuerpo ancho y garrote, se distingue |
| 39 | satiro | 2 | 2.41 | 2 | 2 | 2 | 2 | 188 | 324 | 0.182 / 0.14 | 16.1 | 36 % / 78 % | flaco, marrón sobre arena, el arma es un palito |
| 40 | diablillo | 2 | 2.46 | 2 | 3 | 1 | 2 | 196 | 298 | 0.184 / 0.11 | 19.6 | 97 % / 82 % | chico, rojo sobre arena, poco cuerpo |
| 41 | hombre_cienaga | 2 | 2.53 | 3 | 2 | 2 | 2 | 222 | 387 | 0.154 / 0.136 | 14.5 | 54 % / 97 % | verde monocromo sin detalle |
| 42 | cazacabezas | 2 | 2.54 | 2 | 2 | 1 | 3 | 208 | 268 | 0.182 / 0.175 | 19.4 | 42 % / 97 % | figura muy flaca y marrón, lanza vertical delgada, sin cara |
| 43 | momia | 2 | 2.56 | 3 | 2 | 2 | 2 | 151 | 197 | 0.151 / 0.151 | 15.6 | 47 % / 110 % | vendas beige sobre arena |
| 44 | madre_cienaga | 2 | 2.57 | 3 | 3 | 3 | 2 | 344 | 560 | 0.153 / 0.123 | 16.6 | 32 % / 39 % | jefe: masa verde con ojos que brillan, brazos y forma confusos |
| 45 | saqueador | 2 | 2.59 | 3 | 2 | 2 | 2 | 169 | 239 | 0.196 / 0.134 | 21.2 | 66 % / 64 % | yelmo claro y ropa parda |
| 46 | golem_de_piedra | 2 | 2.65 | 4 | 3 | 2 | 2 | 251 | 403 | 0.153 / 0.14 | 11.4 | 27 % / 60 % | masa de roca con runas azules, sin manos ni cara |
| 47 | esqueleto | 3 | 3.44 | 4 | 3 | 3 | 3 | 156 | 228 | 0.178 / 0.164 | 21.8 | 44 % / 89 % | calavera, escudo y espada se leen; color hueso apagado |
| 48 | arana_cueva | 3 | 3.46 | 4 | 3 | 3 | 4 | 38 | 82 | 0.258 / 0.174 | 5.5 | 103 % / 371 % | patas y ojos se leen; marrón sobre arena baja el contraste |
| 49 | gusano_de_arena | 2 | 2.7 | 4 | 2 | 3 | 3 | 402 | 618 | 0.166 / 0.092 | 10.7 | 18 % / 51 % | tubo anillado pardo, la boca con dientes se lee de frente |
| 50 | aun_saar | 2 | 2.75 | 3 | 4 | 1 | 2 | 330 | 454 | 0.179 / 0.248 | 51.9 | 19 % / 20 % | jefe final: columna blanca y oro dentro de una nube de polvo, sin cara, brazos ni arma que se lean |
| 51 | abadesa | 2 | 2.85 | 4 | 2 | 2 | 3 | 319 | 480 | 0.198 / 0.163 | 19.0 | 84 % / 54 % | la aureola de púas lee de lejos, pero el hábito negro se funde con el piso oscuro y la cara es un velo sin rasgos |
| 52 | verdugo | 3 | 3.57 | 5 | 4 | 2 | 5 | 385 | 585 | 0.162 / 0.126 | 15.3 | 26 % / 56 % | cuchilla enorme y capucha; es de lo mejor leído |
| 53 | escorpion_gigante | 2 | 3.0 | 4 | 2 | 2 | 4 | 148 | 223 | 0.198 / 0.115 | 10.6 | 72 % / 80 % | cola y pinzas lo definen, pero marrón sobre arena |
| 54 | bruja | 2 | 3.05 | 3 | 3 | 2 | 3 | 220 | 254 | 0.17 / 0.189 | 18.7 | 60 % / 80 % | bastón con gema se ve, cuerpo oscuro y flaco |
| 55 | brujo_diablillo | 2 | 3.2 | 3 | 4 | 2 | 3 | 160 | 162 | 0.158 / 0.13 | 22.1 | 80 % / 81 % | verde y rojo bien separados del piso, pero muy chico |
| 56 | trol_pantano | 2 | 3.26 | 4 | 3 | 3 | 4 | 251 | 490 | 0.13 / 0.094 | 11.8 | 32 % / 99 % | verde grande con maza, buena silueta |
| 57 | campana_ahoga | 2 | 3.28 | 4 | 4 | 3 | 3 | 343 | 507 | 0.109 / 0.188 | 69.8 | 18 % / 26 % | jefe: la campana verde con el ahogado encima se reconoce; brazos pobres |
| 58 | chacal | 2 | 3.32 | 3 | 4 | 3 | 2 | 155 | 236 | 0.169 / 0.149 | 26.3 | 52 % / 88 % | azul, oro y blanco muy distintos del piso; cabeza legible, arma no |
| 59 | hechicera_sangre | 2 | 3.34 | 4 | 4 | 3 | 3 | 152 | 236 | 0.171 / 0.065 | 15.6 | 45 % / 79 % | túnica roja con capa oscura, cara y manos pequeñas |
| 60 | arana_reina | 3 | 4.0 | 5 | 4 | 4 | 4 | 221 | 479 | 0.174 / 0.115 | 24.9 | 59 % / 63 % | cuerpo oscuro con manchas rojas y ojos verdes, lee a cualquier piso |
| 61 | suplicante_animado | 1 | 2.26 | 3 | 2 | 1 | 2 | 168 | 316 | 0.142 / 0.129 | 17.1 | 104 % / 66 % | gris con capucha, sin rasgos |
| 62 | senor_demonio | 2 | 3.64 | 4 | 5 | 3 | 4 | 397 | 606 | 0.13 / 0.169 | 124.6 | 70 % / 31 % | jefe: fuego y alas, la mejor luz; la nube de brasas tapa el cuerpo |
| 63 | heraldo | 1 | 2.46 | 3 | 3 | 2 | 2 | 200 | 305 | 0.098 / 0.131 | 15.1 | 142 % / 59 % | bulto blanco lila sin rasgos |
| 64 | sediento | 1 | 2.61 | 3 | 2 | 2 | 2 | 150 | 272 | 0.187 / 0.176 | 17.1 | 95 % / 72 % | gris flaco sin detalles |
| 65 | ahogado_campanero | 1 | 2.66 | 3 | 2 | 2 | 3 | 144 | 216 | 0.158 / 0.126 | 12.7 | 93 % / 121 % | gris azulado apagado, cuerpo sin rasgos |
| 66 | sirena_hueca | 1 | 2.78 | 3 | 3 | 2 | 2 | 150 | 231 | 0.135 / 0.119 | 20.8 | 120 % / 104 % | cola enroscada rara, cuerpo gris azul |
| 67 | sacerdote_marea | 1 | 2.79 | 3 | 3 | 1 | 4 | 209 | 419 | 0.183 / 0.121 | 20.9 | 77 % / 50 % | báculo largo muy legible, cuerpo verde oscuro |
| 68 | marinero_percebe | 1 | 2.81 | 3 | 2 | 2 | 3 | 193 | 423 | 0.178 / 0.158 | 16.8 | 67 % / 119 % | delgado gris verdoso, el remo se lee |
| 69 | segador | 1 | 2.83 | 4 | 2 | 1 | 4 | 216 | 336 | 0.183 / 0.146 | 9.6 | 45 % / 90 % | la guadaña define la silueta; el cuerpo es negro |
| 70 | cangrejo_relicario | 1 | 2.89 | 3 | 3 | 2 | 3 | 183 | 309 | 0.2 / 0.127 | 21.2 | 58 % / 59 % | caparazón con vela, mejor que el otro cangrejo, patas finas |
| 71 | perro_infernal | 1 | 2.89 | 3 | 4 | 2 | 2 | 127 | 302 | 0.213 / 0.167 | 9.2 | 44 % / 95 % | vetas de brasa lo marcan, cuerpo oscuro |
| 72 | escarchado | 1 | 2.91 | 3 | 3 | 2 | 2 | 188 | 241 | 0.159 / 0.174 | 22.0 | 84 % / 100 % | bulto gris azulado sin rasgos |
| 73 | espectro | 1 | 2.91 | 3 | 4 | 1 | 3 | 181 | 322 | 0.183 / 0.108 | 16.1 | 142 % / 106 % | capucha azul intensa, cara negra |
| 74 | rey_sin_sombra | 2 | 3.96 | 5 | 5 | 3 | 4 | 337 | 502 | 0.185 / 0.146 | 36.1 | 48 % / 44 % | jefe: oro, azul y penacho, silueta clara |
| 75 | angel_sediento | 1 | 3.0 | 5 | 3 | 2 | 3 | 278 | 423 | 0.161 / 0.166 | 12.5 | 49 % / 50 % | las alas abiertas dan la mejor silueta del grupo; color gris lila plano y cara sin rasgos |
| 76 | rey_escarcha | 2 | 4.09 | 5 | 5 | 3 | 5 | 390 | 588 | 0.16 / 0.139 | 34.9 | 27 % / 43 % | jefe: corona de hielo, capa y hachas de cristal; el mejor recortado |
| 77 | caballero_espectral | 1 | 3.27 | 4 | 4 | 2 | 3 | 166 | 446 | 0.201 / 0.165 | 18.1 | 122 % / 64 % | azul y blanco contra cualquier piso; cara tapada |
| 78 | caballero_abismo | 1 | 3.38 | 4 | 4 | 2 | 3 | 255 | 492 | 0.206 / 0.175 | 29.5 | 63 % / 51 % | cuernos, capa y vetas naranja lo recortan; yelmo sin cara |
| 79 | demonio_alado | 1 | 3.38 | 5 | 4 | 3 | 4 | 388 | 582 | 0.161 / 0.073 | 15.4 | 58 % / 40 % | alas grandes y cuernos, garras visibles |
| 80 | gigante_helado | 1 | 3.49 | 5 | 4 | 3 | 3 | 328 | 493 | 0.164 / 0.142 | 21.0 | 75 % / 50 % | gran cuerpo azul con melena blanca, buen recorte |
| 81 | guardian_halo | 1 | 3.64 | 4 | 4 | 2 | 4 | 225 | 448 | 0.174 / 0.195 | 28.8 | 105 % / 63 % | blanco y oro con halo y lanza, buen contraste |
| 82 | dragon_oseo | 1 | 3.67 | 5 | 3 | 3 | 4 | 369 | 555 | 0.18 / 0.205 | 34.7 | 29 % / 42 % | esqueleto de alas abiertas enorme, color hueso y morado algo plano |
| 83 | mano_dorada | 1 | 3.77 | 4 | 4 | 3 | 3 | 80 | 234 | 0.28 / 0.215 | 19.5 | 91 % / 103 % | mano de oro reconocible; chica |
| 84 | lich | 1 | 3.84 | 4 | 5 | 3 | 3 | 241 | 300 | 0.191 / 0.168 | 34.5 | 51 % / 68 % | morado y oro, corona y manos con luz |

## Lo que no se pudo medir y las trampas de la medida

- **Héroes pintados fuera del juego** (los marcados): arcanista él, cazadora él, alquimista él, nigromante ella, monje ella y druida ella son el cuerpo con el género que no es el de la clase; el 3D los pinta en vivo y con la nube cargada la página moría antes de terminar. Se pintaron con el mismo camino del juego (`equipoParaB`, `cuerpoDe`, `pintarSueltoB`), a la escala del juego, y se pegaron sobre el piso del otro género. No llevan la luz del juego ni el grupo de 8.
- **Monstruos a 1080 en el piso oscuro**: no quedó completo (la nube se caía); el alto a 1080 sale del piso claro. A 720 están los 68 en los dos pisos.
- **Grupo de 8 de los monstruos**: el del piso claro se tomó con un código que los dejaba tendidos; vale solo el del oscuro. Se mide cuánto del héroe sigue a la vista con 8 encima y qué parte de lo que ocuparían 8 sueltos se ve (el resto lo tapan entre sí). Es un grupo quieto en pose de ataque, no una pelea real.
- **Piso oscuro**: la cripta con la oscuridad en 0,5; con la de verdad (0,88) los monstruos a 5 casillas de la lámpara salían negros.
- **Máscara** = lo que cambia al poner al sujeto; sombra del piso, motas y hilos del ambiente se descartan por color y apertura, pero un sujeto del color de la arena (bandido, jabalí, cangrejo, satiro, berserker en las dunas) sale con la máscara rota: el alto y los colores salen de menos y eso es parte del bajo contraste. El alto incluye lo que sobresale del cuerpo (aura, polvo del jefe final y del señor demonio).
- **Templario él en el piso claro**: el gesto del reposo (la vela de armas) se coló en el quieto y el alto baja a unos 126 (en el piso oscuro y ella da 172).
- **Las notas de silueta, color, cara y manos, arma o garras** las puse mirando láminas a escala de juego a 720; no hubo revisor ciego. La fluidez en un PC con tarjeta y los sonidos no se miden aquí.
