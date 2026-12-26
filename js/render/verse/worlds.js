/* Other-Verse worlds, the land itself: the sides of each region's land blocks (A.VSIDE), the pattern on their tops
   (A.VGROUND), the region's water (A.VWATER), what grows or stands on its forest tiles (A.VTREE) and its mountain
   tiles (A.VMTN). The regions are listed in js/data/verse/worlds.js (SL.VERSE_TERRAIN); art_world.js and view.js
   call these registries when a tile belongs to one of them.
   Tops are drawn in screen space on the tile's diamond, with (u, v) running -1..1 across it (u to the lower right,
   v to the lower left). Props are lists of blocks in the unit item format (art_verse.js), with 'p' the region's colour. */
(function (SL) {
  'use strict';
  const U = SL.U, A = SL.Art;
  const P = A.poly, D = (c, a) => U.shade(c, a), MX = (a, b, k) => U.mix(a, b, k);
  // a point on a tile top: u to the lower-right corner, v to the lower-left one
  const top = (cx, cy, hw, hh) => {
    const pt = (u, v) => [cx + (u - v) * hw / 2, cy + (u + v) * hh / 2];
    return {
      pt,
      quad: (ctx, u0, v0, u1, v1, c) => P(ctx, [...pt(u0, v0), ...pt(u1, v0), ...pt(u1, v1), ...pt(u0, v1)], c),
      poly: (ctx, uvs, c) => { const a = []; for (let i = 0; i < uvs.length; i += 2) a.push(...pt(uvs[i], uvs[i + 1])); P(ctx, a, c); },
      line: (ctx, uvs, c, w) => { const a = []; for (let i = 0; i < uvs.length; i += 2) a.push(...pt(uvs[i], uvs[i + 1])); A.line(ctx, a, c, w); },
      ell: (ctx, u, v, rx, ry, c) => { const [x, y] = pt(u, v); A.ell(ctx, x, y, rx, ry, c); },
    };
  };
  const alpha = (ctx, a, fn) => { const o = ctx.globalAlpha; ctx.globalAlpha = o * a; fn(); ctx.globalAlpha = o; };
  const glow = (ctx, c, b, fn) => { ctx.save(); ctx.shadowColor = c; ctx.shadowBlur = b; fn(); ctx.restore(); };
  const rr = (r, a, b) => a + r() * (b - a);

  // ============================================================== the sides of a land block
  // (ctx, cx, cy, hw, hh, d, col, top, r, s, L, Rt): paint both faces; return false to leave off the grassy lip.
  // a point on the left face (k 0..1 from the left corner to the front one, z 0..1 down) and on the right face
  const faces = (cx, cy, hw, hh, d) => ({ pL: (k, z) => [cx - hw + k * hw, cy + k * hh + z * d], pR: (k, z) => [cx + k * hw, cy + hh - k * hh + z * d] });
  function fill2(ctx, L, Rt, cl, cr, cy, hh, d) {
    P(ctx, L, cl); P(ctx, Rt, cr);
    if (ctx.createLinearGradient) { const g = ctx.createLinearGradient(0, cy, 0, cy + hh + d); g.addColorStop(0, 'rgba(255,255,255,0.08)'); g.addColorStop(1, 'rgba(0,8,20,0.3)'); P(ctx, L, g); P(ctx, Rt, g); }
  }
  const seam = (ctx, F, z, c, w) => A.line(ctx, [...F.pL(0, z), ...F.pL(1, z), ...F.pR(1, z)], c, w);
  const vseam = (ctx, F, k, z0, z1, c, w) => { if (k < 1) A.line(ctx, [...F.pL(k, z0), ...F.pL(k, z1)], c, w); else A.line(ctx, [...F.pR(k - 1, z0), ...F.pR(k - 1, z1)], c, w); }; // k 0..2 across both faces
  const sideDot = (ctx, F, k, z, r, c) => { const [x, y] = k < 1 ? F.pL(k, z) : F.pR(k - 1, z); A.ell(ctx, x, y, r, r * 0.8, c); };
  // a face of courses of blocks (stone, concrete, masonry): rows of seams, staggered joints
  function courses(ctx, F, rows, per, c, w) {
    for (let i = 1; i < rows; i++) seam(ctx, F, i / rows, c, w);
    for (let i = 0; i < rows; i++) for (let j = 1; j < per * 2; j++) { const k = (j + (i % 2) * 0.5) / per; if (k < 2) vseam(ctx, F, k, i / rows, (i + 1) / rows, c, w); }
  }
  const SIDE = A.VSIDE = {
    // New York: grey concrete with a pale curb along the top
    concrete(ctx, cx, cy, hw, hh, d, col, tp, r, s, L, Rt) { const F = faces(cx, cy, hw, hh, d); fill2(ctx, L, Rt, '#9a9ca2', '#7a7c82', cy, hh, d); alpha(ctx, 0.35, () => courses(ctx, F, 3, 3, '#4a4c52', 0.6 * s)); alpha(ctx, 0.8, () => { P(ctx, [...F.pL(0, 0), ...F.pL(1, 0), ...F.pR(1, 0), ...F.pR(1, 0.16), ...F.pL(1, 0.16), ...F.pL(0, 0.16)], '#c8cad0'); }); return false; },
    redstone(ctx, cx, cy, hw, hh, d, col, tp, r, s, L, Rt) { const F = faces(cx, cy, hw, hh, d); fill2(ctx, L, Rt, '#a05a42', '#7a3e2e', cy, hh, d); alpha(ctx, 0.45, () => { seam(ctx, F, 0.33, '#5a2a1e', 1.4 * s); seam(ctx, F, 0.7, '#c87a5a', 1 * s); }); return false; },
    goldstone(ctx, cx, cy, hw, hh, d, col, tp, r, s, L, Rt) { const F = faces(cx, cy, hw, hh, d); fill2(ctx, L, Rt, '#c09a58', '#987434', cy, hh, d); alpha(ctx, 0.8, () => { seam(ctx, F, 0.42, '#ffd860', 0.9 * s); for (let i = 0; i < 3; i++) vseam(ctx, F, 0.3 + i * 0.6, 0.42, 1, '#ffe890', 0.6 * s); }); return true; },
    // a rock adrift: dark stone with a ragged underside hanging below
    asteroid(ctx, cx, cy, hw, hh, d, col, tp, r, s, L, Rt) {
      const F = faces(cx, cy, hw, hh, d), a = [], n = 9;
      for (let i = 0; i <= n; i++) { const k = i / n * 2, [x, y] = k <= 1 ? F.pL(k, 1) : F.pR(k - 1, 1); a.push(x, y + (i === 0 || i === n ? 0 : (1.5 + r() * 4.5) * s)); }
      P(ctx, [...F.pL(0, 0.6), ...a, ...F.pR(1, 0.6)], '#3a3640');
      fill2(ctx, L, Rt, '#6a6470', '#4c4654', cy, hh, d);
      alpha(ctx, 0.5, () => { for (let i = 0; i < 5; i++) sideDot(ctx, F, 0.15 + r() * 1.7, 0.25 + r() * 0.6, (0.8 + r()) * s, '#2a2630'); seam(ctx, F, 0.5, '#2a2630', 0.6 * s); });
      return false;
    },
    stone(ctx, cx, cy, hw, hh, d, col, tp, r, s, L, Rt) { const F = faces(cx, cy, hw, hh, d); fill2(ctx, L, Rt, '#8a8a92', '#6a6a72', cy, hh, d); alpha(ctx, 0.4, () => courses(ctx, F, 3, 4, '#3a3a42', 0.6 * s)); return true; },
    whitestone(ctx, cx, cy, hw, hh, d, col, tp, r, s, L, Rt) { const F = faces(cx, cy, hw, hh, d); fill2(ctx, L, Rt, '#e8e6e0', '#c4c2bc', cy, hh, d); alpha(ctx, 0.35, () => courses(ctx, F, 3, 3, '#8a8880', 0.6 * s)); return true; },
    // the Death Star's plates: panels, seams and little lights
    metal(ctx, cx, cy, hw, hh, d, col, tp, r, s, L, Rt) {
      const F = faces(cx, cy, hw, hh, d); fill2(ctx, L, Rt, MX('#8a9098', col, 0.3), MX('#646a72', col, 0.3), cy, hh, d);
      alpha(ctx, 0.5, () => { seam(ctx, F, 0.5, '#2a3038', 0.7 * s); for (const k of [0.33, 0.66, 1, 1.33, 1.66]) vseam(ctx, F, k, 0, 1, '#2a3038', 0.6 * s); });
      for (let i = 0; i < 3; i++) sideDot(ctx, F, 0.2 + r() * 1.6, 0.25 + r() * 0.5, 0.5 * s, r() < 0.5 ? '#ff5a4a' : '#e8f4ff');
      return false;
    },
    sandstone(ctx, cx, cy, hw, hh, d, col, tp, r, s, L, Rt) { const F = faces(cx, cy, hw, hh, d); fill2(ctx, L, Rt, '#d0a868', '#ac8448', cy, hh, d); alpha(ctx, 0.45, () => { seam(ctx, F, 0.3, '#e8c890', 1 * s); seam(ctx, F, 0.62, '#8a6438', 1.2 * s); }); return false; },
    whiterock(ctx, cx, cy, hw, hh, d, col, tp, r, s, L, Rt) { const F = faces(cx, cy, hw, hh, d); fill2(ctx, L, Rt, '#dedad0', '#bab6ac', cy, hh, d); alpha(ctx, 0.4, () => { seam(ctx, F, 0.38, '#9a968c', 0.9 * s); seam(ctx, F, 0.72, '#f4f2ec', 0.8 * s); }); return false; },
    // Mordor: black rock in columns with a seam of lava glowing near the foot
    basalt(ctx, cx, cy, hw, hh, d, col, tp, r, s, L, Rt) { const F = faces(cx, cy, hw, hh, d); fill2(ctx, L, Rt, '#3c3632', '#28221f', cy, hh, d); alpha(ctx, 0.45, () => { for (let i = 1; i < 8; i++) vseam(ctx, F, i / 4, 0, 1, '#141110', 0.6 * s); }); glow(ctx, '#ff6a1a', 4 * s, () => alpha(ctx, 0.7, () => seam(ctx, F, 0.78, '#ff7a2a', 0.9 * s))); return false; },
    rust(ctx, cx, cy, hw, hh, d, col, tp, r, s, L, Rt) { const F = faces(cx, cy, hw, hh, d); fill2(ctx, L, Rt, '#8a5a3a', '#663e26', cy, hh, d); alpha(ctx, 0.5, () => { seam(ctx, F, 0.45, '#3a2414', 0.7 * s); for (const k of [0.5, 1, 1.5]) vseam(ctx, F, k, 0, 1, '#3a2414', 0.6 * s); }); for (let i = 0; i < 6; i++) sideDot(ctx, F, 0.1 + r() * 1.8, 0.15 + r() * 0.7, 0.45 * s, '#b0a090'); return false; },
    obsidian(ctx, cx, cy, hw, hh, d, col, tp, r, s, L, Rt) { const F = faces(cx, cy, hw, hh, d); fill2(ctx, L, Rt, '#3a2a3e', '#22162a', cy, hh, d); glow(ctx, '#ff3ab0', 4 * s, () => alpha(ctx, 0.7, () => { const k = 0.2 + r() * 1.5; A.line(ctx, [...(k < 1 ? F.pL(k, 0.1) : F.pR(k - 1, 0.1)), ...(k < 1 ? F.pL(Math.min(1, k + 0.15), 0.5) : F.pR(k - 0.85, 0.5)), ...(k < 1 ? F.pL(k + 0.05, 0.9) : F.pR(k - 0.95, 0.9))], '#ff4ac0', 0.8 * s); })); return false; },
    wraithbone(ctx, cx, cy, hw, hh, d, col, tp, r, s, L, Rt) { const F = faces(cx, cy, hw, hh, d); fill2(ctx, L, Rt, '#e8e0c8', '#c6bc9e', cy, hh, d); alpha(ctx, 0.5, () => { seam(ctx, F, 0.4, '#a89c7a', 0.6 * s); }); glow(ctx, '#4af0e0', 3 * s, () => { sideDot(ctx, F, 0.5, 0.65, 0.8 * s, '#6af8e8'); sideDot(ctx, F, 1.5, 0.65, 0.8 * s, '#6af8e8'); }); return false; },
    flesh(ctx, cx, cy, hw, hh, d, col, tp, r, s, L, Rt) { const F = faces(cx, cy, hw, hh, d); fill2(ctx, L, Rt, '#8a3a6a', '#682450', cy, hh, d); alpha(ctx, 0.55, () => { for (let i = 0; i < 4; i++) { const k = 0.2 + i * 0.45; A.line(ctx, [...(k < 1 ? F.pL(k, 0) : F.pR(k - 1, 0)), ...(k < 1 ? F.pL(Math.min(0.98, k + 0.1), 0.5) : F.pR(k - 0.9, 0.5)), ...(k < 1 ? F.pL(Math.max(0.02, k - 0.05), 1) : F.pR(k - 1.05, 1))], '#3a0e2a', 0.8 * s); } }); for (let i = 0; i < 3; i++) sideDot(ctx, F, 0.2 + r() * 1.6, 0.3 + r() * 0.5, 0.9 * s, '#d070b0'); return false; },
    // the toy box: rich garden soil with roots, sandbox planks, pool tiles
    soil(ctx, cx, cy, hw, hh, d, col, tp, r, s, L, Rt) { const F = faces(cx, cy, hw, hh, d); fill2(ctx, L, Rt, '#7a5434', '#5a3a22', cy, hh, d); alpha(ctx, 0.5, () => { for (let i = 0; i < 3; i++) { const k = 0.2 + r() * 1.6; A.line(ctx, [...(k < 1 ? F.pL(k, 0.1) : F.pR(k - 1, 0.1)), ...(k < 1 ? F.pL(Math.min(0.98, k + 0.08), 0.6) : F.pR(Math.min(0.98, k - 0.92), 0.6))], '#c8a070', 0.6 * s); } }); for (let i = 0; i < 4; i++) sideDot(ctx, F, 0.1 + r() * 1.8, 0.3 + r() * 0.6, 0.6 * s, '#9a8a7a'); return true; },
    plank(ctx, cx, cy, hw, hh, d, col, tp, r, s, L, Rt) { const F = faces(cx, cy, hw, hh, d); fill2(ctx, L, Rt, '#c89050', '#a06c34', cy, hh, d); alpha(ctx, 0.5, () => { for (let i = 1; i < 10; i++) vseam(ctx, F, i / 5, 0, 1, '#6a4420', 0.6 * s); seam(ctx, F, 0.5, '#e0b070', 0.4 * s); }); alpha(ctx, 0.9, () => P(ctx, [...F.pL(0, 0), ...F.pL(1, 0), ...F.pR(1, 0), ...F.pR(1, 0.14), ...F.pL(1, 0.14), ...F.pL(0, 0.14)], '#d8a060')); return false; },
    tile(ctx, cx, cy, hw, hh, d, col, tp, r, s, L, Rt) { const F = faces(cx, cy, hw, hh, d); fill2(ctx, L, Rt, '#e8f0f4', '#c4d0d8', cy, hh, d); alpha(ctx, 0.45, () => { for (let i = 1; i < 3; i++) seam(ctx, F, i / 3, '#8aa4b8', 0.5 * s); for (let i = 1; i < 10; i++) vseam(ctx, F, i / 5, 0, 1, '#8aa4b8', 0.5 * s); }); alpha(ctx, 0.9, () => P(ctx, [...F.pL(0, 0), ...F.pL(1, 0), ...F.pR(1, 0), ...F.pR(1, 0.12), ...F.pL(1, 0.12), ...F.pL(0, 0.12)], '#ffffff')); return false; },
  };

  // ============================================================== the pattern on a land block's top
  // (ctx, cx, cy, hw, hh, s, top, r, inD, seed), over the top already filled with the ground colour
  const tufts = (ctx, T, r, n, c, s, h) => { for (let i = 0; i < n; i++) { const [x, y] = T.pt(rr(r, -0.8, 0.8), rr(r, -0.8, 0.8)); const k = h || 2.4; A.line(ctx, [x - 1.1 * s, y, x - 1.5 * s, y - k * 0.8 * s], c, 0.7 * s); A.line(ctx, [x, y, x + 0.2 * s, y - k * s], c, 0.7 * s); A.line(ctx, [x + 1.1 * s, y, x + 1.6 * s, y - k * 0.75 * s], c, 0.7 * s); } };
  const crack = (ctx, T, r, c, w, n) => { let u = rr(r, -0.6, 0.6), v = rr(r, -0.6, 0.6); const pts = [u, v]; for (let i = 0; i < (n || 4); i++) { u = Math.max(-0.85, Math.min(0.85, u + rr(r, -0.35, 0.35))); v = Math.max(-0.85, Math.min(0.85, v + rr(r, -0.35, 0.35))); pts.push(u, v); } T.line(ctx, pts, c, w); };
  const GROUND = A.VGROUND = {
    // New York: asphalt in the middle, a pavement round the edge; lane lines, a crossing or a manhole
    street(ctx, cx, cy, hw, hh, s, tp, r, inD, seed) {
      const T = top(cx, cy, hw, hh), asphalt = D(tp, -0.22);
      T.quad(ctx, -0.72, -0.72, 0.72, 0.72, asphalt);
      alpha(ctx, 0.7, () => T.line(ctx, [-0.72, -0.72, 0.72, -0.72, 0.72, 0.72, -0.72, 0.72, -0.72, -0.72], '#d8d8d4', 0.9 * s));
      alpha(ctx, 0.3, () => { for (const k of [-0.86, 0.86]) { T.line(ctx, [k, -0.9, k, 0.9], D(tp, -0.25), 0.5 * s); T.line(ctx, [-0.9, k, 0.9, k], D(tp, -0.25), 0.5 * s); } });
      const m = seed % 4;
      if (m === 0) for (let i = -3; i < 3; i++) T.line(ctx, [i * 0.22 + 0.04, 0, i * 0.22 + 0.15, 0], '#f2c230', 1.2 * s);
      else if (m === 1) for (let i = -3; i <= 3; i++) T.quad(ctx, 0.36, i * 0.18 - 0.05, 0.62, i * 0.18 + 0.05, '#ececec');
      else if (m === 2) { T.ell(ctx, -0.2, 0.25, 3.2 * s, 1.6 * s, '#3a3a3e'); alpha(ctx, 0.6, () => T.ell(ctx, -0.2, 0.25, 2.4 * s, 1.1 * s, '#5a5a60')); for (let i = -3; i < 3; i++) T.line(ctx, [0, i * 0.22 + 0.04, 0, i * 0.22 + 0.15], '#ececec', 1 * s); }
      else { T.line(ctx, [-0.6, 0.12, 0.6, 0.12], '#ececec', 0.9 * s); T.line(ctx, [-0.6, -0.12, 0.6, -0.12], '#ececec', 0.9 * s); }
      if (seed % 3 === 0) { const [x, y] = T.pt(-0.85, 0.85); A.isoAt(ctx, x, y, s, B => { B(0, 0, 0, 1.4, 1.4, 2.2, '#d03a2a'); B(0, 0, 2.2, 1, 1, 0.6, '#e85a4a'); }); } // a fire hydrant
    },
    redrock(ctx, cx, cy, hw, hh, s, tp, r) { const T = top(cx, cy, hw, hh); alpha(ctx, 0.18, () => T.ell(ctx, rr(r, -0.4, 0.4), rr(r, -0.4, 0.4), 9 * s, 4 * s, '#3a1a10')); alpha(ctx, 0.55, () => { crack(ctx, T, r, '#5a2416', 0.8 * s, 5); crack(ctx, T, r, '#5a2416', 0.6 * s, 3); }); for (let i = 0; i < 5; i++) { const [x, y] = T.pt(rr(r, -0.8, 0.8), rr(r, -0.8, 0.8)); A.ell(ctx, x, y, 1.3 * s, 0.8 * s, D(tp, -0.2)); A.ell(ctx, x - 0.3 * s, y - 0.3 * s, 0.7 * s, 0.4 * s, D(tp, 0.15)); } },
    goldpath(ctx, cx, cy, hw, hh, s, tp, r, inD, seed) {
      const T = top(cx, cy, hw, hh), alongU = seed % 2;
      tufts(ctx, T, r, 4, D(tp, -0.18), s);
      if (alongU) T.quad(ctx, -1, -0.2, 1, 0.2, '#e8c860'); else T.quad(ctx, -0.2, -1, 0.2, 1, '#e8c860');
      alpha(ctx, 0.5, () => { for (let i = -4; i <= 4; i++) { const k = i * 0.22; if (alongU) T.line(ctx, [k, -0.2, k, 0.2], '#a8842a', 0.6 * s); else T.line(ctx, [-0.2, k, 0.2, k], '#a8842a', 0.6 * s); } });
      alpha(ctx, 0.6, () => { if (alongU) T.line(ctx, [-1, -0.2, 1, -0.2], '#fff0a0', 0.6 * s); else T.line(ctx, [-0.2, -1, -0.2, 1], '#fff0a0', 0.6 * s); });
    },
    // Knowhere: grey rock, craters and neon strips
    asteroid(ctx, cx, cy, hw, hh, s, tp, r, inD, seed) {
      const T = top(cx, cy, hw, hh);
      for (let i = 0; i < 3; i++) { const u = rr(r, -0.55, 0.55), v = rr(r, -0.55, 0.55), k = rr(r, 2, 4) * s; T.ell(ctx, u, v, k * 1.6, k * 0.8, D(tp, 0.14)); T.ell(ctx, u, v + 0.04, k * 1.3, k * 0.6, D(tp, -0.24)); }
      const nc = ['#ff4ab8', '#4af0ff', '#ffe04a'][seed % 3];
      glow(ctx, nc, 4 * s, () => alpha(ctx, 0.85, () => { const v = rr(r, -0.5, 0.5); T.line(ctx, [-0.8, v, 0.8, v], nc, 0.9 * s); }));
    },
    cobble(ctx, cx, cy, hw, hh, s, tp, r) {
      const T = top(cx, cy, hw, hh);
      for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) { if (r() < 0.22) continue; const u = i * 0.24 + (j % 2) * 0.12, v = j * 0.24; if (Math.abs(u) + Math.abs(v) > 1.5 || Math.abs(u) > 0.86 || Math.abs(v) > 0.86) continue; T.ell(ctx, u, v, 2.3 * s, 1.15 * s, D('#8a8a92', rr(r, -0.12, 0.1))); alpha(ctx, 0.5, () => T.ell(ctx, u - 0.03, v - 0.03, 1.2 * s, 0.5 * s, '#b8b8c0')); }
    },
    // the Death Star: panels, a trench, vents and lights
    plating(ctx, cx, cy, hw, hh, s, tp, r, inD, seed) {
      const T = top(cx, cy, hw, hh);
      if (seed % 3 === 0) T.quad(ctx, -1, -0.22, 1, 0.22, D(tp, -0.3));
      T.quad(ctx, 0.2, -0.85, 0.8, -0.3, D(tp, 0.08));
      alpha(ctx, 0.55, () => { T.line(ctx, [-1, 0, 1, 0], '#2a3038', 0.8 * s); T.line(ctx, [0, -1, 0, 1], '#2a3038', 0.8 * s); for (const k of [-0.5, 0.5]) { T.line(ctx, [k, -1, k, 1], '#3a4048', 0.5 * s); T.line(ctx, [-1, k, 1, k], '#3a4048', 0.5 * s); } });
      alpha(ctx, 0.6, () => { for (let i = 0; i < 4; i++) T.line(ctx, [-0.75 + i * 0.1, 0.3, -0.75 + i * 0.1, 0.75], '#1a2028', 0.6 * s); });
      for (let i = 0; i < 3; i++) { const [x, y] = T.pt(rr(r, -0.8, 0.8), rr(r, -0.8, 0.8)); glow(ctx, '#e8f4ff', 3 * s, () => A.ell(ctx, x, y, 0.6 * s, 0.4 * s, r() < 0.3 ? '#ff5a4a' : '#e8f4ff')); }
    },
    jungle(ctx, cx, cy, hw, hh, s, tp, r) { const T = top(cx, cy, hw, hh); for (let i = 0; i < 4; i++) alpha(ctx, 0.25, () => T.ell(ctx, rr(r, -0.6, 0.6), rr(r, -0.6, 0.6), rr(r, 4, 7) * s, rr(r, 2, 3) * s, D(tp, -0.25))); for (let i = 0; i < 7; i++) { const [x, y] = T.pt(rr(r, -0.8, 0.8), rr(r, -0.8, 0.8)), c = D(tp, r() < 0.5 ? -0.2 : 0.18); for (const a of [-2.4, -1.8, -1.2, -0.7]) A.line(ctx, [x, y, x + Math.cos(a) * 3.4 * s, y + Math.sin(a) * 2.6 * s], c, 0.8 * s); } },
    dune(ctx, cx, cy, hw, hh, s, tp, r) { const T = top(cx, cy, hw, hh); for (let i = 0; i < 4; i++) { const v = -0.6 + i * 0.38 + rr(r, -0.05, 0.05), pts = []; for (let k = 0; k <= 8; k++) { const u = -0.85 + k * 0.21; pts.push(u, v + Math.sin(k * 1.3 + i) * 0.06); } alpha(ctx, 0.5, () => T.line(ctx, pts, D(tp, i % 2 ? 0.15 : -0.14), 0.9 * s)); } if (r() < 0.5) { const [x, y] = T.pt(rr(r, -0.5, 0.5), rr(r, -0.5, 0.5)); A.ell(ctx, x, y, 2 * s, 1.1 * s, '#a07848'); A.ell(ctx, x - 0.4 * s, y - 0.4 * s, 1.1 * s, 0.6 * s, '#c09868'); } },
    whitesand(ctx, cx, cy, hw, hh, s, tp, r) { const T = top(cx, cy, hw, hh); for (let i = 0; i < 3; i++) { const v = -0.5 + i * 0.45, pts = []; for (let k = 0; k <= 8; k++) pts.push(-0.85 + k * 0.21, v + Math.sin(k * 1.1 + i) * 0.05); alpha(ctx, 0.4, () => T.line(ctx, pts, D(tp, -0.1), 0.8 * s)); } for (let i = 0; i < 3; i++) { const [x, y] = T.pt(rr(r, -0.7, 0.7), rr(r, -0.7, 0.7)); P(ctx, [x - 1 * s, y, x, y - 3.4 * s, x + 1 * s, y], '#c8e4f0'); P(ctx, [x, y - 3.4 * s, x + 1 * s, y, x + 0.3 * s, y], '#9ac4d8'); } },
    meadow(ctx, cx, cy, hw, hh, s, tp, r) { const T = top(cx, cy, hw, hh); tufts(ctx, T, r, 5, D(tp, -0.18), s); for (let i = 0; i < 3; i++) { const [x, y] = T.pt(rr(r, -0.7, 0.7), rr(r, -0.7, 0.7)); A.circ(ctx, x, y, 0.75 * s, ['#fff4d0', '#f8f070', '#e8e8ff'][i], 5); } },
    // Mordor: grey ash, cracks of glowing lava and embers
    ash(ctx, cx, cy, hw, hh, s, tp, r) { const T = top(cx, cy, hw, hh); alpha(ctx, 0.3, () => T.ell(ctx, rr(r, -0.4, 0.4), rr(r, -0.4, 0.4), 8 * s, 3.6 * s, '#2a2624')); glow(ctx, '#ff5a1a', 5 * s, () => alpha(ctx, 0.85, () => { crack(ctx, T, r, '#ff6a1a', 0.9 * s, 4); if (r() < 0.5) crack(ctx, T, r, '#ffa040', 0.6 * s, 3); })); for (let i = 0; i < 3; i++) { const [x, y] = T.pt(rr(r, -0.8, 0.8), rr(r, -0.8, 0.8)); A.ell(ctx, x, y, 0.5 * s, 0.4 * s, '#ff9a3a'); } },
    rock(ctx, cx, cy, hw, hh, s, tp, r) { const T = top(cx, cy, hw, hh); for (let i = 0; i < 3; i++) { const u = rr(r, -0.5, 0.5), v = rr(r, -0.5, 0.5), k = rr(r, 0.18, 0.3); T.poly(ctx, [u - k, v, u, v - k, u + k, v + 0.05, u + 0.05, v + k], D(tp, i % 2 ? 0.1 : -0.1)); } for (let i = 0; i < 3; i++) alpha(ctx, 0.6, () => T.ell(ctx, rr(r, -0.7, 0.7), rr(r, -0.7, 0.7), rr(r, 2, 4) * s, rr(r, 1, 2) * s, '#5a7a3a')); },
    goldleaf(ctx, cx, cy, hw, hh, s, tp, r) { const T = top(cx, cy, hw, hh); tufts(ctx, T, r, 3, D(tp, -0.18), s); for (let i = 0; i < 9; i++) { const [x, y] = T.pt(rr(r, -0.85, 0.85), rr(r, -0.85, 0.85)); A.ell(ctx, x, y, 1.2 * s, 0.6 * s, ['#f0c030', '#e8a020', '#ffe070'][i % 3]); } for (let i = 0; i < 2; i++) { const [x, y] = T.pt(rr(r, -0.6, 0.6), rr(r, -0.6, 0.6)); A.circ(ctx, x, y, 0.8 * s, '#f4f4ff', 5); } },
    plains(ctx, cx, cy, hw, hh, s, tp, r) { const T = top(cx, cy, hw, hh); tufts(ctx, T, r, 9, D(tp, -0.2), s, 3.4); tufts(ctx, T, r, 4, D(tp, 0.2), s, 2.8); },
    // a hive world: metal grates, rivets, rust and a skull
    hive(ctx, cx, cy, hw, hh, s, tp, r, inD, seed) {
      const T = top(cx, cy, hw, hh);
      T.quad(ctx, -0.6, -0.6, 0.1, 0.1, D(tp, -0.16)); alpha(ctx, 0.6, () => { for (let i = 0; i < 7; i++) T.line(ctx, [-0.6 + i * 0.1, -0.6, -0.6 + i * 0.1, 0.1], '#2a2a2a', 0.5 * s); });
      alpha(ctx, 0.5, () => { T.line(ctx, [-1, 0.45, 1, 0.45], '#3a3a3a', 0.7 * s); T.line(ctx, [0.45, -1, 0.45, 1], '#3a3a3a', 0.7 * s); });
      for (const [u, v] of [[0.3, 0.3], [0.6, 0.3], [0.3, 0.6], [0.6, 0.6]]) T.ell(ctx, u, v, 0.5 * s, 0.35 * s, '#9a9a9a');
      alpha(ctx, 0.3, () => T.ell(ctx, rr(r, -0.3, 0.5), rr(r, -0.3, 0.5), 4 * s, 2 * s, '#8a4a2a'));
      if (seed % 3 === 0) { const [x, y] = T.pt(0.55, -0.5); A.ell(ctx, x, y, 1.6 * s, 1.2 * s, '#e0d8c0'); A.ell(ctx, x - 0.6 * s, y - 0.2 * s, 0.4 * s, 0.4 * s, '#2a2a2a'); A.ell(ctx, x + 0.6 * s, y - 0.2 * s, 0.4 * s, 0.4 * s, '#2a2a2a'); }
    },
    scrap(ctx, cx, cy, hw, hh, s, tp, r) { const T = top(cx, cy, hw, hh); alpha(ctx, 0.35, () => T.ell(ctx, rr(r, -0.4, 0.4), rr(r, -0.4, 0.4), 5 * s, 2.4 * s, '#2a2018')); for (let i = 0; i < 4; i++) { const u = rr(r, -0.7, 0.7), v = rr(r, -0.7, 0.7), k = rr(r, 0.1, 0.18); T.poly(ctx, [u - k, v - k * 0.4, u + k * 0.6, v - k, u + k, v + k * 0.5, u - k * 0.3, v + k], ['#8a8a8a', '#a0603a', '#6a6a5a', '#b08040'][i]); } for (let i = 0; i < 5; i++) { const [x, y] = T.pt(rr(r, -0.8, 0.8), rr(r, -0.8, 0.8)); A.ell(ctx, x, y, 0.5 * s, 0.4 * s, '#c8c0b0'); } if (r() < 0.4) { const [x, y] = T.pt(rr(r, -0.5, 0.5), rr(r, -0.5, 0.5)); A.ell(ctx, x, y, 3 * s, 1.5 * s, '#1a1a1a'); A.ell(ctx, x, y, 1.6 * s, 0.8 * s, D(tp, 0)); } },
    warp(ctx, cx, cy, hw, hh, s, tp, r, inD, seed) {
      const T = top(cx, cy, hw, hh);
      alpha(ctx, 0.35, () => T.ell(ctx, rr(r, -0.4, 0.4), rr(r, -0.4, 0.4), 8 * s, 3.4 * s, '#1a0a14'));
      glow(ctx, '#ff3ab0', 5 * s, () => alpha(ctx, 0.8, () => { crack(ctx, T, r, '#ff4ac0', 0.8 * s, 4); }));
      if (seed % 4 === 0) glow(ctx, '#ff3a5a', 4 * s, () => alpha(ctx, 0.8, () => { const [x, y] = T.pt(0.1, 0.1); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4; A.line(ctx, [x - Math.cos(a) * 4 * s, y - Math.sin(a) * 2 * s, x + Math.cos(a) * 4 * s, y + Math.sin(a) * 2 * s], '#ff5a6a', 0.7 * s); } }));
    },
    craftworld(ctx, cx, cy, hw, hh, s, tp, r) { const T = top(cx, cy, hw, hh); alpha(ctx, 0.45, () => { const pts = []; for (let k = 0; k <= 10; k++) { const a = k / 10 * Math.PI; pts.push(-0.8 + k * 0.16, Math.sin(a) * 0.5 - 0.25); } T.line(ctx, pts, D(tp, -0.18), 0.8 * s); const p2 = []; for (let k = 0; k <= 10; k++) { const a = k / 10 * Math.PI; p2.push(Math.sin(a) * 0.5 - 0.1, -0.8 + k * 0.16); } T.line(ctx, p2, D(tp, 0.12), 0.7 * s); }); for (let i = 0; i < 2; i++) { const [x, y] = T.pt(rr(r, -0.6, 0.6), rr(r, -0.6, 0.6)); glow(ctx, '#4af0e0', 4 * s, () => { P(ctx, [x, y - 1.4 * s, x + 1 * s, y, x, y + 1.4 * s, x - 1 * s, y], '#6af8e8'); }); } },
    // the Tyranids' creep: purple flesh with veins and pustules
    creep(ctx, cx, cy, hw, hh, s, tp, r) {
      const T = top(cx, cy, hw, hh);
      alpha(ctx, 0.6, () => { for (let i = 0; i < 3; i++) { const u0 = rr(r, -0.8, 0.8), v0 = rr(r, -0.8, 0.8), u1 = rr(r, -0.8, 0.8), v1 = rr(r, -0.8, 0.8); T.line(ctx, [u0, v0, (u0 + u1) / 2 + rr(r, -0.2, 0.2), (v0 + v1) / 2 + rr(r, -0.2, 0.2), u1, v1], D(tp, -0.3), 0.9 * s); } });
      for (let i = 0; i < 4; i++) { const [x, y] = T.pt(rr(r, -0.7, 0.7), rr(r, -0.7, 0.7)), k = rr(r, 1, 2) * s; A.ell(ctx, x, y, k, k * 0.75, '#c86aa8'); A.ell(ctx, x - k * 0.3, y - k * 0.3, k * 0.4, k * 0.3, '#f0b0e0'); }
    },
    lawn(ctx, cx, cy, hw, hh, s, tp, r) { const T = top(cx, cy, hw, hh); tufts(ctx, T, r, 6, D(tp, -0.16), s); for (let i = 0; i < 2; i++) { const [x, y] = T.pt(rr(r, -0.7, 0.7), rr(r, -0.7, 0.7)); for (const [dx, dy] of [[-0.8, 0], [0.8, 0], [0, -0.6]]) A.ell(ctx, x + dx * s, y + dy * s, 0.9 * s, 0.7 * s, D(tp, 0.12)); } if (r() < 0.6) { const [x, y] = T.pt(rr(r, -0.6, 0.6), rr(r, -0.6, 0.6)); A.circ(ctx, x, y, 1 * s, '#ffe040', 6); } },
    sandbox(ctx, cx, cy, hw, hh, s, tp, r, inD, seed) { const T = top(cx, cy, hw, hh); for (let i = 0; i < 14; i++) { const [x, y] = T.pt(rr(r, -0.85, 0.85), rr(r, -0.85, 0.85)); A.ell(ctx, x, y, 0.35 * s, 0.25 * s, D(tp, r() < 0.5 ? -0.18 : 0.15)); } if (seed % 2) alpha(ctx, 0.45, () => { for (let i = 0; i < 5; i++) T.line(ctx, [-0.6, -0.3 + i * 0.12, 0.6, -0.3 + i * 0.12], D(tp, -0.14), 0.6 * s); }); if (r() < 0.6) { const [x, y] = T.pt(rr(r, -0.5, 0.5), rr(r, -0.5, 0.5)); A.ell(ctx, x, y, 3.2 * s, 1.6 * s, D(tp, -0.08)); A.ell(ctx, x - 0.4 * s, y - 0.6 * s, 2.2 * s, 1 * s, D(tp, 0.1)); } },
    pooltile(ctx, cx, cy, hw, hh, s, tp, r, inD, seed) { const T = top(cx, cy, hw, hh); alpha(ctx, 0.5, () => { for (let i = -3; i <= 3; i++) { const k = i * 0.25; T.line(ctx, [k, -1, k, 1], '#8aa8c0', 0.5 * s); T.line(ctx, [-1, k, 1, k], '#8aa8c0', 0.5 * s); } }); if (seed % 3 === 0) alpha(ctx, 0.5, () => T.ell(ctx, rr(r, -0.4, 0.4), rr(r, -0.4, 0.4), 5 * s, 2.2 * s, '#9ad8f0')); if (seed % 5 === 1) { const [x, y] = T.pt(0.3, -0.3); A.ell(ctx, x, y, 1.8 * s, 0.9 * s, '#6a7a88'); alpha(ctx, 0.6, () => { A.line(ctx, [x - 1.2 * s, y, x + 1.2 * s, y], '#3a4a58', 0.4 * s); }); } },
    mud(ctx, cx, cy, hw, hh, s, tp, r) { const T = top(cx, cy, hw, hh); alpha(ctx, 0.35, () => T.ell(ctx, rr(r, -0.4, 0.4), rr(r, -0.4, 0.4), 7 * s, 3 * s, '#4a4028')); for (let i = 0; i < 2; i++) { const u = rr(r, -0.6, 0.6), v = rr(r, -0.6, 0.6), k = rr(r, 2.4, 3.6) * s; T.ell(ctx, u, v, k * 1.5, k * 0.7, '#6a7a78'); alpha(ctx, 0.6, () => T.ell(ctx, u - 0.04, v - 0.04, k * 0.8, k * 0.3, '#a8b8b8')); } tufts(ctx, T, r, 4, '#4a6a2a', s, 3.6); },
  };

  // ============================================================== water: space, sludge, a swimming pool...
  // c: shallow and deep colours; base(ctx, cx, cy, hw, hh, s, deep, seed) paints the still part (cy at the water's level);
  // seeded: how many variants of the base to bake; stars: twinkles in place of waves; rip/foam/bubbles: wave colours
  const wgrad = (ctx, cx, cy, hw, hh, a, b) => { if (!ctx.createLinearGradient) return; const g = ctx.createLinearGradient(cx, cy - hh, cx, cy + hh); g.addColorStop(0, a); g.addColorStop(1, b); P(ctx, A.diamond(cx, cy, hw + 0.4, hh + 0.4), g); };
  function starfield(ctx, cx, cy, hw, hh, s, deep, seed, tint) {
    const r = U.makeRng(seed * 31 + 7), T = top(cx, cy, hw, hh);
    for (let i = 0; i < (deep ? 9 : 6); i++) { const [x, y] = T.pt(rr(r, -0.85, 0.85), rr(r, -0.85, 0.85)); alpha(ctx, rr(r, 0.4, 1), () => A.ell(ctx, x, y, rr(r, 0.3, 0.75) * s, rr(r, 0.3, 0.75) * s, r() < 0.3 ? (tint || '#bcd4ff') : '#ffffff')); }
    if (seed === 1 && deep) { const [x, y] = T.pt(0.2, -0.3); A.ell(ctx, x, y, 3.2 * s, 3.2 * s, '#c8784a'); alpha(ctx, 0.5, () => A.ell(ctx, x - 0.8 * s, y - 0.8 * s, 1.8 * s, 1.6 * s, '#e8a878')); alpha(ctx, 0.8, () => { ctx.beginPath(); ctx.ellipse(x, y, 5.6 * s, 1.4 * s, -0.25, 0, Math.PI * 2); ctx.strokeStyle = '#e8d0a0'; ctx.lineWidth = 0.6 * s; ctx.stroke(); }); }
  }
  A.VWATER = {
    space: { c: ['#161a34', '#0a0c1e'], seeded: 7, stars: '#ffffff', noGlint: true, base(ctx, cx, cy, hw, hh, s, deep, seed) { wgrad(ctx, cx, cy, hw, hh, 'rgba(60,80,160,0.12)', 'rgba(0,0,10,0.2)'); starfield(ctx, cx, cy, hw, hh, s, deep, seed); } },
    cosmic: { c: ['#2e2460', '#18123a'], seeded: 5, stars: '#f0e0ff', noGlint: true, base(ctx, cx, cy, hw, hh, s, deep, seed) {
      if (ctx.createRadialGradient) { const [x, y] = top(cx, cy, hw, hh).pt((seed % 3 - 1) * 0.4, ((seed >> 1) % 3 - 1) * 0.4), g = ctx.createRadialGradient(x, y, 1, x, y, hw * 0.9); g.addColorStop(0, ['rgba(220,90,200,0.35)', 'rgba(80,200,230,0.3)', 'rgba(250,180,90,0.25)'][seed % 3]); g.addColorStop(1, 'rgba(0,0,0,0)'); P(ctx, A.diamond(cx, cy, hw + 0.4, hh + 0.4), g); }
      starfield(ctx, cx, cy, hw, hh, s, deep, seed, '#ffd0f0'); } },
    river: { c: ['#4a88b0', '#2a5a80'], base(ctx, cx, cy, hw, hh) { wgrad(ctx, cx, cy, hw, hh, 'rgba(170,220,240,0.2)', 'rgba(10,40,80,0.14)'); } },
    murk: { c: ['#4a463e', '#2c2a24'], rip: '#8a8478', foam: '#a8a090', bubbles: '#8a8478', noGlint: true, base(ctx, cx, cy, hw, hh) { wgrad(ctx, cx, cy, hw, hh, 'rgba(120,110,90,0.18)', 'rgba(0,0,0,0.2)'); } },
    sludge: { c: ['#4c5446', '#2a322c'], rip: '#9ae060', foam: '#b0e878', bubbles: '#a8ff60', noGlint: true, seeded: 3, base(ctx, cx, cy, hw, hh, s, deep, seed) { wgrad(ctx, cx, cy, hw, hh, 'rgba(150,200,90,0.12)', 'rgba(0,10,0,0.25)'); const r = U.makeRng(seed * 13 + 5), T = top(cx, cy, hw, hh); for (let i = 0; i < 2; i++) alpha(ctx, 0.3, () => T.ell(ctx, rr(r, -0.5, 0.5), rr(r, -0.5, 0.5), rr(r, 3, 6) * s, rr(r, 1.4, 2.4) * s, ['#7aa030', '#a87ac8', '#c8a040'][i + seed % 2])); } }, // an oily sheen on the poisoned water
    warpsea: { c: ['#6a2458', '#3a1238'], rip: '#ff8ad0', foam: '#ffb0e0', bubbles: '#ff6ab8', noGlint: true, seeded: 3, base(ctx, cx, cy, hw, hh, s, deep, seed) { wgrad(ctx, cx, cy, hw, hh, 'rgba(255,90,180,0.16)', 'rgba(20,0,30,0.22)'); const T = top(cx, cy, hw, hh); alpha(ctx, 0.4, () => { const pts = []; for (let k = 0; k <= 12; k++) { const a = k / 12 * Math.PI * 2 + seed; pts.push(Math.cos(a) * (0.2 + k * 0.04), Math.sin(a) * (0.2 + k * 0.04)); } T.line(ctx, pts, '#ff6ac0', 0.8 * s); }); } },
    biosoup: { c: ['#7a3a80', '#45184a'], rip: '#e8a0ff', foam: '#f0c0ff', bubbles: '#ffb0f0', noGlint: true, base(ctx, cx, cy, hw, hh) { wgrad(ctx, cx, cy, hw, hh, 'rgba(240,140,255,0.16)', 'rgba(20,0,30,0.2)'); } },
    pool: { c: ['#5ad4f0', '#2aa4d8'], rip: '#ffffff', foam: '#ffffff', seeded: 3, base(ctx, cx, cy, hw, hh, s, deep, seed) { wgrad(ctx, cx, cy, hw, hh, 'rgba(255,255,255,0.2)', 'rgba(0,60,120,0.12)'); const T = top(cx, cy, hw, hh), r = U.makeRng(seed * 17 + 3); alpha(ctx, 0.35, () => { for (let i = 0; i < 3; i++) { const v = -0.6 + i * 0.6 + rr(r, -0.1, 0.1), pts = []; for (let k = 0; k <= 8; k++) pts.push(-0.85 + k * 0.21, v + Math.sin(k * 1.7 + i * 2) * 0.08); T.line(ctx, pts, '#ffffff', 0.7 * s); } }); if (deep && seed === 0) alpha(ctx, 0.5, () => T.line(ctx, [-0.9, 0, 0.9, 0], '#1a5a9a', 1.4 * s)); } },
    swamp: { c: ['#5a7458', '#384c38'], rip: '#a8c098', foam: '#b8d0a0', noGlint: true, seeded: 4, base(ctx, cx, cy, hw, hh, s, deep, seed) {
      wgrad(ctx, cx, cy, hw, hh, 'rgba(160,200,140,0.16)', 'rgba(0,20,0,0.2)');
      if (deep) return;
      const r = U.makeRng(seed * 11 + 9), T = top(cx, cy, hw, hh);
      for (let i = 0; i < 2; i++) { const [x, y] = T.pt(rr(r, -0.6, 0.6), rr(r, -0.6, 0.6)); A.ell(ctx, x, y, 2.6 * s, 1.3 * s, '#4a8a3a'); P(ctx, [x, y, x + 2.6 * s, y - 0.5 * s, x + 2.6 * s, y + 0.5 * s], '#5a7458'); if (r() < 0.5) A.circ(ctx, x - 0.8 * s, y - 0.4 * s, 0.7 * s, '#f0b0d0', 5); }
    } },
  };

  // ============================================================== what stands on forest and mountain tiles
  // Lists of blocks in the unit item format ('p' is the region's tree or mountain colour), built once per variant.
  const PL = new Map();
  const look = col => { let L = PL.get(col); if (!L) { L = { primary: col, secondary: D(col, -0.22), metal: '#a8b0ba' }; if (PL.size > 200) PL.clear(); PL.set(col, L); } return L; };
  const drawItems = (ctx, x, y, s, col, items) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); A.vdraw(ctx, look(col), items, 'all'); ctx.restore(); };
  const prop = (n, build) => { const cache = []; return (ctx, x, y, s, col, v) => { const k = (v | 0) % n; drawItems(ctx, x, y, s, col, cache[k] || (cache[k] = build(k))); }; };
  // lit windows in rows on a block's two near faces, with mullions of the wall colour between them
  function windows(out, f, l, sf, sl, z0, z1, c, wall, o) {
    o = o || {}; const rh = o.rh || 1.6, gap = o.gap || 1.3, cw = o.cw || 1.5, m = o.m || 0.7;
    const ff = f + sf / 2 + 0.03, ls = l + sl / 2 + 0.03;
    for (let z = z0; z + rh <= z1 + 0.01; z += rh + gap) { out.push(['F', ff, l - sl / 2 + m, l + sl / 2 - m, z, z + rh, c]); out.push(['S', ls, f - sf / 2 + m, f + sf / 2 - m, z, z + rh, c + '-1']); }
    if (cw < 90) {
      for (let k = l - sl / 2 + m + cw; k < l + sl / 2 - m - 0.3; k += cw + 0.45) out.push(['F', ff + 0.01, k, k + 0.45, z0, z1, wall]);
      for (let k = f - sf / 2 + m + cw; k < f + sf / 2 - m - 0.3; k += cw + 0.45) out.push(['S', ls + 0.01, k, k + 0.45, z0, z1, wall + '-1']);
    }
    return out;
  }
  const ring = (n, r, fn) => { const o = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; o.push(...fn(Math.cos(a) * r, Math.sin(a) * r, i, a)); } return o; };
  const TREE = A.VTREE = {
    // New York: Central Park trees, a lamppost now and then
    parktree: prop(3, v => [['C', 0, 0, 0, 0.8, 5.5, '#6a4a30'], ['U', 0.4, 0.6, 8.6, 4.6, 'p-1'], ['U', -1.2, -1.4, 10.4, 3.4, 'p'], ['U', 1.6, -0.6, 11.4, 3, 'p+1'], ['U', -0.4, 1.8, 11.8, 2.6, 'p'],
      ...(v === 1 ? [['C', 4.2, 3.4, 0, 0.35, 9, '#2a2e34'], ['b', 4.2, 3.4, 9, 1.4, 1.4, 1.2, '#2a2e34'], ['*b', 4.2, 3.4, 8.2, 1, 1, 0.8, '#fff0b0']] : v === 2 ? [['b', 3.6, 2.6, 1.4, 1.2, 5, 0.4, '#7a5230'], ['b', 3.2, 2.6, 1.8, 0.4, 5, 1.6, '#7a5230'], ['B', 3.6, 2.2, 0, 0.5, 0.4, 1.4, '#2a2e34']] : [])]),
    // Titan: the broken columns of a dead city
    ruinpillar: prop(3, v => [['b', 0, 0, 0, 4.4, 4.4, 1.4, 'p-1'], ['C', 0, 0, 1.4, 1.6, [12, 7, 9.5][v], 'p'], ['F', 1.62, -0.5, 0.5, 2, [12, 7, 9.5][v], 'p-2'], ['b', 0.2, 0, 1.4 + [12, 7, 9.5][v], 3.6, 3.6, 1.2, 'p+1'],
      ...(v === 1 ? [['b', 3.8, 2.6, 0, 6.4, 2.6, 2.4, 'p'], ['F', 7, 1.4, 3.8, 0.4, 2, 'p-2']] : [['b', 3.4, 3.2, 0, 2.4, 2.4, 1.6, 'p-1']])]),
    // Asgard: golden trees whose apples glow
    goldtree: prop(3, v => [['C', 0, 0, 0, 1, 6.5, '#9a7a3a'], ['l', 0, 0, 6, 2.4, 1.6, 9, '#9a7a3a', 1.2], ['l', 0, 0, 6.5, -2, -1.8, 9.6, '#9a7a3a', 1.1], ['U', 0, 0, 11, 4.8, 'p-1'], ['U', 2.2, 1.6, 9.6, 3, 'p'], ['U', -2, -1.8, 10.4, 3, 'p'], ['U', 0, 0, 13.4, 3.2, 'p+1'],
      ['*c', 1.4, 3.4, 10.4, 0.7, '#fff6b0'], ['*c', -2.4, 1, 12.6, 0.7, '#fff6b0'], ['*c', 3.6, -0.6, 12, 0.7, '#fff6b0'], ...(v === 2 ? [['*c', 0.4, 2.2, 14.6, 0.8, '#ffffff']] : [])]),
    // Knowhere: antenna spires dressed in neon
    neonspire: prop(3, v => { const h = [15, 11, 18][v], nc = ['#ff4ab8', '#4af0ff', '#ffe04a'][v]; return [['b', 0, 0, 0, 4.6, 4.6, 3, '#3a3640'], ['b', 0, 0, 3, 2.4, 2.4, h, '#4a4654'], ['*F', 1.24, -0.7, 0.7, 4, 3 + h - 1, nc], ['*S', 1.24, -0.7, 0.7, 4, 3 + h - 1, nc],
      ['b', 2.2, 0, 6 + v, 1, 3.6, 2.6, '#2a2630'], ['*F', 2.74, -1.4, 1.4, 6.6 + v, 8.2 + v, nc], ['l', 0, 0, 3 + h, 0, 0, 7 + h, '#8a8698', 0.6], ['*U', 0, 0, 7.4 + h, 0.8, '#ff3a5a']]; }),
    // the Death Star: turbolaser turrets
    turbolaser: prop(2, v => [['b', 0, 0, 0, 6.6, 6.6, 2.6, '#5a6068'], ['C', 0, 0, 2.6, 2.6, 3.2, '#8a9098'], ['b', 0.4, 0, 5.8, 3.6, 3.6, 0.8, '#6a7078'], ['F', 3.32, -2.6, 2.6, 1, 1.8, '#2a3038'],
      ['l', 1.6, -0.9, 4.6, 7.4, -0.9 + (v ? 1.2 : 0), 7.2, '#3a4048', 1.3], ['l', 1.6, 0.9, 4.6, 7.4, 0.9 + (v ? 1.2 : 0), 7.2, '#3a4048', 1.3], ['*c', 7.4, -0.9 + (v ? 1.2 : 0), 7.2, 0.5, '#7aff6a'], ['*c', 7.4, 0.9 + (v ? 1.2 : 0), 7.2, 0.5, '#7aff6a']]),
    // Yavin 4: the jungle's giant straight trees
    yavin: prop(3, v => { const h = [15, 18, 13][v]; return [['y', 0, 0, 0, 4.2, 4.2, 3, '#7a6a4a'], ['C', 0, 0, 0, 1.2, h, '#8a7a5a'], ['F', 1.2, -0.4, 0.4, 1, h - 1, '#6a5a3a'], ['U', 0, 0, h + 2, 4.6, 'p-1'], ['U', 2.2, 1.2, h + 0.6, 3, 'p'], ['U', -1.8, -1.6, h + 1.4, 2.8, 'p+1'], ['U', 0.6, 0, h + 4.6, 2.6, 'p'], ['l', 1, 1, h - 1, 1.6, 1.8, h - 7, '#3a7a2a', 0.6]]; }),
    // Tatooine: moisture vaporators
    vaporator: prop(3, v => [['C', 0, 0, 0, 1.8, 2.4, '#9a9080'], ['C', 0, 0, 2.4, 0.9, 9 + v, 'p'], ['C', 0, 0, 5, 1.3, 0.8, 'p-2'], ['C', 0, 0, 8, 1.3, 0.8, 'p-2'], ['b', 0, 0, 10.6 + v, 3.4, 0.4, 2, 'p+1'], ['b', 0, 0, 10.6 + v, 0.4, 3.4, 2, 'p'], ['H', 0, 0, 11.4 + v, 0.9, '#d8d0c0'],
      ...(v === 2 ? [['T', 3.4, 3, 0, 2.6, 1.4, '#a08a60'], ['b', 3.4, 3, 0, 2.2, 1.6, 1.4, '#8a7050']] : [])]),
    // Mandalore: crystal growths in the white desert
    mandocrystal: prop(3, v => [['*y', 0, 0, 0, 2.8, 2.8, 11 - v * 2, 'p'], ['y', -2.4, 1.6, 0, 2, 2, 6 + v, 'p-1'], ['y', 2, -1.6, 0, 1.8, 1.8, 7, 'p+1'], ['y', 1.4, 2.4, 0, 1.4, 1.4, 4, 'p-2'], ['T', 0, 0, 0.1, 4, 3, '#c8c4b8']]),
    // Gondor: the White Tree in bloom
    whitetree: prop(3, v => [['C', 0, 0, 0, 0.9, 6.5, '#d8dce2'], ['l', 0, 0, 6, 2.6, 2.2, 10, '#d8dce2', 1.1], ['l', 0, 0, 6, -2.4, -2.2, 10.6, '#d8dce2', 1.1], ['l', 0, 0, 6.5, 2.4, -2.4, 11, '#d8dce2', 1], ['l', 0, 0, 6.5, -1.8, 2.6, 11.4, '#d8dce2', 1],
      ['U', 2.6, 2.2, 10.4, 2.2, 'p'], ['U', -2.4, -2.2, 11, 2.2, 'p-1'], ['U', 2.4, -2.4, 11.4, 2, 'p'], ['U', -1.8, 2.6, 11.8, 2, 'p+1'], ['U', 0, 0, 12.6, 2.4, 'p'], ['*c', 0, 0, 15.4, 0.6, '#ffffff'], ['*c', -0.9, 0.9, 15, 0.45, '#ffffff'], ['*c', 0.9, -0.9, 15, 0.45, '#ffffff']]),
    // Mordor: dead trees, and the spikes of the orcs
    deadspike: prop(3, v => v === 2 ? [['T', 0, 0, 0.1, 4, 3, '#2a2420'], ['y', 0, 0, 0, 1.4, 1.4, 12, '#3a3230'], ['y', 2.4, 1.6, 0, 1.2, 1.2, 9, '#3a3230'], ['y', -2, 1.8, 0, 1, 1, 7, '#2a2420'], ['b', 0, 0, 9.6, 1.6, 1.6, 1.4, '#e0d8c0'], ['F', 0.82, -0.5, -0.2, 10, 10.6, '#1a1a1a'], ['F', 0.82, 0.2, 0.5, 10, 10.6, '#1a1a1a']]
      : [['C', 0, 0, 0, 0.9, 9, 'p'], ['l', 0, 0, 5, 3, 2, 9, 'p', 0.9], ['l', 3, 2, 9, 4.4, 1.6, 11, 'p', 0.6], ['l', 0, 0, 7, -2.6, -1.4, 11, 'p', 0.8], ['l', -2.6, -1.4, 11, -2.2, -3, 13, 'p', 0.5], ['l', 0, 0, 9, 0.6, 1, 13.6, 'p', 0.6], ...(v ? [['l', 0, 0, 3, -2.4, 2, 5.4, 'p', 0.7]] : [])]),
    // Lothlórien: silver mallorns with golden leaves and a talan in the branches
    mallorn: prop(3, v => { const h = 13 + v * 2; return [['C', 0, 0, 0, 1.5, h, '#d0d4d8'], ['F', 1.5, -0.4, 0.3, 1, h, '#e8ecf0'], ['b', 0, 0, h * 0.55, 7.4, 7.4, 0.7, '#a07a4a'], ['B', 3.3, 3.3, h * 0.55 + 0.7, 0.4, 0.4, 1.6, '#a07a4a'],
      ['U', 0, 0, h + 2.4, 5.2, 'p-1'], ['U', 2.6, 1.8, h + 1, 3.4, 'p'], ['U', -2.4, -2, h + 1.6, 3.4, 'p+1'], ['U', 0.4, -0.4, h + 5, 3, 'p'], ['*c', 2.4, 3, h + 3, 0.5, '#f8f8ff']]; }),
    // a hive world: the gothic spires of shrines and manufactoria
    gothicspire: prop(3, v => { const h = [8, 10, 6][v]; return [['b', 0, 0, 0, 4.6, 4.6, h, 'p'], ['y', 0, 0, h, 4.6, 4.6, 8, 'p-1'], ['B', 2.6, 0, 0, 1.2, 1.2, h * 0.7, 'p-1'], ['y', 2.6, 2.6, h * 0.7, 1.2, 1.2, 3, 'p-2'], ['y', 2.6, -2.6, h * 0.7, 1.2, 1.2, 3, 'p-2'],
      ['*F', 2.33, -0.6, 0.6, h * 0.35, h * 0.8, '#ffb040'], ['*S', 2.33, -0.6, 0.6, h * 0.35, h * 0.8, '#ffb040'], ['b', 0, 0, h + 8, 0.4, 2.4, 0.4, '#d8b040'], ['l', 0, 0, h + 8, 0, 0, h + 10.4, '#d8b040', 0.5]]; }),
    // the Orks' scrap heaps
    scrapheap: prop(3, v => [['y', 0, 0, 0, 9, 8, 5, 'p-1'], ['b', -1, 1, 3, 3, 2, 2, '#8a8a8a'], ['b', 1.6, -1.6, 2.4, 2.2, 3, 1.6, '#a0603a'], ['C', 2.6, 2.4, 0, 1.2, 3.4, '#6a6a5a'], ['T', 2.6, 2.4, 3.4, 1.2, 1.2, '#3a3a2a'],
      ['l', -1.6, -1, 4, -3, -2.6, 9 + v, '#5a5a5a', 0.8], ['b', -3, -2.6, 8 + v, 0.4, 3.4, 2.4, '#c8a030'], ['F', -2.78, -1.2, 1.2, 8.4 + v, 10 + v, '#2a2a2a']]),
    // the warp: twisted spikes and an eye that watches
    warpspike: prop(3, v => [['y', 0, 0, 0, 3, 3, 12 - v, 'p-2'], ['*y', 0.2, 0.2, 7, 1.4, 1.4, 5 - v * 0.4, 'p+1'], ['y', 2.6, 1.8, 0, 2, 2, 7, 'p-2'], ['y', -2.2, 2, 0, 1.6, 1.6, 6 + v, '#3a2030'],
      ...(v === 1 ? [['U', 0, 0, 16, 1.6, '#f0e0c0'], ['*c', 0.9, 0.3, 16.2, 0.7, '#ff2a2a']] : [])]),
    // a craftworld: wraithbone trees with spirit stones
    wraithtree: prop(3, v => [['C', 0, 0, 0, 0.8, 10 + v, '#e8e0c8'], ['l', 0, 0, 7, 2.4, 1.6, 11, '#e8e0c8', 0.9], ['l', 0, 0, 8, -2.2, -1.4, 12, '#e8e0c8', 0.9], ['U', 0, 0, 12 + v, 2.6, '#f0ead6'], ['U', 2.4, 1.6, 11.4, 1.6, '#f0ead6'], ['U', -2.2, -1.4, 12.4, 1.6, '#f0ead6'],
      ['*U', 0.8, 0.8, 12 + v, 1, 'p'], ['*U', 2.6, 2.2, 11.2, 0.6, 'p'], ['*U', -1.8, -0.8, 12.6, 0.6, 'p']]),
    // the Tyranids: spore chimneys that breathe
    sporechimney: prop(3, v => [['C', 0, 0, 0, 2.6, 5, 'p-1'], ['C', 0, 0, 5, 2, 4 + v, 'p'], ['C', 0, 0, 9 + v, 1.6, 2, 'p+1'], ['T', 0, 0, 11 + v, 1.2, 1.2, '#3a0e2a'], ['F', 2.02, -0.4, 0.4, 0.6, 11, '#c86aa8'], ['S', 2.02, -0.4, 0.4, 0.6, 11, '#a85890'],
      ['*c', 0.2, -0.4, 13 + v, 0.6, '#f0b0e0'], ['*c', -0.4, 0.6, 15 + v, 0.45, '#f0b0e0'], ['c', 0.6, 0.2, 17 + v, 0.35, '#f0b0e0'], ['C', 3, 2.4, 0, 1, 3.6, 'p-1'], ['T', 3, 2.4, 3.6, 0.6, 0.6, '#3a0e2a']]),
    // the Backyard: flowers as tall as a toy soldier and then some
    flowers: prop(3, v => { const pc = ['p', '#ffe040', '#8a6aff'][v], hs = [12, 9, 14]; const o = [['l', 0, 0, 0, 0, 0, hs[0], '#3a8a2a', 1], ['l', 2.6, 1.6, 0, 2.6, 1.6, hs[1], '#3a8a2a', 1], ['P', 0.2, [0, 4, 2.4, 6.4, 0.4, 5], '#4aa03a'], ['P', 2.8, [1.6, 3, -0.6, 5.4, 1.4, 4.4], '#4aa03a']];
      for (const [f, l, z] of [[0, 0, hs[0]], [2.6, 1.6, hs[1]]]) { o.push(...ring(5, 1.5, (a, b) => [['U', f + a, l + b, z, 1.1, pc]])); o.push(['U', f, l, z + 0.3, 0.9, '#ffd030']); }
      o.push(['l', -2.4, 2, 0, -2.8, 2.4, 6, '#5ab040', 0.8], ['l', -2, 2.6, 0, -1.4, 3.2, 5, '#5ab040', 0.8]); return o; }),
    // the Sandbox: buckets and spades
    pailspade: prop(3, v => { const bc = ['p', '#3a8ae8', '#f2c230'][v]; return [['C', 0, 0, 0, 2.6, 4.6, bc], ['C', 0, 0, 4.6, 2.9, 0.6, bc + '+1'], ['T', 0, 0, 5.2, 2.4, 2.4, '#e8d090'], ['l', -2.6, -1.4, 5, 0, 0, 8.6, '#2a2a2a', 0.5], ['l', 0, 0, 8.6, 2.6, 1.4, 5, '#2a2a2a', 0.5],
      ['l', 1, -0.6, 4, 4, -2, 12, '#e84a3a', 0.9], ['b', 4.2, -2.2, 12, 1.2, 1.6, 1.2, '#e84a3a'], ...(v === 1 ? [['b', 3.6, 3, 0, 3, 3, 2.4, '#e8d090'], ['y', 3.6, 3, 2.4, 3, 3, 1.4, '#d8c080']] : [])]; }),
    // the Pool Deck: umbrellas, noodles and loungers
    noodle: prop(3, v => v === 0 ? [['C', 0, 0, 0, 0.4, 12, '#e8e8e8'], ['y', 0, 0, 10.4, 10, 10, 3, 'p'], ['F', 5.02, -2, 2, 10.4, 10.9, '#ffffff'], ['S', 5.02, -2, 2, 10.4, 10.9, '#ffffff'], ['T', 0, 0, 0.05, 2.4, 2.4, '#b8c8d8']]
      : v === 1 ? [['C', 0, -1.4, 0, 0.9, 9, 'p'], ['C', 1.2, 0.6, 0, 0.9, 11, '#4ad86a'], ['C', -1.2, 1, 0, 0.9, 8, '#ff4ab8'], ['T', 0, -1.4, 9, 0.5, 0.5, 'p-2'], ['T', 1.2, 0.6, 11, 0.5, 0.5, '#2a8a4a'], ['T', -1.2, 1, 8, 0.5, 0.5, '#a02a7a']]
      : [['b', 0, 0, 2, 9, 4, 0.8, '#ffffff'], ['B', 0, 1.6, 0, 0.6, 0.6, 2, '#c0c8d0'], ['B', 3.6, 1.6, 0, 0.6, 0.6, 2, '#c0c8d0'], ['B', -3.6, 1.6, 0, 0.6, 0.6, 2, '#c0c8d0'], ['b', -5, 0, 2.6, 1, 4, 4, '#ffffff'], ['F', -4.48, -1.8, 1.8, 3, 6.2, 'p'], ['b', 0.6, 0, 2.8, 7, 3.4, 0.5, 'p']]),
    // the Swamp: reeds and cattails
    reedbed: prop(3, v => { const o = []; const pts = [[0, 0, 12], [1.6, 1.2, 10], [-1.4, 1.6, 9], [1, -1.6, 11], [-0.6, -0.4, 13], [2.6, -0.2, 8]]; for (const [f, l, h] of pts.slice(0, 4 + v)) { o.push(['l', f, l, 0, f + 0.4, l + 0.2, h, 'p', 0.7]); if (h > 9) o.push(['b', f + 0.36, l + 0.18, h - 3.2, 0.7, 0.7, 2.6, '#7a4a2a']); }
      o.push(['P', -2.4, [2, 0, 3.6, 7, 2.6, 0], '#5a8a3a'], ['P', 2.4, [-2, 0, -3.4, 6, -2.6, 0], '#4a7a2a']); return o; }),
  };
  A.VTREE_STIFF = new Set(['ruinpillar', 'neonspire', 'turbolaser', 'vaporator', 'mandocrystal', 'gothicspire', 'scrapheap', 'warpspike', 'sporechimney', 'pailspade', 'noodle']);

  // the peaks: base-game mountains stand where these do in the plain world
  const towers = (list) => { const o = []; for (const t of list) { const [f, l, w, h, c, win, top] = t; o.push(['b', f, l, 0, w, w, h, c]); if (win) windows(o, f, l, w, w, 1.6, h - 1, win, c); if (top) o.push(...top(f, l, w, h, c)); } return o; };
  const MTN = A.VMTN = {
    // New York: a block of skyscrapers, the tallest with a stepped crown and a spire
    skyscraper: prop(2, v => towers(v ? [
      [-4, -4, 8, 30, '#8a94a4', '#d8e4f0', (f, l, w, h, c) => [['b', f, l, h, w - 2, w - 2, 4, c], ['b', f, l, h + 4, w - 4, w - 4, 3, c + '+1'], ['l', f, l, h + 7, f, l, h + 15, '#c8ccd4', 0.7], ['*c', f, l, h + 15, 0.5, '#ff4a3a']]],
      [5, -3, 6.5, 22, '#4a7aa8', '#a8d8f0'], [-3, 6, 6.5, 16, '#a86a4a', '#f0d890'], [5, 6, 5.5, 11, '#7a7e86', '#e8e0b0']
    ] : [
      [-3, -3, 9, 34, '#9aa4b2', '#a8d0f0', (f, l, w, h, c) => [['y', f, l, h, w, w, 5, c + '-1'], ['b', f + w / 2 + 0.1, l, h - 6, 0.2, w * 0.7, 3, '#d82a2a'], ['*F', f + w / 2 + 0.3, l - w * 0.3, l + w * 0.3, h - 5.4, h - 3.6, '#ffffff']]],
      [6, -2, 6, 18, '#6a7078', '#f0e8b0'], [-2, 7, 6, 22, '#4a6a8a', '#b8e0f8'], [6, 7, 5, 9, '#a86a4a', '#f0d890']
    ])),
    // Titan: the ruins of a dead world's towers, broken off
    titanruin: prop(2, v => [['b', -3, -2, 0, 8, 8, 18, 'p'], ['y', -1, -4, 18, 4, 4, 4, 'p+1'], ['b', -5, 0, 18, 4, 4, 2, 'p-1'], ...windows([], -3, -2, 8, 8, 4, 16, '#3a1a12', 'p', { rh: 2.6, gap: 2.4, cw: 2 }),
      ['b', 6, 3, 0, 6, 6, v ? 11 : 7, 'p-1'], ['y', 6, 3, v ? 11 : 7, 6, 6, 2, 'p'], ['b', 1, 8, 0, 10, 3, 2.4, 'p'], ['b', 4, -6, 0, 3, 3, 4, 'p+1'], ['l', -3, 2, 18, -3, 2, 22, '#6a3a2a', 0.6]]),
    // Asgard: the golden spires of the city
    goldspire: prop(2, v => [['b', 0, 0, 0, 12, 12, 5, '#d8c890'], ['b', 0, 0, 5, 7, 7, 16, 'p'], ['y', 0, 0, 21, 7, 7, 14, 'p+1'], ...windows([], 0, 0, 7, 7, 8, 19, '#fff6c0', 'p', { cw: 99, rh: 1, gap: 3 }),
      ['b', 5.4, -4, 5, 3, 3, 10, 'p-1'], ['y', 5.4, -4, 15, 3, 3, 9, 'p'], ['b', -4, 5.4, 5, 3, 3, v ? 13 : 8, 'p-1'], ['y', -4, 5.4, v ? 18 : 13, 3, 3, 8, 'p'], ['*c', 0, 0, 35.4, 0.8, '#ffffff'], ['*F', 6.03, -1.4, 1.4, 0.8, 4, '#ffe890']]),
    // Knowhere: a mined-out rock lit by the town that clings to it
    asteroidrock: prop(2, v => [['y', 0, 0, 0, 20, 18, 17, 'p'], ['y', 4, -4, 0, 11, 10, 12, 'p+1'], ['y', -5, 4, 0, 10, 10, 9, 'p-1'], ['*F', 4.1, -1.6, 0.6, 3, 5, '#ffe04a'], ['*F', 6.6, 0.4, 1.6, 2, 3.4, '#ff4ab8'], ['*S', 4.5, -3, -1, 4, 5.6, '#4af0ff'],
      ['b', v ? -4 : 5, v ? -5 : 4, 0, 3.4, 3.4, 13, '#4a4654'], ['*F', (v ? -4 : 5) + 1.73, (v ? -5 : 4) - 1, (v ? -5 : 4) + 1, 10, 11.4, '#ff4ab8'], ['l', v ? -4 : 5, v ? -5 : 4, 13, v ? -4 : 5, v ? -5 : 4, 18, '#8a8698', 0.6], ['*c', v ? -4 : 5, v ? -5 : 4, 18, 0.6, '#ff3a5a']]),
    // Latveria: a crag with Doom's castle on top
    castlecrag: prop(2, v => [['y', 0, 0, 0, 20, 18, 12, 'p'], ['y', -4, 4, 0, 10, 10, 9, 'p-1'], ['b', 1, -1, 9, 8, 8, 7, '#5a5e66'], ['B', 4.6, 3.6, 9, 2.6, 2.6, 11, '#5a5e66'], ['y', 4.6, 3.6, 20, 2.6, 2.6, 4, '#2a5a3a'], ['y', 4.6, -3.6, 20, 2.6, 2.6, 4, '#2a5a3a'],
      ['F', 5.03, -1.2, 1.2, 9, 12, '#1a1c20'], ['b', 1, -1, 16, 8.4, 8.4, 0.8, '#4a4e56'], ['l', 1, -1, 16.8, 1, -1, 22, '#3a3a3a', 0.5], ['b', 1, -0.2, 20, 0.2, 1.8, 1.4, '#2a7a3a'], ['*F', 5.03, -3, -2.2, 13, 14, '#ffd860'], ['*S', 3.03, -1, 0, 13, 14, '#ffd860']]),
    // the Death Star: a command tower bristling with sensors
    sensortower: prop(2, v => [['b', 0, 0, 0, 12, 12, 4, 'p'], ['b', 0, 0, 4, 6, 6, 18, 'p+1'], ['b', 0, 0, 22, 10, 4, 3, 'p'], ...windows([], 0, 0, 6, 6, 6, 20, '#e8f4ff', 'p+1', { cw: 99, rh: 0.6, gap: 2.6 }), ['F', 3.03, -2.4, 2.4, 0, 2, '#2a3038'],
      ['l', 0, 0, 25, 0, 0, 31, '#5a6068', 0.7], ['l', -3, 0, 25, -3, 0, 29, '#5a6068', 0.5], ['*c', 0, 0, 31, 0.6, '#ff3a3a'], ['H', 4, -4, 4, 2.6, '#9aa0a8'], ['T', 4.6, -3.6, 5.6, 1.6, 1.6, '#5a6068'], ['*F', 6.03, 1, 5, 2.6, 3.2, '#7aff6a']]),
    // Yavin 4: the old temple, stepped, with the Rebel hangar in its foot
    massassi: prop(2, v => [['b', 0, 0, 0, 18, 18, 5, 'p'], ['b', 0, 0, 5, 14, 14, 5, 'p-1'], ['b', 0, 0, 10, 10, 10, 5, 'p'], ['b', 0, 0, 15, 6, 6, 4, 'p-1'], ['F', 9.03, -4, 4, 0, 3.6, '#1a1a1a'], ['*F', 9.04, -3.6, 3.6, 0.2, 0.6, '#ffe890'],
      ['F', 7.03, -1, 1, 5, 9, '#2a2a2a'], ['F', 5.03, -1, 1, 10, 14, '#2a2a2a'], ['l', 7, 7, 5, 9, 9, 0, '#3a7a2a', 0.9], ['l', -6, 7, 10, -8, 9, 5, '#3a7a2a', 0.9], ['U', 8, 8, 1, 2.4, '#4a8a3a'], ['U', -8, 8, 1, 2, '#3a7a2a']]),
    // Tatooine: sandstone mesas and a homestead's dome
    mesa: prop(2, v => [['b', -2, -3, 0, 12, 10, 13, 'p'], ['S', 2.03, -8, 4, 4, 5, 'p+1'], ['F', 4.03, -8, 2, 4, 5, 'p+1'], ['F', 4.03, -8, 2, 9, 9.6, 'p-2'], ['S', 2.03, -8, 4, 9, 9.6, 'p-2'], ['b', -2, -3, 13, 9, 7, 2, 'p+1'],
      ['b', 6, 4, 0, 6, 7, v ? 8 : 5, 'p-1'], ['H', -5, 7, 0, 3.4, '#e8d0a0'], ['F', -1.6, 6.4, 7.6, 0.4, 2, '#3a2a1a'], ['C', 3, 8, 0, 0.6, 5, '#b8b0a0'], ['b', 3, 8, 5, 2, 0.3, 1, '#b8b0a0']]),
    // Mandalore: white rock and a domed city
    domecrag: prop(2, v => [['y', -2, -2, 0, 16, 14, 10, 'p'], ['b', 4, 3, 0, 12, 12, 6, '#e8e4d8'], ['H', 4, 3, 6, 5.4, '#a8d8f0'], ['*c', 4, 3, 12.4, 0.6, '#ffffff'], ...windows([], 4, 3, 12, 12, 1.4, 5, '#7ab8d8', '#e8e4d8', { rh: 1, gap: 1.4, cw: 1.4 }),
      ['b', -4, 6, 0, 5, 5, v ? 9 : 6, '#d8d4c8'], ['H', -4, 6, v ? 9 : 6, 2.4, '#a8d8f0']]),
    // Gondor: the White Mountains, and a beacon lit on the peak
    whitemtn: (ctx, x, y, s, col, seed) => { A.drawMountain(ctx, x, y, s, col, seed, true); const tx = x + (seed % 2 ? -7 : 0) * s, ty = y + (seed % 2 ? -12 : -17) * s; drawItems(ctx, tx, ty + 1.2 * s, s, col, BEACON); },
    // Mordor: the fire mountain
    volcano: prop(2, v => [['y', 0, 0, 0, 22, 20, 20, 'p'], ['y', 2, 2, 0, 14, 12, 12, 'p-1'], ['*P', 0, [-1.2, 20, 1.2, 20, 0.6, 12, 1.8, 6, 1, 0, -0.4, 6, -0.6, 12], '#ff6a1a'], ['*Q', 0, [-1, 20, 1.2, 20, 2.6, 9, 4.6, 0, 3.4, 0, 1.4, 9], '#ff8a2a'],
      ['*U', 0, 0, 20, 2.2, '#ffb040'], ['U', -0.6, 0.6, 24 + v, 2.2, '#4a4440'], ['U', 0.8, -0.4, 27.6 + v, 2.8, '#3a3632'], ['U', -1, 0.2, 31.6 + v, 3.2, '#2a2826']]),
    // Erebor: the Lonely Mountain and its great gate
    lonely: prop(2, v => [['y', 0, 0, 0, 24, 22, 24, 'p'], ['y', -2, -3, 0, 14, 12, 15, 'p+1'], ['P', 0, [-2.4, 0, 2.4, 0, 2.4, 6, 0, 8, -2.4, 6], '#1e1c1a'], ['P', 0.05, [-3.4, 0, -2.4, 0, -2.4, 7, -3.4, 7], '#9a9890'], ['P', 0.05, [2.4, 0, 3.4, 0, 3.4, 7, 2.4, 7], '#9a9890'],
      ['*F', 0.1, -1.6, 1.6, 0, 0.6, '#ffb040'], ['y', 0, 0, 20, 4, 4, 4, '#f4f6f8']]),
    // Lothlórien: the green hill of Cerin Amroth
    hill: prop(2, v => [['H', 0, 0, 0, 11, 'p'], ['H', 4, 4, 0, 6, 'p+1'], ['C', -1, -1, 9, 0.9, 7, '#d0d4d8'], ['U', -1, -1, 18, 3.6, '#e8c040'], ['U', 1, 0, 16.6, 2.4, '#f0d050'], ['C', 3, -3, 6, 0.7, 5, '#d0d4d8'], ['U', 3, -3, 12.4, 2.6, '#e8c040'], ['*c', 2, 4, 9, 0.6, '#f8f8ff'], ['*c', -3, 5, 6, 0.5, '#f8f8ff']]),
    // Rohan: the mountains, with the Deeping Wall across a gap at their feet
    peaks: (ctx, x, y, s, col, seed) => { A.drawMountain(ctx, x, y, s, col, seed, true); drawItems(ctx, x + 2 * s, y + 6 * s, s, col, DEEPING); },
    // a hive world: a hive spire, its windows lit through the smog
    hivespire: prop(2, v => [['b', 0, 0, 0, 16, 16, 8, 'p'], ['b', 0, 0, 8, 11, 11, 12, 'p+1'], ['b', 0, 0, 20, 7, 7, 10, 'p'], ['y', 0, 0, 30, 7, 7, 8, 'p-1'], ...windows([], 0, 0, 16, 16, 2, 7, '#ffb040', 'p', { rh: 0.8, gap: 1.6, cw: 1.2 }), ...windows([], 0, 0, 11, 11, 10, 19, '#ffc860', 'p+1', { rh: 0.8, gap: 1.6, cw: 1.2 }),
      ...windows([], 0, 0, 7, 7, 22, 29, '#ffd880', 'p', { rh: 0.8, gap: 1.6, cw: 1.2 }), ['C', 6, -6, 8, 1.2, 10, '#4a4a4a'], ['U', 6, -6, 19 + v, 2, '#6a6a6a'], ['U', 5.4, -6.6, 22 + v, 2.6, '#5a5a5a'], ['b', 0, 0, 38, 0.4, 3, 0.4, '#d8b040'], ['l', 0, 0, 38, 0, 0, 41, '#d8b040', 0.5]]),
    // the Orks: a mountain of scrap with a glyph and a smokestack
    scrapmound: prop(2, v => [['y', 0, 0, 0, 22, 20, 14, 'p'], ['b', -3, 2, 6, 6, 4, 4, '#8a8a8a'], ['b', 3, -4, 5, 5, 5, 3, '#a0603a'], ['C', 5, 4, 0, 1.6, 6, '#6a6a5a'], ['b', -1, -1, 11, 2, 2, 8, '#7a6a5a'], ['b', -1, -1, 19, 0.4, 7, 4.4, '#c8a030'],
      ['F', -0.78, -2.4, 2.4, 19.6, 22.8, '#2a2a2a'], ['F', -0.76, -1.4, 1.4, 20.4, 21.6, '#c8a030'], ['C', 6, -4, 8, 1, 8, '#5a5a5a'], ['U', 6, -4, 18 + v, 1.8, '#4a4a4a'], ['U', 5.4, -4.6, 21 + v, 2.4, '#3a3a3a'], ['*c', 6, -4, 16.6, 0.6, '#ff8a2a']]),
    // the warp: a twisted crag under a burning star
    warpcrag: prop(2, v => [['y', 0, 0, 0, 18, 16, 18, 'p'], ['y', 5, 2, 0, 8, 8, 14, 'p-1'], ['y', -5, 4, 0, 8, 8, 10, 'p+1'], ['*P', 0, [-0.6, 4, 0.6, 4, 1.4, 10, 0.4, 16, -0.4, 16, -1.4, 10], '#ff4ac0'],
      ...ring(8, 3.2, (a, b) => [['*l', 0, 0, 26 + v, 0, a, 26 + v + b, '#ff3a5a', 0.9]]), ['*U', 0, 0, 26 + v, 1, '#ff6a8a'], ['U', 6, -5, 20, 1.6, 'p-1'], ['U', -6, 5, 16, 1.2, 'p-1']]),
    // a craftworld: crystal domes and wraithbone spires
    wraithcrystal: prop(2, v => [['H', 0, 0, 0, 9, '#e0d8c0'], ['*H', 0, 0, 5, 5, 'p'], ['C', 5, -5, 0, 1.4, 16, '#e8e0c8'], ['y', 5, -5, 16, 2.6, 2.6, 8, '#f0ead6'], ['*U', 5, -5, 12, 1, 'p'], ['C', -5, 5, 0, 1.2, v ? 12 : 9, '#e8e0c8'], ['y', -5, 5, v ? 12 : 9, 2.2, 2.2, 6, '#f0ead6'],
      ['*U', -5, 5, v ? 8 : 6, 0.8, 'p']]),
    // the Tyranids: a hive mound and its capillary tower
    hivemound: prop(2, v => [['H', 0, 0, 0, 11, 'p-1'], ['C', 0, 0, 4, 3.4, 12, 'p'], ['C', 0, 0, 16, 2.4, 8, 'p+1'], ['y', 0, 0, 24, 3.6, 3.6, 8, 'p'], ['F', 3.42, -0.6, 0.6, 5, 15, '#c86aa8'], ['S', 3.42, -0.6, 0.6, 5, 15, '#a85890'],
      ...ring(6, 3.4, (a, b) => [['l', a, b, 12, a * 2, b * 2, 6, 'p-2', 1]]), ['*c', 1, 1.6, 20, 0.8, '#f0b0e0'], ['*c', -1.4, 0.6, 26, 0.6, '#f0b0e0'], ['T', 5, 5, 0, 3, 2, '#3a0e2a'], ['C', 5, 5, 0, 1.6, 4, 'p']]),
    // the Backyard: a garden's flowerpot, or a watering can
    flowerpot: prop(2, v => v ? [['C', 0, 0, 0, 6, 8, '#3aa05a'], ['C', 0, 0, 8, 6, 1.2, '#2a8a4a'], ['l', 4, 0, 4, 12, 4, 14, '#3aa05a', 2.2], ['T', 12, 4, 14, 1.4, 1.4, '#2a8a4a'], ['l', -2, -3, 9, -6, -1, 13, '#3aa05a', 1.4], ['l', -6, -1, 13, -4, 3, 9, '#3aa05a', 1.4], ['T', 0, 0, 9.2, 5, 5, '#2a6a8a']]
      : [['C', 0, 0, 0, 6.6, 10, 'p'], ['C', 0, 0, 10, 7.6, 2.4, 'p+1'], ['T', 0, 0, 12.4, 6.6, 6.6, '#5a3a22'], ['l', 0, 0, 12, 0, 0, 24, '#3a8a2a', 1.2], ['P', 0.4, [0, 16, 4, 19, 1, 18], '#4aa03a'], ['P', 0.4, [0, 18, -4, 21, -1, 20], '#4aa03a'],
        ...ring(6, 2.2, (a, b) => [['U', a, b, 25, 1.8, '#ff6a8a']]), ['U', 0, 0, 25.4, 1.6, '#ffd030'], ['l', 2, 3, 12, 4, 6, 18, '#3a8a2a', 1], ['U', 4, 6, 19, 1.6, '#ffffff']]),
    // the Sandbox: a sandcastle, pail-moulded towers and all
    sandcastle: prop(2, v => [['b', 0, 0, 0, 14, 14, 6, 'p'], ...ring(4, 7, (a, b) => [['C', a * 0.92, b * 0.92, 0, 2.6, 10, 'p+1'], ['T', a * 0.92, b * 0.92, 10, 2, 2, 'p-1']]), ['C', 0, 0, 6, 3.6, 8, 'p'], ['y', 0, 0, 14, 4.4, 4.4, 5, 'p+1'], ['l', 0, 0, 19, 0, 0, 23, '#2a2a2a', 0.4], ['b', 0.1, 1, 22, 0.1, 2, 1.2, '#e84a3a'],
      ['F', 7.03, -1.4, 1.4, 0, 3.6, '#a08050'], ...(v ? [['b', 9, 8, 0, 3, 3, 2, '#3a8ae8']] : [])]),
    // the Pool Deck: stacked toy blocks
    blockstack: prop(2, v => { const C = ['#e84a3a', '#4a8ae8', '#f2c230', '#4ab85a', '#ff8a2a']; const o = []; const st = v ? [[-3, -3, 0, 0], [3, -3, 0, 1], [-3, 3, 0, 2], [0, 0, 6, 3], [3, 3, 0, 4]] : [[-3, 0, 0, 0], [3, 0, 0, 1], [0, 0, 6, 2], [0, 0, 12, 3], [5, 6, 0, 4]];
      for (const [f, l, z, i] of st) { o.push(['b', f, l, z, 6, 6, 6, C[i]]); o.push(['F', f + 3.03, l - 1.6, l + 1.6, z + 1.2, z + 4.8, '#ffffff']); o.push(['F', f + 3.05, l - 1, l + 1, z + 1.8, z + 4.2, C[(i + 2) % 5]]); o.push(['S', l + 3.03, f - 1.6, f + 1.6, z + 1.2, z + 4.8, '#f0f0f0']); } return o; }),
    // the Swamp: a ruined bunker sunk in a mud mound, sandbags round it
    bunkerruin: prop(2, v => [['H', 0, 0, 0, 10, '#6a6040'], ['b', 1, 0, 3, 10, 10, 5, 'p'], ['b', 1, 0, 8, 11, 11, 1.2, 'p+1'], ['F', 6.03, -3, 3, 5, 6.4, '#1a1a1a'], ['y', -2, -3, 9.2, 3, 3, 2, 'p-1'],
      ...ring(6, 7.6, (a, b) => [['b', a, b, 0, 2.6, 1.8, 1.4, '#a89870'], ['b', a, b, 1.4, 2.4, 1.6, 1.2, '#988860']]), ['l', -3, 3, 9, -5, 5, 14, '#3a3a2a', 0.4], ['b', -5, 5.3, 12.4, 0.1, 1.8, 1.4, '#6a6a60']]),
  };
  const BEACON = [['b', 0, 0, 0, 3.2, 3.2, 1.2, '#7a5230'], ['B', 1, 1, 1.2, 0.5, 0.5, 2, '#6a4220'], ['*y', 0, 0, 1.2, 2.4, 2.4, 4, '#ff8a2a'], ['*y', 0, 0, 2, 1.2, 1.2, 4.4, '#ffd060']];
  const DEEPING = [['b', 0, 0, 0, 2.6, 12, 5, '#a8a49a'], ['F', 1.33, -6, 6, 4.2, 5, '#8a867c'], ['b', 0, -4, 5, 2.6, 1.4, 1, '#a8a49a'], ['b', 0, 0, 5, 2.6, 1.4, 1, '#a8a49a'], ['b', 0, 4, 5, 2.6, 1.4, 1, '#a8a49a'], ['F', 1.33, -1, 1, 0, 2.6, '#2a2a2a'], ['b', 2, 6, 0, 4, 4, 8, '#b8b4aa'], ['y', 2, 6, 8, 4, 4, 2, '#8a867c']];

  // ============================================================== resources: what a region's fruit, crops, game, ore and fish are
  // (ctx, cx, cy, s, t, c): c is the colour the region gave it ('p' in the lists), or null for its own
  const RS = 1.35; // drawn a size up from the unit lists so they read at map zoom
  const still = (def, items) => (ctx, cx, cy, s, t, c) => drawItems(ctx, cx, cy, s * RS, c || def, items);
  const afloat = (def, items, amp) => (ctx, cx, cy, s, t, c) => drawItems(ctx, cx, cy + Math.sin(t * 1.6) * (amp || 1.2) * s, s * RS, c || def, items);
  const at = (f, l, items) => ['@', f, l, 0, items];
  const beastLegs = (f0, f1, l, h, c) => [['B', f0, l, 0, 1.3, 1.3, h, c], ['B', f1, l, 0, 1.3, 1.3, h, c]];
  A.VRES = {
    // ---- the city ----
    hotdog: still('#d8d8dc', [at(-2, -1, [['b', 0, 0, 1.6, 7, 4, 3.6, 'p'], ['F', 3.53, -1.6, 1.6, 2.2, 4.4, '#e84a3a'], ['O', 2.03, -2, 1.4, 1.3, 1.3, '#2a2a2a'], ['O', 2.03, 2, 1.4, 1.3, 1.3, '#2a2a2a'], ['C', 0, 0, 5.2, 0.25, 5.4, '#8a8a8a'], ['y', 0, 0, 9.6, 8.4, 8.4, 2.2, '#f2c230'], ['F', 4.22, -1.4, 1.4, 9.6, 10.2, '#e84a3a'], ['S', 4.22, -1.4, 1.4, 9.6, 10.2, '#e84a3a'], ['b', 1, -0.6, 5.2, 2.4, 1, 0.8, '#c87a3a']]),
      at(4, 4, [['C', 0, 0, 0, 1.2, 3.2, '#4a5a4a'], ['T', 0, 0, 3.2, 1.2, 1.2, '#2a3a2a']])]),
    planters: still('#8a5a3a', [...[[-3, -2], [3, -2], [-3, 3], [3, 3]].map(([f, l]) => at(f, l, [['b', 0, 0, 0, 5, 3, 1.8, 'p'], ['b', 0, 0, 1.8, 4.4, 2.4, 0.3, '#4a3020'], ['U', -1.2, 0, 2.8, 1.1, '#4aa03a'], ['U', 0.4, 0.2, 3, 1.2, '#5ab048'], ['U', 1.6, -0.2, 2.7, 1, '#4aa03a'], ['c', 0.2, 0.6, 3.4, 0.45, '#e8483a']]))]),
    foodtruck: still('#4ab8d8', [['b', 0, 0, 1.4, 11, 5, 6, 'p'], ['b', 4.6, 0, 1.4, 2.6, 5, 4, 'p+1'], ['F', 5.93, -2, 2, 3.4, 5, '#2a3a4a'], ['S', 2.53, -3.6, 2.4, 3.4, 6.4, '#2a2a2a'], ['S', 2.55, -3.4, 2.2, 3.6, 4.2, '#f2c230'],
      ['b', -0.6, 3.4, 6.8, 6.4, 1.6, 0.4, '#e84a3a'], ['O', 2.55, -3.4, 1.4, 1.3, 1.3, '#1a1a1a'], ['O', 2.55, 3.4, 1.4, 1.3, 1.3, '#1a1a1a'], ['b', -1, 0, 7.4, 5, 3, 1.6, '#f0f0f0'], ['F', 1.53, -1.2, 1.2, 7.8, 8.6, '#e84a3a']]),
    wreck: still('#5a6a72', [['T', 0, 0, 0.05, 6, 4, '#2a2a2a'], ['b', -2, -1, 0, 6, 3.4, 2.2, 'p'], ['P', 1, [-3, 0, -1, 5, 2, 2.6, 3, 0], 'p+1'], ['Q', 1.7, [-2, 0, 0, 4.4, 3, 1.4, 4, 0], 'p-1'], ['b', 3, 3, 0, 3, 2.4, 1.2, 'p-1'], ['l', -2, -1, 2.2, -4, -3, 6.4, 'p+1', 0.9], ['l', 3, 3, 1.2, 5, 4, 4.4, 'p', 0.7], ['*c', -1, 0.8, 1.6, 0.6, '#6ac8ff']]),
    crates: still('#8a6a4a', [['b', -2, -1.4, 0, 4.4, 4.4, 4.2, 'p'], ['b', 2.6, 1.6, 0, 4, 4, 3.2, 'p-1'], ['b', -1.8, -1.2, 4.2, 3.4, 3.4, 3, 'p+1'], ['F', 0.23, -3.4, 0.6, 1.8, 2.4, '#2a2a2a'], ['S', 0.83, -4, -0.2, 1.8, 2.4, '#2a2a2a'], ['F', 4.63, 0, 3.2, 1.2, 1.8, '#f2c230'], ['F', -0.08, -2.2, -0.2, 5.4, 6.2, '#e8e8e8']]),
    hydro: still('#8a9098', [['b', 0, 0, 0, 10, 4, 0.6, 'p-1'], ['B', 4.6, 1.6, 0, 0.6, 0.6, 7.6, 'p'], ['B', -4.6, 1.6, 0, 0.6, 0.6, 7.6, 'p'], ...[2.4, 5.2].flatMap(z => [['b', 0, 0, z, 10, 3.6, 0.5, 'p+1'], ...[-3.6, -1.2, 1.2, 3.6].map(f => ['U', f, 0, z + 1.2, 1, '#4ab048']), ['*b', 0, 0, z + 2.2, 9, 0.5, 0.25, '#d060ff']]), ['b', 0, 0, 7.6, 10.4, 4.4, 0.4, 'p']]),
    crystals: still('#9a4ad8', [['b', 0, 0, 0, 8, 7, 1, '#5a5a62'], ['*y', 0, 0, 1, 2.6, 2.6, 7, 'p'], ['y', -2.6, 1.6, 1, 2, 2, 4.4, 'p-1'], ['y', 2.2, 2, 1, 1.8, 1.8, 5, 'p+1'], ['y', 1.6, -2.2, 1, 1.6, 1.6, 3.6, 'p'], ['y', -2, -2, 1, 1.4, 1.4, 3, 'p+1']]),
    fungus: still('#c84a2a', [['C', 0, 0, 0, 0.8, 4, '#f0e6d0'], ['H', 0, 0, 4, 2.8, 'p'], ['c', 1, 0.6, 6, 0.4, '#ffffff'], ['C', 3.4, 2.2, 0, 0.6, 2.6, '#f0e6d0'], ['H', 3.4, 2.2, 2.6, 2, 'p+1'], ['C', -3, 2.4, 0, 0.5, 2, '#f0e6d0'], ['H', -3, 2.4, 2, 1.6, 'p-1'], ['C', 2.6, -2.8, 0, 0.5, 3, '#f0e6d0'], ['H', 2.6, -2.8, 3, 1.8, 'p']]),
    goldapples: still('#f2c230', [['C', 0, 0, 0, 0.8, 4.4, '#8a6a3a'], ['U', 0, 0, 7, 3.6, '#4a9a3a'], ['U', 1.6, 1.2, 6, 2.4, '#5aaa48'], ...[[2.4, 2, 6.4], [-1.6, 2.6, 7.6], [1.8, -1.4, 8.6], [-2.4, -0.4, 6]].map(([f, l, z]) => ['*U', f, l, z, 0.8, 'p']), ['C', 4, 3, 0, 1.6, 1.4, '#a07a4a'], ['*U', 4, 3, 1.8, 0.7, 'p'], ['*U', 3.6, 3.6, 1.8, 0.7, 'p']]),
    // ---- creatures ----
    critter: still('#7a6a5a', [...[[-3, -2, 0], [2, 1, 1], [-1, 4, 0]].map(([f, l, k]) => at(f, l, [['b', 0, 0, 0.5, 3, 1.6, 1.4, 'p'], ['b', 1.8, 0, 0.9, 1.2, 1.2, 1.1, 'p+1'], ['c', 2.4, -0.3, 1.9, 0.25, '#1a1a1a'], ['B', 1.2, 0.5, 2, 0.4, 0.3, 0.6, 'p+1'], ['l', -1.5, 0, 1, -3.4, k ? 1 : -1, 1.6, 'p-1', 0.4], ['B', -0.8, 0.6, 0, 0.4, 0.4, 0.6, 'p-1'], ['B', 0.9, 0.6, 0, 0.4, 0.4, 0.6, 'p-1']]))]),
    bantha: still('#6a4a32', [...beastLegs(-2.6, 2.6, 1.8, 3.4, 'p-1'), ['b', 0, 0, 3, 8.4, 5.4, 4.6, 'p'], ['F', 4.23, -2.6, 2.6, 3, 4.4, 'p-1'], ['b', 5, 0, 4.2, 2.6, 3.2, 3.2, 'p+1'], ['B', 5, 2.1, 6.4, 1.6, 1, 1.4, '#e0d0a8'], ['B', 5.8, 2.6, 5.2, 1, 1, 1.6, '#e0d0a8'], ['B', 6.4, 2.4, 4.2, 0.8, 0.8, 1, '#e0d0a8'], ['c', 6.4, -0.8, 6.4, 0.35, '#1a1a1a'], ['b', -4.6, 0, 5, 1, 1, 2, 'p-1']]),
    goat: still('#e8e0d0', [...[[-2, -2], [3, 2]].map(([f, l]) => at(f, l, [...beastLegs(-1.4, 1.4, 1, 2.4, 'p-2'), ['b', 0, 0, 2.4, 4.6, 2.6, 2.4, 'p'], ['b', 2.8, 0, 3.6, 1.8, 1.8, 2, 'p+1'], ['B', 2.4, 0.6, 5.6, 0.5, 0.5, 1.6, '#8a7a6a'], ['b', 3.8, 0, 3, 0.6, 0.5, 1, 'p-1'], ['c', 3.6, -0.5, 4.8, 0.25, '#1a1a1a']]))]),
    squig: still('#d85a2a', [...[[-2, -1, 3], [3, 3, 2.2]].map(([f, l, r]) => at(f, l, [['B', -0.6, r * 0.4, 0, 0.8, 0.8, r * 0.5, '#c8a040'], ['U', 0, 0, r * 1.2, r, 'p'], ['P', r * 0.9, [-r * 0.6, r * 1.2, r * 0.6, r * 1.2, r * 0.4, r * 0.6, -r * 0.4, r * 0.6], '#3a0a0a'], ['F', r * 0.92, -r * 0.5, r * 0.5, r * 1.1, r * 1.2, '#ffffff'], ['c', r * 0.6, -r * 0.5, r * 1.8, r * 0.18, '#ffe040'], ['c', r * 0.6, r * 0.3, r * 1.8, r * 0.18, '#ffe040']]))]),
    droid: still('#2a2a2e', [at(-2, -2, [['b', 0, 0, 0.4, 3.4, 2.4, 1.6, 'p'], ['F', 1.73, -1, 1, 0.8, 1.6, '#6a6a72'], ['O', 1.23, -1, 0.4, 0.4, 0.4, '#1a1a1a']]), at(3, 2, [['C', 0, 0, 0, 1.6, 4, '#e8e8ec'], ['F', 1.6, -0.6, 0.6, 1, 3.4, '#3a6ab8'], ['H', 0, 0, 4, 1.6, '#c8ccd4'], ['c', 1, -0.2, 5, 0.35, '#1a1a1a'], ['B', 0, 1.8, 0, 0.6, 0.8, 3, '#d8d8dc']])]),
    beetle: still('#2a6a3a', [...[[-3, -1, 1], [2, 2, 1.2], [3, -3, 0.8]].map(([f, l, k]) => at(f, l, [['H', 0, 0, 0.6, 1.6 * k, 'p'], ['l', 0, 0, 1.2 * k, 0, 0, 1.2 * k, 'p-2', 0.3], ['b', 1.6 * k, 0, 0.4, 1 * k, 1 * k, 0.8 * k, 'p-2'], ['l', 2 * k, 0.3, 1, 3 * k, 1, 2, 'p-2', 0.3], ['l', 2 * k, -0.3, 1, 3 * k, -1, 2, 'p-2', 0.3], ['l', -0.6, 1.4 * k, 0.4, -0.6, 2.2 * k, 0, 'p-2', 0.3], ['l', 0.6, 1.4 * k, 0.4, 0.6, 2.2 * k, 0, 'p-2', 0.3]]))]),
    frog: still('#4ab85a', [...[[-2, -2], [3, 2]].map(([f, l]) => at(f, l, [['B', 0.6, 1.2, 0, 1.8, 1, 0.8, 'p-1'], ['b', 0, 0, 0.6, 3, 2.6, 1.6, 'p'], ['b', 1, 0, 2.2, 1.8, 2.2, 1, 'p+1'], ['B', 1.2, 0.8, 3, 0.8, 0.8, 0.8, 'p+1'], ['c', 1.6, -0.8, 3.6, 0.3, '#1a1a1a'], ['c', 1.6, 0.8, 3.6, 0.3, '#1a1a1a'], ['F', 1.93, -0.8, 0.8, 2.4, 2.6, '#2a2a2a']]))]),
    // ---- the toy box ----
    strawberry: still('#e8303a', [['T', 0, 0, 0.05, 6, 5, '#3a8a2a'], ...[[-2, -1, 1.6], [2, 1, 1.4], [0, 3, 1.2], [3, -2, 1.3]].map(([f, l, r]) => at(f, l, [['U', 0, 0, r, r, 'p'], ['c', r * 0.5, -r * 0.3, r * 1.3, 0.25, '#ffe080'], ['c', r * 0.3, r * 0.4, r * 0.8, 0.25, '#ffe080'], ['y', 0, 0, r * 1.8, r * 1.2, r * 1.2, 0.8, '#3a8a2a']])), ['P', -3.4, [0, 0, 2, 3, 3, 0], '#4aa03a']]),
    caps: still('#e84a3a', [...[[-3, -1, '#e84a3a'], [2, 2, '#3a7ae8'], [3, -3, '#f2c230'], [-1, 3, '#e8e8e8']].map(([f, l, c]) => at(f, l, [['C', 0, 0, 0, 1.8, 0.9, c], ['T', 0, 0, 0.9, 1.5, 1.5, c + '+1'], ['c', 0, 0, 0.9, 0.5, '#ffffff']]))]),
    juicebox: still('#ff8a2a', [at(-2, -1, [['b', 0, 0, 0, 3, 2, 5, 'p'], ['F', 1.53, -0.8, 0.8, 1.4, 3.4, '#ffffff'], ['F', 1.55, -0.5, 0.5, 1.8, 3, '#e84a3a'], ['l', 0.4, 0.4, 5, 1, 1.2, 8, '#f8f8f8', 0.5]]), at(3, 2, [['b', 0, 0, 0, 3, 2, 5, '#6a3ae8'], ['F', 1.53, -0.8, 0.8, 1.4, 3.4, '#ffffff'], ['l', 0.4, -0.4, 5, 0.8, -1, 7.6, '#f8f8f8', 0.5]]), at(0, 4, [['C', 0, 0, 0, 2, 0.6, '#c89050'], ['c', 0.6, -0.4, 0.7, 0.3, '#5a3a1a'], ['c', -0.6, 0.6, 0.7, 0.3, '#5a3a1a']])]),
    crumbs: still('#d8b070', [...[[-3, -1, 1.4], [2, 2, 1], [3, -2, 0.8], [-1, 3, 0.7], [0, 0, 0.6]].map(([f, l, k]) => ['b', f, l, 0, 2 * k, 1.6 * k, 0.9 * k, 'p']), ['P', 4.4, [-1, 0, 2, 2.4, 4, 0], '#c89050'], ['c', 4.5, 1.4, 0.8, 0.3, '#8a5a2a']]),
    buriedtoy: still('#e84a3a', [['H', -2, -1, -1, 3, 'p'], ['F', 0.7, -1.6, -0.2, 0.6, 1.4, '#f2c230'], ['b', 3, 2, 0, 5, 3, 1.6, '#f2c230'], ['b', 2.4, 2, 1.6, 2.4, 2.4, 1.6, '#f2c230'], ['O', 3.53, 1, 0.2, 0.9, 0.9, '#2a2a2a'], ['T', 3, 2, 0.05, 4, 2.6, '#c8b070']]),
    snacks: still('#4a8ae8', [['C', 0, 0, 0, 4, 1.6, 'p'], ['T', 0, 0, 1.6, 3.6, 3.6, '#f2c230'], ...[[-1, -1], [1, 0.6], [-0.4, 1.4], [1.2, -1.4]].map(([f, l]) => ['U', f, l, 1.9, 0.9, '#f8d860']), ['C', 5, 3, 0, 1.4, 3, '#ffffff'], ['F', 1.4 + 5, 2.4, 3.6, 0.8, 2, '#e84a3a']]),
    coins: still('#f2c230', [...[[-2, -1, 4], [2, 2, 2], [3, -2, 1]].map(([f, l, n]) => at(f, l, Array.from({ length: n }, (_, i) => ['C', 0, 0, i * 0.6, 1.8, 0.5, i % 2 ? 'p' : 'p-1']).concat([['T', 0, 0, n * 0.6, 1.6, 1.6, 'p+1']])))]),
    nails: still('#9a6a4a', [['T', 0, 0, 0.02, 3.4, 2, '#7a4a2a'], ...[[-3, -1, 0.6], [1, 2, -0.4], [3, -2, 0.2], [-1, 3, 1]].map(([f, l, k]) => at(f, l, [['l', 0, 0, 0, 3, k * 3, 1.2, 'p', 0.7], ['T', 0, 0, 0.1, 0.9, 0.9, 'p+1']]))]),
    // ---- on the water (they float) ----
    salvage: afloat('#8a9098', [['b', -3, -2, 0, 3.4, 2, 1.2, 'p'], ['P', 2, [-2, 0, 1, 2.4, 3, 0.4], 'p-1'], ['b', 3, 3, 0.4, 4, 1.6, 0.3, '#3a5a9a'], ['F', 5.03, 2.4, 3.6, 0.4, 0.7, '#5a8ad8'], ['b', -1, 4, 0, 1.6, 1.6, 1.6, 'p+1'], ['*c', -3, -2, 1.6, 0.5, '#ff5a4a']], 0.8),
    derelict: afloat('#6a7078', [['b', -2, 0, 0, 10, 4, 2.6, 'p'], ['y', 4, 0, 0, 5, 4, 2.6, 'p+1'], ['b', -4, 0, 2.6, 4, 2.6, 2, 'p-1'], ['b', -4.6, 0, 4.6, 1.4, 1, 1.6, 'p'], ['P', -7, [-2, 0, 2, 0, 1, 2, -1, 3], '#2a2a2a'], ['*c', 2, 1.4, 1.6, 0.5, '#ff4a3a'], ['*c', -1, 2.1, 1.2, 0.4, '#ffb040']], 0.6),
    chitauri: afloat('#5a6a6a', [['b', -6, 0, 0, 6, 4, 2.6, 'p'], ['b', 0, 0, 0, 6, 4.8, 3.4, 'p+1'], ['b', 5.6, 0, 0, 5, 3.6, 2.6, 'p'], ['y', 9, 0, 0, 2.4, 3, 2.2, 'p-1'], ...[-6, -3, 0, 3, 6].map(f => ['b', f, 0, f === 0 ? 3.4 : 2.6, 1, 4, 0.8, 'p-1']), ['*c', 8.4, -1, 1.6, 0.5, '#6ac8ff'], ['l', -9, 0, 1.2, -12, 1, 0.4, 'p', 1.2]], 0.5),
    exogorth: afloat('#6a5a4a', [['C', 0, 0, -1, 3.8, 5, 'p'], ['C', 0.4, 0, 4, 3.4, 4, 'p+1'], ['C', 0.8, 0, 8, 3, 3, 'p'], ['T', 0.8, 0, 11, 2.4, 2.4, '#2a0a0a'], ...ring(8, 2.4, (a, b) => [['y', 0.8 + a, b, 10.6, 0.7, 0.7, 1.6, '#f0e8d8']]), ['F', 3.8, -0.8, 0.8, 0, 7, 'p-1']], 1.4),
    abilisk: afloat('#6a4a8a', [['H', 0, 0, 0, 5, 'p'], ['T', 2.6, 0, 3.6, 2, 1.4, '#2a0a2a'], ...ring(6, 4.4, (a, b) => [['l', a * 0.6, b * 0.6, 2, a * 1.4, b * 1.4, 7, 'p+1', 1.1], ['l', a * 1.4, b * 1.4, 7, a * 1.6, b * 1.2, 9, 'p+1', 0.7]]), ['c', 3.4, -1.6, 5, 0.6, '#ffe040'], ['c', 3.4, 1.4, 5, 0.6, '#ffe040']], 1),
    mythosaur: afloat('#e0d8c0', [['b', 0, 0, 0, 7, 7, 5, 'p'], ['b', 4, 0, 1, 3, 5, 3, 'p-1'], ['B', 1, 3.6, 4, 1.6, 2, 1.6, 'p'], ['B', 0.4, 5, 5.6, 1.2, 1.4, 1.8, 'p+1'], ['B', -0.2, 5.8, 7.4, 1, 1, 2, 'p+1'], ['B', -1.6, 2, 5, 1.2, 1.2, 3, 'p'], ['y', -1.6, 0, 5, 1.6, 1.6, 4, 'p+1'], ['c', 3.6, -2, 4.4, 0.6, '#ff8a2a'], ['c', 3.6, 2, 4.4, 0.6, '#ff8a2a']], 0.8),
    tentacles: afloat('#3a4a3a', [...[[-3, -2, 9, 1], [2, 2, 11, -1], [3, -3, 7, 1]].flatMap(([f, l, h, d]) => [['C', f, l, -1, 1.2, 2, 'p'], ['l', f, l, 1, f + d * 0.6, l, h * 0.5, 'p', 2.2], ['l', f + d * 0.6, l, h * 0.5, f - d * 0.4, l + d * 0.6, h * 0.85, 'p', 1.6], ['l', f - d * 0.4, l + d * 0.6, h * 0.85, f + d * 0.8, l + d * 0.8, h, 'p', 1], ['c', f + d * 0.2, l, h * 0.4, 0.4, 'p+3']])], 0.6),
    eels: afloat('#2a2a26', [...[[-3, -1], [2, 2]].map(([f, l]) => ['l', f - 3, l, 0.4, f, l + 1, 0.6, 'p', 1.2]), ...[[-3, -1], [2, 2]].map(([f, l]) => ['l', f, l + 1, 0.6, f + 3, l, 0.4, 'p', 1.2]), ['c', 0, -1, 0.5, 0.3, '#ffe040'], ['c', 5, 2, 0.5, 0.3, '#ffe040']], 0.4),
    motes: afloat('#ffe08a', [...[[-3, -2, 2], [2, 1, 3], [0, 4, 1.4], [4, -3, 2.4], [-2, 3, 3.4]].map(([f, l, z]) => ['*c', f, l, z, 0.7, 'p'])], 1.6),
    tadpoles: afloat('#2a2a2a', [...[[-3, -1, 1], [2, 2, -1], [1, -3, 1], [-1, 3, -1]].flatMap(([f, l, d]) => [['T', f, l, 0.3, 0.9, 0.7, 'p'], ['l', f - 0.8, l, 0.3, f - 2.4, l + d * 0.6, 0.3, 'p', 0.4]])], 0.3),
    toyfish: afloat('#f2c230', [...[[-2, -1], [3, 2]].map(([f, l]) => at(f, l, [['U', 0, 0, 1, 1.8, 'p'], ['U', 1.2, 0, 2.8, 1.1, 'p'], ['b', 2.4, 0, 2.4, 1, 0.8, 0.5, '#ff8a2a'], ['c', 1.8, -0.5, 3.2, 0.22, '#1a1a1a'], ['b', -1.6, 0, 1.6, 0.8, 0.8, 0.8, 'p']]))], 0.8),
    shark: afloat('#8a9aa8', [['b', 0, 0, 0, 10, 3, 2.6, 'p'], ['y', 5.6, 0, 0, 2, 3, 2.6, 'p'], ['F', 6.6, -1, 1, 0.6, 1, '#ffffff'], ['b', 0, 0, 0, 9, 2.6, 1, '#f0f0f0'], ['P', 0, [-1, 2.6, 1.6, 6, 2, 2.6], 'p+1'], ['P', -5, [0, 1, 0, 4, 1.4, 1.8], 'p+1'], ['c', 4.6, -1.5, 2, 0.3, '#1a1a1a']], 0.9),
    fishc: afloat('#ff8a2a', [...[[-3, -1, 1], [3, 2, 0.8]].map(([f, l, k]) => at(f, l, [['T', 0, 0, 0.4, 2.4 * k, 1.4 * k, 'p'], ['P', -2.4 * k, [-1 * k, 0.2, 1 * k, 0.2, 0, 0.6], 'p+1'], ['c', 1.6 * k, -0.4, 0.7, 0.25, '#1a1a1a'], ['y', 0, 0, 0.4, 1 * k, 0.4, 1.2 * k, 'p+1']]))], 0.5),
    turtle: afloat('#4a6a3a', [['H', 0, 0, 0, 4.4, 'p'], ['c', 1, -1, 3, 0.8, 'p-2'], ['c', -1, 1, 2.6, 0.8, 'p-2'], ['b', 4.4, 0, 0.4, 2, 1.6, 1.4, '#6a7a4a'], ['c', 5.2, -0.6, 1.6, 0.25, '#1a1a1a'], ['B', 2.4, 3.6, 0, 1.4, 1.4, 0.6, '#6a7a4a'], ['B', -2.4, 3.6, 0, 1.4, 1.4, 0.6, '#6a7a4a']], 0.4),
  };
})(globalThis.SL = globalThis.SL || {});
