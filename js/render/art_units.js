/* Procedural low-poly unit art. drawUnit(ctx, gx, gy, s, spec) — (gx,gy) = feet; s=1 at tile width 64. */
(function (SL) {
  'use strict';
  const U = SL.U;
  const A = SL.Art = SL.Art || {};
  const D = (c, a) => U.shade(c, a);

  // ---------------- solid mode ----------------
  // Inside a pop-out piece every flat shape becomes a chunky solid: it is extruded back and up-right
  // (into the screen), and each visible side face is shaded by which way it faces, lit tops and
  // shaded right sides, so the whole piece reads as a low-poly 3D model rather than a cut-out.
  // EXT is the extrusion depth in art units (0 = flat); KX mirrors it for units facing left.
  let EXT = 0, KX = 1;
  const SHC = new Map();
  const shd = (c, a) => { const k = c + '|' + a; let v = SHC.get(k); if (v === undefined) { v = U.shade(c, a); if (SHC.size > 4000) SHC.clear(); SHC.set(k, v); } return v; };
  A.solid = function (d, flip) { const o = [EXT, KX]; EXT = d || 0; if (flip != null) KX = flip ? -1 : 1; return o; };
  A.solidRestore = o => { EXT = o[0]; KX = o[1]; };
  A.solidDepth = () => EXT;
  const SOX = 0.62, SOY = 0.5; // how far one unit of depth moves on screen
  function extrude(ctx, pts, fill, dMax) {
    const n = pts.length >> 1;
    if (n < 3) return;
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity, area = 0;
    for (let i = 0; i < n; i++) {
      const x = pts[i * 2], y = pts[i * 2 + 1], j = (i + 1) % n;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      area += x * pts[j * 2 + 1] - pts[j * 2] * y;
    }
    const m = Math.min(x1 - x0, y1 - y0);
    if (!(m >= 1.8)) return; // thin details stay as painted decals
    const d = Math.min(dMax, m * 1.05); // blocks are about as deep as they are wide
    if (d < 0.45) return;
    const ox = KX * SOX * d, oy = -SOY * d, sg = area > 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const ax = pts[i * 2], ay = pts[i * 2 + 1], j = (i + 1) % n, bx = pts[j * 2], by = pts[j * 2 + 1];
      const ex = bx - ax, ey = by - ay, len = Math.hypot(ex, ey);
      if (len < 0.05) continue;
      const nx = sg * ey / len, ny = -sg * ex / len;
      if (nx * ox + ny * oy <= 0.02 * d) continue; // faces away from the camera
      const sx = nx * KX; // which way it faces on screen
      const a = Math.round((-ny * 0.3 - Math.max(0, sx) * 0.42 + Math.max(0, -sx) * 0.08) * 20) / 20 - 0.03;
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.lineTo(bx + ox, by + oy); ctx.lineTo(ax + ox, ay + oy); ctx.closePath();
      ctx.fillStyle = shd(fill, a); ctx.fill();
    }
  }
  A.extrude = extrude;
  // the edges where the front meets the lit top catch a bright highlight; the bottom gets a soft shade
  function frontEdges(ctx, pts, fill) {
    const n = pts.length >> 1; let area = 0, y0 = Infinity, y1 = -Infinity, x0 = Infinity, x1 = -Infinity;
    for (let i = 0; i < n; i++) { const j = (i + 1) % n, x = pts[i * 2], y = pts[i * 2 + 1]; area += x * pts[j * 2 + 1] - pts[j * 2] * y; if (y < y0) y0 = y; if (y > y1) y1 = y; if (x < x0) x0 = x; if (x > x1) x1 = x; }
    if (Math.min(x1 - x0, y1 - y0) < 3) return;
    const sg = area > 0 ? 1 : -1, hl = shd(fill, 0.3);
    ctx.lineWidth = 0.55; ctx.lineCap = 'round'; ctx.strokeStyle = hl; ctx.beginPath();
    for (let i = 0; i < n; i++) { const j = (i + 1) % n, ax = pts[i * 2], ay = pts[i * 2 + 1], bx = pts[j * 2], by = pts[j * 2 + 1], len = Math.hypot(bx - ax, by - ay); if (len < 1) continue; const ny = -sg * (bx - ax) / len, nx = sg * (by - ay) / len; if (ny < -0.6 || nx * KX < -0.7) { ctx.moveTo(ax, ay); ctx.lineTo(bx, by); } }
    ctx.stroke();
    if (ctx.createLinearGradient && y1 - y0 > 6) { const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0.45, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,8,24,0.16)'); ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]); ctx.closePath(); ctx.fillStyle = g; ctx.fill(); }
  }
  A.poly = function (ctx, pts, fill, stroke) {
    const solid = EXT > 0 && typeof fill === 'string' && fill.charCodeAt(0) === 35;
    if (solid) extrude(ctx, pts, fill, EXT);
    ctx.beginPath(); ctx.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.stroke(); }
    if (solid) frontEdges(ctx, pts, fill);
  };
  const P = A.poly;
  A.circ = function (ctx, x, y, r, fill, n) {
    n = n || 8; const pts = [];
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + Math.PI / n; pts.push(x + Math.cos(a) * r, y + Math.sin(a) * r); }
    P(ctx, pts, fill);
  };
  const C = A.circ;
  A.ell = function (ctx, x, y, rx, ry, fill) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill(); };
  const R = (ctx, x, y, w, h, f) => {
    if (EXT > 0 && typeof f === 'string' && f.charCodeAt(0) === 35) { if (w < 0) { x += w; w = -w; } if (h < 0) { y += h; h = -h; } const q = [x, y, x + w, y, x + w, y + h, x, y + h]; extrude(ctx, q, f, EXT); ctx.fillStyle = f; ctx.fillRect(x, y, w, h); frontEdges(ctx, q, f); return; }
    ctx.fillStyle = f; ctx.fillRect(x, y, w, h);
  };
  A.rect = R;
  const line = (ctx, pts, col, w) => {
    if (EXT > 0 && w >= 0.9 && typeof col === 'string' && col.charCodeAt(0) === 35) { // a rod: a shaded copy pushed back gives it thickness
      const d = Math.min(EXT, w * 1.6), dk = shd(col, -0.36);
      for (const k of [1, 0.5]) { ctx.beginPath(); ctx.moveTo(pts[0] + KX * SOX * d * k, pts[1] - SOY * d * k); for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i] + KX * SOX * d * k, pts[i + 1] - SOY * d * k); ctx.strokeStyle = k === 1 ? dk : shd(col, -0.12); ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.stroke(); }
    }
    ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.stroke(); };
  A.line = line;

  const HEAD_DECO = new Set(['crown', 'halo', 'witch', 'skull', 'visor', 'goggles', 'wideHat', 'bandana', 'tricorn', 'helmetDive', 'masquerade', 'headband', 'feathercap', 'tiara', 'icecrown', 'dragonhat', 'dragonhelm', 'nemes', 'laurelGold', 'mask', 'foxmask', 'circlet', 'hood', 'leafy', 'beard', 'eyes', 'tentacles', 'pumpkin', 'pixel', 'flower', 'wraps']);

  // Resolve how a unit of a faction+skin looks
  A.resolve = function (type, fid, skin) {
    const def = SL.UNITS[type], f = SL.FACTIONS[fid];
    skin = skin || SL.getSkin(fid, 0);
    const look = Object.assign({}, def.look || {});
    const deco = new Set(skin.deco || []);
    let head = f.head;
    for (const d of skin.deco || []) if (HEAD_DECO.has(d) && d !== 'flower' || (d === 'flower' && !skin.legendary)) { head = d; break; }
    if (look.jackal) head = 'jackal';
    if (look.horns) head = 'bullhorns';
    if (look.hooded) head = 'hood';
    if (look.gills) head = 'fins';
    if (look.tusks) head = 'tusks';
    if (look.head) head = look.head;
    let mount = look.mount;
    if (mount === 'horse') mount = f.mount && !['turtle', 'broom', 'mech', 'dolphin', 'seahorse', 'eel', 'moth', 'bird'].includes(f.mount) ? f.mount : 'horse';
    if (look.light && mount) mount = mount;
    return {
      primary: look.tint && !look.body ? look.tint : skin.primary, secondary: skin.secondary, skin: look.bone ? '#e8e4d0' : (skin.ghost ? '#cfe8f0' : skin.skinTone),
      tint: look.tint ? (skin.idx ? U.mix(look.tint, skin.primary, 0.45) : look.tint) : null,
      head, weapon: look.weapon, shield: look.shield, armor: look.armor, robe: look.robe, mount, body: look.body || 'humanoid', kind: look.kind,
      cape: look.cape || deco.has('cape'), wings: look.wings || deco.has('wings'), bone: look.bone, glowEyes: deco.has('glowEyes'), gold: look.gold || deco.has('gold'),
      aura: skin.aura, legendary: skin.legendary, ghost: skin.ghost, small: look.small, big: look.big, deco, fx: skin.fx,
      pet: look.pet, tail: look.tail, drum: look.drum, paint: look.paint, pelt: look.pelt, lava: look.lava || deco.has('lava'), glow: look.glow,
      super: !!def.super, long: look.long, runes: look.runes || deco.has('runes'), gem: look.gem, flowers: look.flowers, cauldron: look.cauldron,
      plumes: look.plumes, banner: look.banner, rocket: look.rocket, horn: look.horn, beard: look.beard, visor: look.visor,
    };
  };

  // ---------------- headgear ----------------
  function headgear(ctx, k, L, hx, hy) {
    const p = L.primary, s = L.secondary, gold = '#f2c230', r = 5;
    switch (k) {
      case 'horned': P(ctx, [hx - 5.5, hy, hx - 5, hy - 4, hx, hy - 6.5, hx + 5, hy - 4, hx + 5.5, hy], '#9aa3ad'); P(ctx, [hx - 5, hy - 3, hx - 10, hy - 9, hx - 8, hy - 2], '#efe6cf'); P(ctx, [hx + 5, hy - 3, hx + 10, hy - 9, hx + 8, hy - 2], '#d8ceb5'); break;
      case 'hood': P(ctx, [hx - 6.5, hy + 4, hx - 6, hy - 4, hx, hy - 8, hx + 6, hy - 4, hx + 6.5, hy + 4, hx + 4, hy + 1, hx + 4, hy - 3, hx - 4, hy - 3, hx - 4, hy + 1], D(p, -0.25)); break;
      case 'crown': P(ctx, [hx - 5, hy - 3, hx - 5, hy - 9, hx - 2.5, hy - 6, hx, hy - 10, hx + 2.5, hy - 6, hx + 5, hy - 9, hx + 5, hy - 3], gold); C(ctx, hx, hy - 5, 1, '#e0304a', 4); break;
      case 'feather': R(ctx, hx - 5, hy - 4, 10, 2, s); P(ctx, [hx - 3, hy - 4, hx - 5, hy - 13, hx - 1, hy - 4], '#e8483a'); P(ctx, [hx - 1, hy - 4, hx, hy - 15, hx + 1, hy - 4], '#f2c230'); P(ctx, [hx + 1, hy - 4, hx + 5, hy - 13, hx + 3, hy - 4], '#2aa0d0'); break;
      case 'turban': case 'wrap': case 'wraps': P(ctx, [hx - 6, hy - 1, hx - 5, hy - 7, hx, hy - 9, hx + 5, hy - 7, hx + 6, hy - 1], k === 'wraps' ? '#e8dcc0' : s); P(ctx, [hx - 5, hy - 4, hx + 5, hy - 6, hx + 5, hy - 4, hx - 5, hy - 2], D(s, -0.15)); if (k === 'turban') C(ctx, hx, hy - 5, 1.3, '#d0304a', 4); break;
      case 'conical': P(ctx, [hx - 10, hy - 2, hx, hy - 10, hx + 10, hy - 2], '#d8c07a'); P(ctx, [hx, hy - 10, hx + 10, hy - 2, hx, hy - 3], '#bfa660'); break;
      case 'helm': P(ctx, [hx - 5.5, hy, hx - 5, hy - 5, hx, hy - 7, hx + 5, hy - 5, hx + 5.5, hy], '#a8b0ba'); R(ctx, hx - 0.6, hy - 3, 1.2, 5, '#8a929c'); break;
      case 'greathelm': P(ctx, [hx - 5.5, hy + 5, hx - 5.5, hy - 5, hx, hy - 7, hx + 5.5, hy - 5, hx + 5.5, hy + 5], '#b8c0ca'); R(ctx, hx - 4, hy - 1, 8, 1.4, '#30343a'); P(ctx, [hx - 1, hy - 7, hx + 1, hy - 7, hx + 2, hy - 12, hx - 2, hy - 12], s); break;
      case 'wingedhelm': P(ctx, [hx - 5.5, hy, hx - 5, hy - 5, hx, hy - 7, hx + 5, hy - 5, hx + 5.5, hy], '#c9a43a'); P(ctx, [hx - 5, hy - 4, hx - 11, hy - 10, hx - 9, hy - 5, hx - 11, hy - 6, hx - 6, hy - 2], '#f0f0f0'); P(ctx, [hx + 5, hy - 4, hx + 11, hy - 10, hx + 9, hy - 5, hx + 11, hy - 6, hx + 6, hy - 2], '#dcdcdc'); break;
      case 'topknot': P(ctx, [hx - 5, hy - 1, hx - 4, hy - 5, hx, hy - 6, hx + 4, hy - 5, hx + 5, hy - 1], '#2a2a2a'); C(ctx, hx, hy - 8, 2.2, '#2a2a2a', 6); break;
      case 'fur': case 'furTrim': P(ctx, [hx - 6.5, hy - 1, hx - 6, hy - 6, hx - 2, hy - 9, hx + 2, hy - 9, hx + 6, hy - 6, hx + 6.5, hy - 1], '#8a5a3a'); P(ctx, [hx - 7, hy - 1, hx + 7, hy - 1, hx + 6, hy - 3, hx - 6, hy - 3], '#f0ece0'); break;
      case 'laurel': case 'laurelGold': { const c = k === 'laurelGold' ? gold : '#5aa040'; for (let i = -4; i <= 4; i += 2) P(ctx, [hx + i - 1.5, hy - 4, hx + i, hy - 6.5, hx + i + 1.5, hy - 4], c); break; }
      case 'nemes': P(ctx, [hx - 6, hy + 6, hx - 6, hy - 4, hx, hy - 7, hx + 6, hy - 4, hx + 6, hy + 6, hx + 4, hy + 6, hx + 4, hy - 2, hx - 4, hy - 2, hx - 4, hy + 6], '#2a50b0'); for (let i = 0; i < 4; i++) R(ctx, hx - 6, hy - 2 + i * 2.2, 2, 1, gold), R(ctx, hx + 4, hy - 2 + i * 2.2, 2, 1, gold); C(ctx, hx, hy - 5, 1.2, gold, 4); break;
      case 'mask': case 'masquerade': P(ctx, [hx - 5, hy - 3, hx + 5, hy - 3, hx + 4, hy + 4, hx, hy + 6, hx - 4, hy + 4], k === 'mask' ? s : gold); R(ctx, hx - 3, hy - 1, 2, 1.5, '#111'); R(ctx, hx + 1, hy - 1, 2, 1.5, '#111'); if (k === 'mask') { R(ctx, hx - 4, hy + 1, 8, 1, p); P(ctx, [hx - 3, hy - 3, hx - 6, hy - 10, hx - 1, hy - 3], p); P(ctx, [hx + 3, hy - 3, hx + 6, hy - 10, hx + 1, hy - 3], p); } break;
      case 'beanie': P(ctx, [hx - 5.5, hy + 3, hx - 5.5, hy - 3, hx, hy - 7, hx + 5.5, hy - 3, hx + 5.5, hy + 3, hx + 4, hy - 1, hx - 4, hy - 1], p); R(ctx, hx - 5, hy - 3, 10, 1.3, s); C(ctx, hx, hy - 8, 1.5, s, 6); break;
      case 'antlers': line(ctx, [hx - 3, hy - 4, hx - 7, hy - 12, hx - 10, hy - 13], '#8a6a3a', 1.4); line(ctx, [hx - 6, hy - 9, hx - 4, hy - 13], '#8a6a3a', 1.2); line(ctx, [hx + 3, hy - 4, hx + 7, hy - 12, hx + 10, hy - 13], '#8a6a3a', 1.4); line(ctx, [hx + 6, hy - 9, hx + 4, hy - 13], '#8a6a3a', 1.2); break;
      case 'skull': C(ctx, hx, hy - 1, 6, '#ece6d2', 8); R(ctx, hx - 3.5, hy - 1, 2.5, 2.5, '#222'); R(ctx, hx + 1, hy - 1, 2.5, 2.5, '#222'); R(ctx, hx - 2, hy + 3, 4, 1, '#888'); break;
      case 'spikes': for (let i = -4; i <= 4; i += 2) P(ctx, [hx + i - 1.4, hy - 4, hx + i, hy - 11 + Math.abs(i) * 0.6, hx + i + 1.4, hy - 4], '#2a2228'); break;
      case 'witch': P(ctx, [hx - 10, hy - 3, hx + 10, hy - 3, hx + 6, hy - 5, hx - 6, hy - 5], '#2a1a3a'); P(ctx, [hx - 5, hy - 5, hx + 5, hy - 5, hx + 3, hy - 12, hx + 7, hy - 17], '#2a1a3a'); R(ctx, hx - 5, hy - 6, 10, 1.4, s); break;
      case 'circlet': R(ctx, hx - 5, hy - 4, 10, 1.4, gold); C(ctx, hx, hy - 4, 1.5, L.secondary, 4); break;
      case 'halo': ctx.save(); ctx.strokeStyle = L.aura || '#ffe680'; ctx.lineWidth = 1.5; ctx.shadowColor = ctx.strokeStyle; ctx.shadowBlur = 6; ctx.beginPath(); ctx.ellipse(hx, hy - 9, 5, 1.8, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); break;
      case 'gnomecap': P(ctx, [hx - 6, hy - 2, hx + 6, hy - 2, hx + 1, hy - 18], '#d8302a'); P(ctx, [hx + 6, hy - 2, hx + 1, hy - 18, hx + 1, hy - 2], '#a82020'); break;
      case 'bandana': case 'headband': R(ctx, hx - 5.5, hy - 4, 11, 2.2, k === 'headband' ? '#e02a2a' : s); P(ctx, [hx + 5, hy - 3, hx + 9, hy - 1, hx + 8, hy + 1], k === 'headband' ? '#e02a2a' : s); break;
      case 'fins': P(ctx, [hx - 5, hy, hx - 10, hy - 5, hx - 5, hy - 3], '#3ac0c0'); P(ctx, [hx + 5, hy, hx + 10, hy - 5, hx + 5, hy - 3], '#2aa0a0'); P(ctx, [hx - 2, hy - 5, hx, hy - 11, hx + 2, hy - 5], '#3ac0c0'); break;
      case 'leafy': for (const [dx, dy, c] of [[-4, -6, '#5ab040'], [0, -9, '#4a9a30'], [4, -6, '#6ac050']]) P(ctx, [hx + dx - 2, hy - 3, hx + dx, hy + dy - 2, hx + dx + 2, hy - 3], c); break;
      case 'crystal': for (const [dx, h, c] of [[-3, 8, '#9af0ff'], [0, 12, '#c8a0ff'], [3, 8, '#9af0ff']]) P(ctx, [hx + dx - 1.6, hy - 3, hx + dx, hy - 3 - h, hx + dx + 1.6, hy - 3], c); break;
      case 'ears': P(ctx, [hx - 5, hy - 1, hx - 9, hy - 5, hx - 5, hy - 3], L.skin); P(ctx, [hx + 5, hy - 1, hx + 9, hy - 5, hx + 5, hy - 3], D(L.skin, -0.1)); P(ctx, [hx - 5, hy - 1, hx - 4, hy - 5, hx, hy - 6, hx + 4, hy - 5, hx + 5, hy - 1, hx + 3, hy - 3, hx - 3, hy - 3], '#f0e0a0'); break;
      case 'tusks': P(ctx, [hx - 1, hy - 5, hx + 1, hy - 5, hx + 1, hy - 10, hx - 1, hy - 10], '#2a2a2a'); P(ctx, [hx - 3, hy + 2, hx - 2, hy - 1, hx - 1, hy + 2], '#f0ead8'); P(ctx, [hx + 3, hy + 2, hx + 2, hy - 1, hx + 1, hy + 2], '#f0ead8'); break;
      case 'goggles': R(ctx, hx - 5.5, hy - 4, 11, 1.6, '#5a3a2a'); C(ctx, hx - 2.3, hy - 3.3, 1.8, '#9ad8f0', 6); C(ctx, hx + 2.3, hy - 3.3, 1.8, '#9ad8f0', 6); break;
      case 'tricorn': P(ctx, [hx - 9, hy - 3, hx, hy - 6, hx + 9, hy - 3, hx + 5, hy - 9, hx, hy - 8, hx - 5, hy - 9], '#1a1a1a'); R(ctx, hx - 6, hy - 4, 12, 0.9, '#d4af37'); break;
      case 'wideHat': P(ctx, [hx - 10, hy - 3, hx + 10, hy - 3, hx + 7, hy - 5, hx - 7, hy - 5], '#6a4a2a'); P(ctx, [hx - 5, hy - 5, hx + 5, hy - 5, hx + 4, hy - 10, hx - 4, hy - 10], '#7a5a3a'); break;
      case 'sunburst': for (let i = 0; i < 7; i++) { const a = Math.PI + i / 6 * Math.PI; P(ctx, [hx + Math.cos(a - 0.15) * 5, hy - 2 + Math.sin(a - 0.15) * 5, hx + Math.cos(a) * 11, hy - 2 + Math.sin(a) * 11, hx + Math.cos(a + 0.15) * 5, hy - 2 + Math.sin(a + 0.15) * 5], gold); } break;
      case 'dragonhat': case 'dragonhelm': P(ctx, [hx - 5.5, hy, hx - 5, hy - 5, hx, hy - 7, hx + 5, hy - 5, hx + 5.5, hy], k === 'dragonhat' ? '#d42a2a' : '#5a2020'); P(ctx, [hx - 4, hy - 5, hx - 8, hy - 12, hx - 2, hy - 6], gold); P(ctx, [hx + 4, hy - 5, hx + 8, hy - 12, hx + 2, hy - 6], gold); break;
      case 'quetzal': for (let i = -3; i <= 3; i++) P(ctx, [hx + i * 1.6 - 1.4, hy - 4, hx + i * 3.4, hy - 16 + Math.abs(i), hx + i * 1.6 + 1.4, hy - 4], i % 2 ? '#1fbf8f' : '#e83f6f'); R(ctx, hx - 5, hy - 4, 10, 2, gold); break;
      case 'beak': P(ctx, [hx + 3, hy - 1, hx + 9, hy + 1, hx + 3, hy + 2], '#f2c230'); P(ctx, [hx - 5, hy - 2, hx - 3, hy - 9, hx, hy - 6, hx + 3, hy - 9, hx + 5, hy - 2], '#f5f0e0'); break;
      case 'shellcrown': P(ctx, [hx - 6, hy - 3, hx - 4, hy - 10, hx, hy - 12, hx + 4, hy - 10, hx + 6, hy - 3], '#f0c8b0'); for (let i = -3; i <= 3; i += 2) line(ctx, [hx, hy - 3, hx + i * 1.4, hy - 11], '#d0a890', 0.8); break;
      case 'foxmask': P(ctx, [hx - 5, hy + 1, hx - 5, hy - 4, hx + 5, hy - 4, hx + 5, hy + 1, hx, hy + 6], '#ffffff'); P(ctx, [hx - 5, hy - 3, hx - 6, hy - 11, hx - 1, hy - 4], '#ffffff'); P(ctx, [hx + 5, hy - 3, hx + 6, hy - 11, hx + 1, hy - 4], '#f0f0f0'); R(ctx, hx - 4, hy - 1, 3, 1, '#d02a2a'); R(ctx, hx + 1, hy - 1, 3, 1, '#d02a2a'); break;
      case 'devil': P(ctx, [hx - 4, hy - 4, hx - 7, hy - 11, hx - 2, hy - 5], '#2a0a0a'); P(ctx, [hx + 4, hy - 4, hx + 7, hy - 11, hx + 2, hy - 5], '#2a0a0a'); break;
      case 'highcollar': P(ctx, [hx - 9, hy + 6, hx - 7, hy - 6, hx - 4, hy + 4], s); P(ctx, [hx + 9, hy + 6, hx + 7, hy - 6, hx + 4, hy + 4], D(s, -0.2)); P(ctx, [hx - 5, hy - 2, hx - 4, hy - 5, hx, hy - 6, hx + 4, hy - 5, hx + 5, hy - 2, hx, hy - 4], '#1a1a1a'); break;
      case 'ratears': C(ctx, hx - 5, hy - 5, 2.6, '#8a7a6a'); C(ctx, hx + 5, hy - 5, 2.6, '#7a6a5a'); C(ctx, hx - 5, hy - 5, 1.3, '#e0a0a0'); C(ctx, hx + 5, hy - 5, 1.3, '#e0a0a0'); P(ctx, [hx + 3, hy, hx + 8, hy + 2, hx + 3, hy + 3], '#8a7a6a'); break;
      case 'eyes': P(ctx, [hx - 6, hy + 4, hx - 6, hy - 4, hx, hy - 8, hx + 6, hy - 4, hx + 6, hy + 4, hx + 4, hy + 1, hx + 4, hy - 3, hx - 4, hy - 3, hx - 4, hy + 1], '#1a1a2a'); for (const [dx, dy] of [[-2, -5], [2, -5], [0, -6.5], [-3.5, -3.5], [3.5, -3.5]]) C(ctx, hx + dx, hy + dy, 0.9, '#e02a8a', 4); break;
      case 'tentacles': for (let i = -3; i <= 3; i += 1.5) line(ctx, [hx + i, hy + 2, hx + i * 1.3, hy + 7, hx + i * 0.8 + 1, hy + 9], '#4a8a7a', 1.3); break;
      case 'beard': P(ctx, [hx - 5, hy, hx + 5, hy, hx + 4, hy + 8, hx, hy + 10, hx - 4, hy + 8], '#c86a2a'); P(ctx, [hx - 5.5, hy - 1, hx - 5, hy - 5, hx, hy - 7, hx + 5, hy - 5, hx + 5.5, hy - 1], '#8a929c'); break;
      case 'antennae': line(ctx, [hx - 2, hy - 4, hx - 5, hy - 11], '#3a3a3a', 0.8); line(ctx, [hx + 2, hy - 4, hx + 5, hy - 11], '#3a3a3a', 0.8); C(ctx, hx - 5, hy - 11, 1.3, '#ff9ad8', 4); C(ctx, hx + 5, hy - 11, 1.3, '#9affd8', 4); break;
      case 'icecrown': for (let i = -4; i <= 4; i += 2) P(ctx, [hx + i - 1.3, hy - 4, hx + i, hy - 12 + Math.abs(i) * 0.5, hx + i + 1.3, hy - 4], i % 4 ? '#c0f0ff' : '#8ad0f0'); break;
      case 'curly': for (const [dx, dy] of [[-4, -3], [-2, -6], [1, -6], [4, -4], [-5, 0], [5, 0]]) C(ctx, hx + dx, hy + dy, 2, '#8a5a2a', 6); break;
      case 'beret': P(ctx, [hx - 6, hy - 3, hx - 4, hy - 7, hx + 3, hy - 8, hx + 7, hy - 5, hx + 5, hy - 3], s); break;
      case 'flower': R(ctx, hx - 5, hy - 4, 10, 1.4, '#3a9a3a'); for (const [dx, c] of [[-3, '#ff6a9a'], [0, '#ffd04a'], [3, '#ff8a4a']]) C(ctx, hx + dx, hy - 4.5, 1.8, c, 5); break;
      case 'jackal': P(ctx, [hx - 5, hy + 1, hx - 5, hy - 4, hx - 3, hy - 13, hx - 1, hy - 5, hx + 1, hy - 5, hx + 3, hy - 13, hx + 5, hy - 4, hx + 5, hy + 1], '#1a1a1a'); P(ctx, [hx + 3, hy - 1, hx + 9, hy + 2, hx + 3, hy + 3], '#1a1a1a'); R(ctx, hx - 5, hy + 1, 10, 1.2, '#e6c35c'); break;
      case 'bullhorns': P(ctx, [hx - 5, hy - 3, hx - 11, hy - 6, hx - 10, hy - 11, hx - 8, hy - 6], '#efe6cf'); P(ctx, [hx + 5, hy - 3, hx + 11, hy - 6, hx + 10, hy - 11, hx + 8, hy - 6], '#d8ceb5'); break;
      case 'visor': P(ctx, [hx - 5.5, hy + 1, hx - 5, hy - 5, hx, hy - 7, hx + 5, hy - 5, hx + 5.5, hy + 1], '#3a3a44'); ctx.save(); ctx.shadowColor = L.aura || '#3cf2ff'; ctx.shadowBlur = 5; R(ctx, hx - 4.5, hy - 2, 9, 2, L.aura || '#3cf2ff'); ctx.restore(); break;
      case 'helmetDive': C(ctx, hx, hy, 7, '#c8893a', 10); C(ctx, hx, hy, 4.5, '#9af0ff', 10); break;
      case 'feathercap': P(ctx, [hx - 6, hy - 3, hx - 3, hy - 8, hx + 4, hy - 8, hx + 7, hy - 3], '#2a6a2a'); P(ctx, [hx + 3, hy - 8, hx + 10, hy - 15, hx + 5, hy - 7], '#c02020'); break;
      case 'tiara': P(ctx, [hx - 5, hy - 3, hx - 3, hy - 6, hx, hy - 9, hx + 3, hy - 6, hx + 5, hy - 3], '#ffd0f0'); C(ctx, hx, hy - 6.5, 1.5, '#ff5ab8', 5); break;
      case 'pumpkin': C(ctx, hx, hy, 6.5, '#ff7518', 10); P(ctx, [hx - 3, hy - 2, hx - 1, hy - 2, hx - 2, hy], '#ffe04a'); P(ctx, [hx + 1, hy - 2, hx + 3, hy - 2, hx + 2, hy], '#ffe04a'); R(ctx, hx - 0.8, hy - 9, 1.6, 3, '#3a6a2a'); return true;
      case 'pixel': R(ctx, hx - 5, hy - 5, 10, 10, L.primary); R(ctx, hx - 3, hy - 2, 2, 2, L.aura || '#0ff'); R(ctx, hx + 1, hy - 2, 2, 2, L.aura || '#0ff'); return true;
    }
    return false;
  }

  // ---------------- weapons ----------------
  function weapon(ctx, k, L, x, y) {
    const wood = '#8a5a2a', steel = '#d0d8e0', p = L.primary;
    switch (k) {
      case 'club': line(ctx, [x, y + 3, x + 3, y - 8], wood, 2.4); C(ctx, x + 3, y - 8, 2.2, D(wood, -0.1), 6); break;
      case 'bow': ctx.beginPath(); ctx.arc(x - 2, y - 3, 8, -1.2, 1.2); ctx.strokeStyle = wood; ctx.lineWidth = 1.6; ctx.stroke(); line(ctx, [x + 0.9, y - 10.5, x + 0.9, y + 4.5], '#eee', 0.5); break;
      case 'spear': case 'javelin': case 'harpoon': line(ctx, [x, y + 6, x + 2, y - 16], wood, 1.4); P(ctx, [x + 0.6, y - 15, x + 2.4, y - 21, x + 3.6, y - 15], steel); if (k === 'harpoon') line(ctx, [x + 1, y - 16, x - 1, y - 14], steel, 0.8); break;
      case 'pike': line(ctx, [x, y + 6, x + 3, y - 22], wood, 1.4); P(ctx, [x + 1.8, y - 21, x + 3.4, y - 27, x + 4.6, y - 21], steel); break;
      case 'lance': P(ctx, [x - 1, y, x + 1, y, x + 12, y - 14], '#e8e0c0'); P(ctx, [x - 2, y + 1, x + 2, y + 1, x + 1, y - 2, x - 1, y - 2], p); break;
      case 'dagger': line(ctx, [x, y, x + 2, y - 6], steel, 1.4); break;
      case 'sword': case 'katana': case 'sabre': case 'rapier': case 'khopesh':
        if (k === 'khopesh') { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 1, y - 7); ctx.quadraticCurveTo(x + 6, y - 12, x + 3, y - 15); ctx.strokeStyle = steel; ctx.lineWidth = 1.6; ctx.stroke(); }
        else { line(ctx, [x, y, x + (k === 'katana' || k === 'sabre' ? 4 : 2), y - (k === 'rapier' ? 15 : 13)], steel, k === 'rapier' ? 0.9 : 1.7); line(ctx, [x - 2, y - 1, x + 2, y - 1.5], '#c9a43a', 1.4); }
        break;
      case 'axe': case 'cleaver': line(ctx, [x, y + 3, x + 2, y - 11], wood, 1.6); P(ctx, k === 'axe' ? [x + 1.5, y - 11, x + 7, y - 13, x + 7, y - 6, x + 2, y - 7] : [x + 1, y - 12, x + 8, y - 12, x + 8, y - 5, x + 1, y - 6], steel); break;
      case 'hammer': line(ctx, [x, y + 3, x + 2, y - 11], wood, 1.6); P(ctx, [x - 2, y - 15, x + 6, y - 15, x + 6, y - 9, x - 2, y - 9], '#8a929c'); break;
      case 'pick': line(ctx, [x, y + 3, x + 2, y - 10], wood, 1.4); ctx.beginPath(); ctx.moveTo(x - 4, y - 8); ctx.quadraticCurveTo(x + 2, y - 13, x + 8, y - 8); ctx.strokeStyle = '#8a929c'; ctx.lineWidth = 1.6; ctx.stroke(); break;
      case 'scythe': line(ctx, [x, y + 5, x + 2, y - 17], '#3a2a2a', 1.4); ctx.beginPath(); ctx.moveTo(x + 2, y - 17); ctx.quadraticCurveTo(x - 6, y - 19, x - 9, y - 12); ctx.strokeStyle = steel; ctx.lineWidth = 1.8; ctx.stroke(); break;
      case 'trident': line(ctx, [x, y + 6, x + 1, y - 16], '#c9a43a', 1.3); line(ctx, [x - 2.5, y - 14, x - 2, y - 19], '#c9a43a', 1); line(ctx, [x + 1, y - 16, x + 1, y - 21], '#c9a43a', 1); line(ctx, [x + 4, y - 14, x + 4, y - 19], '#c9a43a', 1); line(ctx, [x - 2.5, y - 14, x + 4, y - 14], '#c9a43a', 1); break;
      case 'staff': line(ctx, [x, y + 6, x + 1, y - 18], wood, 1.5); C(ctx, x + 1, y - 19, 2.2, L.aura || L.secondary, 6); break;
      case 'orb': ctx.save(); ctx.shadowColor = L.glow || L.aura || L.secondary; ctx.shadowBlur = 8; C(ctx, x + 1, y - 5, 3, L.glow || L.aura || L.secondary, 8); ctx.restore(); break;
      case 'sling': line(ctx, [x, y, x + 4, y - 8, x + 1, y - 10], '#6a4a2a', 0.8); C(ctx, x + 1, y - 10, 1.2, '#888', 4); break;
      case 'blowgun': line(ctx, [x - 4, y - 4, x + 9, y - 6], '#8a6a3a', 1.5); break;
      case 'paddle': line(ctx, [x, y + 5, x + 2, y - 12], wood, 1.3); P(ctx, [x + 0.5, y - 12, x + 3.5, y - 12, x + 3, y - 18, x + 1, y - 18], D(wood, 0.15)); break;
      case 'crossbow': case 'musket': line(ctx, [x - 3, y - 3, x + 9, y - 6], k === 'musket' ? '#5a3a1a' : wood, 1.8); if (k === 'crossbow') line(ctx, [x + 6, y - 9, x + 7, y - 2], wood, 1.2); else line(ctx, [x + 4, y - 5, x + 12, y - 7], '#555', 1); break;
      case 'lantern': line(ctx, [x, y + 2, x + 2, y - 8], wood, 1.2); ctx.save(); ctx.shadowColor = '#ffd76a'; ctx.shadowBlur = 8; R(ctx, x, y - 8, 4, 5, '#ffd76a'); ctx.restore(); break;
      case 'bomb': C(ctx, x + 2, y - 3, 3.5, '#2a2a2a', 8); line(ctx, [x + 3, y - 6, x + 5, y - 9], '#ffa030', 1); break;
      case 'web': ctx.strokeStyle = '#f0f0f0'; ctx.lineWidth = 0.6; for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; line(ctx, [x + 2, y - 5, x + 2 + Math.cos(a) * 4, y - 5 + Math.sin(a) * 4], '#f0f0f0', 0.5); } break;
      case 'thorn': P(ctx, [x, y - 2, x + 8, y - 6, x + 1, y - 5], '#5a8a3a'); break;
      case 'horn': { // a curved war horn raised to the lips, with a bell flare
        ctx.beginPath(); ctx.moveTo(x - 1, y - 9); ctx.quadraticCurveTo(x + 7, y - 6, x + 8, y - 14); ctx.strokeStyle = '#e8d8a8'; ctx.lineWidth = 2.2; ctx.stroke();
        P(ctx, [x + 6, y - 14, x + 10, y - 14, x + 11, y - 18, x + 5, y - 18], '#d8b860'); line(ctx, [x + 2, y - 8.5, x + 4, y - 9.5], '#a08040', 1.2); break; }
      case 'bolt': ctx.save(); ctx.shadowColor = '#9fd0ff'; ctx.shadowBlur = 10; P(ctx, [x, y + 2, x + 4, y - 6, x + 1, y - 6, x + 5, y - 16, x - 1, y - 6, x + 2, y - 6], '#fff8a0'); ctx.restore(); break;
    }
  }

  // ---------------- animation pose (set per draw by A.drawUnit) ----------------
  // walkPh: stride phase, walkAmp: 0..1, arm: weapon-arm rotation (rad), bob: upper-body bob,
  // gaitPh/gaitAmp: quadruped legs, t: idle clock
  const POSE = { walkPh: 0, walkAmp: 0, arm: 0, bob: 0, gaitPh: 0, gaitAmp: 0, t: 0 };
  A.POSE = POSE;

  // ---------------- beasts ----------------
  // kind table: [len, height, legH, neckLen, headR, color, features...]
  const BEASTS = {
    horse: [12, 6, 6, 6, 3, '#8a5a3a', 'mane'], pony: [9, 5, 4, 4, 2.6, '#b08050', 'mane'], zebra: [12, 6, 6, 6, 3, '#f0f0f0', 'mane', 'stripes'],
    nightmare: [12, 6, 6, 6, 3, '#1a1a1a', 'flame'], pegasus: [12, 6, 6, 6, 3, '#f5f5ff', 'mane', 'wings'], unicorn: [12, 6, 6, 6, 3, '#ffffff', 'horn', 'mane'],
    camel: [12, 6, 8, 7, 2.8, '#d8a860', 'hump'], llama: [9, 5, 6, 8, 2.4, '#f0e8d8', 'fluffy'], elk: [11, 6, 6, 5, 3, '#9a6a3a', 'antler'], stag: [11, 6, 6, 5, 3, '#c8a070', 'antler'],
    lion: [12, 6, 5, 2, 4, '#d8a040', 'lionmane'], jaguar: [12, 5, 4, 2, 3.2, '#e0a030', 'spots'], fox: [10, 5, 4, 2, 3, '#f07a2a', 'ears', 'tail'],
    wolf: [11, 5, 5, 3, 3, '#7a7a80', 'ears', 'tail'], warg: [12, 6, 5, 3, 3.4, '#4a3a30', 'ears', 'tail'], hellhound: [12, 6, 5, 3, 3.4, '#2a0a0a', 'ears', 'flame'],
    boar: [11, 6, 4, 1, 3.4, '#6a4a3a', 'tusk'], bull: [12, 7, 5, 1, 3.6, '#5a3a2a', 'bullhorn'], ram: [10, 6, 5, 2, 3, '#e8e0d0', 'curl', 'fluffy'],
    bear: [12, 7, 4, 1, 4, '#6a4a2a', 'roundears'], elephant: [15, 9, 6, 1, 5, '#8a8a94', 'trunk', 'bigears'], mammoth: [15, 10, 6, 1, 5, '#7a4a2a', 'trunk', 'tusks2', 'fluffy'],
    hippo: [14, 7, 3, 1, 5, '#8a7a8a', 'roundears'], lizard: [13, 4, 3, 2, 2.6, '#5a8a3a', 'tail'], drake: [13, 6, 4, 4, 3, '#8a2a1a', 'tail', 'spikes'],
    wyvern: [13, 6, 4, 5, 3, '#5a2a3a', 'wings', 'tail'], qilin: [12, 6, 6, 5, 3, '#e8b040', 'horn', 'flame'], rat: [10, 5, 3, 1, 3, '#7a6a5a', 'tail', 'roundears'],
    ape: [10, 9, 5, 0, 4.4, '#3a3a3a', 'roundears'], walrus: [14, 7, 2, 1, 4.4, '#8a6a5a', 'tusks2'], crystalbeast: [12, 6, 5, 3, 3, '#9af0ff', 'crystal'],
    voidbeast: [12, 6, 5, 3, 3, '#3a1a5a', 'flame', 'ears'], camelBig: [14, 7, 8, 7, 3, '#d8a860', 'hump'],
  };
  A.drawBeast = function (ctx, kind, col, L, big) {
    // coordinates: feet at y=0, facing right, origin at center
    if (kind === 'spider') return spider(ctx, col || '#2a2a2a', L, big);
    if (kind === 'kraken') return kraken(ctx, col || '#8a3a5a');
    if (kind === 'scarab') return scarab(ctx, col || '#2a5a8a');
    if (kind === 'scorpion') return scorpion(ctx, col || '#b07a3a');
    if (['turtle', 'dolphin', 'seahorse', 'eel', 'broom', 'moth', 'bird', 'skimmer', 'mech', 'bat'].includes(kind)) return special(ctx, kind, col, L);
    const b = BEASTS[kind] || BEASTS.horse;
    if (A.popEnabled !== false && EXT > 0) return isoBeast(ctx, kind, b, col, L, big);
    let [len, ht, leg, neck, hr, c0] = b;
    const f = new Set(b.slice(6));
    const c = col || c0, dk = D(c, -0.25), lt = D(c, 0.15);
    const by = -leg - ht / 2; // body center y
    // tail
    const tw = Math.sin(POSE.t * 3.1) * 1.6 + Math.sin(POSE.gaitPh) * 2 * POSE.gaitAmp;
    if (f.has('tail')) P(ctx, [-len / 2, by - 1, -len / 2 - 6, by - 4 + tw, -len / 2 - 5, by + 1 + tw * 0.5], dk);
    const legR = (x, i, c) => { const sw = Math.sin(POSE.gaitPh + i * Math.PI * 0.5 + (i > 1 ? Math.PI : 0)) * POSE.gaitAmp; R(ctx, x + sw * 2, -leg + Math.max(0, -sw) * 0.4, 2, leg - Math.max(0, sw) * 1.6, c); };
    // far legs
    legR(-len / 2 + 2, 0, dk); legR(len / 2 - 4, 2, dk);
    // body
    P(ctx, [-len / 2, by, -len / 2 + 2, by - ht / 2, len / 2 - 2, by - ht / 2, len / 2, by, len / 2 - 2, by + ht / 2, -len / 2 + 2, by + ht / 2], c);
    P(ctx, [-len / 2, by, len / 2, by, len / 2 - 2, by + ht / 2, -len / 2 + 2, by + ht / 2], dk);
    if (f.has('stripes')) for (let i = -len / 2 + 3; i < len / 2 - 2; i += 3) R(ctx, i, by - ht / 2, 1, ht, '#1a1a1a');
    if (f.has('spots')) for (let i = -len / 2 + 3; i < len / 2 - 2; i += 3) C(ctx, i, by - 1 + (i % 2), 0.8, '#3a2a1a', 4);
    if (f.has('hump')) P(ctx, [-3, by - ht / 2, 0, by - ht / 2 - 4, 3, by - ht / 2], c);
    if (f.has('fluffy')) for (let i = -len / 2 + 2; i < len / 2; i += 3) C(ctx, i, by - ht / 2 + 1, 2, lt, 6);
    if (f.has('crystal')) for (let i = -3; i <= 3; i += 3) P(ctx, [i - 1.5, by - ht / 2, i, by - ht / 2 - 5, i + 1.5, by - ht / 2], '#c8a0ff');
    if (f.has('spikes')) for (let i = -len / 2 + 2; i < len / 2 - 2; i += 3) P(ctx, [i, by - ht / 2, i + 1.5, by - ht / 2 - 3, i + 3, by - ht / 2], '#e0a040');
    // near legs
    legR(-len / 2 + 3.5, 1, c); legR(len / 2 - 2.5, 3, c);
    // neck + head (idle grazing nod / gallop bob)
    const nod = Math.sin(POSE.t * 1.7) * 0.6 + Math.sin(POSE.gaitPh * 2) * POSE.gaitAmp * 1.2;
    const nx = len / 2 - 1, ny = by - ht / 2 + 1, hx = nx + neck * 0.5 + hr * 0.6, hy = ny - neck + nod;
    if (neck > 0) P(ctx, [nx - 2, ny + 2, nx + 1, ny + 2, hx + 1, hy + 1, hx - 2, hy], c);
    if (f.has('lionmane')) C(ctx, hx - 1, hy, hr + 2.6, '#8a4a1a', 9);
    if (f.has('mane')) P(ctx, [nx - 2, ny + 1, hx - 2, hy - 1, hx - 3, hy + 2, nx - 3, ny + 3], f.has('flame') ? '#ff6a1a' : dk);
    if (f.has('bigears')) P(ctx, [hx - 3, hy - 3, hx - 7, hy, hx - 5, hy + 5, hx - 1, hy + 3], dk);
    P(ctx, [hx - hr, hy - hr * 0.7, hx + hr * 0.6, hy - hr * 0.8, hx + hr * 1.5, hy, hx + hr * 1.3, hy + hr * 0.7, hx - hr * 0.8, hy + hr * 0.8], c);
    C(ctx, hx + hr * 0.4, hy - hr * 0.2, 0.7, L && L.glowEyes ? (L.aura || '#ff0') : '#111', 4);
    if (f.has('ears')) { P(ctx, [hx - 1, hy - hr * 0.7, hx, hy - hr * 0.7 - 3, hx + 1.5, hy - hr * 0.7], dk); }
    if (f.has('roundears')) C(ctx, hx - 1, hy - hr * 0.8, 1.4, dk, 6);
    if (f.has('antler')) { line(ctx, [hx - 1, hy - hr, hx - 3, hy - hr - 7, hx - 6, hy - hr - 8], '#d8c8a0', 1); line(ctx, [hx - 2.3, hy - hr - 4, hx + 1, hy - hr - 7], '#d8c8a0', 1); }
    if (f.has('horn')) P(ctx, [hx + 0.5, hy - hr * 0.7, hx + 3, hy - hr - 5, hx + 2, hy - hr * 0.6], '#f2d060');
    if (f.has('bullhorn')) { P(ctx, [hx - 1, hy - hr * 0.6, hx - 4, hy - hr - 3, hx, hy - hr * 0.8], '#efe6cf'); }
    if (f.has('curl')) { ctx.beginPath(); ctx.arc(hx - 1, hy - 1, 2.6, 0, Math.PI * 1.6); ctx.strokeStyle = '#c8b890'; ctx.lineWidth = 1.4; ctx.stroke(); }
    if (f.has('tusk') || f.has('tusks2')) P(ctx, [hx + hr, hy + 1, hx + hr + 3, hy - 2, hx + hr + 0.5, hy + 2], '#f5f0e0');
    if (f.has('trunk')) line(ctx, [hx + hr, hy + 1, hx + hr + 2, hy + 5, hx + hr + 1, hy + 8], c, 2.2);
    if (f.has('flame')) { ctx.save(); ctx.globalAlpha = 0.9; P(ctx, [hx - 2, hy - 2, hx - 1, hy - 7, hx + 1, hy - 3], '#ff8a1a'); P(ctx, [-len / 2, by - 1, -len / 2 - 4, by - 6, -len / 2 + 1, by - 3], '#ff6a1a'); ctx.restore(); }
    if (f.has('wings')) { const fl = Math.sin(POSE.t * 5) * 3; P(ctx, [-2, by - ht / 2, -10, by - ht / 2 - 10 + fl, 2, by - ht / 2 - 6 + fl * 0.5, 4, by - ht / 2], '#f0f0f0'); P(ctx, [-2, by - ht / 2, -6, by - ht / 2 - 7, 4, by - ht / 2], '#d8d8e8'); }
    return { saddleY: by - ht / 2 - 1, saddleX: -1 };
  };
  // a four-legged animal built from boxes, facing the same way as the figures (toward the lower right)
  function isoBeast(ctx, kind, b, col, L, big) {
    const [len0, ht, leg, neck, hr, c0] = b, f = new Set(b.slice(6)), len = len0 * 1.3;
    const c = col || c0, dk = D(c, -0.22), lt = D(c, 0.15), lg = Math.max(2.2, ht * 0.36);
    const so = A.solid(0);
    const w = Math.max(4.5, ht * 0.95), zb = leg, zt = leg + ht;
    const ph = POSE.gaitPh, amp = POSE.gaitAmp;
    const legAt = (lf, ll, i, cc) => { const sw = Math.sin(ph + i * Math.PI * 0.5 + (i > 1 ? Math.PI : 0)) * amp; box(ctx, lf + sw * 1.6, ll, Math.max(0, -sw) * 0.8, lg, lg, leg - Math.max(0, -sw) * 0.8 + 0.6, cc); box(ctx, lf + sw * 1.6, ll, 0, lg + 0.3, lg + 0.3, 1.2, D(cc, -0.35)); };
    const fl = len / 2 - 1.6, ll = w / 2 - 1.2;
    // wings and tail behind
    const flap = Math.sin(POSE.t * 5) * 3;
    const tw = Math.sin(POSE.t * 3.1) * 1.4 + Math.sin(ph) * 2 * amp;
    if (f.has('wings')) { const X = PX(-1, -w / 2), Y = PY(-1, -w / 2, zt); P(ctx, [X - 3, Y, X + 6, Y - 13 + flap, X + 8, Y - 5 + flap * 0.5, X + 4, Y + 1], '#e4e4ee'); }
    if (f.has('tail')) { box(ctx, -len / 2 - 2.5, 0, zt - 3 + tw * 0.3, 5, 1.6, 1.6, dk); }
    if (f.has('flame')) { ctx.save(); ctx.globalAlpha *= 0.9; const X = PX(-len / 2, 0), Y = PY(-len / 2, 0, zt - 1); P(ctx, [X, Y, X - 5, Y - 6 + tw, X + 1, Y - 3], '#ff6a1a'); ctx.restore(); }
    // far legs, body, near legs
    legAt(-fl, -ll, 0, dk); legAt(fl, -ll, 2, dk);
    box(ctx, 0, 0, zb, len, w, ht, c);
    if (f.has('stripes')) for (let i = -len / 2 + 2; i < len / 2 - 1; i += 2.6) onSide(ctx, w / 2 + 0.02, i, i + 1, zb + 0.5, zt - 0.3, '#1a1a1a');
    if (f.has('spots')) for (let i = -len / 2 + 2; i < len / 2 - 1; i += 2.6) onSide(ctx, w / 2 + 0.02, i, i + 1, zb + ht * 0.4 + (i % 2 ? 1 : 0), zb + ht * 0.4 + 1.1 + (i % 2 ? 1 : 0), '#3a2a1a');
    if (f.has('hump')) box(ctx, -0.5, 0, zt, 4, w * 0.7, 3, c);
    if (f.has('fluffy')) box(ctx, 0, 0, zt - 0.5, len - 1, w + 0.8, 1.8, lt);
    if (f.has('crystal')) for (let i = -3; i <= 3; i += 3) { const X = PX(i, 0), Y = PY(i, 0, zt); P(ctx, [X - 1.5, Y, X, Y - 5, X + 1.5, Y], '#c8a0ff'); }
    if (f.has('spikes')) for (let i = -len / 2 + 2; i < len / 2 - 2; i += 3) box(ctx, i, 0, zt, 1.2, 1.2, 2.4, '#e0a040');
    legAt(-fl, ll, 1, c); legAt(fl, ll, 3, c);
    // saddle for riders
    if (!big && L) box(ctx, -1.5, 0, zt, 5, w + 0.6, 1, L.secondary || '#8a3a2a');
    // neck and head (grazing nod / gallop bob)
    const nod = Math.sin(POSE.t * 1.7) * 0.5 + Math.sin(ph * 2) * amp * 1;
    const hs = hr * 1.6;
    let hf, hz;
    if (neck >= 3) { box(ctx, len / 2 - 0.5, 0, zt - 2, 3, Math.min(w * 0.6, 3.6), neck + 1.5 + nod, c); if (f.has('mane')) box(ctx, len / 2 - 1.8, 0, zt - 1, 1, 1.8, neck + 1.5 + nod, f.has('flame') ? '#ff6a1a' : dk); hf = len / 2 + hs * 0.45; hz = zt + neck - 1.5 + nod; }
    else { hf = len / 2 + hs * 0.4; hz = zb + ht * 0.35 + nod; }
    if (f.has('lionmane')) box(ctx, hf - hs * 0.4, 0, hz - 1.5, hs * 0.6, hs * 1.35, hs * 1.3, '#8a4a1a');
    if (f.has('bigears')) { box(ctx, hf - hs * 0.55, -hs * 0.7, hz - hs * 0.1, 1, 1.6, hs * 1.1, dk); }
    box(ctx, hf, 0, hz, hs * 1.15, hs * 0.85, hs * 0.85, c);
    if (f.has('bigears')) box(ctx, hf - hs * 0.45, hs * 0.75, hz - hs * 0.1, 1, 1.6, hs * 1.1, D(c, -0.08));
    const nf = hf + hs * 0.575 + 0.02; // the muzzle's front
    onFront(ctx, nf, -hs * 0.2, hs * 0.2, hz + 0.3, hz + 1.2, D(c, -0.4));
    const ec = L && L.glowEyes ? (L.aura || '#ff0') : '#111';
    onSide(ctx, hs * 0.425 + 0.02, hf + hs * 0.05, hf + hs * 0.3, hz + hs * 0.45, hz + hs * 0.7, ec);
    const topY = PY(hf, 0, hz + hs * 0.85), topX = PX(hf, 0);
    if (f.has('ears')) { box(ctx, hf - hs * 0.3, -hs * 0.25, hz + hs * 0.85, 1, 1, 2.6, dk); box(ctx, hf - hs * 0.3, hs * 0.25, hz + hs * 0.85, 1, 1, 2.6, dk); }
    if (f.has('roundears')) { box(ctx, hf - hs * 0.3, -hs * 0.35, hz + hs * 0.8, 1.2, 1.5, 1.6, dk); box(ctx, hf - hs * 0.3, hs * 0.35, hz + hs * 0.8, 1.2, 1.5, 1.6, dk); }
    if (f.has('horn')) box(ctx, hf + hs * 0.2, 0, hz + hs * 0.85, 1, 1, 4.5, '#f2d060');
    if (f.has('bullhorn')) { box(ctx, hf - hs * 0.1, -hs * 0.6, hz + hs * 0.6, 1.2, 2.6, 1.2, '#efe6cf'); box(ctx, hf - hs * 0.1, hs * 0.6, hz + hs * 0.6, 1.2, 2.6, 1.2, '#efe6cf'); box(ctx, hf - hs * 0.1, hs * 0.95, hz + hs * 0.6, 1.1, 1.1, 2.6, '#efe6cf'); }
    if (f.has('antler')) { A.solid(EXT); line(ctx, [topX - 1, topY, topX - 3, topY - 7, topX - 6, topY - 8], '#d8c8a0', 1); line(ctx, [topX - 2.3, topY - 4, topX + 1, topY - 7], '#d8c8a0', 1); A.solid(0); }
    if (f.has('curl')) { box(ctx, hf - hs * 0.2, hs * 0.5, hz + hs * 0.3, 2.2, 1, 2.2, '#c8b890'); }
    if (f.has('tusk') || f.has('tusks2')) { box(ctx, nf + 0.8, hs * 0.3, hz - 0.5, 2.4, 0.8, 0.8, '#f5f0e0'); if (f.has('tusks2')) box(ctx, nf + 0.8, -hs * 0.3, hz - 0.5, 2.4, 0.8, 0.8, '#f5f0e0'); }
    if (f.has('trunk')) { box(ctx, nf + 0.4, 0, hz - 4, 1.6, 1.6, 4.5, c); box(ctx, nf + 0.8, 0, hz - 5, 1.8, 1.6, 1.4, c); }
    if (f.has('flame')) { ctx.save(); ctx.globalAlpha *= 0.9; P(ctx, [topX - 2, topY + 1, topX - 1, topY - 5, topX + 1, topY], '#ff8a1a'); ctx.restore(); }
    if (f.has('wings')) { const X = PX(0, w / 2), Y = PY(0, w / 2, zt); P(ctx, [X + 3, Y, X - 8, Y - 12 + flap, X - 6, Y - 4 + flap * 0.5, X - 1, Y + 1], '#f6f6ff'); }
    A.solidRestore(so);
    return { saddleY: PY(-1.5, 0, zt) - 3.5, saddleX: PX(-1.5, 0) };
  }
  function spider(ctx, c, L, big) {
    for (let i = 0; i < 4; i++) line(ctx, [PX(-1 + i * 2, -2), PY(-1 + i * 2, -2, 5), PX(-4 + i * 3.5, -8), PY(-4 + i * 3.5, -8, 7), PX(-6 + i * 4, -10), PY(-6 + i * 4, -10, 0)], '#1a1a1a', 1);
    Q(() => { box(ctx, -3.5, 0, 2.5, 7, 7, 6, c); box(ctx, 3, 0, 2.5, 4.4, 4.4, 4, D(c, 0.1)); for (const l of [-1.2, 0, 1.2]) onFront(ctx, 5.22, l - 0.4, l + 0.4, 5, 5.8, '#e02a8a'); });
    for (let i = 0; i < 4; i++) line(ctx, [PX(-1 + i * 2, 2), PY(-1 + i * 2, 2, 5), PX(-4 + i * 3.5, 8), PY(-4 + i * 3.5, 8, 7), PX(-6 + i * 4, 10), PY(-6 + i * 4, 10, 0)], '#2a2a2a', 1);
    return { saddleY: PY(-3.5, 0, 8.5) - 2, saddleX: PX(-3.5, 0) };
  }
  function kraken(ctx, c) {
    for (let i = 0; i < 6; i++) { const x = -9 + i * 3.6; ctx.beginPath(); ctx.moveTo(x, -6); ctx.quadraticCurveTo(x + (i % 2 ? 4 : -4), -2, x + (i % 2 ? 1 : -1), 0); ctx.strokeStyle = D(c, -0.1); ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.stroke(); }
    P(ctx, [-8, -6, -6, -16, 0, -21, 6, -16, 8, -6], c); P(ctx, [0, -21, 6, -16, 8, -6, 0, -6], D(c, -0.2));
    C(ctx, -3, -10, 1.6, '#ffe04a', 6); C(ctx, 3, -10, 1.6, '#ffe04a', 6); C(ctx, -3, -10, 0.7, '#111', 4); C(ctx, 3, -10, 0.7, '#111', 4);
    return { saddleY: -20, saddleX: 0 };
  }
  function scorpion(ctx, c) {
    const t = POSE.t || 0, sw = Math.sin(t * 2.4) * 0.8;
    Q(() => {
      for (let i = 0; i < 4; i++) box(ctx, -4 + i * 2.6, -4, 0, 0.9, 3, 1.4, D(c, -0.35));
      box(ctx, 0, 0, 1, 11, 6.4, 3.4, c);
      for (let i = 0; i < 4; i++) box(ctx, -7 - i * 1.4, 0, 3 + i * 2.4 + sw * (i / 3), 2.6, 2.4, 2.6, i % 2 ? c : D(c, -0.12));
      box(ctx, -10, 0, 12.6 + sw, 2.6, 1.6, 1.6, '#e8d040');
      box(ctx, 7.4, -2.8, 1, 4, 1.6, 1.6, c); box(ctx, 7.4, 2.8, 1, 4, 1.6, 1.6, c);
      for (let i = 0; i < 4; i++) box(ctx, -4 + i * 2.6, 4, 0, 0.9, 3, 1.4, D(c, -0.25));
    });
    return { saddleY: PY(0, 0, 4.4) - 3, saddleX: PX(0, 0) };
  }
  function scarab(ctx, c) {
    Q(() => {
      box(ctx, 0, 0, 0.5, 12, 8, 3, '#1a1a1a'); box(ctx, -0.5, 0, 3.5, 11, 8.4, 4, c); onSide(ctx, 4.22, -6, 5, 5.2, 5.8, D(c, -0.3));
      box(ctx, 7, 0, 1.5, 3, 4, 3, '#1a1a1a'); pyr(ctx, 8.6, 0, 4.5, 1.4, 1.4, 4, '#e6c35c');
      glowF(ctx, '#e6c35c', () => onSide(ctx, 4.23, -1, 1, 5.8, 7, '#e6c35c'));
    });
    return { saddleY: PY(-0.5, 0, 7.5) - 3, saddleX: PX(-0.5, 0) };
  }
  function special(ctx, k, col, L) {
    switch (k) {
      case 'turtle': Q(() => { box(ctx, 0, 0, 0, 12, 9, 2.6, '#8ac080'); box(ctx, -0.5, 0, 2.6, 10, 8, 3.6, col || '#3a8a5a'); box(ctx, -0.5, 0, 6.2, 6, 5, 1.4, D(col || '#3a8a5a', 0.1)); box(ctx, 7.5, 0, 1.4, 3.4, 3, 2.6, '#8ac080'); }); return { saddleY: PY(-0.5, 0, 7.6) - 3, saddleX: PX(-0.5, 0) };
      case 'dolphin': P(ctx, [-10, -6, -2, -10, 8, -8, 12, -6, 8, -4, -4, -3], col || '#6a9ac8'); P(ctx, [-10, -6, -14, -10, -13, -3], col || '#6a9ac8'); P(ctx, [0, -10, 2, -14, 4, -9], '#5a8ab8'); return { saddleY: -10, saddleX: -1 };
      case 'seahorse': P(ctx, [-2, 0, -4, -6, -2, -14, 2, -17, 6, -15, 3, -13, 2, -8, 3, -3], col || '#f0a040'); P(ctx, [5, -16, 9, -15, 6, -14], col || '#f0a040'); return { saddleY: -12, saddleX: -2 };
      case 'eel': ctx.beginPath(); ctx.moveTo(-12, -2); ctx.bezierCurveTo(-6, -10, 2, 4, 10, -5); ctx.strokeStyle = col || '#2a4a6a'; ctx.lineWidth = 4; ctx.stroke(); return { saddleY: -6, saddleX: -2 };
      case 'broom': line(ctx, [-12, -6, 10, -9], '#8a5a2a', 1.6); P(ctx, [-12, -6, -18, -9, -18, -2], '#d8b060'); return { saddleY: -8, saddleX: 0 };
      case 'moth': P(ctx, [0, -8, -12, -16, -10, -4], '#d8b8ff'); P(ctx, [0, -8, 12, -16, 10, -4], '#c8a8f0'); C(ctx, 0, -8, 2, '#8a6aa8', 6); return { saddleY: -11, saddleX: 0 };
      case 'bat': P(ctx, [0, -8, -12, -13, -9, -10, -11, -6, 0, -6], '#2a1a2a'); P(ctx, [0, -8, 12, -13, 9, -10, 11, -6, 0, -6], '#3a2a3a'); return { saddleY: -9, saddleX: 0 };
      case 'bird': P(ctx, [-8, -10, 0, -14, 8, -10, 4, -6, -4, -6], col || '#e8a030'); R(ctx, -2, -6, 1, 6, '#c8a040'); R(ctx, 2, -6, 1, 6, '#c8a040'); C(ctx, 9, -14, 2.6, col || '#e8a030', 6); P(ctx, [11, -14, 15, -13, 11, -12], '#f2c230'); return { saddleY: -14, saddleX: -1 };
      case 'skimmer': P(ctx, [-12, -3, 12, -3, 9, 0, -10, 0], '#a07a4a'); line(ctx, [0, -3, 0, -20], '#6a4a2a', 1); P(ctx, [0, -20, 0, -5, 9, -6], (L && L.secondary) || '#f0e0c0'); return { saddleY: -4, saddleX: -4 };
      case 'mech': Q(() => { box(ctx, 0, -2.6, 0, 2.2, 2.2, 7, '#555'); box(ctx, 0, 0, 7, 9, 8, 4, '#6a6a72'); glowF(ctx, '#ff6a1a', () => onFront(ctx, 4.52, -1, 1, 8.4, 10, '#ff6a1a')); box(ctx, 0, 2.6, 0, 2.2, 2.2, 7, '#666'); }); return { saddleY: PY(0, 0, 11) - 3, saddleX: PX(0, 0) };
    }
  }

  // ---------------- humanoid ----------------
  // Built from real boxes in a small 3D space seen from the corner: f runs toward the viewer's
  // lower right (the way the figure faces), l toward the lower left, z up. Every box shows its lit
  // top, its front and its shaded side, like a little wooden toy.
  const PA = 0.8, PB = 0.34;
  const PX = (f, l) => (f - l) * PA, PY = (f, l, z) => (f + l) * PB - z;
  function quad(ctx, a, col) { ctx.beginPath(); ctx.moveTo(a[0], a[1]); for (let i = 2; i < a.length; i += 2) ctx.lineTo(a[i], a[i + 1]); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); }
  function box(ctx, f, l, z, sf, sl, sz, col, o) {
    const f0 = f - sf / 2, f1 = f + sf / 2, l0 = l - sl / 2, l1 = l + sl / 2, z1 = z + sz;
    const top = [PX(f0, l0), PY(f0, l0, z1), PX(f1, l0), PY(f1, l0, z1), PX(f1, l1), PY(f1, l1, z1), PX(f0, l1), PY(f0, l1, z1)];
    const side = [PX(f0, l1), PY(f0, l1, z), PX(f1, l1), PY(f1, l1, z), PX(f1, l1), PY(f1, l1, z1), PX(f0, l1), PY(f0, l1, z1)];
    const front = [PX(f1, l0), PY(f1, l0, z), PX(f1, l1), PY(f1, l1, z), PX(f1, l1), PY(f1, l1, z1), PX(f1, l0), PY(f1, l0, z1)];
    const lit = KX > 0; // the +l face is on the left of the screen (lit) unless the piece is mirrored
    quad(ctx, side, lit ? col : shd(col, -0.26)); quad(ctx, front, lit ? shd(col, -0.26) : col);
    if (!(o && o.noTop)) quad(ctx, top, shd(col, 0.24));
    if (sz > 2.5 && ctx.createLinearGradient) { // a soft shade toward the bottom of the walls
      const g = ctx.createLinearGradient(0, PY(f1, l1, z1), 0, PY(f1, l1, z)); g.addColorStop(0.4, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,8,24,0.18)');
      quad(ctx, side, g); quad(ctx, front, g);
    }
    // crisp light on the top edges, darker crease down the near corner
    ctx.lineWidth = 0.5; ctx.lineCap = 'round'; ctx.strokeStyle = shd(col, 0.42);
    ctx.beginPath(); ctx.moveTo(front[6], front[7]); ctx.lineTo(front[4], front[5]); ctx.lineTo(side[6], side[7]); ctx.stroke();
    ctx.strokeStyle = shd(col, -0.45); ctx.globalAlpha *= 0.5; ctx.beginPath(); ctx.moveTo(front[2], front[3]); ctx.lineTo(front[4], front[5]); ctx.stroke(); ctx.globalAlpha *= 2;
  }
  // a flat patch painted on the front face (f plane) or on the side face (l plane)
  function onFront(ctx, f, l0, l1, z0, z1, col) { quad(ctx, [PX(f, l0), PY(f, l0, z0), PX(f, l1), PY(f, l1, z0), PX(f, l1), PY(f, l1, z1), PX(f, l0), PY(f, l0, z1)], col); }
  function onSide(ctx, l, f0, f1, z0, z1, col) { quad(ctx, [PX(f0, l), PY(f0, l, z0), PX(f1, l), PY(f1, l, z0), PX(f1, l), PY(f1, l, z1), PX(f0, l), PY(f0, l, z1)], col); }
  // a four-sided pyramid standing on a box footprint (tents, roofs, pine tiers, crystals)
  function pyr(ctx, f, l, z, sf, sl, h, col) {
    const f0 = f - sf / 2, f1 = f + sf / 2, l0 = l - sl / 2, l1 = l + sl / 2, ax = PX(f, l), ay = PY(f, l, z + h);
    const lit = KX > 0;
    quad(ctx, [PX(f1, l0), PY(f1, l0, z), PX(f1, l1), PY(f1, l1, z), ax, ay], lit ? shd(col, -0.24) : shd(col, 0.06));
    quad(ctx, [PX(f0, l1), PY(f0, l1, z), PX(f1, l1), PY(f1, l1, z), ax, ay], lit ? shd(col, 0.06) : shd(col, -0.24));
    ctx.lineWidth = 0.5; ctx.lineCap = 'round'; ctx.strokeStyle = shd(col, 0.4); ctx.beginPath(); ctx.moveTo(PX(f1, l1), PY(f1, l1, z)); ctx.lineTo(ax, ay); ctx.stroke();
  }
  // a gabled roof: the ridge runs along f; the long slope faces the lit side, the gable end the front
  function gable(ctx, f, l, z, sf, sl, h, col, end) {
    const o = 0.7, f0 = f - sf / 2 - o, f1 = f + sf / 2 + o, l0 = l - sl / 2 - o, l1 = l + sl / 2 + o, zr = z + h, ze = z - 0.4;
    quad(ctx, [PX(f0, l0), PY(f0, l0, ze), PX(f1, l0), PY(f1, l0, ze), PX(f1, l), PY(f1, l, zr), PX(f0, l), PY(f0, l, zr)], shd(col, 0.12));
    if (end) quad(ctx, [PX(f1 - o, l0 + o), PY(f1 - o, l0 + o, z), PX(f1 - o, l1 - o), PY(f1 - o, l1 - o, z), PX(f1 - o, l), PY(f1 - o, l, zr - 0.3)], shd(end, -0.26));
    quad(ctx, [PX(f1, l0), PY(f1, l0, ze), PX(f1, l), PY(f1, l, zr), PX(f1, l1), PY(f1, l1, ze), PX(f1, l1), PY(f1, l1, ze - 0.9), PX(f1, l), PY(f1, l, zr - 0.9), PX(f1, l0), PY(f1, l0, ze - 0.9)], shd(col, -0.38));
    quad(ctx, [PX(f0, l1), PY(f0, l1, ze), PX(f1, l1), PY(f1, l1, ze), PX(f1, l), PY(f1, l, zr), PX(f0, l), PY(f0, l, zr)], col);
    quad(ctx, [PX(f0, l1), PY(f0, l1, ze), PX(f1, l1), PY(f1, l1, ze), PX(f1, l1), PY(f1, l1, ze - 0.9), PX(f0, l1), PY(f0, l1, ze - 0.9)], shd(col, -0.2));
    ctx.lineWidth = 0.55; ctx.lineCap = 'round'; ctx.strokeStyle = shd(col, 0.38); ctx.beginPath(); ctx.moveTo(PX(f0, l), PY(f0, l, zr)); ctx.lineTo(PX(f1, l), PY(f1, l, zr)); ctx.stroke();
  }
  A.isoBox = box; A.isoPyr = pyr; A.isoGable = gable; A.isoFront = onFront; A.isoSide = onSide; A.isoPX = PX; A.isoPY = PY;
  // run fn in a little iso space placed at (x, y) on screen at size s; the solid extrusion is paused
  A.isoAt = function (ctx, x, y, s, fn) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const so = A.solid(0); try { fn((...a) => box(ctx, ...a), (...a) => pyr(ctx, ...a), (...a) => gable(ctx, ...a), (...a) => onSide(ctx, ...a), (...a) => onFront(ctx, ...a)); } finally { A.solidRestore(so); ctx.restore(); } };
  // the block head with its face, mane and beard (hats go on top at (0, -21))
  function headBlock(ctx, L) {
    const sk = L.skin;
    // head: a chunky block with a face on its front
    const hz = 17, HS = 8.4, hf = HS / 2 + 0.02;
    if (!['pumpkin', 'pixel', 'helmetDive'].includes(L.head)) {
      box(ctx, 0, 0, hz - 0.5, 4.2, 4.2, 1.2, D(sk, -0.15)); // neck
      box(ctx, 0, 0, hz, HS, HS, HS, sk);
      if (L.head !== 'greathelm' && L.head !== 'skull' && L.head !== 'visor') {
        const ec = L.glowEyes ? (L.aura || '#ffe680') : '#1a1a1a';
        if (L.glowEyes) { ctx.save(); ctx.shadowColor = ec; ctx.shadowBlur = 5; }
        onFront(ctx, hf, -3.3, -1.7, hz + 3.6, hz + 5.6, '#fff'); onFront(ctx, hf, 0.2, 1.8, hz + 3.6, hz + 5.6, '#fff');
        onFront(ctx, hf, -3.3, -2.3, hz + 3.6, hz + 5.2, ec); onFront(ctx, hf, 0.2, 1.2, hz + 3.6, hz + 5.2, ec);
        if (L.glowEyes) ctx.restore();
        onFront(ctx, hf, -3.9, -2.9, hz + 2, hz + 2.8, 'rgba(255,120,110,0.35)'); onFront(ctx, hf, 1.6, 2.6, hz + 2, hz + 2.8, 'rgba(255,120,110,0.35)');
      }
    }
    if (L.deco.has('mane') && L.head !== 'lionmane') { box(ctx, -1, 0, hz - 1, HS + 1, HS + 2, HS + 2, '#a0601a'); box(ctx, 0.6, 0, hz, HS - 1, HS, HS, sk); onFront(ctx, HS / 2 + 0.62, -3, -1.6, hz + 3.6, hz + 5.2, '#1a1a1a'); onFront(ctx, HS / 2 + 0.62, 0.3, 1.7, hz + 3.6, hz + 5.2, '#1a1a1a'); }
    if (L.beard && L.head !== 'beard') box(ctx, hf - 0.6, 0, hz - 3.5, 1.6, HS - 1.5, 5.5, '#a0602a');
  }
  // a faction's head on its own, as a badge portrait: (x, y) is the middle of the head
  A.drawHead = function (ctx, x, y, s, fid, skinIdx, scale) {
    const L = A.resolve('warrior', fid, SL.getSkin(fid, skinIdx || 0));
    POSE.t = 0; POSE.walkAmp = 0; POSE.arm = 0; POSE.bob = 0;
    A.pop(ctx, x, y + 22 * s, s, scale || 1, { OX: 26, OY: 48, W: 52, H: 50 }, (b, ox, oy) => { b.save(); b.translate(ox, oy); const so = A.solid(0); headBlock(b, L); A.solidRestore(so); headgear(b, L.head, L, 0, -21); b.restore(); }, { thick: 1, rim: 0.6 });
  };
  function humanoid(ctx, L, mounted) {
    const p = L.primary, s = L.secondary, sk = L.skin;
    const so = A.solid(EXT); // boxes shade themselves; the 2D extras keep the solid look
    const st = Math.sin(POSE.walkPh) * POSE.walkAmp;
    // things behind the body
    if (L.wings) { const wc = L.legendary ? (L.aura || '#fff') : '#f4f4f4'; P(ctx, [2, -18, 16, -32, 16, -23, 12, -14], D(wc, -0.1)); }
    if (L.cape) box(ctx, -3.3, 0, mounted ? 4 : 1, 1, 9.5, mounted ? 13 : 16, D(L.legendary ? L.secondary : p, -0.3));
    if (L.tail) P(ctx, [-3, -6, -11, -4, -12, 0, -4, -3], L.head === 'ratears' ? '#c09090' : D(p, -0.2));
    if (L.banner) { // a tall banner pole carried behind the shoulder
      line(ctx, [5, -2, 5, -36], '#5a3a1a', 1.3);
      const wv = Math.sin(POSE.t * 3) * 1.2;
      P(ctx, [5, -36, 15, -34 + wv, 14, -27 + wv, 5, -28], L.primary); P(ctx, [5, -32, 14.5, -30.5 + wv, 14.3, -29 + wv, 5, -30.5], L.secondary);
      C(ctx, 5, -37, 1.2, '#e6c35c', 6);
    }
    if (L.deco.has('banner')) { line(ctx, [6, -8, 6, -38], '#6a4a2a', 1); P(ctx, [6, -38, 15, -35, 6, -31], L.secondary); }
    if (L.plumes) P(ctx, [0, -18, 6, -30, 3, -17], '#1fbf8f');
    A.solid(0);
    ctx.save(); ctx.translate(0, POSE.bob);
    // legs and chunky boots
    const zt = L.robe ? 0 : 7; // where the torso starts
    if (!mounted && !L.robe) {
      const legC = D(s, -0.45);
      box(ctx, -st * 1.6, -2.1, 0, 3, 3, 7, D(legC, -0.06)); box(ctx, -st * 1.6 + 0.3, -2.1, 0, 3.6, 3.4, 2.2, '#2e2018');
      box(ctx, st * 1.6, 2.1, 0, 3, 3, 7, legC); box(ctx, st * 1.6 + 0.3, 2.1, 0, 3.6, 3.4, 2.2, '#3a2a20');
    }
    // the far arm swings behind the body
    box(ctx, st * 0.8, -5.6, 9.5, 2.4, 2.2, 7, D(p, -0.25));
    // torso
    const tb = mounted ? 7 : zt, th = 17 - tb;
    if (L.robe) { box(ctx, 0, 0, mounted ? 6 : 0, 6.5, 10.5, mounted ? 4 : 9, D(p, -0.08), { noTop: true }); box(ctx, 0, 0, mounted ? 10 : 9, 5.5, 9, mounted ? 7 : 8, p); }
    else box(ctx, 0, 0, tb, 5, 9, th, p);
    // chest emblem, trims and markings, painted on the faces
    const F = 2.52;
    if (!L.armor && !L.robe) { onFront(ctx, F, -1, 1, 12.6, 15.4, s); onFront(ctx, F, -0.4, 1, 13, 14.2, D(s, 0.25)); }
    if (L.pelt) for (const [l, z] of [[-3, 14], [2, 11.5], [-0.5, 10], [3, 15.5]]) onFront(ctx, F, l - 0.6, l + 0.6, z - 0.6, z + 0.6, '#3a2a1a');
    if (L.paint) { onFront(ctx, F, -4.5, 4.5, 14.5, 15.6, '#2a4ab0'); onSide(ctx, 4.52, -2.5, 2.5, 14.5, 15.6, '#2a4ab0'); }
    if (L.armor) { const ac = U.mix(p, '#c8d0d8', 0.6); box(ctx, 0.2, 0, 11.5, 5.4, 9.4, 5.6, ac); onFront(ctx, 2.92, -0.5, 0.5, 12, 16.5, D(ac, -0.18)); }
    // belt with a buckle
    box(ctx, 0, 0, 9.2, 5.3, 9.3, 1.5, L.gold ? '#f2c230' : s, { noTop: true }); onFront(ctx, 2.67, -0.8, 0.8, 9.1, 10.9, '#e6c35c');
    if (L.gold) box(ctx, 0, 0, 16.2, 5.4, 9.4, 1, '#f2c230');
    if (L.runes) { ctx.save(); ctx.shadowColor = L.aura || '#8af'; ctx.shadowBlur = 5; onFront(ctx, F, -0.5, 0.5, 11.5, 15.5, L.aura || '#8af'); ctx.restore(); }
    if (L.deco.has('gears')) { onFront(ctx, F, 1.5, 3.5, 12, 14, '#c9a227'); onFront(ctx, F, 2.2, 2.8, 12.7, 13.3, D(p, -0.2)); }
    if (L.deco.has('spikes') && L.head !== 'spikes') { box(ctx, 0, -4.6, 17, 1.4, 1.4, 3, '#3a3a3a'); box(ctx, 0, 4.6, 17, 1.4, 1.4, 3, '#3a3a3a'); }
    if (L.lava) { ctx.save(); ctx.shadowColor = '#ff6a00'; ctx.shadowBlur = 4; onFront(ctx, F, -2, -1.2, 10.5, 15, '#ff7a1a'); onFront(ctx, F, 1, 1.8, 12, 16, '#ff7a1a'); ctx.restore(); }
    if (L.drum) { box(ctx, 1.5, 4.5, 8, 4.5, 3, 4, '#a0602a'); onSide(ctx, 6.02, -0.5, 3.5, 11.4, 12, '#f0e0c0'); }
    const hx = 0, hy = -21; // where hats sit (the old round head's centre)
    if (L.ghost) ctx.globalAlpha *= 0.85;
    headBlock(ctx, L);
    A.solid(so[0]);
    headgear(ctx, L.head, L, hx, hy);
    if (L.horn) P(ctx, [-6, -14, -11, -18, -10, -13], '#e0d0a0');
    if (L.rocket) { line(ctx, [9, -14, 12, -22], '#d03a2a', 1.8); }
    if (L.pet === 'hawk' || L.pet === 'raven') P(ctx, [-8, -27, -12, -29, -10, -25, -6, -25], L.pet === 'raven' ? '#1a1a1a' : '#8a5a3a');
    // the near arm, with the shield on it
    A.solid(0);
    box(ctx, -st * 0.8, 5.6, 9.5, 2.4, 2.2, 7, D(p, -0.12)); box(ctx, -st * 0.8 + 0.2, 5.6, 8.4, 2.2, 2.2, 1.8, sk);
    A.solid(so[0]);
    if (L.shield) { const sc = L.secondary; P(ctx, [-11, -15, -4.5, -13, -4.5, -6, -7.5, -3, -11, -7], sc); P(ctx, [-7.5, -14, -4.5, -13, -4.5, -6, -7.5, -3], D(sc, -0.2)); C(ctx, -8, -9.5, 1.2, L.gold ? '#f2c230' : p, 4); }
    // weapon arm: the far hand holds the weapon out to the side; it sways, swings and draws
    ctx.save(); ctx.translate(4.5, -16); ctx.rotate(POSE.arm + st * 0.3 + Math.sin(POSE.t * 1.9) * 0.05); ctx.translate(-4.5, 16);
    A.solid(0); box(ctx, 0.6, -6.4, 8.6, 2.2, 2.2, 1.8, sk); A.solid(so[0]);
    weapon(ctx, L.weapon, L, 6, -10);
    ctx.restore();
    ctx.restore();
    A.solidRestore(so);
  }

  // ---------------- special bodies ----------------
  // all built from boxes in the same corner view, facing toward the lower right
  const Q = (fn) => { const so = A.solid(0); try { fn(); } finally { A.solidRestore(so); } };
  function glowF(ctx, col, fn) { ctx.save(); ctx.shadowColor = col; ctx.shadowBlur = 6; fn(); ctx.restore(); }
  function golem(ctx, L) {
    const c = L.tint || '#8a8a8a', eye = L.aura || (L.lava ? '#ff8a1a' : '#bff');
    Q(() => {
      box(ctx, 0, -3, 0, 4, 4, 9, D(c, -0.1)); box(ctx, 0, 3, 0, 4, 4, 9, c);
      box(ctx, 0, -8.5, 10, 4, 4, 12, D(c, -0.12));
      box(ctx, 0, 0, 9, 8, 12, 14, c);
      if (L.lava) { glowF(ctx, '#ff6a00', () => { onSide(ctx, 6.02, -2, -1, 12, 20, '#ff7a1a'); onFront(ctx, 4.02, -3, -2, 11, 18, '#ff7a1a'); }); }
      if (L.runes) glowF(ctx, '#8af', () => { onSide(ctx, 6.02, -0.6, 0.6, 13, 19, '#8af'); onSide(ctx, 6.02, -2, 2, 15.4, 16.4, '#8af'); });
      box(ctx, 1, 0, 23, 6, 6, 5.5, D(c, 0.08));
      glowF(ctx, eye, () => { onFront(ctx, 4.02, -2.2, -0.8, 25, 26.4, eye); onFront(ctx, 4.02, 0.8, 2.2, 25, 26.4, eye); });
      box(ctx, 0.5, 8.5, 10, 4, 4, 12, c);
      if (L.gem || L.head === 'crystal') { pyr(ctx, -1, -3, 23, 2, 2, 5, '#c8a0ff'); pyr(ctx, 0, 4, 22, 2, 2, 4, '#c8a0ff'); }
    });
    if (L.weapon === 'orb') weapon(ctx, 'orb', L, 10, -14);
  }
  function spirit(ctx, L, t) {
    const c = L.tint || L.primary, bob = Math.sin(t * 3) * 1.5;
    ctx.save(); ctx.globalAlpha *= 0.85;
    if (L.kind === 'bats') {
      for (const [x, y] of [[-6, -18], [4, -24], [0, -12], [7, -15], [-4, -27]]) { const yy = y + Math.sin(t * 6 + x) * 2; P(ctx, [x, yy, x - 5, yy - 3, x - 3, yy - 1, x - 4, yy + 1, x, yy + 1, x + 4, yy + 1, x + 3, yy - 1, x + 5, yy - 3], '#2a1a2a'); C(ctx, x, yy, 1, '#c02040', 4); }
      ctx.restore(); return;
    }
    const sz = L.big ? 1.4 : 1;
    ctx.scale(sz, sz);
    P(ctx, [-7, -12 + bob, -6, -24 + bob, 0, -32 + bob, 6, -24 + bob, 7, -12 + bob, 4, -8 + bob, 2, -11 + bob, -1, -6 + bob, -3, -10 + bob, -5, -7 + bob], c);
    P(ctx, [0, -32 + bob, 6, -24 + bob, 7, -12 + bob, 4, -8 + bob, 2, -11 + bob, 0, -9 + bob], D(c, -0.2));
    ctx.shadowColor = L.aura || '#fff'; ctx.shadowBlur = 6;
    C(ctx, -2.5, -24 + bob, 1.4, L.aura || '#fff', 5); C(ctx, 2.5, -24 + bob, 1.4, L.aura || '#fff', 5);
    if (L.weapon === 'club' || L.weapon === 'orb') C(ctx, 9, -16 + bob, 2.4, L.aura || L.secondary, 6);
    ctx.restore();
  }
  function serpent(ctx, L, t) {
    const c = L.tint || L.primary, dk = D(c, -0.2);
    if (L.wings) { P(ctx, [0, -14, -6, -30, 6, -20], '#1fbf8f'); }
    Q(() => {
      for (let i = 0; i < 7; i++) { const f = -9 + i * 3, l = Math.sin(i * 1.1 + t * 2) * 2.2, z = Math.max(0, i - 3) * 2.6 + Math.sin(i * 0.9 + t * 2) * 0.6; box(ctx, f, l, z, 3.6, 3.6, 3.6, i % 2 ? c : dk); if (i % 2) pyr(ctx, f, l, z + 3.6, 1.6, 1.6, 1.8, D(c, 0.25)); }
      const hz = 11 + Math.sin(t * 2) * 0.8;
      box(ctx, 12, 0, hz, 6, 4.4, 3.6, c); box(ctx, 15.2, 0, hz, 1.6, 3.6, 1.4, '#e02a2a');
      onSide(ctx, 2.22, 12, 13.6, hz + 2, hz + 3.2, L.glowEyes ? (L.aura || '#ff0') : '#ffe04a');
    });
    if (L.wings) P(ctx, [2, -14, 10, -32, 10, -18], '#e83f6f');
  }
  function dragon(ctx, L, t) {
    const c = L.tint || L.primary, dk = D(c, -0.3), flap = Math.sin(t * 4) * 3;
    P(ctx, [-2, -20, -18, -34 + flap, -14, -24, -20, -22 + flap, -6, -16], D(c, 0.1));
    P(ctx, [-12, -12, -22, -8, -24, -2, -14, -8], dk);
    const r = A.drawBeast(ctx, 'drake', c, L);
    P(ctx, [2, -20, 14, -36 + flap, 12, -26, 18, -26 + flap, 6, -16], D(c, -0.05));
    if (L.long) for (let i = 0; i < 4; i++) C(ctx, -6 + i * 3, -14 - i, 1, '#f5c242', 4);
    return r;
  }
  function treant(ctx, L, t) {
    const c = L.tint || '#6a4a2a', leaf = L.secondary && L.head === 'leafy' ? L.secondary : '#4a9a30';
    const sz = L.small ? 0.7 : 1, sway = Math.sin(t * 1.4) * 0.5;
    ctx.save(); ctx.scale(sz, sz);
    Q(() => {
      box(ctx, 0, -3, 0, 3.6, 3.6, 8, D(c, -0.15)); box(ctx, 0, 3, 0, 3.6, 3.6, 8, c);
      box(ctx, -0.5, -7, 14, 2.6, 2.6, 9, D(c, -0.1));
      box(ctx, 0, 0, 7, 7, 10, 18, c);
      onSide(ctx, 5.02, -1.5, 1.5, 15, 16, D(c, -0.45));
      glowF(ctx, L.aura || '#ffe04a', () => { onFront(ctx, 3.52, -2.8, -1.2, 19, 20.6, L.aura || '#ffe04a'); onFront(ctx, 3.52, 1, 2.6, 19, 20.6, L.aura || '#ffe04a'); });
      box(ctx, 0.5, 7, 14, 2.6, 2.6, 9, c);
      box(ctx, sway, 0, 24, 13, 13, 7, leaf); box(ctx, sway - 2, -3, 31, 7, 7, 4, D(leaf, 0.08)); box(ctx, sway + 2, 3, 30, 6, 6, 4, D(leaf, -0.06));
      if (L.flowers) for (const [f, l] of [[-3, 6], [3, 2], [0, -4]]) onSide(ctx, 6.52, f - 0.8, f + 0.8, 27 + l * 0.2, 28.4 + l * 0.2, '#ff8ac8');
      if (L.cauldron) { box(ctx, 6, 0, 0, 5, 5, 4, '#2a2a2a'); glowF(ctx, '#7aff7a', () => box(ctx, 6, 0, 4, 4, 4, 0.6, '#7aff7a')); }
    });
    if (L.weapon === 'thorn') weapon(ctx, 'thorn', L, 8, -14);
    ctx.restore();
  }
  function construct(ctx, L, t) {
    const c = L.tint || L.primary, dk = D(c, -0.3), k = L.kind;
    if (k === 'lion') { A.drawBeast(ctx, 'lion', c, L); return; }
    Q(() => {
      if (k === 'tank') {
        box(ctx, 0, -4.6, 0, 18, 3, 3.6, '#2a2a2a'); box(ctx, 0, 0, 2, 17, 7, 4, c); box(ctx, 0, 4.6, 0, 18, 3, 3.6, '#333');
        for (let i = -7; i <= 7; i += 3.5) onSide(ctx, 6.12, i - 0.9, i + 0.9, 0.8, 2.6, '#555');
        box(ctx, -1, 0, 6, 8, 7, 4, dk); box(ctx, 7, 0, 7.4, 9, 1.8, 1.8, '#3a3a3a');
        return;
      }
      if (k === 'gyro') {
        box(ctx, 0, 0, 10, 8, 7, 7, c); onFront(ctx, 4.02, -2.6, 2.6, 13, 16, '#9ad8f0'); box(ctx, 0, 0, 17, 1, 1, 4, '#555');
        box(ctx, 0, 0, 7, 10, 1, 1, '#555'); box(ctx, -3, 0, 6, 1, 7, 1, '#555');
        const sp = t * 20; line(ctx, [PX(0, 0) - 12 * Math.cos(sp), PY(0, 0, 21), PX(0, 0) + 12 * Math.cos(sp), PY(0, 0, 21)], '#ccc', 1.4);
        return;
      }
      if (k === 'strider') {
        for (const [f, l] of [[-3, -3], [3, -3]]) box(ctx, f, l, 0, 1.4, 1.4, 13, '#6a4a2a');
        box(ctx, 0, 0, 13, 12, 8, 3, c);
        for (const [f, l] of [[-3, 3], [3, 3]]) box(ctx, f, l, 0, 1.4, 1.4, 13, '#7a5a3a');
        box(ctx, 0, 0, 16, 1, 1, 14, '#6a4a2a'); P(ctx, [PX(0, 0) + 0.5, PY(0, 0, 30), PX(0, 0) + 0.5, PY(0, 0, 18), PX(0, 0) + 9, PY(0, 0, 20)], '#f0e0c0');
        return;
      }
      // walker / generic mech
      box(ctx, 0, -3.5, 0, 4, 4, 12, '#4a4a4a'); box(ctx, 1, -3.5, 0, 6, 5, 1.6, '#2a2a2a');
      box(ctx, 0, -9, 14, 4, 4, 10, dk);
      box(ctx, 0, 0, 12, 9, 13, 18, c);
      glowF(ctx, L.aura || '#ff3a1a', () => onFront(ctx, 4.52, -4.5, 4.5, 25, 27, L.aura || '#ff3a1a'));
      onSide(ctx, 6.52, -2, 0, 17, 19, '#c9a227'); onSide(ctx, 6.52, 1.5, 3, 20, 21.5, '#c9a227');
      box(ctx, 0, 3.5, 0, 4, 4, 12, '#5a5a5a'); box(ctx, 1, 3.5, 0, 6, 5, 1.6, '#333');
      box(ctx, 0.5, 9, 14, 4, 4, 10, c); box(ctx, 6, 9, 18, 9, 2.4, 2.4, '#3a3a3a');
    });
    if ((t * 2 | 0) % 2) { ctx.save(); ctx.globalAlpha = 0.5; C(ctx, -2, -40, 3, '#aaa'); ctx.restore(); }
  }
  function machine(ctx, L, t) {
    const wood = '#8a5a2a', c = L.primary, w = L.weapon;
    const wheel = (f, l) => { const x = PX(f, l), y = PY(f, l, 1.8); A.ell(ctx, x, y, 2.6, 3, '#3a2a14'); A.ell(ctx, x - 0.4, y, 2.1, 2.6, '#5a3a1a'); A.ell(ctx, x - 0.4, y, 0.7, 0.8, '#8a6a3a'); };
    Q(() => {
      if (w === 'ram') { wheel(-4, -4.4); wheel(4, -4.4); box(ctx, 0, 0, 2, 16, 8, 5, wood); gable(ctx, 0, 0, 7, 14, 7, 5, c, wood); box(ctx, 9.5, 0, 3.5, 5, 2.6, 2.6, '#555'); wheel(-4, 4.4); wheel(4, 4.4); return; }
      wheel(-4, -4); wheel(4, -4);
      box(ctx, 0, 0, 2, 14, 7, 2.6, c);
      if (w === 'cannon') { box(ctx, 0, 0, 4.6, 6, 4, 2.4, '#5a3a1a'); box(ctx, 4, 0, 6, 12, 3, 3, '#3a3a3a'); box(ctx, 10.4, 0, 5.6, 1.4, 3.8, 3.8, '#2a2a2a'); }
      else if (w === 'mortar') { box(ctx, 0, 0, 4.6, 6, 6, 3, '#4a4a4a'); box(ctx, 0, 0, 7.6, 4.4, 4.4, 5, '#3a3a3a'); onFront(ctx, 2.22, -1.6, 1.6, 11.2, 12.6, '#111'); ctx.save(); ctx.globalAlpha = 0.5; C(ctx, PX(0, 0) + 2, PY(0, 0, 16) - (t * 6 % 6), 2.5, '#ccc'); ctx.restore(); }
      else if (w === 'ballista') {
        box(ctx, 0, 0, 4.6, 8, 3, 3, wood);
        const bx = PX(3, 0), by = PY(3, 0, 8);
        ctx.beginPath(); ctx.moveTo(bx - 5, by - 6); ctx.quadraticCurveTo(bx + 2, by, bx + 6, by + 5); ctx.strokeStyle = '#6a4a2a'; ctx.lineWidth = 1.8; ctx.stroke();
        line(ctx, [bx - 5, by - 6, PX(-3, 0), PY(-3, 0, 8), bx + 6, by + 5], '#eee', 0.5);
        box(ctx, 3, 0, 7.6, 14, 0.9, 0.9, '#d0d8e0'); pyr(ctx, 10.6, 0, 7.6, 1.6, 1.6, 1.2, '#d0d8e0');
      } else if (w === 'trebuchet') {
        box(ctx, 0, -3, 4.6, 1.6, 1.6, 14, wood); box(ctx, 0, 3, 4.6, 1.6, 1.6, 14, wood); box(ctx, 0, 0, 18, 2, 8, 1.4, wood);
        line(ctx, [PX(-8, 0), PY(-8, 0, 10), PX(8, 0), PY(8, 0, 26)], wood, 1.6); box(ctx, -8, 0, 6, 3.6, 3.6, 3.6, '#555');
      } else {
        box(ctx, 0, -2.6, 4.6, 1.8, 1.8, 7, wood); box(ctx, 0, 2.6, 4.6, 1.8, 1.8, 7, wood); box(ctx, 0, 0, 11, 2, 6.4, 1.4, wood);
        line(ctx, [PX(-6, 0), PY(-6, 0, 5), PX(5, 0), PY(5, 0, 17)], wood, 1.8);
        box(ctx, 5.6, 0, 16, 3, 3, 1.8, '#6a4a2a'); C(ctx, PX(5.6, 0), PY(5.6, 0, 18.4), 1.6, L.lava ? '#ff6a1a' : '#888', 6);
      }
      wheel(-4, 4); wheel(4, 4);
    });
  }
  function giantBird(ctx, L, t) {
    const c = L.tint || L.primary, flap = Math.sin(t * 4) * 4;
    if (L.kind === 'moth') { P(ctx, [0, -20, -18, -34 + flap, -14, -12], c); Q(() => box(ctx, 0, 0, 10, 3, 3, 14, '#6a4a8a')); P(ctx, [0, -20, 18, -34 + flap, 14, -12], D(c, -0.1)); return; }
    P(ctx, [4, -20, 20, -32 + flap, 14, -16], D(c, -0.15));
    Q(() => {
      box(ctx, 0, -1.5, 0, 1, 1, 9, '#c8a040'); box(ctx, 0, 1.5, 0, 1, 1, 9, '#c8a040');
      box(ctx, -1, 0, 9, 12, 7, 7, c); box(ctx, -8, 0, 12, 4, 6, 1.6, D(c, -0.15));
      box(ctx, 6.5, 0, 14, 5, 5, 5, D(c, 0.1)); box(ctx, 10, 0, 15.4, 3, 1.8, 1.6, '#f2c230');
      onSide(ctx, 2.52, 6.8, 7.8, 17, 18.2, '#111');
    });
    P(ctx, [-2, -22, -20, -30 + flap, -14, -14], c);
  }
  function boat(ctx, kind, L, t) {
    const p = L.primary, s = L.secondary, bob = Math.sin(t * 2.4) * 0.8;
    ctx.translate(0, bob);
    const hull = kind === 'ironclad' ? '#3a3a44' : '#8a5a2a', len = kind === 'skiff' ? 16 : 22;
    Q(() => {
      // the hull: a long block with a pointed bow, a darker waterline and a coloured stripe
      box(ctx, -1.5, 0, -1, len - 3, 9, 5, hull);
      const f1 = len / 2 - 3, bz = 4;
      quad(ctx, [PX(f1, -4.5), PY(f1, -4.5, -1), PX(f1 + 5, 0), PY(f1 + 5, 0, -1), PX(f1 + 5, 0), PY(f1 + 5, 0, bz), PX(f1, -4.5), PY(f1, -4.5, bz)], shd(hull, -0.3));
      quad(ctx, [PX(f1, 4.5), PY(f1, 4.5, -1), PX(f1 + 5, 0), PY(f1 + 5, 0, -1), PX(f1 + 5, 0), PY(f1 + 5, 0, bz), PX(f1, 4.5), PY(f1, 4.5, bz)], shd(hull, -0.05));
      quad(ctx, [PX(f1, -4.5), PY(f1, -4.5, bz), PX(f1 + 5, 0), PY(f1 + 5, 0, bz), PX(f1, 4.5), PY(f1, 4.5, bz)], shd(hull, 0.24));
      onSide(ctx, 4.52, -len / 2 + 1.5, f1, 2, 3, p);
      box(ctx, -1.5, 0, 4, len - 5, 7, 0.6, D(hull, 0.2));
      if (kind === 'ironclad') { box(ctx, -1, 0, 4.6, 9, 6, 4, D(p, -0.2)); box(ctx, 5, 0, 6.4, 8, 1.8, 1.8, '#222'); box(ctx, -3, 0, 8.6, 2, 2, 5, '#333'); }
      else if (kind === 'mortar') { box(ctx, 0, 0, 4.6, 5, 5, 3, '#3a3a3a'); box(ctx, 0, 0, 7.6, 3.6, 3.6, 3, '#222'); }
      box(ctx, -len / 2 + 2, 0, 4.6, 3, 3, 3, D(hull, 0.1)); box(ctx, -len / 2 + 2, 0, 7.6, 2.4, 2.4, 2.4, L.skin);
    });
    if (kind === 'skiff' || kind === 'corsair' || !kind) {
      const mx = PX(0, 0), my = PY(0, 0, 5);
      line(ctx, [mx, my, mx, my - 20], '#5a3a1a', 1.2);
      P(ctx, [mx + 1, my - 20, mx + 1, my - 4, mx + 12, my - 6], s); P(ctx, [mx - 1, my - 18, mx - 1, my - 4, mx - 10, my - 6], p);
      if (kind === 'corsair') { const x2 = PX(-6, 0), y2 = PY(-6, 0, 5); line(ctx, [x2, y2, x2, y2 - 13], '#5a3a1a', 1); P(ctx, [x2, y2 - 13, x2, y2 - 3, x2 + 7, y2 - 5], D(p, 0.1)); }
    }
    if (kind === 'ironclad' && (t * 2 | 0) % 2) { ctx.save(); ctx.globalAlpha = 0.4; C(ctx, PX(-3, 0), PY(-3, 0, 16), 2.5, '#bbb'); ctx.restore(); }
  }
  // ---------------- main entry ----------------
  const NOPOSE = {};
  const FILTER = typeof CanvasRenderingContext2D !== 'undefined' && 'filter' in CanvasRenderingContext2D.prototype;
  // what a unit shoots, for projectile animations
  A.projectileFor = function (type, fid, skin, boat) {
    if (boat) return boat === 'mortar' ? 'shell' : boat === 'skiff' ? 'arrow' : 'ball';
    const L = A.resolve(type, fid, skin);
    if (L.body === 'machine' && L.weapon === 'ballista') return 'arrow';
    if (L.body === 'machine') return L.kind === 'cannon' ? 'ball' : L.kind === 'mortar' ? 'shell' : 'rock';
    if (L.body === 'dragon') return 'fire';
    if (L.body === 'spirit' || L.body === 'golem') return 'magic';
    const w = L.weapon;
    if (w === 'bow' || w === 'crossbow') return 'arrow';
    if (w === 'blowgun') return 'dart';
    if (w === 'musket') return 'bullet';
    if (w === 'sling') return 'stone';
    if (w === 'spear' || w === 'javelin' || w === 'harpoon' || w === 'trident') return 'javelin';
    if (w === 'bomb') return 'bombshell';
    if (w === 'web') return 'web';
    if (w === 'staff' || w === 'orb' || w === 'lantern' || w === 'bolt' || w === 'thorn') return w === 'bolt' ? 'zap' : w === 'thorn' ? 'thorn' : 'magic';
    return 'arrow';
  };
  A.drawUnit = function (ctx, gx, gy, s, o) {
    // o: {type, faction, skin, boat, t, flip, alpha, owner}
    const L = o.L || A.resolve(o.type, o.faction, o.skin);
    const t = o.t || 0, ps = o.pose || NOPOSE;
    const sold = A.solid(EXT, !!o.flip);
    try { drawUnitBody(ctx, gx, gy, s, o, L, t, ps); } finally { A.solidRestore(sold); }
  };
  function drawUnitBody(ctx, gx, gy, s, o, L, t, ps) {
    ctx.save();
    ctx.translate(gx, gy);
    // shadow stays on the ground and shrinks while hopping
    if (!o.boat && !o.noShadow) { const sh = 1 - Math.min(0.5, (ps.hop || 0) / 16), al = o.alpha == null ? 1 : o.alpha, sz = s * sh * (L.super ? 1.35 : 1) * (L.big || L.body === 'giant' || L.body === 'dragon' ? 1.25 : 1); A.ell(ctx, 0.8, 0.4, 12 * sz, 4.2 * sz, 'rgba(0,0,0,' + (0.09 * al).toFixed(3) + ')'); A.ell(ctx, 0.4, 0.2, 8.5 * sz, 2.9 * sz, 'rgba(0,0,0,' + (0.2 * al).toFixed(3) + ')'); }
    if (ps.spawn != null && ps.spawn < 1) { const k = ps.spawn, e = k < 0.6 ? (k / 0.6) * 1.18 : 1.18 - (k - 0.6) / 0.4 * 0.18; ctx.scale(e, e); }
    ctx.translate(ps.dx || 0, -(ps.hop || 0) + (ps.dy || 0));
    if (ps.rot) ctx.rotate(ps.rot);
    { // breathing squash & stretch (+ explicit squash from impacts/landings)
      const br = (L.body === 'machine' || o.boat ? 0.006 : 0.022) * Math.sin(t * 2.3) + (ps.squash || 0);
      ctx.scale(1 - br * 0.6, 1 + br);
    }
    if (ps.lean) ctx.rotate(ps.lean * (o.flip ? -1 : 1));
    if (ps.flash && FILTER) ctx.filter = 'brightness(' + (1 + ps.flash * 2.2).toFixed(2) + ') saturate(' + (1 - ps.flash * 0.6).toFixed(2) + ')';
    POSE.t = t; POSE.walkPh = ps.walkPh || 0; POSE.walkAmp = ps.walkAmp || 0; POSE.arm = (ps.arm || 0) + (ps.walkAmp ? 0 : 0);
    POSE.bob = Math.sin(t * 2.3) * 0.35 + (ps.walkAmp ? Math.abs(Math.sin(ps.walkPh)) * -0.8 : 0);
    POSE.gaitPh = ps.walkPh != null ? ps.walkPh * 1.0 : 0; POSE.gaitAmp = ps.walkAmp || 0;
    let sc = s * (L.super ? 1.35 : 1) * (L.small ? 0.8 : 1) * (L.big && L.body === 'humanoid' ? 1.2 : 1);
    if (L.body === 'giant') sc *= 1.25;
    ctx.scale(sc, sc);
    if (o.flip) ctx.scale(-1, 1);
    if (o.alpha != null) ctx.globalAlpha = o.alpha;
    if (L.ghost) ctx.globalAlpha *= 0.82;
    // aura for legendary
    if (L.legendary && L.aura) {
      ctx.save(); const pulse = 0.35 + Math.sin(t * 3) * 0.15; ctx.globalAlpha *= pulse;
      const gr = ctx.createRadialGradient(0, -14, 2, 0, -14, 22); gr.addColorStop(0, L.aura); gr.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = gr; ctx.fillRect(-24, -40, 48, 44); ctx.restore();
    }
    if (o.boat) { if (!o.noShadow) A.ell(ctx, 0, 0, 15, 3, 'rgba(0,0,0,0.22)'); ctx.rotate(Math.sin(t * 1.6) * 0.05); boat(ctx, o.boat, L, t); ctx.restore(); return; }
    const b = L.body;
    if (b === 'golem') golem(ctx, L);
    else if (b === 'spirit') spirit(ctx, L, t);
    else if (b === 'serpent') serpent(ctx, L, t);
    else if (b === 'dragon') dragon(ctx, L, t);
    else if (b === 'treant') { treant(ctx, L, t); }
    else if (b === 'construct') construct(ctx, L, t);
    else if (b === 'machine') machine(ctx, L, t);
    else if (b === 'bird') giantBird(ctx, L, t);
    else if (b === 'beast') {
      ctx.save(); const bs = L.big ? 1.5 : 1.25; ctx.scale(bs, bs);
      A.drawBeast(ctx, L.kind, L.tint, L, true);
      if (L.gold) { R(ctx, -5, -14, 10, 3, '#f2c230'); P(ctx, [-4, -14, 4, -14, 0, -20], '#d02a4a'); }
      ctx.restore();
    } else {
      if (L.mount) {
        const mc = L.legendary ? U.mix(BEASTS[L.mount] ? BEASTS[L.mount][5] : '#8a5a3a', L.secondary, 0.3) : null;
        const seat = A.drawBeast(ctx, L.mount, mc, L) || { saddleY: -12, saddleX: 0 };
        if (BEASTS[L.mount] && !(EXT > 0)) P(ctx, [-4, seat.saddleY - 1, 4, seat.saddleY - 1, 3, seat.saddleY + 2, -3, seat.saddleY + 2], L.secondary);
        ctx.save(); ctx.translate(seat.saddleX, seat.saddleY + 9 + Math.sin(POSE.gaitPh * 2) * POSE.gaitAmp * 1.2); ctx.scale(0.85, 0.85);
        const wa = POSE.walkAmp; POSE.walkAmp = 0;
        humanoid(ctx, L, true); POSE.walkAmp = wa; ctx.restore();
      } else {
        if (L.body === 'giant') { /* giant uses humanoid scaled */ }
        humanoid(ctx, L, false);
      }
    }
    ctx.restore();
  }

  // ---------------- pop-out compositor ----------------
  // Draws a piece as a chunky toy: it is rendered once into a small buffer, then stamped as
  // (1) a darkened copy offset down-right a few times, giving it real thickness, (2) a dark outline
  // around the silhouette, (3) a pale rim on the upper-left edge where the light catches it, and
  // (4) the piece itself. An optional soft halo marks pieces that can still act.
  // All the layering happens in small CPU-side canvases; the finished piece reaches the screen in a
  // single drawImage, which keeps it cheap even with dozens of pieces in view.
  let bufA = null, bufS = null, bufD = null, bufL = null, bufF = null;
  const CTXOPT = { willReadFrequently: true };
  function mk(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; c._x = c.getContext('2d', CTXOPT); return c; }
  function fit(c, w, h) { if (!c || c.width < w || c.height < h) return mk(Math.max(w, c ? c.width : 0, 8), Math.max(h, c ? c.height : 0, 8)); return c; }
  A.popEnabled = true;
  const PADU = 4; // padding around the box, in art units, for the outline, thickness and halo
  // box: {OX, OY, W, H} the area the drawing covers, in art units at size 1, with the anchor at (OX, OY)
  // draw(bctx, ox, oy): draws the piece at (ox, oy) at size 1
  A.pop = function (ctx, gx, gy, s, scale, box, draw, opt) {
    opt = opt || {};
    const sc = Math.max(0.75, Math.min(10, scale * s)), pad = Math.ceil(PADU * sc);
    const W = Math.ceil(box.W * sc) + pad * 2, H = Math.ceil(box.H * sc) + pad * 2;
    bufA = fit(bufA, W, H); bufS = fit(bufS, W, H); bufD = fit(bufD, W, H); bufL = fit(bufL, W, H); bufF = fit(bufF, W, H);
    const a = bufA._x, sh = bufS._x, dk = bufD._x, lt = bufL._x, f = bufF._x;
    for (const c of [a, sh, dk, lt, f]) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.clearRect(0, 0, W + 1, H + 1); }
    a.setTransform(sc, 0, 0, sc, pad, pad);
    { const so = A.solid(opt.solid == null ? 9 : opt.solid, false); try { draw(a, box.OX, box.OY); } finally { A.solidRestore(so); } }
    a.setTransform(1, 0, 0, 1, 0, 0); a.globalAlpha = 1; if (a.filter && a.filter !== 'none') a.filter = 'none';
    sh.drawImage(bufA, 0, 0); sh.globalCompositeOperation = 'source-in'; sh.fillStyle = opt.ink || 'rgba(10,16,28,0.9)'; sh.fillRect(0, 0, W, H);
    dk.drawImage(bufA, 0, 0); dk.globalCompositeOperation = 'source-atop'; dk.fillStyle = 'rgba(8,14,26,0.5)'; dk.fillRect(0, 0, W, H);
    lt.drawImage(bufA, 0, 0); lt.globalCompositeOperation = 'source-in'; lt.fillStyle = 'rgba(255,250,230,0.9)'; lt.fillRect(0, 0, W, H);
    // compose the finished piece (offsets in buffer pixels)
    const px = sc;
    if (opt.glow) {
      const k = 0.55 + 0.45 * Math.sin((opt.t || 0) * 3.2);
      f.globalAlpha = 0.3 + 0.25 * k;
      for (const [hx, hy] of [[-2.2, -2.2], [2.2, -2.2], [-2.2, 1.6], [2.2, 1.6]]) f.drawImage(bufL, hx * px, hy * px);
    }
    f.globalAlpha = 1;
    const T = opt.thick == null ? 1 : Math.min(1, opt.thick);
    for (let k = T; k >= 1; k--) f.drawImage(bufD, k * 0.55 * px, k * 0.75 * px);
    const ow = (opt.outline == null ? 0.9 : opt.outline) * px;
    if (ow > 0) for (const [ax, ay] of [[-ow, 0], [ow, 0], [0, -ow], [0, ow]]) f.drawImage(bufS, ax, ay);
    f.globalAlpha = opt.rim == null ? 0.75 : opt.rim; f.drawImage(bufL, -0.6 * px, -0.7 * px);
    f.globalAlpha = opt.top == null ? 1 : opt.top; f.drawImage(bufA, 0, 0);
    const alpha = opt.alpha == null ? 1 : opt.alpha, u = s;
    ctx.save();
    if (opt.glow) {
      const k = 0.55 + 0.45 * Math.sin((opt.t || 0) * 3.2), r = opt.glowR || 16;
      ctx.globalAlpha = alpha * (0.25 + 0.2 * k);
      const gr = ctx.createRadialGradient(gx, gy, 2 * u, gx, gy, r * u); gr.addColorStop(0, opt.glow); gr.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.ellipse(gx, gy, (r + 1) * u, (r + 1) * 0.47 * u, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = alpha;
    ctx.drawImage(bufF, 0, 0, W, H, gx - box.OX * s - pad / sc * s, gy - box.OY * s - pad / sc * s, W / sc * s, H / sc * s);
    ctx.restore();
  };
  // bake a piece once into a sprite with its pop-out look; with halo, also a soft lit silhouette
  // used for the "ready to act" glow
  A.popBake = function (scale, box, draw, opt) {
    opt = opt || {};
    const sc = Math.max(0.75, Math.min(6, scale)), pad = PADU + 1;
    const mkC = () => { const c = document.createElement('canvas'); c.width = Math.ceil((box.W + pad * 2) * sc); c.height = Math.ceil((box.H + pad * 2) * sc); c._ox = box.OX + pad; c._oy = box.OY + pad; c._w = box.W + pad * 2; c._h = box.H + pad * 2; return c; };
    const c = mkC(), x = c.getContext('2d'); x.scale(sc, sc);
    A.pop(x, box.OX + pad, box.OY + pad, 1, sc, box, draw, Object.assign({}, opt, { glow: null }));
    if (opt.halo) {
      const h = mkC(), hx = h.getContext('2d'); hx.scale(sc, sc);
      // the light silhouette from the last pop, spread a little in every direction
      const W = Math.ceil(box.W * sc) + Math.ceil(PADU * sc) * 2, H = Math.ceil(box.H * sc) + Math.ceil(PADU * sc) * 2, pp = Math.ceil(PADU * sc) / sc;
      for (const [ax, ay] of [[-2.2, -2.2], [2.2, -2.2], [-2.2, 1.8], [2.2, 1.8], [0, -2.8], [0, 2.2], [-2.8, 0], [2.8, 0]])
        hx.drawImage(bufL, 0, 0, W, H, pad - pp + ax, pad - pp + ay, W / sc, H / sc);
      c._halo = h;
    }
    return c;
  };
  A.popSprite = (scale, box, draw, opt) => A.popBake(scale, box, draw, opt);
  // draw a baked sprite at (gx, gy) at size s
  A.stampPop = function (ctx, c, gx, gy, s, alpha, glow, t, glowR) {
    s = s || 1;
    if (glow && c._halo) {
      const k = 0.55 + 0.45 * Math.sin((t || 0) * 3.2), r = (glowR || 16) * s;
      ctx.save(); ctx.globalAlpha = (alpha == null ? 1 : alpha) * (0.25 + 0.2 * k);
      const gr = ctx.createRadialGradient(gx, gy, 2 * s, gx, gy, r); gr.addColorStop(0, glow); gr.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.ellipse(gx, gy, r + s, (r + s) * 0.47, 0, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = (alpha == null ? 1 : alpha) * (0.16 + 0.2 * k);
      ctx.drawImage(c._halo, gx - c._ox * s, gy - c._oy * s, c._w * s, c._h * s); ctx.restore();
    }
    if (alpha != null && alpha !== 1) { const a0 = ctx.globalAlpha; ctx.globalAlpha = a0 * alpha; ctx.drawImage(c, gx - c._ox * s, gy - c._oy * s, c._w * s, c._h * s); ctx.globalAlpha = a0; }
    else ctx.drawImage(c, gx - c._ox * s, gy - c._oy * s, c._w * s, c._h * s);
  };
  // idle units breathe on this period; baked frames step through it
  A.BREATH = Math.PI * 2 / 2.3;
  const UBOX = { OX: 52, OY: 84, W: 104, H: 112 }, UBIG = { OX: 76, OY: 122, W: 152, H: 162 };
  A.unitBox = L => (L.super || L.big || L.body === 'giant' || L.body === 'dragon') ? UBIG : UBOX;
  A.unitShadow = function (ctx, gx, gy, s, L, o) {
    const big = A.unitBox(L) === UBIG, ps = o.pose || NOPOSE, alpha = o.alpha == null ? 1 : o.alpha;
    const hs = 1 - Math.min(0.5, (ps.hop || 0) / 16), z = s * hs * (big ? 1.35 : 1) * (o.boat ? 1.3 : 1);
    const a0 = ctx.globalAlpha; ctx.globalAlpha = a0 * alpha; A.ell(ctx, gx + 2.4 * s, gy + 1.4 * s, 13 * z, 4.8 * z, 'rgba(0,10,25,0.16)'); A.ell(ctx, gx + 1.2 * s, gy + 0.8 * s, 9 * z, 3.2 * z, 'rgba(0,10,25,0.24)'); ctx.globalAlpha = a0;
  };
  A.drawUnitPop = function (ctx, gx, gy, s, o, scale, glow) {
    if (!A.popEnabled || typeof document === 'undefined') { A.drawUnit(ctx, gx, gy, s, o); return; }
    const L = o.L || A.resolve(o.type, o.faction, o.skin);
    const big = L.super || L.big || L.body === 'giant' || L.body === 'dragon';
    const ps = o.pose || NOPOSE, alpha = o.alpha == null ? 1 : o.alpha;
    if (!o.noShadow) { // ground shadow, offset lower-right like the extrusion
      const hs = 1 - Math.min(0.5, (ps.hop || 0) / 16), z = s * hs * (big ? 1.35 : 1) * (o.boat ? 1.3 : 1);
      ctx.save(); ctx.globalAlpha = alpha; A.ell(ctx, gx + 2.4 * s, gy + 1.4 * s, 13 * z, 4.8 * z, 'rgba(0,10,25,0.16)'); A.ell(ctx, gx + 1.2 * s, gy + 0.8 * s, 9 * z, 3.2 * z, 'rgba(0,10,25,0.24)'); ctx.restore();
    }
    const oo = Object.assign({}, o, { alpha: 1, noShadow: true, L });
    A.pop(ctx, gx, gy, s, scale, big ? UBIG : UBOX, (b, x, y) => A.drawUnit(b, x, y, 1, oo),
      { alpha, glow, glowR: big ? 22 : 16, t: o.t, thick: o.boat ? 2 : 3, ink: L.ghost ? 'rgba(20,40,60,0.5)' : null, top: L.ghost ? 0.85 : 1 });
  };
})(globalThis.SL = globalThis.SL || {});
