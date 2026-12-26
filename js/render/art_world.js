/* Procedural low-poly terrain, resources, improvements, cities, fog and particles. */
(function (SL) {
  'use strict';
  const U = SL.U, A = SL.Art;
  const P = A.poly, C = A.circ, D = (c, a) => U.shade(c, a);
  const R = (ctx, x, y, w, h, f) => A.rect(ctx, x, y, w, h, f);
  A.TW = 64; A.TH = 32; A.DEPTH = 11;

  // diamond top at center (cx,cy)
  A.diamond = (cx, cy, hw, hh) => [cx, cy - hh, cx + hw, cy, cx, cy + hh, cx - hw, cy];

  // th: an Other-Verse region (SL.VERSE_TERRAIN) whose sides and ground pattern replace the earth and grass (js/render/verse/worlds.js)
  A.drawLandBlock = function (ctx, cx, cy, s, col, seed, th) {
    const hw = A.TW / 2 * s, hh = A.TH / 2 * s, d = A.DEPTH * s;
    const v = ((seed % 7) - 3) * 0.012;
    const top = D(col, v), r = U.makeRng(seed % 7 + 1 + (col.charCodeAt(1) || 0) * 7);
    const L = [cx - hw, cy, cx, cy + hh, cx, cy + hh + d, cx - hw, cy + d], Rt = [cx + hw, cy, cx, cy + hh, cx, cy + hh + d, cx + hw, cy + d];
    const side = th && A.VSIDE && A.VSIDE[th.side], pat = th && A.VGROUND && A.VGROUND[th.pat];
    let lip = true;
    if (side) lip = side(ctx, cx, cy, hw, hh, d, col, top, r, s, L, Rt) !== false;
    else {
    // earth sides with layered strata
    P(ctx, L, D(col, -0.24)); P(ctx, Rt, D(col, -0.4));
    if (ctx.createLinearGradient) { // sides darken toward the base, like a lit toy block
      const gs = ctx.createLinearGradient(0, cy, 0, cy + hh + d); gs.addColorStop(0, 'rgba(255,255,255,0.08)'); gs.addColorStop(1, 'rgba(0,8,20,0.28)');
      P(ctx, L, gs); P(ctx, Rt, gs);
    }
    ctx.globalAlpha = 0.35; A.line(ctx, [cx, cy + hh, cx, cy + hh + d], D(col, 0.15), 0.8 * s); ctx.globalAlpha = 1;
    const soilL = D(D(col, -0.45), 0), dirt = '#6a4a30';
    ctx.globalAlpha = 0.35; P(ctx, [cx - hw, cy + d * 0.45, cx, cy + hh + d * 0.45, cx, cy + hh + d, cx - hw, cy + d], dirt); P(ctx, [cx + hw, cy + d * 0.45, cx, cy + hh + d * 0.45, cx, cy + hh + d, cx + hw, cy + d], soilL); ctx.globalAlpha = 1;
    ctx.globalAlpha = 0.25; A.line(ctx, [cx - hw, cy + d * 0.45, cx, cy + hh + d * 0.45, cx + hw, cy + d * 0.45], '#000', 0.6 * s); ctx.globalAlpha = 1;
    }
    // grassy lip hanging over the edge
    if (lip) ctx.globalAlpha = 0.9; if (lip) for (let i = 0; i < 6; i++) { const k = (i + 0.5) / 6, side = i < 3 ? -1 : 1, kk = i < 3 ? k * 2 : (k - 0.5) * 2; const x = side < 0 ? cx - hw + kk * hw : cx + kk * hw, y = side < 0 ? cy + kk * hh : cy + hh - kk * hh; P(ctx, [x - 2.5 * s, y, x, y + (1.6 + r() * 1.6) * s, x + 2.5 * s, y], D(top, -0.12)); } ctx.globalAlpha = 1;
    // top: a soft light-to-shade gradient across the face
    P(ctx, A.diamond(cx, cy, hw, hh), top);
    if (ctx.createLinearGradient) { const gr = ctx.createLinearGradient(cx - hw * 0.4, cy - hh, cx + hw * 0.4, cy + hh); gr.addColorStop(0, 'rgba(255,255,240,0.10)'); gr.addColorStop(0.55, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(0,10,30,0.08)'); P(ctx, A.diamond(cx, cy, hw, hh), gr); }
    P(ctx, [cx, cy - hh, cx + hw, cy, cx, cy + hh], D(top, -0.035));
    // speckle: tufts, pebbles and darker patches, inside the diamond
    const inD = (x, y) => Math.abs(x - cx) / hw + Math.abs(y - cy) / hh < 0.82;
    if (pat) pat(ctx, cx, cy, hw, hh, s, top, r, inD, seed);
    else {
    for (let i = 0; i < 3; i++) { const x = cx + (r() - 0.5) * hw * 1.3, y = cy + (r() - 0.5) * hh * 1.3; if (inD(x, y)) { ctx.globalAlpha = 0.12; A.ell(ctx, x, y, (5 + r() * 6) * s, (2.5 + r() * 3) * s, D(top, r() < 0.5 ? -0.2 : 0.15)); } }
    ctx.globalAlpha = 1;
    for (let i = 0; i < 7; i++) {
      const x = cx + (r() - 0.5) * hw * 1.5, y = cy + (r() - 0.5) * hh * 1.5; if (!inD(x, y)) continue;
      const q = r();
      if (q < 0.55) { const c = D(top, -0.18 + r() * 0.08); A.line(ctx, [x - 1.2 * s, y, x - 1.6 * s, y - 2.2 * s], c, 0.7 * s); A.line(ctx, [x, y, x + 0.2 * s, y - 2.8 * s], c, 0.7 * s); A.line(ctx, [x + 1.2 * s, y, x + 1.8 * s, y - 2 * s], c, 0.7 * s); }
      else if (q < 0.8) { A.ell(ctx, x, y, 1.3 * s, 0.8 * s, D(top, -0.25)); A.ell(ctx, x - 0.3 * s, y - 0.3 * s, 0.8 * s, 0.45 * s, D(top, 0.2)); }
      else { ctx.globalAlpha = 0.85; C(ctx, x, y, 0.75 * s, ['#fff4d0', '#ffd8e8', '#f8f070', '#d0e0ff'][(r() * 4) | 0], 5); ctx.globalAlpha = 1; }
    }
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
  // style: an Other-Verse water (A.VWATER, js/render/verse/worlds.js): space, a toxic sludge, a swimming pool...
  A.drawWaterBase = function (ctx, cx, cy, s, deep, style, seed) {
    const ws = style && A.VWATER && A.VWATER[style];
    const hw = A.TW / 2 * s, hh = A.TH / 2 * s, oy = A.DEPTH * s * 0.75, base = ws ? ws.c[deep ? 1 : 0] : deep ? (A.WATER ? A.WATER[1] : '#2b74b8') : (A.WATER ? A.WATER[0] : '#4fb3e0');
    P(ctx, A.diamond(cx, cy + oy, hw + 0.4, hh + 0.4), base);
    if (ws && ws.base) { ws.base(ctx, cx, cy + oy, hw, hh, s, deep, seed || 0); return; }
    if (ctx.createLinearGradient) { const gr = ctx.createLinearGradient(cx, cy + oy - hh, cx, cy + oy + hh); gr.addColorStop(0, deep ? 'rgba(90,170,230,0.18)' : 'rgba(170,240,255,0.22)'); gr.addColorStop(1, deep ? 'rgba(10,30,80,0.16)' : 'rgba(20,90,150,0.1)'); P(ctx, A.diamond(cx, cy + oy, hw + 0.4, hh + 0.4), gr); }
  };
  A.drawWater = function (ctx, cx, cy, s, deep, t, seed) {
    const hw = A.TW / 2 * s, hh = A.TH / 2 * s, oy = A.DEPTH * s * 0.75;
    P(ctx, A.diamond(cx, cy + oy, hw, hh), deep ? (A.WATER ? A.WATER[1] : '#2b74b8') : (A.WATER ? A.WATER[0] : '#4fb3e0'));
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
  A.drawTree = function (ctx, x, y, s, kind, col, v) {
    const dk = D(col, -0.12), lt = D(col, 0.1), trunk = '#7a5230';
    // palms, dead trees and coral keep their branching shapes (thick rods); the rest are blocks
    if (kind === 'palm' || kind === 'dead' || kind === 'coral') return flatTree(ctx, x, y, s, kind, col);
    if (A.VTREE && A.VTREE[kind]) return A.VTREE[kind](ctx, x, y, s, col, v | 0); // the Other-Verse forests (js/render/verse/worlds.js)
    A.isoAt(ctx, x, y, s, (B, Pyr, Gab, OS) => {
      switch (kind) {
        case 'pine': case 'snowpine':
          B(0, 0, 0, 1.8, 1.8, 4, trunk);
          for (let i = 0; i < 3; i++) { const w = 9 - i * 2.4, z = 3 + i * 4.2; Pyr(0, 0, z, w, w, 6.2, i % 2 ? dk : col); if (kind === 'snowpine') Pyr(0, 0, z + 3.4, w * 0.45, w * 0.45, 2.8, '#f4f8fa'); }
          break;
        case 'cypress': B(0, 0, 0, 1.6, 1.6, 3, trunk); B(0, 0, 2.5, 4.6, 4.6, 10, col); Pyr(0, 0, 12.5, 4.6, 4.6, 7, col); break;
        case 'bamboo': for (const [df, dl, h] of [[-1.5, -2, 15], [1.5, 0, 18], [-0.5, 2.2, 13]]) { B(df, dl, 0, 1.3, 1.3, h, col); for (let k = 1; k * 4.5 < h; k++) B(df, dl, k * 4.5, 1.6, 1.6, 0.6, dk); B(df + 1, dl, h - 3, 3, 0.6, 1, D(col, 0.15)); } break;
        case 'mushroom': B(0, 0, 0, 2.4, 2.4, 7, '#f0e8d8'); B(0, 0, 7, 9, 9, 2.4, col); B(0, 0, 9.4, 6, 6, 1.8, col); OS(4.52, -2.6, -1.4, 7.6, 8.6, '#fff'); OS(4.52, 1.2, 2.2, 7.8, 8.8, '#fff'); B(1, -1, 11.2, 1.4, 1.4, 0.5, '#fff'); break;
        case 'crystal': Pyr(-0.5, -2.6, 0, 3, 3, 10, col); Pyr(0, 0.5, 0, 3.6, 3.6, 16, lt); Pyr(0.6, 3, 0, 2.6, 2.6, 8, dk); break;
        case 'cactus': B(0, 0, 0, 3, 3, 13, col); B(0, 3, 4, 2.4, 2.4, 1.8, col); B(0, 3.6, 5.6, 1.8, 1.8, 4, col); B(0, -3, 6, 2.4, 2.4, 1.8, dk); B(0, -3.6, 7.6, 1.8, 1.8, 3.6, dk); B(0, 0, 13, 1.6, 1.6, 0.8, '#f06a8a'); break;
        case 'acacia': B(0, 0, 0, 1.8, 1.8, 9, trunk); B(0, 0, 9, 13, 9, 2.4, col); B(0.5, -0.5, 11.4, 8, 6, 1.4, lt); break;
        case 'willow': B(0, 0, 0, 2.2, 2.2, 8, trunk); B(0, 0, 7, 10, 10, 5.5, col); for (let i = -4; i <= 4; i += 2) OS(5.02, i - 0.3, i + 0.3, 2.5, 7.4, dk); break;
        case 'baobab': B(0, 0, 0, 4.6, 4.6, 10, '#9a7a5a'); B(0, -2.5, 10, 5, 5, 3.4, col); B(0, 2.5, 10.5, 5, 5, 3.6, dk); break;
        case 'jungle': B(0, 0, 0, 2.2, 2.2, 6, trunk); B(0, 0, 5, 10, 10, 5, dk); B(0.6, -0.6, 10, 7, 7, 4.4, col); B(0, 0, 14.4, 4, 4, 2, lt); break;
        case 'silver': B(0, 0, 0, 1.8, 1.8, 6, '#e8e8f0'); B(0, 0, 5.5, 8.6, 8.6, 7.5, col); B(0, 0, 13, 5, 5, 2, lt); break;
        case 'cherry': B(0, 0, 0, 1.8, 1.8, 6, '#5a3a2a'); B(-0.5, -1.5, 5.5, 8, 8, 6, col); B(1, 2, 8, 5.5, 5.5, 5, lt); break;
        case 'oak': default: B(0, 0, 0, 2.2, 2.2, 5, trunk); B(0, 0, 4.5, 9, 9, 7.5, col); B(0.4, -0.4, 12, 6, 6, 2.2, lt); break;
      }
    });
  };
  function flatTree(ctx, x, y, s, kind, col) {
    const dk = D(col, -0.25), trunk = '#7a5230';
    switch (kind) {
      case 'palm': A.line(ctx, [x, y, x + 2 * s, y - 9 * s, x + 1 * s, y - 16 * s], trunk, 1.8 * s); for (const a of [-2.6, -1.9, -1.2, -0.5, 0.2]) P(ctx, [x + 1 * s, y - 16 * s, x + 1 * s + Math.cos(a) * 9 * s, y - 16 * s + Math.sin(a) * 6 * s + 3 * s, x + 1 * s + Math.cos(a + 0.3) * 7 * s, y - 16 * s + Math.sin(a + 0.3) * 4 * s + 2 * s], a > -1 ? dk : col); break;
      case 'dead': A.line(ctx, [x, y, x, y - 12 * s, x - 4 * s, y - 17 * s], col, 1.6 * s); A.line(ctx, [x, y - 9 * s, x + 4 * s, y - 14 * s], col, 1.3 * s); A.line(ctx, [x, y - 6 * s, x - 3 * s, y - 9 * s], col, 1 * s); break;
      case 'coral': for (const [dx, h, c] of [[-3, 9, col], [1, 13, D(col, -0.1)], [4, 7, '#ffd08a']]) { A.line(ctx, [x + dx * s, y, x + dx * s, y - h * s], c, 2 * s); A.line(ctx, [x + dx * s, y - h * 0.6 * s, x + (dx + 2.5) * s, y - h * 0.9 * s], c, 1.4 * s); } break;
    }
  }
  A.drawForest = function (ctx, cx, cy, s, kind, col, seed, t, sprite) {
    const spots = [[-9, 1], [6, -2], [-1, 6], [10, 5]];
    const n = 3 + (seed % 2);
    for (let i = 0; i < n; i++) {
      const x = cx + spots[i][0] * s, y = cy + spots[i][1] * s;
      // wind: a gust travels across the map, plus a gentle per-tree sway
      const sw = t == null ? 0 : (Math.sin(t * 1.3 + i * 1.7 + (seed % 17)) * 0.05 + Math.max(0, Math.sin(t * 0.4 - cx * 0.004)) * 0.06) * (kind === 'crystal' || kind === 'cactus' || (A.VTREE_STIFF && A.VTREE_STIFF.has(kind)) ? 0.2 : 1);
      // skew about the trunk base, then undo (cheaper than save/restore per tree)
      ctx.globalAlpha = 0.16; A.ell(ctx, x + 2 * s, y + 0.5 * s, 6 * s, 2.2 * s, '#000'); ctx.globalAlpha = 1;
      if (sw) ctx.transform(1, 0, -sw, 1, sw * y, 0);
      if (sprite) { const c = sprite(kind, col, (seed >> i) % 3, i % 2); ctx.drawImage(c, x - c._ox * s, y - c._oy * s, c._w * s, c._h * s); }
      else A.drawTree(ctx, x, y, s * (0.85 + ((seed >> i) % 3) * 0.08), kind, i % 2 ? D(col, -0.06) : col, (seed >> i) % 3);
      if (sw) ctx.transform(1, 0, sw, 1, -sw * y, 0);
    }
  };
  A.drawMountain = function (ctx, cx, cy, s, col, seed, noShadow, kind) {
    if (kind && A.VMTN && A.VMTN[kind]) { if (!noShadow) { ctx.globalAlpha = 0.18; A.ell(ctx, cx + 4 * s, cy + 4 * s, 16 * s, 5 * s, '#000'); ctx.globalAlpha = 1; } A.VMTN[kind](ctx, cx, cy, s, col, seed); return; } // the Other-Verse peaks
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
  // vk: an Other-Verse region's own look for the resource (A.VRES key, with an optional '#rrggbb' colour)
  A.drawResource = function (ctx, cx, cy, s, res, t, vk) {
    if (vk && A.VRES) { const i = vk.indexOf('#'), f = A.VRES[i < 0 ? vk : vk.slice(0, i)]; if (f) { f(ctx, cx, cy, s, t || 0, i < 0 ? null : vk.slice(i)); return; } }
    switch (res) {
      case 'fruit': for (const [dx, dy] of [[-6, 2], [5, 4]]) A.isoAt(ctx, cx + dx * s, cy + dy * s, s, (B, Pyr, Gab, OS, OF) => { B(0, 0, 0, 6.4, 6.4, 4.6 + Math.sin(t * 2 + dx) * 0.15, '#3f8f3a'); B(0, 0, 4.6, 4, 4, 1.4, '#4fa045'); for (const [l, z] of [[-1.6, 2.2], [1.4, 3.4], [0.2, 1.2]]) OS(3.22, l - 0.6, l + 0.6, z, z + 1.2, '#e8483a'); OF(3.22, -0.6, 0.6, 2.4, 3.6, '#e8483a'); }); break;
      case 'crop': for (let i = -2; i <= 2; i++) { const x = cx + i * 4 * s, y = cy + Math.abs(i) * 1 * s, w = Math.sin(t * 2.2 + i * 0.8) * 1.6 * s; A.line(ctx, [x, y + 3 * s, x + w * 0.5, y - 2 * s, x + w, y - 6 * s], '#c8a030', 1.2 * s); P(ctx, [x + w - 1.5 * s, y - 5 * s, x + w * 1.3, y - 9 * s, x + w + 1.5 * s, y - 5 * s], '#f0c840'); } break;
      case 'game': { const hop = Math.max(0, Math.sin(t * 1.1) - 0.93) * 40 * s; A.isoAt(ctx, cx + 4 * s, cy + 3 * s - hop, s, (B) => { for (const [df, dl] of [[-2.4, -1], [2.4, -1]]) B(df, dl, 0, 1, 1, 3, '#7a5028'); B(0, 0, 3, 7, 3, 3, '#a0703a'); for (const [df, dl] of [[-2.4, 1], [2.4, 1]]) B(df, dl, 0, 1, 1, 3, '#8a5a30'); B(4, 0, 5, 1.6, 1.6, 2.4, '#a0703a'); B(5, 0, 6.6, 3, 2.4, 2.2, '#a0703a'); B(4.6, 0, 8.8, 0.6, 0.6, 3, '#d8c8a0'); B(-3.8, 0, 5, 1, 1, 1, '#f0e8d8'); }); break; }
      case 'ore': for (const [dx, dy, c, hh] of [[-4, 4, '#8a8a9a', 4], [3, 5, '#a0a0b0', 3.4], [0, 2, '#c8a0ff', 6]]) A.isoAt(ctx, cx + dx * s, cy + dy * s, s, (B, Pyr) => { if (c === '#c8a0ff') Pyr(0, 0, 0, 2.8, 2.8, hh, c); else { B(0, 0, 0, 3.4, 3.4, hh * 0.6, c); B(0, 0, hh * 0.6, 2.2, 2.2, hh * 0.4, D(c, 0.08)); } }); break;
      case 'fish': { const j = Math.sin(t * 3) * 2 * s; for (const [dx, dy] of [[-6, 4], [5, 8]]) { const x = cx + dx * s, y = cy + dy * s + j; P(ctx, [x - 4 * s, y, x, y - 2 * s, x + 3 * s, y, x, y + 2 * s], '#f0a040'); P(ctx, [x - 4 * s, y, x - 7 * s, y - 2 * s, x - 7 * s, y + 2 * s], '#e08a30'); } break; }
      case 'leviathan': { const j = Math.sin(t * 1.5) * 2 * s, x = cx, y = cy + 6 * s + j; P(ctx, [x - 10 * s, y, x - 4 * s, y - 5 * s, x + 6 * s, y - 4 * s, x + 10 * s, y, x, y + 1 * s], '#3a4a6a'); P(ctx, [x + 9 * s, y - 1 * s, x + 14 * s, y - 8 * s, x + 12 * s, y - 1 * s, x + 16 * s, y - 5 * s, x + 13 * s, y + 1 * s], '#3a4a6a'); A.line(ctx, [x - 4 * s, y - 5 * s, x - 6 * s, y - 10 * s], '#e0f0ff', 1 * s); break; }
    }
  };
  // ---- improvements ----
  A.drawImprovement = function (ctx, cx, cy, s, imp, col, t) {
    const roof = D(col, -0.1), wall = '#f0e6d0';
    const at = (x, y, fn) => A.isoAt(ctx, cx + x * s, cy + y * s, s, fn);
    switch (imp) {
      case 'farm': for (let i = -2; i <= 2; i++) A.line(ctx, [cx - 12 * s + i * 3 * s, cy + i * 2 * s, cx + 4 * s + i * 3 * s, cy - 6 * s + i * 2 * s], i % 2 ? '#c8a030' : '#e8c048', 2.4 * s);
        at(8, 3, (B) => { B(0, 0, 0, 3, 3, 3, '#e8c048'); B(0, 0, 3, 2, 2, 1.2, '#d8b038'); }); break;
      case 'mine': at(0, 0, (B, Pyr, Gab, OS) => { B(0, 0, 0, 9, 8, 6, '#6a5a4a'); B(0, 0, 6, 6, 6, 2.5, '#5a4a3a'); OS(4.02, -1.8, 1.8, 0, 4, '#1a1a1a'); OS(4.03, -2.2, 2.2, 4, 4.6, '#8a6a4a'); });
        at(8, 2, (B) => { B(0, 0, 0, 4, 2.6, 2, '#8a6a4a'); B(0, 0, 2, 3, 2, 0.8, '#8a8a9a'); }); break;
      case 'hut': at(5, 4, (B, Pyr, Gab, OS) => { B(0, 0, 0, 6, 5.5, 4, wall); OS(2.77, -0.8, 0.8, 0, 2.6, '#6a4a2a'); Gab(0, 0, 4, 6, 5.5, 3.6, '#8a5a2a', wall); }); break;
      case 'port': at(0, 2, (B) => { for (const df of [-6, 0, 6]) { B(df, -2, -4, 1, 1, 5, '#6a4a2a'); B(df, 2, -4, 1, 1, 5, '#6a4a2a'); } B(0, 0, 1, 16, 6, 1, '#9a6a3a'); });
        A.line(ctx, [cx + 4 * s, cy, cx + 4 * s, cy - 14 * s], '#5a3a1a', 1 * s); P(ctx, [cx + 5 * s, cy - 14 * s, cx + 5 * s, cy - 3 * s, cx + 12 * s, cy - 4 * s], col); break;
      case 'shrine': at(0, 1, (B, Pyr) => { B(0, 0, 0, 12, 9, 1.2, '#d8d0c0'); for (const [df, dl] of [[-4, -3], [4, -3], [-4, 3], [4, 3]]) B(df, dl, 1.2, 1.6, 1.6, 7, '#f0ece0'); B(0, 0, 8.2, 11, 8, 1, '#d8d0c0'); Pyr(0, 0, 9.2, 11, 8, 4, col); }); break;
      case 'mill': at(0, 3, (B, Pyr, Gab, OS) => { B(0, 0, 0, 6, 6, 9, wall); OS(3.02, -0.8, 0.8, 0, 2.8, '#6a4a2a'); Pyr(0, 0, 9, 7, 7, 4, '#9a5a3a'); });
        { const a = t * 1.5, hx = cx + 3 * s, hy = cy - 7 * s; for (let k = 0; k < 4; k++) { const b = a + k * Math.PI / 2; A.line(ctx, [hx, hy, hx + Math.cos(b) * 10 * s, hy + Math.sin(b) * 10 * s], '#f0e0c0', 2 * s); } C(ctx, hx, hy, 1.4 * s, '#6a4a2a', 6); } break;
      case 'sawmill': at(0, 3, (B, Pyr, Gab, OS) => { B(0, 0, 0, 8, 7, 5, '#a0703a'); OS(3.52, -1, 1, 0, 2.8, '#3a2a1a'); Gab(0, 0, 5, 8, 7, 4, '#7a4a2a', '#a0703a'); });
        at(8, 3, (B) => { for (let k = 0; k < 3; k++) B(0, 0, k * 1.5, 6, 1.4, 1.4, '#b0804a'); }); C(ctx, cx - 7 * s, cy, 3 * s, '#c0c0c8', 10); break;
      case 'forge': at(0, 3, (B, Pyr, Gab, OS) => { B(0, 0, 0, 8, 7, 6, '#5a5a62'); ctx.save(); ctx.shadowColor = '#ff8a1a'; ctx.shadowBlur = 6; OS(3.52, -1.2, 1.2, 0, 3, '#ff8a1a'); ctx.restore(); Gab(0, 0, 6, 8, 7, 3, '#3a3a42', '#5a5a62'); B(-2, -2, 7, 2, 2, 6, '#4a4a4a'); });
        ctx.save(); ctx.globalAlpha = 0.45; C(ctx, cx + 3 * s, cy - 20 * s - (t * 8 % 6) * s, 3 * s, '#bbb'); ctx.restore(); break;
      case 'market': for (const [dx, dy, c] of [[-6, -1, col], [5, 2, '#e8c040']]) at(dx, dy, (B, Pyr, Gab) => { for (const [df, dl] of [[-2.4, -2], [2.4, -2], [-2.4, 2], [2.4, 2]]) B(df, dl, 0, 0.6, 0.6, 4, '#6a4a2a'); B(0, 0, 0, 5, 4, 2, '#9a6a3a'); B(-1, 0.5, 2, 1.4, 1.4, 1, '#e86a3a'); B(1, -0.5, 2, 1.4, 1.4, 1, '#7ac04a'); Gab(0, 0, 4, 5, 4, 2, c); }); break;
      case 'customs': at(0, 4, (B, Pyr, Gab, OS) => { B(0, 0, 0, 10, 8, 6, '#f0e6d0'); OS(4.02, -1.2, 1.2, 0, 3.4, '#3a2a1a'); Gab(0, 0, 6, 10, 8, 4, '#2a6ab0', '#f0e6d0'); }); at(9, 6, (B) => { B(0, 0, 0, 2.6, 2.6, 2.6, '#a07040'); B(0, -3, 0, 2.4, 2.4, 2.4, '#b08050'); B(0, -1.5, 2.6, 2.2, 2.2, 2.2, '#a07040'); }); break;
    }
  };
  // a city's production buildings, as small block models (p, sc: owner colours; icon: a faction hall's emblem)
  A.drawBuilding = function (ctx, cx, cy, s, look, p, sc, t, icon) {
    const wall = '#eadcc0', wood = '#9a6a3a', dk = '#3a2a1a', stone = '#a8a8b0';
    const at = (x, y, fn) => A.isoAt(ctx, cx + x * s, cy + y * s, s, fn);
    const smoke = (x, y, c) => { ctx.save(); ctx.globalAlpha = 0.4; C(ctx, cx + x * s, cy + (y - (t * 7 % 6)) * s, 2.4 * s, c || '#bbb'); ctx.restore(); };
    const flag = (x, y, c) => { A.line(ctx, [cx + x * s, cy + y * s, cx + x * s, cy + (y - 14) * s], dk, 0.9 * s); P(ctx, [cx + x * s, cy + (y - 14) * s, cx + (x + 6) * s, cy + (y - 12.5 + Math.sin(t * 3)) * s, cx + x * s, cy + (y - 10) * s], c); };
    P(ctx, A.diamond(cx, cy + 1 * s, 11 * s, 5.5 * s), 'rgba(40,30,20,0.22)');
    switch (look) {
      case 'range': at(-3, -1, (B, Pyr, Gab, OS) => { B(0, 0, 0, 5, 5, 3, wall); Gab(0, 0, 3, 5, 5, 2.4, p, wall); });
        at(5, 2, (B) => { B(0, 0, 0, 1.6, 5, 4, '#d8b860'); }); C(ctx, cx + 6.2 * s, cy - 1 * s, 2.4 * s, '#f4f0e0', 8); C(ctx, cx + 6.2 * s, cy - 1 * s, 1.5 * s, '#e04a3a', 8); C(ctx, cx + 6.2 * s, cy - 1 * s, 0.6 * s, '#f4f0e0', 6); break;
      case 'stable': at(0, 0, (B, Pyr, Gab, OS, OF) => { B(0, 0, 0, 9, 7, 5, '#b0603a'); OF(4.52, -1.6, 1.6, 0, 3.6, dk); Gab(0, 0, 5, 9, 7, 3.4, '#7a3a2a', '#b0603a'); });
        at(7, 3, (B) => { B(0, 0, 0, 2.4, 2.4, 1.8, '#e8c858'); }); for (let i = 0; i < 4; i++) at(-6 + i * 1.6, 4 + i * 0.8, (B) => B(0, 0, 0, 0.6, 0.6, 2.4, wood)); break;
      case 'armoury': at(0, 0, (B, Pyr, Gab, OS, OF) => { B(0, 0, 0, 8, 6, 5, stone); OF(4.02, -1.2, 1.2, 0, 3.2, dk); B(0, 0, 5, 8.6, 6.6, 1, D(stone, -0.15)); });
        for (let i = 0; i < 3; i++) { const x = cx + (6 + i * 1.6) * s, y = cy + (2 + i * 0.8) * s; A.line(ctx, [x, y, x, y - 11 * s], wood, 0.8 * s); P(ctx, [x - 0.9 * s, y - 11 * s, x, y - 13.5 * s, x + 0.9 * s, y - 11 * s], '#d0d8e0'); } break;
      case 'lodge': at(0, 0, (B, Pyr, Gab, OS, OF) => { for (let z = 0; z < 5; z += 1.25) B(0, 0, z, 8, 7, 1.15, z % 2.5 ? '#8a5a2a' : '#7a4a22'); OF(4.02, -1, 1, 0, 3, dk); Gab(0, 0, 5, 8.6, 7.6, 3, '#5a3a1a', '#7a4a22'); });
        A.line(ctx, [cx - 3 * s, cy - 12 * s, cx - 6 * s, cy - 16 * s, cx - 8 * s, cy - 15 * s], '#efe6cf', 1 * s); A.line(ctx, [cx - 3 * s, cy - 12 * s, cx, cy - 16 * s, cx + 2 * s, cy - 15 * s], '#efe6cf', 1 * s); break;
      case 'tower': at(0, 0, (B, Pyr, Gab, OS, OF) => { B(0, 0, 0, 6, 6, 13, stone); OF(3.02, -0.6, 0.6, 7, 9, dk); OF(3.02, -1, 1, 0, 3, dk); for (const [f, l] of [[-2.2, -2.2], [2.2, -2.2], [-2.2, 2.2], [2.2, 2.2]]) B(f, l, 13, 1.6, 1.6, 1.6, stone); }); flag(0, -16, p); break;
      case 'forge': at(0, 0, (B, Pyr, Gab, OS, OF) => { B(0, 0, 0, 8, 7, 5, '#5a5a62'); ctx.save(); ctx.shadowColor = '#ff8a1a'; ctx.shadowBlur = 6; OF(4.02, -1.4, 1.4, 0, 3, '#ff8a1a'); ctx.restore(); Gab(0, 0, 5, 8, 7, 2.6, '#3a3a42', '#5a5a62'); B(-2, -2, 6, 2, 2, 6, '#4a4a4a'); });
        at(7, 3, (B) => { B(0, 0, 0, 1.6, 1.6, 2, '#3a3a3a'); B(0, 0, 2, 3.2, 1.6, 1, '#5a5a62'); }); smoke(3, -19); break;
      case 'temple': at(0, 0, (B, Pyr) => { B(0, 0, 0, 11, 9, 1.4, '#e8e0d0'); for (const [f, l] of [[-3.6, -3], [3.6, -3], [-3.6, 3], [3.6, 3]]) B(f, l, 1.4, 1.6, 1.6, 6.4, '#f8f4ea'); B(0, 0, 7.8, 10, 8, 1, '#e8e0d0'); Pyr(0, 0, 8.8, 10, 8, 4, p); }); C(ctx, cx, cy - 18 * s, 1.4 * s, '#ffe680', 6); break;
      case 'pit': at(0, 1, (B) => { B(0, 0, 0, 12, 10, 0.6, '#d8b878'); }); for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2, x = Math.cos(a) * 6, y = Math.sin(a) * 3 + 1; at(x, y, (B) => B(0, 0, 0, 0.9, 0.9, 3 + (k % 2), wood)); } flag(-6, -1, '#c02a2a'); break;
      case 'workshop': at(-1, 0, (B, Pyr, Gab, OS, OF) => { B(0, 0, 0, 8, 7, 4.5, '#c8a070'); OF(4.02, -1.8, 1.8, 0, 3.4, dk); Gab(0, 0, 4.5, 8, 7, 2.6, '#6a4a2a', '#c8a070'); });
        A.line(ctx, [cx + 6 * s, cy + 2 * s, cx + 6 * s, cy - 14 * s, cx - 2 * s, cy - 17 * s], wood, 1.3 * s); A.line(ctx, [cx - 2 * s, cy - 17 * s, cx - 2 * s, cy - 10 * s], '#3a3a3a', 0.5 * s);
        ctx.save(); ctx.strokeStyle = '#5a3a1a'; ctx.lineWidth = 1 * s; ctx.beginPath(); ctx.ellipse(cx + 8 * s, cy - 1 * s, 3 * s, 3 * s, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); break;
      case 'hall': at(0, 0, (B, Pyr, Gab, OS, OF) => { B(0, 0, 0, 7, 12, 4.4, wood); OF(3.52, -1, 1, 0, 3, dk); Gab(0, 0, 4.4, 7.6, 12.6, 3.6, p, wood); B(0, -6, 8, 1, 1, 1.6, sc); B(0, 6, 8, 1, 1, 1.6, sc); }); flag(5, 1, sc); break;
      case 'pens': for (let k = 0; k < 12; k++) { const side = k / 3 | 0, q = k % 3, x = [-6, 0, 6, 0][side] + [0, 2.4, -2.4, -2.4][side] * (q - 1) * 0 + (side % 2 ? (q - 1) * 4 : 0), y = [-1, -4, -1, 3][side] + (side % 2 ? 0 : (q - 1) * 2.2); at(x, y, (B) => B(0, 0, 0, 0.9, 0.9, 3, wood)); }
        at(0, 0, (B) => { B(0, 0, 0, 3.4, 1.6, 1.2, '#7a5a3a'); B(0, 0, 1.2, 2.6, 1, 0.3, '#5a8ac8'); }); at(4, -2, (B) => B(0, 0, 0, 2.6, 2.6, 2, '#e8c858')); break;
      case 'hideout': at(0, 0, (B, Pyr) => { Pyr(0, 0, 0, 10, 9, 9, '#3a3240'); }); P(ctx, [cx - 1.5 * s, cy + 3 * s, cx, cy - 2 * s, cx + 1.5 * s, cy + 3 * s], '#120c14');
        A.line(ctx, [cx + 5 * s, cy - 8 * s, cx + 8 * s, cy - 13 * s], '#c8d0d8', 1 * s); C(ctx, cx - 6 * s, cy - 1 * s, 1 * s, '#ffb84a', 4); break;
      case 'aerie': A.line(ctx, [cx - 1 * s, cy + 2 * s, cx - 1 * s, cy - 18 * s], wood, 1.6 * s); A.line(ctx, [cx + 3 * s, cy + 3 * s, cx + 1 * s, cy - 16 * s], wood, 1.2 * s);
        ctx.save(); ctx.fillStyle = '#7a5a2a'; ctx.beginPath(); ctx.ellipse(cx, cy - 18 * s, 6 * s, 2.6 * s, 0, 0, Math.PI); ctx.fill(); ctx.restore(); A.ell(ctx, cx, cy - 18.5 * s, 5 * s, 1.6 * s, '#5a3a1a');
        P(ctx, [cx - 4 * s, cy - 22 * s, cx, cy - 20 * s, cx + 4 * s, cy - 22 * s, cx, cy - 19.5 * s], '#f0f0f0'); break;
      case 'faction': default:
        at(0, 0, (B, Pyr, Gab, OS, OF) => { B(0, 0, 0, 10, 9, 6, sc); B(0, 0, 6, 10.6, 9.6, 1, D(sc, -0.2)); OF(5.02, -1.4, 1.4, 0, 3.6, dk); B(-1, -1, 7, 6, 6, 5, p); Pyr(-1, -1, 12, 6.6, 6.6, 4.4, D(p, -0.2)); });
        ctx.save(); ctx.shadowColor = '#fff6c8'; ctx.shadowBlur = 5; C(ctx, cx + 4 * s, cy - 9 * s, 3.4 * s, '#fff6e0', 10); ctx.restore();
        if (icon) { ctx.font = (4.6 * s).toFixed(1) + 'px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(icon, cx + 4 * s, cy - 8.8 * s); }
        flag(-7, 0, p); break;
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
    const roofs = ['#a07850', '#b8603a', '#8a6a40'];
    [[-7, 2], [6, 0], [0, 6]].sort((a, b) => a[1] - b[1]).forEach(([dx, dy], i) => A.isoAt(ctx, cx + dx * s, cy + dy * s, s, (B, Pyr, Gab, OS, OF) => {
      B(0, 0, 0, 6, 5, 4, '#e8dcc0'); OS(2.52, -0.8, 0.8, 0, 2.6, '#6a4a2a'); OF(3.02, -0.6, 0.6, 1.6, 2.8, '#3a3040'); Gab(0, 0, 4, 6, 5, 3.4, roofs[i % 3], '#e8dcc0');
    }));
    ctx.save(); ctx.globalAlpha = 0.35; C(ctx, cx + 6 * s, cy - 14 * s - (t * 5 % 5) * s, 2.5 * s, '#ddd'); ctx.restore();
  };
  // ruins come in many kinds: which one stands on a tile follows from where it is
  A.RUIN_LAND = ['colonnade', 'arch', 'tower', 'statue', 'obelisk', 'temple', 'henge', 'bones', 'meteor'];
  A.RUIN_WATER = ['wreck', 'pillars', 'atoll', 'head', 'reefarch'];
  A.ruinKind = (x, y, water) => { const L = water ? A.RUIN_WATER : A.RUIN_LAND; return L[U.hash('ruin' + x + ',' + y) % L.length]; };
  A.drawRuin = function (ctx, cx, cy, s, kind) {
    const st = '#c8c0b0', dk = '#a8a090', moss = '#6a9a4a', wet = '#4a7a8a';
    const wave = (r) => { ctx.save(); ctx.globalAlpha = 0.5; ctx.strokeStyle = '#e8fbff'; ctx.lineWidth = 0.9 * s; ctx.beginPath(); ctx.ellipse(cx, cy + 2 * s, r * s, r * 0.38 * s, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); };
    A.isoAt(ctx, cx, cy, s, (B, Pyr, Gab, OS, OF) => {
      switch (kind) {
        case 'arch': B(0, -5, 0, 3, 3, 13, st); B(0, 5, 0, 3, 3, 9, st); B(0, -2.5, 13, 3, 6, 2.2, st); B(0, 5, 9, 3, 3, 1.4, dk); B(3, 3, 0, 2.4, 2, 1.4, dk); B(-3, 7, 0, 2, 2.6, 1.2, dk); OS(-3.5, -1.5, 1.5, 13.2, 14.6, moss); break;
        case 'tower': B(0, 0, 0, 8, 8, 6, st); B(-1.5, -1.5, 6, 5, 5, 5, D(st, -0.05)); B(-2.4, -2.4, 11, 2.6, 2.6, 3, D(st, -0.08)); OS(4.02, -1, 1, 0, 3, '#2a2420'); OF(4.02, -1, 1, 3, 5, moss); for (const [a, b] of [[6, 2], [5, -4], [-5, 6]]) B(a, b, 0, 1.8, 1.6, 1.2, dk); break;
        case 'statue': B(0, 0, 0, 7, 7, 2, dk); B(0, 0, 2, 3.4, 3, 6, st); B(0, -2.6, 2, 1.4, 1.4, 4, st); B(5, 4, 0, 5.4, 5, 5.4, st); OS(6.72, 3.2, 4.2, 2.6, 3.6, '#5a5048'); OS(6.72, 5.2, 6.2, 2.6, 3.6, '#5a5048'); OS(6.72, 4, 5.4, 0.8, 1.4, '#5a5048'); OF(7.72, 2.6, 5.4, 4, 5.4, moss); break;
        case 'obelisk': B(-2, -2, 0, 4, 4, 1, dk); B(-2, -2, 1, 2.4, 2.4, 13, '#d8ccb0'); Pyr(-2, -2, 14, 2.4, 2.4, 2, '#e0b040'); B(4, 3, 0, 9, 2.4, 2.4, '#d0c4a8'); B(9.5, 3, 0, 2, 2.4, 2, dk); OS(-0.78, -3, -1, 4, 9, '#8a7a5a'); break;
        case 'temple': for (let i = 0; i < 3; i++) B(0, 0, i * 3, 14 - i * 4, 14 - i * 4, 3, i % 2 ? D(st, -0.06) : st); OS(7.02, -1.2, 1.2, 0, 2.6, '#2a2420'); for (const [a, b] of [[-5, 5], [5, -5], [0, 6], [-3, -6]]) B(a, b, 3 + (a + b > 0 ? 0 : 3), 2.4, 2.4, 1.4, moss); B(0, 0, 9, 3, 3, 1, moss); break;
        case 'henge': for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, f = Math.cos(a) * 6, l = Math.sin(a) * 6; if (f + l < 0) B(f, l, 0, 2, 2, i === 2 ? 3 : 8, '#9a9aa0'); } B(0, 0, 0, 4, 2.4, 1.6, '#8a8a90'); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, f = Math.cos(a) * 6, l = Math.sin(a) * 6; if (f + l >= 0) B(f, l, 0, 2, 2, i === 5 ? 4 : 8, '#a0a0a6'); } B(6, 0, 8, 2.2, 6, 1.4, '#9a9aa0'); break;
        case 'bones': for (let i = 0; i < 5; i++) { const f = -8 + i * 4; for (const sg of [-1, 1]) { B(f, sg * 4, 0, 1, 1, 6 - Math.abs(i - 2), '#ece4d0'); B(f, sg * 2.8, 6 - Math.abs(i - 2), 1, 3, 1, '#ece4d0'); } } B(0, 0, 0, 20, 1.4, 1.4, '#e0d8c0'); B(12, 0, 0, 6, 5, 4, '#ece4d0'); OS(2.52, 12, 13.4, 2, 3, '#2a2420'); break;
        case 'meteor': B(0, 0, 0, 12, 12, 0.6, '#5a4a40'); Pyr(0, 0, 0.6, 5, 5, 9, '#7a5aff'); Pyr(-3, 2, 0.6, 3, 3, 6, '#a080ff'); Pyr(2.6, -2.6, 0.6, 2.6, 2.6, 5, '#5a3ad0'); B(4, 4, 0.6, 3, 3, 2, '#3a3030'); break;
        case 'wreck': B(0, 0, -1, 16, 6, 3.4, '#6a4a2a'); Pyr(9, 0, -1, 3, 6, 3.4, '#5a3a1a'); B(-2, 0, 2.4, 0.9, 0.9, 11, '#4a3020'); B(-2, 0, 10, 0.8, 7, 0.8, '#4a3020'); OS(3.02, -6, 6, 0.6, 1.4, '#3a2a1a'); OS(3.03, -1, 2, -1, 1.6, '#1a1410'); break;
        case 'pillars': for (const [f, l, h] of [[-5, -3, 9], [1, -4, 5], [-4, 4, 7], [3, 3, 11], [6, -1, 3]]) { B(f, l, -1, 2.2, 2.2, h, st); B(f, l, h - 1, 2.6, 2.6, 0.7, D(st, 0.08)); OF(f + 1.12, l - 1, l + 1, -1, 1.4, wet); } B(-1, 0, 10, 8, 2, 1.2, st); break;
        case 'atoll': B(0, 0, -1, 14, 12, 2.4, '#e8d8a0'); B(0, 0, 1.4, 6, 6, 4, st); OS(3.02, -1, 1, 1.4, 3.8, '#2a2420'); Pyr(0, 0, 5.4, 7, 7, 3.4, '#7a9a8a'); break;
        case 'head': B(0, 0, -1, 10, 9, 9, '#9aa0a0'); OF(5.02, -3.2, -1.2, 4.4, 6, '#3a4040'); OF(5.02, 1.2, 3.2, 4.4, 6, '#3a4040'); OF(5.02, -1.4, 1.4, 1.2, 2.2, '#3a4040'); B(0, 0, 8, 10.6, 9.6, 1.2, moss); OS(4.52, -5, 5, -1, 1.2, wet); break;
        case 'reefarch': B(0, -5, -1, 3, 3, 11, st); B(0, 5, -1, 3, 3, 8, st); B(0, -1, 10, 3, 8, 2, st); for (const [a, b, c] of [[0, -6.5, '#ff7a6a'], [0, 6.5, '#ffb04a'], [1.6, -3, '#d870ff'], [0, 1, '#ff7a6a']]) Pyr(a, b, b > 4 ? 7 : 9, 2, 2, 3, c); break;
        case 'colonnade': default:
          B(-4, 2, 0, 12, 10, 1, '#b8b0a0');
          for (const [df, dl, h] of [[-4, -3, 10], [2, -3, 7], [-4, 4, 4], [2, 4, 11]]) { B(df, dl, 1, 2.2, 2.2, h, st); B(df, dl, 1 + h, 2.6, 2.6, 0.7, '#d8d0c0'); }
          B(-1, 7.5, 1, 6, 2, 1.6, dk); B(-1, -3, 11, 8.4, 2.4, 1.4, '#c0b8a8');
      }
    });
    if (A.RUIN_WATER.includes(kind)) wave(kind === 'atoll' ? 12 : 10);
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
  // every building is built from shaded boxes, pyramids and gabled roofs in the same corner view
  // as the units; (x, y) is where it stands, s its size
  function building(ctx, shape, o, x, y, s, p, sc, t, k) {
    const wall = o.stone ? '#a8a8b0' : o.mud ? '#c89a6a' : o.white ? '#f4f0e8' : o.dark ? '#4a4a52' : o.ice ? '#d8f0ff' : o.wood ? '#a0703a' : '#efe3c8';
    const roof = o.roof || (o.red ? '#c0302a' : o.gold ? '#e0b030' : p);
    const dkDoor = '#3a2a1a', win = '#3a3040', glow = '#ffd86a';
    A.isoAt(ctx, x, y, s, (B, Pyr, Gab, OS, OF) => {
      const smoke = (f, l, z) => { const P0 = A.isoPX(f, l), Y0 = A.isoPY(f, l, z); ctx.save(); ctx.globalAlpha = 0.4; C(ctx, P0 + 1, Y0 - 3 - (t * 6 % 5), 2, '#ccc'); ctx.restore(); };
      switch (shape) {
        case 'gable': {
          const L = o.long ? 1.4 : 1, sf = 8 * L, sl = 7;
          B(0, 0, 0, sf, sl, 6, wall);
          OS(sl / 2 + 0.02, -1.1, 1.1, 0, 3.6, dkDoor); OS(sl / 2 + 0.02, -sf / 2 + 1.2, -sf / 2 + 2.6, 2.6, 4.2, win); OF(sf / 2 + 0.02, -1, 1, 2.6, 4.4, win);
          if (o.beams) { OS(sl / 2 + 0.03, sf / 2 - 1.2, sf / 2 - 0.6, 0, 6, '#5a3a2a'); OS(sl / 2 + 0.03, -sf / 2 + 0.4, sf / 2 - 0.4, 5.2, 5.8, '#5a3a2a'); }
          if (o.gold) OS(sl / 2 + 0.03, -sf / 2, sf / 2, 5.4, 6, '#f2c230');
          Gab(0, 0, 6, sf, sl, 5, roof, wall);
          if (o.chimney) { B(-sf / 4, -1.5, 8.5, 1.6, 1.6, 4, '#5a5a5a'); smoke(-sf / 4, -1.5, 12.5); }
          if (o.gear) { OF(sf / 2 + 0.03, -3, -1.6, 4.6, 6, '#c9a227'); }
          if (o.lantern) { ctx.save(); ctx.shadowColor = glow; ctx.shadowBlur = 6; C(ctx, A.isoPX(sf / 2, sl / 2), A.isoPY(sf / 2, sl / 2, 5), 1.2, glow, 5); ctx.restore(); }
          break;
        }
        case 'cone': {
          const c = o.cloth ? (k % 2 ? sc : '#f0e6d0') : o.thatch ? '#c8a050' : '#b08850';
          if (o.round) B(0, 0, 0, 9, 9, 3, c);
          Pyr(0, 0, o.round ? 3 : 0, 9.6, 9.6, o.round ? 7 : 12, c);
          // a flap door on the lit face
          ctx.beginPath(); ctx.moveTo(A.isoPX(-1.3, 4.8), A.isoPY(-1.3, 4.8, 0)); ctx.lineTo(A.isoPX(1.3, 4.8), A.isoPY(1.3, 4.8, 0)); ctx.lineTo(A.isoPX(0, 3.6), A.isoPY(0, 3.6, 3.8)); ctx.closePath(); ctx.fillStyle = '#3a2a1a'; ctx.fill();
          if (o.cloth) { const zb = o.round ? 4.5 : 4, k2 = 1 - (zb - (o.round ? 3 : 0)) / (o.round ? 7 : 12), e = 4.8 * k2; OS(e + 0.05, -e, e, zb, zb + 1.1, p); OF(e + 0.05, -e, e, zb, zb + 1.1, D(p, -0.2)); }
          if (o.spikes) for (const dl of [-1, 1]) A.line(ctx, [A.isoPX(0, 0), A.isoPY(0, 0, 11), A.isoPX(0, dl * 2), A.isoPY(0, dl * 2, 15)], '#e8e0c8', 1);
          break;
        }
        case 'dome': {
          const c = o.grass ? '#5aa04a' : o.ice ? '#e8f6ff' : o.mud ? '#c89a6a' : o.shell ? '#f0c8b8' : '#f4f0e8';
          B(0, 0, 0, 9.5, 9.5, 4, c); B(0, 0, 4, 8, 8, 3, c); B(0, 0, 7, 6, 6, 2.4, c); B(0, 0, 9.4, 3.4, 3.4, 1.6, c);
          OS(4.77, -1.3, 1.3, 0, 3.2, dkDoor);
          if (o.arch) { OF(4.77, -1.2, 1.2, 0, 3.2, dkDoor); OS(4.78, -3.6, -2.6, 1, 2.6, win); }
          if (o.white || o.mud) B(0, 0, 11, 1.2, 1.2, 1.8, o.white ? p : sc);
          if (o.ice) { OS(4.78, -4.7, 4.7, 1.9, 2.2, '#b8d8f0'); OF(4.78, -4.7, 4.7, 1.9, 2.2, '#a8c8e0'); }
          if (o.shell) for (let i = -3; i <= 3; i += 2) OS(4.78, i - 0.15, i + 0.15, 0.4, 4, '#d8a890');
          break;
        }
        case 'pagoda': {
          const rc = o.red ? '#c0302a' : roof;
          B(0, 0, 0, 6, 6, 13, wall); OS(3.02, -0.9, 0.9, 0, 3, dkDoor); OS(3.02, -0.7, 0.7, 6, 7.6, win); OS(3.02, -0.7, 0.7, 10.3, 11.8, win);
          for (let i = 0; i < 3; i++) { const z = 4 + i * 4.4, w = 11 - i * 2.2; B(0, 0, z, w, w, 1, rc); Pyr(0, 0, z + 1, w * 0.82, w * 0.82, 1.5, rc); }
          B(0, 0, 15.6, 0.8, 0.8, 4, '#e0b030');
          break;
        }
        case 'pyramid': {
          const c = o.green ? '#8aa060' : o.gold ? '#e0c060' : '#d8c08a';
          for (let i = 0; i < 4; i++) B(0, 0, i * 3, 12 - i * 2.6, 12 - i * 2.6, 3, i % 2 ? D(c, -0.06) : c);
          OS(6.02, -1, 1, 0, 2.6, dkDoor); B(0, 0, 12, 2.4, 2.4, 2.6, p); Pyr(0, 0, 14.6, 3, 3, 1.6, p);
          break;
        }
        case 'tower': {
          const c = o.dark ? '#3a3a44' : o.red ? '#6a1a1a' : o.ice ? '#c8ecff' : o.rock ? '#a09080' : o.white ? '#f4f0e8' : '#a8a8b0';
          B(0, 0, 0, 7, 7, 15, c);
          OS(3.52, -1.1, 1.1, 0, 3.4, '#2a2a2a'); OS(3.52, -0.6, 0.6, 9, 11, o.lava ? '#ff8a1a' : win); OF(3.52, -0.6, 0.6, 7, 9, win);
          if (o.spike || o.gold) Pyr(0, 0, 15, 7.6, 7.6, 8, o.gold ? '#e0b030' : (o.red ? '#2a0a0a' : '#2a2a3a'));
          else for (const [df, dl] of [[-2.8, -2.8], [2.8, -2.8], [-2.8, 2.8], [2.8, 2.8], [0, 2.8], [2.8, 0]]) B(df, dl, 15, 1.5, 1.5, 1.8, c);
          if (o.flag) { A.line(ctx, [0, -15, 0, -27], '#5a3a1a', 0.8); const wv = Math.sin(t * 3) * 0.8; P(ctx, [0, -27, 5, -26 + wv, 0, -23], p); }
          if (o.nest) B(0, 0, 15, 6, 6, 1.6, '#8a6a3a');
          if (o.lava) { ctx.save(); ctx.shadowColor = '#ff6a00'; ctx.shadowBlur = 6; OS(3.53, -0.6, 0.6, 9, 11, '#ff8a1a'); ctx.restore(); }
          break;
        }
        case 'stilt': {
          if (o.tree) {
            B(0, 0, 0, 2.2, 2.2, 10, '#7a5230'); B(0, 0, 8, 11, 11, 5, '#4a8a3a'); B(0.5, -0.5, 13, 7, 7, 3, '#5a9a44');
            B(0, 0, 16, 6, 6, 4, '#c8a878'); OS(3.02, -0.8, 0.8, 16, 18.6, dkDoor); Pyr(0, 0, 20, 7.6, 7.6, 4, p);
          } else {
            for (const [df, dl] of [[-2.6, -2.6], [2.6, -2.6], [-2.6, 2.6], [2.6, 2.6]]) B(df, dl, 0, 0.9, 0.9, 5, '#6a4a2a');
            B(0, 0, 5, 8.4, 8.4, 0.8, '#8a6a3a'); B(0, 0, 5.8, 6.4, 6.4, 4.4, '#c8a878'); OS(3.22, -0.9, 0.9, 5.8, 8.6, dkDoor);
            Pyr(0, 0, 10.2, 8.4, 8.4, 5, '#c8a050');
          }
          break;
        }
        case 'block': {
          const bg = o.big ? 1.4 : 1, c = wall;
          B(0, 0, 0, 9 * bg, 9 * bg, 6 * bg, c); B(0, 0, 6 * bg, 6 * bg, 6 * bg, 5.5 * bg, c);
          OS(4.5 * bg + 0.02, -1.5, 1.5, 0, 3.6, dkDoor); OS(3 * bg + 0.02, -1, 1, 6 * bg + 1.6, 6 * bg + 3.4, win); OF(4.5 * bg + 0.02, -2.4, -0.8, 2.4, 4.2, p);
          if (o.door) { OS(4.5 * bg + 0.03, -2, 2, 0, 4.4, '#5a4a3a'); OS(4.5 * bg + 0.04, -1.4, 1.4, 0, 3.8, dkDoor); }
          if (o.chimney) { B(-1.5 * bg, -1.5 * bg, 11.5 * bg, 1.8, 1.8, 4, '#2a2a2a'); smoke(-1.5 * bg, -1.5 * bg, 11.5 * bg + 4); }
          break;
        }
        case 'menhir': {
          const c = o.void ? '#1a1030' : o.tomb ? '#9a9a9a' : '#8a929a';
          for (const [dl, h] of [[-4.2, 8.5], [0, 12], [4.2, 7.5]]) { B(0, dl, 0, 2.4, 2.4, h, c); if (o.tomb) OS(dl + 1.22, -1.2, 1.2, h * 0.6, h * 0.6 + 0.8, '#6a6a6a'); }
          if (o.void) { ctx.save(); ctx.shadowColor = '#d040ff'; ctx.shadowBlur = 8; C(ctx, 0, -15, 1.6, '#d040ff', 6); ctx.restore(); }
          else B(0, -2.1, 8.5, 2.6, 7.4, 1.4, c);
          break;
        }
        case 'crystal': {
          const cs = o.obsidian ? ['#2a1a2a', '#1a1a1a', '#3a2a2a'] : [sc, p, sc];
          Pyr(-0.5, -3.2, 0, 3.2, 3.2, 10, cs[0]); Pyr(0, 0, 0, 4, 4, 16, cs[1]); Pyr(0.5, 3.4, 0, 3, 3, 8, cs[2]);
          if (o.obsidian) { ctx.save(); ctx.shadowColor = '#ff4a1a'; ctx.shadowBlur = 5; A.line(ctx, [0, -13, 0, -2], '#ff6a1a', 0.8); ctx.restore(); }
          break;
        }
        case 'organic': {
          if (o.grove) { A.drawTree(ctx, 0, 0, 1.15, 'oak', '#3a8a2a'); OS(1.12, -0.7, 0.7, 0, 2.4, dkDoor); C(ctx, 2, -11, 0.9, '#ffe04a', 4); }
          else if (o.flower) { B(0, 0, 0, 1.2, 1.2, 9, '#3a9a3a'); for (const [df, dl] of [[-2.2, 0], [2.2, 0], [0, -2.2], [0, 2.2]]) B(df, dl, 9, 2.4, 2.4, 1.6, k % 2 ? p : sc); B(0, 0, 9.4, 2.2, 2.2, 1.8, '#ffe04a'); }
          else if (o.burrow) { B(0, 0, 0, 11, 11, 2.4, '#6aa848'); B(0, 0, 2.4, 8, 8, 2, '#6aa848'); B(0, 0, 4.4, 4.6, 4.6, 1.4, '#7ab858'); OS(5.52, -1.6, 1.6, 0, 2.3, p); OS(5.53, 0.6, 0.9, 0.9, 1.3, '#f2c230'); B(-2, -2, 5.8, 1.2, 1.2, 2.4, '#8a6a5a'); }
          else if (o.web) { ctx.beginPath(); ctx.ellipse(0, 0, 6, 8.4, 0, Math.PI, 0); ctx.fillStyle = 'rgba(240,240,240,0.85)'; ctx.fill(); for (let i = -2; i <= 2; i++) A.line(ctx, [0, -8.4, i * 2.5, 0], '#bbb', 0.5); B(0, 0, 0, 2.6, 2.6, 2, '#1a1a1a'); }
          else if (o.trench) { for (const [dl, h] of [[-3.4, 7], [0, 10], [3.4, 6]]) { B(0, dl, 0, 1.8, 1.8, h, '#1a3a4a'); ctx.save(); ctx.shadowColor = '#3affc0'; ctx.shadowBlur = 5; C(ctx, A.isoPX(0, dl), A.isoPY(0, dl, h + 0.8), 1.2, '#3affc0', 5); ctx.restore(); } }
          else { B(0, 0, 0, 10, 10, 2.6, '#7a6a4a'); B(0, 0, 2.6, 6.4, 6.4, 2, '#8a7a5a'); OS(5.02, -1.4, 1.4, 0, 2.2, '#1a1a1a'); }
          break;
        }
      }
    });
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
        const h = 5 * bs;
        A.isoAt(ctx, bx, by, bs, (B, Pyr, Gab, OS) => { B(0, 0, 0, 9.4, 9.4, 5, wall); OS(4.72, -3.4, -2, 1.6, 3.4, '#3a3040'); OS(4.72, 1.4, 2.8, 1.6, 3.4, '#3a3040'); B(0, 0, 4.6, 10, 10, 0.6, D(wall, -0.15)); });
        building(ctx, shape, opt, bx, by - h, bs * 0.95, o.primary, o.secondary, t, i);
      } else building(ctx, shape, opt, bx, by, bs, o.primary, o.secondary, t, i);
    }
    if (o.walls) {
      const hw = A.TW * 0.46 * s, hh = A.TH * 0.46 * s, wy = cy + 2 * s;
      const pts = [[cx - hw, wy], [cx, wy + hh], [cx + hw, wy]];
      for (let i = 0; i < 2; i++) { const [x1, y1] = pts[i], [x2, y2] = pts[i + 1]; P(ctx, [x1, y1, x2, y2, x2, y2 - 4 * s, x1, y1 - 4 * s], i ? '#8a8a92' : '#a8a8b0'); P(ctx, [x1, y1 - 4 * s, x2, y2 - 4 * s, x2 + 1.6 * s, y2 - 5 * s, x1 + 1.6 * s, y1 - 5 * s], '#c8c8d0'); }
      for (const [x, y] of pts) A.isoAt(ctx, x, y, s, (B) => { B(0, 0, 0, 3.6, 3.6, 7, '#9a9aa2'); for (const [df, dl] of [[-1.2, -1.2], [1.2, -1.2], [-1.2, 1.2], [1.2, 1.2]]) B(df, dl, 7, 1, 1, 1.2, '#9a9aa2'); });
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
  function tent(ctx, x, y, s, c, h) { h = h || 9; A.isoAt(ctx, x, y, s, (B, Pyr) => { Pyr(0, 0, 0, 9, 9, h, c); }); P(ctx, [x - 1.5 * s, y + 2.6 * s, x - 0.3 * s, y - 1.6 * s, x + 0.9 * s, y + 3 * s], '#2a1a10'); }
  function fire(ctx, x, y, s, t, c1, c2) {
    const fl = 0.8 + Math.sin(t * 11) * 0.15 + Math.sin(t * 7.3) * 0.1;
    A.isoAt(ctx, x, y, s, (B) => { B(0, 0, 0, 6, 1.3, 1.3, '#4a2a10'); B(0, 0, 1.3, 1.3, 6, 1.3, '#5a3418'); for (const [df, dl] of [[-3.4, -2], [3.4, -2], [-3.4, 2], [3.4, 2], [0, 3.6], [0, -3.6]]) B(df * 0.8, dl * 0.8, 0, 1.4, 1.4, 1, '#7a7a80'); });
    ctx.save(); ctx.shadowColor = c1 || '#ff7a1a'; ctx.shadowBlur = 8 * s;
    P(ctx, [x - 2.6 * s, y, x, y - 7 * s * fl, x + 2.6 * s, y], c1 || '#ff7a1a'); P(ctx, [x - 1.3 * s, y, x, y - 4 * s * fl, x + 1.3 * s, y], c2 || '#ffe04a'); ctx.restore();
  }
  function flag(ctx, x, y, s, t, c, mark) {
    A.line(ctx, [x, y, x, y - 22 * s], '#3a2a1a', 1.3 * s);
    const wv = Math.sin(t * 3) * 1.2 * s;
    P(ctx, [x, y - 22 * s, x + 9 * s, y - 20 * s + wv, x + 8 * s, y - 14 * s + wv, x, y - 15 * s], c);
    if (mark) C(ctx, x + 4 * s, y - 18 * s + wv * 0.6, 1.8 * s, mark, 6);
  }
  function stakes(ctx, cx, cy, s, c1, c2, n) { for (let i = -(n || 4); i <= (n || 4); i++) { const x = cx + i * 3.2 * s, y = cy + (8 - Math.abs(i) * 1.6) * s; A.isoAt(ctx, x, y, s, (B, Pyr) => { B(0, 0, 0, 1.6, 1.6, 5.5, i % 2 ? c1 : c2); Pyr(0, 0, 5.5, 1.6, 1.6, 2, i % 2 ? c1 : c2); }); } }
  function rock(ctx, x, y, s, r, c) { A.isoAt(ctx, x, y, s, (B) => { B(0, 0, 0, r * 1.2, r * 1.2, r * 0.7, c); B(-r * 0.1, r * 0.15, r * 0.7, r * 0.8, r * 0.75, r * 0.4, D(c, 0.05)); B(-r * 0.2, -r * 0.1, r * 1.1, r * 0.4, r * 0.4, r * 0.25, D(c, 0.1)); }); }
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
    const glowW = fn => { ctx.save(); ctx.shadowColor = '#ffd86a'; ctx.shadowBlur = 6; fn(); ctx.restore(); };
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    A.ell(ctx, 0, 1, 11, 4, 'rgba(0,0,0,0.2)');
    let top = -30;
    const so = A.solid(0);
    A.isoAt(ctx, 0, 0, 1, (B, Pyr, Gab, OS, OF) => {
      switch (shape) {
        case 'obelisk': B(0, 0, 0, 8, 8, 2.4, dk); B(0, 0, 2.4, 4.4, 4.4, 24, st); Pyr(0, 0, 26.4, 4.4, 4.4, 5, gold); top = -34; break;
        case 'ziggurat': for (let i = 0; i < 4; i++) B(0, 0, i * 5.5, 17 - i * 3.6, 17 - i * 3.6, 5.5, i % 2 ? st : D(st, -0.08)); OS(8.52, -1.4, 1.4, 0, 4, '#3a2a1a'); B(0, 0, 22, 3.2, 3.2, 5, p); top = -30; break;
        case 'pagoda': B(0, 0, 0, 7, 7, 26, D(p, 0.1)); for (let i = 0; i < 4; i++) { const z = 5 + i * 6, w = 15 - i * 2.4; B(0, 0, z, w, w, 1.2, dk); Pyr(0, 0, z + 1.2, w * 0.8, w * 0.8, 2, dk); } B(0, 0, 29, 0.9, 0.9, 6, gold); top = -37; break;
        case 'gate': B(0, -8, 0, 2.6, 2.6, 22, p); B(0, 8, 0, 2.6, 2.6, 22, p); B(0, 0, 16.5, 2, 18, 1.8, p); B(0, 0, 22, 3.4, 24, 2.2, dk); top = -27; break;
        case 'columns': B(0, 0, 0, 12, 24, 2, st); for (const f of [-4, 4]) for (const l of [-9.5, -4.75, 0, 4.75, 9.5]) B(f, l, 2, 2, 2, 15, '#f0ece2'); B(0, 0, 17, 12, 24, 1.6, st); Pyr(0, 0, 18.6, 12, 24, 6, p); top = -27; break;
        case 'tree': B(0, 0, 0, 4, 4, 14, '#6a4a2a'); B(0, 0, 12, 15, 15, 8, D(p, -0.05)); B(-3, 3, 19, 7, 7, 5, D(p, 0.05)); B(1.5, -1.5, 20, 9, 9, 7 + Math.sin(t * 1.4) * 0.3, p); top = -30; break;
        case 'tower': B(0, 0, 0, 8, 8, 28, st); OS(4.02, -1, 1, 18, 21, '#2a2a3a'); OF(4.02, -1, 1, 10, 13, '#2a2a3a'); B(0, 0, 28, 9.4, 9.4, 1, D(st, -0.1)); Pyr(0, 0, 29, 9.4, 9.4, 8, p); top = -39; break;
        case 'spire': Pyr(0, -8, 0, 3.4, 3.4, 16, dk); B(0, 0, 0, 8, 8, 8, dk); Pyr(0, 0, 8, 8, 8, 32, dk); Pyr(0, 8, 0, 3.4, 3.4, 16, D(dk, 0.05)); top = -42; break;
        case 'dome': B(0, 0, 0, 18, 18, 9, st); OS(9.02, -1.6, 1.6, 0, 5, '#3a2a1a'); B(0, 0, 9, 14, 14, 4, p); B(0, 0, 13, 10, 10, 3, p); B(0, 0, 16, 5.6, 5.6, 2.2, p); B(0, 0, 18.2, 1, 1, 4, gold); top = -24; break;
        case 'lighthouse': B(0, 0, 0, 9, 9, 3, '#a8a8b0'); B(0, 0, 3, 7, 7, 21, '#f0f0f0'); for (const z of [7, 15]) { OS(3.52, -3.5, 3.5, z, z + 3, p); OF(3.52, -3.5, 3.5, z, z + 3, D(p, -0.2)); } B(0, 0, 24, 6, 6, 5, '#3a3a44'); glowW(() => OS(3.03, -2, 2, 25, 28, '#fff6b0')); Pyr(0, 0, 29, 7, 7, 3, p); top = -33; break;
        case 'totem': for (let i = 0; i < 4; i++) { const c = i % 2 ? p : sc; B(0, 0, i * 7, 7, 7, 7, c); OF(3.52, -2.4, -1, i * 7 + 3.6, i * 7 + 5, '#111'); OF(3.52, 1, 2.4, i * 7 + 3.6, i * 7 + 5, '#111'); OF(3.52, -1.6, 1.6, i * 7 + 1.2, i * 7 + 2, '#fff'); } B(0, -6, 19, 2, 6, 2.4, p); B(0, 6, 19, 2, 6, 2.4, p); top = -32; break;
        case 'anvil': B(0, 0, 0, 10, 10, 2, '#3a3a44'); B(0, 0, 2, 6, 6, 6, '#4a4a54'); B(0, 0, 8, 7, 16, 4.6, '#6a6a74'); Pyr(0, 9.5, 8.6, 3.6, 3.6, 3.4, '#6a6a74'); glowW(() => OS(3.52, -2, 0, 9, 11.5, '#ff7a1a')); { const k = (t * 1.3) % 1; C(ctx, 4, -16 - k * 12, 1.2, '#ffb030', 5); } top = -18; break;
        case 'crystal': Pyr(-1, -6, 0, 5, 5, 18, D(p, 0.2)); Pyr(1, 6, 0, 5, 5, 15, D(sc, 0.1)); Pyr(0, 0, 0, 7, 7, 30, p); top = -32; break;
        case 'stones': for (const [f, l, h] of [[-4, -9, 14], [3, -5, 17], [3, 5, 16], [-4, 9, 14]]) B(f, l, 0, 3.4, 3.4, h, '#a8a8a0'); B(3, 0, 16.5, 3.6, 14, 2.4, '#9a9a92'); top = -22; break;
        case 'ship': B(0, 0, 0, 22, 9, 4.5, '#6a4a2a'); OS(4.52, -11, 11, 2, 3, sc); Pyr(13, 0, 0, 5, 9, 4.5, '#6a4a2a'); B(0, 0, 4.5, 1.2, 1.2, 22, '#4a3020'); { const k = (t * 1.6) % 1; ctx.save(); ctx.globalAlpha = 0.8 * (1 - k); C(ctx, -4, -8 - k * 14, 2 + k * 2, '#ff8a2a', 6); ctx.restore(); } break;
        case 'skull': B(0, 0, 0, 12, 12, 6, '#ece6d2'); B(0, 0, 6, 15, 15, 12, '#ece6d2'); OF(7.52, -5.5, -1.5, 10, 14, '#1a1a1a'); OF(7.52, 1.5, 5.5, 10, 14, '#1a1a1a'); OF(7.52, -1, 1, 7.5, 9.5, '#3a3a3a'); OS(7.52, -4, 4, 2.5, 4, '#bdb6a0');
          ctx.save(); ctx.globalAlpha = 0.6 + Math.sin(t * 3) * 0.3; OF(7.53, -4.4, -2.6, 11, 13, p); OF(7.53, 2.6, 4.4, 11, 13, p); ctx.restore(); top = -26; break;
        case 'shell': ctx.beginPath(); ctx.moveTo(-12, 0); ctx.quadraticCurveTo(-12, -24, 0, -26); ctx.quadraticCurveTo(12, -24, 12, 0); ctx.closePath(); ctx.fillStyle = '#f8e0d0'; ctx.fill(); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -26); ctx.quadraticCurveTo(12, -24, 12, 0); ctx.closePath(); ctx.fillStyle = '#e8c8b8'; ctx.fill(); for (let i = -2; i <= 2; i++) A.line(ctx, [0, -2, i * 5, -22 + Math.abs(i) * 3], '#e0b8a8', 1); top = -28; break;
        default: B(0, 0, 0, 4, 4, 26, st); Pyr(0, 0, 26, 4, 4, 4, gold); top = -32;
      }
    });
    if (shape === 'ship') { const mx = A.isoPX(0, 0), my = -26; P(ctx, [mx + 0.6, my, mx + 10, my + 9, mx + 0.6, my + 14], sc); }
    if (shape === 'lighthouse') { ctx.save(); ctx.globalAlpha = 0.25 + Math.max(0, Math.sin(t * 2)) * 0.35; P(ctx, [0, -26, 30 * Math.cos(t), -30, 30 * Math.cos(t), -22], '#fff6b0'); ctx.restore(); }
    A.solidRestore(so);
    // every wonder wears a glowing keystone
    const pulse = 0.6 + Math.sin(t * 2.4) * 0.25;
    ctx.save(); ctx.globalAlpha = pulse; const gr = ctx.createRadialGradient(0, top, 0, 0, top, 7); gr.addColorStop(0, '#fffbe0'); gr.addColorStop(1, 'rgba(255,230,120,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, top, 7, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    P(ctx, [0, top - 3, 2, top, 0, top + 3, -2, top], gold);
    ctx.restore();
  };

  // ---- a camp grown bigger: palisades, a watchtower, braziers, the Warlord's banner ----
  A.drawCampTier = function (ctx, cx, cy, s, tier, t) {
    if (!tier || tier < 2) return;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
    const so = A.solid(0), wood = '#6a4a2a', dark = '#3a2614';
    A.isoAt(ctx, 0, 0, 1, (B, Pyr) => {
      // sharpened stakes along the two front edges
      for (let i = -3; i <= 3; i++) { B(11, i * 3.2, 0, 1.4, 1.4, 5 + (i & 1), wood); Pyr(11, i * 3.2, 5 + (i & 1), 1.4, 1.4, 1.6, D(wood, 0.15)); }
      for (let i = -3; i <= 3; i++) { if (i === 0) continue; B(i * 3.2, 11, 0, 1.4, 1.4, 5 + (i & 1), D(wood, -0.05)); Pyr(i * 3.2, 11, 5 + (i & 1), 1.4, 1.4, 1.6, D(wood, 0.1)); }
      if (tier >= 3) { // a watchtower at the back corner
        for (const [f, l] of [[-12, -12], [-12, -7], [-7, -12], [-7, -7]]) B(f, l, 0, 1, 1, 15, dark);
        B(-9.5, -9.5, 14, 7, 7, 1.2, wood); B(-9.5, -9.5, 15.2, 7, 7, 2, D(wood, -0.1)); Pyr(-9.5, -9.5, 17.2, 8, 8, 4, '#8a3a1a');
      }
      if (tier >= 4) { // braziers by the gate
        for (const l of [-5, 5]) { B(12.5, l, 0, 2.4, 2.4, 3.6, '#4a4a50'); B(12.5, l, 3.6, 3.2, 3.2, 1, '#2a2a30'); }
      }
    });
    A.solidRestore(so);
    const flag = (x, y, h, col) => { A.line(ctx, [x, y, x, y - h], dark, 1.1); P(ctx, [x, y - h, x + 7 + Math.sin(t * 4 + x) * 1.2, y - h + 2.5, x, y - h + 5], col); };
    if (tier >= 2) flag(13, -6, 18, '#a82a1a');
    if (tier >= 3) flag(-14, -20, 12, '#c8b030');
    if (tier >= 4) { for (const [x, y] of [[9, 2], [9, 8]]) { const k = 0.7 + Math.sin(t * 9 + x) * 0.3; C(ctx, x + 3, y - 7 * k - 3, 2.2 * k, '#ff8a1a', 6); C(ctx, x + 3, y - 6 * k - 3, 1.2, '#ffe080', 4); } flag(-13, 6, 16, '#2a2a2a'); }
    if (tier >= 5) { // the Warlord's great skull standard
      A.line(ctx, [0, -2, 0, -34], dark, 1.6);
      P(ctx, [-8, -34, 8, -34, 7, -24 + Math.sin(t * 3) * 1, -7, -24 + Math.sin(t * 3 + 1) * 1], '#1a1a1a');
      C(ctx, 0, -30, 2.6, '#ece6d2', 6); P(ctx, [-1.6, -30.5, -0.4, -30.5, -1, -29.4], '#1a1a1a'); P(ctx, [0.4, -30.5, 1.6, -30.5, 1, -29.4], '#1a1a1a');
      P(ctx, [-3, -35, -1.5, -38.5, 0, -35.5, 1.5, -38.5, 3, -35], '#f2c230');
    }
    ctx.restore();
  };

  // ---- task wonders: the deed sets the building, the faction's own style dresses it ----
  // style is the faction's wonder shape; p and sc its colours
  A.drawMonument = function (ctx, x, y, s, id, style, p, sc, t) {
    const gold = '#f2c230', st = '#d8d0c0', dk = D(p, -0.3), lt = D(p, 0.2);
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    A.ell(ctx, 0, 2, 15, 6, 'rgba(0,0,0,0.22)');
    const so = A.solid(0);
    let top = -34;
    // the roof each people builds: eaves, domes, spires, crystals, leaves...
    const roof = (B, Pyr, f, l, z, w, d) => {
      switch (style) {
        case 'pagoda': B(f, l, z, w + 3, d + 3, 1, dk); Pyr(f, l, z + 1, w + 1.5, d + 1.5, 2.4, dk); B(f, l, z + 3.4, w * 0.6, d * 0.6, 2.6, lt); B(f, l, z + 6, w * 0.6 + 2.4, d * 0.6 + 2.4, 0.8, dk); Pyr(f, l, z + 6.8, w * 0.6 + 1, d * 0.6 + 1, 3, dk); return z + 10;
        case 'dome': case 'shell': B(f, l, z, w * 0.85, d * 0.85, 2.4, p); B(f, l, z + 2.4, w * 0.62, d * 0.62, 2.2, p); B(f, l, z + 4.6, w * 0.36, d * 0.36, 1.8, lt); B(f, l, z + 6.4, 0.9, 0.9, 3, gold); return z + 9.4;
        case 'spire': case 'skull': Pyr(f, l, z, w, d, 14, dk); Pyr(f + w / 2 - 1, l - d / 2 + 1, z, 2, 2, 7, dk); Pyr(f - w / 2 + 1, l + d / 2 - 1, z, 2, 2, 7, dk); return z + 14;
        case 'crystal': Pyr(f, l, z, w * 0.7, d * 0.7, 11, lt); Pyr(f + 2, l - 2.5, z, 2.6, 2.6, 6, D(sc, 0.15)); return z + 11;
        case 'tree': B(f, l, z, w + 2, d + 2, 4, D('#4a8a3a', 0)); B(f - 1, l + 1, z + 4, w * 0.7, d * 0.7, 3.4, '#5aa04a'); return z + 7.4;
        case 'ziggurat': for (let i = 0; i < 3; i++) B(f, l, z + i * 2, w + 2 - i * 2.6, d + 2 - i * 2.6, 2, i % 2 ? st : D(st, -0.08)); B(f, l, z + 6, 2.4, 2.4, 2.4, p); return z + 8.4;
        case 'columns': case 'gate': B(f, l, z, w + 1.5, d + 1.5, 1.4, st); Pyr(f, l, z + 1.4, w + 1.5, d + 1.5, 3.4, D(st, -0.06)); return z + 4.8;
        case 'obelisk': B(f, l, z, w, d, 1, st); B(f, l, z + 1, 2.4, 2.4, 9, st); Pyr(f, l, z + 10, 2.4, 2.4, 3, gold); return z + 13;
        case 'totem': for (let i = 0; i < 2; i++) B(f, l, z + i * 3.4, 3.4, 3.4, 3.4, i % 2 ? sc : p); Pyr(f, l, z + 6.8, 5, 5, 2, dk); return z + 8.8;
        case 'lighthouse': B(f, l, z, 3.4, 3.4, 4, '#f0f0f0'); B(f, l, z + 4, 4.2, 4.2, 2.4, '#fff6b0'); Pyr(f, l, z + 6.4, 4.4, 4.4, 2.6, p); return z + 9;
        case 'ship': B(f, l, z, w, d, 1, dk); B(f, l, z + 1, 0.9, 0.9, 11, '#4a3020'); return z + 12;
        case 'anvil': B(f, l, z, w + 1, d + 1, 2, '#4a4a54'); B(f, l, z + 2, w * 0.5, d * 0.5, 3, '#6a6a74'); return z + 5;
        case 'stones': B(f, l, z, w + 1, d + 1, 1.6, '#9a9a92'); return z + 1.6;
        case 'tower': Pyr(f, l, z, w + 1, d + 1, 10, p); return z + 10;
        default: Pyr(f, l, z, w + 1, d + 1, 5, p); return z + 5;
      }
    };
    A.isoAt(ctx, 0, 0, 1, (B, Pyr, Gab, OS, OF) => {
      // a plinth in the people's stone
      if (style === 'ziggurat') { B(0, 0, 0, 22, 22, 2, D(st, -0.1)); B(0, 0, 2, 18, 18, 2, st); }
      else if (style === 'stones' || style === 'totem') B(0, 0, 0, 20, 20, 1.6, '#8a8a80');
      else B(0, 0, 0, 20, 20, 2.4, D(st, -0.08));
      let z = 2.4, h;
      switch (id) {
        case 'skywatch': // an observatory tower with a dome and a telescope
          B(0, 0, z, 10, 10, 15, st); OF(5.02, -1.5, 1.5, z + 6, z + 10, '#2a2a3a'); h = roof(B, Pyr, 0, 0, z + 15, 10, 10);
          B(1, -3, z + 15.5, 2, 9, 2, '#6a6a74'); top = -(h + 8); break;
        case 'bloodgate': // a great gate with crossed blades on the lintel
          B(0, -7.5, z, 4, 4, 18, p); B(0, 7.5, z, 4, 4, 18, p); B(0, 0, z + 18, 5, 20, 3, dk); h = roof(B, Pyr, 0, 0, z + 21, 5, 20);
          OF(2.52, -5, 5, z + 18.6, z + 20.6, '#a82a1a'); top = -(h + 6); break;
        case 'herostatue': { // a pedestal and a hero with a raised blade
          B(0, 0, z, 10, 10, 6, st); OF(5.02, -3, 3, z + 2, z + 4, gold);
          const m = D(sc, -0.15), bz = z + 6; B(0, -1.4, bz, 2, 2, 6, m); B(0, 1.4, bz, 2, 2, 6, m); B(0, 0, bz + 6, 3, 5.4, 6, m); B(0, 0, bz + 12, 3, 3, 3, D(m, 0.1));
          B(0, 3.6, bz + 10, 1.6, 1.6, 5, m); B(0, 3.6, bz + 15, 0.8, 0.8, 9, '#e8eef4'); B(0, -3.4, bz + 7, 1.6, 4, 4, p); top = -(bz + 26); break; }
        case 'treasury': // a squat vault heaped with gold
          B(0, 0, z, 14, 14, 9, D(p, -0.1)); OF(7.02, -2.5, 2.5, z, z + 6, '#3a2a10'); B(0, 0, z + 9, 15, 15, 1.4, gold); h = roof(B, Pyr, 0, 0, z + 10.4, 12, 12);
          B(5, 7, z, 4, 4, 2, gold); B(5, 7, z + 2, 2.6, 2.6, 1.4, D(gold, 0.15)); B(-6, 7, z, 3, 3, 1.6, gold); top = -(h + 6); break;
        case 'bazaar': // a long hall with striped awnings
          B(0, 0, z, 12, 18, 8, st); for (const l of [-6, 0, 6]) { B(6.5, l, z + 4, 3, 5, 0.8, l ? p : sc); } h = roof(B, Pyr, 0, 0, z + 8, 12, 18);
          for (const l of [-6, 0, 6]) OF(6.02, l - 1.5, l + 1.5, z, z + 3.6, '#3a2a1a'); top = -(h + 6); break;
        case 'library': // a colonnaded hall of books
          B(0, 0, z, 12, 16, 1.2, st); for (const l of [-6, -2, 2, 6]) B(5, l, z + 1.2, 1.6, 1.6, 9, '#f0ece2'); B(-1, 0, z + 1.2, 8, 15, 9, D(p, -0.05)); B(0, 0, z + 10.2, 12, 16, 1.4, st);
          h = roof(B, Pyr, 0, 0, z + 11.6, 12, 16); for (const [l, c] of [[-4, '#a82a1a'], [-2.6, '#2a5aa8'], [-1.2, '#2a8a4a']]) OF(3.02, l, l + 1.2, z + 2, z + 6, c); top = -(h + 6); break;
        case 'garden': // terraced beds and a great tree
          B(0, 0, z, 16, 16, 2.4, '#6a4a2a'); B(0, 0, z + 2.4, 15, 15, 0.6, '#5aa04a'); B(0, 0, z + 3, 3, 3, 9, '#6a4a2a');
          B(0, 0, z + 11, 12, 12, 6, D('#4a9a3a', 0)); B(-2, 2, z + 16, 7, 7, 4, '#6ac050'); B(1.5, -1.5, z + 17, 8, 8, 4 + Math.sin(t * 1.4) * 0.3, '#5ab04a'); h = z + 21;
          if (style !== 'tree') roof(B, Pyr, -6, 6, z + 3, 3, 3);
          top = -(h + 6); break;
        case 'concord': // a shrine with a peace bell
          B(0, 0, z, 9, 9, 9, st); OF(4.52, -1.6, 1.6, z, z + 5, '#3a2a1a'); h = roof(B, Pyr, 0, 0, z + 9, 9, 9);
          B(0, 0, h, 0.8, 0.8, 4, '#6a4a2a'); top = -(h + 9); break;
        case 'trophy': // a hall crowned with a great horned skull
          B(0, 0, z, 13, 15, 9, D(p, -0.12)); h = roof(B, Pyr, 0, 0, z + 9, 13, 15);
          B(6.6, 0, z + 4, 1.6, 5, 4, '#ece6d2'); OF(7.42, -1.6, -0.4, z + 5.6, z + 6.8, '#1a1a1a'); OF(7.42, 0.4, 1.6, z + 5.6, z + 6.8, '#1a1a1a');
          B(6.6, -4, z + 7, 1, 2.4, 1, '#ece6d2'); B(6.6, 4, z + 7, 1, 2.4, 1, '#ece6d2'); top = -(h + 6); break;
        case 'apex': // the people's greatest work: tall, gilded, crowned in light
          B(0, 0, z, 18, 18, 4, st); B(0, 0, z + 4, 13, 13, 14, p); for (const l of [-5, 0, 5]) OF(6.52, l - 1, l + 1, z + 6, z + 14, '#fff2b0'); B(0, 0, z + 18, 15, 15, 1.6, gold);
          h = roof(B, Pyr, 0, 0, z + 19.6, 13, 13); B(0, 0, h, 1.4, 1.4, 6, gold); top = -(h + 12); break;
        default: B(0, 0, z, 6, 6, 20, st); top = -30;
      }
    });
    if (style === 'ship' && id !== 'garden') P(ctx, [0.6, top + 4, 9, top + 12, 0.6, top + 16], sc);
    if (id === 'concord') { const k = Math.sin(t * 2) * 0.12; ctx.save(); ctx.translate(0, top + 4); ctx.rotate(k); P(ctx, [-3, 0, 3, 0, 2.2, -5, -2.2, -5], gold); C(ctx, 0, 0.6, 1, D(gold, -0.3), 4); ctx.restore(); }
    A.solidRestore(so);
    // every wonder glows at its peak
    const pulse = 0.55 + Math.sin(t * 2.4) * 0.25;
    ctx.save(); ctx.globalAlpha = pulse; const gr = ctx.createRadialGradient(0, top, 0, 0, top, 8); gr.addColorStop(0, '#fffbe0'); gr.addColorStop(1, 'rgba(255,230,120,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, top, 8, 0, Math.PI * 2); ctx.fill(); ctx.restore();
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
      case 'sparkle': case 'stars': { const r = (p.kind === 'stars' ? 1.6 : 2.4) * s * (0.6 + a * 0.4); P(ctx, [x, y - r * 2, x + r * 0.4, y - r * 0.4, x + r * 2, y, x + r * 0.4, y + r * 0.4, x, y + r * 2, x - r * 0.4, y + r * 0.4, x - r * 2, y, x - r * 0.4, y - r * 0.4], c); break; }
      case 'ember': { const a0 = ctx.globalAlpha; ctx.globalAlpha = a0 * 0.3; C(ctx, x, y, (1.4 * s) * 2.4, c, 5); ctx.globalAlpha = a0; C(ctx, x, y, 1.4 * s, c, 5); } break;
      case 'snow': C(ctx, x, y, 1.3 * s, '#ffffff', 5); break;
      case 'petal': P(ctx, [x - 2 * s, y, x, y - 1.2 * s, x + 2 * s, y, x, y + 1.2 * s], c); break;
      case 'bubble': ctx.strokeStyle = c; ctx.lineWidth = 0.8 * s; ctx.beginPath(); ctx.arc(x, y, 1.8 * s, 0, Math.PI * 2); ctx.stroke(); break;
      case 'smoke': C(ctx, x, y, (1.5 + p.age / p.life * 3) * s, c, 7); break;
      case 'lightning': A.line(ctx, [x, y - 8 * s, x + 3 * s, y - 3 * s, x - 1 * s, y - 2 * s, x + 2 * s, y + 4 * s], c, 1.2 * s); break;
      case 'spores': { const a0 = ctx.globalAlpha; ctx.globalAlpha = a0 * 0.3; C(ctx, x, y, (1.1 * s) * 2.4, c, 5); ctx.globalAlpha = a0; C(ctx, x, y, 1.1 * s, c, 5); } break;
      case 'leaves': P(ctx, [x - 2 * s, y, x, y - 1.5 * s, x + 2 * s, y, x, y + 0.6 * s], c); break;
      case 'runes': ctx.strokeStyle = c; ctx.lineWidth = 0.9 * s; ctx.beginPath(); ctx.moveTo(x - 2 * s, y + 2 * s); ctx.lineTo(x, y - 2 * s); ctx.lineTo(x + 2 * s, y + 2 * s); ctx.moveTo(x - 1 * s, y); ctx.lineTo(x + 1 * s, y); ctx.stroke(); break;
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
