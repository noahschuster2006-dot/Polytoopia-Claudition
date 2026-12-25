/* Other-Verse designs: Middle-earth (see js/data/otherverse.js, applyDesign; the format is described in verse/starwars.js). */
(function (SL) {
  'use strict';
  const VD = SL.VERSE_DESIGN = SL.VERSE_DESIGN || {};
  const VP = SL.VERSE_PROJ = SL.VERSE_PROJ || {};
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
      warrior: { look: lk('lo_numenor', 'lo_numenor', 'lo_sword', W(NUM, NSH)) },
      archer: { look: lk('lo_numenor', 'lo_numenor', 'lo_bow', NUM) },
      rider: { look: lk('lo_numenor', 'lo_numenor', 'lo_sword', W(NUM, { mount: 'steed_numenor' })) },
      A: { n: 'Númenórean Marine', look: lk('lo_numenor', 'lo_numenor', 'lo_spear', W(NUM, NSH)), ab: ['fortify'] },
      skirmisher: { n: 'Pelargir Javelineer', look: lk('lo_numenor', 'lo_numenor', 'lo_javelins', NUM) },
      scout: { n: 'Númenórean Outrider', look: lk('lo_numenor', 'lo_numenor', 'lo_bow', W(NUM, { mount: 'steed_numenor' })) },
      defender: { look: lk('lo_numenor', 'lo_pharazon', 'lo_spear', W(NUM, NSH)), ab: ['guard'] },
      swordsman: { n: 'Guard of Armenelos', look: lk('lo_numenor', 'lo_numenor', 'lo_sword', NUM), ab: ['duelist'] },
      berserker: { n: 'King\'s Men Zealot', look: lk('lo_numenor', 'lo_pharazon', 'lo_axe', NUM) },
      catapult: { look: model('numengine'), ab: ['siege'] },
      knight: { look: lk('lo_numenor', 'lo_numenor', 'lo_lance', W(NUM, { mount: 'steed_numenor' })), ab: ['charge'] },
      mystic: { look: lk('lo_miriel', null, 'lo_elfstaff', ROBE('#2e5a66')) },
      herald: { n: 'Herald of Ar-Pharazôn', look: lk('lo_numenor', 'lo_pharazon', 'lo_horn', NUM), ab: ['command'], abx: ['rally'] },
      warbeast: { n: 'Númenórean War-Horse', look: model('numhorse'), ab: ['charge'] },
      crossbowman: { n: 'Númenórean Marksman', look: lk('lo_numenor', 'lo_numenor', 'lo_xbow', NUM) },
      ballista: { n: 'Númenórean Bolt-Thrower', look: model('numenbolt') },
      sapper: { n: 'Shipwright of Rómenna', look: lk('lo_isildur', 'lo_numenor', 'hammer', NUM), ab: ['builder'] },
      assassin: { n: 'Faithful Spy', look: lk('lo_ranger_g', 'lo_ranger', 'lo_sword', W(RANGER, { partsB: 'lo_cape_teal' })), ab: ['ambush'] },
      glider: { n: 'Eagle of Manwë', look: model('eagle_small'), ab: ['fly'] },
      B: { n: 'Tar-Míriel', look: lk('lo_miriel', 'lo_numenor', 'lo_sword', W(NUM, NSH, { partsB: 'lo_cape_teal' })), ab: ['rally'], d: 'Tar-Míriel, Queen Regent of Númenor, sailing with her fleet to save the Southlands.' },
      S: { n: 'Ar-Pharazôn the Golden', look: lk('lo_pharazon', 'lo_pharazon', 'lo_sword', W(C('#3a2a10', '#c8a040', '#c8a040', '#7a5a1a'), { big: true, partsB: 'lo_cape_red' })), ab: ['terror'], d: 'The proud Golden King of Númenor, who dared to sail against the Undying Lands.' },
      FB: { n: 'Isildur', look: lk('lo_isildur', 'lo_numenor', 'lo_sword', W(NUM, NSH)), ab: ['duelist'] },
      CH: { look: lk('lo_elendil', 'lo_numenor', 'lo_sword', W(NUM, NSH, { hero: true, noCape: 1, partsB: 'lo_cape_teal' })), d: 'Elendil the Tall, captain of the Faithful, who will found Gondor and Arnor when Númenor falls.' },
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
      A: { look: lk('lo_uruk', 'lo_uruk', 'lo_uruksword', W(URUK, { partsN: 'lo_shield_uruk' })), abx: ['swarm'], ab: ['charge'] },
      archer: { look: lk('lo_uruk', 'lo_uruk', 'lo_ukxbow', URUK) },
      rider: { look: lk('lo_uruk_bare', 'lo_uruk', 'lo_uruksword', W(URUK, { mount: 'warg' })), ab: ['pounce'] },
      spearman: { n: 'Uruk Spear-bearer', look: lk('lo_uruk', 'lo_uruk', 'lo_pike', W(URUK, { partsN: 'lo_shield_uruk' })) },
      skirmisher: { n: 'Isengard Orc', look: lk('lo_orc', 'lo_orc', 'lo_orcspear', ORC) },
      scout: { n: 'Uruk Tracker', look: lk('lo_uruk_bare', 'lo_uruk_bare', 'lo_uruksword', URUK), ab: ['dash'] },
      defender: { look: lk('lo_uruk', 'lo_uruk', 'lo_pike', W(URUK, { partsN: 'lo_shield_uruk' })), ab: ['brace', 'guard'] },
      swordsman: { n: 'Uruk Swordsman', look: lk('lo_uruk', 'lo_uruk', 'lo_uruksword', URUK) },
      berserker: { n: 'Uruk Berserker', look: lk('lo_uruk_berserk', 'lo_uruk_bare', 'lo_uruksword', W(URUK, { big: true })) },
      catapult: { look: model('isencat'), ab: ['siege'] },
      knight: { look: lk('lo_uruk', 'lo_uruk', 'lo_uruksword', W(URUK, { mount: 'warg', partsN: 'lo_shield_uruk' })), ab: ['pounce'] },
      mystic: { n: 'Gríma Wormtongue', look: lk('lo_wormtongue', 'lo_wormtongue', 'lo_staff_dark', C('#1a1a1c', '#1a1a1c', 'k')), ab: ['convert'] },
      herald: { n: 'Uglúk', look: lk('lo_uruk', 'lo_uruk', 'lo_uruksword', W(URUK, { banner: true })), ab: ['command'], abx: ['rally'] },
      warbeast: { n: 'Isengard Warg Pack', look: { body: 'beast', kind: 'warg', big: true }, ab: ['pounce'] },
      crossbowman: { n: 'Uruk Arbalester', look: lk('lo_uruk', 'lo_uruk', 'lo_ukxbow', URUK), ab: ['pierce'] },
      ballista: { n: 'Isengard Ballista', look: model('isencat') },
      sapper: { n: 'Torch-bearer of Helm\'s Deep', look: lk('lo_uruk_berserk', 'lo_uruk_bare', 'lo_torch', URUK), ab: ['explode'] },
      assassin: { n: 'Uruk Hunter', look: lk('lo_uruk_bare', 'lo_uruk_bare', 'lo_uruksword', URUK), ab: ['ambush'] },
      glider: { n: 'Crebain of Dunland', look: model('raven'), ab: ['fly', 'scout'] },
      B: { n: 'Lurtz', look: lk('lo_lurtz', 'lo_uruk_bare', 'lo_bow', W(URUK, { big: true })), ab: ['pierce'], d: 'Lurtz, the first of the Uruk-hai, who struck down Boromir.' },
      S: { n: 'Blasting Fire of Orthanc', look: model('blastingfire'), ab: ['explode', 'siege', 'splash'], d: 'Saruman\'s devilry: an iron bomb that blew open the Deeping Wall.' },
      FB: { n: 'Uruk-hai Phalanx', look: lk('lo_uruk', 'lo_uruk', 'lo_pike', W(URUK, { big: true, partsN: 'lo_shield_uruk' })), ab: ['brace', 'guard'] },
      CH: { look: lk('lo_saruman', 'lo_saruman', 'lo_staff_saruman', W(ROBE('#f0f0ec'), { hero: true })), d: 'Saruman the White of Orthanc, master of Isengard and the Uruk-hai.' },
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
      warrior: { look: lk('lo_ironhills', 'lo_iron', 'lo_mattock', W(IRON, ISH)) },
      archer: { look: lk('lo_ironhills', 'lo_iron', 'lo_dwarfxbow', IRON) },
      rider: { look: lk('lo_ironhills', 'lo_iron', 'lo_dwarfaxe', W(IRON, { mount: 'wargoat' })), ab: ['charge'] },
      spearman: { look: lk('lo_ironhills_b', 'lo_iron', 'lo_pike', W(IRON, ISH)), ab: ['brace'] },
      skirmisher: { n: 'Iron Hills Axe-Hurler', look: lk('lo_ironhills_b', 'lo_iron', 'lo_dwarfaxe', IRON) },
      scout: { n: 'Iron Hills Scout', look: lk('lo_ironhills', 'lo_iron', 'lo_dwarfaxe', W(IRON, { mount: 'wargoat' })) },
      A: { look: lk('lo_ironhills', 'lo_iron', 'lo_warhammer', W(IRON, ISH)), ab: ['unyielding'] },
      swordsman: { n: 'Iron Hills Mattock-Man', look: lk('lo_ironhills_b', 'lo_iron', 'lo_mattock', IRON) },
      berserker: { n: 'Iron Hills Berserker', look: lk('lo_dain', 'lo_iron', 'lo_warhammer', IRON) },
      catapult: { look: model('ironcat'), ab: ['siege'] },
      knight: { look: lk('lo_ironhills', 'lo_iron', 'lo_warhammer', W(IRON, { mount: 'warboar' })), ab: ['charge'] },
      mystic: { n: 'Iron Hills Runesmith', look: lk('lo_runekeeper', 'lo_rune', 'lo_runestaff', W(IRON, ROBE('#4a3a2e'))) },
      herald: { n: 'Iron Hills War-Horn', look: lk('lo_ironhills', 'lo_iron', 'lo_horn', IRON), ab: ['inspire'] },
      warbeast: { n: 'War-Goat Herd', look: { body: 'beast', kind: 'ram', big: true, tint: '#6a5a4a' }, ab: ['charge'] },
      crossbowman: { n: 'Iron Hills Arbalest', look: lk('lo_ironhills_b', 'lo_iron', 'lo_dwarfxbow', IRON), ab: ['pierce'] },
      ballista: { n: 'Spinning-Bolt Ballista', look: model('spinbolt'), ab: ['pierce'] },
      sapper: { n: 'Iron Hills Sapper', look: lk('lo_ironhills_b', 'lo_iron', 'lo_mattock', IRON), ab: ['builder'] },
      assassin: { n: 'Iron Hills Tunnel Raider', look: lk('lo_ironhills', 'lo_iron', 'lo_dwarfaxe', IRON), ab: ['ambush'] },
      glider: { n: 'Raven of the Iron Hills', look: model('raven'), ab: ['fly'] },
      B: { n: 'Goat Cavalry', look: lk('lo_ironhills', 'lo_iron', 'lo_pike', W(IRON, { mount: 'wargoat' })), ab: ['charge'] },
      S: { n: 'Iron Hills War Chariot', look: model('goatchariot', { big: true }), ab: ['trample', 'charge'], d: 'A war chariot of the Iron Hills drawn by two war-goats, scything through the line.' },
      FB: { n: 'Iron Hills Phalanx', look: lk('lo_ironhills', 'lo_iron', 'lo_pike', W(IRON, ISH, { small: false })), ab: ['brace', 'guard'] },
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
      warrior: { look: lk('lo_mirkwood', 'lo_mirkwood', 'lo_elfblade', MIRK) },
      A: { look: lk('lo_mirkwood', 'lo_mirkwood', 'lo_elfbow', W(MIRK, { parts: 'lo_quiver_elf' })), ab: ['farsight'] },
      rider: { look: lk('lo_mirkguard', 'lo_mirkwood', 'lo_glaive', W(MIRK, { mount: 'elk' })) },
      spearman: { n: 'Woodland Spearman', look: lk('lo_mirkguard', 'lo_mirkwood', 'lo_glaive', MIRK) },
      skirmisher: { n: 'Silvan Skirmisher', look: lk('lo_mirkwood', 'lo_tauriel', 'lo_twinknives', MIRK), ab: ['dash'] },
      scout: { n: 'Mirkwood Scout', look: lk('lo_mirkwood', 'lo_tauriel', 'lo_elfbow', MIRK), ab: ['stealth'] },
      defender: { look: lk('lo_mirkguard', 'lo_mirkwood', 'lo_glaive', W(MIRK, { partsN: 'lo_shield_elf' })), ab: ['guard'] },
      swordsman: { n: 'Woodland Blade', look: lk('lo_mirkguard', 'lo_mirkwood', 'lo_elfblade', MIRK), ab: ['duelist'] },
      berserker: { n: 'Silvan Avenger', look: lk('lo_tauriel', 'lo_tauriel', 'lo_twinknives', MIRK) },
      catapult: { n: 'Woodland Bolt-Thrower', look: model('mirkbolt'), ab: ['siege'] },
      knight: { look: lk('lo_mirkguard', 'lo_thranduil', 'lo_glaive', W(MIRK, { mount: 'elk' })), ab: ['charge'] },
      mystic: { look: lk('lo_elf', null, 'lo_elfstaff', ROBE('#5a6a2a')) },
      herald: { n: 'Herald of Thranduil', look: lk('lo_mirkguard', 'lo_mirkwood', 'lo_horn', MIRK), ab: ['command'], abx: ['rally'] },
      warbeast: { n: 'Great Elk', look: { body: 'beast', kind: 'elk', big: true }, ab: ['charge'] },
      crossbowman: { n: 'Mirkwood Sharpshooter', look: lk('lo_mirkwood', 'lo_mirkwood', 'lo_elfbow', MIRK), ab: ['pierce'] },
      ballista: { n: 'Woodland Ballista', look: model('mirkbolt') },
      sapper: { n: 'Woodland Warden', look: lk('lo_mirkwood', 'lo_mirkwood', 'lo_elfblade', MIRK), ab: ['builder'] },
      assassin: { n: 'Spider-Hunter', look: lk('lo_mirkwood', 'lo_tauriel', 'lo_twinknives', MIRK), ab: ['stealth', 'poison'] },
      glider: { n: 'Eagle of the Greenwood', look: model('eagle_small'), ab: ['fly'] },
      B: { n: 'Tauriel', look: lk('lo_tauriel', 'lo_tauriel', 'lo_twinknives', W(MIRK, { parts: 'lo_quiver_elf' })), ab: ['duelist'], d: 'Tauriel, captain of the Woodland guard, quick with bow and knives.' },
      S: { n: 'Legolas, Prince of Mirkwood', look: lk('lo_legolas', 'lo_legolas', 'lo_elfbow', W(C('#3e4a2e', '#4a5a36', 'k', '#4a3a2a'), { parts: 'lo_quiver_elf', big: true })), ab: ['pierce', 'farsight'], d: 'Legolas Greenleaf, son of Thranduil, the finest archer of the Woodland Realm.' },
      FB: { n: 'Woodland Realm Phalanx', look: lk('lo_mirkguard', 'lo_mirkwood', 'lo_glaive', W(MIRK, { partsN: 'lo_shield_elf' })), ab: ['brace', 'guard'] },
      CH: { look: lk('lo_thranduil', 'lo_thranduil', 'lo_elfblade', W(C('#5a1a2a', '#c0c4cc', 'k', '#3a2a1a'), { hero: true, noCape: 1, mount: 'greatelk', partsB: 'lo_cape_red' })), d: 'Thranduil, the Elvenking, riding his great elk into battle.' },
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
      warrior: { look: lk('lo_dunland', 'lo_dunland', 'lo_club', W(DUN, { partsN: 'lo_shield_dunland' })) },
      archer: { look: lk('lo_dunland2', 'lo_dunland', 'lo_bow', DUN) },
      A: { n: 'Dunlending Raider', look: lk('lo_dunland', 'lo_dunland', 'lo_rohanspear', W(DUN, { mount: 'steed_dunland' })), ab: ['plunder'] },
      spearman: { n: 'Dunland Spearman', look: lk('lo_dunland2', 'lo_dunland', 'lo_orcspear', W(DUN, { partsN: 'lo_shield_dunland' })) },
      skirmisher: { n: 'Dunland Slinger', look: lk('lo_dunland_fur', 'lo_dunland', 'lo_sling', DUN) },
      scout: { n: 'Hill Tracker', look: lk('lo_dunland_fur', 'lo_dunland', 'lo_bow', DUN), ab: ['sneak'] },
      defender: { look: lk('lo_dunland2', 'lo_dunchief', 'lo_axe', W(DUN, { partsN: 'lo_shield_dunland' })), ab: ['guard'] },
      swordsman: { n: 'Freca\'s Sworn', look: lk('lo_dunland', 'lo_dunchief', 'lo_rohansword', DUN) },
      berserker: { look: lk('lo_dunland', 'lo_dunland', 'lo_axe', W(DUN, { big: true, partsB: 'lo_cape_fur' })) },
      catapult: { n: 'Dunland Stone-Thrower', look: model('dunlandcat'), ab: ['siege'] },
      knight: { look: lk('lo_wulf', 'lo_dunchief', 'lo_rohansword', W(DUN, { mount: 'steed_dunland', partsB: 'lo_cape_fur' })), ab: ['charge'] },
      mystic: { look: lk('lo_shaman', null, 'lo_staff_dark', ROBE('#4a3a2a')), ab: ['convert'] },
      herald: { n: 'Dunland War-Horn', look: lk('lo_dunland2', 'lo_dunland', 'lo_horn', DUN), ab: ['inspire'] },
      warbeast: { n: 'Dunland Wolfhounds', look: { body: 'beast', kind: 'wolf', big: true, tint: '#5a4a3a' }, ab: ['pounce'] },
      crossbowman: { n: 'Dunland Hunter', look: lk('lo_dunland_fur', 'lo_dunland', 'lo_bow', DUN) },
      ballista: { n: 'Dunland Bolt-Thrower', look: model('dunbolt') },
      sapper: { n: 'Dunland Firebrand', look: lk('lo_dunland', 'lo_dunland', 'lo_torch', DUN), ab: ['burn'] },
      assassin: { n: 'Dunland Cutthroat', look: lk('lo_dunland_fur', 'lo_dunland', 'lo_twinknives', DUN), ab: ['ambush'] },
      glider: { n: 'Crebain Flock', look: model('raven'), ab: ['fly', 'scout'] },
      B: { n: 'Freca, Lord of the West-march', look: lk('lo_freca', 'lo_dunchief', 'lo_axe', W(DUN, { big: true, partsB: 'lo_cape_fur' })), ab: ['shove'], d: 'Freca, the Dunlending lord who challenged Helm Hammerhand.' },
      S: { n: 'Wulf\'s Mûmak', look: model('wulfmumak', { big: true }), ab: ['trample'], d: 'The oliphaunt Wulf brought against Edoras in the War of the Rohirrim.' },
      FB: { n: 'Dunland Host', look: lk('lo_dunland2', 'lo_dunchief', 'lo_axe', W(DUN, { big: true, partsN: 'lo_shield_dunland' })), ab: ['swarm'] },
      CH: { look: lk('lo_wulf', 'lo_dunchief', 'lo_rohansword', W(DUN, { hero: true, noCape: 1, partsB: 'lo_cape_fur' })), d: 'Wulf, son of Freca, Lord of the Dunlendings, sworn to vengeance on the House of Helm.' },
    },
  };
})(globalThis.SL = globalThis.SL || {});
