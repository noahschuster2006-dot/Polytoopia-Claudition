/* Tech tree: 5 branches x (1 tier-1, 2 tier-2, 2 tier-3). */
(function (SL) {
  'use strict';
  SL.BRANCHES = [
    { id: 'saddle', name: 'Saddle', color: '#e0a64a' },
    { id: 'harvest', name: 'Harvest', color: '#7cc35b' },
    { id: 'stone', name: 'Stone', color: '#9aa3b5' },
    { id: 'hunt', name: 'Hunt', color: '#3f9a5a' },
    { id: 'tide', name: 'Tide', color: '#4aa7e0' },
  ];
  SL.TECHS = {
    riding:      { name: 'Riding', tier: 1, branch: 0, req: null, desc: 'Train Riders.' },
    roads:       { name: 'Roads', tier: 2, branch: 0, req: 'riding', desc: 'Build roads: half move cost between road tiles and cities.' },
    barter:      { name: 'Barter', tier: 2, branch: 0, req: 'riding', desc: 'Build Markets (+1 star/turn per adjacent building).' },
    chivalry:    { name: 'Chivalry', tier: 3, branch: 0, req: 'roads', desc: 'Train Knights.' },
    cartography: { name: 'Cartography', tier: 3, branch: 0, req: 'barter', desc: 'Train Scouts. All units +1 vision.' },

    gathering:   { name: 'Gathering', tier: 1, branch: 1, req: null, desc: 'Harvest fruit (+1 population).' },
    farming:     { name: 'Farming', tier: 2, branch: 1, req: 'gathering', desc: 'Build Farms on crops (+2 population).' },
    rites:       { name: 'Rites', tier: 2, branch: 1, req: 'gathering', desc: 'Build Shrines (+1 population, +score).' },
    milling:     { name: 'Milling', tier: 3, branch: 1, req: 'farming', desc: 'Build Mills (+1 pop per adjacent farm).' },
    mysticism:   { name: 'Mysticism', tier: 3, branch: 1, req: 'rites', desc: 'Train Mystics who heal and convert.' },

    climbing:    { name: 'Climbing', tier: 1, branch: 2, req: null, desc: 'Move onto mountains; mountain defence bonus.' },
    mining:      { name: 'Mining', tier: 2, branch: 2, req: 'climbing', desc: 'Build Mines on ore (+2 population).' },
    masonry:     { name: 'Masonry', tier: 2, branch: 2, req: 'climbing', desc: 'Train Defenders. Build city Bastions.' },
    smithing:    { name: 'Smithing', tier: 3, branch: 2, req: 'mining', desc: 'Train Swordsmen. Build Forges (+2 pop per adjacent mine).' },
    engineering: { name: 'Engineering', tier: 3, branch: 2, req: 'masonry', desc: 'Train Catapults.' },

    hunting:     { name: 'Hunting', tier: 1, branch: 3, req: null, desc: 'Hunt wild game (+1 population).' },
    archery:     { name: 'Archery', tier: 2, branch: 3, req: 'hunting', desc: 'Train Archers. Forest defence bonus.' },
    forestry:    { name: 'Forestry', tier: 2, branch: 3, req: 'hunting', desc: 'Build Lumber Huts. Clear forests for stars.' },
    tactics:     { name: 'Tactics', tier: 3, branch: 3, req: 'archery', desc: 'Drill units for experience. Build Barracks.' },
    carpentry:   { name: 'Carpentry', tier: 3, branch: 3, req: 'forestry', desc: 'Build Sawmills (+1 pop per adjacent hut). Grow forests.' },

    fishing:     { name: 'Fishing', tier: 1, branch: 4, req: null, desc: 'Catch fish. Build Ports; units embark as Skiffs.' },
    sailing:     { name: 'Sailing', tier: 2, branch: 4, req: 'fishing', desc: 'Upgrade to Corsairs. Enter deep ocean.' },
    aquaculture: { name: 'Aquaculture', tier: 2, branch: 4, req: 'fishing', desc: 'Hunt leviathans. Water defence bonus.' },
    navigation:  { name: 'Navigation', tier: 3, branch: 4, req: 'sailing', desc: 'Upgrade to Ironclads and Mortar Barges.' },
    harbors:     { name: 'Harbors', tier: 3, branch: 4, req: 'aquaculture', desc: 'Build Customs Houses (+1 star/turn per adjacent port).' },
  };
  SL.techCost = function (tier, cities, trait) {
    let c = tier * (Math.max(1, cities) + 3);
    if (trait === 'scholars') c = Math.ceil(c * 0.75);
    return c;
  };
})(globalThis.SL = globalThis.SL || {});
