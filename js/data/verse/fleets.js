/* Other-Verse fleets: every faction's own four boats in place of the Skiff, Corsair, Ironclad and Mortar Barge,
   each with its own name, numbers, abilities, look and job, and its own names for the naval research.
   Loaded after js/data/verse/worlds.js. The ships' art is in js/render/verse/fleets.js (A.VSHIP, by look).
   A ship: 'Name|atk/def/mv/rng/extra health|abilities|look|shot|what it is for'. Carry is always added: every boat
   ferries the unit aboard. The tier's cost and research stay those of the boat it stands in for. */
(function (SL) {
  'use strict';
  // naval research names, in this order (an empty name keeps the world's name for it)
  const TECH = ['fishing', 'sailing', 'aquaculture', 'navigation', 'shipwright', 'admiralty', 'harbors', 'pearldiving'];
  const F = {
    // ---- Marvel ----
    avengers: ['Harbor Patrol|Quinjet Hangars|Chitauri Salvage|Helicarrier Program|Stark Shipyards|S.H.I.E.L.D. Fleet|Pier Markets|Harbor Tolls', [
      'S.H.I.E.L.D. Patrol Boat|1/1.5/2/1/0|scout|patrolboat|bullet|A harbour boat that watches the rivers: carries a squad and sees 2 tiles out.',
      'Quinjet|2/1/4/2/0|dash escape|quinjets|laser|The team\'s ride: strikes and pulls away again, faster than any boat.',
      'Helicarrier|3.5/3.5/2/2/8|command farsight|helicarrier|laser|A flying fortress: allies within 2 tiles strike harder, and it sees far.',
      'Stark Missile Frigate|3/0.5/2/3/0|splash pierce|missileship|bombshell|Smart missiles that ignore walls and cover.']],
    thanosrealm: ['Chariot Docks|Chitauri Gunships|Leviathan Taming|Sanctuary Shipyards|Black Order Armour|The Endless Armada|Plunder Markets|Tithes of Worlds', [
      'Chitauri Chariot|1.5/0.5/3/1/0|dash|chariot|laser|A hover-sled for a single warrior: quick and lightly built.',
      'Chitauri Gunship|2/1/3/2/0|dash swarm|chgunship|laser|Gunships hunt in packs: stronger with friends beside the target.',
      'Sanctuary II|4.5/3/2/2/8|terror splash|sanctuary|fire|The Mad Titan\'s flagship: its guns shake whoever they strike.',
      'Chitauri Leviathan|3.5/1.5/2/2/4|trample martyr|leviathanship|laser|A living troop-carrier that crushes whatever it passes and bursts when slain.']],
    asgard: ['Skiff Docks|Valkyrie Skyships|Serpent Hunting|Asgardian Warcraft|Dwarven Hulls|The Fleet of Asgard|Realm Trade|Tribute of the Nine Realms', [
      'Asgardian Skiff|1/1/3/1/0|dash|asgardskiff|magic|A golden hover-boat of the royal guard.',
      'Valkyrie Skyship|2/1/3/2/0|dash pounce|valkship|magic|Shieldmaidens of the sky: they strike without reply.',
      'The Statesman|3/4/2/2/8|mend guard|statesman|magic|The great ship of a people in exile: it heals and shelters the ships around it.',
      'Storm-Galley|3/0.5/2/3/0|splash freeze|stormgalley|zap|It throws lightning that leaves its targets stunned.']],
    guardians: ['Pod Bays|M-Ship Raiders|Abilisk Bounties|Starship Mods|Ravager Plating|Ravager Clans|Collector Deals|Bounty Boards', [
      'M-Ship Pod|1/1/3/1/0|sneak|mshippod|laser|A Ravager pod that slips straight past blockades.',
      'Ravager M-Ship|2.5/1/3/2/0|dash plunder|ravagership|laser|Pirates of the spaceways: every kill fills the coffers.',
      'The Milano|3.5/2.5/3/2/4|dash escape|milanoship|laser|Quick for a flagship: it hits and runs, with music playing.',
      'Nova Starblaster Net|2.5/1/2/3/0|splash pin|novanet|zap|Starblasters link into a net that pins whatever it catches.']],
    latveria: ['River Patrols|Doombot Hoverskiffs|Sea Monster Hunts|Latverian Navy|Doom\'s Armour Plate|Doom\'s Armada|Latverian Tariffs|Royal Harbour Tax', [
      'Latverian Patrol Boat|1/1.5/2/1/0|guard|lpatrol|bullet|Armoured river launch: the boats beside it defend better.',
      'Doombot Hoverskiff|2/1.5/3/2/0|dash charge|doomskiff|laser|Doombots on a hover-sled: they hit hardest coming in.',
      'Doom Dreadnought|4/3.5/2/2/6|terror|doomclad|laser|Iron, green and gold: Doctor Doom\'s own warship shakes whoever it hits.',
      'Doom Rocket Barge|3/0/2/3/0|splash burn|doombarge|fire|Rockets that leave the target burning.']],
    // ---- Star Wars ----
    empire: ['Shuttle Hangars|TIE Production|Salvage Crews|The Imperial Navy|Durasteel Hulls|Star Destroyers|Imperial Trade Lanes|Tariffs of the Core', [
      'Lambda Shuttle|1/1.5/3/1/0|scout|lambda|laser|Carries officers and troopers; its sensors see 2 tiles out.',
      'TIE Fighter Wing|2/0.5/4/2/0|dash swarm|tiewing|laser|Cheap, fast and many: deadly when they gang up on a target.',
      'Imperial Star Destroyer|4.5/3.5/2/2/8|command siege|stardestroyer|laser|The Empire\'s dagger: it rallies the fleet and pounds cities from orbit.',
      'TIE Bomber Wing|3/0/2/3/0|splash siege|tiebomber|bombshell|Proton bombs that hit cities twice as hard.']],
    rebels: ['Hidden Hangars|X-wing Squadrons|Purrgil Lore|The Rebel Fleet|Deflector Shields|Mon Calamari Yards|Smuggling Routes|Sympathiser Funds', [
      'U-wing Transport|1/1/3/1/0|stealth|uwing|laser|Drops a squad behind the lines, unseen until it is close.',
      'X-wing Squadron|2.5/1/3/2/0|dash pierce|xwingwing|laser|Proton torpedoes find the weak spot: they ignore cover and walls.',
      'Mon Calamari Cruiser|3.5/3.5/2/2/7|regen mend|moncal|laser|Shields recharge, and its crews patch the ships around it.',
      'Y-wing Bomber Wing|3/0.5/2/3/0|splash freeze|ywingwing|zap|Ion bombs leave the target dead in space for a turn.']],
    hutts: ['Smuggler Docks|Pirate Corsairs|Exogorth Hunts|Hutt Navy|Smuggler Hulls|The Hutt Armada|Spice Markets|Protection Money', [
      'Smuggler\'s Freighter|1/1/3/1/0|sneak escape|freighter|laser|Hidden holds and a fast getaway: it slips past patrols.',
      'Pirate Corsair|2/1/3/2/0|dash plunder|piratecorsair|laser|Raids for loot: +3 stars for every kill.',
      'Hutt Battle Barge|3.5/3/2/2/6|drain guard|huttbarge|laser|A floating palace: it robs a star with every hit and shelters the ships beside it.',
      'Bounty Gunship|3/0.5/2/3/0|splash hook|bountygunship|laser|Tow cables drag the quarry closer.']],
    mandalore: ['Transport Bays|Fang Fighters|Mythosaur Lore|Mandalorian Fleet|Beskar Hulls|The Armada of Mandalore|Clan Trade|Clan Tribute', [
      'Kom\'rk Transport|1/1.5/3/1/0|dash|komrk|laser|A clan fighter-transport: lands its warriors fighting.',
      'Fang Fighter Wing|2.5/1/3/2/0|dash pounce|fangwing|laser|Mandalorian fighters strike and are gone before any reply.',
      'Keldabe Battleship|4/3.5/2/2/6|charge duelist|keldabe|laser|A clan battleship: fiercest charging in, and hardest to crack alone.',
      'Clan Bombard Frigate|3/0.5/2/3/0|splash burn|bombard|fire|Firebomb racks that leave the target burning.']],
    // ---- Middle-earth ----
    gondor: ['River Boats|Swan-ships|Sea Beast Hunts|Gondorian Galleys|Dol Amroth Shipwrights|The Fleet of Gondor|Pelargir Markets|Harbour Dues', [
      'Riverboat of Osgiliath|1/1/2/1/0|guard|rowboat|arrow|A guard boat of the Anduin: the boats beside it defend better.',
      'Swan-ship of Dol Amroth|2/1.5/3/2/0|dash rally|swanship|arrow|Prince Imrahil\'s knights: the ships beside it attack harder.',
      'Gondorian War Galley|4/3.5/2/2/6|command|wargalley|arrow|The pride of Pelargir: allies within 2 tiles strike harder.',
      'Ballista Barge|3/0/2/3/0|splash pierce|ballistabarge|javelin|Great bolts that pass through shields and walls.']],
    mordor: ['Orc Rafts|Corsairs of Umbar|Taming the Watcher|Umbar Dromunds|Black Iron Hulls|The Black Fleet|Slave Markets|Tribute of Harad', [
      'Orc Raft|1.5/0.5/2/1/0|berserk|orcraft|arrow|Lashed timbers and angry orcs, fiercest when bloodied.',
      'Corsair of Umbar|2.5/1/3/2/0|dash plunder|umbar|arrow|Black sails out of the south: they sail for loot.',
      'Umbar Dromund|4/3/2/2/6|terror drain|dromund|arrow|A black war galley that terrifies the coasts and robs them.',
      'Fire Barge|3/0/2/3/0|splash burn|firebarge|fire|Burning pitch flung across the water.']],
    erebor: ['Barrel Rafts|Lake-town Longboats|Serpent Hunts|Dwarven Ironclads|Rune-plated Hulls|The Iron Fleet|Dale Markets|Toll of the Long Lake', [
      'Barrel Raft|1/1/2/1/0|sneak escape|barrelraft|axe|The old barrel trick: it slips past the guards and away.',
      'Lake-town Longboat|2/1/3/2/0|dash|longboat|arrow|A fast boat of the Long Lake, crewed by bowmen.',
      'Dwarven Ironclad|3.5/4/2/2/7|unyielding|dwarfclad|axe|Iron plate no blow can split: it never takes more than 5 damage at once.',
      'Great Windlance Barge|3.5/0/2/3/0|pierce|windlance|javelin|The windlance of Dale: one great bolt that ignores every defence.']],
    lothlorien: ['Swan Boats|Grey Boats|Sea Beast Lore|White Ships|Mallorn Hulls|The Grey Havens|Elven Trade|Gifts of the Lady', [
      'Swan Boat|1/1/3/1/0|stealth|swanboat|arrow|The Lady\'s own craft: unseen until it is close.',
      'Grey Elven Boat|2/1/3/2/0|dash sneak|elvenboat|arrow|Light grey boats of Lórien: they slip through any blockade.',
      'White Ship of the Havens|3.5/3.5/2/2/6|heal regen|whiteship|magic|Elven ship-craft: it heals itself and the ships beside it.',
      'Archer Barge of Lórien|3/0.5/2/3/0|splash skyshot|archerbarge|arrow|Galadhrim bows that bring down anything that flies.']],
    rohan: ['Westfold Ferries|Entwash Raiders|Sea Beast Lore|Horse-barges|Oaken Hulls|Riders on the River|Edoras Markets|Ferry Tolls', [
      'Westfold Ferry|1/1.5/2/1/0|guard|ferry|arrow|A broad ferry for horses and riders: the boats beside it defend better.',
      'Entwash Raider|2/1/3/2/0|dash charge|entraider|arrow|River raiders that hit hardest coming in.',
      'Horse-barge of the Mark|3.5/3/3/2/5|rally charge|horsebarge|arrow|It carries riders and spurs them on: allies beside it hit harder.',
      'Arrow Barge of the Mark|3/0.5/2/3/0|splash rally|arrowbarge|arrow|Volleys of the Mark that hearten the ships around it.']],
    // ---- the 41st millennium ----
    imperium: ['Thunderhawks|Valkyrie Wings|Void Leviathan Hunts|Battle Barges|Adamantium Hulls|The Imperial Navy|Rogue Trader Charters|The Imperial Tithe', [
      'Thunderhawk Transport|1/1.5/3/1/0|zealous|thunderhawk|bullet|Carries a squad into the fight; heals 4 on every kill.',
      'Valkyrie Gunship Wing|2/1/3/2/0|dash skyshot|valkwing|laser|Gunships that hunt flyers: double damage against anything in the air.',
      'Battle Barge|4.5/3.5/2/2/8|command siege|battlebarge|bombshell|A cathedral in the void: it leads the fleet and levels cities.',
      'Bombardment Cruiser|3.5/0/2/3/0|splash pierce|bombcruiser|shell|Orbital bombardment that ignores walls and cover.']],
    orks: ['Junkas|Dakkajets|Squiggoth Wrangling|Kill Kroozers|Bolted-on Armour|Da Big Waaagh Fleet|Teef Trading|Protekshun Teef', [
      'Ork Junka|1.5/1/2/1/0|berserk|junka|bullet|A ramshackle boat of boyz, fiercest when it is falling apart.',
      'Dakkajet Wing|2.5/0.5/3/2/0|dash swarm|dakkawing|bullet|More dakka: the more of them on a target, the harder they hit.',
      'Kill Kroozer|4.5/2.5/2/2/7|berserk shove|kroozer|bullet|A lump of scrap with a ram on the front: it knocks ships back.',
      'Rokk Lobba Barge|3.5/0/2/3/0|splash|rokklobba|rock|It lobs great rocks: hits everything round the target.']],
    chaos: ['Dreadclaws|Hell Talons|Warp Beast Binding|Grand Cruisers|Daemon-forged Hulls|The Black Crusade|Slave Trade|Tithes of Blood', [
      'Dreadclaw Pod|1.5/1/3/1/0|terror|dreadclaw|fire|A boarding pod: whatever it hits fights at 70% next turn.',
      'Hell Talon Wing|2/1/3/2/0|dash berserk|helltalon|fire|Daemon-tainted fighters, fiercest when burning.',
      'Chaos Grand Cruiser|4/3/2/2/7|drain terror|chaoscruiser|magic|A spiked cathedral of the warp that bleeds stars from its foes.',
      'Hellfire Barge|3/0/2/3/0|splash burn|plaguebarge|fire|Warpfire that clings and burns.']],
    aeldari: ['Wave Serpents|Crimson Hunters|Void Beast Lore|Void Stalkers|Wraithbone Hulls|Craftworld Fleets|Webway Trade|Craftworld Gifts', [
      'Wave Serpent|1/1.5/3/1/0|stealth|waveserpent|laser|A grav-transport under a shimmering field: unseen until close.',
      'Crimson Hunter Wing|2.5/1/4/2/0|dash escape|crimsonwing|laser|The fastest fighters in the void: hit and gone.',
      'Void Stalker|3.5/3/3/2/5|stealth escape|voidstalker|laser|Solar sails and holo-fields: unseen until it strikes, gone before any reply.',
      'Night Spinner Barge|3/0.5/2/3/0|splash pin|nightspinner|web|Monofilament webs that hold the target where it is.']],
    tyranids: ['Mycetic Spores|Harridan Broods|Leviathan Spawning|Hive Ships|Chitin Plating|The Hive Fleet|Biomass Harvest|Consumption', [
      'Mycetic Spore|1/1.5/2/1/0|regen|mycetic|thorn|A living drop-pod that heals 2 every turn.',
      'Harridan Brood|2/1/3/2/0|dash lifesteal|harridan|thorn|Winged bio-beasts that feed on what they wound.',
      'Hive Ship|4/3.5/2/2/8|regen swarm|hiveship|thorn|A living void-ship that regrows itself and hunts with its brood.',
      'Bio-acid Spitter|3/0/2/3/0|splash poison|acidspitter|thorn|Acid that eats armour and stops healing.']],
    // ---- the toy box ----
    greenarmy: ['Paper Boats|Toy Speedboats|Goldfish Taming|Bathtub Battleships|Plastic Hulls|The Bathtub Navy|Puddle Trade|Allowance', [
      'Paper Boat|1/0.5/3/1/0|sneak|paperboat|bullet|Folded from yesterday\'s homework: light, quick and hard to stop.',
      'Toy Speedboat|2/1/4/2/0|dash|speedboat|bullet|Battery-powered and the fastest thing in the puddle.',
      'Bathtub Battleship|4/3.5/2/2/6|command|bathtub|shell|A whole bathtub with a gun turret: allies within 2 tiles strike harder.',
      'Water Balloon Barge|3/0/2/3/0|splash freeze|balloonbarge|bombshell|A soaking leaves the target too waterlogged to move or shoot.']],
    tanarmy: ['Tub Rafts|Wind-Up Gunboats|Rubber Shark Hunts|Toy Submarines|Die-Cast Hulls|The Sandbox Navy|Bucket Trade|Sand Tax', [
      'Margarine-Tub Raft|1/1/2/1/0|guard|tubraft|bullet|A tub with a popsicle-stick mast: the boats beside it defend better.',
      'Wind-Up Gunboat|2/1/3/2/0|dash charge|windupboat|bullet|Wound tight and let go: hits hardest coming in.',
      'Toy Submarine|3.5/2.5/2/2/5|stealth pierce|toysub|shell|Runs silent under the puddle: unseen until it torpedoes you.',
      'Firecracker Barge|3/0/2/3/0|splash burn|crackerbarge|fire|Strings of firecrackers that leave the target smouldering.']],
    bluearmy: ['Inflatable Rafts|RC Hydrofoils|Inflatable Sharks|Pool-Float Fortresses|Vinyl Hulls|The Pool Patrol|Poolside Black Market|Lost Change', [
      'Inflatable Raft|1/1/3/1/0|escape|infraft|bullet|It bounces away after every shot.',
      'RC Hydrofoil|2/1/4/2/0|dash plunder|hydrofoil|bullet|A black-market racer: fast, and every kill pays.',
      'Pool-Float Fortress|3/4.5/2/2/8|guard mend|floatfort|bullet|An inflatable castle: it shelters and patches the boats beside it.',
      'Super Soaker Barge|3/0.5/2/3/0|splash shove|soakerbarge|bombshell|A jet of water that knocks targets back a tile.']],
    greyarmy: ['Lily-Pad Rafts|Bark Canoes|Snapping Turtle Hunts|Swamp Gunboats|Tarred Hulls|The Swamp Flotilla|Bog Trade|Marsh Tolls', [
      'Lily-Pad Raft|1/1/2/1/0|stealth|lilyraft|bullet|Hidden among the lily pads until it is close.',
      'Bark Canoe Raiders|2/1/3/2/0|dash pounce|canoe|bullet|Guerrillas who strike from the reeds and get no reply.',
      'Swamp Gunboat|3.5/3/2/2/6|terror guard|gunboat|shell|A patched-up river gunboat that rattles its targets and shields its friends.',
      'Mud Mortar Barge|3/0/2/3/0|splash pin|mudbarge|bombshell|Mud bombs that pin the target where it stands.']],
  };
  const KINDS = ['skiff', 'corsair', 'ironclad', 'mortar'];
  SL.VERSE_BOATS = {};
  for (const fid in F) {
    const [tn, ships] = F[fid], fleet = SL.VERSE_BOATS[fid] = {};
    ships.forEach((line, i) => {
      const [name, st, ab, look, proj, role] = line.split('|'), [atk, def, mv, rng, hp] = st.split('/').map(Number), B = SL.BOATS[KINDS[i]];
      fleet[KINDS[i]] = { name, atk, def, mv, rng, hpBonus: hp, cost: B.cost, tech: B.tech, ab: [...new Set([...ab.split(' ').filter(Boolean), 'carry'])], look, proj, role, base: KINDS[i] };
    });
    // the naval research under the faction's own names, and what it now unlocks
    const T = SL.treeFor(fid); if (!T) continue;
    const names = tn.split('|'), th = SL.VERSE_TERRAIN && SL.VERSE_TERRAIN[fid], deep = th ? th.tn.ocean.toLowerCase() : 'deep ocean', lev = th ? th.rn.leviathan : 'leviathans';
    TECH.forEach((id, i) => { if (names[i] && T.names[id] != null && !SL.TECHS[id].faction) T.names[id] = names[i]; });
    T.descs = Object.assign(T.descs || {}, {
      fishing: 'Gather ' + (th ? th.rn.fish.toLowerCase() : 'fish') + '. Build Ports; units embark as the ' + fleet.skiff.name + '.',
      sailing: 'Upgrade to the ' + fleet.corsair.name + '. Enter ' + deep + '.',
      aquaculture: 'Hunt the ' + lev + '. Water defence bonus.',
      navigation: 'Upgrade to the ' + fleet.ironclad.name + ' and the ' + fleet.mortar.name + '.',
    });
  }
  // a faction's own version of a boat (or the plain one)
  SL.boatFor = (fid, kind) => (fid && SL.VERSE_BOATS[fid] && SL.VERSE_BOATS[fid][kind]) || SL.BOATS[kind];
})(globalThis.SL = globalThis.SL || {});
