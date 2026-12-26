/* Other-Verse cities: every faction builds its own town, its houses, its landmark (from town hall to
   wonder of its world as the city grows: Avengers Tower, Jabba's Palace, Minas Tirith, Barad-dûr, a toy
   fort...), its street props and its one signature building, all in the item lists of art_verse.js.
   A.VCITY[style] = { opt, house(r, lvl), lm(tier, r), props: [...], prop: {name: r => items}, feat: [r => items] }
   A.VIMP[world][improvement] = (colour) => items: the farms, mines and ports each world builds on its tiles.
   Loaded after art_cities.js and the verse model files (some towns park a starship or a war machine). */
(function (SL) {
  'use strict';
  const U = SL.U, A = SL.Art, MD = A.VMODEL;
  const pick = (r, a) => a[(r() * a.length) | 0];
  const sh = (c, k) => U.shade(c, k);
  // windows on the two faces we see of a box [f, l, z, sf, sl, sz]
  function wins(r, f, l, z, sf, sl, sz, o) {
    o = o || {};
    const z0 = z + (o.base == null ? 0.9 : o.base), top = o.top == null ? 0.7 : o.top;
    const rows = o.rows || Math.max(1, Math.floor((sz - 1.4) / (o.rh || 2.3))), rh = (z + sz - top - z0) / rows, k = o.k || 0.55;
    const nF = o.nF || Math.max(1, Math.round(sl / (o.pitch || 2.1))), nS = o.nS || Math.max(1, Math.round(sf / (o.pitch || 2.1)));
    const lit = o.lit || '#ffe08a', dk = o.dk || '#2a3040', p = o.p == null ? 0.38 : o.p, ww = o.w || 0.5, out = [];
    for (let i = 0; i < rows; i++) {
      const a0 = z0 + i * rh + rh * (1 - k) / 2, a1 = a0 + rh * k;
      if (!o.noF) for (let j = 0; j < nF; j++) { const w = sl / nF, x0 = l - sl / 2 + j * w + w * (1 - ww) / 2; out.push(['F', f + sf / 2 + 0.03, x0, x0 + w * ww, a0, a1, r() < p ? lit : dk]); }
      if (!o.noS) for (let j = 0; j < nS; j++) { const w = sf / nS, x0 = f - sf / 2 + j * w + w * (1 - ww) / 2; out.push(['S', l + sl / 2 + 0.03, x0, x0 + w * ww, a0, a1, r() < p ? lit : dk]); }
    }
    return out;
  }
  const tower = (r, f, l, z, sf, sl, sz, c, o) => [['b', f, l, z, sf, sl, sz, c], ...wins(r, f, l, z, sf, sl, sz, o)];
  // battlements along the edges of a box top, drawn back to front
  function merlons(f, l, z, sf, sl, c, m, n) {
    m = m || 1; const pts = [], nf = n || Math.max(2, Math.round(sf / (m * 2))), nl = n || Math.max(2, Math.round(sl / (m * 2)));
    for (let i = 0; i < nf; i++) { const a = f - sf / 2 + m / 2 + i * (sf - m) / Math.max(1, nf - 1); pts.push([a, l - sl / 2 + m / 2], [a, l + sl / 2 - m / 2]); }
    for (let i = 1; i < nl - 1; i++) { const a = l - sl / 2 + m / 2 + i * (sl - m) / Math.max(1, nl - 1); pts.push([f - sf / 2 + m / 2, a], [f + sf / 2 - m / 2, a]); }
    pts.sort((p, q) => (p[0] + p[1]) - (q[0] + q[1]));
    return pts.map(([a, b]) => ['b', a, b, z, m, m, m * 1.1, c]);
  }
  // battlements round a drum
  function ring(f, l, z, rad, c, n, m) {
    n = n || 8; m = m || 1; const pts = [];
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; pts.push([f + Math.cos(a) * (rad - m / 2), l + Math.sin(a) * (rad - m / 2)]); }
    pts.sort((p, q) => (p[0] + p[1]) - (q[0] + q[1]));
    return pts.map(([a, b]) => ['b', a, b, z, m, m, m * 1.1, c]);
  }
  // a model from the unit art, moved and scaled
  const md = (name, f, l, z, k) => { const m = MD[name]; return m ? [['@s', f, l, z, k * (m.sc || 1), m.items]] : []; };
  const grp = (f, l, z, items) => ['@', f, l, z, items];
  const flag = (f, l, z, h, c) => [['l', f, l, z, f, l, z + h, '#3a3030', 0.6], ['Q', l, [f, z + h, f + 4, z + h - 1, f, z + h - 2.4], c]];
  const lamp = (c) => [['b', 0, 0, 0, 0.5, 0.5, 5, '#3a3a40'], ['*c', 0, 0, 5.4, 0.8, c || '#ffd86a']];
  const tree = (trunk, leaf, h) => [['C', 0, 0, 0, 0.5, h || 3, trunk], ['U', 0, 0, (h || 3) + 1.4, 2, leaf], ['U', 0.8, 0.6, (h || 3) + 2.4, 1.3, sh(leaf, 0.12)]];
  const crates = (c) => [['b', 0, 0, 0, 1.8, 1.8, 1.6, c], ['b', 1.2, 1.4, 0, 1.4, 1.4, 1.2, sh(c, -0.1)], ['b', 0.2, 0.2, 1.6, 1.3, 1.3, 1.1, sh(c, 0.08)]];
  const V = A.VCITY = {};

  // ============ the Marvel world ============
  const CONC = '#8c8e96', GLASS = '#5aa8d0', BROWN = '#8a4a36';
  V.v_avengers = { opt: { neon: 1 },
    // New York: brownstones, office blocks and glass towers with water tanks on the roofs
    house(r, lvl) {
      const k = r();
      if (k < 0.34) { const h = 5.5 + r() * 2.5, c = pick(r, [BROWN, '#7a3a2a', '#a05a40', '#6a4a3a']);
        return [...tower(r, 0, 0, 0, 7, 6, h, c, { rows: 2, p: 0.5 }), ['b', 0, 0, h, 7.6, 6.6, 0.8, sh(c, -0.25)], ['b', 4.1, 0, 0, 1.2, 2.2, 0.9, '#9a9a9a'], ['F', 3.53, -0.8, 0.8, 0.9, 2.8, '#3a2a1a']]; }
      const h = 9 + lvl * 1.4 + r() * 5, c = pick(r, [CONC, '#a8a49a', '#6a7280', GLASS, '#c8c0b0']), w = 5 + r() * 1.5, out = tower(r, 0, 0, 0, w, w, h, c, { rh: 1.8, p: c === GLASS ? 0.2 : 0.45, lit: '#ffe8a0', dk: c === GLASS ? '#3a78a0' : '#2a3040' });
      if (r() < 0.5) out.push(['b', -1, -1, h, 0.4, 0.4, 1.4, '#3a3030'], ['b', 1, 1, h, 0.4, 0.4, 1.4, '#3a3030'], ['C', 0, 0, h + 1.4, 1.3, 2, '#8a5a3a'], ['K', 0, 0, h + 3.4, 1.4, 0.8, '#6a4a2a']);
      else if (r() < 0.6) out.push(['b', 0, 0, h, w * 0.6, w * 0.6, 2, sh(c, -0.1)], ['l', 0, 0, h + 2, 0, 0, h + 6, '#3a3a3a', 0.4], ['*c', 0, 0, h + 6.2, 0.4, '#ff3a3a']);
      return out;
    },
    // Avengers Tower: a glass tower with the A on its face, then a landing deck, then the arc-lit crown
    lm(tier, r) {
      const h = 16 + tier * 6, out = [['b', 0, 0, 0, 12, 10, 3, '#9aa0a8'], ['F', 6.03, -2, 2, 0, 2.4, '#2a3a4a']];
      out.push(...tower(r, -0.5, -0.5, 3, 7, 7, h * 0.55, '#7a98b0', { rh: 1.6, p: 0.25, lit: '#e8f4ff', dk: '#3a6a8a' }));
      const z2 = 3 + h * 0.55;
      out.push(...tower(r, -0.8, -0.8, z2, 5.6, 5.6, h * 0.35, '#8aa8c0', { rh: 1.6, p: 0.25, lit: '#e8f4ff', dk: '#3a6a8a' }));
      const z3 = z2 + h * 0.35;
      if (tier >= 2) out.push(['b', 3.2, -0.8, z3 - 3.4, 6, 4.4, 0.8, '#b8c0c8'], ['*c', 5.8, -0.8, z3 - 2.5, 0.4, '#3cf2ff']);
      out.push(['b', -0.8, -0.8, z3, 4, 4, 2, '#c8d0d8'], ['b', -0.8, -0.8, z3 + 2, 2.4, 2.4, 1.6 + tier, '#a8b0b8']);
      if (tier >= 1) { const z = z2 + h * 0.18, f = 2.03; out.push(['*l', f, -1.4, z, f, 0, z + 3.4, '#e8f4ff', 0.7], ['*l', f, 0, z + 3.4, f, 1.4, z, '#e8f4ff', 0.7], ['*l', f, -0.7, z + 1.4, f, 0.7, z + 1.4, '#e8f4ff', 0.6]); }
      if (tier >= 3) out.push(['l', -0.8, -0.8, z3 + 3.6 + tier, -0.8, -0.8, z3 + 9 + tier, '#c8d0d8', 0.6], ['*c', -0.8, -0.8, z3 + 2.6, 1, '#3cf2ff']);
      if (tier >= 4) out.push(...tower(r, -6, 5, 0, 5, 5, 12, '#c8c0b0', { rh: 1.8, p: 0.5 }));
      return out;
    },
    props: ['taxi', 'taxi', 'hotdog', 'lamp', 'hydrant', 'tree'],
    prop: {
      taxi: () => [['b', 0, 0, 0.5, 4.4, 2.2, 1.4, '#f2c230'], ['b', -0.3, 0, 1.9, 2.4, 2, 1, '#e8b820'], ['S', 1.13, -1.2, 0.6, 2, 2.7, '#4a6a8a'], ['b', -0.3, 0, 2.9, 1, 0.7, 0.4, '#f4f0e0'], ['C', 1.4, 1.1, 0, 0.6, 0.6, '#1e1f24'], ['C', -1.4, 1.1, 0, 0.6, 0.6, '#1e1f24']],
      hotdog: () => [['b', 0, 0, 0.8, 2.6, 1.6, 1.6, '#e8e8e8'], ['S', 0.83, -1.2, 1.2, 1, 2, '#c03a2a'], ['l', 0, 0, 2.4, 0, 0, 4.4, '#7a7a7a', 0.3], ['K', 0, 0, 4.2, 2.2, 1, '#2a6ac0'], ['C', 0.9, 0.9, 0, 0.5, 0.8, '#3a3a3a']],
      lamp: () => lamp('#ffe08a'),
      hydrant: () => [['C', 0, 0, 0, 0.6, 1.6, '#c82a2a'], ['H', 0, 0, 1.6, 0.6, '#c82a2a'], ['b', 0, 0, 0.9, 1.6, 0.4, 0.4, '#a02020']],
      tree: () => tree('#6a4a2a', '#4a8a3a', 2.4),
    },
    // the Sanctum Sanctorum with its round window, and a billboard on scaffolding
    feat: [r => [...tower(r, 0, 0, 0, 7, 7, 8, '#7a4a3a', { rows: 2, p: 0.6 }), ['b', 0, 0, 8, 7.6, 7.6, 0.8, '#5a3a2a'], ['*o', 3.55, 0, 6.4, 1.4, 1.4, '#e8c06a'], ['l', 3.56, -1.4, 6.4, 3.56, 1.4, 6.4, '#5a3a2a', 0.3], ['l', 3.56, 0, 5, 3.56, 0, 7.8, '#5a3a2a', 0.3]],
      r => [...tower(r, 0, 0, 0, 6, 6, 9, CONC, { p: 0.5 }), ['b', 0, 0, 9, 0.5, 0.5, 2, '#3a3a3a'], ['b', 1, 0, 11, 1, 8, 4, '#f4f0e0'], ['F', 1.53, -3.6, 0, 11.4, 14.6, '#c02a2a'], ['F', 1.54, 0.4, 3.4, 12, 14, '#f2c230']]],
  };
  V.v_thanosrealm = { opt: { void: 1 },
    // the ruins of Titan: broken domes, toppled colonnades and Chitauri pods
    house(r) {
      const k = r(), st = pick(r, ['#7a6a80', '#6a5a70', '#8a7a8a']);
      if (k < 0.4) return [['b', 0, 0, 0, 7, 7, 1, sh(st, -0.15)], ['H', 0, 0, 1, 3.4, st], ['b', 2.6, 1.6, 1, 1.6, 1.6, 2.4, sh(st, -0.1)], ['F', 3.4, -0.6, 0.6, 1, 2.6, '#1a1420'], ['b', -3, 3, 0, 1.4, 1.2, 0.8, st]];
      if (k < 0.7) return [['b', 0, 0, 0, 8, 6, 0.8, sh(st, -0.15)], ['b', -2.4, -1.8, 0.8, 1.4, 1.4, 6, st], ['b', 2.4, -1.8, 0.8, 1.4, 1.4, 4.4, st], ['b', -2.4, 1.8, 0.8, 1.4, 1.4, 6, st], ['b', -0.6, 0, 6.8, 5, 5.4, 1, sh(st, 0.08)], ['b', 3.4, 2.4, 0, 1.4, 2.6, 1.2, st]];
      return [['b', 0, 0, 0, 6, 5, 3, '#3a3448'], ['y', 0, 0, 3, 6, 5, 2.4, '#4a4458'], ['*F', 3.03, -1.6, 1.6, 1.2, 1.8, '#ff9a3a'], ['b', -1.4, 2.6, 0, 1, 1, 4.4, '#5a5068'], ['*c', -1.4, 2.6, 4.8, 0.5, '#c86aff']];
    },
    // the Sanctuary: a throne on a stepped dais, raised on a floating rock, beside the golden Gauntlet
    lm(tier) {
      const out = [], up = tier >= 2 ? 4 : 0, st = '#6a5a7a';
      if (tier >= 2) out.push(['y', 0, 0, up, 12, 10, -6, '#4a3e58'], ['*T', 0, 0, 0.1, 6, 5, '#8a4aff']);
      for (let i = 0; i < 3; i++) out.push(['b', 0, 0, up + i * 1.2, 12 - i * 3, 10 - i * 2.4, 1.2, sh(st, i * 0.05)]);
      const z = up + 3.6;
      out.push(['b', -1.6, 0, z, 3.6, 4.4, 2.6 + tier * 0.4, '#3a3048'], ['b', -3, 0, z, 1.2, 5, 9 + tier * 1.2, '#4a3e5a'], ['y', -3, 0, z + 9 + tier * 1.2, 1.2, 5, 2, '#f2c230'],
        ['b', -1.6, 2.4, z, 3.6, 0.8, 4, '#4a3e5a'], ['b', -1.6, -2.4, z, 3.6, 0.8, 4, '#4a3e5a']);
      if (tier >= 1) out.push(['b', 5, 4, 0, 1.6, 1.6, 7, st], ['*c', 5, 4, 7.6, 0.7, '#c86aff'], ['b', 5, -4, 0, 1.6, 1.6, 7, st], ['*c', 5, -4, 7.6, 0.7, '#c86aff']);
      if (tier >= 3) { // the Infinity Gauntlet, raised as a monument
        const g = '#e0b030', f0 = 7, l0 = -6;
        out.push(['b', f0, l0, 0, 3, 3, 2, '#5a5068'], ['b', f0, l0, 2, 2.4, 2.6, 5, g], ['b', f0, l0, 7, 3, 3.4, 3.4, g]);
        for (let i = 0; i < 4; i++) out.push(['b', f0, l0 - 1.2 + i * 0.8, 10.4, 0.8, 0.7, 2.6 - Math.abs(i - 1.5) * 0.4, sh(g, -0.05)]);
        out.push(['b', f0 + 0.6, l0 + 2, 8.4, 0.8, 1.2, 2.4, g]);
        const gems = ['#3a6aff', '#ff3a3a', '#f2e040', '#4aff6a', '#c86aff', '#ff9a2a'];
        gems.forEach((c, i) => out.push(['*c', f0 + 1.53, l0 - 1.4 + (i % 5) * 0.7, i === 5 ? 8.6 : 10, i === 5 ? 0.5 : 0.28, c]));
      }
      if (tier >= 4) out.push(['*o', -6, -6, 18, 5, 5, '#5a2a8a'], ['*o', -6, -6, 18, 3.4, 3.4, '#c86aff'], ['c', -6, -6, 18, 1.4, '#1a0a2a']);
      return out;
    },
    props: ['gem', 'pillar', 'pillar', 'crates', 'gem'],
    prop: {
      gem: () => [['b', 0, 0, 0, 2, 2, 0.8, '#4a3e58'], ['*y', 0, 0, 0.8, 1.2, 1.2, 3.4, '#a86aff']],
      pillar: r => [['b', 0, 0, 0, 1.6, 1.6, 2 + r() * 4, '#7a6a80'], ['b', 1.6, 0.6, 0, 2.6, 1.2, 1, '#6a5a70']],
      crates: () => crates('#4a4458'),
    },
    feat: [() => [['b', 0, 0, 0, 9, 8, 1, '#4a3e58'], ['C', 0, 0, 1, 3, 5, '#3a3448'], ['*C', 0, 0, 6, 2.2, 0.6, '#c86aff'], ['H', 0, 0, 6.6, 2.4, '#5a5068']]],
  };
  const GOLDA = '#e0b030', WHITEA = '#ece6d4';
  V.v_asgard = { opt: { white: 1, gold: 1 },
    // golden-roofed halls and round towers with spires
    house(r) {
      if (r() < 0.5) { const h = 5 + r() * 2;
        return [['b', 0, 0, 0, 8, 6, h, WHITEA], ...wins(r, 0, 0, 0, 8, 6, h, { rows: 1, lit: '#ffe8a0', p: 0.6 }), ['G', 0, 0, h, 8, 6, 4, GOLDA, WHITEA], ['y', 3.6, 0, h + 3.4, 1, 1, 3.4, GOLDA]]; }
      const h = 7 + r() * 4;
      return [['C', 0, 0, 0, 2.6, h, WHITEA], ['*F', 2.0, -0.4, 0.4, h * 0.5, h * 0.7, '#ffe8a0'], ['C', 0, 0, h, 2.9, 0.6, GOLDA], ['K', 0, 0, h + 0.6, 2.8, 5 + r() * 2, GOLDA]];
    },
    // the palace of Odin: golden spires like organ pipes, then the Bifröst dome and the rainbow bridge
    lm(tier) {
      const out = [['b', 0, 0, 0, 14, 11, 2, '#d8d0bc']];
      const n = 3 + tier, H = 12 + tier * 4.5;
      const sp = []; for (let i = 0; i < n; i++) { const a = (i / (n - 1) - 0.5) * 2; sp.push([-1.5 - Math.abs(a) * 1.5, a * 4.4, H * (1 - Math.abs(a) * 0.45)]); }
      sp.sort((p, q) => (p[0] + p[1]) - (q[0] + q[1]));
      out.push(['b', -1, 0, 2, 7, 10, 6, WHITEA], ['F', 2.53, -1.2, 1.2, 2, 5.6, '#3a2a1a']);
      for (const [f, l, h] of sp) out.push(['b', f, l, 2, 1.8, 1.8, h, sh(GOLDA, -0.05)], ['y', f, l, 2 + h, 1.8, 1.8, 3, GOLDA]);
      if (tier >= 2) out.push(['C', 5, 3.6, 0, 2.6, 2.4, WHITEA], ['H', 5, 3.6, 2.4, 2.6, GOLDA]);
      if (tier >= 4) { const cs = ['#ff4a4a', '#ffa03a', '#f2e040', '#4ad86a', '#3a8aff', '#a86aff']; cs.forEach((c, i) => out.push(['*l', 5.4, 3.6 + i * 0.35 - 1, 3.2, 20, 10 + i * 0.35, 8, c, 0.7])); }
      return out;
    },
    props: ['statue', 'brazier', 'tree', 'brazier'],
    prop: {
      statue: () => [['b', 0, 0, 0, 2.6, 2.6, 1.6, '#c8c0a8'], ['b', 0, 0, 1.6, 1.4, 1.6, 4, GOLDA], ['b', 0, 0, 5.6, 1.1, 1.1, 1.2, GOLDA], ['y', 0, 0, 6.8, 1.6, 1.6, 0.8, GOLDA], ['l', 0.6, -1.2, 1.6, 0.6, -1.2, 8, '#d8d0bc', 0.4]],
      brazier: () => [['C', 0, 0, 0, 0.5, 3, '#a8a090'], ['C', 0, 0, 3, 1.1, 0.6, GOLDA], ['*K', 0, 0, 3.6, 0.8, 1.6, '#ff9a3a']],
      tree: () => tree('#8a6a4a', '#e8c048', 3),
    },
    feat: [() => [['C', 0, 0, 0, 3.4, 2.6, WHITEA], ['H', 0, 0, 2.6, 3.4, GOLDA], ['b', 3.4, 0, 0, 4, 1.6, 1, '#d8d0bc'], ['*c', 0, 0, 6.4, 0.7, '#e8f4ff']]],
  };
  V.v_guardians = { opt: { scrap: 1 },
    // Knowhere: stacked shipping containers, mining pods and neon signs
    house(r) {
      const k = r(), cs = ['#9a5a3a', '#3a7a7a', '#7a6a5a', '#8a3a3a', '#5a6a3a'];
      if (k < 0.55) { const out = [], n = 1 + (r() * 2.4 | 0); let z = 0;
        for (let i = 0; i < n; i++) { const c = pick(r, cs), a = (r() - 0.5) * 1.6; out.push(['b', a, 0, z, 7.4, 3.6, 3, c]); for (let j = -3; j <= 3; j += 1.5) out.push(['S', 1.83, a + j - 0.2, a + j + 0.2, z + 0.2, z + 2.8, sh(c, -0.18)]); out.push(['F', a + 3.73, -1.4, 1.4, z + 0.2, z + 2.8, sh(c, -0.12)]); z += 3; }
        out.push(['*F', 3.8, -1, 1, z - 2.4, z - 1.2, pick(r, ['#ff4ad8', '#3cf2ff', '#f2e040'])]);
        return out; }
      return [['C', 0, 0, 0, 2.8, 4, '#8a7a6a'], ['H', 0, 0, 4, 2.8, '#7a6a5a'], ['*o', 2.3, 1, 2.4, 0.8, 0.8, '#ffb84a'], ['b', -1, -2.6, 0, 1, 1, 6, '#5a4a3a'], ['*c', -1, -2.6, 6.4, 0.5, '#ff4ad8']];
    },
    // the Boot of Jemiah bar, the Collector's museum, the Milano on its pad, and the Celestial's head over it all
    lm(tier, r) {
      const out = [];
      if (tier >= 4) { // the severed head of a Celestial, mined hollow: brow, eye sockets lit by the mines, nose and jaw
        const hc = '#8a7a6a', f = -2;
        out.push(['b', -8, -6, 0, 12, 12, 8, sh(hc, -0.1)], ['b', -8.5, -6, 8, 11, 12.6, 14, hc], ['b', -9, -6, 22, 10, 11, 3, sh(hc, 0.06)],
          ['F', f - 0.47, -10.5, -7.5, 14, 18, '#2a2020'], ['F', f - 0.47, -4.5, -1.5, 14, 18, '#2a2020'], ['*c', f - 0.46, -9, 16, 0.5, '#ffb84a'], ['*c', f - 0.46, -3, 15.4, 0.5, '#ffb84a'],
          ['b', -3, -6, 9.5, 1.6, 2.6, 4, sh(hc, 0.04)], ['b', -2.8, -6, 2, 1.8, 9, 3.4, sh(hc, -0.06)], ['F', -1.87, -4, 4, 3, 4.4, '#2a2020'], ['*c', -1.86, -1.6, 3.6, 0.4, '#ff4ad8']);
      }
      const w = 10 + tier * 1.4, h = 5 + tier * 1.6;
      out.push(['b', 0, 0, 0, w, 8, h, '#6a5a4a']);
      for (let j = -w / 2 + 1; j < w / 2; j += 1.6) out.push(['S', 4.03, j - 0.25, j + 0.25, 0.3, h - 0.3, '#5a4a3a']);
      out.push(['F', w / 2 + 0.03, -2.4, 2.4, 0, 3, tier >= 1 ? '#a8d8e8' : '#2a2020'], ['*F', w / 2 + 0.05, -3, 3, h - 2.4, h - 0.6, tier >= 1 ? '#ff4ad8' : '#f2e040']);
      if (tier >= 1) out.push(['b', 0, 0, h, w * 0.6, 6, 3, '#7a6a5a'], ['*c', 2, 2, h + 3.6, 0.6, '#3cf2ff']);
      if (tier >= 2) out.push(['b', 6, 6, 0, 8, 7, 0.8, '#5a5a62'], ...md('milano', 6, 6, 1, 0.7));
      return out;
    },
    props: ['neon', 'crates', 'groot', 'crates', 'neon'],
    prop: {
      neon: r => [['b', 0, 0, 0, 0.5, 0.5, 5, '#4a4040'], ['*b', 0, 0, 3.4, 0.4, 3, 1.8, pick(r, ['#ff4ad8', '#3cf2ff', '#f2e040'])]],
      crates: () => crates('#7a5a3a'),
      groot: () => [['C', 0, 0, 0, 1.4, 1.4, '#a85a3a'], ['C', 0, 0, 1.4, 0.4, 2, '#6a4a2a'], ['U', 0, 0, 3.6, 1.2, '#5a9a3a'], ['l', 0, 0, 2.6, 0.6, -1, 3.6, '#6a4a2a', 0.4]],
    },
    feat: [r => [['b', 0, 0, 0, 8, 7, 4, '#5a5a62'], ['C', -1, -1, 4, 2, 6, '#7a7a82'], ['*b', 3, 2, 4, 1, 1, 1, '#ff9a3a'], ['l', -1, -1, 10, 4, 3, 13, '#5a5a62', 0.6], ...wins(r, 0, 0, 0, 8, 7, 4, { rows: 1, lit: '#3cf2ff' })]],
  };
  V.v_latveria = { opt: { dark: 1, spike: 1 },
    // Doomstadt: half-timbered houses with steep slate roofs, and tower houses with green spires
    house(r) {
      if (r() < 0.6) { const h = 4.6 + r() * 2, w = 7, d = 5.6, out = [['b', 0, 0, 0, w, d, h, '#e4d8bc']];
        for (const j of [-2.6, 0, 2.6]) out.push(['S', d / 2 + 0.03, j - 0.25, j + 0.25, 0, h, '#4a3a2a']);
        out.push(['S', d / 2 + 0.04, -w / 2, w / 2, h * 0.5 - 0.2, h * 0.5 + 0.2, '#4a3a2a'], ['F', w / 2 + 0.03, -0.7, 0.7, 0, 2.6, '#3a2a1a'], ...wins(r, 0, 0, h * 0.55, w, d, h * 0.45, { rows: 1, base: 0.2, top: 0.4, p: 0.5 }));
        out.push(['G', 0, 0, h, w, d, 4.6, '#3a4a42', '#e4d8bc']);
        return out; }
      const h = 9 + r() * 3;
      return [...tower(r, 0, 0, 0, 4.4, 4.4, h, '#8a8a84', { p: 0.4, rh: 2.6 }), ['y', 0, 0, h, 4.8, 4.8, 6, '#2a5a3a']];
    },
    // Castle Doom: a grey keep with green-spired towers, and Doom's mask on its face
    lm(tier) {
      const st = '#7a7a76', g = '#2a5a3a', w = 12 + tier, d = 10 + tier * 0.6, h = 7 + tier * 1.8, out = [];
      const tw = (f, l, hh) => [['b', f, l, 0, 3.6, 3.6, hh, sh(st, -0.04)], ['y', f, l, hh, 4.2, 4.2, 4 + tier * 0.6, g]];
      out.push(...tw(-w / 2, -d / 2, h + 4));
      out.push(['b', 0, 0, 0, w, d, h, st], ...merlons(0, 0, h, w, d, st, 1));
      out.push(...tw(-w / 2, d / 2, h + 4), ...tw(w / 2, -d / 2, h + 4));
      if (tier >= 2) out.push(['b', -1, -1, h, 5, 5, 7 + tier * 2, sh(st, 0.04)], ['y', -1, -1, h + 7 + tier * 2, 5.6, 5.6, 6, g], ['*F', 1.53, -0.5, 0.5, h + 4, h + 5.6, '#4aff6a']);
      out.push(['F', w / 2 + 0.03, -1.6, 1.6, 0, 3.6, '#1a1a1a']);
      if (tier >= 3) { const f = w / 2 + 0.04, z = h - 5; out.push(['F', f, -2, 2, z, z + 4, '#b8bcc0'], ['F', f + 0.01, -1.4, -0.4, z + 2.4, z + 2.9, '#1a1a1a'], ['F', f + 0.01, 0.4, 1.4, z + 2.4, z + 2.9, '#1a1a1a'], ['F', f + 0.01, -0.3, 0.3, z + 0.6, z + 2.2, '#2a2a2a']); }
      out.push(...tw(w / 2, d / 2, h + 4));
      if (tier >= 1) out.push(...flag(w / 2, d / 2, h + 8 + tier * 0.6, 4, g));
      return out;
    },
    props: ['doombot', 'lamp', 'statue', 'doombot'],
    prop: {
      doombot: () => [['b', 0, 0, 0, 1, 1.6, 2.4, '#8a8e94'], ['b', 0, 0, 2.4, 1.4, 2.2, 2, '#a8acb2'], ['b', -0.6, 0, 1.6, 0.4, 2.4, 2.8, '#2a5a3a'], ['b', 0, 0, 4.4, 1.2, 1.2, 1.2, '#b8bcc0'], ['*F', 0.63, -0.4, 0.4, 4.9, 5.1, '#4aff6a']],
      lamp: () => lamp('#c8ff9a'),
      statue: () => [['b', 0, 0, 0, 2.6, 2.6, 1.6, '#6a6a66'], ['b', 0, 0, 1.6, 1.4, 1.8, 3.8, '#5a6a5a'], ['b', -0.5, 0, 1.6, 0.4, 2.4, 4, '#2a5a3a'], ['b', 0, 0, 5.4, 1.1, 1.1, 1.1, '#9a9a9a']],
    },
    feat: [r => [...tower(r, 0, 0, 0, 7, 6, 6, '#6a6a68', { rows: 2, lit: '#9aff9a' }), ['b', 0, 0, 6, 4, 4, 4, '#5a5a58'], ['C', 0, 0, 10, 0.6, 2, '#8a8a8a'], ['*U', 0, 0, 12.6, 1, '#6aff9a']]],
  };

  // ============ the Star Wars galaxy ============
  const IMPG = '#8a8e96', IMPD = '#3a3e46';
  V.v_empire = { opt: { dark: 1, chimney: 1 },
    // grey Imperial barracks with red slits, comm towers and hangars
    house(r) {
      const k = r();
      if (k < 0.45) { const h = 3.6 + r() * 1.6; return [['b', 0, 0, 0, 8, 6, h, IMPG], ['b', 0, 0, h, 7, 5, 1, IMPD], ['F', 4.03, -2.4, 2.4, h * 0.5, h * 0.5 + 0.5, '#ff3a3a'], ['S', 3.03, -3, 3, h * 0.5, h * 0.5 + 0.5, '#ff3a3a'], ['F', 4.04, -0.8, 0.8, 0, 2.4, '#1e1f24']]; }
      if (k < 0.75) { const h = 8 + r() * 4; return [['b', 0, 0, 0, 4, 4, 2, IMPD], ['b', 0, 0, 2, 2.4, 2.4, h, IMPG], ['*F', 1.23, -0.6, 0.6, h - 1, h, '#ff3a3a'], ['o', 0.8, 1, h + 2.6, 1.6, 1.6, '#c8ccd0'], ['l', 0, 0, h + 2, 0, 0, h + 5, '#3a3a3a', 0.4]]; }
      return [['b', 0, 0, 0, 8, 7, 5, IMPG], ['F', 4.03, -2.6, 2.6, 0, 4, IMPD], ['b', 0, 0, 5, 8.4, 7.4, 0.6, IMPD], ['*c', 4.03, -2.6, 4.4, 0.3, '#ff3a3a'], ['*c', 4.03, 2.6, 4.4, 0.3, '#ff3a3a']];
    },
    // an outpost bunker, then the tiered Imperial garrison with a TIE on its pad, and the Death Star overhead
    lm(tier, r) {
      const out = [], n = 2 + Math.min(3, tier);
      if (tier >= 4) out.push(...md('deathstar', -7, -7, 26, 0.75));
      for (let i = 0; i < n; i++) { const w = 14 - i * 3, h = 3.2 + (i === n - 1 ? 2 : 0), z = i * 3.2; out.push(['b', -i * 0.4, -i * 0.4, z, w, w * 0.85, h, i % 2 ? IMPD : IMPG], ['F', -i * 0.4 + w / 2 + 0.03, -w * 0.35, w * 0.35, z + 1.2, z + 1.8, '#ff3a3a']); }
      const top = n * 3.2 + 2;
      out.push(['b', -1.6, -1.6, top, 2, 2, 3 + tier * 1.4, IMPD], ['*c', -1.6, -1.6, top + 3.4 + tier * 1.4, 0.5, '#ff3a3a']);
      if (tier >= 2) out.push(['b', 7, 4, 0, 6, 6, 0.6, '#5a5e66'], ['T', 7, 4, 0.62, 2.4, 2.4, '#ffe04a'], ...md('tie', 7, 4, 1, 0.5));
      if (tier >= 1) out.push(['F', 7.03, -1.6, 1.6, 0, 2.6, '#1e1f24']);
      return out;
    },
    props: ['crates', 'lamp', 'probe', 'shield', 'crates'],
    prop: {
      crates: () => crates('#5a5e66'),
      lamp: () => lamp('#ff5a4a'),
      probe: () => md('probe', 0, 0, 2, 0.5),
      shield: () => [['b', 0, 0, 0, 2.4, 2.4, 2, IMPD], ['C', 0, 0, 2, 0.5, 3, IMPG], ['*U', 0, 0, 5.4, 1.2, '#9ad8ff']],
    },
    feat: [r => [['b', 0, 0, 0, 9, 7, 3.4, IMPG], ['b', -1, 0, 3.4, 5, 5, 3, IMPD], ['C', -1, 0, 6.4, 1.4, 3, IMPG], ['o', 0.6, 1, 11, 2.6, 2.6, '#c8ccd0'], ...wins(r, 0, 0, 0, 9, 7, 3.4, { rows: 1, lit: '#ff5a4a', p: 0.6 })]],
  };
  const MASS = '#8a8a6a', MOSS = '#5a8a4a';
  V.v_rebels = { opt: { gold: 1 },
    // the jungle base: camouflage tents, Quonset hangars and supply bunkers
    house(r) {
      const k = r();
      if (k < 0.4) return [['b', 0, 0, 0, 6, 5, 0.4, '#6a5a3a'], ['y', 0, 0, 0.4, 6, 5, 4 + r(), pick(r, ['#6a7a4a', '#7a6a4a', '#5a6a4a'])], ['F', 3.03, -0.7, 0.7, 0.4, 2.2, '#2a2418']];
      if (k < 0.75) return [['b', 0, 0, 0, 8, 5, 2.6, '#8a8a7a'], ['b', 0, 0, 2.6, 8, 3.8, 1, '#9a9a8a'], ['b', 0, 0, 3.6, 8, 2, 0.6, '#a8a898'], ['F', 4.03, -1.4, 1.4, 0, 2.2, '#2a2a24'], ['*c', 4.03, -2, 2.8, 0.3, '#ffb84a']];
      return [['b', 0, 0, 0, 6, 6, 3, MASS], ['b', 0, 0, 3, 5, 5, 0.6, MOSS], ['F', 3.03, -1, 1, 0, 2, '#2a2418'], ['l', -2, -2, 3.6, -2, -2, 9, '#5a5a5a', 0.4], ['*c', -2, -2, 9.2, 0.4, '#ff3a3a']];
    },
    // the Massassi temple: a stepped stone pyramid with the hangar at its foot and an X-wing ready
    lm(tier) {
      const n = 2 + tier, out = [];
      for (let i = 0; i < n; i++) { const w = 15 - i * 2.4, z = i * 2.8; out.push(['b', -i * 0.5, -i * 0.5, z, w, w, 2.8, sh(MASS, i * 0.03)], ['S', -i * 0.5 + w / 2 + 0.03, -w / 2 - i * 0.5, -w / 2 - i * 0.5 + w * 0.3, z + 2, z + 2.8, MOSS]); }
      out.push(['F', 7.53, -3, 3, 0, 2.6, '#1a1a14'], ['*F', 7.54, -3, 3, 0, 0.3, '#ffb84a']);
      const top = n * 2.8;
      out.push(['b', -n * 0.5, -n * 0.5, top, 4, 4, 3, sh(MASS, 0.1)], ['F', -n * 0.5 + 2.03, -0.6, 0.6, top, top + 2, '#2a2418']);
      if (tier >= 1) out.push(['l', -n * 0.5, -n * 0.5, top + 3, -n * 0.5, -n * 0.5, top + 8, '#5a5a5a', 0.4], ['*c', -n * 0.5, -n * 0.5, top + 8.2, 0.4, '#ff3a3a']);
      if (tier >= 2) out.push(['T', 9, 5, 0.1, 4, 4, '#6a6a5a'], ...md('xwing', 9, 5, 1, 0.5));
      if (tier >= 4) out.push(...flag(-n * 0.5 + 2, -n * 0.5 + 2, top + 3, 5, '#d02a2a'));
      return out;
    },
    props: ['crates', 'droid', 'antenna', 'tree'],
    prop: {
      crates: () => crates('#8a7a5a'),
      droid: () => [['C', 0, 0, 0.4, 0.8, 1.8, '#e8eaec'], ['H', 0, 0, 2.2, 0.8, '#b8c0c8'], ['F', 0.7, -0.3, 0.3, 1, 1.8, '#3a5aa8'], ['b', 0, 1, 0, 0.4, 0.4, 2, '#e8eaec'], ['b', 0, -1, 0, 0.4, 0.4, 2, '#e8eaec']],
      antenna: () => [['b', 0, 0, 0, 1.6, 1.6, 1, '#5a5a5a'], ['l', 0, 0, 1, 0, 0, 7, '#7a7a7a', 0.4], ['o', 0.4, 0, 6, 1.4, 1.4, '#b8b8b0']],
      tree: () => tree('#6a5a3a', '#3a7a3a', 4),
    },
    feat: [() => [['b', 0, 0, 0, 9, 7, 0.6, '#6a6a5a'], ...md('ywing', 0, 0, 1, 0.5), ['b', -3, -3, 0, 2, 2, 2, '#8a7a5a']]],
  };
  const SAND = '#dccaa0', ADOBE = '#e8dcbc';
  V.v_hutts = { opt: { mud: 1 },
    // Mos Eisley: domed adobe homes, moisture vaporators and round-doored huts
    house(r) {
      const k = r(), c = pick(r, [ADOBE, '#d8c8a0', '#e0d0b0']);
      if (k < 0.5) { const h = 2.6 + r() * 1.4; return [['b', 0, 0, 0, 6.4, 6.4, h, c], ['H', 0, 0, h, 3.2, sh(c, 0.05)], ['o', 3.23, 0, 1.2, 0.9, 1.2, '#4a3a2a'], ['b', -1, 3.6, 0, 2.2, 1.2, 1.4, sh(c, -0.05)]]; }
      if (k < 0.8) return [['C', 0, 0, 0, 3.2, 3, c], ['H', 0, 0, 3, 3.2, sh(c, 0.05)], ['o', 2.5, 1.6, 1.2, 0.8, 1.1, '#4a3a2a'], ['C', 2.6, -3, 0, 0.5, 5, '#a8a8a0'], ['C', 2.6, -3, 2.4, 0.8, 0.5, '#8a8a84'], ['C', 2.6, -3, 4, 0.8, 0.5, '#8a8a84']];
      return [['b', 0, 0, 0, 7, 5, 3.4, c], ['b', 1, 0, 3.4, 4, 4, 2, sh(c, -0.04)], ['H', 1, 0, 5.4, 1.8, sh(c, 0.06)], ['F', 3.53, -0.8, 0.8, 0, 2.2, '#4a3a2a'], ['S', 2.53, -2, 2, 2.4, 2.8, '#8a6a4a']];
    },
    // Jabba's palace: round towers of sand-coloured stone, and the sail barge moored outside
    lm(tier) {
      const c = '#c8b48a', out = [], h = 8 + tier * 2.4;
      if (tier >= 3) out.push(...md('sailbarge', -7, -6, 1, 0.55));
      out.push(['b', 0, 0, 0, 13, 9, h * 0.5, c], ['C', -4, -3, 0, 3.6, h, sh(c, 0.04)], ['C', -4, -3, h, 3.8, 0.8, sh(c, -0.1)], ['H', -4, -3, h + 0.8, 2.6, sh(c, 0.06)]);
      if (tier >= 1) out.push(['C', 3, -4, 0, 2.6, h * 0.8, c], ['C', 3, -4, h * 0.8, 2.8, 0.6, sh(c, -0.1)]);
      if (tier >= 2) out.push(['C', -5, 4, 0, 2.6, h * 0.75, c], ['H', -5, 4, h * 0.75, 2.2, sh(c, 0.05)]);
      out.push(['F', 6.53, -1.8, 1.8, 0, 3.4, '#3a2a1a'], ['F', 6.54, -1.8, 1.8, 3.4, 3.8, '#8a7a5a']);
      if (tier >= 4) out.push(['C', 4, 4, 0, 2.4, h * 0.9, c], ['H', 4, 4, h * 0.9, 2.2, sh(c, 0.06)], ...flag(4, 4, h * 0.9 + 2, 4, '#7a5a2a'));
      return out;
    },
    props: ['vaporator', 'speeder', 'vaporator', 'crates'],
    prop: {
      vaporator: () => [['C', 0, 0, 0, 0.6, 6, '#b8b8b0'], ['C', 0, 0, 2, 1, 0.5, '#8a8a84'], ['C', 0, 0, 4, 0.9, 0.5, '#8a8a84'], ['K', 0, 0, 6, 0.6, 1, '#9a9a94']],
      speeder: () => [['b', 0, 0, 1, 4, 2, 1, '#c8603a'], ['b', -0.6, 0, 2, 1.6, 1.6, 0.6, '#3a5a8a'], ['C', -2, 1, 1.2, 0.5, 0.6, '#8a8a8a'], ['C', -2, -1, 1.2, 0.5, 0.6, '#8a8a8a']],
      crates: () => crates('#a8906a'),
    },
    feat: [r => [['C', 0, 0, 0, 3.6, 3, SAND], ['H', 0, 0, 3, 3.6, ADOBE], ['*F', 3, -1, 1, 1, 2, '#3cf2ff'], ['b', 4, 0, 0, 2, 4, 2.2, '#c8b48a'], ['b', 3, 3, 0, 1.6, 1.6, 0.8, '#8a6a4a']]],
  };
  const BESK = '#a8b0b8', MDARK = '#3a4a5a';
  // a Mandalorian helmet's T-visor, painted on a wall
  const tvisor = (f, z, w) => [['F', f, -w / 2, w / 2, z + 1.2, z + 1.7, '#1a1e24'], ['F', f, -w * 0.12, w * 0.12, z, z + 1.7, '#1a1e24']];
  V.v_mandalore = { opt: { chimney: 1, stone: 1 },
    // Sundari: white blocks in tidy stacks with T-shaped windows, and armoured bunkers
    house(r) {
      if (r() < 0.55) { const out = [], c = pick(r, ['#e8e8e4', '#d8dcd8', '#c8ccd0']); let z = 0;
        for (let i = 0; i < 1 + (r() * 2 | 0); i++) { const w = 7 - i * 1.6; out.push(['b', i * -0.4, 0, z, w, w * 0.85, 3.2, c], ...tvisor(i * -0.4 + w / 2 + 0.03, z + 0.6, 2)); z += 3.2; }
        return out; }
      return [['b', 0, 0, 0, 7, 6, 3.6, MDARK], ['b', 0, 0, 3.6, 6, 5, 1, BESK], ...tvisor(3.53, 0.8, 2.6), ['b', -2, -2, 4.6, 1.2, 1.2, 2.4, '#5a6a7a']];
    },
    // the Armorer's forge, then the clan hall under the Mythosaur skull, then the spire of Sundari
    lm(tier, r) {
      const out = [], h = 6 + tier * 1.8;
      if (tier >= 3) out.push(...tower(r, -3, -3, 0, 6, 6, 16 + tier * 3, '#e0e0dc', { rh: 2.4, p: 0.3, lit: '#9ad8ff', dk: '#4a5a6a' }), ['y', -3, -3, 16 + tier * 3, 6, 6, 4, '#c8ccd0']);
      out.push(['b', 0, 0, 0, 12, 9, h, '#4a5260'], ['b', 0, 0, h, 12.6, 9.6, 1, BESK]);
      out.push(['*F', 6.03, -2, 2, 0, 2.6, '#ff8a2a'], ['F', 6.04, -2.4, 2.4, 2.6, 3, '#2a2a2a']);
      if (tier >= 1) { const z = h - 4, f = 6.04; out.push(['F', f, -1.6, 1.6, z + 1, z + 3.4, '#e8e4d8'], ['F', f + 0.01, -1, -0.3, z + 2, z + 2.6, '#2a2a2a'], ['F', f + 0.01, 0.3, 1, z + 2, z + 2.6, '#2a2a2a'], ['l', f, -1.6, z + 3.2, f, -3, z + 4.4, '#e8e4d8', 0.6], ['l', f, 1.6, z + 3.2, f, 3, z + 4.4, '#e8e4d8', 0.6]); }
      out.push(['C', -3, 3, h + 1, 1, 3, '#5a5a5a']);
      if (tier >= 2) out.push(...flag(5, 4, h + 1, 5, '#3a5a8a'));
      return out;
    },
    props: ['ingots', 'banner', 'lamp', 'ingots'],
    prop: {
      ingots: () => [['b', 0, 0, 0, 2.4, 1, 0.6, BESK], ['b', 0, 1.1, 0, 2.4, 1, 0.6, BESK], ['b', 0, 0.55, 0.6, 2.4, 1, 0.6, '#c8d0d8']],
      banner: () => flag(0, 0, 0, 6, '#3a5a8a'),
      lamp: () => lamp('#9ad8ff'),
    },
    feat: [() => [['b', 0, 0, 0, 8, 7, 0.6, '#5a5e66'], ...md('razorcrest', 0, 0, 1, 0.45)]],
  };

  A.VCITY_KIT = { pick, sh, wins, tower, merlons, ring, md, grp, flag, lamp, tree, crates }; // shared with cities2.js
  // every themed town keeps the walls, palette and specialisation buildings of the family it grew from
  A.VCITY_DONE = function () {
    for (const k in V) { const base = (SL.VERSE_CITY_BASE || {})[k], fe = A.CITY_FAMILY[base] || A.CITY_FAMILY.hut; A.CITY_FAMILY[k] = [fe[0], Object.assign({}, fe[1], V[k].opt)]; }
  };
})(globalThis.SL = globalThis.SL || {});
