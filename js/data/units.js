/* Units, boats, abilities, promotions, buildings, city upgrades. */
(function (SL) {
  'use strict';
  // v = point value used to price unique units consistently
  SL.ABILITIES = {
    dash:      { name: 'Dash', v: 0.5, desc: 'Can attack after moving.' },
    escape:    { name: 'Escape', v: 1.0, desc: 'Can move after attacking.' },
    persist:   { name: 'Persist', v: 1.5, desc: 'Can attack again after a kill.' },
    fortify:   { name: 'Fortify', v: 0.3, desc: 'Defence bonus inside cities.' },
    scout:     { name: 'Scout', v: 0.5, desc: 'Sees 2 tiles away.' },
    sneak:     { name: 'Sneak', v: 0.8, desc: 'Ignores enemy zones of control.' },
    creep:     { name: 'Creep', v: 0.8, desc: 'Ignores terrain movement costs.' },
    fly:       { name: 'Fly', v: 2.5, desc: 'Flies over any terrain, including water.' },
    heal:      { name: 'Heal', v: 1.0, desc: 'Action: heal adjacent allies by 4.' },
    convert:   { name: 'Convert', v: 3.0, desc: 'Attacks convert the enemy to your side.' },
    stiff:     { name: 'Stiff', v: -0.5, desc: 'Never retaliates.' },
    splash:    { name: 'Splash', v: 2.0, desc: 'Hits enemies next to the target for half damage.' },
    poison:    { name: 'Poison', v: 1.0, desc: 'Target loses 30% defence and cannot heal for 2 turns.' },
    freeze:    { name: 'Freeze', v: 1.5, desc: 'Target cannot move or attack next turn.' },
    lifesteal: { name: 'Lifesteal', v: 1.0, desc: 'Heals half the damage it deals.' },
    pierce:    { name: 'Pierce', v: 1.0, desc: 'Ignores terrain, fortify and wall bonuses.' },
    swim:      { name: 'Swim', v: 0.8, desc: 'Walks into shallow water without a boat.' },
    trample:   { name: 'Trample', v: 1.5, desc: 'After moving, deals 2 damage to adjacent enemies.' },
    explode:   { name: 'Explode', v: 0.8, desc: 'Action: deal 4 damage around itself, then perish.' },
    rally:     { name: 'Rally', v: 1.2, desc: 'Adjacent allies attack +0.5.' },
    guard:     { name: 'Guard', v: 1.0, desc: 'Adjacent allies defend +0.5.' },
    regen:     { name: 'Regen', v: 0.8, desc: 'Heals 2 every turn, even after acting.' },
    stealth:   { name: 'Stealth', v: 1.0, desc: 'Hidden from enemies unless adjacent.' },
    charge:    { name: 'Charge', v: 0.8, desc: '+1 attack when attacking after moving.' },
    siege:     { name: 'Siege', v: 0.8, desc: 'Double damage to units in cities.' },
    zealous:   { name: 'Zealous', v: 0.5, desc: 'Heals 4 on kill.' },
    berserk:   { name: 'Berserk', v: 0.6, desc: '+50% attack when below half health.' },
    tidal:     { name: 'Tidal', v: 0.5, desc: '+1 attack and +1 move while in water.' },
    pounce:    { name: 'Pounce', v: 1.2, desc: 'No retaliation when attacking after moving.' },
    carry:     { name: 'Carry', v: 0, desc: 'Carries a land unit.' },
    brace:     { name: 'Brace', v: 0.6, desc: 'Defence x1.5 against mounted attackers.' },
    skyshot:   { name: 'Skyshot', v: 0.5, desc: 'Double damage against flying units.' },
    // ---- abilities of the champions and the faction building units ----
    burn:      { name: 'Ignite', v: 1.0, desc: 'Sets the target alight: it loses 2 health at the start of each of its next 2 turns (never below 1).' },
    shove:     { name: 'Shove', v: 0.8, desc: 'Knocks a target that survives one tile back, if the tile behind it is free.' },
    hook:      { name: 'Hook', v: 0.8, desc: 'Drags a target that survives one tile closer, if that tile is free.' },
    pin:       { name: 'Pin', v: 0.8, desc: 'The target cannot move on its next turn (it can still attack).' },
    terror:    { name: 'Terror', v: 0.8, desc: 'The target attacks at 70% strength on its next turn.' },
    tribute:   { name: 'Tribute', v: 1.0, desc: '+1 star per turn while it stands inside your borders.' },
    drain:     { name: 'Drain', v: 0.6, desc: 'Every hit steals 1 star from the target\'s owner.' },
    plunder:   { name: 'Plunder', v: 0.6, desc: '+3 stars for every kill.' },
    ambush:    { name: 'Ambush', v: 0.6, desc: '+1 attack when it attacks from a forest.' },
    swarm:     { name: 'Swarm', v: 0.8, desc: '+0.5 attack for every other ally next to its target (up to +1.5).' },
    duelist:   { name: 'Duelist', v: 0.6, desc: '+1 defence while no ally stands next to it.' },
    unyielding:{ name: 'Unyielding', v: 1.2, desc: 'Never takes more than 5 damage from a single hit.' },
    martyr:    { name: 'Martyr', v: 0.6, desc: 'When it falls, every enemy next to it takes 3 damage.' },
    rebirth:   { name: 'Rebirth', v: 2.0, desc: 'The first time it falls, it rises again at full health in one of your cities.' },
    raise:     { name: 'Raise Dead', v: 1.5, desc: 'Each of its kills rises as a Thrall on your side (once per turn).' },
    command:   { name: 'Command', v: 1.5, desc: 'Allies within 2 tiles attack +0.5.' },
    mend:      { name: 'Mend', v: 1.0, desc: 'At the start of your turn, allies next to it heal 2.' },
    inspire:   { name: 'Inspire', v: 0.8, desc: 'When it kills, allies next to it heal 3.' },
    farsight:  { name: 'Farsight', v: 0.4, desc: 'Sees 2 tiles further.' },
    builder:   { name: 'Builder', v: 0.5, desc: 'Action: lays roads on its tile and the tiles around it inside your borders, for free.' },
    hero:      { name: 'Heroic', v: 0, desc: 'A faction leader: cannot be converted, frozen or pinned. Only one in the field at a time.' },
  };

  // look: renderer hints. body: humanoid|beast|golem|spirit|serpent|dragon|treant|construct|machine|giant
  SL.UNITS = {
    warrior:   { name: 'Warrior', hp: 10, atk: 2, def: 2, mv: 1, rng: 1, cost: 2, tech: null, ab: ['dash', 'fortify'], look: { weapon: 'club' } },
    archer:    { name: 'Archer', hp: 10, atk: 2, def: 1, mv: 1, rng: 2, cost: 3, tech: 'archery', ab: ['dash', 'fortify'], look: { weapon: 'bow' } },
    rider:     { name: 'Rider', hp: 10, atk: 2, def: 1, mv: 2, rng: 1, cost: 3, tech: 'riding', ab: ['dash', 'escape', 'fortify'], look: { weapon: 'spear', mount: 'horse' } },
    scout:     { name: 'Scout', hp: 8, atk: 1, def: 1, mv: 3, rng: 1, cost: 4, tech: 'cartography', ab: ['dash', 'scout', 'sneak'], look: { weapon: 'dagger', mount: 'horse', light: true } },
    defender:  { name: 'Defender', hp: 15, atk: 1, def: 3, mv: 1, rng: 1, cost: 3, tech: 'masonry', ab: ['fortify'], look: { weapon: 'spear', shield: true } },
    swordsman: { name: 'Swordsman', hp: 15, atk: 3, def: 3, mv: 1, rng: 1, cost: 5, tech: 'smithing', ab: ['dash'], look: { weapon: 'sword', armor: true } },
    catapult:  { name: 'Catapult', hp: 10, atk: 4, def: 0, mv: 1, rng: 3, cost: 8, tech: 'engineering', ab: [], look: { body: 'machine', weapon: 'catapult' } },
    knight:    { name: 'Knight', hp: 10, atk: 3.5, def: 1, mv: 3, rng: 1, cost: 8, tech: 'chivalry', ab: ['dash', 'persist', 'fortify'], look: { weapon: 'lance', mount: 'horse', armor: true } },
    mystic:    { name: 'Mystic', hp: 8, atk: 0, def: 1, mv: 1, rng: 1, cost: 5, tech: 'mysticism', ab: ['heal', 'convert', 'stiff'], look: { weapon: 'staff', robe: true } },
    // ---- newer classes ----
    spearman:  { name: 'Spearman', hp: 10, atk: 2, def: 2, mv: 1, rng: 1, cost: 3, tech: 'bronzework', ab: ['brace', 'fortify'], look: { weapon: 'spear', shield: true } },
    skirmisher:{ name: 'Skirmisher', hp: 8, atk: 1.5, def: 1, mv: 1, rng: 2, cost: 3, tech: 'tracking', ab: ['dash', 'escape'], look: { weapon: 'javelin', light: true } },
    herald:    { name: 'Herald', hp: 10, atk: 1, def: 1.5, mv: 1, rng: 1, cost: 5, tech: 'leadership', ab: ['rally', 'guard', 'fortify'], look: { weapon: 'horn', banner: true } },
    berserker: { name: 'Berserker', hp: 12, atk: 3, def: 1, mv: 1, rng: 1, cost: 5, tech: 'warcraft', ab: ['dash', 'berserk', 'zealous'], look: { weapon: 'axe', pelt: true } },
    crossbowman:{ name: 'Crossbowman', hp: 10, atk: 3, def: 1, mv: 1, rng: 2, cost: 6, tech: 'mechanics', ab: ['pierce', 'fortify'], look: { weapon: 'crossbow', armor: true } },
    ballista:  { name: 'Ballista', hp: 8, atk: 3, def: 0.5, mv: 1, rng: 3, cost: 6, tech: 'siegecraft', ab: ['skyshot', 'pierce'], look: { body: 'machine', weapon: 'ballista' } },
    warbeast:  { name: 'War Beast', hp: 18, atk: 3, def: 2, mv: 1, rng: 1, cost: 9, tech: 'husbandry', ab: ['trample', 'charge'], look: { body: 'beast', kind: 'elephant', big: true } },
    assassin:  { name: 'Assassin', hp: 8, atk: 3, def: 1, mv: 2, rng: 1, cost: 7, tech: 'espionage', ab: ['stealth', 'sneak', 'dash'], look: { weapon: 'dagger', hooded: true } },
    sapper:    { name: 'Sapper', hp: 8, atk: 1, def: 1, mv: 1, rng: 1, cost: 4, tech: 'alchemy', ab: ['explode', 'siege', 'dash'], look: { weapon: 'bomb' } },
    glider:    { name: 'Glider', hp: 6, atk: 1.5, def: 0.5, mv: 3, rng: 1, cost: 6, tech: 'aeronautics', ab: ['fly', 'scout', 'dash', 'escape'], look: { body: 'construct', kind: 'gyro', small: true } },
    colossus:  { name: 'Colossus', hp: 40, atk: 5, def: 4, mv: 1, rng: 1, cost: 0, tech: null, super: true, ab: [], look: { body: 'giant', weapon: 'club' } },
    thrall:    { name: 'Thrall', hp: 6, atk: 1.5, def: 1, mv: 1, rng: 1, cost: 0, tech: null, summon: true, ab: ['dash'], look: { body: 'spirit', weapon: 'club' } },
  };
  SL.BASE_TRAINABLE = ['warrior', 'archer', 'rider', 'spearman', 'skirmisher', 'scout', 'defender', 'swordsman', 'berserker', 'catapult', 'knight', 'mystic', 'herald', 'warbeast', 'crossbowman', 'ballista', 'sapper', 'assassin', 'glider'];
  // classes that fight on the back of a beast
  SL.MOUNTED = new Set(['rider', 'scout', 'knight']);

  SL.BOATS = {
    skiff:   { name: 'Skiff', atk: 1, def: 1, mv: 2, rng: 1, cost: 0, tech: 'fishing', ab: ['carry'], hpBonus: 0 },
    corsair: { name: 'Corsair', atk: 2, def: 1, mv: 3, rng: 2, cost: 5, tech: 'sailing', ab: ['dash', 'carry'], hpBonus: 0 },
    ironclad:{ name: 'Ironclad', atk: 4, def: 3, mv: 2, rng: 2, cost: 10, tech: 'navigation', ab: ['dash', 'carry'], hpBonus: 5 },
    mortar:  { name: 'Mortar Barge', atk: 3, def: 0, mv: 2, rng: 3, cost: 10, tech: 'navigation', ab: ['splash', 'carry'], hpBonus: 0 },
  };

  // Promotions: chosen at 3/6/10 kills (or via Drill)
  SL.PROMO_XP = [3, 6, 10];
  SL.PROMOTIONS = {
    veteran: { name: 'Veteran', desc: '+5 max health and full heal.' },
    brutal:  { name: 'Brutal', desc: '+0.5 attack.' },
    bulwark: { name: 'Bulwark', desc: '+0.5 defence.' },
    swift:   { name: 'Swift', desc: '+1 movement.' },
    keen:    { name: 'Keen', desc: '+1 vision and gains Dash/Pierce.' },
    medic:   { name: 'Field Medic', desc: 'Gains Heal and Regen.' },
  };

  // Tile buildings
  SL.BUILDINGS = {
    farm:    { name: 'Farm', tech: 'farming', cost: 5, on: 'crop', pop: 2 },
    mine:    { name: 'Mine', tech: 'mining', cost: 5, on: 'ore', pop: 2 },
    hut:     { name: 'Lumber Hut', tech: 'forestry', cost: 3, on: 'forest', pop: 1 },
    port:    { name: 'Port', tech: 'fishing', cost: 7, on: 'coast', pop: 1 },
    shrine:  { name: 'Shrine', tech: 'rites', cost: 10, on: 'any', pop: 1, score: 100 },
    mill:    { name: 'Mill', tech: 'milling', cost: 5, on: 'field', near: 'farm', per: 1 },
    sawmill: { name: 'Sawmill', tech: 'carpentry', cost: 5, on: 'field', near: 'hut', per: 1 },
    forge:   { name: 'Smelter', tech: 'smithing', cost: 5, on: 'field', near: 'mine', per: 2 },
    market:  { name: 'Market', tech: 'barter', cost: 6, on: 'field', stars: true },
    customs: { name: 'Customs House', tech: 'harbors', cost: 6, on: 'field', stars: true },
  };
  // Tile resource actions
  SL.HARVEST = {
    fruit:     { name: 'Harvest Fruit', tech: 'gathering', cost: 2, pop: 1 },
    game:      { name: 'Hunt Game', tech: 'hunting', cost: 2, pop: 1 },
    fish:      { name: 'Catch Fish', tech: 'fishing', cost: 2, pop: 1 },
    leviathan: { name: 'Hunt Leviathan', tech: 'aquaculture', cost: 5, pop: 0, stars: 10 },
  };

  // City level rewards (choose one). Expanded with a third choice per level.
  SL.LEVEL_REWARDS = {
    2: ['workshop', 'explorer', 'granary'],
    3: ['walls', 'treasury', 'watchtower'],
    4: ['growth', 'borders', 'academy'],
    5: ['park', 'super', 'citadel'],
  };
  SL.REWARDS = {
    workshop:   { name: 'Workshop', desc: '+1 star per turn.' },
    explorer:   { name: 'Explorer', desc: 'Reveal a large area of the map.' },
    granary:    { name: 'Granary', desc: '+1 population now and +1 next level.' },
    walls:      { name: 'City Walls', desc: 'Defence bonus x3 for units in the city.' },
    treasury:   { name: 'Treasury', desc: '+5 stars right now.' },
    watchtower: { name: 'Watchtower', desc: 'City sees 3 tiles; +1 star per turn.' },
    growth:     { name: 'Population Growth', desc: '+3 population.' },
    borders:    { name: 'Border Growth', desc: 'City territory radius 2.' },
    academy:    { name: 'Academy', desc: 'All techs cost 1 less (stacks).' },
    park:       { name: 'Park', desc: '+1 star per turn and +250 score.' },
    super:      { name: 'Super Unit', desc: 'Summon your faction\'s super unit.' },
    citadel:    { name: 'Citadel', desc: 'Walls and +2 stars per turn.' },
    // specialisations: one per city, chosen once it reaches level 3
    market:     { name: 'Market Town', icon: '💰', spec: true, desc: '+1 star per turn, and its trade route pays double.' },
    fortress:   { name: 'Fortress', icon: '🏰', spec: true, desc: '+1 star per turn, city walls, and units inside defend +1 and heal 2 extra a turn.' },
    temple:     { name: 'Temple City', icon: '🛕', spec: true, desc: '+1 star per turn, +2 population now, and units within 1 tile heal 2 extra a turn.' },
    harbour:    { name: 'Harbour', icon: '⚓', spec: true, desc: 'Coastal cities only. +1 star per turn, plus 1 per port in its land (up to 2 more).' },
  };
  SL.LEVEL_REWARDS.S = ['market', 'fortress', 'temple', 'harbour'];
  SL.SPECS = SL.LEVEL_REWARDS.S;
  // Purchasable city upgrades (one each per city)
  SL.CITY_UPGRADES = {
    barracks: { name: 'Barracks', tech: 'tactics', cost: 8, desc: 'Units trained here start with 2 experience.' },
    bastion:  { name: 'Bastion', tech: 'masonry', cost: 10, desc: 'Builds city walls.' },
    shipyard: { name: 'Shipyard', tech: 'sailing', cost: 6, desc: 'Boat upgrades from adjacent ports cost 2 less.' },
    sanctum:  { name: 'Sanctum', tech: 'mysticism', cost: 6, desc: 'Units in and around the city heal +2 extra.' },
  };

  // Production buildings: built inside a city, each trains its unit class there. Levies (the
  // warrior class) train anywhere. The tech that unlocks a class also unlocks its building.
  // Signature units train in their class's building when the same tech unlocks both, otherwise in a
  // hall of their own; each faction's building unit trains in that faction's own building
  // (both are added in js/data/heroes.js).
  SL.CITY_BUILDINGS = {
    range:      { name: 'Archery Range', icon: '🏹', tech: 'archery', cost: 3, cls: 'archer', look: 'range' },
    stables:    { name: 'Stables', icon: '🐎', tech: 'riding', cost: 3, cls: 'rider', look: 'stable' },
    armoury:    { name: 'Armoury', icon: '🔱', tech: 'bronzework', cost: 3, cls: 'spearman', look: 'armoury' },
    huntlodge:  { name: 'Hunters\' Lodge', icon: '🎯', tech: 'tracking', cost: 3, cls: 'skirmisher', look: 'lodge' },
    guardhouse: { name: 'Guardhouse', icon: '🛡', tech: 'masonry', cost: 3, cls: 'defender', look: 'tower' },
    smithy:     { name: 'Forge', icon: '⚒', tech: 'smithing', cost: 4, cls: 'swordsman', look: 'forge' },
    scoutlodge: { name: 'Scout Lodge', icon: '🧭', tech: 'cartography', cost: 4, cls: 'scout', look: 'lodge' },
    temple:     { name: 'Temple', icon: '🕯', tech: 'mysticism', cost: 4, cls: 'mystic', look: 'temple' },
    pit:        { name: 'Fighting Pit', icon: '🪓', tech: 'warcraft', cost: 4, cls: 'berserker', look: 'pit' },
    siegeworks: { name: 'Siege Workshop', icon: '🪨', tech: 'engineering', cost: 5, cls: 'catapult', look: 'workshop' },
    tiltyard:   { name: 'Knights\' Hall', icon: '🏇', tech: 'chivalry', cost: 5, cls: 'knight', look: 'hall' },
    pens:       { name: 'Beast Pens', icon: '🐘', tech: 'husbandry', cost: 5, cls: 'warbeast', look: 'pens' },
    warhall:    { name: 'War Hall', icon: '📯', tech: 'leadership', cost: 5, cls: 'herald', look: 'hall' },
    engineyard: { name: 'Engine Yard', icon: '🎯', tech: 'siegecraft', cost: 5, cls: 'ballista', look: 'workshop' },
    arsenal:    { name: 'Arsenal', icon: '🏰', tech: 'mechanics', cost: 5, cls: 'crossbowman', look: 'forge' },
    hideout:    { name: 'Hideout', icon: '🗡', tech: 'espionage', cost: 5, cls: 'assassin', look: 'hideout' },
    powderworks:{ name: 'Powder Works', icon: '💣', tech: 'alchemy', cost: 5, cls: 'sapper', look: 'workshop' },
    aerie:      { name: 'Aerie', icon: '🪽', tech: 'aeronautics', cost: 5, cls: 'glider', look: 'aerie' },
  };
  SL.LEVY = new Set(['warrior']); // low-quality troops every city can raise without a building

  // Price a unique unit relative to its base template
  const STATV = { hp: 0.2, atk: 1.6, def: 1.0, mv: 1.5, rng: 2.0 };
  SL.priceUnit = function (base, def) {
    let delta = 0;
    // trading mobility/range away for brawn is only partly refunded: the duel audit
    // (tools/duel.js) showed such units out-fight their price otherwise
    for (const k in STATV) { const d = ((def[k] ?? base[k]) - base[k]) * STATV[k]; delta += d < 0 && (k === 'mv' || k === 'rng') ? d * 0.5 : d; }
    const bAb = new Set(base.ab), dAb = new Set(def.ab);
    for (const a of dAb) if (!bAb.has(a)) delta += SL.ABILITIES[a].v;
    for (const a of bAb) if (!dAb.has(a)) delta -= SL.ABILITIES[a].v * 0.6;
    return Math.max(1, Math.round(base.cost + delta));
  };
})(globalThis.SL = globalThis.SL || {});
