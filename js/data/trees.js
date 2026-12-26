/* Per-faction identity on top of the shared rules:
   1. KIT: every faction fields its own version of each troop class (name, weapons, beasts, flyers,
      body style and a perk where the class suits how the faction fights). Classes a faction has no
      special take on stay the basic kit.
   2. TREE: every faction sees its own research tree: themed tech and branch names, cheaper favoured
      branches and dearer weak ones, one exclusive tech replacing a generic one, and locked techs. */
(function (SL) {
  'use strict';

  // ---------------------------------------------------------------- troop kits
  // [epithet, melee weapon, ranged weapon, war beast, flyer mount, perk class list]
  const KIT = {
    valdren: ['Fjord', 'axe', 'bow', 'bear', 'bird', 'berserker,skirmisher'],
    ashkari: ['Dune', 'sabre', 'bow', 'camelBig', 'bird', 'scout,glider'],
    tenmori: ['Blossom', 'katana', 'bow', 'bull', 'bird', 'assassin,archer'],
    quilloa: ['Highland', 'club', 'sling', 'ram', 'bird', 'skirmisher,glider'],
    marovia: ['Olive', 'sword', 'javelin', 'bull', 'bird', 'spearman,herald'],
    zambaru: ['Savanna', 'spear', 'bow', 'elephant', 'bird', 'warbeast,skirmisher'],
    hollenvar: ['Hedge', 'pike', 'crossbow', 'bull', 'bird', 'spearman,crossbowman'],
    ixtaca: ['Jade', 'club', 'blowgun', 'jaguar', 'bird', 'assassin,skirmisher'],
    seluun: ['Steppe', 'sabre', 'bow', 'mammoth', 'bird', 'scout,knight'],
    koralai: ['Reef', 'trident', 'harpoon', 'walrus', 'bird', 'skirmisher,scout'],
    dravik: ['Deep', 'hammer', 'crossbow', 'boar', 'bat', 'sapper,crossbowman'],
    lumeri: ['Lake', 'sword', 'bow', 'elk', 'bird', 'mystic,herald'],
    ombasi: ['River', 'club', 'bow', 'hippo', 'bird', 'warbeast,herald'],
    tsurai: ['Snow', 'spear', 'bow', 'mammoth', 'bird', 'warbeast,skirmisher'],
    velloran: ['Gilded', 'rapier', 'crossbow', 'bull', 'bird', 'crossbowman,ballista'],
    kethari: ['Cliff', 'axe', 'sling', 'ram', 'bird', 'defender,glider'],
    pandrel: ['Bamboo', 'staff', 'bow', 'bear', 'bird', 'mystic,herald'],
    oruvan: ['Monsoon', 'spear', 'bow', 'elephant', 'bird', 'warbeast,spearman'],
    brakka: ['Marsh', 'spear', 'blowgun', 'lizard', 'bird', 'skirmisher,assassin'],
    gemmora: ['Gem', 'spear', 'sling', 'ram', 'bat', 'defender,sapper'],
    haldune: ['Sun', 'sabre', 'bow', 'camelBig', 'bird', 'scout,glider'],
    ilvak: ['Ice', 'spear', 'harpoon', 'walrus', 'bird', 'skirmisher,warbeast'],
    arrinmar: ['Harbor', 'sabre', 'musket', 'bull', 'bird', 'crossbowman,ballista'],
    teokan: ['Solar', 'club', 'bow', 'jaguar', 'bird', 'mystic,herald'],
    mossgarde: ['Moss', 'sword', 'bow', 'bear', 'bird', 'archer,assassin'],
    rhunvale: ['Heath', 'sword', 'sling', 'bull', 'bird', 'berserker,mystic'],
    kaskara: ['Ash', 'axe', 'sling', 'boar', 'bird', 'berserker,sapper'],
    yunari: ['Silk', 'sabre', 'bow', 'camelBig', 'bird', 'glider,scout'],
    bellacor: ['Bell', 'sword', 'crossbow', 'bull', 'bird', 'herald,defender'],
    tamberu: ['Drum', 'spear', 'bow', 'boar', 'bird', 'herald,berserker'],
    aetherion: ['Sky', 'spear', 'bow', 'bull', 'pegasus', 'glider,herald'],
    skaldheim: ['Rune', 'axe', 'bow', 'warg', 'bird', 'berserker,warbeast'],
    khemetra: ['Dynasty', 'khopesh', 'bow', 'lion', 'bird', 'ballista,defender'],
    longwei: ['Pearl', 'sabre', 'bow', 'qilin', 'wyvern', 'glider,crossbowman'],
    xochital: ['Plumed', 'club', 'bow', 'jaguar', 'bird', 'mystic,assassin'],
    tuathan: ['Moon', 'sword', 'bow', 'stag', 'moth', 'assassin,archer'],
    garudan: ['Talon', 'spear', 'bow', 'bull', 'bird', 'glider,scout'],
    atlantar: ['Tide', 'trident', 'harpoon', 'hippo', 'bird', 'defender,skirmisher'],
    titanforge: ['Titan', 'hammer', 'sling', 'bull', 'pegasus', 'warbeast,swordsman'],
    kitsuneya: ['Fox', 'katana', 'orb', 'fox', 'bird', 'assassin,mystic'],
    necrovar: ['Bone', 'sword', 'bow', 'nightmare', 'bat', 'sapper,herald'],
    infernus: ['Cinder', 'trident', 'orb', 'hellhound', 'bat', 'berserker,sapper'],
    vorgoth: ['War', 'cleaver', 'bow', 'boar', 'wyvern', 'berserker,warbeast'],
    sanguine: ['Crimson', 'rapier', 'crossbow', 'warg', 'bat', 'assassin,glider'],
    blightspawn: ['Plague', 'dagger', 'sling', 'rat', 'moth', 'sapper,assassin'],
    hexmire: ['Bog', 'dagger', 'orb', 'lizard', 'broom', 'mystic,glider'],
    gloomreach: ['Gloom', 'dagger', 'web', 'warg', 'bat', 'assassin,skirmisher'],
    dreadforge: ['Iron', 'sword', 'musket', 'boar', 'gyro', 'ballista,crossbowman'],
    abyssal: ['Abyss', 'trident', 'harpoon', 'walrus', 'bat', 'skirmisher,berserker'],
    voidborn: ['Void', 'dagger', 'orb', 'voidbeast', 'bat', 'mystic,assassin'],
    sylvanari: ['Starleaf', 'sword', 'bow', 'stag', 'bird', 'archer,crossbowman'],
    durgrim: ['Deep', 'axe', 'crossbow', 'ram', 'gyro', 'defender,ballista'],
    faelight: ['Glimmer', 'dagger', 'bow', 'fox', 'moth', 'glider,mystic'],
    drakmoor: ['Drake', 'spear', 'bow', 'drake', 'wyvern', 'warbeast,glider'],
    cogsprocket: ['Cog', 'hammer', 'musket', 'walker', 'gyro', 'ballista,sapper'],
    merrowyn: ['Kelp', 'trident', 'orb', 'walrus', 'bird', 'skirmisher,mystic'],
    rimehold: ['Frost', 'axe', 'bow', 'mammoth', 'bird', 'berserker,warbeast'],
    oakenkin: ['Thorn', 'spear', 'thorn', 'bear', 'moth', 'defender,spearman'],
    prismari: ['Shard', 'spear', 'orb', 'crystalbeast', 'moth', 'defender,ballista'],
    burrowmere: ['Hill', 'dagger', 'sling', 'boar', 'bird', 'skirmisher,herald'],
  };
  // class names by faction family; the faction's epithet goes in front ("Fjord Raider")
  const NOUNS = {
    tribe:   { warrior: ['Brave', 'Raider', 'Clansman', 'Hunter'], archer: ['Bowman', 'Hunter', 'Longshot'], rider: ['Outrider', 'Horseman', 'Rider'], spearman: ['Spearman', 'Spear Guard'], skirmisher: ['Javelineer', 'Slinger', 'Skirmisher'], scout: ['Pathfinder', 'Tracker'], defender: ['Shieldbearer', 'Warden'], swordsman: ['Blademaster', 'Champion'], berserker: ['Berserker', 'Wildblood'], catapult: ['Stone-Thrower', 'Catapult'], knight: ['Chieftain', 'War Lord'], mystic: ['Shaman', 'Elder'], herald: ['War Drummer', 'Horn Caller'], warbeast: ['War Beast'], crossbowman: ['Arbalest', 'Crossbow'], ballista: ['Bolt-Thrower', 'Spear Engine'], sapper: ['Firepot', 'Blaster'], assassin: ['Shadow', 'Knife'], glider: ['Kite Flyer', 'Sky Scout'] },
    myth:    { warrior: ['Hero', 'Myrmidon', 'Chosen'], archer: ['Marksman', 'Star Archer'], rider: ['Charioteer', 'Lancer'], spearman: ['Phalangite', 'Spear-bearer'], skirmisher: ['Peltast', 'Hurler'], scout: ['Herald-Runner', 'Messenger'], defender: ['Aegis', 'Sentinel'], swordsman: ['Demigod', 'Champion'], berserker: ['Frenzied', 'Fury'], catapult: ['Engine', 'Siege Idol'], knight: ['Paragon', 'Exalted'], mystic: ['Oracle', 'Seer'], herald: ['Psalmist', 'Trumpeter'], warbeast: ['Sacred Beast'], crossbowman: ['Bolt Saint', 'Gastraphetes'], ballista: ['Scorpion', 'Bolt Idol'], sapper: ['Firebearer', 'Thunder Jar'], assassin: ['Veiled One', 'Trickster'], glider: ['Wingbearer', 'Sky Rider'] },
    evil:    { warrior: ['Ghoul', 'Reaver', 'Cultist', 'Brute'], archer: ['Hexbow', 'Deadeye'], rider: ['Nightrider', 'Marauder'], spearman: ['Impaler', 'Pike Fiend'], skirmisher: ['Spiker', 'Bone-Thrower'], scout: ['Stalker', 'Lurker'], defender: ['Tomb Guard', 'Gatekeeper'], swordsman: ['Butcher', 'Dread Blade'], berserker: ['Ravager', 'Bloodrager'], catapult: ['Skull Hurler', 'Corpse Engine'], knight: ['Dread Knight', 'Doom Rider'], mystic: ['Warlock', 'Hexer'], herald: ['Doom Crier', 'Dirge Caller'], warbeast: ['Horror'], crossbowman: ['Bolt Fiend', 'Repeater'], ballista: ['Spine Engine', 'Ripper'], sapper: ['Bomb Fiend', 'Rot Bomber'], assassin: ['Shade', 'Night Knife'], glider: ['Night Wing', 'Gloom Flyer'] },
    fantasy: { warrior: ['Adventurer', 'Guard', 'Kin-warrior'], archer: ['Ranger', 'Sharpshot'], rider: ['Rider', 'Steed Knight'], spearman: ['Halberdier', 'Spear Warden'], skirmisher: ['Dart Thrower', 'Rover'], scout: ['Wayfarer', 'Seeker'], defender: ['Stalwart', 'Shield Warden'], swordsman: ['Blade Knight', 'Swordmaster'], berserker: ['Battle-mad', 'Wild Warrior'], catapult: ['Contraption', 'Siege Engine'], knight: ['Grand Knight', 'Lord'], mystic: ['Enchanter', 'Wizard'], herald: ['Bard', 'Herald'], warbeast: ['Great Beast'], crossbowman: ['Bolt Master', 'Arbalist'], ballista: ['Bolt Engine', 'Ballista'], sapper: ['Boomsmith', 'Sapper'], assassin: ['Nightblade', 'Rogue'], glider: ['Skyglider', 'Wing Rider'] },
  };
  // a class that suits a faction gets one perk, priced into its cost
  const PERK = {
    warrior: { hp: 2 }, archer: { atk: 0.5 }, rider: { hp: 2 }, spearman: { def: 0.5 }, skirmisher: { mv: 1 }, scout: { hp: 2 },
    defender: { hp: 3 }, swordsman: { atk: 0.5 }, berserker: { hp: 3 }, catapult: { atk: 0.5 }, knight: { def: 0.5 }, mystic: { hp: 2 },
    herald: { def: 0.5 }, warbeast: { hp: 4 }, crossbowman: { atk: 0.5 }, ballista: { rng: 1 }, sapper: { hp: 2 }, assassin: { atk: 0.5 }, glider: { hp: 2 },
  };
  // which kit pieces each class picks up
  const MELEE = new Set(['warrior', 'swordsman', 'berserker']), RANGED = new Set(['archer']);
  const STYLE_KEYS = ['bone', 'gills', 'wings', 'small', 'paint', 'pelt', 'tusks', 'jackal', 'cape', 'beard', 'visor', 'glow', 'plumes', 'tail', 'horns', 'hooded'];
  const INFANTRY = new Set(['warrior', 'archer', 'spearman', 'skirmisher', 'defender', 'swordsman', 'berserker', 'crossbowman', 'mystic', 'herald', 'assassin', 'sapper']);
  const hash = s => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; };
  // classes each family keeps as the basic kit when it has no special take on them
  const KEEP_BASIC = { tribe: ['catapult', 'ballista'], myth: ['sapper'], evil: ['herald'], fantasy: ['knight'] };
  const abApply = (base, add) => [...new Set(base.concat(add || []))];

  function makeVariant(f, cls, kit) {
    const base = SL.UNITS[cls];
    const [epi, melee, ranged, beast, wing, perks] = kit;
    const A = f.uniqueA.look || {};
    const nouns = NOUNS[f.cat] ? NOUNS[f.cat][cls] : null;
    const noun = nouns ? nouns[hash(f.id + cls) % nouns.length] : base.name;
    const look = Object.assign({}, base.look);
    // carry the faction's signature styling onto its troops
    if (INFANTRY.has(cls)) for (const k of STYLE_KEYS) if (A[k] && k !== 'small' || (k === 'small' && A.small && f.cat === 'fantasy')) look[k] = A[k];
    if (INFANTRY.has(cls) && (A.body === 'treant' || A.body === 'golem')) { look.body = A.body; look.small = true; if (A.tint) look.tint = A.tint; }
    if (MELEE.has(cls) && melee) look.weapon = melee;
    if (RANGED.has(cls) && ranged) look.weapon = ranged;
    if (cls === 'skirmisher' && ['sling', 'javelin', 'harpoon', 'blowgun', 'thorn', 'web'].includes(ranged)) look.weapon = ranged;
    if (cls === 'crossbowman' && ranged === 'musket') look.weapon = 'musket';
    if (cls === 'spearman' && ['pike', 'trident'].includes(melee)) look.weapon = melee;
    if (cls === 'mystic' && ranged === 'orb') look.weapon = 'orb';
    if (cls === 'warbeast') {
      if (beast === 'walker') Object.assign(look, { body: 'construct', kind: 'walker', big: false });
      else look.kind = beast;
    }
    if (cls === 'glider') {
      if (wing === 'gyro') Object.assign(look, { body: 'construct', kind: 'gyro' });
      else { delete look.body; delete look.kind; look.mount = wing; look.weapon = ranged === 'bow' ? 'bow' : 'spear'; look.small = false; }
    }
    const st = {};
    const perk = perks.split(',').includes(cls);
    if (perk) for (const k in PERK[cls]) st[k] = base[k] + PERK[cls][k];
    const u = Object.assign({}, base, st, { id: f.id + '_' + cls, name: cls === 'warbeast' ? epi + ' ' + beastName(beast) : epi + ' ' + noun, look, faction: f.id, baseType: cls, variant: true, perk: perk ? Object.keys(PERK[cls])[0] : null });
    u.ab = abApply(base.ab, []);
    u.cost = SL.priceUnit(base, u);
    return u;
  }
  function beastName(k) {
    return ({ bear: 'War Bear', camelBig: 'Great Camel', bull: 'Battle Ox', ram: 'Ram Charger', elephant: 'War Elephant', jaguar: 'Great Jaguar', mammoth: 'Mammoth', walrus: 'Tusk Walrus', boar: 'War Boar', elk: 'Giant Elk', hippo: 'River Hippo', lizard: 'Swamp Lizard', warg: 'Warg Pack', lion: 'Sphinx Lion', qilin: 'Qilin', stag: 'Moon Stag', fox: 'Spirit Fox', nightmare: 'Nightmare', hellhound: 'Hellhound', rat: 'Giant Rat', voidbeast: 'Void Beast', drake: 'War Drake', walker: 'Steam Walker', crystalbeast: 'Crystal Beast' })[k] || 'War Beast';
  }
  SL.KITS = KIT;
  SL.buildKits = function () {
    for (const f of SL.FACTION_LIST) {
      const kit = KIT[f.id]; if (!kit) continue;
      f.kit = {};
      const keep = new Set(KEEP_BASIC[f.cat] || []);
      for (const cls of SL.BASE_TRAINABLE) {
        if (f.uniqueA.replaces === cls) { f.kit[cls] = f.uniqueA.id; continue; }
        // the basic kit stays when the family has no special take and the faction has no perk for it
        if (keep.has(cls) && !kit[5].split(',').includes(cls)) { f.kit[cls] = cls; continue; }
        const v = makeVariant(f, cls, kit);
        SL.UNITS[v.id] = v; f.kit[cls] = v.id;
      }
    }
  };
  SL.buildKits();
  // the faction's roster in tech order: its own version of every class, then its signature unit
  SL.rosterFor = function (fid) {
    const f = SL.FACTIONS[fid];
    const list = SL.BASE_TRAINABLE.map(cls => (f.kit && f.kit[cls]) || (f.uniqueA.replaces === cls ? f.uniqueA.id : cls));
    list.push(f.uniqueB.id);
    if (f.fbUnit) list.push(f.fbUnit.id); // the unit of the faction's own building (js/data/heroes.js)
    return list;
  };
  // the faction's version of a class (for spawns that are not trained, like ruins)
  SL.kitUnit = (fid, cls) => { const f = SL.FACTIONS[fid]; return (f && f.kit && f.kit[cls]) || cls; };

  // ---------------------------------------------------------------- research trees
  // themed tech names per family (anything not listed keeps its common name)
  const RENAME = {
    myth: { riding: 'Sacred Steeds', roads: 'Pilgrim Roads', barter: 'Temple Trade', chivalry: 'Heroic Oaths', husbandry: 'Beast Taming', cartography: 'Star Charts', leadership: 'Divine Mandate', commerce: 'Golden Fleece', conquest: 'Heroic Age', aeronautics: 'Winged Gifts',
      rites: 'Offerings', mysticism: 'Oracles', herbalism: 'Ambrosia', theology: 'Pantheon', festivals: 'Holy Games', alchemy: 'Greek Fire', smithing: 'Divine Forge', steelworking: 'Celestial Bronze', mechanics: 'Clockwork', siegecraft: 'Scorpion Engines', fortification: 'Cyclopean Walls',
      tactics: 'War Hymns', warcraft: 'Fury Rites', espionage: 'Veiled Arts', wildlore: 'Huntress Blessing', woodcraft: 'Sacred Groves', admiralty: 'Sea Lord', broadsides: 'Trireme Rams', tidemastery: 'Poseidon\'s Favour', pearldiving: 'Pearl Tribute', shipwright: 'Ship of Heroes' },
    evil: { riding: 'Beast Breaking', roads: 'Black Roads', barter: 'Blood Money', chivalry: 'Dark Knighthood', husbandry: 'Horror Pens', cartography: 'Scrying', leadership: 'Tyranny', commerce: 'Tithes', conquest: 'Conquest', aeronautics: 'Bat Wings',
      gathering: 'Scavenging', farming: 'Grim Harvest', rites: 'Dark Rites', milling: 'Bone Mills', mysticism: 'Necromancy', herbalism: 'Blood Draughts', granaries: 'Plague Stores', theology: 'Profane Altars', festivals: 'Tribute Pits', alchemy: 'Black Powder',
      masonry: 'Black Stone', smithing: 'Dark Iron', steelworking: 'Cursed Steel', mechanics: 'Infernal Engines', siegecraft: 'Torment Engines', fortification: 'Spiked Walls', hunting: 'Stalking', archery: 'Venom Arrows', tactics: 'Terror', warcraft: 'Bloodlust', espionage: 'Night Pacts', woodcraft: 'Thornwood', wildlore: 'Dread Lore',
      fishing: 'Wrecking', sailing: 'Black Sails', navigation: 'Ghost Ships', admiralty: 'Dread Fleet', broadsides: 'Cannon Hulls', tidemastery: 'Drowned Pact', pearldiving: 'Sunken Loot' },
    fantasy: { riding: 'Mount Bonding', husbandry: 'Beast Lore', cartography: 'Map Magic', leadership: 'Banner Lore', commerce: 'Guild Charters', aeronautics: 'Flight Charms',
      rites: 'Moon Rites', mysticism: 'Arcana', herbalism: 'Potion Craft', theology: 'High Magic', festivals: 'Harvest Fairs', alchemy: 'Boom Powder', smithing: 'Rune Smithing', steelworking: 'Mithral', mechanics: 'Gearwork', siegecraft: 'Bolt Engines', fortification: 'Warded Walls',
      tracking: 'Ranger Lore', warcraft: 'War Songs', espionage: 'Shadow Guild', woodcraft: 'Elder Woods', wildlore: 'Elven Archery', shipwright: 'Charmed Hulls', tidemastery: 'Tide Magic', pearldiving: 'Mermaid Trade' },
    tribe: { leadership: 'Clan Banners', commerce: 'Trade Fairs', aeronautics: 'Kite Craft', herbalism: 'Healing Herbs', festivals: 'Feast Days', alchemy: 'Firepots', steelworking: 'Tempered Iron', mechanics: 'Mechanisms', espionage: 'Night Raids', wildlore: 'Old Hunter Ways' },
  };
  const BRANCH_NAMES = {
    tribe: ['Saddle', 'Harvest', 'Stone', 'Hunt', 'Tide'],
    myth: ['Steeds', 'Offering', 'Forge', 'Wild', 'Ocean'],
    evil: ['Dread', 'Blight', 'Iron', 'Stalk', 'Abyss'],
    fantasy: ['Mounts', 'Grove', 'Deepforge', 'Woodlore', 'Tides'],
  };
  // which branch a trait leans on
  const TRAIT_BRANCH = { forestwalk: 3, ambush: 3, marksmen: 3, mountaineer: 2, industrious: 2, gemrich: 2, fortress: 2, phalanx: 2, ironhide: 2, swiftriders: 0, nomads: 0, explorers: 0, traders: 0, horde: 0,
    harvest: 1, fertile: 1, sanctified: 1, zealots: 1, regrowth: 1, scholars: 1, tidecaller: 4, amphibious: 4, bloodlust: 3, berserkers: 3, plunder: 4, raise: 1, vampiric: 0, blight: 1, skyborn: 0, tinkerers: 2 };
  // each faction's exclusive tech: [replaces, name, effect]
  const EX = {
    valdren: ['admiralty', 'Longship Sagas', 'boatPower'], ashkari: ['conquest', 'Desert Wind', 'mountMv'], tenmori: ['tactics', 'Way of the Blade', 'atk'], quilloa: ['steelworking', 'Terrace Walls', 'mtnDef'],
    marovia: ['commerce', 'Merchant Republic', 'income'], zambaru: ['warcraft', 'Lion Hunt', 'raidStars'], hollenvar: ['granaries', 'Guild Granaries', 'growth'], ixtaca: ['woodcraft', 'Canopy Paths', 'forestHeal'],
    seluun: ['leadership', 'Khan\'s Banner', 'mountAtk'], koralai: ['shipwright', 'Star Navigation', 'boatPower'], dravik: ['mechanics', 'Deep Delving', 'meleeHp'], lumeri: ['herbalism', 'Lake Song', 'heal'],
    ombasi: ['festivals', 'River Feasts', 'growth'], tsurai: ['woodcraft', 'Snow Hunters', 'hp'], velloran: ['commerce', 'Banking Houses', 'techDisc'], kethari: ['fortification', 'Cliff Forts', 'cityDef'],
    pandrel: ['theology', 'Mountain Monastery', 'heal'], oruvan: ['granaries', 'Rice Terraces', 'growth'], brakka: ['tidemastery', 'Bog Lore', 'waterDef'], gemmora: ['steelworking', 'Gem Cutting', 'income'],
    haldune: ['aeronautics', 'Sun Compass', 'vision'], ilvak: ['tidemastery', 'Ice Fishing', 'boatPower'], arrinmar: ['broadsides', 'Gun Decks', 'boatPower'], teokan: ['theology', 'Sun Calendar', 'income'],
    mossgarde: ['wildlore', 'Green Oath', 'rangedAtk'], rhunvale: ['theology', 'Standing Stones', 'heal'], kaskara: ['warcraft', 'Volcano Rites', 'atk'], yunari: ['commerce', 'Silk Road', 'income'],
    bellacor: ['fortification', 'Bell Towers', 'cityDef'], tamberu: ['tactics', 'War Drums', 'atk'], aetherion: ['aeronautics', 'Gift of Wings', 'vision'], skaldheim: ['warcraft', 'Valhalla Oath', 'raidStars'],
    khemetra: ['siegecraft', 'Pyramid Builders', 'techDisc'], longwei: ['leadership', 'Mandate of Heaven', 'income'], xochital: ['theology', 'Feathered Rites', 'heal'], tuathan: ['espionage', 'Fae Glamour', 'atk'],
    garudan: ['aeronautics', 'Sky Temples', 'vision'], atlantar: ['tidemastery', 'Deep Currents', 'waterDef'], titanforge: ['steelworking', 'Titan Steel', 'hp'], kitsuneya: ['espionage', 'Nine Tails', 'rangedAtk'],
    necrovar: ['herbalism', 'Grave Pact', 'raidStars'], infernus: ['festivals', 'Brimstone Fires', 'atk'], vorgoth: ['leadership', 'Warlord Rule', 'meleeHp'], sanguine: ['herbalism', 'Blood Feast', 'heal'],
    blightspawn: ['granaries', 'Plague Swarms', 'growth'], hexmire: ['alchemy', 'Cauldron Brews', 'techDisc'], gloomreach: ['tracking', 'Silk Traps', 'mtnDef'], dreadforge: ['mechanics', 'War Machines', 'meleeDefBig'],
    abyssal: ['broadsides', 'Kraken Call', 'raidStars'], voidborn: ['cartography', 'Void Sight', 'vision'], sylvanari: ['wildlore', 'Starsong', 'rangedAtk'], durgrim: ['fortification', 'Deep Halls', 'cityDef'],
    faelight: ['aeronautics', 'Moon Dust', 'vision'], drakmoor: ['conquest', 'Dragon Bond', 'mountAtk'], cogsprocket: ['mechanics', 'Steam Power', 'techDisc'], merrowyn: ['pearldiving', 'Siren Songs', 'income'],
    rimehold: ['warcraft', 'Winter Raids', 'raidStars'], oakenkin: ['woodcraft', 'Root Network', 'forestHeal'], prismari: ['fortification', 'Crystal Lattice', 'cityDef'], burrowmere: ['festivals', 'Second Breakfast', 'growth'],
  };
  const EFFECT = {
    boatPower: [{ boatMv: 1, boatAtk: 0.5 }, 'Boats +1 movement and +0.5 attack.'],
    mountMv: [{ mountMv: 1 }, 'Mounted units +1 movement.'],
    mountAtk: [{ mountAtk: 1 }, 'Mounted units +1 attack.'],
    atk: [{ atk: 0.25 }, 'All units +0.25 attack.'],
    hp: [{ hp: 2 }, 'All units +2 maximum health.'],
    mtnDef: [{ mtnDef: 1 }, 'Units on mountains +1 defence.'],
    income: [{ cityStar: 1 }, '+1 star per turn for each of your first 4 cities.'],
    raidStars: [{ killStar: 2 }, '+2 stars for every kill.'],
    growth: [{ cityPop: 2 }, 'Every city you own gains 2 population at once.'],
    forestHeal: [{ forestHeal: 3, forestDef: 0.5 }, 'Units in forests heal 3 extra and +0.5 defence.'],
    heal: [{ heal: 3 }, 'Units heal 3 extra inside your borders.'],
    techDisc: [{ techDisc: 2 }, 'Every other tech costs 2 stars less.'],
    cityDef: [{ cityDef: 1, wall: 0.5 }, 'Units in your cities +1 defence; walls are stronger.'],
    waterDef: [{ waterDef: 1, waterVision: 1 }, 'Units in water +1 defence and +1 vision.'],
    vision: [{ vision: 1, mountMv: 0 }, 'All units +1 vision; flyers cost 1 less.', { flyDisc: 1 }],
    rangedAtk: [{ rangedAtk: 0.75 }, 'Ranged units +0.75 attack.'],
    meleeHp: [{ meleeHp: 3 }, 'Melee land units +3 maximum health.'],
    meleeDefBig: [{ meleeDef: 0.5, meleeHp: 2 }, 'Melee land units +0.5 defence and +2 maximum health.'],
  };
  // two more exclusive techs per faction, added to its tree after a generic tech: [after, name, effects, description]
  // effects: cls {group: {atk, def, hp, mv, rng}}, grant [[group, ability]], cheap {group: stars}, plus the scalar effects above.
  // groups: a base class (warrior, archer...), melee, ranged, mounted, naval, flyer, machine, sig (the faction's own units) or all
  const EX2 = {
    valdren: [['sailing', 'Raider Oars', { cls: { naval: { mv: 1 } }, grant: [['melee', 'escape']] }, 'Boats +1 move; melee units can move after attacking.'], ['warcraft', 'Shield Maidens', { cls: { defender: { atk: 1 }, spearman: { hp: 3 } } }, 'Defenders +1 attack; Spearmen +3 health.']],
    ashkari: [['roads', 'Caravanserai', { cityStar: 1, cheap: { mounted: 1 } }, '+1★ per city (up to 4); mounted units cost 1 less.'], ['tracking', 'Mirage Riders', { grant: [['mounted', 'sneak']] }, 'Mounted units ignore enemy zones of control.']],
    tenmori: [['archery', 'Silent Arrows', { grant: [['archer', 'stealth']] }, 'Archers stay hidden unless an enemy is adjacent.'], ['tactics', 'Ronin Code', { cls: { swordsman: { atk: 0.5, mv: 1 } } }, 'Swordsmen +0.5 attack and +1 move.']],
    quilloa: [['mining', 'Mountain Paths', { grant: [['warrior', 'creep'], ['skirmisher', 'creep']] }, 'Warriors and Skirmishers ignore terrain movement costs.'], ['engineering', 'Sun Terraces', { cityPop: 2, cityStar: 1 }, 'Every city gains 2 population now; +1★ per city (up to 4).']],
    marovia: [['bronzework', 'Phalanx Drill', { cls: { defender: { def: 0.5 }, spearman: { def: 0.5 } }, grant: [['spearman', 'guard']] }, 'Spearmen guard adjacent allies; Defenders and Spearmen +0.5 defence.'], ['harbors', 'Trireme Fleet', { boatAtk: 1, boatHp: 3 }, 'Boats +1 attack and +3 health.']],
    zambaru: [['husbandry', 'Elephant Lords', { cls: { warbeast: { hp: 4 } }, cheap: { warbeast: 2 } }, 'War Beasts +4 health and cost 2 less.'], ['archery', 'Savanna Runners', { cls: { warrior: { mv: 1 }, skirmisher: { mv: 1 } } }, 'Warriors and Skirmishers +1 move.']],
    hollenvar: [['mechanics', 'Pike Square', { cls: { spearman: { atk: 1 } }, grant: [['defender', 'brace']] }, 'Spearmen +1 attack; Defenders brace against riders.'], ['siegecraft', 'Great Engines', { cls: { catapult: { rng: 1 }, ballista: { hp: 3 } } }, 'Catapults +1 range; Ballistae +3 health.']],
    ixtaca: [['archery', 'Poison Darts', { grant: [['ranged', 'poison']] }, 'Ranged units poison their targets.'], ['theology', 'Jaguar Cult', { cls: { sig: { atk: 0.5 } }, grant: [['sig', 'pounce']] }, 'Signature units +0.5 attack and take no retaliation after moving.']],
    seluun: [['tracking', 'Parthian Shot', { grant: [['ranged', 'escape']] }, 'Ranged units can move after attacking.'], ['husbandry', 'Endless Herds', { cheap: { mounted: 1 }, cls: { mounted: { hp: 2 } } }, 'Mounted units cost 1 less and +2 health.']],
    koralai: [['aquaculture', 'Reef Diving', { grant: [['melee', 'swim']] }, 'Melee units walk into shallow water.'], ['navigation', 'Outrigger Hulls', { boatMv: 1, waterVision: 1 }, 'Boats +1 move; +1 vision on water.']],
    dravik: [['mining', 'Rich Seams', { cityStar: 1 }, '+1★ per city (up to 4).'], ['steelworking', 'Runed Hammers', { grant: [['swordsman', 'pierce']], cls: { swordsman: { hp: 2 } } }, 'Swordsmen ignore defence bonuses and +2 health.']],
    lumeri: [['sailing', 'Lantern Boats', { boatDef: 1, waterVision: 1 }, 'Boats +1 defence; +1 vision on water.'], ['mysticism', 'Rune Choir', { cls: { mystic: { hp: 4 } }, grant: [['mystic', 'guard']] }, 'Mystics +4 health and guard adjacent allies.']],
    ombasi: [['farming', 'Flood Farming', { cityPop: 1, cityStar: 1 }, 'Every city gains 1 population now; +1★ per city (up to 4).'], ['husbandry', 'Hippo Wranglers', { grant: [['warbeast', 'swim'], ['sig', 'swim']] }, 'War Beasts and signature units wade into shallow water.']],
    tsurai: [['husbandry', 'Reindeer Herds', { cls: { mounted: { mv: 1 } } }, 'Mounted units +1 move.'], ['tracking', 'Snow Blind', { grant: [['skirmisher', 'freeze']] }, 'Skirmishers freeze their targets.']],
    velloran: [['cartography', 'Condotta Contracts', { cheap: { swordsman: 2, crossbowman: 2 } }, 'Swordsmen and Crossbowmen cost 2 less.'], ['mechanics', 'Clockwork Bolts', { cls: { crossbowman: { atk: 1 }, ballista: { rng: 1 } } }, 'Crossbowmen +1 attack; Ballistae +1 range.']],
    kethari: [['masonry', 'Eyrie Watch', { vision: 1, grant: [['defender', 'guard']] }, 'All units +1 vision; Defenders guard adjacent allies.'], ['tracking', 'Hawk Masters', { grant: [['sig', 'scout']], cls: { ranged: { atk: 0.25 } } }, 'Signature units see 2 tiles; ranged units +0.25 attack.']],
    pandrel: [['herbalism', 'Bamboo Medicine', { heal: 2, grant: [['mystic', 'regen']] }, 'Units heal 2 extra in your borders; Mystics regenerate.'], ['tactics', 'Staff Forms', { cls: { warrior: { def: 1 } }, grant: [['warrior', 'pounce']] }, 'Warriors +1 defence and take no retaliation after moving.']],
    oruvan: [['husbandry', 'Mahout Schools', { cls: { warbeast: { atk: 1 } }, grant: [['warbeast', 'pierce']] }, 'War Beasts +1 attack and ignore defence bonuses.'], ['milling', 'Monsoon Rice', { cityPop: 2, lvlStar: 1 }, 'Every city gains 2 population now; +1★ per city of level 4+.']],
    brakka: [['tracking', 'Reed Cover', { grant: [['ranged', 'stealth']] }, 'Ranged units stay hidden unless an enemy is adjacent.'], ['aquaculture', 'Newt Riders', { cls: { mounted: { def: 1 } }, grant: [['mounted', 'swim']] }, 'Mounted units +1 defence and wade into shallow water.']],
    gemmora: [['smithing', 'Gem Armour', { cls: { defender: { def: 1 }, spearman: { def: 0.5 } } }, 'Defenders +1 defence; Spearmen +0.5.'], ['cartography', 'Gem Bazaar', { marketStar: 1, cityStar: 1 }, '+1★ per Market and per city (up to 4).']],
    haldune: [['roads', 'Desert Scouts', { grant: [['scout', 'creep'], ['mounted', 'scout']] }, 'Scouts ignore terrain; mounted units see 2 tiles.'], ['navigation', 'Star Charts', { vision: 1, boatMv: 1 }, 'All units +1 vision; boats +1 move.']],
    ilvak: [['sailing', 'Kayak Hunters', { boatAtk: 0.5, killStar: 1 }, 'Boats +0.5 attack; +1★ per kill.'], ['tracking', 'Ice Floes', { waterDef: 1, grant: [['melee', 'swim']] }, 'Melee units wade into shallow water; units in water +1 defence.']],
    arrinmar: [['harbors', 'Customs Houses', { portStar: 2 }, '+2★ per city with a Port (up to 4).'], ['smithing', 'Rifled Barrels', { cls: { crossbowman: { rng: 1 }, sig: { atk: 0.5 } } }, 'Crossbowmen +1 range; signature units +0.5 attack.']],
    teokan: [['mysticism', 'Sun Priesthood', { shrineStar: 1, cls: { mystic: { hp: 3 } } }, '+1★ per city with a Shrine (up to 4); Mystics +3 health.'], ['archery', 'Solar Arrows', { grant: [['archer', 'pierce']], cls: { archer: { atk: 0.5 } } }, 'Archers +0.5 attack and ignore defence bonuses.']],
    mossgarde: [['forestry', 'Hidden Groves', { forestDef: 0.5, grant: [['sig', 'stealth'], ['archer', 'stealth']] }, 'Archers and signature units stay hidden; +0.5 defence in forests.'], ['carpentry', 'Longbow Yew', { cls: { archer: { rng: 1 } } }, 'Archers +1 range.']],
    rhunvale: [['bronzework', 'Woad Fury', { cls: { warrior: { atk: 0.5 } }, grant: [['warrior', 'berserk']] }, 'Warriors +0.5 attack and fight harder when wounded.'], ['herbalism', 'Druid Circles', { heal: 2, grant: [['mystic', 'regen']] }, 'Units heal 2 extra in your borders; Mystics regenerate.']],
    kaskara: [['mining', 'Magma Forges', { cls: { sig: { atk: 1 } } }, 'Signature units +1 attack.'], ['warcraft', 'Ash Walkers', { grant: [['berserker', 'regen']], cls: { berserker: { hp: 3 } } }, 'Berserkers +3 health and regenerate.']],
    yunari: [['roads', 'Kite Messengers', { vision: 1, cheap: { glider: 2 } }, 'All units +1 vision; Gliders cost 2 less.'], ['husbandry', 'Camel Trains', { cls: { mounted: { hp: 3 } }, cityStar: 1 }, 'Mounted units +3 health; +1★ per city (up to 4).']],
    bellacor: [['masonry', 'Cathedral Guard', { cityDef: 1, cls: { defender: { hp: 3 } } }, 'Units in your cities +1 defence; Defenders +3 health.'], ['leadership', 'Holy Bells', { grant: [['herald', 'heal']], cls: { herald: { def: 1 } } }, 'Heralds can heal and +1 defence.']],
    tamberu: [['husbandry', 'Boar Stampede', { grant: [['mounted', 'trample']] }, 'Mounted units trample enemies they pass.'], ['leadership', 'Talking Drums', { vision: 1, cls: { herald: { mv: 1 } }, grant: [['herald', 'guard']] }, 'All units +1 vision; Heralds +1 move and guard allies.']],
    aetherion: [['aeronautics', 'Thunderbolts', { grant: [['flyer', 'pierce']], cls: { flyer: { atk: 0.5 } } }, 'Flyers +0.5 attack and ignore defence bonuses.'], ['mysticism', 'Olympian Oracles', { cls: { mystic: { hp: 3 } }, vision: 1, techDisc: 1 }, 'Mystics +3 health; all units +1 vision; techs cost 1 less.']],
    skaldheim: [['tracking', 'Wolf Kin', { cls: { mounted: { atk: 0.5 } }, grant: [['mounted', 'persist']] }, 'Mounted units +0.5 attack and strike again after a kill.'], ['smithing', 'Rune Axes', { cls: { berserker: { atk: 0.5 }, warrior: { atk: 0.5 } } }, 'Warriors and Berserkers +0.5 attack.']],
    khemetra: [['masonry', 'Sacred Mummies', { grant: [['defender', 'regen']], cls: { defender: { hp: 2 } } }, 'Defenders +2 health and regenerate.'], ['mysticism', 'Scarab Blessing', { heal: 2, shrineStar: 1 }, 'Units heal 2 extra in your borders; +1★ per city with a Shrine.']],
    longwei: [['alchemy', 'Rocket Arrows', { grant: [['archer', 'splash']] }, 'Archers splash damage onto neighbours.'], ['husbandry', 'Celestial Qilin', { cls: { mounted: { def: 1 } }, grant: [['mounted', 'regen']] }, 'Mounted units +1 defence and regenerate.']],
    xochital: [['tactics', 'Eagle Warriors', { cls: { sig: { mv: 1 } }, grant: [['sig', 'dash']] }, 'Signature units +1 move and can attack after moving.'], ['farming', 'Floating Gardens', { cityPop: 2, cityStar: 1 }, 'Every city gains 2 population now; +1★ per city (up to 4).']],
    tuathan: [['archery', 'Moon Arrows', { cls: { archer: { atk: 0.5 } }, grant: [['archer', 'sneak']] }, 'Archers +0.5 attack and ignore zones of control.'], ['husbandry', 'Stag Lords', { cls: { mounted: { mv: 1, hp: 2 } } }, 'Mounted units +1 move and +2 health.']],
    garudan: [['archery', 'Sky Hunters', { grant: [['ranged', 'skyshot']], cls: { ranged: { atk: 0.25 } } }, 'Ranged units +0.25 attack and deal double damage to flyers.'], ['tracking', 'Wind Scouts', { vision: 1, cls: { scout: { mv: 1 } } }, 'All units +1 vision; Scouts +1 move.']],
    atlantar: [['shipwright', 'Coral Hulls', { boatDef: 1, boatHp: 4 }, 'Boats +1 defence and +4 health.'], ['aquaculture', 'Tide Guard', { grant: [['melee', 'tidal']] }, 'Melee units +1 attack and +1 move in water.']],
    titanforge: [['smithing', 'Titan Forges', { cls: { swordsman: { hp: 4 }, sig: { hp: 3 } } }, 'Swordsmen +4 health; signature units +3.'], ['engineering', 'Bronze Giants', { cls: { all: { def: 0.25 } } }, 'All units +0.25 defence.']],
    kitsuneya: [['mysticism', 'Fox Fire', { cls: { ranged: { atk: 0.5 } } }, 'Ranged units +0.5 attack.'], ['tracking', 'Illusions', { grant: [['sig', 'stealth'], ['assassin', 'escape']] }, 'Signature units stay hidden; Assassins can move after attacking.']],
    necrovar: [['mysticism', 'Bone Legions', { cls: { warrior: { hp: 3 } }, cheap: { warrior: 1 } }, 'Skeletons +3 health and cost 1 less.'], ['theology', 'Death Knights', { cls: { knight: { hp: 4 } }, grant: [['knight', 'lifesteal']] }, 'Knights +4 health and heal from the damage they deal.']],
    infernus: [['archery', 'Hellfire', { grant: [['archer', 'splash']] }, 'Archers splash damage onto neighbours.'], ['husbandry', 'Hound Packs', { cls: { mounted: { atk: 0.5 } }, cheap: { mounted: 1 } }, 'Mounted units +0.5 attack and cost 1 less.']],
    vorgoth: [['bronzework', 'Grunt Hordes', { cheap: { warrior: 1, spearman: 1 } }, 'Warriors and Spearmen cost 1 less.'], ['siegecraft', 'Ram Engines', { cls: { catapult: { hp: 4 } }, grant: [['catapult', 'siege']] }, 'Catapults +4 health and deal double damage to cities.']],
    sanguine: [['tracking', 'Blood Moon', { cls: { all: { atk: 0.25 } }, killStar: 1 }, 'All units +0.25 attack; +1★ per kill.'], ['espionage', 'Dark Charm', { grant: [['assassin', 'convert']] }, 'Assassins turn their victims to your side.']],
    blightspawn: [['milling', 'Rat Warrens', { cheap: { warrior: 1 }, cityPop: 1 }, 'Every city gains 1 population now; Plague Rats cost 1 less.'], ['alchemy', 'Plague Bombs', { grant: [['sapper', 'poison'], ['catapult', 'poison']] }, 'Sappers and Catapults poison what they hit.']],
    hexmire: [['mysticism', 'Hexes', { grant: [['sig', 'poison']], cls: { sig: { atk: 0.5 } } }, 'Signature units +0.5 attack and poison their targets.'], ['tracking', 'Toad Familiars', { vision: 1, waterDef: 0.5, heal: 1 }, 'All units +1 vision, +0.5 defence in water, heal 1 extra.']],
    gloomreach: [['archery', 'Venom Webs', { grant: [['archer', 'poison']] }, 'Web Spinners poison their targets.'], ['espionage', 'Lightless Paths', { grant: [['all', 'sneak']] }, 'All units ignore enemy zones of control.']],
    dreadforge: [['steelworking', 'Iron Legions', { cls: { melee: { def: 0.5 } } }, 'Melee units +0.5 defence.'], ['alchemy', 'Powder Shells', { cls: { catapult: { atk: 1 }, ballista: { atk: 1 } } }, 'Catapults and Ballistae +1 attack.']],
    abyssal: [['aquaculture', 'Drowned Crews', { grant: [['melee', 'tidal']] }, 'Melee units +1 attack and +1 move in water.'], ['navigation', 'Abyssal Raids', { killStar: 1, boatAtk: 0.5 }, '+1★ per kill; boats +0.5 attack.']],
    voidborn: [['mysticism', 'Rift Walk', { grant: [['sig', 'sneak'], ['mystic', 'escape']] }, 'Signature units ignore zones of control; Mystics can move after acting.'], ['theology', 'Null Shields', { cls: { all: { hp: 2 } } }, 'All units +2 health.']],
    sylvanari: [['tracking', 'Swift Rangers', { cls: { archer: { mv: 1 } } }, 'Archers +1 move.'], ['husbandry', 'Silver Steeds', { cls: { mounted: { def: 0.5, hp: 2 } }, grant: [['mounted', 'sneak']] }, 'Mounted units +0.5 defence, +2 health and ignore zones of control.']],
    durgrim: [['smithing', 'Mithral Mail', { cls: { melee: { hp: 3 } } }, 'Melee units +3 health.'], ['siegecraft', 'Cannon Foundries', { cls: { sig: { atk: 1 } }, cheap: { catapult: 2 } }, 'Signature units +1 attack; Catapults cost 2 less.']],
    faelight: [['mysticism', 'Pixie Dust', { grant: [['flyer', 'stealth']] }, 'Flyers stay hidden unless an enemy is adjacent.'], ['festivals', 'Moon Revels', { lvlStar: 1, cityPop: 1 }, 'Every city gains 1 population now; +1★ per city of level 4+.']],
    drakmoor: [['husbandry', 'Drake Hatcheries', { cheap: { warbeast: 2, mounted: 1 } }, 'War Beasts cost 2 less; mounted units 1 less.'], ['aeronautics', 'Wyvern Aces', { cls: { flyer: { atk: 0.5, mv: 1 } } }, 'Flyers +0.5 attack and +1 move.']],
    cogsprocket: [['engineering', 'Steam Boilers', { cls: { machine: { mv: 1 } } }, 'Machines +1 move.'], ['aeronautics', 'Gyro Squadrons', { cls: { glider: { atk: 1, hp: 3 } }, cheap: { glider: 1 } }, 'Gliders +1 attack, +3 health and cost 1 less.']],
    merrowyn: [['aquaculture', 'Coral Song', { heal: 2, waterDef: 0.5 }, 'Units heal 2 extra in your borders; +0.5 defence in water.'], ['navigation', 'Dolphin Pods', { grant: [['mounted', 'tidal']] }, 'Mounted units +1 attack and +1 move in water.']],
    rimehold: [['tracking', 'Frostbite', { grant: [['warrior', 'freeze']] }, 'Frost Raiders freeze their targets.'], ['husbandry', 'Bear Cavalry', { cls: { mounted: { hp: 4, atk: 0.5 } } }, 'Mounted units +4 health and +0.5 attack.']],
    oakenkin: [['forestry', 'Ironbark', { cls: { all: { def: 0.25 } }, forestDef: 0.5 }, 'All units +0.25 defence, +0.5 more in forests.'], ['carpentry', 'Sap Healing', { grant: [['defender', 'regen'], ['sig', 'regen']] }, 'Defenders and signature units regenerate.']],
    prismari: [['mining', 'Shard Lances', { grant: [['spearman', 'pierce']], cls: { spearman: { atk: 0.5 } } }, 'Spearmen +0.5 attack and ignore defence bonuses.'], ['mysticism', 'Refraction', { grant: [['sig', 'splash']] }, 'Signature units splash damage onto neighbours.']],
    burrowmere: [['farming', 'Burrow Pantries', { cityPop: 1, heal: 1 }, 'Every city gains 1 population now; units heal 1 extra.'], ['tracking', 'Pebble Slings', { cls: { ranged: { atk: 0.5 } }, grant: [['ranged', 'sneak']] }, 'Ranged units +0.5 attack and ignore zones of control.']],
  };
  SL.EXCLUSIVE2 = EX2; SL.EXCLUSIVE = EX;
  // drastic differences: some techs are simply not open to some factions
  function locksFor(f) {
    const L = new Set();
    if (f.ai.naval <= 0.2) { L.add('broadsides'); L.add('tidemastery'); }
    if (f.ai.naval >= 0.9) { L.add('husbandry'); L.add('conquest'); }
    if (f.cat === 'evil') { L.add('herbalism'); L.add('festivals'); }
    if (f.cat === 'myth') L.add('mechanics');
    if (['mountaineer', 'fortress'].includes(f.trait)) L.add('conquest');
    if (['zealots', 'sanctified'].includes(f.trait)) L.add('espionage');
    if (['regrowth', 'forestwalk'].includes(f.trait)) L.add('alchemy');
    return L;
  }
  const TREES = {};
  SL.buildTrees = function () {
    for (const f of SL.FACTION_LIST) {
      const ex = EX[f.id];
      const favs = new Set([SL.TECHS[f.tech] ? SL.TECHS[f.tech].branch : 1, TRAIT_BRANCH[f.trait] != null ? TRAIT_BRANCH[f.trait] : 1]);
      if (f.ai.naval >= 0.7) favs.add(4);
      let weak = f.ai.naval < 0.3 ? 4 : (!favs.has(1) && f.ai.agg >= 0.7 ? 1 : 0);
      if (favs.has(weak)) weak = [0, 1, 2, 3, 4].find(b => !favs.has(b));
      const T = { fid: f.id, fav: favs, weak, names: {}, descs: {}, hidden: new Set(), locked: locksFor(f), cost: {}, exclusive: null, branchNames: (BRANCH_NAMES[f.cat] || BRANCH_NAMES.tribe).slice() };
      const ren = RENAME[f.cat] || {};
      for (const id in SL.TECHS) {
        const t = SL.TECHS[id]; if (t.faction) continue;
        T.names[id] = ren[id] || t.name;
        T.cost[id] = favs.has(t.branch) ? 0.8 : t.branch === weak ? 1.25 : 1;
      }
      // the favoured branch carries the faction's own name for it
      const fb = SL.TECHS[f.tech] ? SL.TECHS[f.tech].branch : null;
      if (fb != null && KIT[f.id]) T.branchNames[fb] = KIT[f.id][0] + ' ' + T.branchNames[fb];
      if (ex) {
        const [rep, name, eff] = ex, base = SL.TECHS[rep], E = EFFECT[eff];
        const id = f.id + '_tech';
        const fx = Object.assign({}, E[0], E[2] || {});
        SL.TECHS[id] = { name, tier: base.tier, branch: base.branch, req: base.req, desc: (base.desc ? base.desc + ' ' : '') + '✦ ' + E[1], fx: Object.assign({}, base.fx || {}, fx), faction: f.id, replaces: rep };
        T.names[id] = name; T.cost[id] = T.cost[rep] || 1;
        T.hidden.add(rep); T.locked.delete(rep);
        T.exclusive = id;
      }
      // the two extra exclusives hang off a generic tech (or the faction's own if that one was replaced)
      T.exclusives = T.exclusive ? [T.exclusive] : [];
      (EX2[f.id] || []).forEach(([after, name, fx, desc], k) => {
        let req = after;
        if (T.hidden.has(req)) req = T.exclusive;
        while (req && T.locked.has(req)) req = SL.TECHS[req].req; // never hang off a locked path
        const R = SL.TECHS[req] || SL.TECHS[f.tech];
        const id = f.id + '_x' + (k + 1);
        SL.TECHS[id] = { name, tier: Math.min(5, R.tier + 1), branch: R.branch, req: req || f.tech, desc: '✦ ' + desc, fx, faction: f.id };
        T.names[id] = name; T.cost[id] = T.cost[req] || 1;
        T.exclusives.push(id);
      });
      TREES[f.id] = T;
    }
  };
  SL.buildTrees();
  SL.treeFor = fid => TREES[fid] || null;
  // the techs one faction can ever see, per branch and tier
  SL.techsFor = function (fid) {
    const T = TREES[fid];
    return Object.keys(SL.TECHS).filter(id => { const t = SL.TECHS[id]; if (t.faction && t.faction !== fid) return false; return !(T && T.hidden.has(id)); });
  };
  SL.techDesc = (fid, id) => { const T = TREES[fid]; return (T && T.descs && T.descs[id]) || (SL.TECHS[id] && SL.TECHS[id].desc) || ''; }; // an Other-Verse faction words some research its own way (js/data/verse/fleets.js)
  SL.techName = (fid, id) => { const T = TREES[fid]; return (T && T.names[id]) || (SL.TECHS[id] && SL.TECHS[id].name) || id; };
})(globalThis.SL = globalThis.SL || {});
