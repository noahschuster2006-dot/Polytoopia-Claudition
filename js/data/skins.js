/* Skin packs: every faction has 11 looks.
   0 Default · 1-4 themed (won by victories) · 5 Legendary
   6-9 themed (earned through achievements) · 10 second Legendary ("Mythic set"). */
(function (SL) {
  'use strict';
  const U = SL.U;
  // Themed palettes. Each can recolour units, cities and the faction's home environment.
  SL.SKIN_THEMES = [
    { id: 'frost', n: 'Frostbound', p: '#bfe6ff', s: '#3a7bd5', g: '#dfeaf0', t: 'snowpine', tc: '#5a8a9a', m: '#eef6fa', fx: 'snow', deco: ['furTrim'] },
    { id: 'ember', n: 'Emberforged', p: '#c4361a', s: '#ffb02e', g: '#8a6a4a', t: 'dead', tc: '#4a2a1a', m: '#4a3030', fx: 'ember', deco: ['spikes'] },
    { id: 'gilded', n: 'Gilded', p: '#e0b030', s: '#ffffff', g: null, t: null, tc: '#c8a040', m: null, fx: 'sparkle', deco: ['gold'] },
    { id: 'shadow', n: 'Nightshade', p: '#2a2a3a', s: '#8a5aff', g: '#5a5a6a', t: null, tc: '#3a3a5a', m: '#3a3a4a', fx: null, deco: ['hood', 'glowEyes'] },
    { id: 'verdant', n: 'Verdant', p: '#3faa4a', s: '#e8f0a0', g: '#7ad060', t: 'oak', tc: '#2a8a2a', m: null, fx: 'leaves', deco: ['leafy'] },
    { id: 'tide', n: 'Tidecaller', p: '#1a8ab0', s: '#e0fff8', g: '#9ad0b0', t: 'palm', tc: '#2a9a7a', m: null, fx: 'bubble', deco: ['shells'] },
    { id: 'dune', n: 'Duneborn', p: '#d8a050', s: '#6a3a1a', g: '#e8cc8a', t: 'palm', tc: '#7a9a3a', m: '#c8a070', fx: null, deco: ['wrap'] },
    { id: 'star', n: 'Starlit', p: '#2a2a6a', s: '#f0e060', g: '#6a7aa0', t: 'crystal', tc: '#a0a0ff', m: '#5a5a8a', fx: 'stars', deco: ['halo'] },
    { id: 'bone', n: 'Bonewhite', p: '#e8e0c8', s: '#4a3a2a', g: '#a8a088', t: 'dead', tc: '#8a7a5a', m: '#c8c0b0', fx: null, deco: ['skull'] },
    { id: 'crystal', n: 'Crystalline', p: '#8ae8f8', s: '#e88af0', g: '#b8e0e0', t: 'crystal', tc: '#9af0ff', m: '#c0b0f0', fx: 'sparkle', deco: ['gem'] },
    { id: 'storm', n: 'Stormcrest', p: '#4a5a7a', s: '#f0f060', g: '#7a8a8a', t: 'pine', tc: '#3a5a5a', m: '#6a7080', fx: 'lightning', deco: [] },
    { id: 'autumn', n: 'Autumnal', p: '#c86a1a', s: '#6a2a1a', g: '#b8a060', t: 'oak', tc: '#d8701a', m: null, fx: 'leaves', deco: [] },
    { id: 'blossom', n: 'Blossom', p: '#f0a0c0', s: '#ffffff', g: '#b0d890', t: 'cherry', tc: '#ffb0d0', m: null, fx: 'petal', deco: ['flower'] },
    { id: 'obsidian', n: 'Obsidian', p: '#1a1a1a', s: '#ff4a2a', g: '#4a4040', t: 'dead', tc: '#2a2020', m: '#2a2228', fx: 'ember', deco: ['spikes'] },
    { id: 'copper', n: 'Copperworks', p: '#b06a3a', s: '#3ac0a0', g: null, t: null, tc: null, m: '#8a6a5a', fx: 'smoke', deco: ['goggles', 'gears'] },
    { id: 'royal', n: 'Royal', p: '#5a1a8a', s: '#f0c040', g: null, t: null, tc: null, m: null, fx: null, deco: ['crown', 'cape'] },
    { id: 'ghost', n: 'Spectral', p: '#a0c0d0', s: '#e0ffff', g: '#8a9a9a', t: 'dead', tc: '#6a8a8a', m: '#9aa8b0', fx: 'smoke', deco: ['glowEyes'], ghost: true },
    { id: 'jade', n: 'Jade', p: '#2a9a6a', s: '#f0e0a0', g: '#90c890', t: 'bamboo', tc: '#3aaa5a', m: '#6a9a8a', fx: null, deco: ['gold'] },
    { id: 'sun', n: 'Sunfire', p: '#ff9a1a', s: '#ffe060', g: '#d8c070', t: 'acacia', tc: '#9a9a3a', m: '#d8a060', fx: 'ember', deco: ['halo'] },
    { id: 'moon', n: 'Moonlit', p: '#4a5a9a', s: '#e0e8ff', g: '#7a8aa0', t: 'silver', tc: '#a8c0d8', m: '#8a90b0', fx: 'stars', deco: ['circlet'] },
    { id: 'rust', n: 'Rustbound', p: '#8a4a2a', s: '#c0c0c0', g: '#9a8060', t: 'dead', tc: '#6a4a2a', m: '#7a5a4a', fx: 'smoke', deco: ['spikes'] },
    { id: 'carnival', n: 'Carnival', p: '#ff3a6a', s: '#3affd0', g: null, t: null, tc: '#ff8ad0', m: null, fx: 'petal', deco: ['mask'] },
    { id: 'ivory', n: 'Ivory', p: '#f8f0e0', s: '#2a6ad0', g: null, t: 'cypress', tc: null, m: '#e8e0d0', fx: null, deco: ['laurelGold'] },
    { id: 'aurora', n: 'Aurora', p: '#2a3a6a', s: '#7affc8', g: '#8aa0b0', t: 'snowpine', tc: '#6ad8c0', m: '#a0b0d0', fx: 'stars', deco: ['circlet'] },
    { id: 'lava', n: 'Magmaborn', p: '#3a1a10', s: '#ff7a1a', g: '#6a4a3a', t: 'dead', tc: '#5a2a1a', m: '#4a2a28', fx: 'ember', deco: ['lava', 'glowEyes'] },
    { id: 'coral', n: 'Reefsong', p: '#ff7a6a', s: '#3ad0d0', g: '#d8c8a0', t: 'coral', tc: '#ff9a8a', m: null, fx: 'bubble', deco: ['shells'] },
    { id: 'thunder', n: 'Thunderhide', p: '#3a3a5a', s: '#5af0ff', g: '#7a8090', t: 'pine', tc: '#4a6a7a', m: '#5a6070', fx: 'lightning', deco: ['visor'] },
    { id: 'rune', n: 'Runescribed', p: '#2a3a3a', s: '#6affd0', g: '#8a9a90', t: 'silver', tc: '#7ab0a0', m: '#6a7a7a', fx: 'runes', deco: ['runes', 'hood'] },
    { id: 'harvest', n: 'Harvestide', p: '#c8a040', s: '#7a3a1a', g: '#d0b070', t: 'oak', tc: '#c88a2a', m: null, fx: 'leaves', deco: ['wideHat'] },
    { id: 'abyss', n: 'Abyssal', p: '#0a1a2a', s: '#3affc0', g: '#3a4a5a', t: 'mushroom', tc: '#2a6a6a', m: '#2a3a48', fx: 'bubble', deco: ['tentacles', 'glowEyes'] },
    { id: 'porcelain', n: 'Porcelain', p: '#f0f4f8', s: '#2a5ab0', g: null, t: 'cherry', tc: '#c0d0f0', m: '#e0e4ec', fx: 'petal', deco: ['circlet'] },
    { id: 'toxic', n: 'Toxic', p: '#5a7a1a', s: '#c0ff2a', g: '#7a8a3a', t: 'mushroom', tc: '#9aff3a', m: '#4a5a3a', fx: 'spores', deco: ['glowEyes'] },
  ];
  SL.RARITY = ['Default', 'Common', 'Rare', 'Rare', 'Epic', 'Legendary', 'Common', 'Rare', 'Epic', 'Epic', 'Legendary'];
  SL.SKIN_COUNT = 11;
  SL.LEGENDARY_IDX = [5, 10];
  SL.WIN_SKINS = [1, 2, 3, 4];
  SL.ACHIEVE_SKINS = [6, 7, 8, 9];
  // second Legendary per faction: [name, primary, secondary, aura, fx, deco]
  const L2 = {
    valdren: ['Ghost Fleet of the Aurora', '#10302e', '#8affe0', '#a0ffe8', 'snow', ['skull', 'cape', 'glowEyes']],
    ashkari: ['Sky-Sail Smugglers', '#6a2f14', '#3ac8ff', '#ffe08a', 'sparkle', ['goggles', 'cape', 'banner']],
    tenmori: ['Blossom Ronin', '#f4e4e6', '#a8102a', '#ffc0d8', 'petal', ['wideHat', 'cape', 'glowEyes']],
    quilloa: ['Condor Sky-Temple', '#f2efe6', '#d0302a', '#ffd84a', 'sparkle', ['feathercap', 'gold', 'wings']],
    marovia: ['Arena Champions', '#7a1010', '#f0d060', '#ffd27a', 'ember', ['laurelGold', 'cape', 'gold']],
    zambaru: ['Savanna Spirit Masks', '#2a1a0a', '#f0a020', '#ffcf5a', 'leaves', ['mask', 'gold', 'glowEyes']],
    hollenvar: ['Steam-Canal Inventors', '#3a2a1a', '#e0a040', '#ffc070', 'smoke', ['goggles', 'gears', 'cape']],
    ixtaca: ['Obsidian Star Priests', '#111111', '#30d0a0', '#7affd0', 'stars', ['circlet', 'gold', 'glowEyes']],
    seluun: ['Thunder-Steppe Khans', '#2a3a5a', '#e0c060', '#bfe0ff', 'lightning', ['hood', 'banner', 'cape']],
    koralai: ['Treasure-Island Buccaneers', '#3a1a10', '#f0e0b0', '#ffe0a0', 'bubble', ['bandana', 'gold', 'cape']],
    dravik: ['Atomic Foundry Titans', '#2a3a2a', '#c0ff40', '#d0ff70', 'lightning', ['visor', 'gears', 'glowEyes']],
    lumeri: ['Northern Lights Choir', '#1a1a3a', '#ff9af0', '#c0f0ff', 'stars', ['circlet', 'cape', 'glowEyes']],
    ombasi: ['Solar-Punk Gardens', '#1a6a3a', '#ffd040', '#d0ffa0', 'leaves', ['visor', 'gold', 'cape']],
    tsurai: ['Glacier Spirit Hunters', '#e0f0ff', '#2a5a8a', '#c0f0ff', 'snow', ['hood', 'glowEyes', 'cape']],
    velloran: ['Carnival of Masks', '#5a0a3a', '#30e0c0', '#ffc0f0', 'petal', ['masquerade', 'cape', 'gold']],
    kethari: ['Clockwork Cowhands', '#5a3a20', '#b0c0c8', '#ffd08a', 'smoke', ['wideHat', 'gears', 'glowEyes']],
    pandrel: ['Bamboo Grove Monks', '#e8e0b0', '#2a7a3a', '#c0ffb0', 'leaves', ['headband', 'cape', 'gold']],
    oruvan: ['Lilypad Wetland Kings', '#2a5a3a', '#f0d0f0', '#c0ffd0', 'spores', ['leafy', 'gold', 'glowEyes']],
    brakka: ['Scrapyard Monster Trucks', '#3a3a3a', '#ffd000', '#ffe040', 'smoke', ['goggles', 'spikes', 'banner']],
    gemmora: ['Velvet Crown Jewels', '#3a0a3a', '#ff4080', '#ff90c0', 'sparkle', ['tiara', 'gem', 'gold']],
    haldune: ['Sandstorm Mystics', '#c08040', '#2a2a6a', '#ffe0a0', 'sparkle', ['wraps', 'cape', 'glowEyes']],
    ilvak: ['Midnight-Sun Sled Racers', '#1a2a4a', '#ffb040', '#ffe0b0', 'snow', ['goggles', 'banner', 'cape']],
    arrinmar: ['Lighthouse Keepers', '#f0f0e8', '#c02020', '#fff0a0', 'bubble', ['tricorn', 'lanterns', 'cape']],
    teokan: ['Jade Serpent Empire', '#0a3a2a', '#40ffb0', '#80ffc0', 'sparkle', ['crown', 'gold', 'glowEyes']],
    mossgarde: ['Will-o-Wisp Wardens', '#0a1a10', '#a0ff60', '#c0ff80', 'spores', ['hood', 'moss', 'glowEyes']],
    rhunvale: ['Highland Pipe Band', '#2a4a2a', '#c02020', '#ffe0a0', 'leaves', ['feathercap', 'banner', 'cape']],
    kaskara: ['Volcano Drum Thunder', '#2a0a0a', '#ff7020', '#ffa040', 'ember', ['skull', 'lava', 'glowEyes']],
    yunari: ['Caravan of Paper Kites', '#f0e8d8', '#3080ff', '#c0e0ff', 'petal', ['wideHat', 'banner', 'gold']],
    bellacor: ['Opera House Phantoms', '#0a0a0a', '#f0f0f0', '#e0e0ff', 'smoke', ['mask', 'cape', 'glowEyes']],
    tamberu: ['Rainforest Drum Circle', '#1a4a1a', '#ff4040', '#ffc040', 'leaves', ['headband', 'gold', 'cape']],
    aetherion: ['Celestial Olympiad', '#1a1a4a', '#ffe080', '#e0e8ff', 'stars', ['laurelGold', 'wings', 'glowEyes']],
    skaldheim: ['World-Tree Rune Wardens', '#1a2a1a', '#80ffc0', '#a0ffd0', 'runes', ['beard', 'runes', 'glowEyes']],
    khemetra: ['Scarab Moon Dynasty', '#0a1a3a', '#c0c8e8', '#a0c0ff', 'stars', ['nemes', 'gold', 'glowEyes']],
    longwei: ['Jade Cloud Immortals', '#e8f8f0', '#20a070', '#c0ffe0', 'leaves', ['circlet', 'cape', 'glowEyes']],
    xochital: ['Feathered Serpent Dawn', '#f0e8d0', '#10a080', '#80ffd0', 'sparkle', ['crown', 'wings', 'gold']],
    tuathan: ['Silver Hunt of the Hollow Hills', '#c0c8d0', '#2a6a3a', '#e0ffe0', 'sparkle', ['circlet', 'cape', 'glowEyes']],
    garudan: ['Golden Eagle Ascension', '#f0c040', '#c02020', '#ffe080', 'ember', ['crown', 'wings', 'gold']],
    atlantar: ['Crystal Dome Citizens', '#c0f0ff', '#2040a0', '#e0ffff', 'bubble', ['helmetDive', 'gem', 'glowEyes']],
    titanforge: ['Molten Core Colossi', '#2a1a1a', '#ff6020', '#ffa040', 'ember', ['visor', 'lava', 'glowEyes']],
    kitsuneya: ['Nine-Tail Moonlight', '#e8e8ff', '#8040ff', '#c0a0ff', 'stars', ['foxmask', 'cape', 'glowEyes']],
    necrovar: ['Bone Cathedral Choir', '#e8e0c8', '#401060', '#c080ff', 'smoke', ['crown', 'cape', 'glowEyes']],
    infernus: ['Brimstone Circus', '#3a0a0a', '#ffd000', '#ff8000', 'ember', ['mask', 'cape', 'gold']],
    vorgoth: ['Iron Siege Juggernauts', '#3a3a40', '#ff8020', '#ffa040', 'smoke', ['visor', 'spikes', 'banner']],
    sanguine: ['Crimson Ballroom', '#3a0010', '#f0f0f0', '#ff6080', 'petal', ['masquerade', 'cape', 'gold']],
    blightspawn: ['Swamp-Fever Carnival', '#3a2a0a', '#c0ff00', '#e0ff60', 'spores', ['pumpkin', 'cape', 'glowEyes']],
    hexmire: ['Coven of the Crescent', '#1a0a2a', '#40ffa0', '#80ffc0', 'stars', ['witch', 'cape', 'glowEyes']],
    gloomreach: ['Lantern-Eyed Shadows', '#0a0a10', '#ffd060', '#ffe090', 'smoke', ['hood', 'lanterns', 'glowEyes']],
    dreadforge: ['Chrome Doom Legion', '#c0c0c8', '#ff0040', '#ff4060', 'lightning', ['visor', 'spikes', 'glowEyes']],
    abyssal: ['Drowned Ghost Armada', '#0a2a2a', '#80ffe0', '#a0fff0', 'bubble', ['tricorn', 'cape', 'glowEyes']],
    voidborn: ['Black-Hole Choir', '#000000', '#ff60ff', '#ff90ff', 'stars', ['eyes', 'cape', 'glowEyes']],
    sylvanari: ['Autumn Court Archers', '#6a2a0a', '#ffc040', '#ffd080', 'leaves', ['circlet', 'cape', 'gold']],
    durgrim: ['Runeforged Iron Hold', '#3a3a3a', '#40c0ff', '#80e0ff', 'runes', ['beard', 'runes', 'glowEyes']],
    faelight: ['Firefly Lantern Sprites', '#1a2a3a', '#f0ff60', '#f0ff90', 'sparkle', ['tiara', 'wings', 'lanterns']],
    drakmoor: ['Bone Dragon Riders', '#e8e0d0', '#202020', '#c0c0c0', 'smoke', ['skull', 'cape', 'glowEyes']],
    cogsprocket: ['Pocket-Watch Time Travelers', '#2a1a3a', '#e0b040', '#c0a0ff', 'stars', ['goggles', 'gears', 'cape']],
    merrowyn: ['Pearl Lagoon Royals', '#f0f0f8', '#ff80b0', '#ffe0f0', 'bubble', ['tiara', 'gem', 'gold']],
    rimehold: ['Glacier Giants', '#a0d0f0', '#ffffff', '#e0ffff', 'snow', ['icecrown', 'gem', 'glowEyes']],
    oakenkin: ['Elder Bark Druids', '#3a2a1a', '#80ff40', '#c0ff80', 'leaves', ['leafy', 'moss', 'glowEyes']],
    prismari: ['Rainbow Crystal Pop', '#ffffff', '#ff40c0', '#80ffff', 'sparkle', ['crown', 'gem', 'glowEyes']],
    burrowmere: ['Harvest Moon Fair', '#c06a2a', '#f0e0a0', '#ffd080', 'petal', ['wideHat', 'lanterns', 'gold']],
  };

  // Deterministic but varied theme selection per faction
  const cache = {};
  const LATE = new Set(['aurora', 'lava', 'coral', 'thunder', 'rune', 'harvest', 'abyss', 'porcelain']); // added with skins 6-10
  SL.skinThemesFor = function (fid) {
    if (cache[fid]) return cache[fid];
    const r = U.makeRng(U.hash('skins:' + fid));
    const pool = SL.SKIN_THEMES.filter(t => !LATE.has(t.id));
    U.shuffle(r, pool);
    // skins 6-9 come from a second draw over the themes this faction does not use yet,
    // so the original four stay exactly as they were
    const used = new Set(pool.slice(0, 4).map(t => t.id));
    const r2 = U.makeRng(U.hash('skins2:' + fid));
    const rest = U.shuffle(r2, SL.SKIN_THEMES.filter(t => !used.has(t.id) && !LATE.has(t.id)).concat(SL.SKIN_THEMES.filter(t => LATE.has(t.id))));
    // prefer one of the newer themes so every faction's second set feels fresh
    const fresh = rest.find(t => LATE.has(t.id));
    const four = [fresh, ...rest.filter(t => t !== fresh)].slice(0, 4);
    return (cache[fid] = pool.slice(0, 4).concat(four));
  };

  SL.getSkin = function (fid, idx) {
    const f = SL.FACTIONS[fid];
    const base = {
      idx: 0, name: f.name + ' Classic', rarity: 'Default', primary: f.primary, secondary: f.secondary, skinTone: f.skinTone,
      ground: f.biome.ground, tree: f.biome.tree, treeColor: f.biome.treeColor, mountain: f.biome.mountain,
      fx: null, deco: [], aura: null, legendary: false,
    };
    if (!idx) return base;
    if (idx === 5 || idx === 10) {
      const L = idx === 5 ? f.legendary : (L2[fid] ? { name: L2[fid][0], primary: L2[fid][1], secondary: L2[fid][2], aura: L2[fid][3], fx: L2[fid][4], deco: L2[fid][5] } : f.legendary);
      return Object.assign(base, {
        idx, name: L.name, rarity: 'Legendary', primary: L.primary, secondary: L.secondary, aura: L.aura, fx: L.fx, deco: L.deco.slice(),
        ground: U.mix(f.biome.ground, L.primary, 0.25), treeColor: U.mix(f.biome.treeColor, L.aura, 0.3), mountain: U.mix(f.biome.mountain, L.secondary, 0.2),
        legendary: true,
      });
    }
    const th = SL.skinThemesFor(fid)[idx <= 4 ? idx - 1 : idx - 2];
    return Object.assign(base, {
      idx, name: th.n + ' ' + f.name, rarity: SL.RARITY[idx], primary: th.p, secondary: th.s, fx: th.fx, deco: th.deco.slice(), ghost: !!th.ghost,
      ground: th.g ? U.mix(f.biome.ground, th.g, 0.6) : f.biome.ground, tree: th.t || f.biome.tree, treeColor: th.tc || f.biome.treeColor, mountain: th.m ? U.mix(f.biome.mountain, th.m, 0.6) : f.biome.mountain,
    });
  };
})(globalThis.SL = globalThis.SL || {});
