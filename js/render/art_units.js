/* Procedural low-poly unit art. drawUnit(ctx, gx, gy, s, spec) — (gx,gy) = feet; s=1 at tile width 64. */
(function (SL) {
  'use strict';
  const U = SL.U;
  const A = SL.Art = SL.Art || {};
  const D = (c, a) => U.shade(c, a);

  A.poly = function (ctx, pts, fill, stroke) {
    ctx.beginPath(); ctx.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.stroke(); }
  };
  const P = A.poly;
  A.circ = function (ctx, x, y, r, fill, n) {
    n = n || 8; const pts = [];
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + Math.PI / n; pts.push(x + Math.cos(a) * r, y + Math.sin(a) * r); }
    P(ctx, pts, fill);
  };
  const C = A.circ;
  A.ell = function (ctx, x, y, rx, ry, fill) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill(); };
  const R = (ctx, x, y, w, h, f) => { ctx.fillStyle = f; ctx.fillRect(x, y, w, h); };
  const line = (ctx, pts, col, w) => { ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.stroke(); };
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
  function spider(ctx, c, L, big) {
    for (let i = 0; i < 4; i++) { line(ctx, [-2 + i * 2, -5, -6 + i * 3, -9, -9 + i * 4, 0], '#1a1a1a', 1); line(ctx, [-1 + i * 2, -5, 3 + i * 2.5, -9, 6 + i * 3, 0], '#2a2a2a', 1); }
    C(ctx, -4, -6, 4.5, c, 8); C(ctx, 3, -5.5, 3, D(c, 0.1), 8);
    for (const dx of [2, 3.5, 4.5]) C(ctx, dx, -6.5, 0.6, '#e02a8a', 4);
    return { saddleY: -10, saddleX: -3 };
  }
  function kraken(ctx, c) {
    for (let i = 0; i < 6; i++) { const x = -9 + i * 3.6; ctx.beginPath(); ctx.moveTo(x, -6); ctx.quadraticCurveTo(x + (i % 2 ? 4 : -4), -2, x + (i % 2 ? 1 : -1), 0); ctx.strokeStyle = D(c, -0.1); ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.stroke(); }
    P(ctx, [-8, -6, -6, -16, 0, -21, 6, -16, 8, -6], c); P(ctx, [0, -21, 6, -16, 8, -6, 0, -6], D(c, -0.2));
    C(ctx, -3, -10, 1.6, '#ffe04a', 6); C(ctx, 3, -10, 1.6, '#ffe04a', 6); C(ctx, -3, -10, 0.7, '#111', 4); C(ctx, 3, -10, 0.7, '#111', 4);
    return { saddleY: -20, saddleX: 0 };
  }
  function scorpion(ctx, c) {
    const t = POSE.t || 0, sw = Math.sin(t * 2.4) * 1.5;
    for (let i = 0; i < 4; i++) { line(ctx, [-6 + i * 3.5, -4, -9 + i * 4, 0], D(c, -0.35), 1.1); line(ctx, [-6 + i * 3.5, -4, -4 + i * 4, 1], D(c, -0.25), 1.1); }
    P(ctx, [-8, -3, -6, -8, 6, -8, 8, -3], c); line(ctx, [-3, -8, -3, -3], D(c, -0.25), 0.7); line(ctx, [1, -8, 1, -3], D(c, -0.25), 0.7);
    // claws reaching forward
    line(ctx, [7, -5, 11, -7], c, 1.6); P(ctx, [11, -9, 15, -8, 12, -6, 15, -5, 11, -5], D(c, 0.1));
    // the curled tail and stinger above the body
    ctx.beginPath(); ctx.moveTo(-7, -6); ctx.quadraticCurveTo(-14, -14, -8 + sw, -20); ctx.quadraticCurveTo(-2 + sw, -22, -1 + sw, -17); ctx.strokeStyle = c; ctx.lineWidth = 2.6; ctx.stroke();
    P(ctx, [-1 + sw, -17, 1 + sw, -14, -2 + sw, -15], '#2a1a10');
    C(ctx, 7, -7, 0.8, '#1a1a1a', 4);
    return { saddleY: -10, saddleX: 0 };
  }
  function scarab(ctx, c) {
    for (let i = 0; i < 3; i++) { line(ctx, [-4 + i * 4, -4, -7 + i * 5, 0], '#1a1a1a', 1.2); }
    P(ctx, [-9, -4, -7, -11, 5, -11, 8, -5, 5, -2, -7, -2], c); line(ctx, [-1, -11, -1, -2], D(c, -0.3), 0.8);
    C(ctx, 9, -6, 2.4, '#1a1a1a', 6); P(ctx, [10, -8, 14, -14, 12, -8], '#e6c35c');
    ctx.save(); ctx.shadowColor = '#e6c35c'; ctx.shadowBlur = 6; C(ctx, -1, -8, 1.6, '#e6c35c', 6); ctx.restore();
    return { saddleY: -12, saddleX: -1 };
  }
  function special(ctx, k, col, L) {
    switch (k) {
      case 'turtle': P(ctx, [-9, -2, -6, -9, 6, -9, 9, -2], col || '#3a8a5a'); P(ctx, [9, -4, 13, -6, 13, -3, 9, -2], '#8ac080'); return { saddleY: -9, saddleX: 0 };
      case 'dolphin': P(ctx, [-10, -6, -2, -10, 8, -8, 12, -6, 8, -4, -4, -3], col || '#6a9ac8'); P(ctx, [-10, -6, -14, -10, -13, -3], col || '#6a9ac8'); P(ctx, [0, -10, 2, -14, 4, -9], '#5a8ab8'); return { saddleY: -10, saddleX: -1 };
      case 'seahorse': P(ctx, [-2, 0, -4, -6, -2, -14, 2, -17, 6, -15, 3, -13, 2, -8, 3, -3], col || '#f0a040'); P(ctx, [5, -16, 9, -15, 6, -14], col || '#f0a040'); return { saddleY: -12, saddleX: -2 };
      case 'eel': ctx.beginPath(); ctx.moveTo(-12, -2); ctx.bezierCurveTo(-6, -10, 2, 4, 10, -5); ctx.strokeStyle = col || '#2a4a6a'; ctx.lineWidth = 4; ctx.stroke(); return { saddleY: -6, saddleX: -2 };
      case 'broom': line(ctx, [-12, -6, 10, -9], '#8a5a2a', 1.6); P(ctx, [-12, -6, -18, -9, -18, -2], '#d8b060'); return { saddleY: -8, saddleX: 0 };
      case 'moth': P(ctx, [0, -8, -12, -16, -10, -4], '#d8b8ff'); P(ctx, [0, -8, 12, -16, 10, -4], '#c8a8f0'); C(ctx, 0, -8, 2, '#8a6aa8', 6); return { saddleY: -11, saddleX: 0 };
      case 'bat': P(ctx, [0, -8, -12, -13, -9, -10, -11, -6, 0, -6], '#2a1a2a'); P(ctx, [0, -8, 12, -13, 9, -10, 11, -6, 0, -6], '#3a2a3a'); return { saddleY: -9, saddleX: 0 };
      case 'bird': P(ctx, [-8, -10, 0, -14, 8, -10, 4, -6, -4, -6], col || '#e8a030'); R(ctx, -2, -6, 1, 6, '#c8a040'); R(ctx, 2, -6, 1, 6, '#c8a040'); C(ctx, 9, -14, 2.6, col || '#e8a030', 6); P(ctx, [11, -14, 15, -13, 11, -12], '#f2c230'); return { saddleY: -14, saddleX: -1 };
      case 'skimmer': P(ctx, [-12, -3, 12, -3, 9, 0, -10, 0], '#a07a4a'); line(ctx, [0, -3, 0, -20], '#6a4a2a', 1); P(ctx, [0, -20, 0, -5, 9, -6], (L && L.secondary) || '#f0e0c0'); return { saddleY: -4, saddleX: -4 };
      case 'mech': R(ctx, -6, -7, 2.5, 7, '#555'); R(ctx, 4, -7, 2.5, 7, '#555'); P(ctx, [-8, -7, 8, -7, 7, -12, -7, -12], '#6a6a72'); C(ctx, 0, -9, 1.5, '#ff6a1a', 6); return { saddleY: -12, saddleX: 0 };
    }
  }

  // ---------------- humanoid ----------------
  function humanoid(ctx, L, mounted) {
    const p = L.primary, s = L.secondary, sk = L.skin;
    if (L.cape) P(ctx, [-5, -20, 5, -20, 8, mounted ? -9 : -1, -8, mounted ? -9 : -1], D(L.legendary ? L.secondary : p, -0.35));
    if (L.wings) { const wc = L.legendary ? (L.aura || '#fff') : '#f4f4f4'; P(ctx, [-3, -19, -17, -30, -16, -22, -14, -14], wc); P(ctx, [3, -19, 17, -30, 16, -22, 14, -14], D(wc, -0.1)); }
    if (L.tail) P(ctx, [-3, -8, -11, -6, -12, -2, -4, -5], L.head === 'ratears' ? '#c09090' : D(p, -0.2));
    const st = Math.sin(POSE.walkPh) * POSE.walkAmp;
    if (!mounted && !L.robe) {
      R(ctx, -4 + st * 2, -8 + Math.max(0, st) * 1.5, 3, 8 - Math.max(0, st) * 1.5, D(s, -0.45)); R(ctx, 1 - st * 2, -8 + Math.max(0, -st) * 1.5, 3, 8 - Math.max(0, -st) * 1.5, D(s, -0.55));
      // chunky boots
      R(ctx, -4.4 + st * 2, -2, 3.8, 2.2, '#3a2a20'); R(ctx, 0.6 - st * 2, -2, 3.8, 2.2, '#2e2018');
    }
    ctx.save(); ctx.translate(0, POSE.bob);
    if (L.robe) { P(ctx, [-6, -20, 6, -20, 8, mounted ? -8 : 0, -8, mounted ? -8 : 0], p); P(ctx, [0, -20, 6, -20, 8, mounted ? -8 : 0, 0, mounted ? -8 : 0], D(p, -0.15)); }
    else { P(ctx, [-6, -20, 6, -20, 5, -8, -5, -8], p); P(ctx, [0, -20, 6, -20, 5, -8, 0, -8], D(p, -0.15)); }
    // the lit edge of the torso and the faction's emblem on the chest
    P(ctx, [-6, -20, -4.2, -20, -3.6, -8, -5, -8], D(p, 0.2));
    if (!L.armor && !L.robe) { P(ctx, [0, -18, 1.8, -16, 0, -14, -1.8, -16], s); P(ctx, [0, -18, 1.8, -16, 0, -14], D(s, -0.2)); }
    if (L.pelt) for (const [x, y] of [[-3, -16], [2, -13], [-1, -11], [3, -18]]) C(ctx, x, y, 0.9, '#3a2a1a', 4);
    if (L.paint) { R(ctx, -5, -17, 10, 1.2, '#2a4ab0'); }
    if (L.armor) { P(ctx, [-5, -19, 5, -19, 4.5, -12, -4.5, -12], U.mix(p, '#c8d0d8', 0.6)); P(ctx, [0, -19, 5, -19, 4.5, -12, 0, -12], U.mix(p, '#a0a8b0', 0.6)); }
    R(ctx, -5, -11, 10, 2, L.gold ? '#f2c230' : s); R(ctx, -1, -11.2, 2, 2.4, '#e6c35c');
    if (L.gold) { R(ctx, -6, -20, 12, 1.2, '#f2c230'); }
    if (L.runes) { ctx.save(); ctx.shadowColor = L.aura || '#8af'; ctx.shadowBlur = 5; R(ctx, -1, -18, 2, 4, L.aura || '#8af'); ctx.restore(); }
    if (L.deco.has('gears')) { C(ctx, 2.5, -15, 2, '#c9a227', 6); C(ctx, 2.5, -15, 0.8, D(p, -0.2), 6); }
    if (L.deco.has('spikes') && L.head !== 'spikes') { P(ctx, [-6, -20, -9, -24, -4, -20], '#3a3a3a'); P(ctx, [6, -20, 9, -24, 4, -20], '#3a3a3a'); }
    if (L.lava) { ctx.save(); ctx.shadowColor = '#ff6a00'; ctx.shadowBlur = 4; line(ctx, [-3, -18, -1, -14, -3, -10], '#ff7a1a', 0.8); ctx.restore(); }
    if (L.banner) { // a tall banner pole carried behind the shoulder
      line(ctx, [-7, -2, -7, -34], '#5a3a1a', 1.3);
      const wv = Math.sin(POSE.t * 3) * 1.2;
      P(ctx, [-7, -34, 3, -32 + wv, 2, -25 + wv, -7, -26], L.primary); P(ctx, [-7, -30, 2.5, -28.5 + wv, 2.3, -27 + wv, -7, -28.5], L.secondary);
      C(ctx, -7, -35, 1.2, '#e6c35c', 6);
    }
    if (L.drum) { C(ctx, -6, -11, 3, '#a0602a', 8); R(ctx, -9, -12, 6, 1, '#f0e0c0'); }
    // arms
    { const sw = -st * 0.35; ctx.save(); ctx.translate(-6.8, -18); ctx.rotate(sw); R(ctx, -1.2, -1, 2.5, 8, D(p, -0.25)); C(ctx, 0, 7, 1.4, sk, 5); ctx.restore(); }
    // head
    const hx = 0, hy = -25;
    if (L.ghost) ctx.globalAlpha *= 0.85;
    const covered = headgear.call ? null : null;
    if (!['pumpkin', 'pixel', 'helmetDive'].includes(L.head)) {
      C(ctx, hx, hy, 5, sk, 8); P(ctx, [hx, hy - 5, hx + 5, hy, hx, hy + 5], D(sk, -0.1));
      A.ell(ctx, hx - 2, hy - 2.6, 1.6, 1, 'rgba(255,255,255,0.28)'); C(ctx, hx - 3.3, hy + 1.6, 0.9, 'rgba(255,120,110,0.25)', 5);
      if (L.head !== 'greathelm' && L.head !== 'skull' && L.head !== 'visor') {
        const ec = L.glowEyes ? (L.aura || '#ffe680') : '#1a1a1a';
        if (L.glowEyes) { ctx.save(); ctx.shadowColor = ec; ctx.shadowBlur = 5; }
        R(ctx, hx - 2.5, hy - 1, 1.4, 1.4, ec); R(ctx, hx + 1.2, hy - 1, 1.4, 1.4, ec);
        if (L.glowEyes) ctx.restore();
      }
    }
    if (L.deco.has('mane') && L.head !== 'lionmane') { /* legendary mane */ C(ctx, hx, hy, 7, '#a0601a', 9); C(ctx, hx, hy, 5, sk, 8); R(ctx, hx - 2.5, hy - 1, 1.4, 1.4, '#1a1a1a'); R(ctx, hx + 1.2, hy - 1, 1.4, 1.4, '#1a1a1a'); }
    if (L.beard && L.head !== 'beard') P(ctx, [hx - 4.5, hy + 1, hx + 4.5, hy + 1, hx + 3, hy + 8, hx - 3, hy + 8], '#a0602a');
    headgear(ctx, L.head, L, hx, hy);
    if (L.deco.has('banner')) { line(ctx, [-8, -10, -8, -36], '#6a4a2a', 1); P(ctx, [-8, -36, 2, -33, -8, -29], L.secondary); }
    if (L.plumes) P(ctx, [-4, -20, -12, -28, -6, -18], '#1fbf8f');
    if (L.horn) P(ctx, [-8, -15, -13, -19, -12, -14], '#e0d0a0');
    if (L.rocket) { line(ctx, [9, -14, 12, -22], '#d03a2a', 1.8); }
    if (L.pet === 'hawk' || L.pet === 'raven') P(ctx, [-9, -22, -13, -24, -11, -20, -7, -20], L.pet === 'raven' ? '#1a1a1a' : '#8a5a3a');
    if (L.shield) { const sc = L.secondary; P(ctx, [-11, -18, -5, -18, -5, -10, -8, -7, -11, -10], sc); P(ctx, [-8, -18, -5, -18, -5, -10, -8, -7], D(sc, -0.2)); C(ctx, -8, -13, 1.2, L.gold ? '#f2c230' : p, 4); }
    // weapon arm: rotates around the shoulder for idle sway, swings and draws
    ctx.save(); ctx.translate(6.8, -18); ctx.rotate(POSE.arm + st * 0.3 + Math.sin(POSE.t * 1.9) * 0.05); ctx.translate(-6.8, 18);
    R(ctx, 5.5, -19, 2.5, 8, D(p, -0.3)); C(ctx, 6.8, -11, 1.4, sk, 5);
    weapon(ctx, L.weapon, L, 7, -12);
    ctx.restore();
    ctx.restore();
  }

  // ---------------- special bodies ----------------
  function golem(ctx, L) {
    const c = L.tint || '#8a8a8a', dk = D(c, -0.3), lt = D(c, 0.2);
    R(ctx, -8, -10, 5, 10, dk); R(ctx, 3, -10, 5, 10, D(dk, -0.1));
    P(ctx, [-11, -30, 11, -30, 9, -10, -9, -10], c); P(ctx, [0, -30, 11, -30, 9, -10, 0, -10], dk);
    P(ctx, [-15, -29, -10, -29, -10, -14, -15, -16], lt); P(ctx, [10, -29, 15, -29, 15, -16, 10, -14], dk);
    P(ctx, [-5, -38, 5, -38, 6, -30, -6, -30], lt);
    ctx.save(); ctx.shadowColor = L.aura || (L.lava ? '#ff6a00' : '#9fe0ff'); ctx.shadowBlur = 6;
    R(ctx, -3.5, -35, 2, 2, L.aura || (L.lava ? '#ff8a1a' : '#bff')); R(ctx, 1.5, -35, 2, 2, L.aura || (L.lava ? '#ff8a1a' : '#bff'));
    if (L.lava) { line(ctx, [-6, -26, -2, -20, -5, -14], '#ff7a1a', 1); line(ctx, [4, -27, 2, -19], '#ff7a1a', 1); }
    if (L.runes) { R(ctx, -2, -24, 1.4, 6, '#8af'); R(ctx, -4, -21, 5, 1.2, '#8af'); }
    if (L.gem || L.head === 'crystal') for (const [x, y] of [[-6, -28], [6, -24]]) P(ctx, [x - 2, y, x, y - 5, x + 2, y], '#c8a0ff');
    ctx.restore();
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
    const c = L.tint || L.primary, dk = D(c, -0.25);
    for (let i = 0; i < 6; i++) { const x = -12 + i * 4, y = -4 - Math.sin(i * 1.1 + t * 2) * 3 - i * 1.6; C(ctx, x, y, 4 - i * 0.2, i % 2 ? c : dk, 7); }
    const hx = 12, hy = -18 - Math.sin(t * 2) * 1.5;
    if (L.wings) { P(ctx, [0, -14, -6, -30, 6, -20], '#1fbf8f'); P(ctx, [2, -14, 10, -32, 10, -18], '#e83f6f'); }
    P(ctx, [hx - 5, hy - 3, hx + 3, hy - 5, hx + 8, hy - 1, hx + 3, hy + 3, hx - 5, hy + 2], c);
    C(ctx, hx + 1, hy - 2, 1, L.glowEyes ? (L.aura || '#ff0') : '#ffe04a', 4);
    line(ctx, [hx + 8, hy, hx + 11, hy + 1, hx + 12, hy - 1], '#e02a2a', 0.8);
    for (let i = 0; i < 3; i++) P(ctx, [-8 + i * 5, -8 - i * 2, -6 + i * 5, -13 - i * 2, -4 + i * 5, -8 - i * 2], D(c, 0.25));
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
    const sz = L.small ? 0.7 : 1;
    ctx.save(); ctx.scale(sz, sz);
    R(ctx, -7, -8, 4, 8, D(c, -0.2)); R(ctx, 3, -8, 4, 8, D(c, -0.3));
    P(ctx, [-7, -30, 7, -30, 8, -8, -8, -8], c); P(ctx, [0, -30, 7, -30, 8, -8, 0, -8], D(c, -0.2));
    line(ctx, [-6, -22, -14, -30, -16, -34], c, 2.5); line(ctx, [6, -24, 13, -32, 16, -32], D(c, -0.1), 2.5);
    for (const [x, y, r, k] of [[-14, -36, 6, 0], [0, -40, 8, 1], [13, -35, 6, 2], [-6, -36, 5, 1], [7, -38, 5, 0]]) C(ctx, x, y, r, k === 1 ? leaf : D(leaf, k ? -0.15 : 0.1), 7);
    if (L.flowers) for (const [x, y] of [[-10, -38], [4, -44], [12, -36]]) C(ctx, x, y, 1.5, '#ff8ac8', 5);
    if (L.cauldron) { P(ctx, [-6, -12, 6, -12, 5, -4, -5, -4], '#2a2a2a'); ctx.save(); ctx.shadowColor = '#7aff7a'; ctx.shadowBlur = 6; R(ctx, -5, -13, 10, 2, '#7aff7a'); ctx.restore(); }
    ctx.save(); ctx.shadowColor = L.aura || '#ffe04a'; ctx.shadowBlur = 4;
    R(ctx, -4, -24, 2, 2, L.aura || '#ffe04a'); R(ctx, 2, -24, 2, 2, L.aura || '#ffe04a'); ctx.restore();
    R(ctx, -3, -19, 6, 1.4, D(c, -0.45));
    if (L.weapon === 'thorn') weapon(ctx, 'thorn', L, 8, -14);
    ctx.restore();
  }
  function construct(ctx, L, t) {
    const c = L.tint || L.primary, dk = D(c, -0.3), k = L.kind;
    if (k === 'tank') {
      P(ctx, [-12, -2, 12, -2, 10, 1, -10, 1], '#2a2a2a'); for (let i = -9; i <= 9; i += 4.5) C(ctx, i, -1, 1.8, '#555', 6);
      P(ctx, [-11, -9, 11, -9, 12, -3, -12, -3], c); P(ctx, [-6, -15, 6, -15, 7, -9, -7, -9], dk); R(ctx, 6, -13, 11, 2.4, '#3a3a3a'); return;
    }
    if (k === 'gyro') {
      const sp = t * 20; line(ctx, [-12 * Math.cos(sp), -26, 12 * Math.cos(sp), -26], '#ccc', 1.4);
      R(ctx, -0.5, -26, 1, 5, '#555'); P(ctx, [-8, -20, 8, -20, 6, -10, -6, -10], c); C(ctx, 2, -16, 3, '#9ad8f0', 8); line(ctx, [-6, -10, -10, -4, 10, -4, 6, -10], '#555', 1);
      C(ctx, 2, -17, 1.8, L.skin, 6); return;
    }
    if (k === 'strider') {
      line(ctx, [-4, -14, -10, -6, -8, 0], '#6a4a2a', 1.8); line(ctx, [4, -14, 10, -6, 8, 0], '#6a4a2a', 1.8);
      P(ctx, [-10, -22, 10, -22, 8, -14, -8, -14], c); line(ctx, [0, -22, 0, -38], '#6a4a2a', 1); P(ctx, [0, -38, 0, -24, 10, -26], '#f0e0c0'); return;
    }
    if (k === 'lion') {
      const r = A.drawBeast(ctx, 'lion', c, L); for (const [x, y] of [[-3, -10], [3, -11]]) C(ctx, x, y, 1.6, '#8a6a20', 6); return;
    }
    // walker / generic mech
    R(ctx, -9, -12, 4, 12, '#4a4a4a'); R(ctx, 5, -12, 4, 12, '#3a3a3a'); R(ctx, -10, -2, 6, 2, '#2a2a2a'); R(ctx, 4, -2, 6, 2, '#2a2a2a');
    P(ctx, [-12, -32, 12, -32, 10, -12, -10, -12], c); P(ctx, [0, -32, 12, -32, 10, -12, 0, -12], dk);
    R(ctx, -16, -30, 4, 12, dk); R(ctx, 12, -30, 4, 12, D(dk, -0.1)); R(ctx, 14, -22, 8, 3, '#3a3a3a');
    ctx.save(); ctx.shadowColor = L.aura || '#ff3a1a'; ctx.shadowBlur = 6; R(ctx, -6, -28, 12, 3, L.aura || '#ff3a1a'); ctx.restore();
    C(ctx, -4, -19, 2.5, '#c9a227', 6); C(ctx, 4, -21, 1.8, '#c9a227', 6);
    if ((t * 2 | 0) % 2) { ctx.save(); ctx.globalAlpha = 0.5; C(ctx, 8, -38, 3, '#aaa'); ctx.restore(); }
  }
  function machine(ctx, L, t) {
    const wood = '#8a5a2a', c = L.primary;
    if (L.weapon === 'cannon' || L.weapon === 'mortar') {
      C(ctx, -6, -3, 3.4, '#5a3a1a', 8); C(ctx, 6, -3, 3.4, '#5a3a1a', 8);
      if (L.weapon === 'cannon') P(ctx, [-8, -8, 12, -12, 12, -7, -8, -4], '#3a3a3a'); else { P(ctx, [-5, -6, 5, -6, 4, -16, -4, -16], '#4a4a4a'); C(ctx, 0, -16, 3.2, '#2a2a2a', 8); }
      R(ctx, -9, -6, 18, 3, c); if (L.weapon === 'mortar') { ctx.save(); ctx.globalAlpha = 0.5; C(ctx, 2, -22 - (t * 6 % 6), 2.5, '#ccc'); ctx.restore(); }
      return;
    }
    if (L.weapon === 'ballista') { // a wheeled bolt-thrower with bow arms and a loaded bolt
      C(ctx, -6, -3, 3, '#5a3a1a', 8); C(ctx, 6, -3, 3, '#5a3a1a', 8);
      P(ctx, [-9, -6, 9, -6, 8, -9, -8, -9], c); P(ctx, [-6, -9, 6, -9, 4, -13, -4, -13], wood);
      ctx.beginPath(); ctx.moveTo(4, -20); ctx.quadraticCurveTo(1, -13, 4, -6); ctx.strokeStyle = '#6a4a2a'; ctx.lineWidth = 1.8; ctx.stroke();
      line(ctx, [4, -20, -6, -13, 4, -6], '#eee', 0.5);
      line(ctx, [-6, -13, 14, -13], '#d0d8e0', 1.4); P(ctx, [14, -14.5, 17, -13, 14, -11.5], '#d0d8e0');
      return;
    }
    if (L.weapon === 'ram') {
      P(ctx, [-12, -4, 12, -4, 10, -14, -10, -14], wood); P(ctx, [-10, -14, 10, -14, 0, -22], c); R(ctx, 8, -11, 10, 4, '#555'); C(ctx, -6, -2, 3, '#3a2a1a', 6); C(ctx, 6, -2, 3, '#3a2a1a', 6); return;
    }
    C(ctx, -7, -3, 3.2, '#5a3a1a', 8); C(ctx, 7, -3, 3.2, '#5a3a1a', 8);
    P(ctx, [-10, -7, 10, -7, 9, -4, -9, -4], c);
    if (L.weapon === 'trebuchet') { line(ctx, [-6, -7, 0, -26, 6, -7], wood, 2); line(ctx, [-10, -14, 14, -30], wood, 1.6); P(ctx, [-12, -16, -7, -16, -7, -10, -12, -10], '#555'); }
    else { line(ctx, [-2, -7, -2, -16], wood, 2); line(ctx, [-8, -8, 8, -22], wood, 1.8); ctx.beginPath(); ctx.arc(8, -23, 2.4, 0, Math.PI); ctx.strokeStyle = wood; ctx.lineWidth = 1.2; ctx.stroke(); C(ctx, 8, -24, 1.6, L.lava ? '#ff6a1a' : '#888', 6); }
  }
  function giantBird(ctx, L, t) {
    const c = L.tint || L.primary, flap = Math.sin(t * 4) * 4;
    if (L.kind === 'moth') { P(ctx, [0, -20, -18, -34 + flap, -14, -12], c); P(ctx, [0, -20, 18, -34 + flap, 14, -12], D(c, -0.1)); P(ctx, [-2, -26, 2, -26, 3, -10, -3, -10], '#6a4a8a'); line(ctx, [-1, -26, -4, -32], '#333', 0.6); line(ctx, [1, -26, 4, -32], '#333', 0.6); return; }
    P(ctx, [-2, -20, -20, -28 + flap, -14, -16], D(c, -0.1));
    P(ctx, [-8, -18, 0, -24, 8, -20, 6, -12, -6, -12], c);
    P(ctx, [2, -20, 20, -30 + flap, 14, -16], c);
    C(ctx, 8, -24, 3.4, D(c, 0.1), 7); P(ctx, [11, -24, 16, -22, 11, -21], '#f2c230'); C(ctx, 9, -25, 0.8, '#111', 4);
    line(ctx, [-2, -12, -3, -2], '#c8a040', 1.2); line(ctx, [2, -12, 3, -2], '#c8a040', 1.2);
  }
  function boat(ctx, kind, L, t) {
    const p = L.primary, s = L.secondary, bob = Math.sin(t * 2.4) * 0.8;
    ctx.translate(0, bob);
    const hull = kind === 'ironclad' ? '#3a3a44' : '#8a5a2a';
    const len = kind === 'skiff' ? 12 : 16;
    P(ctx, [-len, -6, len, -6, len - 4, 0, -len + 4, 0], hull); P(ctx, [-len, -6, len, -6, len, -8, -len, -8], D(hull, 0.15));
    if (kind === 'skiff' || kind === 'corsair') {
      line(ctx, [0, -8, 0, -26], '#5a3a1a', 1.2); P(ctx, [1, -26, 1, -10, 12, -12], s); P(ctx, [-1, -24, -1, -10, -10, -12], p);
      if (kind === 'corsair') { line(ctx, [-9, -8, -9, -20], '#5a3a1a', 1); P(ctx, [-9, -20, -9, -10, -2, -12], D(p, 0.1)); }
    } else if (kind === 'ironclad') {
      P(ctx, [-6, -8, 6, -8, 5, -14, -5, -14], D(p, -0.2)); R(ctx, 4, -13, 10, 2, '#222'); R(ctx, -2, -20, 2, 6, '#333');
      if ((t * 2 | 0) % 2) { ctx.save(); ctx.globalAlpha = 0.4; C(ctx, -1, -23, 2.5, '#bbb'); ctx.restore(); }
    } else if (kind === 'mortar') {
      P(ctx, [-4, -8, 4, -8, 3, -16, -3, -16], '#3a3a3a'); C(ctx, 0, -16, 3, '#222', 8);
    }
    R(ctx, -len + 2, -8, 3, 2, p);
    // tiny crew head
    C(ctx, -7, -11, 2.6, L.skin, 6);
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
        if (BEASTS[L.mount]) P(ctx, [-4, seat.saddleY - 1, 4, seat.saddleY - 1, 3, seat.saddleY + 2, -3, seat.saddleY + 2], L.secondary);
        ctx.save(); ctx.translate(seat.saddleX, seat.saddleY + 9 + Math.sin(POSE.gaitPh * 2) * POSE.gaitAmp * 1.2); ctx.scale(0.85, 0.85);
        const wa = POSE.walkAmp; POSE.walkAmp = 0;
        humanoid(ctx, L, true); POSE.walkAmp = wa; ctx.restore();
      } else {
        if (L.body === 'giant') { /* giant uses humanoid scaled */ }
        humanoid(ctx, L, false);
      }
    }
    ctx.restore();
  };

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
    const sc = Math.max(0.75, Math.min(6, scale * s)), pad = Math.ceil(PADU * sc);
    const W = Math.ceil(box.W * sc) + pad * 2, H = Math.ceil(box.H * sc) + pad * 2;
    bufA = fit(bufA, W, H); bufS = fit(bufS, W, H); bufD = fit(bufD, W, H); bufL = fit(bufL, W, H); bufF = fit(bufF, W, H);
    const a = bufA._x, sh = bufS._x, dk = bufD._x, lt = bufL._x, f = bufF._x;
    for (const c of [a, sh, dk, lt, f]) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.clearRect(0, 0, W + 1, H + 1); }
    a.setTransform(sc, 0, 0, sc, pad, pad);
    draw(a, box.OX, box.OY);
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
    const T = opt.thick == null ? 3 : opt.thick;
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
