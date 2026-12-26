/* Other-Verse cities, part two: Middle-earth, the 41st millennium and the toy box.
   See js/render/verse/cities.js for the format. Items are listed back to front (smaller f + l first). */
(function (SL) {
  'use strict';
  const A = SL.Art, V = A.VCITY, K = A.VCITY_KIT;
  const { pick, sh, tower, merlons, ring, md, flag, lamp, tree, crates } = K;

  // ============ Middle-earth ============
  const WHITE = '#e8e6de', SLATE = '#5a6270', THATCH = '#c8a050', TIMBER = '#7a5030';
  V.v_gondor = { opt: { stone: 1 },
    // white stone houses with slate roofs, climbing the hill in rows
    house(r, lvl) {
      const w = 6 + r() * 1.5, h = 3.4 + r() * 1.6 + lvl * 0.3, out = [['b', 0, 0, 0, w, 5.6, h, pick(r, [WHITE, '#dcd8cc', '#d0ccc0'])], ['G', 0, 0, h, w + 0.4, 6, 2.4, SLATE, sh(WHITE, -0.06)]];
      out.push(['F', w / 2 + 0.03, -0.8, 0.8, 0, 2.2, '#4a3a2a'], ['F', w / 2 + 0.03, -2.4, -1.6, 1.6, 2.6, '#2a3040'], ['F', w / 2 + 0.03, 1.6, 2.4, 1.6, 2.6, '#2a3040']);
      if (r() < 0.4) out.push(['b', -w / 2 + 1, 2, h, 0.9, 0.9, 2.6, '#c8c4b8']);
      return out;
    },
    // Minas Tirith: a white keep, then walled tiers one above the other, then the Tower of Ecthelion and the White Tree
    lm(tier, r) {
      const out = [], rings = Math.min(3, 1 + tier);
      for (let i = 0; i < rings; i++) { const s = 15 - i * 3.6, z = i * 3.4; out.push(['b', 0, 0, z, s, s, 3.4, sh(WHITE, -0.04 * i)], ...merlons(0, 0, z + 3.4, s, s, '#d8d4c8', 0.8)); }
      const top = rings * 3.4, th = 10 + tier * 3.5;
      if (tier >= 4) out.push(['b', 5.6, 0, 0, 5, 1.6, top + 2, '#c8c4b8']); // the prow of rock
      out.push(...tower(r, -1, -1, top, 3.4, 3.4, th, '#f0eee6', { rows: 3 + tier, p: 0.5, lit: '#fff4c0', dk: '#5a6070', w: 0.35 }));
      out.push(['b', -1, -1, top + th, 4, 4, 0.8, '#d0ccc0'], ['K', -1, -1, top + th + 0.8, 1.8, 3 + tier, '#c8ccd4']);
      if (tier >= 2) out.push(...flag(-1, -1, top + th + 3.8 + tier, 4, '#1a1a1e'));
      if (tier >= 3) out.push(['C', 2.6, 2.6, top, 0.35, 2.6, '#e8e8e8'], ['U', 2.6, 2.6, top + 3.2, 1.6, '#f4f4f0']); // the White Tree
      return out;
    },
    props: ['beacon', 'whitetree', 'lamp', 'banner'],
    prop: {
      beacon: () => [['b', 0, 0, 0, 2.6, 2.6, 1.4, '#a8a49a'], ['y', 0, 0, 1.4, 2.4, 2.4, 2, '#7a5a3a'], ['*K', 0, 0, 2.4, 1, 2.6, '#ff9a2a']],
      whitetree: () => [['C', 0, 0, 0, 0.4, 3, '#e8e8e8'], ['l', 0, 0, 2.6, 1, 1, 4, '#e8e8e8', 0.4], ['l', 0, 0, 2.6, -1, 0.6, 4.2, '#e8e8e8', 0.4], ['U', 0, 0, 4.2, 1.8, '#f4f4f0']],
      lamp: () => lamp('#fff0c0'),
      banner: () => flag(0, 0, 0, 6, '#1a1a1e'),
    },
    // a beacon tower on a crag
    feat: [r => [['y', 0, 0, 0, 8, 8, 4, '#8a8a80'], ...tower(r, 0, 0, 4, 3, 3, 6, WHITE, { rows: 2, p: 0.3 }), ['b', 0, 0, 10, 3.6, 3.6, 0.6, '#c8c4b8'], ['y', 0, 0, 10.6, 3, 3, 2, '#7a5a3a'], ['*K', 0, 0, 11.4, 1.4, 4, '#ff9a2a']]],
  };
  const BLACK = '#2a2628', BLACK2 = '#3a3438', LAVA = '#ff6a1a';
  V.v_mordor = { opt: { stone: 1, spikes: 1 },
    // black-stone orc huts with spiked roofs and red-lit doors
    house(r) {
      const w = 5.6 + r() * 1.6, h = 2.6 + r() * 1.4, out = [['b', 0, 0, 0, w, 5.4, h, pick(r, [BLACK2, '#4a3e3a', BLACK])], ['y', 0, 0, h, w + 0.6, 6, 2.4, '#3a2a24']];
      out.push(['*F', w / 2 + 0.03, -0.8, 0.8, 0, 1.8, '#c83a1a']);
      for (let i = 0; i < 3; i++) out.push(['l', -1.6 + i * 1.6, -2.2 + i * 1.4, h + 1, -2 + i * 1.6, -2.6 + i * 1.4, h + 3.4, '#8a8a8a', 0.4]);
      return out;
    },
    // Barad-dûr: a black tower of spikes, and at the top the Eye between its prongs
    lm(tier, r) {
      const out = [['b', 0, 0, 0, 14, 12, 2, BLACK]], h = 12 + tier * 5;
      out.push(['b', 0, 0, 2, 9, 8, h * 0.4, BLACK2], ['b', -0.5, -0.5, 2 + h * 0.4, 6.6, 6, h * 0.35, '#332e32'], ['b', -1, -1, 2 + h * 0.75, 4.4, 4, h * 0.25, BLACK]);
      for (const [f, l] of [[4.6, -4], [4.6, 4], [-4.6, 4]]) out.push(['K', f, l, 2, 1.2, 4 + tier, '#2a2426']);
      out.push(['*F', 4.53, -1, 1, 2, 4, '#c83a1a'], ['*F', 3.33, -0.4, 0.4, 2 + h * 0.4 + 1, 2 + h * 0.4 + 3, '#ff6a1a']);
      const z = 2 + h;
      out.push(['b', -2.2, -1, z, 1, 1, 4 + tier, BLACK], ['b', 0.2, -1, z, 1, 1, 4 + tier, BLACK]);
      if (tier >= 2) out.push(['*o', -1, -1, z + 2.6 + tier * 0.4, 1.6, 2.4, '#ff8a1a'], ['*o', -1, -1, z + 2.6 + tier * 0.4, 0.4, 1.8, '#1a0a00']);
      if (tier >= 4) out.push(['*l', -1, -1, z + 3, 12, 8, 0, '#ffb04a', 0.8]); // the searching beam
      return out;
    },
    props: ['spikes', 'brazier', 'lava', 'spikes'],
    prop: {
      spikes: () => [['b', 0, 0, 0, 2, 2, 0.6, BLACK2], ['K', -0.5, -0.5, 0.6, 0.4, 3, '#6a6a6a'], ['K', 0.5, 0.5, 0.6, 0.4, 2.4, '#6a6a6a'], ['U', -0.5, -0.5, 3.4, 0.5, '#e8e0c8']],
      brazier: () => [['C', 0, 0, 0, 0.6, 2.4, '#3a3030'], ['C', 0, 0, 2.4, 1.1, 0.6, '#4a3a30'], ['*K', 0, 0, 3, 0.8, 1.6, LAVA]],
      lava: () => [['*T', 0, 0, 0.05, 2.4, 1.6, LAVA], ['T', 0.6, 0.4, 0.06, 1, 0.6, '#ffd04a']],
    },
    // Orodruin: a cone of ash with fire at the top and a lava stream
    feat: [() => [['K', 0, 0, 0, 6, 9, '#3a3030'], ['K', 0, 0, 6, 2.6, 3, '#4a3a34'], ['*c', 0, 0, 9.2, 1.4, LAVA], ['*l', 0.6, 1.4, 7.6, 4, 4.4, 0.2, LAVA, 0.9]]],
  };
  const STONE = '#8a8a90', STONE2 = '#6e6e76', GOLD = '#e0b030';
  V.v_erebor = { opt: { stone: 1 },
    // dwarf halls: low stone houses with rune-carved doors set into the hillside
    house(r) {
      const w = 6 + r() * 1.4, h = 3 + r() * 1.4, out = [['y', -1, 0, 0, w + 3, 7.4, h + 3, '#7a7a68'], ['b', 0.6, 0, 0, w, 5.4, h, pick(r, [STONE, STONE2, '#7a7a80'])], ['y', 0.6, 0, h, w, 5.4, 1, sh(STONE, -0.1)]];
      out.push(['F', w / 2 + 0.63, -1, 1, 0, 2.6, '#4a3424'], ['F', w / 2 + 0.64, -0.6, 0.6, 2.6, 3, GOLD]);
      if (r() < 0.5) out.push(['C', -1.6, 1.8, h, 0.6, 2.6, '#5a5a60'], ['*c', -1.6, 1.8, h + 3, 0.4, '#ff9a3a']);
      return out;
    },
    // the Front Gate of Erebor: a mountain face, a great door, and dwarf kings carved beside it
    lm(tier) {
      const out = [['y', -2, 0, 0, 16, 16, 10 + tier * 3.4, '#7a7a70']], gh = 5 + tier * 0.8;
      out.push(['b', 4.6, 0, 0, 4, 9, gh + 1.6, STONE2], ['F', 6.63, -1.8, 1.8, 0, gh, '#2a2420'], ['F', 6.64, -2.2, 2.2, gh, gh + 0.6, GOLD]);
      const king = l => [['b', 5.8, l, 0, 2, 2, 1, STONE], ['b', 5.8, l, 1, 1.6, 1.8, 4 + tier, '#9a9a9e'], ['b', 5.8, l, 5 + tier, 1.6, 1.6, 1.6, '#a0a0a4'], ['b', 6.4, l, 3.4 + tier, 0.8, 1.4, 1.8, '#c8c8cc']];
      if (tier >= 1) out.push(...king(-3.8));
      if (tier >= 2) out.push(...king(3.8));
      if (tier >= 3) out.push(['*o', 6.65, 0, gh + 2.4, 1, 1, '#f8f0d0']); // the Arkenstone above the gate
      if (tier >= 4) out.push(['b', 2, -6, 8, 3, 3, 2, STONE2], ['*c', 2, -6, 10.4, 0.8, '#ff9a3a']);
      return out;
    },
    props: ['cart', 'anvil', 'gold', 'lamp'],
    prop: {
      cart: () => [['b', 0, 0, 0.6, 2.6, 1.8, 1.4, '#6a5a4a'], ['y', 0, 0, 2, 2.2, 1.4, 0.8, GOLD], ['C', 0.9, 0.9, 0, 0.5, 0.5, '#3a3a3a'], ['C', -0.9, 0.9, 0, 0.5, 0.5, '#3a3a3a']],
      anvil: () => [['b', 0, 0, 0, 1.2, 1.2, 1.4, '#5a4a3a'], ['b', 0, 0, 1.4, 2.4, 1, 0.8, '#4a4a50']],
      gold: () => [['y', 0, 0, 0, 2.6, 2.6, 1.4, GOLD], ['*c', 0.4, 0.4, 1.2, 0.3, '#fff0a0']],
      lamp: () => lamp('#ff9a3a'),
    },
    // a forge with a tall chimney and glowing hearth
    feat: [r => [...tower(r, 0, 0, 0, 7, 6, 4, STONE2, { rows: 1, p: 0.9, lit: '#ff8a2a' }), ['y', 0, 0, 4, 7, 6, 1.4, '#5a5a60'], ['b', -2, -1.6, 4, 1.6, 1.6, 6, '#5a5a60'], ['*c', -2, -1.6, 10.4, 0.6, '#ff9a3a']]],
  };
  const MALL = '#c8c8c0', LEAF = '#b8b04a', LEAF2 = '#d0b848', LEAF3 = '#9aa040', TALAN = '#f0ece0';
  // a leafy crown of gold-green clumps, back to front
  const crown = (z, rad) => [['U', -rad * 0.45, -rad * 0.35, z + rad * 0.2, rad * 0.62, LEAF3], ['U', rad * 0.35, -rad * 0.5, z + rad * 0.35, rad * 0.55, LEAF], ['U', -rad * 0.5, rad * 0.4, z + rad * 0.1, rad * 0.55, LEAF],
    ['U', 0, 0, z + rad * 0.75, rad * 0.62, LEAF2], ['U', rad * 0.45, rad * 0.35, z, rad * 0.58, LEAF2], ['U', 0.2, 0.1, z + rad * 1.2, rad * 0.4, '#e0c860']];
  // a mallorn tree with a white talan platform
  const mallorn = (h, rad, plat) => { const out = [['C', 0, 0, 0, 0.9, h, MALL], ['l', 0, 0, h * 0.7, -rad * 0.6, -rad * 0.4, h + 0.4, MALL, 0.5], ['l', 0, 0, h * 0.75, rad * 0.5, rad * 0.4, h + 0.2, MALL, 0.5], ...crown(h, rad)];
    if (plat) out.splice(1, 0, ['C', 0, 0, h * 0.55, plat, 0.5, TALAN], ['*c', plat * 0.7, plat * 0.7, h * 0.55 + 0.9, 0.35, '#bfe8ff']);
    return out; };
  V.v_lothlorien = { opt: { leafy: 1 },
    // mallorn trees with white flets and blue lanterns
    house(r, lvl) { const h = 7 + r() * 3 + lvl * 0.5; return [['T', 0, 0, 0.02, 3.4, 3.4, '#8ab060'], ...mallorn(h, 3 + r(), 2.6)]; },
    // Caras Galadhon: the great mallorn with many flets and a winding white stair, then the Mirror
    lm(tier, r) {
      const h = 14 + tier * 4, out = [['T', 0, 0, 0.02, 7, 7, '#9ac070'], ['C', 0, 0, 0, 1.8, h, MALL]];
      for (let i = 0; i < 2 + tier; i++) { const z = 3 + i * (h - 4) / (2 + tier); out.push(['C', 0, 0, z, 3.4 - i * 0.2, 0.5, TALAN], ['*c', 2.6, 2.6, z + 0.9, 0.4, '#bfe8ff']); }
      out.push(...crown(h, 5 + tier * 0.6));
      if (tier >= 3) out.push(['C', 7, 3, 0, 1, 1, '#d8d4c8'], ['C', 7, 3, 1, 1.4, 0.4, '#e8e4d8'], ['*T', 7, 3, 1.45, 1.2, 1.2, '#9ad8ff']); // the Mirror of Galadriel
      if (tier >= 4) out.push(['@', -6, 5, 0, mallorn(10, 3.4, 2.4)]);
      return out;
    },
    props: ['lantern', 'elanor', 'lantern', 'stream'],
    prop: {
      lantern: () => [['l', 0, 0, 0, 0, 0, 4, '#c8c8c0', 0.4], ['l', 0, 0, 4, 0.8, 0, 4, '#c8c8c0', 0.3], ['*c', 0.8, 0, 3.4, 0.5, '#bfe8ff']],
      elanor: () => [['T', 0, 0, 0.03, 1.6, 1.6, '#6a9a4a'], ['*c', -0.5, 0, 0.4, 0.3, '#f2d040'], ['*c', 0.5, 0.3, 0.4, 0.3, '#f8f0e0'], ['*c', 0, -0.6, 0.4, 0.3, '#f2d040']],
      stream: () => [['T', 0, 0, 0.03, 2.6, 1, '#7ab8e0'], ['T', 0.3, 0, 0.04, 1.4, 0.4, '#bfe8ff']],
    },
    // a white stone arch at the foot of a mallorn
    feat: [r => [...mallorn(8, 3, 0), ['b', 2.6, -1.6, 0, 1, 1, 4, TALAN], ['b', 2.6, 1.6, 0, 1, 1, 4, TALAN], ['b', 2.6, 0, 4, 1, 4.2, 0.8, TALAN]]],
  };
  const GREENR = '#3a6a3a';
  // a horse, for Rohan's paddocks
  const horse = c => [['b', 0, 0, 1.6, 3, 1.2, 1.4, c], ['b', 1.8, 0, 2.6, 1, 0.9, 1.6, c], ['b', 2.3, 0, 3.6, 1.2, 0.8, 0.8, c], ['b', 1, 0, 0, 0.4, 0.4, 1.6, sh(c, -0.15)], ['b', -1, 0, 0, 0.4, 0.4, 1.6, sh(c, -0.15)], ['b', -1.7, 0, 2.2, 0.5, 0.4, 1.4, '#2a2018']];
  V.v_rohan = { opt: { timber: 1 },
    // longhouses of timber with thatched roofs and horse-head crossed gable ends
    house(r) {
      const w = 7 + r() * 1.6, h = 2.6 + r() * 0.8, out = [['b', 0, 0, 0, w, 5, h, pick(r, [TIMBER, '#8a6040', '#6a4428'])], ['G', 0, 0, h, w + 0.6, 6, 3, THATCH, '#7a5030']];
      out.push(['F', w / 2 + 0.03, -0.8, 0.8, 0, 2, '#3a2418'], ['l', w / 2 + 0.3, -0.6, h + 2.6, w / 2 + 0.3, -1.4, h + 3.8, '#d0a050', 0.5], ['l', w / 2 + 0.3, 0.6, h + 2.6, w / 2 + 0.3, 1.4, h + 3.8, '#d0a050', 0.5]);
      return out;
    },
    // Meduseld, the Golden Hall, on its green hill, with the palisade round Edoras
    lm(tier) {
      const out = [], up = 2 + tier;
      out.push(['y', 0, 0, 0, 16, 14, up, '#6a9a4a'], ['b', 0, 0, up, 11, 6.4, 3.6, '#8a5a30'], ['G', 0, 0, up + 3.6, 11.6, 7.4, 3.6 + tier * 0.3, '#e0b030', '#9a6a30']);
      out.push(['F', 5.53, -1, 1, up, up + 2.4, '#4a2a18'], ['b', 6.2, 0, up, 1.6, 3.4, 0.4, '#c8b48a']);
      if (tier >= 1) for (const l of [-3.4, 3.4]) out.push(['C', 6.2, l, up, 0.35, 3, '#8a5a30'], ['*c', 6.2, l, up + 3.3, 0.35, '#ffc84a']);
      if (tier >= 2) out.push(...flag(-5, -3, up + 2, 6, '#3a6a3a'));
      if (tier >= 3) for (let i = 0; i < 9; i++) { const a = i / 8 * Math.PI; out.push(['b', Math.cos(a) * 8.4 - 0.6, Math.sin(a) * 8.4, 0, 0.8, 0.8, 3, '#6a4428'], ['K', Math.cos(a) * 8.4 - 0.6, Math.sin(a) * 8.4, 3, 0.4, 0.8, '#6a4428']); }
      if (tier >= 4) out.push(['b', -6, 6, 0, 3, 3, 9, '#9a9a90'], ['y', -6, 6, 9, 3, 3, 2, '#7a7a70']); // Helm's tower of the Hornburg
      return out;
    },
    props: ['horse', 'hay', 'banner', 'horse'],
    prop: {
      horse: r => horse(pick(r, ['#8a5a30', '#e8e4d8', '#4a3020', '#a87848'])),
      hay: () => [['C', 0, 0, 0, 1.2, 1.6, THATCH], ['C', 1.2, 1, 0, 1, 1.4, sh(THATCH, -0.08)]],
      banner: () => flag(0, 0, 0, 6, GREENR),
    },
    // a stable with a paddock
    feat: [r => [['b', -1, 0, 0, 7, 5, 2.6, TIMBER], ['G', -1, 0, 2.6, 7.4, 5.6, 2.2, THATCH, '#7a5030'], ['@', 3.4, 2.6, 0, horse('#e8e4d8')], ['b', 4, -2.6, 0, 3, 0.3, 1.2, '#6a4428']]],
  };

  // ============ The 41st millennium ============
  const GOTH = '#7a7a82', GOTH2 = '#5a5a64', BRASS = '#b8903a';
  // a gothic window: a tall dark arch on the front face
  const arch = (f, l, z, w, h, c) => [['F', f, l - w / 2, l + w / 2, z, z + h, c || '#2a3040'], ['P', f, [l - w / 2, z + h, l, z + h + w * 0.7, l + w / 2, z + h], c || '#2a3040']];
  V.v_imperium = { opt: { stone: 1 },
    // hab-blocks: grey gothic stacks with buttresses, arched windows and a skull over the door
    house(r, lvl) {
      const w = 6 + r() * 1.2, h = 6 + r() * 3 + lvl * 0.8, c = pick(r, [GOTH, GOTH2, '#6a6a72']), out = [['b', 0, 0, 0, w, 5.6, h, c]];
      for (let i = 0; i < 2; i++) out.push(...arch(w / 2 + 0.03, -1.4 + i * 2.8, 1.6 + i * 0, 1, h - 4, i ? '#ffe08a' : '#2a3040'));
      out.push(['y', 0, 0, h, w, 5.6, 2.4, sh(c, -0.12)], ['b', w / 2 + 0.4, 2.9, 0, 0.8, 0.8, h * 0.7, sh(c, -0.08)], ['U', w / 2 + 0.05, 0, 2.6, 0.5, '#e8e0c8']);
      return out;
    },
    // a cathedral of the Emperor: twin spires, a rose window, the aquila; then a soaring central spire
    lm(tier, r) {
      const out = [], h = 10 + tier * 2.6;
      for (const l of [-4, 4]) out.push(['b', -1, l, 0, 4, 3.4, h + 4, GOTH2], ['y', -1, l, h + 4, 4, 3.4, 5 + tier, '#4a4a54']);
      out.push(['b', 0, 0, 0, 10, 6, h, GOTH], ['y', 0, 0, h, 10, 6, 4, '#4a4a54']);
      out.push(['*o', 5.03, 0, h - 3, 1.6, 1.6, '#e8b040'], ['o', 5.04, 0, h - 3, 0.8, 0.8, '#c83a2a'], ...arch(5.03, 0, 0, 2.4, 3.4, '#3a2a20'));
      if (tier >= 1) out.push(['F', 5.04, -2.4, -0.6, h - 0.8, h - 0.2, GOLD], ['F', 5.04, 0.6, 2.4, h - 0.8, h - 0.2, GOLD], ['U', 5.1, 0, h - 0.5, 0.5, GOLD]); // the aquila
      if (tier >= 3) out.push(...tower(r, -3, 0, h, 3, 3, 8 + tier * 2, GOTH, { rows: 3, p: 0.4 }), ['y', -3, 0, h + 8 + tier * 2, 3, 3, 6, '#4a4a54'], ['*c', -3, 0, h + 14.6 + tier * 2, 0.5, '#ffe08a']);
      if (tier >= 4) out.push(...md('w4_knight', 8, 6, 0, 0.5));
      return out;
    },
    props: ['statue', 'skull', 'lamp', 'banner'],
    prop: {
      statue: () => [['b', 0, 0, 0, 2, 2, 1.6, GOTH2], ['b', 0, 0, 1.6, 1, 1.2, 3, '#a8a8b0'], ['b', 0, 0, 4.6, 0.8, 0.8, 0.8, '#b8b8c0'], ['l', 0.4, -0.6, 3, 0.4, -0.6, 6, '#c8c8d0', 0.4]],
      skull: () => [['@hover', 0, 0, 3, [['U', 0, 0, 0, 0.8, '#e8e0c8'], ['*c', 0.6, 0, 0.1, 0.25, '#ff3a3a'], ['l', 0, 0, -0.6, 0, 0, -1.6, '#8a8a8a', 0.3]]]],
      lamp: () => lamp('#ffe08a'),
      banner: () => flag(0, 0, 0, 6, '#c83a2a'),
    },
    feat: [() => [['b', 0, 0, 0, 8, 7, 0.6, '#5a5a60'], ...md('w4_russ', 0, 0, 0.6, 0.55)]],
  };
  const RUST = '#8a5a3a', RUST2 = '#6a4a3a', TIN = '#8a8a7a', OGRN = '#4a8a2a';
  // a sheet of scrap at a jaunty angle
  const scrap = (f, l, z, w, h, c) => ['b', f, l, z, w, 0.4, h, c];
  V.v_orks = { opt: { scrap: 1 },
    // shacks of rusty sheet metal, crooked and patched, with glyph plates and smoky pipes
    house(r) {
      const w = 5.6 + r() * 1.6, h = 3 + r() * 1.6, c = pick(r, [RUST, RUST2, TIN]), out = [['b', 0, 0, 0, w, 5.4, h, c]];
      out.push(['b', 0.4, 0, h, w + 0.6, 6.2, 0.5, sh(TIN, -0.1)], ['F', w / 2 + 0.03, -1.4, 0.4, 0, 2.2, '#2a2420'], ['F', w / 2 + 0.03, 1, 2.4, h - 2, h - 0.6, OGRN]);
      if (r() < 0.6) out.push(['C', -1.6, -1.4, h + 0.5, 0.5, 2.4, '#4a4a44'], ['U', -1.6, -1.4, h + 3.6, 0.9, '#8a8a8a']);
      return out;
    },
    // the Big Mek's fort: a tower of scrap with a glyph, then a half-built Gargant head
    lm(tier, r) {
      const out = [['b', 0, 0, 0, 14, 12, 1, '#5a4a3a']], h = 8 + tier * 3;
      out.push(['b', -1, 0, 1, 7, 7, h, RUST2], scrap(2.6, -3.7, 1, 4, h * 0.7, TIN), scrap(-2, 3.7, 3, 5, h * 0.6, RUST));
      out.push(['b', -1, 0, 1 + h, 8, 8, 0.8, TIN], ['F', 2.53, -2, 2, h - 3, h, OGRN], ['F', 2.54, -1, -0.3, h - 2.4, h - 1.6, '#1a1a1a'], ['F', 2.54, 0.3, 1, h - 2.4, h - 1.6, '#1a1a1a']);
      if (tier >= 2) out.push(...flag(-3, -3, 1 + h + 0.8, 5, '#c82a1a'));
      if (tier >= 3) { const z = 1 + h + 0.8; out.push(['b', 0, 2, z, 5, 5, 4, TIN], ['F', 2.53, 0.4, 3.6, z + 1.6, z + 2.4, '#e8e0c8'], ['*F', 2.54, 0.8, 1.6, z + 2.6, z + 3.4, '#ff3a1a'], ['*F', 2.54, 2.4, 3.2, z + 2.6, z + 3.4, '#ff3a1a'], ['y', 0, 2, z + 4, 5, 5, 2, RUST]); }
      if (tier >= 4) out.push(...md('w4_deffdread', 7, -5, 0, 0.5));
      return out;
    },
    props: ['drum', 'scrap', 'glyph', 'drum'],
    prop: {
      drum: () => [['C', 0, 0, 0, 0.9, 2, '#a83a2a'], ['C', 0, 0, 2, 0.95, 0.2, '#6a2a1a']],
      scrap: () => [['b', 0, 0, 0, 2.6, 2, 0.8, TIN], ['b', 0.4, 0.3, 0.8, 1.6, 1.4, 0.6, RUST], ['C', -0.6, 0.6, 0.8, 0.5, 0.6, '#4a4a4a']],
      glyph: () => [['l', 0, 0, 0, 0, 0, 5, '#4a3a2a', 0.5], ['F', 0.03, -1.2, 1.2, 3, 5, OGRN], ['F', 0.04, -0.4, 0.4, 3.6, 4.4, '#1a1a1a']],
    },
    feat: [() => [['b', 0, 0, 0, 8, 7, 0.6, '#5a4a3a'], ...md('w4_killakan', 0, 0, 0.6, 0.6)]],
  };
  const CBLK = '#2e2a30', CRED = '#8a1a1a', CBRASS = '#a88a3a';
  // the eight-pointed star of Chaos painted on a face
  const star8 = (f, l, z, rr, c) => { const out = []; for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4; out.push(['*l', f, l - Math.cos(a) * rr, z - Math.sin(a) * rr, f, l + Math.cos(a) * rr, z + Math.sin(a) * rr, c, 0.6]); } return out; };
  V.v_chaos = { opt: { spikes: 1, stone: 1 },
    // black-iron dwellings with brass spikes and blood-red glow
    house(r) {
      const w = 5.6 + r() * 1.4, h = 3.4 + r() * 2, out = [['b', 0, 0, 0, w, 5.4, h, pick(r, [CBLK, '#3a2a2e', '#3a3438'])], ['y', 0, 0, h, w, 5.4, 3, CRED]];
      out.push(['*F', w / 2 + 0.03, -0.8, 0.8, 0, 2, '#ff3a1a'], ['K', w / 2 - 0.6, -2.4, h, 0.4, 2.6, CBRASS], ['K', w / 2 - 0.6, 2.4, h, 0.4, 2.6, CBRASS]);
      return out;
    },
    // a fortress of the Ruinous Powers with the eightfold star, then a rift into the Warp above it
    lm(tier, r) {
      const out = [['b', 0, 0, 0, 14, 12, 1.4, '#2a2228']], h = 9 + tier * 3;
      for (const [f, l] of [[-4, -4], [-4, 4]]) out.push(['b', f, l, 1.4, 3, 3, h + 3, CBLK], ['K', f, l, h + 4.4, 1.8, 4 + tier, CRED]);
      out.push(['b', 0, 0, 1.4, 9, 7, h, '#3a2e34'], ['y', 0, 0, 1.4 + h, 9, 7, 3, CRED], ...star8(4.53, 0, 1.4 + h * 0.6, 2 + tier * 0.2, '#ffd04a'));
      out.push(['*F', 4.53, -1, 1, 1.4, 4, '#ff3a1a']);
      for (const [f, l] of [[4.4, -3.4], [4.4, 3.4]]) out.push(['K', f, l, 1.4, 0.6, 3 + tier, CBRASS]);
      if (tier >= 4) out.push(['*o', -2, -2, h + 14, 5, 3, '#8a3aff'], ['*o', -2, -2, h + 14, 3, 1.8, '#ff4aff'], ['c', -2, -2, h + 14, 1, '#1a0a2a']);
      return out;
    },
    props: ['skullspike', 'brazier', 'star', 'skullspike'],
    prop: {
      skullspike: () => [['b', 0, 0, 0, 1.6, 1.6, 0.6, CBLK], ['l', 0, 0, 0.6, 0, 0, 5, CBRASS, 0.5], ['U', 0, 0, 5.4, 0.6, '#e8e0c8']],
      brazier: () => [['C', 0, 0, 0, 0.6, 2.4, CBRASS], ['C', 0, 0, 2.4, 1.1, 0.5, CBLK], ['*K', 0, 0, 2.9, 0.8, 1.8, '#ff3a1a']],
      star: () => [['b', 0, 0, 0, 1, 1, 0.8, CBLK], ['l', 0, 0, 0.8, 0, 0, 3.6, CBLK, 0.5], ...star8(0.1, 0, 5, 1.6, '#ffd04a')],
    },
    feat: [() => [['b', 0, 0, 0, 8, 6, 0.6, '#2a2228'], ['b', 0, -2.6, 0.6, 1.4, 1.4, 6, CBLK], ['b', 0, 2.6, 0.6, 1.4, 1.4, 6, CBLK], ['b', 0, 0, 6.6, 1.4, 6.6, 1.2, CBLK], ['*S', 0.75, -2, 2, 0.6, 6.6, '#ff4aff']]],
  };
  const BONE = '#ece4cc', BONE2 = '#d8ccb0', ELDG = '#3a8ac8';
  V.v_aeldari = { opt: { elegant: 1 },
    // wraithbone dwellings: tall curving pods and domes with gem-lit windows
    house(r, lvl) {
      const h = 5 + r() * 3 + lvl * 0.4, out = [['T', 0, 0, 0.02, 3.6, 3.6, sh(ELDG, -0.3)], ['C', 0, 0, 0, 2.8, h, pick(r, [BONE, BONE2, '#e0d8c0'])], ['H', 0, 0, h, 2.8, ELDG]];
      out.push(['*c', 2.4, 1.6, h * 0.5, 0.5, '#7ae0ff'], ['K', 0, 0, h + 2.6, 0.5, 2.6, BONE]);
      return out;
    },
    // the Dome of the Crystal Seers: a great dome, crystal spires round it, a gem at the heart
    lm(tier) {
      const out = [['C', 0, 0, 0, 7, 1.6, BONE2]], h = 6 + tier * 1.6;
      for (const [f, l] of [[-5, -3], [-3, 5], [4, -4]]) out.push(['C', f, l, 1.6, 0.9, h + 8 + tier * 2, BONE], ['K', f, l, h + 9.6 + tier * 2, 0.9, 3, BONE], ['*c', f, l, h + 6 + tier * 2, 0.45, '#7ae0ff']);
      out.push(['C', 0, 0, 1.6, 5, h * 0.4, BONE], ['H', 0, 0, 1.6 + h * 0.4, 5, '#5ab0e0'], ['*H', 0, 0, 1.6 + h * 0.4, 2.6, '#bff0ff']);
      if (tier >= 2) out.push(['K', 0, 0, 1.6 + h * 0.4 + 4.6, 0.6, 4 + tier, BONE]);
      if (tier >= 4) out.push(['*o', 4, 5, 6, 2, 3, '#bff0ff'], ['C', 4, 5, 0, 0.6, 2, BONE]); // a webway gate's light
      return out;
    },
    props: ['pillar', 'gem', 'eldtree', 'pillar'],
    prop: {
      pillar: () => [['C', 0, 0, 0, 0.6, 5, BONE], ['K', 0, 0, 5, 0.6, 1.4, BONE], ['*c', 0, 0, 3.4, 0.35, '#7ae0ff']],
      gem: () => [['C', 0, 0, 0, 1, 0.8, BONE2], ['*y', 0, 0, 0.8, 1, 1, 2.4, '#7ae0ff']],
      eldtree: () => [['C', 0, 0, 0, 0.4, 3, BONE], ['U', 0, 0, 4, 1.8, '#4ab08a'], ['U', 0.6, 0.6, 4.8, 1.2, '#6ad0aa']],
    },
    // a webway gate: a tall wraithbone arch round a pool of light
    feat: [() => [['C', 0, -3, 0, 0.8, 8, BONE], ['C', 0, 3, 0, 0.8, 8, BONE], ['b', 0, 0, 8, 1.4, 7.4, 1, BONE], ['*o', 0.2, 0, 4, 2.4, 3.6, '#bff0ff'], ['*o', 0.25, 0, 4, 1.4, 2.6, '#ffffff']]],
  };
  const FLESH = '#8a4a7a', FLESH2 = '#6a3a5a', CHIT = '#e8dcc0', BIO = '#7aff6a';
  V.v_tyranids = { opt: { organic: 1 },
    // living pods of the hive: fleshy domes with chitin ribs and spore vents
    house(r) {
      const rad = 2.4 + r() * 1.2, out = [['T', 0, 0, 0.02, rad + 1, rad + 1, '#5a3050'], ['H', 0, 0, 0, rad + 0.6, pick(r, [FLESH, FLESH2, '#7a3a6a'])]];
      for (let i = 0; i < 3; i++) out.push(['l', -rad + i * rad, rad * 0.6, 0, -rad * 0.4 + i * rad * 0.6, 0, rad + 0.8, CHIT, 0.7]);
      out.push(['C', rad * 0.5, -rad * 0.5, rad * 0.6, 0.5, 1.6, FLESH2], ['*c', rad * 0.5, -rad * 0.5, rad * 0.6 + 1.8, 0.4, BIO]);
      return out;
    },
    // a capillary tower: a twisting spire of flesh and chitin that reaches higher as the hive grows
    lm(tier, r) {
      const out = [['T', 0, 0, 0.02, 7, 7, '#5a3050'], ['*T', 3, 3, 0.04, 2, 1.6, BIO]], n = 4 + tier * 2;
      for (let i = 0; i < n; i++) { const z = i * 2.4, rr = 3.4 - i * (2.4 / n), a = i * 0.9; out.push(['U', Math.cos(a) * 1.2, Math.sin(a) * 1.2, z + rr, rr, i % 2 ? FLESH : FLESH2]); }
      const top = n * 2.4;
      out.push(['K', Math.cos(n * 0.9) * 1.2, Math.sin(n * 0.9) * 1.2, top, 1.2, 4 + tier, CHIT]);
      for (let i = 0; i < 2 + tier; i++) { const a = i * 2.1; out.push(['l', Math.cos(a) * 2, Math.sin(a) * 2, top * 0.4, Math.cos(a) * 5, Math.sin(a) * 5, top * 0.4 + 3, CHIT, 0.8]); }
      if (tier >= 3) out.push(['*c', 0, 0, top + 6, 1.2, '#c86aff']); // the shadow in the warp
      return out;
    },
    props: ['spore', 'tendril', 'pool', 'spore'],
    prop: {
      spore: () => [['@hover', 0, 0, 2.6, [['U', 0, 0, 0, 1, '#c88aaa'], ['*c', 0.3, 0.3, 0.3, 0.3, BIO]]]],
      tendril: () => [['l', 0, 0, 0, 0.6, 0.3, 2.4, FLESH, 0.8], ['l', 0.6, 0.3, 2.4, 0, 0.6, 4.4, FLESH, 0.6], ['K', 0, 0.6, 4.4, 0.3, 1, CHIT]],
      pool: () => [['*T', 0, 0, 0.04, 2.2, 1.6, BIO], ['T', 0.5, 0.3, 0.05, 0.8, 0.5, '#d0ffc0']],
    },
    // a digestion pool: a pit of glowing acid with chitin fangs round it
    feat: [() => { const out = [['T', 0, 0, 0.02, 5, 5, '#4a2a40'], ['*T', 0, 0, 0.05, 3.6, 3.6, BIO]]; for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; out.push(['K', Math.cos(a) * 4, Math.sin(a) * 4, 0, 0.6, 3, CHIT]); } return out; }],
  };

  // ============ The toy box ============
  // the four plastic armies share a toy-soldier's town, each in its own plastic ('p'), with its own landmark
  const SAND = '#d8c890', CANVAS = '#a8a070';
  const sandbags = n => { const out = []; for (let i = 0; i < n; i++) out.push(['b', 0, -n * 0.7 + i * 1.4, 0, 1.4, 1.3, 0.8, i % 2 ? SAND : sh(SAND, -0.06)], ['b', 0, -n * 0.7 + i * 1.4 + 0.7, 0.8, 1.4, 1.3, 0.8, sh(SAND, 0.04)]); return out; };
  const toyHouse = (r, lvl) => {
    const k = r();
    if (k < 0.35) return [['G', 0, 0, 0, 6, 5, 3.6, CANVAS, sh(CANVAS, -0.1)], ['F', 3.03, -0.6, 0.6, 0, 1.8, '#3a3020']]; // a tent
    if (k < 0.7) { const h = 3 + r(); return [['b', 0, 0, 0, 6, 5, h, 'p'], ['b', 0, 0, h, 6.4, 5.4, 0.6, 'p-1'], ['F', 3.03, -1.6, 1.6, h - 1.6, h - 1, '#2a2a2a'], ['F', 3.03, -0.6, 0.6, 0, 1.8, 'p-2']]; } // a plastic bunker
    // a quonset hut
    return [['b', 0, 0, 0, 7, 5, 1.6, 'p-1'], ['C', 0, -0.0, 1.2, 2.4, 0.01, 'p-1'], ['G', 0, 0, 1.6, 7, 5, 2.4, 'p', 'p-1'], ['F', 3.53, -0.8, 0.8, 0, 1.8, '#2a2a2a']];
  };
  const toyProps = {
    sandbags: () => sandbags(3),
    crate: () => crates('#8a7a4a'),
    block: r => { const c = pick(r, ['#d83a2a', '#2a6ad8', '#f2c230', '#3aa84a']); return [['b', 0, 0, 0, 2.6, 2.6, 2.6, c], ['C', -0.6, -0.6, 2.6, 0.45, 0.4, c], ['C', 0.6, 0.6, 2.6, 0.45, 0.4, c], ['C', -0.6, 0.6, 2.6, 0.45, 0.4, c], ['C', 0.6, -0.6, 2.6, 0.45, 0.4, c]]; },
    flag: () => flag(0, 0, 0, 6, 'p'),
    barrel: () => [['C', 0, 0, 0, 0.9, 2, '#5a6a3a'], ['C', 0, 0, 2, 0.95, 0.2, '#3a4a2a']],
  };
  // a toy fort: plastic walls with a gate, corner posts and a flag
  const toyFort = (s, h) => [['b', 0, 0, 0, s, s, h, 'p-1'], ['b', 0, 0, h, s - 1.4, s - 1.4, 0.2, 'p-2'], ...merlons(0, 0, h, s, s, 'p', 0.9), ['F', s / 2 + 0.03, -1.4, 1.4, 0, h * 0.7, '#3a3020']];
  const toyCity = (style, land) => ({ opt: { toy: 1 }, house: toyHouse, lm: land, props: ['sandbags', 'crate', 'flag', 'block', 'barrel'], prop: toyProps,
    feat: [() => [['b', 0, 0, 0, 7, 6, 0.4, '#8a7a5a'], ...sandbags(4).map(x => x[0] === 'b' ? ['b', x[1] + 2.6, x[2], x[3], x[4], x[5], x[6], x[7]] : x), ['G', -1, 0, 0.4, 5, 4.4, 3, CANVAS, sh(CANVAS, -0.1)]]] });
  // Green: a toy fort with a watchtower, then the Green HQ, then a pile of giant toy blocks from the Real World
  V.v_greenarmy = toyCity('green', (tier, r) => {
    const out = [...toyFort(12, 3)];
    if (tier >= 1) out.push(['b', -3.6, -3.6, 3, 1, 1, 6, 'p-1'], ['b', -3.6, -3.6, 9, 3, 3, 0.4, 'p'], ['y', -3.6, -3.6, 11, 3.4, 3.4, 1.4, 'p-1'], ['b', -4.6, -4.6, 9.4, 0.4, 0.4, 1.6, 'p-1'], ['b', -2.6, -2.6, 9.4, 0.4, 0.4, 1.6, 'p-1']);
    if (tier >= 2) out.push(['b', 0, 1, 3, 6, 6, 4 + tier, 'p'], ['F', 3.03, -0.6, 2.6, 3 + tier, 5 + tier, '#2a2a2a']);
    out.push(...flag(3.4, -3.6, 3, 7 + tier, 'p+1'));
    if (tier >= 4) out.push(['b', -6, 6, 0, 4, 4, 4, '#d83a2a'], ['b', -6, 6, 4, 4, 4, 4, '#2a6ad8'], ['b', -5.6, 6, 8, 3, 3, 3, '#f2c230']);
    return out;
  });
  // Tan: Plastro's desert command bunker with gun ports and a radio mast
  V.v_tanarmy = toyCity('tan', (tier, r) => {
    const out = [['y', 0, 0, 0, 14, 12, 2, 'p-1'], ['b', 0, 0, 2, 10, 8, 3 + tier, 'p'], ['b', 0, 0, 5 + tier, 10.6, 8.6, 0.6, 'p-1']];
    for (const l of [-2.4, 0, 2.4]) out.push(['F', 5.03, l - 0.8, l + 0.8, 3 + tier, 4 + tier, '#1a1a1a']);
    if (tier >= 1) out.push(['l', -3, -2, 5.6 + tier, -3, -2, 14 + tier * 2, 'p-2', 0.4], ['*c', -3, -2, 14.2 + tier * 2, 0.4, '#ff3a3a']);
    if (tier >= 2) out.push(['C', 2, 2, 5.6 + tier, 1.6, 1.6, 'p-1'], ['b', 4, 2, 6.4 + tier, 3.4, 0.6, 0.6, 'p-2']);
    if (tier >= 3) out.push(...flag(-3, 3, 5.6 + tier, 6, 'p+1'));
    if (tier >= 4) out.push(...md('ty_giant', 8, -6, 0, 0.4));
    return out;
  });
  // Blue: a spy headquarters behind a dull front, with a radar dish and antennae
  V.v_bluearmy = toyCity('blue', (tier, r) => {
    const h = 6 + tier * 2, out = [['b', 0, 0, 0, 9, 8, h, 'p'], ['b', 0, 0, h, 9.6, 8.6, 0.6, 'p-1']];
    for (let i = 0; i < Math.min(4, 1 + tier); i++) out.push(['F', 4.53, -2.6, 2.6, 1.6 + i * 1.8, 2.4 + i * 1.8, '#1a2a3a']);
    out.push(['F', 4.54, -0.6, 0.6, 0, 1.6, 'p-2']);
    if (tier >= 1) out.push(['C', -2, -2, h + 0.6, 0.4, 2, 'p-2'], ['o', -2, -2, h + 3.4, 2, 1.4, '#c8ccd0']);
    if (tier >= 2) out.push(['l', 2, 2, h + 0.6, 2, 2, h + 6, 'p-2', 0.3], ['l', 2.6, 2.6, h + 0.6, 2.6, 2.6, h + 4, 'p-2', 0.3]);
    if (tier >= 4) out.push(...md('ty_spytruck', 7, 6, 0, 0.45));
    return out;
  });
  // Grey: swamp huts on stilts among the reeds, and a dug-in guerrilla camp
  V.v_greyarmy = Object.assign(toyCity('grey', (tier, r) => {
    const out = [['T', 0, 0, 0.02, 8, 8, '#5a6a4a']];
    for (const [f, l] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) out.push(['b', f, l, 0, 0.6, 0.6, 3, '#6a5a3a']);
    out.push(['b', 0, 0, 3, 8, 8, 0.6, '#7a6a4a'], ['b', -0.5, 0, 3.6, 6, 6, 3 + tier * 0.6, 'p'], ['G', -0.5, 0, 6.6 + tier * 0.6, 6.6, 6.6, 2.6, '#a89a6a', '#8a7a4a']);
    if (tier >= 2) out.push(['b', 5, -5, 0, 0.5, 0.5, 9, '#6a5a3a'], ['b', 5, -5, 9, 2.6, 2.6, 0.4, '#7a6a4a'], ['y', 5, -5, 11, 3, 3, 1.4, '#a89a6a']);
    if (tier >= 3) out.push(...flag(-3.4, -3.4, 7 + tier, 5, 'p+1'));
    if (tier >= 4) out.push(...md('ty_monitor', 8, 6, 0, 0.4));
    return out;
  }), { props: ['reeds', 'sandbags', 'crate', 'reeds', 'flag'], prop: Object.assign({}, toyProps, { reeds: () => [['l', 0, 0, 0, 0.3, 0, 4, '#6a8a3a', 0.4], ['l', 0.6, 0.4, 0, 0.8, 0.6, 3.4, '#7a9a4a', 0.4], ['l', -0.5, 0.3, 0, -0.8, 0.2, 3.8, '#6a8a3a', 0.4], ['b', 0.3, 0, 3.6, 0.3, 0.3, 1, '#7a5a3a']] }) });

  // ============ improvements: what each world builds on its tiles ============
  // A.VIMP[world][improvement] = col => items, in the same units as A.drawImprovement (col: the owner's colour)
  const fields = (c1, c2, n) => { const out = []; for (let i = 0; i < (n || 4); i++) out.push(['b', -4 + i * 2.4, -3, 0, 1.6, 9, 0.5, i % 2 ? c1 : c2]); return out; };
  const pier = (c, post) => { const out = []; for (const f of [-6, 0, 6]) out.push(['b', f, -2, -4, 1, 1, 5, post], ['b', f, 2, -4, 1, 1, 5, post]); out.push(['b', 0, 0, 1, 16, 6, 1, c]); return out; };
  const awning = (f, l, z, w, c) => [['b', f, l, z, 2.6, w, 0.4, c], ['b', f + 0.9, l, z - 0.6, 0.8, w, 0.6, sh(c, -0.1)]];
  A.VIMP = {
    marvel: {
      farm: c => [['b', 0, 0, 0, 11, 9, 3.4, '#8a4a36'], ['b', 0, 0, 3.4, 11.4, 9.4, 0.5, '#6a3a2a'], ...[-3, 0, 3].map(f => ['b', f, 0, 3.9, 2, 7, 0.9, '#3a8a3a']), ['b', 4.4, 3.4, 3.9, 1.4, 1.4, 2, '#c8c0b0'], ['F', 5.73, -1, 1, 0.8, 2.6, '#ffe08a']],
      mine: c => [['T', 0, 0, 0.02, 7, 6, '#5a5048'], ['b', -3, -3, 0, 1, 1, 11, '#f2c230'], ['l', -3, -3, 11, 5, 1, 9, '#f2c230', 0.8], ['l', 5, 1, 9, 5, 1, 4, '#3a3a3a', 0.3], ['*y', 1, 1, 0, 3, 3, 5, '#8a7aff'], ['*y', -1, 3, 0, 2, 2, 3.4, '#b0a0ff'], ['b', 4, -3, 0, 3, 2, 1.6, '#f2c230']],
      hut: c => [['b', 0, 0, 0, 7, 6, 3.4, '#8a6a4a'], ['G', 0, 0, 3.4, 7.6, 6.6, 2.6, '#3a6a3a', '#8a6a4a'], ['F', 3.53, -0.8, 0.8, 0, 2.2, '#3a2a1a'], ...tree('#6a4a2a', '#4a8a3a', 3).map(x => x[0] === 'C' || x[0] === 'U' ? [x[0], x[1] - 6, x[2] + 4, ...x.slice(3)] : x)],
      port: c => [...pier('#9a9aa0', '#6a6a70'), ['C', -6, 2.6, 2, 0.4, 0.8, '#3a3a3a'], ['C', 6, 2.6, 2, 0.4, 0.8, '#3a3a3a'], ['b', 2, 5.6, 0, 6, 2.6, 1.4, '#f2c230'], ['b', 1.4, 5.6, 1.4, 3, 2, 1, '#e8e8e8']],
      shrine: c => [['b', 0, 0, 0, 11, 8, 1, '#a8a8ae'], ['b', -1, 0, 1, 2, 7, 6, '#3a3a40'], ['F', 0.03, -3, 3, 2, 6, '#5a5a62'], ['C', 3, 0, 1, 1, 1.6, '#8a8a90'], ['*K', 3, 0, 2.6, 0.6, 1.6, '#ffb04a'], ...flag(4, -3, 1, 7, c)],
      mill: c => [['b', 0, 0, 0, 7, 7, 5, '#c8a080'], ['F', 3.53, -2.6, 2.6, 0, 3, '#ffe8c0'], ...awning(3.6, 0, 3.4, 7, c), ['b', 0, 0, 5, 7.4, 7.4, 0.6, '#8a6a4a'], ['C', -2, -2, 5.6, 0.6, 2.4, '#7a5a4a']],
      sawmill: c => [['b', 0, 0, 0, 10, 9, 0.4, '#a8a49a'], ['b', -3, -3, 0.4, 0.6, 0.6, 8, '#c84a2a'], ['b', 3, -3, 0.4, 0.6, 0.6, 8, '#c84a2a'], ['b', -3, 3, 0.4, 0.6, 0.6, 8, '#c84a2a'], ['b', 3, 3, 0.4, 0.6, 0.6, 8, '#c84a2a'], ['b', 0, 0, 4.4, 6.6, 6.6, 0.5, '#c84a2a'], ['b', 0, 0, 8.4, 6.6, 6.6, 0.5, '#c84a2a'], ['b', -5, 4, 0, 1, 1, 13, '#f2c230'], ['l', -5, 4, 13, 4, -2, 13, '#f2c230', 0.7]],
      forge: c => [['b', 0, 0, 0, 10, 8, 5, '#6a7280'], ['b', 0, 0, 5, 10.4, 8.4, 0.6, '#4a5260'], ['*F', 5.03, -2, 2, 0.6, 3.4, '#3cf2ff'], ['C', -3, -2, 5.6, 0.9, 5, '#8a8e96'], ['C', -3, 1.4, 5.6, 0.9, 4, '#8a8e96'], ['*c', 2, 2, 7, 0.7, '#3cf2ff']],
      market: c => [['b', 0, 0, 0, 11, 9, 5, '#5aa8d0'], ['F', 5.53, -4, 4, 1, 4.4, '#9ad0f0'], ['F', 5.54, -1, 1, 0, 2.4, '#2a3a4a'], ['b', 0, 0, 5, 11.4, 9.4, 0.6, '#c8c8c8'], ['b', 5.8, 0, 5.6, 0.4, 6, 1.6, c]],
      customs: c => [['b', -1, 0, 0, 8, 7, 6, '#c8c0b0'], ['F', 3.03, -2, 2, 1, 5, '#2a3040'], ['b', -1, 0, 6, 8.4, 7.4, 0.6, '#8a8a8a'], ...flag(-3, -3, 6.6, 5, c), ['b', 5, 3, 0, 5, 2.4, 2.4, '#c84a2a'], ['b', 5, 5.6, 0, 5, 2.4, 2.4, '#2a6ab0'], ['b', 5, 4.3, 2.4, 5, 2.4, 2.4, '#3a8a5a']],
    },
    starwars: {
      farm: c => [['T', 0, 0, 0.02, 8, 7, '#c8a878'], ...[[-4, -3], [3, -4], [-3, 4]].flatMap(([f, l]) => [['C', f, l, 0, 0.5, 6, '#b8b8b0'], ['C', f, l, 2, 0.9, 0.5, '#8a8a84'], ['C', f, l, 4, 0.8, 0.5, '#8a8a84'], ['K', f, l, 6, 0.5, 1, '#9a9a94']]), ['C', 3, 3, 0, 2.6, 1.6, '#d8c098'], ['H', 3, 3, 1.6, 2.6, '#e0c8a0'], ['F', 5.4, 2.4, 3.6, 0, 1.6, '#3a2a1a']],
      mine: c => [['T', 0, 0, 0.02, 7, 6, '#8a6a4a'], ['b', -1, -1, 0, 6, 6, 3, '#7a5a3a'], ['b', -1, -1, 3, 4, 4, 5, '#9a8a7a'], ['K', -1, -1, 8, 2, 3, '#6a6a6a'], ['*T', 4, 3, 0.05, 2.6, 1.8, '#ff9a2a'], ['b', 4, -4, 0, 3, 2, 1.4, '#c8603a']],
      hut: c => [['b', -3, -2, 0, 3, 3, 1.4, '#7a7a74'], ['b', -2.4, -1.4, 1.4, 2, 2, 1, '#8a8a84'], ['C', 2, -3, 0, 1.6, 1, '#6a6a6a'], ['b', 3, 2, 0, 4, 2.4, 1.6, '#9a8a6a'], ['C', -2, 3, 0, 0.9, 3, '#c8c0a8'], ['U', -2, 3, 3.6, 1, '#c8c0a8'], ['*c', -1.2, 3, 3.8, 0.3, '#ff3a3a']],
      port: c => [['C', 0, 0, -1, 7, 1.6, '#8a8e96'], ['C', 0, 0, 0.6, 6.4, 0.2, '#6a6e76'], ...[0, 1, 2, 3, 4, 5].map(i => ['*c', Math.cos(i * 1.05) * 5.6, Math.sin(i * 1.05) * 5.6, 0.9, 0.35, '#ffe08a']), ...md('skiff', 0, 0, 1, 0.35)],
      shrine: c => [['C', 0, 0, 0, 5, 0.8, '#8a7a6a'], ...[0, 1, 2, 3, 4].map(i => ['b', Math.cos(i * 1.26) * 4, Math.sin(i * 1.26) * 4, 0.8, 1, 1, 3.4, '#9a8a7a']), ['*y', 0, 0, 0.8, 1.6, 1.6, 4, '#3a8aff'], ['*y', 0.6, -0.8, 0.8, 1, 1, 2.6, '#3aff5a']],
      mill: c => [['b', -2, 0, 0, 6, 8, 3, '#c8c4b8'], ['C', 3, -2.6, 0, 1.8, 5, '#d8d4c8'], ['H', 3, -2.6, 5, 1.8, '#b8b4a8'], ['C', 3, 2, 0, 1.8, 4, '#d8d4c8'], ['H', 3, 2, 4, 1.8, '#b8b4a8'], ['l', 1, -2.6, 3, 3, -2.6, 3, '#8a8a8a', 0.5]],
      sawmill: c => [['b', 0, 0, 0, 9, 8, 4, '#8a8e96'], ['G', 0, 0, 4, 9.4, 8.4, 2, '#6a6e76', '#8a8e96'], ['F', 4.53, -2, 2, 0, 3, '#2a2a30'], ['*c', 5.6, 2.4, 1, 0.6, '#ffe04a'], ['*c', 6, 3, 1.6, 0.3, '#ffb03a'], ['b', 6, -3, 0, 2, 2, 1.2, '#7a6a5a']],
      forge: c => [['b', 0, 0, 0, 10, 8, 5, '#3a3a40'], ['b', 0, 0, 5, 10.4, 8.4, 0.6, '#2a2a30'], ['*F', 5.03, -2.4, 2.4, 1, 1.6, '#ff3a3a'], ['b', 6, 0, 0, 2, 7, 1, '#5a5a60'], ['U', 6, -2, 1.8, 0.7, '#e8e8e8'], ['U', 6, 0.4, 1.8, 0.7, '#c8a040'], ['U', 6, 2.6, 1.8, 0.7, '#e8e8e8']],
      market: c => [['C', 0, 0, 0, 4.4, 3, '#d8c098'], ['H', 0, 0, 3, 4.4, '#e0c8a0'], ['F', 4.4, -1, 1, 0, 2.2, '#3a2a1a'], ...awning(5, -4, 2.4, 3, c), ...awning(4, 4.4, 2.4, 3, '#c8603a'), ['*c', 3.6, 0, 3.4, 0.5, '#3cf2ff']],
      customs: c => [['b', -2, 0, 0, 7, 9, 5, '#c8ccd0'], ['b', -2, 0, 5, 7.4, 9.4, 0.6, '#8a8e96'], ['F', 1.53, -2.6, 2.6, 1, 4, '#2a3040'], ['b', 4, -3, 0, 1, 1, 5, '#8a8e96'], ['b', 4, 3, 0, 1, 1, 5, '#8a8e96'], ['b', 4, 0, 5, 1, 7, 1, '#8a8e96'], ['*l', 4, -2.4, 4.6, 4, 2.4, 4.6, '#ff3a3a', 0.4]],
    },
    lotr: {
      farm: c => [...fields('#c8a030', '#8ab040', 4), ['b', 6, 3, 0, 4, 3.4, 2.4, '#e8dcc0'], ['G', 6, 3, 2.4, 4.4, 3.8, 2, '#c8a050', '#e8dcc0'], ['C', 6, -3, 0, 1.2, 1.8, '#d8b040']],
      mine: c => [['y', -1, 0, 0, 11, 10, 6, '#8a8a80'], ['b', 3, 0, 0, 2, 4.4, 3.4, '#6a6a70'], ['F', 4.03, -1, 1, 0, 2.6, '#1a1a1e'], ['*c', 4.2, 0, 1.2, 0.5, '#e8f4ff'], ['b', 6, 3, 0, 3, 2, 1.2, '#6a5a4a'], ['*y', 6, 3, 1.2, 1.6, 1, 0.8, '#d0e0f0']],
      hut: c => { const out = []; for (let z = 0; z < 3.6; z += 0.9) out.push(['b', 0, 0, z, 7, 6, 0.85, z % 1.8 ? '#8a5a2a' : '#7a4a22']); return [...out, ['G', 0, 0, 3.6, 7.6, 6.6, 2.6, '#5a3a1a', '#7a4a22'], ['F', 3.53, -0.8, 0.8, 0, 2.2, '#2a1a0a'], ['b', 5, 3.4, 0, 1.4, 3, 1.2, '#9a6a3a'], ['l', -2, -2, 6.2, -2, -2, 8, '#5a5a5a', 0.6]]; },
      port: c => [...pier('#e0dcd0', '#c8c4b8'), ['C', 6, 0, 2, 0.4, 3, '#c8c4b8'], ['*c', 6, 0, 5.4, 0.5, '#fff0c0'], ['b', -1, 5, 0, 7, 2.4, 1, '#e8e4d8'], ['Q', 5, [-4, 1, 2, 1, -1, 4], '#f0ece0']],
      shrine: c => [['C', 0, 0, 0, 5, 0.8, '#e8e4d8'], ...[0, 1, 2, 3, 4, 5].map(i => ['b', Math.cos(i * 1.05) * 4.2, Math.sin(i * 1.05) * 4.2, 0.8, 1, 1, 5, '#f0ece0']), ['C', 0, 0, 0.8, 1.2, 1.6, '#c8c4b8'], ['*K', 0, 0, 2.4, 0.8, 2, '#ffd870']],
      mill: c => [['b', 0, 0, 0, 7, 6, 4, '#d8d0c0'], ['G', 0, 0, 4, 7.4, 6.4, 2.6, '#7a5030', '#d8d0c0'], ['F', 3.53, -0.8, 0.8, 0, 2.2, '#3a2a1a'], ['T', 0, 5.4, 0.03, 5, 1.6, '#5aa0d0'], ['O', 3.3, 0, 2.6, 2.6, 2.6, '#6a4a2a'], ['O', 3.4, 0, 2.6, 1.8, 1.8, '#8a6a4a']],
      sawmill: c => [['b', -2, -2, 0, 5, 1.2, 2, '#6a4428'], ['b', -2, 2, 0, 5, 1.2, 2, '#6a4428'], ...[0, 1, 2].map(i => ['b', 3, -2 + i * 2, 0, 6, 1.4, 1.4, '#a07040']), ['C', 3, 4, 1.4, 0.7, 1.4, '#8a5a30'], ['b', -2, 0, 2, 5, 5, 0.4, '#7a5030']],
      forge: c => [['b', 0, 0, 0, 8, 7, 4, '#8a8a80'], ['G', 0, 0, 4, 8.4, 7.4, 2.4, '#5a5a62', '#8a8a80'], ['*F', 4.03, -1.2, 1.2, 0, 2.6, '#ff8a2a'], ['b', -2, -2, 5, 1.6, 1.6, 4, '#6a6a60'], ['b', 6, 2, 0, 1.2, 1.2, 1.2, '#5a4a3a'], ['b', 6, 2, 1.2, 2.4, 1, 0.6, '#4a4a50']],
      market: c => [...[[-4, -2, c], [3, 2, '#c8a050']].flatMap(([f, l, cc]) => [['b', f, l, 0, 4, 3.4, 1.6, '#9a6a3a'], ['b', f - 1.6, l - 1.4, 0, 0.4, 0.4, 3.6, '#6a4a2a'], ['b', f + 1.6, l + 1.4, 0, 0.4, 0.4, 3.6, '#6a4a2a'], ['G', f, l, 3.6, 4.4, 3.8, 1.4, cc, sh(cc, -0.1)], ['U', f + 0.6, l, 1.9, 0.5, '#e86a3a'], ['U', f - 0.6, l + 0.6, 1.9, 0.5, '#7ac04a']])],
      customs: c => [['b', -2, 0, 0, 5, 5, 6, '#b8b0a0'], ['y', -2, 0, 6, 5.4, 5.4, 2.6, '#6a5040'], ['F', 0.53, -0.8, 0.8, 0, 2.4, '#3a2a1a'], ['b', 4, -3, 0, 1, 1, 3, '#7a5030'], ['l', 4, -3, 2.6, 4, 5, 2.6, '#e8e0c8', 0.6], ['l', 4, 0, 2.6, 4, 1, 2.6, '#c82a2a', 0.65]],
    },
    wh40k: {
      farm: c => [['C', 0, 0, 0, 5, 1.4, '#6a6a72'], ['H', 0, 0, 1.4, 5, '#9ad0b0'], ['U', -1.4, -1, 2, 1.4, '#4a9a3a'], ['U', 1, 1.2, 2, 1.6, '#5aaa4a'], ['l', -5, 0, 1.4, 5, 0, 1.4, '#4a4a54', 0.4], ['b', 5, 3, 0, 2, 2, 2.4, '#5a5a64']],
      mine: c => [['b', 0, 0, 0, 7, 7, 1, '#4a4a54'], ['b', -2.6, -2.6, 1, 0.6, 0.6, 12, '#6a6a72'], ['b', 2.6, -2.6, 1, 0.6, 0.6, 12, '#6a6a72'], ['b', -2.6, 2.6, 1, 0.6, 0.6, 12, '#6a6a72'], ['b', 0, 0, 12, 6, 6, 0.6, '#5a5a64'], ['C', 0, 0, 1, 1, 11, '#3a3a40'], ['*K', 0, 0, 12.6, 0.9, 3, '#ff8a1a'], ['C', 4.6, 3, 0, 1.4, 2.6, '#8a6a2a']],
      hut: c => [['b', 0, 0, 0, 6, 5, 3, '#7a6a5a'], ['b', 0.4, 0, 3, 6.6, 5.6, 0.4, '#8a8a7a'], ['F', 3.03, -0.8, 0.8, 0, 2, '#2a2420'], ['b', 4, 3, 0, 2.6, 2, 1, '#6a6a6a'], ['C', -1.4, -1.4, 3.4, 0.4, 2, '#4a4a44']],
      port: c => [['b', 0, 0, 0, 14, 8, 1.2, '#5a5a64'], ...[-6, 0, 6].map(f => ['b', f, 0, -4, 1.2, 1.2, 4, '#3a3a40']), ['b', -5, -3, 1.2, 1, 1, 9, '#6a6a72'], ['l', -5, -3, 10, 3, -3, 10, '#6a6a72', 0.8], ['l', 3, -3, 10, 3, -3, 5, '#2a2a2a', 0.3], ['*c', 6, 3, 2, 0.5, '#ffe08a']],
      shrine: c => [['b', 0, 0, 0, 5, 5, 1.4, '#5a5a64'], ['b', 0, 0, 1.4, 2, 2, 7, '#7a7a82'], ['U', 0, 0, 9.2, 1, '#e8e0c8'], ['F', 1.03, -2.4, 2.4, 6.4, 7, '#e0b030'], ...[[-2, 2], [2, -2], [2.2, 2.2]].flatMap(([f, l]) => [['C', f, l, 1.4, 0.25, 1, '#f0e8d0'], ['*c', f, l, 2.6, 0.25, '#ffd870']])],
      mill: c => [['b', -2, 0, 0, 6, 8, 4, '#6a6a72'], ['C', 3, -2.4, 0, 1.8, 6, '#8a6a3a'], ['C', 3, 2.4, 0, 1.8, 6, '#8a6a3a'], ['l', 3, -2.4, 6, 3, 2.4, 6, '#4a4a54', 0.6], ['l', 1, 0, 3.6, 3, 0, 6, '#4a4a54', 0.6]],
      sawmill: c => [['b', 0, 0, 0, 8, 7, 3, '#5a5a64'], ['y', 0, 0, 3, 7, 6, 3, '#6a6a72'], ['b', 5, 0, 0, 3, 3, 1.4, '#8a6a3a'], ['K', -2, -2, 6, 0.8, 2, '#c84a2a'], ['b', -4, 3, 0, 2, 2, 1, '#7a6a5a']],
      forge: c => [['b', 0, 0, 0, 10, 8, 6, '#5a5a64'], ...[-2, 1.4].map(l => ['F', 5.03, l - 0.6, l + 0.6, 1, 4, '#ffb04a']), ['y', 0, 0, 6, 10, 8, 2, '#4a4a54'], ['C', -3, -2, 6, 1, 6, '#3a3a40'], ['C', -3, 2, 6, 1, 5, '#3a3a40'], ['O', 4.03, 0, 6.6, 1.2, 1.2, '#e0b030']],
      market: c => [['b', -3, 0, 0, 3, 9, 6, '#7a7a82'], ['y', -3, 0, 6, 3, 9, 2, '#4a4a54'], ['b', 2, -2.4, 0, 3.4, 3, 1.6, '#6a5a4a'], ['b', 2, 2.4, 0, 3.4, 3, 1.6, '#6a5a4a'], ...awning(2.6, -2.4, 3.4, 3, c), ...awning(2.6, 2.4, 3.4, 3, '#8a3a2a'), ['*c', 4, 0, 4, 0.4, '#ffe08a']],
      customs: c => [['b', 0, 0, 0, 9, 8, 6, '#6a6a72'], ...arch(4.53, -2, 0.8, 1.2, 3), ...arch(4.53, 2, 0.8, 1.2, 3), ['y', 0, 0, 6, 9, 8, 3, '#4a4a54'], ['O', 4.03, 0, 7, 1.4, 1.4, '#e0b030'], ['O', 4.04, 0, 7, 0.6, 0.6, '#4a4a54'], ['b', 6, 3, 0, 2.4, 2.4, 2, '#8a6a3a']],
    },
    toys: {
      farm: c => [['b', 0, 0, 0, 10, 9, 1, '#c84a2a'], ['b', 0, 0, 1, 9, 8, 0.3, '#e8d8a0'], ...[[-2, -2, '#f24a8a'], [2, -1, '#f2d040'], [-1, 2.4, '#4a8af2'], [2.6, 2.6, '#f24a8a']].flatMap(([f, l, cc]) => [['l', f, l, 1.3, f, l, 3.4, '#3aa84a', 0.4], ['*c', f, l, 3.6, 0.6, cc]]), ['b', 3.6, -3, 1.3, 1.6, 2.4, 0.6, '#2a6ad8']],
      mine: c => [['T', 0, 0, 0.02, 6, 5, '#8a7a5a'], ['T', 0, 0, 0.03, 4.4, 3.6, '#5a4a3a'], ...[['#d83a2a', -1, -1], ['#2a6ad8', 1, 0.4], ['#f2c230', -0.4, 1.6], ['#3aa84a', 1.8, -1.6], ['#f0f0f0', 0.2, -0.4]].map(([cc, f, l]) => ['U', f, l, 0.8, 0.8, cc]), ['b', 4.4, 3, 0, 1.6, 2.4, 1.2, '#c8a050']],
      hut: c => { const out = []; for (let i = 0; i < 6; i++) out.push(['b', -2.5 + i, 0, 0, 0.8, 5, 3.4, i % 2 ? '#e0c890' : '#d8bc80']); return [...out, ['G', 0, 0, 3.4, 7, 5.6, 2.6, '#d8bc80', '#c8a870'], ['F', 3.03, -0.8, 0.8, 0, 2, '#5a4a2a']]; },
      port: c => [['b', 0, 0, 0, 14, 6, 1, '#d83a2a'], ...[-5, -1.6, 1.6, 5].map(f => ['C', f, 0, 1, 0.6, 0.4, '#d83a2a']), ...[-6, 0, 6].map(f => ['b', f, 0, -4, 1.4, 1.4, 4, '#f2c230']), ['b', 2, 5.4, 0, 5, 2.4, 1.2, '#2a6ad8'], ['b', 1.4, 5.4, 1.2, 1.6, 1.6, 1.4, '#f0f0f0'], ['l', 1.4, 5.4, 2.6, 1.4, 5.4, 5, '#6a4a2a', 0.3]],
      shrine: c => [['b', 0, 0, 0, 6, 6, 1, '#e8e0d0'], ['U', 0, 0, 3, 2.4, '#a8703a'], ['U', 0.4, 0, 6, 1.8, '#b8803a'], ['U', 0.4, -1.4, 7.4, 0.6, '#a8703a'], ['U', 0.4, 1.4, 7.4, 0.6, '#a8703a'], ['U', 1.8, 0, 5.8, 0.6, '#e8c890'], ['U', 1.6, -1.8, 3.4, 0.8, '#a8703a'], ['U', 1.6, 1.8, 3.4, 0.8, '#a8703a'], ['U', 2, 0, 1.6, 0.4, '#c82a4a'], ['F', 3.03, -1.4, 1.4, 0.2, 0.8, c]],
      mill: c => [['C', 0, 0, 0, 3.4, 5, '#d8eef8'], ['C', 0, 0, 5, 2.6, 0.6, '#e8f4f8'], ['C', 0, 0, 5.6, 2.8, 0.8, '#c84a2a'], ['C', 0, 0, 0.3, 3, 2.4, '#b8803a'], ['b', 4.6, 2, 0, 2, 2, 0.5, '#c8904a'], ['b', 4.8, 2.2, 0.5, 2, 2, 0.5, '#b8803a']],
      sawmill: c => [['b', -4, -3, 0, 0.6, 0.6, 3.4, '#a87848'], ['b', 4, -3, 0, 0.6, 0.6, 3.4, '#a87848'], ['b', -4, 3, 0, 0.6, 0.6, 3.4, '#a87848'], ['b', 4, 3, 0, 0.6, 0.6, 3.4, '#a87848'], ['b', 0, 0, 3.4, 9.4, 7.4, 0.6, '#c8905a'], ['b', -1, -1, 4, 3, 2.4, 0.2, '#f0f0f0'], ['C', 2.4, 1.6, 4, 0.6, 1.6, '#f0f0f0'], ['C', 2.4, 1.6, 5.6, 0.5, 0.4, '#f28a2a'], ['l', -2, 2, 4.2, 0, 3, 4.2, '#d83a2a', 0.6]],
      forge: c => [['b', 0, 0, 0, 7, 6, 4, '#f2c230'], ['F', 3.53, -2.4, 2.4, 1, 3, '#3aa84a'], ...['#d83a2a', '#2a6ad8', '#3aa84a', '#f28a2a', '#8a3ad8'].map((cc, i) => ['C', -1.6 + i * 0.8, -1.4 + i * 0.4, 4, 0.35, 2.6 - (i % 2) * 0.6, cc]), ['*T', 5, 2, 0.04, 1.6, 1, '#d83a2a']],
      market: c => [['b', 0, 0, 0, 9, 8, 5, '#f0e6d0'], ['F', 4.53, -3, -0.6, 1, 3.6, '#9ad0f0'], ['F', 4.53, 0.6, 3, 1, 3.6, '#9ad0f0'], ...awning(4.6, 0, 4.4, 8, c), ['b', 0, 0, 5, 9.4, 8.4, 0.6, '#d83a2a'], ['b', 5, 0, 5.6, 0.4, 5, 2, '#f2c230']],
      customs: c => [['b', 0, 0, 0, 8, 7, 5, '#c8a070'], ['b', 0, 0, 5, 8, 7, 0.2, '#b8905a'], ['l', 4.03, -3.5, 5, 4.03, 3.5, 5, '#e8d8a0', 1.2], ['F', 4.03, -2.4, 2.4, 1.6, 3.2, '#f0f0f0'], ['F', 4.04, -1.8, 1.8, 2.2, 2.6, '#2a2a2a'], ['U', 5, 3.6, 0.8, 0.8, '#d83a2a'], ['b', 5, -3, 0, 1.6, 1.6, 1.6, '#2a6ad8']],
    },
  };
  // each improvement as the world of this game builds it (A.IMPWORLD is set by the view for an Other-Verse game)
  const baseImp = A.drawImprovement;
  A.drawImprovement = function (ctx, cx, cy, s, imp, col, t, world) {
    const W = A.VIMP[world || A.IMPWORLD], fn = W && W[imp];
    if (!fn) return baseImp(ctx, cx, cy, s, imp, col, t);
    ctx.save(); ctx.translate(cx, cy + 2 * s); ctx.scale(s * 1.35, s * 1.35); A.vdraw(ctx, { primary: col, secondary: col, metal: '#a8b0ba', skin: '#d8a880' }, fn(col), 'all'); ctx.restore();
  };

  if (A.VCITY_DONE) A.VCITY_DONE();
})(globalThis.SL = globalThis.SL || {});
