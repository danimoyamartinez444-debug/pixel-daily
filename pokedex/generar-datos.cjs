const fs = require('node:fs');
const path = require('node:path');

const nombres = `Bulbasaur|Ivysaur|Venusaur|Charmander|Charmeleon|Charizard|Squirtle|Wartortle|Blastoise|Caterpie|Metapod|Butterfree|Weedle|Kakuna|Beedrill|Pidgey|Pidgeotto|Pidgeot|Rattata|Raticate|Spearow|Fearow|Ekans|Arbok|Pikachu|Raichu|Sandshrew|Sandslash|Nidoran♀|Nidorina|Nidoqueen|Nidoran♂|Nidorino|Nidoking|Clefairy|Clefable|Vulpix|Ninetales|Jigglypuff|Wigglytuff|Zubat|Golbat|Oddish|Gloom|Vileplume|Paras|Parasect|Venonat|Venomoth|Diglett|Dugtrio|Meowth|Persian|Psyduck|Golduck|Mankey|Primeape|Growlithe|Arcanine|Poliwag|Poliwhirl|Poliwrath|Abra|Kadabra|Alakazam|Machop|Machoke|Machamp|Bellsprout|Weepinbell|Victreebel|Tentacool|Tentacruel|Geodude|Graveler|Golem|Ponyta|Rapidash|Slowpoke|Slowbro|Magnemite|Magneton|Farfetch'd|Doduo|Dodrio|Seel|Dewgong|Grimer|Muk|Shellder|Cloyster|Gastly|Haunter|Gengar|Onix|Drowzee|Hypno|Krabby|Kingler|Voltorb|Electrode|Exeggcute|Exeggutor|Cubone|Marowak|Hitmonlee|Hitmonchan|Lickitung|Koffing|Weezing|Rhyhorn|Rhydon|Chansey|Tangela|Kangaskhan|Horsea|Seadra|Goldeen|Seaking|Staryu|Starmie|Mr. Mime|Scyther|Jynx|Electabuzz|Magmar|Pinsir|Tauros|Magikarp|Gyarados|Lapras|Ditto|Eevee|Vaporeon|Jolteon|Flareon|Porygon|Omanyte|Omastar|Kabuto|Kabutops|Aerodactyl|Snorlax|Articuno|Zapdos|Moltres|Dratini|Dragonair|Dragonite|Mewtwo|Mew`.split('|');
// Tipos actuales de la especie base, sin formas regionales o alternativas.
const tipos = `Planta/Veneno Planta/Veneno Planta/Veneno Fuego Fuego Fuego/Volador Agua Agua Agua Bicho Bicho Bicho/Volador Bicho/Veneno Bicho/Veneno Bicho/Veneno Volador/Normal Volador/Normal Volador/Normal Normal Normal
Normal/Volador Normal/Volador Veneno Veneno Eléctrico Eléctrico Tierra Tierra Veneno Veneno Veneno/Tierra Veneno Veneno Veneno/Tierra Hada Hada Hada Hada Hada Hada
Veneno/Volador Veneno/Volador Planta/Veneno Planta/Veneno Planta/Veneno Bicho/Planta Bicho/Planta Bicho/Veneno Bicho/Veneno Tierra Tierra Normal Normal Agua Agua Lucha Lucha Fuego Fuego
Agua Agua Agua/Lucha Psíquico Psíquico Psíquico Lucha Lucha Lucha Planta/Veneno Planta/Veneno Planta/Veneno Agua/Veneno Agua/Veneno Roca/Tierra Roca/Tierra Roca/Tierra Fuego Fuego Agua/Psíquico
Agua/Psíquico Eléctrico/Acero Eléctrico/Acero Normal/Volador Normal/Volador Normal/Volador Agua Agua Veneno Veneno Agua Agua/Hielo Fantasma/Veneno Fantasma/Veneno Fantasma/Veneno Roca/Tierra Psíquico Psíquico Agua Agua
Eléctrico Eléctrico Planta/Psíquico Planta/Psíquico Tierra Tierra Lucha Lucha Normal Veneno Veneno Tierra/Roca Tierra/Roca Normal Planta Tierra/Normal Agua Agua Agua Agua
Agua Agua/Psíquico Psíquico/Hada Bicho/Volador Hielo/Psíquico Eléctrico Fuego Bicho Normal Agua Agua/Volador Agua/Hielo Normal Normal Agua Eléctrico Fuego Normal Roca/Agua Roca/Agua
Roca/Agua Roca/Agua Roca/Volador Normal Hielo/Volador Eléctrico/Volador Fuego/Volador Dragón Dragón Dragón/Volador Psíquico Psíquico`.split(/\s+/).map(t => t.split('/'));
tipos[36] = ['Fuego'];
tipos[37] = ['Fuego'];
for (const n of [16,17,18]) tipos[n-1] = ['Normal','Volador'];
for (const n of [39,40]) tipos[n-1] = ['Normal','Hada'];
tipos[86] = ['Agua','Hielo'];
tipos[114] = ['Normal'];
if (nombres.length !== 151 || tipos.length !== 151) throw Error(`Longitudes ${nombres.length} y ${tipos.length}`);
const slug = n => n.toLowerCase().replace(/♀/g, '-f').replace(/♂/g, '-m').replace(/[^a-z0-9-]/g, '');
const datos = nombres.map((nombre, i) => ({numero: i + 1, nombre, ilustracion: `${String(i + 1).padStart(3, '0')}-${slug(nombre)}.svg`, conseguido: false, tipos: tipos[i]}));
fs.mkdirSync(path.join(__dirname, 'data'), {recursive:true});
fs.writeFileSync(path.join(__dirname, 'data/catalogo.json'), JSON.stringify(datos, null, 2) + '\n');
// La copia para navegador permite abrir la vista previa directamente desde el disco.
fs.writeFileSync(path.join(__dirname, 'data/catalogo.js'), 'window.POKEDEX = ' + JSON.stringify(datos) + ';\n');
