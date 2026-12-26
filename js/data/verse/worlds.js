/* Other-Verse worlds: what each faction's land is made of, and what its ships, towns and works are.
   Loaded after js/data/otherverse.js. The art for all of it is in js/render/verse/worlds.js.
     SL.VERSE_TERRAIN[fid]  the faction's region of the map: its ground pattern (pat), the sides of its land blocks (side),
                            what stands on its forest tiles (tree) and its mountain tiles (mtn), its water (water) and colours.
                            noSeason: the place has no winter or autumn (space stations, deserts, the warp, a toy box). */
(function (SL) {
  'use strict';
  const T = (name, pat, side, tree, mtn, water, ground, treeColor, mountain, o) => Object.assign({ name, pat, side, tree, mtn, water, ground, treeColor, mountain }, o || null);
  const NS = { noSeason: true };
  SL.VERSE_TERRAIN = {
    // ---- Marvel: New York's streets and parks beside the rivers, and the cosmic realms out in space ----
    avengers: T('New York City', 'street', 'concrete', 'parktree', 'skyscraper', 'river', '#8c9098', '#4a9a3a', '#a4b0c2'),
    thanosrealm: T('Titan', 'redrock', 'redstone', 'ruinpillar', 'titanruin', 'space', '#b0684a', '#a08a78', '#8a4a3a', NS),
    asgard: T('Asgard', 'goldpath', 'goldstone', 'goldtree', 'goldspire', 'cosmic', '#7ab858', '#f2c84a', '#e0c070', NS),
    guardians: T('Knowhere', 'asteroid', 'asteroid', 'neonspire', 'asteroidrock', 'space', '#6e6874', '#ff4ab8', '#5a5262', NS),
    latveria: T('Latveria', 'cobble', 'stone', 'pine', 'castlecrag', 'river', '#7a8a6a', '#2a5a3a', '#6a6a78'),
    // ---- Star Wars: every world is a rock adrift in space ----
    empire: T('The Death Star', 'plating', 'metal', 'turbolaser', 'sensortower', 'space', '#7c828a', '#5a6068', '#6a7078', NS),
    rebels: T('Yavin 4', 'jungle', 'asteroid', 'yavin', 'massassi', 'space', '#4a8a3a', '#2a6a2a', '#8a8a72', NS),
    hutts: T('Tatooine', 'dune', 'sandstone', 'vaporator', 'mesa', 'space', '#e0c080', '#b8b0a0', '#c09060', NS),
    mandalore: T('Mandalore', 'whitesand', 'whiterock', 'mandocrystal', 'domecrag', 'space', '#e6e2d6', '#a8d0e0', '#d0ccc0', NS),
    // ---- Middle-earth ----
    gondor: T('Gondor', 'meadow', 'whitestone', 'whitetree', 'whitemtn', null, '#8ab060', '#eef2f6', '#b8bcc8'),
    mordor: T('Mordor', 'ash', 'basalt', 'deadspike', 'volcano', 'murk', '#4a4440', '#2a2420', '#3a3230', NS),
    erebor: T('Erebor', 'rock', 'stone', 'pine', 'lonely', null, '#8a8a78', '#3a5a3a', '#7a7a80'),
    lothlorien: T('Lothlórien', 'goldleaf', 'earth', 'mallorn', 'hill', null, '#8aa858', '#e8c040', '#7a9a58', NS),
    rohan: T('Rohan', 'plains', 'earth', 'oak', 'peaks', null, '#b8b060', '#4a7a3a', '#9a9888'),
    // ---- the 41st millennium ----
    imperium: T('Hive World', 'hive', 'metal', 'gothicspire', 'hivespire', 'sludge', '#6a6a6a', '#8a7a5a', '#5a5a62', NS),
    orks: T('Ork Scrapyard', 'scrap', 'rust', 'scrapheap', 'scrapmound', 'sludge', '#8a6a4a', '#7a5a3a', '#6a5040', NS),
    chaos: T('The Eye of Terror', 'warp', 'obsidian', 'warpspike', 'warpcrag', 'warpsea', '#5a3a4a', '#c02a5a', '#3a2030', NS),
    aeldari: T('Craftworld', 'craftworld', 'wraithbone', 'wraithtree', 'wraithcrystal', 'cosmic', '#d8d0b8', '#4ad8c8', '#e0d8c0', NS),
    tyranids: T('Hive Fleet', 'creep', 'flesh', 'sporechimney', 'hivemound', 'biosoup', '#8a4a7a', '#c060a0', '#6a3060', NS),
    // ---- the toy box: a house, a garden and the things in it ----
    greenarmy: T('The Backyard', 'lawn', 'soil', 'flowers', 'flowerpot', null, '#6ab040', '#ff6a8a', '#c8703a'),
    tanarmy: T('The Sandbox', 'sandbox', 'plank', 'pailspade', 'sandcastle', null, '#e8d090', '#e84a3a', '#d8b870', NS),
    bluearmy: T('The Pool Deck', 'pooltile', 'tile', 'noodle', 'blockstack', 'pool', '#d8e8f0', '#ff8a2a', '#4a8ae8', NS),
    greyarmy: T('The Swamp', 'mud', 'soil', 'reedbed', 'bunkerruin', 'swamp', '#7a8050', '#6a8a3a', '#8a8a80'),
  };
  // what each region calls its land and water, and what its resources are: 'kind=art:Name' (art from A.VRES in
  // js/render/verse/worlds.js, '#rrggbb' its colour; an empty art keeps the plain look and only renames it)
  const PLACE = {
    avengers: ['Streets|Central Park|Skyscrapers|East River|New York Harbor', 'fruit=hotdog:Hot dog stands;crop=planters:Rooftop gardens;game=foodtruck:Food trucks;ore=wreck#5a6a72:Chitauri wreckage;fish=:River fish;leviathan=chitauri:Leviathan wreck'],
    thanosrealm: ['Red wastes|Fallen columns|Dead towers|Open space|Deep space', 'fruit=crates#7a5a8a:Outrider supply caches;crop=fungus#8a6a9a:Titan moss;game=critter#6a5a6a:Scavenger beasts;ore=crystals#9a4ad8:Titanian ore;fish=salvage:Drifting salvage;leviathan=derelict:Derelict warship'],
    asgard: ['Golden fields|Golden groves|Palace spires|The cosmos|Deep cosmos', 'fruit=goldapples:Golden apples;crop=:Asgardian wheat;game=:Wild boar;ore=crystals#c8ccd8:Uru ore;fish=motes#ffe08a:Star motes;leviathan=tentacles#5a8a6a:World Serpent coils'],
    guardians: ['Mining decks|Neon spires|Mining rock|Open space|Deep space', 'fruit=crates#8a5a3a:Black-market crates;crop=hydro:Hydroponic racks;game=critter#c8a080:Orloni;ore=crystals#f0a040:Celestial ore;fish=salvage:Drifting salvage;leviathan=abilisk:Abilisk'],
    latveria: ['Cobbled lanes|Pine woods|Castle crags|River|Sea', 'fruit=:Orchards;crop=:Fields;game=:Wild game;ore=wreck#4a6a4a:Doombot scrap;fish=:River fish;leviathan=:Sea beast'],
    empire: ['Deck plating|Turbolaser batteries|Command towers|Open space|Deep space', 'fruit=crates#6a7078:Ration crates;crop=hydro:Hydroponics bay;game=droid:Stray droids;ore=crystals#4ab8ff:Kyber crystals;fish=salvage:Starship debris;leviathan=exogorth:Exogorth'],
    rebels: ['Jungle floor|Massassi jungle|Temples|Open space|Deep space', 'fruit=:Jungle fruit;crop=planters#7a5a3a:Base gardens;game=critter#7a8a4a:Woolamanders;ore=crates#c8a060:Salvaged parts;fish=salvage:Starship debris;leviathan=tentacles#6a8aa8:Purrgil pod'],
    hutts: ['Dunes|Vaporator farm|Mesas|Open space|Deep space', 'fruit=crates#a06a3a:Spice crates;crop=:Moisture crops;game=bantha:Bantha herd;ore=wreck#8a7a6a:Jawa scrap;fish=salvage:Wreck drift;leviathan=exogorth:Exogorth'],
    mandalore: ['White sands|Crystal growths|Domed cities|Open space|Deep space', 'fruit=crates#8a9aa8:Supply caches;crop=hydro:Dome farms;game=:Wild beasts;ore=crystals#d8dce4:Beskar ore;fish=salvage:Wreck drift;leviathan=mythosaur:Mythosaur'],
    gondor: ['Pelennor|White trees|White Mountains|Anduin|Bay of Belfalas', 'fruit=:Orchards;crop=:Pelennor fields;game=:Deer;ore=:Ore;fish=:Fish;leviathan=:Sea beast'],
    mordor: ['Ash plains|Dead thickets|Fire mountains|Fouled water|Sea of Nurnen', 'fruit=fungus#6a5a4a:Bitter fungus;crop=:Nurnen fields;game=critter#4a3a30:Cave beasts;ore=crystals#3a3a42:Black iron;fish=eels#2a2a26:Eels;leviathan=tentacles#3a4a3a:The Watcher in the Water'],
    erebor: ['Stony slopes|Pine woods|The Lonely Mountain|River Running|Long Lake', 'fruit=fungus#c8a070:Mushroom groves;crop=:Dale farms;game=goat:Mountain goats;ore=crystals#e8f0f8:Mithril;fish=:Fish;leviathan=:Sea serpent'],
    lothlorien: ['Elven glades|Mallorn groves|Cerin Amroth|Silverlode|Anduin', 'fruit=:Elven fruit;crop=:Lembas wheat;game=:Deer;ore=:Ore;fish=:Fish;leviathan=:Sea beast'],
    rohan: ['Grasslands|Oak woods|White Mountains|Entwash|Sea', 'fruit=:Orchards;crop=:Westfold fields;game=:Wild herds;ore=:Ore;fish=:Fish;leviathan=:Sea beast'],
    imperium: ['Hive decks|Shrine spires|Hive spires|Toxic sump|Sump sea', 'fruit=crates#6a6a5a:Ration stores;crop=hydro:Algae vats;game=critter#7a6a5a:Sump rats;ore=crystals#8a9aa8:Adamantium;fish=eels#4a5a3a:Sump eels;leviathan=tentacles#5a6a4a:Sump leviathan'],
    orks: ['Scrapyard|Scrap heaps|Scrap mounds|Oily sump|Oily sea', 'fruit=fungus#c84a2a:Fungus patch;crop=fungus#8a9a3a:Fungus beds;game=squig#d85a2a:Squig herd;ore=wreck#8a6a4a:Scrap metal;fish=eels#4a5a3a:Sump fish;leviathan=tentacles#6a8a3a:Sea squiggoth'],
    chaos: ['Warped ground|Warp spikes|Warp crags|Warp sea|Deep warp', 'fruit=fungus#c02a6a:Daemonfruit;crop=:Blood fields;game=squig#a02a6a:Chaos spawn;ore=crystals#6aff4a:Warpstone;fish=motes#ff6ab8:Warp motes;leviathan=tentacles#8a2a6a:Warp leviathan'],
    aeldari: ['Wraithbone decks|Wraithbone groves|Crystal domes|The void|Deep void', 'fruit=goldapples:Dome orchards;crop=hydro:Bio-dome crops;game=:Dome fauna;ore=crystals#4ad8c8:Spirit stones;fish=motes#6af8e8:Void motes;leviathan=tentacles#4a4a8a:Void beast'],
    tyranids: ['Creep|Spore chimneys|Capillary towers|Digestion pools|Bio-soup', 'fruit=fungus#c060a0:Biomass nodes;crop=fungus#8a4a7a:Creep fungus;game=critter#a87aa0:Prey beasts;ore=crystals#e0d0c0:Chitin deposits;fish=eels#6a2a6a:Spawn;leviathan=tentacles#8a3a8a:Hive leviathan'],
    greenarmy: ['Lawn|Flower bed|Flowerpot|Puddle|Garden pond', 'fruit=strawberry:Strawberry patch;crop=planters#8a5a3a:Vegetable patch;game=beetle#2a6a3a:Beetles;ore=caps:Bottle caps;fish=tadpoles:Tadpoles;leviathan=fishc#ff8a2a:Goldfish'],
    tanarmy: ['Sandbox|Pails & spades|Sandcastle|Puddle|Wading pool', 'fruit=juicebox:Juice boxes;crop=crumbs:Picnic crumbs;game=beetle#3a2a2a:Ants;ore=buriedtoy:Buried toys;fish=toyfish:Rubber ducks;leviathan=shark#8a9aa8:Rubber shark'],
    bluearmy: ['Pool deck|Noodles & loungers|Block tower|Swimming pool|Deep end', 'fruit=snacks:Snack bowls;crop=planters#e8e8e8:Potted plants;game=frog#4ab85a:Pool frogs;ore=coins:Lost coins;fish=toyfish:Floating toys;leviathan=shark#4a8ae8:Inflatable shark'],
    greyarmy: ['Mud|Reed beds|Old bunkers|Swamp|Bog', 'fruit=strawberry:Bog berries;crop=planters#5a4a3a:Moss patch;game=frog#5a7a3a:Frogs;ore=nails:Rusty nails;fish=tadpoles:Tadpoles;leviathan=turtle:Snapping turtle'],
  };
  for (const fid in PLACE) {
    const th = SL.VERSE_TERRAIN[fid], [tn, rs] = PLACE[fid], n = tn.split('|');
    th.tn = { field: n[0], forest: n[1], mountain: n[2], water: n[3], ocean: n[4] };
    th.rk = {}; th.rn = {};
    for (const e of rs.split(';')) { const [k, v] = e.split('='), i = v.indexOf(':'), art = v.slice(0, i); th.rn[k] = v.slice(i + 1); if (art) th.rk[k] = art; }
  }
  // the faction's own biome follows its region (its skins are built from it)
  for (const fid in SL.VERSE_TERRAIN) {
    const f = SL.FACTIONS[fid], th = SL.VERSE_TERRAIN[fid]; if (!f) continue;
    th.id = fid;
    Object.assign(f.biome, { ground: th.ground, tree: th.tree, treeColor: th.treeColor, mountain: th.mountain });
  }
  // each faction keeps the climate it had (it decides who winter slows), whatever now grows on its land
  const CLIMATE = { asgard: 'cold', latveria: 'cold', empire: 'cold', mandalore: 'cold', erebor: 'cold', lothlorien: 'cold', guardians: 'hot', rebels: 'hot', hutts: 'hot', tanarmy: 'hot' };
  const baseClimate = SL.climateOf;
  SL.climateOf = fid => (SL.VERSE_TERRAIN[fid] ? CLIMATE[fid] || 'temperate' : baseClimate(fid));
  if (SL.clearSkins) SL.clearSkins();
  if (SL.clearVerseSkins) SL.clearVerseSkins();
})(globalThis.SL = globalThis.SL || {});
