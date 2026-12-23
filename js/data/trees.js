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
  SL.techName = (fid, id) => { const T = TREES[fid]; return (T && T.names[id]) || (SL.TECHS[id] && SL.TECHS[id].name) || id; };
})(globalThis.SL = globalThis.SL || {});
