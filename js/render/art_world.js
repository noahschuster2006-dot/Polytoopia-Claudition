/* Procedural low-poly terrain, resources, improvements, cities, fog and particles. */
(function (SL) {
  'use strict';
  const U = SL.U, A = SL.Art;
  const P = A.poly, C = A.circ, D = (c, a) => U.shade(c, a);
  const R = (ctx, x, y, w, h, f) => A.rect(ctx, x, y, w, h, f);
  A.TW = 64; A.TH = 32; A.DEPTH = 11;

  // diamond top at center (cx,cy)
  A.diamond = (cx, cy, hw, hh) => [cx, cy - hh, cx + hw, cy, cx, cy + hh, cx - hw, cy];

  A.drawLandBlock = function (ctx, cx, cy, s, col, seed) {
    const hw = A.TW / 2 * s, hh = A.TH / 2 * s, d = A.DEPTH * s;
    const v = ((seed % 7) - 3) * 0.012;
    const top = D(col, v), r = U.makeRng(seed % 7 + 1 + (col.charCodeAt(1) || 0) * 7);
    // earth sides with layered strata
    const L = [cx - hw, cy, cx, cy + hh, cx, cy + hh + d, cx - hw, cy + d], Rt = [cx + hw, cy, cx, cy + hh, cx, cy + hh + d, cx + hw, cy + d];
    P(ctx, L, D(col, -0.24)); P(ctx, Rt, D(col, -0.4));
    if (ctx.createLinearGradient) { // sides darken toward the base, like a lit toy block
      const gs = ctx.createLinearGradient(0, cy, 0, cy + hh + d); gs.addColorStop(0, 'rgba(255,255,255,0.08)'); gs.addColorStop(1, 'rgba(0,8,20,0.28)');
      P(ctx, L, gs); P(ctx, Rt, gs);
    }
    ctx.globalAlpha = 0.35; A.line(ctx, [cx, cy + hh, cx, cy + hh + d], D(col, 0.15), 0.8 * s); ctx.globalAlpha = 1;
    const soilL = D(D(col, -0.45), 0), dirt = '#6a4a30';
    ctx.globalAlpha = 0.35; P(ctx, [cx - hw, cy + d * 0.45, cx, cy + hh + d * 0.45, cx, cy + hh + d, cx - hw, cy + d], dirt); P(ctx, [cx + hw, cy + d * 0.45, cx, cy + hh + d * 0.45, cx, cy + hh + d, cx + hw, cy + d], soilL); ctx.globalAlpha = 1;
    ctx.globalAlpha = 0.25; A.line(ctx, [cx - hw, cy + d * 0.45, cx, cy + hh + d * 0.45, cx + hw, cy + d * 0.45], '#000', 0.6 * s); ctx.globalAlpha = 1;
    // grassy lip hanging over the edge
    ctx.globalAlpha = 0.9; for (let i = 0; i < 6; i++) { const k = (i + 0.5) / 6, side = i < 3 ? -1 : 1, kk = i < 3 ? k * 2 : (k - 0.5) * 2; const x = side < 0 ? cx - hw + kk * hw : cx + kk * hw, y = side < 0 ? cy + kk * hh : cy + hh - kk * hh; P(ctx, [x - 2.5 * s, y, x, y + (1.6 + r() * 1.6) * s, x + 2.5 * s, y], D(top, -0.12)); } ctx.globalAlpha = 1;
    // top: a soft light-to-shade gradient across the face
    P(ctx, A.diamond(cx, cy, hw, hh), top);
    if (ctx.createLinearGradient) { const gr = ctx.createLinearGradient(cx - hw * 0.4, cy - hh, cx + hw * 0.4, cy + hh); gr.addColorStop(0, 'rgba(255,255,240,0.10)'); gr.addColorStop(0.55, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(0,10,30,0.08)'); P(ctx, A.diamond(cx, cy, hw, hh), gr); }
    P(ctx, [cx, cy - hh, cx + hw, cy, cx, cy + hh], D(top, -0.035));
    // speckle: tufts, pebbles and darker patches, inside the diamond
    const inD = (x, y) => Math.abs(x - cx) / hw + Math.abs(y - cy) / hh < 0.82;
    for (let i = 0; i < 3; i++) { const x = cx + (r() - 0.5) * hw * 1.3, y = cy + (r() - 0.5) * hh * 1.3; if (inD(x, y)) { ctx.globalAlpha = 0.12; A.ell(ctx, x, y, (5 + r() * 6) * s, (2.5 + r() * 3) * s, D(top, r() < 0.5 ? -0.2 : 0.15)); } }
    ctx.globalAlpha = 1;
    for (let i = 0; i < 7; i++) {
      const x = cx + (r() - 0.5) * hw * 1.5, y = cy + (r() - 0.5) * hh * 1.5; if (!inD(x, y)) continue;
      const q = r();
      if (q < 0.55) { const c = D(top, -0.18 + r() * 0.08); A.line(ctx, [x - 1.2 * s, y, x - 1.6 * s, y - 2.2 * s], c, 0.7 * s); A.line(ctx, [x, y, x + 0.2 * s, y - 2.8 * s], c, 0.7 * s); A.line(ctx, [x + 1.2 * s, y, x + 1.8 * s, y - 2 * s], c, 0.7 * s); }
      else if (q < 0.8) { A.ell(ctx, x, y, 1.3 * s, 0.8 * s, D(top, -0.25)); A.ell(ctx, x - 0.3 * s, y - 0.3 * s, 0.8 * s, 0.45 * s, D(top, 0.2)); }
      else { ctx.globalAlpha = 0.85; C(ctx, x, y, 0.75 * s, ['#fff4d0', '#ffd8e8', '#f8f070', '#d0e0ff'][(r() * 4) | 0], 5); ctx.globalAlpha = 1; }
    }
    // bevel: a bright band on the back edges and a shaded band on the front ones make the top look rounded
    const bv = 2.2 * s;
    ctx.globalAlpha = 0.45; P(ctx, [cx - hw, cy, cx, cy - hh, cx + hw, cy, cx + hw - bv * 2, cy, cx, cy - hh + bv, cx - hw + bv * 2, cy], D(top, 0.3)); ctx.globalAlpha = 1;
    ctx.globalAlpha = 0.3; P(ctx, [cx - hw, cy, cx, cy + hh, cx + hw, cy, cx + hw - bv * 2, cy, cx, cy + hh - bv, cx - hw + bv * 2, cy], D(top, -0.25)); ctx.globalAlpha = 1;
    ctx.globalAlpha = 0.6; A.line(ctx, [cx - hw + 1, cy, cx, cy - hh + 0.5, cx + hw - 1, cy], D(top, 0.5), 1 * s); ctx.globalAlpha = 1;
    // crisp toy outline on the outer edges and a dark crease at the base
    ctx.globalAlpha = 0.35; A.line(ctx, [cx - hw, cy, cx - hw, cy + d, cx, cy + hh + d, cx + hw, cy + d, cx + hw, cy], '#0a1420', 1 * s); ctx.globalAlpha = 1;
    ctx.globalAlpha = 0.18; A.line(ctx, [cx - hw, cy, cx, cy + hh, cx + hw, cy], '#0a1420', 0.8 * s); ctx.globalAlpha = 1;
  };
  // the flat base of a water tile: a depth gradient, a faint lighter rim and glints
  A.drawWaterBase = function (ctx, cx, cy, s, deep) {
    const hw = A.TW / 2 * s, hh = A.TH / 2 * s, oy = A.DEPTH * s * 0.75, base = deep ? '#2b74b8' : '#4fb3e0';
    P(ctx, A.diamond(cx, cy + oy, hw + 0.4, hh + 0.4), base);
    if (ctx.createLinearGradient) { const gr = ctx.createLinearGradient(cx, cy + oy - hh, cx, cy + oy + hh); gr.addColorStop(0, deep ? 'rgba(90,170,230,0.18)' : 'rgba(170,240,255,0.22)'); gr.addColorStop(1, deep ? 'rgba(10,30,80,0.16)' : 'rgba(20,90,150,0.1)'); P(ctx, A.diamond(cx, cy + oy, hw + 0.4, hh + 0.4), gr); }
  };
  A.drawWater = function (ctx, cx, cy, s, deep, t, seed) {
    const hw = A.TW / 2 * s, hh = A.TH / 2 * s, oy = A.DEPTH * s * 0.75;
    P(ctx, A.diamond(cx, cy + oy, hw, hh), deep ? '#2b74b8' : '#4fb3e0');
    A.waterDetail(ctx, cx, cy, s, deep, t, seed, true);
  };
  // animated part of a water tile (the flat base can come from a cached sprite)
  A.waterDetail = function (ctx, cx, cy, s, deep, t, seed, fine) {
    const hw = A.TW / 2 * s, hh = A.TH / 2 * s, oy = A.DEPTH * s * 0.75;
    // slow light caustics: a lighter inner diamond that breathes
    if (fine) {
    const br = 0.5 + Math.sin(t * 0.9 + seed * 1.3) * 0.5;
    ctx.globalAlpha = deep ? 0.035 + br * 0.035 : 0.045 + br * 0.045; P(ctx, A.diamond(cx, cy + oy, hw * 0.62, hh * 0.62), '#ffffff'); ctx.globalAlpha = 1;
    }
    const ph = t * 1.2 + seed * 0.7;
    ctx.globalAlpha = 0.35;
    const sx = Math.sin(ph) * hw * 0.25;
    A.line(ctx, [cx - hw * 0.35 + sx, cy + oy - 2 * s, cx - hw * 0.1 + sx, cy + oy - 2 * s], '#e8f8ff', 1.2 * s);
    A.line(ctx, [cx + hw * 0.1 - sx, cy + oy + 5 * s, cx + hw * 0.35 - sx, cy + oy + 5 * s], '#e8f8ff', 1.2 * s);
    ctx.globalAlpha = 1;
  };

  // ---- trees ----
  A.drawTree = function (ctx, x, y, s, kind, col) {
    const dk = D(col, -0.25), trunk = '#7a5230';
    switch (kind) {
      case 'pine': case 'snowpine':
        R(ctx, x - 1 * s, y - 4 * s, 2 * s, 4 * s, trunk);
        for (let i = 0; i < 3; i++) { const w = (7 - i * 1.8) * s, yy = y - (4 + i * 5) * s; P(ctx, [x - w, yy, x, yy - 8 * s, x + w, yy], i % 2 ? dk : col); P(ctx, [x, yy - 8 * s, x + w, yy, x, yy], D(col, -0.15)); if (kind === 'snowpine') P(ctx, [x - w * 0.4, yy - 5 * s, x, yy - 8 * s, x + w * 0.4, yy - 5 * s], '#f4f8fa'); }
        break;
      case 'cypress': R(ctx, x - 1 * s, y - 3 * s, 2 * s, 3 * s, trunk); P(ctx, [x - 3.5 * s, y - 3 * s, x - 3 * s, y - 14 * s, x, y - 21 * s, x + 3 * s, y - 14 * s, x + 3.5 * s, y - 3 * s], col); P(ctx, [x, y - 21 * s, x + 3 * s, y - 14 * s, x + 3.5 * s, y - 3 * s, x, y - 3 * s], dk); break;
      case 'palm': A.line(ctx, [x, y, x + 2 * s, y - 9 * s, x + 1 * s, y - 16 * s], trunk, 1.8 * s); for (const a of [-2.6, -1.9, -1.2, -0.5, 0.2]) P(ctx, [x + 1 * s, y - 16 * s, x + 1 * s + Math.cos(a) * 9 * s, y - 16 * s + Math.sin(a) * 6 * s + 3 * s, x + 1 * s + Math.cos(a + 0.3) * 7 * s, y - 16 * s + Math.sin(a + 0.3) * 4 * s + 2 * s], a > -1 ? dk : col); break;
      case 'bamboo': for (const dx of [-3, 0, 3]) { R(ctx, x + dx * s - 0.8 * s, y - 18 * s - dx, 1.6 * s, 18 * s + dx, col); for (let k = 1; k < 4; k++) R(ctx, x + dx * s - 1 * s, y - k * 5 * s, 2 * s, 0.8 * s, dk); P(ctx, [x + dx * s, y - 14 * s, x + dx * s + 5 * s, y - 16 * s, x + dx * s + 1 * s, y - 13 * s], dk); } break;
      case 'dead': A.line(ctx, [x, y, x, y - 12 * s, x - 4 * s, y - 17 * s], col, 1.6 * s); A.line(ctx, [x, y - 9 * s, x + 4 * s, y - 14 * s], col, 1.3 * s); A.line(ctx, [x, y - 6 * s, x - 3 * s, y - 9 * s], col, 1 * s); break;
      case 'mushroom': R(ctx, x - 1.5 * s, y - 8 * s, 3 * s, 8 * s, '#f0e8d8'); P(ctx, [x - 7 * s, y - 7 * s, x - 5 * s, y - 12 * s, x, y - 14 * s, x + 5 * s, y - 12 * s, x + 7 * s, y - 7 * s], col); C(ctx, x - 2.5 * s, y - 10.5 * s, 1 * s, '#fff', 5); C(ctx, x + 3 * s, y - 9.5 * s, 0.8 * s, '#fff', 5); break;
      case 'crystal': for (const [dx, h] of [[-3, 10], [1, 16], [4, 8]]) { P(ctx, [x + (dx - 2) * s, y, x + dx * s, y - h * s, x + (dx + 2) * s, y], col); P(ctx, [x + dx * s, y - h * s, x + (dx + 2) * s, y, x + dx * s, y], dk); } break;
      case 'cactus': R(ctx, x - 1.6 * s, y - 13 * s, 3.2 * s, 13 * s, col); R(ctx, x - 5 * s, y - 9 * s, 2 * s, 5 * s, col); R(ctx, x - 5 * s, y - 5 * s, 4 * s, 1.6 * s, col); R(ctx, x + 3 * s, y - 11 * s, 2 * s, 5 * s, dk); R(ctx, x + 1 * s, y - 7 * s, 4 * s, 1.6 * s, dk); break;
      case 'acacia': A.line(ctx, [x, y, x, y - 8 * s, x - 3 * s, y - 12 * s], trunk, 1.4 * s); A.line(ctx, [x, y - 8 * s, x + 3 * s, y - 12 * s], trunk, 1.2 * s); P(ctx, [x - 9 * s, y - 12 * s, x - 5 * s, y - 15 * s, x + 6 * s, y - 15 * s, x + 9 * s, y - 12 * s], col); P(ctx, [x, y - 15 * s, x + 6 * s, y - 15 * s, x + 9 * s, y - 12 * s, x, y - 12 * s], dk); break;
      case 'willow': R(ctx, x - 1.2 * s, y - 8 * s, 2.4 * s, 8 * s, trunk); C(ctx, x, y - 12 * s, 6 * s, col, 8); for (let i = -5; i <= 5; i += 2.5) A.line(ctx, [x + i * s, y - 10 * s, x + i * 1.1 * s, y - 3 * s], dk, 1 * s); break;
      case 'baobab': P(ctx, [x - 3 * s, y, x - 2 * s, y - 11 * s, x + 2 * s, y - 11 * s, x + 3 * s, y], '#9a7a5a'); C(ctx, x - 4 * s, y - 13 * s, 3.4 * s, col, 6); C(ctx, x + 3 * s, y - 14 * s, 3.6 * s, dk, 6); break;
      case 'jungle': R(ctx, x - 1.2 * s, y - 6 * s, 2.4 * s, 6 * s, trunk); C(ctx, x - 3 * s, y - 10 * s, 5 * s, dk, 7); C(ctx, x + 3 * s, y - 12 * s, 5.5 * s, col, 7); C(ctx, x, y - 16 * s, 4.5 * s, D(col, 0.1), 7); break;
      case 'coral': for (const [dx, h, c] of [[-3, 9, col], [1, 13, D(col, -0.1)], [4, 7, '#ffd08a']]) { A.line(ctx, [x + dx * s, y, x + dx * s, y - h * s], c, 2 * s); A.line(ctx, [x + dx * s, y - h * 0.6 * s, x + (dx + 2.5) * s, y - h * 0.9 * s], c, 1.4 * s); } break;
      case 'silver': R(ctx, x - 1 * s, y - 7 * s, 2 * s, 7 * s, '#e8e8f0'); C(ctx, x, y - 12 * s, 5.5 * s, col, 7); P(ctx, [x, y - 17 * s, x + 5.5 * s, y - 12 * s, x, y - 7 * s], D(col, -0.1)); break;
      case 'cherry': R(ctx, x - 1 * s, y - 7 * s, 2 * s, 7 * s, '#5a3a2a'); C(ctx, x - 2 * s, y - 11 * s, 5 * s, col, 7); C(ctx, x + 3 * s, y - 13 * s, 4 * s, D(col, 0.12), 7); break;
      case 'oak': default: R(ctx, x - 1.3 * s, y - 6 * s, 2.6 * s, 6 * s, trunk); C(ctx, x, y - 11 * s, 6 * s, col, 7); P(ctx, [x, y - 17 * s, x + 6 * s, y - 11 * s, x, y - 5 * s], dk); break;
    }
  };
  A.drawForest = function (ctx, cx, cy, s, kind, col, seed, t, sprite) {
    const spots = [[-9, 1], [6, -2], [-1, 6], [10, 5]];
    const n = 3 + (seed % 2);
    for (let i = 0; i < n; i++) {
      const x = cx + spots[i][0] * s, y = cy + spots[i][1] * s;
      // wind: a gust travels across the map, plus a gentle per-tree sway
      const sw = t == null ? 0 : (Math.sin(t * 1.3 + i * 1.7 + (seed % 17)) * 0.05 + Math.max(0, Math.sin(t * 0.4 - cx * 0.004)) * 0.06) * (kind === 'crystal' || kind === 'cactus' ? 0.2 : 1);
      // skew about the trunk base, then undo (cheaper than save/restore per tree)
      ctx.globalAlpha = 0.16; A.ell(ctx, x + 2 * s, y + 0.5 * s, 6 * s, 2.2 * s, '#000'); ctx.globalAlpha = 1;
      if (sw) ctx.transform(1, 0, -sw, 1, sw * y, 0);
      if (sprite) { const c = sprite(kind, col, (seed >> i) % 3, i % 2); ctx.drawImage(c, x - c._ox * s, y - c._oy * s, c._w * s, c._h * s); }
      else A.drawTree(ctx, x, y, s * (0.85 + ((seed >> i) % 3) * 0.08), kind, i % 2 ? D(col, -0.06) : col);
      if (sw) ctx.transform(1, 0, sw, 1, -sw * y, 0);
    }
  };
  A.drawMountain = function (ctx, cx, cy, s, col, seed, noShadow) {
    const peaks = seed % 2 ? [[-7, 3, 15, 9], [7, 2, 12, 8]] : [[0, 2, 19, 11], [-10, 5, 9, 6]];
    if (!noShadow) { ctx.globalAlpha = 0.18; A.ell(ctx, cx + 4 * s, cy + 4 * s, 16 * s, 5 * s, '#000'); ctx.globalAlpha = 1; }
    for (const [dx, dy, h, w] of peaks) {
      const x = cx + dx * s, y = cy + dy * s, H = h * s, W = w * s;
      P(ctx, [x - W, y, x, y - H, x + W, y], D(col, 0.05));
      P(ctx, [x - W, y, x - W * 0.35, y - H * 0.45, x - W * 0.1, y], D(col, 0.14));
      P(ctx, [x, y - H, x + W, y, x + W * 0.1, y], D(col, -0.25));
      P(ctx, [x + W * 0.1, y, x + W * 0.55, y - H * 0.3, x + W, y], D(col, -0.34));
      ctx.globalAlpha = 0.25; A.line(ctx, [x - W * 0.6, y - H * 0.3, x - W * 0.2, y - H * 0.38], D(col, -0.3), 0.8 * s); A.line(ctx, [x + W * 0.3, y - H * 0.25, x + W * 0.6, y - H * 0.2], D(col, -0.5), 0.8 * s); ctx.globalAlpha = 1;
      P(ctx, [x - W * 0.35, y - H * 0.65, x, y - H, x + W * 0.35, y - H * 0.65, x + W * 0.1, y - H * 0.55], '#f4f6f8');
      P(ctx, [x, y - H, x + W * 0.35, y - H * 0.65, x + W * 0.1, y - H * 0.55], '#d0dbe6');
    }
  };
  // ---- resources ----
  A.drawResource = function (ctx, cx, cy, s, res, t) {
    switch (res) {
      case 'fruit': for (const [dx, dy] of [[-6, 2], [5, 4]]) { const r = 4 * s * (1 + Math.sin(t * 2 + dx) * 0.04); C(ctx, cx + dx * s, cy + (dy - 3) * s, r, '#3f8f3a', 7); for (const [a, b] of [[-2, -4], [1.5, -2.5], [-0.5, -1]]) C(ctx, cx + (dx + a) * s, cy + (dy + b - 1) * s, 1.1 * s, '#e8483a', 5); } break;
      case 'crop': for (let i = -2; i <= 2; i++) { const x = cx + i * 4 * s, y = cy + Math.abs(i) * 1 * s, w = Math.sin(t * 2.2 + i * 0.8) * 1.6 * s; A.line(ctx, [x, y + 3 * s, x + w * 0.5, y - 2 * s, x + w, y - 6 * s], '#c8a030', 1.2 * s); P(ctx, [x + w - 1.5 * s, y - 5 * s, x + w * 1.3, y - 9 * s, x + w + 1.5 * s, y - 5 * s], '#f0c840'); } break;
      case 'game': { const hop = Math.max(0, Math.sin(t * 1.1) - 0.93) * 40 * s, x = cx + 4 * s, y = cy + 3 * s - hop; P(ctx, [x - 5 * s, y - 6 * s, x + 4 * s, y - 6 * s, x + 4 * s, y - 2 * s, x - 5 * s, y - 2 * s], '#a0703a'); for (const dx of [-4, -2, 2, 3]) R(ctx, x + dx * s, y - 2 * s, 1 * s, 3 * s, '#7a5028'); P(ctx, [x + 3 * s, y - 6 * s, x + 7 * s, y - 9 * s, x + 7 * s, y - 6 * s], '#a0703a'); A.line(ctx, [x + 6 * s, y - 9 * s, x + 5 * s, y - 13 * s], '#d8c8a0', 0.8 * s); break; }
      case 'ore': for (const [dx, dy, c] of [[-4, 4, '#8a8a9a'], [3, 5, '#a0a0b0'], [0, 2, '#c8a0ff']]) { P(ctx, [cx + (dx - 3) * s, cy + dy * s, cx + dx * s, cy + (dy - 5) * s, cx + (dx + 3) * s, cy + dy * s], c); } break;
      case 'fish': { const j = Math.sin(t * 3) * 2 * s; for (const [dx, dy] of [[-6, 4], [5, 8]]) { const x = cx + dx * s, y = cy + dy * s + j; P(ctx, [x - 4 * s, y, x, y - 2 * s, x + 3 * s, y, x, y + 2 * s], '#f0a040'); P(ctx, [x - 4 * s, y, x - 7 * s, y - 2 * s, x - 7 * s, y + 2 * s], '#e08a30'); } break; }
      case 'leviathan': { const j = Math.sin(t * 1.5) * 2 * s, x = cx, y = cy + 6 * s + j; P(ctx, [x - 10 * s, y, x - 4 * s, y - 5 * s, x + 6 * s, y - 4 * s, x + 10 * s, y, x, y + 1 * s], '#3a4a6a'); P(ctx, [x + 9 * s, y - 1 * s, x + 14 * s, y - 8 * s, x + 12 * s, y - 1 * s, x + 16 * s, y - 5 * s, x + 13 * s, y + 1 * s], '#3a4a6a'); A.line(ctx, [x - 4 * s, y - 5 * s, x - 6 * s, y - 10 * s], '#e0f0ff', 1 * s); break; }
    }
  };
  // ---- improvements ----
  A.drawImprovement = function (ctx, cx, cy, s, imp, col, t) {
    const roof = D(col, -0.1), wall = '#f0e6d0';
    const house = (x, y, w, h, rc) => { P(ctx, [x - w, y, x - w, y - h, x + w, y - h, x + w, y], wall); P(ctx, [x, y - h, x + w, y - h, x + w, y, x, y], D(wall, -0.15)); P(ctx, [x - w - 1 * s, y - h, x, y - h - w, x + w + 1 * s, y - h], rc || roof); };
    switch (imp) {
      case 'farm': for (let i = -2; i <= 2; i++) A.line(ctx, [cx - 12 * s + i * 3 * s, cy + i * 2 * s, cx + 4 * s + i * 3 * s, cy - 6 * s + i * 2 * s], i % 2 ? '#c8a030' : '#e8c048', 2.4 * s); break;
      case 'mine': P(ctx, [cx - 6 * s, cy + 3 * s, cx - 6 * s, cy - 6 * s, cx, cy - 10 * s, cx + 6 * s, cy - 6 * s, cx + 6 * s, cy + 3 * s], '#5a4a3a'); P(ctx, [cx - 3 * s, cy + 3 * s, cx - 3 * s, cy - 4 * s, cx + 3 * s, cy - 4 * s, cx + 3 * s, cy + 3 * s], '#1a1a1a'); R(ctx, cx + 5 * s, cy, 6 * s, 3 * s, '#8a6a4a'); break;
      case 'hut': house(cx + 5 * s, cy + 4 * s, 4 * s, 4 * s, '#8a5a2a'); break;
      case 'port': R(ctx, cx - 10 * s, cy + 2 * s, 20 * s, 3 * s, '#9a6a3a'); for (const dx of [-8, 0, 8]) R(ctx, cx + dx * s, cy + 2 * s, 1.4 * s, 6 * s, '#6a4a2a'); A.line(ctx, [cx + 4 * s, cy, cx + 4 * s, cy - 14 * s], '#5a3a1a', 1 * s); P(ctx, [cx + 5 * s, cy - 14 * s, cx + 5 * s, cy - 3 * s, cx + 12 * s, cy - 4 * s], col); break;
      case 'shrine': P(ctx, [cx - 8 * s, cy + 2 * s, cx + 8 * s, cy + 2 * s, cx + 6 * s, cy - 1 * s, cx - 6 * s, cy - 1 * s], '#d8d0c0'); for (const dx of [-5, 5]) R(ctx, cx + (dx - 1) * s, cy - 10 * s, 2 * s, 9 * s, '#f0ece0'); P(ctx, [cx - 8 * s, cy - 10 * s, cx, cy - 15 * s, cx + 8 * s, cy - 10 * s], col); break;
      case 'mill': house(cx, cy + 3 * s, 4 * s, 8 * s, '#9a5a3a'); { const a = t * 1.5; for (let k = 0; k < 4; k++) { const b = a + k * Math.PI / 2; A.line(ctx, [cx, cy - 7 * s, cx + Math.cos(b) * 10 * s, cy - 7 * s + Math.sin(b) * 10 * s], '#f0e0c0', 2 * s); } } break;
      case 'sawmill': house(cx, cy + 3 * s, 6 * s, 5 * s, '#7a4a2a'); for (let k = 0; k < 3; k++) R(ctx, cx + 7 * s, cy + (2 - k * 2) * s, 7 * s, 1.6 * s, '#b0804a'); C(ctx, cx - 7 * s, cy, 3 * s, '#c0c0c8', 10); break;
      case 'forge': house(cx, cy + 3 * s, 5 * s, 6 * s, '#5a5a62'); R(ctx, cx + 2 * s, cy - 13 * s, 3 * s, 7 * s, '#4a4a4a'); ctx.save(); ctx.globalAlpha = 0.45; C(ctx, cx + 4 * s, cy - 17 * s - (t * 8 % 6) * s, 3 * s, '#bbb'); ctx.restore(); ctx.save(); ctx.shadowColor = '#ff8a1a'; ctx.shadowBlur = 6; R(ctx, cx - 2 * s, cy - 1 * s, 3 * s, 3 * s, '#ff8a1a'); ctx.restore(); break;
      case 'market': for (const [dx, c] of [[-6, col], [5, '#e8c040']]) { R(ctx, cx + (dx - 4) * s, cy - 2 * s, 8 * s, 5 * s, '#9a6a3a'); P(ctx, [cx + (dx - 5) * s, cy - 2 * s, cx + dx * s, cy - 7 * s, cx + (dx + 5) * s, cy - 2 * s], c); } break;
      case 'customs': house(cx, cy + 4 * s, 8 * s, 6 * s, '#2a6ab0'); for (const dx of [-5, 0, 5]) R(ctx, cx + (dx - 1.5) * s, cy, 3 * s, 3 * s, '#a07040'); break;
    }
  };
  A.drawRoad = function (ctx, cx, cy, s, dirs) {
    for (const [dx, dy] of dirs) {
      const ex = cx + (dx - dy) * A.TW / 4 * s, ey = cy + (dx + dy) * A.TH / 4 * s;
      A.line(ctx, [cx, cy, ex, ey], '#c8a878', 4 * s); A.line(ctx, [cx, cy, ex, ey], '#dcc090', 2 * s);
    }
    C(ctx, cx, cy, 2.2 * s, '#c8a878', 6);
  };
  A.drawVillage = function (ctx, cx, cy, s, t) {
    for (const [dx, dy] of [[-7, 2], [6, 0], [0, 6]]) {
      const x = cx + dx * s, y = cy + dy * s;
      P(ctx, [x - 4 * s, y, x - 4 * s, y - 4 * s, x + 4 * s, y - 4 * s, x + 4 * s, y], '#e8dcc0');
      P(ctx, [x - 5 * s, y - 4 * s, x, y - 9 * s, x + 5 * s, y - 4 * s], '#a07850');
    }
    ctx.save(); ctx.globalAlpha = 0.35; C(ctx, cx + 6 * s, cy - 14 * s - (t * 5 % 5) * s, 2.5 * s, '#ddd'); ctx.restore();
  };
  A.drawRuin = function (ctx, cx, cy, s) {
    for (const [dx, dy, h] of [[-7, 3, 10], [-2, 5, 6], [6, 1, 12], [3, 6, 3]]) { P(ctx, [cx + (dx - 2) * s, cy + dy * s, cx + (dx - 2) * s, cy + (dy - h) * s, cx + (dx + 2) * s, cy + (dy - h - 1) * s, cx + (dx + 2) * s, cy + dy * s], '#c8c0b0'); P(ctx, [cx + dx * s, cy + (dy - h) * s, cx + (dx + 2) * s, cy + (dy - h - 1) * s, cx + (dx + 2) * s, cy + dy * s, cx + dx * s, cy + dy * s], '#a8a090'); }
    P(ctx, [cx - 9 * s, cy - 8 * s, cx + 8 * s, cy - 11 * s, cx + 8 * s, cy - 9 * s, cx - 9 * s, cy - 6 * s], '#b8b0a0');
  };
  A.drawCloud = function (ctx, cx, cy, s, seed, t) {
    const hw = A.TW / 2 * s, hh = A.TH / 2 * s;
    P(ctx, A.diamond(cx, cy, hw + 1, hh + 1), '#dfe6ee');
    const k = seed % 5;
    for (const [dx, dy, r] of [[-10, -2, 9], [8, -4, 10], [0, 4, 9], [-4 + k, -8, 7]]) C(ctx, cx + dx * s, cy + dy * s + Math.sin(t * 0.5 + seed) * s, r * s, (dx > 0 ? '#e8eef4' : '#f2f6fa'), 8);
  };

  // ---- cities ----
  const STYLE = {
    longhouse: ['gable', { long: 1 }], timber: ['gable', { beams: 1 }], cabin: ['gable', { wood: 1 }], villa: ['gable', { roof: '#c8502a' }], hall: ['gable', { long: 1, gold: 1 }],
    harbor: ['gable', { roof: '#2a5a8a', lantern: 1 }], workshop: ['gable', { chimney: 1, gear: 1 }], forge: ['gable', { chimney: 1, stone: 1 }], keep: ['tower', { stone: 1 }],
    hut: ['cone', {}], tent: ['cone', { cloth: 1 }], yurt: ['cone', { round: 1, cloth: 1 }], thatch: ['cone', { thatch: 1 }], warcamp: ['cone', { spikes: 1, cloth: 1 }],
    mound: ['dome', { grass: 1 }], dome: ['dome', { white: 1 }], mudbrick: ['dome', { mud: 1 }], igloo: ['dome', { ice: 1 }], caravanserai: ['dome', { white: 1, arch: 1 }],
    shell: ['dome', { shell: 1 }], pagoda: ['pagoda', {}], shrine: ['pagoda', { red: 1 }], temple: ['pyramid', { gold: 1 }], pyramid: ['pyramid', {}], terrace: ['pyramid', { green: 1 }],
    aerie: ['tower', { rock: 1, nest: 1 }], castle: ['tower', { stone: 1, flag: 1 }], citadel: ['tower', { white: 1, gold: 1 }], gothic: ['tower', { dark: 1, spike: 1 }],
    hellspire: ['tower', { red: 1, spike: 1, lava: 1 }], icefort: ['tower', { ice: 1 }], mountainhall: ['block', { stone: 1, door: 1 }], stilt: ['stilt', {}], treehouse: ['stilt', { tree: 1 }],
    adobe: ['block', { mud: 1 }], stone: ['block', { stone: 1 }], factory: ['block', { dark: 1, chimney: 1 }], colossal: ['block', { stone: 1, big: 1 }], stones: ['menhir', {}],
    monolith: ['menhir', { void: 1 }], crypt: ['menhir', { tomb: 1 }], crystal: ['crystal', {}], obsidian: ['crystal', { obsidian: 1 }], grove: ['organic', { grove: 1 }],
    flower: ['organic', { flower: 1 }], burrow: ['organic', { burrow: 1 }], web: ['organic', { web: 1 }], trench: ['organic', { trench: 1 }], warren: ['organic', { warren: 1 }],
  };
  function building(ctx, shape, o, x, y, s, p, sc, t, k) {
    const wall = o.stone ? '#a8a8b0' : o.mud ? '#c89a6a' : o.white ? '#f4f0e8' : o.dark ? '#4a4a52' : o.ice ? '#d8f0ff' : o.wood ? '#a0703a' : '#efe3c8';
    const roof = o.roof || (o.red ? '#c0302a' : o.gold ? '#e0b030' : p);
    const W = 5 * s, H = 6 * s;
    switch (shape) {
      case 'gable': {
        const w = W * (o.long ? 1.4 : 1);
        P(ctx, [x - w, y, x - w, y - H, x + w, y - H, x + w, y], wall); P(ctx, [x, y - H, x + w, y - H, x + w, y, x, y], D(wall, -0.15));
        P(ctx, [x - w - s, y - H, x - w * 0.3, y - H - W * 1.1, x + w * 0.3, y - H - W * 1.1, x + w + s, y - H], roof); P(ctx, [x, y - H - W * 1.1, x + w * 0.3, y - H - W * 1.1, x + w + s, y - H, x, y - H], D(roof, -0.2));
        R(ctx, x - 1.2 * s, y - 3.5 * s, 2.4 * s, 3.5 * s, D(wall, -0.5));
        if (o.beams) { A.line(ctx, [x - w, y - H, x - w * 0.2, y], '#5a3a2a', 0.8 * s); }
        if (o.chimney) { R(ctx, x + w * 0.5, y - H - W * 1.3, 2 * s, 4 * s, '#5a5a5a'); ctx.save(); ctx.globalAlpha = 0.4; C(ctx, x + w * 0.6, y - H - W * 1.6 - (t * 6 % 5) * s, 2 * s, '#ccc'); ctx.restore(); }
        if (o.lantern) { ctx.save(); ctx.shadowColor = '#ffd76a'; ctx.shadowBlur = 6; C(ctx, x + w, y - H + s, 1.2 * s, '#ffd76a', 5); ctx.restore(); }
        break;
      }
      case 'cone': {
        const c = o.cloth ? (k % 2 ? sc : '#f0e6d0') : o.thatch ? '#c8a050' : '#b08850';
        P(ctx, [x - W * 1.1, y, x, y - H * 1.8, x + W * 1.1, y], c); P(ctx, [x, y - H * 1.8, x + W * 1.1, y, x, y], D(c, -0.2));
        P(ctx, [x - 1.5 * s, y, x, y - 3.5 * s, x + 1.5 * s, y], '#3a2a1a');
        if (o.cloth) R(ctx, x - W * 0.6, y - H * 0.7, W * 1.2, 1.2 * s, p);
        if (o.spikes) for (const dx of [-1, 1]) A.line(ctx, [x + dx * s, y - H * 1.7, x + dx * 3 * s, y - H * 2.3], '#e8e0c8', 1 * s);
        break;
      }
      case 'dome': {
        const c = o.grass ? '#5aa04a' : o.ice ? '#e8f6ff' : o.mud ? '#c89a6a' : o.shell ? '#f0c8b8' : '#f4f0e8';
        ctx.beginPath(); ctx.moveTo(x - W * 1.2, y); ctx.quadraticCurveTo(x - W * 1.2, y - H * 1.9, x, y - H * 1.9); ctx.quadraticCurveTo(x + W * 1.2, y - H * 1.9, x + W * 1.2, y); ctx.closePath(); ctx.fillStyle = c; ctx.fill();
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - H * 1.9); ctx.quadraticCurveTo(x + W * 1.2, y - H * 1.9, x + W * 1.2, y); ctx.closePath(); ctx.fillStyle = D(c, -0.12); ctx.fill();
        if (o.white || o.mud) { C(ctx, x, y - H * 1.95, 1.4 * s, o.white ? p : sc, 5); }
        if (o.ice) for (let i = 1; i < 3; i++) A.line(ctx, [x - W * 1.1, y - H * i * 0.6, x + W * 1.1, y - H * i * 0.6], '#b8d8f0', 0.6 * s);
        if (o.shell) for (let i = -2; i <= 2; i++) A.line(ctx, [x, y - 0.5 * s, x + i * W * 0.45, y - H * 1.7], '#d8a890', 0.6 * s);
        ctx.beginPath(); ctx.arc(x, y, 2 * s, Math.PI, 0); ctx.fillStyle = '#3a2a1a'; ctx.fill();
        break;
      }
      case 'pagoda': {
        R(ctx, x - W * 0.7, y - H * 2.2, W * 1.4, H * 2.2, wall);
        for (let i = 0; i < 3; i++) { const yy = y - H * (0.8 + i * 0.75), w = W * (1.4 - i * 0.25); P(ctx, [x - w, yy, x - w * 0.5, yy - 3 * s, x + w * 0.5, yy - 3 * s, x + w, yy], o.red ? '#c0302a' : roof); P(ctx, [x, yy - 3 * s, x + w * 0.5, yy - 3 * s, x + w, yy, x, yy], D(o.red ? '#c0302a' : roof, -0.2)); }
        A.line(ctx, [x, y - H * 3.1, x, y - H * 3.6], '#e0b030', 1 * s);
        break;
      }
      case 'pyramid': {
        const c = o.green ? '#8aa060' : o.gold ? '#e0c060' : '#d8c08a';
        for (let i = 0; i < 4; i++) { const w = W * (1.4 - i * 0.3), yy = y - i * 3 * s; P(ctx, [x - w, yy, x - w, yy - 3 * s, x + w, yy - 3 * s, x + w, yy], i % 2 ? D(c, -0.06) : c); P(ctx, [x, yy, x, yy - 3 * s, x + w, yy - 3 * s, x + w, yy], D(c, -0.2)); }
        R(ctx, x - 2 * s, y - 15 * s, 4 * s, 3 * s, p);
        break;
      }
      case 'tower': {
        const c = o.dark ? '#3a3a44' : o.red ? '#6a1a1a' : o.ice ? '#c8ecff' : o.rock ? '#a09080' : o.white ? '#f4f0e8' : '#a8a8b0';
        R(ctx, x - W * 0.8, y - H * 2.4, W * 1.6, H * 2.4, c); R(ctx, x, y - H * 2.4, W * 0.8, H * 2.4, D(c, -0.15));
        for (let i = -1; i <= 1; i++) R(ctx, x + i * W * 0.55 - s, y - H * 2.4 - 2 * s, 2 * s, 2 * s, c);
        R(ctx, x - s, y - H * 1.6, 2 * s, 3 * s, '#2a2a2a');
        if (o.spike || o.gold) P(ctx, [x - W * 0.8, y - H * 2.4, x, y - H * 3.6, x + W * 0.8, y - H * 2.4], o.gold ? '#e0b030' : (o.red ? '#2a0a0a' : '#2a2a3a'));
        if (o.flag) { A.line(ctx, [x, y - H * 2.4, x, y - H * 3.5], '#5a3a1a', 0.8 * s); P(ctx, [x, y - H * 3.5, x + 5 * s, y - H * 3.3, x, y - H * 3.0], p); }
        if (o.nest) { C(ctx, x, y - H * 2.5, 3 * s, '#8a6a3a', 7); }
        if (o.lava) { ctx.save(); ctx.shadowColor = '#ff6a00'; ctx.shadowBlur = 6; R(ctx, x - s, y - H * 1.2, 2 * s, 2 * s, '#ff8a1a'); ctx.restore(); }
        break;
      }
      case 'stilt': {
        if (o.tree) { R(ctx, x - 1.2 * s, y - H * 1.6, 2.4 * s, H * 1.6, '#7a5230'); C(ctx, x, y - H * 3, 7 * s, '#4a8a3a', 8); }
        else for (const dx of [-0.8, 0.8]) R(ctx, x + dx * W - 0.6 * s, y - H, 1.2 * s, H, '#6a4a2a');
        const yy = y - H * (o.tree ? 1.8 : 1);
        P(ctx, [x - W, yy, x - W, yy - H * 0.8, x + W, yy - H * 0.8, x + W, yy], '#c8a878'); P(ctx, [x - W - s, yy - H * 0.8, x, yy - H * 1.6, x + W + s, yy - H * 0.8], o.tree ? p : '#c8a050');
        break;
      }
      case 'block': {
        const big = o.big ? 1.4 : 1, c = wall;
        for (let i = 0; i < 2; i++) { const w = W * (1.1 - i * 0.35) * big, yy = y - i * H * big; P(ctx, [x - w, yy, x - w, yy - H * big, x + w, yy - H * big, x + w, yy], c); P(ctx, [x, yy, x, yy - H * big, x + w, yy - H * big, x + w, yy], D(c, -0.15)); P(ctx, [x - w, yy - H * big, x + w, yy - H * big, x + w * 0.8, yy - H * big - 1.4 * s, x - w * 0.8, yy - H * big - 1.4 * s], D(c, 0.1)); }
        R(ctx, x - 1.5 * s, y - 3.5 * s, 3 * s, 3.5 * s, '#3a2a1a'); R(ctx, x - W * 0.7, y - H * 1.4, 2 * s, 2 * s, p);
        if (o.chimney) { R(ctx, x + W * 0.5, y - H * 2.6, 2.4 * s, H, '#2a2a2a'); ctx.save(); ctx.globalAlpha = 0.5; C(ctx, x + W * 0.6, y - H * 2.9 - (t * 6 % 5) * s, 2.4 * s, '#888'); ctx.restore(); }
        break;
      }
      case 'menhir': {
        const c = o.void ? '#1a1030' : o.tomb ? '#9a9a9a' : '#8a929a';
        for (const [dx, h] of [[-5, 1.4], [0, 2], [5, 1.2]]) { const xx = x + dx * s; P(ctx, [xx - 1.8 * s, y, xx - 1.4 * s, y - H * h, xx + 1.4 * s, y - H * h - s, xx + 1.8 * s, y], c); if (o.tomb) R(ctx, xx - 1.4 * s, y - H * h * 0.7, 2.8 * s, 0.8 * s, '#6a6a6a'); }
        if (o.void) { ctx.save(); ctx.shadowColor = '#d040ff'; ctx.shadowBlur = 8; C(ctx, x, y - H * 2.4, 1.6 * s, '#d040ff', 6); ctx.restore(); }
        else { P(ctx, [x - 7 * s, y - H * 1.4, x + 7 * s, y - H * 1.6, x + 7 * s, y - H * 1.3, x - 7 * s, y - H * 1.1], c); }
        break;
      }
      case 'crystal': {
        for (const [dx, h, cc] of [[-4, 1.6, o.obsidian ? '#2a1a2a' : sc], [0, 2.6, o.obsidian ? '#1a1a1a' : p], [4, 1.3, o.obsidian ? '#3a2a2a' : sc]]) { const xx = x + dx * s; P(ctx, [xx - 2.4 * s, y, xx, y - H * h, xx + 2.4 * s, y], cc); P(ctx, [xx, y - H * h, xx + 2.4 * s, y, xx, y], D(cc, -0.25)); }
        if (o.obsidian) { ctx.save(); ctx.shadowColor = '#ff4a1a'; ctx.shadowBlur = 5; A.line(ctx, [x, y - H * 2.2, x, y - 2 * s], '#ff6a1a', 0.8 * s); ctx.restore(); }
        break;
      }
      case 'organic': {
        if (o.grove) { A.drawTree(ctx, x, y, s * 1.2, 'oak', '#3a8a2a'); R(ctx, x - 1.5 * s, y - 3 * s, 3 * s, 3 * s, '#3a2a1a'); C(ctx, x + 3 * s, y - 10 * s, 1 * s, '#ffe04a', 4); }
        else if (o.flower) { R(ctx, x - 0.8 * s, y - H * 1.6, 1.6 * s, H * 1.6, '#3a9a3a'); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; C(ctx, x + Math.cos(a) * 3.5 * s, y - H * 1.8 + Math.sin(a) * 2.5 * s, 2.6 * s, k % 2 ? p : sc, 6); } C(ctx, x, y - H * 1.8, 2 * s, '#ffe04a', 6); }
        else if (o.burrow) { ctx.beginPath(); ctx.ellipse(x, y, W * 1.4, H * 1.1, 0, Math.PI, 0); ctx.fillStyle = '#6aa848'; ctx.fill(); C(ctx, x, y - 2.5 * s, 2.6 * s, p, 10); C(ctx, x + 1.2 * s, y - 2.5 * s, 0.5 * s, '#f2c230', 4); R(ctx, x + 4 * s, y - H * 1.4, 1.6 * s, 3 * s, '#8a6a5a'); }
        else if (o.web) { ctx.beginPath(); ctx.ellipse(x, y, W * 1.2, H * 1.4, 0, Math.PI, 0); ctx.fillStyle = 'rgba(240,240,240,0.85)'; ctx.fill(); for (let i = -2; i <= 2; i++) A.line(ctx, [x, y - H * 1.4, x + i * W * 0.5, y], '#bbb', 0.5 * s); C(ctx, x, y - 2 * s, 1.6 * s, '#1a1a1a', 6); }
        else if (o.trench) { for (const [dx, h] of [[-4, 1.5], [0, 2.2], [4, 1.3]]) { A.line(ctx, [x + dx * s, y, x + dx * s + s, y - H * h], '#1a3a4a', 2.2 * s); ctx.save(); ctx.shadowColor = '#3affc0'; ctx.shadowBlur = 5; C(ctx, x + dx * s + s, y - H * h, 1.2 * s, '#3affc0', 5); ctx.restore(); } }
        else { ctx.beginPath(); ctx.ellipse(x, y, W * 1.2, H * 0.9, 0, Math.PI, 0); ctx.fillStyle = '#7a6a4a'; ctx.fill(); C(ctx, x, y - 1.6 * s, 1.8 * s, '#1a1a1a', 6); }
        break;
      }
    }
  }
  A.drawCity = function (ctx, cx, cy, s, o) {
    // o: {style, level, primary, secondary, capital, walls, legendary, aura, t, name}
    const [shape, opt] = STYLE[o.style] || STYLE.hut;
    const t = o.t || 0;
    // a raised stone plinth the town stands on
    { const so = A.solid(0), g0 = D(o.ground || '#c8b890', -0.08), hw = A.TW * 0.43 * s, hh = A.TH * 0.43 * s, y0 = cy + 1 * s, th = 3 * s;
      P(ctx, [cx - hw, y0, cx, y0 + hh, cx, y0 + hh + th, cx - hw, y0 + th], D(g0, -0.22)); P(ctx, [cx + hw, y0, cx, y0 + hh, cx, y0 + hh + th, cx + hw, y0 + th], D(g0, -0.38));
      P(ctx, A.diamond(cx, y0, hw, hh), g0); P(ctx, A.diamond(cx, y0, hw * 0.8, hh * 0.8), D(g0, 0.05));
      A.line(ctx, [cx - hw, y0, cx, y0 - hh, cx + hw, y0], D(g0, 0.25), 0.8 * s); A.solidRestore(so); }
    // houses fill the plinth back to front; bigger towns build up as well as out
    const spots = [[0, -2], [-11, 2], [11, 2], [0, 8], [-6, -7], [7, -7], [-15, -2], [15, -2]];
    const n = Math.min(spots.length, Math.max(1, o.level));
    const order = spots.slice(0, n).map((p, i) => [p[0], p[1], i]).sort((a, b) => a[1] - b[1]);
    const grow = 1.25 + Math.min(0.35, (o.level - 1) * 0.05);
    for (const [dx, dy, i] of order) {
      const sc = (i === 0 && o.capital) ? 1.25 : i === 0 ? 1.1 : 0.95;
      const bs = s * sc * grow * (n > 4 ? 0.82 : 1);
      const bx = cx + dx * s, by = cy + (dy + 4) * s;
      // a second storey under the main building of larger towns
      if (i === 0 && o.level >= 3 && ['gable', 'cone', 'dome', 'pagoda', 'stilt'].includes(shape)) {
        const wall = opt.stone ? '#a8a8b0' : opt.mud ? '#c89a6a' : opt.white ? '#f4f0e8' : opt.dark ? '#4a4a52' : opt.ice ? '#d8f0ff' : opt.wood ? '#a0703a' : '#e6d6b4';
        const w = 6 * bs, h = 5 * bs;
        P(ctx, [bx - w, by, bx - w, by - h, bx + w, by - h, bx + w, by], wall); R(ctx, bx - 3.5 * bs, by - h * 0.7, 2 * bs, 2 * bs, '#3a2a1a'); R(ctx, bx + 1.5 * bs, by - h * 0.7, 2 * bs, 2 * bs, '#3a2a1a');
        building(ctx, shape, opt, bx, by - h, bs * 0.95, o.primary, o.secondary, t, i);
      } else building(ctx, shape, opt, bx, by, bs, o.primary, o.secondary, t, i);
    }
    if (o.walls) {
      const hw = A.TW * 0.46 * s, hh = A.TH * 0.46 * s, wy = cy + 2 * s;
      const pts = [[cx - hw, wy], [cx, wy + hh], [cx + hw, wy]];
      for (let i = 0; i < 2; i++) { const [x1, y1] = pts[i], [x2, y2] = pts[i + 1]; P(ctx, [x1, y1, x2, y2, x2, y2 - 4 * s, x1, y1 - 4 * s], i ? '#8a8a92' : '#a8a8b0'); }
      for (const [x, y] of pts) R(ctx, x - 2 * s, y - 7 * s, 4 * s, 7 * s, '#9a9aa2');
    }
    if (o.capital) { const fx = cx + 14 * s, fy = cy - 8 * s; A.line(ctx, [fx, fy + 10 * s, fx, fy - 12 * s], '#5a3a1a', 1.2 * s); P(ctx, [fx, fy - 12 * s, fx + 8 * s, fy - 10 * s + Math.sin(t * 3) * s, fx, fy - 7 * s], o.primary); C(ctx, fx, fy - 13 * s, 1.3 * s, '#f2c230', 5); }
    if (o.legendary) {
      ctx.save(); ctx.shadowColor = o.aura; ctx.shadowBlur = 14;
      const sx = cx - 15 * s, sy = cy - 2 * s;
      P(ctx, [sx - 3 * s, sy, sx, sy - 26 * s, sx + 3 * s, sy], o.secondary);
      C(ctx, sx, sy - 28 * s + Math.sin(t * 2) * 1.5 * s, 2.6 * s, o.aura, 8);
      ctx.restore();
      if (o.deco && o.deco.includes('lanterns')) for (const dx of [-8, 0, 8]) { ctx.save(); ctx.shadowColor = '#ffb84a'; ctx.shadowBlur = 6; C(ctx, cx + dx * s, cy - 16 * s + Math.sin(t * 2 + dx) * s, 1.8 * s, '#ff6a3a', 6); ctx.restore(); }
      if (o.deco && o.deco.includes('banner')) { A.line(ctx, [cx - 4 * s, cy, cx - 4 * s, cy - 24 * s], '#5a3a1a', 1 * s); P(ctx, [cx - 4 * s, cy - 24 * s, cx + 4 * s, cy - 22 * s, cx - 4 * s, cy - 18 * s], o.aura); }
    }
  };

  // ---- wild camps: one look per camp type, all built as chunky toy pieces ----
  function tent(ctx, x, y, s, c, h) { h = h || 9; P(ctx, [x - 6 * s, y, x, y - h * s, x + 6 * s, y], c); P(ctx, [x, y - h * s, x + 6 * s, y, x + 1 * s, y], D(c, -0.25)); P(ctx, [x - 1.5 * s, y, x, y - 4 * s, x + 1.5 * s, y], '#2a1a10'); }
  function fire(ctx, x, y, s, t, c1, c2) {
    const fl = 0.8 + Math.sin(t * 11) * 0.15 + Math.sin(t * 7.3) * 0.1;
    A.line(ctx, [x - 3 * s, y + 1 * s, x + 3 * s, y - 1 * s], '#4a2a10', 1.4 * s); A.line(ctx, [x - 3 * s, y - 1 * s, x + 3 * s, y + 1 * s], '#4a2a10', 1.4 * s);
    ctx.save(); ctx.shadowColor = c1 || '#ff7a1a'; ctx.shadowBlur = 8 * s;
    P(ctx, [x - 2.6 * s, y, x, y - 7 * s * fl, x + 2.6 * s, y], c1 || '#ff7a1a'); P(ctx, [x - 1.3 * s, y, x, y - 4 * s * fl, x + 1.3 * s, y], c2 || '#ffe04a'); ctx.restore();
  }
  function flag(ctx, x, y, s, t, c, mark) {
    A.line(ctx, [x, y, x, y - 22 * s], '#3a2a1a', 1.3 * s);
    const wv = Math.sin(t * 3) * 1.2 * s;
    P(ctx, [x, y - 22 * s, x + 9 * s, y - 20 * s + wv, x + 8 * s, y - 14 * s + wv, x, y - 15 * s], c);
    if (mark) C(ctx, x + 4 * s, y - 18 * s + wv * 0.6, 1.8 * s, mark, 6);
  }
  function stakes(ctx, cx, cy, s, c1, c2, n) { for (let i = -(n || 4); i <= (n || 4); i++) { const x = cx + i * 3.2 * s, y = cy + (8 - Math.abs(i) * 1.6) * s; P(ctx, [x - 1.1 * s, y, x - 1.1 * s, y - 6 * s, x, y - 8 * s, x + 1.1 * s, y - 6 * s, x + 1.1 * s, y], i % 2 ? c1 : c2); } }
  function rock(ctx, x, y, s, r, c) { P(ctx, [x - r * s, y, x - r * 0.7 * s, y - r * s, x + r * 0.3 * s, y - r * 1.2 * s, x + r * s, y - r * 0.4 * s, x + r * 0.9 * s, y], c); P(ctx, [x + r * 0.3 * s, y - r * 1.2 * s, x + r * s, y - r * 0.4 * s, x + r * 0.9 * s, y, x + r * 0.2 * s, y], D(c, -0.22)); }
  A.drawCamp = function (ctx, cx, cy, s, t, type) {
    P(ctx, A.diamond(cx, cy + 2 * s, A.TW * 0.36 * s, A.TH * 0.36 * s), 'rgba(50,35,20,0.35)');
    switch (type) {
      case 'bandit': // a leafy hideout: lean-to shelters, a lookout platform and a green hood banner
        tent(ctx, cx - 8 * s, cy - 2 * s, s, '#5a7a3a', 8); tent(ctx, cx + 6 * s, cy + 3 * s, s, '#4a6a2a', 7);
        for (const dx of [-3, 3]) A.line(ctx, [cx + (10 + dx) * s, cy, cx + (10 + dx) * s, cy - 20 * s], '#5a3a1a', 1.4 * s);
        P(ctx, [cx + 5 * s, cy - 20 * s, cx + 15 * s, cy - 20 * s, cx + 15 * s, cy - 18 * s, cx + 5 * s, cy - 18 * s], '#7a5a2a');
        P(ctx, [cx + 4 * s, cy - 20 * s, cx + 10 * s, cy - 27 * s, cx + 16 * s, cy - 20 * s], '#3a5a2a');
        fire(ctx, cx - 1 * s, cy + 2 * s, s, t); break;
      case 'pirate': // a cove: an upturned hull, a treasure chest and the black flag
        P(ctx, [cx - 13 * s, cy - 1 * s, cx - 10 * s, cy - 9 * s, cx + 2 * s, cy - 10 * s, cx + 4 * s, cy - 2 * s], '#6a4a2a');
        P(ctx, [cx - 10 * s, cy - 9 * s, cx + 2 * s, cy - 10 * s, cx - 4 * s, cy - 13 * s], '#8a6a3a');
        for (let i = 0; i < 4; i++) A.line(ctx, [cx + (-10 + i * 3.5) * s, cy - 2 * s, cx + (-9 + i * 3.5) * s, cy - 9 * s], '#4a3018', 0.8 * s);
        R(ctx, cx + 4 * s, cy + 1 * s, 7 * s, 4 * s, '#7a4a1a'); R(ctx, cx + 4 * s, cy - 1 * s, 7 * s, 2 * s, '#9a6a2a');
        ctx.save(); ctx.shadowColor = '#ffd84a'; ctx.shadowBlur = 6 * s; C(ctx, cx + 7.5 * s, cy - 1.5 * s, 1.6 * s, '#ffd84a', 6); ctx.restore();
        flag(ctx, cx + 12 * s, cy + 2 * s, s, t, '#1a1a1a', '#efe6cf'); break;
      case 'den': // a rocky lair mouth with bones scattered out front
        rock(ctx, cx - 4 * s, cy + 2 * s, s, 12, '#7a7068'); P(ctx, [cx - 9 * s, cy + 2 * s, cx - 7 * s, cy - 6 * s, cx - 1 * s, cy - 7 * s, cx + 1 * s, cy + 2 * s], '#1a120a');
        rock(ctx, cx + 9 * s, cy + 4 * s, s, 5, '#8a8078');
        for (const [x, y, a] of [[4, 6, 0.4], [-12, 6, -0.3], [7, 8, 1.2]]) { ctx.save(); ctx.translate(cx + x * s, cy + y * s); ctx.rotate(a); R(ctx, -3 * s, -0.6 * s, 6 * s, 1.2 * s, '#efe6cf'); C(ctx, -3 * s, 0, 1 * s, '#efe6cf', 5); C(ctx, 3 * s, 0, 1 * s, '#efe6cf', 5); ctx.restore(); }
        { const gl = 0.5 + 0.5 * Math.sin(t * 1.3); ctx.save(); ctx.globalAlpha = gl; C(ctx, cx - 5.5 * s, cy - 3 * s, 0.9 * s, '#ffd04a', 4); C(ctx, cx - 3 * s, cy - 3 * s, 0.9 * s, '#ffd04a', 4); ctx.restore(); }
        break;
      case 'troll': // a cave in the hillside, a stone ring and a huge club leaning on it
        rock(ctx, cx, cy + 2 * s, s, 14, '#6a6a70'); P(ctx, [cx - 6 * s, cy + 2 * s, cx - 4 * s, cy - 8 * s, cx + 3 * s, cy - 9 * s, cx + 5 * s, cy + 2 * s], '#140e0a');
        for (const dx of [-12, 12]) rock(ctx, cx + dx * s, cy + 5 * s, s, 3.5, '#8a8a90');
        A.line(ctx, [cx + 9 * s, cy + 3 * s, cx + 13 * s, cy - 10 * s], '#6a4a2a', 2.2 * s); C(ctx, cx + 13 * s, cy - 11 * s, 3 * s, '#5a3a1a', 7);
        fire(ctx, cx - 1 * s, cy + 6 * s, s, t); break;
      case 'goblin': // ramshackle huts on stilts, a junk pile and a crooked green banner
        for (const [dx, dy] of [[-8, -2], [6, 1]]) {
          for (const lx of [-4, 4]) A.line(ctx, [cx + (dx + lx) * s, cy + dy * s, cx + (dx + lx) * s, cy + (dy - 6) * s], '#5a3a1a', 1.1 * s);
          R(ctx, cx + (dx - 5) * s, cy + (dy - 12) * s, 10 * s, 6 * s, '#8a6a3a'); P(ctx, [cx + (dx - 6) * s, cy + (dy - 12) * s, cx + dx * s, cy + (dy - 17) * s, cx + (dx + 6) * s, cy + (dy - 12) * s], '#7a8a3a');
          R(ctx, cx + (dx - 1) * s, cy + (dy - 10) * s, 2 * s, 2 * s, '#ffd04a');
        }
        for (const [x, y, c] of [[-1, 6, '#8a8a8a'], [2, 7, '#a0602a'], [0, 4, '#6a6a6a']]) R(ctx, cx + x * s, cy + y * s, 3 * s, 2 * s, c);
        flag(ctx, cx + 13 * s, cy + 3 * s, s, t, '#5a8a2a', '#2a2a2a'); break;
      case 'cult': { // a ring of dark stones around a glowing violet sigil
        const gl = 0.6 + 0.4 * Math.sin(t * 2);
        ctx.save(); ctx.globalAlpha = 0.55 * gl; ctx.shadowColor = '#b05aff'; ctx.shadowBlur = 12 * s; P(ctx, A.diamond(cx, cy + 1 * s, 10 * s, 5 * s), '#b05aff'); ctx.restore();
        ctx.strokeStyle = '#e0b0ff'; ctx.lineWidth = 0.8 * s; ctx.beginPath(); for (let i = 0; i <= 5; i++) { const a = i * 4 * Math.PI / 5 + t * 0.3; const x = cx + Math.cos(a) * 8 * s, y = cy + 1 * s + Math.sin(a) * 4 * s; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
        for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; const x = cx + Math.cos(a) * 13 * s, y = cy + 1 * s + Math.sin(a) * 6.5 * s; P(ctx, [x - 1.8 * s, y, x - 1.4 * s, y - 8 * s, x + 1.4 * s, y - 9 * s, x + 1.8 * s, y], '#3a3040'); P(ctx, [x, y - 8.5 * s, x + 1.4 * s, y - 9 * s, x + 1.8 * s, y, x, y], '#2a2030'); }
        for (const dx of [-5, 5]) { ctx.save(); ctx.shadowColor = '#c080ff'; ctx.shadowBlur = 6 * s; C(ctx, cx + dx * s, cy - 2 * s - Math.sin(t * 3 + dx) * s, 1.2 * s, '#e0b0ff', 6); ctx.restore(); }
        break; }
      case 'frost': // hide tents dusted with snow, an ice-blue banner and a cold fire
        tent(ctx, cx - 8 * s, cy - 2 * s, s, '#8a7a6a', 10); tent(ctx, cx + 7 * s, cy - 1 * s, s, '#7a6a5a', 9);
        for (const [dx, dy, h] of [[-8, -2, 10], [7, -1, 9]]) P(ctx, [cx + (dx - 2.5) * s, cy + (dy - h * 0.6) * s, cx + dx * s, cy + (dy - h) * s, cx + (dx + 2.5) * s, cy + (dy - h * 0.6) * s], '#f4f8ff');
        stakes(ctx, cx, cy, s, '#9aa0a8', '#b0b8c0', 3);
        flag(ctx, cx + 13 * s, cy + 2 * s, s, t, '#4a8ac8', '#f4f8ff'); fire(ctx, cx - 1 * s, cy + 1 * s, s, t, '#6ac8ff', '#e8f8ff'); break;
      case 'sand': // striped desert tents, a palm-frond shade and a carpet
        P(ctx, A.diamond(cx + 1 * s, cy + 3 * s, 7 * s, 3.5 * s), '#a03a2a'); P(ctx, A.diamond(cx + 1 * s, cy + 3 * s, 5 * s, 2.5 * s), '#d8a040');
        for (const [dx, dy, c] of [[-8, -2, '#e8d8b0'], [7, -3, '#d8c8a0']]) { tent(ctx, cx + dx * s, cy + dy * s, s, c, 10); A.line(ctx, [cx + (dx - 3) * s, cy + (dy - 5) * s, cx + (dx + 3) * s, cy + (dy - 5) * s], '#a03a2a', 1.2 * s); }
        flag(ctx, cx + 13 * s, cy + 2 * s, s, t, '#c8402a', '#f2c230'); break;
      case 'witch': // a crooked hut on stilts over the bog, a bubbling cauldron and green fumes
        for (const lx of [-5, 3]) A.line(ctx, [cx + lx * s, cy + 2 * s, cx + (lx + 1) * s, cy - 5 * s], '#3a2a1a', 1.3 * s);
        P(ctx, [cx - 7 * s, cy - 5 * s, cx + 6 * s, cy - 6 * s, cx + 5 * s, cy - 15 * s, cx - 6 * s, cy - 14 * s], '#5a4a3a');
        P(ctx, [cx - 9 * s, cy - 13 * s, cx + 1 * s, cy - 26 * s, cx + 8 * s, cy - 14 * s], '#3a4a2a');
        ctx.save(); ctx.shadowColor = '#ffd04a'; ctx.shadowBlur = 6 * s; R(ctx, cx - 2 * s, cy - 12 * s, 3 * s, 3 * s, '#ffd04a'); ctx.restore();
        P(ctx, [cx + 7 * s, cy + 2 * s, cx + 15 * s, cy + 2 * s, cx + 14 * s, cy + 7 * s, cx + 8 * s, cy + 7 * s], '#2a2a2a');
        ctx.save(); ctx.shadowColor = '#7aff6a'; ctx.shadowBlur = 8 * s; P(ctx, A.diamond(cx + 11 * s, cy + 2 * s, 4 * s, 1.5 * s), '#7aff6a'); ctx.restore();
        for (let i = 0; i < 3; i++) { const k = (t * 0.6 + i / 3) % 1; ctx.save(); ctx.globalAlpha = 0.5 * (1 - k); C(ctx, cx + (11 + Math.sin(t * 2 + i) * 2) * s, cy - k * 14 * s, (1.4 + k * 2) * s, '#9aff8a', 7); ctx.restore(); }
        break;
      case 'barrow': // a grassy burial mound with a stone doorway and a cold ghost-light
        P(ctx, [cx - 14 * s, cy + 4 * s, cx - 8 * s, cy - 6 * s, cx + 4 * s, cy - 8 * s, cx + 14 * s, cy + 4 * s], '#5a7a4a'); P(ctx, [cx + 4 * s, cy - 8 * s, cx + 14 * s, cy + 4 * s, cx + 2 * s, cy + 4 * s], '#4a6a3a');
        P(ctx, [cx - 4 * s, cy + 4 * s, cx - 4 * s, cy - 3 * s, cx + 3 * s, cy - 3 * s, cx + 3 * s, cy + 4 * s], '#8a8a80'); R(ctx, cx - 2.5 * s, cy - 1.5 * s, 4 * s, 5.5 * s, '#140e14');
        { const gl = 0.5 + 0.5 * Math.sin(t * 1.7); ctx.save(); ctx.globalAlpha = 0.7 * gl; ctx.shadowColor = '#9ad0c0'; ctx.shadowBlur = 10 * s; C(ctx, cx - 0.5 * s, cy + 1 * s, 1.6 * s, '#c8fff0', 6); ctx.restore(); }
        for (const dx of [-11, 10]) { P(ctx, [cx + (dx - 1.4) * s, cy + 6 * s, cx + (dx - 1.4) * s, cy - 1 * s, cx + dx * s, cy - 2.4 * s, cx + (dx + 1.4) * s, cy - 1 * s, cx + (dx + 1.4) * s, cy + 6 * s], '#9a9a90'); }
        break;
      case 'ogre': // a timber stronghold: thick log walls, a gate and a skull-topped tower
        stakes(ctx, cx, cy, s, '#5a3a1a', '#6a4a22', 5);
        R(ctx, cx - 4 * s, cy - 20 * s, 8 * s, 18 * s, '#6a4a2a'); P(ctx, [cx - 6 * s, cy - 20 * s, cx, cy - 27 * s, cx + 6 * s, cy - 20 * s], '#4a3a2a');
        R(ctx, cx, cy - 20 * s, 4 * s, 18 * s, '#5a3a1a');
        C(ctx, cx, cy - 15 * s, 2 * s, '#efe6cf', 6); R(ctx, cx - 1 * s, cy - 14 * s, 2 * s, 1 * s, '#efe6cf');
        fire(ctx, cx - 9 * s, cy + 3 * s, s, t); fire(ctx, cx + 9 * s, cy + 3 * s, s, t + 1); break;
      default: { // marauder camp: palisade, tents, a skull banner and a campfire
        for (const [dx, dy, c] of [[-8, -2, '#7a5a3a'], [7, -3, '#6a4a2a'], [-1, 5, '#8a6a42']]) tent(ctx, cx + dx * s, cy + dy * s, s, c);
        stakes(ctx, cx, cy, s, '#6a4a2a', '#7a5a34');
        flag(ctx, cx + 12 * s, cy + 2 * s, s, t, '#8a1a1a', '#efe6cf');
        fire(ctx, cx, cy + 1 * s, s, t);
      }
    }
  };

  // ---- faction wonders: one monument per faction, drawn behind its city ----
  A.drawWonder = function (ctx, x, y, s, shape, p, sc, t) {
    const gold = '#f2c230', st = '#d8d0c0', dk = D(p, -0.3);
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    A.ell(ctx, 0, 1, 11, 4, 'rgba(0,0,0,0.2)');
    let top = -30;
    switch (shape) {
      case 'obelisk': P(ctx, [-4, 0, -2.5, -28, 0, -32, 2.5, -28, 4, 0], st); P(ctx, [0, -32, 2.5, -28, 4, 0, 0, 0], D(st, -0.18)); R(ctx, -6, -3, 12, 3, dk); top = -34; break;
      case 'ziggurat': for (let i = 0; i < 4; i++) { const w = 12 - i * 2.6, yy = -i * 6; P(ctx, [-w, yy, -w, yy - 6, w, yy - 6, w, yy], i % 2 ? st : D(st, -0.1)); P(ctx, [0, yy, w, yy - 3, w, yy - 6, 0, yy - 3], D(st, -0.22)); } R(ctx, -1.5, -30, 3, 6, p); top = -32; break;
      case 'pagoda': for (let i = 0; i < 4; i++) { const w = 10 - i * 1.8, yy = -i * 7; R(ctx, -w * 0.6, yy - 6, w * 1.2, 6, i % 2 ? sc : D(p, 0.1)); P(ctx, [-w - 3, yy - 5, 0, yy - 9, w + 3, yy - 5, w, yy - 7, -w, yy - 7], dk); } A.line(ctx, [0, -28, 0, -36], gold, 1.4); top = -37; break;
      case 'gate': R(ctx, -10, -22, 3, 22, p); R(ctx, 7, -22, 3, 22, p); P(ctx, [-14, -22, 14, -22, 12, -26, -12, -26], dk); R(ctx, -11, -18, 22, 2.5, p); top = -28; break;
      case 'columns': P(ctx, [-13, 0, 13, 0, 13, -3, -13, -3], st); for (const cx of [-10, -5, 0, 5, 10]) R(ctx, cx - 1.3, -21, 2.6, 18, '#f0ece2'); P(ctx, [-14, -21, 14, -21, 0, -29], st); P(ctx, [-12, -22, 12, -22, 0, -27], p); top = -31; break;
      case 'tree': R(ctx, -2.5, -14, 5, 14, '#6a4a2a'); for (const [dx, dy, r] of [[-7, -18, 7], [6, -19, 7], [0, -26, 8], [0, -17, 7]]) C(ctx, dx, dy + Math.sin(t * 1.4 + dx) * 0.6, r, dx ? D(p, 0.05) : D(p, -0.05), 9); top = -34; break;
      case 'tower': P(ctx, [-5, 0, -4, -30, 4, -30, 5, 0], st); P(ctx, [0, 0, 0, -30, 4, -30, 5, 0], D(st, -0.18)); P(ctx, [-6, -30, 0, -38, 6, -30], p); R(ctx, -1.2, -22, 2.4, 4, '#2a2a3a'); top = -40; break;
      case 'spire': P(ctx, [-7, 0, -5, -14, 0, -40, 5, -14, 7, 0], dk); P(ctx, [0, -40, 5, -14, 7, 0, 0, 0], D(dk, -0.25)); for (const dx of [-9, 9]) P(ctx, [dx - 2, 0, dx, -18, dx + 2, 0], dk); top = -42; break;
      case 'dome': R(ctx, -11, -10, 22, 10, st); ctx.beginPath(); ctx.ellipse(0, -10, 10, 12, 0, Math.PI, 0); ctx.fillStyle = p; ctx.fill(); R(ctx, -0.8, -26, 1.6, 4, gold); top = -28; break;
      case 'lighthouse': P(ctx, [-5, 0, -3, -26, 3, -26, 5, 0], '#f0f0f0'); for (const yy of [-6, -16]) P(ctx, [-4.6, yy, -4, yy - 4, 4, yy - 4, 4.6, yy], p); R(ctx, -3.5, -31, 7, 5, '#3a3a44'); { ctx.save(); ctx.globalAlpha = 0.25 + Math.max(0, Math.sin(t * 2)) * 0.35; P(ctx, [0, -29, 30 * Math.cos(t), -33, 30 * Math.cos(t), -25], '#fff6b0'); ctx.restore(); } top = -33; break;
      case 'totem': for (let i = 0; i < 4; i++) { R(ctx, -4, -8 * (i + 1), 8, 8, i % 2 ? p : sc); R(ctx, -2.5, -8 * i - 5, 1.6, 1.6, '#111'); R(ctx, 0.9, -8 * i - 5, 1.6, 1.6, '#111'); } P(ctx, [-11, -26, -4, -28, -4, -24], p); P(ctx, [11, -26, 4, -28, 4, -24], p); top = -34; break;
      case 'anvil': R(ctx, -4, -8, 8, 8, '#4a4a54'); P(ctx, [-12, -8, 12, -8, 9, -14, -8, -14, -14, -12], '#6a6a74'); { const k = (t * 1.3) % 1; C(ctx, 9, -16 - k * 12, 1.2, '#ffb030', 5); } R(ctx, -6, -14, 3, 4, '#ff7a1a'); top = -18; break;
      case 'crystal': for (const [dx, h, c] of [[-6, 18, D(p, 0.2)], [6, 15, D(sc, 0.1)], [0, 30, p]]) { P(ctx, [dx - 4, 0, dx, -h, dx + 4, 0], c); P(ctx, [dx, -h, dx + 4, 0, dx, 0], D(c, -0.2)); } top = -32; break;
      case 'stones': for (const [dx, dy, h] of [[-11, 2, 14], [-5, -3, 17], [3, -3, 16], [10, 2, 14]]) { R(ctx, dx - 2, dy - h, 4, h, '#a8a8a0'); R(ctx, dx, dy - h, 2, h, '#8a8a82'); } R(ctx, -7, -21, 12, 3, '#9a9a92'); top = -24; break;
      case 'shell': ctx.beginPath(); ctx.moveTo(-12, 0); ctx.quadraticCurveTo(-12, -24, 0, -26); ctx.quadraticCurveTo(12, -24, 12, 0); ctx.closePath(); ctx.fillStyle = '#f8e0d0'; ctx.fill(); for (let i = -2; i <= 2; i++) A.line(ctx, [0, -2, i * 5, -22 + Math.abs(i) * 3], '#e0b8a8', 1); top = -28; break;
      case 'ship': P(ctx, [-14, -4, 14, -4, 10, 2, -10, 2], '#6a4a2a'); A.line(ctx, [0, -4, 0, -28], '#4a3020', 1.4); P(ctx, [0, -27, 9, -18, 0, -12], sc); P(ctx, [14, -4, 18, -12, 16, -4], dk); { const k = (t * 1.6) % 1; ctx.save(); ctx.globalAlpha = 0.8 * (1 - k); C(ctx, -6, -6 - k * 14, 2 + k * 2, '#ff8a2a', 6); ctx.restore(); } top = -30; break;
      case 'skull': C(ctx, 0, -14, 11, '#ece6d2', 10); R(ctx, -6, -6, 12, 6, '#ece6d2'); C(ctx, -4, -15, 3, '#1a1a1a', 6); C(ctx, 4, -15, 3, '#1a1a1a', 6); { ctx.save(); ctx.globalAlpha = 0.6 + Math.sin(t * 3) * 0.3; C(ctx, -4, -15, 1.3, p, 5); C(ctx, 4, -15, 1.3, p, 5); ctx.restore(); } top = -27; break;
      default: P(ctx, [-4, 0, 0, -28, 4, 0], st);
    }
    // every wonder wears a glowing keystone
    const pulse = 0.6 + Math.sin(t * 2.4) * 0.25;
    ctx.save(); ctx.globalAlpha = pulse; const gr = ctx.createRadialGradient(0, top, 0, 0, top, 7); gr.addColorStop(0, '#fffbe0'); gr.addColorStop(1, 'rgba(255,230,120,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, top, 7, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    P(ctx, [0, top - 3, 2, top, 0, top + 3, -2, top], gold);
    ctx.restore();
  };

  // ---- weather ----
  A.drawStorm = function (ctx, cx, cy, s, t, seed) {
    // dark rolling cloud over the storm's eye with slanted rain beneath
    ctx.save();
    ctx.globalAlpha = 0.5;
    for (let i = 0; i < 10; i++) { const x = cx + ((seed * (i + 3)) % 40 - 20) * s, y = cy - 36 * s + ((i * 7) % 12), len = 8 * s; A.line(ctx, [x + ((t * 60 + i * 13) % 20) * 0.3, y + ((t * 60 + i * 13) % 20) * 2, x + ((t * 60 + i * 13) % 20) * 0.3 - 2 * s, y + ((t * 60 + i * 13) % 20) * 2 + len], '#b8d0e8', 0.9 * s); }
    ctx.globalAlpha = 0.82;
    for (const [dx, dy, r] of [[-14, -40, 11], [0, -46, 14], [14, -40, 11], [-6, -36, 10], [8, -36, 10]]) C(ctx, cx + (dx + Math.sin(t * 0.7 + dx) * 1.5) * s, cy + dy * s, r * s, dx ? '#3a4250' : '#2a303c', 9);
    ctx.restore();
  };
  A.snowCap = function (ctx, cx, cy, s) { // a cap of snow on a mountain drawn at cx,cy
    P(ctx, [cx - 6 * s, cy - 16 * s, cx, cy - 25 * s, cx + 6 * s, cy - 16 * s, cx + 3 * s, cy - 18 * s, cx, cy - 16 * s, cx - 3 * s, cy - 18 * s], '#ffffff');
  };

  // ---- particles (legendary / themed fx) ----
  A.drawParticle = function (ctx, p, s) {
    const a = Math.max(0, 1 - p.age / p.life);
    ctx.save(); ctx.globalAlpha = a * (p.alpha || 1);
    const x = p.x, y = p.y, c = p.color;
    switch (p.kind) {
      case 'sparkle': case 'stars': { const r = (p.kind === 'stars' ? 1.6 : 2.4) * s * (0.6 + a * 0.4); ctx.shadowColor = c; ctx.shadowBlur = 4; P(ctx, [x, y - r * 2, x + r * 0.4, y - r * 0.4, x + r * 2, y, x + r * 0.4, y + r * 0.4, x, y + r * 2, x - r * 0.4, y + r * 0.4, x - r * 2, y, x - r * 0.4, y - r * 0.4], c); break; }
      case 'ember': ctx.shadowColor = c; ctx.shadowBlur = 5; C(ctx, x, y, 1.4 * s, c, 5); break;
      case 'snow': C(ctx, x, y, 1.3 * s, '#ffffff', 5); break;
      case 'petal': P(ctx, [x - 2 * s, y, x, y - 1.2 * s, x + 2 * s, y, x, y + 1.2 * s], c); break;
      case 'bubble': ctx.strokeStyle = c; ctx.lineWidth = 0.8 * s; ctx.beginPath(); ctx.arc(x, y, 1.8 * s, 0, Math.PI * 2); ctx.stroke(); break;
      case 'smoke': C(ctx, x, y, (1.5 + p.age / p.life * 3) * s, c, 7); break;
      case 'lightning': ctx.shadowColor = c; ctx.shadowBlur = 8; A.line(ctx, [x, y - 8 * s, x + 3 * s, y - 3 * s, x - 1 * s, y - 2 * s, x + 2 * s, y + 4 * s], c, 1.2 * s); break;
      case 'spores': ctx.shadowColor = c; ctx.shadowBlur = 4; C(ctx, x, y, 1.1 * s, c, 5); break;
      case 'leaves': P(ctx, [x - 2 * s, y, x, y - 1.5 * s, x + 2 * s, y, x, y + 0.6 * s], c); break;
      case 'runes': ctx.shadowColor = c; ctx.shadowBlur = 6; ctx.strokeStyle = c; ctx.lineWidth = 0.9 * s; ctx.beginPath(); ctx.moveTo(x - 2 * s, y + 2 * s); ctx.lineTo(x, y - 2 * s); ctx.lineTo(x + 2 * s, y + 2 * s); ctx.moveTo(x - 1 * s, y); ctx.lineTo(x + 1 * s, y); ctx.stroke(); break;
      case 'dmg': ctx.font = `bold ${12 * s}px sans-serif`; ctx.textAlign = 'center'; ctx.lineWidth = 3 * s; ctx.strokeStyle = '#000'; ctx.strokeText(p.text, x, y); ctx.fillStyle = c; ctx.fillText(p.text, x, y); break;
      case 'puff': C(ctx, x, y, (2 + p.age / p.life * 8) * s, c, 8); break;
    }
    ctx.restore();
  };
  A.fxSpawn = function (kind, x, y, s, aura) {
    const r = Math.random;
    const base = { kind, x: x + (r() - 0.5) * 22 * s, y: y - r() * 26 * s, age: 0, life: 1.2 + r(), vx: 0, vy: 0, color: aura || '#fff' };
    switch (kind) {
      case 'ember': base.vy = -14 * s; base.vx = (r() - 0.5) * 6 * s; base.color = r() < 0.5 ? '#ff8a1a' : '#ffd04a'; break;
      case 'snow': base.y = y - 34 * s; base.vy = 10 * s; base.vx = (r() - 0.5) * 6 * s; break;
      case 'petal': base.y = y - 30 * s; base.vy = 8 * s; base.vx = 6 * s; base.color = r() < 0.5 ? '#ffb7d5' : '#ffd8e8'; break;
      case 'bubble': base.vy = -10 * s; base.color = '#cfffff'; break;
      case 'smoke': base.vy = -8 * s; base.color = 'rgba(120,120,120,0.5)'; base.alpha = 0.5; break;
      case 'spores': base.vy = -5 * s; base.vx = (r() - 0.5) * 8 * s; break;
      case 'leaves': base.y = y - 30 * s; base.vy = 7 * s; base.vx = (r() - 0.5) * 10 * s; base.color = r() < 0.5 ? '#6ac050' : '#c8a030'; break;
      case 'runes': base.vy = -9 * s; break;
      case 'lightning': base.life = 0.25; break;
      default: base.vy = -4 * s;
    }
    return base;
  };
})(globalThis.SL = globalThis.SL || {});
