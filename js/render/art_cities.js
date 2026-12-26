/* Cities. Every town is grown from its own seed, so no two look alike: the layout of its houses,
   their sizes, storeys, roof colours and chimneys, its plaza, gardens, banners and street props.
   Its architecture comes from its faction (or skin), and its landmark grows with its level:
   a town hall, then a temple or great hall, then a cathedral, castle or pyramid, and finally a
   palace with gilded roofs and spires. A capital builds one step grander. */
(function (SL) {
  'use strict';
  const U = SL.U, A = SL.Art;
  const D = (c, a) => U.shade(c, a), MIX = (a, b, t) => U.mix(a, b, t);
  const PX = (f, l) => A.isoPX(f, l), PY = (f, l, z) => A.isoPY(f, l, z);
  const GOLD = '#f2c230', DOOR = '#3a2a1a', WIN = '#33304a', GLOW = '#ffd86a';
  const RX = 1.131, RY = 0.481; // a circle of radius r on the ground is an ellipse r*RX by r*RY on screen

  function poly(ctx, pts, col) { ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); }
  // faceted shading across a round shape: three hard bands, lit on the left like every box
  function facets(ctx, x0, x1, col) {
    const g = ctx.createLinearGradient(x0, 0, x1, 0), a = D(col, 0.14), b = col, c = D(col, -0.24);
    g.addColorStop(0, a); g.addColorStop(0.34, a); g.addColorStop(0.34, b); g.addColorStop(0.67, b); g.addColorStop(0.67, c); g.addColorStop(1, c);
    return g;
  }
  // ---- round pieces in the same corner view ----
  function cyl(ctx, f, l, z, r, h, col) {
    const x = PX(f, l), yb = PY(f, l, z), yt = PY(f, l, z + h), rx = r * RX, ry = r * RY;
    ctx.beginPath(); ctx.moveTo(x - rx, yt); ctx.lineTo(x - rx, yb); ctx.ellipse(x, yb, rx, ry, 0, Math.PI, 0, true); ctx.lineTo(x + rx, yt); ctx.closePath();
    ctx.fillStyle = facets(ctx, x - rx, x + rx, col); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x, yt, rx, ry, 0, 0, Math.PI * 2); ctx.fillStyle = D(col, 0.24); ctx.fill();
  }
  function cone(ctx, f, l, z, r, h, col) {
    const x = PX(f, l), yb = PY(f, l, z), ya = PY(f, l, z + h), rx = r * RX, ry = r * RY;
    ctx.beginPath(); ctx.moveTo(x - rx, yb); ctx.ellipse(x, yb, rx, ry, 0, Math.PI, 0, true); ctx.lineTo(x, ya); ctx.closePath();
    ctx.fillStyle = facets(ctx, x - rx, x + rx, col); ctx.fill();
  }
  function dome(ctx, f, l, z, r, col, hm) {
    const x = PX(f, l), yb = PY(f, l, z), rx = r * RX, ry = r * RY, rh = r * (hm || 1);
    ctx.beginPath(); ctx.moveTo(x - rx, yb); ctx.ellipse(x, yb, rx, rh, 0, Math.PI, Math.PI * 2, false); ctx.ellipse(x, yb, rx, ry, 0, 0, Math.PI, false); ctx.closePath();
    ctx.fillStyle = facets(ctx, x - rx, x + rx, col); ctx.fill();
    ctx.save(); ctx.globalAlpha *= 0.35; ctx.beginPath(); ctx.ellipse(x - rx * 0.35, yb - rh * 0.62, rx * 0.22, rh * 0.16, -0.5, 0, Math.PI * 2); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.restore();
  }
  function onion(ctx, f, l, z, r, col) {
    const x = PX(f, l), yb = PY(f, l, z), rx = r * RX;
    ctx.beginPath(); ctx.moveTo(x - rx * 0.8, yb);
    ctx.bezierCurveTo(x - rx * 1.45, yb - r * 0.9, x - rx * 0.25, yb - r * 1.3, x, yb - r * 2.1);
    ctx.bezierCurveTo(x + rx * 0.25, yb - r * 1.3, x + rx * 1.45, yb - r * 0.9, x + rx * 0.8, yb);
    ctx.closePath(); ctx.fillStyle = facets(ctx, x - rx * 1.2, x + rx * 1.2, col); ctx.fill();
  }
  function pole(ctx, f, l, z, h, col) { const x = PX(f, l); ctx.fillStyle = col || '#5a3a1a'; ctx.fillRect(x - 0.35, PY(f, l, z + h), 0.7, h); }
  function pennant(ctx, f, l, z, h, col, t, k) {
    pole(ctx, f, l, z, h); const x = PX(f, l), y = PY(f, l, z + h), w = Math.sin((t || 0) * 3 + (k || 0)) * 0.7;
    poly(ctx, [x, y, x + 4.6, y + 1.1 + w, x, y + 2.6], col);
  }
  function banner(ctx, f, l, z, h, col, trim, t, k) {
    pole(ctx, f, l, z, h); const x = PX(f, l), y = PY(f, l, z + h), w = Math.sin((t || 0) * 2.4 + (k || 0)) * 0.5;
    poly(ctx, [x + 0.3, y + 0.3, x + 3.6, y + 0.3 + w * 0.3, x + 3.6 + w, y + 5.6, x + 1.95, y + 4.5, x + 0.3 + w, y + 5.6], col);
    if (trim) poly(ctx, [x + 0.3, y + 0.3, x + 3.6, y + 0.3, x + 3.6, y + 1.1, x + 0.3, y + 1.1], trim);
  }
  function glowDot(ctx, x, y, r, col) { ctx.save(); ctx.shadowColor = col; ctx.shadowBlur = 5; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = col; ctx.fill(); ctx.restore(); }

  // ---- architecture families ----
  // style keys (from factions and skins) map to a family and its options, as in art_world.js
  const FAMILY = {
    longhouse: ['gable', { long: 1, wood: 1, carved: 1 }], timber: ['gable', { beams: 1 }], cabin: ['gable', { wood: 1 }], villa: ['gable', { roof: '#c8502a', white: 1, cols: 1 }], hall: ['gable', { long: 1, gold: 1, carved: 1 }],
    harbor: ['gable', { roof: '#2a5a8a', lantern: 1, light: 1 }], workshop: ['gable', { chimney: 1, gear: 1 }], forge: ['gable', { chimney: 1, stone: 1 }], keep: ['tower', { stone: 1 }],
    hut: ['cone', { thatch: 1 }], tent: ['cone', { cloth: 1 }], yurt: ['cone', { round: 1, cloth: 1 }], thatch: ['cone', { thatch: 1, round: 1 }], warcamp: ['cone', { spikes: 1, cloth: 1 }],
    mound: ['dome', { grass: 1 }], dome: ['dome', { white: 1, cols: 1 }], mudbrick: ['dome', { mud: 1 }], igloo: ['dome', { ice: 1 }], caravanserai: ['dome', { white: 1, arch: 1, onion: 1 }],
    shell: ['dome', { shell: 1 }], pagoda: ['pagoda', {}], shrine: ['pagoda', { red: 1 }], temple: ['pyramid', { gold: 1 }], pyramid: ['pyramid', { sand: 1 }], terrace: ['pyramid', { green: 1 }],
    aerie: ['tower', { rock: 1, nest: 1 }], castle: ['tower', { stone: 1, flag: 1 }], citadel: ['tower', { white: 1, gold: 1 }], gothic: ['tower', { dark: 1, spike: 1 }],
    hellspire: ['tower', { red: 1, spike: 1, lava: 1 }], icefort: ['tower', { ice: 1 }], mountainhall: ['block', { stone: 1, door: 1 }], stilt: ['stilt', {}], treehouse: ['stilt', { tree: 1 }],
    adobe: ['block', { mud: 1 }], stone: ['block', { stone: 1 }], factory: ['block', { dark: 1, chimney: 1 }], colossal: ['block', { stone: 1, big: 1 }], stones: ['menhir', {}],
    monolith: ['menhir', { void: 1 }], crypt: ['menhir', { tomb: 1 }], crystal: ['crystal', {}], obsidian: ['crystal', { obsidian: 1 }], grove: ['organic', { grove: 1 }],
    flower: ['organic', { flower: 1 }], burrow: ['organic', { burrow: 1 }], web: ['organic', { web: 1 }], trench: ['organic', { trench: 1 }], warren: ['organic', { warren: 1 }],
    // styles that skins bring
    neon: ['block', { neon: 1, dark: 1 }], bone: ['menhir', { bone: 1 }], candy: ['gable', { candy: 1 }], clockwork: ['gable', { chimney: 1, gear: 1, brass: 1 }], coral: ['organic', { trench: 1, coral: 1 }],
    lantern: ['pagoda', { lanterns: 1 }], sandcastle: ['tower', { sand: 1 }], mushroom: ['organic', { flower: 1, shroom: 1 }], ziggurat: ['pyramid', { dark: 1 }], marble: ['dome', { white: 1, cols: 1, gold: 1 }],
    scrap: ['block', { scrap: 1, chimney: 1 }], ice: ['tower', { ice: 1 }], lava: ['crystal', { obsidian: 1 }], spirit: ['pagoda', { ghost: 1 }], hive: ['organic', { warren: 1, hive: 1 }],
  };
  A.CITY_FAMILY = FAMILY;
  function palette(o, opt, fam) {
    const p = o.primary || '#a0a0a0', sc = o.secondary || '#e0e0e0';
    const wall = opt.candy ? '#ffd6e6' : opt.neon ? '#24243a' : opt.scrap ? '#7a6a5a' : opt.brass ? '#c8a070' : opt.bone ? '#e8e0c8' : opt.sand ? '#e8c88a' : opt.stone ? '#b4b2b0' : opt.mud ? '#cf9e6c' : opt.white ? '#f4efe4' : opt.dark ? '#4a4a54'
      : opt.ice ? '#dff3ff' : opt.wood ? '#a87440' : opt.rock ? '#a89484' : opt.red ? '#7a2420' : opt.ghost ? '#cfe4ec' : '#efe2c4';
    const roof = opt.roof || (opt.candy ? '#ff7ab0' : opt.red ? '#c0302a' : opt.thatch ? '#c8a050' : opt.gold ? MIX(p, '#e0b030', 0.5) : p);
    const stone = opt.obsidian ? '#3a2a2e' : opt.void ? '#3a3050' : opt.dark || opt.neon ? '#5a5a66' : opt.ice ? '#cfeaff' : opt.bone ? '#d8d0b8' : opt.tomb ? '#8a8a92' : opt.trench ? '#2a4a5a' : opt.coral ? '#e8b0a0' : opt.sand || opt.mud ? '#d8b47a' : opt.red ? '#5a2020' : opt.grass || opt.burrow ? '#a89878' : opt.shell ? '#f0d8c8' : '#bdb8ae';
    const crystal = fam => fam === 'crystal' && !opt.obsidian ? '#c8d8e8' : null;
    return { p, sc, wall, roof, stone: crystal(fam) || stone, trim: opt.gold || opt.brass ? GOLD : D(wall, -0.25), glass: opt.neon ? '#3cf2ff' : WIN };
  }

  // ---- one dwelling of the family, varied by the town's dice ----
  function house(ctx, fam, opt, pal, r, lvl, t) {
    const w = 6 + r() * 3.5, d = 5.5 + r() * 2.5, h = (4.2 + r() * 2) * (lvl >= 5 ? 1.15 : 1);
    const store = lvl >= 3 && r() < 0.18 + lvl * 0.05 ? (lvl >= 6 && r() < 0.35 ? 3 : 2) : 1;
    const roofC = r() < 0.35 ? MIX(pal.roof, pal.sc, 0.25 + r() * 0.3) : r() < 0.3 ? D(pal.roof, -0.15) : pal.roof;
    const wallC = r() < 0.4 ? D(pal.wall, (r() - 0.5) * 0.14) : pal.wall;
    const chim = r() < 0.32, flowers = r() < 0.25, awn = r() < 0.2;
    A.isoAt(ctx, 0, 0, 1, (B, Pyr, Gab, OS, OF) => {
      let z = 0;
      const floor = (hh) => { B(0, 0, z, w, d, hh, wallC); OS(d / 2 + 0.02, -w / 2 + 1, -w / 2 + 2.2, z + hh * 0.45, z + hh * 0.8, pal.glass); OF(w / 2 + 0.02, -0.8, 0.8, z + hh * 0.45, z + hh * 0.8, pal.glass); if (opt.beams) OS(d / 2 + 0.03, -w / 2, w / 2, z + hh - 0.6, z + hh, '#5a3a2a'); z += hh; };
      const door = () => { OS(d / 2 + 0.03, 0.2, 1.6, 0, 2.8, DOOR); if (flowers) OS(d / 2 + 0.04, -w / 2 + 0.8, -w / 2 + 2.4, 1.3, 1.8, '#e8507a'); if (awn) OS(d / 2 + 0.05, -0.4, 2.2, 2.8, 3.3, pal.sc); };
      switch (fam) {
        case 'gable': case 'stilt': {
          if (fam === 'stilt') { for (const [a, b] of [[-w / 2 + 0.6, -d / 2 + 0.6], [w / 2 - 0.6, -d / 2 + 0.6], [-w / 2 + 0.6, d / 2 - 0.6], [w / 2 - 0.6, d / 2 - 0.6]]) B(a, b, 0, 0.8, 0.8, 3.6, '#6a4a2a'); B(0, 0, 3.6, w + 1.4, d + 1.4, 0.6, '#8a6a3a'); z = 4.2; }
          for (let i = 0; i < store; i++) { floor(i ? h * 0.8 : h); if (i < store - 1) B(0, 0, z - 0.4, w + 0.5, d + 0.5, 0.4, D(wallC, -0.2)); }
          if (fam !== 'stilt') door(); else OS(d / 2 + 0.03, 0.2, 1.6, 4.2, 6.6, DOOR);
          Gab(0, 0, z, w, d, 3 + r() * 2, opt.thatch || fam === 'stilt' ? '#c8a050' : roofC, wallC);
          if (opt.carved) { B(w / 2 + 0.9, 0, z + 2.4, 1.2, 0.6, 1.4, '#7a4a22'); B(-w / 2 - 0.9, 0, z + 2.4, 1.2, 0.6, 1.4, '#7a4a22'); }
          if (chim || opt.chimney) B(-w / 4, -d / 4, z + 1.2, 1.4, 1.4, 3.4, opt.brass ? '#8a5a2a' : '#6a6060');
          break;
        }
        case 'cone': {
          const rr = 3.6 + r() * 1.6, c = opt.cloth ? (r() < 0.5 ? pal.sc : '#f0e6d0') : opt.thatch ? '#c8a050' : '#b08850';
          if (opt.round) { cyl(ctx, 0, 0, 0, rr, 2.6, c); cone(ctx, 0, 0, 2.6, rr * 1.08, 5 + r() * 2, c); }
          else cone(ctx, 0, 0, 0, rr, 8 + r() * 3, c);
          OS(rr * 0.75, -0.9, 0.9, 0, 2.6, DOOR);
          if (opt.cloth) { const x = PX(0, 0), y = PY(0, 0, opt.round ? 2.9 : 3); ctx.fillStyle = pal.p; ctx.fillRect(x - rr * 0.9, y - 0.6, rr * 1.8, 1.1); }
          if (opt.spikes) for (const s of [-1, 1]) B(0, s * 1.1, opt.round ? 7 : 9, 0.4, 0.4, 3, '#e8e0c8');
          break;
        }
        case 'dome': {
          const c = opt.grass ? '#5aa04a' : opt.ice ? '#e8f6ff' : opt.shell ? '#f0c8b8' : wallC;
          if (opt.grass || opt.ice) { dome(ctx, 0, 0, 0, 4 + r() * 1.4, c, 0.9); OS(4.2, -0.8, 0.8, 0, 2.4, DOOR); }
          else {
            for (let i = 0; i < store; i++) floor(i ? h * 0.8 : h);
            door(); B(0, 0, z, w + 0.4, d + 0.4, 0.5, D(c, -0.12));
            if (r() < 0.6) dome(ctx, -0.5, 0, z + 0.5, Math.min(w, d) * 0.36, opt.mud ? D(c, 0.05) : MIX(pal.roof, '#ffffff', 0.35), 1);
            else B(0, 0, z + 0.5, w * 0.5, d * 0.5, 1.6, D(c, 0.06));
          }
          break;
        }
        case 'pagoda': {
          for (let i = 0; i < store; i++) floor(i ? h * 0.75 : h);
          door();
          B(0, 0, z, w + 2.2, d + 2.2, 0.6, opt.red ? '#c0302a' : roofC); Pyr(0, 0, z + 0.6, w + 1.4, d + 1.4, 2.6, opt.red ? '#c0302a' : roofC);
          if (opt.lanterns || r() < 0.3) glowDot(ctx, PX(w / 2 + 1, d / 2 + 1), PY(w / 2 + 1, d / 2 + 1, z - 0.6), 0.9, '#ff5a3a');
          break;
        }
        case 'pyramid': case 'block': {
          const c = opt.green ? '#a8b878' : opt.sand ? '#e0c890' : wallC;
          const n = fam === 'block' ? store + (r() < 0.4 ? 1 : 0) : store;
          for (let i = 0; i < n; i++) { const k = 1 - i * 0.22; B(0, 0, z, w * k, d * k, h * 0.85, i % 2 ? D(c, -0.05) : c); OS(d * k / 2 + 0.02, -w * k / 2 + 0.8, -w * k / 2 + 2, z + 1.4, z + 3, pal.glass); z += h * 0.85; }
          door();
          if (opt.neon) { ctx.save(); ctx.shadowColor = pal.p; ctx.shadowBlur = 4; OS(d / 2 + 0.05, -w / 2, w / 2, 1, 1.5, pal.p); ctx.restore(); }
          if (opt.chimney || chim) { B(-w / 4, -d / 4, z, 1.3, 1.3, 3.5, opt.scrap ? '#5a4a3a' : '#3a3a3a'); }
          else if (fam === 'block' && r() < 0.5) for (const [a, b] of [[-w / 2 + 0.6, -d / 2 + 0.6], [w / 2 - 0.6, d / 2 - 0.6], [w / 2 - 0.6, -d / 2 + 0.6]]) B(a, b, z, 0.9, 0.9, 0.9, c);
          if (fam === 'pyramid') { B(0, 0, z, w * 0.4, d * 0.4, 1.4, pal.p); }
          break;
        }
        case 'tower': {
          if (r() < 0.45) { // a round house tower
            const rr = 3 + r(); cyl(ctx, 0, 0, 0, rr, h * store * 0.9 + 2, wallC); OS(rr * 0.95, -0.7, 0.7, 0, 2.6, DOOR);
            const top = h * store * 0.9 + 2; if (opt.ice) cone(ctx, 0, 0, top, rr * 1.1, 4, '#bfe6ff'); else if (opt.spike || opt.dark) cone(ctx, 0, 0, top, rr * 1.15, 6, '#2a2a3a'); else cone(ctx, 0, 0, top, rr * 1.15, 4.5, roofC);
          } else {
            for (let i = 0; i < store; i++) floor(i ? h * 0.8 : h);
            door();
            if (opt.spike || opt.dark || opt.red) Pyr(0, 0, z, w + 0.6, d + 0.6, 5, opt.red ? '#2a0a0a' : '#2a2a3a');
            else if (r() < 0.5) Gab(0, 0, z, w, d, 3.4, roofC, wallC);
            else for (const [a, b] of [[-w / 2 + 0.6, -d / 2 + 0.6], [w / 2 - 0.6, -d / 2 + 0.6], [-w / 2 + 0.6, d / 2 - 0.6], [w / 2 - 0.6, d / 2 - 0.6], [0, d / 2 - 0.6], [w / 2 - 0.6, 0]]) B(a, b, z, 1.1, 1.1, 1.2, wallC);
          }
          break;
        }
        case 'menhir': {
          const rr = 3.2 + r() * 1.2;
          cyl(ctx, 0, 0, 0, rr, 2.6, opt.bone ? '#e8e0c8' : opt.void ? '#2a2040' : '#9a9a9a'); cone(ctx, 0, 0, 2.6, rr * 1.15, 4.5 + r() * 1.5, opt.void ? '#3a2060' : opt.tomb ? '#6a6a72' : '#c8a050');
          OS(rr, -0.8, 0.8, 0, 2.2, DOOR);
          if (r() < 0.5) B(-rr - 1.5, rr * 0.5, 0, 1.2, 1.2, 5 + r() * 2, opt.void ? '#1a1030' : '#8a929a');
          if (opt.void) glowDot(ctx, PX(0, 0), PY(0, 0, 8.5), 0.8, '#d040ff');
          break;
        }
        case 'crystal': {
          const cs = opt.obsidian ? ['#2a1a2a', '#1a1a1a'] : [pal.sc, pal.p];
          B(0, 0, 0, w * 0.8, d * 0.8, 2.6, opt.obsidian ? '#3a2a2a' : '#d8d8e8'); OS(d * 0.4 + 0.02, -0.7, 0.7, 0, 2.2, DOOR);
          Pyr(-1, -0.8, 2.6, 2.6, 2.6, 6 + r() * 4, cs[0]); Pyr(1, 0.8, 2.6, 2.2, 2.2, 4 + r() * 3, cs[1]);
          if (opt.obsidian) glowDot(ctx, PX(0, 0), PY(0, 0, 4), 0.7, '#ff6a1a');
          break;
        }
        case 'organic': default: {
          if (opt.grove) { B(0, 0, 0, 1.6, 1.6, 6, '#6a4a2a'); cyl(ctx, 0, 0, 5, 2.6, 2.8, '#c8a878'); cone(ctx, 0, 0, 7.8, 3.2, 3, pal.p); B(0, 0, 9, 7, 7, 3, '#4a8a3a'); OS(2.6, -0.6, 0.6, 5, 7, DOOR); }
          else if (opt.flower || opt.shroom) { B(0, 0, 0, 2.2, 2.2, 5 + r() * 2, opt.shroom ? '#f0e8d8' : '#3a9a3a'); dome(ctx, 0, 0, 5 + r() * 2, 3.6 + r(), opt.shroom ? (r() < 0.5 ? '#e83a3a' : pal.p) : pal.sc, 0.55); OS(1.12, -0.5, 0.5, 0, 1.8, DOOR); }
          else if (opt.burrow) { dome(ctx, 0, 0, 0, 4.4 + r(), '#6aa848', 0.55); const x = PX(1.2, 3.8), y = PY(1.2, 3.8, 0); ctx.beginPath(); ctx.arc(x, y - 1.2, 1.3, Math.PI, 0); ctx.fillStyle = r() < 0.5 ? pal.p : '#f2c230'; ctx.fill(); if (chim) B(-2, -2, 2, 0.9, 0.9, 2.4, '#8a6a5a'); }
          else if (opt.web) { ctx.save(); ctx.globalAlpha *= 0.9; dome(ctx, 0, 0, 0, 3.8, '#e8e8f0', 1.5); ctx.restore(); for (let i = -1; i <= 1; i++) { ctx.strokeStyle = '#bbb'; ctx.lineWidth = 0.3; ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(i * 3, 0); ctx.stroke(); } }
          else if (opt.trench || opt.coral) { for (const [a, hh] of [[-1.5, 6], [1.2, 8], [0, 4.5]]) { cyl(ctx, a, -a * 0.5, 0, 0.9, hh, opt.coral ? '#ff7a6a' : '#1a3a4a'); glowDot(ctx, PX(a, -a * 0.5), PY(a, -a * 0.5, hh + 0.6), 0.8, opt.coral ? '#ffd0a0' : '#3affc0'); } }
          else if (opt.hive) { for (let i = 0; i < 3; i++) cyl(ctx, 0, 0, i * 2.2, 3.6 - i * 0.8, 2.2, i % 2 ? '#e0a020' : '#f0c040'); OS(3.6, -0.6, 0.6, 0, 1.6, '#3a2a0a'); }
          else { dome(ctx, 0, 0, 0, 4 + r(), '#8a7a5a', 0.6); const x = PX(1, 4), y = PY(1, 4, 0); ctx.beginPath(); ctx.arc(x, y - 1, 1.2, Math.PI, 0); ctx.fillStyle = '#1a1a1a'; ctx.fill(); }
        }
      }
    });
  }

  // ---- the landmark: grows from town hall (tier 0) to palace (tier 4) ----
  function landmark(ctx, fam, opt, pal, tier, r, t) {
    const g = tier >= 4, gold = g || opt.gold ? GOLD : null, roofT = g ? MIX(pal.roof, GOLD, 0.55) : pal.roof;
    const st = pal.stone, wl = pal.wall;
    A.isoAt(ctx, 0, 0, 1, (B, Pyr, Gab, OS, OF) => {
      const stair = (f, l, w, n) => { for (let i = 0; i < n; i++) B(f + i * 0.9, l, 0, 1.4, w, (n - i) * 0.6, D(st, 0.06 - i * 0.02)); };
      switch (fam) {
        case 'gable': {
          if (tier === 0) { B(0, 0, 0, 11, 8, 6, wl); OS(4.02, -1.4, 1.4, 0, 3.6, DOOR); OF(5.52, -1, 1, 2.6, 4.4, WIN); Gab(0, 0, 6, 11, 8, 5, pal.roof, wl); if (opt.carved) for (const s of [-1, 1]) B(s * 6.6, 0, 9.6, 1.6, 0.8, 1.8, '#7a4a22'); break; }
          // a great hall, a guildhall with a bell tower, a cathedral, a palace
          const L = 12 + tier * 3, W = 8 + tier, H = 6 + tier * 1.6;
          B(0, 0, 0, L, W, H, wl); for (let i = -L / 2 + 2; i < L / 2 - 1; i += 2.6) OS(W / 2 + 0.02, i, i + 1.2, H * 0.4, H * 0.75, pal.glass);
          OS(W / 2 + 0.03, -1.6, 1.6, 0, 4.4, DOOR); if (opt.beams) for (let i = -L / 2; i <= L / 2; i += 3) OS(W / 2 + 0.04, i, i + 0.4, 0, H, '#5a3a2a');
          Gab(0, 0, H, L, W, 4.5 + tier, roofT, wl);
          if (gold || opt.carved) OS(W / 2 + 0.05, -L / 2, L / 2, H - 0.7, H, gold || '#7a4a22');
          if (tier >= 2) { // the bell tower, or twin west towers for a cathedral
            const tw = tier >= 3 ? [[L / 2 - 1.6, -W / 2 + 1.6], [L / 2 - 1.6, W / 2 - 1.6]] : [[L / 2 - 2, -W / 2 + 1.8]];
            for (const [a, b] of tw) { B(a, b, 0, 4, 4, H + 7 + tier, wl); OF(a + 2.02, b - 0.6, b + 0.6, H + 3, H + 5.4, WIN); Pyr(a, b, H + 7 + tier, 4.8, 4.8, 6 + tier * 1.5, g ? GOLD : D(pal.roof, -0.1)); }
          }
          if (tier >= 3) { const x = PX(L / 2 + 0.05, 0), y = PY(L / 2, 0, H + 2.2); ctx.beginPath(); ctx.arc(x, y, 1.6, 0, Math.PI * 2); ctx.fillStyle = g ? GOLD : pal.sc; ctx.fill(); }
          if (g) { cyl(ctx, -1, 0, H + 3.5, 2.6, 3, wl); dome(ctx, -1, 0, H + 6.5, 2.8, GOLD, 1.2); }
          if (opt.light) { cyl(ctx, -L / 2 - 2, W / 2, 0, 1.8, H + 8, '#f0f0f0'); glowDot(ctx, PX(-L / 2 - 2, W / 2), PY(-L / 2 - 2, W / 2, H + 9), 1.2, GLOW); }
          if (opt.chimney) for (let i = 0; i < 1 + (tier >> 1); i++) B(-L / 2 + 2 + i * 3, -W / 4, H + 2, 1.6, 1.6, 5 + tier, '#5a5a5a');
          break;
        }
        case 'cone': {
          const c = opt.cloth ? pal.sc : opt.thatch ? '#c8a050' : '#b08850', R = 5 + tier * 1.4;
          if (opt.round || tier >= 2) { cyl(ctx, 0, 0, 0, R, 3 + tier, c); cone(ctx, 0, 0, 3 + tier, R * 1.08, 7 + tier * 2.2, c); }
          else cone(ctx, 0, 0, 0, R, 12 + tier * 2, c);
          OS(R * 0.9, -1.2, 1.2, 0, 3.4, DOOR);
          if (opt.cloth) { const x = PX(0, 0), y = PY(0, 0, 3.4 + tier); ctx.fillStyle = pal.p; ctx.fillRect(x - R * 1.05, y - 0.8, R * 2.1, 1.5); }
          if (tier >= 1) for (const [a, b] of [[R + 1.5, -R * 0.4], [R * 0.2, R + 1.6]].slice(0, tier >= 3 ? 2 : 1)) { // carved totems
            for (let i = 0; i < 3 + (tier >> 1); i++) B(a, b, i * 2.4, 2, 2, 2.4, i % 2 ? pal.p : pal.sc); OF(a + 1.02, b - 0.6, b + 0.6, 1.2, 1.8, '#111');
            B(a, b, (3 + (tier >> 1)) * 2.4, 4.6, 1, 0.8, pal.sc);
          }
          if (tier >= 3) { cone(ctx, 0, 0, 10 + tier * 3.2, 1.8, 3, GOLD); for (const s of [-1, 1]) pennant(ctx, s * 2, -s * 2, 9 + tier * 2.5, 6, pal.p, t, s); }
          if (opt.spikes) for (const s of [-1, 0, 1]) B(-R * 0.4, s * 1.4, 10 + tier * 2, 0.5, 0.5, 4, '#e8e0c8');
          break;
        }
        case 'dome': {
          const c = opt.grass ? '#5aa04a' : opt.ice ? '#e8f6ff' : opt.shell ? '#f0c8b8' : wl, R = 4.5 + tier * 1.2;
          if (opt.grass || opt.ice) { dome(ctx, 0, 0, 0, R + 1.5, c, 0.95); OS(R + 1.4, -1, 1, 0, 3, DOOR); if (tier >= 2) dome(ctx, R + 2, -2, 0, R * 0.55, c, 0.9); if (tier >= 3) { cyl(ctx, -2, -2, R * 0.9, 1.4, 4 + tier, c); cone(ctx, -2, -2, R * 0.9 + 4 + tier, 1.7, 3, opt.ice ? '#9ad0f0' : pal.p); } break; }
          const H = 4 + tier * 1.5;
          B(0, 0, 0, R * 2 + 2, R * 2 + 2, H, c); OS(R + 1.02, -1.4, 1.4, 0, 3.6, DOOR);
          for (const k of [-1, 1]) OS(R + 1.02, k * R * 0.6 - 0.5, k * R * 0.6 + 0.5, H * 0.45, H * 0.8, pal.glass);
          if (opt.cols || tier >= 2) for (let i = -R; i <= R; i += 2.2) B(R + 2, i, 0, 0.9, 0.9, H, '#f4f0e8');
          cyl(ctx, 0, 0, H, R * 0.86, 1.6 + tier * 0.5, c);
          (opt.onion ? onion : dome)(ctx, 0, 0, H + 1.6 + tier * 0.5, R * 0.86, g ? GOLD : opt.mud ? D(c, 0.06) : MIX(pal.roof, '#ffffff', 0.2), 1);
          if (tier >= 1) { // minarets
            const ms = tier >= 3 ? [[-R - 0.5, -R - 0.5], [R + 0.5, -R - 0.5], [-R - 0.5, R + 0.5]] : [[-R - 0.5, -R - 0.5]];
            for (const [a, b] of ms) { cyl(ctx, a, b, 0, 1.1, H + 8 + tier * 2, c); cone(ctx, a, b, H + 8 + tier * 2, 1.4, 3.5, g ? GOLD : pal.p); }
          }
          break;
        }
        case 'pagoda': {
          const tiers = 2 + tier, rc = opt.red ? '#c0302a' : roofT, w0 = 7 + tier;
          if (tier >= 3) { // a palace hall in front of the tower
            B(4, 3, 0, 12, 7, 4.5, wl); OS(6.52, 2, 6, 0, 3.4, DOOR); B(4, 3, 4.5, 14, 9, 0.6, rc); Pyr(4, 3, 5.1, 12.6, 7.6, 3.2, rc); for (let i = -1; i <= 9; i += 2.5) B(9.6, i - 1, 0, 0.8, 0.8, 4.5, '#c0302a');
          }
          B(-2, -1.5, 0, w0, w0, 3.5, wl); OS(-1.5 + w0 / 2 + 0.02, -2.9, -0.1, 0, 3, DOOR);
          for (let i = 0; i < tiers; i++) {
            const z = 3.5 + i * 3.8, w = w0 + 3 - i * (w0 * 0.12);
            B(-2, -1.5, z, w, w, 0.7, rc); Pyr(-2, -1.5, z + 0.7, w * 0.86, w * 0.86, 1.4, rc);
            if (i < tiers - 1) B(-2, -1.5, z + 1.4, w * 0.62, w * 0.62, 2.4, wl);
            if (opt.lanterns || tier >= 2) glowDot(ctx, PX(-2 + w / 2, -1.5 + w / 2), PY(-2 + w / 2, -1.5 + w / 2, z - 0.3), 0.8, '#ff5a3a');
          }
          B(-2, -1.5, 3.5 + tiers * 3.8, 0.8, 0.8, 4 + tier, GOLD);
          if (tier >= 1) { // a torii gate
            const gx = 9, gl = -6; B(gx, gl - 3, 0, 0.9, 0.9, 7, '#c0302a'); B(gx, gl + 3, 0, 0.9, 0.9, 7, '#c0302a'); B(gx, gl, 5.4, 0.8, 8, 0.8, '#c0302a'); B(gx, gl, 7, 1.3, 9.6, 0.9, '#2a2a2a');
          }
          break;
        }
        case 'pyramid': {
          const c = opt.green ? '#8aa060' : opt.dark ? '#5a5060' : opt.sand ? '#e0c890' : opt.gold ? '#e0c060' : '#d8c08a', n = 3 + tier, w0 = 12 + tier * 2.5;
          for (let i = 0; i < n; i++) B(0, 0, i * 2.8, w0 - i * (w0 / (n + 1.2)), w0 - i * (w0 / (n + 1.2)), 2.8, i % 2 ? D(c, -0.07) : c);
          for (let i = 0; i < n; i++) B(w0 / 2 - i * (w0 / (n + 1.2)) / 2 + 0.6, 0, i * 2.8, 1.4, 2.6, 2.8, D(c, 0.1)); // the stair
          const top = n * 2.8, tw = w0 - n * (w0 / (n + 1.2));
          B(0, 0, top, Math.max(2.6, tw * 0.8), Math.max(2.6, tw * 0.8), 3, pal.p); OS(Math.max(1.3, tw * 0.4) + 0.02, -0.6, 0.6, top, top + 2, DOOR);
          Pyr(0, 0, top + 3, Math.max(3, tw), Math.max(3, tw), 2.2 + (g ? 2 : 0), g ? GOLD : pal.sc);
          if (g) glowDot(ctx, PX(0, 0), PY(0, 0, top + 6), 1.2, '#fff4b0');
          if (tier >= 2) for (const [a, b] of [[w0 / 2 + 2, -w0 / 2], [-w0 / 2, w0 / 2 + 2]]) { B(a, b, 0, 2.2, 2.2, 1.4, D(c, -0.1)); B(a, b, 1.4, 1.5, 1.5, 9 + tier * 2, opt.dark ? '#3a3040' : '#e8dcc0'); Pyr(a, b, 10.4 + tier * 2, 1.5, 1.5, 2, GOLD); }
          break;
        }
        case 'tower': {
          const c = opt.dark ? '#3a3a44' : opt.red ? '#6a1a1a' : opt.ice ? '#c8ecff' : opt.rock ? '#a09080' : opt.white ? '#f4f0e8' : opt.sand ? '#e0c088' : '#a8a8b0';
          const crown = (a, b, w, z) => { if (opt.spike || opt.dark || opt.red) Pyr(a, b, z, w + 0.6, w + 0.6, w * 1.6, opt.red ? '#2a0a0a' : '#2a2a3a'); else if (opt.ice) Pyr(a, b, z, w, w, w * 1.4, '#9ad8ff'); else if (g || opt.gold) Pyr(a, b, z, w + 0.4, w + 0.4, w * 1.5, GOLD); else for (const [p, q] of [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, 1], [1, 0]]) B(a + p * (w / 2 - 0.6), b + q * (w / 2 - 0.6), z, 1.2, 1.2, 1.4, c); };
          if (tier >= 1) { // curtain walls with corner towers behind the keep
            const R = 6 + tier;
            B(-R / 2, -R / 2 + 1, 0, R + 2, 1.6, 5 + tier * 0.5, D(c, -0.06)); B(-R / 2 + 1, -R / 2, 0, 1.6, R + 2, 5 + tier * 0.5, D(c, -0.06));
            for (const [a, b] of [[-R, -R], [-R, 2], [2, -R]].slice(0, tier >= 2 ? 3 : 1)) { B(a, b, 0, 4, 4, 9 + tier * 2, c); crown(a, b, 4, 9 + tier * 2); }
          }
          const H = 14 + tier * 4.5, W = 7 + tier * 0.8;
          B(0, 0, 0, W, W, H, c); OS(W / 2 + 0.02, -1.4, 1.4, 0, 4, '#2a2a2a');
          for (let z = 7; z < H - 3; z += 5) { OS(W / 2 + 0.02, -0.6, 0.6, z, z + 2, opt.lava ? '#ff8a1a' : WIN); OF(W / 2 + 0.02, -0.6, 0.6, z - 1, z + 1, opt.lava ? '#ff8a1a' : WIN); }
          crown(0, 0, W, H);
          if (tier >= 3) { B(0, 0, H, W * 0.5, W * 0.5, 6, c); crown(0, 0, W * 0.5, H + 6); }
          if (opt.flag || tier >= 2) banner(ctx, W / 2 - 0.5, W / 2 - 0.5, H + (tier >= 3 ? 6 : 0) + 1, 8, pal.p, pal.sc, t, 1);
          if (opt.nest) B(0, 0, H, W - 1, W - 1, 1.6, '#8a6a3a');
          if (opt.lava) glowDot(ctx, PX(W / 2, 0), PY(W / 2, 0, H * 0.5), 1, '#ff6a1a');
          break;
        }
        case 'stilt': {
          if (opt.tree) { // a great tree whose crown grows with the city
            const H = 10 + tier * 3.5; B(0, 0, 0, 3.4 + tier * 0.4, 3.4 + tier * 0.4, H, '#7a5230');
            for (let i = 0; i <= Math.min(3, tier); i++) { const z = H - 3 + i * 3.6, w = 14 + tier * 2 - i * 3.5; B(0, 0, z, w, w, 3.6, i % 2 ? '#5a9a44' : '#4a8a3a'); if (i < tier) { B(w / 2 - 2.5, w / 2 - 2.5, z + 3.6, 5, 5, 3, '#c8a878'); Pyr(w / 2 - 2.5, w / 2 - 2.5, z + 6.6, 6, 6, 3, pal.p); } }
            B(4, 4, H - 4, 9, 1, 0.5, '#8a6a3a'); if (g) glowDot(ctx, PX(0, 0), PY(0, 0, H + tier * 3.6 + 2), 1.2, GLOW);
            break;
          }
          const H = 5 + tier;
          for (const [a, b] of [[-5, -4], [5, -4], [-5, 4], [5, 4], [0, -4], [0, 4]]) B(a, b, 0, 1, 1, H, '#6a4a2a');
          B(0, 0, H, 13 + tier, 10, 0.8, '#8a6a3a'); B(0, 0, H + 0.8, 10 + tier, 7, 5 + tier, '#c8a878'); OS(3.52 + 0.02, -1, 1, H + 0.8, H + 4, DOOR);
          Gab(0, 0, H + 5.8 + tier, 10 + tier, 7, 5 + tier, '#c8a050', '#c8a878');
          if (tier >= 2) { B(-8 - tier, 2, 0, 1, 1, H + 6, '#6a4a2a'); B(-8 - tier, 2, H + 6, 5, 5, 0.6, '#8a6a3a'); Pyr(-8 - tier, 2, H + 6.6, 5, 5, 4, pal.p); }
          if (tier >= 3) for (const s of [-1, 1]) pennant(ctx, s * 4, 0, H + 11 + tier * 2, 5, pal.p, t, s);
          break;
        }
        case 'block': {
          const c = wl, n = 2 + tier, w0 = 11 + tier * 2;
          for (let i = 0; i < n; i++) { const w = w0 - i * (w0 / (n + 1.5)); B(-i * 0.8, -i * 0.6, i * 4.2, w, w, 4.2, i % 2 ? D(c, -0.06) : c); for (let k = -w / 2 + 1.5; k < w / 2 - 1; k += 2.6) OS(-i * 0.6 + w / 2 + 0.02, k, k + 1, i * 4.2 + 1.4, i * 4.2 + 3, opt.neon ? pal.p : pal.glass); }
          OS(w0 / 2 + 0.03, -1.8, 1.8, 0, 4.4, DOOR); if (opt.door) { OS(w0 / 2 + 0.04, -2.4, 2.4, 4.2, 5, D(c, -0.25)); }
          if (opt.chimney) for (let i = 0; i < 1 + tier; i++) cyl(ctx, -w0 / 2 + 2 + i * 2.6, -w0 / 2 + 2, n * 4.2 - 2, 0.9, 6 + tier, opt.scrap ? '#5a4a3a' : '#3a3a3a');
          if (tier >= 2 && !opt.chimney) for (const s of [-1, 1]) { B(w0 / 2 + 1.5, s * (w0 / 2 - 1), 0, 1.6, 1.6, 2, D(c, -0.1)); B(w0 / 2 + 1.5, s * (w0 / 2 - 1), 2, 1.2, 1.2, 5 + tier, pal.trim); }
          if (opt.neon) { ctx.save(); ctx.shadowColor = pal.p; ctx.shadowBlur = 6; OS(w0 / 2 + 0.05, -w0 / 2, w0 / 2, 4, 4.5, pal.p); ctx.restore(); }
          if (g) { B(-n * 0.8, -n * 0.6, n * 4.2, 3, 3, 2, GOLD); Pyr(-n * 0.8, -n * 0.6, n * 4.2 + 2, 3, 3, 3, GOLD); }
          break;
        }
        case 'menhir': {
          const c = opt.void ? '#1a1030' : opt.bone ? '#e8e0c8' : opt.tomb ? '#9a9a9a' : '#8a929a', n = 4 + tier * 2, R = 5 + tier * 1.4;
          const ring = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; ring.push([Math.cos(a) * R, Math.sin(a) * R, i]); }
          ring.sort((p, q) => (p[0] + p[1]) - (q[0] + q[1]));
          let drewMid = false;
          const mid = () => { if (tier >= 2) { B(0, 0, 0, 3.6, 2.4, 1.8, D(c, 0.1)); } if (opt.tomb && tier >= 1) { B(0, 0, 0, 6, 6, 5 + tier, '#a8a8a8'); OS(3.02, -1, 1, 0, 3, DOOR); Pyr(0, 0, 5 + tier, 6.6, 6.6, 3 + tier, MIX('#6a6a72', pal.p, 0.45)); } if (tier >= 3 || opt.void) { B(0, 0, 0, 2, 2, 10 + tier * 3, c); Pyr(0, 0, 10 + tier * 3, 2, 2, 2, c); glowDot(ctx, PX(0, 0), PY(0, 0, 13 + tier * 3), 1.4, opt.void ? '#d040ff' : g ? GOLD : '#80ffd0'); } };
          for (const [a, b] of ring) { if (!drewMid && a + b > 0) { mid(); drewMid = true; } B(a, b, 0, 1.6, 1.6, 4.5 + ((a * 7 + b * 3) % 2 + 2) + tier * 0.8, c); }
          if (!drewMid) mid();
          if (tier === 0) B(0, -1.6, 5.5, 1.8, 5, 1, c);
          break;
        }
        case 'crystal': {
          const cs = opt.obsidian ? ['#2a1a2a', '#1a1a1a', '#3a2a2a'] : [pal.sc, pal.p, MIX(pal.p, '#ffffff', 0.4)], H = 14 + tier * 5;
          B(0, 0, 0, 10 + tier, 10 + tier, 2, opt.obsidian ? '#3a2a2a' : '#d8d8e8');
          Pyr(-3, -2.5, 2, 3.4, 3.4, H * 0.55, cs[0]); Pyr(3, 2.8, 2, 3, 3, H * 0.45, cs[2]); Pyr(0, 0, 2, 4.4 + tier * 0.4, 4.4 + tier * 0.4, H, cs[1]);
          if (tier >= 2) { Pyr(-4, 3, 2, 2.4, 2.4, H * 0.4, cs[2]); Pyr(3.5, -3.5, 2, 2.4, 2.4, H * 0.5, cs[0]); }
          if (tier >= 3) { const bob = Math.sin((t || 0) * 1.5) * 0.8; Pyr(0, 0, H + 5 + bob, 2.4, 2.4, 4, cs[2]); }
          glowDot(ctx, PX(0, 0), PY(0, 0, H * 0.5), 1 + tier * 0.3, opt.obsidian ? '#ff6a1a' : '#ffffff');
          break;
        }
        case 'organic': default: {
          if (opt.grove) { A.drawTree(ctx, 0, 6, 1.2 + tier * 0.28, 'oak', '#3a8a2a'); OS(1.3, -0.8, 0.8, 0, 2.6, DOOR); if (tier >= 2) glowDot(ctx, 3, -16 - tier * 4, 1, '#ffe04a'); break; }
          if (opt.flower || opt.shroom) { const H = 9 + tier * 3.5; B(0, 0, 0, 2.6, 2.6, H, opt.shroom ? '#f0e8d8' : '#3a9a3a'); dome(ctx, 0, 0, H, 5 + tier, opt.shroom ? '#e83a3a' : pal.sc, 0.5); if (opt.shroom) for (const [a, b] of [[-2, 1], [1.5, -1.5], [0.5, 2]]) { const x = PX(a, b), y = PY(a, b, H + 2); ctx.beginPath(); ctx.arc(x, y, 0.8, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill(); } else glowDot(ctx, PX(0, 0), PY(0, 0, H + 2.4), 1.4, '#ffe04a'); if (tier >= 2) { B(5, 3, 0, 1.8, 1.8, H * 0.6, '#3a9a3a'); dome(ctx, 5, 3, H * 0.6, 3, pal.p, 0.5); } break; }
          if (opt.burrow) {
            if (tier >= 2) { // a windmill on the hill
              cyl(ctx, -6, -5, 0, 1.6, 9 + tier, '#e8dcc0'); cone(ctx, -6, -5, 9 + tier, 2, 2.6, pal.p);
              const x = PX(-4.4, -5), y = PY(-4.4, -5, 8 + tier), a0 = (t || 0) * 0.8; ctx.strokeStyle = '#7a5a3a'; ctx.lineWidth = 0.9;
              for (let k = 0; k < 4; k++) { const a = a0 + k * Math.PI / 2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * 6, y + Math.sin(a) * 6); ctx.stroke(); poly(ctx, [x + Math.cos(a) * 2, y + Math.sin(a) * 2, x + Math.cos(a) * 6, y + Math.sin(a) * 6, x + Math.cos(a + 0.3) * 6, y + Math.sin(a + 0.3) * 6, x + Math.cos(a + 0.45) * 2, y + Math.sin(a + 0.45) * 2], '#f0ece0'); }
            }
            if (tier >= 3) { A.drawTree(ctx, PX(5, -4), PY(5, -4, 0), 0.9 + tier * 0.1, 'oak', '#4a9a3a'); for (let k = 0; k < 5; k++) glowDot(ctx, PX(5, -4) - 6 + k * 3, PY(5, -4, 9) + Math.sin(k) * 2, 0.6, k % 2 ? '#ffd86a' : '#ff8a5a'); }
            dome(ctx, 0, 0, 0, 7 + tier * 1.5, '#6aa848', 0.55); for (let i = 0; i < 1 + tier; i++) { const a = -3 + i * 2.4, x = PX(2, 6 + tier * 1.5 - Math.abs(a) * 0.3 + a * 0.6), y = PY(2, 6 + tier * 1.5, 0); ctx.beginPath(); ctx.arc(x + a * 1.2, y - 1.4, 1.4, Math.PI, 0); ctx.fillStyle = i % 2 ? GOLD : pal.p; ctx.fill(); } B(-3, -3, 3 + tier, 1.2, 1.2, 3, '#8a6a5a'); if (tier >= 2) banner(ctx, 0, 0, 3.5 + tier * 1.2, 6, pal.p, pal.sc, t, 2); break; }
          if (opt.web) { ctx.save(); ctx.globalAlpha *= 0.92; dome(ctx, 0, 0, 0, 6 + tier * 1.4, '#e8e8f0', 1.4 + tier * 0.15); ctx.restore(); ctx.strokeStyle = '#a8a8b8'; ctx.lineWidth = 0.35; for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(0, -(6 + tier * 1.4) * (1.4 + tier * 0.15)); ctx.lineTo(i * 2.6, 0); ctx.stroke(); } B(0, 0, 0, 3, 3, 2, '#1a1a1a'); for (let i = 0; i < tier; i++) glowDot(ctx, -3 + i * 2.4, -5 - i, 0.5, '#d040ff'); break; }
          if (opt.trench || opt.coral) { for (let i = 0; i < 3 + tier; i++) { const a = (i - (2 + tier) / 2) * 2.2, h = 6 + ((i * 5) % 4) * 2 + tier * 2.5; cyl(ctx, a, -a * 0.4, 0, 1.1, h, opt.coral ? '#ff7a6a' : '#1a3a4a'); glowDot(ctx, PX(a, -a * 0.4), PY(a, -a * 0.4, h + 0.8), 1, opt.coral ? '#ffd0a0' : '#3affc0'); } break; }
          if (opt.hive) { for (let i = 0; i < 3 + tier; i++) cyl(ctx, 0, 0, i * 2.4, 6 + tier - i * 1.2, 2.4, i % 2 ? '#e0a020' : '#f0c040'); OS(5.5, -1, 1, 0, 2, '#3a2a0a'); break; }
          dome(ctx, 0, 0, 0, 6 + tier * 1.3, '#8a7a5a', 0.6); for (let i = 0; i < 1 + tier; i++) { B(-3 + i * 2.6, -2, 3 + tier, 1.6, 1.6, 4 + tier * 1.5, '#7a6a4a'); Pyr(-3 + i * 2.6, -2, 7 + tier * 2.5, 2, 2, 2, pal.p); }
        }
      }
    });
  }

  // ---- street furniture: fountains, statues, wells, stalls, trees ----
  function prop(ctx, kind, pal, r, t, tree, treeC) {
    A.isoAt(ctx, 0, 0, 1, (B, Pyr) => {
      switch (kind) {
        case 'fountain': cyl(ctx, 0, 0, 0, 3, 1, pal.stone); cyl(ctx, 0, 0, 1, 0.6, 2.6, pal.stone); { const x = PX(0, 0), y = PY(0, 0, 1.05); ctx.beginPath(); ctx.ellipse(x, y, 2.6 * RX, 2.6 * RY, 0, 0, Math.PI * 2); ctx.fillStyle = '#5ab8e8'; ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fillRect(x - 0.3, PY(0, 0, 5 + Math.sin((t || 0) * 6) * 0.4), 0.6, 2); } break;
        case 'statue': B(0, 0, 0, 2.8, 2.8, 1.8, pal.stone); B(0, 0, 1.8, 1.4, 1.2, 3.2, pal.trim === GOLD ? GOLD : D(pal.stone, 0.12)); B(0, 0, 5, 1.2, 1.2, 1.2, pal.trim === GOLD ? GOLD : D(pal.stone, 0.12)); B(0.2, -0.9, 3.4, 0.5, 0.5, 3.2, D(pal.stone, 0.05)); break;
        case 'obelisk': B(0, 0, 0, 2.4, 2.4, 1, pal.stone); B(0, 0, 1, 1.3, 1.3, 8, D(pal.stone, 0.06)); Pyr(0, 0, 9, 1.3, 1.3, 1.4, GOLD); break;
        case 'well': cyl(ctx, 0, 0, 0, 1.4, 1.4, pal.stone); B(0, 0, 1.4, 0.3, 3, 2.6, '#6a4a2a'); Pyr(0, 0, 4, 2.6, 3.6, 1.4, pal.roof); break;
        case 'stall': for (const [a, b] of [[-1.4, -1], [1.4, -1], [-1.4, 1], [1.4, 1]]) B(a, b, 0, 0.4, 0.4, 2.4, '#6a4a2a'); B(0, 0, 1, 3, 2.2, 0.9, '#a07040'); Pyr(0, 0, 2.4, 3.8, 3, 1.2, r() < 0.5 ? pal.p : pal.sc); B(0.5, 0, 1.9, 0.6, 0.6, 0.5, ['#e84a3a', '#f2c230', '#6ab84a'][(r() * 3) | 0]); break;
        case 'hay': cyl(ctx, 0, 0, 0, 1.4, 1.4, '#d8b050'); cyl(ctx, 1.8, 0.8, 0, 1.1, 1.1, '#c8a040'); break;
        case 'lamp': pole(ctx, 0, 0, 0, 5, '#3a3a3a'); glowDot(ctx, PX(0, 0), PY(0, 0, 5.4), 0.8, GLOW); break;
        case 'crates': B(0, 0, 0, 1.8, 1.8, 1.6, '#a07040'); B(1.2, 1.4, 0, 1.4, 1.4, 1.2, '#8a5a30'); B(0.2, 0.2, 1.6, 1.3, 1.3, 1.1, '#b08050'); break;
        case 'tree': default: break;
      }
    });
    if (kind === 'tree') A.drawTree(ctx, 0, 0, 0.42 + r() * 0.15, tree || 'oak', treeC || '#4a9a3a');
  }

  // ---- every town has one thing of its own: a windmill, a watchtower, an amphitheatre... ----
  const FEATURES = ['windmill', 'watchtower', 'amphitheatre', 'garden', 'granary', 'bathhouse', 'arena', 'aqueduct', 'bellhouse', 'monument'];
  function feature(ctx, kind, fam, pal, r, t) {
    const wl = pal.wall, st = pal.stone, rf = MIX(pal.roof, pal.sc, 0.3);
    A.isoAt(ctx, 0, 0, 1, (B, Pyr, Gab, OS) => {
      switch (kind) {
        case 'windmill': {
          cyl(ctx, 0, 0, 0, 2, 9, wl); cone(ctx, 0, 0, 9, 2.4, 3, rf); OS(2.1, -0.6, 0.6, 0, 2.2, DOOR);
          const x = PX(2.2, 0), y = PY(2.2, 0, 8.4), a0 = (t || 0) * 0.9; ctx.strokeStyle = '#6a4a2a'; ctx.lineWidth = 0.8;
          for (let k = 0; k < 4; k++) { const a = a0 + k * Math.PI / 2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * 7, y + Math.sin(a) * 7); ctx.stroke(); poly(ctx, [x + Math.cos(a) * 2.5, y + Math.sin(a) * 2.5, x + Math.cos(a) * 7, y + Math.sin(a) * 7, x + Math.cos(a + 0.28) * 7, y + Math.sin(a + 0.28) * 7, x + Math.cos(a + 0.4) * 2.5, y + Math.sin(a + 0.4) * 2.5], '#f0ece0'); }
          break;
        }
        case 'watchtower': for (const [a, b] of [[-1.4, -1.4], [1.4, -1.4], [-1.4, 1.4], [1.4, 1.4]]) B(a, b, 0, 0.7, 0.7, 10, '#6a4a2a'); B(0, 0, 10, 4.4, 4.4, 2.2, '#8a6a3a'); Pyr(0, 0, 12.2, 5, 5, 3, rf); pennant(ctx, 0, 0, 15, 4, pal.p, t, 3); break;
        case 'amphitheatre': for (let i = 0; i < 4; i++) { const a = Math.PI * (0.95 + i * 0.37); B(Math.cos(a) * 4, Math.sin(a) * 4, 0, 3, 3, 1 + i * 0.2, D(st, i * 0.04)); B(Math.cos(a) * 5.4, Math.sin(a) * 5.4, 0, 2.4, 2.4, 2.4 + i * 0.2, D(st, -0.04)); } B(1.5, 1.5, 0, 4, 4, 0.3, '#d8c8a0'); break;
        case 'garden': for (const [a, b] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) { B(a, b, 0, 3, 3, 1, '#3a7a3a'); } cyl(ctx, 0, 0, 0, 1.2, 1, st); A.drawTree(ctx, PX(-3, -3), PY(-3, -3, 1), 0.35, 'cherry', '#ffa0c8'); for (const [a, b] of [[3, 3], [-3, 3]]) { const x = PX(a, b), y = PY(a, b, 1.1); ctx.fillStyle = '#ffd04a'; ctx.fillRect(x - 0.5, y - 0.5, 1, 1); } break;
        case 'granary': for (const [a, b] of [[0, 0], [3, -2.2]]) { cyl(ctx, a, b, 0, 1.8, 6, wl); cone(ctx, a, b, 6, 2.1, 2.2, rf); } B(-3, 2, 0, 4, 3, 2, '#c8a050'); break;
        case 'bathhouse': B(0, 0, 0, 8, 6, 3.6, wl); for (let i = -3; i <= 3; i += 2) B(4.4, i, 0, 0.7, 0.7, 3.6, '#f0ece2'); dome(ctx, 0, 0, 3.6, 2.4, MIX(pal.roof, '#ffffff', 0.3), 0.8); { const x = PX(-4.5, 3.6), y = PY(-4.5, 3.6, 0.2); ctx.beginPath(); ctx.ellipse(x, y, 3, 1.2, 0, 0, Math.PI * 2); ctx.fillStyle = '#5ab8e8'; ctx.fill(); } break;
        case 'arena': cyl(ctx, 0, 0, 0, 5, 3.4, st); { const x = PX(0, 0), y = PY(0, 0, 3.4); ctx.beginPath(); ctx.ellipse(x, y, 4 * RX, 4 * RY, 0, 0, Math.PI * 2); ctx.fillStyle = '#d8c090'; ctx.fill(); } for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; const x = PX(Math.cos(a) * 5, Math.sin(a) * 5), y = PY(Math.cos(a) * 5, Math.sin(a) * 5, 3.4); ctx.fillStyle = D(st, -0.2); ctx.fillRect(x - 0.4, y + 0.6, 0.8, 1.6); } pennant(ctx, -4, -4, 3.4, 5, pal.p, t, 5); break;
        case 'aqueduct': for (let i = -2; i <= 2; i++) { B(0, i * 3, 0, 1.6, 1.2, 7, st); } B(0, 0, 7, 1.8, 16, 1.4, D(st, 0.08)); { const x0 = PX(0.9, -8), y0 = PY(0.9, -8, 8.3), x1 = PX(0.9, 8), y1 = PY(0.9, 8, 8.3); ctx.strokeStyle = '#5ab8e8'; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); } break;
        case 'bellhouse': for (const s2 of [-1.6, 1.6]) B(0, s2, 0, 1, 1, 8, '#6a4a2a'); B(0, 0, 8, 2, 4.6, 0.8, '#6a4a2a'); Gab(0, 0, 8.8, 2, 4.6, 2, rf, '#6a4a2a'); { const sw = Math.sin((t || 0) * 2) * 0.8; const x = PX(0, 0) + sw, y = PY(0, 0, 6.6); ctx.beginPath(); ctx.moveTo(x - 1.2, y + 1.8); ctx.lineTo(x - 0.6, y); ctx.lineTo(x + 0.6, y); ctx.lineTo(x + 1.2, y + 1.8); ctx.closePath(); ctx.fillStyle = '#c9a227'; ctx.fill(); } break;
        case 'monument': default: B(0, 0, 0, 5, 5, 1.2, st); B(0, 0, 1.2, 3.4, 3.4, 1.2, D(st, 0.06)); B(0, 0, 2.4, 1.6, 1.4, 5, pal.trim === GOLD ? GOLD : D(st, 0.12)); B(0, 0, 7.4, 1.4, 1.4, 1.4, pal.trim === GOLD ? GOLD : D(st, 0.12)); B(0.2, 1.2, 5.2, 0.5, 2.2, 0.5, D(st, 0.05)); break;
      }
    });
  }

  // ---- walls round the town, styled by its family ----
  function townWall(ctx, s, cx, cy, fam, opt, pal, front) {
    const hw = A.TW * 0.47 * s, hh = A.TH * 0.47 * s, wy = cy + 2 * s;
    const wood = fam === 'cone' || fam === 'stilt' || (fam === 'organic' && !opt.trench), ice = opt.ice, c = ice ? '#cfeaff' : wood ? '#8a5a2a' : pal.stone, h = (wood ? 5 : 4.4) * s;
    const seg = front ? [[[cx - hw, wy], [cx, wy + hh]], [[cx, wy + hh], [cx + hw, wy]]] : [[[cx - hw, wy], [cx, wy - hh]], [[cx, wy - hh], [cx + hw, wy]]];
    for (let i = 0; i < 2; i++) {
      const [[x1, y1], [x2, y2]] = seg[i], col = front ? (i ? D(c, -0.22) : c) : D(c, -0.1);
      if (wood) { const n = 10; for (let k = 0; k <= n; k++) { const x = x1 + (x2 - x1) * k / n, y = y1 + (y2 - y1) * k / n; poly(ctx, [x - 0.9 * s, y, x + 0.9 * s, y, x + 0.9 * s, y - h, x, y - h - 1.4 * s, x - 0.9 * s, y - h], k % 2 ? col : D(col, 0.08)); } continue; }
      poly(ctx, [x1, y1, x2, y2, x2, y2 - h, x1, y1 - h], col);
      poly(ctx, [x1, y1 - h, x2, y2 - h, x2 + 1.4 * s, y2 - h - 0.9 * s, x1 + 1.4 * s, y1 - h - 0.9 * s], D(c, 0.2));
      const n = 6; for (let k = 0; k < n; k++) { const t0 = (k + 0.2) / n, t1 = (k + 0.6) / n; poly(ctx, [x1 + (x2 - x1) * t0, y1 + (y2 - y1) * t0 - h, x1 + (x2 - x1) * t1, y1 + (y2 - y1) * t1 - h, x1 + (x2 - x1) * t1, y1 + (y2 - y1) * t1 - h - 1.4 * s, x1 + (x2 - x1) * t0, y1 + (y2 - y1) * t0 - h - 1.4 * s], D(c, 0.1)); }
    }
    if (front) { // corner towers and the gate
      for (const [x, y] of [[cx - hw, wy], [cx + hw, wy], [cx, wy + hh]]) A.isoAt(ctx, x, y, s, (B, Pyr) => { if (wood) { B(0, 0, 0, 3, 3, 8, '#7a4a22'); Pyr(0, 0, 8, 4, 4, 3, pal.roof); } else { B(0, 0, 0, 3.8, 3.8, 7.5, c); for (const [a, b] of [[-1.3, -1.3], [1.3, -1.3], [-1.3, 1.3], [1.3, 1.3]]) B(a, b, 7.5, 1, 1, 1.2, c); if (ice) Pyr(0, 0, 7.5, 3.8, 3.8, 3, '#9ad8ff'); } });
      const gx = cx - hw * 0.5, gy = wy + hh * 0.5; poly(ctx, [gx - 2.4 * s, gy - 1.2 * s, gx + 0.6 * s, gy + 0.3 * s, gx + 0.6 * s, gy - 3 * s, gx - 0.9 * s, gy - 4.4 * s, gx - 2.4 * s, gy - 4.2 * s], '#2a1a10');
    }
  }

  // ---- a border wall tile: a tower with wall runs to its walled neighbours ----
  // look: {kind: 'stone'|'wood'|'ice'|'dark', banner}
  A.wallLook = function (style) {
    const [fam, opt] = FAMILY[style] || FAMILY.hut;
    return opt.ice ? 'ice' : (fam === 'cone' || fam === 'stilt' || (fam === 'organic' && !opt.trench && !opt.coral)) ? 'wood' : opt.dark || opt.void || opt.obsidian || opt.red || opt.neon ? 'dark' : opt.mud || opt.sand ? 'sand' : 'stone';
  };
  A.drawWallTile = function (ctx, cx, cy, s, dirs, kind, banner, t) {
    const c = { stone: '#b4b0a8', wood: '#8a5a2a', ice: '#cfeaff', dark: '#4a4450', sand: '#d8b47a' }[kind] || '#b4b0a8', h = 7 * s;
    const segs = dirs.map(([dx, dy]) => [cx + (dx - dy) * A.TW / 4 * s, cy + (dx + dy) * A.TH / 4 * s, dx, dy]);
    // runs behind the tower first, then the tower, then runs in front
    const run = ([ex, ey]) => {
      if (kind === 'wood') { const n = 5; for (let k = 1; k <= n; k++) { const x = cx + (ex - cx) * k / n, y = cy + (ey - cy) * k / n; poly(ctx, [x - 1.1 * s, y, x + 1.1 * s, y, x + 1.1 * s, y - h, x, y - h - 1.6 * s, x - 1.1 * s, y - h], k % 2 ? c : D(c, 0.1)); } return; }
      const lit = ex < cx;
      poly(ctx, [cx, cy, ex, ey, ex, ey - h, cx, cy - h], lit ? c : D(c, -0.22));
      poly(ctx, [cx, cy - h, ex, ey - h, ex + 1.2 * s, ey - h - 0.8 * s, cx + 1.2 * s, cy - h - 0.8 * s], D(c, 0.22));
      for (let k = 0; k < 3; k++) { const a0 = (k + 0.15) / 3, a1 = (k + 0.55) / 3, x0 = cx + (ex - cx) * a0, y0 = cy + (ey - cy) * a0, x1 = cx + (ex - cx) * a1, y1 = cy + (ey - cy) * a1; poly(ctx, [x0, y0 - h, x1, y1 - h, x1, y1 - h - 1.6 * s, x0, y0 - h - 1.6 * s], D(c, 0.12)); }
    };
    for (const sg of segs) if (sg[2] + sg[3] < 0) run(sg);
    A.isoAt(ctx, cx, cy + 1 * s, s, (B, Pyr) => {
      if (kind === 'wood') { B(0, 0, 0, 4, 4, 10, '#7a4a22'); Pyr(0, 0, 10, 5, 5, 3.4, '#6a3a1a'); }
      else { B(0, 0, 0, 5, 5, 11, c); for (const [a, b] of [[-1.8, -1.8], [1.8, -1.8], [-1.8, 1.8], [1.8, 1.8]]) B(a, b, 11, 1.3, 1.3, 1.5, c); if (kind === 'ice') Pyr(0, 0, 11, 5, 5, 4, '#9ad8ff'); }
    });
    if (banner) { const x = cx + 1 * s, y = cy - 13 * s, w = Math.sin((t || 0) * 3 + cx) * 0.8 * s; ctx.fillStyle = '#4a3a2a'; ctx.fillRect(x - 0.4 * s, y - 7 * s, 0.8 * s, 7 * s); poly(ctx, [x, y - 7 * s, x + 5 * s, y - 6 * s + w, x, y - 4 * s], banner); }
    for (const sg of segs) if (sg[2] + sg[3] >= 0) run(sg);
  };

  // ---- the whole town ----
  const tierOf = (lvl, capital) => Math.min(4, (lvl <= 1 ? 0 : lvl <= 2 ? 1 : lvl <= 4 ? 2 : lvl <= 6 ? 3 : 4) + (capital && lvl >= 2 ? 1 : 0));
  A.cityTier = tierOf;
  // a specialised city's own building, built in the town's own architecture and painted in its colours
  function specBuilding(ctx, kind, fam, opt, pal, t, o) {
    const wl = pal.wall, st = pal.stone, rf = opt.red ? '#c0302a' : pal.roof, tr = pal.trim, ac = pal.p, ac2 = pal.sc;
    const wood = !!(opt.wood || opt.thatch || opt.cloth || fam === 'cone' || fam === 'stilt');
    const post = wood ? '#7a5a30' : opt.brass ? '#a8783a' : D(st, -0.1);
    const mat = fam === 'crystal' ? st : opt.ice ? '#dff3ff' : opt.candy ? '#ffd6e6' : opt.bone ? '#e8e0c8' : wood ? '#9a7040' : st;
    const glow = o.aura || (opt.lava ? '#ff7a2a' : opt.ghost ? '#bfe8ff' : opt.void ? '#b48aff' : opt.neon ? ac : opt.ice ? '#bfefff' : '#fff0a8');
    const orgC = opt.shroom ? '#d84a3a' : opt.flower ? '#d870a0' : opt.coral ? '#e88a7a' : opt.hive ? '#e8b040' : opt.web ? '#cfcfd8' : opt.burrow || opt.warren ? '#9a7a4a' : '#6aa04a';
    const halo = (x, y, r0) => { const k = 0.5 + 0.5 * Math.sin(t * 2.2); ctx.save(); ctx.globalAlpha = 0.22 + k * 0.25; glowDot(ctx, x, y, r0 + k, glow); ctx.restore(); glowDot(ctx, x, y, r0 * 0.4, '#fffbe8'); };
    A.isoAt(ctx, 0, 0, 1, (B, Pyr, Gab) => {
      // a roof in the family's manner over a w x d block whose top is at z
      const cap = (z, w, d, col) => {
        const m = Math.max(w, d);
        switch (fam) {
          case 'gable': case 'stilt': Gab(0, 0, z, w, d, Math.min(w, d) * 0.5, col, wl); break;
          case 'cone': cone(ctx, 0, 0, z, m * 0.62, m * 0.6, opt.thatch ? '#c8a050' : opt.cloth ? ac2 : col); break;
          case 'dome': B(0, 0, z, w + 0.4, d + 0.4, 0.5, D(wl, -0.1)); dome(ctx, 0, 0, z + 0.5, Math.min(w, d) * 0.42, opt.gold ? GOLD : MIX(col, '#ffffff', 0.3), 1); break;
          case 'pagoda': B(0, 0, z, w + 2, d + 2, 0.5, col); Pyr(0, 0, z + 0.5, w + 1.2, d + 1.2, 2.4, col); break;
          case 'pyramid': B(0, 0, z, w * 0.8, d * 0.8, 1.1, D(wl, 0.05)); B(0, 0, z + 1.1, w * 0.55, d * 0.55, 1.1, D(wl, 0.1)); break;
          case 'tower': B(0, 0, z, w + 0.6, d + 0.6, 0.6, D(mat, -0.08)); for (const [a, b] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) B(a * w / 2, b * d / 2, z + 0.6, 1.1, 1.1, 1.2, D(mat, 0.04)); if (opt.spike) Pyr(0, 0, z + 0.6, w * 0.6, d * 0.6, 4, col); break;
          case 'crystal': Pyr(0, 0, z, w * 0.8, d * 0.8, m * 0.9, D(st, 0.1)); break;
          case 'organic': dome(ctx, 0, 0, z, Math.min(w, d) * 0.55, orgC, 0.85); break;
          case 'menhir': B(0, 0, z, w + 1, d + 1, 0.7, D(st, -0.05)); break;
          default: B(0, 0, z, w + 0.6, d + 0.6, 0.6, D(wl, -0.15)); B(w / 2, 0, z + 0.6, 0.4, d + 0.6, 0.7, D(wl, -0.05)); B(0, d / 2, z + 0.6, w + 0.6, 0.4, 0.7, D(wl, -0.05)); // flat roof, parapet
        }
      };
      switch (kind) {
        case 'market': { // an open market hall on posts under the town's own roof, awnings in its colours, goods and a coin sign
          B(0, 0, 0, 9.4, 6.8, 0.5, D(st, 0.06));
          B(-4.3, 0, 0.5, 0.6, 6.6, 3.4, wl);
          for (const [f, l] of [[4.1, -3], [4.1, 0], [4.1, 3], [0, 3], [-3.6, 3], [0, -3], [-3.6, -3]]) B(f, l, 0.5, 0.55, 0.55, 3.4, post);
          cap(3.9, 9.2, 6.6, rf);
          for (let i = 0; i < 3; i++) B(5, -2.2 + i * 2.2, 2.5, 1.6, 2, 0.32, i === 1 ? ac2 : ac);
          for (const [f, l, k] of [[2.4, -1.6, 0], [2.6, 0.6, 1], [1.2, 1.8, 2], [-1.5, -1.2, 1]]) B(f, l, 0.5, 1.1, 1.1, 0.8 + k * 0.2, MIX(k === 1 ? ac2 : '#c8a060', '#8a6a3a', 0.3));
          cyl(ctx, -3.9, 4.4, 0, 0.28, 8, post);
          glowDot(ctx, PX(-3.9, 4.4), PY(-3.9, 4.4, 8.6), 1.8 + Math.sin(t * 3) * 0.25, opt.neon ? ac : GOLD);
          break;
        }
        case 'fortress': {
          let top;
          if (fam === 'cone' || fam === 'stilt' || opt.wood) { // a stockade keep of sharpened logs
            B(0, 0, 0, 7, 7, 8, '#8a6a3a');
            for (let i = -3; i <= 3; i += 1.5) { B(3.5, i, 8, 0.6, 0.6, 1.2, '#6a4a22'); B(i, 3.5, 8, 0.6, 0.6, 1.2, '#6a4a22'); Pyr(3.5, i, 9.2, 0.6, 0.6, 0.8, '#5a3a1a'); Pyr(i, 3.5, 9.2, 0.6, 0.6, 0.8, '#5a3a1a'); }
            B(0, 0, 8, 4, 4, 3, D(wl, -0.05)); cap(11, 4, 4, rf); top = 14;
          } else if (fam === 'dome' || fam === 'organic') { // a round drum tower under a dome
            cyl(ctx, 0, 0, 0, 3.8, 9, mat); cyl(ctx, 0, 0, 9, 4.1, 0.8, D(mat, -0.08));
            dome(ctx, 0, 0, 9.8, 3, fam === 'organic' ? orgC : opt.gold ? GOLD : MIX(rf, '#ffffff', 0.25), 1); top = 13;
          } else if (fam === 'pagoda') { // a castle keep of stacked tiers and sweeping roofs
            B(0, 0, 0, 8, 8, 3, D(st, -0.06)); B(0, 0, 3, 6, 6, 3, wl); B(0, 0, 6, 7.6, 7.6, 0.5, rf); Pyr(0, 0, 6.5, 6.6, 6.6, 1.8, rf);
            B(0, 0, 8.3, 4, 4, 2.4, wl); B(0, 0, 10.7, 5.6, 5.6, 0.5, rf); Pyr(0, 0, 11.2, 4.8, 4.8, 2.2, rf); top = 13.4;
          } else if (fam === 'pyramid') { // a stepped bastion
            B(0, 0, 0, 8.4, 8.4, 3.4, D(mat, -0.06)); B(0, 0, 3.4, 6.4, 6.4, 3, mat); B(0, 0, 6.4, 4.4, 4.4, 2.6, D(mat, 0.06)); top = 9;
          } else if (fam === 'crystal') { // a ring of crystal shards around a dark core
            B(0, 0, 0, 5, 5, 8, D(st, -0.35)); for (const [a, b, hh] of [[-3, -3, 9], [3, -3, 7], [-3, 3, 8], [3, 3, 10], [0, 4, 6], [4, 0, 7]]) Pyr(a, b, 0, 2, 2, hh, D(st, 0.1)); top = 10;
          } else { // a square keep with battlements; tower towns add corner turrets under their own roofs
            B(0, 0, 0, 7.2, 7.2, 10, D(mat, -0.06));
            for (const [f, l] of [[-3, -3], [-3, 0], [-3, 3], [0, -3], [3, -3], [3, 0], [3, 3], [0, 3]]) B(f, l, 10, 1.3, 1.3, 1.5, D(mat, 0.03));
            if (fam === 'tower') for (const [a, b] of [[3.4, 3.4], [-3.4, 3.4], [3.4, -3.4]]) { cyl(ctx, a, b, 0, 1.3, 12, D(mat, 0.05)); cone(ctx, a, b, 12, 1.6, opt.spike ? 4.5 : 3, rf); }
            top = 11.5;
          }
          for (const z of [3.5, 6.5]) for (const l of [-1.6, 1.6]) if (z < top - 3) B(fam === 'dome' || fam === 'organic' ? 3.7 : 3.62, l, z, 0.1, 0.5, 1.5, '#2a2430');
          if (opt.lava) glowDot(ctx, PX(3.7, 0), PY(3.7, 0, 1.4), 1.2, '#ff6a2a');
          banner(ctx, 0, 0, top, 8, ac, ac2, t, 3);
          break;
        }
        case 'temple': {
          switch (fam) {
            case 'pagoda': { // a tall pagoda, tier on tier
              let z = 0; B(0, 0, 0, 8, 8, 1, D(st, 0.05)); z = 1;
              for (let i = 0; i < 4; i++) { const k = 5.6 - i * 1.1; B(0, 0, z, k, k, 2.2, wl); B(0, 0, z + 2.2, k + 2, k + 2, 0.45, rf); Pyr(0, 0, z + 2.65, k + 1.2, k + 1.2, 1.2, rf); z += 3.4; }
              cyl(ctx, 0, 0, z - 0.6, 0.25, 3.4, GOLD); halo(PX(0, 0), PY(0, 0, z + 3), 3.4);
              break;
            }
            case 'pyramid': { // a ziggurat with a shrine on its summit
              const c = opt.sand ? '#e0c890' : opt.green ? '#a8b878' : wl;
              for (let i = 0; i < 4; i++) B(0, 0, i * 2.2, 10 - i * 2.2, 10 - i * 2.2, 2.2, D(c, i * 0.04));
              B(4.9, 0, 0, 1.6, 2, 6.6, D(c, -0.06)); B(0, 0, 8.8, 2.4, 2.4, 2.4, ac); Pyr(0, 0, 11.2, 3, 3, 1.6, opt.gold || opt.dark ? GOLD : rf);
              halo(PX(0, 0), PY(0, 0, 13.6), 3.4);
              break;
            }
            case 'cone': { // a ring of painted totems around a sacred fire
              for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, f = Math.cos(a) * 4, l = Math.sin(a) * 4; cyl(ctx, f, l, 0, 0.6, 6 + (i % 2) * 2, '#8a6a3a'); cyl(ctx, f, l, 3, 0.65, 0.8, i % 2 ? ac : ac2); cone(ctx, f, l, 6 + (i % 2) * 2, 0.9, 1.2, ac); }
              cyl(ctx, 0, 0, 0, 1.4, 0.6, D(st, -0.1)); halo(PX(0, 0), PY(0, 0, 1.8), 2.6);
              break;
            }
            case 'menhir': { // standing stones around a glowing altar
              for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; B(Math.cos(a) * 4.4, Math.sin(a) * 4.4, 0, 1.2, 1, 6 + (i % 3), D(st, (i % 2) * 0.06)); }
              B(0, 0, 0, 2.6, 1.6, 1.4, D(st, 0.08)); halo(PX(0, 0), PY(0, 0, 2.4), 2.6);
              break;
            }
            case 'crystal': { // a great crystal spire, lit from within
              B(0, 0, 0, 6, 6, 1, D(st, -0.3)); Pyr(0, 0, 1, 3.4, 3.4, 15, D(st, 0.12)); Pyr(2, 1.4, 1, 1.4, 1.4, 6, st); Pyr(-1.6, 2, 1, 1.2, 1.2, 5, st);
              halo(PX(0, 0), PY(0, 0, 11), 3.6);
              break;
            }
            case 'organic': { // a sacred tree (or great mushroom) with lights among its branches
              cyl(ctx, 0, 0, 0, 1.3, 9, opt.shroom ? '#efe6d0' : '#6a4a2a');
              dome(ctx, 0, 0, 8.4, 5, orgC === '#6aa04a' ? '#4a9a4a' : orgC, 0.8);
              for (let i = 0; i < 5; i++) glowDot(ctx, PX(Math.cos(i * 1.3) * 3, Math.sin(i * 1.3) * 3), PY(Math.cos(i * 1.3) * 3, Math.sin(i * 1.3) * 3, 9 + Math.sin(t * 2 + i) * 0.6), 0.8, glow);
              break;
            }
            case 'tower': { // a chapel under a soaring spire
              B(0, 0, 0, 8, 5.4, 6, wl); Gab(0, 0, 6, 8, 5.4, 3, rf, wl);
              B(3, 0, 0, 3, 3, 10, D(wl, 0.05)); Pyr(3, 0, 10, 3.2, 3.2, 7, rf); B(4.52, 0, 3, 0.1, 1.2, 2.4, opt.dark ? '#c83a5a' : '#5a8ad8');
              halo(PX(3, 0), PY(3, 0, 17.6), 2.8);
              break;
            }
            case 'dome': { // a domed shrine ringed with columns
              B(0, 0, 0, 9, 9, 1.2, D(st, 0.06));
              for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; cyl(ctx, Math.cos(a) * 3.6, Math.sin(a) * 3.6, 1.2, 0.45, 5, MIX(wl, '#ffffff', 0.4)); }
              cyl(ctx, 0, 0, 6.2, 4.1, 0.8, wl); dome(ctx, 0, 0, 7, 3.6, opt.gold || opt.white ? GOLD : MIX(rf, '#ffffff', 0.2), 1.1);
              halo(PX(0, 0), PY(0, 0, 11.6), 3);
              break;
            }
            default: { // a columned temple with a pediment in the town's own roof colour
              B(0, 0, 0, 10.5, 10.5, 1.2, D(st, 0.06)); B(0, 0, 1.2, 8.6, 8.6, 1.2, D(st, 0.12));
              for (const [f, l] of [[3.3, -3.3], [3.3, -1.1], [3.3, 1.1], [3.3, 3.3], [1.1, 3.3], [-1.1, 3.3], [-3.3, 3.3], [1.1, -3.3], [-1.1, -3.3], [-3.3, -3.3]]) cyl(ctx, f, l, 2.4, 0.55, 5.2, MIX(wl, '#ffffff', 0.45));
              B(0, 0, 7.6, 8, 8, 0.9, tr === GOLD ? GOLD : MIX(wl, '#ffffff', 0.3));
              if (fam === 'block') B(0, 0, 8.5, 6, 6, 2.2, D(wl, 0.05)); else Gab(0, 0, 8.5, 8, 8, 3.2, rf, MIX(wl, '#ffffff', 0.3));
              cyl(ctx, 0, 0, 11.4, 0.3, 3, GOLD); halo(PX(0, 0), PY(0, 0, 15), 3.2);
            }
          }
          break;
        }
        case 'harbour': { // a lighthouse in the town's own style and colours, its lamp sweeping the sea, beside a jetty and a crane
          B(5.6, 0, 0, 3.4, 7, 0.5, '#8a6a3a');
          const base = fam === 'crystal' ? D(st, -0.2) : st;
          B(0, 0, 0, 5, 5, 1.4, D(base, -0.05));
          if (wood) { // a timber light: a braced frame with a brazier on top
            for (const [a, b] of [[-1.4, -1.4], [1.4, -1.4], [-1.4, 1.4], [1.4, 1.4]]) B(a, b, 1.4, 0.6, 0.6, 11, '#6a4a2a');
            for (const z of [4, 8]) B(0, 0, 1.4 + z, 3.4, 3.4, 0.4, '#8a6a3a');
            B(0, 0, 12.4, 3.6, 3.6, 0.8, '#5a3a1a'); cap(13.2, 2.8, 2.8, rf);
          } else {
            for (let i = 0; i < 4; i++) cyl(ctx, 0, 0, 1.4 + i * 3, 1.7 - i * 0.16, 3, fam === 'crystal' ? D(st, i * 0.05) : i % 2 ? ac2 : ac);
            cyl(ctx, 0, 0, 13.4, 1.25, 1.7, D(base, -0.35));
            if (fam === 'pagoda') { B(0, 0, 15.1, 3.4, 3.4, 0.4, rf); Pyr(0, 0, 15.5, 2.8, 2.8, 1.6, rf); }
            else if (fam === 'dome' || fam === 'organic') dome(ctx, 0, 0, 15.1, 1.4, fam === 'organic' ? orgC : opt.gold ? GOLD : MIX(rf, '#ffffff', 0.25), 1);
            else if (fam === 'pyramid' || fam === 'block' || fam === 'menhir') B(0, 0, 15.1, 2.8, 2.8, 0.6, D(base, -0.1));
            else if (fam === 'crystal') Pyr(0, 0, 15.1, 2, 2, 3.4, D(st, 0.15));
            else cone(ctx, 0, 0, 15.1, 1.5, opt.spike ? 3.4 : 1.9, rf);
          }
          const lx = PX(0, 0), ly = PY(0, 0, wood ? 13 : 14.2), a = t * 1.3;
          ctx.save(); ctx.globalAlpha = 0.3; poly(ctx, [lx, ly, lx + Math.cos(a - 0.18) * 18, ly + Math.sin(a - 0.18) * 7, lx + Math.cos(a + 0.18) * 18, ly + Math.sin(a + 0.18) * 7], glow); ctx.restore();
          glowDot(ctx, lx, ly, 1.5, wood ? '#ffb040' : '#fff6c0');
          B(4.6, 3.6, 0, 1.5, 1.5, 1.5, MIX('#a07a4a', ac2, 0.25)); B(4.6, 3.6, 1.5, 1.2, 1.2, 1.2, MIX('#7a8aa0', ac, 0.35));
          cyl(ctx, -3.6, 4.4, 0, 0.3, 7, post); B(-3.6, 2.8, 6.6, 0.4, 3.6, 0.4, post);
          break;
        }
      }
    });
  }
  // a specialisation building on its own patch of town ground, in the town's architecture and colours (for pickers and codex)
  A.drawSpec = function (ctx, cx, cy, s, o) {
    const [fam, opt] = FAMILY[o.style] || FAMILY.hut, pal = palette(o, opt, fam), t = o.t || 0;
    const g0 = D(o.ground || '#9ac070', -0.06), hw = A.TW * 0.3 * s, hh = A.TH * 0.3 * s, th = 2.4 * s;
    poly(ctx, [cx - hw, cy, cx, cy + hh, cx, cy + hh + th, cx - hw, cy + th], D(g0, -0.22)); poly(ctx, [cx + hw, cy, cx, cy + hh, cx, cy + hh + th, cx + hw, cy + th], D(g0, -0.38));
    poly(ctx, A.diamond(cx, cy, hw, hh), g0); poly(ctx, A.diamond(cx, cy - 0.6 * s, hw * 0.7, hh * 0.7), MIX(g0, pal.stone, 0.45));
    const r = U.makeRng(U.hash('spec:' + o.style));
    for (const [x, y] of [[-14, -2], [12, -4]]) { ctx.save(); ctx.translate(cx + x * s, cy + y * s); ctx.scale(s * 0.62, s * 0.62); house(ctx, fam, opt, pal, r, 3, t); ctx.restore(); }
    ctx.save(); ctx.translate(cx, cy + 3 * s); ctx.scale(s * 1.2, s * 1.2); specBuilding(ctx, o.spec, fam, opt, pal, t, o); ctx.restore();
  };
  A.drawCity = function (ctx, cx, cy, s, o) {
    // o: {style, level, primary, secondary, capital, walls, legendary, aura, deco, t, ground, seed, tree, treeColor}
    const [fam, opt0] = FAMILY[o.style] || FAMILY.hut, opt = opt0, t = o.t || 0, lvl = Math.max(1, o.level || 1);
    const pal = palette(o, opt, fam), r = U.makeRng(U.hash('city:' + (o.seed != null ? o.seed : o.style + lvl)));
    const tier = tierOf(lvl, o.capital);
    const VC = A.VCITY && A.VCITY[o.style], VL = VC ? { primary: pal.p, secondary: pal.sc, metal: '#a8b0ba', skin: '#d8a880' } : null; // an Other-Verse town (js/render/verse/cities.js)
    // the ground the town stands on: a raised plinth, paved as the town grows
    { const g0 = D(o.ground || '#c8b890', -0.08), hw = A.TW * 0.45 * s, hh = A.TH * 0.45 * s, y0 = cy + 1 * s, th = 3 * s, so = A.solid(0);
      poly(ctx, [cx - hw, y0, cx, y0 + hh, cx, y0 + hh + th, cx - hw, y0 + th], D(g0, -0.22)); poly(ctx, [cx + hw, y0, cx, y0 + hh, cx, y0 + hh + th, cx + hw, y0 + th], D(g0, -0.38));
      poly(ctx, A.diamond(cx, y0, hw, hh), g0);
      const pave = tier >= 1 ? MIX(g0, pal.stone, 0.35 + tier * 0.1) : D(g0, 0.05), k = 0.62 + r() * 0.12;
      poly(ctx, A.diamond(cx + (r() - 0.5) * 4 * s, y0 - 1 * s, hw * k, hh * k), pave);
      if (tier >= 2) { ctx.strokeStyle = D(pave, -0.12); ctx.lineWidth = 0.4 * s; ctx.beginPath(); for (let i = -2; i <= 2; i++) { ctx.moveTo(cx + i * 5 * s - hw * k * 0.5, y0 - hh * k * 0.5 + i * 2.5 * s); ctx.lineTo(cx + i * 5 * s + hw * k * 0.5, y0 + hh * k * 0.5 + i * 2.5 * s - hh * k); } ctx.stroke(); }
      ctx.strokeStyle = D(g0, 0.25); ctx.lineWidth = 0.8 * s; ctx.beginPath(); ctx.moveTo(cx - hw, y0); ctx.lineTo(cx, y0 - hh); ctx.lineTo(cx + hw, y0); ctx.stroke(); A.solidRestore(so); }
    if (o.walls) townWall(ctx, s, cx, cy, fam, opt, pal, false);
    // place everything, then draw back to front
    const items = [];
    const lmS = s * (0.82 + Math.min(0.3, lvl * 0.03)) * (fam === 'tower' || fam === 'pyramid' ? 0.92 : 1);
    const lmX = (r() - 0.5) * 8, lmY = -4 + (r() - 0.5) * 3;
    items.push({ x: lmX, y: lmY, k: 'lm' });
    const nH = Math.min(11, 2 + Math.round(lvl * 1.4)), hs = s * (lvl >= 6 ? 0.72 : lvl >= 4 ? 0.8 : 0.9);
    const taken = [[lmX, lmY, 11]];
    const fits = (x, y, rad) => Math.abs(x) / 25 + Math.abs(y - 3) / 12.5 <= 1 && taken.every(([a, b, q]) => Math.hypot((x - a) * 0.6, y - b) > (q + rad) * 0.55);
    if (o.spec) { // the specialisation's building takes a front spot
      const spots = [[13, 7], [-13, 7], [10, 10], [-10, 10], [16, 4], [-16, 4], [0, 11]];
      const sp = spots.find(([x, y]) => fits(x, y, 8)) || spots[0];
      taken.push([sp[0], sp[1], 8]); items.push({ x: sp[0], y: sp[1], k: 'spec' });
    }
    for (let i = 0, tries = 0; i < nH && tries < 80; tries++) {
      const x = (r() - 0.5) * 46, y = 3 + (r() - 0.5) * 24;
      if (!fits(x, y, 8)) continue;
      taken.push([x, y, 8]); items.push({ x, y, k: 'house', sd: (r() * 1e9) | 0 }); i++;
    }
    if (lvl >= 2) { // the town's own signature building
      const feat = VC && VC.feat ? (r() * VC.feat.length) | 0 : FEATURES[(r() * FEATURES.length) | 0];
      for (let tries = 0; tries < 40; tries++) { const x = (r() - 0.5) * 40, y = 3 + (r() - 0.5) * 20; if (fits(x, y, 7)) { taken.push([x, y, 7]); items.push({ x, y, k: 'feat', f: feat, sd: (r() * 1e9) | 0 }); break; } }
    }
    const props = VC ? VC.props.slice() : ['tree', 'tree', 'well', 'hay', 'crates'];
    if (VC) { if (tier >= 2) props.push(...VC.props); }
    else if (tier >= 1) props.push('stall', 'lamp', 'tree');
    if (!VC && tier >= 2) props.push(r() < 0.5 ? 'fountain' : 'statue', 'stall', 'lamp');
    if (!VC && tier >= 3) props.push(r() < 0.5 ? 'obelisk' : 'statue', 'fountain');
    if (VC) { /* a themed town keeps to its own street furniture */ }
    else if (o.spec === 'market') props.push('stall', 'stall', 'crates', 'stall');
    else if (o.spec === 'temple') props.push('obelisk', 'statue', 'lamp');
    else if (o.spec === 'harbour') props.push('crates', 'crates', 'lamp');
    else if (o.spec === 'fortress') props.push('crates', 'lamp');
    const nP = Math.min(props.length, 3 + tier * 2);
    for (let i = 0, tries = 0; i < nP && tries < 60; tries++) {
      const x = (r() - 0.5) * 48, y = 3 + (r() - 0.5) * 25;
      if (!fits(x, y, 3.5)) continue;
      taken.push([x, y, 3.5]); items.push({ x, y, k: props[(r() * props.length) | 0], sd: (r() * 1e9) | 0 });
    }
    items.sort((a, b) => a.y - b.y);
    for (const it of items) {
      const x = cx + it.x * s, y = cy + it.y * s;
      ctx.save(); ctx.translate(x, y);
      if (it.k === 'lm') { ctx.scale(lmS, lmS); if (VC) A.vdraw(ctx, VL, VC.lm(tier, r, t), 'all'); else landmark(ctx, fam, opt, pal, tier, r, t); }
      else if (it.k === 'feat') { ctx.scale(hs, hs); if (VC) A.vdraw(ctx, VL, VC.feat[it.f](U.makeRng(it.sd), t), 'all'); else feature(ctx, it.f, fam, pal, U.makeRng(it.sd), t); }
      else if (it.k === 'house') { ctx.scale(hs, hs); if (VC) A.vdraw(ctx, VL, VC.house(U.makeRng(it.sd), lvl, t), 'all'); else house(ctx, fam, opt, pal, U.makeRng(it.sd), lvl, t); }
      else if (it.k === 'spec') {
        ctx.scale(s * 1.15, s * 1.15);
        specBuilding(ctx, o.spec, fam, opt, pal, t, o);
      }
      else if (VC && VC.prop[it.k]) { ctx.scale(s, s); A.vdraw(ctx, VL, VC.prop[it.k](U.makeRng(it.sd), t), 'all'); }
      else { ctx.scale(s, s); prop(ctx, it.k, pal, U.makeRng(it.sd), t, o.tree, o.treeColor); }
      ctx.restore();
    }
    // banners on the town's edge once it matters
    if (lvl >= 3) for (let i = 0; i < Math.min(3, lvl - 2); i++) { const x = cx + (-20 + i * 20) * s, y = cy + (i === 1 ? 12 : 6) * s; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); banner(ctx, 0, 0, 0, 10 + i, pal.p, pal.sc, t, i); ctx.restore(); }
    if (o.walls) townWall(ctx, s, cx, cy, fam, opt, pal, true);
    if (o.capital) { // the royal standard over the capital
      const fx = cx + 16 * s, fy = cy - 6 * s;
      ctx.fillStyle = '#5a3a1a'; ctx.fillRect(fx - 0.6 * s, fy - 22 * s, 1.2 * s, 30 * s);
      poly(ctx, [fx, fy - 22 * s, fx + 9 * s, fy - 20 * s + Math.sin(t * 3) * s, fx, fy - 16 * s], pal.p);
      glowDot(ctx, fx, fy - 23 * s, 1.4 * s, GOLD);
    }
    if (o.legendary) {
      ctx.save(); ctx.shadowColor = o.aura || GOLD; ctx.shadowBlur = 14;
      const sx = cx - 18 * s, sy = cy + 2 * s;
      poly(ctx, [sx - 2.5 * s, sy, sx, sy - 24 * s, sx + 2.5 * s, sy], pal.sc);
      ctx.beginPath(); ctx.arc(sx, sy - 26 * s + Math.sin(t * 2) * 1.5 * s, 2.4 * s, 0, Math.PI * 2); ctx.fillStyle = o.aura || GOLD; ctx.fill();
      ctx.restore();
      if (o.deco && o.deco.includes('lanterns')) for (const dx of [-8, 0, 8]) glowDot(ctx, cx + dx * s, cy - 18 * s + Math.sin(t * 2 + dx) * s, 1.6 * s, '#ff6a3a');
    }
  };
})(globalThis.SL = globalThis.SL || {});
