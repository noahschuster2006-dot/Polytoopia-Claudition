/* Other-Verse designs: Middle-earth (see js/data/otherverse.js, applyDesign; the format is described in verse/starwars.js). */
(function (SL) {
  'use strict';
  const VD = SL.VERSE_DESIGN = SL.VERSE_DESIGN || {};
  const VP = SL.VERSE_PROJ = SL.VERSE_PROJ || {};
  Object.assign(VP, { lo_axe: 'axe', lo_dwarfaxe: 'axe', lo_orcspear: 'javelin', lo_twinknives: 'dart', lo_glaive: 'javelin', trebuchet: 'rock', gondorbolt: 'javelin', numengine: 'rock', numenbolt: 'javelin', orccat: 'rock', grond: 'rock', isencat: 'rock', dwarfcat: 'rock', dwarfballista: 'javelin', ironcat: 'rock', spinbolt: 'javelin', elfbolt: 'javelin', mirkbolt: 'javelin', dunlandcat: 'rock', rohanbolt: 'javelin', dunbolt: 'javelin' }); // ranged vehicles and throwers by model or weapon
  Object.assign(VP, { lo_bow: 'arrow', lo_elfbow: 'arrow', lo_orcbow: 'arrow', lo_xbow: 'dart', lo_ukxbow: 'dart', lo_dwarfxbow: 'dart', lo_javelins: 'javelin', lo_sling: 'stone',
    lo_staff_white: 'magic', lo_staff_saruman: 'magic', lo_staff_dark: 'magic', lo_elfstaff: 'magic', lo_runestaff: 'magic', lo_phial: 'magic', lo_torch: 'fire', lo_athelas: 'magic' });
  const lk = (head, torso, weapon, o) => Object.assign({ head, torso, weapon, noBelt: 1, noSash: 1, legs: 'plain', back: 'none' }, o || null); // no class gear: the design is the whole look
  const model = (kind, o) => Object.assign({ body: 'vmodel', kind }, o || null);
  const C = (leg, arm, hand, boot) => ({ legC: leg, armC: arm || leg, handC: hand || 'k', bootC: boot || '#2a2016' });
  const ROBE = c => ({ robe: true, pc: c, noCape: 1 });
  const W = (...o) => Object.assign({}, ...o);

  // ===================== GONDOR / NÚMENOR =====================
  const GON = C('#1c1c22', '#8a8e96', '#3a2a1a', '#2a2420');
  const TOWER = W(C('#141418', '#141418', '#2a2a2e', '#141418'), { partsB: 'lo_cape_black' });
  const RANGER = W(C('#3a3226', '#3e4a2c', '#3a2a1a', '#2a2016'), { partsB: 'lo_cape_ranger' });
  const NUM = W(C('#1a3440', '#2e5a66', '#c8a040', '#1a2a30'), { partsB: 'lo_cape_teal' });
  const GSH = { partsN: 'lo_shield_gondor' }, NSH = { partsN: 'lo_shield_numenor' };
  VD.gondor = {
    base: {
      warrior: { look: lk('lo_gondor', 'lo_gondor', 'lo_sword', W(GON, GSH)), d: 'A soldier of Minas Tirith: a tall silver helm, the White Tree on breastplate and shield.' },
      archer: { look: lk('lo_gondor', 'lo_gondor', 'lo_bow', GON), d: 'An archer on the walls of the White City.' },
      rider: { look: lk('lo_gondor', 'lo_tower', 'lo_sword', W(TOWER, { mount: 'steed_gondor' })), d: 'A knight of Gondor on a black-barded warhorse.' },
      A: { look: lk('lo_gondor', 'lo_gondor', 'lo_spear', W(GON, GSH)), ab: ['fortify'], d: 'The backbone of Gondor: spear and White Tree shield, holding the walls of the Rammas Echor.' },
      skirmisher: { look: lk('lo_gondor_open', 'lo_aragorn', 'lo_axe', C('#2a2620', '#3a3228', 'k')), d: 'A woodsman of Lossarnach with a long-hafted axe.' },
      scout: { look: lk('lo_ranger_g', 'lo_ranger', 'lo_bow', RANGER), ab: ['stealth'], d: 'A Ranger of Ithilien, masked and hooded, unseen among the trees.' },
      defender: { look: lk('lo_citadel', 'lo_tower', 'lo_spear', W(TOWER, GSH)), ab: ['guard'], d: 'A Guard of the Citadel: black and silver, with the sea-bird wings of Númenor on his helm.' },
      swordsman: { look: lk('lo_citadel', 'lo_tower', 'lo_sword', TOWER), ab: ['duelist'], d: 'Guardian of the White Tree in the Court of the Fountain.' },
      berserker: { look: lk('lo_gondor_open', 'lo_aragorn', 'lo_axe', W(C('#2a2620', '#3a3228', 'k'), { partsB: 'lo_cape_fur' })), d: 'A hill-man of the Blackroot Vale, fierce and unarmoured.' },
      catapult: { look: model('trebuchet'), ab: ['siege'], d: 'A trebuchet on the tiers of Minas Tirith, hurling masonry back at the besiegers.' },
      knight: { n: 'Knight of Dol Amroth', look: lk('lo_swan', 'lo_swan', 'lo_lance', W(C('#2a4a8a', '#c4cad2', '#c4cad2', '#2a2a30'), { mount: 'steed_swan', partsN: 'lo_shield_swan' })), ab: ['charge'], d: 'Prince Imrahil\'s swan knights in blue and silver.' },
      mystic: { look: lk('lo_faramir', 'lo_healer', 'lo_athelas', ROBE('#e8e4d8')), d: 'A healer of the Houses of Healing with athelas, the kingsfoil.' },
      herald: { look: lk('lo_gondor', 'lo_tower', 'lo_torch', TOWER), ab: ['command', 'farsight'], abx: ['rally'], d: 'Light the beacons! Gondor calls for aid, and the whole realm answers.' },
      warbeast: { look: model('destrier'), ab: ['charge'], d: 'A barded destrier of the royal stables.' },
      crossbowman: { look: lk('lo_gondor', 'lo_gondor', 'lo_xbow', GON), d: 'A crossbowman manning the gates.' },
      ballista: { look: model('gondorbolt'), d: 'A great bolt thrower on the battlements, for fell beasts and trolls alike.' },
      sapper: { look: lk('lo_gondor_open', 'lo_gondor', 'hammer', GON), ab: ['builder'], d: 'An engineer rebuilding the bridges and walls of Osgiliath.' },
      assassin: { look: lk('lo_ranger_g', 'lo_ranger', 'lo_sword', RANGER), ab: ['ambush'], d: 'One of Faramir\'s Rangers, springing an ambush on the Harad road.' },
      glider: { look: model('eagle_small'), ab: ['fly'], d: 'An eagle bearing word from the North.' },
      B: { n: 'Boromir of Gondor', look: lk('lo_boromir', 'lo_boromir', 'lo_sword', W(C('#3a2a1e', '#5a1e1a', '#3a2a1a'), { partsN: 'lo_shield_boromir', partsB: 'lo_cape_fur' })), ab: ['rally', 'martyr'], d: 'Boromir, Captain of the White Tower. He blows the Horn of Gondor and fights on long after he should fall.' },
      S: { look: lk('lo_gandalf_w', null, 'lo_staff_white', W(ROBE('#f4f4f0'), { mount: 'steed_white', big: true })), ab: ['inspire', 'shove'], d: 'Gandalf the White on Shadowfax, lord of all horses. His light drives back the darkness.' },
      FB: { n: 'Tower Guard', look: lk('lo_citadel', 'lo_tower', 'lo_spear', W(TOWER, GSH, { big: true })), ab: ['guard', 'unyielding'], d: 'The Tower Guard of Ecthelion, the last wall before the Citadel.' },
      CH: { look: lk('lo_aragorn', 'lo_elessar', 'lo_anduril', W(C('#22201e', '#80848c', '#4a3220', '#3a281a'), { hero: true, noCape: 1, noSash: 1, bootH: 4.2, skinCol: '#dcb594', partsB: 'lo_cape_strider' })), ab: ['raise'], d: 'Aragorn, son of Arathorn, Isildur\'s heir: once the Ranger Strider, now King Elessar, leading the West to the Black Gate with Andúril, the sword that was broken, reforged. He calls on the Army of the Dead.' },
    },
    variant: {
      warrior: { look: lk('lo_numenor', 'lo_numenor', 'lo_sword', W(NUM, NSH)), d: 'A soldier of Númenor in a sea-green cloak, heir to the greatest kingdom of Men in the Second Age.' },
      archer: { look: lk('lo_numenor', 'lo_numenor', 'lo_bow', NUM), d: 'A Númenórean archer with a great bow of steel that shoots farther than any bow in Middle-earth.' },
      rider: { look: lk('lo_numenor', 'lo_numenor', 'lo_sword', W(NUM, { mount: 'steed_numenor' })), d: 'A Númenórean knight on a tall grey horse bred on the island\'s green pastures.' },
      A: { n: 'Númenórean Marine', look: lk('lo_numenor', 'lo_numenor', 'lo_spear', W(NUM, NSH)), ab: ['fortify'], d: 'A marine of the great Númenórean fleets, trained to hold the deck and the beachhead with spear and shield.' },
      skirmisher: { n: 'Pelargir Javelineer', look: lk('lo_numenor', 'lo_numenor', 'lo_javelins', NUM), d: 'A javelin-thrower from Pelargir, the Númenóreans\' great haven on the coast of Middle-earth.' },
      scout: { n: 'Númenórean Outrider', look: lk('lo_numenor', 'lo_numenor', 'lo_bow', W(NUM, { mount: 'steed_numenor' })), d: 'A mounted Númenórean scout riding far ahead along the coasts of Middle-earth.' },
      defender: { look: lk('lo_numenor', 'lo_pharazon', 'lo_spear', W(NUM, NSH)), ab: ['guard'], d: 'A guard of the King\'s Men, the faction loyal to Ar-Pharazôn, in gilded armour.' },
      swordsman: { n: 'Guard of Armenelos', look: lk('lo_numenor', 'lo_numenor', 'lo_sword', NUM), ab: ['duelist'], d: 'A swordsman of Armenelos, the royal city of Númenor, sworn to the King\'s house.' },
      berserker: { n: 'King\'s Men Zealot', look: lk('lo_numenor', 'lo_pharazon', 'lo_axe', NUM), d: 'A zealot of the King\'s Men, whipped into a fury by Sauron\'s whispers in the temple he raised in Armenelos.' },
      catapult: { look: model('numengine'), ab: ['siege'], d: 'A great Númenórean siege engine, the like of which Middle-earth had never seen.' },
      knight: { look: lk('lo_numenor', 'lo_numenor', 'lo_lance', W(NUM, { mount: 'steed_numenor' })), ab: ['charge'], d: 'A Lord of Andúnië, of the line of Elendil, leading the cavalry at the gallop.' },
      mystic: { look: lk('lo_miriel', null, 'lo_elfstaff', ROBE('#2e5a66')), d: 'One of the Faithful who still honour the Valar and the Elves, healing the wounded and turning hearts back to the light.' },
      herald: { n: 'Herald of Ar-Pharazôn', look: lk('lo_numenor', 'lo_pharazon', 'lo_horn', NUM), ab: ['command'], abx: ['rally'], d: 'A herald of Ar-Pharazôn the Golden, proclaiming the King\'s will with a blast of his horn.' },
      warbeast: { n: 'Númenórean War-Horse', look: model('numhorse'), ab: ['charge'], d: 'A barded Númenórean destrier, heavy enough to break any shield wall.' },
      crossbowman: { n: 'Númenórean Marksman', look: lk('lo_numenor', 'lo_numenor', 'lo_xbow', NUM), d: 'A Númenórean marksman with a crossbow of steel, punching through mail at long range.' },
      ballista: { n: 'Númenórean Bolt-Thrower', look: model('numenbolt'), d: 'A bolt-thrower from the decks of the Númenórean fleet, shooting fell beasts and great birds out of the sky.' },
      sapper: { n: 'Shipwright of Rómenna', look: lk('lo_isildur', 'lo_numenor', 'hammer', NUM), ab: ['builder'], d: 'A shipwright from the eastern haven of Rómenna, as skilled with siege works and bridges as with hulls.' },
      assassin: { n: 'Faithful Spy', look: lk('lo_ranger_g', 'lo_ranger', 'lo_sword', W(RANGER, { partsB: 'lo_cape_teal' })), ab: ['ambush'], d: 'One of the Faithful moving in secret through Armenelos, as Isildur did when he stole a fruit of the White Tree.' },
      glider: { n: 'Eagle of Manwë', look: model('eagle_small'), ab: ['fly'], d: 'One of the Eagles of the Lords of the West, sent out of the sunset as a warning to Númenor.' },
      B: { n: 'Tar-Míriel', look: lk('lo_miriel', 'lo_numenor', 'lo_sword', W(NUM, NSH, { partsB: 'lo_cape_teal' })), ab: ['rally'], d: 'Tar-Míriel, Queen Regent of Númenor, sailing with her fleet to save the Southlands.' },
      S: { n: 'Ar-Pharazôn the Golden', look: lk('lo_pharazon', 'lo_pharazon', 'lo_sword', W(C('#3a2a10', '#c8a040', '#c8a040', '#7a5a1a'), { big: true, partsB: 'lo_cape_red' })), ab: ['command', 'terror'], abx: ['heal', 'splash'], d: 'The proud Golden King of Númenor, who dared to sail against the Undying Lands.', m: { rng: -1 } },
      FB: { n: 'Isildur', look: lk('lo_isildur', 'lo_numenor', 'lo_sword', W(NUM, NSH)), ab: ['duelist'], d: 'Isildur, son of Elendil, who saved the fruit of the White Tree and would one day cut the Ring from Sauron\'s hand.' },
      CH: { look: lk('lo_elendil', 'lo_numenor', 'lo_sword', W(NUM, NSH, { hero: true, noCape: 1, partsB: 'lo_cape_teal' })), ab: ['rally'], abx: ['raise'], d: 'Elendil the Tall, captain of the Faithful, who will found Gondor and Arnor when Númenor falls.' },
    },
  };

  // ===================== MORDOR / ISENGARD =====================
  const ORC = W(C('#2e2620', 'k', 'k', '#2a1e14'), { skinCol: '#6a6e52' });
  const URUK = W(C('#18181a', 'k', '#1e1e20', '#18181a'), { skinCol: '#3a3028' });
  const HAR = W(C('#6a1410', 'k', 'k', '#3a2a1a'), { skinCol: '#8a5a3a' });
  const NAZ = W(C('#101012', '#101012', '#2a2a2e', '#101012'), { skinCol: '#101012' });
  const TROLL = W(C('#5a5a4e', 'k', 'k', 'k'), { skinCol: '#6a6a5a', big: true });
  VD.mordor = {
    base: {
      A: { look: lk('lo_orc', 'lo_orc', 'lo_orcblade', ORC), ab: ['swarm'], d: 'An orc of Mordor: rusty iron, a jagged blade and endless numbers.' },
      archer: { look: lk('lo_orc', 'lo_orc', 'lo_orcbow', ORC), d: 'An orc archer loosing black-feathered arrows.' },
      rider: { look: lk('lo_orc_bare', 'lo_orc', 'lo_orcblade', W(ORC, { mount: 'warg' })), ab: ['pounce'], d: 'An orc astride a snarling warg.' },
      spearman: { look: lk('lo_orc', 'lo_orc', 'lo_orcspear', W(ORC, { partsN: 'lo_shield_orc' })), d: 'Orc spearmen behind crude round shields.' },
      skirmisher: { look: lk('lo_goblin', 'lo_orc', 'lo_orcspear', W(ORC, { small: true, skinCol: '#7a7a5a' })), d: 'A scrawny goblin of the mountains, hurling spears.' },
      scout: { look: lk('lo_orc_bare', 'lo_orc', 'lo_orcblade', ORC), ab: ['sneak'], d: 'An orc tracker sniffing out the trail.' },
      defender: { look: lk('lo_blackuruk', 'lo_uruk_m', 'lo_uruksword', W(ORC, { partsN: 'lo_shield_orc', skinCol: '#3a3a32' })), ab: ['guard'], d: 'A Black Uruk of Barad-dûr, with the Red Eye on its helm.' },
      swordsman: { look: lk('lo_morgul', 'lo_morgul', 'lo_orcblade', W(ORC, { skinCol: '#5a6a58' })), d: 'A pale orc of Minas Morgul.' },
      berserker: { look: lk('lo_orc_bare', 'lo_orc', 'lo_cleaver', W(ORC, { big: true })), d: 'A hulking orc that charges in a frenzy.' },
      catapult: { look: model('orccat'), ab: ['siege'], d: 'An orc catapult flinging rubble, and worse, over the walls.' },
      knight: { n: 'Black Rider', look: lk('lo_nazgul', 'lo_nazgul', 'lo_morgulblade', W(NAZ, { mount: 'steed_black' })), ab: ['terror'], d: 'One of the Nine on a black horse. Its shriek freezes the blood.' },
      mystic: { look: lk('lo_mouth', 'lo_mouth', 'lo_staff_dark', C('#1a1a1c', '#1a1a1c', '#1a1a1c')), ab: ['convert'], d: 'The Mouth of Sauron, speaking for the Dark Lord. Few resist his words.' },
      herald: { n: 'Gothmog', look: lk('lo_gothmog', 'lo_orc', 'lo_cleaver', W(ORC, { skinCol: '#8a8470' })), ab: ['command'], abx: ['rally'], d: 'Gothmog, Lieutenant of Morgul. "The age of Men is over."' },
      warbeast: { look: lk('lo_troll', 'lo_troll_arm', 'lo_trollclub', TROLL), ab: ['shove'], d: 'An armoured siege troll, chained and driven at the gates.' },
      crossbowman: { look: lk('lo_harad', 'lo_harad', 'lo_bow', W(HAR, { partsN: 'lo_shield_harad' })), d: 'A Haradrim archer in red and black from the far South.' },
      ballista: { look: model('grond', { big: true }), ab: ['siege'], d: 'Grond, the Hammer of the Underworld: a wolf-headed ram with fire in its jaws.' },
      sapper: { look: lk('lo_orc_bare', 'lo_orc', 'bomb', W(ORC, { partsB: 'lo_pack_bomb' })), d: 'An orc sapper with a crude charge.' },
      assassin: { look: lk('lo_nazgul', 'lo_nazgul', 'lo_morgulblade', NAZ), ab: ['terror'], d: 'A Nazgûl, a hooded shade with a Morgul-blade.' },
      glider: { look: lk('lo_nazgul', 'lo_nazgul', 'lo_morgulblade', W(NAZ, { mount: 'fellbeast' })), ab: ['terror'], d: 'A Nazgûl on a fell beast, screaming over the battlefield.' },
      B: { look: model('mumak', { big: true }), ab: ['trample'], d: 'A Mûmak of Harad: a living siege tower with Haradrim archers in its howdah.' },
      S: { look: lk('lo_witchking', 'lo_nazgul', 'lo_flail', W(NAZ, { mount: 'fellbeast', big: true })), ab: ['terror'], d: 'The Witch-king of Angmar on his fell beast. No man can kill him.' },
      FB: { look: lk('lo_ologhai', 'lo_troll_arm', 'lo_trollhammer', W(TROLL, { skinCol: '#3a3a36' })), ab: ['unyielding'], d: 'Olog-hai: black trolls bred by Sauron, unafraid of the sun.' },
      CH: { look: lk('lo_sauron', 'lo_sauron', 'lo_mace', W(C('#141416', '#1e1e20', '#1e1e20', '#141416'), { big: true, hero: true, noCape: 1 })), d: 'Sauron, the Dark Lord, in his armour of black iron. One sweep of his mace scatters armies.' },
    },
    variant: {
      A: { look: lk('lo_uruk', 'lo_uruk', 'lo_uruksword', W(URUK, { partsN: 'lo_shield_uruk' })), abx: ['swarm'], ab: ['charge'], d: 'A Uruk-hai of Isengard with the White Hand of Saruman on his helm, bred in the pits beneath Orthanc.' },
      archer: { look: lk('lo_uruk', 'lo_uruk', 'lo_ukxbow', URUK), d: 'A Uruk-hai crossbowman like those who rained bolts on the Deeping Wall.' },
      rider: { look: lk('lo_uruk_bare', 'lo_uruk', 'lo_uruksword', W(URUK, { mount: 'warg' })), ab: ['pounce'], d: 'A Uruk on a snarling warg, one of the pack Saruman sent against the people of Rohan on the road to Helm\'s Deep.' },
      spearman: { n: 'Uruk Spear-bearer', look: lk('lo_uruk', 'lo_uruk', 'lo_pike', W(URUK, { partsN: 'lo_shield_uruk' })), d: 'A Uruk-hai with a long pike, braced in the phalanx.' },
      skirmisher: { n: 'Isengard Orc', look: lk('lo_orc', 'lo_orc', 'lo_orcspear', ORC), d: 'A lesser orc of Isengard hurling spears at the enemy before the Uruk-hai charge.' },
      scout: { n: 'Uruk Tracker', look: lk('lo_uruk_bare', 'lo_uruk_bare', 'lo_uruksword', URUK), ab: ['dash'], d: 'A Uruk-hai tracker who can run for days without rest, like the hunters who chased Merry and Pippin across Rohan.' },
      defender: { look: lk('lo_uruk', 'lo_uruk', 'lo_pike', W(URUK, { partsN: 'lo_shield_uruk' })), ab: ['brace', 'guard'], d: 'A Uruk-hai pikeman in the dense phalanx that marched on the Hornburg.' },
      swordsman: { n: 'Uruk Swordsman', look: lk('lo_uruk', 'lo_uruk', 'lo_uruksword', URUK), d: 'A Uruk-hai with a heavy, cleaver-like sword forged in the furnaces beneath Orthanc.' },
      berserker: { n: 'Uruk Berserker', look: lk('lo_uruk_berserk', 'lo_uruk_bare', 'lo_uruksword', W(URUK, { big: true })), d: 'A Uruk-hai berserker with a white hand smeared across his face, howling for the fight.' },
      catapult: { look: model('isencat'), ab: ['siege'], d: 'A catapult built in the pits of Isengard from the felled trees of Fangorn.' },
      knight: { look: lk('lo_uruk', 'lo_uruk', 'lo_uruksword', W(URUK, { mount: 'warg', partsN: 'lo_shield_uruk' })), ab: ['pounce'], d: 'A Uruk-hai captain on a great warg, leading his raiders from the front.' },
      mystic: { n: 'Gríma Wormtongue', look: lk('lo_wormtongue', 'lo_wormtongue', 'lo_staff_dark', C('#1a1a1c', '#1a1a1c', 'k')), ab: ['convert'], d: 'Gríma Wormtongue, Saruman\'s spy at Edoras, whose poisoned words turn the minds of kings.' },
      herald: { n: 'Uglúk', look: lk('lo_uruk', 'lo_uruk', 'lo_uruksword', W(URUK, { banner: true })), ab: ['command'], abx: ['rally'], d: 'Uglúk, captain of the Uruk-hai who carried off Merry and Pippin, barking orders to keep the hunt moving.' },
      warbeast: { n: 'Isengard Warg Pack', look: { body: 'beast', kind: 'warg', big: true }, ab: ['pounce'], d: 'A pack of wild wargs kennelled at Isengard and loosed on the plains of Rohan.' },
      crossbowman: { n: 'Uruk Arbalester', look: lk('lo_uruk', 'lo_uruk', 'lo_ukxbow', URUK), ab: ['pierce'], d: 'A Uruk-hai with a heavy arbalest that punches through Rohirrim mail.' },
      ballista: { n: 'Isengard Ballista', look: model('isencat'), ab: ['siege'], d: 'A great ballista of Isengard, the kind that shot grappling hooks onto the walls of the Hornburg.' },
      sapper: { n: 'Torch-bearer of Helm\'s Deep', look: lk('lo_uruk_berserk', 'lo_uruk_bare', 'lo_torch', URUK), ab: ['explode'], d: 'The Uruk-hai who ran a burning torch into the culvert beneath the Deeping Wall and blew it apart with Saruman\'s blasting fire.' },
      assassin: { n: 'Uruk Hunter', look: lk('lo_uruk_bare', 'lo_uruk_bare', 'lo_uruksword', URUK), ab: ['ambush'], d: 'A Uruk-hai hunter who stalks his prey through the woods and strikes without warning.' },
      glider: { n: 'Crebain of Dunland', look: model('raven'), ab: ['fly', 'scout'], d: 'A flock of crebain, the black crows of Dunland that spy for Saruman. "Hide!"' },
      B: { n: 'Lurtz', look: lk('lo_lurtz', 'lo_uruk_bare', 'lo_bow', W(URUK, { big: true })), ab: ['pierce'], d: 'Lurtz, the first of the Uruk-hai, who struck down Boromir.' },
      S: { n: 'Blasting Fire of Orthanc', look: model('blastingfire'), ab: ['terror', 'explode', 'siege', 'splash'], abx: ['fly'], d: 'Saruman\'s devilry: an iron bomb that blew open the Deeping Wall.' },
      FB: { n: 'Uruk-hai Phalanx', look: lk('lo_uruk', 'lo_uruk', 'lo_pike', W(URUK, { big: true, partsN: 'lo_shield_uruk' })), ab: ['unyielding', 'brace', 'guard'], abx: ['dash', 'berserk', 'zealous', 'trample', 'regen'], d: 'A wall of Uruk-hai shields and pikes, ten thousand strong, the army that marched on Helm\'s Deep.' },
      CH: { look: lk('lo_saruman', 'lo_saruman', 'lo_staff_saruman', W(ROBE('#f0f0ec'), { hero: true })), ab: ['convert'], abx: ['rebirth'], d: 'Saruman the White of Orthanc, master of Isengard and the Uruk-hai.', rng: 2, proj: 'magic' },
    },
  };

  // ===================== EREBOR / THE IRON HILLS =====================
  const DW = W(C('#5a3a20', '#7a7e86', '#5a3a20', '#3a2a1a'), { small: true, bootH: 3 });
  const IRON = W(C('#4e5258', '#5e6268', '#4a2a1a', '#2a2a2e'), { small: true, bootH: 3 });
  const DSH = { partsN: 'lo_shield_dwarf' }, ISH = { partsN: 'lo_shield_iron' };
  VD.erebor = {
    base: {
      warrior: { look: lk('lo_dwarf', 'lo_dwarf', 'lo_dwarfaxe', W(DW, DSH)), d: 'A dwarf of Erebor in gilded armour, axe in hand.' },
      archer: { look: lk('lo_dwarf_r', 'lo_dwarf', 'lo_dwarfxbow', DW), d: 'A dwarf crossbowman on the ramparts of the Lonely Mountain.' },
      rider: { n: 'Pony Rider of Erebor', look: lk('lo_dwarf_g', 'lo_dwarf', 'lo_dwarfaxe', W(DW, { mount: 'pony' })), d: 'A dwarf on a sturdy pony.' },
      spearman: { look: lk('lo_dwarf', 'lo_dwarf', 'lo_spear', W(DW, DSH)), d: 'Dwarf pikemen locked shoulder to shoulder.' },
      skirmisher: { look: lk('lo_dwarf_r', 'lo_dwarf', 'lo_dwarfaxe', DW), d: 'A dwarf hurling throwing axes.' },
      scout: { look: lk('lo_dwarf_g', 'lo_gimli', 'lo_mattock', DW), ab: ['sneak'], d: 'A delver who knows every tunnel under the mountain.' },
      A: { n: 'Guardian of Erebor', look: lk('lo_dwarf', 'lo_dwarf', 'lo_warhammer', W(DW, DSH)), ab: ['unyielding'], d: 'The shieldwall of Erebor. Dwarves do not retreat.' },
      swordsman: { look: lk('lo_durin', 'lo_durin', 'lo_dwarfaxe', W(DW, DSH)), d: 'A guard of the royal halls, gold-masked.' },
      berserker: { look: lk('lo_thorin', 'lo_gimli', 'lo_gimliaxe', DW), d: 'A grey-bearded Longbeard who fights harder as the blood flows.' },
      catapult: { look: model('dwarfcat'), ab: ['siege'], d: 'A dwarven stone-thrower, as solid as the mountain.' },
      knight: { n: 'Boar Knight of Erebor', look: lk('lo_dwarf', 'lo_dwarf', 'lo_dwarfaxe', W(DW, DSH, { mount: 'warboar' })), ab: ['charge'], d: 'A dwarf lord riding an armoured war boar.' },
      mystic: { look: lk('lo_runekeeper', 'lo_rune', 'lo_runestaff', W(DW, ROBE('#5a4a3a'))), d: 'A keeper of the old runes, mending stone and steel alike.' },
      herald: { look: lk('lo_dwarf_g', 'lo_dwarf', 'lo_horn', DW), ab: ['inspire'], d: 'The great horn of Erebor sounds, and every dwarf charges.' },
      warbeast: { look: model('warboar'), ab: ['charge'], d: 'An armoured war boar of the dwarves.' },
      crossbowman: { n: 'Erebor Arbalester', look: lk('lo_dwarf', 'lo_dwarf', 'lo_dwarfxbow', DW), ab: ['pierce'], d: 'Heavy dwarven crossbows punch through any armour.' },
      ballista: { look: model('dwarfballista'), d: 'A dwarven ballista on an iron mount.' },
      sapper: { look: lk('lo_dwarf_r', 'lo_gimli', 'lo_mattock', DW), ab: ['builder'], d: 'A miner of Erebor with a mattock: he can dig under any wall.' },
      assassin: { look: lk('lo_thorin', 'lo_gimli', 'lo_dwarfaxe', DW), ab: ['ambush'], d: 'A tunnel fighter, bursting from the ground beneath the enemy.' },
      glider: { look: model('raven'), ab: ['fly'], d: 'A raven of Erebor carrying messages, like old Roäc.' },
      B: { n: 'Ram Rider of Erebor', look: lk('lo_dwarf', 'lo_dwarf', 'lo_dwarfaxe', W(DW, { mount: 'ram' })), ab: ['charge'], d: 'Dwarves on great mountain rams, sure-footed on any slope.' },
      S: { look: lk('lo_gimli', 'lo_gimli', 'lo_gimliaxe', W(DW, { small: false, big: true })), ab: ['unyielding'], d: 'Gimli, son of Glóin. "And my axe!"' },
      FB: { look: lk('lo_durin', 'lo_durin', 'lo_mattock', W(DW, DSH, { small: false })), ab: ['guard'], d: 'Durin\'s Guard, the gold-masked bodyguard of the King under the Mountain.' },
      CH: { look: lk('lo_thorin', 'lo_thorin', 'lo_orcrist', W(C('#24345a', '#3a3a3e', '#3a2a1a', '#2a2016'), { small: true, hero: true, noCape: 1, partsB: 'lo_cape_blue', partsN: 'lo_oakshield' })), d: 'Thorin Oakenshield, King under the Mountain, with the elven blade Orcrist.' },
    },
    variant: {
      warrior: { look: lk('lo_ironhills', 'lo_iron', 'lo_mattock', W(IRON, ISH)), d: 'A dwarf of the Iron Hills in heavy iron armour, hardened by life in the far east beyond Erebor.' },
      archer: { look: lk('lo_ironhills', 'lo_iron', 'lo_dwarfxbow', IRON), d: 'An Iron Hills dwarf with a stout crossbow, loosing bolts from behind his kinsmen\'s shields.' },
      rider: { look: lk('lo_ironhills', 'lo_iron', 'lo_dwarfaxe', W(IRON, { mount: 'wargoat' })), ab: ['charge'], d: 'A dwarf on a great mountain goat with curling horns, charging up slopes no horse could climb.' },
      spearman: { look: lk('lo_ironhills_b', 'lo_iron', 'lo_pike', W(IRON, ISH)), ab: ['brace'], d: 'An Iron Hills pikeman of Dáin\'s army, locking his pike with his neighbours\' against the charge.' },
      skirmisher: { n: 'Iron Hills Axe-Hurler', look: lk('lo_ironhills_b', 'lo_iron', 'lo_dwarfaxe', IRON), d: 'An Iron Hills dwarf hurling throwing axes end over end.' },
      scout: { n: 'Iron Hills Scout', look: lk('lo_ironhills', 'lo_iron', 'lo_dwarfaxe', W(IRON, { mount: 'wargoat' })), d: 'A dwarf on a sure-footed goat, scouting the ridges and passes ahead of the army.' },
      A: { look: lk('lo_ironhills', 'lo_iron', 'lo_warhammer', W(IRON, ISH)), ab: ['unyielding'], d: 'The front rank of Dáin Ironfoot\'s army: dwarves with hammers and locked shields who never take a step back.' },
      swordsman: { n: 'Iron Hills Mattock-Man', look: lk('lo_ironhills_b', 'lo_iron', 'lo_mattock', IRON), d: 'A dwarf with a two-handed mattock, swinging it as easily at orcs as at stone.' },
      berserker: { n: 'Iron Hills Berserker', look: lk('lo_dain', 'lo_iron', 'lo_warhammer', IRON), d: 'A wild-bearded dwarf in the mould of Dáin Ironfoot himself, headbutting and hammering through the enemy.' },
      catapult: { look: model('ironcat'), ab: ['siege'], d: 'An iron catapult from the forges of the Iron Hills, flinging stones at the enemy\'s walls.' },
      knight: { look: lk('lo_ironhills', 'lo_iron', 'lo_warhammer', W(IRON, { mount: 'warboar' })), ab: ['charge'], d: 'A dwarf captain on an armoured war-boar, as Dáin Ironfoot rode into the Battle of the Five Armies.' },
      mystic: { n: 'Iron Hills Runesmith', look: lk('lo_runekeeper', 'lo_rune', 'lo_runestaff', W(IRON, ROBE('#4a3a2e'))), d: 'A runesmith who mends armour and spirits alike with the old secret runes of the dwarves.' },
      herald: { n: 'Iron Hills War-Horn', look: lk('lo_ironhills', 'lo_iron', 'lo_horn', IRON), ab: ['inspire'], d: 'A dwarf sounding the great war-horn of the Iron Hills, calling the clans to battle.' },
      warbeast: { n: 'War-Goat Herd', look: { body: 'beast', kind: 'ram', big: true, tint: '#6a5a4a' }, ab: ['charge'], d: 'A herd of great war-goats stampeding down the mountainside.' },
      crossbowman: { n: 'Iron Hills Arbalest', look: lk('lo_ironhills_b', 'lo_iron', 'lo_dwarfxbow', IRON), ab: ['pierce'], d: 'A dwarf with a heavy arbalest that sends bolts through armour.' },
      ballista: { n: 'Spinning-Bolt Ballista', look: model('spinbolt'), ab: ['pierce'], d: 'Dáin\'s spinning-bolt throwers, whose whirling bolts cut through anything in the air or on the ground.' },
      sapper: { n: 'Iron Hills Sapper', look: lk('lo_ironhills_b', 'lo_iron', 'lo_mattock', IRON), ab: ['builder'], d: 'A dwarf miner who tunnels under walls and brings them down from below.' },
      assassin: { n: 'Iron Hills Tunnel Raider', look: lk('lo_ironhills', 'lo_iron', 'lo_dwarfaxe', IRON), ab: ['ambush'], d: 'A dwarf who travels by tunnel and comes up behind the enemy with an axe.' },
      glider: { n: 'Raven of the Iron Hills', look: model('raven'), ab: ['fly'], d: 'A great raven of the mountains carrying messages between the dwarf-holds, like old Roäc of Ravenhill.' },
      B: { n: 'Goat Cavalry', look: lk('lo_ironhills', 'lo_iron', 'lo_pike', W(IRON, { mount: 'wargoat' })), ab: ['charge'], d: 'A charge of dwarves on mountain goats with long pikes, clambering over rocks and walls alike.' },
      S: { n: 'Iron Hills War Chariot', look: model('goatchariot', { big: true }), ab: ['trample', 'charge'], d: 'A war chariot of the Iron Hills drawn by two war-goats, scything through the line.' },
      FB: { n: 'Iron Hills Phalanx', look: lk('lo_ironhills', 'lo_iron', 'lo_pike', W(IRON, ISH, { small: false })), ab: ['brace', 'guard'], d: 'A wall of Iron Hills shields, locked rim to rim, that pushes orcs and elves alike back one step at a time.' },
      CH: { look: lk('lo_dain', 'lo_iron', 'lo_warhammer', W(IRON, { small: false, hero: true, noCape: 1, mount: 'warboar' })), d: 'Dáin Ironfoot, Lord of the Iron Hills, riding to war on his armoured boar.' },
    },
  };

  // ===================== LOTHLÓRIEN / MIRKWOOD =====================
  const GALA = W(C('#5a1a24', '#c8a050', '#5a4a32', '#4a3a2a'), { partsB: 'lo_cape_red' });
  const ELF = W(C('#5a6a5a', '#6a7a6a', 'k', '#4a3a2a'), { partsB: 'lo_cape_grey' });
  const MIRK = W(C('#3e4a28', '#5a6a2a', 'k', '#4a3a2a'), { partsB: 'lo_cape_green' });
  VD.lothlorien = {
    base: {
      warrior: { n: 'Galadhrim Warrior', look: lk('lo_galadhrim', 'lo_galadhrim', 'lo_elfblade', W(GALA, { partsN: 'lo_shield_elf' })), d: 'An elf of Lórien in golden armour and a burgundy cloak.' },
      A: { look: lk('lo_galadhrim', 'lo_galadhrim', 'lo_elfbow', W(GALA, { parts: 'lo_quiver_elf' })), ab: ['farsight'], d: 'The Galadhrim archers who came to Helm\'s Deep. Every arrow finds its mark.' },
      rider: { look: lk('lo_elf', 'lo_elf', 'lo_elfblade', W(ELF, { mount: 'steed_elf' })), d: 'An elven rider on a white horse.' },
      spearman: { look: lk('lo_galadhrim', 'lo_galadhrim', 'lo_glaive', GALA), d: 'An elven spearman with a long glaive.' },
      skirmisher: { look: lk('lo_elf', 'lo_legolas', 'lo_twinknives', ELF), ab: ['dash'], d: 'A quick elven skirmisher with twin knives.' },
      scout: { n: 'Lórien Marchwarden', look: lk('lo_haldir', 'lo_elf', 'lo_elfbow', ELF), ab: ['stealth'], d: 'A marchwarden of the Golden Wood, unseen until the arrow is nocked.' },
      defender: { look: lk('lo_galadhrim', 'lo_galadhrim', 'lo_glaive', W(GALA, { partsN: 'lo_shield_elf' })), ab: ['guard'], d: 'A guard of Caras Galadhon.' },
      swordsman: { look: lk('lo_elf_dark', 'lo_elf', 'lo_elfblade', ELF), ab: ['duelist'], d: 'A blademaster of Rivendell.' },
      berserker: { look: lk('lo_noldor', 'lo_noldor', 'lo_elfblade', W(C('#8a1a24', '#d0a840', '#d0a840', '#5a3a20'), { partsB: 'lo_cape_red' })), d: 'An elf of the Noldor, still burning for vengeance after an age.' },
      catapult: { look: model('elfbolt'), ab: ['siege'], d: 'An elegant elven bolt thrower.' },
      knight: { look: lk('lo_noldor', 'lo_noldor', 'lo_glaive', W(C('#8a1a24', '#d0a840', '#d0a840', '#5a3a20'), { mount: 'steed_elf' })), ab: ['charge'], d: 'A knight of the Last Alliance in gold Noldorin armour.' },
      mystic: { look: lk('lo_elf', null, 'lo_elfstaff', ROBE('#e8e8e0')), d: 'An elven lore-keeper whose songs heal.' },
      herald: { n: 'Elrond Half-elven', look: lk('lo_elrond', 'lo_elrond', 'lo_elfblade', W(C('#5a1a2a', '#5a1a2a', 'k'))), ab: ['command'], abx: ['rally'], d: 'Elrond, Lord of Rivendell, herald of Gil-galad in the Last Alliance.' },
      warbeast: { look: { body: 'beast', kind: 'stag', big: true }, ab: ['charge'], d: 'A great stag of the Golden Wood.' },
      crossbowman: { n: 'Legolas Greenleaf', look: lk('lo_legolas', 'lo_legolas', 'lo_elfbow', W(C('#3e4a2e', '#4a5a36', 'k', '#4a3a2a'), { parts: 'lo_quiver_elf' })), ab: ['pierce'], d: 'Legolas of the Fellowship. "They\'re taking the hobbits to Isengard!"' },
      ballista: { look: model('elfbolt'), d: 'A ballista on a mallorn platform.' },
      sapper: { look: lk('lo_elf', 'lo_elf', 'lo_elfblade', ELF), ab: ['builder'], d: 'A warden of the forest paths.' },
      assassin: { look: lk('lo_haldir', 'lo_elf', 'lo_twinknives', ELF), ab: ['stealth'], d: 'A silent warden, never heard.' },
      glider: { look: lk('lo_elf', 'lo_elf', 'lo_elfbow', W(ELF, { mount: 'eagle' })), ab: ['fly'], d: 'An elf riding one of the Great Eagles.' },
      B: { look: lk('lo_elf_dark', 'lo_noldor', 'lo_lance', W(C('#8a1a24', '#d0a840', '#d0a840', '#5a3a20'), { mount: 'steed_elf' })), ab: ['charge'], d: 'The lancers of Rivendell.' },
      S: { look: model('eagle', { big: true }), ab: ['fly', 'skyshot'], d: 'Gwaihir and the Great Eagles of the Misty Mountains. The eagles are coming!' },
      FB: { n: 'Haldir of Lórien', look: lk('lo_haldir', 'lo_galadhrim', 'lo_elfbow', W(GALA, { parts: 'lo_quiver_elf' })), ab: ['farsight', 'pierce'], d: 'Haldir, marchwarden of Lórien, who led the elves to Helm\'s Deep.' },
      CH: { look: lk('lo_galadriel', 'lo_galadriel', 'lo_phial', W(C('#f0f0f4', '#f0f0f4', 'k', '#e0e0e8'), { hero: true, noCape: 1 })), d: 'Galadriel, Lady of Light, with the light of Eärendil\'s star in her hand.' },
    },
    variant: {
      warrior: { look: lk('lo_mirkwood', 'lo_mirkwood', 'lo_elfblade', MIRK), d: 'A Silvan elf of the Woodland Realm in green and gold, quick with a curved blade.' },
      A: { look: lk('lo_mirkwood', 'lo_mirkwood', 'lo_elfbow', W(MIRK, { parts: 'lo_quiver_elf' })), ab: ['farsight'], d: 'A Mirkwood ranger patrolling the paths of the Greenwood, quick to the bow and wary of strangers.' },
      rider: { look: lk('lo_mirkguard', 'lo_mirkwood', 'lo_glaive', W(MIRK, { mount: 'elk' })), d: 'A Woodland elf riding a great elk through the trees of Mirkwood.' },
      spearman: { n: 'Woodland Spearman', look: lk('lo_mirkguard', 'lo_mirkwood', 'lo_glaive', MIRK), d: 'A Woodland Realm guard with a glaive, braced at the gates of the Elvenking\'s halls.' },
      skirmisher: { n: 'Silvan Skirmisher', look: lk('lo_mirkwood', 'lo_tauriel', 'lo_twinknives', MIRK), ab: ['dash'], d: 'A nimble Silvan elf darting between the trees, throwing knives and vanishing again.' },
      scout: { n: 'Mirkwood Scout', look: lk('lo_mirkwood', 'lo_tauriel', 'lo_elfbow', MIRK), ab: ['stealth'], d: 'A Mirkwood scout who moves through the forest unseen and unheard.' },
      defender: { look: lk('lo_mirkguard', 'lo_mirkwood', 'lo_glaive', W(MIRK, { partsN: 'lo_shield_elf' })), ab: ['guard'], d: 'A guard of the Elvenking\'s halls beneath the hill, standing watch in golden armour.' },
      swordsman: { n: 'Woodland Blade', look: lk('lo_mirkguard', 'lo_mirkwood', 'lo_elfblade', MIRK), ab: ['duelist'], d: 'A Woodland Realm swordsman who fights with a graceful curved blade.' },
      berserker: { n: 'Silvan Avenger', look: lk('lo_tauriel', 'lo_tauriel', 'lo_twinknives', MIRK), d: 'A red-haired Silvan warrior in the mould of Tauriel, throwing herself into the fight with twin knives.' },
      catapult: { n: 'Woodland Bolt-Thrower', look: model('mirkbolt'), ab: ['siege'], d: 'An elven bolt-thrower of the Greenwood, shooting heavy bolts over the treetops.' },
      knight: { look: lk('lo_mirkguard', 'lo_thranduil', 'lo_glaive', W(MIRK, { mount: 'elk' })), ab: ['charge'], d: 'The Elvenking\'s mounted guard on great elks, riding beside Thranduil into battle.' },
      mystic: { look: lk('lo_elf', null, 'lo_elfstaff', ROBE('#5a6a2a')), d: 'A Silvan lorekeeper who heals with herbs and song and calms the hearts of strangers.' },
      herald: { n: 'Herald of Thranduil', look: lk('lo_mirkguard', 'lo_mirkwood', 'lo_horn', MIRK), ab: ['command'], abx: ['rally'], d: 'A herald of the Elvenking, sounding the horn as the Woodland host marches out.' },
      warbeast: { n: 'Great Elk', look: { body: 'beast', kind: 'elk', big: true }, ab: ['charge'], d: 'Thranduil\'s great elk with its vast antlers, scattering orcs like leaves.' },
      crossbowman: { n: 'Mirkwood Sharpshooter', look: lk('lo_mirkwood', 'lo_mirkwood', 'lo_elfbow', MIRK), ab: ['pierce'], d: 'A Mirkwood archer whose arrows can find a spider\'s eye in the dark.' },
      ballista: { n: 'Woodland Ballista', look: model('mirkbolt'), d: 'A Woodland ballista guarding the Greenwood\'s skies against bats and fell birds.' },
      sapper: { n: 'Woodland Warden', look: lk('lo_mirkwood', 'lo_mirkwood', 'lo_elfblade', MIRK), ab: ['builder'], d: 'A warden of the Greenwood who clears paths, builds bridges and burns out spider nests.' },
      assassin: { n: 'Spider-Hunter', look: lk('lo_mirkwood', 'lo_tauriel', 'lo_twinknives', MIRK), ab: ['stealth', 'poison'], d: 'A Mirkwood elf who hunts the forest\'s giant spiders, with knives dipped in their own venom.' },
      glider: { n: 'Eagle of the Greenwood', look: model('eagle_small'), ab: ['fly'], d: 'A great eagle nesting in the mountains above Mirkwood, keeping watch over the forest.' },
      B: { n: 'Tauriel', look: lk('lo_tauriel', 'lo_tauriel', 'lo_twinknives', W(MIRK, { parts: 'lo_quiver_elf' })), ab: ['pounce', 'duelist'], abx: ['charge', 'creep'], d: 'Tauriel, captain of the Woodland guard, quick with bow and knives.' },
      S: { n: 'Legolas, Prince of Mirkwood', look: lk('lo_legolas', 'lo_legolas', 'lo_elfbow', W(C('#3e4a2e', '#4a5a36', 'k', '#4a3a2a'), { parts: 'lo_quiver_elf', big: true })), ab: ['skyshot', 'pierce', 'farsight'], abx: ['fly'], d: 'Legolas Greenleaf, son of Thranduil, the finest archer of the Woodland Realm.', rng: 2 },
      FB: { n: 'Woodland Realm Phalanx', look: lk('lo_mirkguard', 'lo_mirkwood', 'lo_glaive', W(MIRK, { partsN: 'lo_shield_elf' })), ab: ['brace', 'guard'], abx: ['escape'], d: 'The Elvenking\'s host in golden armour, glaives levelled in perfect ranks, as it marched on the Lonely Mountain.', m: { rng: -2, def: 2 } },
      CH: { look: lk('lo_thranduil', 'lo_thranduil', 'lo_elfblade', W(C('#5a1a2a', '#c0c4cc', 'k', '#3a2a1a'), { hero: true, noCape: 1, mount: 'greatelk', partsB: 'lo_cape_red' })), ab: ['duelist'], abx: ['heal', 'stiff', 'freeze'], d: 'Thranduil, the Elvenking, riding his great elk into battle.', m: { rng: -1 } },
    },
  };

  // ===================== ROHAN / DUNLAND =====================
  const ROH = W(C('#4a3a26', '#8a8e96', '#5a3a1e', '#3a2616'), { partsB: 'lo_cape_green' });
  const RSH = { partsN: 'lo_shield_rohan' };
  const DUN = W(C('#4a3a28', '#5a4a38', 'k', '#3a2a1a'), { skinCol: '#d8b090' });
  VD.rohan = {
    base: {
      warrior: { look: lk('lo_rohan', 'lo_rohan', 'lo_rohanspear', W(ROH, RSH)), d: 'A man of the Riddermark on foot, spear and green shield.' },
      archer: { look: lk('lo_rohan_b', 'lo_rohan', 'lo_bow', ROH), d: 'A Rohirrim archer on the Deeping Wall.' },
      A: { look: lk('lo_rohan', 'lo_rohan', 'lo_rohanspear', W(ROH, RSH, { mount: 'steed_rohan' })), ab: ['charge'], d: 'A Rider of Rohan, white horsetail streaming from his helm. Forth, Eorlingas!' },
      spearman: { look: lk('lo_rohan_b', 'lo_rohan', 'lo_rohanspear', W(ROH, RSH)), ab: ['brace'], d: 'A spearman of the Westfold.' },
      skirmisher: { look: lk('lo_rohan', 'lo_rohan', 'lo_javelins', W(ROH, { mount: 'steed_rohan2' })), d: 'A rider hurling javelins at the gallop.' },
      scout: { look: lk('lo_rohan_hair', 'lo_rohan', 'lo_bow', W(ROH, { mount: 'steed_rohan2' })), ab: ['farsight'], d: 'An outrider watching the borders of the Mark.' },
      defender: { look: lk('lo_rohan', 'lo_rohan', 'lo_rohansword', W(ROH, RSH)), ab: ['guard'], d: 'A defender of the Hornburg.' },
      swordsman: { look: lk('lo_rohanguard', 'lo_rohanguard', 'lo_rohansword', W(ROH, RSH, { armC: '#c8a040' })), ab: ['duelist'], d: 'A royal guard of the Golden Hall of Meduseld.' },
      berserker: { n: 'Shieldmaiden of Rohan', look: lk('lo_eowyn', 'lo_eowyn', 'lo_rohansword', W(ROH, RSH)), ab: ['duelist'], d: 'A shieldmaiden like Éowyn. "I am no man!"' },
      catapult: { look: model('dunlandcat'), ab: ['siege'], d: 'An engine on the Deeping Wall.' },
      knight: { look: lk('lo_rohan', 'lo_rohanguard', 'lo_rohanspear', W(ROH, RSH, { mount: 'steed_rohan' })), ab: ['charge', 'trample'], d: 'An éored lancer: a hundred and twenty riders charging as one.' },
      mystic: { look: lk('lo_eowyn', null, 'lo_athelas', ROBE('#6a5a3a')), d: 'A healer of Edoras.' },
      herald: { look: lk('lo_rohan', 'lo_rohan', 'lo_horn', ROH), ab: ['terror', 'inspire'], abx: ['rally'], d: 'The Horn of Helm Hammerhand sounds in the Deep: Rohan takes heart and the enemy quails.' },
      warbeast: { look: model('mearas'), ab: ['charge'], d: 'One of the Mearas, the horses of the kings, swift as the wind.' },
      crossbowman: { look: lk('lo_rohan_b', 'lo_rohan', 'lo_bow', ROH), d: 'An archer of the Hornburg.' },
      ballista: { look: model('rohanbolt'), d: 'A bolt thrower on the Deeping Wall.' },
      sapper: { look: lk('lo_rohan_hair', 'lo_rohan', 'hammer', ROH), ab: ['builder'], d: 'An engineer shoring up the walls of the Hornburg.' },
      assassin: { look: lk('lo_rohan_hair', 'lo_rohan', 'lo_rohansword', W(ROH, { mount: 'steed_rohan2' })), ab: ['ambush'], d: 'A rider who strikes and is gone.' },
      glider: { look: model('eagle_small'), ab: ['fly'], d: 'An eagle carrying word to Edoras.' },
      B: { look: lk('lo_rohan_b', 'lo_rohan', 'lo_bow', W(ROH, { mount: 'steed_rohan' })), ab: ['escape'], d: 'A horse-archer of the Mark, firing at the gallop.' },
      S: { look: model('charge', { big: true }), ab: ['trample', 'charge'], d: 'The Charge of the Rohirrim at the Pelennor Fields. Death!' },
      FB: { n: 'Éomer, Third Marshal', look: lk('lo_eomer', 'lo_rohanguard', 'lo_rohanspear', W(ROH, RSH, { mount: 'steed_rohan' })), ab: ['charge', 'command'], d: 'Éomer, Third Marshal of the Riddermark.' },
      CH: { look: lk('lo_theoden', 'lo_theoden', 'lo_herugrim', W(ROH, RSH, { hero: true, noCape: 1, mount: 'steed_snowmane' })), d: 'Théoden King on Snowmane, Herugrim raised. Ride now, ride to ruin and the world\'s ending!' },
    },
    variant: {
      warrior: { look: lk('lo_dunland', 'lo_dunland', 'lo_club', W(DUN, { partsN: 'lo_shield_dunland' })), d: 'A wild hill-man of Dunland with a club, stirred up by Saruman to burn the villages of the Westfold.' },
      archer: { look: lk('lo_dunland2', 'lo_dunland', 'lo_bow', DUN), d: 'A Dunlending archer shooting down from the hills.' },
      A: { n: 'Dunlending Raider', look: lk('lo_dunland', 'lo_dunland', 'lo_rohanspear', W(DUN, { mount: 'steed_dunland' })), ab: ['charge', 'plunder'], d: 'A Dunlending horseman raiding the farms of the Westfold to take back what the \'Forgoil\', the strawheads of Rohan, stole.' },
      spearman: { n: 'Dunland Spearman', look: lk('lo_dunland2', 'lo_dunland', 'lo_orcspear', W(DUN, { partsN: 'lo_shield_dunland' })), ab: ['brace'], d: 'A Dunland spearman braced against the charge of Rohan\'s horsemen.' },
      skirmisher: { n: 'Dunland Slinger', look: lk('lo_dunland_fur', 'lo_dunland', 'lo_sling', DUN), d: 'A Dunland slinger pelting the enemy with stones from the rocks.' },
      scout: { n: 'Hill Tracker', look: lk('lo_dunland_fur', 'lo_dunland', 'lo_bow', DUN), ab: ['farsight', 'sneak'], d: 'A Dunland hunter who knows every path through the hills.' },
      defender: { look: lk('lo_dunland2', 'lo_dunchief', 'lo_axe', W(DUN, { partsN: 'lo_shield_dunland' })), ab: ['guard'], d: 'A Dunland warrior with a round shield and an axe, holding the line.' },
      swordsman: { n: 'Freca\'s Sworn', look: lk('lo_dunland', 'lo_dunchief', 'lo_rohansword', DUN), d: 'A sworn sword of Freca\'s house, the Dunland-blooded lord who quarrelled with Helm Hammerhand.' },
      berserker: { look: lk('lo_dunland', 'lo_dunland', 'lo_axe', W(DUN, { big: true, partsB: 'lo_cape_fur' })), d: 'A Dunland berserker in a wolf-pelt cloak, raging at the strawheads of Rohan.' },
      catapult: { n: 'Dunland Stone-Thrower', look: model('dunlandcat'), ab: ['siege'], d: 'A crude stone-thrower built by the hill-men to batter the walls of Edoras.' },
      knight: { look: lk('lo_wulf', 'lo_dunchief', 'lo_rohansword', W(DUN, { mount: 'steed_dunland', partsB: 'lo_cape_fur' })), ab: ['charge'], d: 'A Dunlending chieftain in the mould of Wulf, son of Freca, leading his riders against Rohan.' },
      mystic: { look: lk('lo_shaman', null, 'lo_staff_dark', ROBE('#4a3a2a')), ab: ['convert'], d: 'A shaman of the hill-tribes who heals with old charms and stokes the clans\' hatred of Rohan.' },
      herald: { n: 'Dunland War-Horn', look: lk('lo_dunland2', 'lo_dunland', 'lo_horn', DUN), ab: ['terror', 'inspire'], d: 'A war-horn of the hill-clans, booming across the valleys to rally the tribes.' },
      warbeast: { n: 'Dunland Wolfhounds', look: { body: 'beast', kind: 'wolf', big: true, tint: '#5a4a3a' }, ab: ['charge', 'pounce'], d: 'Great wolfhounds of the hill-tribes, loosed on the enemy in a howling pack.' },
      crossbowman: { n: 'Dunland Hunter', look: lk('lo_dunland_fur', 'lo_dunland', 'lo_bow', DUN), d: 'A Dunland hunter with a heavy bow, used to bringing down elk and wolves.' },
      ballista: { n: 'Dunland Bolt-Thrower', look: model('dunbolt'), d: 'A bolt-thrower the Dunlendings built with Saruman\'s help.' },
      sapper: { n: 'Dunland Firebrand', look: lk('lo_dunland', 'lo_dunland', 'lo_torch', DUN), ab: ['burn'], d: 'A Dunlending with a torch, setting fire to the thatched villages of the Westfold.' },
      assassin: { n: 'Dunland Cutthroat', look: lk('lo_dunland_fur', 'lo_dunland', 'lo_twinknives', DUN), ab: ['ambush'], d: 'A Dunland cutthroat creeping into Rohan\'s camps by night with twin knives.' },
      glider: { n: 'Crebain Flock', look: model('raven'), ab: ['fly', 'scout'], d: 'A flock of crebain from Dunland, Saruman\'s spies in the sky.' },
      B: { n: 'Freca, Lord of the West-march', look: lk('lo_freca', 'lo_dunchief', 'lo_axe', W(DUN, { big: true, partsB: 'lo_cape_fur' })), ab: ['shove'], d: 'Freca, the Dunlending lord who challenged Helm Hammerhand.', m: { rng: -1 } },
      S: { n: 'Wulf\'s Mûmak', look: model('wulfmumak', { big: true }), ab: ['charge', 'trample'], d: 'The oliphaunt Wulf brought against Edoras in the War of the Rohirrim.' },
      FB: { n: 'Dunland Host', look: lk('lo_dunland2', 'lo_dunchief', 'lo_axe', W(DUN, { big: true, partsN: 'lo_shield_dunland' })), ab: ['swarm'], d: 'The gathered host of the hill-clans pouring down out of Dunland, as in the Long Winter when Wulf took Edoras.' },
      CH: { look: lk('lo_wulf', 'lo_dunchief', 'lo_rohansword', W(DUN, { hero: true, noCape: 1, partsB: 'lo_cape_fur' })), d: 'Wulf, son of Freca, Lord of the Dunlendings, sworn to vengeance on the House of Helm.' },
    },
  };
})(globalThis.SL = globalThis.SL || {});
