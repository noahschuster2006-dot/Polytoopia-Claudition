# Shardlands

An original turn-based, low-poly 4X strategy game for the browser. Explore a fog-covered isometric world, expand from villages into cities, research techs and fight for control of land and sea.

There is no build step and nothing to install: open `index.html` in a modern browser (it also works from `file://`). It runs on desktop and on phones.

## Features

- **60 factions**, each with its own trait, starting tech, AI personality, biome, city style, mount, unique replacement unit, unique tech unit and super unit:
  - 30 tribes
  - 10 mythological factions
  - 10 evil factions
  - 10 fantasy factions
- **30 faction traits** that change how a faction plays: forest-walkers, amphibians, scholars, necromancers (raise the fallen), plunderers, nomads who found their own settlements, sky-borne units, tide-callers and more.
- **Units**:
  - 11 base unit types, 4 boats, 180 unique units (3 per faction) and 30 combat abilities, such as poison, freeze, splash, lifesteal, trample, charge and stealth.
  - Units earn XP and choose from 6 promotions.
  - Unique units are priced automatically from their stats and abilities.
- **Cities**:
  - Level-up rewards up to L5, including super units, citadels, academies and parks.
  - 4 purchasable city upgrades (Barracks, Bastion, Shipyard, Sanctum) and 10 tile buildings.
- **Tech tree**: 25 techs in 5 branches.
- **Worlds**: land and sea maps in 6 map types and 6 sizes, with biome-blended generation and ruins, villages, fish and leviathans.
- **Game modes**: Score Rush (30 turns), Conquest, Renown (10k points) and Custom. Four AI difficulties, and **hotseat** play for 2–6 players on one device.
- **Skin packs**: every faction has 5 skins (Common, Rare, Rare, Epic and **Legendary**).
  - Winning unlocks them in order.
  - Legendary packs unlock on Hard or Crazy wins. They add auras, particle effects and extra detail on units and cities, and are themed as genre homages.
- **Menus and tools**:
  - An animated splash screen, and a main menu with a live AI diorama.
  - A faction codex, skin collection and hall of records.
  - Settings, a how-to-play page, and save/load with autosave every turn.
- **World editor**:
  - Paint terrain, resources, villages, ruins, roads, cities, units and start slots.
  - Save, export or import maps as JSON, and play them directly.
- Original generative music and sound effects (WebAudio).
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

## Controls

| Action | Input |
| --- | --- |
| Select | Tap or click. Tapping the same tile again cycles unit → city → tile. |
| Move or attack | Tap a highlighted tile. |
| Pan | Drag. |
| Zoom | Wheel, pinch, or `+` / `-`. |
| End turn | `Space` or `Enter`. |
| Next unit | `N`. |
| Tech tree | `T`. |
| Menu | `Esc`. |

## Project layout

```
index.html          entry point
css/style.css       UI styling
js/util.js          RNG, math, colour helpers
js/data/            techs, units & abilities, traits, factions, skins, names
js/engine/          map generation, game rules, AI (DOM-free)
js/render/          procedural unit/world art and the isometric view
js/ui/              profile/storage, audio, menus, in-game UI, editor
tools/              Node scripts (engine loader, balance simulator)
```

## Balance simulator

The engine runs headless in Node. The simulator plays AI-vs-AI tournaments and reports, for each faction, its win rate and its score relative to the table average:

```bash
node tools/sim.js 480 4 30 16
```

The arguments are: games, players per game, turns, map size.

Tuning is checked at 2, 4 and 6 players, because some traits only stand out in crowded games.

A second tool audits unit prices. Every unit duels every base unit, and the tool compares each faction unique's combat value per star with the base unit it's built from:

```bash
node tools/duel.js
```

Duels are face-to-face, so units that are worth their price for mobility or support (scouts, flyers, mystics) will look weak in this audit.
