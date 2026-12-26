/* Champions and faction buildings.
   1. CHAMPION: every faction has one named hero with its own way of fighting. A city of level 3 or more
      can recruit it; only one can be alive at a time, and after it falls the faction must wait
      CHAMP_WAIT turns to call it again.
   2. FACTION BUILDING: every faction has an exclusive tech that unlocks a building of its own; the
      building trains a unit nobody else has, and only the city that holds the building can train it.
   3. HOMES: which building trains which unit (SL.homeOf). Levies train anywhere.
   Rows (compact, expanded below):
     FB: [after tech, tech name, building name, building icon, unit name, base class, stats, abilities, look, role]
     CH: [name, base class, stats, abilities, look, how it plays]
   look adds to the base class look; outfit keys: helm, torso, back, hair, hero (see js/render/art_units.js). */
(function (SL) {
  'use strict';
  SL.CHAMP_COST = 12;
  SL.CHAMP_WAIT = 5;
  SL.CHAMP_LEVEL = 2;
  SL.FB_COST = 6;   // a faction building
  SL.SIG_COST = 4;  // a signature unit's own hall

  const FB = {
    valdren: ['sailing', 'Shield Oaths', 'Mead Hall', '🍺', 'Huskarl', 'defender', { atk: 2.5, def: 2.5, hp: 14 }, ['+guard', '+shove'], { weapon: 'axe', shield: true, torso: 'mail', helm: 'open', back: 'cloak' }, 'A sworn axe-guard. Shields the line beside it and shoves attackers off their ground.'],
    ashkari: ['roads', 'Wind Dances', 'Dance Court', '🌀', 'Sand Dancer', 'berserker', { hp: 10, atk: 2.5 }, ['+escape', '+swarm', '-berserk'], { weapon: 'sabre', torso: 'vest', helm: 'band', back: 'sash' }, 'A whirling sabre dancer: strikes, slips away, and hits hardest when friends surround the prey.'],
    tenmori: ['smithing', 'Dojo Discipline', 'Dojo', '⛩', 'Naginata Adept', 'spearman', { atk: 2.5 }, ['+pin', '+dash'], { weapon: 'pike', torso: 'lamellar', helm: 'brim' }, 'Sweeping polearm cuts hamstring the enemy: whatever it hits cannot move next turn.'],
    quilloa: ['mining', 'Mountain Roads', 'Llama Corral', '🦙', 'Llama Packer', 'warrior', { hp: 12, atk: 1, def: 2 }, ['+builder', '+creep', '+mend', '-dash'], { weapon: 'staff', mount: 'llama', torso: 'poncho', helm: 'cap' }, 'A packer with a string of llamas: lays roads over the peaks and tends the troops beside it.'],
    marovia: ['sailing', 'Marine Corps', 'Naval Academy', '⚓', 'Epibates Marine', 'spearman', { def: 2.5 }, ['+swim', '+pin'], { weapon: 'spear', shield: true, torso: 'linen', helm: 'crest' }, 'A boarding marine: wades the shallows and grapples its target, which cannot move next turn.'],
    zambaru: ['archery', 'Hunting Grounds', 'Hunting Kraal', '🦁', 'Lion Stalker', 'skirmisher', { atk: 2, hp: 10 }, ['+swarm', '+ambush'], { weapon: 'javelin', torso: 'bare', helm: 'mane', back: 'javelins' }, 'A pack hunter: deadlier for every friend next to the prey, and from the long grass.'],
    hollenvar: ['farming', 'Militia Charters', 'Guild Hall', '🌾', 'Halberdier', 'spearman', { atk: 2.5, def: 2.5, hp: 12 }, ['+pin', '+guard'], { weapon: 'halberd', torso: 'quilted', helm: 'brim' }, 'Hooks riders down so they cannot move next turn, and steadies the pike square beside it.'],
    ixtaca: ['forestry', 'Canopy Cults', 'Jaguar Temple', '🐆', 'Shadow Jaguar', 'warrior', { hp: 12, atk: 3, def: 1.5, mv: 2 }, ['+stealth', '+pounce', '+ambush', '-fortify'], { body: 'beast', kind: 'jaguar' }, 'A sacred great cat: unseen until it strikes, and it takes no retaliation when it leaps.'],
    seluun: ['riding', 'Remount Herds', 'Horse Yards', '🪢', 'Lasso Rider', 'rider', { atk: 1.5, rng: 2, mv: 2 }, ['+hook', '+pin'], { weapon: 'lasso', torso: 'deel', helm: 'fur' }, 'Lassos a target from two tiles away, drags it in and leaves it unable to move.'],
    koralai: ['aquaculture', 'Net Weaving', 'Net House', '🕸', 'Net Thrower', 'skirmisher', { atk: 1.5 }, ['+swim', '+pin'], { weapon: 'net', torso: 'bare', helm: 'flower', back: 'net' }, 'Casts weighted nets over beach and shallows: the target cannot move next turn.'],
    dravik: ['smithing', 'Fire Lances', 'Foundry', '🔥', 'Firelance Gunner', 'crossbowman', { atk: 2.5 }, ['+burn', '-fortify'], { weapon: 'musket', torso: 'apron', helm: 'kettle', back: 'satchel' }, 'A hand-cannon that sets the target burning, armour and walls notwithstanding.'],
    lumeri: ['rites', 'Ice Lore', 'Ice Shrine', '❄', 'Frost Weaver', 'mystic', { atk: 1.5, rng: 2 }, ['+freeze', '+mend', '-convert', '-stiff'], { weapon: 'staff', robe: true, helm: 'cowl' }, 'Sings frost onto a foe two tiles away and mends the wounded beside her.'],
    ombasi: ['farming', 'Royal Drums', 'Drum Palace', '🥁', 'Talking Drummer', 'herald', { def: 1.5 }, ['+command', '+farsight', '-rally'], { weapon: 'club', drum: true, torso: 'wrapper', helm: 'wrap' }, 'Drums orders across the reeds: every ally within two tiles attacks harder.'],
    tsurai: ['archery', 'Sled Dogs', 'Dog Kennels', '🛷', 'Dog Sled', 'scout', { hp: 10, atk: 1.5, mv: 3 }, ['+creep', '+escape'], { weapon: 'spear', mount: 'wolf', torso: 'parka', helm: 'fur' }, 'A racing dog team: crosses snow, forest and hill at full speed and darts away after a strike.'],
    velloran: ['engineering', 'Pavise Craft', 'Pavise Workshop', '🛡', 'Paviser', 'crossbowman', { def: 2.5, hp: 12 }, ['+guard'], { weapon: 'crossbow', shield: true, torso: 'jack', helm: 'kettle' }, 'Crossbowmen behind great standing shields: a mobile wall for a ranged line.'],
    kethari: ['masonry', 'Cliff Carving', 'Cliff Eyrie', '🦅', 'Hawk Warden', 'archer', { atk: 2 }, ['+farsight', '+skyshot'], { weapon: 'bow', pet: 'hawk', torso: 'vest', helm: 'band' }, 'Spots from the cliffs with a hunting hawk and brings down anything that flies.'],
    pandrel: ['mysticism', 'Iron Palm', 'Bamboo Monastery', '🎋', 'Iron-Palm Monk', 'warrior', { hp: 12, atk: 2, def: 2.5 }, ['+duelist', '+shove', '+escape', '-fortify'], { weapon: 'fist', torso: 'gi', helm: 'bald' }, 'A lone fighter who throws enemies back and strikes out of reach again.'],
    oruvan: ['husbandry', 'Howdah Craft', 'Elephant Stockade', '🐘', 'Howdah Archers', 'warbeast', { hp: 16, atk: 2.5, def: 2, rng: 2 }, ['-charge'], { body: 'beast', kind: 'elephant', howdah: true }, 'A walking archer tower: archers loose from a howdah on a war elephant.'],
    brakka: ['forestry', 'Fen Lore', 'Pole House', '🎣', 'Bog Poler', 'spearman', { atk: 1.5, def: 1.5, rng: 2 }, ['+swim', '+hook', '+sneak', '-brace'], { weapon: 'pole', torso: 'reeds', helm: 'hood' }, 'Poles through fen and reed and hooks enemies two tiles off solid ground into the bog.'],
    gemmora: ['mining', 'Song Crystals', 'Singing Cave', '🔔', 'Crystal Chanter', 'mystic', { atk: 1.5, rng: 2, def: 1.5 }, ['+terror', '+pierce', '-convert', '-stiff'], { weapon: 'orb', robe: true, helm: 'circlet' }, 'Sings a shattering note at a foe two tiles away, piercing armour and shaking its nerve.'],
    haldune: ['sailing', 'Land Sails', 'Sail Yard', '⛵', 'Sand Sailor', 'scout', { mv: 4, atk: 1.5 }, ['+farsight'], { weapon: 'sabre', mount: 'camel', torso: 'vest', helm: 'goggles' }, 'The fastest thing on the dunes, seeing further than any scout.'],
    ilvak: ['aquaculture', 'Ice Holes', 'Kayak Shed', '🛶', 'Kayak Hunter', 'skirmisher', { atk: 2 }, ['+swim', '+tidal', '+hook'], { weapon: 'harpoon', torso: 'parka', helm: 'fur' }, 'Harpoons prey from the water and hauls it in to the edge of the ice.'],
    arrinmar: ['harbors', 'Lantern Watch', 'Grenade Works', '💥', 'Grenadier', 'sapper', { atk: 2, rng: 2, hp: 10 }, ['+splash', '-explode', '-siege'], { weapon: 'bomb', torso: 'coat', helm: 'mitre' }, 'Lobs grenades two tiles: the blast spills onto everything next to the target.'],
    teokan: ['rites', 'Sun Mirrors', 'Sun Pyramid', '☀', 'Mirror Bearer', 'defender', { atk: 2, rng: 2 }, ['+burn'], { weapon: 'mirror', shield: true, torso: 'tabard', helm: 'sunburst' }, 'Focuses the sun from a polished shield and sets a foe two tiles away alight.'],
    mossgarde: ['forestry', 'Outlaw Camps', 'Greenwood Camp', '🏕', 'Quarterstaff Yeoman', 'warrior', { hp: 12, atk: 2, def: 2 }, ['+ambush', '+shove', '+sneak', '-fortify'], { weapon: 'staff', torso: 'jerkin', helm: 'cap' }, 'A greenwood brawler: knocks enemies off the forest road and slips past their lines.'],
    rhunvale: ['rites', 'Stone Circles', 'Stone Circle', '🪨', 'Stone Singer', 'mystic', { atk: 2, rng: 2 }, ['+shove', '+mend', '-convert', '-stiff'], { weapon: 'staff', robe: true, helm: 'antlers' }, 'Hurls stones on a song and knocks the target back; heals the circle at dawn.'],
    kaskara: ['mining', 'Lava Channels', 'Magma Forge', '🌋', 'Fire Dancer', 'berserker', { hp: 10 }, ['+burn', '+martyr', '-zealous'], { weapon: 'torch', torso: 'bare', helm: 'spikes' }, 'Spins blazing chains: sets foes alight and bursts into flame on them when it falls.'],
    yunari: ['roads', 'Silk Factories', 'Silk Bazaar', '🧵', 'Silk Merchant', 'scout', { atk: 1, def: 1.5, mv: 2 }, ['+tribute', '-scout'], { weapon: 'lantern', mount: 'camel', torso: 'silk', helm: 'turban' }, 'Trades along your roads: +1 star a turn while inside your borders.'],
    bellacor: ['masonry', 'Castle Building', 'Castle Keep', '🏰', 'Castellan Guard', 'defender', { def: 3.5, hp: 16 }, ['+guard', '+unyielding'], { weapon: 'mace', shield: true, torso: 'plate', helm: 'closed' }, 'A castle wall on legs: no single blow takes more than 5 health from it.'],
    tamberu: ['hunting', 'Gorilla Pacts', 'Gorilla Grove', '🦍', 'Silverback', 'warrior', { hp: 14, atk: 3, def: 2, cost: 7 }, ['+shove', '+charge', '-fortify'], { body: 'beast', kind: 'ape' }, 'A great ape ally that charges in and hurls enemies back a tile.'],
    aetherion: ['rites', 'Storm Altars', 'Lightning Spire', '⚡', 'Thunder Acolyte', 'mystic', { atk: 2.5, rng: 2, hp: 8 }, ['+splash', '-convert', '-heal', '-stiff'], { weapon: 'bolt', robe: true, helm: 'laurel' }, 'Calls a thunderbolt two tiles away that crackles onto everything beside the target.'],
    skaldheim: ['smithing', 'Valkyrie Oaths', 'Hall of the Slain', '🪽', 'Valkyrie', 'knight', { hp: 12, atk: 3, mv: 2 }, ['+fly', '+inspire', '-persist'], { weapon: 'spear', mount: 'pegasus', torso: 'mail', helm: 'winged' }, 'A winged chooser of the slain: flies over anything and heals its comrades on every kill.'],
    khemetra: ['mysticism', 'Embalming Rites', 'House of Embalming', '⚱', 'Mummy Guard', 'defender', { hp: 16, atk: 2 }, ['+regen', '+terror'], { weapon: 'khopesh', torso: 'wraps', helm: 'wraps' }, 'An undying guard that regenerates and terrifies whatever it strikes.'],
    longwei: ['barter', 'Fire Lance Workshops', 'Firework Workshop', '🎆', 'Fire Lancer', 'spearman', { atk: 2.5 }, ['+burn', '+dash'], { weapon: 'firelance', torso: 'lamellar', helm: 'crest' }, 'A spear with a rocket tube: charges in and sets the enemy burning.'],
    xochital: ['tactics', 'Flower Wars', 'Eagle House', '🌸', 'Captor', 'warrior', { hp: 12, atk: 2 }, ['+pin', '+inspire'], { weapon: 'club', torso: 'quilted', helm: 'eagle' }, 'Fights to take captives: pins whatever it hits, and every kill lifts the warriors around it.'],
    tuathan: ['mysticism', 'Glamours', 'Fairy Mound', '🌙', 'Changeling', 'assassin', { atk: 1, mv: 2, cost: 9 }, ['+convert', '-dash'], { weapon: 'dagger', torso: 'leaves', helm: 'hood' }, 'Wears a stolen face: hidden until adjacent, and its touch turns enemies to your side.'],
    garudan: ['tracking', 'Thermal Riding', 'High Aerie', '🦅', 'Dive Hawk', 'warrior', { hp: 8, atk: 2.5, mv: 2 }, ['+fly', '+pounce', '-fortify'], { weapon: 'spear', wings: true, torso: 'feathers', helm: 'beak' }, 'Folds its wings and dives: flies over anything and takes no retaliation from a stoop.'],
    atlantar: ['aquaculture', 'Tidal Engines', 'Coral Palace', '🐚', 'Tide Shaman', 'mystic', { atk: 2 }, ['+swim', '+tidal', '+shove', '-convert', '-stiff'], { weapon: 'trident', robe: true, helm: 'shellcrown' }, 'Throws a wave that knocks the target back; stronger and swifter in the water.'],
    titanforge: ['smithing', 'Giant\'s Anvil', 'Titan Anvil', '⛰', 'Boulder Hurler', 'archer', { hp: 14, atk: 2.5, def: 1.5 }, ['+shove', '-dash'], { weapon: 'boulder', big: true, torso: 'bare', helm: 'circlet' }, 'A young giant who hurls boulders that knock the target back a tile.'],
    kitsuneya: ['rites', 'Shrine Bells', 'Fox Shrine', '🔔', 'Kitsune Illusionist', 'mystic', { atk: 1.5, rng: 2 }, ['+stealth', '+terror', '-convert', '-stiff'], { weapon: 'orb', robe: true, helm: 'foxmask' }, 'Unseen until adjacent; its illusions leave the target too frightened to hit hard.'],
    necrovar: ['mysticism', 'Grave Pits', 'Ossuary', '💀', 'Bone Reaper', 'swordsman', { hp: 12 }, ['+raise', '+persist', '-dash'], { weapon: 'scythe', torso: 'bones', helm: 'skull' }, 'Reaps on and on: strikes again after a kill and every kill rises as a Thrall.'],
    infernus: ['archery', 'Hellfire Pits', 'Brimstone Pit', '🔥', 'Brimstone Spitter', 'archer', { atk: 2 }, ['+burn'], { weapon: 'orb', torso: 'bare', helm: 'devil' }, 'Spits burning brimstone two tiles: the target keeps burning for two turns.'],
    vorgoth: ['riding', 'Troll Pits', 'Troll Pen', '👹', 'Cave Troll', 'warrior', { hp: 18, atk: 3, def: 1.5, cost: 8 }, ['+regen', '+shove', '-dash', '-fortify'], { weapon: 'club', big: true, torso: 'bare', helm: 'tusks' }, 'A regenerating brute that swats enemies backwards.'],
    sanguine: ['rites', 'Blood Courts', 'Blood Manor', '🍷', 'Night Duelist', 'swordsman', { hp: 12, atk: 3 }, ['+duelist', '+lifesteal', '+escape', '-dash'], { weapon: 'rapier', torso: 'doublet', helm: 'highcollar' }, 'A vampire fencer: fights alone, drinks what it deals and steps away.'],
    blightspawn: ['farming', 'Sewer Warrens', 'Plague Warren', '🐀', 'Rat Swarm', 'warrior', { hp: 6, atk: 2, def: 1, cost: 3 }, ['+swarm', '+poison', '+sneak', '-fortify'], { body: 'beast', kind: 'rat', swarm: true }, 'A tide of rats: cheap, poisonous and far deadlier in numbers.'],
    hexmire: ['mysticism', 'Cauldron Brewing', 'Witch Cauldron', '🧪', 'Toad Hexer', 'mystic', { atk: 1.5, rng: 2 }, ['+poison', '+pin', '-convert', '-stiff'], { weapon: 'orb', robe: true, helm: 'witch', pet: 'toad' }, 'Hexes a foe two tiles away: poisoned and rooted to the spot.'],
    gloomreach: ['tracking', 'Brood Pits', 'Brood Nest', '🕷', 'Brood Spider', 'warrior', { hp: 10, atk: 2.5, def: 1.5, mv: 2 }, ['+pin', '+poison', '+creep', '-fortify'], { body: 'beast', kind: 'spider' }, 'A spider bred for war: webs and poisons its prey and climbs any terrain.'],
    dreadforge: ['engineering', 'Flame Engines', 'War Foundry', '🏭', 'Flame Trooper', 'crossbowman', { atk: 2 }, ['+burn', '+splash', '-pierce'], { weapon: 'flamer', torso: 'plate', helm: 'gasmask', back: 'tank' }, 'Sprays fire two tiles: the target burns and the flames spill onto its neighbours.'],
    abyssal: ['aquaculture', 'Deep Calls', 'Drowned Temple', '🐙', 'Grasping Horror', 'warrior', { hp: 12, atk: 2, def: 1.5, rng: 2 }, ['+hook', '+swim', '+tidal', '-dash'], { body: 'serpent', tint: '#3a6a6a', tentacled: true }, 'Tentacles that reach two tiles and drag the victim towards the deep.'],
    voidborn: ['mysticism', 'Rift Gates', 'Rift Spire', '🌀', 'Void Walker', 'assassin', { atk: 2.5 }, ['+drain', '+creep', '+escape', '-stealth'], { weapon: 'orb', torso: 'void', helm: 'halo' }, 'Steps through rifts across any ground; every hit eats a star from the enemy.'],
    sylvanari: ['archery', 'Moonwells', 'Moonwell', '🌙', 'Moon Priestess', 'mystic', { hp: 10 }, ['+mend', '+farsight', '-convert'], { weapon: 'staff', robe: true, helm: 'circlet' }, 'Keeps watch from afar and mends every elf beside her at dawn.'],
    durgrim: ['mining', 'Tunnel Engines', 'Tunnel Works', '⛏', 'Tunnel Sapper', 'sapper', { hp: 10, def: 1.5 }, ['+builder', '+creep', '-explode'], { weapon: 'pick', torso: 'apron', helm: 'kettle', back: 'pack' }, 'Digs roads through hills and blasts gates: builds roads and doubles damage on cities.'],
    faelight: ['rites', 'Dream Dust', 'Glow Meadow', '✨', 'Dream Moth', 'warrior', { hp: 8, atk: 1.5, mv: 2 }, ['+fly', '+pin', '+sneak', '-fortify'], { body: 'bird', kind: 'moth', tint: '#c8a8ff', small: true }, 'A giant moth that scatters sleep-dust: its target cannot move next turn.'],
    drakmoor: ['riding', 'Wyrm Lore', 'Dragon Roost', '🐉', 'Fire Drake', 'rider', { hp: 12, atk: 2.5, mv: 2 }, ['+fly', '+burn', '-escape'], { body: 'dragon', tint: '#c84a1a', small: true }, 'A young drake: flies over anything and leaves what it bites burning.'],
    cogsprocket: ['engineering', 'Clockwork Labs', 'Gadget Lab', '🔧', 'Repair Bot', 'defender', { hp: 12, atk: 1, def: 2 }, ['+mend', '+builder', '-fortify'], { body: 'construct', kind: 'bot', tint: '#c08a3a' }, 'Patches up the machines and troops beside it and lays roads as it goes.'],
    merrowyn: ['sailing', 'Kelp Gardens', 'Coral Barracks', '🪸', 'Coral Knight', 'swordsman', { hp: 14 }, ['+swim', '+tidal', '+guard'], { weapon: 'trident', torso: 'coral', helm: 'fins', shield: true }, 'Armoured in living coral: holds the shallows and shields its neighbours.'],
    rimehold: ['mining', 'Rime Quarries', 'Ice Forge', '🧊', 'Glacier Giant', 'warrior', { hp: 18, atk: 3, def: 2, cost: 9 }, ['+freeze', '+shove', '-dash', '-fortify'], { weapon: 'club', big: true, torso: 'furs', helm: 'icecrown' }, 'A young frost giant: freezes what it hits and smashes it a tile backwards.'],
    oakenkin: ['forestry', 'Seed Groves', 'Elder Grove', '🌳', 'Root Lasher', 'defender', { atk: 2, def: 2.5 }, ['+pin', '+regen', '-fortify'], { body: 'treant', small: true, roots: true }, 'Lashes out with roots that hold the target where it stands.'],
    prismari: ['mining', 'Prism Lenses', 'Prism Spire', '🔷', 'Lens Focuser', 'archer', { atk: 2.5, rng: 3, def: 0.5 }, ['+pierce', '+stiff', '-dash'], { weapon: 'orb', body: 'golem', small: true, tint: '#f8f0a0' }, 'Focuses sunlight through a crystal lens: hits three tiles away, straight through armour.'],
    burrowmere: ['farming', 'Pantry Clubs', 'Village Kitchen', '🥧', 'Hearth Cook', 'mystic', { hp: 10, def: 1.5 }, ['+mend', '+inspire', '-convert', '-stiff'], { weapon: 'ladle', small: true, torso: 'apron', helm: 'curly' }, 'Feeds the troops: allies beside the cook heal every morning, and more after a victory.'],
  };

  const CH = {
    valdren: ['Hroth the Rune-Bear', 'warrior', { hp: 26, atk: 3.5, def: 3 }, ['+trample', '+regen', '+unyielding', '-fortify'], { body: 'beast', kind: 'bear', runes: true, tint: '#5a3a22' }, 'An enchanted war-bear carved with glowing runes. Wades into the line, tramples, and shrugs off any single blow.'],
    ashkari: ['Sahra of the Seven Winds', 'knight', { hp: 20, atk: 4, def: 2 }, ['+escape', '+sneak'], { weapon: 'sabre', mount: 'camel', torso: 'silk', helm: 'veil' }, 'A raiding queen on a white camel: strikes, rides off and ignores every zone of control.'],
    tenmori: ['Kensei Hayaru', 'swordsman', { hp: 18, atk: 4.5, def: 2.5 }, ['+persist', '+duelist'], { weapon: 'katana', torso: 'lamellar', helm: 'kabuto' }, 'A sword saint who fights alone: chains kill after kill and parries better with no one beside him.'],
    quilloa: ['Inti Condor-Heart', 'archer', { hp: 18, atk: 3, def: 2, rng: 3 }, ['+farsight', '+creep'], { weapon: 'sling', torso: 'poncho', helm: 'sunburst', back: 'cloak' }, 'A slinger who climbs any peak and hits three tiles away, seeing further still.'],
    marovia: ['Strategos Kallion', 'herald', { hp: 20, atk: 3, def: 3.5 }, ['+command', '+guard', '-rally'], { weapon: 'spear', shield: true, torso: 'linen', helm: 'crest', back: 'cloak' }, 'A general in the front rank: every ally within two tiles attacks harder and his neighbours defend better.'],
    zambaru: ['Kitoro Lionmane', 'rider', { hp: 20, atk: 4, def: 2 }, ['+pounce', '+inspire', '-escape'], { weapon: 'spear', mount: 'lion', torso: 'bare', helm: 'mane' }, 'Rides a great lion: leaps on prey without reply, and each kill heals the pride around him.'],
    hollenvar: ['Old Brannoch the Scythe', 'swordsman', { hp: 24, atk: 3.5, def: 3 }, ['+unyielding', '+guard', '-dash'], { weapon: 'scythe', torso: 'quilted', helm: 'brim', big: true }, 'A giant of a farmer who will not move: no blow takes more than 5 from him, and he shields his neighbours.'],
    ixtaca: ['Itzel Jade-Fang', 'warrior', { hp: 18, atk: 4, def: 2 }, ['+ambush', '+terror', '+persist', '+stealth'], { weapon: 'macana', torso: 'pelt', helm: 'jaguar' }, 'A jaguar priestess who stalks unseen, strikes from the trees and leaves the survivors shaking.'],
    seluun: ['Batu Skyshooter', 'rider', { hp: 18, atk: 3.5, def: 1.5, rng: 3, mv: 3 }, ['+farsight'], { weapon: 'bow', mount: 'horse', torso: 'deel', helm: 'fur' }, 'Shoots three tiles from the saddle at full gallop, then rides away.'],
    koralai: ['Tavake Wave-Rider', 'warrior', { hp: 20, atk: 4, def: 2 }, ['+swim', '+tidal', '+persist', '-fortify'], { weapon: 'sharkclub', torso: 'bare', helm: 'flower' }, 'A surf champion with a shark-tooth club: deadliest in the water, and never stops after a kill.'],
    dravik: ['Thane Borrik Anvilfist', 'swordsman', { hp: 22, atk: 4, def: 3 }, ['+shove', '+siege', '+unyielding', '-dash'], { weapon: 'hammer', torso: 'plate', helm: 'horned', beard: true }, 'Hammers down gates and garrisons and knocks defenders out of their walls.'],
    lumeri: ['Aino Lakesong', 'mystic', { hp: 18, atk: 1, def: 2.5 }, ['+mend', '+rebirth', '-convert'], { weapon: 'kantele', robe: true, helm: 'hood' }, 'A singer whose song heals the army; if she falls, she rises again from the lake.'],
    ombasi: ['Queen Adaeze River-Mother', 'rider', { hp: 22, atk: 3.5, def: 2.5 }, ['+swim', '+trample', '+inspire', '-escape'], { weapon: 'spear', mount: 'hippo', torso: 'wrapper', helm: 'crown' }, 'Rides a river hippo through reed and flood, trampling as she goes.'],
    tsurai: ['Old Ulla Frostcrow', 'mystic', { hp: 18, atk: 2, def: 2, rng: 2 }, ['+freeze', '+farsight', '-convert', '-stiff'], { weapon: 'staff', robe: true, helm: 'fur', pet: 'raven' }, 'A tundra shaman: freezes a foe two tiles away, and her raven sees far.'],
    velloran: ['Lucio Vane, Condottiere', 'swordsman', { hp: 18, atk: 4, def: 2.5 }, ['+duelist', '+escape', '+drain'], { weapon: 'rapier', torso: 'doublet', helm: 'beret', back: 'cloak' }, 'A mercenary fencer who ransoms every hit: steals a star each time he strikes.'],
    kethari: ['Tahlee Red-Sky', 'glider', { hp: 16, atk: 3.5, def: 1.5, mv: 3 }, ['+farsight'], { mount: 'bird', weapon: 'spear', torso: 'vest', helm: 'band' }, 'Rides a giant canyon hawk: flies anywhere, sees far, strikes and wheels away.'],
    pandrel: ['Master Lohan Stillwater', 'warrior', { hp: 20, atk: 3.5, def: 3 }, ['+unyielding', '+mend', '+escape', '-fortify'], { weapon: 'staff', torso: 'gi', helm: 'bald', beard: true }, 'An old staff master: no blow gets through, and his calm mends those beside him.'],
    oruvan: ['Prince Anantar', 'rider', { hp: 24, atk: 3.5, def: 3, mv: 1 }, ['+command', '+trample', '-escape'], { weapon: 'spear', mount: 'elephant', torso: 'silk', helm: 'crown' }, 'Commands from a white war elephant: tramples and drives his army on.'],
    brakka: ['Granny Mirewort', 'mystic', { hp: 18, atk: 2, def: 2, rng: 2 }, ['+poison', '+stealth', '+mend', '-convert', '-stiff'], { weapon: 'lantern', robe: true, helm: 'hood' }, 'A bog witch with a marsh-light: unseen in the reeds, she poisons foes and tends her folk.'],
    gemmora: ['Opaline the Lapidary', 'defender', { hp: 24, atk: 3, def: 3.5 }, ['+unyielding', '+guard', '+regen'], { weapon: 'hammer', shield: true, torso: 'gems', helm: 'circlet' }, 'Armoured in cut gems: regenerates, shields her neighbours and turns every heavy blow.'],
    haldune: ['Captain Idris Sandwake', 'scout', { hp: 18, atk: 3.5, def: 2, mv: 3 }, ['+plunder', '+farsight'], { weapon: 'sabre', mount: 'camel', torso: 'coat', helm: 'goggles' }, 'A treasure-hunting sand captain: +3 stars for every kill, and he sees far.'],
    ilvak: ['Sila Seal-Hide', 'warrior', { hp: 20, atk: 3, def: 2.5, rng: 2 }, ['+hook', '+swim', '+persist', '-fortify'], { weapon: 'harpoon', torso: 'parka', helm: 'fur' }, 'A legendary harpooner who throws two tiles, drags the prey in and keeps hunting after a kill.'],
    arrinmar: ['Admiral Corwen Brightwater', 'archer', { hp: 18, atk: 3.5, def: 2.5 }, ['+command', '+pierce', '+farsight', '-dash'], { weapon: 'musket', torso: 'coat', helm: 'tricorn' }, 'Commands the line with pistol and spyglass: allies within two tiles attack harder.'],
    teokan: ['High Priestess Killa', 'mystic', { hp: 18, atk: 0, def: 2.5 }, ['+mend', '+farsight'], { weapon: 'staff', robe: true, helm: 'sunburst', gold: true }, 'Converts the enemy to the sun, heals her army and watches from afar.'],
    mossgarde: ['Wren Ashfletch, the Outlaw Bow', 'archer', { hp: 18, atk: 3.5, def: 2, rng: 3 }, ['+stealth', '+drain', '+ambush', '-fortify'], { weapon: 'bow', torso: 'jerkin', helm: 'feathercap', back: 'quiver' }, 'The outlaw of the greenwood: unseen, shoots three tiles from the trees and robs a star with every arrow.'],
    rhunvale: ['Cernach the Antlered', 'warrior', { hp: 22, atk: 4, def: 2.5 }, ['+ambush', '+inspire', '+regen'], { weapon: 'spear', torso: 'woad', helm: 'antlers' }, 'The horned king of the old woods: regenerates, fights fiercest from the forest and heals his warband with every kill.'],
    kaskara: ['Ashmother Vulka', 'berserker', { hp: 22, atk: 4 }, ['+burn', '+unyielding'], { weapon: 'axe', big: true, torso: 'bare', helm: 'spikes' }, 'A lava-veined giantess: her axe sets foes alight and she grows deadlier as she bleeds.'],
    yunari: ['Lady Meiran of the Lantern Road', 'scout', { hp: 18, atk: 2, def: 2.5, mv: 3 }, ['+tribute', '+mend', '+farsight', '-scout'], { weapon: 'lantern', mount: 'camel', torso: 'silk', helm: 'veil' }, 'A caravan matriarch: earns a star a turn at home, sees far and mends those beside her.'],
    bellacor: ['Sir Aldric of the Bell', 'knight', { hp: 22, atk: 4, def: 3, mv: 2 }, ['+command', '+guard', '+charge', '-persist'], { weapon: 'lance', mount: 'horse', torso: 'plate', helm: 'great', back: 'cloak' }, 'A bell-helmed knight: charges hard, shields his neighbours and drives on everyone within two tiles.'],
    tamberu: ['Chief Obanjo Thunderdrum', 'herald', { hp: 22, atk: 3, def: 2.5 }, ['+command', '+inspire', '-guard'], { weapon: 'club', drum: true, torso: 'bare', helm: 'feather' }, 'His war drum carries for miles: every ally within two tiles attacks harder.'],
    aetherion: ['Astraia the Stormborn', 'mystic', { hp: 20, atk: 3, def: 2, rng: 2 }, ['+fly', '+splash', '+rebirth', '-convert', '-heal', '-stiff'], { weapon: 'bolt', wings: true, robe: true, helm: 'laurel' }, 'A winged demigoddess who throws lightning that spills over the target, and rises again if struck down.'],
    skaldheim: ['Ulfgar Bear-Shirt', 'berserker', { hp: 22, atk: 4 }, ['+persist', '+regen'], { weapon: 'axe', torso: 'bearskin', helm: 'bearhead' }, 'A berserker in a bear\'s hide: regenerates, grows wilder as he bleeds and never stops after a kill.'],
    khemetra: ['Priest-King Ankhemet', 'mystic', { hp: 20, atk: 2.5, def: 2.5 }, ['+raise', '+command', '-convert', '-stiff', '-heal'], { weapon: 'khopesh', robe: true, helm: 'nemes', gold: true }, 'Raises those he slays as servants and drives the army within two tiles.'],
    longwei: ['General Shen Cloudspear', 'knight', { hp: 22, atk: 4, def: 2.5 }, ['+command', '+regen', '-persist'], { weapon: 'guandao', mount: 'qilin', torso: 'lamellar', helm: 'crest' }, 'Rides a qilin at the head of the army: regenerates and drives everyone within two tiles.'],
    xochital: ['Quetza the Feathered', 'warrior', { hp: 20, atk: 3.5, def: 2 }, ['+fly', '+burn', '+regen', '-fortify'], { weapon: 'macana', wings: true, torso: 'feathers', helm: 'quetzal' }, 'An avatar of the feathered serpent: flies, regenerates and sets its prey ablaze with sunfire.'],
    tuathan: ['Niamra the Erl-Queen', 'archer', { hp: 18, atk: 3, def: 2 }, ['+stealth', '+terror', '+rebirth', '-fortify'], { weapon: 'bow', torso: 'leaves', helm: 'circlet', back: 'cloak' }, 'The hollow-hill queen: unseen, her arrows leave the target terrified, and she returns once from death.'],
    garudan: ['Suparna Sun-Wing', 'warrior', { hp: 20, atk: 3.5, def: 2, mv: 2 }, ['+fly', '+farsight', '+persist', '-fortify'], { weapon: 'spear', wings: true, torso: 'feathers', helm: 'beak', gold: true }, 'Soars over anything, sees far, and strikes again after every kill.'],
    atlantar: ['Prince Thalassor', 'rider', { hp: 22, atk: 3.5, def: 2.5 }, ['+swim', '+tidal', '+command', '-escape'], { weapon: 'trident', mount: 'seahorse', torso: 'scale', helm: 'shellcrown' }, 'Rides a war-seahorse through the shallows and drives every ally within two tiles.'],
    titanforge: ['Kronar the Mountain-Born', 'swordsman', { hp: 28, atk: 4, def: 3 }, ['+unyielding', '+shove', '+trample', '-dash'], { weapon: 'hammer', big: true, torso: 'plate', helm: 'circlet' }, 'A full-grown titan: tramples, knocks enemies flying, and no single blow hurts him much.'],
    kitsuneya: ['Kurenai Ninefold', 'mystic', { hp: 18, atk: 3, def: 2, rng: 2 }, ['+stealth', '+burn', '+escape', '-convert', '-stiff', '-heal'], { weapon: 'orb', robe: true, helm: 'foxmask', tail: true }, 'A nine-tailed fox: unseen, sets foes burning with foxfire from two tiles and slips away.'],
    necrovar: ['Morvath the Lich-King', 'mystic', { hp: 22, atk: 2.5, def: 2.5 }, ['+raise', '+command', '+rebirth', '-convert', '-stiff', '-heal'], { weapon: 'staff', robe: true, helm: 'skull', gold: true }, 'Raises the slain, drives his legions within two tiles and returns once from the grave.'],
    infernus: ['Xarathon, Lord of Cinders', 'berserker', { hp: 24, atk: 4 }, ['+burn', '+terror', '+lifesteal'], { weapon: 'trident', big: true, torso: 'bare', helm: 'devil', wings: true }, 'A pit lord whose trident sets foes ablaze, terrifies them and feeds him their life.'],
    vorgoth: ['Warboss Grashnak', 'berserker', { hp: 24, atk: 4 }, ['+terror', '+persist', '+command'], { weapon: 'cleaver', big: true, torso: 'plate', helm: 'tusks' }, 'Chains kill after kill, terrifies survivors and drives the horde within two tiles.'],
    sanguine: ['Countess Isolde Vey', 'swordsman', { hp: 20, atk: 3.5, def: 2.5 }, ['+fly', '+lifesteal', '+terror', '-dash'], { weapon: 'rapier', wings: true, torso: 'gown', helm: 'highcollar' }, 'Flies on bat wings, drinks deep from every wound and leaves the survivor trembling.'],
    blightspawn: ['Plaguelord Skritch', 'mystic', { hp: 20, atk: 2.5, def: 2, rng: 2 }, ['+poison', '+terror', '+regen', '-convert', '-stiff', '-heal'], { weapon: 'censer', robe: true, helm: 'ratears', tail: true }, 'Swings a plague censer at foes two tiles away: poisoned and terrified.'],
    hexmire: ['Mother Grimtallow', 'mystic', { hp: 18, atk: 2.5, def: 2, rng: 2 }, ['+poison', '+splash', '-convert', '-stiff', '-heal'], { weapon: 'cauldron', robe: true, helm: 'witch' }, 'Hurls bubbling brew two tiles: it splashes poison over everything around the target.'],
    gloomreach: ['Arachnessa the Weaver', 'rider', { hp: 20, atk: 3.5, def: 2 }, ['+pin', '+poison', '+stealth', '+creep', '-escape'], { weapon: 'web', mount: 'spider', torso: 'silk', helm: 'eyes' }, 'Rides the brood-mother: unseen, webs and poisons her prey and climbs anything.'],
    dreadforge: ['Overseer Kaul Ironmaw', 'swordsman', { hp: 26, atk: 3.5, def: 3.5 }, ['+unyielding', '+command', '+siege', '-dash'], { weapon: 'hammer', big: true, torso: 'plate', helm: 'gasmask' }, 'An iron-masked warden: breaks cities, drives the legions within two tiles and shrugs off heavy blows.'],
    abyssal: ['The Drowned Prophet', 'mystic', { hp: 20, atk: 2.5, def: 2.5, rng: 2 }, ['+terror', '+hook', '+swim', '-convert', '-stiff', '-heal'], { weapon: 'orb', robe: true, helm: 'tentacles' }, 'Drags foes in with grasping tentacles from two tiles away and fills them with dread.'],
    voidborn: ['The Starless Herald', 'mystic', { hp: 20, atk: 3, def: 2, rng: 2 }, ['+drain', '+terror', '+rebirth', '-convert', '-stiff', '-heal'], { weapon: 'orb', robe: true, helm: 'halo', glow: '#b08aff' }, 'Eats a star with every hit, terrifies its prey and returns once from the void.'],
    sylvanari: ['Ilvanor Starshot', 'archer', { hp: 18, atk: 3.5, def: 2, rng: 3 }, ['+pierce', '+persist'], { weapon: 'bow', torso: 'leaves', helm: 'circlet', back: 'quiver' }, 'Shoots three tiles straight through armour, and shoots again after a kill.'],
    durgrim: ['King Brokkar Deepbeard', 'defender', { hp: 24, atk: 3, def: 3.5 }, ['+unyielding', '+guard', '+command'], { weapon: 'axe', shield: true, torso: 'plate', helm: 'crown', beard: true }, 'The dwarf king holds the line: shields his neighbours, drives his host and turns every heavy blow.'],
    faelight: ['Queen Lirabelle Glimmerwing', 'mystic', { hp: 16, atk: 2, def: 2 }, ['+fly', '+mend', '+stealth', '-convert'], { weapon: 'wand', wings: true, robe: true, helm: 'tiara', small: true }, 'A pixie queen: flies unseen and heals her court every morning.'],
    drakmoor: ['Dragonlord Varka Emberclaw', 'knight', { hp: 22, atk: 4, def: 2.5, mv: 2 }, ['+fly', '+burn', '+command', '-persist'], { weapon: 'lance', mount: 'wyvern', torso: 'scale', helm: 'dragonhelm' }, 'Flies a great drake that sets its prey burning, and drives every ally within two tiles.'],
    cogsprocket: ['Professor Gearwhistle', 'catapult', { hp: 24, atk: 3.5, def: 2.5, rng: 2, mv: 2 }, ['+splash', '+unyielding'], { body: 'construct', kind: 'walker', tint: '#3a7ad0', pilot: true }, 'Pilots a walking steam-mech that lobs shells over two tiles, splashing the neighbours.'],
    merrowyn: ['Queen Nerissa Pearlsong', 'mystic', { hp: 18, atk: 2, def: 2, rng: 2 }, ['+freeze', '+mend', '+swim', '-convert', '-stiff'], { weapon: 'orb', robe: true, helm: 'tiara', tail: true }, 'Sings a frozen note at foes two tiles away and heals the pod beside her.'],
    rimehold: ['Jarl Hrimgar Frostbeard', 'berserker', { hp: 26, atk: 4 }, ['+freeze', '+plunder', '+terror', '-zealous'], { weapon: 'axe', big: true, torso: 'furs', helm: 'icecrown', beard: true }, 'A frost-giant jarl who freezes, terrifies and plunders: +3 stars for every kill.'],
    oakenkin: ['Grandfather Oakheart', 'defender', { hp: 30, atk: 3, def: 3.5 }, ['+regen', '+unyielding', '+mend', '-fortify'], { body: 'treant', big: true }, 'The oldest tree in the wood: regenerates, heals its saplings and turns every heavy blow.'],
    prismari: ['The Radiant Facet', 'defender', { hp: 24, atk: 3, def: 3, rng: 2 }, ['+splash', '+farsight', '+guard'], { body: 'golem', tint: '#ff9ae0', big: true }, 'A living prism that fires refracted beams two tiles: they splash onto the target\'s neighbours.'],
    burrowmere: ['Bramble Hollowfoot', 'archer', { hp: 16, atk: 3, def: 2 }, ['+stealth', '+sneak', '+persist', '-fortify'], { weapon: 'sling', small: true, torso: 'waistcoat', helm: 'curly', back: 'pack' }, 'A small hero with a big sling: unseen, slips past enemy lines and shoots again after a kill.'],
  };
  SL.FB_ROWS = FB; SL.CH_ROWS = CH;

  const abApply = (base, ch) => { const s = new Set(base); for (const c of ch || []) { if (c[0] === '-') s.delete(c.slice(1)); else s.add(c.replace('+', '')); } return [...s]; };
  const famHall = { tribe: 'Lodge', myth: 'Shrine', evil: 'Den', fantasy: 'Guildhall' };
  SL.FACTION_BUILDINGS = {}; // 'fb:<fid>' and 'sig:<fid>' entries, shaped like SL.CITY_BUILDINGS
  // the building that trains a class
  const CLASS_HOME = {};
  for (const k in SL.CITY_BUILDINGS) CLASS_HOME[SL.CITY_BUILDINGS[k].cls] = k;
  SL.CLASS_HOME = CLASS_HOME;

  SL.buildHeroes = function () {
    for (const f of SL.FACTION_LIST) {
      const T = SL.treeFor(f.id);
      // ---- the faction building, its tech and its unit ----
      const r = FB[f.id];
      if (r) {
        const [after, tname, bname, bicon, uname, bt, st, ch, look, role] = r;
        let req = after;
        if (T.hidden.has(req)) req = T.exclusive;
        while (req && T.locked.has(req)) req = SL.TECHS[req].req;
        const R = SL.TECHS[req] || SL.TECHS[f.tech];
        const tid = f.id + '_fb';
        SL.TECHS[tid] = { name: tname, tier: Math.min(5, R.tier + 1), branch: R.branch, req: req || f.tech, desc: SL.U.tidy('✦ Build the ' + bname + ' in a city to train ' + (/,|s$|Company$|Squad$/.test(uname) ? uname : uname + 's') + ' there.'), faction: f.id, building: 'fb:' + f.id };
        T.names[tid] = tname; T.cost[tid] = T.cost[req] || 1; T.exclusives.push(tid);
        const base = SL.UNITS[bt];
        const u = Object.assign({}, base, st, { id: f.id + '_fbu', name: uname, ab: abApply(base.ab, ch), look: Object.assign({}, base.look, look), faction: f.id, baseType: bt, unique: true, fbUnit: true, tech: tid, role });
        if (u.look.body && u.look.body !== 'humanoid' && !look.weapon) delete u.look.weapon;
        if (look.mount && u.look.body && !look.body) { delete u.look.body; delete u.look.kind; if (!look.small) delete u.look.small; }
        if (look.body === 'beast' || look.body === 'serpent' || look.body === 'dragon' || look.body === 'bird' || look.body === 'construct' || look.body === 'treant' || look.body === 'golem') { delete u.look.mount; delete u.look.shield; delete u.look.robe; }
        u.cost = st.cost != null ? st.cost : Math.min(9, Math.max(3, SL.priceUnit(base, u)));
        SL.UNITS[u.id] = u; f.fbUnit = u;
        SL.FACTION_BUILDINGS['fb:' + f.id] = { name: bname, icon: bicon, tech: tid, cost: SL.FB_COST, unit: u.id, faction: f.id, look: 'faction', fb: true };
      }
      // ---- a hall for a signature unit its class's building cannot train ----
      const B = f.uniqueB, home = CLASS_HOME[B.baseType];
      if (!home || SL.CITY_BUILDINGS[home].tech !== B.tech) {
        SL.FACTION_BUILDINGS['sig:' + f.id] = { name: B.name + ' ' + famHall[f.cat], icon: '✦', tech: B.tech, cost: SL.SIG_COST, unit: B.id, faction: f.id, look: 'faction', sig: true };
        B.home = 'sig:' + f.id;
      } else B.home = home;
      // ---- the champion ----
      const c = CH[f.id];
      if (c) {
        const [name, bt, st, ch, look, blurb] = c;
        const base = SL.UNITS[bt];
        const u = Object.assign({}, base, { hp: 20 }, st, { id: f.id + '_champ', name, ab: abApply(base.ab, ch.concat(['+hero'])), look: Object.assign({}, base.look, look, { hero: true }), faction: f.id, baseType: bt, unique: true, champion: true, tech: null, blurb, cost: SL.CHAMP_COST });
        if (look.body && look.body !== 'humanoid') { delete u.look.weapon; delete u.look.mount; delete u.look.shield; delete u.look.robe; }
        else if (look.mount && u.look.body) { delete u.look.body; delete u.look.kind; if (!look.small) delete u.look.small; }
        SL.UNITS[u.id] = u; f.champion = u;
      }
    }
  };
  SL.buildHeroes();

  // the building that trains a unit type for a faction: null for levies and champions
  SL.homeOf = function (type) {
    const d = SL.UNITS[type]; if (!d) return null;
    if (d.champion || d.super || d.summon) return null;
    if (d.fbUnit) return 'fb:' + d.faction;
    if (d.home) return d.home;
    const cls = d.baseType || type;
    if (SL.LEVY.has(cls)) return null;
    return CLASS_HOME[cls] || null;
  };
  // any building's description (class building, signature hall or faction building)
  SL.buildingDef = k => SL.CITY_BUILDINGS[k] || SL.FACTION_BUILDINGS[k] || null;
  // what a building trains for a faction
  SL.buildingTrains = function (k, fid) {
    const b = SL.buildingDef(k); if (!b) return [];
    if (b.unit) return [b.unit];
    return SL.rosterFor(fid).filter(t => SL.homeOf(t) === k);
  };
})(globalThis.SL = globalThis.SL || {});
