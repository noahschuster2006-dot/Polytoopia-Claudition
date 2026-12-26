/* Other-Verse cities: every faction's own city function (a landmark that does something), and every world's
   names for the improvements built on its tiles. Loaded after js/data/verse/fleets.js. The art of the cities
   and improvements is in js/render/verse/cities.js.
   A city function is a set of the same effects research gives (see G.tfx): it is always on for that faction. */
(function (SL) {
  'use strict';
  // faction: [landmark name, effects, what it does]
  const C = {
    avengers: ['Avengers Tower', { heal: 1, vision: 1 }, 'The team is always on call: units heal 1 more in your land and every unit sees 1 tile further.'],
    thanosrealm: ['The Sanctuary Throne', { killStar: 2 }, 'Every world that falls feeds the Titan\'s war chest: +2★ for each kill.'],
    asgard: ['The Bifröst Observatory', { lvlStar: 1, vision: 1 }, 'Heimdall watches the Nine Realms: +1★ a turn for each city of level 4 or more, and every unit sees 1 tile further.'],
    guardians: ['The Collector\'s Market', { marketStar: 1, killStar: 1 }, 'Knowhere buys anything: +1★ a turn for each Market, and +1★ for each kill.'],
    latveria: ['Castle Doom', { wall: 0.5, cityDef: 0.5 }, 'Doom\'s own fortress design: city walls give +0.5 more defence and units in your cities defend +0.5.'],
    empire: ['The Imperial Garrison', { cityDef: 1 }, 'A garrison in every city: units in your cities defend +1.'],
    rebels: ['The Hidden Base', { heal: 2 }, 'Medical frigates and bacta tanks: units heal 2 more in your land.'],
    hutts: ['The Spice Exchange', { cityStar: 1 }, 'Every city pays its cut: +1★ a turn for each city you hold (up to 4).'],
    mandalore: ['The Great Forge', { meleeHp: 2, cityDef: 0.5 }, 'Beskar for every warrior: melee troops have +2 maximum health, and units in your cities defend +0.5.'],
    gondor: ['The White Tower', { wall: 0.5, cityDef: 0.5 }, 'The walls of Minas Tirith: city walls give +0.5 more defence and units in your cities defend +0.5.'],
    mordor: ['Barad-dûr', { killStar: 1, vision: 1 }, 'The Eye sees all, and Mordor pays for every head: +1★ for each kill and every unit sees 1 tile further.'],
    erebor: ['The Halls of Erebor', { lvlStar: 1, cityDef: 0.5 }, 'Gold beneath the mountain: +1★ a turn for each city of level 4 or more, and units in your cities defend +0.5.'],
    lothlorien: ['Caras Galadhon', { heal: 1, forestHeal: 2 }, 'The healing of the Elves: units heal 1 more in your land and 2 more in any forest.'],
    rohan: ['Meduseld', { mountMv: 1 }, 'The Golden Hall sends out its riders: mounted troops move 1 further.'],
    imperium: ['The Imperial Cathedral', { cityDef: 1 }, 'Every city a fortress of faith: units in your cities defend +1.'],
    orks: ['Da Big Boss\'s Fort', { killStar: 2 }, 'Teef for every krumped enemy: +2★ for each kill.'],
    chaos: ['The Dark Temple', { killStar: 1, hp: 1 }, 'Blood for the gods: +1★ for each kill, and every unit has +1 maximum health.'],
    aeldari: ['The Dome of Crystal Seers', { techDisc: 1 }, 'The seers foresee every path: research costs 1★ less.'],
    tyranids: ['The Hive Node', { heal: 2 }, 'Capillary towers feed the swarm: units heal 2 more in your land.'],
    greenarmy: ['The Toy Fort', { cityDef: 0.5, vision: 1 }, 'Sarge\'s lookout post: units in your cities defend +0.5 and every unit sees 1 tile further.'],
    tanarmy: ['The Great Sandcastle', { wall: 1 }, 'Packed sand and moats: city walls give +1 more defence.'],
    bluearmy: ['The Poolside Black Market', { marketStar: 1, portStar: 1 }, 'Everything is for sale by the pool: +1★ a turn for each Market and for each city with a Port (up to 4).'],
    greyarmy: ['The Swamp Hideout', { forestDef: 0.5, heal: 1 }, 'Camouflage and field hospitals: +0.5 defence in forests, and units heal 1 more in your land.'],
  };
  SL.VERSE_CITY = {};
  for (const fid in C) { const [name, fx, d] = C[fid]; SL.VERSE_CITY[fid] = { name, fx, d }; }
  // each world's names for the improvements (the look of each is drawn by world, see A.VIMP)
  const N = {
    marvel: { farm: 'Rooftop Garden', mine: 'Vibranium Dig', hut: 'Park Ranger Lodge', port: 'Pier', shrine: 'Memorial', mill: 'Bakery', sawmill: 'Construction Site', forge: 'Stark Foundry', market: 'Shopping Mall', customs: 'Harbor Authority' },
    starwars: { farm: 'Moisture Farm', mine: 'Spice Mine', hut: 'Scrapyard', port: 'Landing Pad', shrine: 'Kyber Shrine', mill: 'Protein Plant', sawmill: 'Salvage Works', forge: 'Droid Foundry', market: 'Cantina Bazaar', customs: 'Spaceport Customs' },
    lotr: { farm: 'Farmstead', mine: 'Mithril Mine', hut: 'Woodsman\'s Lodge', port: 'Haven', shrine: 'Shrine of the Valar', mill: 'Watermill', sawmill: 'Sawpit', forge: 'Smithy', market: 'Market Square', customs: 'Toll House' },
    wh40k: { farm: 'Agri-Dome', mine: 'Promethium Rig', hut: 'Reclaimer Hut', port: 'Void Dock', shrine: 'Imperial Shrine', mill: 'Ration Plant', sawmill: 'Reclamation Mill', forge: 'Manufactorum', market: 'Trade Hub', customs: 'Tithe House' },
    toys: { farm: 'Sandbox Garden', mine: 'Marble Pit', hut: 'Popsicle-Stick Hut', port: 'Toy Dock', shrine: 'Teddy Bear Shrine', mill: 'Cookie Jar', sawmill: 'Craft Table', forge: 'Crayon Melter', market: 'Toy Shop', customs: 'Lost and Found' },
  };
  SL.VERSE_IMP = N;
  // an improvement's name for a faction
  SL.impName = (fid, k) => { const f = fid && SL.FACTIONS[fid], n = f && f.verse && N[f.verse]; return (n && n[k]) || (SL.BUILDINGS[k] ? SL.BUILDINGS[k].name : k); };
  // the city style of each faction: its own city (js/render/verse/cities.js), built on the family of its old style
  SL.VERSE_CITY_BASE = {};
  for (const f of SL.VERSE_LIST || []) { SL.VERSE_CITY_BASE['v_' + f.id] = f.city; f.city = 'v_' + f.id; }
})(globalThis.SL = globalThis.SL || {});
