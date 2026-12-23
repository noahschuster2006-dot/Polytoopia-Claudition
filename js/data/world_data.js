/* World data: faction wonders, wild monsters, seasons and climates. */
(function (SL) {
  'use strict';

  // ---------------- wonders ----------------
  // One unique monument per faction. Built once, in a city of level 3+.
  SL.WONDER_COST = 18;
  SL.WONDER_LEVEL = 3;
  SL.WONDER_SCORE = 400;
  SL.WONDER_BONUS = {
    bounty:   { name: 'Bounty', desc: '+2 stars per turn.' },
    bulwark:  { name: 'Bulwark', desc: 'Your units defend +0.5 inside your borders.' },
    fury:     { name: 'Fury', desc: 'Your units attack +0.5 outside your borders.' },
    vigil:    { name: 'Vigil', desc: 'Your units and cities see 1 tile further.' },
    mending:  { name: 'Mending', desc: 'Your units heal 2 extra every turn, even after acting.' },
    feast:    { name: 'Feast', desc: 'On completion: +2 population here and +1 in every other city.' },
    lore:     { name: 'Lore', desc: 'Technologies cost 2 fewer stars.' },
    tides:    { name: 'Tides', desc: 'Your boats move +1 and defend +0.5.' },
    muster:   { name: 'Muster', desc: 'Newly trained units start with 1 extra experience.' },
    renown:   { name: 'Renown', desc: '+1 star per turn and +300 extra score.' },
  };
  // fid: [name, bonus, shape]  shapes are drawn by SL.Art.drawWonder
  const W = {
    valdren: ['The Longship Pyre', 'tides', 'ship'], ashkari: ['Oasis of Mirrors', 'bounty', 'dome'], tenmori: ['Thousand-Bell Pagoda', 'bulwark', 'pagoda'],
    quilloa: ['Sun Gate of the Peaks', 'bounty', 'gate'], marovia: ['The Grand Forum', 'renown', 'columns'], zambaru: ['Great Baobab Council', 'feast', 'tree'],
    hollenvar: ['The Endless Mill', 'bounty', 'tower'], ixtaca: ['Pyramid of Five Suns', 'lore', 'ziggurat'], seluun: ['Sky Burial Cairn', 'vigil', 'obelisk'],
    koralai: ['Coral Throne', 'tides', 'shell'], dravik: ['The First Furnace', 'muster', 'tower'], lumeri: ['Lantern Lighthouse', 'vigil', 'lighthouse'],
    ombasi: ['Hanging Rain Gardens', 'feast', 'tree'], tsurai: ['Ice Mother Totem', 'mending', 'totem'], velloran: ['Masquerade Opera', 'renown', 'dome'],
    kethari: ['The Railhead Spire', 'bounty', 'tower'], pandrel: ['Jade Bamboo Shrine', 'mending', 'pagoda'], oruvan: ['Lotus Stair', 'feast', 'ziggurat'],
    brakka: ['The Big Anvil', 'fury', 'anvil'], gemmora: ['Heart Gem Vault', 'bounty', 'crystal'], haldune: ['Star Compass Obelisk', 'vigil', 'obelisk'],
    ilvak: ['Aurora Drum', 'mending', 'totem'], arrinmar: ['Twin Harbour Lights', 'tides', 'lighthouse'], teokan: ['Serpent Calendar', 'lore', 'ziggurat'],
    mossgarde: ['Moss Mother Oak', 'bulwark', 'tree'], rhunvale: ['Highland Standing Stones', 'bulwark', 'stones'], kaskara: ['Volcano Drum Altar', 'fury', 'totem'],
    yunari: ['Kite Festival Tower', 'renown', 'tower'], bellacor: ['Cathedral of Bells', 'renown', 'spire'], tamberu: ['Thunder Drum Hall', 'muster', 'dome'],
    aetherion: ['Throne of the Sky Father', 'renown', 'columns'], skaldheim: ['Rune of the World Tree', 'muster', 'stones'], khemetra: ['Eternal Sun Obelisk', 'lore', 'obelisk'],
    longwei: ['Pearl Dragon Gate', 'bulwark', 'gate'], xochital: ['Feathered Serpent Temple', 'feast', 'ziggurat'], tuathan: ['The Hollow Hill Ring', 'mending', 'stones'],
    garudan: ['Golden Wing Stupa', 'vigil', 'pagoda'], atlantar: ['Crystal Dome of Tides', 'tides', 'dome'], titanforge: ['Anvil of Titans', 'muster', 'anvil'],
    kitsuneya: ['Nine-Torii Path', 'lore', 'gate'], necrovar: ['Bone Cathedral', 'fury', 'spire'], infernus: ['The Brimstone Maw', 'fury', 'skull'],
    vorgoth: ['Iron Siege Citadel', 'bulwark', 'tower'], sanguine: ['The Crimson Ballroom', 'mending', 'spire'], blightspawn: ['Plague Bloom', 'fury', 'crystal'],
    hexmire: ['Cauldron of Ages', 'lore', 'totem'], gloomreach: ['Lightless Spire', 'vigil', 'spire'], dreadforge: ['The Doom Forge', 'muster', 'anvil'],
    abyssal: ['Maw of the Deep', 'tides', 'skull'], voidborn: ['Eye of the Void', 'lore', 'crystal'], sylvanari: ['Starsong Tree', 'mending', 'tree'],
    durgrim: ['The Deep Gate', 'bulwark', 'gate'], faelight: ['Moonpetal Ring', 'feast', 'stones'], drakmoor: ['Dragon Bone Throne', 'fury', 'skull'],
    cogsprocket: ['The Great Clock', 'lore', 'tower'], merrowyn: ['Pearl Palace', 'tides', 'shell'], rimehold: ['Frozen Throne', 'bulwark', 'crystal'],
    oakenkin: ['Elder Grove', 'feast', 'tree'], prismari: ['Prism Spire', 'renown', 'crystal'], burrowmere: ['Harvest Hall', 'bounty', 'dome'],
  };
  SL.WONDERS = {};
  for (const fid in W) SL.WONDERS[fid] = { name: W[fid][0], bonus: W[fid][1], shape: W[fid][2] };

  // ---------------- the Wilds: monsters and barbarian camps ----------------
  SL.FACTIONS.wilds = {
    id: 'wilds', name: 'The Wilds', cat: 'wild', lore: 'Beasts and marauders who answer to no banner.',
    primary: '#5a4a3a', secondary: '#c8b090', skinTone: '#9aa07a', head: 'hood', city: 'tent', mount: 'warg',
    biome: { ground: '#8a9a6a', tree: 'dead', treeColor: '#4a5a3a', mountain: '#8a8a80', forest: 0.3, mtn: 0.1, water: 0 },
    tech: null, trait: null, ai: { agg: 1, naval: 0, exp: 0 },
    legendary: { name: 'Wilds', primary: '#5a4a3a', secondary: '#c8b090', aura: null, fx: null, deco: [] },
  };
  const M = (name, hp, atk, def, mv, rng, ab, look, extra) => Object.assign({ name, hp, atk, def, mv, rng, cost: 0, tech: null, ab, look, wild: true }, extra || {});
  Object.assign(SL.UNITS, {
    wolf:     M('Dire Wolf', 8, 2, 1, 2, 1, ['dash'], { body: 'beast', kind: 'warg' }, { bounty: 2 }),
    marauder: M('Marauder', 10, 2, 1.5, 1, 1, ['dash'], { weapon: 'axe', hooded: true }, { bounty: 3 }),
    troll:    M('Hill Troll', 16, 2.5, 2, 1, 1, ['regen'], { body: 'giant', weapon: 'club', tusks: true }, { bounty: 5 }),
    serpent:  M('Sea Serpent', 12, 2.5, 1, 2, 1, ['swim', 'dash'], { body: 'serpent' }, { bounty: 4, water: true }),
    drake:    M('Wild Drake', 14, 3, 1.5, 2, 1, ['fly', 'dash'], { body: 'beast', kind: 'drake', big: true }, { bounty: 6 }),
  });
  Object.assign(SL.UNITS, {
    bandit:     M('Forest Bandit', 9, 2, 1, 1, 2, ['dash', 'stealth'], { weapon: 'bow', head: 'hood' }, { bounty: 3 }),
    pirate:     M('Pirate', 10, 2.5, 1, 1, 1, ['dash', 'swim'], { weapon: 'sabre', head: 'tricorn' }, { bounty: 3 }),
    cavebear:   M('Cave Bear', 16, 3, 1.5, 1, 1, ['charge'], { body: 'beast', kind: 'bear', big: true }, { bounty: 5 }),
    goblin:     M('Goblin', 6, 1.5, 1, 2, 1, ['dash', 'sneak'], { weapon: 'dagger', head: 'ears', small: true, tint: '#7aa04a' }, { bounty: 2 }),
    gobbomber:  M('Goblin Bomber', 6, 1, 0.5, 1, 1, ['explode', 'dash'], { weapon: 'bomb', head: 'goggles', small: true, tint: '#7aa04a' }, { bounty: 2 }),
    cultist:    M('Cultist', 9, 2, 1, 1, 2, ['poison'], { weapon: 'orb', robe: true, head: 'hood', glow: '#b05aff' }, { bounty: 3 }),
    shade:      M('Shade', 10, 2.5, 1, 2, 1, ['sneak', 'lifesteal'], { body: 'spirit', tint: '#6a4aa0' }, { bounty: 4 }),
    frostraider:M('Frost Raider', 11, 2.5, 1.5, 1, 1, ['freeze'], { weapon: 'axe', head: 'fur' }, { bounty: 4 }),
    icewolf:    M('Ice Wolf', 9, 2, 1, 2, 1, ['dash'], { body: 'beast', kind: 'wolf', tint: '#cfe8f8' }, { bounty: 2 }),
    sandraider: M('Sand Raider', 10, 2, 1, 2, 1, ['dash', 'escape'], { weapon: 'sabre', mount: 'camel', head: 'turban' }, { bounty: 4 }),
    scorpion:   M('Giant Scorpion', 12, 2.5, 2, 1, 1, ['poison'], { body: 'beast', kind: 'scorpion' }, { bounty: 4 }),
    witch:      M('Bog Witch', 8, 2, 1, 1, 2, ['poison'], { weapon: 'orb', robe: true, head: 'witch', glow: '#7aff6a' }, { bounty: 4 }),
    boglurker:  M('Bog Lurker', 14, 2.5, 1.5, 1, 1, ['swim', 'regen'], { body: 'beast', kind: 'lizard', big: true, tint: '#4a6a3a' }, { bounty: 4 }),
    ogre:       M('Ogre', 20, 3, 2, 1, 1, ['trample'], { body: 'giant', weapon: 'club' }, { bounty: 7 }),
    skeleton:   M('Restless Bones', 8, 2, 1, 1, 1, ['dash'], { weapon: 'sword', bone: true, head: 'skull' }, { bounty: 2 }),
    wraith:     M('Barrow Wraith', 12, 3, 1, 2, 1, ['lifesteal', 'fly'], { body: 'spirit', tint: '#9ad0c0' }, { bounty: 5 }),
  });
  // sea monsters: they keep to the water and rise from the deep through the game
  Object.assign(SL.UNITS, {
    kraken:    M('Kraken', 20, 3, 2, 1, 1, ['swim', 'hook'], { body: 'beast', kind: 'kraken', big: true, tint: '#8a3a5a' }, { bounty: 7, water: true, sea: true }),
    seawhale:  M('Leviathan', 26, 3.5, 2.5, 1, 1, ['swim', 'trample'], { body: 'whale', tint: '#3a5a7a', big: true }, { bounty: 9, water: true, sea: true }),
    giantcrab: M('Giant Crab', 14, 2.5, 3, 1, 1, ['swim', 'fortify'], { body: 'crab', tint: '#d0502a' }, { bounty: 4, water: true, sea: true }),
    siren:     M('Siren', 9, 2, 1, 2, 2, ['swim', 'terror'], { head: 'fins', weapon: 'kantele', robe: true, tint: '#2ab0a0', glow: '#9affe8' }, { bounty: 4, water: true, sea: true }),
    ghostship: M('Ghost Ship', 16, 3, 1.5, 2, 2, ['swim', 'lifesteal'], { body: 'ghostship', tint: '#9ad0c0', big: true }, { bounty: 8, water: true, sea: true }),
    jellyfish: M('Giant Jellyfish', 10, 2, 1, 1, 1, ['swim', 'poison'], { body: 'jelly', tint: '#d08aff' }, { bounty: 3, water: true, sea: true }),
  });
  SL.UNITS.serpent.sea = true;
  // [type, weight, from turn]
  SL.SEA_MONSTERS = [['serpent', 4, 0], ['jellyfish', 4, 0], ['giantcrab', 3, 0], ['siren', 3, 4], ['kraken', 2, 8], ['ghostship', 2, 10], ['seawhale', 1, 14]];
  SL.WILD_TYPES = ['wolf', 'marauder', 'troll', 'serpent', 'drake', 'bandit', 'pirate', 'cavebear', 'goblin', 'gobbomber', 'cultist', 'shade', 'frostraider', 'icewolf', 'sandraider', 'scorpion', 'witch', 'boglurker', 'ogre', 'skeleton', 'wraith', 'kraken', 'seawhale', 'giantcrab', 'siren', 'ghostship', 'jellyfish'];
  SL.CAMP_BOUNTY = 6;
  // Camp types. guard: who holds it. raid: [unit, from turn] called every few rounds.
  // where: the land it likes (climate of the biome or terrain). loot: what razing it gives on top of stars.
  SL.CAMPS = {
    marauder: { name: 'Marauder Camp', guard: ['marauder', 'wolf'], raid: [['marauder', 0], ['wolf', 0], ['troll', 8], ['drake', 16]], bounty: 6, where: 'any', loot: null },
    bandit:   { name: 'Bandit Hideout', guard: ['bandit'], raid: [['bandit', 0], ['marauder', 6]], bounty: 7, where: 'forest', loot: 'stars' },
    pirate:   { name: 'Pirate Cove', guard: ['pirate'], raid: [['pirate', 0], ['serpent', 8], ['ghostship', 14]], bounty: 8, where: 'coast', loot: 'stars' },
    den:      { name: 'Beast Den', guard: ['cavebear', 'wolf'], raid: [['wolf', 0], ['cavebear', 6]], bounty: 5, where: 'forest', loot: 'pop' },
    troll:    { name: 'Troll Cave', guard: ['troll'], raid: [['troll', 0], ['ogre', 12]], bounty: 9, where: 'mountain', loot: 'stars' },
    goblin:   { name: 'Goblin Warren', guard: ['goblin', 'gobbomber'], raid: [['goblin', 0], ['gobbomber', 4]], bounty: 5, where: 'any', loot: 'stars' },
    cult:     { name: 'Cultist Circle', guard: ['cultist', 'shade'], raid: [['cultist', 0], ['shade', 8]], bounty: 6, where: 'dead', loot: 'tech' },
    frost:    { name: 'Frost Raider Camp', guard: ['frostraider', 'icewolf'], raid: [['icewolf', 0], ['frostraider', 4]], bounty: 7, where: 'cold', loot: 'stars' },
    sand:     { name: 'Sand Raider Tents', guard: ['sandraider', 'scorpion'], raid: [['sandraider', 0], ['scorpion', 6]], bounty: 7, where: 'hot', loot: 'stars' },
    witch:    { name: 'Witch Hut', guard: ['witch', 'boglurker'], raid: [['boglurker', 0], ['witch', 6]], bounty: 6, where: 'wet', loot: 'tech' },
    barrow:   { name: 'Haunted Barrow', guard: ['skeleton', 'wraith'], raid: [['skeleton', 0], ['wraith', 10]], bounty: 7, where: 'any', loot: 'pop' },
    ogre:     { name: 'Ogre Stronghold', guard: ['ogre'], raid: [['marauder', 0], ['ogre', 10]], bounty: 10, where: 'field', loot: 'stars' },
  };
  SL.campOf = t => (t && t.camp) ? (SL.CAMPS[t.camp] ? t.camp : 'marauder') : null;

  // ---------------- seasons and weather ----------------
  SL.SEASON_LEN = 4; // turns per season
  SL.SEASONS = [
    { id: 'spring', name: 'Spring', icon: '🌱', storm: 0.2, desc: 'Mild weather.' },
    { id: 'summer', name: 'Summer', icon: '☀', storm: 0.1, desc: 'Calm seas.' },
    { id: 'autumn', name: 'Autumn', icon: '🍂', storm: 0.45, desc: 'Storms gather at sea.' },
    { id: 'winter', name: 'Winter', icon: '❄', storm: 0.35, desc: 'Snow slows movement on cold land, forests and mountains.' },
  ];
  // climate by a biome's tree type: cold lands snow over in winter; hot lands never do
  const COLD = new Set(['pine', 'snowpine', 'silver']), HOT = new Set(['palm', 'cactus', 'acacia', 'baobab', 'jungle', 'coral']);
  SL.climateOf = fid => { const f = SL.FACTIONS[fid]; const t = f && f.biome.tree; return COLD.has(t) ? 'cold' : HOT.has(t) ? 'hot' : 'temperate'; };
})(globalThis.SL = globalThis.SL || {});
