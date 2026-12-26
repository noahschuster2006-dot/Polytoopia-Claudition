# Shardlands — v1.2 Complete Edition

**[⬇ Download Shardlands for Windows](https://github.com/noahschuster2006-dot/Polytoopia-Claudition/releases/latest/download/Shardlands-Windows.zip)** · [all downloads](https://github.com/noahschuster2006-dot/Polytoopia-Claudition/releases/latest)

Open the zip and double-click `Shardlands.exe`. Windows may say it protected your PC because the app is not signed: choose **More info → Run anyway**.

An original turn-based, low-poly 4X strategy game for the browser. Explore a fog-covered isometric world, expand from villages into cities, research techs and fight for control of land and sea.

There is no build step and nothing to install: open `index.html` in a modern browser (it also works from `file://`). It runs on desktop and on phones.

### Game wiki

Every rule, unit, tech and faction is explained in the in-game wiki: press **📖 Game Wiki** on the main menu, the 📖 button in a match, or `F1`. It can also be read on its own by opening `wiki.html`. Its tables are built from the game's data files, so they always match the rules. It has search, a damage calculator and a page for each of the 60 factions and every unit.

### Windows app

`desktop/` wraps the game in a small Electron shell so it runs as a standalone, offline `Shardlands.exe` in its own window (F11 toggles full screen; saves go to `%APPDATA%\Shardlands`). To build the portable Windows zip:

```bash
cd desktop && npm install && npm run build:win
```

The result is `desktop/dist/win32-x64/Shardlands-Windows.zip`; a ready-built copy is attached to each [release](https://github.com/noahschuster2006-dot/Polytoopia-Claudition/releases/latest). Players can open the zip and double-click `Shardlands.exe` right there: the app notices it is running from Windows' temporary unzip folder, copies itself to `%LOCALAPPDATA%\Programs\Shardlands` (no administrator rights needed), puts the shortcuts there and restarts from that copy (`desktop/install.js`). Unzipped to a folder of their own, it runs from that folder instead. Either way, on its first launch it adds two shortcuts to the Desktop and Start menu, **Shardlands** (the app) and **Shardlands (Browser)** (the same game in the default web browser); deleted shortcuts stay deleted, and moved folders are followed (`desktop/shortcuts.js`).

### Chromebook

`node tools/build_chromebook.js` makes `dist/Shardlands-Chromebook.zip`, which runs in Chrome straight from the Files app: open the zip, Extract all, then open **Play Shardlands**. Its *Read me - Chromebook* page explains full screen, bookmarking and the touchpad.

- **Touchpad.** A two-finger swipe moves the map and a pinch zooms; a mouse wheel still zooms. *Settings → Two-finger swipe / scroll wheel* can make a swipe zoom instead. A two-finger tap (right-click) deselects. The arrow keys pan, `F` toggles full screen and `W` opens the wiki. Chromebooks get a one-time tip about these.
- **Short screens.** Menus, the top bar and the info panel rearrange for 1366×768 and 1280×800 screens with the browser bar showing.
- **Performance mode.** On by itself on a Chromebook or any computer with four cores or 4 GB of memory or less, and switchable in Settings. While nothing moves, the map redraws 30 times a second instead of 60; mist, weather and the city hub's picture are lighter; pieces bake half the breathing steps; high-DPI screens start at one canvas pixel per screen point; and the endless pulsing glows hold still. Input brings back full speed straight away.
- **Faster drawing for everyone.** The ground (blocks, water, borders, roads, clouds over unexplored land) is drawn once into a cached layer and reused while the camera pans within its margin; ripples, foam and glints are batched into a few draw calls; name tags, health badges and shadows are baked sprites; the sight map is worked out once a frame; and the next menu demo plays its opening turns a few milliseconds at a time. On a simulated budget Chromebook a crowded late game draws about twice as fast as before.

## Other-Verse worlds (v1.2)

Every Other-Verse faction now lives in its own world, with its own towns, fleets, heroes and Legendary army.

- **Worlds.** Each faction's land, water, forests, peaks and resources are re-themed to where its story happens: the Avengers fight across New York City (streets, Central Park, skyscrapers, the East River), the Empire over the Death Star's metal plains, Thanos on Titan, the Guardians on Knowhere, Gondor in the White Mountains, the Orks in a scrapyard, Chaos in the Eye of Terror, and the toy armies in the backyard, the sandbox, the pool deck and the swamp.
- **Fleets.** The four boats are now each faction's own craft, each with new stats, abilities and a role: Lambda shuttles, TIE wings and Star Destroyers for the Empire; the Quinjet and the Helicarrier for the Avengers; Swan-ships of Dol Amroth for Gondor; Thunderhawks and Battle Barges for the Imperium; paper boats and bathtub battleships for the Green Nation. Naval research is renamed to match.
- **Cities.** Every faction builds its own kind of town, from New York blocks and Imperial garrisons to Elven tree-halls and sandcastles. Each world's farms, mines, workshops and other improvements have their own models and names. A faction that grows its own capital to level 3 raises its **capital landmark**, such as Avengers Tower, Barad-dûr, Meduseld, the Imperial Cathedral or the Toy Fort, which gives a bonus that fits it.
- **Champions.** Every faction has three champions from its story (Luke Skywalker, Han Solo and Chewbacca for the Rebels; Faramir, Boromir and Gandalf for Gondor; Kharn, Ahriman and Typhus for Chaos), each with their own health, stats, powers and look. Each appears only once: a fallen champion is gone for good and cannot be raised. After all three, further champions are unnamed elites of the faction. Ordinary troops are now the faction's rank and file, not named characters.
- **Legendary armies.** Each Legendary skin now redresses the whole army as a moment from its story, not just a glow:
  - the Avengers in white-and-red Quantum Realm suits, with Captain America holding Mjölnir and his shield;
  - the Empire's troopers in the black of the Death Star crews, with the Emperor's throne behind him;
  - Gondor marching as the green ghosts of the Army of the Dead behind King Aragorn;
  - Rohan's whole army on horseback;
  - the Imperium as gilded Custodians;
  - Chaos as the black-and-gold Black Legion;
  - the Tyranids as Hive Fleet Behemoth;
  - the Green Nation's soldiers as hand-painted figures;
  - and every other faction in a look of its own.

  Vehicles and creatures take the Legendary's colours, and each Leader gets a signature item, such as the floating Eye over Sauron, the Chaos star behind Abaddon, Eldrad's runes or Jabba's palace dais.
- **Toy Soldiers.** The four nations were reworked from the toy-soldier lore: the Green Nation (Sarge), the Tan Republic (General Plastro), the Blue Nation (Brigitte Bleu) and the Grey Nation (Marshal Slate). Their Variants are more than recolours: Colonel Blintz's Rebels, Operation Vengeance, the Space Aliens and Dr. Madd's Greys.

## Other-Verse remake (v1.1)

Every Other-Verse faction was rebuilt from reference images of the films, shows, games and tabletop armies it comes from: each unit's look, moveset and playstyle, and the same for its variant army.

- **Marvel.** The Avengers, Thanos's forces, Asgard, the Guardians and Latveria, with Doctor Strange and Black Panther among the new designs. The Ravagers were rebuilt from the films: Yondu is the only blue one, and the rest of the crew are human.
- **Middle-earth.** Gondor, Mordor, Erebor, Lothlórien and Rohan in their film armour; Aragorn has his long dark hair, short beard, White Tree surcoat over mail, and Andúril.
- **Star Wars, the 41st Millennium and the Toy Soldiers** were all redesigned from references in the same way, including Captain Phasma, Anakin Skywalker, Grogu in his floating pram and the Razor Crest.
- **Variants.** Each variant army has its own abilities, its own range for every troop and a description for every unit. Faction pages show the variant troops when the Variant skin is selected, and the wiki lists every faction's variant army.
- **No base-game look-alikes.** No Other-Verse unit is drawn as a base-game beast any more: Fenris, Cosmo the Spacedog, the Frost Wyrm, Isengard's wargs, the Dunland wolfhounds, the Iron Hills war-goats, the Great Stag, the Great Elk, the Kalamandra, the Flesh Hounds of Khorne and the Clawed Fiend all have models of their own. The Tyranid Biovore (a knuckle-walker with a spore sac) and Exocrine (six legs and a living plasma cannon) were rebuilt so they no longer look like a hippo. The Frost Beast, the war boar, the Great Stag and the Great Elk were reworked so they cannot be mistaken for the base game's crystal beast, boar, stag and elk. The Deffkilla Wartrike rides a warbike instead of a boar.
- **Fixes.** A unit won over by a mystic no longer keeps more health than its new owner allows. Sea monsters no longer walk ashore after a kill or get dragged onto land. Legendary troops that fire a special shot keep their own look.

## Bug-fix pass (v1.0.1)

A full sweep of the game: engine fuzzing over 300+ simulated matches, every unit, skin, city and building drawn and checked, and every menu, faction page, leader screen, wiki page and in-game panel opened in a browser.

- **Faction showcase.** The pop-up no longer breaks for the Durgrim, Faelight, Oakenkin, Prismari and Burrowmere.
- **Research panel.** The tree no longer collapses to nothing on 1366×768 screens; the tree and the Ascension row scroll together.
- **Banners.** Turn, invasion and event banners queue one after another instead of piling on top of each other.
- **Turn counter.** It no longer reads 7/6 on the last turn of a timed match, and the end screen agrees.
- **Sea monsters.** A sea monster won over by a mystic now stays in the water instead of walking ashore.
- **Saves.** A loaded game now plays on exactly as it would have without the save (the AI weighed trades against an old war plan the save did not keep).
- **Variant leaders.** Other-Verse variant leaders now look and fight like themselves (Professor X, Ronan, Laufey, Yondu, Red Skull, Kylo Ren, Yoda, Saruman, Thranduil, Cawl and others) instead of wearing the base leader's outfit.
- **Projectiles.** Clockwork walkers, flame troopers, boulder hurlers, net throwers, lasso riders, mirror bearers, siege beasts, sea horrors and cannon crews now fire something that matches their weapon.
- **Text.** No more "the The Avengers" in messages, trade lines, research text or leader dialogue; quirk lines name the troop they affect instead of "undefined"; faction pages no longer show a stray "null"; the skin count reads 10.
- **Starting a match** closes any dialog that was still open.

## The final update (v1.0 Complete Edition)

- **Endgame invasions.** Late in the game a raiding fleet lands at one edge of the map and plunders everything it can: **Vikings** (fast longships, burning raids), **Pirates** (galleons that bombard the coast and demand tribute), **the Sea Peoples** (bird-prowed ships that sack and settle) or **the Mongols** (they land and ride inland as a horde). Each comes with its own boats, troops and warlord. Choose Off or 1–3 invasions per game in the setup. Pay tribute, fight them off, or lose your coastal towns.
- **Spell and attack effects.** Spellcasters raise their arms and draw a glowing rune circle before a spell flies, and every hit leaves an after-effect: scorch marks and embers, crackling arcs, creeping vines, webs, frost or a burst of sparkles.
- **Faction quirks.** Every faction has a quirk for a group of its units and another for its Leader (sea-raiders that plunder, wind-swift riders, venom spitters, rune-bear roars...).
- **Ascension research.** When a faction has learned every tech open to it, four endgame techs appear: *Sovereign* (the Leader grows stronger), *Ascended Champion* (the Leader gets a glowing new look and a new power), *Doomsday* (a super weapon that can wipe out a city, with its own animation per faction family: meteors, beams, lightning, void or a giant stomp) and *Apex Wonder* (one last great monument).
- **Wonders of Deeds.** Ten wonders are earned by deeds rather than bought: explore the whole world, defeat 25 enemies, win 10 battles with one unit, hold a huge treasury, connect cities by trade, raise a great library, keep the peace and more. The deeds are the same for everyone; each faction builds them in its own architecture. Each adds 3 population.
- **Roaming sea monsters.** The sea monsters of the Wilds now roam the whole ocean.
- **Marauder camps grow.** Every 12 turns a camp gains a tier (palisade, watchtower, braziers, war banner) and sends stronger raiders. A tier 5 camp produces a Marauder Warlord and stops growing.
- **Legendary armies.** Every Legendary skin swaps three of a faction's units for new ones that fit both the faction and the skin, and renames and discounts one branch of its research.
- **Smarter AI.** Each personality follows a real-world war doctrine (Blitzkrieg, Fabian defence, boom-then-strike, balance of power, command of the sea...). Leaders gang up on a runaway winner, and a few factions that fit the part can plot a false friendship, then betray you when their army is ready.
- **Click fix.** Clicks and taps land on the tile under the cursor.
- **Other-Verse** (see below).

### Other-Verse

A separate mode of themed worlds from favourite stories (a private fan mode). Pick 🌌 **Other-Verse** on the main menu, then a world and one of its factions; your rivals come from the same world. Invasions are always off there.

| World | Factions (Leader) |
|---|---|
| 🦸 Marvel Universe | The Avengers (Captain America), Thanos' Black Order (Thanos), Asgard (Thor), Guardians of the Galaxy (Star-Lord), Latveria (Doctor Doom) |
| 🌌 Star Wars Galaxy | Galactic Empire (Emperor Palpatine), Rebel Alliance (Princess Leia), The Hutt Clans (Jabba the Hutt), Mandalorians (Din Djarin) |
| 💍 Middle-earth | Gondor (Aragorn), Mordor (Sauron), The Dwarves of Erebor (Thorin Oakenshield), The Elves (Galadriel), Rohan (Théoden) |
| 💀 The 41st Millennium | The Imperium of Man (Roboute Guilliman), The Ork Waaagh! (Ghazghkull), Legions of Chaos (Abaddon), The Aeldari (Eldrad Ulthran), The Tyranid Hive Fleet (The Swarmlord) |
| 🪖 Toy Soldiers | The Green Nation (Sarge), The Tan Republic (General Plastro), The Blue Nation (Brigitte Bleu), The Grey Nation (Marshal Slate) |

- Every Leader is a different famous figure with their own health, attack, defence and powers. Three more heroes of the story are each faction's champions (Iron Man, Darth Vader, Gandalf, Saint Celestine, Bravo Company...); the troops are the faction's own rank and file.
- Each faction has its own research names, city names, towns, fleets, landscapes and seas (deep space around the Death Star, pool-blue water on the pool deck). Toy Soldiers are drawn as one-colour plastic figures on little bases.
- **Variants:** win once with a faction to earn its Variant, a reskin into a related power of the same story with its own leader, colours, troop names and cities: the X-Men, the Kree, the Frost Giants, the Ravagers, HYDRA; the First Order, the Jedi Order, Crimson Dawn, Death Watch; Númenor, Isengard, the Iron Hills, Mirkwood, the Dunlendings; the Adeptus Mechanicus, the Kroot, the Necrons, the Drukhari, the Genestealer Cults; Colonel Blintz's Rebels, Operation Vengeance, the Space Aliens, Dr. Madd's Greys. Win again to earn the faction's Legendary skin and its Legendary army.

## Features

- **60 factions**, each with its own trait, starting tech, AI personality, biome, city style, mount, unique replacement unit, unique tech unit, faction unit, named leader and super unit:
  - 30 tribes
  - 10 mythological factions
  - 10 evil factions
  - 10 fantasy factions
- **30 faction traits** that change how a faction plays: forest-walkers, amphibians, scholars, necromancers (raise the fallen), plunderers, nomads who found their own settlements, sky-borne units, tide-callers and more.
- **Units**:
  - 11 base unit types, 4 boats, 180 unique units (3 per faction) and 30 combat abilities, such as poison, freeze, splash, lifesteal, trample, charge and stealth.
  - Units earn XP and choose from 6 promotions.
  - Unique units are priced automatically from their stats and abilities.
  - **Faction units**: every faction researches its own technology, builds its own hall, and trains a unit there with its own weapon, role and playstyle (a lasso rider that drags enemies, a mirror-bearer that blinds, a boarding marine, a dog sled, a flame trooper...).
  - **Leaders**: every faction is led by one named hero, who meets you in diplomacy and can take the field. A faction must first fulfil its **leader's oath**, a deed that suits it (win battles, raise shrines, chart the map, build walls, grow a great city...), all doable within about 30 turns. Then the leader is called into the field for 12★ from a level 2+ city, one at a time, with 5 turns of mourning if it falls.
  - **Production buildings**: every unit a technology unlocks is trained only in cities that have its building: Archery Range, Stables, Forge, Siege Workshop, Knights' Hall, Beast Pens and 12 more. Only low-quality levies can be raised anywhere.
  - **Distinct models**: every class dresses differently (hoods and quivers, padded coats and kettle hats, plate and closed helmets, furs and war paint...), in each faction's own metals, cloth and helmet shapes.
  - **Realistic Army** (setting, ⚔ button or `R`): draws each unit as a formation of soldiers sized to the troops it stands for, thinning out as it takes damage.
- **Cities**:
  - Level-up rewards up to L5, including super units, citadels, academies and parks.
  - 4 purchasable city upgrades (Barracks, Bastion, Shipyard, Sanctum), 18 production buildings, a hall per faction and 10 tile buildings. Built halls stand around the city on the map.
  - **City hub**: zoom all the way into a city to see it up close with its buildings, the units around it, and everything it can build and train.
  - Capturing a city remakes the land around it in the conqueror's home landscape, in a wave from the centre.
  - **Specialisations** at level 3: Market Town, Fortress, Temple City or Harbour, each adding its own building in the town's architecture and skin colours.
  - **Trade routes**: cities linked to your capital by road, or port to port by sea (with Sailing), earn extra stars; caravans travel the roads.
- **Tech tree**: 25 techs in 5 branches.
- **Worlds**: land and sea maps in 6 map types and 6 sizes, with biome-blended generation, villages, fish and leviathans, and 14 kinds of ruin (colonnades, arches, toppled statues, obelisks, stone circles, giant bones, fallen stars; shipwrecks, sunken pillars, atolls and stone heads at sea).
- **Living cities**: no two cities look alike. Every town is laid out from its own seed (houses, roofs, chimneys, gardens and a signature building such as a windmill, arena, bathhouse or aqueduct), and grows in grandeur with its level: hall, then bell tower, cathedral and gold-domed palace for one people; a pagoda, then torii gates and a palace hall for another. Capitals fly a standard; walled cities get walls in their own style.
- **Roads and walls**: roads can be built only inside your borders and up to 1 tile beyond them. The Wallcraft tech lets you raise Walls along your borders (and 1 tile outside): your units on a wall defend ×2, enemies must stop when they reach one, and siege engines (or a unit standing on it) can tear it down.
- **Game modes**: Score Rush (30 turns), Conquest, Renown (10k points) and Custom, plus **hotseat** play for 2–6 players on one device. Monsters, seasons, diplomacy and live fog can each be switched off in the game setup.
- **AI**:
  - Every faction has one fixed **personality** its AI follows closely, game after game: Conqueror, Raider, Guardian, Builder, Merchant, Scholar, Pathfinder, Zealot, Schemer, Oathkeeper, Sea Power or Hermit. It shapes what the AI builds, when it goes to war, how it keeps treaties, what it trades and how its leader speaks to you.
  - Difficulty comes from smarter play, not bonus stars. Higher levels focus fire, finish wounded units, weigh the danger of every tile, and plan **sieges** (one target at a time, a staging point out of reach, siege engines against walls) and **sea invasions** (a port, a mustered fleet, a landing next to the target).
  - Wounded AI units fall back to heal, and AI leaders are guarded and kept out of fatal fights. Your own units go wherever you send them.
- **Diplomacy**:
  - Meeting a faction starts a 3-turn truce, which settles into peace unless someone breaks it.
  - Diplomacy happens face to face: pick a faction to meet its leader, standing before their capital. Leaders greet you by mood and personality and answer what you say: propose peace (optionally adding stars), propose an alliance after 3 turns of peace, send a gift, demand tribute, or declare war.
  - Leaders come to you too: on first contact, with offers, with demands for tribute and when they declare war.
  - Allies share vision and win together.
  - **Deals**: trade knowledge (teach, learn or swap techs), share maps, open borders (with border trade income) and pay a faction to join your war. Leaders name a counter-price when your offer falls short.
  - **Relationship meter**: every leader remembers what you did (cities taken, leaders slain, broken treaties, trespass, demands, gifts, wars fought together, attacks on their allies) and feels about you from Furious to Devoted. The meter decides what they will discuss and at what price, how they greet you and how they refuse; a **Why?** list shows every reason.
  - **Trespass**: you may march into anyone's land, but without an open-borders treaty they may take it as an act of war; orange move dots warn you.
  - **Relations map**: see who is at war, at peace or allied with whom.
  - Breaking a treaty makes you treacherous for 10 turns, and your victim's allies join the war.
- **Wonders**: each of the 60 factions has its own monument. Build it once, in a level 3+ city, for 18 stars. It adds 400 score and a small bonus (stars, defence, vision, healing, cheaper techs, faster boats and more). Whoever holds the city keeps the bonus.
- **The Wilds**:
  - Marauder camps guard ruins and send raiders every few turns.
  - Wolves, marauders, trolls, drakes and more attack anything nearby and pay a bounty when slain.
  - Sea monsters (serpents, krakens, leviathans, giant crabs, sirens, ghost ships, giant jellyfish) roam the deep and keep rising from it during the game.
  - Each game, the marauders take one of 8 looks (Rust Reavers, Bone Horde, Frost Wolves, Ember Brigands, Green Horde, Shadow Cult, Sea Dogs, Desert Jackals), with their own colours, headgear, shots and names.
  - Move a unit onto a camp to raze it for 6 stars.
- **Seasons and weather**:
  - Seasons change every 4 turns.
  - In winter, snow stops units entering cold lands, forests and mountains. Cold-climate factions and mountaineers don't mind, and roads stay clear.
  - Storms roam the sea, mostly in autumn and winter. A boat entering one stops, and boats inside move 1 less.
- **Fog of war**: you only see what your units and cities see right now. Faded markers show where enemies were last spotted, and how many turns ago.
- **Match replays**: the engine is fully deterministic, so every match is stored as its starting options plus each action. The last 5 finished matches can be watched again with animation, speed control, a turn slider, and either a full view or the player's own view.
- **Daily challenge**: one seed, faction, rival set, map and rule twist per day, the same for everyone. Each day has a local leaderboard, and your streak is tracked.
- **Tutorial**: a guided first match on a small fixed island. It covers moving, founding cities, growing, research, training, monsters and diplomacy.
- **Skins and achievements**:
  - Every faction has **10 looks**: the default, 7 themed skins and **2 Legendary** skins. A skin is not a recolour: it rebuilds the faction's cities in its own style, re-dresses its troops (headgear, outfits, mounts), renames its units, and changes its shots and blows (arrows become lightning, fire, harpoons or cannonballs). There are 32 themes, from Frostbound and Clockwork to Lantern Festival and Buccaneer.
  - Winning unlocks skins 1–4 in order.
  - 13 **achievements** (such as *Unbroken*: win without losing a city) unlock skins 6–8 for the faction you played them with.
  - The first Legendary unlocks on Hard or Crazy wins. The second, a **homage**, unlocks when you earn all three achievement skins, or win on Crazy.
  - Every faction's homage Legendary nods to a famous story, film or game that suits it, with original names: a dragon-taming isle for the Valdren, knights of a coconut grail for Bellacor, a pumpkin king's holiday town for the Necrovar, a riverbank motoring club for Burrowmere.
  - **Daily Spin**: a wheel on the main menu gives one free skin a day from any faction (Common 46%, Rare 32%, Epic 16%, Legendary 6%).
- **Menus and tools**:
  - An animated splash screen, and a main menu with a live AI diorama.
  - A faction codex, skin collection and hall of records.
  - Settings, a how-to-play page, six named **save slots** (each showing the leader, turn, mode, score and date) plus an autosave every turn.
  - A **message log** (📜 or `L`) of every event you know about, filterable by war, diplomacy and empires; repeated news merges and pop-ups never pile up.
  - A **damage preview** over every target in reach: the damage you deal, the retaliation you take, and whether either side falls.
- **World editor**:
  - Paint terrain, resources, villages, ruins, roads, cities, units and start slots.
  - Paint marauder camps too.
  - Save, export or import maps as JSON, and play them directly.
  - **Share codes** pack a map into a short text code (a 16×16 map is about 500 characters) that a friend can paste in.
- **Sound** (WebAudio, all original):
  - Every projectile has its own launch and impact sound: arrows, darts, bullets, stones, rocks, cannonballs, shells, bombs, javelins, magic, lightning, fire, thorns and webs.
  - Melee hits sound different for blades, clubs, axes and claws.
  - Each faction family (Tribe, Myth, Evil, Fantasy) has its own musical theme: scale, tempo, motif and percussion.
  - **Every unit has a voice.** Each unit falls into one of 15 sound families: footsoldiers, armoured troops, hooves, paws, heavy beasts, wings, swimmers, boats, dragons, giants, stone golems, machines, serpents, spirits and treants. Each family has its own footsteps, selection call, battle cry, hurt and death sounds, spawn, heal and promotion sounds. Zoomed in, nearby units sometimes make a noise of their own.
  - **World events have sounds:** building, harvesting, roads, ruins, razing camps, founding, city growth, capture, wonders, pillage, embarking and landing, and fog lifting.
  - Sounds are positional: they pan with their place on screen and get quieter off screen and when zoomed out.
  - **An ambient sound bed follows the camera:** wind (stronger over mountains and when zoomed out), rain, waves, birdsong, crickets and crackling fire.
- **Weather and atmosphere:**
  - The weather follows what you are looking at. The land around the middle of the screen, the season and the zoom decide it:
    - drizzle and downpours, with splashes and distant thunder, in jungles and on wet temperate coasts;
    - snow in cold lands;
    - dust streaks over deserts and savannas;
    - ash and rising embers over the dead lands;
    - fireflies, spores and glitter in jungles, mushroom groves and crystal lands;
    - blossom, autumn leaves, pollen and butterflies;
    - sea spray on the shore and drifting mist.
  - Zoomed far out, high clouds drift over the whole map.
  - **Soft fog of war:** remembered land fades smoothly into darkness instead of ending at a hard tile edge, and a drifting mist rolls over unexplored and unseen land.
  - Each season has a gentle colour grade. Terrain has grass tufts, pebbles, flowers and soil layers; water has depth shading. Mountains, trees and units cast soft shadows.
- **Accessibility**: colour-blind palettes (red–green safe, blue–yellow safe, or symbols only), with a symbol on every city, unit and name. Text can be scaled from 90% to 150%, and motion can be reduced.
- **Animation everywhere**:
  - **Units, idle:** units breathe, sway their weapons, fidget and hop. Mounts graze and swish their tails, wings flap, and boats bob and roll.
  - **Moving:** units hop tile to tile with a stride cycle and kick up dust; boats leave a wake.
  - **Combat:**
    - Every attack has a windup, strike, hit-flash with knockback and screen shake, then the counterattack.
    - Ranged units fire a projectile that matches their weapon: arrows, darts, javelins, musket shots, catapult rocks, mortar shells, magic bolts, lightning or dragon fire.
    - Defeated units topple over and release a spirit wisp.
  - **Units, other moments:** new units pop in, promotions burst with gold, healing gives off green sparkles, and health badges count down as hits land.
  - **World:**
    - Trees and crops sway as gusts of wind pass.
    - Shorelines foam and water glints in the sun.
    - Fish jump, birds fly over, cloud shadows drift, and cities smoke from their chimneys.
    - Fog dissolves as you explore.
    - New buildings spring up, founded cities rise out of the ground, and levelled-up cities throw confetti. Captured cities flash in the new owner's colours.
  - **Interface:** screens slide in and buttons shine on hover. HUD numbers count up or down and flash green or red. End Turn pulses once every unit has acted. Winning ends with fireworks. Everything respects the system's reduced-motion setting.

### Phones

The game fits iPhone and Android phones in portrait and landscape: stats across the top, tools down the edges, turn buttons and the info panel along the bottom, full-screen scrolling pop-ups, and the notch and home bar kept clear (`css/mobile.css`, `js/ui/mobile.js`). Drag to pan, pinch to zoom, and press and hold any button to read its tip. Add it to the home screen (Safari: Share → Add to Home Screen; Chrome: ⋮ → Add to Home screen) to play full-screen; `manifest.webmanifest` and `icons/` provide the app name and icon (`node tools/make_icons.js` redraws the icons from the game's art). The world editor is hidden on phones, and the sprite caches keep to a memory budget so long games stay within the phone's canvas memory.

## Controls

| Action | Input |
| --- | --- |
| Select | Tap or click a unit, town or tile (a figure's body or a town's towers count). Tapping the same spot again cycles unit → city → tile. |
| Move or attack | Tap a highlighted tile. |
| Pan | Drag, swipe two fingers on a touchpad, or the arrow keys. |
| Zoom | Wheel, pinch (touch screen or touchpad), or `+` / `-`. Zoom fully into a city for its hub. |
| Deselect | Right-click, or tap with two fingers on a touchpad. |
| Tips | Hover with a mouse; press and hold on a touch screen. |
| Realistic Army | `R` or the ⚔ button. |
| End turn | `Space` or `Enter`. |
| Next unit | `N`. |
| Tech tree | `T`. |
| Diplomacy | `D`. |
| Menu | `Esc`. |
| Game wiki | `W` or `F1`. |
| Full screen | `F` (the browser), `F11` (the Windows app). |

## Project layout

```
index.html          entry point
wiki.html           the game wiki as a page of its own
css/style.css       UI styling
css/mobile.css      phone, touch, Chromebook and performance-mode layouts
manifest.webmanifest, icons/   home-screen app name and icons
js/util.js          RNG, math, colour helpers
js/data/            techs, units & abilities, traits, factions, skins, names, endgame (invasions,
                    wonders of deeds, ascension, quirks, legendary armies), otherverse (themed worlds)
js/engine/          map generation, game rules, AI (DOM-free)
js/render/          procedural unit/world art and the isometric view
js/ui/              profile/storage, audio, menus, in-game UI, editor, mobile (touch tips, phone detection),
                    extras (achievements, daily, replays, tutorial, map codes, accessibility),
                    wiki (the searchable game guide, built from the data files)
tools/              Node scripts (engine loader, balance simulator, difficulty ladder, icons,
                    Chromebook package)
desktop/            Windows app shell (Electron): first-run setup, shortcuts and its build script
```

## Balance simulator

The engine runs headless in Node. The simulator plays AI-vs-AI tournaments and reports, for each faction, its win rate and its score relative to the table average:

```bash
node tools/sim.js 480 4 30 16
```

The arguments are: games, players per game, turns, map size.

Tuning is checked at 2, 4 and 6 players, because some traits only stand out in crowded games.

The difficulty ladder plays games with mixed AI levels. It rotates every faction through every level, then reports each level's win rate and relative score:

```bash
node tools/ladder.js 80 30 16
```

A second tool audits unit prices. Every unit duels every base unit, and the tool compares each faction unique's combat value per star with the base unit it's built from:

```bash
node tools/duel.js
```

Duels are face-to-face, so units that are worth their price for mobility or support (scouts, flyers, mystics) will look weak in this audit.
