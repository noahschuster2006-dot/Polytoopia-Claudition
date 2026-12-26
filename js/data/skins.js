/* Skins: every faction has 10 looks.
   0 Default · 1-4 themed (won by victories) · 5 Legendary
   6-8 themed (earned through achievements) · 9 Legendary homage (a nod to a famous story, with original names).
   A skin is more than a recolour: it changes how the faction's cities are built, what its troops wear and
   ride, what they are called, what their shots and blows look like, and the colour of its home land. */
(function (SL) {
  'use strict';
  const U = SL.U;
  // the unit classes every skin names, in order
  SL.SKIN_CLASSES = ['warrior', 'archer', 'rider', 'scout', 'defender', 'swordsman', 'catapult', 'knight', 'mystic', 'spearman', 'skirmisher', 'herald', 'berserker', 'crossbowman', 'ballista', 'warbeast', 'assassin', 'sapper', 'glider', 'colossus', 'thrall'];

  // ---- themes ----
  // id, skin name ({F} = faction), tag (put before unique units' names), palette [primary, secondary, ground, tree, treeColor, mountain],
  // fx, deco, look {city, head, fam (outfit culture), mount, proj (shots), siege (engine shots), hit (melee flash), pcol (shot colour)},
  // mood (b bright, d dark, a any), names (one per class, in SKIN_CLASSES order)
  const C = (id, n, tag, pal, fx, deco, look, mood, names) => ({ id, n, tag, p: pal[0], s: pal[1], g: pal[2], t: pal[3], tc: pal[4], m: pal[5], fx, deco, look, mood, names: names.split('|') });
  SL.SKIN_CONCEPTS = [
    C('frost', 'Frostbound {F}', 'Frost', ['#bfe6ff', '#3a7bd5', '#dfeaf0', 'snowpine', '#5a8a9a', '#eef6fa'], 'snow', ['furTrim'], { city: 'icefort', head: 'fur', fam: 'north', mount: 'elk', proj: 'zap', siege: 'rock', hit: '#bff4ff', pcol: '#bff4ff' }, 'a',
      'Ice Raider|Frost Archer|Elk Rider|Ski Scout|Glacier Guard|Rime Blade|Ice Hurler|Frost Knight|Snow Seer|Icicle Lancer|Sleet Skirmisher|Frost Herald|Blizzard Berserker|Frost Bolter|Hailstone Ballista|Snow Bear|Whiteout Assassin|Ice Sapper|Snow Kite|Frost Giant|Frozen Thrall'),
    C('ember', 'Emberforged {F}', 'Ember', ['#c4361a', '#ffb02e', '#8a6a4a', 'dead', '#4a2a1a', '#4a3030'], 'ember', ['spikes'], { city: 'forge', head: 'spikes', fam: 'west', mount: 'boar', proj: 'fire', siege: 'fire', hit: '#ffb02e', pcol: '#ff8a2a' }, 'a',
      'Cinder Brute|Flame Archer|Ash Rider|Smoke Scout|Magma Warden|Ember Blade|Fire Hurler|Pyre Knight|Flame Seer|Brand Spear|Spark Skirmisher|Ember Herald|Inferno Berserker|Flare Bolter|Fire Ballista|Salamander|Ash Stalker|Blast Sapper|Ember Kite|Furnace Colossus|Ash Thrall'),
    C('gilded', 'Gilded {F} Court', 'Gilded', ['#e0b030', '#ffffff', null, null, '#c8a040', null], 'sparkle', ['gold', 'cape'], { city: 'marble', head: 'laurelGold', fam: 'classic', mount: 'unicorn', proj: 'magic', hit: '#ffe680', pcol: '#ffd84a' }, 'b',
      'Palace Guard|Royal Bowman|Gold Cavalier|Court Runner|Treasury Warden|Royal Duelist|Gold Trebuchet|Paladin of Coin|Court Oracle|Halberdier|Coin Slinger|Royal Crier|Gilded Fury|Royal Arbalest|Gilded Ballista|Golden Lion|Court Poisoner|Royal Engineer|Gilded Glider|Golden Titan|Indentured Thrall'),
    C('shadow', 'Nightshade {F}', 'Night', ['#2a2a3a', '#8a5aff', '#5a5a6a', null, '#3a3a5a', '#3a3a4a'], 'smoke', ['glowEyes'], { city: 'gothic', head: 'hood', fam: 'dark', mount: 'nightmare', proj: 'magic', hit: '#b08aff', pcol: '#9a6aff' }, 'd',
      'Shade|Night Archer|Dusk Rider|Shadow Scout|Gloom Warden|Night Blade|Dark Hurler|Black Knight|Shadow Seer|Night Pike|Shade Skirmisher|Whisperer|Night Fury|Dusk Bolter|Shadow Ballista|Night Panther|Nightshade Assassin|Tunneler|Bat Glider|Shadow Colossus|Hollow Thrall'),
    C('verdant', 'Verdant {F} Wilds', 'Thorn', ['#3faa4a', '#e8f0a0', '#7ad060', 'oak', '#2a8a2a', null], 'leaves', ['leafy'], { city: 'treehouse', head: 'leafy', fam: 'celt', mount: 'stag', proj: 'thorn', siege: 'rock', hit: '#c8ff8a', pcol: '#7ad04a' }, 'b',
      'Thornguard|Leaf Archer|Stag Rider|Pathfinder|Bark Warden|Thorn Blade|Seed Lobber|Oak Knight|Grove Druid|Bramble Spear|Vine Skirmisher|Birdsong Herald|Wild Fury|Thorn Bolter|Root Ballista|Moss Bear|Leaf Stalker|Root Digger|Leaf Glider|Treant|Rootbound Thrall'),
    C('reef', 'Reefsong {F}', 'Reef', ['#ff7a6a', '#3ad0d0', '#d8c8a0', 'coral', '#ff9a8a', null], 'bubble', ['shells'], { city: 'coral', head: 'fins', fam: 'jungle', mount: 'seahorse', proj: 'javelin', siege: 'shell', hit: '#9affff', pcol: '#3ad0d0' }, 'b',
      'Reef Warrior|Coral Archer|Seahorse Rider|Tide Scout|Shell Guard|Coral Blade|Clam Catapult|Reef Knight|Tide Caller|Harpoon Lancer|Surf Skirmisher|Conch Herald|Riptide Fury|Spine Bolter|Urchin Ballista|Giant Crab|Eel Assassin|Pearl Diver|Flying Fish|Reef Leviathan|Drowned Thrall'),
    C('dune', 'Duneborn {F}', 'Dune', ['#d8a050', '#6a3a1a', '#e8cc8a', 'palm', '#7a9a3a', '#c8a070'], null, ['wrap'], { city: 'caravanserai', head: 'wrap', fam: 'desert', mount: 'camel', proj: 'stone', hit: '#ffe0a0', pcol: '#d8b070' }, 'b',
      'Dune Raider|Sand Archer|Camel Rider|Dune Runner|Sandstone Guard|Scimitar Dancer|Sand Hurler|Desert Lancer|Mirage Seer|Oasis Spear|Sling Skirmisher|Caravan Crier|Sandstorm Fury|Sun Bolter|Dune Ballista|Desert Lion|Sand Viper|Well Digger|Sand Kite|Sand Golem|Dune Thrall'),
    C('star', 'Starlit {F}', 'Star', ['#2a2a6a', '#f0e060', '#6a7aa0', 'crystal', '#a0a0ff', '#5a5a8a'], 'stars', ['halo'], { city: 'aerie', head: 'halo', fam: 'classic', mount: 'pegasus', proj: 'magic', hit: '#fff4a0', pcol: '#f0e060' }, 'b',
      'Star Guard|Comet Archer|Meteor Rider|Starseeker|Aegis of Stars|Nova Blade|Comet Hurler|Celestial Knight|Astrologer|Starlance|Spark Skirmisher|Star Herald|Supernova|Comet Bolter|Star Ballista|Starbeast|Eclipse Assassin|Crater Digger|Comet Glider|Constellation Titan|Starstruck Thrall'),
    C('bone', 'Bonewhite {F}', 'Bone', ['#e8e0c8', '#4a3a2a', '#a8a088', 'dead', '#8a7a5a', '#c8c0b0'], 'smoke', ['skull'], { city: 'bone', head: 'skull', fam: 'dark', mount: 'nightmare', proj: 'magic', hit: '#c8ff9a', pcol: '#9aff7a' }, 'd',
      'Skeleton|Bone Archer|Bone Rider|Skull Scout|Ossuary Guard|Grave Blade|Skull Hurler|Death Knight|Bone Seer|Rib Spear|Femur Skirmisher|Bell Ringer|Bone Fury|Bone Bolter|Rib Ballista|Bone Hound|Grave Stalker|Gravedigger|Bone Kite|Bone Colossus|Risen Thrall'),
    C('crystal', 'Crystalline {F}', 'Prism', ['#8ae8f8', '#e88af0', '#b8e0e0', 'crystal', '#9af0ff', '#c0b0f0'], 'sparkle', ['gem'], { city: 'crystal', head: 'crystal', fam: 'fey', mount: 'crystalbeast', proj: 'zap', siege: 'magic', hit: '#ffb0ff', pcol: '#e88af0' }, 'b',
      'Shard Warrior|Prism Archer|Crystal Rider|Glint Scout|Geode Guard|Shard Blade|Prism Catapult|Diamond Knight|Prism Mage|Quartz Lancer|Glitter Skirmisher|Chime Herald|Shatter Fury|Prism Bolter|Crystal Ballista|Crystal Beast|Glass Assassin|Gem Miner|Prism Glider|Crystal Colossus|Glass Thrall'),
    C('storm', 'Stormcrest {F}', 'Storm', ['#4a5a7a', '#f0f060', '#7a8a8a', 'pine', '#3a5a5a', '#6a7080'], 'lightning', [], { city: 'hall', head: 'wingedhelm', fam: 'north', mount: 'ram', proj: 'zap', siege: 'zap', hit: '#f0f060', pcol: '#f0f060' }, 'a',
      'Storm Warrior|Gale Archer|Thunder Rider|Wind Scout|Thunder Shield|Storm Blade|Thunder Catapult|Storm Knight|Storm Caller|Lightning Lance|Gust Skirmisher|Thunder Crier|Thunder Fury|Bolt Thrower|Storm Ballista|Thunderbird|Squall Assassin|Storm Sapper|Gale Glider|Storm Giant|Stormstruck Thrall'),
    C('harvest', 'Harvestide {F}', 'Harvest', ['#c8a040', '#7a3a1a', '#d0b070', 'oak', '#c88a2a', null], 'leaves', ['wideHat'], { city: 'thatch', head: 'wideHat', fam: 'west', mount: 'bull', proj: 'stone', siege: 'rock', hit: '#ffd070', pcol: '#e08a2a' }, 'b',
      'Pitchfork Militia|Hunter|Plough Rider|Scarecrow Scout|Haystack Guard|Scythe Dancer|Pumpkin Catapult|Harvest Knight|Hedge Witch|Pitchfork Lancer|Apple Slinger|Town Crier|Harvest Fury|Barn Bolter|Hay Ballista|Prize Bull|Field Mouse|Well Digger|Kite Flyer|Straw Colossus|Field Hand'),
    C('blossom', 'Blossom {F}', 'Petal', ['#f0a0c0', '#ffffff', '#b0d890', 'cherry', '#ffb0d0', null], 'petal', ['flower'], { city: 'pagoda', head: 'flower', fam: 'east', mount: 'stag', proj: 'magic', hit: '#ffc8e0', pcol: '#ff9ac8' }, 'b',
      'Petal Guard|Blossom Archer|Deer Rider|Petal Scout|Lotus Warden|Blossom Blade|Petal Catapult|Sakura Knight|Bloom Priestess|Petal Spear|Leaf Skirmisher|Spring Herald|Bloom Fury|Petal Bolter|Blossom Ballista|Spring Fox|Petal Assassin|Garden Sapper|Kite Dancer|Bloom Colossus|Wilted Thrall'),
    C('lava', 'Magmaborn {F}', 'Magma', ['#3a1a10', '#ff7a1a', '#6a4a3a', 'dead', '#5a2a1a', '#4a2a28'], 'ember', ['lava', 'glowEyes'], { city: 'lava', head: 'spikes', fam: 'dark', mount: 'hellhound', proj: 'fire', siege: 'fire', hit: '#ff8a2a', pcol: '#ff6a1a' }, 'd',
      'Magma Brute|Lava Archer|Hellhound Rider|Ash Scout|Basalt Guard|Obsidian Blade|Lava Catapult|Volcano Knight|Magma Seer|Obsidian Spear|Cinder Skirmisher|Rumble Herald|Eruption Fury|Basalt Bolter|Lava Ballista|Lava Drake|Obsidian Assassin|Vent Digger|Ash Glider|Magma Colossus|Cinder Thrall'),
    C('clockwork', 'Clockwork {F}', 'Clockwork', ['#b06a3a', '#3ac0a0', null, null, null, '#8a6a5a'], 'smoke', ['goggles', 'gears'], { city: 'clockwork', head: 'goggles', fam: 'west', mount: 'mech', proj: 'bullet', siege: 'ball', hit: '#ffe0a0', pcol: '#c8a060' }, 'b',
      'Gear Trooper|Rifleman|Steam Rider|Spyglass Scout|Boiler Guard|Piston Blade|Steam Cannon|Iron Cavalier|Inventor|Drill Lancer|Spring Skirmisher|Whistle Herald|Overboiled Fury|Repeater Bolter|Steam Ballista|Clockwork Hound|Automaton Spy|Engineer|Ornithopter|Steam Titan|Wind-Up Thrall'),
    C('knight', 'Chivalric {F}', 'Knightly', ['#2a4a9a', '#e8e0c0', null, 'oak', null, null], null, ['cape', 'banner'], { city: 'castle', head: 'greathelm', fam: 'west', mount: 'horse', proj: 'arrow', siege: 'rock', hit: '#ffffff', pcol: '#e8e0c0' }, 'b',
      'Man-at-Arms|Longbowman|Squire|Page|Shieldbearer|Knight Errant|Trebuchet|Paladin|Abbot|Pikeman|Yeoman|Herald of Arms|Crusader|Arbalest|Springald|Destrier|Cutpurse|Siege Engineer|Kite Knight|Siege Tower|Serf'),
    C('spectral', 'Spectral {F}', 'Phantom', ['#a0c0d0', '#e0ffff', '#8a9a9a', 'dead', '#6a8a8a', '#9aa8b0'], 'smoke', ['glowEyes'], { city: 'spirit', head: 'hood', fam: 'fey', mount: 'nightmare', proj: 'magic', hit: '#c0ffff', pcol: '#9affff', ghost: true }, 'd',
      'Phantom|Wisp Archer|Spectral Horseman|Will-o\'-Wisp|Wailing Guard|Revenant|Poltergeist|Spectral Knight|Medium|Phantom Pike|Haunt|Banshee|Wrath Spirit|Ghost Bolter|Ectoplasm Ballista|Ghost Hound|Haunter|Grave Digger|Wisp Glider|Phantom Colossus|Lost Soul'),
    C('jade', 'Jade Dynasty {F}', 'Jade', ['#2a9a6a', '#f0e0a0', '#90c890', 'bamboo', '#3aaa5a', '#6a9a8a'], null, ['gold'], { city: 'pagoda', head: 'dragonhat', fam: 'east', mount: 'qilin', proj: 'arrow', siege: 'fire', hit: '#a0ffd0', pcol: '#f0e0a0' }, 'b',
      'Jade Guard|Jade Archer|Qilin Rider|Silk Scout|Jade Shield|Jian Dancer|Firework Cart|Jade General|Sage|Guandao Spear|Kite Skirmisher|Gong Herald|Tiger Fury|Repeating Crossbow|Rocket Cart|Jade Lion|Silk Assassin|Tunnel Digger|Silk Kite|Jade Colossus|Peasant'),
    C('sun', 'Sunfire {F}', 'Sun', ['#ff9a1a', '#ffe060', '#d8c070', 'acacia', '#9a9a3a', '#d8a060'], 'ember', ['halo'], { city: 'ziggurat', head: 'sunburst', fam: 'jungle', mount: 'lion', proj: 'fire', siege: 'fire', hit: '#fff080', pcol: '#ffd040' }, 'b',
      'Sun Warrior|Ray Archer|Dawn Rider|Sunrunner|Solar Guard|Sun Blade|Sun Catapult|Solar Knight|Sun Priest|Dawn Spear|Flare Skirmisher|Dawn Herald|Sunburst Fury|Ray Bolter|Sun Ballista|Sun Lion|Eclipse Blade|Sun Digger|Sun Kite|Sun Colossus|Sunbaked Thrall'),
    C('moon', 'Moonlit {F}', 'Moon', ['#4a5a9a', '#e0e8ff', '#7a8aa0', 'silver', '#a8c0d8', '#8a90b0'], 'stars', ['circlet'], { city: 'temple', head: 'circlet', fam: 'fey', mount: 'wolf', proj: 'magic', hit: '#e0e8ff', pcol: '#c8d8ff' }, 'a',
      'Moon Guard|Moon Archer|Moon Wolf Rider|Night Scout|Crescent Warden|Silver Blade|Moonstone Catapult|Lunar Knight|Moon Oracle|Crescent Lance|Tide Skirmisher|Night Herald|Moonmad Fury|Silver Bolter|Moon Ballista|Moon Wolf|Silver Assassin|Moon Digger|Owl Glider|Moon Colossus|Moonstruck Thrall'),
    C('scrap', 'Scrapyard {F}', 'Scrap', ['#8a4a2a', '#c0c0c0', '#9a8060', 'dead', '#6a4a2a', '#7a5a4a'], 'smoke', ['spikes'], { city: 'scrap', head: 'goggles', fam: 'west', mount: 'boar', proj: 'bullet', siege: 'ball', hit: '#ffc080', pcol: '#c0c0c0' }, 'd',
      'Scrapper|Junk Archer|Buggy Rider|Scavenger|Barricader|Scrap Blade|Junk Flinger|Chrome Knight|Gearhead Prophet|Rebar Lancer|Tyre Skirmisher|Loudhailer|Road Fury|Nail Gunner|Harpoon Rig|Mutant Hound|Sniper|Demolisher|Hang-Glider|Scrap Titan|Wastelander'),
    C('carnival', 'Carnival {F}', 'Circus', ['#ff3a6a', '#3affd0', null, null, '#ff8ad0', null], 'petal', ['masquerade'], { city: 'candy', head: 'masquerade', fam: 'west', mount: 'pony', proj: 'magic', siege: 'ball', hit: '#ffe04a', pcol: '#ff8ad0' }, 'b',
      'Strongman|Knife Thrower|Pony Rider|Acrobat|Big Top Guard|Juggler of Blades|Circus Cannon|Lion Tamer|Fortune Teller|Stilt Walker|Clown Skirmisher|Barker|Wild Clown|Dart Thrower|Big Top Cannon|Circus Lion|Trickster|Pyro Clown|Trapeze Flyer|Giant Puppet|Mime'),
    C('rune', 'Runescribed {F}', 'Rune', ['#2a3a3a', '#6affd0', '#8a9a90', 'silver', '#7ab0a0', '#6a7a7a'], 'runes', ['runes'], { city: 'stones', head: 'hood', fam: 'north', mount: 'wolf', proj: 'magic', siege: 'magic', hit: '#6affd0', pcol: '#6affd0' }, 'a',
      'Rune Warrior|Rune Archer|Rune Rider|Runescout|Runestone Guard|Rune Blade|Rune Catapult|Rune Knight|Runecaster|Rune Spear|Glyph Skirmisher|Rune Herald|Rune Fury|Glyph Bolter|Rune Ballista|Rune Wolf|Glyph Assassin|Rune Miner|Rune Glider|Rune Golem|Bound Thrall'),
    C('abyss', 'Abyssal {F}', 'Deep', ['#0a1a2a', '#3affc0', '#3a4a5a', 'mushroom', '#2a6a6a', '#2a3a48'], 'bubble', ['glowEyes'], { city: 'trench', head: 'tentacles', fam: 'dark', mount: 'eel', proj: 'magic', siege: 'magic', hit: '#3affc0', pcol: '#3affc0' }, 'd',
      'Deep Warrior|Ink Archer|Eel Rider|Lanternfish Scout|Abyss Guard|Deep Blade|Ink Catapult|Abyssal Knight|Deep Seer|Barb Spear|Ink Skirmisher|Whale-Song Herald|Frenzied Fury|Spine Bolter|Ink Ballista|Deep Horror|Ink Assassin|Trench Digger|Ray Glider|Leviathan|Drowned Thrall'),
    C('toxic', 'Toxic {F}', 'Plague', ['#5a7a1a', '#c0ff2a', '#7a8a3a', 'mushroom', '#9aff3a', '#4a5a3a'], 'spores', ['glowEyes'], { city: 'factory', head: 'goggles', fam: 'dark', mount: 'rat', proj: 'dart', siege: 'bombshell', hit: '#c0ff2a', pcol: '#9aff3a' }, 'd',
      'Plague Brute|Spore Archer|Rat Rider|Gasmask Scout|Sludge Guard|Rot Blade|Barrel Lobber|Plague Knight|Plague Doctor|Rot Spear|Spore Skirmisher|Plague Crier|Mutant Fury|Acid Bolter|Sludge Ballista|Mutant Rat|Venom Assassin|Sewer Digger|Spore Glider|Sludge Colossus|Infected Thrall'),
    C('neon', 'Neon {F}', 'Cyber', ['#13131f', '#ff2e88', '#3a3a50', null, '#3cf2ff', '#2a2a3a'], 'sparkle', ['visor', 'glowEyes'], { city: 'neon', head: 'visor', fam: 'west', mount: 'skimmer', proj: 'zap', siege: 'zap', hit: '#3cf2ff', pcol: '#ff2e88' }, 'a',
      'Cyber Brawler|Laser Archer|Hover Rider|Drone Scout|Shield Unit|Plasma Blade|Rail Cannon|Mech Knight|Code Runner|Arc Lancer|Pulse Skirmisher|Broadcaster|Overclocked Fury|Laser Bolter|Rail Ballista|Robo Hound|Cyber Ninja|Hacker|Jet Glider|Mecha Titan|Drone Thrall'),
    C('hive', 'Hive {F}', 'Hive', ['#c89a1a', '#2a1a0a', '#a89060', 'mushroom', '#c8a040', '#7a6a4a'], 'spores', ['glowEyes'], { city: 'hive', head: 'antennae', fam: 'dark', mount: 'lizard', proj: 'thorn', siege: 'bombshell', hit: '#ffd040', pcol: '#c8ff40' }, 'd',
      'Drone Warrior|Stinger Archer|Beetle Rider|Scout Ant|Carapace Guard|Mantis Blade|Spit Catapult|Beetle Knight|Hive Mind|Stinger Lancer|Swarm Skirmisher|Buzz Herald|Frenzy Hornet|Spit Bolter|Acid Ballista|Giant Beetle|Mantis Assassin|Tunnel Ant|Wasp Glider|Hive Queen|Worker Drone'),
    C('lantern', 'Lantern Festival {F}', 'Lantern', ['#d02a2a', '#ffd040', null, 'cherry', '#ff8a6a', null], 'petal', ['lanterns'], { city: 'lantern', head: 'topknot', fam: 'east', mount: 'lion', proj: 'fire', siege: 'fire', hit: '#ffd040', pcol: '#ff4ac0' }, 'b',
      'Lantern Bearer|Firework Archer|Lion Dance Rider|Lamplighter|Gate Warden|Ribbon Blade|Firework Cart|Dragon Dancer|Fortune Sage|Tassel Spear|Sparkler Skirmisher|Drum Herald|Firecracker Fury|Rocket Bolter|Rocket Rack|Lion Dancer|Masked Dancer|Powder Maker|Sky Lantern|Paper Dragon|Lantern Carrier'),
    C('pirate', 'Buccaneer {F}', 'Corsair', ['#1a2a4a', '#e8d8a8', null, 'palm', null, null], 'bubble', ['bandana', 'gold'], { city: 'harbor', head: 'tricorn', fam: 'west', mount: 'horse', proj: 'bullet', siege: 'ball', hit: '#ffe0a0', pcol: '#d8d8d8' }, 'a',
      'Deckhand|Musketeer|Shore Raider|Lookout|Bosun|Cutlass Duelist|Cannon Crew|Captain|Sea Witch|Boarding Pike|Powder Monkey|Shanty Singer|Rum-Mad Brawler|Blunderbuss|Deck Cannon|Shark|Cutthroat|Powder Keg|Sail Glider|Kraken-Tamer|Press-Ganged Thrall'),
    C('frontier', 'Frontier {F}', 'Frontier', ['#8a4a2a', '#e8c070', '#c8b080', 'cactus', '#6a8a3a', '#b07a5a'], null, ['wideHat'], { city: 'timber', head: 'wideHat', fam: 'west', mount: 'horse', proj: 'bullet', siege: 'ball', hit: '#ffe0a0', pcol: '#d8c090' }, 'b',
      'Ranch Hand|Sharpshooter|Cowpoke|Tracker|Deputy|Gunslinger|Gatling Cart|Marshal|Medicine Show|Lancer|Bandit|Town Crier|Outlaw|Rifleman|Gatling Gun|Longhorn|Bounty Hunter|Dynamiter|Balloonist|Iron Horse|Prospector'),
    C('bronze', 'Bronze Phalanx {F}', 'Bronze', ['#a8501a', '#e8c060', '#c8b890', 'cypress', '#5a7a3a', '#c8b8a0'], null, ['cape'], { city: 'citadel', head: null, fam: 'classic', mount: 'horse', proj: 'javelin', siege: 'rock', hit: '#ffd080', pcol: '#c8a060' }, 'b',
      'Hoplite|Bow Hoplite|Hippeus|Runner|Phalanx Shield|Bronze Blade|Stone Thrower|Strategos|Oracle|Sarissa Spear|Peltast|Messenger|Myrmidon Fury|Belly-Bow Bolter|Bolt Engine|War Bull|Secret Watchman|Wall Breaker|Winged Daredevil|Bronze Titan|Helot'),
    C('fungal', 'Sporeling {F}', 'Spore', ['#c84a3a', '#f0e8d0', '#a8a070', 'mushroom', '#e86a5a', '#8a7a6a'], 'spores', ['flower'], { city: 'mushroom', head: 'beanie', fam: 'fey', mount: 'boar', proj: 'thorn', siege: 'magic', hit: '#f0e8d0', pcol: '#e8d8a0' }, 'b',
      'Mushroom Guard|Spore Archer|Boar Rider|Puffball Scout|Cap Warden|Mycelium Blade|Puffball Lobber|Toadstool Knight|Spore Shaman|Stalk Spear|Spore Skirmisher|Mushroom Crier|Spore Fury|Spore Bolter|Puffball Ballista|Truffle Boar|Spore Assassin|Root Digger|Spore Glider|Toadstool Giant|Spore-Bound Thrall'),
  ];
  const CON = {}; for (const c of SL.SKIN_CONCEPTS) CON[c.id] = c;
  SL.SKIN_THEMES = SL.SKIN_CONCEPTS; // older name, used by the wiki

  SL.RARITY = ['Default', 'Common', 'Rare', 'Rare', 'Epic', 'Legendary', 'Common', 'Rare', 'Epic', 'Legendary'];
  SL.SKIN_COUNT = 10;
  SL.LEGENDARY_IDX = [5, 9];
  SL.WIN_SKINS = [1, 2, 3, 4];
  SL.ACHIEVE_SKINS = [6, 7, 8];

  // ---- the homage Legendaries: each a nod to a famous story or game that fits the faction, with names of its own ----
  // [name, nod, primary, secondary, aura, fx, deco, theme (for the other names), look {city, head, mount, skinTone, proj, hit},
  //  names {class: name}]
  const H = (name, nod, p, s, aura, fx, deco, theme, look, names) => ({ name, nod, p, s, aura, fx, deco, theme, look: look || {}, names: names || {} });
  SL.HOMAGE = {
    valdren: H('Dragon-Tamer Isle', 'dragon-training Viking tales', '#3a4a2a', '#e0c070', '#ffb84a', 'ember', ['cape', 'furTrim'], 'storm', { mount: 'drake', proj: 'fire', hit: '#ffb84a' }, { warrior: 'Dragon Trainee', rider: 'Dragon Rider', archer: 'Net-Shot Thrower', knight: 'Night-Wing Flyer', mystic: 'Village Elder', warbeast: 'Hatchling Dragon' }),
    ashkari: H('Lamp & Carpet Street-Thieves', 'the Arabian Nights', '#3a1a6a', '#f0c040', '#9ad8ff', 'sparkle', ['cape', 'gold'], 'dune', { mount: 'camel', proj: 'magic' }, { scout: 'Street Rat', mystic: 'Lamp Djinn', knight: "Sultan's Guard", warrior: 'Bazaar Brawler', assassin: 'Palace Thief', warbeast: 'Monkey Sidekick' }),
    tenmori: H('Hidden Village Shinobi', 'ninja anime', '#2a2a3a', '#ff8a1a', '#ffa040', 'smoke', ['headband', 'cape'], 'shadow', { head: 'headband', proj: 'dart', hit: '#ff8a1a' }, { warrior: 'Genin', scout: 'Shinobi Runner', mystic: 'Seal Master', assassin: 'Shadow-Clone Ninja', knight: 'Jonin', herald: 'Summoned Toad' }),
    quilloa: H("The Llama Emperor's Court", 'a groovy llama emperor', '#4a1a6a', '#f0c030', '#ffe680', 'sparkle', ['gold', 'crown'], 'gilded', { mount: 'llama', city: 'terrace' }, { rider: 'Llama Lancer', mystic: 'Palace Alchemist', knight: "Emperor's Guard", warrior: 'Palace Strongman', scout: 'Kindly Village Shepherd' }),
    marovia: H('The Three Hundred of the Hot Gates', 'a stand of Spartan legend', '#7a1010', '#c89040', '#ffb070', 'ember', ['cape'], 'bronze', { hit: '#ff6040' }, { warrior: 'Hot-Gates Hoplite', defender: 'Phalanx Wall', knight: 'Warrior-King', mystic: 'Ephor Oracle', berserker: 'Kick-Into-the-Pit Fury' }),
    zambaru: H('Pride of the Sunlit Rock', 'the lion king of the savanna', '#c8801a', '#5a2a0a', '#ffd070', 'leaves', ['mane', 'gold'], 'sun', { mount: 'lion', head: 'mask' }, { warrior: 'Lioness Hunter', rider: 'Lion Rider', mystic: 'Baobab Shaman', knight: 'Pride King', scout: 'Hornbill Herald', warbeast: 'Warthog Pal' }),
    hollenvar: H('Twenty Thousand Leagues Voyagers', 'Jules Verne adventures', '#1a3a4a', '#c89a3a', '#9af0ff', 'bubble', ['goggles', 'gears'], 'clockwork', { city: 'clockwork' }, { knight: 'Submarine Captain', mystic: 'Professor of the Deep', scout: 'Balloon Navigator', warrior: 'Harpoon Sailor', colossus: 'Iron Submarine' }),
    ixtaca: H('Jungle Sky-Hunters', 'alien trophy-hunter films', '#2a3a2a', '#c8ff40', '#c8ff40', 'lightning', ['visor', 'glowEyes'], 'shadow', { head: 'visor', proj: 'zap', hit: '#c8ff40' }, { warrior: 'Trophy Hunter', archer: 'Shoulder-Cannon Stalker', assassin: 'Cloaked Stalker', scout: 'Heat-Sight Tracker', knight: 'Elder Hunter' }),
    seluun: H('Chrome Road War-Riders', 'post-apocalyptic road-war films', '#3a3a3a', '#e0e0e0', '#ff7a2a', 'ember', ['goggles', 'spikes'], 'scrap', { mount: 'boar', head: 'goggles' }, { warrior: 'War Kid', rider: 'Interceptor Rider', mystic: 'Flame-Guitar Prophet', knight: 'Road Warlord', scout: 'Pole-Cat Rider' }),
    koralai: H('Cursed Moon-Pearl Crew', 'cursed pirate adventures', '#1a2a3a', '#e8d8b0', '#a0ffe0', 'bubble', ['bandana', 'glowEyes', 'gold'], 'pirate', { head: 'tricorn', hit: '#a0ffe0' }, { knight: 'Cursed Captain', warrior: 'Skeleton Deckhand', mystic: 'Bayou Seer', scout: 'Monkey Lookout', archer: 'Flintlock Gunner' }),
    dravik: H('Red-Gold Arc Armour', 'armoured superhero films', '#a01a1a', '#f0c030', '#9af0ff', 'lightning', ['visor', 'glowEyes', 'gold'], 'neon', { head: 'visor', proj: 'zap', hit: '#9af0ff' }, { knight: 'Arc-Armour Ace', warrior: 'Repulsor Trooper', mystic: 'Garage Genius', glider: 'Rocket-Boot Flyer', colossus: 'Heavy Buster Frame' }),
    lumeri: H('Order of the Humming Blade', 'space-opera knight sagas', '#e8e0d0', '#5ac8ff', '#5ac8ff', 'stars', ['hood', 'cape'], 'star', { head: 'hood', proj: 'zap', hit: '#5ac8ff' }, { warrior: 'Blade Initiate', swordsman: 'Blade Knight', mystic: 'Grand Master of the Order', archer: 'Blaster Ranger', knight: 'Starfighter Ace', assassin: 'Red-Blade Apprentice' }),
    ombasi: H('Hidden Panther Kingdom', 'superhero panther-king films', '#1a1a2a', '#b08aff', '#c8a0ff', 'sparkle', ['gold', 'glowEyes'], 'neon', { head: 'mask', mount: 'jaguar', city: 'mudbrick' }, { knight: 'Panther King', warrior: 'Spear-Maiden Guard', rider: 'Rhino Rider', mystic: 'Heart-Herb Priest', glider: 'Talon Flyer' }),
    tsurai: H("The Snow Queen's Court", 'the snow queen fairy tale', '#bfe0ff', '#4a6ad0', '#e0f4ff', 'snow', ['icecrown', 'cape'], 'frost', { head: 'icecrown' }, { knight: "Snow Queen's Knight", colossus: 'Snow-Brute Golem', mystic: 'Ice Sorceress', warrior: 'Ice Harvester', scout: 'Reindeer Runner', warbeast: 'Talking Snowman' }),
    velloran: H('All-for-One Musketeers', 'the three musketeers', '#1a3a8a', '#f0e0a0', '#ffe080', 'sparkle', ['wideHat', 'cape'], 'knight', { head: 'wideHat', proj: 'bullet' }, { swordsman: 'Musketeer', archer: 'Musket Guard', knight: 'Captain of Musketeers', assassin: "Cardinal's Spy", mystic: 'Scheming Cardinal', scout: 'Country Cadet' }),
    kethari: H('High-Noon Gunslingers', 'spaghetti westerns', '#6a3a1a', '#e8c080', '#ffd080', null, ['wideHat'], 'frontier', {}, { knight: 'High-Noon Drifter', mystic: 'Snake-Oil Doctor', warrior: 'Saloon Brawler', assassin: 'Poncho Gunslinger' }),
    pandrel: H('Dragon-Scroll Kung-Fu Masters', 'kung-fu panda films', '#2a2a2a', '#f0c030', '#ffe680', 'petal', ['headband'], 'jade', { head: 'headband', hit: '#ffe680' }, { warrior: 'Noodle-Shop Brawler', knight: 'Scroll Master', mystic: 'Old Tortoise Sage', scout: 'Monkey-Style Runner', berserker: 'Tiger-Style Fighter', assassin: 'Mantis-Style Striker' }),
    oruvan: H('Ballad of the Disguised General', 'the ballad of a daughter who went to war', '#a01a1a', '#2a2a2a', '#ffd040', 'petal', ['cape'], 'lantern', {}, { knight: 'Disguised General', mystic: 'Ancestor Spirit', scout: 'Lucky Cricket Scout', warbeast: 'Little Guardian Dragon', warrior: 'Matchmaker-Failed Recruit' }),
    brakka: H("The Swamp Ogre's Fairytale Misfits", 'fairytale-parody films', '#5a7a2a', '#8a5a2a', '#c8ff70', 'spores', ['leafy'], 'fungal', { mount: 'pony', city: 'stilt' }, { knight: 'Swamp Ogre', rider: 'Talking Donkey Rider', mystic: 'Fairy Godmother', warrior: 'Fairytale Misfit', colossus: 'Giant Gingerbread Man', scout: 'Puss-in-Boots Duelist' }),
    gemmora: H('Seven Singing Miners', 'the seven miners of the fairy tale', '#5a2a6a', '#f0c040', '#ff80c0', 'sparkle', ['gem'], 'crystal', { head: 'beanie', city: 'stone' }, { warrior: 'Singing Miner', sapper: 'Pick-and-Shovel Miner', mystic: 'Magic Mirror Seer', knight: 'Wandering Prince', scout: 'Lantern Miner' }),
    haldune: H('Deep-Desert Sand-Walkers', 'spice-desert space epics', '#c8a070', '#2a4a8a', '#5ab0ff', null, ['goggles', 'wrap'], 'dune', { head: 'wrap', skinTone: '#c8a080', hit: '#5ab0ff' }, { colossus: 'Great Sandworm', warrior: 'Sand-Walker', mystic: 'Spice Seer', rider: 'Worm Rider', assassin: 'Glass-Knife Assassin' }),
    ilvak: H('Mammoth-Trek Herd', 'ice-age animal comedies', '#8a6a4a', '#e0f0ff', '#e0f0ff', 'snow', ['furTrim'], 'frost', { mount: 'mammoth' }, { warbeast: 'Woolly Mammoth', rider: 'Sabre-Tooth Rider', scout: 'Acorn-Chasing Squirrel', mystic: 'Sleepy Sloth Sage', knight: 'Herd Leader' }),
    arrinmar: H('Ship-of-the-Line Admiralty', 'age-of-sail naval epics', '#1a2a5a', '#f0f0f0', '#ffe080', 'bubble', ['tricorn', 'gold', 'cape'], 'pirate', { head: 'tricorn' }, { knight: 'Post-Captain', warrior: 'Able Seaman', archer: 'Marine Rifleman', mystic: 'Ship Surgeon', scout: 'Midshipman' }),
    teokan: H('Temple of the Golden Idol', 'whip-cracking archaeology adventures', '#7a5a2a', '#f0c030', '#ffe080', 'sparkle', ['gold'], 'sun', { head: 'wideHat' }, { scout: 'Whip-Cracking Archaeologist', warrior: 'Temple Guardian', catapult: 'Rolling Boulder Trap', mystic: 'Idol Keeper', knight: 'Fedora Adventurer', assassin: 'Rival Treasure Hunter' }),
    mossgarde: H('Merry Outlaws of the Greenwood', 'ballads of forest outlaws', '#2a6a2a', '#a8701a', '#c8ff80', 'leaves', ['hood', 'feather'], 'verdant', { head: 'hood', proj: 'arrow' }, { archer: 'Greenwood Outlaw', knight: 'Hooded Archer-Lord', mystic: 'Merry Friar', scout: 'Wandering Minstrel', warrior: 'Quarterstaff Giant', assassin: 'Sheriff-Robbing Thief' }),
    rhunvale: H('Forest-Spirit Wolf Clan', 'forest-spirit animated epics', '#e8e0d0', '#c02020', '#ffffff', 'leaves', ['mask'], 'verdant', { mount: 'wolf', head: 'mask' }, { rider: 'Wolf-Riding Princess', warbeast: 'Great White Wolf', mystic: 'Night-Walking Forest Spirit', scout: 'Rattling Tree Sprite', knight: 'Cursed Prince' }),
    kaskara: H('Atomic Kaiju Island', 'giant-monster films', '#2a3a3a', '#5af0ff', '#5af0ff', 'lightning', ['spikes', 'glowEyes'], 'lava', { proj: 'zap', siege: 'zap', hit: '#5af0ff' }, { colossus: 'Atomic Lizard King', warbeast: 'Giant Moth Kaiju', warrior: 'Monster-Island Ranger', mystic: 'Tiny Twin Priestesses', knight: 'Kaiju Defence Pilot' }),
    yunari: H('Prince of the Rewinding Sands', 'time-rewinding desert-prince games', '#6a1a2a', '#e8c070', '#ffe0a0', 'sparkle', ['wrap', 'gold'], 'dune', { head: 'turban' }, { knight: 'Rewinding Prince', scout: 'Wall-Running Acrobat', mystic: 'Scheming Vizier', assassin: 'Hourglass Assassin', warrior: 'Sand Wraith' }),
    bellacor: H('Knights of the Coconut Grail', 'a famous medieval comedy', '#5a5a6a', '#e0d0a0', '#ffe080', 'sparkle', ['cape', 'banner'], 'knight', {}, { rider: 'Coconut-Clopping Knight', knight: 'Knight Who Never Yields', mystic: 'Enchanter of Fire', warbeast: 'Killer Rabbit', catapult: 'Cow Catapult', herald: 'Brave Minstrel', defender: 'Knight Who Says No' }),
    tamberu: H('Wayfinder Ocean-Voyagers', 'island wayfinding adventures', '#1a6a8a', '#f0c070', '#ffd0a0', 'bubble', ['flower'], 'reef', { head: 'feather' }, { knight: 'Shape-Shifting Demigod', mystic: 'Grandmother Wayfinder', warrior: 'Coconut-Armoured Raider', warbeast: 'Giant Glitter Crab', scout: 'Chicken Stowaway' }),
    aetherion: H('Zero-to-Hero Olympians', 'animated Greek hero musicals', '#e8e0d0', '#f0a020', '#ffd84a', 'sparkle', ['laurelGold', 'cape'], 'gilded', { mount: 'pegasus' }, { warrior: 'Hero-in-Training', knight: 'Demigod Champion', rider: 'Winged-Steed Rider', mystic: 'Three-Fates Seer', colossus: 'Rock Titan', herald: 'Gospel Muse' }),
    skaldheim: H('Ghost of the Northern Wilds', 'a pale-skinned god-slayer saga', '#3a2a2a', '#c02020', '#ff6040', 'snow', ['beard'], 'storm', { head: 'beard', skinTone: '#e0dcd0', hit: '#ff6040' }, { knight: 'Ash-Pale Exile', archer: 'Boy Archer', mystic: 'Talking-Head Sage', warbeast: 'World-Serpent Hatchling', berserker: 'Chained-Blade Fury' }),
    khemetra: H('Curse of the Risen Mummy', 'mummy adventure films', '#c8b890', '#2a5ab0', '#40ffd0', 'smoke', ['wraps', 'glowEyes'], 'bone', { head: 'wraps', city: 'pyramid' }, { warrior: 'Mummy Guard', knight: 'Risen High Priest', warbeast: 'Scarab Swarm', mystic: 'Book-of-the-Dead Reader', scout: 'Treasure-Hunting Librarian' }),
    longwei: H('Cloud-Somersault Pilgrims', 'the journey to the west', '#d0a020', '#a01a1a', '#ffe080', 'sparkle', ['circlet'], 'jade', { head: 'circlet' }, { knight: 'Stone-Born Monkey King', mystic: 'Pilgrim Monk', warrior: 'Pig-Spirit Brawler', berserker: 'Sand-Spirit Fury', glider: 'Cloud Rider' }),
    xochital: H('Marigold Land of the Remembered', 'day-of-the-dead musicals', '#ff8a1a', '#7a2a9a', '#ffb040', 'petal', ['flower', 'skull'], 'bone', { head: 'skull', city: 'candy' }, { warrior: 'Sugar-Skull Mariachi', mystic: 'Spirit-Guide Alebrije', warbeast: 'Winged Alebrije Jaguar', knight: 'Famous Singing Skeleton', scout: 'Street-Dog Guide' }),
    tuathan: H("Pot of Gold at the Rainbow's End", 'leprechaun folklore', '#1a8a3a', '#f0c030', '#ffe060', 'sparkle', ['gold'], 'gilded', { head: 'wideHat' }, { warrior: 'Leprechaun Brawler', mystic: 'Rainbow Wishmaker', scout: 'Four-Leaf Scout', knight: 'Pot-of-Gold Keeper' }),
    garudan: H('Slingshot Fury Flock', 'slingshot bird games', '#d02a2a', '#f0e0c0', '#ffe060', 'sparkle', [], 'carnival', { siege: 'ball', proj: 'ball' }, { catapult: 'Bird Slingshot', warrior: 'Red Fury Bird', archer: 'Egg-Drop Bomber', knight: 'Mighty Eagle', warbeast: 'Big Brother Bird', assassin: 'Boomerang Bird' }),
    atlantar: H('Trident Throne of the Deep', 'undersea king comics and mermaid tales', '#1a6a5a', '#f0c030', '#9affe0', 'bubble', ['shellcrown', 'gold'], 'reef', { mount: 'seahorse' }, { knight: 'Trident King', rider: 'Seahorse Cavalry', mystic: 'Bargaining Sea-Witch', warbeast: 'Kraken-Kin', scout: 'Singing Crab Courtier' }),
    titanforge: H('Drift-Linked Mech Rangers', 'giant-robot vs kaiju films', '#3a4a5a', '#f0a020', '#5af0ff', 'lightning', ['visor'], 'neon', { mount: 'mech' }, { colossus: 'Drift-Linked Mecha', knight: 'Mech Pilot', warrior: 'Ranger Trooper', mystic: 'Kaiju Scientist', catapult: 'Plasma-Cannon Arm' }),
    kitsuneya: H('Sun-Wolf Brush Goddess', 'ink-brush wolf-goddess games', '#f8f4ec', '#d02a2a', '#ffb0a0', 'petal', ['flower'], 'blossom', { mount: 'wolf', proj: 'magic' }, { knight: 'Sun-Wolf Goddess', mystic: 'Celestial Brush Painter', scout: 'Tiny Wandering Artist', warrior: 'Paper Fox', rider: 'White-Wolf Rider' }),
    necrovar: H("The Pumpkin King's Holiday Town", 'stop-motion holiday nightmares', '#1a1a1a', '#ff8a1a', '#ff8a1a', 'smoke', ['pumpkin'], 'bone', { head: 'pumpkin', city: 'gothic' }, { knight: 'Pumpkin King', warrior: 'Holiday-Town Ghoul', mystic: 'Mad Scientist', warbeast: 'Ghost Dog', scout: 'Trick-or-Treat Imp', colossus: 'Sack-of-Bugs Bogeyman' }),
    infernus: H('Hell-on-Mars Invasion', 'demon-blasting shooter games', '#5a1010', '#5aff4a', '#ff4a1a', 'ember', ['spikes', 'glowEyes'], 'lava', { proj: 'fire' }, { warrior: 'Imp', archer: 'Fireball Imp', knight: 'Rocket-Arm Demon Lord', warbeast: 'Charging Pink Demon', mystic: 'Floating Eye Demon', colossus: 'Spider-Brain Mastermind' }),
    vorgoth: H('Red-Paint Speed Krew', 'tabletop space-orc warbands', '#3a5a2a', '#d02a2a', '#ff4a2a', 'smoke', ['spikes'], 'scrap', { mount: 'boar' }, { warrior: 'Big Choppa Brute', rider: 'Red Wartrukk Rider', catapult: 'Junk Rocket Launcha', mystic: 'Head-Bangin\' Shaman', knight: 'Big Tusk Boss', thrall: 'Gretchin' }),
    sanguine: H('Count of the Carpathian Castle', 'gothic vampire novels and whip-hunter games', '#1a0a0a', '#c01020', '#ff2040', 'smoke', ['highcollar', 'cape'], 'shadow', { head: 'highcollar', mount: 'nightmare' }, { knight: 'Count of the Night', warrior: 'Hunchbacked Servant', mystic: 'Brides of the Night', warbeast: 'Giant Bat', scout: 'Wolf-Shape Courier', assassin: 'Whip-Cracking Hunter (turned)' }),
    blightspawn: H("Little Chef's Kitchen Brigade", 'a cooking-rat animated film', '#e8e8e8', '#c02020', '#ffe080', 'smoke', ['ratears'], 'carnival', { proj: 'stone', siege: 'ball' }, { warrior: 'Line-Cook Rat', mystic: 'Head Chef', archer: 'Pepper-Grinder Gunner', catapult: 'Soup-Pot Catapult', knight: 'Critic-Defeating Chef', scout: 'Garbage Runner' }),
    hexmire: H('Witch of the Western Wastes', 'the wonderful wizard of the emerald city', '#2a2a2a', '#5ac83a', '#7aff5a', 'spores', ['witch'], 'toxic', { head: 'witch', skinTone: '#7ac860' }, { glider: 'Winged Monkey', knight: 'Witch of the Western Wastes', warrior: 'Castle Guard', mystic: 'Crystal-Ball Witch', warbeast: 'Flying Monkey Swarm' }),
    gloomreach: H('Eight-Legged Invasion', 'giant-spider B-movies', '#2a2a2a', '#c0ff2a', '#c0ff2a', 'spores', ['eyes'], 'toxic', {}, { warbeast: 'Giant Mutant Spider', warrior: 'Web-Wrapped Brute', mystic: 'Spider Queen', scout: 'Jumping Spider', knight: 'Webbed Horror' }),
    dreadforge: H('Steel Endoskeleton Uprising', 'killer-robot time-travel films', '#3a3a40', '#ff2020', '#ff2020', 'smoke', ['visor', 'glowEyes'], 'neon', { head: 'visor', skinTone: '#a8b0b8', hit: '#ff2020', proj: 'zap' }, { warrior: 'Endoskeleton Trooper', knight: 'Liquid-Metal Hunter', archer: 'Plasma Rifleman', glider: 'Hunter-Killer Drone', colossus: 'Tank-Tread Hunter' }),
    abyssal: H('Call of the Sleeping Deep One', 'cosmic-horror tales', '#1a3a2a', '#7affb0', '#7affb0', 'bubble', ['tentacles', 'glowEyes'], 'abyss', {}, { colossus: 'Sleeping Great Old One', mystic: 'Deep-One Cultist', warrior: 'Fish-Folk of the Harbour Town', scout: 'Mad Professor', knight: 'Dreaming Priest-King' }),
    voidborn: H('The Flip-Side Dimension', 'eighties-kids supernatural shows', '#1a0a1a', '#ff2040', '#ff4060', 'spores', ['glowEyes'], 'shadow', { city: 'monolith' }, { warbeast: 'Petal-Mouthed Horror', colossus: 'Smoke Spider of the Flip-Side', mystic: 'Telekinetic Kid', scout: 'Bicycle Gang Kid', warrior: 'Lab Agent' }),
    sylvanari: H('Blue Sky-Forest Tribe', 'floating-mountain forest-moon films', '#1a4a6a', '#5af0ff', '#9affff', 'leaves', ['feather'], 'verdant', { skinTone: '#4a8ad0', mount: 'wyvern' }, { glider: 'Mountain-Banshee Rider', warrior: 'Blue Forest Hunter', mystic: 'Soul-Tree Priestess', knight: 'Great Red Sky-Beast Rider', colossus: 'Hammerhead Titan' }),
    durgrim: H('Rock-and-Stone Space Miners', 'co-op space dwarf mining games', '#2a2a3a', '#f0a020', '#ffd040', 'smoke', ['beard', 'goggles'], 'clockwork', { head: 'beard', proj: 'bullet' }, { warrior: 'Driller', archer: 'Gunner', scout: 'Flare-Gun Scout', sapper: 'Engineer', mystic: 'Mission Control', warbeast: 'Pet Cave Bug' }),
    faelight: H('Second Star to the Right', 'the boy who never grew up', '#2a8a3a', '#f0d040', '#fff4a0', 'sparkle', ['feather', 'wings'], 'carnival', { head: 'feathercap' }, { knight: 'Boy Who Never Grew Up', warrior: 'Lost Boy', glider: 'Fairy-Dust Flyer', mystic: 'Jealous Pixie', warbeast: 'Ticking Crocodile', assassin: 'Hook-Handed Captain' }),
    drakmoor: H('House of the Three Dragons', 'dragon-throne fantasy dramas', '#1a1a1a', '#c02020', '#ff6040', 'ember', ['cape', 'crown'], 'ember', { mount: 'drake' }, { knight: 'Dragon Queen', warbeast: 'Black Dragon', warrior: 'Silent Spear', mystic: 'Red Priestess', scout: 'Wall-Watch Ranger' }),
    cogsprocket: H('Golden-Ticket Candy Factory', 'chocolate-factory tales', '#6a2a1a', '#f0c030', '#ffe080', 'sparkle', ['wideHat'], 'carnival', { city: 'candy', head: 'wideHat' }, { warrior: 'Singing Candy Worker', mystic: 'Eccentric Candymaker', glider: 'Fizzy-Lift Flyer', catapult: 'Everlasting-Sweet Launcher', knight: 'Great Glass Elevator' }),
    merrowyn: H('Under-the-Lagoon Choir', 'the little mermaid', '#2aa080', '#f04a8a', '#ffd0e0', 'bubble', ['shellcrown'], 'reef', { head: 'shellcrown' }, { knight: 'Mer-Princess with a Fork', mystic: 'Sea-Witch of Bargains', scout: 'Little Fish Friend', warrior: 'Crab Conductor', warbeast: 'Sunken-Ship Shark' }),
    rimehold: H('Long-Night Walkers', 'winter-is-coming fantasy dramas', '#a8c8e0', '#2a4a8a', '#5ac8ff', 'snow', ['icecrown', 'glowEyes'], 'frost', { head: 'icecrown', skinTone: '#c8dcf0' }, { knight: 'Ice-Crowned Long-Night Lord', warrior: 'Blue-Eyed Wight', warbeast: 'Undead Ice Dragon', mystic: 'Frost Shaman', thrall: 'Risen Wildling' }),
    oakenkin: H('Big Grey Forest Spirit', 'cosy forest-spirit animated films', '#7a8a8a', '#e8e0c0', '#c8ffb0', 'leaves', ['leafy'], 'fungal', { mount: 'wolf', city: 'grove' }, { colossus: 'Great Grey Forest Spirit', rider: 'Twelve-Legged Cat-Bus', scout: 'Soot Sprite', mystic: 'Acorn-Planting Sister', warrior: 'Little Forest Spirit' }),
    prismari: H('Moon-Prism Guardians', 'magical-girl anime', '#f0f0ff', '#ff4ab0', '#ffd0f0', 'sparkle', ['tiara'], 'crystal', { head: 'tiara', proj: 'magic' }, { knight: 'Moon-Tiara Guardian', mystic: 'Talking Moon Cat', archer: 'Tiara Thrower', warrior: 'Pleated-Skirt Guardian', glider: 'Masked Rose Gentleman' }),
    burrowmere: H('Riverbank Motoring Club', 'the wind in the willows', '#2a6a2a', '#d8a040', '#ffe0a0', 'leaves', ['wideHat'], 'harvest', { mount: 'pony' }, { rider: 'Reckless Motorcar Toad', warrior: 'Riverbank Rat', knight: 'Badger of the Wild Wood', scout: 'Mole', mystic: 'Piper at the Gates of Dawn' }),
  };

  // the faction's own Legendary takes the theme that suits its name or effects
  const LEG_WORD = [['neon', 'neon'], ['ghost', 'spectral'], ['spirit', 'spectral'], ['storm', 'storm'], ['thunder', 'storm'], ['frost', 'frost'], ['ice', 'frost'], ['glacier', 'frost'], ['snow', 'frost'], ['sun', 'sun'], ['gold', 'gilded'],
    ['emperor', 'gilded'], ['star', 'star'], ['moon', 'moon'], ['night', 'shadow'], ['shadow', 'shadow'], ['bone', 'bone'], ['skull', 'bone'], ['crystal', 'crystal'], ['prism', 'crystal'], ['rainbow', 'crystal'], ['blossom', 'blossom'],
    ['sakura', 'blossom'], ['jade', 'jade'], ['dragon', 'jade'], ['lantern', 'lantern'], ['fire', 'ember'], ['flame', 'ember'], ['inferno', 'lava'], ['magma', 'lava'], ['lava', 'lava'], ['steam', 'clockwork'], ['clock', 'clockwork'],
    ['gear', 'clockwork'], ['pirate', 'pirate'], ['buccaneer', 'pirate'], ['reef', 'reef'], ['pearl', 'reef'], ['tide', 'reef'], ['sea', 'reef'], ['rune', 'rune'], ['plague', 'toxic'], ['blight', 'toxic'], ['hive', 'hive'], ['void', 'abyss'],
    ['abyss', 'abyss'], ['deep', 'abyss'], ['mirage', 'dune'], ['desert', 'dune'], ['sand', 'dune'], ['forest', 'verdant'], ['grove', 'verdant'], ['bloom', 'blossom'], ['knight', 'knight'], ['arena', 'bronze'], ['titan', 'bronze']];
  const LEG_FX = { lightning: 'storm', sparkle: 'gilded', snow: 'frost', ember: 'ember', stars: 'star', petal: 'blossom', leaves: 'verdant', bubble: 'reef', smoke: 'spectral', runes: 'rune', spores: 'toxic' };
  const legTheme = f => {
    const n = f.legendary.name.toLowerCase(), no = SL.HOMAGE[f.id] ? SL.HOMAGE[f.id].theme : null;
    for (const [w, c] of LEG_WORD) if (n.includes(w) && c !== no) return CON[c];
    const byFx = LEG_FX[f.legendary.fx]; if (byFx && byFx !== no) return CON[byFx];
    return CON[no === 'star' ? 'moon' : 'star'];
  };

  // each faction's seven themes: mostly ones that suit its mood, never one that copies its own cities
  const cache = {};
  SL.skinThemesFor = function (fid) {
    if (cache[fid]) return cache[fid];
    const f = SL.FACTIONS[fid], dark = f.cat === 'evil', r = U.makeRng(U.hash('themes:' + fid));
    const ok = SL.SKIN_CONCEPTS.filter(c => c.look.city !== f.city && c !== legTheme(f) && (!SL.HOMAGE[fid] || c.id !== SL.HOMAGE[fid].theme));
    const want = dark ? 'd' : 'b', main = U.shuffle(r, ok.filter(c => c.mood === want)), rest = U.shuffle(r, ok.filter(c => c.mood !== want));
    const pick = main.slice(0, 4).concat(rest.slice(0, 3));
    return (cache[fid] = U.shuffle(r, pick));
  };

  const mix = (a, b, k) => (a && b ? U.mix(a, b, k) : a || b);
  const SCACHE = new Map();
  SL.clearSkins = () => SCACHE.clear(); // a later file that changes a faction's biome (js/data/verse/worlds.js) starts the skins afresh
  SL.getSkin = function (fid, idx) {
    idx = idx | 0; if (idx === 10) idx = 9; if (idx < 0 || idx >= SL.SKIN_COUNT) idx = 0;
    const key = fid + ':' + idx; if (SCACHE.has(key)) return SCACHE.get(key);
    const f = SL.FACTIONS[fid];
    const base = {
      idx: 0, name: f.name + ' Classic', rarity: 'Default', primary: f.primary, secondary: f.secondary, skinTone: f.skinTone,
      ground: f.biome.ground, tree: f.biome.tree, treeColor: f.biome.treeColor, mountain: f.biome.mountain,
      fx: null, deco: [], aura: null, legendary: false, city: null, names: null, theme: null,
    };
    let sk = base;
    if (idx === 5 || idx === 9) {
      const hm = idx === 9 && SL.HOMAGE[fid];
      const L = hm ? { name: hm.name, primary: hm.p, secondary: hm.s, aura: hm.aura, fx: hm.fx, deco: hm.deco } : f.legendary;
      const th = hm ? CON[hm.theme] : legTheme(f), lk = Object.assign({}, th.look, hm ? hm.look : {});
      const names = {}; SL.SKIN_CLASSES.forEach((c, i) => { names[c] = th.names[i]; }); if (hm) Object.assign(names, hm.names);
      sk = Object.assign(base, {
        idx, name: L.name, rarity: 'Legendary', primary: L.primary, secondary: L.secondary, aura: L.aura, fx: L.fx, deco: L.deco.slice(),
        ground: mix(f.biome.ground, th.g || L.primary, 0.35), tree: th.t || f.biome.tree, treeColor: mix(f.biome.treeColor, L.aura, 0.3), mountain: mix(f.biome.mountain, th.m || L.secondary, 0.3),
        legendary: true, homage: hm ? hm.nod : null, theme: th.id, tag: hm ? null : th.tag,
        city: lk.city || th.look.city, head: lk.head, fam: lk.fam, mount: lk.mount, proj: lk.proj, siege: lk.siege, hit: lk.hit || L.aura, pcol: L.aura || lk.pcol,
        skinTone: lk.skinTone || f.skinTone, ghost: !!lk.ghost, names,
      });
    } else if (idx) {
      const th = SL.skinThemesFor(fid)[idx <= 4 ? idx - 1 : idx - 2], lk = th.look;
      const names = {}; SL.SKIN_CLASSES.forEach((c, i) => { names[c] = th.names[i]; });
      sk = Object.assign(base, {
        idx, name: th.n.replace('{F}', f.name), rarity: SL.RARITY[idx], primary: th.p, secondary: th.s, fx: th.fx, deco: th.deco.slice(), ghost: !!lk.ghost,
        ground: th.g ? U.mix(f.biome.ground, th.g, 0.6) : f.biome.ground, tree: th.t || f.biome.tree, treeColor: th.tc || f.biome.treeColor, mountain: th.m ? U.mix(f.biome.mountain, th.m, 0.6) : f.biome.mountain,
        theme: th.id, tag: th.tag, city: lk.city, head: lk.head, fam: lk.fam, mount: lk.mount, proj: lk.proj, siege: lk.siege, hit: lk.hit, pcol: lk.pcol, names,
      });
    }
    SCACHE.set(key, sk);
    return sk;
  };
  // one line on what a skin changes
  const CITY_WORD = { icefort: 'ice forts', forge: 'forge towns', marble: 'marble palaces', gothic: 'gothic spires', treehouse: 'tree-houses', coral: 'coral towers', caravanserai: 'caravanserais', aerie: 'sky aeries', bone: 'bone halls',
    crystal: 'crystal spires', hall: 'mead halls', thatch: 'thatched farms', pagoda: 'pagodas', lava: 'lava keeps', clockwork: 'clockwork towers', castle: 'castles', spirit: 'spirit shrines', ziggurat: 'ziggurats', temple: 'moon temples',
    scrap: 'scrap forts', candy: 'candy-striped tents', stones: 'stone circles', trench: 'deep-sea trenches', factory: 'plague works', neon: 'neon blocks', hive: 'hives', lantern: 'lantern streets', harbor: 'harbour towns', timber: 'frontier towns',
    citadel: 'bronze citadels', mushroom: 'mushroom villages', terrace: 'terraced towns', mudbrick: 'mud-brick towns', stilt: 'stilt huts', stone: 'stone towns', pyramid: 'pyramids', monolith: 'monoliths', grove: 'groves' };
  const SHOT_WORD = { zap: 'lightning bolts', fire: 'fire', magic: 'magic', thorn: 'thorns', javelin: 'harpoons', stone: 'sling stones', bullet: 'shot', arrow: 'arrows', dart: 'darts', ball: 'cannonballs', bombshell: 'bombs', shell: 'shells', rock: 'boulders' };
  SL.skinBlurb = function (fid, idx) {
    const sk = SL.getSkin(fid, idx), f = SL.FACTIONS[fid];
    if (!idx) return 'The ' + f.name + ' as they are.';
    const bits = [];
    if (sk.city && sk.city !== f.city) bits.push('builds ' + (CITY_WORD[sk.city] || sk.city));
    if (sk.mount) bits.push('rides ' + sk.mount.replace(/([A-Z])/g, ' $1').toLowerCase() + 's');
    if (sk.proj) bits.push('shoots ' + (SHOT_WORD[sk.proj] || sk.proj));
    if (sk.names) bits.push('fields ' + [sk.names.warrior, sk.names.archer, sk.names.knight].join(', ') + '…');
    if (!bits.length) return 'The ' + f.name + ' in new colours.' + (sk.homage ? ' A nod to ' + sk.homage + '.' : '');
    let t = bits.join(' · ');
    t = t.charAt(0).toUpperCase() + t.slice(1) + '.';
    if (sk.homage) t += ' A nod to ' + sk.homage + '.';
    return t;
  };
  // what a unit is called under a skin: classes take the theme's name, unique units keep theirs with the theme's tag
  const NCACHE = new Map();
  SL.skinUnitName = function (type, fid, idx) {
    const def = SL.UNITS[type]; if (!def) return type;
    if (!idx || !fid || !SL.FACTIONS[fid]) return def.name;
    const key = type + '|' + fid + '|' + idx; if (NCACHE.has(key)) return NCACHE.get(key);
    const sk = SL.getSkin(fid, idx); let n = def.name;
    if (sk.names) {
      const cls = def.baseType || type;
      if (def.champion || def.skinUnit != null) n = def.name;
      else if (sk.homage && def.unique && !def.super && SL.HOMAGE[fid].names[cls]) n = SL.HOMAGE[fid].names[cls];
      else if (def.unique || def.super) n = sk.tag ? sk.tag + ' ' + def.name : def.name;
      else if (sk.names[cls]) n = sk.names[cls];
    }
    NCACHE.set(key, n);
    return n;
  };

  // ---- the Wilds: one of these looks is drawn for the marauders at the start of each game ----
  // [id, name, primary, secondary, skinTone, head, deco, fx, camp tint, tag, names {type: name}, look]
  const W = (id, name, p, s, tone, head, deco, fx, tag, names, look) => ({ id, name, primary: p, secondary: s, skinTone: tone, head, deco, fx, tag, names, look: look || {} });
  SL.WILD_SKINS = [
    W('reavers', 'Rust Reavers', '#5a4a3a', '#c8b090', '#9aa07a', 'hood', [], null, null, {}, {}),
    W('bone', 'Bone Horde', '#e8e0c8', '#3a2a1a', '#e8e4d0', 'skull', ['glowEyes'], 'smoke', 'Bone', { marauder: 'Bone Reaver', bandit: 'Grave Robber', wolf: 'Bone Wolf', troll: 'Ossuary Troll', ogre: 'Barrow Ogre', goblin: 'Skull Goblin' }, { proj: 'magic', pcol: '#9aff7a', hit: '#c8ff9a' }),
    W('frost', 'Frost Wolves', '#bfe6ff', '#2a4a8a', '#d8e4ec', 'fur', ['furTrim'], 'snow', 'Frost', { marauder: 'Frost Reaver', wolf: 'Snow Wolf', troll: 'Ice Troll', bandit: 'Snow Bandit', ogre: 'Yeti', goblin: 'Ice Goblin', pirate: 'Floe Pirate' }, { proj: 'zap', pcol: '#bff4ff', hit: '#bff4ff' }),
    W('ember', 'Ember Brigands', '#8a2a1a', '#ffb02e', '#c08060', 'spikes', ['glowEyes'], 'ember', 'Ember', { marauder: 'Firebrand', bandit: 'Torch Bandit', wolf: 'Hellhound', troll: 'Magma Troll', ogre: 'Fire Ogre', goblin: 'Fire Imp', pirate: 'Fire-Ship Raider' }, { proj: 'fire', siege: 'fire', pcol: '#ff8a2a', hit: '#ffb02e' }),
    W('swamp', 'Green Horde', '#4a6a2a', '#c8a040', '#7aa04a', 'tusks', [], 'spores', 'Bog', { marauder: 'Orc Raider', bandit: 'Goblin Archer', wolf: 'Swamp Warg', troll: 'Moss Troll', ogre: 'Bog Ogre', pirate: 'Reed-Boat Raider' }, { proj: 'dart', pcol: '#9aff3a', hit: '#c8ff6a' }),
    W('cult', 'Shadow Cult', '#2a1a3a', '#b05aff', '#b0a0c0', 'hood', ['glowEyes'], 'smoke', 'Cult', { marauder: 'Cult Zealot', cultist: 'Cult Adept', bandit: 'Shadow Archer', wolf: 'Shadow Hound', troll: 'Cursed Troll', ogre: 'Bound Ogre', goblin: 'Imp', pirate: 'Black-Sail Pirate' }, { proj: 'magic', pcol: '#b05aff', hit: '#d0a0ff' }),
    W('seadogs', 'Sea Dogs', '#1a2a4a', '#e8d8a8', '#c8a080', 'tricorn', ['gold'], 'bubble', 'Sea-Dog', { marauder: 'Shore Raider', pirate: 'Sea Dog Pirate', cultist: 'Sea Witch', bandit: 'Smuggler', wolf: 'Sea Dog', troll: 'Harbour Troll', ogre: 'Bilge Ogre', goblin: 'Powder Monkey' }, { proj: 'bullet', siege: 'ball', pcol: '#d8d8d8' }),
    W('jackals', 'Desert Jackals', '#c89050', '#5a2a1a', '#a87850', 'wrap', [], null, 'Dune', { marauder: 'Sand Reaver', bandit: 'Dune Bandit', wolf: 'Jackal', troll: 'Sand Troll', ogre: 'Dune Ogre', goblin: 'Sand Goblin', pirate: 'Oasis Pirate' }, { proj: 'stone', pcol: '#d8b070' }),
  ];
  SL.wildSkin = function (i) {
    const w = SL.WILD_SKINS[i | 0] || SL.WILD_SKINS[0], b = SL.getSkin('wilds', 0);
    return Object.assign({}, b, { idx: 0, name: w.name, wild: w.id, primary: w.primary, secondary: w.secondary, skinTone: w.skinTone, head: w.head, deco: w.deco.slice(), fx: w.fx, tag: w.tag, wildNames: w.names, proj: w.look.proj, siege: w.look.siege, pcol: w.look.pcol, hit: w.look.hit });
  };
  SL.wildUnitName = function (type, i) {
    const def = SL.UNITS[type], w = SL.WILD_SKINS[i | 0]; if (!def) return type;
    if (!w || !i) return def.name;
    return w.names[type] || (def.look && def.look.body && def.look.body !== 'humanoid' || SL.UNITS[type].sea ? def.name : w.tag + ' ' + def.name);
  };
})(globalThis.SL = globalThis.SL || {});
