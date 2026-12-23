/* Tech tree: 5 branches x 10 techs over five tiers (1 + 2 + 3 + 2 + 2).
   fx: passive effects summed by G.tfx() in the engine. Each faction sees its own version of this tree
   (names, costs, an exclusive tech and locked techs): see js/data/trees.js. */
(function (SL) {
  'use strict';
  SL.BRANCHES = [
    { id: 'saddle', name: 'Saddle', color: '#e0a64a', icon: '🐎' },
    { id: 'harvest', name: 'Harvest', color: '#7cc35b', icon: '🌾' },
    { id: 'stone', name: 'Stone', color: '#9aa3b5', icon: '⛏' },
    { id: 'hunt', name: 'Hunt', color: '#3f9a5a', icon: '🏹' },
    { id: 'tide', name: 'Tide', color: '#4aa7e0', icon: '⚓' },
  ];
  SL.TECHS = {
    // ---- Saddle ----
    riding:      { name: 'Riding', tier: 1, branch: 0, req: null, desc: 'Train Riders.' },
    roads:       { name: 'Roads', tier: 2, branch: 0, req: 'riding', desc: 'Build roads: half move cost between road tiles and cities.' },
    barter:      { name: 'Barter', tier: 2, branch: 0, req: 'riding', desc: 'Build Markets (+1 star/turn per adjacent building).' },
    chivalry:    { name: 'Chivalry', tier: 3, branch: 0, req: 'roads', desc: 'Train Knights.' },
    husbandry:   { name: 'Husbandry', tier: 3, branch: 0, req: 'roads', desc: 'Train War Beasts that trample their foes.' },
    cartography: { name: 'Cartography', tier: 3, branch: 0, req: 'barter', desc: 'Train Scouts. All units +1 vision.' },
    leadership:  { name: 'Leadership', tier: 4, branch: 0, req: 'chivalry', desc: 'Train Heralds. Mounted units +0.5 attack.', fx: { mountAtk: 0.5 } },
    commerce:    { name: 'Commerce', tier: 4, branch: 0, req: 'cartography', desc: 'Every Market gives +1 extra star per turn.', fx: { marketStar: 1 } },
    conquest:    { name: 'Conquest', tier: 5, branch: 0, req: 'leadership', desc: 'Mounted units +1 movement.', fx: { mountMv: 1 } },
    aeronautics: { name: 'Aeronautics', tier: 5, branch: 0, req: 'commerce', desc: 'Train Gliders that soar over any terrain.' },

    // ---- Harvest ----
    gathering:   { name: 'Gathering', tier: 1, branch: 1, req: null, desc: 'Harvest fruit (+1 population).' },
    farming:     { name: 'Farming', tier: 2, branch: 1, req: 'gathering', desc: 'Build Farms on crops (+2 population).' },
    rites:       { name: 'Rites', tier: 2, branch: 1, req: 'gathering', desc: 'Build Shrines (+1 population, +score).' },
    milling:     { name: 'Milling', tier: 3, branch: 1, req: 'farming', desc: 'Build Mills (+1 pop per adjacent farm).' },
    mysticism:   { name: 'Mysticism', tier: 3, branch: 1, req: 'rites', desc: 'Train Mystics who heal and convert.' },
    herbalism:   { name: 'Herbalism', tier: 3, branch: 1, req: 'rites', desc: 'Units heal 2 extra inside your borders.', fx: { heal: 2 } },
    granaries:   { name: 'Granaries', tier: 4, branch: 1, req: 'milling', desc: 'Every city you own gains 1 population at once.', fx: { cityPop: 1 } },
    theology:    { name: 'Theology', tier: 4, branch: 1, req: 'mysticism', desc: 'Shrines give +1 star per turn (up to 4 cities).', fx: { shrineStar: 1 } },
    festivals:   { name: 'Festivals', tier: 5, branch: 1, req: 'granaries', desc: '+1 star per turn for each city of level 4 or more.', fx: { lvlStar: 1 } },
    alchemy:     { name: 'Alchemy', tier: 5, branch: 1, req: 'theology', desc: 'Train Sappers who blast walls and crowds.' },

    // ---- Stone ----
    climbing:    { name: 'Climbing', tier: 1, branch: 2, req: null, desc: 'Move onto mountains; mountain defence bonus.' },
    mining:      { name: 'Mining', tier: 2, branch: 2, req: 'climbing', desc: 'Build Mines on ore (+2 population).' },
    masonry:     { name: 'Masonry', tier: 2, branch: 2, req: 'climbing', desc: 'Train Defenders. Build city Bastions.' },
    smithing:    { name: 'Smithing', tier: 3, branch: 2, req: 'mining', desc: 'Train Swordsmen. Build Forges (+2 pop per adjacent mine).' },
    bronzework:  { name: 'Bronzework', tier: 3, branch: 2, req: 'mining', desc: 'Train Spearmen who brace against riders.' },
    engineering: { name: 'Engineering', tier: 3, branch: 2, req: 'masonry', desc: 'Train Catapults.' },
    steelworking:{ name: 'Steelworking', tier: 4, branch: 2, req: 'smithing', desc: 'Melee land units +2 maximum health.', fx: { meleeHp: 2 } },
    siegecraft:  { name: 'Siegecraft', tier: 4, branch: 2, req: 'engineering', desc: 'Train Ballistae that shoot down flyers.' },
    mechanics:   { name: 'Mechanics', tier: 5, branch: 2, req: 'steelworking', desc: 'Train Crossbowmen. Melee land units +0.25 defence.', fx: { meleeDef: 0.25 } },
    fortification:{ name: 'Fortification', tier: 5, branch: 2, req: 'siegecraft', desc: 'City walls are stronger (+0.5 defence bonus).', fx: { wall: 0.5 } },

    // ---- Hunt ----
    hunting:     { name: 'Hunting', tier: 1, branch: 3, req: null, desc: 'Hunt wild game (+1 population).' },
    archery:     { name: 'Archery', tier: 2, branch: 3, req: 'hunting', desc: 'Train Archers. Forest defence bonus.' },
    forestry:    { name: 'Forestry', tier: 2, branch: 3, req: 'hunting', desc: 'Build Lumber Huts. Clear forests for stars.' },
    tactics:     { name: 'Tactics', tier: 3, branch: 3, req: 'archery', desc: 'Drill units for experience. Build Barracks.' },
    tracking:    { name: 'Tracking', tier: 3, branch: 3, req: 'archery', desc: 'Train Skirmishers who strike and fall back.' },
    carpentry:   { name: 'Carpentry', tier: 3, branch: 3, req: 'forestry', desc: 'Build Sawmills (+1 pop per adjacent hut). Grow forests.' },
    warcraft:    { name: 'Warcraft', tier: 4, branch: 3, req: 'tactics', desc: 'Train Berserkers.' },
    woodcraft:   { name: 'Woodcraft', tier: 4, branch: 3, req: 'carpentry', desc: 'Units in forests +0.5 defence and heal 2 extra.', fx: { forestDef: 0.5, forestHeal: 2 } },
    espionage:   { name: 'Espionage', tier: 5, branch: 3, req: 'warcraft', desc: 'Train Assassins who stay hidden until they strike.' },
    wildlore:    { name: 'Wildlore', tier: 5, branch: 3, req: 'woodcraft', desc: 'Ranged units +0.5 attack.', fx: { rangedAtk: 0.5 } },

    // ---- Tide ----
    fishing:     { name: 'Fishing', tier: 1, branch: 4, req: null, desc: 'Catch fish. Build Ports; units embark as Skiffs.' },
    sailing:     { name: 'Sailing', tier: 2, branch: 4, req: 'fishing', desc: 'Upgrade to Corsairs. Enter deep ocean.' },
    aquaculture: { name: 'Aquaculture', tier: 2, branch: 4, req: 'fishing', desc: 'Hunt leviathans. Water defence bonus.' },
    navigation:  { name: 'Navigation', tier: 3, branch: 4, req: 'sailing', desc: 'Upgrade to Ironclads and Mortar Barges.' },
    shipwright:  { name: 'Shipwright', tier: 3, branch: 4, req: 'sailing', desc: 'Boats +1 defence and +3 maximum health.', fx: { boatDef: 1, boatHp: 3 } },
    harbors:     { name: 'Harbors', tier: 3, branch: 4, req: 'aquaculture', desc: 'Build Customs Houses (+1 star/turn per adjacent port).' },
    admiralty:   { name: 'Admiralty', tier: 4, branch: 4, req: 'navigation', desc: 'Boats +1 movement.', fx: { boatMv: 1 } },
    pearldiving: { name: 'Pearl Diving', tier: 4, branch: 4, req: 'harbors', desc: '+1 star per turn for each city with a Port (up to 4).', fx: { portStar: 1 } },
    broadsides:  { name: 'Broadsides', tier: 5, branch: 4, req: 'admiralty', desc: 'Boats +1 attack.', fx: { boatAtk: 1 } },
    tidemastery: { name: 'Tide Mastery', tier: 5, branch: 4, req: 'pearldiving', desc: 'Units in water +0.5 defence and +1 vision.', fx: { waterDef: 0.5, waterVision: 1 } },
  };
  SL.TECH_TIERS = 5;
  SL.techCost = function (tier, cities, trait) {
    let c = tier * (Math.max(1, cities) + 3);
    if (trait === 'scholars') c = Math.ceil(c * 0.75);
    return c;
  };
})(globalThis.SL = globalThis.SL || {});
