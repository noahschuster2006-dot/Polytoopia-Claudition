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
    ashkari: ['explore', 45, 'Read the Dunes: explore 45% of the world'],
    tenmori: ['kills', 3, 'The Way of the Blade: defeat 3 enemy units'],
    quilloa: ['level', 4, 'Terraces to the Sky: raise a city to level 4'],
    marovia: ['treaties', 3, 'The Senate\'s Peace: be at peace with 3 factions'],
    zambaru: ['wildKills', 1, 'The Lion Hunt: slay a beast, marauder or monster'],
    hollenvar: ['income', 10, 'The Hedgerow Guilds: earn 10 stars a turn'],
    ixtaca: ['shrines', 2, 'Feed the Temples: build 2 shrines'],
    seluun: ['mountedKills', 4, 'Arrows at Full Gallop: win 4 battles with mounted units'],
    koralai: ['ports', 3, 'Star-Path Voyagers: build 3 ports'],
    dravik: ['buildings', 4, 'Hammers Never Tire: raise 4 city buildings'],
    lumeri: ['techs', 15, 'A Thousand Mirrors: research 15 techs'],
    ombasi: ['pop', 16, 'Fed by the Flood: grow 16 population'],
    tsurai: ['wildKills', 1, 'Tougher than Permafrost: slay a beast, marauder or monster'],
    velloran: ['income', 13, 'The Bankers\' Vault: earn 13 stars a turn'],
    kethari: ['walls', 2, 'Fortresses of Red Stone: have 2 walls standing'],
    pandrel: ['shrines', 2, 'Stillness and Staves: build 2 shrines'],
    oruvan: ['pop', 12, 'Rice of the Monsoon: grow 12 population'],
    brakka: ['forests', 5, 'Vanish into the Reeds: hold 5 forest tiles'],
    gemmora: ['income', 11, 'Glittering Seams: earn 11 stars a turn'],
    haldune: ['explore', 40, 'Map Every Horizon: explore 40% of the world'],
    ilvak: ['ports', 3, 'Hide Kayaks: build 3 ports'],
    arrinmar: ['income', 15, 'The Admiralty Purse: earn 15 stars a turn'],
    teokan: ['shrines', 2, 'A Shrine on Every Hill: build 2 shrines'],
    mossgarde: ['rangedKills', 1, 'Outlaws of the Greenwood: win a battle with a ranged unit'],
    rhunvale: ['forests', 5, 'Keepers of the Old Woods: hold 5 forest tiles'],
    kaskara: ['kills', 5, 'Tempered in Ash: defeat 5 enemy units'],
    yunari: ['cities', 3, 'Towns Where Wagons Rest: own 3 cities'],
    bellacor: ['buildings', 5, 'A Hundred Castles: raise 5 city buildings'],
    tamberu: ['army', 9, 'Answer the Drum: field 9 units at once'],
    aetherion: ['explore', 48, 'Ride the High Winds: explore 48% of the world'],
    skaldheim: ['kills', 6, 'Worthy of the Saga: defeat 6 enemy units'],
    khemetra: ['techs', 16, 'Measure the Stars: research 16 techs'],
    longwei: ['buildings', 4, 'The Jade Court: build 4 city upgrades'],
    xochital: ['shrines', 2, 'Blaze of the Sun-Temples: build 2 shrines'],
    tuathan: ['explore', 32, 'Doors in the Hills: explore 32% of the world'],
    garudan: ['explore', 48, 'See the World Turning: explore 48% of the world'],
    atlantar: ['ports', 3, 'Rule the Shallows: build 3 ports'],
    titanforge: ['buildings', 5, 'Forge the Mountains: raise 5 city buildings'],
    kitsuneya: ['shrines', 2, 'Shrine Bells: build 2 shrines'],
    necrovar: ['kills', 4, 'A Crown of Bone: defeat 4 enemy units'],
    infernus: ['kills', 4, 'Feast on Battle: defeat 4 enemy units'],
    vorgoth: ['kills', 5, 'Broken Lines: defeat 5 enemy units'],
    sanguine: ['kills', 6, 'The Midnight Feast: defeat 6 enemy units'],
    blightspawn: ['army', 7, 'Swarm from the Sewers: field 7 units at once'],
    hexmire: ['forests', 4, 'Curse the Soil: hold 4 forest tiles'],
    gloomreach: ['wildKills', 2, 'Bound in Silk: slay 2 beasts, marauders or monsters'],
    dreadforge: ['army', 8, 'A Tyranny of Iron: field 8 units at once'],
    abyssal: ['ports', 3, 'Claim the Coastlines: build 3 ports'],
    voidborn: ['techs', 15, 'The Voice Between Stars: research 15 techs'],
    sylvanari: ['rangedKills', 1, 'Patient as Starlight: win a battle with a ranged unit'],
    durgrim: ['buildings', 6, 'Halls of Gold: raise 6 city buildings'],
    faelight: ['explore', 55, 'Dance of the Glow-Meadows: explore 55% of the world'],
    drakmoor: ['kills', 5, 'Scorch the Moors: defeat 5 enemy units'],
    cogsprocket: ['techs', 16, 'A Machine for Everything: research 16 techs'],
    merrowyn: ['ports', 3, 'Kelp-City Harbours: build 3 ports'],
    rimehold: ['wildKills', 1, 'Winter Plunder: slay a beast, marauder or monster'],
    oakenkin: ['forests', 5, 'Slow to Fall: hold 5 forest tiles'],
    prismari: ['level', 4, 'The Humming Lattice: raise a city to level 4'],
    burrowmere: ['pop', 12, 'Second Breakfasts: grow 12 population'],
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
