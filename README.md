# Shardlands

An original turn-based, low-poly 4X strategy game for the browser. Explore a fog-covered isometric world, expand from villages into cities, research techs and fight for control of land and sea.

There is no build step and nothing to install: open `index.html` in a modern browser (it also works from `file://`). It runs on desktop and on phones.

### Game wiki

Every rule, unit, tech and faction is explained in the in-game wiki: press **📖 Game Wiki** on the main menu, the 📖 button in a match, or `F1`. It can also be read on its own by opening `wiki.html`. Its tables are built from the game's data files, so they always match the rules. It has search, a damage calculator and a page for each of the 60 factions and every unit.

### Windows app

`desktop/` wraps the game in a small Electron shell so it runs as a standalone, offline `Shardlands.exe` in its own window (F11 toggles full screen; saves go to `%APPDATA%\Shardlands`). To build the portable Windows zip:

```bash
cd desktop && npm install && npm run build:win
```

The result is `desktop/dist/win32-x64/Shardlands-Windows.zip`. Players can open the zip and double-click `Shardlands.exe` right there: the app notices it is running from Windows' temporary unzip folder, copies itself to `%LOCALAPPDATA%\Programs\Shardlands` (no administrator rights needed), puts the shortcuts there and restarts from that copy (`desktop/install.js`). Unzipped to a folder of their own, it runs from that folder instead. Either way, on its first launch it adds two shortcuts to the Desktop and Start menu, **Shardlands** (the app) and **Shardlands (Browser)** (the same game in the default web browser); deleted shortcuts stay deleted, and moved folders are followed (`desktop/shortcuts.js`).

### Chromebook

`node tools/build_chromebook.js` makes `dist/Shardlands-Chromebook.zip`, which runs in Chrome straight from the Files app: open the zip, Extract all, then open **Play Shardlands**. Its *Read me - Chromebook* page explains full screen, bookmarking and the touchpad.

- **Touchpad.** A two-finger swipe moves the map and a pinch zooms; a mouse wheel still zooms. *Settings → Two-finger swipe / scroll wheel* can make a swipe zoom instead. A two-finger tap (right-click) deselects. The arrow keys pan, `F` toggles full screen and `W` opens the wiki. Chromebooks get a one-time tip about these.
- **Short screens.** Menus, the top bar and the info panel rearrange for 1366×768 and 1280×800 screens with the browser bar showing.
- **Performance mode.** On by itself on a Chromebook or any computer with four cores or 4 GB of memory or less, and switchable in Settings. While nothing moves, the map redraws 30 times a second instead of 60; mist, weather and the city hub's picture are lighter; pieces bake half the breathing steps; high-DPI screens start at one canvas pixel per screen point; and the endless pulsing glows hold still. Input brings back full speed straight away.
- **Faster drawing for everyone.** The ground (blocks, water, borders, roads, clouds over unexplored land) is drawn once into a cached layer and reused while the camera pans within its margin; ripples, foam and glints are batched into a few draw calls; name tags, health badges and shadows are baked sprites; the sight map is worked out once a frame; and the next menu demo plays its opening turns a few milliseconds at a time. On a simulated budget Chromebook a crowded late game draws about twice as fast as before.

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
js/data/            techs, units & abilities, traits, factions, skins, names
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
