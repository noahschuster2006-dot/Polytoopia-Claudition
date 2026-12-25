/* Other-Verse designs: the Marvel world (see js/data/otherverse.js, applyDesign; the format is described in verse/starwars.js). */
(function (SL) {
  'use strict';
  const VD = SL.VERSE_DESIGN = SL.VERSE_DESIGN || {};
  const VP = SL.VERSE_PROJ = SL.VERSE_PROJ || {};
  Object.assign(VP, { boulder: 'rock', batons: 'zap', icelance: 'javelin', axe: 'axe', jericho: 'shell', repulsorcannon: 'laser', sanctuarygun: 'laser', orbitalcannon: 'laser', darkaster: 'laser', asgskiff: 'laser', bifrost: 'magic', hadroncannon: 'laser', ravcannon: 'laser', eclector: 'laser', doomcannon: 'shell', tesla: 'zap', hydratank: 'laser', valkyrie: 'bombshell' }); // ranged vehicles and throwers by model or weapon
  for (const k of ['icer', 'mvrifle', 'chitgun', 'kreegun', 'hydragun', 'quadblaster', 'bigrifle', 'hadron']) VP[k] = 'laser';
  Object.assign(VP, { repulsor: 'zap', optic: 'laser', cards: 'magic', fireworks: 'magic', lightning: 'zap', plasma: 'fire', compound: 'arrow', yaka: 'arrow', sparks: 'magic', mjolnir: 'zap', tkorb: 'magic', doombolt: 'zap', icefist: 'magic', casket: 'magic', infinity: 'zap', universal: 'zap' });
  const lk = (head, torso, weapon, o) => Object.assign({ head, torso, weapon, noBelt: 1, noSash: 1, legs: 'plain', back: 'none' }, o || null); // no class gear: the design is the whole look
  const model = (kind, o) => Object.assign({ body: 'vmodel', kind }, o || null);
  const C = (leg, arm, hand, boot) => ({ legC: leg, armC: arm || leg, handC: hand || 'k', bootC: boot || '#1a1a1e' });
  const ROBE = c => ({ robe: true, pc: c, noCape: 1 });

  // ===================== THE AVENGERS / THE X-MEN =====================
  const SHIELD = C('#1e2026', '#1e2026', '#141418', '#111214');
  const IRON = (a, b) => Object.assign(C(a, a, b, b), { bootH: 3 });
  const XS = C('#1a2a6a', '#1a2a6a', '#e8c020', '#e8c020');
  VD.avengers = {
    base: {
      A: { look: lk('mv_agent', 'mv_shield', 'icer', SHIELD), d: 'Agents of S.H.I.E.L.D. in tactical black, the eagle on their shoulder. Quick to strike and quick to fall back.' },
      archer: { look: lk('mv_agent', 'mv_shield', 'mvrifle', SHIELD), ab: ['farsight'], d: 'A S.H.I.E.L.D. sniper covering the team from the rooftops.' },
      rider: { look: lk('mv_agent', 'mv_shield', 'icer', Object.assign({ mount: 'hoverbike' }, SHIELD)), d: 'A S.H.I.E.L.D. agent on a black hover-bike.' },
      spearman: { n: 'Dora Milaje', look: lk('mv_dora', 'mv_dora', 'vibspear', Object.assign({ skinCol: '#5a3a28' }, C('#a81a1a', '#5a3a28', '#5a3a28', '#8a1414'))), ab: ['guard'], d: 'The royal guard of Wakanda, vibranium spears levelled. Nobody gets past them.' },
      skirmisher: { n: 'Red Room Widow', look: lk('mv_widow', 'mv_widow', 'batons', C('#16171b', '#16171b', '#16171b')), ab: ['pin'], d: 'A Red Room operative whose electric batons leave targets unable to move.' },
      scout: { n: 'Quinjet Scout', look: model('quinjet'), ab: ['fly'], abx: ['dash'], d: 'The Avengers\' Quinjet, scouting ahead at speed.' },
      defender: { n: 'S.T.R.I.K.E. Riot Trooper', look: lk('mv_agent', 'mv_strike', 'icer', Object.assign({ partsN: 'sw_shield' }, SHIELD)), ab: ['guard'], d: 'S.H.I.E.L.D.\'s tactical response team behind riot shields.' },
      swordsman: { n: 'Black Panther', look: lk('mv_panther', 'mv_panther', 'claws', C('#16161a', '#16161a', '#2a2a34', '#16161a')), ab: ['duelist', 'pounce'], d: 'T\'Challa, King of Wakanda, in a vibranium suit that soaks up every blow, pouncing on his foes with silver claws. Wakanda forever!' },
      berserker: { look: lk('mv_hulk', 'mv_hulk', 'mvfist', Object.assign({ big: true, skinCol: '#5a9a3a' }, C('#5a3a8a', '#5a9a3a', '#5a9a3a', '#5a9a3a'))), d: 'A green giant fuelled by rage: the angrier it gets, the harder it hits.' },
      catapult: { n: 'Stark Missile Battery', look: model('jericho'), ab: ['splash'], d: 'A Stark Industries Jericho launcher: one missile, many warheads.' },
      knight: { look: lk('mv_ironpatriot', 'mv_ironpatriot', 'repulsor', IRON('#2a3a7a', '#b8bec6')), ab: ['fly'], d: 'War Machine\'s Iron Patriot armour, flying in with shoulder cannons.' },
      mystic: { n: 'Doctor Strange', look: lk('mv_strange', null, 'sparks', Object.assign({ partsB: 'mv_cloak_red', partsN: 'mv_eye_agamotto' }, ROBE('#1e2a5a'))), d: 'Stephen Strange, Sorcerer Supreme, in the Cloak of Levitation: he mends his allies with the mystic arts and bends enemy minds with the Eye of Agamotto.' },
      herald: { n: 'Nick Fury', look: lk('mv_fury', 'mv_furycoat', 'icer', Object.assign({ skinCol: '#5a3a28' }, C('#141416', '#141416', '#5a3a28'))), ab: ['command', 'farsight'], abx: ['rally'], d: 'Director of S.H.I.E.L.D.: one eye, and he sees everything.' },
      warbeast: { look: lk('mv_dora', 'mv_dora', 'vibspear', Object.assign({ mount: 'rhino', skinCol: '#5a3a28' }, C('#a81a1a', '#5a3a28', '#5a3a28'))), d: 'An armoured Wakandan war rhino with a Dora Milaje rider.' },
      crossbowman: { n: 'Hawkeye', look: lk('mv_hawkeye', 'mv_hawkeye', 'compound', Object.assign({ partsB: 'mv_quiver' }, C('#2a2232', 'k', 'k'))), d: 'Clint Barton never misses: trick arrows punch through any cover.' },
      ballista: { look: model('repulsorcannon'), d: 'A repulsor turret from Avengers Tower.' },
      sapper: { n: 'Ant-Man', look: lk('mv_antman', 'mv_antman', 'mvfist', Object.assign({ small: true }, C('#b8201a', '#b8201a', '#1a1a1e'))), ab: ['sneak'], d: 'Shrinks down, slips inside the walls and blows them apart from within.' },
      assassin: { n: 'Black Widow', look: lk('mv_widow', 'mv_widow', 'icer', C('#16171b', '#16171b', '#16171b')), d: 'Natasha Romanoff: never seen until it is too late.' },
      glider: { n: 'Falcon', look: lk('mv_falcon', 'mv_falcon', 'icer', Object.assign({ partsB: 'mv_wings_steel', skinCol: '#5a3a28' }, C('#3a3a42', '#3a3a42', '#3a3a42'))), d: 'Sam Wilson on his EXO-7 wings, with Redwing scouting ahead.' },
      B: { n: 'Iron Legion Drone', look: lk('mv_ironlegion', 'mv_ironlegion', 'repulsor', IRON('#9aa0a8', '#b8201a')), d: 'Tony Stark\'s remote-controlled Iron Legion.' },
      S: { look: lk('mv_hulk', 'mv_hulk', 'mvfist', Object.assign({ skinCol: '#5aa83a' }, C('#5a3a8a', '#5aa83a', '#5aa83a', '#5aa83a'))), d: 'HULK SMASH! Tramples everything near it, and gets stronger the more it is hurt.' },
      FB: { n: 'Iron Man', look: lk('mv_ironman', 'mv_ironman', 'repulsor', IRON('#b8201a', '#e8b830')), d: 'Tony Stark in the Mark armour: flight, repulsors and a missile salvo that hits a whole area.' },
      CH: { look: lk('mv_cap', 'mv_cap', 'shield_cap', Object.assign({ hero: true, noCape: 1 }, C('#2a4ab0', '#2a4ab0', '#6a4a2a', '#6a4a2a'))), d: 'Steve Rogers. "I can do this all day." His shield and his example hold the line.' },
    },
    variant: {
      A: { look: lk('mv_xsuit', 'mv_xsuit', 'mvfist', XS), d: 'A young mutant from the Xavier Institute in the blue-and-gold training suit, learning to fight as part of a team.' },
      archer: { n: 'Cyclops', look: lk('mv_cyclops', 'mv_xsuit', 'optic', XS), ab: ['pierce'], d: 'Scott Summers, field leader of the X-Men. His ruby visor holds back optic blasts that punch through anything in their path.' },
      rider: { look: model('blackbird'), ab: ['fly'], d: 'The X-Men\'s Blackbird jet, rising out of the hangar hidden beneath the mansion\'s basketball court.' },
      spearman: { n: 'Iceman', look: lk('mv_iceman', null, 'icelance', Object.assign({ skinCol: '#a8d8f0' }, C('#a8d8f0', '#a8d8f0', '#a8d8f0', '#a8d8f0'))), ab: ['freeze'], d: 'Bobby Drake, who turns to living ice, raising frozen walls and lances that freeze whatever they touch.' },
      skirmisher: { n: 'Jubilee', look: lk('mv_kitty', 'mv_xsuit', 'fireworks', XS), ab: ['burn'], d: 'Jubilation Lee, the mall rat of the X-Men, flinging bursts of fireworks that sting and burn.' },
      scout: { look: lk('mv_nightcrawler', 'mv_xsuit', 'bamf', Object.assign({ skinCol: '#2a3a8a', tail: true }, XS)), ab: ['fly', 'sneak'], d: 'Kurt Wagner, the blue, tailed teleporter. BAMF! He vanishes in a puff of brimstone and reappears behind enemy lines.' },
      defender: { n: 'Colossus', look: lk('mv_colossus', 'mv_colossus', 'mvfist', Object.assign({ big: true, skinCol: '#a8b0ba' }, C('#a8b0ba', '#a8b0ba', '#a8b0ba', '#c82020'))), ab: ['guard', 'unyielding'], d: 'Piotr Rasputin, the gentle Russian giant who turns his body to organic steel and stands like a wall.' },
      swordsman: { n: 'Psylocke', look: lk('mv_psylocke', 'mv_psylocke', 'psiblade', C('#2a3a8a', 'k', 'k')), ab: ['duelist'], abx: ['dash'], d: 'Betsy Braddock, a ninja telepath whose psychic katana cuts through minds rather than armour.' },
      berserker: { n: 'Wolverine', look: lk('mv_wolverine', 'mv_wolverine', 'claws', C('#1a2a6a', '#e8c020', '#1a2a6a', '#1a2a6a')), ab: ['regen'], d: 'Logan. Adamantium claws, a healing factor that closes every wound and a berserker rage. The best there is at what he does.' },
      catapult: { n: 'Havok', look: lk('mv_xsuit', 'mv_xsuit', 'plasma', XS), ab: ['splash'], d: 'Alex Summers, Cyclops\' brother, soaking up cosmic energy and letting it go in ringed plasma blasts that hit a whole area.' },
      knight: { n: 'Rogue', look: lk('mv_rogue', 'mv_xsuit', 'mvfist', Object.assign({ partsB: 'mv_cape_green' }, C('#2a6a3a', '#e8c020', '#e8c020'))), ab: ['fly', 'lifesteal'], d: 'Rogue, the Southern belle who drains the strength of anyone she touches, flying in on powers she once stole.' },
      mystic: { n: 'Jean Grey', look: lk('mv_jean', 'mv_xsuit', 'tkorb', XS), d: 'Jean Grey, telepath and telekinetic, healing her teammates and turning enemy minds to the X-Men\'s cause.' },
      herald: { n: 'Beast', look: lk('mv_beast', 'mv_xsuit', 'mvfist', Object.assign({ skinCol: '#3a4ab0', big: true }, C('#1a2a6a', '#3a4ab0', '#3a4ab0', '#3a4ab0'))), ab: ['command'], abx: ['rally'], d: 'Hank McCoy, the blue-furred genius with a scholar\'s mind and a gorilla\'s strength, planning the team\'s every move.' },
      warbeast: { n: 'Reprogrammed Sentinel', look: model('sentinel', { big: true }), ab: ['trample'], d: 'A giant mutant-hunting Sentinel, rewired by Forge to fight for the mutants it was built to hunt.' },
      crossbowman: { n: 'Gambit', look: lk('mv_gambit', 'mv_gambit', 'cards', C('#c84a8a', '#7a5a3a', '#1a1a1e')), d: 'Remy LeBeau, the Ragin\' Cajun, charging playing cards with kinetic energy until they explode.' },
      ballista: { n: 'Storm', look: lk('mv_storm', 'mv_xsuit', 'lightning', Object.assign({ skinCol: '#5a3a28', partsB: 'sw_cape' }, C('#141416', '#141416', '#5a3a28'))), ab: ['skyshot'], d: 'Ororo Munroe calling lightning down from the clouds to strike aircraft out of the sky.' },
      sapper: { n: 'Boom-Boom', look: lk('mv_jean', 'mv_xsuit', 'plasma', XS), d: 'Tabitha Smith, who conjures glowing \'time bombs\' she can throw, stick under a wall and set off.' },
      assassin: { n: 'Shadowcat', look: lk('mv_kitty', 'mv_xsuit', 'mvfist', XS), ab: ['sneak'], d: 'Kitty Pryde phasing through walls and floors, slipping past every guard and striking where no one can follow.' },
      glider: { n: 'Archangel', look: lk('mv_angel', 'mv_xsuit', 'feathers', Object.assign({ partsB: 'mv_wings_white' }, XS)), d: 'Warren Worthington III, the winged mutant, diving out of the sky to scout and strike with razor-sharp feathers.' },
      B: { n: 'Cable', look: lk('mv_cable', 'mv_strike', 'bigrifle', C('#3a3e46', '#8a8a8e', '#3a3e46')), abx: ['fly'], d: 'Nathan Summers, a soldier from a ruined future with a metal arm and an enormous gun, here to stop the end of the world before it starts.' },
      S: { n: 'The Phoenix', look: lk('mv_phoenix', 'mv_xsuit', 'tkorb', Object.assign({ partsB: 'mv_wings_fire' }, C('#2a8a3a', '#2a8a3a', '#e8c020', '#e8c020'))), ab: ['burn', 'splash'], abx: ['trample', 'berserk'], d: 'Jean Grey, host of the Phoenix Force, burning with cosmic fire.' },
      FB: { n: 'Storm, Weather Witch', look: lk('mv_storm', 'mv_xsuit', 'lightning', Object.assign({ skinCol: '#5a3a28', partsB: 'sw_cape' }, C('#141416', '#141416', '#5a3a28'))), d: 'Storm at full power, a goddess of the weather: hurricane winds and lightning crash down on everything around her.' },
      CH: { look: lk('mv_profx', 'mv_suitfx', 'tkorb', Object.assign({ mount: 'xchair', hero: true, noCape: 1 }, C('#2a2c34', '#2a2c34'))), ab: ['farsight', 'convert'], abx: ['guard', 'unyielding'], d: 'Professor Charles Xavier, the world\'s most powerful telepath, from his hover chair.' },
    },
  };

  // ===================== THANOS' BLACK ORDER / THE KREE EMPIRE =====================
  const CHIT = Object.assign(C('#4a4a4e', '#5a5a5e', '#3a3a3e', '#3a3a3e'), { skinCol: '#7a7a7e' });
  const SAK = C('#3a2a4a', '#3a2a4a', '#2a2a2e', '#2a2a2e');
  const BO = C('#1c1c22', '#2a2a32', 'k', '#141418');
  const KREE = C('#2a4a3a', '#2a4a3a', '#1a1a1e', '#1a1a1e');
  VD.thanosrealm = {
    base: {
      A: { look: model('outrider'), ab: ['pounce'], d: 'Six-limbed Outriders pour out of the dropships in swarms, clawing at anything in reach.' },
      archer: { look: lk('mv_chitauri', 'mv_chitauri', 'chitgun', CHIT), d: 'A Chitauri foot soldier with an energy rifle.' },
      rider: { look: lk('mv_chitauri', 'mv_chitauri', 'chitstaff', Object.assign({ mount: 'chariot' }, CHIT)), d: 'A Chitauri on a hover chariot, as over New York.' },
      spearman: { look: lk('mv_chitauri', 'mv_chitauri', 'chitstaff', CHIT), d: 'A Chitauri lancer with a glowing staff-spear.' },
      skirmisher: { look: lk('mv_sakaaran', 'mv_sakaaran', 'chitgun', SAK), d: 'A masked Sakaaran mercenary in purple armour.' },
      scout: { look: lk('mv_chitauri', 'mv_chitauri', 'chitgun', Object.assign({ mount: 'chariot' }, CHIT)), ab: ['fly'], abx: ['dash'], d: 'A Chitauri scout skimming ahead of the invasion.' },
      defender: { look: lk('mv_chitauri', 'mv_blackorder', 'chitstaff', Object.assign({ partsN: 'sw_shield' }, CHIT)), ab: ['guard'], d: 'Heavily armoured shock troops of the Black Order.' },
      swordsman: { look: lk('mv_sakaaran', 'mv_sakaaran', 'twinblades', SAK), d: 'A Sakaaran mercenary with twin blades.' },
      berserker: { look: lk('mv_gorilla', 'mv_chitauri', 'mvfist', Object.assign({ big: true, skinCol: '#4a4a4a' }, C('#4a4a4a', '#4a4a4a', '#4a4a4a', '#3a3a3a'))), d: 'A hulking Chitauri gorilla, smashing through the line.' },
      catapult: { n: 'Sanctuary II Battery', look: model('sanctuarygun'), ab: ['siege'], d: 'The guns of Thanos\' warship, firing from orbit.' },
      knight: { n: 'Corvus Glaive', look: lk('mv_corvus', 'mv_blackorder', 'glaive', Object.assign({ skinCol: '#5a6a5a' }, BO)), ab: ['regen'], d: 'Corvus Glaive: while he holds his glaive, his wounds close.' },
      mystic: { n: 'Black Order Acolyte', look: lk('mv_supergiant', null, 'tkorb', Object.assign({ skinCol: '#9a9aa0' }, ROBE('#1c1c22'))), d: 'A disciple preaching Thanos\' gospel of balance to the conquered.' },
      herald: { n: 'Proxima Midnight', look: lk('mv_proxima', 'mv_blackorder', 'trispear', Object.assign({ skinCol: '#3a4a6a' }, BO)), ab: ['command'], abx: ['rally'], d: 'Proxima Midnight, the Black Order\'s general, with her spear of starlight.' },
      warbeast: { n: 'Cull Obsidian', look: lk('mv_cull', 'mv_blackorder', 'hammerchain', Object.assign({ big: true, skinCol: '#6a5a4a' }, BO)), ab: ['shove'], d: 'A towering brute with a hammer on a chain, crashing through everything.' },
      crossbowman: { look: lk('mv_sakaaran', 'mv_sakaaran', 'chitgun', SAK), d: 'A Sakaaran gunner with a heavy blaster.' },
      ballista: { look: model('sanctuarygun'), d: 'A flak gun from the Sanctuary II.' },
      sapper: { look: lk('mv_chitauri', 'mv_chitauri', 'bomb', CHIT), d: 'A Chitauri carrying an explosive charge.' },
      assassin: { n: 'Supergiant', look: lk('mv_supergiant', 'mv_blackorder', 'tkorb', Object.assign({ skinCol: '#9a9aa0' }, BO)), ab: ['terror'], d: 'A telepath of the Black Order who strikes from the shadows of the mind.' },
      glider: { look: lk('mv_chitauri', 'mv_chitauri', 'chitstaff', Object.assign({ mount: 'chariot' }, CHIT)), d: 'A Chitauri skiff darting between the towers.' },
      B: { n: 'Chitauri Chariot Swarm', look: lk('mv_chitauri', 'mv_chitauri', 'chitgun', Object.assign({ mount: 'chariot' }, CHIT)), d: 'Chariots pouring out of the portal in their dozens.' },
      S: { look: model('leviathan', { big: true }), d: 'A Leviathan: a flying armoured worm the size of a building, carrying Chitauri inside.' },
      FB: { look: lk('mv_maw', null, 'tkorb', Object.assign({ skinCol: '#9a9a90' }, ROBE('#2a2a32'))), d: 'Ebony Maw, Thanos\' silver-tongued herald, twisting metal and minds.' },
      CH: { look: lk('mv_thanos', 'mv_thanos', 'infinity', Object.assign({ big: true, hero: true, noCape: 1, skinCol: '#8a6aa0' }, C('#2a3a6a', '#8a6aa0', '#8a6aa0', '#c8a030'))), d: 'Thanos, the Mad Titan, and the Infinity Gauntlet. "I am inevitable."' },
    },
    variant: {
      A: { look: model('necrocraft'), ab: ['fly'], abx: ['pounce'], d: 'Ronan\'s Necrocraft: wedge-shaped Kree fighter drones that attack in great dark swarms.' },
      archer: { look: lk('mv_kree', 'mv_kree', 'kreegun', KREE), d: 'A Kree soldier in green-and-silver armour, firing a long energy rifle from behind the line.' },
      rider: { look: model('kreefighter'), ab: ['fly'], d: 'A sleek Kree fighter flying low over the field to harry the enemy\'s flanks.' },
      spearman: { n: 'Kree Lancer', look: lk('mv_kree', 'mv_kree', 'chitstaff', KREE), d: 'A Kree warrior with an energy-tipped lance, braced for the charge.' },
      skirmisher: { n: 'Starforce Gunner', look: lk('mv_kree', 'mv_kree', 'kreegun', KREE), d: 'A gunner of Starforce, the Kree\'s elite strike team, firing and falling back across rough ground.' },
      scout: { n: 'Kree Scout Drone', look: model('necrocraft'), ab: ['fly'], d: 'An unmanned Necrocraft drone sweeping ahead of the fleet, unseen until it is overhead.' },
      defender: { look: lk('mv_accuser', 'mv_accuser', 'universal', Object.assign({ skinCol: '#3a5a9a' }, C('#26262a', '#26262a', '#141416'))), ab: ['guard'], d: 'An Accuser of the Kree Empire, judge, jury and executioner, holding the line with a heavy Universal Weapon.' },
      swordsman: { n: 'Kree Blademaster', look: lk('mv_kree', 'mv_kree', 'twinblades', KREE), d: 'A Kree swordmaster fighting with paired blades in the Starforce style.' },
      berserker: { look: lk('mv_sakaaran', 'mv_sakaaran', 'twinblades', SAK), d: 'A fanatic of the Supreme Intelligence who throws himself at the enemy with no thought for his own life.' },
      catapult: { n: 'Kree Orbital Cannon', look: model('orbitalcannon'), ab: ['siege'], d: 'A Kree orbital battery bringing fire down from above onto walls and towns.' },
      knight: { look: lk('mv_kree', 'mv_kree', 'kreegun', Object.assign({ partsB: 'mv_cape_green' }, KREE)), ab: ['fly'], d: 'A Kree officer in a green cape, striking fast and deep at the head of a strike force.' },
      mystic: { look: lk('mv_accuser', null, 'tkorb', Object.assign({ skinCol: '#3a5a9a' }, ROBE('#1a2a22'))), d: 'A voice of the Supreme Intelligence, preaching the Kree\'s cold logic and binding the conquered to the Empire.' },
      herald: { n: 'Kree Captain', look: lk('mv_kree', 'mv_kree', 'kreegun', Object.assign({ banner: true }, KREE)), ab: ['command'], abx: ['rally'], d: 'A Kree captain barking orders over the comms, keeping the ranks in perfect step.' },
      warbeast: { n: 'Kree Sentry', look: model('sentry', { big: true }), ab: ['shove'], d: 'A towering Kree Sentry robot, built to guard the Empire\'s outposts and crush intruders underfoot.' },
      crossbowman: { n: 'Kree Heavy Gunner', look: lk('mv_kree', 'mv_kree', 'bigrifle', KREE), d: 'A heavy gunner with a long Kree energy cannon that punches through armour.' },
      ballista: { n: 'Kree Flak Battery', look: model('orbitalcannon'), d: 'A Kree battery tracking fighters across the sky and blasting them down.' },
      sapper: { n: 'Kree Demolisher', look: lk('mv_kree', 'mv_kree', 'bomb', KREE), d: 'A Kree sapper with plasma charges, tearing down walls for the troops behind him.' },
      assassin: { n: 'Accuser Assassin', look: lk('mv_accuser', 'mv_accuser', 'twinblades', Object.assign({ skinCol: '#3a5a9a' }, C('#26262a', '#26262a', '#141416'))), ab: ['terror'], d: 'An Accuser on a secret errand, stalking one target with twin blades and the Empire\'s judgement.' },
      glider: { n: 'Kree Starfighter', look: model('kreefighter'), d: 'A fast Kree starfighter scouting far ahead of the fleet.' },
      B: { look: model('kreefighter'), d: 'Squadrons of Kree starfighters, swooping down to strafe the enemy and gone before they can answer.' },
      S: { look: model('darkaster', { big: true }), m: { rng: 2 }, ab: ['splash', 'siege'], abx: ['carry'], d: 'Ronan\'s warship, the Dark Aster, bombarding from three tiles away.' },
      FB: { look: lk('mv_korath', 'mv_kree', 'twinblades', Object.assign({ skinCol: '#5a3a28' }, KREE)), ab: ['duelist'], m: { rng: -1 }, abx: ['convert', 'stiff', 'freeze'], d: 'Korath the Pursuer, Kree hunter and Starforce veteran, cutting down his quarry with twin blades. "Who?"' },
      CH: { look: lk('mv_ronan', 'mv_accuser', 'universal', Object.assign({ big: true, hero: true, noCape: 1, skinCol: '#3a5a9a', partsB: 'sw_cape' }, C('#26262a', '#26262a', '#141416'))), d: 'Ronan the Accuser, wielding his Universal Weapon in the name of Kree justice.' },
    },
  };

  // ===================== ASGARD / THE FROST GIANTS =====================
  const ASG = Object.assign(C('#8a2a2a', '#b8bec6', '#6a4a2a', '#6a4a2a'), { partsB: 'mv_cape_red' });
  const GOLD = Object.assign(C('#8a6a24', '#c8a030', '#6a4a2a', '#6a4a2a'), { partsB: 'mv_cape_red' });
  const JOT = Object.assign(C('#2a2a3a', 'k', 'k', 'k'), { skinCol: '#5a8ac8' });
  VD.asgard = {
    base: {
      warrior: { look: lk('mv_asgard', 'mv_asgard', 'asgsword', ASG), d: 'Asgardian soldiers in silver and gold, red cloaks at their backs.' },
      archer: { look: lk('mv_asgard', 'mv_asgard', 'bow', ASG), d: 'An Asgardian archer on the walls of the golden city.' },
      rider: { look: lk('mv_asgard', 'mv_asgard', 'asgsword', Object.assign({ mount: 'horse' }, ASG)), d: 'An Asgardian horseman riding across the Bifrost.' },
      spearman: { look: lk('mv_asgard', 'mv_asgard', 'spear', Object.assign({ shield: true }, ASG)), d: 'Spearmen of Odin\'s guard with round shields.' },
      skirmisher: { look: lk('mv_asgard', 'mv_asgard', 'axe', ASG), d: 'A light warrior hurling throwing axes.' },
      scout: { look: lk('mv_asgard', 'mv_asgard', 'dagger', Object.assign({ mount: 'horse' }, ASG)), d: 'A rider sent along the Bifrost to scout the Nine Realms.' },
      defender: { look: lk('mv_asgard', 'mv_asgard', 'spear', Object.assign({ shield: true }, ASG)), ab: ['guard'], d: 'An unbroken wall of Asgardian shields.' },
      A: { look: lk('mv_einherjar', 'mv_einherjar', 'asgsword', Object.assign({ shield: true }, GOLD)), d: 'The Einherjar, Asgard\'s elite: no single blow can fell them.' },
      berserker: { look: lk('mv_asgard', 'mv_asgard', 'axe', Object.assign({ pelt: true }, ASG)), d: 'A wild warrior of the Nine Realms who fights harder when wounded.' },
      catapult: { n: 'Asgardian Skiff Battery', look: model('asgskiff'), ab: ['siege'], d: 'A golden skiff bombarding the enemy below.' },
      knight: { n: 'Valkyrie', look: lk('mv_valkyrie', 'mv_valkyrie', 'asgsword', Object.assign({ mount: 'pegasus', partsB: 'mv_cape_white', skinCol: '#6a4a3a' }, C('#1a1a1e', '#e8e8ec', '#6a4a3a'))), d: 'A Valkyrie on a winged horse, the legendary shieldmaidens of Asgard.' },
      mystic: { look: lk('mv_frigga', null, 'staff', ROBE('#2a4a6a')), d: 'A sorceress of seidr magic, like Queen Frigga herself.' },
      herald: { n: 'Heimdall', look: lk('mv_heimdall', 'mv_heimdall', 'hofund', Object.assign({ skinCol: '#4a3020' }, C('#3a2a1a', '#c8a030', '#4a3020'))), ab: ['command', 'farsight'], abx: ['rally'], d: 'Heimdall, guardian of the Bifrost, who sees across all the Nine Realms.' },
      warbeast: { n: 'Fenris Wolf', look: { body: 'beast', kind: 'wolf', big: true, tint: '#3a3a42' }, ab: ['terror'], d: 'Fenris, Hela\'s monstrous wolf.' },
      crossbowman: { look: lk('mv_asgard', 'mv_asgard', 'crossbow', GOLD), d: 'A royal archer with a heavy golden crossbow.' },
      ballista: { n: 'Bifrost Cannon', look: model('bifrost'), d: 'The Bifrost\'s beam, turned upon enemy fliers.' },
      sapper: { n: 'Dwarf of Nidavellir', look: lk('mv_asgard', 'mv_jabari', 'hammer', Object.assign({ big: true, beard: true }, C('#5a4030', 'k', 'k'))), d: 'A giant forge-dwarf of Nidavellir, with explosive star-metal.' },
      assassin: { n: 'Loki\'s Illusion', look: lk('mv_loki', 'mv_loki', 'lokidaggers', Object.assign({ partsB: 'mv_cape_green' }, C('#1a3a2a', '#141414', '#141414'))), ab: ['terror'], d: 'One of Loki\'s illusions. Which one is real? Neither, probably.' },
      glider: { n: 'Asgardian Skiff', look: model('asgskiff'), d: 'A golden flying skiff of Asgard.' },
      B: { look: lk('mv_valkyrie', 'mv_valkyrie', 'asgsword', Object.assign({ mount: 'pegasus', partsB: 'mv_cape_white', skinCol: '#6a4a3a' }, C('#1a1a1e', '#e8e8ec', '#6a4a3a'))), d: 'A Valkyrie diving from the sky on her winged steed.' },
      S: { look: model('destroyer', { big: true }), d: 'The Destroyer, Odin\'s enchanted armour, with fire pouring from its face.' },
      FB: { look: lk('mv_frigga', null, 'staff', ROBE('#3a2a6a')), d: 'A master of seidr: heals allies and freezes foes in place.' },
      CH: { look: lk('mv_thor', 'mv_thor', 'mjolnir', Object.assign({ hero: true, noCape: 1, partsB: 'mv_cape_red' }, C('#1a1c22', '#2a2c34', 'k'))), d: 'Thor Odinson, God of Thunder. Mjölnir strikes from afar and its lightning spreads.' },
    },
    variant: {
      warrior: { look: lk('mv_jotun', 'mv_jotun', 'iceblade', Object.assign({ big: true }, JOT)), ab: ['freeze'], d: 'A blue-skinned Frost Giant of Jotunheim whose touch burns with cold and whose arms grow blades of ice.' },
      archer: { look: lk('mv_jotun', 'mv_jotun', 'icefist', JOT), ab: ['freeze'], d: 'A Frost Giant hurling shards of ice that freeze their target in place.' },
      rider: { look: lk('mv_jotun', 'mv_jotun', 'iceblade', Object.assign({ mount: 'wolf' }, JOT)), d: 'A Frost Giant riding a frost hound across the snowfields of Jotunheim.' },
      spearman: { n: 'Jotun Spearman', look: lk('mv_jotun', 'mv_jotun', 'icelance', JOT), d: 'A Frost Giant with a spear of ice, braced against the charge.' },
      skirmisher: { n: 'Rime Hurler', look: lk('mv_jotun', 'mv_jotun', 'icefist', JOT), d: 'A nimble Jotun pelting the enemy with lumps of rime and slipping away across the ice.' },
      scout: { n: 'Jotun Tracker', look: lk('mv_jotun', 'mv_jotun', 'iceblade', Object.assign({ mount: 'wolf' }, JOT)), d: 'A Frost Giant tracker on a frost hound, following any trail through the endless winter.' },
      defender: { look: lk('mv_jotun', 'mv_jotun', 'iceblade', Object.assign({ big: true, partsN: 'sw_shield' }, JOT)), ab: ['guard'], d: 'A Frost Giant standing like a glacier, his ice armour thick enough to turn Asgardian steel.' },
      A: { look: lk('mv_jotun', 'mv_jotun', 'iceblade', Object.assign({ big: true }, JOT)), ab: ['freeze'], d: 'The front line of Laufey\'s army: huge Frost Giants who grow blades of ice along their arms and never give ground.' },
      berserker: { look: lk('mv_jotun', 'mv_jotun', 'icefist', Object.assign({ big: true }, JOT)), d: 'A raging Frost Giant smashing through the enemy\'s ranks with fists of ice.' },
      catapult: { n: 'Ice Boulder Hurler', look: lk('mv_jotun', 'mv_jotun', 'boulder', Object.assign({ big: true }, JOT)), ab: ['siege', 'freeze'], d: 'A Frost Giant heaving great boulders of ice that shatter walls and freeze the defenders behind them.' },
      knight: { look: lk('mv_jotun', 'mv_jotun', 'iceblade', Object.assign({ big: true, mount: 'wolf' }, JOT)), d: 'A mighty Frost Giant champion riding a frost hound into the thick of battle.' },
      mystic: { look: lk('mv_jotun', null, 'icefist', Object.assign({ skinCol: '#5a8ac8' }, ROBE('#2a3a5a'))), d: 'A Jotun seer who reads the frost and binds enemies with the cold magic of Jotunheim.' },
      herald: { n: 'Jotun Warchief', look: lk('mv_jotun', 'mv_jotun', 'iceblade', Object.assign({ big: true, banner: true }, JOT)), ab: ['command'], abx: ['rally'], d: 'A Frost Giant warchief whose bellow rallies the giants and sets the pace of the march.' },
      warbeast: { n: 'Frost Beast', look: model('frostbeast', { big: true }), ab: ['terror', 'freeze'], d: 'The huge horned Frost Beast of Jotunheim, the creature that chased Thor and his friends across the ice.' },
      crossbowman: { n: 'Icicle Thrower', look: lk('mv_jotun', 'mv_jotun', 'icelance', JOT), d: 'A Frost Giant flinging spear-long icicles that pierce armour.' },
      ballista: { n: 'Frost Spire', look: lk('mv_jotun', 'mv_jotun', 'icefist', JOT), d: 'A Frost Giant raising spires of ice that spear fliers out of the sky.' },
      sapper: { n: 'Rime Breaker', look: lk('mv_jotun', 'mv_jotun', 'icefist', JOT), d: 'A Frost Giant who freezes the water inside a wall\'s stones until they burst.' },
      assassin: { n: 'Frost Stalker', look: lk('mv_jotun', 'mv_jotun', 'iceblade', JOT), d: 'A Frost Giant hidden in a blizzard, waiting to strike with a blade of ice.' },
      glider: { n: 'Frost Wyrm', look: { body: 'beast', kind: 'wyvern', tint: '#8ab8e8' }, ab: ['fly'], d: 'A winged wyrm of the frozen realm, gliding over the snow and spotting prey from afar.' },
      B: { n: 'Ice Wyvern Rider', look: lk('mv_jotun', 'mv_jotun', 'icelance', Object.assign({ mount: 'wyvern' }, JOT)), d: 'A Frost Giant on a wyvern of ice, swooping down on the enemy with a frozen lance.' },
      S: { look: model('ymir', { big: true }), ab: ['freeze'], d: 'A colossal giant of living ice born of Ymir, first and greatest of the Frost Giants, freezing everything around it.' },
      FB: { look: lk('mv_jotun', 'mv_jotun', 'casket', Object.assign({ big: true }, JOT)), ab: ['freeze'], d: 'Keeper of the Casket of Ancient Winters, the source of Jotunheim\'s power, which can bury whole realms in ice.' },
      CH: { look: lk('mv_laufey', 'mv_jotun', 'iceblade', Object.assign({ big: true, hero: true, noCape: 1 }, JOT)), abx: ['fly'], ab: ['freeze'], d: 'King Laufey of Jotunheim, ruler of the Frost Giants.' },
    },
  };

  // ===================== GUARDIANS OF THE GALAXY / THE RAVAGERS =====================
  const NOVA = C('#2a4ab0', '#2a4ab0', '#c8a030', '#c8a030');
  const RAV = Object.assign(C('#2a2420', '#8a2a1a', 'k', '#1a1410'), { skinCol: '#d0a080' });
  const rv = (skin, arm) => Object.assign(C('#2a2420', arm || '#6e2418', 'k', '#3a2618'), { skinCol: skin }); // a Ravager crewman: trousers, coat sleeves, skin
  VD.guardians = {
    base: {
      warrior: { n: 'Kyln Inmate', look: lk('mv_ravager', 'mv_kyln', 'mvfist', C('#d86a1a', '#d86a1a')), d: 'An orange-suited escapee from the Kyln, fighting with whatever comes to hand.' },
      A: { n: 'Nova Corps Marksman', look: lk('mv_nova', 'mv_nova', 'quadblaster', NOVA), d: 'A Nova Corps officer of Xandar with a sidearm blaster.' },
      rider: { n: 'Xandarian Speeder', look: lk('mv_nova', 'mv_nova', 'quadblaster', Object.assign({ mount: 'hoverbike' }, NOVA)), d: 'A Nova officer on a fast patrol speeder.' },
      spearman: { look: lk('mv_nova', 'mv_nova', 'vibspear', NOVA), d: 'A Nova Corps officer holding the line.' },
      skirmisher: { look: lk('mv_ravager', 'mv_kyln', 'bomb', C('#d86a1a', '#d86a1a')), d: 'A scrappy grenadier hurling stolen explosives.' },
      scout: { look: lk('mv_collector', 'mv_kyln', 'quadblaster', C('#5a4a3a', '#5a4a3a')), d: 'A miner from Knowhere, the severed head of a Celestial.' },
      defender: { look: lk('mv_nova', 'mv_nova', 'quadblaster', Object.assign({ partsN: 'sw_shield' }, NOVA)), ab: ['guard'], d: 'A Nova Centurion behind an energy shield.' },
      swordsman: { n: 'Gamora', look: lk('mv_gamora', 'mv_nebula', 'asgsword', Object.assign({ skinCol: '#4a8a4a' }, C('#2a1a1a', '#2a1a1a', '#4a8a4a'))), ab: ['duelist'], d: 'Gamora, daughter of Thanos, the deadliest woman in the galaxy.' },
      berserker: { n: 'Drax the Destroyer', look: lk('mv_drax', 'mv_drax', 'twinblades', Object.assign({ skinCol: '#6a7a7a', big: true }, C('#3a2a1a', '#6a7a7a', '#6a7a7a'))), d: 'Drax, who takes everything literally, especially revenge.' },
      catapult: { n: 'Hadron Enforcer', look: model('hadroncannon'), ab: ['splash'], d: 'Rocket\'s favourite: an enormous gun that hits everything around its target.' },
      knight: { look: model('novafighter'), ab: ['fly'], d: 'A Nova Corps Star Blaster fighter, as in the Battle of Xandar.' },
      mystic: { n: 'Mantis', look: lk('mv_mantis', null, 'tkorb', Object.assign({ skinCol: '#c8d8a0' }, ROBE('#2a5a3a'))), d: 'Mantis the empath: she can calm, heal or send enemies to sleep.' },
      herald: { n: 'The Collector', look: lk('mv_collector', 'mv_coat_fur', 'staff', C('#e8e0d0', '#e8e0d0')), ab: ['tribute'], abx: ['guard'], d: 'Taneleer Tivan, the Collector, who pays very well for rare things.' },
      warbeast: { n: 'Cosmo the Spacedog', look: { body: 'beast', kind: 'wolf', big: true, tint: '#c8a070' }, d: 'Cosmo, a telepathic Soviet space dog. Good dog!' },
      crossbowman: { look: lk('mv_ravager', 'mv_kyln', 'quadblaster', C('#d86a1a', '#d86a1a')), d: 'A gunner with a heavy quad blaster.' },
      ballista: { look: model('hadroncannon'), d: 'An ion cannon on a tripod mount.' },
      sapper: { n: 'Baby Groot', look: lk('mv_groot', 'mv_groot', 'bomb', Object.assign({ small: true }, C('#7a5a3a', '#7a5a3a', '#7a5a3a', '#7a5a3a'))), d: 'I am Groot. (Do not press the button that kills everyone.)' },
      assassin: { n: 'Nebula', look: lk('mv_nebula', 'mv_nebula', 'batons', Object.assign({ skinCol: '#4a6a9a' }, C('#3a2a3a', '#5a5a6a', '#5a5a6a'))), d: 'Nebula, cybernetic sister of Gamora, hunting from the shadows.' },
      glider: { n: 'Xandarian Starfighter', look: model('mship_nova'), d: 'A Xandarian fighter on patrol.' },
      B: { look: model('milano'), d: 'The Milano, Star-Lord\'s ship.' },
      S: { look: model('ego', { big: true }), d: 'Ego, the Living Planet: his tendrils heal him and raise new thralls.' },
      FB: { n: 'Rocket', look: lk('mv_rocket', 'mv_rocket', 'hadron', Object.assign({ small: true, partsB: 'mv_tail_rocket', skinCol: '#7a5a3a' }, C('#c86a1a', '#7a5a3a', '#7a5a3a', '#3a2a1a'))), d: 'Rocket, the genius raccoon. Don\'t call him that. His guns hit a whole area.' },
      CH: { look: lk('mv_starlord', 'mv_ravager', 'quadblaster', Object.assign({ hero: true, noCape: 1 }, RAV)), d: 'Peter Quill, Star-Lord. Legendary outlaw (ask him). Rocket boots, quad blasters, a Walkman.' },
    },
    variant: {
      // the Ravagers, from the films: leather coats, the gold flame badge and a motley crew of humans and odd aliens. Only Yondu is blue.
      warrior: { n: 'Ravager Thug', look: lk('mv_rav_bald', 'mv_ravager_grey', 'ravknife', rv('#e0b090', '#3c3a38')), ab: ['plunder'], d: 'A bald, grinning deckhand of the Eclector, like Retch: in for the loot.' },
      A: { n: 'Ravager Gunner', look: lk('mv_ravager', 'mv_ravager', 'ravrifle', rv('#c89070')), d: 'A Ravager with a long blaster and a maroon leather coat.' },
      rider: { look: model('mship'), ab: ['fly'], d: 'A Ravager M-ship, a gunmetal hawk with red-striped wings.' },
      spearman: { n: 'Ravager Prod Guard', look: lk('mv_rav_beard', 'mv_ravager_brown', 'stunprod', rv('#e8c0a0', '#4e3826')), ab: ['pin'], d: 'A bearded old salt like Horuz with an electric prod.' },
      skirmisher: { n: 'Ravager Grenadier', look: lk('mv_rav_goggles', 'mv_ravager_grey', 'bomb', rv('#e8c0a0', '#3c3a38')), d: 'A goggled, white-bearded bomb-thrower in the mould of old Gef.' },
      scout: { n: 'Ravager Lookout', look: lk('mv_rav_brahl', 'mv_ravager_grey', 'ravpistol', rv('#dcdcd4', '#3c3a38')), ab: ['sneak'], d: 'A pale, pointy-eared alien lookout, like Brahl.' },
      defender: { n: 'Ravager Brute', look: lk('mv_rav_plate', 'mv_ravager_brown', 'mvfist', Object.assign({ big: true }, rv('#5a3a2a', '#4e3826'))), ab: ['guard'], d: 'A big Ravager with a steel plate in his skull, like Huhtar.' },
      swordsman: { n: 'Ravager Cutthroat', look: lk('mv_rav_long', 'mv_ravager', 'twinblades', rv('#f0c8a8')), ab: ['duelist'], abx: ['dash'], d: 'A long-haired knife-fighter, like Halfnut.' },
      berserker: { n: 'Ravager Mutineer', look: lk('mv_taserface', 'mv_ravager_grey', 'ravknife', rv('#a88a78', '#3c3a38')), d: 'Taserface\'s mutineers: a metal crest, a wild beard and no loyalty.' },
      catapult: { n: 'Ravager Cannon', look: model('ravcannon'), ab: ['splash'], d: 'A heavy deck cannon dragged off the Eclector.' },
      knight: { n: 'Aero-Rig Captain', look: lk('mv_rav_mohawk', 'mv_ravager', 'ravrifle', Object.assign({ partsB: 'mv_aerorig' }, rv('#e0b898'))), ab: ['fly'], d: 'A crested Ravager captain like Kraglin, flying on an aero-rig.' },
      mystic: { n: 'Krugarr', look: lk('mv_krugarr', null, 'goldrings', Object.assign({ skinCol: '#b8482a' }, ROBE('#5a1a14'))), d: 'Krugarr, the tentacled sorcerer of Stakar\'s crew, weaving golden circles.' },
      herald: { n: 'Ravager Bosun', look: lk('mv_rav_bald', 'mv_ravager_brown', 'ravpistol', Object.assign({ banner: true }, rv('#d8b090', '#4e3826'))), ab: ['plunder'], abx: ['guard'], d: 'A grizzled bosun like Tullk, keeping the crew in line and the loot flowing.' },
      warbeast: { n: 'Charlie-27', look: lk('mv_charlie', 'mv_charlie', 'mvfist', Object.assign({ big: true, skinCol: '#6a4a30' }, C('#c8a020', '#c8a020', '#6a4a30', '#3a2a1a'))), ab: ['shove'], d: 'Charlie-27 of Jupiter: a strongman in a yellow suit.' },
      crossbowman: { n: 'Ravager Heavy Gunner', look: lk('mv_rav_beard', 'mv_ravager_grey', 'hadron', rv('#c89070', '#3c3a38')), d: 'A bearded gunner hauling a heavy blaster.' },
      ballista: { n: 'Ravager Flak Gun', look: model('ravcannon'), d: 'A flak gun of the Ravager fleet.' },
      sapper: { n: 'Ravager Sapper', look: lk('mv_rav_narblik', 'mv_ravager_brown', 'bomb', rv('#8a8a8a', '#4e3826')), d: 'A grey, wide-eyed alien demolitions man, like Narblik.' },
      assassin: { n: 'Ravager Knife', look: lk('mv_ravager', 'mv_ravager_grey', 'ravknife', rv('#8a5a3a', '#3c3a38')), ab: ['sneak'], d: 'A Ravager who slips aboard and cuts the crew down quietly.' },
      glider: { n: 'M-Ship Pilot', look: model('mship'), d: 'A Ravager pilot in a fast M-ship.' },
      B: { n: 'Martinex T\'Naga', look: lk('mv_martinex', 'mv_ravager_grey', 'ravpistol', rv('#9aaac8', '#3c3a38')), ab: ['pierce'], abx: ['fly'], d: 'Martinex, the crystalline Ravager of Stakar\'s team.' },
      S: { look: model('eclector', { big: true }), m: { rng: 2 }, ab: ['fly', 'plunder'], abx: ['raise'], d: 'The Eclector, Yondu\'s flagship, raiding from three tiles away.' },
      FB: { n: 'Stakar Ogord', look: lk('mv_stakar', 'mv_stakar', 'ravrifle', Object.assign({ partsB: 'mv_cape_red' }, C('#2a4a8a', '#c8a030', '#c8a030', '#2a4a8a'), { skinCol: '#d8a888' })), ab: ['command', 'plunder'], d: 'Stakar Ogord, leader of all the Ravager factions, in his gold helmet.' },
      CH: { look: lk('mv_yondu', 'mv_ravager', 'yaka', Object.assign({ hero: true, noCape: 1 }, rv('#4a78b8'))), d: 'Yondu Udonta, the only blue Ravager: one whistle and his Yaka arrow finds every target.' },
    },
  };

  // ===================== LATVERIA / HYDRA =====================
  const DOOMBOT = C('#7a8088', '#7a8088', '#7a8088', '#5a6068');
  const LAT = C('#2a4a2a', '#2a4a2a', 'k', '#141414');
  const HYD = Object.assign(C('#1e1f22', '#1e1f22', '#141414', '#141414'), { skinCol: '#e0b898' });
  VD.latveria = {
    base: {
      A: { look: lk('mv_doombot', 'mv_doom', 'doombolt', Object.assign({ partsB: 'mv_cape_doom' }, DOOMBOT)), d: 'Doombots: iron copies of Doctor Doom. Nobody can tell them from the real thing, and none of them flinch.' },
      archer: { look: lk('mv_latv', 'mv_latv', 'mvrifle', LAT), d: 'A rifleman of the Latverian army in green and gold.' },
      rider: { look: lk('mv_latv', 'mv_hussar', 'sabre', Object.assign({ mount: 'horse', partsB: 'mv_pelisse' }, LAT)), d: 'A Latverian hussar in a braided jacket, sabre drawn.' },
      spearman: { look: lk('mv_latv', 'mv_latv', 'halberd_l', LAT), d: 'A palace halberdier from Castle Doom.' },
      skirmisher: { look: lk('mv_latv', 'mv_latv', 'bomb', LAT), d: 'A grenadier with Doom-made explosives.' },
      scout: { look: lk('mv_latv', 'mv_latv', 'mvrifle', Object.assign({ mount: 'horse' }, LAT)), d: 'A mounted patrol on the mountain border.' },
      defender: { look: lk('mv_doombot', 'mv_doom', 'ironfist', Object.assign({ partsN: 'sw_shield' }, DOOMBOT)), ab: ['guard'], d: 'A Doombot standing sentry at the castle gates.' },
      swordsman: { look: lk('mv_latv', 'mv_hussar', 'sabre', LAT), d: 'The Royal Guard of Latveria.' },
      berserker: { look: lk('mv_doombot', 'mv_doom', 'ironfist', DOOMBOT), ab: ['unyielding'], abx: ['berserk'], d: 'A Doombot set to destroy: it does not stop and does not feel pain.' },
      catapult: { look: model('doomcannon'), ab: ['siege'], d: 'A mortar of Doom\'s design, lobbing green energy shells.' },
      knight: { look: lk('mv_doombot', 'mv_doom', 'lance', Object.assign({ mount: 'horse' }, DOOMBOT)), d: 'An iron knight of Doom on horseback.' },
      mystic: { look: lk('mv_latv', null, 'staff', ROBE('#1e3a1e')), d: 'An apprentice of the dark arts Doom learned from his mother.' },
      herald: { n: 'Herald of Doom', look: lk('mv_latv', 'mv_hussar', 'sabre', Object.assign({ banner: true }, LAT)), ab: ['command'], abx: ['rally'], d: 'Proclaims Doom\'s will in every square of Doomstadt.' },
      warbeast: { look: model('doomhound'), d: 'A robotic hunting hound from Doom\'s labs.' },
      crossbowman: { look: lk('mv_latv', 'mv_latv', 'mvrifle', LAT), d: 'A marksman on the castle battlements.' },
      ballista: { n: 'Lightning Projector', look: model('tesla'), d: 'A crackling tower that strikes fliers out of the sky.' },
      sapper: { look: lk('mv_latv', 'mv_latv', 'bomb', LAT), d: 'An engineer of Doom\'s doomsday devices.' },
      assassin: { look: lk('mv_latv', 'mv_furycoat', 'icer', LAT), d: 'Doom\'s secret police: everyone in Latveria is watched.' },
      glider: { n: 'Doom Drone', look: model('doomdrone'), d: 'A flying surveillance drone with Doom\'s face.' },
      B: { look: model('doomcannon'), d: 'A great energy cannon of Doom\'s design.' },
      S: { look: model('giantdoombot', { big: true }), d: 'A towering Doombot, three storeys of iron and green cloth.' },
      FB: { look: lk('mv_doombot', 'mv_doom', 'doombolt', Object.assign({ big: true, partsB: 'mv_cape_doom' }, DOOMBOT)), d: 'An upgraded Doombot. Destroy it and another wakes in its place.' },
      CH: { look: lk('mv_doom', 'mv_doom', 'doombolt', Object.assign({ big: true, hero: true, noCape: 1, partsB: 'mv_cape_doom' }, C('#7a8088', '#8a9098', '#8a9098', '#5a6068'))), d: 'Victor von Doom, monarch of Latveria, master of science and sorcery. Doom bows to no one.' },
    },
    variant: {
      A: { look: lk('mv_hydra', 'mv_hydra', 'hydragun', HYD), abx: ['stiff', 'unyielding'], ab: ['swarm'], d: 'A HYDRA soldier in black and green. Cut off one head and two more take its place.' },
      archer: { look: lk('mv_hydra', 'mv_hydra', 'hydragun', HYD), d: 'A HYDRA rifleman with a Tesseract-powered energy rifle that turns its targets to dust.' },
      rider: { look: lk('mv_hydra', 'mv_hydra', 'hydragun', Object.assign({ mount: 'motorcycle' }, HYD)), d: 'A HYDRA trooper on a motorcycle, racing along the roads to strike and get away.' },
      spearman: { n: 'HYDRA Pikeman', look: lk('mv_hydra', 'mv_hydra', 'halberd_l', HYD), d: 'A HYDRA guard with a long halberd, holding the line at the gates of the base.' },
      skirmisher: { n: 'HYDRA Grenadier', look: lk('mv_hydra', 'mv_hydra', 'bomb', HYD), d: 'A HYDRA grenadier lobbing stick grenades from cover.' },
      scout: { n: 'HYDRA Scout', look: lk('mv_hydra', 'mv_hydra', 'hydragun', Object.assign({ mount: 'motorcycle' }, HYD)), d: 'A HYDRA scout on a motorcycle, mapping the roads ahead of the Red Skull\'s army.' },
      defender: { look: lk('mv_hydra', 'mv_hydra', 'hydragun', Object.assign({ big: true, partsB: 'mv_tesseract_pack' }, HYD)), ab: ['guard'], d: 'A HYDRA heavy trooper with a Tesseract power pack on his back, armoured against everything but a vibranium shield.' },
      swordsman: { n: 'HYDRA Enforcer', look: lk('mv_hydra', 'mv_hydra', 'sabre', HYD), d: 'A HYDRA enforcer with a sabre, keeping order inside the base.' },
      berserker: { n: 'HYDRA Flamethrower', look: lk('mv_hydra', 'mv_hydra', 'flamer', Object.assign({ partsB: 'mv_tesseract_pack' }, HYD)), ab: ['burn'], d: 'A HYDRA flamethrower trooper with a Tesseract-charged fuel pack, setting everything ablaze.' },
      catapult: { n: 'HYDRA Tesseract Cannon', look: model('hydratank'), ab: ['siege'], d: 'A huge HYDRA cannon powered by the Tesseract, blasting walls apart from afar.' },
      knight: { look: lk('mv_hydraofficer', 'mv_hydra', 'icer', Object.assign({ mount: 'motorcycle' }, HYD)), d: 'A HYDRA officer on a motorcycle, leading the charge with an energy pistol.' },
      mystic: { look: lk('mv_hydraofficer', 'mv_coat_lab', 'tkorb', Object.assign({ skinCol: '#e0b898' }, C('#e8e8e0', '#e8e8e0'))), ab: ['convert'], d: 'A HYDRA scientist in the mould of Arnim Zola, patching up soldiers and brainwashing prisoners.' },
      herald: { n: 'HYDRA Officer', look: lk('mv_hydraofficer', 'mv_hydra', 'icer', Object.assign({ banner: true }, HYD)), ab: ['command'], abx: ['rally'], d: 'A HYDRA officer in a black leather coat, saluting with both arms raised. Hail HYDRA!' },
      warbeast: { n: 'HYDRA Tank', look: model('hydratank'), ab: ['trample'], d: 'One of the Red Skull\'s enormous HYDRA tanks, crushing everything in its way.' },
      crossbowman: { n: 'HYDRA Heavy Gunner', look: lk('mv_hydra', 'mv_hydra', 'bigrifle', HYD), d: 'A HYDRA gunner with a heavy Tesseract rifle that blasts through armour.' },
      ballista: { n: 'HYDRA Flak Gun', look: model('doomcannon'), d: 'A HYDRA flak cannon throwing Tesseract bolts at enemy aircraft.' },
      sapper: { n: 'HYDRA Saboteur', look: lk('mv_hydra', 'mv_hydra', 'bomb', HYD), d: 'A HYDRA saboteur planting explosives under bridges, walls and gates.' },
      assassin: { look: lk('mv_bucky', 'mv_widow', 'icer', Object.assign({ skinCol: '#e0b898' }, C('#1e1f22', '#a8aeb6', '#a8aeb6'))), ab: ['stealth'], d: 'James \'Bucky\' Barnes, brainwashed into the Winter Soldier: a ghost with a metal arm whom most say does not exist.' },
      glider: { n: 'HYDRA Flying Wing', look: model('valkyrie'), d: 'A HYDRA flying wing scouting from high above the battlefield.' },
      B: { look: model('hydratank'), d: 'A HYDRA tank lobbing Tesseract shells over the battlefield to blast whole groups at once.' },
      S: { look: model('valkyrie', { big: true }), m: { rng: 2 }, ab: ['fly', 'splash'], abx: ['guard'], d: 'The Valkyrie, the Red Skull\'s giant flying wing, bombing from three tiles away.' },
      FB: { look: lk('mv_hydra', 'mv_hydra', 'hydragun', Object.assign({ big: true, partsB: 'mv_tesseract_pack' }, HYD)), d: 'A HYDRA super-soldier with the serum in his veins and a Tesseract pack on his back. Strike him down and another rises.' },
      CH: { look: lk('mv_redskull', 'mv_redskull', 'hydragun', Object.assign({ hero: true, noCape: 1 }, C('#2a2c30', '#2a2c30', '#1a1a1e'))), ab: ['inspire'], abx: ['stiff', 'drain'], d: 'Johann Schmidt, the Red Skull, wielding the power of the Tesseract.' },
    },
  };
})(globalThis.SL = globalThis.SL || {});
