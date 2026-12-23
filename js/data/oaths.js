/* Champion oaths: every faction's leader (its champion) answers the call only once the faction has
   done something worthy of its legend. Each oath is one measure from SL.OATH_KINDS and a goal,
   tuned so a normal game can reach it well inside 32 turns. */
(function (SL) {
  'use strict';
  // measure → [icon, how to read the progress]; G.oathValue (engine) counts them
  SL.OATH_KINDS = {
    kills: ['⚔', 'enemy units defeated'], wildKills: ['🐺', 'beasts, marauders or monsters slain'], navalKills: ['⚓', 'enemies defeated at sea'],
    mountedKills: ['🐎', 'enemies cut down by mounted units'], rangedKills: ['🏹', 'enemies shot down by ranged units'], captured: ['🏰', 'cities captured from rivals'],
    cities: ['🏘', 'cities owned'], level: ['👑', 'highest city level'], pop: ['👥', 'population across your cities'], techs: ['📜', 'techs researched'],
    explore: ['🧭', '% of the map explored'], ruins: ['🗿', 'ruins examined'], camps: ['🔥', 'marauder camps razed'], shrines: ['⛩', 'shrines built'],
    farms: ['🌾', 'farms built'], mines: ['⛏', 'mines built'], ports: ['⚓', 'ports built'], forests: ['🌲', 'forest tiles inside your borders'],
    roads: ['🛤', 'road tiles built'], walls: ['🧱', 'walls standing'], stars: ['★', 'stars in the treasury at once'], income: ['💰', 'stars earned per turn'], army: ['🛡', 'units in the field at once'],
    buildings: ['🏛', 'city buildings raised'], treaties: ['🕊', 'factions at peace or allied with you'], converts: ['✨', 'enemies converted or raised'],
  };
  // fid: [measure, goal, oath text]
  SL.OATHS = {
    valdren: ['kills', 5, 'The Raider\'s Saga: defeat 5 enemy units'],
    ashkari: ['explore', 35, 'Read the Dunes: explore 35% of the world'],
    tenmori: ['kills', 5, 'The Way of the Blade: defeat 5 enemy units'],
    quilloa: ['level', 4, 'Terraces to the Sky: raise a city to level 4'],
    marovia: ['treaties', 2, 'The Senate\'s Peace: be at peace with 2 factions'],
    zambaru: ['wildKills', 2, 'The Lion Hunt: slay 2 beasts, marauders or monsters'],
    hollenvar: ['farms', 2, 'The Hedgerow Guilds: build 2 farms'],
    ixtaca: ['shrines', 2, 'Feed the Temples: build 2 shrines'],
    seluun: ['mountedKills', 2, 'Arrows at Full Gallop: win 2 battles with mounted units'],
    koralai: ['ports', 2, 'Star-Path Voyagers: build 2 ports'],
    dravik: ['buildings', 3, 'Hammers Never Tire: raise 3 city buildings'],
    lumeri: ['techs', 9, 'A Thousand Mirrors: research 9 techs'],
    ombasi: ['pop', 12, 'Fed by the Flood: grow 12 population'],
    tsurai: ['wildKills', 2, 'Tougher than Permafrost: slay 2 beasts, marauders or monsters'],
    velloran: ['income', 10, 'The Bankers\' Vault: earn 10 stars a turn'],
    kethari: ['walls', 2, 'Fortresses of Red Stone: have 2 walls standing'],
    pandrel: ['shrines', 2, 'Stillness and Staves: build 2 shrines'],
    oruvan: ['farms', 2, 'Rice of the Monsoon: build 2 farms'],
    brakka: ['forests', 4, 'Vanish into the Reeds: hold 4 forest tiles'],
    gemmora: ['income', 9, 'Glittering Seams: earn 9 stars a turn'],
    haldune: ['explore', 35, 'Map Every Horizon: explore 35% of the world'],
    ilvak: ['ports', 2, 'Hide Kayaks: build 2 ports'],
    arrinmar: ['income', 10, 'The Admiralty Purse: earn 10 stars a turn'],
    teokan: ['shrines', 3, 'A Shrine on Every Hill: build 3 shrines'],
    mossgarde: ['rangedKills', 2, 'Outlaws of the Greenwood: win 2 battles with ranged units'],
    rhunvale: ['forests', 5, 'Keepers of the Old Woods: hold 5 forest tiles'],
    kaskara: ['kills', 5, 'Tempered in Ash: defeat 5 enemy units'],
    yunari: ['cities', 4, 'Towns Where Wagons Rest: own 4 cities'],
    bellacor: ['buildings', 4, 'A Hundred Castles: raise 4 city buildings'],
    tamberu: ['army', 9, 'Answer the Drum: field 9 units at once'],
    aetherion: ['level', 4, 'The Cloud Citadel: raise a city to level 4'],
    skaldheim: ['kills', 6, 'Worthy of the Saga: defeat 6 enemy units'],
    khemetra: ['techs', 9, 'Measure the Stars: research 9 techs'],
    longwei: ['buildings', 3, 'The Jade Court: build 3 city upgrades'],
    xochital: ['shrines', 2, 'Blaze of the Sun-Temples: build 2 shrines'],
    tuathan: ['ruins', 1, 'Doors in the Hills: examine a ruin'],
    garudan: ['explore', 35, 'See the World Turning: explore 35% of the world'],
    atlantar: ['ports', 2, 'Rule the Shallows: build 2 ports'],
    titanforge: ['buildings', 4, 'Forge the Mountains: raise 4 city buildings'],
    kitsuneya: ['shrines', 2, 'Shrine Bells: build 2 shrines'],
    necrovar: ['kills', 5, 'A Crown of Bone: defeat 5 enemy units'],
    infernus: ['kills', 5, 'Feast on Battle: defeat 5 enemy units'],
    vorgoth: ['captured', 1, 'Broken Walls: capture a rival city'],
    sanguine: ['kills', 5, 'The Midnight Feast: defeat 5 enemy units'],
    blightspawn: ['army', 9, 'Swarm from the Sewers: field 9 units at once'],
    hexmire: ['forests', 4, 'Curse the Soil: hold 4 forest tiles'],
    gloomreach: ['wildKills', 2, 'Bound in Silk: slay 2 beasts, marauders or monsters'],
    dreadforge: ['army', 8, 'A Tyranny of Iron: field 8 units at once'],
    abyssal: ['ports', 2, 'Claim the Coastlines: build 2 ports'],
    voidborn: ['techs', 9, 'The Voice Between Stars: research 9 techs'],
    sylvanari: ['rangedKills', 2, 'Patient as Starlight: win 2 battles with ranged units'],
    durgrim: ['buildings', 3, 'Halls of Gold: raise 3 city buildings'],
    faelight: ['explore', 35, 'Dance of the Glow-Meadows: explore 35% of the world'],
    drakmoor: ['kills', 5, 'Scorch the Moors: defeat 5 enemy units'],
    cogsprocket: ['techs', 10, 'A Machine for Everything: research 10 techs'],
    merrowyn: ['ports', 2, 'Kelp-City Harbours: build 2 ports'],
    rimehold: ['wildKills', 2, 'Winter Plunder: slay 2 beasts, marauders or monsters'],
    oakenkin: ['forests', 5, 'Slow to Fall: hold 5 forest tiles'],
    prismari: ['level', 4, 'The Humming Lattice: raise a city to level 4'],
    burrowmere: ['farms', 2, 'Second Breakfasts: build 2 farms'],
  };
  SL.oathOf = fid => { const o = SL.OATHS[fid]; return o ? { kind: o[0], goal: o[1], text: o[2], icon: SL.OATH_KINDS[o[0]][0], what: SL.OATH_KINDS[o[0]][1] } : null; };
  // when a game makes an oath impossible (no monsters, no diplomacy, no sea, no ruins), the leader asks for something else
  const FALLBACK = { wildKills: ['kills', 3, 'defeat 3 enemy units'], treaties: ['techs', 8, 'research 8 techs'], ports: ['buildings', 3, 'build 3 city upgrades'], ruins: ['explore', 30, 'explore 30% of the world'] };
  SL.oathIn = function (g, fid) {
    const o = SL.oathOf(fid); if (!o || !g) return o;
    const t = g.map && g.map.tiles, fl = g.flags || {};
    const impossible = (o.kind === 'wildKills' && fl.wilds === false) || (o.kind === 'treaties' && fl.diplomacy === false) ||
      (o.kind === 'ports' && t && !t.some(x => x.t === 'water')) || (o.kind === 'ruins' && t && !t.some(x => x.ruin));
    if (!impossible) return o;
    const f = FALLBACK[o.kind], name = o.text.split(':')[0];
    return { kind: f[0], goal: f[1], text: name + ': ' + f[2], icon: SL.OATH_KINDS[f[0]][0], what: SL.OATH_KINDS[f[0]][1], swapped: true };
  };
})(globalThis.SL = globalThis.SL || {});
