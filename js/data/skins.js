/* Skin packs: every faction has Default + 4 themed skins + 1 Legendary (index 5). */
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
    { id: 'toxic', n: 'Toxic', p: '#5a7a1a', s: '#c0ff2a', g: '#7a8a3a', t: 'mushroom', tc: '#9aff3a', m: '#4a5a3a', fx: 'spores', deco: ['glowEyes'] },
  ];
  SL.RARITY = ['Default', 'Common', 'Rare', 'Rare', 'Epic', 'Legendary'];

  // Deterministic but varied theme selection per faction
  const cache = {};
  SL.skinThemesFor = function (fid) {
    if (cache[fid]) return cache[fid];
    const r = U.makeRng(U.hash('skins:' + fid));
    const pool = SL.SKIN_THEMES.slice();
    U.shuffle(r, pool);
    return (cache[fid] = pool.slice(0, 4));
  };

  SL.getSkin = function (fid, idx) {
    const f = SL.FACTIONS[fid];
    const base = {
      idx: 0, name: f.name + ' Classic', rarity: 'Default', primary: f.primary, secondary: f.secondary, skinTone: f.skinTone,
      ground: f.biome.ground, tree: f.biome.tree, treeColor: f.biome.treeColor, mountain: f.biome.mountain,
      fx: null, deco: [], aura: null, legendary: false,
    };
    if (!idx) return base;
    if (idx === 5) {
      const L = f.legendary;
      return Object.assign(base, {
        idx, name: L.name, rarity: 'Legendary', primary: L.primary, secondary: L.secondary, aura: L.aura, fx: L.fx, deco: L.deco.slice(),
        ground: U.mix(f.biome.ground, L.primary, 0.25), treeColor: U.mix(f.biome.treeColor, L.aura, 0.3), mountain: U.mix(f.biome.mountain, L.secondary, 0.2),
        legendary: true,
      });
    }
    const th = SL.skinThemesFor(fid)[idx - 1];
    return Object.assign(base, {
      idx, name: th.n + ' ' + f.name, rarity: SL.RARITY[idx], primary: th.p, secondary: th.s, fx: th.fx, deco: th.deco.slice(), ghost: !!th.ghost,
      ground: th.g ? U.mix(f.biome.ground, th.g, 0.6) : f.biome.ground, tree: th.t || f.biome.tree, treeColor: th.tc || f.biome.treeColor, mountain: th.m ? U.mix(f.biome.mountain, th.m, 0.6) : f.biome.mountain,
    });
  };
})(globalThis.SL = globalThis.SL || {});
