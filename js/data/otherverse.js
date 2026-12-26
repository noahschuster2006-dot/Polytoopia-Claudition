/* Other-Verse: themed worlds from favourite stories, each with its own factions, leaders, troops and maps.
   A private fan mode: these factions only appear in Other-Verse games (never in the normal faction lists).
   Every faction row carries everything the normal sixty have, in one place:
     the faction row (as in js/data/factions.js), its troop kit and class names, its research (one replaced tech and
     two extra ones), its own building and unit, its Leader, oath, wonder, quirks, doomsday weapon, city names,
     and its Variant: a reskin into a related faction of the same world, earned by winning with it. */
(function (SL) {
  'use strict';
  const U = SL.U;
  const N = s => { const o = {}; for (const kv of s.split(';')) { const i = kv.indexOf(':'); if (i > 0) o[kv.slice(0, i).trim()] = kv.slice(i + 1).trim(); } return o; };

  SL.VERSES = {
    marvel:   { name: 'Marvel Universe', icon: '🦸', blurb: 'Earth\'s Mightiest Heroes, the Mad Titan, the Realm Eternal, a band of space outlaws and the iron-fisted monarch of Latveria.', mapType: 'continents', water: ['#4fb3e0', '#2b74b8'] },
    starwars: { name: 'Star Wars Galaxy', icon: '🌌', blurb: 'A galaxy far, far away: the Empire, the Rebellion, the Hutt crime clans and the warriors of Mandalore. The seas between the land are the void between worlds.', mapType: 'archipelago', water: ['#2a3a6a', '#141c3a'] },
    lotr:     { name: 'Middle-earth', icon: '💍', blurb: 'The War of the Ring: Gondor, Mordor, the Dwarves, the Elves and the horse-lords of Rohan.', mapType: 'pangea', water: ['#5aa8c8', '#2e6a98'] },
    wh40k:    { name: 'The 41st Millennium', icon: '💀', blurb: 'In the grim darkness of the far future there is only war: the Imperium, the Orks, Chaos, the Aeldari and the Tyranid swarm.', mapType: 'continents', water: ['#4a7a6a', '#24443e'] },
    toys:     { name: 'Toy Soldiers', icon: '🪖', blurb: 'Little plastic armies at war across the backyard, the sandbox, the patio and the garage. Puddles are the seas.', mapType: 'lakes', water: ['#6ad0f8', '#3a9ad8'] },
  };
  SL.VERSE_ORDER = ['marvel', 'starwars', 'lotr', 'wh40k', 'toys'];
  // the look each world's doomsday weapon takes is in js/data/endgame.js (SL.DOOM_LOOK, by world)

  // ------------------------------------------------------------------ factions
  const R = [];
  const V = o => R.push(o);

  // =================== MARVEL ===================
  V({ id: 'avengers', verse: 'marvel', n: 'The Avengers', cat: 'myth', fam: 'hero', persona: 'oathkeeper', lore: 'Earth\'s Mightiest Heroes, assembled to fight the foes no single hero could withstand.',
    c: ['#2a4ab0', '#d02a2a', '#f1c9a5'], head: 'helm', city: 'neon', mount: 'skimmer', b: ['#8ab070', 'round', '#3a7a3a', '#9aa0a8', .2, .12, .05],
    tech: 'riding', trait: 'phalanx', ai: [.5, .4, .6],
    A: ['warrior', 'S.H.I.E.L.D. Agent', { def: 1.5 }, ['+escape'], { weapon: 'blaster', helm: 'beret', torso: 'jack' }],
    B: ['glider', 'Iron Legion Drone', { atk: 2.5, hp: 10 }, ['+fly', '+pierce'], { body: 'construct', kind: 'gyro', tint: '#b8241a' }, 'aeronautics'],
    S: ['The Incredible Hulk', { hp: 60 }, ['+trample', '+berserk', '+terror'], { body: 'giant', weapon: 'fist', skinCol: '#5aa83a', tint: '#6a3a8a', head: 'curly' }],
    L: ['Infinity Saga Finale', '#1a2a6a', '#f2c230', '#ffe680', 'sparkle', ['cape', 'glowEyes', 'gold']],
    kit: ['Avengers', 'blaster', 'blaster', 'ape', 'skimmer', 'archer,herald', N('warrior:S.H.I.E.L.D. Agent;archer:S.H.I.E.L.D. Marksman;rider:Hover-Bike Agent;spearman:Shield Trooper;skirmisher:Widow Operative;scout:Quinjet Scout;defender:Riot Guard;swordsman:Wakandan Warrior;berserker:Gamma Brute;catapult:Stark Rocket Battery;knight:Iron Patriot;mystic:Sorcerer of Kamar-Taj;herald:Avengers Liaison;warbeast:Wakandan War Rhino;crossbowman:Hawkeye Trainee;ballista:Repulsor Cannon;sapper:Ant-Sized Saboteur;assassin:Black Widow Agent;glider:Falcon Wing-Pilot')],
    ex: ['leadership', 'Avengers Assemble', 'atk'],
    ex2: [['tactics', 'Stark Industries', { cityStar: 1, cls: { machine: { atk: 0.5 } } }, '+1★ per city (up to 4); machines +0.5 attack.'], ['mysticism', 'Kamar-Taj Training', { cls: { mystic: { hp: 4 } }, grant: [['mystic', 'farsight']] }, 'Mystics +4 health and see further.']],
    fb: ['engineering', 'Stark Tech', 'Avengers Tower', '🏙', 'Iron Man Armour', 'knight', { hp: 18, atk: 3.5, def: 3, mv: 2, rng: 2 }, ['+fly', '+splash', '-charge'], { body: 'construct', kind: 'walker', tint: '#c0201a' }, 'A flying suit of Stark armour that fires repulsor blasts two tiles.'],
    ch: ['Captain America', 'defender', { hp: 28, atk: 3.5, def: 4 }, ['+guard', '+rally', '+inspire', '+command', '+unyielding'], { weapon: 'shieldstar', shield: true, torso: 'plate', helm: 'capcowl' }, 'The First Avenger. His shield guards the line, his voice rallies it, and he never stays down.'],
    oath: ['treaties', 2, 'Avengers Assemble: be at peace or allied with 2 factions'], wonder: ['Avengers Compound', 'muster', 'tower'],
    quirk: ['Assemble!', 'all', '+def0.25', 'I Can Do This All Day', 'regen'], doom: 'Infinity Snap',
    cities: ['New York', 'Wakanda', 'Avengers Compound', 'Sokovia', 'Kamar-Taj', 'Stark Tower', 'Brooklyn', 'Washington', 'Triskelion', 'Malibu', 'Queens', 'Birnin Zana', 'Sanctum Sanctorum', 'Asgard Norway'],
    variant: { n: 'The X-Men', leader: 'Professor X', c: ['#f2c230', '#1a2a6a', '#f1c9a5'], head: 'visor', lore: 'Mutants sworn to protect a world that fears and hates them.',
      units: N('warrior:Mutant Recruit;archer:Optic Blaster;rider:Blackbird Pilot;defender:Colossus Trainee;mystic:Psychic Student;knight:X-Jet Strike;assassin:Wolverine Clone;scout:Nightcrawler Scout;berserker:Berserker Mutant'),
      a: 'X-Men Recruit', b: 'Sentinel Hunter', s: 'Phoenix Force', fb: 'Cerebro Unit',
      cities: ['Xavier\'s School', 'Genosha', 'Krakoa', 'Westchester', 'Muir Island', 'Danger Room', 'Salem Center', 'Utopia', 'Avalon', 'The Savage Land'] } });

  V({ id: 'thanosrealm', verse: 'marvel', n: 'Thanos\' Black Order', cat: 'evil', fam: 'cosmic', persona: 'conqueror', lore: 'The Mad Titan\'s armies, who cross the stars to balance the universe by force.',
    c: ['#5a3a8a', '#f2c230', '#9a8ab0'], head: 'visor', city: 'monolith', mount: 'voidbeast', b: ['#a07a6a', 'dead', '#5a3a3a', '#6a5060', .1, .3, -.05],
    tech: 'hunting', trait: 'horde', ai: [.95, .3, .7],
    A: ['warrior', 'Outrider', { hp: 9, mv: 2 }, ['+swarm', '+dash'], { body: 'beast', kind: 'warg', tint: '#3a3a3a' }],
    B: ['rider', 'Chitauri Glider', { atk: 2.5 }, ['+fly', '+escape'], { weapon: 'spear', mount: 'skimmer' }, 'riding'],
    S: ['Leviathan', { mv: 2 }, ['+fly', '+splash', '+carry'], { body: 'serpent', tint: '#6a6a7a' }],
    L: ['The Snap', '#2a1a3a', '#f2c230', '#ffcc33', 'sparkle', ['gold', 'glowEyes', 'cape']],
    kit: ['Chitauri', 'spear', 'blaster', 'warg', 'skimmer', 'warrior,berserker', N('warrior:Outrider;archer:Chitauri Blaster;rider:Chitauri Chariot;spearman:Chitauri Lancer;skirmisher:Sakaaran Raider;scout:Chitauri Scout;defender:Black Order Guard;swordsman:Sakaaran Mercenary;berserker:Chitauri Gorilla;catapult:Sanctuary Battery;knight:Black Order Champion;mystic:Ebony Disciple;herald:Black Order Herald;warbeast:Chitauri Beast;crossbowman:Sakaaran Gunner;ballista:Sanctuary II Cannon;sapper:Chitauri Bombardier;assassin:Proxima\'s Blade;glider:Chitauri Skiff')],
    ex: ['conquest', 'Perfectly Balanced', 'raidStars'],
    ex2: [['warcraft', 'Children of Thanos', { cls: { sig: { atk: 0.5, hp: 2 } } }, 'Signature units +0.5 attack and +2 health.'], ['cartography', 'Sanctuary II', { vision: 1, cheap: { mounted: 1 } }, 'All units +1 vision; mounted units cost 1 less.']],
    fb: ['leadership', 'The Black Order', 'Sanctuary Throne', '🪐', 'Ebony Maw', 'mystic', { hp: 14, atk: 2.5, rng: 2 }, ['+terror', '+freeze', '-heal'], { robe: true, weapon: 'orb', helm: 'hood' }, 'A telekinetic disciple who holds enemies fast and fills them with dread.'],
    ch: ['Thanos, the Mad Titan', 'berserker', { hp: 34, atk: 4.5, def: 3.5 }, ['+terror', '+drain', '+command', '+unyielding', '+splash'], { weapon: 'gauntlet', big: true, torso: 'plate', helm: 'crown', tint: '#8a6aa0' }, 'Inevitable. A titan in golden armour whose gauntlet crushes armies, terrifies the brave and drains the strength of all around him.'],
    oath: ['kills', 6, 'Balance the Universe: defeat 6 enemy units'], wonder: ['Sanctuary II', 'fury', 'spire'],
    quirk: ['Endless Swarm', 'melee', '+hp1', 'Inevitable', 'terror'], doom: 'The Snap',
    cities: ['Titan', 'Sanctuary', 'Vormir', 'Knowhere Outpost', 'Sakaar Gate', 'Chitauri Prime', 'Torfa', 'Zen-Whoberi', 'Black Order Hold', 'Garden', 'Morag Ruins', 'Xandar Front'],
    variant: { n: 'The Kree Empire', leader: 'Ronan the Accuser', c: ['#2a4a8a', '#6ae0ff', '#4a7ad0'], head: 'visor', lore: 'The militant Kree, ruled by the Supreme Intelligence, who judge the galaxy with fire.',
      units: N('warrior:Kree Soldier;archer:Kree Rifleman;rider:Kree Skyfighter;defender:Accuser Guard;knight:Kree Commander;mystic:Supreme Speaker;berserker:Kree Zealot'), a: 'Necrocraft Swarm', b: 'Kree Starfighter', s: 'Dark Aster', fb: 'Korath the Pursuer',
      cities: ['Hala', 'Kree-Lar', 'Dark Aster', 'Pama', 'Supreme Intelligence', 'Kree Outpost'] } });

  V({ id: 'asgard', verse: 'marvel', n: 'Asgard', cat: 'myth', fam: 'north', persona: 'guardian', lore: 'The Realm Eternal, home of the Aesir, defended by the All-Father and his sons.',
    c: ['#c9a227', '#c02a2a', '#f1d9b5'], head: 'wingedhelm', city: 'citadel', mount: 'horse', b: ['#9ac080', 'pine', '#2f6b4a', '#c8c8d0', .25, .2, .1],
    tech: 'fishing', trait: 'sanctified', ai: [.55, .5, .5],
    A: ['swordsman', 'Einherjar', { hp: 15, atk: 3 }, ['+unyielding'], { weapon: 'sword', shield: true, helm: 'wingedhelm' }],
    B: ['knight', 'Valkyrie', { mv: 2 }, ['+fly', '+persist'], { weapon: 'spear', mount: 'pegasus' }, 'chivalry'],
    S: ['The Destroyer', {}, ['+splash', '+siege'], { body: 'construct', kind: 'walker', tint: '#8a8a94' }],
    L: ['Ragnarok Arena', '#2a2a3a', '#ff6a2a', '#ffb040', 'lightning', ['wingedhelm', 'cape', 'glowEyes']],
    kit: ['Asgardian', 'sword', 'bow', 'bear', 'pegasus', 'swordsman,knight', N('warrior:Asgardian Warrior;archer:Asgardian Archer;rider:Asgardian Horseman;spearman:Spear of Odin;skirmisher:Axe Thrower;scout:Bifrost Scout;defender:Shieldwall Guard;swordsman:Einherjar;berserker:Berserker of the Nine Realms;catapult:Asgardian War Engine;knight:Valkyrie Rider;mystic:Seidr Sorceress;herald:Heimdall\'s Horn;warbeast:Fenris Wolf;crossbowman:Royal Archer;ballista:Bifrost Lance;sapper:Dwarf of Nidavellir;assassin:Shadow of Loki;glider:Skiff Rider')],
    ex: ['theology', 'Bifrost', 'vision'],
    ex2: [['smithing', 'Uru Forges', { cls: { melee: { atk: 0.5 } } }, 'Melee units +0.5 attack (forged in Nidavellir).'], ['sailing', 'Asgardian Skiffs', { boatMv: 1, boatDef: 1 }, 'Boats +1 move and +1 defence.']],
    fb: ['rites', 'Sorcery of Frigga', 'Frigga\'s Hall', '🔮', 'Seidr Mage', 'mystic', { hp: 12, atk: 2, rng: 2 }, ['+freeze', '+mend'], { robe: true, weapon: 'staff', helm: 'circlet' }, 'Weaves Frigga\'s magic: holds foes in place and mends allies.'],
    ch: ['Thor, God of Thunder', 'swordsman', { hp: 30, atk: 4.5, def: 3, rng: 2 }, ['+splash', '+fly', '+pierce', '+command'], { weapon: 'hammer', cape: true, torso: 'plate', helm: 'wingedhelm' }, 'Mjolnir strikes two tiles away with chain lightning that splashes to neighbours, and the Odinson flies where he will.'],
    oath: ['level', 4, 'Worthy of the Throne: raise a city to level 4'], wonder: ['Bifrost Observatory', 'vigil', 'tower'],
    quirk: ['Asgardian Steel', 'melee', '+hp2', 'Lord of Thunder', 'skyshot'], doom: 'Ragnarok',
    cities: ['Asgard', 'Bifrost', 'Valhalla', 'Vanaheim', 'Nidavellir', 'Alfheim', 'Gladsheim', 'Himinbjorg', 'Valaskjalf', 'New Asgard', 'Bilskirnir', 'Idavoll'],
    variant: { n: 'Frost Giants of Jotunheim', leader: 'King Laufey', c: ['#6a9ad0', '#1a2a4a', '#8ab8e8'], head: 'icecrown', lore: 'Blue-skinned giants of the frozen realm who would bring eternal winter to the Nine Realms.',
      units: N('warrior:Frost Giant;archer:Ice Hurler;rider:Frost Beast Rider;defender:Glacier Guard;knight:Jotun Champion;mystic:Rime Seer;berserker:Ice Berserker'), a: 'Jotun Warrior', b: 'Frost Wyrm Rider', s: 'Ymir\'s Spawn', fb: 'Casket Keeper',
      cities: ['Jotunheim', 'Utgard', 'Frostspire', 'Rimefang', 'Casket Vault', 'Glacier Throne'] } });

  V({ id: 'guardians', verse: 'marvel', n: 'Guardians of the Galaxy', cat: 'fantasy', fam: 'cosmic', persona: 'explorer', lore: 'A ragtag crew of outlaws who keep saving the galaxy, mostly by accident.',
    c: ['#a02a1a', '#3a6aa0', '#e0b090'], head: 'starlord', city: 'scrap', mount: 'skimmer', b: ['#8a9a7a', 'jungle', '#4a8a5a', '#8a7a8a', .25, .15, .1],
    tech: 'hunting', trait: 'explorers', ai: [.55, .5, .75],
    A: ['archer', 'Ravager Gunner', { atk: 2.5 }, ['+escape'], { weapon: 'blaster', helm: 'band', torso: 'jack' }],
    B: ['rider', 'Milano Fighter', { hp: 12 }, ['+fly', '+dash'], { body: 'construct', kind: 'gyro', tint: '#3a6aa0' }, 'cartography'],
    S: ['Ego, the Living Planet', {}, ['+regen', '+splash', '+raise'], { body: 'spirit', tint: '#5a9ad0', big: true }],
    L: ['Awesome Mix Vol. 1', '#1a1a2a', '#ff6ad0', '#ffd0f0', 'stars', ['goggles', 'cape', 'glowEyes']],
    kit: ['Guardians', 'blaster', 'blaster', 'ape', 'skimmer', 'scout,skirmisher', N('warrior:Space Pirate;archer:Ravager Gunner;rider:Speeder Pilot;spearman:Nova Corps Officer;skirmisher:Grenade Thrower;scout:Knowhere Scavenger;defender:Nova Centurion;swordsman:Zehoberei Duellist;berserker:Destroyer Brawler;catapult:Hadron Enforcer;knight:Nova Star Blaster;mystic:Mantis Empath;herald:Collector\'s Herald;warbeast:Cosmo the Spacedog;crossbowman:Quad Blaster;ballista:Ion Cannon;sapper:Rocket\'s Gadgeteer;assassin:Nebula Hunter;glider:M-Ship Pilot')],
    ex: ['navigation', 'Hooked on a Feeling', 'mountMv'],
    ex2: [['tracking', 'Knowhere Market', { cityStar: 1, killStar: 1 }, '+1★ per city (up to 4); +1★ per kill.'], ['husbandry', 'I Am Groot', { grant: [['defender', 'regen']], cls: { defender: { hp: 3 } } }, 'Defenders +3 health and regenerate.']],
    fb: ['tactics', 'Rocket\'s Workshop', 'The Benatar', '🦝', 'Rocket Raccoon', 'crossbowman', { hp: 12, atk: 3.5, rng: 2 }, ['+splash', '+escape', '+sneak'], { body: 'beast', kind: 'fox', tint: '#7a5a3a', small: true }, 'A genetically engineered raccoon with a very big gun. Splashes blasts and slips away.'],
    ch: ['Star-Lord', 'archer', { hp: 22, atk: 3.5, def: 2.5, mv: 2 }, ['+escape', '+fly', '+inspire', '+duelist'], { weapon: 'blaster', torso: 'jack', helm: 'starlord', back: 'cloak' }, 'Peter Quill, legendary outlaw: twin blasters, rocket boots and a dance-off for any occasion.'],
    oath: ['explore', 50, 'Legendary Outlaw: explore half the galaxy'], wonder: ['Knowhere', 'bounty', 'skull'],
    quirk: ['We Are Groot', 'all', '+hp1', 'Rocket Boots', 'dash'], doom: 'Infinity Orb Blast',
    cities: ['Knowhere', 'Xandar', 'Contraxia', 'Berhert', 'Sovereign', 'Morag', 'The Kyln', 'Ego\'s Garden', 'Missouri', 'Halfworld', 'Nova Prime', 'Ravager Port'],
    variant: { n: 'The Ravagers', leader: 'Yondu Udonta', c: ['#8a2a1a', '#2a2a2a', '#4a7ac0'], head: 'bandana', lore: 'Space pirates with a code: steal anything, deliver everything, and never cross the Captain.',
      units: N('warrior:Ravager Thug;archer:Ravager Gunner;rider:Ravager M-Ship;defender:Ravager Brute;knight:Ravager Captain;mystic:Ravager Navigator;scout:Ravager Lookout'), a: 'Ravager Marksman', b: 'Eclector Fighter', s: 'The Eclector', fb: 'Kraglin\'s Crew',
      cities: ['Eclector', 'Contraxia', 'Ravager Den', 'Iridium Mine', 'Smuggler\'s Rest', 'Arrow Point'] } });

  V({ id: 'latveria', verse: 'marvel', n: 'Latveria', cat: 'evil', fam: 'dark', persona: 'schemer', lore: 'A small mountain kingdom ruled absolutely by its genius monarch, Victor von Doom.',
    c: ['#2a5a2a', '#8a8a94', '#e0c8b0'], head: 'doommask', city: 'gothic', mount: 'horse', b: ['#7a9a6a', 'pine', '#2a4a2a', '#8a8a90', .3, .3, -.05],
    tech: 'climbing', trait: 'tinkerers', ai: [.6, .2, .55],
    A: ['warrior', 'Doombot', { hp: 12, def: 2 }, ['+stiff', '+unyielding'], { weapon: 'fist', torso: 'plate', head: 'doommask' }],
    B: ['catapult', 'Doom Cannon', { atk: 4, hp: 12 }, ['+splash'], { body: 'machine', weapon: 'cannon' }, 'engineering'],
    S: ['Giant Doombot', {}, ['+splash', '+siege', '+guard'], { body: 'golem', tint: '#7a7a84', big: true }],
    L: ['Secret Wars God Emperor', '#0a2a0a', '#f2c230', '#9aff6a', 'lightning', ['crown', 'cape', 'glowEyes']],
    kit: ['Latverian', 'sword', 'blaster', 'bear', 'gyro', 'defender,catapult', N('warrior:Doombot;archer:Latverian Rifleman;rider:Royal Hussar;spearman:Palace Halberdier;skirmisher:Doom Grenadier;scout:Border Patrol;defender:Doombot Sentinel;swordsman:Royal Guard;berserker:Doombot Berserker;catapult:Doom Mortar;knight:Iron Knight of Doom;mystic:Sorcerer Apprentice;herald:Herald of Doom;warbeast:Doom Hound;crossbowman:Castle Marksman;ballista:Lightning Projector;sapper:Doomsday Engineer;assassin:Secret Police;glider:Doom Flyer')],
    ex: ['mechanics', 'Doom\'s Genius', 'techDisc'],
    ex2: [['mysticism', 'Sorcery and Science', { grant: [['mystic', 'drain']], cls: { mystic: { atk: 1 } } }, 'Mystics +1 attack and drain their targets.'], ['fortification', 'Castle Doom', { cityDef: 1, cls: { defender: { hp: 3 } } }, 'Units in your cities +1 defence; Defenders +3 health.']],
    fb: ['steelworking', 'Doombot Factories', 'Castle Doom Works', '🤖', 'Doombot Mk. II', 'defender', { hp: 16, atk: 3, def: 3.5 }, ['+guard', '+unyielding', '+rebirth'], { body: 'golem', tint: '#9a9aa4' }, 'Doom will not risk himself where a Doombot will do: guards, endures and comes back once.'],
    ch: ['Doctor Doom', 'mystic', { hp: 28, atk: 4, def: 4, rng: 2 }, ['+drain', '+terror', '+splash', '+command', '-heal', '-convert'], { weapon: 'gauntlet', torso: 'plate', helm: 'doommask', cape: true }, 'Victor von Doom: sorcerer, scientist, sovereign. His mystic bolts drain the strength from foes two tiles away.'],
    oath: ['techs', 14, 'Doom\'s Genius: research 14 techs'], wonder: ['Castle Doom', 'bulwark', 'spire'],
    quirk: ['Doombot Decoys', 'all', '+def0.25', 'Doom Is Eternal', 'rebirth'], doom: 'Doom\'s Time Platform',
    cities: ['Doomstadt', 'Castle Doom', 'Haasenstadt', 'Doomsburg', 'Aliberg', 'Klyne', 'Tankstadt', 'Mountain Keep', 'Latverian Embassy', 'Gypsy Camp', 'Iron Forest', 'Werner Academy'],
    variant: { n: 'HYDRA', leader: 'The Red Skull', c: ['#1a1a1a', '#c0201a', '#c03a2a'], head: 'skull', lore: 'Cut off one head and two more shall take its place. Hail HYDRA.',
      units: N('warrior:HYDRA Agent;archer:HYDRA Rifleman;rider:HYDRA Motorcyclist;defender:HYDRA Heavy;knight:HYDRA Commander;mystic:HYDRA Scientist;assassin:Winter Soldier Asset'), a: 'HYDRA Soldier', b: 'HYDRA Tank', s: 'Valkyrie Bomber', fb: 'HYDRA Super-Soldier',
      cities: ['HYDRA Base', 'Siberia', 'Triskelion Vault', 'Zola Lab', 'Castle Kronas', 'Azzano'] } });

  // =================== STAR WARS ===================
  V({ id: 'empire', verse: 'starwars', n: 'Galactic Empire', cat: 'evil', fam: 'trooper', persona: 'conqueror', lore: 'The Emperor\'s iron rule, enforced by legions of stormtroopers and the fear of the Death Star.',
    c: ['#3a3a44', '#f0f0f0', '#e0c8b0'], head: 'trooper', city: 'factory', mount: 'skimmer', b: ['#c8ccd0', 'snowpine', '#6a7a8a', '#e8f0f8', .1, .25, 0],
    tech: 'climbing', trait: 'industrious', ai: [.85, .4, .7],
    A: ['warrior', 'Stormtrooper', { hp: 11 }, ['+swarm'], { weapon: 'blaster', helm: 'trooper', torso: 'plate' }],
    B: ['glider', 'TIE Fighter', { atk: 2.5, mv: 4 }, ['+fly', '+escape'], { body: 'construct', kind: 'gyro', tint: '#4a4a54' }, 'aeronautics'],
    S: ['Darth Vader', { hp: 55 }, ['+terror', '+lifesteal', '+duelist', '+pierce'], { body: 'giant', weapon: 'saber', saber: '#ff2a2a', tint: '#1a1a1a', head: 'darkhelm', cape: true }],
    L: ['Death Star Command', '#1a1a1a', '#c02020', '#ff3a2a', 'lightning', ['visor', 'cape', 'glowEyes']],
    kit: ['Imperial', 'blaster', 'blaster', 'walker', 'gyro', 'warrior,catapult', N('warrior:Stormtrooper;archer:Scout Trooper Marksman;rider:Speeder Bike Scout;spearman:Royal Guard;skirmisher:Shoretrooper;scout:Probe Droid;defender:Shield Trooper;swordsman:Purge Trooper;berserker:Death Trooper;catapult:AT-AT Battery;knight:AT-ST Walker;mystic:Imperial Inquisitor;herald:Imperial Officer;warbeast:Dewback Patrol;crossbowman:Heavy Gunner;ballista:Turbolaser Turret;sapper:Imperial Engineer;assassin:Death Trooper Sniper;glider:TIE Interceptor')],
    ex: ['siegecraft', 'Death Star Plans', 'meleeDefBig'],
    ex2: [['tactics', 'Tarkin Doctrine', { cls: { all: { atk: 0.25 } }, grant: [['herald', 'terror']] }, 'All units +0.25 attack; Officers terrify foes.'], ['mechanics', 'Imperial Walkers', { cls: { machine: { hp: 4 } }, cheap: { warbeast: 2 } }, 'Machines +4 health; walkers cost 2 less.']],
    fb: ['engineering', 'Kuat Drive Yards', 'Imperial Walker Bay', '🦿', 'AT-AT Walker', 'catapult', { hp: 24, atk: 4, def: 3, rng: 2, mv: 1 }, ['+siege', '+splash', '+carry'], { body: 'construct', kind: 'walker', tint: '#9a9aa4' }, 'A towering armoured walker that shells cities from range and carries troops inside.'],
    ch: ['Emperor Palpatine', 'mystic', { hp: 26, atk: 4.5, def: 2.5, rng: 2 }, ['+drain', '+terror', '+splash', '+command', '-heal', '-convert'], { weapon: 'wand', robe: true, helm: 'hood', proj: 'zap' }, 'Darth Sidious: Force lightning arcs two tiles, splashing neighbours and draining the life from his foes. Unlimited power.'],
    oath: ['captured', 2, 'Order 66: capture 2 cities'], wonder: ['The Death Star', 'fury', 'dome'],
    quirk: ['Legions of the Empire', 'all', '+hp1', 'Unlimited Power', 'pierce'], doom: 'Death Star Superlaser',
    cities: ['Coruscant', 'Scarif', 'Mustafar', 'Kuat', 'Lothal', 'Death Star', 'Byss', 'Kessel', 'Carida', 'Corulag', 'Raxus', 'Imperial Center'],
    variant: { n: 'The First Order', leader: 'Kylo Ren', c: ['#1a1a1a', '#c02020', '#e0c8b0'], head: 'trooper', lore: 'Risen from the ashes of the Empire, sworn to crush the Republic and the Resistance.',
      units: N('warrior:First Order Trooper;archer:FO Sniper;rider:FO Snowspeeder;defender:Riot Trooper;knight:Knight of Ren;mystic:Supreme Leader\'s Seer;catapult:AT-M6 Battery'), a: 'First Order Stormtrooper', b: 'TIE Silencer', s: 'Starkiller Base Cannon', fb: 'AT-M6 Walker',
      cities: ['Starkiller Base', 'Supremacy', 'Exegol', 'Arkanis', 'Kijimi', 'Steadfast'] } });

  V({ id: 'rebels', verse: 'starwars', n: 'Rebel Alliance', cat: 'tribe', fam: 'rebel', persona: 'guardian', lore: 'A scattered band of freedom fighters who strike from hidden bases and never give up hope.',
    c: ['#d0602a', '#e8e0c8', '#e8c0a0'], head: 'helm', city: 'temple', mount: 'skimmer', b: ['#5a8a4a', 'jungle', '#2a6a3a', '#8a9a8a', .45, .12, .05],
    tech: 'hunting', trait: 'ambush', ai: [.45, .4, .6],
    A: ['warrior', 'Rebel Trooper', { atk: 2 }, ['+escape', '+sneak'], { weapon: 'blaster', helm: 'helm', torso: 'jack' }],
    B: ['glider', 'X-wing Fighter', { atk: 3, hp: 12 }, ['+fly', '+pierce'], { body: 'construct', kind: 'gyro', tint: '#e8e0d8' }, 'aeronautics'],
    S: ['Luke Skywalker, Jedi Knight', { hp: 50, mv: 2 }, ['+duelist', '+persist', '+regen', '+escape'], { body: 'giant', weapon: 'saber', saber: '#3aff5a', tint: '#2a2a2a', head: 'curly' }],
    L: ['Return of the Jedi', '#1a3a1a', '#6aff6a', '#aaffaa', 'stars', ['cape', 'glowEyes', 'banner']],
    kit: ['Rebel', 'blaster', 'blaster', 'ape', 'gyro', 'skirmisher,scout', N('warrior:Rebel Trooper;archer:Rebel Sharpshooter;rider:Snowspeeder Pilot;spearman:Ewok Warrior;skirmisher:Endor Commando;scout:Pathfinder;defender:Hoth Defender;swordsman:Honor Guard;berserker:Wookiee Berserker;catapult:Ion Cannon Crew;knight:Y-wing Bomber;mystic:Jedi Padawan;herald:Rebel Commander;warbeast:Wookiee Brute;crossbowman:Bowcaster Gunner;ballista:Planetary Ion Cannon;sapper:Demolition Specialist;assassin:Rebel Spy;glider:A-wing Pilot')],
    ex: ['espionage', 'Bothan Spies', 'vision'],
    ex2: [['forestry', 'Endor Ambush', { forestDef: 0.5, grant: [['all', 'ambush']] }, 'All units ambush; +0.5 defence in forests.'], ['leadership', 'Rebellions Are Built on Hope', { heal: 2, cls: { all: { hp: 1 } } }, 'All units +1 health and heal 2 extra in your borders.']],
    fb: ['carpentry', 'Wookiee Clans', 'Kashyyyk Lodge', '🌳', 'Wookiee Warrior', 'berserker', { hp: 20, atk: 3.5, def: 2 }, ['+berserk', '+regen', '+shove'], { body: 'beast', kind: 'ape', tint: '#7a4a2a' }, 'A towering Wookiee who rips through lines, shoves foes aside and shrugs off wounds.'],
    ch: ['Princess Leia Organa', 'archer', { hp: 22, atk: 3, def: 3 }, ['+inspire', '+rally', '+command', '+escape', '+stealth'], { weapon: 'blaster', torso: 'robecoat', helm: 'curly', hero: true }, 'General Organa leads from the front: her blaster is quick, her orders rally every unit around her, and she slips away to fight again.'],
    oath: ['camps', 1, 'Strike from the Shadows: raze a marauder camp'], wonder: ['Echo Base', 'mending', 'dome'],
    quirk: ['Never Tell Me the Odds', 'all', '+mv0', 'A New Hope', 'inspire'], doom: 'Proton Torpedo Run',
    cities: ['Yavin IV', 'Echo Base', 'Alderaan', 'Endor', 'Dantooine', 'Mon Cala', 'Crait', 'Tatooine Moisture Farm', 'Sullust', 'Corellia', 'Hoth', 'Home One'],
    variant: { n: 'The Jedi Order', leader: 'Master Yoda', c: ['#c8a870', '#3a6aff', '#e8c0a0'], head: 'hood', lore: 'Guardians of peace and justice in the Galactic Republic for a thousand generations.',
      units: N('warrior:Jedi Knight;archer:Clone Trooper;rider:Speeder Jedi;defender:Jedi Guardian;knight:Jedi Master;mystic:Jedi Consular;assassin:Jedi Shadow;scout:Youngling Scout'), a: 'Jedi Padawan', b: 'Jedi Starfighter', s: 'Mace Windu', fb: 'Clone Commander',
      cities: ['Jedi Temple', 'Ilum', 'Dagobah', 'Ahch-To', 'Tython', 'Ossus'] } });

  V({ id: 'hutts', verse: 'starwars', n: 'The Hutt Clans', cat: 'evil', fam: 'outlaw', persona: 'merchant', lore: 'Crime lords of the Outer Rim who rule with credits, bounty hunters and a hungry Rancor.',
    c: ['#8a7a3a', '#5a2a1a', '#c8a080'], head: 'wrap', city: 'adobe', mount: 'lizard', b: ['#e0c080', 'cactus', '#8a9a5a', '#c89a63', .06, .2, -.12],
    tech: 'riding', trait: 'traders', ai: [.5, .2, .65],
    A: ['warrior', 'Gamorrean Guard', { hp: 12, atk: 2.5 }, ['+shove'], { weapon: 'axe', helm: 'tusks', tint: '#7a9a4a' }],
    B: ['rider', 'Swoop Gang', { mv: 3 }, ['+dash', '+escape', '+plunder'], { weapon: 'blaster', mount: 'skimmer' }, 'roads'],
    S: ['Boba Fett', { hp: 50, mv: 2, rng: 2 }, ['+fly', '+pierce', '+tribute', '+duelist'], { body: 'giant', weapon: 'blaster', tint: '#4a6a4a', head: 'mando' }],
    L: ['Jabba\'s Palace Party', '#3a2a1a', '#f2c230', '#ffd060', 'sparkle', ['gold', 'wideHat', 'glowEyes']],
    kit: ['Outer Rim', 'axe', 'blaster', 'lizard', 'skimmer', 'assassin,rider', N('warrior:Gamorrean Guard;archer:Weequay Gunman;rider:Swoop Rider;spearman:Skiff Guard;skirmisher:Jawa Scavenger;scout:Tusken Scout;defender:Palace Guard;swordsman:Nikto Enforcer;berserker:Tusken Raider;catapult:Sail Barge Cannon;knight:Dewback Lancer;mystic:Twi\'lek Dancer;herald:Majordomo;warbeast:Krayt Beast;crossbowman:Rodian Sniper;ballista:Barge Deck Gun;sapper:Ugnaught Tinker;assassin:Bounty Hunter;glider:Cloud-Car Smuggler')],
    ex: ['commerce', 'Spice Trade', 'income'],
    ex2: [['barter', 'Bounty Contracts', { killStar: 2, cls: { assassin: { atk: 0.5 } } }, '+2★ per kill; Bounty Hunters +0.5 attack.'], ['husbandry', 'Krayt Hunters', { cls: { warbeast: { hp: 4 } }, grant: [['warbeast', 'trample']] }, 'War Beasts +4 health and trample.']],
    fb: ['husbandry', 'The Rancor Pit', 'Jabba\'s Pit', '🦖', 'Rancor', 'warbeast', { hp: 26, atk: 4, def: 2 }, ['+trample', '+terror', '+regen'], { body: 'beast', kind: 'ape', tint: '#6a5a3a', big: true }, 'A ravenous beast from the pit beneath Jabba\'s throne: tramples, terrifies, and heals by feeding.'],
    ch: ['Jabba the Hutt', 'defender', { hp: 36, atk: 2.5, def: 4, mv: 1 }, ['+tribute', '+plunder', '+command', '+guard', '+terror', '-escape'], { body: 'beast', kind: 'hippo', tint: '#8a8a4a', big: true }, 'The great crime lord barely moves, but his throne pays tribute every kill, his thugs fight harder near him and no blow shifts him.'],
    oath: ['stars', 40, 'Pay What You Owe: hold 40 stars at once'], wonder: ['Jabba\'s Palace', 'bounty', 'dome'],
    quirk: ['Bounty on Your Head', 'all', 'tribute', 'Hutt Hide', 'unyielding'], doom: 'Sail Barge Bombardment',
    cities: ['Jabba\'s Palace', 'Mos Eisley', 'Nal Hutta', 'Nar Shaddaa', 'Mos Espa', 'Tatooine', 'Kessel Mines', 'Ord Mantell', 'Anchorhead', 'Bestine', 'Dune Sea', 'Great Pit of Carkoon'],
    variant: { n: 'Crimson Dawn', leader: 'Dryden Vos', c: ['#a01a2a', '#1a1a1a', '#e8c8b0'], head: 'highcollar', lore: 'The most ruthless crime syndicate in the galaxy, hidden behind elegance and a red sun.',
      units: N('warrior:Crimson Dawn Thug;archer:Crimson Dawn Gunner;rider:Speeder Enforcer;defender:Vos\' Guard;knight:Crimson Lieutenant;assassin:Crimson Dawn Assassin;mystic:Syndicate Spymaster'), a: 'Crimson Enforcer', b: 'Cloud-Rider Raid', s: 'Maul, Crime Lord', fb: 'Vos\' Bodyguard',
      cities: ['First Light', 'Vandor', 'Kessel Run', 'Savareen', 'Dathomir Hideout', 'Crimson Vault'] } });

  V({ id: 'mandalore', verse: 'starwars', n: 'Mandalorians', cat: 'tribe', fam: 'mando', persona: 'oathkeeper', lore: 'Clans of armoured warriors bound by a creed of beskar, honour and the hunt. This is the Way.',
    c: ['#8a9aa8', '#3a5a8a', '#c89a70'], head: 'mando', city: 'forge', mount: 'skimmer', b: ['#9a9a8a', 'pine', '#3a5a4a', '#7a7a70', .2, .25, 0],
    tech: 'climbing', trait: 'ironhide', ai: [.65, .3, .55],
    A: ['warrior', 'Mandalorian Warrior', { atk: 2.5, def: 2 }, ['+fly'], { weapon: 'blaster', helm: 'mando', torso: 'plate' }],
    B: ['archer', 'Jetpack Trooper', { mv: 2 }, ['+fly', '+escape'], { weapon: 'blaster', helm: 'mando', torso: 'plate' }, 'tactics'],
    S: ['The Mythosaur', {}, ['+trample', '+terror', '+splash'], { body: 'dragon', tint: '#8a8a7a' }],
    L: ['The Darksaber Throne', '#1a1a1a', '#e8e8f0', '#f0f0ff', 'smoke', ['visor', 'cape', 'glowEyes']],
    kit: ['Mandalorian', 'saber', 'blaster', 'walker', 'gyro', 'warrior,glider', N('warrior:Mandalorian Warrior;archer:Mandalorian Sniper;rider:Speeder Hunter;spearman:Beskad Lancer;skirmisher:Whistling Bird Gunner;scout:Foundling Scout;defender:Beskar Shieldbearer;swordsman:Beskad Duellist;berserker:Mandalorian Berserker;catapult:Gauntlet Battery;knight:Mandalorian Commando;mystic:The Armorer;herald:Clan Herald;warbeast:Mythosaur Cub;crossbowman:Flame Projector;ballista:Kom\'rk Cannon;sapper:Rocket Bomber;assassin:Night Owl;glider:Gauntlet Fighter')],
    ex: ['steelworking', 'Beskar Steel', 'hp'],
    ex2: [['tactics', 'This Is the Way', { cls: { melee: { def: 0.5 } }, grant: [['all', 'unyielding']] }, 'All units endure a killing blow once a fight; melee +0.5 defence.'], ['aeronautics', 'Jetpack Squads', { cls: { flyer: { atk: 0.5 } }, cheap: { glider: 1 } }, 'Flyers +0.5 attack; gliders cost 1 less.']],
    fb: ['smithing', 'The Covert', 'The Armorer\'s Forge', '⚒', 'Beskar Heavy', 'defender', { hp: 18, atk: 3, def: 4 }, ['+guard', '+unyielding', '+brace'], { weapon: 'flamer', shield: true, helm: 'mando', torso: 'plate' }, 'Clad head to toe in beskar: guards allies, braces against charges and endures a killing blow.'],
    ch: ['Din Djarin, the Mandalorian', 'swordsman', { hp: 28, atk: 4, def: 3.5, mv: 2 }, ['+duelist', '+fly', '+persist', '+unyielding', '+pierce'], { weapon: 'saber', saber: '#e8f0ff', torso: 'plate', helm: 'mando', cape: true }, 'A foundling in beskar who wields the Darksaber: flies on his jetpack, strikes again after a kill and refuses to fall.'],
    oath: ['wildKills', 2, 'The Hunt: slay 2 beasts, marauders or monsters'], wonder: ['The Great Forge of Mandalore', 'muster', 'anvil'],
    quirk: ['Beskar Armour', 'all', '+def0.25', 'This Is the Way', 'pierce'], doom: 'Gauntlet Orbital Strike',
    cities: ['Sundari', 'Keldabe', 'Concordia', 'Kalevala', 'Nevarro Covert', 'Mandalore', 'Krownest', 'Mines of Mandalore', 'The Living Waters', 'Concord Dawn', 'Glavis Ringworld', 'Bo-Katan\'s Hold'],
    variant: { n: 'Death Watch', leader: 'Pre Vizsla', c: ['#3a4a6a', '#a0a8b0', '#c89a70'], head: 'mando', lore: 'Mandalorian zealots who would restore the warrior ways by any means.',
      units: N('warrior:Death Watch Warrior;archer:Death Watch Gunner;rider:Death Watch Raider;defender:Death Watch Guard;knight:Death Watch Lieutenant;assassin:Death Watch Assassin'), a: 'Death Watch Trooper', b: 'Death Watch Jetpacker', s: 'Bo-Katan\'s Gauntlet', fb: 'Death Watch Heavy',
      cities: ['Concordia', 'Death Watch Camp', 'Carlac', 'Zanbar', 'Sundari Underground', 'Vizsla Keep'] } });

  // =================== MIDDLE-EARTH ===================
  V({ id: 'gondor', verse: 'lotr', n: 'Gondor', cat: 'tribe', fam: 'west', persona: 'guardian', lore: 'The South-kingdom of the Dúnedain, its White City standing alone against the Shadow.',
    c: ['#2a2a3a', '#f0f0f0', '#f1d0b0'], head: 'wingedhelm', city: 'citadel', mount: 'horse', b: ['#9ab878', 'oak', '#3a6a3a', '#b8b8c0', .25, .15, .05],
    tech: 'climbing', trait: 'fortress', ai: [.5, .5, .55],
    A: ['spearman', 'Soldier of Gondor', { def: 2.5, hp: 12 }, ['+guard'], { weapon: 'spear', shield: true, helm: 'wingedhelm' }],
    B: ['knight', 'Swan Knight of Dol Amroth', { hp: 16 }, ['+charge'], { weapon: 'lance', shield: true }, 'chivalry'],
    S: ['Gandalf the White', { hp: 48, rng: 2 }, ['+splash', '+terror', '+heal', '+farsight'], { body: 'giant', weapon: 'staff', tint: '#f0f0f0', head: 'hood', beard: true }],
    L: ['Return of the King', '#f0f0f0', '#c9a227', '#fff6d0', 'sparkle', ['crown', 'cape', 'banner']],
    kit: ['Gondorian', 'sword', 'bow', 'horse', 'bird', 'defender,crossbowman', N('warrior:Gondor Swordsman;archer:Archer of Gondor;rider:Knight of Gondor;spearman:Soldier of Gondor;skirmisher:Lossarnach Axeman;scout:Ranger of Ithilien;defender:Guard of the Citadel;swordsman:Fountain Court Guard;berserker:Blackroot Vale Warrior;catapult:Trebuchet of Minas Tirith;knight:Swan Knight;mystic:Healer of the Houses;herald:Beacon Warden;warbeast:Destrier;crossbowman:Gondor Crossbowman;ballista:Great Bolt Thrower;sapper:Osgiliath Engineer;assassin:Ithilien Ranger;glider:Eagle Messenger')],
    ex: ['fortification', 'The White City', 'cityDef'],
    ex2: [['masonry', 'Beacons of Gondor', { vision: 1, grant: [['herald', 'rally']] }, 'All units +1 vision; heralds rally allies.'], ['tracking', 'Rangers of Ithilien', { grant: [['archer', 'stealth']], forestDef: 0.5 }, 'Archers stay hidden; +0.5 defence in forests.']],
    fb: ['wallcraft', 'The Citadel Guard', 'Tower of Ecthelion', '🏰', 'Tower Guard', 'defender', { hp: 18, atk: 2.5, def: 4 }, ['+guard', '+brace', '+unyielding'], { weapon: 'spear', shield: true, helm: 'wingedhelm', torso: 'plate', back: 'cloak' }, 'The black-and-silver guard of the White Tower: holds any gate and endures a killing blow.'],
    ch: ['Aragorn, King Elessar', 'swordsman', { hp: 28, atk: 4, def: 3.5 }, ['+command', '+inspire', '+duelist', '+mend', '+raise'], { weapon: 'sword', torso: 'leather', helm: 'crown', back: 'cloak' }, 'Isildur\'s heir wields Andúril, heals with kingsfoil and can summon the Army of the Dead to his banner.'],
    oath: ['level', 4, 'The Return of the King: raise a city to level 4'], wonder: ['Minas Tirith', 'bulwark', 'tower'],
    quirk: ['Blood of Númenor', 'melee', '+hp2', 'Andúril, Flame of the West', 'pierce'], doom: 'The Army of the Dead',
    cities: ['Minas Tirith', 'Osgiliath', 'Dol Amroth', 'Pelargir', 'Minas Anor', 'Cair Andros', 'Linhir', 'Ethring', 'Calembel', 'Henneth Annûn', 'Erech', 'Lossarnach'],
    variant: { n: 'Númenor', leader: 'Elendil the Tall', c: ['#1a2a5a', '#f2c230', '#f1d0b0'], head: 'crown', lore: 'The island realm of the Men of the West, mightiest kingdom of the Second Age.',
      units: N('warrior:Númenórean Warrior;archer:Númenórean Archer;rider:Númenórean Knight;defender:King\'s Men Guard;knight:Lord of Andúnië;mystic:Faithful Seer;catapult:Númenórean Siege Engine'), a: 'Faithful Spearman', b: 'Mariner of Númenor', s: 'Isildur', fb: 'Guard of Armenelos',
      cities: ['Armenelos', 'Andúnië', 'Rómenna', 'Meneltarma', 'Eldalondë', 'Nindamos'] } });

  V({ id: 'mordor', verse: 'lotr', n: 'Mordor', cat: 'evil', fam: 'dark', persona: 'conqueror', lore: 'The Land of Shadow, where the Dark Lord forges his armies of orcs, trolls and wraiths.',
    c: ['#2a1a1a', '#c84a1a', '#7a8a5a'], head: 'tusks', city: 'hellspire', mount: 'warg', b: ['#6a5a4a', 'dead', '#3a2a2a', '#3a3030', .06, .35, -.1],
    tech: 'hunting', trait: 'horde', ai: [1, .3, .7],
    A: ['warrior', 'Orc of Mordor', { hp: 9 }, ['+swarm'], { weapon: 'cleaver', tusks: true }],
    B: ['warbeast', 'Mûmak of Harad', { hp: 26, atk: 4 }, ['+trample', '+terror'], { kind: 'elephant', big: true }, 'husbandry'],
    S: ['The Witch-king on his Fell Beast', { mv: 2 }, ['+fly', '+terror', '+splash'], { body: 'dragon', tint: '#2a2a2a' }],
    L: ['The Eye of Sauron', '#1a0a0a', '#ff6a1a', '#ff8a2a', 'ember', ['spikes', 'glowEyes', 'cape']],
    kit: ['Mordor', 'cleaver', 'bow', 'warg', 'wyvern', 'warrior,berserker', N('warrior:Orc of Mordor;archer:Orc Archer;rider:Warg Rider;spearman:Orc Pikeman;skirmisher:Goblin Spear-thrower;scout:Orc Tracker;defender:Black Uruk;swordsman:Morgul Orc;berserker:Uruk Berserker;catapult:Orc Catapult;knight:Black Númenórean;mystic:Mouth of Sauron;herald:Orc Drummer;warbeast:Siege Troll;crossbowman:Haradrim Archer;ballista:Grond Battering Ram;sapper:Orc Sapper;assassin:Nazgûl Shade;glider:Fell Beast Rider')],
    ex: ['warcraft', 'Armies of the Dark Lord', 'meleeHp'],
    ex2: [['siegecraft', 'Grond', { cls: { catapult: { atk: 1 } }, grant: [['catapult', 'siege']] }, 'Catapults +1 attack and smash walls.'], ['mysticism', 'The Nine', { grant: [['sig', 'terror'], ['assassin', 'terror']] }, 'Signature units and Assassins terrify foes.']],
    fb: ['husbandry', 'Troll Pens', 'Barad-dûr Pits', '🗿', 'Olog-hai', 'berserker', { hp: 24, atk: 4, def: 2.5 }, ['+trample', '+berserk', '+regen'], { body: 'beast', kind: 'ape', tint: '#4a4a44', big: true }, 'A war-troll bred in Mordor that does not fear the sun: tramples, rages and regenerates.'],
    ch: ['Sauron, the Dark Lord', 'defender', { hp: 34, atk: 5, def: 4 }, ['+terror', '+drain', '+splash', '+command', '+rebirth', '-fortify'], { weapon: 'mace', big: true, torso: 'plate', helm: 'darkhelm' }, 'The Dark Lord in his armour: each swing of his mace scatters lines, drains the living and terrifies all. Destroyed once, he rises again.'],
    oath: ['kills', 6, 'One Ring to Rule Them All: defeat 6 enemy units'], wonder: ['Barad-dûr', 'fury', 'spire'],
    quirk: ['Endless Orcs', 'melee', '+hp1', 'The Great Eye', 'farsight'], doom: 'The Eye of Sauron',
    cities: ['Barad-dûr', 'Minas Morgul', 'Cirith Ungol', 'Udûn', 'Gorgoroth', 'Lugbúrz', 'Durthang', 'Mount Doom', 'Nurn', 'Isenmouthe', 'Cirith Gorgor', 'Dol Guldur'],
    variant: { n: 'Isengard', leader: 'Saruman the White', c: ['#1a1a1a', '#f0f0f0', '#8a9a6a'], head: 'tusks', lore: 'The tower of Orthanc, where the corrupted wizard breeds Uruk-hai and fells the forests for his forges.',
      units: N('warrior:Uruk-hai;archer:Uruk Crossbowman;rider:Isengard Warg Rider;defender:Uruk Pikeman;knight:Uruk Captain;mystic:Saruman\'s Agent;catapult:Isengard Catapult'), a: 'Uruk-hai Warrior', b: 'Isengard Ram', s: 'Lurtz', fb: 'Uruk Berserker',
      cities: ['Orthanc', 'Isengard', 'Nan Curunír', 'Orthanc Pits', 'Wizard\'s Vale', 'Angrenost'] } });

  V({ id: 'erebor', verse: 'lotr', n: 'The Dwarves of Erebor', cat: 'fantasy', fam: 'north', persona: 'builder', lore: 'Durin\'s folk of the Lonely Mountain, master smiths who guard their halls of gold.',
    c: ['#5a3a2a', '#c9a227', '#e8b890'], head: 'beard', city: 'mountainhall', mount: 'ram', b: ['#9aa878', 'pine', '#3a5a3a', '#7a7068', .12, .4, -.05],
    tech: 'climbing', trait: 'gemrich', ai: [.5, .2, .5],
    A: ['defender', 'Iron Hills Warrior', { hp: 17 }, ['+brace'], { weapon: 'axe', shield: true, armor: true, beard: true }],
    B: ['rider', 'Ram Rider', { hp: 14 }, ['+charge', '+creep'], { weapon: 'hammer', mount: 'ram' }, 'riding'],
    S: ['Gimli, Lord of the Glittering Caves', {}, ['+berserk', '+unyielding', '+trample'], { body: 'giant', weapon: 'axe', tint: '#8a4a2a' }],
    L: ['The Arkenstone Hoard', '#ffd700', '#5a1010', '#ffe86a', 'sparkle', ['crown', 'gold', 'beard']],
    kit: ['Erebor', 'axe', 'crossbow', 'boar', 'bird', 'defender,catapult', N('warrior:Dwarf Warrior;archer:Dwarf Crossbowman;rider:Pony Rider of Dale;spearman:Dwarf Pikeman;skirmisher:Axe Thrower;scout:Delver;defender:Iron Hills Warrior;swordsman:Erebor Guard;berserker:Longbeard Berserker;catapult:Dwarf Catapult;knight:Boar Rider of the Iron Hills;mystic:Rune-Keeper;herald:Horn of Erebor;warbeast:War Boar;crossbowman:Iron Hills Crossbowman;ballista:Dwarven Ballista;sapper:Miner of Erebor;assassin:Tunnel Fighter;glider:Raven Messenger')],
    ex: ['mining', 'Delve Deep', 'income'],
    ex2: [['smithing', 'Mithril Mail', { cls: { melee: { hp: 3 } } }, 'Melee units +3 health.'], ['wallcraft', 'The Front Gate', { cityDef: 1, cls: { defender: { def: 0.5 } } }, 'Units in your cities +1 defence; Defenders +0.5.']],
    fb: ['bronzework', 'Halls of Durin', 'The Great Forge', '⚒', 'Durin\'s Guard', 'defender', { hp: 20, atk: 3, def: 4 }, ['+guard', '+unyielding', '+shove'], { weapon: 'hammer', shield: true, armor: true, beard: true, helm: 'greathelm' }, 'The royal guard in rune-forged plate: shields allies, shoves foes off their ground and endures a killing blow.'],
    ch: ['Thorin Oakenshield', 'swordsman', { hp: 28, atk: 4, def: 4 }, ['+command', '+unyielding', '+duelist', '+rally'], { weapon: 'sword', shield: true, torso: 'mail', helm: 'crown', beard: true, back: 'cloak' }, 'King under the Mountain: Orcrist in hand and his oaken shield on his arm, he rallies his kin and will not fall to a single blow.'],
    oath: ['mines', 3, 'The Lonely Mountain: build 3 mines'], wonder: ['The Arkenstone Vault', 'bounty', 'anvil'],
    quirk: ['Stubborn as Stone', 'all', '+def0.25', 'King Under the Mountain', 'guard'], doom: 'The Fire of Durin\'s Forge',
    cities: ['Erebor', 'Dale', 'Khazad-dûm', 'Iron Hills', 'Blue Mountains', 'Ered Luin', 'Thorin\'s Halls', 'Grey Mountains', 'Belegost', 'Nogrod', 'Ravenhill', 'Gundabad Gate'],
    variant: { n: 'The Iron Hills', leader: 'Dáin Ironfoot', c: ['#3a3a44', '#c84a1a', '#e8b890'], head: 'beard', lore: 'Hardy cousins of Erebor who march to war on armoured boars and goats.',
      units: N('warrior:Iron Hills Dwarf;archer:Iron Hills Crossbow;rider:Goat Rider;spearman:Iron Hills Pikeman;defender:Iron Hills Shieldwall;knight:War-Boar Captain;catapult:Iron Hills Catapult'), a: 'Iron Hills Spearman', b: 'War-Goat Charger', s: 'Dáin\'s War-Chariot', fb: 'Iron Hills Guard',
      cities: ['Iron Hills', 'Dáin\'s Hold', 'Grey Gate', 'Iron Forge', 'Boar\'s Hall', 'Goat Pass'] } });

  V({ id: 'lothlorien', verse: 'lotr', n: 'The Elves', cat: 'fantasy', fam: 'fey', persona: 'hermit', lore: 'The Firstborn of Lothlórien and Rivendell, ageless archers and keepers of ancient magic.',
    c: ['#c8d0a0', '#f0f0ff', '#f8e8d8'], head: 'ears', city: 'treehouse', mount: 'horse', b: ['#90c870', 'silver', '#c0e0a0', '#a8b8c0', .5, .1, .05],
    tech: 'hunting', trait: 'marksmen', ai: [.4, .4, .45],
    A: ['archer', 'Galadhrim Archer', { atk: 2.5 }, ['+escape'], { weapon: 'bow', cape: true }],
    B: ['knight', 'Rivendell Lancer', { hp: 15 }, ['+charge', '+creep'], { weapon: 'lance', shield: true }, 'chivalry'],
    S: ['Great Eagle of the Misty Mountains', { mv: 3 }, ['+fly', '+skyshot', '+escape'], { body: 'bird', tint: '#7a5a3a' }],
    L: ['The Light of Eärendil', '#f8f8ff', '#a0d0ff', '#e0f0ff', 'sparkle', ['crown', 'cape', 'glowEyes']],
    kit: ['Elven', 'sword', 'bow', 'stag', 'bird', 'archer,knight', N('warrior:Elf Warrior;archer:Galadhrim Archer;rider:Elven Rider;spearman:Elven Spearman;skirmisher:Elven Skirmisher;scout:Marchwarden;defender:Galadhrim Guard;swordsman:Rivendell Blademaster;berserker:Noldor Avenger;catapult:Elven Bolt Thrower;knight:Noldor Knight;mystic:Elven Lorekeeper;herald:Herald of Gil-galad;warbeast:Great Stag;crossbowman:Elven Sharpshooter;ballista:Elven Ballista;sapper:Elven Warden;assassin:Silent Warden;glider:Eagle Rider')],
    ex: ['woodcraft', 'Mallorn Trees', 'forestHeal'],
    ex2: [['archery', 'Elven Bows', { cls: { ranged: { atk: 0.5, rng: 1 } } }, 'Ranged units +0.5 attack and +1 range.'], ['mysticism', 'Mirror of Galadriel', { vision: 1, heal: 2 }, 'All units +1 vision and heal 2 extra in your borders.']],
    fb: ['forestry', 'Caras Galadhon', 'The Mallorn Halls', '🌳', 'Legolas\' Kin', 'archer', { hp: 14, atk: 3.5, rng: 3 }, ['+persist', '+escape', '+stealth'], { weapon: 'bow', cape: true, helm: 'circlet' }, 'Sharpshooters of the woodland realm: shoot three tiles, slip away and fire again after a kill.'],
    ch: ['Galadriel, Lady of Light', 'mystic', { hp: 24, atk: 3.5, def: 3, rng: 2 }, ['+heal', '+freeze', '+farsight', '+terror', '+command', '-convert'], { weapon: 'orb', robe: true, helm: 'circlet', cape: true }, 'The Lady of the Golden Wood holds the light of Eärendil: freezes foes in place, heals her kin and, roused, is terrible to behold.'],
    oath: ['forests', 8, 'The Golden Wood: hold 8 forest tiles'], wonder: ['Caras Galadhon', 'mending', 'tree'],
    quirk: ['Light as Leaves', 'ranged', '+atk0.5', 'Phial of Eärendil', 'freeze'], doom: 'The Wrath of the Valar',
    cities: ['Caras Galadhon', 'Rivendell', 'Lothlórien', 'Grey Havens', 'Mithlond', 'Imladris', 'Cerin Amroth', 'Edhellond', 'Lindon', 'Ost-in-Edhil', 'Celebrant', 'Egladil'],
    variant: { n: 'The Woodland Realm of Mirkwood', leader: 'Thranduil', c: ['#5a3a1a', '#c8a050', '#f0d8b8'], head: 'ears', lore: 'The Silvan elves of the Greenwood, wary of strangers and quick to the bow.',
      units: N('warrior:Mirkwood Warrior;archer:Mirkwood Archer;rider:Elk Rider;defender:Palace Guard;knight:Elvenking\'s Guard;mystic:Silvan Lorekeeper'), a: 'Mirkwood Ranger', b: 'Great Elk Rider', s: 'Thranduil\'s Great Elk', fb: 'Tauriel\'s Guard',
      cities: ['Halls of Thranduil', 'Mirkwood', 'Greenwood', 'Esgaroth Road', 'Elven Gate', 'Forest River'] } });

  V({ id: 'rohan', verse: 'lotr', n: 'Rohan', cat: 'tribe', fam: 'north', persona: 'raider', lore: 'The Riddermark: horse-lords of the rolling plains who ride to war at the call of their king.',
    c: ['#2a6a2a', '#c9a227', '#f1d0b0'], head: 'helm', city: 'hall', mount: 'horse', b: ['#b8c878', 'round', '#5a8a3a', '#a8a898', .1, .1, -.05],
    tech: 'riding', trait: 'swiftriders', ai: [.7, .2, .6],
    A: ['rider', 'Rider of Rohan', { hp: 12, atk: 2.5 }, ['+charge'], { weapon: 'spear', shield: true }],
    B: ['archer', 'Horse-Archer of the Mark', { mv: 2 }, ['+escape'], { weapon: 'bow', mount: 'horse' }, 'riding'],
    S: ['The Charge of the Rohirrim', { mv: 3 }, ['+trample', '+charge', '+terror'], { body: 'giant', weapon: 'lance', mount: 'horse', tint: '#5a8a3a' }],
    L: ['Ride for Ruin', '#1a3a1a', '#f2c230', '#fff0a0', 'sparkle', ['banner', 'cape', 'gold']],
    kit: ['Rohirric', 'sword', 'bow', 'horse', 'bird', 'rider,knight', N('warrior:Rohan Spearman;archer:Rohan Archer;rider:Rider of Rohan;spearman:Westfold Spearman;skirmisher:Javelin Rider;scout:Outrider of the Mark;defender:Helm\'s Deep Guard;swordsman:Royal Guard of Meduseld;berserker:Westfold Avenger;catapult:Deeping Wall Engine;knight:Éored Lancer;mystic:Healer of Edoras;herald:Horn of Helm Hammerhand;warbeast:Mearas Charger;crossbowman:Hornburg Archer;ballista:Deeping Bolt Thrower;sapper:Hornburg Engineer;assassin:Wild Rider;glider:Eagle Scout')],
    ex: ['conquest', 'The Muster of Rohan', 'mountAtk'],
    ex2: [['husbandry', 'The Mearas', { cls: { mounted: { mv: 1, hp: 2 } } }, 'Mounted units +1 move and +2 health.'], ['wallcraft', 'Helm\'s Deep', { cityDef: 1, cls: { defender: { hp: 3 } } }, 'Units in your cities +1 defence; Defenders +3 health.']],
    fb: ['chivalry', 'The Éored', 'Meduseld Stables', '🐎', 'Royal Guard of Edoras', 'knight', { hp: 18, atk: 3.5, def: 3, mv: 3 }, ['+charge', '+trample', '+persist'], { weapon: 'lance', shield: true, helm: 'wingedhelm', mount: 'horse' }, 'The king\'s own riders: charge, trample through lines and ride on after every kill.'],
    ch: ['Théoden King', 'knight', { hp: 28, atk: 4, def: 3.5, mv: 3 }, ['+charge', '+command', '+rally', '+trample', '+inspire'], { weapon: 'sword', shield: true, mount: 'horse', helm: 'crown', cape: true }, 'Arise, riders of Théoden! The king rides at the head of his éored: charges, tramples and rallies all who ride with him.'],
    oath: ['mountedKills', 4, 'Death! Ride for ruin: win 4 battles with mounted units'], wonder: ['Meduseld, the Golden Hall', 'muster', 'columns'],
    quirk: ['Horse-Lords', 'mounted', '+atk0.5', 'Ride Now to Ruin', 'terror'], doom: 'The Charge at Pelennor',
    cities: ['Edoras', 'Helm\'s Deep', 'Aldburg', 'Dunharrow', 'Hornburg', 'Meduseld', 'Westfold', 'Eastfold', 'Grimslade', 'Snowbourn', 'Fenmarch', 'Entwade'],
    variant: { n: 'The Dunlendings', leader: 'Wulf, Son of Freca', c: ['#5a4a3a', '#8a2a1a', '#d8b090'], head: 'fur', lore: 'Wild hill-men of Dunland who ride with Saruman to take back the lands of Rohan.',
      units: N('warrior:Dunlending Warrior;archer:Dunlending Archer;rider:Wild Man Rider;defender:Dunland Shieldman;knight:Dunlending Chieftain;mystic:Hill Shaman;berserker:Dunland Berserker'), a: 'Wild Man Rider', b: 'Dunland Horse-Archer', s: 'Wulf\'s Warband', fb: 'Freca\'s Riders',
      cities: ['Dunland', 'Tharbad', 'Freca\'s Hold', 'Hill of Wulf', 'Adorn Ford', 'Isen Fords'] } });

  // =================== 41st MILLENNIUM ===================
  V({ id: 'imperium', verse: 'wh40k', n: 'The Imperium of Man', cat: 'myth', fam: 'marine', persona: 'zealot', lore: 'A galaxy-spanning empire of a million worlds, held together by faith in the God-Emperor and endless war.',
    c: ['#2a4ab0', '#c9a227', '#e8c8a8'], head: 'marine', city: 'gothic', mount: 'skimmer', b: ['#8a8a6a', 'dead', '#4a4a3a', '#7a7a78', .08, .25, 0],
    tech: 'climbing', trait: 'zealots', ai: [.75, .3, .7],
    A: ['warrior', 'Space Marine', { hp: 14, atk: 3, def: 2.5 }, ['+unyielding'], { weapon: 'bolter', helm: 'marine', torso: 'plate' }],
    B: ['catapult', 'Leman Russ Battle Tank', { hp: 18, def: 3 }, ['+dash', '+splash'], { body: 'construct', kind: 'tank', tint: '#5a6a4a' }, 'engineering'],
    S: ['Imperial Knight', {}, ['+splash', '+siege', '+trample'], { body: 'construct', kind: 'walker', tint: '#2a4ab0' }],
    L: ['The Golden Throne', '#c9a227', '#1a1a1a', '#ffe680', 'sparkle', ['halo', 'cape', 'gold']],
    kit: ['Imperial', 'chainsword', 'bolter', 'walker', 'gyro', 'warrior,defender', N('warrior:Space Marine;archer:Guardsman;rider:Rough Rider;spearman:Cadian Shock Trooper;skirmisher:Scout Marine;scout:Servo-Skull;defender:Terminator;swordsman:Assault Marine;berserker:Death Company Marine;catapult:Basilisk Artillery;knight:Land Speeder;mystic:Librarian;herald:Chaplain;warbeast:Sentinel Walker;crossbowman:Devastator Marine;ballista:Lascannon Team;sapper:Techmarine;assassin:Vindicare Assassin;glider:Valkyrie Gunship')],
    ex: ['theology', 'The Emperor Protects', 'heal'],
    ex2: [['smithing', 'Power Armour', { cls: { melee: { def: 0.5, hp: 2 } } }, 'Melee units +0.5 defence and +2 health.'], ['tactics', 'And They Shall Know No Fear', { grant: [['all', 'zealous']] }, 'All units fight on undaunted (Zealous).']],
    fb: ['theology', 'Adepta Sororitas', 'Convent Prioris', '⛪', 'Sister of Battle', 'crossbowman', { hp: 13, atk: 3, rng: 2 }, ['+burn', '+zealous', '+martyr'], { weapon: 'flamer', helm: 'hood', torso: 'plate' }, 'Battle-sisters with bolters and flamers: their fire burns on, and in death they inspire their sisters.'],
    ch: ['Roboute Guilliman', 'swordsman', { hp: 32, atk: 4.5, def: 4.5 }, ['+command', '+inspire', '+guard', '+rebirth', '+pierce'], { weapon: 'sword', torso: 'plate', helm: 'laurelGold', big: true, cape: true }, 'The Avenging Son, Lord Regent of the Imperium: the Emperor\'s Sword pierces any armour and his command lifts every Marine near him. He has died before, and returned.'],
    oath: ['captured', 2, 'Exterminatus: capture 2 cities'], wonder: ['The Golden Throne', 'renown', 'spire'],
    quirk: ['Faith in the Emperor', 'all', 'zealous', 'Primarch', 'unyielding'], doom: 'Exterminatus',
    cities: ['Holy Terra', 'Macragge', 'Cadia', 'Mars', 'Armageddon', 'Fenris', 'Baal', 'Ophelia VII', 'Necromunda', 'Vostroya', 'Catachan', 'Ultramar'],
    variant: { n: 'Adeptus Mechanicus', leader: 'Belisarius Cawl', c: ['#a02a1a', '#3a3a3a', '#c8b8a8'], head: 'hood', lore: 'The Tech-Priests of Mars, who worship the Machine God and march to war half-flesh, half-machine.',
      units: N('warrior:Skitarii Ranger;archer:Skitarii Vanguard;rider:Serberys Raider;defender:Kataphron Breacher;knight:Ironstrider;mystic:Tech-Priest;catapult:Skorpius Battery'), a: 'Skitarii Warrior', b: 'Onager Dunecrawler', s: 'Titan Legio Warlord', fb: 'Electro-Priest',
      cities: ['Mars', 'Forge World Lucius', 'Metalica', 'Ryza', 'Stygies VIII', 'Agripinaa'] } });

  V({ id: 'orks', verse: 'wh40k', n: 'The Ork Waaagh!', cat: 'evil', fam: 'ork', persona: 'raider', lore: 'Green-skinned brutes who live for a good fight and get bigger with every one. WAAAGH!',
    c: ['#4a7a2a', '#c8a020', '#5a9a3a'], head: 'tusks', city: 'scrap', mount: 'boar', b: ['#a08a5a', 'dead', '#6a5a3a', '#8a6a4a', .08, .2, -.08],
    tech: 'hunting', trait: 'berserkers', ai: [1, .2, .75],
    A: ['warrior', 'Ork Boy', { hp: 11, atk: 2.5 }, ['+berserk', '+swarm'], { weapon: 'chainsword', tusks: true }],
    B: ['rider', 'Warbike', { atk: 2.5, mv: 3 }, ['+dash', '+trample'], { weapon: 'bolter', mount: 'boar' }, 'riding'],
    S: ['Gargant Stompa', {}, ['+splash', '+siege', '+trample'], { body: 'construct', kind: 'walker', tint: '#4a7a2a' }],
    L: ['Speed Freeks Rally', '#c02a1a', '#f2c230', '#ffcc33', 'ember', ['spikes', 'goggles', 'glowEyes']],
    kit: ['Ork', 'chainsword', 'bolter', 'boar', 'gyro', 'warrior,berserker', N('warrior:Ork Boy;archer:Shoota Boy;rider:Warbike Boy;spearman:Ard Boy;skirmisher:Stikkbomb Boy;scout:Grot Lookout;defender:Mega Armour Nob;swordsman:Nob;berserker:Choppa Boy;catapult:Big Gun Grots;knight:Deff Dread;mystic:Weirdboy;herald:Big Mek;warbeast:Squiggoth;crossbowman:Lootas;ballista:Zzap Gun;sapper:Burna Boy;assassin:Kommando;glider:Deffkopta')],
    ex: ['warcraft', 'WAAAGH!', 'atk'],
    ex2: [['smithing', 'Red Ones Go Fasta', { cls: { mounted: { mv: 1 }, machine: { mv: 1 } } }, 'Mounted units and machines +1 move.'], ['bronzework', 'More Dakka', { cls: { ranged: { atk: 0.5 } }, cheap: { warrior: 1 } }, 'Ranged units +0.5 attack; Boys cost 1 less.']],
    fb: ['mechanics', 'Mek Workshop', 'Big Mek\'s Scrapyard', '🔧', 'Killa Kan', 'catapult', { hp: 18, atk: 3.5, def: 2.5, rng: 1, mv: 2 }, ['+trample', '+splash', '+dash'], { body: 'construct', kind: 'walker', tint: '#6a5a3a' }, 'A rickety walker crewed by a grot: stomps forward, smashes and splashes.'],
    ch: ['Ghazghkull Mag Uruk Thraka', 'berserker', { hp: 34, atk: 5, def: 3.5 }, ['+berserk', '+terror', '+command', '+trample', '+regen'], { weapon: 'chainsword', big: true, torso: 'plate', helm: 'spikes', tusks: true }, 'The Prophet of Gork and Mork in mega-armour: the angrier he gets, the harder he hits, and every Ork near him fights like two.'],
    oath: ['kills', 7, 'A Good Scrap: defeat 7 enemy units'], wonder: ['The Big Scrap Gargant', 'fury', 'skull'],
    quirk: ['Get Stuck In', 'melee', '+atk0.5', 'Da Prophet of Gork', 'terror'], doom: 'Da Big Red Rok',
    cities: ['Urk', 'Armageddon Hive', 'Ghazghkull\'s Fort', 'Gorkamorka', 'Scrap City', 'Mork\'s Hill', 'Da Big Fort', 'Waaagh Camp', 'Golgotha', 'Octarius', 'Charadon', 'Badlands'],
    variant: { n: 'The Kroot Kindreds', leader: 'Anghkor Prok', c: ['#8a6a3a', '#3a5a2a', '#9a8a6a'], head: 'beak', lore: 'Savage avian mercenaries who hunt across the stars and grow by devouring their prey.',
      units: N('warrior:Kroot Carnivore;archer:Kroot Hunter;rider:Kroot Hound Rider;defender:Kroot Shaper Guard;knight:Krootox Rider;mystic:Kroot Shaper'), a: 'Kroot Carnivore', b: 'Kroot Hound Pack', s: 'Great Knarloc', fb: 'Krootox Rampager',
      cities: ['Pech', 'Kroot Camp', 'Hunting Grounds', 'Shaper\'s Hollow', 'Knarloc Run', 'Kindred Lodge'] } });

  V({ id: 'chaos', verse: 'wh40k', n: 'Legions of Chaos', cat: 'evil', fam: 'dark', persona: 'zealot', lore: 'Traitor Marines sworn to the Dark Gods, who pour from the Eye of Terror to burn the Imperium.',
    c: ['#1a1a1a', '#c02a2a', '#c8b0a0'], head: 'devil', city: 'obsidian', mount: 'hellhound', b: ['#6a4a4a', 'dead', '#4a2a3a', '#3a2a3a', .08, .3, -.05],
    tech: 'gathering', trait: 'bloodlust', ai: [.9, .3, .7],
    A: ['warrior', 'Chaos Space Marine', { hp: 13, atk: 3 }, ['+lifesteal'], { weapon: 'bolter', helm: 'spikes', torso: 'plate' }],
    B: ['warrior', 'Bloodletter', { hp: 11, atk: 3, mv: 2 }, ['+berserk', '+lifesteal'], { weapon: 'sword', helm: 'devil', tint: '#a01a1a' }, 'rites'],
    S: ['Daemon Prince', { mv: 2 }, ['+fly', '+terror', '+lifesteal'], { body: 'giant', weapon: 'sword', wings: true, tint: '#6a1a1a' }],
    L: ['The Eye of Terror', '#1a0a2a', '#c03aff', '#d08aff', 'smoke', ['spikes', 'glowEyes', 'cape']],
    kit: ['Chaos', 'chainsword', 'bolter', 'hellhound', 'bat', 'warrior,berserker', N('warrior:Chaos Space Marine;archer:Chaos Cultist;rider:Juggernaut Rider;spearman:Traitor Guardsman;skirmisher:Plague Zombie Thrower;scout:Raptor;defender:Chaos Terminator;swordsman:Khorne Berzerker;berserker:Possessed Marine;catapult:Defiler;knight:Chaos Knight;mystic:Sorcerer of Tzeentch;herald:Dark Apostle;warbeast:Flesh Hound;crossbowman:Havoc Marine;ballista:Hellforged Cannon;sapper:Warpsmith;assassin:Chaos Raptor;glider:Heldrake')],
    ex: ['festivals', 'Blood for the Blood God', 'raidStars'],
    ex2: [['mysticism', 'Marks of Chaos', { cls: { sig: { atk: 0.5 } }, grant: [['sig', 'terror']] }, 'Signature units +0.5 attack and terrify foes.'], ['tactics', 'The Long War', { cls: { melee: { hp: 2 } }, grant: [['melee', 'lifesteal']] }, 'Melee units +2 health and heal by the blood they spill.']],
    fb: ['rites', 'Daemon Engines', 'Warp Altar', '🔥', 'Helbrute', 'berserker', { hp: 22, atk: 4, def: 3 }, ['+berserk', '+trample', '+unyielding'], { body: 'construct', kind: 'walker', tint: '#6a1a1a' }, 'A maddened daemon-engine: rages harder as it is wounded and endures a killing blow.'],
    ch: ['Abaddon the Despoiler', 'swordsman', { hp: 32, atk: 5, def: 4 }, ['+terror', '+lifesteal', '+command', '+duelist', '+persist'], { weapon: 'sword', big: true, torso: 'plate', helm: 'spikes', cape: true }, 'Warmaster of Chaos: Drach\'nyen drinks the life of every foe he cuts down, and he strikes again with every kill.'],
    oath: ['kills', 6, 'Black Crusade: defeat 6 enemy units'], wonder: ['The Eye of Terror', 'fury', 'skull'],
    quirk: ['Gifts of the Gods', 'all', 'lifesteal', 'Warmaster', 'terror'], doom: 'Warp Storm',
    cities: ['Medrengard', 'Eye of Terror', 'Cadia Ruins', 'Sicarus', 'The Planet of the Sorcerers', 'Black Fortress', 'Skalathrax', 'Isstvan', 'Davin', 'Crimson Fortress', 'Garden of Nurgle', 'Warp Gate'],
    variant: { n: 'The Necrons', leader: 'Imotekh the Stormlord', c: ['#2a2a2a', '#3aff6a', '#9aa0a8'], head: 'skull', lore: 'An ancient empire of deathless metal soldiers, awakening from their tomb worlds to reclaim the galaxy.',
      units: N('warrior:Necron Warrior;archer:Immortal;rider:Canoptek Wraith;defender:Lychguard;knight:Necron Lord;mystic:Cryptek;catapult:Doomsday Ark'), a: 'Necron Warrior', b: 'Flayed One', s: 'C\'tan Shard', fb: 'Triarch Stalker',
      cities: ['Mandragora', 'Solemnace', 'Tomb World', 'Sautekh', 'Szarekh\'s Vault', 'Gidrim'] } });

  V({ id: 'aeldari', verse: 'wh40k', n: 'The Aeldari', cat: 'fantasy', fam: 'fey', persona: 'scholar', lore: 'An ancient, proud and dying race whose craftworlds sail the void, guided by the Farseers\' visions.',
    c: ['#3a3aa0', '#f0e8d8', '#f0e0d0'], head: 'ears', city: 'crystal', mount: 'skimmer', b: ['#a8c8b0', 'crystal', '#9ae0e0', '#b0a8d0', .2, .2, .05],
    tech: 'gathering', trait: 'swiftriders', ai: [.5, .4, .55],
    A: ['archer', 'Guardian', { atk: 2.5 }, ['+escape'], { weapon: 'blaster', helm: 'elfhelm' }],
    B: ['rider', 'Windrider Jetbike', { mv: 3, atk: 2.5 }, ['+dash', '+escape', '+fly'], { weapon: 'blaster', mount: 'skimmer' }, 'riding'],
    S: ['Wraithknight', {}, ['+guard', '+splash', '+unyielding'], { body: 'golem', tint: '#e8e0d0', big: true }],
    L: ['The Path of the Warrior', '#1a1a3a', '#ff4a8a', '#ffb0d0', 'sparkle', ['visor', 'cape', 'glowEyes']],
    kit: ['Craftworld', 'sword', 'blaster', 'crystalbeast', 'skimmer', 'assassin,rider', N('warrior:Dire Avenger;archer:Guardian;rider:Windrider;spearman:Shining Spear;skirmisher:Swooping Hawk;scout:Ranger;defender:Wraithguard;swordsman:Striking Scorpion;berserker:Wych Dancer;catapult:Falcon Grav-Tank;knight:Vyper Jetbike;mystic:Warlock;herald:Spiritseer;warbeast:Wraithlord;crossbowman:Dark Reaper;ballista:Fire Prism;sapper:Bonesinger;assassin:Ranger Pathfinder;glider:Crimson Hunter')],
    ex: ['mysticism', 'The Farseer\'s Vision', 'techDisc'],
    ex2: [['archery', 'Shuriken Catapults', { grant: [['ranged', 'pierce']], cls: { ranged: { atk: 0.25 } } }, 'Ranged units +0.25 attack and ignore defence bonuses.'], ['carpentry', 'The Webway', { cls: { all: { mv: 0 } }, grant: [['all', 'sneak']] }, 'All units ignore enemy zones of control.']],
    fb: ['espionage', 'Aspect Shrines', 'Shrine of the Banshee', '💠', 'Howling Banshee', 'assassin', { hp: 12, atk: 3.5, mv: 3 }, ['+terror', '+dash', '+escape'], { weapon: 'sword', helm: 'elfhelm', torso: 'plate' }, 'Aspect warriors whose war-shriek stuns foes: strike, terrify and dance away.'],
    ch: ['Eldrad Ulthran, Farseer', 'mystic', { hp: 22, atk: 3.5, def: 3, rng: 3 }, ['+farsight', '+freeze', '+escape', '+command', '-convert'], { weapon: 'staff', robe: true, helm: 'elfhelm', cape: true }, 'The greatest Farseer of Ulthwé: casts psychic storms three tiles away, freezes foes in fate\'s web and is never where the enemy expects.'],
    oath: ['techs', 14, 'The Farseer\'s Path: research 14 techs'], wonder: ['Craftworld Ulthwé', 'lore', 'crystal'],
    quirk: ['Swift as the Wind', 'all', '+mv0', 'Doom of Fate', 'freeze'], doom: 'Eldritch Storm',
    cities: ['Ulthwé', 'Biel-Tan', 'Iyanden', 'Saim-Hann', 'Alaitoc', 'Commorragh Gate', 'Lugganath', 'Altansar', 'Il-Kaithe', 'Yme-Loc', 'Black Library', 'Maiden World'],
    variant: { n: 'The Drukhari', leader: 'Asdrubael Vect', c: ['#2a1a3a', '#6aff9a', '#d8c8e0'], head: 'spikes', lore: 'The dark kin of the Aeldari, raiders from the hidden city of Commorragh who feed on suffering.',
      units: N('warrior:Kabalite Warrior;archer:Kabalite Trueborn;rider:Reaver Jetbike;defender:Incubi;knight:Archon;mystic:Haemonculus;assassin:Mandrake'), a: 'Kabalite Raider', b: 'Venom Skiff', s: 'Talos Pain Engine', fb: 'Wych Cultist',
      cities: ['Commorragh', 'High Commorragh', 'Kabal of the Black Heart', 'Wych Arena', 'Dark City', 'Port of Lost Souls'] } });

  V({ id: 'tyranids', verse: 'wh40k', n: 'The Tyranid Hive Fleet', cat: 'evil', fam: 'dark', persona: 'conqueror', lore: 'A ravenous swarm from beyond the galaxy that devours every world it touches. The Great Devourer.',
    c: ['#6a2a6a', '#e8d8b8', '#c8b0c0'], head: 'eyes', city: 'hive', mount: 'lizard', b: ['#8a6a7a', 'mushroom', '#9a4a8a', '#5a4a5a', .2, .15, .05],
    tech: 'gathering', trait: 'horde', ai: [1, .3, .8],
    A: ['warrior', 'Termagant', { hp: 8, mv: 2 }, ['+swarm', '+dash'], { body: 'beast', kind: 'scorpion', tint: '#8a3a8a' }],
    B: ['warrior', 'Hormagaunt Brood', { hp: 9, atk: 2.5, mv: 2 }, ['+pounce', '+swarm'], { body: 'beast', kind: 'spider', tint: '#6a2a6a' }, 'hunting'],
    S: ['Hierophant Bio-Titan', {}, ['+trample', '+splash', '+terror'], { body: 'beast', kind: 'scorpion', tint: '#5a1a5a', big: true }],
    L: ['Hive Fleet Leviathan', '#3a1a3a', '#ff4a4a', '#ff8a8a', 'spores', ['eyes', 'glowEyes', 'spikes']],
    kit: ['Hive', 'claws', 'spit', 'drake', 'bat', 'warrior,warbeast', N('warrior:Termagant;archer:Devourer Gaunt;rider:Ravener;spearman:Tyranid Warrior;skirmisher:Spore Mine Cluster;scout:Ripper Swarm;defender:Tyrant Guard;swordsman:Genestealer;berserker:Ravener Brood;catapult:Biovore;knight:Screamer-Killer;mystic:Zoanthrope;herald:Neurothrope;warbeast:Carnifex;crossbowman:Hive Guard;ballista:Exocrine;sapper:Spore Mine;assassin:Deathleaper Brood;glider:Gargoyle')],
    ex: ['granaries', 'Devour the World', 'growth'],
    ex2: [['husbandry', 'Synapse Web', { cls: { all: { def: 0.25 } }, grant: [['sig', 'command']] }, 'All units +0.25 defence; signature units command the swarm.'], ['archery', 'Adaptive Biology', { cls: { all: { hp: 1 } }, grant: [['melee', 'regen']] }, 'All units +1 health; melee units regenerate.']],
    fb: ['tracking', 'Spawning Pools', 'Capillary Tower', '🧬', 'Lictor', 'assassin', { hp: 14, atk: 4, mv: 2 }, ['+stealth', '+pounce', '+ambush'], { body: 'beast', kind: 'scorpion', tint: '#4a6a3a' }, 'A chameleonic hunter that stalks unseen and pounces from ambush.'],
    ch: ['The Swarmlord', 'berserker', { hp: 34, atk: 5, def: 3.5 }, ['+command', '+terror', '+pounce', '+regen', '+swarm'], { body: 'beast', kind: 'scorpion', tint: '#8a2a5a', big: true }, 'The Hive Mind\'s greatest general: four bone sabres, an unbreakable will over the swarm, and a body that knits itself back together.'],
    oath: ['pop', 18, 'The Great Devourer: grow 18 population'], wonder: ['The Hive Ship', 'feast', 'shell'],
    quirk: ['Endless Swarm', 'all', 'swarm', 'Shadow in the Warp', 'terror'], doom: 'Bio-Plasma Rain',
    cities: ['Hive Node', 'Spawning Pool', 'Capillary Spire', 'Digestion Pool', 'Bio-Titan Lair', 'Brood Nest', 'Reclamation Pool', 'Synapse Node', 'Hive Ship Vault', 'Gaunt Warren', 'Chitin Spire', 'Leviathan Node'],
    variant: { n: 'Genestealer Cults', leader: 'The Patriarch', c: ['#4a2a6a', '#c8a050', '#b8a8c8'], head: 'hood', lore: 'Hidden cults of hybrid worshippers who prepare worlds for the coming of the Star Children.',
      units: N('warrior:Neophyte Hybrid;archer:Acolyte Gunner;rider:Atalan Jackal;defender:Aberrant;knight:Goliath Truck;mystic:Magus;assassin:Sanctus'), a: 'Hybrid Acolyte', b: 'Purestrain Genestealer', s: 'Goliath Rockgrinder', fb: 'Kelermorph',
      cities: ['The Cult Temple', 'Underhive', 'Mining Colony', 'Sewer Shrine', 'Cult Bastion', 'Star Children\'s Altar'] } });

  // =================== TOY SOLDIERS ===================
  // the plastic nations of the Army Men games: the Green Nation, the Tan Republic, the Blue Nation and the Grey Nation,
  // each with the splinter army of its story as its Variant
  const toyKit = (epi, col) => N(`warrior:${epi} Rifleman;archer:${epi} Sniper;rider:${epi} Jeep;spearman:${epi} Bayonet Trooper;skirmisher:${epi} Grenadier;scout:${epi} Recon Trooper;defender:${epi} Machine-Gunner;swordsman:${epi} Commando;berserker:${epi} Flamethrower;catapult:${epi} Mortar Team;knight:${epi} Light Tank;mystic:${epi} Medic;herald:${epi} Radio Operator;warbeast:${epi} Half-Track;crossbowman:${epi} Bazooka Man;ballista:${epi} Artillery Gun;sapper:${epi} Minesweeper;assassin:${epi} Paratrooper;glider:${epi} Helicopter`);
  V({ id: 'greenarmy', verse: 'toys', n: 'The Green Nation', cat: 'tribe', fam: 'toy', toy: true, persona: 'oathkeeper', lore: 'The free and democratic Green Nation of the Plastic World, governed by the Green President with Colonel Grimm in command of its army. Its champion is Sergeant Hawk, "Sarge", and the commandos of Bravo Company.',
    c: ['#4a8a2a', '#3a7a1a', '#4a8a2a'], head: 'armyhelm', city: 'castle', mount: 'mech', b: ['#6ab040', 'oak', '#3a8a2a', '#8a8a8a', .25, .1, .05],
    tech: 'hunting', trait: 'phalanx', ai: [.55, .3, .6],
    A: ['warrior', 'Green Rifleman', { def: 1.5 }, ['+guard'], { weapon: 'rifle', helm: 'armyhelm' }],
    B: ['knight', 'Green Tank', { hp: 18, def: 3, mv: 2 }, ['+splash', '-charge'], { body: 'construct', kind: 'tank', tint: '#4a8a2a' }, 'chivalry'],
    S: ['Bravo Company', { hp: 50 }, ['+guard', '+command', '+splash'], { body: 'giant', weapon: 'rifle', tint: '#4a8a2a' }],
    L: ['Sarge\'s Heroes', '#3a7a2a', '#5a4a2a', '#c8ff80', 'leaf', ['banner']],
    kit: ['Green', 'rifle', 'rifle', 'walker', 'gyro', 'warrior,defender', toyKit('Green')],
    ex: ['tactics', 'Sarge\'s Heroes', 'atk'],
    ex2: [['archery', 'Vikki\'s Sniper School', { cls: { archer: { rng: 1 } } }, 'Snipers +1 range.'], ['alchemy', 'Scorch\'s Flamethrowers', { grant: [['berserker', 'burn']], cls: { berserker: { atk: 0.5 } } }, 'Flamethrowers +0.5 attack and leave the target burning.']],
    fb: ['mechanics', 'Bravo Company', 'The Toy Box HQ', '📦', 'Thick, Heavy Gunner', 'defender', { hp: 16, atk: 3, def: 3.5, rng: 2 }, ['+guard', '+splash'], { weapon: 'rifle', helm: 'armyhelm' }, 'Thick of Bravo Company, the heavy gunner: sprays fire two tiles, splashing neighbours, and guards the squad.'],
    ch: ['Sarge', 'swordsman', { hp: 28, atk: 4, def: 3.5 }, ['+command', '+rally', '+inspire', '+unyielding', '+duelist'], { weapon: 'rifle', helm: 'armyhelm', hero: true }, 'Sergeant Hawk, the toughest plastic soldier ever molded: leads from the front, rallies Bravo Company and never melts under fire.'],
    oath: ['kills', 5, 'Sarge\'s War: defeat 5 enemy units'], wonder: ['The Green Capital', 'muster', 'tower'],
    quirk: ['Molded Tough', 'all', '+hp1', 'Never Leave a Man Behind', 'guard'], doom: 'Magnifying Glass Strike',
    cities: ['Green Capital', 'Fort Grimm', 'Green Star News HQ', 'Backyard Fort', 'The Flower Bed', 'Garden Hose Ridge', 'Treehouse Outpost', 'Sprinkler Point', 'Bravo Barracks', 'Picnic Table HQ', 'Bird Bath', 'Rose Bush Bunker'],
    variant: { n: 'Colonel Blintz\'s Rebels', leader: 'Colonel Blintz', c: ['#5a8a3a', '#4a7a2a', '#5a8a3a'], head: 'armyhelm', lore: 'Green soldiers brainwashed or bought over to the Tan by the traitor Colonel Blintz, who has gone Tan after a disfiguring head wound. They fight from inside a human house with whatever they can scavenge there: soup-can tanks, mousetrap catapults, paper planes and wind-up toys. A tan armband marks every turncoat.',
      units: N('archer:Turncoat Sniper;rider:Wind-Up Mouse Rider;spearman:Fork Lancer;skirmisher:Firecracker Grenadier;scout:Die-Cast Racer;defender:Sponge Bunker Gunner;swordsman:Pencil Commando;berserker:Lighter Flamer;catapult:Mousetrap Catapult;knight:Tin Wind-Up Tank;mystic:Rebel Brainwasher;herald:Blintz\'s Propagandist;warbeast:Roller-Skate Carrier;crossbowman:Bottle-Rocket Trooper;ballista:Stapler Battery;sapper:Rebel Dozer;assassin:Umbrella Drop Trooper;glider:Paper Plane'),
      a: 'Turncoat Rifleman', b: 'Soup-Can Tank', s: 'The R/C Monster Truck', fb: 'Brainwashed Heavy Gunner',
      cities: ['The Kitchen Counter', 'Sink Factory', 'Living Room Fort', 'Fridge Top', 'Toaster Bunker', 'Heart of Plastic'] } });

  V({ id: 'tanarmy', verse: 'toys', n: 'The Tan Republic', cat: 'evil', fam: 'toy', toy: true, persona: 'conqueror', lore: 'A militaristic dictatorship under General Plastro, who will not rest until the Tan rule the whole Plastic World, and then the Real World through the portals.',
    c: ['#c8a870', '#a88850', '#c8a870'], head: 'armyhelm', city: 'sandcastle', mount: 'mech', b: ['#e0c890', 'cactus', '#a8a060', '#c0a080', .08, .2, -.08],
    tech: 'climbing', trait: 'industrious', ai: [.85, .3, .7],
    A: ['warrior', 'Tan Grunt', { hp: 11 }, ['+swarm'], { weapon: 'rifle', helm: 'armyhelm' }],
    B: ['catapult', 'Tan Howitzer', { atk: 4, hp: 13 }, ['+splash', '+siege'], { body: 'machine', weapon: 'cannon' }, 'engineering'],
    S: ['Plastro\'s Giant Tank', {}, ['+splash', '+siege', '+trample'], { body: 'construct', kind: 'tank', tint: '#c8a870', big: true }],
    L: ['Sandstorm Command', '#d8b070', '#8a5a2a', '#ffd080', 'smoke', ['banner']],
    kit: ['Tan', 'rifle', 'rifle', 'walker', 'gyro', 'catapult,berserker', toyKit('Tan')],
    ex: ['siegecraft', 'Sandbox Fortifications', 'cityDef'],
    ex2: [['mechanics', 'Plastro\'s War Machines', { cls: { machine: { atk: 0.5, hp: 3 } } }, 'Machines +0.5 attack and +3 health.'], ['tactics', 'Tan Legions', { cheap: { warrior: 1, defender: 1 } }, 'Riflemen and Machine-Gunners cost 1 less.']],
    fb: ['engineering', 'The Tan Motor Pool', 'Sandbox Depot', '🏜', 'Tan Heavy Tank', 'catapult', { hp: 22, atk: 4, def: 3.5, rng: 2, mv: 1 }, ['+splash', '+siege'], { body: 'construct', kind: 'tank', tint: '#a88850' }, 'A big tan tank that shells cities two tiles away.'],
    ch: ['General Plastro', 'defender', { hp: 30, atk: 3.5, def: 4 }, ['+command', '+terror', '+tribute', '+guard'], { weapon: 'rifle', helm: 'beret', hero: true, torso: 'jack' }, 'The dictator of the Tan Republic: his presence makes his troops fight harder, his enemies fear him, and every victory fills his war chest.'],
    oath: ['captured', 2, 'Total Conquest: capture 2 cities'], wonder: ['Plastro\'s Fortress', 'fury', 'gate'],
    quirk: ['Sandbox Grit', 'all', '+def0.25', 'Plastro\'s Schemes', 'terror'], doom: 'The Plastic Melter',
    cities: ['Tan Capital', 'Plastro\'s Fortress', 'The Sandbox', 'Sand Dune HQ', 'Shovel Ridge', 'Bucket Fortress', 'Rake Canyon', 'Sandcastle Keep', 'Pail Point', 'Dune Bunker', 'Tan Depot', 'Spade Hill'],
    variant: { n: 'Operation Vengeance', leader: 'Lord Malice', c: ['#b89060', '#8a6a40', '#b89060'], head: 'armyhelm', lore: 'A radical Tan splinter that fights on after Plastro\'s surrender, led by the masked Lord Malice: secretly Major Gooding, Sarge\'s old squad leader, left for dead in the sink and rebuilt in Tan plastic. Masked, scarred and sworn to revenge on the Green.',
      units: N('archer:Vengeance Marksman;rider:Vengeance Attack Bike;spearman:Vengeance Riot Trooper;skirmisher:Vengeance Napalm Grenadier;scout:Vengeance Stalker;defender:Vengeance Shield Wall;swordsman:Vengeance Executioner;berserker:Vengeance Torch Trooper;catapult:Vengeance Mortar;knight:Vengeance Assault Tank;mystic:Vengeance Rebuilder;herald:Vengeance Zealot;warbeast:Vengeance APC;crossbowman:Vengeance Rocket Trooper;ballista:Vengeance Missile Battery;sapper:Vengeance Demolitionist;assassin:Vengeance Hunter;glider:Vengeance Gunship'),
      a: 'Vengeance Trooper', b: 'Vengeance Rocket Battery', s: 'Malice\'s Iron Spider', fb: 'Vengeance Flame Tank',
      cities: ['Vengeance HQ', 'The Sink', 'Malice\'s Lair', 'Drainpipe Bunker', 'Gooding\'s Grave', 'Scorched Counter'] } });

  V({ id: 'bluearmy', verse: 'toys', n: 'The Blue Nation', cat: 'evil', fam: 'toy', toy: true, persona: 'schemer', lore: 'The secretive Blue Nation lives on espionage: its spies, smugglers, saboteurs and mercenaries work for whoever pays the best, and switch sides the moment someone pays more.',
    c: ['#2a5ab0', '#1a4a90', '#2a5ab0'], head: 'armyhelm', city: 'harbor', mount: 'mech', b: ['#a8c0b0', 'round', '#3a7a8a', '#8a94a0', .14, .12, .1],
    tech: 'riding', trait: 'plunder', ai: [.65, .45, .6],
    A: ['scout', 'Blue Spy', { atk: 1, hp: 2 }, ['+stealth', '+drain'], { weapon: 'dagger', helm: 'armyhelm' }],
    B: ['assassin', 'Blue Saboteur', { hp: 2 }, ['+siege', '+explode'], { weapon: 'dagger', helm: 'armyhelm' }, 'espionage'],
    S: ['Brigitte\'s Mobile Command', {}, ['+farsight', '+command', '+splash'], { body: 'construct', kind: 'tank', tint: '#2a5ab0', big: true }],
    L: ['The Galactic Army', '#7ac8f0', '#3a7ab0', '#bff0ff', 'sparkle', ['visor']],
    kit: ['Blue', 'rifle', 'rifle', 'walker', 'gyro', 'scout,assassin', toyKit('Blue')],
    ex: ['espionage', 'Brigitte\'s Spy Network', 'vision'],
    ex2: [['commerce', 'Mercenary Contracts', { killStar: 1, cheap: { sig: 1 } }, '+1★ per kill; the Blue Nation\'s own troops cost 1 less.'], ['tactics', 'Sabotage Ring', { grant: [['scout', 'poison'], ['assassin', 'poison']] }, 'Spies and saboteurs poison their targets.']],
    fb: ['commerce', 'The Black Market', 'Smugglers\' Den', '💼', 'Blue Mercenary Gunship', 'glider', { hp: 14, atk: 3.5, mv: 4 }, ['+fly', '+plunder'], { body: 'construct', kind: 'gyro', tint: '#1a4a90' }, 'A hired gunship that flies for whoever pays: every kill fills the war chest.'],
    ch: ['Brigitte Bleu', 'assassin', { hp: 26, atk: 4, def: 3 }, ['+stealth', '+convert', '+escape', '+command'], { weapon: 'dagger', helm: 'beret', hero: true }, 'The Blue Nation\'s spymaster: invisible until she strikes, and every enemy she reaches is bought over to the Blue.'],
    oath: ['stars', 40, 'Paid in Full: hold 40 stars at once'], wonder: ['The Bathtub Spy Base', 'bounty', 'lighthouse'],
    quirk: ['Smugglers\' Cut', 'ranged', 'drain', 'Cloak and Dagger', 'stealth'], doom: 'Operation Bathwater',
    cities: ['Blue Capital', 'Bathtub Port', 'Pool Deck', 'Rain Barrel', 'Fish Tank Station', 'Blue Bucket', 'Bird Feeder Lookout', 'The Spy Shed', 'Sandal Harbour', 'Paddling Pool', 'Mailbox Drop', 'Garden Gnome Safehouse'],
    variant: { n: 'The Space Aliens', leader: 'The Alien Overlord', c: ['#e07a1a', '#a85a10', '#e07a1a'], head: 'armyhelm', lore: 'Giant orange insect-soldiers from beyond the stars, black-eyed and armed with disintegrators. Their saucer crashed on the Tan bunker, and they sell their terrible guns to anyone who will help them take the Plastic World.',
      units: N('warrior:Alien Drone;archer:Alien Disintegrator;rider:Alien Hopper;spearman:Alien Stinger;skirmisher:Alien Spitter;defender:Alien Carapace Guard;swordsman:Alien Blade-Arm;berserker:Alien Plasma Burner;catapult:Alien Spore Mortar;knight:Alien Beetle Tank;mystic:Alien Brood Tender;herald:Alien Hive Caller;warbeast:Alien Crawler;crossbowman:Alien Ray Lancer;ballista:Alien Spore Cannon;sapper:Alien Burrower;assassin:Alien Pod-Dropper;glider:Alien Bug-Saucer'),
      a: 'Alien Antenna Spy', b: 'Alien Mantis Stalker', s: 'The Overlord\'s Walker', fb: 'Alien Swarm-Saucer',
      cities: ['The Crash Site', 'Hive Pod', 'Mothership Dock', 'Larva Pool', 'Overlord\'s Spire', 'Beacon Crater'] } });

  V({ id: 'greyarmy', verse: 'toys', n: 'The Grey Nation', cat: 'tribe', fam: 'toy', toy: true, persona: 'hermit', lore: 'A proud, battle-hardened nation that refused all outside help when the Tan invaded. Its homeland lies in ruins, and the Grey fight on as guerrillas from the swamps: striking from the reeds and vanishing into the mud.',
    c: ['#7a7a84', '#5a5a64', '#7a7a84'], head: 'armyhelm', city: 'stilt', mount: 'mech', b: ['#7a8a5a', 'cypress', '#4a6a3a', '#6a6a60', .36, .1, .06],
    tech: 'hunting', trait: 'ambush', ai: [.5, .35, .45],
    A: ['warrior', 'Grey Swamp Guerrilla', { def: 0.5 }, ['+ambush', '+swim'], { weapon: 'rifle', helm: 'armyhelm' }],
    B: ['crossbowman', 'Grey Reed Tank-Hunter', { atk: 0.5 }, ['+ambush', '+stealth'], { weapon: 'rifle', helm: 'armyhelm' }, 'tracking'],
    S: ['The Grey River Monitor', {}, ['+splash', '+siege', '+swim'], { body: 'construct', kind: 'tank', tint: '#5a5a64', big: true }],
    L: ['The Old Grey Guard', '#9a9aa4', '#5a4a4a', '#e8e8f0', 'smoke', ['banner']],
    kit: ['Grey', 'rifle', 'rifle', 'walker', 'gyro', 'warrior,crossbowman', toyKit('Grey')],
    ex: ['forestry', 'Swamp Ambushes', 'forestHeal'],
    ex2: [['tracking', 'Booby Traps', { grant: [['sapper', 'pin'], ['defender', 'pin']] }, 'Trap-setters and gunners pin their targets in place.'], ['tactics', 'Grey Pride', { cls: { melee: { def: 0.5 } } }, 'Melee units +0.5 defence: no Grey soldier ever retreats.']],
    fb: ['forestry', 'The Swamp Boatyard', 'Reed Dock', '🛶', 'Grey Airboat', 'rider', { hp: 14, atk: 3, mv: 3 }, ['+swim', '+dash', '+escape'], { body: 'construct', kind: 'tank', tint: '#5a5a64', small: true }, 'A swamp airboat with a great fan on its back, skimming over mud and water alike.'],
    ch: ['Marshal Slate', 'swordsman', { hp: 28, atk: 4, def: 3.5 }, ['+command', '+ambush', '+unyielding', '+rally', '+swim'], { weapon: 'rifle', helm: 'beret', hero: true }, 'The last marshal of the Grey Nation: too proud to take anyone\'s help, too stubborn to lose. He leads the guerrillas from the reeds.'],
    oath: ['forests', 6, 'Into the Swamp: hold 6 forest tiles'], wonder: ['The Last Grey Fortress', 'bulwark', 'anvil'],
    quirk: ['Swamp-Hardened', 'all', '+def0.25', 'Strike from the Reeds', 'ambush'], doom: 'The Swamp Gas Cloud',
    cities: ['Grey Refuge', 'Old Capital Ruins', 'Cypress Hollow', 'Mudflat Camp', 'Reed Bank', 'Stilt Village', 'Sunken Bunker', 'Bog Fort', 'Heron Point', 'Mangrove Den', 'Broken Bridge', 'Last Stand Hill'],
    variant: { n: 'Dr. Madd\'s Greys', leader: 'Dr. Madd', c: ['#8a8a94', '#6a6a74', '#8a8a94'], head: 'armyhelm', lore: 'A rogue cadre of Grey scientists loyal only to the mad Dr. Madd. In his mould factory he stitches fallen soldiers of every colour into Frankenstein zombie troops and doses them with glowing coloured serums.',
      units: N('archer:Cyclops Zombie Sniper;rider:Zombie Hound;spearman:Stitched Spear Zombie;skirmisher:Serum Lobber;scout:Serum Runner;defender:Zombie Door-Shield;swordsman:Hook-Hand Zombie;berserker:Zombie Bomber;catapult:Goo Mortar;knight:Frankentank Jr.;mystic:Madd\'s Lab Assistant;herald:Cult Preacher;warbeast:Patchwork Behemoth;crossbowman:Zombie Bazooka;ballista:Tesla Coil;sapper:Grave Digger;assassin:Stitched Stalker;glider:Bat-Wing Glider'),
      a: 'Patchwork Zombie', b: 'Zombie Rocket-Arm', s: 'The Frankentank', fb: 'Madd\'s Stitch-Wagon',
      cities: ['Madd\'s Laboratory', 'The Mould Factory', 'Stitching Room', 'Serum Vats', 'Lightning Tower', 'Zombie Pens'] } });

  SL.VERSE_ROWS = R;
  // themed research names per world (on top of the faction family's)
  SL.VERSE_RENAME = {
    marvel: { riding: 'Hover Vehicles', roads: 'Highways', sailing: 'Helicarriers', fishing: 'Coastal Bases', archery: 'Blasters', mysticism: 'Mystic Arts', aeronautics: 'Quinjets', espionage: 'S.H.I.E.L.D. Intel', cartography: 'Satellite Maps', mechanics: 'Arc Reactors', steelworking: 'Vibranium', alchemy: 'Gamma Research' },
    starwars: { riding: 'Speeder Bikes', roads: 'Hyperlanes', sailing: 'Starships', fishing: 'Moisture Farming', navigation: 'Hyperdrives', archery: 'Blasters', mysticism: 'The Force', aeronautics: 'Starfighters', espionage: 'Spynet', cartography: 'Star Maps', mechanics: 'Droids', siegecraft: 'Turbolasers', admiralty: 'Star Destroyers', theology: 'Jedi Lore', smithing: 'Beskar Working', alchemy: 'Kyber Crystals' },
    lotr: { riding: 'Horse Lords', roads: 'The Great West Road', sailing: 'Swan Ships', mysticism: 'Lore of the Istari', theology: 'Lore of the Valar', archery: 'Elven Bows', smithing: 'Mithril Smithing', masonry: 'Dwarven Masonry', alchemy: 'Saruman\'s Fire', aeronautics: 'Great Eagles', cartography: 'Maps of Middle-earth', espionage: 'Palantíri' },
    wh40k: { riding: 'Bikes', roads: 'Hive Highways', sailing: 'Voidships', navigation: 'Warp Travel', fishing: 'Agri-Worlds', archery: 'Lasguns', mysticism: 'Psykers', theology: 'The Imperial Creed', mechanics: 'Tech-Lore', aeronautics: 'Gunships', smithing: 'Power Armour', alchemy: 'Promethium', siegecraft: 'Titan Engines', espionage: 'Inquisition', cartography: 'Astropaths' },
    toys: { riding: 'Jeeps', roads: 'Sidewalks', espionage: 'Spy Rings', tracking: 'Camouflage', sailing: 'Bath Boats', fishing: 'Puddle Patrols', archery: 'Rifles', aeronautics: 'Toy Planes', mechanics: 'Wind-Up Motors', siegecraft: 'Toy Artillery', alchemy: 'Firecrackers', cartography: 'Crayon Maps', mysticism: 'Batteries', theology: 'Bedtime Stories', masonry: 'Building Blocks', smithing: 'Die-Cast Metal' },
  };
  SL.VERSE_BRANCHES = {
    marvel: ['Vehicles', 'Science', 'Tech', 'Tactics', 'Sea & Sky'], starwars: ['Speeders', 'Worlds', 'Industry', 'Tactics', 'Starships'], lotr: ['Steeds', 'Lore', 'Forge', 'Woodland', 'Sea'],
    wh40k: ['Armour', 'Faith', 'Forge', 'Warfare', 'Void'], toys: ['Wheels', 'Backyard', 'Workbench', 'Tactics', 'Puddles'],
  };

  // ------------------------------------------------------------------ Legendary armies
  // each faction's Legendary skin brings three troops of its own story: [class, name, stat mods, abilities, look]
  const K = (cls, name, mods, ab, look) => ({ cls, name, mods: mods || {}, ab: ab || [], look: look || {} });
  const VLEG = {
    avengers: [[K('swordsman', 'Endgame Avenger', { hp: 2 }, ['inspire']), K('archer', 'Ronin', { atk: 0.5 }, ['pierce', 'stealth']), K('mystic', 'Scarlet Witch', { rng: 1 }, ['splash', 'terror'], { proj: 'magic' })], [2, { mechanics: 'Nano-Tech Armour', alchemy: 'Quantum Realm' }]],
    thanosrealm: [[K('assassin', 'Proxima Midnight', { atk: 0.5 }, ['pounce']), K('mystic', 'Corvus Glaive', {}, ['drain', 'terror']), K('knight', 'Cull Obsidian', { hp: 3 }, ['trample', 'shove'])], [3, { warcraft: 'The Culling', conquest: 'Infinity Stones' }]],
    asgard: [[K('berserker', 'Kronan Gladiator', { hp: 3 }, ['unyielding']), K('warbeast', 'Fenris, the Great Wolf', { hp: 3 }, ['pounce', 'terror']), K('knight', 'Valkyrie 142', { atk: 0.5 }, ['duelist', 'persist'])], [1, { rites: 'Surtur\'s Flame', theology: 'Prophecy of Ragnarok' }]],
    guardians: [[K('warrior', 'Drax the Destroyer', { hp: 3 }, ['berserk']), K('defender', 'Groot', { hp: 4 }, ['regen', 'guard']), K('assassin', 'Gamora', { atk: 0.5 }, ['duelist', 'escape'])], [4, { navigation: 'Jump Points', cartography: 'The Awesome Mix' }]],
    latveria: [[K('defender', 'Doombot Prime', { def: 1 }, ['guard', 'rebirth']), K('mystic', 'Battleworld Sorcerer', { rng: 1 }, ['freeze'], { proj: 'zap' }), K('knight', 'Thor Corps Enforcer', {}, ['skyshot', 'splash'])], [2, { mechanics: 'The Time Platform', steelworking: 'Beyonder Power' }]],
    empire: [[K('swordsman', 'Death Star Trooper', { hp: 2 }, ['guard']), K('ballista', 'Superlaser Battery', { atk: 0.5 }, ['splash'], { proj: 'laser' }), K('glider', 'TIE Bomber', { hp: 2 }, ['splash'])], [2, { engineering: 'Battle Stations', siegecraft: 'Superlasers' }]],
    rebels: [[K('spearman', 'Ewok Glider Warrior', {}, ['ambush', 'stealth']), K('glider', 'Millennium Falcon', { hp: 3 }, ['escape', 'persist']), K('mystic', 'Jedi Knight', {}, ['duelist', 'mend'])], [3, { forestry: 'Forest Moon of Endor', tactics: 'The Second Death Star Gambit' }]],
    hutts: [[K('assassin', 'Bossk the Trandoshan', { atk: 0.5 }, ['pounce']), K('crossbowman', 'IG-88 Assassin Droid', {}, ['pierce'], { proj: 'laser' }), K('warbeast', 'Sarlacc Spawn', { hp: 3 }, ['hook', 'terror'])], [0, { commerce: 'Palace Banquets', barter: 'Carbonite Trade' }]],
    mandalore: [[K('swordsman', 'Darksaber Duellist', { atk: 0.5 }, ['duelist']), K('glider', 'Rocket Squadron', { mv: 1 }, ['skyshot']), K('defender', 'Beskar Praetorian', { def: 0.5 }, ['guard', 'unyielding'])], [2, { smithing: 'Darksaber Forging', steelworking: 'Pure Beskar' }]],
    gondor: [[K('warrior', 'Army of the Dead', {}, ['terror', 'stealth']), K('knight', 'Knights of Dol Amroth', { atk: 0.5 }, ['charge']), K('archer', 'Faramir\'s Rangers', {}, ['stealth', 'ambush'])], [1, { theology: 'The Paths of the Dead', leadership: 'The King\'s Return' }]],
    mordor: [[K('glider', 'Nazgûl on Fell Beast', { hp: 2 }, ['terror']), K('warbeast', 'Great Mûmak', { hp: 4 }, ['trample']), K('berserker', 'Gothmog\'s Host', {}, ['swarm', 'terror'])], [3, { tracking: 'The Lidless Eye', warcraft: 'Siege of Minas Tirith' }]],
    erebor: [[K('swordsman', 'Golden Guard of Thrór', { def: 1 }, ['unyielding']), K('catapult', 'Dragon-Fire Engine', {}, ['burn', 'splash'], { proj: 'fire' }), K('berserker', 'Longbeard Ironfists', { hp: 2 }, ['berserk'])], [2, { mining: 'The Arkenstone Seam', smithing: 'Dragon-Gold Forges' }]],
    lothlorien: [[K('crossbowman', 'Haldir\'s Marchwardens', { rng: 1 }, ['stealth']), K('knight', 'Glorfindel\'s Riders', {}, ['terror', 'charge']), K('mystic', 'Elrond\'s Healers', {}, ['mend', 'heal'])], [1, { mysticism: 'The Star-Glass', theology: 'The Three Rings' }]],
    rohan: [[K('knight', 'Éomer\'s Éored', { atk: 0.5 }, ['charge', 'trample']), K('archer', 'Westfold Longbows', { rng: 1 }, []), K('spearman', 'Erkenbrand\'s Host', {}, ['brace', 'guard'])], [0, { riding: 'Shadowfax\'s Kin', chivalry: 'The Ride of the Rohirrim' }]],
    imperium: [[K('swordsman', 'Adeptus Custodes', { def: 1, hp: 2 }, ['guard']), K('mystic', 'Grey Knight Justicar', {}, ['splash'], { proj: 'zap' }), K('defender', 'Primaris Bladeguard', { hp: 2 }, ['unyielding'])], [1, { theology: 'The Emperor\'s Light', rites: 'Rites of Sanctity' }]],
    orks: [[K('rider', 'Deffkilla Wartrike', { mv: 1 }, ['trample'], { mount: 'w4_warbike' }), K('catapult', 'Shokk Attack Gun', {}, ['splash'], { proj: 'zap' }), K('glider', 'Dakkajet', { atk: 0.5 }, ['skyshot'])], [0, { roads: 'Speed Freek Tracks', riding: 'Red Wunz Go Fasta' }]],
    chaos: [[K('knight', 'Lord of Skulls', { hp: 2 }, ['trample', 'terror']), K('mystic', 'Thousand Sons Rubricae', {}, ['drain'], { proj: 'magic' }), K('berserker', 'Plague Marine', {}, ['poison', 'regen'])], [1, { rites: 'The Four Powers', mysticism: 'Warp Sorcery' }]],
    aeldari: [[K('crossbowman', 'Fire Dragon', {}, ['burn'], { proj: 'fire' }), K('assassin', 'Harlequin Troupe', {}, ['escape', 'duelist']), K('glider', 'Swooping Hawk Exarch', { mv: 1 }, ['skyshot'])], [3, { espionage: 'The Laughing God', tactics: 'The Path of Command' }]],
    tyranids: [[K('warbeast', 'Trygon', { hp: 2 }, ['pounce', 'ambush']), K('glider', 'Harpy', {}, ['skyshot', 'terror']), K('mystic', 'Maleceptor', {}, ['terror', 'splash'])], [1, { granaries: 'Biomass Reclamation', gathering: 'Ripper Tides' }]],
    greenarmy: [[K('crossbowman', 'Riff\'s Rocket Squad', { atk: 0.5 }, ['siege', 'splash']), K('berserker', 'Scorch\'s Flame Team', { hp: 2 }, ['burn', 'berserk'], { proj: 'fire' }), K('sapper', 'Hoover\'s Sweep Team', { def: 1 }, ['pin', 'fortify'])], [3, { tactics: 'Commando Training', forestry: 'Jungle Warfare' }]],
    tanarmy: [[K('catapult', 'Sandstorm Howitzer', {}, ['splash', 'siege']), K('rider', 'Dune Buggy Raider', { mv: 1 }, ['escape', 'dash']), K('defender', 'Sandbag Gunner', { hp: 3 }, ['guard', 'pin'])], [0, { roads: 'Sandbox Trails', cartography: 'Dune Maps' }]],
    bluearmy: [[K('assassin', 'Space Ranger Jetpacker', { mv: 1 }, ['skyshot', 'escape']), K('glider', 'Galactic Rocket Fighter', { atk: 0.5 }, ['skyshot'], { proj: 'laser' }), K('mystic', 'Galactic Medi-Bot', {}, ['mend', 'regen'], { proj: 'laser' })], [4, { aeronautics: 'Rocket Ships', mysticism: 'Ray Guns' }]],
    greyarmy: [[K('spearman', 'Old Guard Bayonet Line', { def: 1 }, ['brace', 'guard']), K('ballista', 'Grey Railway Gun', { atk: 0.5 }, ['pierce', 'splash'], { proj: 'shell' }), K('glider', 'Grey Zeppelin', { hp: 4 }, ['splash', 'farsight'], { proj: 'bombshell' })], [2, { masonry: 'The Grey Walls', smithing: 'Grey Steel' }]],
  };
  // a short tag for a variant's troops when its row names no unit for a class ("X-Men Catapult")
  const VEPI = { avengers: 'X-Men', thanosrealm: 'Kree', asgard: 'Jotun', guardians: 'Ravager', latveria: 'HYDRA', empire: 'First Order', rebels: 'Jedi', hutts: 'Crimson Dawn', mandalore: 'Death Watch',
    gondor: 'Númenórean', mordor: 'Isengard', erebor: 'Iron Hills', lothlorien: 'Mirkwood', rohan: 'Dunlending', imperium: 'Mechanicus', orks: 'Kroot', chaos: 'Necron', aeldari: 'Drukhari', tyranids: 'Cult' };

  // ------------------------------------------------------------------ build
  SL.VERSE_LIST = [];
  SL.VERSE_SKINS = [0, 1, 5]; // a world's factions: classic, the Variant (first win) and the Legendary
  SL.skinIdxFor = fid => (SL.FACTIONS[fid] && SL.FACTIONS[fid].verse ? SL.VERSE_SKINS : [...Array(SL.SKIN_COUNT).keys()]);
  SL.verseFactions = vid => SL.VERSE_LIST.filter(f => f.verse === vid);
  SL.buildVerse = function () {
    SL.buildFactions(R, SL.VERSE_LIST);
    for (const r of R) {
      const f = SL.FACTIONS[r.id];
      Object.assign(f, { verse: r.verse, fam: r.fam, persona: r.persona, cities: r.cities, variant: r.variant, toy: !!r.toy, doomName: r.doom });
      SL.KITS[r.id] = r.kit.slice(0, 6);
      SL.EXCLUSIVE[r.id] = r.ex; SL.EXCLUSIVE2[r.id] = r.ex2;
      SL.FB_ROWS[r.id] = r.fb; SL.CH_ROWS[r.id] = r.ch;
      SL.OATHS[r.id] = r.oath;
      SL.WONDERS[r.id] = { name: r.wonder[0], bonus: r.wonder[1], shape: r.wonder[2] };
      SL.QUIRKS[r.id] = r.quirk; SL.DOOM_NAME[r.id] = r.doom;
      const lg = VLEG[r.id]; SL.THEME_KIT['v_' + r.id] = lg[0]; SL.THEME_TREE['v_' + r.id] = lg[1];
    }
    // the shared builders, run over the worlds' factions
    const keep = SL.FACTION_LIST;
    SL.FACTION_LIST = SL.VERSE_LIST;
    try { SL.buildKits(); SL.buildTrees(); SL.buildHeroes(); } finally { SL.FACTION_LIST = keep; }
    for (const r of R) {
      const f = SL.FACTIONS[r.id], names = r.kit[6];
      // every troop by its name in the story
      for (const cls in names) {
        let id = f.kit[cls];
        if (!id) continue;
        if (id === cls) { // a basic class the family keeps: give the faction its own copy to carry the name
          const base = SL.UNITS[cls], nid = f.id + '_' + cls, look = Object.assign({}, base.look);
          if (['warrior', 'swordsman', 'berserker'].includes(cls) && r.kit[1]) look.weapon = r.kit[1];
          SL.UNITS[nid] = Object.assign({}, base, { id: nid, look, faction: f.id, baseType: cls, variant: true }); f.kit[cls] = id = nid;
        }
        const u = SL.UNITS[id];
        if (u && u.variant) u.name = names[cls];
      }
      // weapons the story gives each class
      for (const cls in f.kit) { const u = SL.UNITS[f.kit[cls]]; if (!u || !u.variant) continue;
        if (['spearman', 'defender', 'herald', 'scout'].includes(cls) && ['blaster', 'rifle', 'bolter'].includes(r.kit[2])) u.look = Object.assign({}, u.look, { weapon: r.kit[2] });
        if (['crossbowman', 'skirmisher'].includes(cls) && ['blaster', 'rifle', 'bolter'].includes(r.kit[2])) u.look = Object.assign({}, u.look, { weapon: r.kit[2] });
        if (cls === 'sapper' && ['blaster', 'rifle', 'bolter'].includes(r.kit[2])) u.look = Object.assign({}, u.look, { weapon: 'bomb' });
        if (cls === 'knight' && r.verse === 'toys') u.look = { body: 'construct', kind: 'tank' };
        if (cls === 'rider' && (r.verse === 'toys' || r.verse === 'starwars' || r.verse === 'marvel')) { if (r.verse === 'toys' && f.uniqueA.replaces !== 'rider') u.look = { body: 'construct', kind: 'tank', small: true }; else if (r.verse !== 'toys') u.look = Object.assign({}, u.look, { mount: 'skimmer', weapon: r.kit[2] }); }
        if (cls === 'catapult' && ['toys', 'wh40k', 'starwars'].includes(r.verse)) u.look = { body: 'machine', weapon: 'cannon' };
        if (cls === 'warbeast' && r.verse === 'toys') u.look = { body: 'construct', kind: 'tank' };
        if (cls === 'glider' && r.verse === 'toys') u.look = { body: 'construct', kind: 'gyro' };
      }
      // research names of the world
      const T = SL.treeFor(r.id), ren = SL.VERSE_RENAME[r.verse] || {};
      for (const id in ren) if (T.names[id] != null && !SL.TECHS[id].faction) T.names[id] = ren[id];
      T.branchNames = SL.VERSE_BRANCHES[r.verse].slice();
      const fb = SL.TECHS[f.tech] ? SL.TECHS[f.tech].branch : null; if (fb != null) T.branchNames[fb] = r.kit[0] + ' ' + T.branchNames[fb];
      // a hero's shot (Force lightning, repulsors...) comes from its look
      for (const u of [f.champion, f.fbUnit, f.uniqueA, f.uniqueB, f.superUnit]) if (u && u.look && u.look.proj) { u.proj = u.look.proj; }
      applyDesign(f);
      f.leaderName = f.champion ? f.champion.name : f.name;
    }
  };
  // ------------------------------------------------------------------ designs from the source stories (js/data/verse/*.js)
  // every troop's look, moveset and name, and a full army for the Variant: { base: { class | A | B | S | FB | CH: design }, variant: { ... } }
  // a design: { n: name, look: the whole look, ab: abilities added, abx: abilities removed, m: stat changes, rng: a set range, proj, d: a line about it }
  SL.VARIANT_MAP = {};
  const DKEYS = f => Object.assign({}, f.kit, { A: f.uniqueA && f.uniqueA.id, B: f.uniqueB && f.uniqueB.id, S: f.superUnit && f.superUnit.id, FB: f.fbUnit && f.fbUnit.id, CH: f.champion && f.champion.id });
  function dress(def, d) {
    if (d.n) def.name = d.n;
    if (d.look) def.look = Object.assign({}, d.look);
    const VPJ = SL.VERSE_PROJ || {}, pj = d.proj || (d.look && (d.look.proj || VPJ[d.look.weapon] || (d.look.body === 'vmodel' && VPJ[d.look.kind]))); // by weapon, or by the model for a vehicle
    if (pj) { def.proj = pj; if (def.look) def.look.proj = pj; }
    if (d.ab || d.abx) def.ab = [...new Set([...(def.ab || []).filter(a => !(d.abx || []).includes(a)), ...(d.ab || [])])];
    if (d.m) for (const k in d.m) if (k === 'rng') { if (def.rng >= 2 || d.m.rng >= 2) def.rng = Math.max(1, def.rng + d.m.rng); } else def[k] = Math.max(k === 'mv' ? 1 : k === 'def' ? 0 : 1, +((def[k] || 0) + d.m[k]).toFixed(2));
    if (d.rng) def.rng = d.rng; // a set range, for a hero whose weapon is not the class's (an archer on an eagle's class)
    if (d.d) def.desc = d.d;
  }
  function applyDesign(f) {
    const D = SL.VERSE_DESIGN && SL.VERSE_DESIGN[f.id]; if (!D) return;
    const keys = DKEYS(f), own = {}; // each troop's own abilities before its design: the Variant starts from these, not from the other side's moveset
    for (const k in D.base || {}) { const def = SL.UNITS[keys[k]]; if (def && !(k === 'warrior' && D.base.A && keys.A === keys.warrior)) { if (!own[def.id]) own[def.id] = (def.ab || []).slice(); dress(def, D.base[k]); } }
    // the Variant's own army: a copy of every unit, dressed as the other side of the story
    const map = SL.VARIANT_MAP[f.id] = {}, v = f.variant;
    for (const k0 in keys) {
      const bid = keys[k0], b = SL.UNITS[bid]; if (!b || map[bid]) continue;
      const k = bid === keys.A ? 'A' : k0; // the basic trooper is both the warrior class and unique unit A: design it as A
      const vd = (D.variant || {})[k] || (D.variant || {})[k0], id = bid + '_V';
      const def = Object.assign({}, b, { id, vvar: f.id, look: Object.assign({}, b.look), ab: (own[bid] || b.ab || []).slice() });
      def.name = k === 'CH' ? v.leader : k === 'S' ? v.s : k === 'FB' ? v.fb : k === 'A' ? v.a : k === 'B' ? v.b : (v.units && v.units[k]) || (VEPI[f.id] ? VEPI[f.id] + ' ' + (SL.UNITS[k] ? SL.UNITS[k].name : b.name) : b.name);
      if (vd) dress(def, vd);
      SL.UNITS[id] = def; map[bid] = id;
    }
  }
  SL.buildVerse();

  // ------------------------------------------------------------------ skins: the Variant and the Legendary
  // a Variant's leader is a different person: these dress the leader's model as them (same stats, new look)
  const VLEAD = {
    avengers: { weapon: 'orb', shield: false, torso: 'jack', helm: 'bald', proj: 'magic' },
    thanosrealm: { weapon: 'hammer', helm: 'hood', tint: '#2a3a6a', pelt: false, proj: 'zap' },
    asgard: { weapon: 'spear', helm: 'icecrown', skinCol: '#5a8ad8', armor: false, big: true },
    guardians: { weapon: 'bow', helm: 'crest', skinCol: '#3a6ad8', back: 'quiver' },
    latveria: { weapon: 'blaster', helm: 'officercap', skinCol: '#c8302a', robe: false, cape: false, torso: 'jack' },
    empire: { weapon: 'saber', saber: '#ff2a2a', helm: 'darkhelm', robe: true, cape: true, proj: 'zap' },
    rebels: { weapon: 'saber', saber: '#3aff5a', helm: 'ears', skinCol: '#7ab04a', small: true, proj: 'magic' },
    mordor: { weapon: 'staff', shield: false, helm: 'hood', beard: true, torso: 'robecoat', robe: true, big: false, tint: '#f0f0f0' },
    lothlorien: { weapon: 'bow', helm: 'antlers', robe: false, armor: true, back: 'quiver' },
    imperium: { weapon: 'hammer', helm: 'hood', tint: '#a02a2a', robe: true },
    orks: { weapon: 'spear', helm: 'beak', tusks: false, pelt: false, skinCol: '#a08a6a' },
    chaos: { weapon: 'staff', helm: 'skull', skinCol: '#b8c0c8' },
  };
  const baseGetSkin = SL.getSkin, VCACHE = new Map();
  SL.clearVerseSkins = () => VCACHE.clear(); // js/data/verse/worlds.js re-themes the lands after the skins are first built
  SL.getSkin = function (fid, idx) {
    const f = SL.FACTIONS[fid];
    if (!f || !f.verse) return baseGetSkin(fid, idx);
    idx = idx | 0; if (!SL.VERSE_SKINS.includes(idx)) idx = 0;
    const key = fid + ':' + idx; if (VCACHE.has(key)) return VCACHE.get(key);
    const sk = Object.assign({}, baseGetSkin(fid, 0), { idx, city: f.city });
    if (idx === 0) sk.name = f.name;
    if (idx === 1) {
      const v = f.variant;
      Object.assign(sk, { name: v.n, rarity: 'Variant', primary: v.c[0], secondary: v.c[1], skinTone: v.c[2], head: v.head, variant: v.n, vrow: v, leader: v.leader, names: {}, theme: 'variant', tag: null,
        treeColor: U.mix(f.biome.treeColor, v.c[0], 0.25), ground: U.mix(f.biome.ground, v.c[1], 0.12) });
      if (VLEAD[fid] && f.champion) sk.unitLook = { [f.champion.id]: VLEAD[fid] };
      const vm = SL.VARIANT_MAP[fid];
      if (vm && SL.VERSE_DESIGN && SL.VERSE_DESIGN[fid] && SL.VERSE_DESIGN[fid].variant) { sk.unitLook = {}; for (const bid in vm) sk.unitLook[bid] = Object.assign({ _r: 1 }, SL.UNITS[vm[bid]].look); }
    }
    if (idx === 5) {
      const L = f.legendary;
      Object.assign(sk, { name: L.name, rarity: 'Legendary', primary: L.primary, secondary: L.secondary, aura: L.aura, fx: L.fx, deco: L.deco.slice(), legendary: true, theme: 'v_' + fid, tag: null, names: {},
        ground: U.mix(f.biome.ground, L.primary, 0.3), treeColor: U.mix(f.biome.treeColor, L.aura, 0.3), mountain: U.mix(f.biome.mountain, L.secondary, 0.25), hit: L.aura, pcol: L.aura });
    }
    VCACHE.set(key, sk);
    return sk;
  };
  const baseUnitName = SL.skinUnitName;
  SL.skinUnitName = function (type, fid, idx) {
    const f = fid && SL.FACTIONS[fid], def = SL.UNITS[type];
    if (!f || !f.verse || idx !== 1 || !def) return baseUnitName(type, fid, idx);
    if (def.vvar) return def.name;
    if (SL.VARIANT_MAP[fid] && SL.VARIANT_MAP[fid][type]) return SL.UNITS[SL.VARIANT_MAP[fid][type]].name;
    const v = f.variant, cls = def.baseType || type;
    if (def.champion) return v.leader;
    if (def.super) return v.s;
    if (def.fbUnit) return v.fb;
    if (f.uniqueA && type === f.uniqueA.id) return v.a;
    if (f.uniqueB && type === f.uniqueB.id) return v.b;
    if (def.faction === fid && v.units[cls]) return v.units[cls];
    if (def.faction === fid && VEPI[fid] && SL.UNITS[cls]) return VEPI[fid] + ' ' + SL.UNITS[cls].name;
    return def.name;
  };
  const baseBlurb = SL.skinBlurb;
  SL.skinBlurb = function (fid, idx) {
    const f = SL.FACTIONS[fid];
    if (f && f.verse && idx === 1) return 'Your faction becomes ' + f.variant.n + ', led by ' + f.variant.leader + ': ' + f.variant.lore;
    if (f && f.verse && idx === 5) { const k = SL.skinKit(fid, 5); return 'Legendary: ' + Object.values(k || {}).map(id => SL.UNITS[id].name).join(', ') + ' join the army.'; }
    return baseBlurb ? baseBlurb(fid, idx) : '';
  };
  for (const f of SL.VERSE_LIST) SL.skinKit(f.id, 5);
})(globalThis.SL = globalThis.SL || {});
