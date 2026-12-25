// Shardlands — the endgame: growing marauder camps, invasions from over the sea, task wonders,
// Ascension research, faction quirks and the units the Legendary skins bring.
(function (SL) {
  'use strict';
  const M = (name, hp, atk, def, mv, rng, ab, look, extra) => Object.assign({ name, hp, atk, def, mv, rng, cost: 0, tech: null, ab, look, wild: true }, extra || {});

  // ---------------- marauder camps grow ----------------
  // a camp goes up a tier every CAMP_TIER_TURNS rounds; at tier 5 it calls its Warlord once and is maxed out
  SL.CAMP_TIER_TURNS = 12;
  SL.CAMP_TIERS = ['Outpost', 'Encampment', 'War Camp', 'Stronghold', 'Warlord\'s Seat'];
  // raiders called by a bigger camp are tougher: [hp, atk, def] added per tier above 1
  SL.CAMP_TIER_BONUS = [2, 0.35, 0.25];
  Object.assign(SL.UNITS, {
    lord_marauder: M('Marauder Warlord', 30, 4, 3, 1, 1, ['dash', 'command', 'rally', 'terror'], { weapon: 'axe', head: 'spikes', cape: true, big: true }, { bounty: 18, boss: true }),
    lord_bandit:   M('Bandit King', 24, 3.5, 2, 2, 2, ['dash', 'stealth', 'drain', 'command'], { weapon: 'crossbow', head: 'crown', cape: true }, { bounty: 18, boss: true }),
    lord_pirate:   M('Pirate Lord', 26, 4, 2.5, 2, 1, ['dash', 'swim', 'plunder', 'command'], { weapon: 'sabre', head: 'tricorn', cape: true, gold: true }, { bounty: 20, boss: true }),
    lord_den:      M('Alpha Beast', 34, 4, 2.5, 2, 1, ['dash', 'pounce', 'terror', 'regen'], { body: 'beast', kind: 'bear', big: true, tint: '#3a2a1a' }, { bounty: 18, boss: true }),
    lord_troll:    M('Troll King', 40, 4.5, 3, 1, 1, ['regen', 'trample', 'command'], { body: 'giant', weapon: 'hammer', tusks: true, big: true }, { bounty: 22, boss: true }),
    lord_goblin:   M('Goblin Warchief', 22, 3.5, 2, 2, 1, ['dash', 'swarm', 'command', 'rally'], { weapon: 'cleaver', head: 'crown', small: false, tint: '#6a9040' }, { bounty: 16, boss: true }),
    lord_cult:     M('Cult Prophet', 22, 4, 2, 1, 2, ['poison', 'terror', 'raise', 'command'], { weapon: 'staff', robe: true, head: 'hood', glow: '#d07aff', cape: true }, { bounty: 18, boss: true }),
    lord_frost:    M('Frost Jarl', 30, 4, 3, 1, 1, ['freeze', 'berserk', 'command'], { weapon: 'axe', head: 'horned', cape: true, pelt: true }, { bounty: 18, boss: true }),
    lord_sand:     M('Sand Sultan', 26, 4, 2.5, 2, 1, ['dash', 'escape', 'tribute', 'command'], { weapon: 'sabre', mount: 'camel', head: 'turban', gold: true }, { bounty: 18, boss: true }),
    lord_witch:    M('Coven Mother', 22, 4, 2, 1, 2, ['poison', 'heal', 'terror', 'command'], { weapon: 'cauldron', robe: true, head: 'witch', glow: '#7aff6a' }, { bounty: 18, boss: true }),
    lord_barrow:   M('Barrow King', 30, 4, 3, 1, 1, ['lifesteal', 'raise', 'terror', 'command'], { weapon: 'sword', bone: true, head: 'icecrown', glowEyes: true, cape: true }, { bounty: 20, boss: true }),
    lord_ogre:     M('Ogre Tyrant', 44, 4.5, 3, 1, 1, ['trample', 'shove', 'command'], { body: 'giant', weapon: 'club', big: true, gold: true }, { bounty: 24, boss: true }),
  });
  SL.campBoss = k => SL.UNITS['lord_' + k] ? 'lord_' + k : 'lord_marauder';

  // ---------------- invasions ----------------
  // Late in a game a fleet comes over the edge of the world and plunders all it can reach.
  // Each people fights its own way. g.flags.invasions: 0 (off) to 3 per game.
  SL.INVASION_KINDS = ['vikings', 'pirates', 'seapeoples', 'mongols'];
  SL.INVADERS = {
    vikings: {
      name: 'Viking Raiders', short: 'Vikings', icon: '🪓', ship: 'longship', primary: '#2a4a6a', secondary: '#d8c8a0', skinTone: '#e0b89a', head: 'horned', deco: ['furTrim'], fx: null, proj: 'javelin',
      units: ['inv_raider', 'inv_raider', 'inv_shieldmaiden', 'inv_berserker', 'inv_raider'], leader: 'inv_jarl',
      way: 'Fast longships. They burn farms and huts as they go, and hit coasts hardest.',
      arrive: 'Longships on the horizon! The Vikings have come to raid.', leave: 'The Vikings load their plunder and row for home.',
    },
    pirates: {
      name: 'Pirate Armada', short: 'Pirates', icon: '🏴‍☠️', ship: 'galleon', primary: '#1a1a22', secondary: '#e8e0c8', skinTone: '#c8a080', head: 'tricorn', deco: ['gold'], fx: null, proj: 'bullet',
      units: ['inv_buccaneer', 'inv_gunner', 'inv_buccaneer', 'inv_gunner', 'inv_buccaneer'], leader: 'inv_captain',
      way: 'Galleons with cannons that shell from the sea. Every hit they land steals stars.',
      arrive: 'Black sails! A pirate armada is bearing down on the coast.', leave: 'The pirates hoist sail and vanish with their loot.',
    },
    seapeoples: {
      name: 'The Sea Peoples', short: 'Sea Peoples', icon: '🔥', ship: 'birdship', primary: '#8a3a1a', secondary: '#e0c890', skinTone: '#b8885a', head: 'feather', deco: [], fx: 'ember', proj: 'javelin',
      units: ['inv_sherden', 'inv_peleset', 'inv_sherden', 'inv_peleset', 'inv_sherden', 'inv_sherden'], leader: 'inv_seaking',
      way: 'A great host of bronze ships. Cities they take are burned down a level; small towns are razed to ruins.',
      arrive: 'The Sea Peoples have come! A host of bird-prowed ships burns along the shore.', leave: 'The Sea Peoples drift on to find new shores to burn.',
    },
    mongols: {
      name: 'Mongol Horde', short: 'Mongols', icon: '🏹', ship: 'junk', primary: '#6a4a2a', secondary: '#c8302a', skinTone: '#c8a070', head: 'fur', deco: ['furTrim'], fx: null, proj: 'arrow',
      units: ['inv_horsearcher', 'inv_horsearcher', 'inv_lancer', 'inv_horsearcher', 'inv_lancer'], leader: 'inv_khan',
      way: 'They land and ride. Horse archers strike and fall back. They demand tribute, and spare those who pay.',
      arrive: 'Ships carry the Mongol Horde ashore! Their envoys demand tribute.', leave: 'The Horde turns its horses toward other lands.',
    },
  };
  const I = (inv, name, hp, atk, def, mv, rng, ab, look, extra) => M(name, hp, atk, def, mv, rng, ab, look, Object.assign({ inv, bounty: 4 }, extra || {}));
  Object.assign(SL.UNITS, {
    inv_raider:       I('vikings', 'Viking Raider', 12, 2.5, 1.5, 1, 1, ['dash', 'plunder'], { weapon: 'axe', head: 'horned', shield: true, beard: true }),
    inv_shieldmaiden: I('vikings', 'Shield-Maiden', 13, 2, 2.5, 1, 1, ['guard', 'dash'], { weapon: 'spear', head: 'helm', shield: true }),
    inv_berserker:    I('vikings', 'Viking Berserker', 14, 3, 1, 1, 1, ['berserk', 'dash', 'zealous'], { weapon: 'axe', head: 'fur', pelt: true }),
    inv_jarl:         I('vikings', 'Raid Jarl', 26, 3.5, 2.5, 1, 1, ['command', 'rally', 'berserk', 'plunder'], { weapon: 'axe', head: 'wingedhelm', cape: true, beard: true, shield: true }, { bounty: 16, boss: true }),
    inv_buccaneer:    I('pirates', 'Buccaneer', 11, 2.5, 1.5, 1, 1, ['dash', 'drain'], { weapon: 'sabre', head: 'bandana' }),
    inv_gunner:       I('pirates', 'Pirate Gunner', 10, 2.5, 1, 1, 2, ['drain'], { weapon: 'musket', head: 'tricorn' }),
    inv_captain:      I('pirates', 'Dread Captain', 24, 3.5, 2.5, 1, 1, ['command', 'drain', 'plunder', 'duelist'], { weapon: 'sabre', head: 'tricorn', cape: true, gold: true }, { bounty: 16, boss: true }),
    inv_sherden:      I('seapeoples', 'Sherden Swordsman', 11, 2.5, 1.5, 1, 1, ['dash', 'burn'], { weapon: 'sword', head: 'bullhorns', shield: true }),
    inv_peleset:      I('seapeoples', 'Peleset Spearman', 11, 2, 2, 1, 1, ['brace', 'dash'], { weapon: 'spear', head: 'feather', shield: true }),
    inv_seaking:      I('seapeoples', 'Sea-King', 26, 3.5, 2.5, 1, 1, ['command', 'burn', 'terror', 'rally'], { weapon: 'khopesh', head: 'bullhorns', cape: true, gold: true }, { bounty: 16, boss: true }),
    inv_horsearcher:  I('mongols', 'Horse Archer', 10, 2.5, 1, 2, 2, ['dash', 'escape'], { weapon: 'bow', head: 'fur', mount: 'horse' }),
    inv_lancer:       I('mongols', 'Horde Lancer', 12, 3, 1.5, 2, 1, ['dash', 'charge'], { weapon: 'lance', head: 'conical', mount: 'horse' }),
    inv_khan:         I('mongols', 'Khan of the Horde', 26, 3.5, 2.5, 2, 2, ['command', 'escape', 'terror', 'farsight'], { weapon: 'bow', head: 'fur', mount: 'horse', cape: true, gold: true }, { bounty: 16, boss: true }),
  });
  // the invaders' ships: never built, only sailed in
  Object.assign(SL.BOATS, {
    longship: { name: 'Longship', atk: 2.5, def: 1.5, mv: 3, rng: 1, cost: 0, tech: null, ab: ['dash', 'carry'], hpBonus: 2, inv: true },
    galleon:  { name: 'Pirate Galleon', atk: 3, def: 2, mv: 2, rng: 2, cost: 0, tech: null, ab: ['splash', 'carry', 'drain'], hpBonus: 6, inv: true },
    birdship: { name: 'Bird-Prow Ship', atk: 2, def: 1.5, mv: 2, rng: 1, cost: 0, tech: null, ab: ['dash', 'carry'], hpBonus: 2, inv: true },
    junk:     { name: 'Horde Transport', atk: 1, def: 1.5, mv: 3, rng: 1, cost: 0, tech: null, ab: ['carry'], hpBonus: 0, inv: true },
  });
  // how an invader is drawn: a skin of its own, like the Wilds'
  const ISK = {};
  SL.invaderSkin = function (kind) {
    if (ISK[kind]) return ISK[kind];
    const D = SL.INVADERS[kind] || SL.INVADERS.vikings, b = SL.getSkin('wilds', 0);
    return (ISK[kind] = Object.assign({}, b, { idx: 0, name: D.name, inv: kind, primary: D.primary, secondary: D.secondary, skinTone: D.skinTone, head: D.head, deco: D.deco.slice(), fx: D.fx, tag: D.short, proj: D.proj, hit: D.secondary }));
  };

  // ---------------- task wonders ----------------
  // Every faction can raise the same nine wonders, each unlocked by a deed. Their looks follow the faction.
  // check(g, pid, p) gives [done, goal]. Built on a free land tile in your borders: +3 population to that city.
  SL.MONUMENT_COST = 15;
  SL.MONUMENT_POP = 3;
  SL.MONUMENT_SCORE = 400;
  const seen = (g, pid) => { const e = g.players[pid].explored; let n = 0; for (const v of e) if (v) n++; return n; };
  SL.MONUMENTS = [
    { id: 'skywatch', name: 'Skywatch Observatory', icon: '🔭', deed: 'Explore the whole world', top: 'dome',
      check: (g, pid) => [seen(g, pid), Math.ceil(g.map.tiles.length * 0.97)] },
    { id: 'bloodgate', name: 'Gate of a Hundred Battles', icon: '⚔️', deed: 'Defeat 25 enemy units', top: 'gate',
      check: (g, pid, p) => [p.kills || 0, 25] },
    { id: 'herostatue', name: 'Colossus of the Hero', icon: '🗿', deed: 'Have one unit defeat 10 enemies', top: 'statue',
      check: (g, pid, p) => [Math.max(p.stats.bestKills || 0, ...g.units.filter(u => u.owner === pid).map(u => u.kills || 0)), 10] },
    { id: 'treasury', name: 'Vault of Ten Thousand Coins', icon: '💰', deed: 'Hold 100 stars at once', top: 'vault',
      check: (g, pid, p) => [Math.max(p.stats.mostStars || 0, p.stars), 100] },
    { id: 'bazaar', name: 'Grand Crossroads Bazaar', icon: '🛤️', deed: 'Connect 5 cities to your capital', top: 'bazaar',
      check: (g, pid) => [SL.G.connectedCount ? SL.G.connectedCount(g, pid) : 0, 5] },
    { id: 'library', name: 'Library of All Things', icon: '📚', deed: 'Learn every technology in your tree', top: 'library',
      check: (g, pid) => { const all = SL.techsFor(g.players[pid].faction).filter(id => !SL.TECHS[id].endgame && !SL.G.techBlocked(g, pid, id)); return [all.filter(id => g.players[pid].techs[id]).length, all.length]; } },
    { id: 'garden', name: 'Garden of Endless Plenty', icon: '🌳', deed: 'Grow a city to level 5', top: 'garden',
      check: (g, pid) => [Math.max(0, ...g.cities.filter(c => c.owner === pid).map(c => c.level)), 5] },
    { id: 'concord', name: 'Shrine of Concord', icon: '🕊️', deed: 'Go 6 turns in a row without attacking (after turn 6)', top: 'shrine',
      check: (g, pid, p) => [g.turn > 6 ? Math.min(6, g.turn - (p.stats.lastAttack || 0) - 1) : 0, 6] },
    { id: 'trophy', name: 'Hall of Slain Beasts', icon: '🐉', deed: 'Slay 10 creatures of the Wilds or raze 3 camps', top: 'trophy',
      check: (g, pid, p) => [Math.max(p.monsters || 0, (p.camps || 0) * 10 / 3) | 0, 10] },
  ];
  SL.MONUMENT = {}; for (const m of SL.MONUMENTS) SL.MONUMENT[m.id] = m;

  // ---------------- Ascension: research past the end of the tree ----------------
  // These open only once a faction has learned every technology its tree offers.
  SL.ASCENSION = [
    { id: 'asc_sovereign', name: 'Crowned Sovereign', icon: '👑', desc: 'Your Leader is crowned: +1 attack and +1 defence for every unit inside your borders, +3 stars a turn, and the Leader gains +10 health and Command.' },
    { id: 'asc_champion', name: 'Ascendant Champion', icon: '✨', desc: 'Your champion ascends: a new radiant form, +8 health, +1 attack, +1 move and a power of its own.' },
    { id: 'asc_doomsday', name: 'Doomsday Engine', icon: '☄️', desc: 'A super weapon that can wipe a visible enemy city off the map. 30★ a strike, then 10 turns to recharge.' },
    { id: 'asc_apex', name: 'Apex Wonder', icon: '🏛️', desc: 'Raise your people\'s greatest wonder: +3 population, +2 stars a turn and great renown.' },
  ];
  SL.DOOM_COST = 30;
  SL.DOOM_RECHARGE = 10;
  SL.APEX_COST = 25;
  for (const a of SL.ASCENSION) SL.TECHS[a.id] = { name: a.name, tier: 6, branch: 5, req: null, desc: a.desc, endgame: true, icon: a.icon, fx: {} };
  SL.ASC_COST = 22; // flat, before city count
  // what each family's doomsday weapon is called and how it falls
  SL.DOOM_LOOK = {
    tribe: ['Wrath of the Ancestors', 'meteor'], myth: ['Judgement of the Gods', 'lightning'], evil: ['The Black Sun', 'void'], fantasy: ['Starfall Ritual', 'meteor'],
    marvel: ['Orbital Strike', 'beam'], starwars: ['Planet-Killer Beam', 'beam'], lotr: ['Fire of the Deep', 'meteor'], wh40k: ['Exterminatus', 'meteor'], toys: ['The Giant\'s Foot', 'stomp'],
  };
  // a few factions name their own
  SL.DOOM_NAME = { valdren: 'Ragnarok Tide', aetherion: 'Thunder of Olympos', necrovar: 'Night of the Grave', infernus: 'Hellrain', drakmoor: 'The Great Burning', cogsprocket: 'The Grand Tesla Cannon', titanforge: 'Fall of the Mountain', atlantar: 'The Drowning Wave', khemetra: 'Plague of the Ten', voidborn: 'Starless Hunger', longwei: 'Heaven\'s Dragon-Fire', abyssal: 'The Deep Rising', kaskara: 'Eruption', faelight: 'Moonfall' };
  // a champion's new power when it ascends, by its base class
  SL.ASC_POWER = { warrior: 'unyielding', archer: 'pierce', rider: 'charge', scout: 'farsight', defender: 'guard', swordsman: 'duelist', catapult: 'splash', knight: 'trample', mystic: 'mend', spearman: 'brace',
    skirmisher: 'escape', herald: 'inspire', berserker: 'berserk', crossbowman: 'pierce', ballista: 'skyshot', warbeast: 'trample', assassin: 'ambush', sapper: 'siege', glider: 'fly', colossus: 'shove', thrall: 'swarm' };
  SL.ASC_FALLBACK = ['rebirth', 'inspire', 'terror', 'lifesteal', 'regen'];

  // ---------------- faction quirks ----------------
  // [unit quirk, which units, effect, champion quirk, effect]. An effect is an ability, or a stat: +atk0.5, +def0.5, +hp2, +mv1, +rng1
  SL.QUIRKS = {
    valdren: ['Sea-Raiders', 'naval', 'plunder', 'Rune-Bear Roar', 'terror'],
    ashkari: ['Wind-Swift', 'mounted', 'escape', 'Ride of Seven Winds', '+mv1'],
    tenmori: ['Silent Steps', 'ranged', 'stealth', 'Iaijutsu Draw', 'ambush'],
    quilloa: ['Thin-Air Lungs', 'melee', '+hp2', 'Condor Sight', 'skyshot'],
    marovia: ['Phalanx Drill', 'spearman', 'guard', 'Strategos\' Speech', 'inspire'],
    zambaru: ['Lion Hearts', 'melee', 'charge', 'Mane of Fury', 'berserk'],
    hollenvar: ['Hedge of Pikes', 'spearman', '+def0.5', 'The Reaper\'s Sweep', 'trample'],
    ixtaca: ['Obsidian Edge', 'melee', 'pierce', 'Jade Venom', 'poison'],
    seluun: ['Parting Shot', 'mounted', 'escape', 'Sky Arrow', 'pierce'],
    koralai: ['Wave-Born', 'melee', 'tidal', 'Wave Rider\'s Hook', 'hook'],
    dravik: ['Stonebreakers', 'machine', 'siege', 'Anvil Guard', 'guard'],
    lumeri: ['Songs of Mending', 'mystic', 'mend', 'Lakesong Chorus', 'inspire'],
    ombasi: ['River Drums', 'melee', 'rally', 'River-Mother\'s Blessing', 'heal'],
    tsurai: ['Snow-Hardened', 'all', '+hp1', 'Frostcrow Veil', 'stealth'],
    velloran: ['Paid Steel', 'swordsman', 'duelist', 'Condottiere\'s Cut', 'tribute'],
    kethari: ['Cliff Dancers', 'ranged', 'skyshot', 'Red-Sky Omen', 'terror'],
    pandrel: ['Stillwater Calm', 'melee', 'unyielding', 'Thousand Palms', 'shove'],
    oruvan: ['Howdah Archers', 'warbeast', 'pierce', 'Royal Elephant Charge', 'rally'],
    brakka: ['Spit Venom', 'ranged', 'poison', 'Bog Brew', 'regen'],
    gemmora: ['Gemhide', 'melee', '+def0.5', 'Lapidary Shards', 'splash'],
    haldune: ['Mirage Walk', 'scout', 'stealth', 'Sandwake Escape', 'escape'],
    ilvak: ['Harpoon Lines', 'ranged', 'hook', 'Seal-Hide Blubber', 'regen'],
    arrinmar: ['Broadside Drill', 'naval', '+atk0.5', 'Brightwater Signal', 'rally'],
    teokan: ['Sun-Kissed Arrows', 'ranged', 'burn', 'Sun Disc', 'splash'],
    mossgarde: ['Greenwood Ambush', 'ranged', 'ambush', 'Split the Arrow', 'pierce'],
    rhunvale: ['Woad Paint', 'melee', 'terror', 'Antlered Blessing', 'heal'],
    kaskara: ['Ash-Walkers', 'melee', 'burn', 'Eruption', 'splash'],
    yunari: ['Silk Road Tolls', 'mounted', 'tribute', 'Lantern Road', 'inspire'],
    bellacor: ['When the Bell Tolls', 'knight', 'charge', 'Oath of the Bell', 'unyielding'],
    tamberu: ['War Drums', 'melee', 'zealous', 'Thunderdrum', 'terror'],
    aetherion: ['Wings of Storm', 'flyer', '+atk0.5', 'Stormborn Bolt', 'skyshot'],
    skaldheim: ['Raven Omen', 'melee', 'berserk', 'Bear-Shirt Howl', 'terror'],
    khemetra: ['Curse of the Sands', 'ranged', 'poison', 'Ankh of Life', 'mend'],
    longwei: ['Firework Volley', 'ranged', 'burn', 'Cloudspear Thrust', 'pierce'],
    xochital: ['Flower War', 'warrior', 'convert', 'Plumed Glory', 'inspire'],
    tuathan: ['Fair-Folk Glamour', 'melee', 'stealth', 'Erl-Queen\'s Tithe', 'drain'],
    garudan: ['Talon Dive', 'flyer', 'pounce', 'Sun-Wing Flare', 'burn'],
    atlantar: ['Tidewardens', 'naval', '+def0.5', 'Trident Hook', 'hook'],
    titanforge: ['Titan Blood', 'melee', '+hp2', 'Mountain-Breaker', 'siege'],
    kitsuneya: ['Foxfire', 'ranged', 'burn', 'Ninefold Dread', 'terror'],
    necrovar: ['Grave Chill', 'melee', 'freeze', 'Lich\'s Hunger', 'drain'],
    infernus: ['Hellfire', 'ranged', 'burn', 'Cinder Storm', 'splash'],
    vorgoth: ['Horde Roar', 'melee', 'rally', 'Warboss Stomp', 'trample'],
    sanguine: ['Blood Thirst', 'melee', 'lifesteal', 'Mist Form', 'stealth'],
    blightspawn: ['Plague Carriers', 'melee', 'poison', 'Endless Rats', 'swarm'],
    hexmire: ['Evil Eye', 'ranged', 'terror', 'Frost Hex', 'freeze'],
    gloomreach: ['Webbed Ground', 'ranged', 'pin', 'Lurk in the Dark', 'ambush'],
    dreadforge: ['Iron Discipline', 'melee', '+def0.5', 'Ironmaw Crush', 'shove'],
    abyssal: ['Drowned Grip', 'naval', 'hook', 'Prophet\'s Feast', 'lifesteal'],
    voidborn: ['Starless Touch', 'ranged', 'drain', 'Herald\'s Lance', 'pierce'],
    sylvanari: ['Elven Sight', 'ranged', 'farsight', 'Starshot Volley', 'skyshot'],
    durgrim: ['Grudge-Bearers', 'melee', 'unyielding', 'King\'s Oath', 'inspire'],
    faelight: ['Pixie Dust', 'flyer', 'stealth', 'Glimmer Frost', 'freeze'],
    drakmoor: ['Dragon-Kin', 'mounted', 'burn', 'Emberclaw Roar', 'terror'],
    cogsprocket: ['Overclocked', 'machine', '+atk0.5', 'Spanner Fix', 'mend'],
    merrowyn: ['Siren Song', 'ranged', 'terror', 'Pearl Tide', 'tidal'],
    rimehold: ['Frostbite', 'melee', 'freeze', 'Frostbeard\'s Stand', 'unyielding'],
    oakenkin: ['Deep Roots', 'melee', 'regen', 'Oakheart Shelter', 'guard'],
    prismari: ['Refraction', 'ranged', '+atk0.5', 'Radiant Mend', 'heal'],
    burrowmere: ['Second Breakfast', 'all', '+hp1', 'Hollowfoot Ambush', 'ambush'],
  };
  // what an effect string does to a stats object
  SL.applyQuirk = function (s, fx) {
    if (!fx) return;
    const m = /^\+(atk|def|hp|mv|rng)([\d.]+)$/.exec(fx);
    if (!m) { s.ab.add(fx); return; }
    const v = +m[2];
    if (m[1] === 'hp') s.maxHp += v; else if (m[1] === 'rng') { if (s.rng >= 2) s.rng += v; } else s[m[1]] += v;
  };
  SL.quirkText = function (fx) {
    const m = /^\+(atk|def|hp|mv|rng)([\d.]+)$/.exec(fx || '');
    if (m) return '+' + m[2] + ' ' + { atk: 'attack', def: 'defence', hp: 'health', mv: 'move', rng: 'range' }[m[1]];
    return SL.ABILITIES[fx] ? SL.ABILITIES[fx].name : fx;
  };
  SL.QUIRK_GROUP = { all: 'every unit', melee: 'melee units', ranged: 'ranged units', mounted: 'mounted units', naval: 'boats', flyer: 'flyers', machine: 'engines and constructs', sig: 'signature units' };
  // who a unit quirk applies to, in words: a group, or one troop type by the faction's own name for it ("Hoplites")
  SL.quirkWho = function (fid, grp) {
    if (SL.QUIRK_GROUP[grp]) return SL.QUIRK_GROUP[grp];
    const t = SL.kitUnit ? SL.kitUnit(fid, grp) : grp, n = (SL.UNITS[t] && SL.UNITS[t].name) || grp;
    return /shaman$/i.test(n) ? n + 's' : /man$/.test(n) ? n.replace(/man$/, 'men') : /ero$/.test(n) ? n.slice(0, -1) + 'i' : /(s|Chosen|folk|kin)$/.test(n) ? n : /[^aeiou]y$/.test(n) ? n.slice(0, -1) + 'ies' : n + 's';
  };

  // ---------------- the Legendary skins: new units and a nudged tech tree ----------------
  // per skin theme: three classes it replaces with units of its own [class, name, stat mods, abilities, look], and its tree
  const K = (cls, name, mods, ab, look) => ({ cls, name, mods: mods || {}, ab: ab || [], look: look || {} });
  SL.THEME_KIT = {
    frost: [K('warrior', 'Glacier Breaker', { hp: 3 }, ['freeze']), K('archer', 'Icicle Thrower', {}, ['freeze', 'pierce'], { proj: 'zap' }), K('warbeast', 'Frost Mammoth', { hp: 4, def: 0.5 }, ['trample'])],
    ember: [K('berserker', 'Pyre Dancer', { atk: 0.5 }, ['burn']), K('archer', 'Fire Archer', {}, ['burn'], { proj: 'fire' }), K('catapult', 'Fire Thrower', {}, ['burn', 'splash'], { proj: 'fire' })],
    gilded: [K('knight', 'Golden Paladin', { def: 1 }, ['guard']), K('defender', 'Royal Bulwark', { hp: 3 }, ['unyielding']), K('herald', 'Golden Herald', {}, ['tribute', 'inspire'])],
    shadow: [K('assassin', 'Night Blade', { atk: 0.5 }, ['ambush']), K('scout', 'Umbral Scout', {}, ['stealth', 'sneak']), K('crossbowman', 'Dusk Sniper', { rng: 1 }, ['stealth'])],
    verdant: [K('defender', 'Thorn Wall', { def: 0.5 }, ['pin']), K('archer', 'Briar Archer', {}, ['poison'], { proj: 'thorn' }), K('warbeast', 'Thorn Stag', { mv: 1 }, ['charge'])],
    reef: [K('spearman', 'Coral Lancer', {}, ['tidal', 'brace']), K('skirmisher', 'Tide Caller', {}, ['hook', 'tidal']), K('warbeast', 'Reef Turtle', { hp: 4, def: 1 }, ['swim'])],
    dune: [K('rider', 'Sandstorm Rider', {}, ['escape', 'sneak']), K('archer', 'Mirage Archer', {}, ['stealth']), K('sapper', 'Dune Sapper', {}, ['siege', 'explode'])],
    star: [K('mystic', 'Astromancer', { rng: 1 }, ['splash']), K('rider', 'Comet Lancer', { mv: 1 }, ['charge']), K('crossbowman', 'Starshot', { atk: 0.5 }, ['pierce'], { proj: 'zap' })],
    bone: [K('warrior', 'Bone Legion', {}, ['raise']), K('archer', 'Marrow Archer', {}, ['drain']), K('knight', 'Death Knight', { hp: 2 }, ['terror', 'lifesteal'])],
    crystal: [K('defender', 'Prism Guard', { def: 1 }, ['fortify']), K('mystic', 'Refractor', {}, ['splash'], { proj: 'magic' }), K('ballista', 'Crystal Lance', { atk: 0.5 }, ['pierce'])],
    storm: [K('archer', 'Thunder Archer', {}, ['splash'], { proj: 'zap' }), K('glider', 'Storm Kite', { mv: 1 }, ['skyshot']), K('berserker', 'Storm Fury', {}, ['charge', 'zealous'])],
    harvest: [K('warrior', 'Scythe Reaper', { atk: 0.5 }, ['trample']), K('defender', 'Haybale Wall', { hp: 3 }, ['regen']), K('herald', 'Harvest Fiddler', {}, ['inspire', 'mend'])],
    blossom: [K('mystic', 'Petal Healer', {}, ['mend', 'heal']), K('skirmisher', 'Petal Dancer', { mv: 1 }, ['escape']), K('archer', 'Wind-Petal Archer', {}, ['stealth'])],
    lava: [K('warbeast', 'Lava Salamander', { hp: 3 }, ['burn', 'swim']), K('catapult', 'Magma Mortar', {}, ['burn', 'splash'], { proj: 'fire' }), K('berserker', 'Molten Brute', { hp: 2 }, ['burn', 'unyielding'])],
    clockwork: [K('crossbowman', 'Repeater Gunner', { atk: 0.5 }, [], { proj: 'bullet' }), K('knight', 'Steam Knight', { def: 1 }, ['trample']), K('sapper', 'Gear Engineer', {}, ['builder', 'siege'])],
    knight: [K('knight', 'Grail Knight', { hp: 3 }, ['charge', 'duelist']), K('spearman', 'Halberdier', {}, ['brace', 'guard']), K('archer', 'Yeoman Longbow', { rng: 1 }, [])],
    spectral: [K('warrior', 'Phantom Host', {}, ['stealth', 'lifesteal']), K('rider', 'Headless Rider', {}, ['terror']), K('mystic', 'Wailing Spirit', {}, ['terror', 'drain'])],
    jade: [K('swordsman', 'Jade Duelist', {}, ['duelist', 'persist']), K('mystic', 'Jade Sage', {}, ['mend', 'farsight']), K('warbeast', 'Jade Lion', { hp: 2 }, ['guard', 'pounce'])],
    sun: [K('archer', 'Sunbeam Archer', {}, ['burn'], { proj: 'magic' }), K('knight', 'Dawn Paladin', {}, ['heal', 'charge']), K('mystic', 'Sun Oracle', {}, ['splash', 'farsight'])],
    moon: [K('assassin', 'Moon Shadow', {}, ['stealth', 'ambush']), K('rider', 'Moon Wolf Rider', { mv: 1 }, ['pounce']), K('mystic', 'Tide Witch', {}, ['freeze'])],
    scrap: [K('catapult', 'Junk Cannon', { atk: 0.5 }, ['splash']), K('warrior', 'Scrap Brawler', { hp: 2 }, ['regen']), K('rider', 'War Buggy', { mv: 1 }, ['trample'])],
    carnival: [K('skirmisher', 'Fire Juggler', {}, ['burn', 'escape']), K('warbeast', 'Circus Bear', { hp: 2 }, ['shove']), K('herald', 'Ringmaster', {}, ['rally', 'inspire'])],
    rune: [K('warrior', 'Rune Carver', {}, ['persist', 'fortify']), K('mystic', 'Runecaster', { rng: 1 }, ['freeze']), K('defender', 'Runic Shieldbearer', { def: 1 }, ['guard'])],
    abyss: [K('warrior', 'Deep Hunter', {}, ['tidal', 'hook']), K('mystic', 'Abyssal Seer', {}, ['terror', 'drain']), K('warbeast', 'Angler Beast', { hp: 3 }, ['swim', 'ambush'])],
    toxic: [K('skirmisher', 'Gas Thrower', {}, ['poison', 'splash']), K('warrior', 'Plague Bearer', {}, ['poison', 'martyr']), K('warbeast', 'Rat Swarm', {}, ['swarm', 'poison'])],
    neon: [K('archer', 'Laser Ranger', { atk: 0.5 }, ['pierce'], { proj: 'zap' }), K('scout', 'Drone Swarm', {}, ['fly', 'farsight']), K('knight', 'Hover Cavalry', { mv: 1 }, ['escape'])],
    hive: [K('warrior', 'Hive Swarm', {}, ['swarm']), K('archer', 'Acid Spitter', {}, ['poison'], { proj: 'dart' }), K('warbeast', 'Brood Beetle', { hp: 3, def: 0.5 }, ['trample'])],
    lantern: [K('archer', 'Rocket Archer', {}, ['splash'], { proj: 'fire' }), K('warrior', 'Lion Dancer', {}, ['inspire', 'dash']), K('mystic', 'Lantern Sage', {}, ['farsight', 'mend'])],
    pirate: [K('warrior', 'Boarding Crew', {}, ['plunder', 'hook']), K('crossbowman', 'Swivel Gunner', {}, ['drain'], { proj: 'bullet' }), K('skirmisher', 'Powder Monkey', {}, ['explode'])],
    frontier: [K('archer', 'Sharpshooter', { rng: 1 }, [], { proj: 'bullet' }), K('rider', 'Rough Rider', { mv: 1 }, ['escape']), K('scout', 'Trail Tracker', {}, ['farsight', 'ambush'])],
    bronze: [K('spearman', 'Bronze Phalanx', { def: 1 }, ['brace']), K('rider', 'War Chariot', { atk: 0.5 }, ['trample']), K('defender', 'Aspis Guard', { hp: 2 }, ['guard'])],
    fungal: [K('mystic', 'Spore Shaman', {}, ['poison', 'heal']), K('warrior', 'Mushroom Brute', { hp: 3 }, ['regen']), K('skirmisher', 'Puffball Bomber', {}, ['explode', 'poison'])],
  };
  // [favoured branch (its techs cost 15% less), renamed techs]
  SL.THEME_TREE = {
    frost: [4, { fishing: 'Ice Fishing', navigation: 'Icebreakers' }], ember: [2, { smithing: 'Ember Forges', alchemy: 'Firebrew' }], gilded: [0, { commerce: 'Royal Mint', barter: 'Gold Standard' }],
    shadow: [3, { espionage: 'Night Network', tracking: 'Shadow Paths' }], verdant: [3, { forestry: 'Thorn Groves', woodcraft: 'Living Wood' }], reef: [4, { aquaculture: 'Coral Farms', pearldiving: 'Reef Diving' }],
    dune: [0, { roads: 'Caravan Trails', cartography: 'Dune Charts' }], star: [1, { mysticism: 'Astrology', theology: 'Celestial Choirs' }], bone: [1, { rites: 'Bone Rites', herbalism: 'Embalming' }],
    crystal: [2, { mining: 'Gem Cutting', masonry: 'Crystal Masonry' }], storm: [4, { sailing: 'Storm Sails', admiralty: 'Thunder Fleet' }], harvest: [1, { farming: 'Crop Rotation', granaries: 'Great Barns' }],
    blossom: [1, { gathering: 'Blossom Picking', festivals: 'Petal Festivals' }], lava: [2, { smithing: 'Magma Forges', siegecraft: 'Lava Engines' }], clockwork: [2, { mechanics: 'Clockwork Hearts', engineering: 'Steam Power' }],
    knight: [0, { chivalry: 'Code of the Grail', leadership: 'The Round Table' }], spectral: [1, { mysticism: 'Seances', theology: 'Spirit Lore' }], jade: [3, { tactics: 'Art of War', archery: 'Silk Bows' }],
    sun: [1, { rites: 'Dawn Hymns', theology: 'Sun Cult' }], moon: [3, { hunting: 'Night Hunts', tracking: 'Moonlit Trails' }], scrap: [2, { mining: 'Scavenging', mechanics: 'Junk Engines' }],
    carnival: [0, { barter: 'Ticket Sales', commerce: 'The Grand Fair' }], rune: [2, { masonry: 'Runestones', smithing: 'Rune Smithing' }], abyss: [4, { navigation: 'Deep Currents', tidemastery: 'Abyssal Pact' }],
    toxic: [1, { herbalism: 'Poisoncraft', alchemy: 'Plague Alchemy' }], neon: [2, { engineering: 'Circuitry', mechanics: 'Robotics' }], hive: [1, { gathering: 'Foraging Swarms', granaries: 'Honeycombs' }],
    lantern: [0, { commerce: 'Night Markets', roads: 'Lantern Roads' }], pirate: [4, { shipwright: 'Privateering', broadsides: 'Cannon Decks' }], frontier: [0, { riding: 'Bronco Busting', roads: 'Rail Lines' }],
    bronze: [2, { bronzework: 'Hoplon Casting', smithing: 'The Bronze Age' }], fungal: [1, { farming: 'Mushroom Beds', herbalism: 'Spore Lore' }],
  };
  // a class's signature ability, for homage units whose theme has no entry for it
  const CLASS_SIG = { warrior: 'persist', archer: 'pierce', rider: 'charge', spearman: 'brace', skirmisher: 'escape', scout: 'farsight', defender: 'guard', swordsman: 'duelist', berserker: 'zealous', catapult: 'splash',
    knight: 'trample', mystic: 'mend', herald: 'inspire', warbeast: 'trample', crossbowman: 'pierce', ballista: 'skyshot', sapper: 'siege', assassin: 'ambush', glider: 'skyshot' };
  const LKIT = {};
  // the classes a legendary skin swaps for its own units: { class: unit type }
  SL.skinKit = function (fid, idx) {
    if (idx !== 5 && idx !== 9) return null;
    const k = fid + ':' + idx; if (LKIT[k] !== undefined) return LKIT[k];
    return (LKIT[k] = buildKit(fid, idx));
  };
  function buildKit(fid, idx) {
    const f = SL.FACTIONS[fid]; if (!f || !SL.getSkin) return null;
    const sk = SL.getSkin(fid, idx), theme = SL.THEME_KIT[sk.theme] || SL.THEME_KIT.star;
    const hm = idx === 9 && SL.HOMAGE && SL.HOMAGE[fid], keep = f.uniqueA && f.uniqueA.replaces;
    let picks = [];
    if (hm) {
      // an homage brings its own story's troops: the classes it names, in its words
      for (const cls of Object.keys(hm.names)) {
        if (picks.length >= 3) break;
        if (!SL.BASE_TRAINABLE.includes(cls) || cls === keep) continue;
        const t = theme.find(e => e.cls === cls);
        picks.push(K(cls, hm.names[cls], t ? t.mods : { hp: 1 }, t ? t.ab : [CLASS_SIG[cls] || 'persist'], t ? t.look : {}));
      }
    }
    for (const e of theme) { if (picks.length >= 3) break; if (e.cls !== keep && !picks.some(p => p.cls === e.cls)) picks.push(e); }
    for (const cls of ['warrior', 'archer', 'rider', 'defender']) { if (picks.length >= 3) break; if (cls !== keep && !picks.some(p => p.cls === cls)) picks.push(K(cls, (sk.names && sk.names[cls]) || SL.UNITS[cls].name, { hp: 1 }, [CLASS_SIG[cls]])); }
    const out = {};
    for (const e of picks.slice(0, 3)) {
      const base = SL.UNITS[SL.kitUnit(fid, e.cls)] || SL.UNITS[e.cls], id = fid + '_L' + idx + '_' + e.cls;
      const def = Object.assign({}, base, { id, name: e.name, baseType: e.cls, faction: fid, skinUnit: idx, unique: false, cost: (base.cost || 2) + 1,
        hp: base.hp + (e.mods.hp || 0), atk: base.atk + (e.mods.atk || 0), def: base.def + (e.mods.def || 0), mv: base.mv + (e.mods.mv || 0), rng: base.rng >= 2 ? base.rng + (e.mods.rng || 0) : base.rng,
        ab: [...new Set([...(base.ab || []), ...e.ab])], look: Object.assign({}, base.look || {}, Object.fromEntries(Object.entries(e.look).filter(([k]) => k !== 'proj'))) });
      if (e.look.proj) def.proj = e.look.proj;
      SL.UNITS[id] = def; out[e.cls] = id;
    }
    return out;
  }
  // a legendary skin's touch on the tech tree
  SL.skinTree = function (fid, idx) {
    if (idx !== 5 && idx !== 9 || !SL.getSkin) return null;
    const sk = SL.getSkin(fid, idx), tt = SL.THEME_TREE[sk.theme];
    return tt ? { fav: tt[0], names: tt[1], theme: sk.theme } : null;
  };
  SL.buildSkinKits = function () { for (const f of SL.FACTION_LIST) { SL.skinKit(f.id, 5); SL.skinKit(f.id, 9); } };
  SL.buildSkinKits();
})(globalThis.SL = globalThis.SL || {});
