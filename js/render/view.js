/* Map view: camera, isometric rendering, overlays, animation director and ambient life. */
(function (SL) {
  'use strict';
  const U = SL.U, A = SL.Art, G = SL.G;
  const cl = U.clamp;
  const E = {
    in: k => k * k,
    out: k => 1 - (1 - k) * (1 - k),
    inOut: k => k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2,
    back: k => { const c = 1.9; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); },
    elastic: k => k <= 0 ? 0 : k >= 1 ? 1 : Math.pow(2, -10 * k) * Math.sin((k * 10 - 0.75) * (2 * Math.PI) / 3) + 1,
  };
  const BIG_SHOTS = new Set(['rock', 'shell', 'bombshell', 'ball']);
  // shots that are spells: the caster gathers power first, and the hit leaves a mark
  const SPELLS = new Set(['magic', 'zap', 'fire', 'thorn', 'web']);
  const ARC = { arrow: 22, axe: 20, dart: 8, bullet: 3, laser: 0, stone: 18, rock: 46, ball: 14, shell: 70, bombshell: 40, javelin: 18, magic: 10, zap: 0, fire: 4, thorn: 12, web: 16 };

  class View {
    constructor(canvas) {
      this.cv = canvas; this.ctx = canvas.getContext('2d');
      this.cam = { x: 0, y: 0, z: 1 };
      this.g = null; this.viewer = null;
      this.sel = null; this.moves = null; this.attacks = []; this.hover = null; this.hl = [];
      this.anims = []; this.ghosts = []; this.particles = []; this.offsets = {}; this.poses = {};
      this.projectiles = []; this.ufx = new Map(); this.cfx = new Map(); this.impFx = new Map(); this.reveal = new Map(); this.tfx = new Map();
      this.birds = []; this.nextBird = 4; this.nextFish = 1; this.shake = 0; this.gid = 0; this.snap = null; this.dt = 0;
      this.t = 0; this.last = performance.now();
      this.fxOn = true; this.grid = false;
      this.wx = []; this.wxI = { rain: 0, snow: 0, dust: 0, ash: 0, flies: 0, spores: 0, glitter: 0, petals: 0, leaves: 0, pollen: 0, spray: 0, mist: 0, clouds: 0 };
      this.env = null; this.envT = 0; this.nextVoice = 6; this.revealSndT = 0; this.flashA = 0;
      this.windA = Math.random() * 6;
      // performance mode starts a high-DPI screen at one canvas pixel per screen point; the automatic
      // resolution raises it again if there is headroom
      this.lite = !!(SL.Mobile && SL.Mobile.lite && SL.Mobile.lite());
      if (this.lite && Math.min(2, window.devicePixelRatio || 1) >= 1.25) this.resScale = 1 / Math.min(2, window.devicePixelRatio || 1);
      this.resize();
    }
    // lowest resolution the automatic setting may drop to (never below 1:1 on a high-DPI screen)
    minResScale() { const n = Math.min(2, window.devicePixelRatio || 1); return n >= 1.25 ? 1 / n : this.lite ? 0.75 : 0.85; }
    resize() {
      const dpr = Math.min(2, window.devicePixelRatio || 1) * (this.resScale || 1);
      const r = this.cv.getBoundingClientRect();
      this.dpr = dpr; this.W = r.width; this.H = r.height;
      this.cv.width = Math.round(r.width * dpr); this.cv.height = Math.round(r.height * dpr);
      this.vig = null;
    }
    setGame(g, viewer) {
      A.WATER = g.verse && SL.VERSES && SL.VERSES[g.verse] ? SL.VERSES[g.verse].water : null; // each Other-Verse world has its own seas
      A.IMPWORLD = g.verse || null; // and builds its own farms, mines and ports (A.VIMP)
      this.g = g; this.viewer = viewer; this.anims = []; this.ghosts = []; this.particles = []; this.offsets = {}; this.poses = {};
      this.projectiles = []; this.ufx = new Map(); this.cfx = new Map(); this.impFx = new Map(); this.reveal = new Map(); this.tfx = new Map(); this.birds = []; this.snap = null; this._bl = null; this.shore = null;
      this.clouds = [0, 1, 2].map(i => ({ x: Math.random(), y: Math.random(), r: 90 + Math.random() * 80, v: 6 + Math.random() * 5 }));
      this.hclouds = [...Array(7)].map(() => ({ x: Math.random(), y: Math.random(), s: 0.5 + Math.random() * 0.6, v: 0.6 + Math.random() * 0.6, k: (Math.random() * 3) | 0 }));
      this.wx = []; this.env = null; this.envT = 0; this._fam = {};
    }
    iso(x, y) { return [(x - y) * A.TW / 2, (x + y) * A.TH / 2]; }
    // ---- positional sound: pan follows the screen position, distance and zoom set the volume ----
    sndAt(wx, wy) {
      const sx = (wx - this.cam.x) * this.cam.z + this.W / 2, sy = (wy - this.cam.y) * this.cam.z + this.H / 2;
      const off = Math.max(0, Math.abs(sx - this.W / 2) - this.W / 2, Math.abs(sy - this.H / 2) - this.H / 2);
      const zv = cl(0.62 + this.cam.z * 0.25, 0.55, 1.15);
      return [cl((sx - this.W / 2) / (this.W / 2), -1, 1) * 0.75, zv * Math.max(0.12, 1 - off / 500)];
    }
    famOf(type, owner, boat) {
      const fid = this.fid(owner), key = type + '|' + fid + '|' + (boat || '');
      this._fam = this._fam || {};
      if (!this._fam[key]) { let L = {}; try { L = A.resolve(type, fid, SL.getSkin(fid, 0)); } catch (e) { } this._fam[key] = SL.soundFamily ? SL.soundFamily(L, boat) : 'foot'; }
      return this._fam[key];
    }
    uSound(ev, type, owner, boat, x, y, vm) {
      if (!this.sound || !SL.unitSound) return;
      const [wx, wy] = this.wp(x, y), [pan, vol] = this.sndAt(wx, wy);
      SL.unitSound(ev, this.famOf(type, owner, boat), pan, vol * (vm || 1));
    }
    wSound(key, x, y, vm) {
      if (!this.sound || !SL.sfx) return;
      const [wx, wy] = this.wp(x, y), [pan, vol] = this.sndAt(wx, wy);
      SL.sfx(key, pan, vol * (vm || 1));
    }
    toScreen(x, y) { const [ix, iy] = this.iso(x, y); return [(ix - this.cam.x) * this.cam.z + this.W / 2, (iy - this.cam.y) * this.cam.z + this.H / 2]; }
    toTile(sx, sy) {
      const ix = (sx - this.W / 2) / this.cam.z + this.cam.x, iy = (sy - this.H / 2) / this.cam.z + this.cam.y;
      const a = ix / (A.TW / 2), b = iy / (A.TH / 2);
      return [Math.round((a + b) / 2), Math.round((b - a) / 2)];
    }
    // what the player sees under a point. toTile reads the flat ground grid, but the map is drawn in
    // depth: water sits lower than land, a block shows its sides where nothing stands in front, and
    // figures and towns rise up out of their tiles over the ones behind
    toWorld(sx, sy) { return [(sx - this.W / 2) / this.cam.z + this.cam.x, (sy - this.H / 2) / this.cam.z + this.cam.y]; }
    pickTile(sx, sy) {
      const g = this.g, flat = this.toTile(sx, sy);
      if (!g) return flat;
      const [ix, iy] = this.toWorld(sx, sy), hw = A.TW / 2, hh = A.TH / 2, d = A.DEPTH, wo = A.DEPTH * 0.75;
      let best = null, bd = -1e9;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        const x = flat[0] + dx, y = flat[1] + dy, t = G.T(g, x, y);
        if (!t) continue;
        const known = this.viewer == null || this.viewer < 0 || G.explored(g, this.viewer, x, y);
        const water = known && G.isWater(t), [cx, c0] = this.iso(x, y), cy = c0 + (water ? wo : 0);
        const kx = Math.abs(ix - cx) / hw;
        if (kx > 1) continue;
        const top = kx + Math.abs(iy - cy) / hh <= 1, side = !water && iy > cy && iy <= cy + d + hh * (1 - kx);
        if ((top || side) && x + y > bd) { bd = x + y; best = [x, y]; } // the one drawn last is in front
      }
      // mountains, trees, villages, camps and ruins stand up over the tiles behind them and are drawn
      // after all the ground: a point on one of them picks its tile (the front-most if they overlap)
      let tall = null, td = -1e9;
      for (let dy = -1; dy <= 3; dy++) for (let dx = -1; dx <= 3; dx++) {
        const x = flat[0] + dx, y = flat[1] + dy, t = G.T(g, x, y);
        if (!t || x + y <= td) continue;
        if (this.viewer != null && this.viewer >= 0 && !G.explored(g, this.viewer, x, y)) continue;
        const prof = this.tallProfile(t, x, y);
        if (!prof) continue;
        const [cx, c0] = this.iso(x, y), cy = c0 + (G.isWater(t) ? wo : 0), col = Math.round(ix - cx) + prof.ox;
        if (col < 0 || col >= prof.length || prof[col] < -50) continue;
        if (iy >= cy - prof[col] - 1.5 && iy <= cy + hh * (1 - Math.min(1, Math.abs(ix - cx) / hw))) { td = x + y; tall = [x, y]; }
      }
      return tall || best || flat;
    }
    // the outline of what stands on a tile, measured once per kind from its drawing: for each column
    // across the tile, how far above the tile's centre the drawing reaches (null for bare ground)
    tallProfile(t, x, y) {
      const seed = (x * 73856093 ^ y * 19349663) >>> 0;
      let key = null, draw = null;
      // drawn the way the map draws them: baked with the pop-out edge and thickness when 3D pieces are on
      const pop = A.popEnabled, POPB = { OX: 36, OY: 46, W: 72, H: 60 }, POPO = { thick: 2, outline: 0.8, rim: 0.55 };
      const baked = (fn, box) => pop ? (c, X, Y) => { const b = A.popBake(1, box || POPB, (q, bx, by) => fn(q, bx, by), POPO); c.drawImage(b, X - b._ox, Y - b._oy, b._w, b._h); } : (c, X, Y) => fn(c, X, Y);
      if (t.t === 'mountain') {
        key = 'm' + (seed % 2);
        draw = pop ? (c, X, Y) => { const b = A.popSprite(1, { OX: 26, OY: 30, W: 52, H: 40 }, (q, bx, by) => A.drawMountain(q, bx, by, 1, '#888', seed, true), { thick: 3, outline: 0.8, rim: 0.6, solid: 0 }); c.drawImage(b, X - b._ox, Y - b._oy, b._w, b._h); }
          : (c, X, Y) => A.drawMountain(c, X, Y, 1, '#888', seed, true);
      } else if (t.t === 'forest') {
        const tree = this.biomeLook(t.biome).tree;
        key = 'f' + tree + (seed % 2) + ((seed >> 0) % 3) + ((seed >> 1) % 3) + ((seed >> 2) % 3) + ((seed >> 3) % 3);
        const spr = pop ? (k, col, sz) => A.popSprite(1, { OX: 20, OY: 44, W: 40, H: 50 }, (q, bx, by) => A.drawTree(q, bx, by, 0.85 + sz * 0.08, k, col), { thick: 2, outline: 0.7, rim: 0.55, solid: 6 }) : null;
        draw = (c, X, Y) => A.drawForest(c, X, Y, 1, tree, '#4a7a3a', seed, null, spr);
      }
      if (t.village) { key = 'v'; draw = baked((c, X, Y) => A.drawVillage(c, X, Y, 1, 0)); }
      else if (t.camp) { const ck = SL.campOf(t), tr = t.campTier | 0; key = 'c' + ck + tr; draw = baked((c, X, Y) => { A.drawCamp(c, X, Y, 1, 0, ck); A.drawCampTier(c, X, Y, 1, tr, 0); }, tr >= 3 ? { OX: 38, OY: 56, W: 76, H: 70 } : null); }
      else if (t.mon) { const mf = SL.FACTIONS[t.monFid] ? t.monFid : 'valdren', ms = (SL.WONDERS[mf] || {}).shape || 'obelisk'; key = 'M' + t.mon + ms; draw = baked((c, X, Y) => A.drawMonument(c, X, Y, 1, t.mon, ms, '#888', '#aaa', 0), { OX: 36, OY: 74, W: 72, H: 86 }); }
      else if (t.ruin) { const rk = A.ruinKind(x, y, G.isWater(t)); key = 'r' + rk; draw = baked((c, X, Y) => A.drawRuin(c, X, Y, 1, rk)); }
      else if (t.imp && t.city < 0) { key = 'i' + t.imp + (A.IMPWORLD || ''); draw = baked((c, X, Y) => A.drawImprovement(c, X, Y, 1, t.imp, '#888', 0)); }
      if (!key || typeof document === 'undefined') return null;
      key += pop ? '' : '|flat';
      this._prof = this._prof || new Map();
      let p = this._prof.get(key);
      if (p !== undefined) return p;
      const W = 80, H = 90, ox = 40, oy = 66, c = document.createElement('canvas'); c.width = W; c.height = H;
      const x2 = c.getContext('2d', { willReadFrequently: true });
      try { draw(x2, ox, oy); } catch (e) { }
      const d = x2.getImageData(0, 0, W, H).data;
      p = new Float32Array(W).fill(-99);
      for (let col = 0; col < W; col++) for (let row = 0; row < oy + 4; row++) if (d[(row * W + col) * 4 + 3] > 90) { p[col] = oy - row; break; }
      p.ox = ox;
      this._prof.set(key, p);
      return p;
    }
    // the figure or town drawn under a point, front-most first (null if none)
    pickPiece(sx, sy) {
      const g = this.g;
      if (!g) return null;
      const [ix, iy] = this.toWorld(sx, sy), wo = A.DEPTH * 0.75;
      let best = null, bd = -1e9;
      for (const c of g.cities) {
        if (this.viewer != null && this.viewer >= 0 && !G.explored(g, this.viewer, c.x, c.y)) continue;
        const [cx, cy] = this.iso(c.x, c.y);
        if (Math.abs(ix - cx) <= 27 && iy >= cy - 34 && iy <= cy + 10 && c.x + c.y - 0.5 > bd) { bd = c.x + c.y - 0.5; best = [c.x, c.y]; }
      }
      for (const u of g.units) {
        if (G.hidden(g, this.viewer, u) || !this.canSee(u.x, u.y) || this.offsets[u.id]) continue;
        const def = SL.UNITS[u.type], L = def.look || {}, big = def.super || L.big || L.body === 'giant' || L.body === 'dragon';
        const [cx, c0] = this.iso(u.x, u.y), cy = c0 + (G.isWater(G.T(g, u.x, u.y)) ? wo : 0);
        const w = big || (this.realArmy && !u.boat) ? 20 : 15, top = big ? 52 : 36; // measured from the drawn figures
        if (Math.abs(ix - cx) <= w && iy >= cy - top && iy <= cy + 6 && u.x + u.y >= bd) { bd = u.x + u.y; best = [u.x, u.y]; }
      }
      return best;
    }
    centerOn(x, y, instant) {
      const [ix, iy] = this.iso(x, y);
      if (instant) { this.cam.x = ix; this.cam.y = iy; this.camTarget = null; }
      else this.camTarget = [ix, iy];
    }
    fit() {
      if (!this.g) return;
      const w = this.g.map.w, h = this.g.map.h;
      const span = (w + h) * A.TW / 2;
      this.cam.z = U.clamp(Math.min(this.W / span, this.H / ((w + h) * A.TH / 2 + 60)) * 1.0, 0.25, 2.5);
      this.centerOn((w - 1) / 2, (h - 1) / 2, true);
    }
    zoomAt(f, sx, sy) {
      const before = this.screenToIso(sx, sy);
      this.cam.z = U.clamp(this.cam.z * f, 0.3, A.ZOOM_MAX);
      const after = this.screenToIso(sx, sy);
      this.cam.x += before[0] - after[0]; this.cam.y += before[1] - after[1];
    }
    // eased zoom toward a goal, keeping the point under the cursor still (wheel, keys and buttons)
    zoomSmooth(f, sx, sy) {
      const goal = U.clamp((this.zoomGoal ? this.zoomGoal.z : this.cam.z) * f, 0.3, A.ZOOM_MAX);
      this.zoomGoal = { z: goal, sx, sy };
    }
    screenToIso(sx, sy) { return [(sx - this.W / 2) / this.cam.z + this.cam.x, (sy - this.H / 2) / this.cam.z + this.cam.y]; }
    pan(dx, dy) { this.cam.x -= dx / this.cam.z; this.cam.y -= dy / this.cam.z; this.camTarget = null; if (this.zoomGoal) { this.zoomGoal.sx += dx; this.zoomGoal.sy += dy; } }

    skinOf(pid) { if (pid < 0) { const wi = (this.g && this.g.wildSkin) | 0; if (!this._wild || this._wildI !== wi) { this._wild = SL.wildSkin(wi); this._wildI = wi; } return this._wild; } const p = this.g.players[pid]; return SL.getSkin(p.faction, p.skin); }
    fid(pid) { return pid < 0 ? 'wilds' : this.g.players[pid].faction; }
    // a champion's ascended form: winged, glowing, gilded
    ascSkin(sk) { const m = this._asc || (this._asc = new Map()); let a = m.get(sk.name); if (!a) { a = Object.assign({}, sk, { name: sk.name + ' (Ascended)', aura: '#ffe680', fx: sk.fx || 'sparkle', legendary: true, deco: [...new Set([...(sk.deco || []), 'wings', 'glowEyes', 'gold'])] }); m.set(sk.name, a); } return a; }
    // seasonal recolouring of a biome: snow in winter, gold in autumn, fresh green in spring
    seasonLook(bl, fid, snowy) {
      const se = this.g && G.season(this.g); if (!se || (bl.th && bl.th.noSeason)) return bl; // space stations and deserts keep no seasons
      const key = fid + '|' + se.id + '|' + (snowy ? 1 : 0);
      this._sl = this._sl || {};
      if (this._sl[key]) return this._sl[key];
      const cl = SL.climateOf(fid), o = Object.assign({}, bl);
      if (se.id === 'winter') {
        o.mountain = U.mix(bl.mountain, '#f4f8ff', 0.5);
        if (cl !== 'hot') { o.ground = U.mix(bl.ground, '#eef4fa', 0.2); o.treeColor = U.mix(bl.treeColor, '#dfe8f0', 0.2); }
        if (snowy && cl !== 'hot') { o.ground = U.mix(bl.ground, '#f2f7fc', cl === 'cold' ? 0.78 : 0.55); o.treeColor = U.mix(bl.treeColor, '#e6eef6', 0.45); if (bl.tree === 'pine') o.tree = 'snowpine'; }
      } else if (se.id === 'autumn' && cl === 'temperate') o.treeColor = U.mix(bl.treeColor, '#d8842a', 0.55);
      else if (se.id === 'spring' && cl !== 'hot') o.treeColor = U.mix(bl.treeColor, '#8ad870', 0.2);
      return (this._sl[key] = o);
    }
    biomeLook(fid) {
      this._bl = this._bl || {};
      if (this._bl[fid]) return this._bl[fid];
      const p = this.g.players.find(p => p.faction === fid);
      const sk = SL.getSkin(fid, p ? p.skin : 0);
      return (this._bl[fid] = { ground: sk.ground, tree: sk.tree, treeColor: sk.treeColor, mountain: sk.mountain, th: (SL.VERSE_TERRAIN && SL.VERSE_TERRAIN[fid]) || null });
    }
    // an Other-Verse region's water (A.VWATER), or null for the world's plain water
    waterStyle(fid) {
      const m = this._ws || (this._ws = {});
      if (!(fid in m)) { const th = SL.VERSE_TERRAIN && SL.VERSE_TERRAIN[fid]; m[fid] = th && th.water && A.VWATER && A.VWATER[th.water] ? th.water : null; }
      return m[fid];
    }
    ownerColor(pid) { if (pid < 0) return '#7a5a3a'; return (SL.cbColor && SL.cbColor(pid)) || this.skinOf(pid).primary; }

    // =================== animation director ===================
    uf(key) { let f = this.ufx.get(key); if (!f) this.ufx.set(key, f = {}); return f; }
    cf(id) { let f = this.cfx.get(id); if (!f) this.cfx.set(id, f = {}); return f; }
    speed() { return Math.max(0.25, SL.settings ? SL.settings.animSpeed : 1); }
    play(ev) {
      if (!ev) return Promise.resolve();
      const sp = this.speed();
      return new Promise(res => {
        const now = this.t;
        if (ev.type === 'move') {
          const n = Math.max(1, ev.path.length - 1);
          this.anims.push({ ...ev, t0: now, dur: Math.max(0.14, n * 0.17) / sp, done: res, seg: -1 });
        } else if (ev.type === 'attack' && ev.res) this.anims.push(this.planAttack(ev.res, now, sp, res));
        else this.anims.push({ ...ev, t0: now, dur: 0.15 / sp, done: res });
      });
    }
    planAttack(r, now, sp, done) {
      const g = this.g, k = 1 / sp;
      const dist = Math.max(Math.abs(r.dx - r.ax), Math.abs(r.dy - r.ay));
      const ranged = !r.converted && (dist > 1 || (r.arng || 1) > 1);
      const pa = { faction: this.fid(r.aSnap.owner) }, pd = { faction: this.fid(r.dSnap.owner) };
      const proj = ranged ? A.projectileFor(r.aSnap.type, pa.faction, this.skinOf(r.aSnap.owner), r.aSnap.boat) : null;
      this.uSound('voice', r.aSnap.type, r.aSnap.owner, r.aSnap.boat, r.ax, r.ay, 0.55); // a battle cry as the attack starts
      const spell = ranged && SPELLS.has(proj);
      const wind = r.converted ? 0.3 : spell ? 0.55 : ranged ? 0.22 : 0.2, strike = ranged ? 0 : 0.1;
      const flight = ranged ? (proj === 'zap' ? 0.07 : 0.14 + dist * 0.07 + (BIG_SHOTS.has(proj) ? 0.12 : 0)) : 0;
      const impact = wind + strike + flight;
      let retStart = null, retImpact = null, retRanged = false, retProj = null, retWind = 0.16, retFlight = 0;
      if (r.ret) {
        retRanged = dist > 1 || (r.drng || 1) > 1;
        retProj = retRanged ? A.projectileFor(r.dSnap.type, pd.faction, this.skinOf(r.dSnap.owner), r.dSnap.boat) : null;
        retStart = impact + 0.18; retWind = retRanged ? (SPELLS.has(retProj) ? 0.4 : 0.18) : 0.15;
        retFlight = retRanged ? 0.14 + dist * 0.07 + (BIG_SHOTS.has(retProj) ? 0.12 : 0) : 0.08;
        retImpact = retStart + retWind + retFlight;
      }
      const pushAt = r.pushed ? (retImpact || impact) + 0.12 : null;
      const end = (retImpact || impact) + (r.killed || r.died ? 0.45 : 0.3) + (r.advanced ? 0.15 : 0) + (r.pushed ? 0.3 : 0);
      const a = { type: 'attack', res: r, t0: now, dur: (end + (spell ? 0.35 : 0)) * k, done, ranged, proj, dist, flight: flight * k, spell, retSpell: SPELLS.has(retProj),
        wind: wind * k, impact: impact * k, retStart: retStart != null ? retStart * k : null, retImpact: retImpact != null ? retImpact * k : null,
        retWind: retWind * k, retFlight: retFlight * k, retRanged, retProj, fired: {}, aKey: r.attacker, dKey: r.target, pushAt: pushAt != null ? pushAt * k : null };
      for (const gh of this.ghosts) if (gh.t0 === now && !gh.key) {
        if (r.killed && gh.x === r.dx && gh.y === r.dy && gh.owner === r.dSnap.owner) { gh.key = 'g' + (++this.gid); a.dKey = gh.key; gh.dieAt = now + a.impact; }
        else if (r.died && gh.x === r.ax && gh.y === r.ay && gh.owner === r.aSnap.owner) { gh.key = 'g' + (++this.gid); a.aKey = gh.key; gh.dieAt = now + a.retImpact; }
      }
      // keep health badges at their old value until the blow lands
      this.uf(a.dKey).hold = now + a.impact; if (a.retImpact) this.uf(a.aKey).hold = now + a.retImpact;
      for (const s of r.splash || []) this.uf(s.id).hold = now + a.impact;
      return a;
    }
    burst(x, y, color, text) {
      const [sx, sy] = this.wp(x, y);
      if (text) this.particles.push({ kind: 'dmg', x: sx + (Math.random() - 0.5) * 6, y: sy - 36, vy: -26, vx: 0, g: 30, age: 0, life: 1.15, color, text, world: true });
      this.puffs(sx, sy, 'rgba(240,240,240,0.75)', 6);
    }
    addGhost(snap, dur) { this.ghosts.push({ ...snap, t0: this.t, dur: dur || 0.6 }); }

    // ---- particle helpers (screen coords in iso world space) ----
    wp(x, y) { const [sx, sy] = this.iso(x, y); const tl = this.g && G.T(this.g, Math.round(x), Math.round(y)); return [sx, sy + (tl && G.isWater(tl) ? A.DEPTH * 0.75 : 0)]; }
    add(p) { if (this.particles.length < 900) this.particles.push(Object.assign({ age: 0, world: true, vx: 0, vy: 0 }, p)); }
    puffs(sx, sy, color, n) { for (let i = 0; i < n; i++) this.add({ kind: 'puff', x: sx + (Math.random() - 0.5) * 16, y: sy - 6 - Math.random() * 10, vx: (Math.random() - 0.5) * 24, vy: -12, life: 0.6, color }); }
    dust(x, y, n) { const [sx, sy] = this.wp(x, y); for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2; this.add({ kind: 'puff', x: sx + Math.cos(a) * 6, y: sy + Math.sin(a) * 3, vx: Math.cos(a) * 30, vy: Math.sin(a) * 14 - 6, drag: 3, life: 0.55 + Math.random() * 0.3, color: 'rgba(214,196,160,0.7)' }); } }
    ring(x, y, color, w, big) { const [sx, sy] = this.wp(x, y); this.add({ kind: 'ring', x: sx, y: sy, r0: 4, r1: big ? 46 : 30, w: w || 2, life: 0.55, color }); }
    sparkles(x, y, color, n) { const [sx, sy] = this.wp(x, y); for (let i = 0; i < n; i++) this.add({ kind: 'sparkle', x: sx + (Math.random() - 0.5) * 22, y: sy - 4 - Math.random() * 24, vx: (Math.random() - 0.5) * 20, vy: -20 - Math.random() * 25, g: 20, life: 0.8 + Math.random() * 0.5, color }); }
    sparks(sx, sy, color, n, dirx) { for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.4 + (dirx || 0) * 0.6; const v = 60 + Math.random() * 70; this.add({ kind: 'spark', x: sx, y: sy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 220, life: 0.35 + Math.random() * 0.25, color }); } }
    confetti(x, y) { const [sx, sy] = this.wp(x, y); const cs = ['#ff5a5a', '#ffd84a', '#5ad0ff', '#7ee06a', '#d07aff', '#ffffff']; for (let i = 0; i < 34; i++) { const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.8, v = 70 + Math.random() * 90; this.add({ kind: 'confetti', x: sx, y: sy - 20, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 140, drag: 1.2, life: 1.4 + Math.random() * 0.6, color: cs[i % cs.length], rot: Math.random() * 6, vr: (Math.random() - 0.5) * 16 }); } }
    healFx(x, y, n) { const [sx, sy] = this.wp(x, y); for (let i = 0; i < Math.min(8, 2 + n); i++) this.add({ kind: 'plus', x: sx + (Math.random() - 0.5) * 18, y: sy - 8 - Math.random() * 18, vy: -18 - Math.random() * 10, life: 0.9 + Math.random() * 0.4, color: '#7ee06a' }); }
    explosion(sx, sy, big) {
      this.add({ kind: 'flash', x: sx, y: sy - 10, r: big ? 34 : 22, life: 0.22, color: '#fff2b0' });
      for (let i = 0; i < (big ? 14 : 8); i++) { const a = Math.random() * Math.PI * 2, v = 20 + Math.random() * 40; this.add({ kind: 'fireball', x: sx, y: sy - 10, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.6 - 15, drag: 3, life: 0.45 + Math.random() * 0.3, color: i % 3 ? '#ff8a1a' : '#ffd04a' }); }
      for (let i = 0; i < (big ? 8 : 5); i++) this.add({ kind: 'smoke', x: sx + (Math.random() - 0.5) * 20, y: sy - 12 - Math.random() * 10, vx: (Math.random() - 0.5) * 10, vy: -14 - Math.random() * 10, life: 1 + Math.random() * 0.6, color: 'rgba(90,90,96,0.55)', alpha: 0.6, grow: 6 });
      this.sparks(sx, sy - 10, '#ffd04a', big ? 10 : 6);
      this.add({ kind: 'ring', x: sx, y: sy, r0: 6, r1: big ? 50 : 34, w: 2.5, life: 0.4, color: 'rgba(255,220,150,0.9)' });
      this.shake = Math.max(this.shake, big ? 7 : 4);
    }
    // a spell's wind-up: a rune circle under the caster, motes drawn in to a glowing orb at the hands
    castFx(sx, sy, color, dur, kind, dirx) {
      if (!this.fxOn) { this.add({ kind: 'flash', x: sx, y: sy - 22, r: 10, life: dur, color }); return; }
      const hx = sx + (dirx || 1) * 4, hy = sy - 25;
      this.add({ kind: 'castcircle', x: sx, y: sy + 1, r: 14, life: dur + 0.25, color, ph: Math.random() * 6 });
      this.add({ kind: 'orb', x: hx, y: hy, r: kind === 'fire' ? 6 : 5, life: dur + 0.05, color: kind === 'fire' ? '#ffb02e' : kind === 'thorn' ? '#8ae05a' : kind === 'web' ? '#f4f4f4' : color });
      const n = kind === 'web' ? 6 : 12;
      for (let i = 0; i < n; i++) { const an = Math.random() * Math.PI * 2, rr = 16 + Math.random() * 12; this.add({ kind: 'mote', x0: sx + Math.cos(an) * rr, y0: sy - 12 + Math.sin(an) * rr * 0.6, x: 0, y: 0, tx: hx, ty: hy, delay: Math.random() * dur * 0.45, life: dur * 0.95, color: kind === 'fire' ? (i % 2 ? '#ff8a1a' : '#ffd04a') : kind === 'thorn' ? '#9aff5a' : color }); }
      if (kind === 'zap') for (let i = 0; i < 3; i++) this.add({ kind: 'arc', x: hx, y: hy, r: 9, delay: dur * (0.3 + i * 0.2), life: dur * (0.3 + i * 0.2) + 0.12, color: '#e8f6ff' });
      if (this.sound) { const [pn, vl] = this.sndAt(sx, sy); SL.sfx('cast', pn, vl * 0.8); }
    }
    // what a spell leaves where it struck
    afterFx(kind, sx, sy, color) {
      this.add({ kind: 'glyph', x: sx, y: sy + 1, r: 15, life: 1.5, color, ph: Math.random() * 6 });
      if (kind === 'fire') {
        this.add({ kind: 'scorch', x: sx, y: sy + 1, r: 13, life: 2.4 });
        for (let i = 0; i < 12; i++) this.add({ kind: 'ember', x: sx + (Math.random() - 0.5) * 20, y: sy - 4 - Math.random() * 8, vx: (Math.random() - 0.5) * 8, vy: -16 - Math.random() * 14, delay: Math.random() * 0.8, life: 1.4 + Math.random() * 0.6, color: Math.random() < 0.5 ? '#ff6a1a' : '#ffd04a', world: true });
      } else if (kind === 'zap') {
        for (let i = 0; i < 5; i++) this.add({ kind: 'arc', x: sx + (Math.random() - 0.5) * 14, y: sy - 8 - Math.random() * 14, r: 10, delay: i * 0.12, life: i * 0.12 + 0.12, color: '#e8f6ff' });
        this.add({ kind: 'scorch', x: sx, y: sy + 1, r: 9, life: 1.4 });
      } else if (kind === 'thorn') {
        for (let i = 0; i < 6; i++) { const an = i / 6 * Math.PI * 2; this.add({ kind: 'vine', x: sx + Math.cos(an) * 9, y: sy + 1 + Math.sin(an) * 4.5, h: 8 + Math.random() * 6, lean: Math.cos(an) * 3, life: 1.3, color: '#4a8a2a' }); }
      } else if (kind === 'web') {
        this.add({ kind: 'webmark', x: sx, y: sy - 6, r: 13, life: 1.8, color: '#f4f4f4' });
      } else {
        this.add({ kind: 'ring', x: sx, y: sy - 2, r0: 6, r1: 26, w: 1.6, delay: 0.18, life: 0.75, color });
        for (let i = 0; i < 10; i++) this.add({ kind: 'sparkle', x: sx + (Math.random() - 0.5) * 18, y: sy - 4 - Math.random() * 10, vy: -14 - Math.random() * 12, delay: 0.1 + Math.random() * 0.6, life: 1.3, color });
      }
    }
    // the doomsday weapon falls on a city: a lock-on, the strike, a blast that flattens it
    doomFx(x, y, style, color) {
      const [sx, sy] = this.wp(x, y), sp = this.speed();
      this.add({ kind: 'target', x: sx, y: sy, r: 30, life: 0.9 / sp, color: '#ff3a2a' });
      this.add({ kind: 'dim', x: sx, y: sy, r: 260, life: 2.4 / sp, alpha: 0.45 });
      if (style === 'beam') this.add({ kind: 'beam', x: sx, y: sy, delay: 0.7 / sp, life: 1.45 / sp, color: color || '#ff5a3a' });
      else if (style === 'lightning' || style === 'void') this.add({ kind: style === 'void' ? 'voidfall' : 'stormfall', x: sx, y: sy, delay: 0.6 / sp, life: 1.3 / sp, color: color || (style === 'void' ? '#b05aff' : '#e8f6ff') });
      else if (style === 'stomp') this.add({ kind: 'foot', x: sx, y: sy, delay: 0.55 / sp, life: 1.5 / sp });
      else this.add({ kind: 'meteor', x: sx, y: sy, delay: 0.5 / sp, life: 1.05 / sp });
      if (this.sound) SL.sfx('doom');
      return new Promise(res => setTimeout(() => {
        // the blast
        for (let i = 0; i < 3; i++) this.add({ kind: 'ring', x: sx, y: sy, r0: 8, r1: 70 + i * 30, w: 4 - i, delay: i * 0.12, life: 0.7 + i * 0.15, color: i ? 'rgba(255,200,120,0.8)' : '#fff6d0' });
        this.add({ kind: 'flash', x: sx, y: sy - 16, r: 70, life: 0.45, color: '#fff6d0' });
        this.explosion(sx, sy, true); this.explosion(sx - 14, sy + 4, true); this.explosion(sx + 14, sy - 3, true);
        for (let i = 0; i < 16; i++) this.add({ kind: 'smoke', x: sx + (Math.random() - 0.5) * 50, y: sy - 10 - Math.random() * 20, vx: (Math.random() - 0.5) * 16, vy: -10 - Math.random() * 14, life: 2.2 + Math.random(), color: 'rgba(60,54,50,0.6)', alpha: 0.7, grow: 10 });
        this.add({ kind: 'scorch', x: sx, y: sy + 1, r: 30, life: 4 });
        this.shake = Math.max(this.shake, 14);
        res();
      }, ((style === 'beam' ? 0.95 : style === 'stomp' ? 0.95 : 1.0) / sp) * 1000));
    }
    soul(sx, sy, color) { this.add({ kind: 'soul', x: sx, y: sy - 18, vy: -24, life: 1.3, color: color || '#e8f4ff', ph: Math.random() * 6 }); }

    // what each projectile looks like on impact
    impactFx(kind, sx, sy, color, dirx) {
      if (this.sound && SL.sfxShot) { const [pn, vl] = this.sndAt(sx, sy); SL.sfxShot(kind, 'hit', pn, vl); }
      switch (kind) {
        case 'rock': case 'stone': this.sparks(sx, sy - 10, '#a89a88', kind === 'rock' ? 10 : 5, dirx); this.puffs(sx, sy, 'rgba(200,184,160,0.75)', kind === 'rock' ? 8 : 4); if (kind === 'rock') this.shake = Math.max(this.shake, 5); break;
        case 'ball': case 'shell': case 'bombshell': this.explosion(sx, sy, kind !== 'ball'); break;
        case 'fire': this.explosion(sx, sy, false); break;
        case 'magic': case 'zap': this.add({ kind: 'flash', x: sx, y: sy - 14, r: 22, life: 0.25, color }); this.add({ kind: 'ring', x: sx, y: sy - 4, r0: 4, r1: 30, w: 2.5, life: 0.4, color }); for (let i = 0; i < 10; i++) this.add({ kind: 'sparkle', x: sx, y: sy - 14, vx: (Math.random() - 0.5) * 90, vy: (Math.random() - 0.5) * 70, drag: 3, life: 0.5, color }); break;
        case 'web': for (let i = 0; i < 6; i++) this.add({ kind: 'spark', x: sx, y: sy - 14, vx: (Math.random() - 0.5) * 60, vy: (Math.random() - 0.5) * 40, drag: 4, life: 0.5, color: '#f4f4f4' }); break;
        case 'thorn': case 'dart': this.sparks(sx, sy - 12, '#9aff5a', 6, dirx); break;
        default: this.sparks(sx, sy - 12, '#fff2c0', 7, dirx);
      }
    }

    // =================== per-frame update ===================
    step(now) {
      const dt = Math.max(0, Math.min(0.05, (now - this.last) / 1000)); this.last = now; this.t += dt; this.dt = dt;
      const t = this.t, g = this.g;
      if (this.zoomGoal) { const zg = this.zoomGoal, k = Math.min(1, dt * 14), nz = this.cam.z + (zg.z - this.cam.z) * k; this.zoomAt(nz / this.cam.z, zg.sx, zg.sy); if (Math.abs(zg.z - this.cam.z) < 0.002 * zg.z) { this.zoomAt(zg.z / this.cam.z, zg.sx, zg.sy); this.zoomGoal = null; } }
      if (this.camTarget) { this.cam.x += (this.camTarget[0] - this.cam.x) * Math.min(1, dt * 7); this.cam.y += (this.camTarget[1] - this.cam.y) * Math.min(1, dt * 7); if (Math.hypot(this.camTarget[0] - this.cam.x, this.camTarget[1] - this.cam.y) < 1) this.camTarget = null; }
      this.shake *= Math.exp(-dt * 9); if (this.shake < 0.05 || SL.settings.reduceMotion) this.shake = 0;
      this.offsets = {}; this.poses = {};
      if (g) this.watch();
      for (const a of this.anims) {
        if (a.type === 'move') this.stepMove(a);
        else if (a.type === 'attack') this.stepAttack(a);
      }
      this.anims = this.anims.filter(a => {
        if (t - a.t0 >= a.dur) { if (a.type === 'move' && G.unit(g, a.uid)) { this.uf(a.uid).land = t; const e = a.path[a.path.length - 1]; if (e) this.dust(e[0], e[1], 4); } a.done && a.done(); return false; }
        return true;
      });
      this.ghosts = this.ghosts.filter(gh => t < (gh.dieAt != null ? gh.dieAt + 0.75 : gh.t0 + gh.dur));
      for (const p of this.particles) {
        p.age += dt;
        if (p.drag) { const d = Math.exp(-p.drag * dt); p.vx *= d; p.vy *= d; }
        if (p.g) p.vy += p.g * dt;
        p.x += (p.vx || 0) * dt; p.y += (p.vy || 0) * dt;
        if (p.vr) p.rot += p.vr * dt;
      }
      this.particles = this.particles.filter(p => p.age < p.life);
      this.projectiles = this.projectiles.filter(p => t < p.t0 + p.dur);
      if (g) { this.ambient(dt); this.weather(dt); }
    }
    stepMove(a) {
      const g = this.g, n = a.path.length - 1;
      if (n <= 0) return;
      const k = cl((this.t - a.t0) / a.dur, 0, 1);
      const f = k * n, i = Math.min(n - 1, Math.floor(f)), r = f - i;
      const [x0, y0] = a.path[i], [x1, y1] = a.path[i + 1];
      const er = E.inOut(r);
      this.offsets[a.uid] = { x: x0 + (x1 - x0) * er, y: y0 + (y1 - y0) * er, flip: x1 - y1 < x0 - y0 || (x1 - y1 === x0 - y0 && this.lastFlip(a.uid)) };
      const u = G.unit(g, a.uid);
      if (u && u.boat) {
        this.poses[a.uid] = { lean: 0.05 };
        if (Math.random() < 0.5) { const [sx, sy] = this.wp(this.offsets[a.uid].x, this.offsets[a.uid].y); this.add({ kind: 'bubble', x: sx - (x1 - x0 - (y1 - y0)) * 8, y: sy, vx: (Math.random() - 0.5) * 10, vy: -4, life: 0.6, color: '#e8fbff' }); }
      } else {
        const tl = G.T(g, x1, y1), up = tl && (tl.t === 'mountain') ? 1.8 : 1;
        this.poses[a.uid] = { hop: Math.sin(r * Math.PI) * 5 * up, walkPh: f * Math.PI * 2, walkAmp: 1, lean: 0.07, squash: r < 0.12 ? -0.06 : 0 };
      }
      if (i !== a.seg) {
        if (a.seg >= 0 && !(u && u.boat)) this.dust(x0, y0, 3);
        a.seg = i;
        if (u) this.uSound('step', u.type, u.owner, u.boat, x1, y1, 0.8);
      }
      // a second footfall mid-tile for anything on legs
      if (u && !u.boat && r > 0.5 && a.half !== i) { a.half = i; const fam = this.famOf(u.type, u.owner, u.boat); if (fam !== 'wing' && fam !== 'serpent' && fam !== 'spirit' && fam !== 'swim') this.uSound('step', u.type, u.owner, u.boat, x1, y1, 0.55); }
    }
    lastFlip(id) { const f = this.ufx.get(id); return f && f.flip; }
    stepAttack(a) {
      const r = a.res, e = this.t - a.t0, sp = this.speed();
      const vx = r.dx - r.ax, vy = r.dy - r.ay, len = Math.hypot(vx, vy) || 1, ux = vx / len, uy = vy / len;
      const flipA = (r.dx - r.dy) < (r.ax - r.ay), flipD = (r.ax - r.ay) < (r.dx - r.dy);
      const [asx, asy] = this.wp(r.ax, r.ay), [dsx, dsy] = this.wp(r.dx, r.dy);
      const dirx = Math.sign(dsx - asx);
      // ---- attacker ----
      let L = 0, arm = 0, lean = 0, hop = 0, sq = 0;
      if (r.converted) {
        const k = cl(e / a.wind, 0, 1); arm = -1.4 * Math.sin(k * Math.PI); hop = Math.sin(k * Math.PI) * 4;
      } else if (!a.ranged) {
        if (e < a.wind) { const k = E.out(e / a.wind); L = -0.1 * k; arm = -1.8 * k; lean = -0.22 * k; sq = 0.06 * k; }
        else if (e < a.impact) { const k = (e - a.wind) / (a.impact - a.wind); L = -0.1 + 0.55 * E.inOut(k); arm = -1.8 + 3 * k; lean = -0.22 + 0.45 * k; hop = Math.sin(k * Math.PI) * 4; }
        else { const k = E.out(cl((e - a.impact) / (0.28 / sp), 0, 1)); L = 0.45 * (1 - k); arm = 1.2 * (1 - k); lean = 0.23 * (1 - k); sq = -0.08 * (1 - k); }
      } else if (a.spell) { // arms up, rising on the gathered power, then thrown forward
        if (e < a.wind) { const k = E.out(e / a.wind); arm = -2.3 * k; lean = -0.08 * k; hop = 3 * k + Math.sin(e * 30) * 0.4 * k; sq = -0.05 * k; }
        else { const k = E.out(cl((e - a.wind) / (0.32 / sp), 0, 1)); arm = -2.3 + 3.3 * k - 1 * k * k; hop = 3 * (1 - k); lean = 0.16 * Math.sin(k * Math.PI); }
      } else {
        if (e < a.wind) { const k = E.out(e / a.wind); arm = -0.9 * k; lean = -0.12 * k; sq = 0.04 * k; }
        else { const k = E.out(cl((e - a.wind) / (0.3 / sp), 0, 1)); arm = -0.9 * (1 - k); L = -0.09 * Math.sin(k * Math.PI); lean = -0.12 * (1 - k) - 0.1 * Math.sin(k * Math.PI); }
      }
      // attacker gets hit by retaliation
      let aFlash = 0, aKb = 0;
      if (a.retImpact != null && e >= a.retImpact) { const k = cl((e - a.retImpact) / (0.3 / sp), 0, 1); aFlash = 1 - k; aKb = -0.14 * (1 - E.out(k)); sq += -0.1 * (1 - k); }
      let ax = r.ax + ux * (L + aKb), ay = r.ay + uy * (L + aKb);
      if (r.advanced && e > a.impact + 0.12 / sp) {
        const k = E.inOut(cl((e - a.impact - 0.12 / sp) / (0.26 / sp), 0, 1));
        ax = ax + (r.dx - ax) * k; ay = ay + (r.dy - ay) * k; hop = Math.max(hop, Math.sin(k * Math.PI) * 5);
      }
      this.offsets[a.aKey] = { x: ax, y: ay, flip: flipA };
      this.poses[a.aKey] = { arm, lean, hop, squash: sq, flash: aFlash };
      // ---- defender ----
      let dArm = 0, dLean = 0, dHop = 0, dSq = 0, dFlash = 0, dL = 0;
      if (e >= a.impact && !r.converted) { const k = cl((e - a.impact) / (0.32 / sp), 0, 1); dFlash = 1 - k; dL = 0.15 * (1 - E.out(k)); dSq = -0.12 * (1 - k); }
      if (r.converted && e >= a.wind) { const k = cl((e - a.wind) / (0.5 / sp), 0, 1); dHop = Math.sin(k * Math.PI) * 6; dFlash = (1 - k) * 0.6; }
      if (a.retStart != null && e >= a.retStart) {
        const rs = e - a.retStart;
        if (!a.retRanged) {
          if (rs < a.retWind) { const k = E.out(rs / a.retWind); dL -= 0.08 * k; dArm = -1.6 * k; dLean = -0.2 * k; }
          else if (e < a.retImpact) { const k = (e - a.retStart - a.retWind) / Math.max(0.001, a.retImpact - a.retStart - a.retWind); dL += -0.08 + 0.5 * E.inOut(k); dArm = -1.6 + 2.7 * k; dLean = -0.2 + 0.4 * k; dHop = Math.sin(k * Math.PI) * 3; }
          else { const k = E.out(cl((e - a.retImpact) / (0.25 / sp), 0, 1)); dL += 0.42 * (1 - k); dArm = 1.1 * (1 - k); dLean = 0.2 * (1 - k); }
        } else {
          if (rs < a.retWind) { const k = E.out(rs / a.retWind); dArm = -0.9 * k; dLean = -0.12 * k; }
          else { const k = E.out(cl((rs - a.retWind) / (0.3 / sp), 0, 1)); dArm = -0.9 * (1 - k); }
        }
      }
      let dx0 = r.dx, dy0 = r.dy;
      if (r.pushed && a.pushAt != null && e >= a.pushAt) { // shoved back or hooked in: slide to the new tile with a stumble
        const k = E.inOut(cl((e - a.pushAt) / (0.26 / sp), 0, 1)); dx0 += (r.pushed.x - r.dx) * k; dy0 += (r.pushed.y - r.dy) * k; dHop = Math.max(dHop, Math.sin(k * Math.PI) * 4); dSq -= Math.sin(k * Math.PI) * 0.06;
        if (!a.fired.push) { a.fired.push = true; this.burst(r.dx, r.dy, '#ffe0a0', r.pushed.hook ? 'Hooked!' : 'Shoved!'); this.dust(r.dx, r.dy, 6); }
      }
      this.offsets[a.dKey] = { x: dx0 - ux * dL, y: dy0 - uy * dL, flip: flipD };
      this.poses[a.dKey] = { arm: dArm, lean: dLean, hop: dHop, squash: dSq, flash: dFlash };
      this.uf(a.aKey).flip = flipA; this.uf(a.dKey).flip = flipD;
      // ---- one-shot events ----
      const F = a.fired, sk = this.skinOf(r.aSnap.owner);
      const pcol = sk.pcol || sk.aura || U.shade(sk.secondary, 0.2);
      if (a.spell && !F.cast) { F.cast = true; this.castFx(asx, asy, pcol, a.wind, a.proj, dirx); }
      if (a.retSpell && !F.rcast && a.retStart != null && e >= a.retStart) { F.rcast = true; const sd0 = this.skinOf(r.dSnap.owner); this.castFx(dsx, dsy, sd0.pcol || sd0.aura || U.shade(sd0.secondary, 0.2), a.retWind, a.retProj, -dirx); }
      if (a.ranged && !F.rel && e >= a.wind) { F.rel = true; this.launch(a.proj, r.ax, r.ay, r.dx, r.dy, a.flight, pcol); }
      if (!F.imp && e >= a.impact) {
        F.imp = true;
        if (r.converted) {
          for (let i = 0; i < 18; i++) { const an = i / 18 * Math.PI * 2; this.add({ kind: 'sparkle', x: dsx + Math.cos(an) * 16, y: dsy - 14 + Math.sin(an) * 8, vx: -Math.sin(an) * 40, vy: Math.cos(an) * 20 - 10, drag: 2, life: 0.8, color: '#d0a0ff' }); }
          this.burst(r.dx, r.dy, '#d0a0ff', 'Converted!');
          if (this.sound && SL.unitSound) { const [pn, vl] = this.sndAt(dsx, dsy); SL.unitSound('voice', 'spirit', pn, vl); }
        } else {
          this.burst(r.dx, r.dy, '#ff5040', '-' + r.dmg);
          if (a.ranged) { this.impactFx(a.proj, dsx, dsy, pcol, dirx); if (a.spell) this.afterFx(a.proj, dsx, dsy, pcol); }
          else { this.add({ kind: 'slash', x: dsx, y: dsy - 14, life: 0.25, color: sk.hit || '#ffffff', dir: dirx || 1 }); this.sparks(dsx, dsy - 12, sk.hit ? U.shade(sk.hit, 0.25) : '#fff2c0', 6, dirx); if (this.sound && SL.sfxMelee) { const [pn, vl] = this.sndAt(dsx, dsy); SL.sfxMelee(r.aSnap.type, this.fid(r.aSnap.owner), r.dmg, pn, vl); } }
          this.uSound(r.killed ? 'death' : 'hurt', r.dSnap.type, r.dSnap.owner, r.dSnap.boat, r.dx, r.dy, r.killed ? 1 : 0.7);
          this.shake = Math.max(this.shake, Math.min(6, 1 + r.dmg * 0.45));
          for (const s of r.splash || []) { this.burst(s.x, s.y, '#ff8040', '-' + s.dmg); this.ring(s.x, s.y, 'rgba(255,170,80,0.9)', 2); }
          if (r.drained) this.burst(r.ax, r.ay, '#ffd23f', '+1★');
          if (r.killed) { this.soul(dsx, dsy, this.skinOf(r.dSnap.owner).aura); this.dust(r.dx, r.dy, 8); }
        }
      }
      if (a.retRanged && !F.rrel && a.retStart != null && e >= a.retStart + a.retWind) {
        F.rrel = true; const sd = this.skinOf(r.dSnap.owner);
        this.launch(a.retProj, r.dx, r.dy, r.ax, r.ay, a.retFlight, sd.pcol || sd.aura || U.shade(sd.secondary, 0.2));
      }
      if (a.retImpact != null && !F.rimp && e >= a.retImpact) {
        F.rimp = true; this.burst(r.ax, r.ay, '#ffb040', '-' + r.ret);
        if (a.retRanged) { this.impactFx(a.retProj, asx, asy, '#ffffff', -dirx); if (a.retSpell) { const sd1 = this.skinOf(r.dSnap.owner); this.afterFx(a.retProj, asx, asy, sd1.pcol || sd1.aura || '#d0e8ff'); } }
        else { const sdk = this.skinOf(r.dSnap.owner); this.add({ kind: 'slash', x: asx, y: asy - 14, life: 0.25, color: sdk.hit || '#ffe0b0', dir: -dirx || -1 }); this.sparks(asx, asy - 12, sdk.hit ? U.shade(sdk.hit, 0.25) : '#fff2c0', 5, -dirx); if (this.sound && SL.sfxMelee) { const [pn, vl] = this.sndAt(asx, asy); SL.sfxMelee(r.dSnap.type, this.fid(r.dSnap.owner), r.ret, pn, vl); } }
        this.uSound(r.died ? 'death' : 'hurt', r.aSnap.type, r.aSnap.owner, r.aSnap.boat, r.ax, r.ay, r.died ? 1 : 0.7);
        this.shake = Math.max(this.shake, Math.min(5, 1 + r.ret * 0.4));
        if (r.died) { this.soul(asx, asy, this.skinOf(r.aSnap.owner).aura); this.dust(r.ax, r.ay, 8); }
      }
    }
    launch(kind, x0, y0, x1, y1, dur, color) {
      const [sx, sy] = this.wp(x0, y0), [ex, ey] = this.wp(x1, y1);
      this.projectiles.push({ kind, sx, sy: sy - 18, ex, ey: ey - 13, t0: this.t, dur: Math.max(0.05, dur), color, arc: ARC[kind] != null ? ARC[kind] : 16 });
      if (this.sound && SL.sfxShot) { const [pn, vl] = this.sndAt(sx, sy); SL.sfxShot(kind, 'launch', pn, vl); }
      if (kind === 'bullet' || kind === 'ball') { this.add({ kind: 'flash', x: sx + Math.sign(ex - sx) * 10, y: sy - 18, r: 10, life: 0.12, color: '#ffe8a0' }); this.add({ kind: 'smoke', x: sx + Math.sign(ex - sx) * 10, y: sy - 18, vy: -10, life: 0.8, color: 'rgba(200,200,200,0.6)', alpha: 0.6, grow: 4 }); }
      if (kind === 'rock' || kind === 'shell') this.puffs(sx, sy, 'rgba(220,210,190,0.6)', 3);
    }

    // =================== state watcher: animates anything that changed ===================
    canSee(x, y) { return this.viewer == null || (this.viewer >= 0 && G.explored(this.g, this.viewer, x, y) && G.tileVisible(this.g, this.viewer, x, y)); }
    busyWith(id) { for (const a of this.anims) if (a.type === 'attack' && (a.aKey === id || a.dKey === id || (a.res.splash || []).some(s => s.id === id))) return true; return false; }
    watch() {
      const g = this.g, t = this.t;
      const first = !this.snap || this.snap.g !== g || this.snap.viewer !== this.viewer;
      if (first) this.snap = { g, viewer: this.viewer, units: new Map(), cities: new Map(), n: -1 };
      const S = this.snap;
      const seen = new Set();
      for (const u of g.units) {
        seen.add(u.id);
        const p = S.units.get(u.id);
        if (!p) {
          S.units.set(u.id, { hp: u.hp, pr: u.promos.length, boat: u.boat || null });
          if (!first && this.canSee(u.x, u.y)) { this.uSound('spawn', u.type, u.owner, u.boat, u.x, u.y); this.uf(u.id).spawn = t; this.ring(u.x, u.y, 'rgba(255,255,255,0.9)', 2); this.dust(u.x, u.y, 8); this.sparkles(u.x, u.y, this.ownerColor(u.owner), 6); }
          continue;
        }
        if (!first && this.canSee(u.x, u.y) && !this.busyWith(u.id)) {
          if (u.hp > p.hp + 0.01) { this.healFx(u.x, u.y, u.hp - p.hp); this.uSound('heal', u.type, u.owner, u.boat, u.x, u.y, 0.8); }
          else if (u.hp < p.hp - 0.01) { const f = this.uf(u.id); f.flashAt = t; if (!this.anims.length) { this.burst(u.x, u.y, '#9aff5a', '-' + Math.round(p.hp - u.hp)); this.uSound('hurt', u.type, u.owner, u.boat, u.x, u.y, 0.7); } }
          if ((u.boat || null) !== p.boat) this.wSound(u.boat ? 'embark' : 'land', u.x, u.y);
          if (u.promos.length > p.pr) { this.uSound('promote', u.type, u.owner, u.boat, u.x, u.y); this.uf(u.id).jump = t; this.ring(u.x, u.y, '#ffd84a', 3, true); this.sparkles(u.x, u.y, '#ffe680', 16); }
        }
        p.hp = u.hp; p.pr = u.promos.length; p.boat = u.boat || null;
      }
      if (S.units.size !== seen.size) for (const id of [...S.units.keys()]) if (!seen.has(id)) S.units.delete(id);
      for (const c of g.cities) {
        const p = S.cities.get(c.id);
        const nb = Object.keys(c.upgrades).length;
        if (!p) { S.cities.set(c.id, { lv: c.level, own: c.owner, w: c.wonder || null, nb }); if (!first && this.canSee(c.x, c.y)) { this.wSound('found', c.x, c.y); this.cf(c.id).rise = t; this.dust(c.x, c.y, 16); this.ring(c.x, c.y, '#ffe680', 3, true); } continue; }
        if (!first && this.canSee(c.x, c.y)) {
          if ((c.wonder || null) !== p.w && c.wonder) { this.wSound('wonder', c.x, c.y); this.cf(c.id).bump = t; this.confetti(c.x, c.y); this.ring(c.x, c.y, '#ffe680', 4, true); }
          if (c.level > p.lv) { this.wSound('grow', c.x, c.y); this.wSound('pop', c.x, c.y, 0.7); this.cf(c.id).bump = t; this.confetti(c.x, c.y); this.ring(c.x, c.y, '#ffe680', 3, true); }
          if (nb > p.nb && c.owner === p.own) { this.wSound('build', c.x, c.y); this.cf(c.id).bump = t; this.dust(c.x, c.y, 12); this.sparkles(c.x, c.y, '#ffe680', 10); }
          if (c.owner !== p.own) { this.wSound('seize', c.x, c.y); this.cf(c.id).bump = t; this.ring(c.x, c.y, c.owner >= 0 ? this.ownerColor(c.owner) : '#fff', 4, true); this.dust(c.x, c.y, 14); this.shake = Math.max(this.shake, 3); const [sx, sy] = this.wp(c.x, c.y); this.sparks(sx, sy - 16, c.owner >= 0 ? this.ownerColor(c.owner) : '#fff', 14); }
        }
        p.lv = c.level; p.own = c.owner; p.w = c.wonder || null; p.nb = nb;
      }
      const T = g.map.tiles, n = T.length, w = g.map.w;
      const vp = this.viewer != null && this.viewer >= 0 ? g.players[this.viewer] : null;
      if (first || S.n !== n) {
        S.n = n; S.bio = T.map(x => x.biome); S.imp = T.map(x => x.imp || ''); S.res = T.map(x => x.res || ''); S.road = T.map(x => !!x.road); S.wall = T.map(x => x.wall != null ? x.wall : -9); S.ruin = T.map(x => !!x.ruin); S.camp = T.map(x => !!x.camp);
        S.exp = vp ? T.map((_, i) => !!vp.explored[i]) : null;
        return;
      }
      for (let i = 0; i < n; i++) {
        const tl = T[i], x = i % w, y = (i / w) | 0;
        const imp = tl.imp || '';
        if (imp !== S.imp[i]) { if (imp && this.canSee(x, y)) { this.impFx.set(i, t); this.dust(x, y, 10); this.wSound('build', x, y); } S.imp[i] = imp; }
        const res = tl.res || '';
        if (res !== S.res[i]) { if (!res && S.res[i] && this.canSee(x, y)) { this.wSound('harvest', x, y); this.sparkles(x, y, '#c8ff8a', 12); this.ring(x, y, 'rgba(200,255,160,0.9)', 2); } S.res[i] = res; }
        if (!!tl.road !== S.road[i]) { if (tl.road && this.canSee(x, y)) { this.dust(x, y, 6); this.wSound('road', x, y); } S.road[i] = !!tl.road; }
        { const wv = tl.wall != null ? tl.wall : -9; if (wv !== S.wall[i]) { if (this.canSee(x, y)) { if (wv === -9) { this.wSound('raze', x, y); this.dust(x, y, 14); this.burst(x, y, '#e0d0b0', 'Breached!'); } else { this.impFx.set(i, t); this.dust(x, y, 10); this.wSound('build', x, y); } } S.wall[i] = wv; } }
        if (!!tl.camp !== S.camp[i]) { if (!tl.camp && this.canSee(x, y)) { this.wSound('raze', x, y); this.explosion(...this.wp(x, y), false); this.dust(x, y, 12); } S.camp[i] = !!tl.camp; }
        if (!!tl.ruin !== S.ruin[i]) { if (!tl.ruin && this.canSee(x, y)) { this.wSound('ruin', x, y); this.dust(x, y, 12); this.sparkles(x, y, '#ffe680', 16); } S.ruin[i] = !!tl.ruin; }
        // land changing hands remakes itself in a wave that rolls out from the city
        if (tl.biome !== S.bio[i]) {
          if (this.canSee(x, y) && SL.settings.reduceMotion !== true) {
            const c = tl.terr >= 0 ? G.city(g, tl.terr) : null, d = c ? U.dist(x, y, c.x, c.y) : 0;
            this.tfx.set(i, { from: S.bio[i], t0: t + 0.35 + d * 0.22 + Math.random() * 0.08 });
            if (!this.tfxSndT || t - this.tfxSndT > 1) { this.tfxSndT = t; this.wSound('grow', x, y, 0.6); }
          }
          S.bio[i] = tl.biome;
        }
        if (S.exp) { const ex = !!vp.explored[i]; if (ex !== S.exp[i]) { if (ex) { this.reveal.set(i, t + Math.random() * 0.18); if (t - this.revealSndT > 0.8) { this.revealSndT = t; this.wSound('reveal', x, y); } } S.exp[i] = ex; } }
      }
    }

    // =================== ambient life ===================
    ambient(dt) {
      if (!this.fxOn) return;
      const t = this.t;
      // birds
      this.nextBird -= dt;
      if (this.nextBird <= 0 && this.birds.length < 8) {
        this.nextBird = 7 + Math.random() * 9;
        const [cx, cy] = [this.cam.x, this.cam.y], hw = this.W / 2 / this.cam.z, hh = this.H / 2 / this.cam.z;
        const dir = Math.random() < 0.5 ? 1 : -1, y0 = cy - hh * 0.6 + Math.random() * hh, n = 3 + (Math.random() * 3 | 0);
        for (let i = 0; i < n; i++) this.birds.push({ x: cx - dir * (hw + 40 + i * 14), y: y0 + Math.abs(i - n / 2) * 8 + i * 3, vx: dir * (38 + Math.random() * 6), vy: -3 + Math.random() * 6, ph: Math.random() * 6, life: (hw * 2 + 140) / 38 });
      }
      for (const b of this.birds) { b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt; }
      this.birds = this.birds.filter(b => b.life > 0);
      for (const c of this.clouds) { c.x += c.v * dt / 800; if (c.x > 1.3) { c.x = -0.3; c.y = Math.random(); } }
      // fish jumps / chimney smoke spawn from the visible list built during render
      this.nextFish -= dt;
      if (this.nextFish <= 0 && this.fishSpots && this.fishSpots.length) {
        this.nextFish = 1.2 + Math.random() * 2;
        const [sx, sy] = this.fishSpots[(Math.random() * this.fishSpots.length) | 0];
        const d = Math.random() < 0.5 ? 1 : -1;
        this.add({ kind: 'fish', x: sx - d * 8, y: sy + 4, vx: d * 26, vy: -48, g: 120, life: 0.8, color: '#f0a040' });
        this.add({ kind: 'ring', x: sx - d * 8, y: sy + 5, r0: 2, r1: 12, w: 1.2, life: 0.5, color: 'rgba(232,248,255,0.9)', flat: true });
        this.add({ kind: 'ring', x: sx + d * 13, y: sy + 5, r0: 2, r1: 12, w: 1.2, life: 0.5, color: 'rgba(232,248,255,0.9)', flat: true, delay: 0.75 });
      }
      // now and then a unit near the middle of the screen makes a noise of its own when you are zoomed in
      this.nextVoice -= dt;
      if (this.nextVoice <= 0) {
        this.nextVoice = 6 + Math.random() * 8;
        if (this.sound && this.cam.z >= 1.3 && !this.anims.length) {
          const g = this.g, near = g.units.filter(u => !G.hidden(g, this.viewer, u) && (this.viewer == null || this.canSee(u.x, u.y)) && (() => { const [sx, sy] = this.toScreen(u.x, u.y); return Math.abs(sx - this.W / 2) < this.W * 0.35 && Math.abs(sy - this.H / 2) < this.H * 0.35; })());
          if (near.length) { const u = near[(Math.random() * near.length) | 0]; this.uSound('voice', u.type, u.owner, u.boat, u.x, u.y, 0.32); this.uf(u.id).pick = this.t; }
        }
      }
      if (this.stormSpots) for (const [sx, sy] of this.stormSpots) if (Math.random() < dt * 0.25) {
        this.add({ kind: 'flash', x: sx, y: sy - 30, r: 60, life: 0.18, color: 'rgba(220,235,255,0.9)', world: true });
        this.add({ kind: 'bolt', x: sx + (Math.random() - 0.5) * 20, y: sy - 40, life: 0.22, world: true });
        if (this.sound && SL.sfx) { const [pn, vl] = this.sndAt(sx, sy); SL.sfx('thunder', pn, vl); }
      }
      if (this.smokeSpots) for (const [sx, sy, lv] of this.smokeSpots) if (Math.random() < 0.012 * lv) this.add({ kind: 'smoke', x: sx + (Math.random() - 0.5) * 14, y: sy - 24, vx: 4, vy: -9, life: 2.2, color: 'rgba(225,225,232,0.5)', alpha: 0.5, grow: 4 });
    }


    // =================== weather that follows the camera ===================
    // Every half second, look at the land around the middle of the screen: its climate, trees, water and
    // mountains, the season and the zoom decide what falls from the sky and what you hear.
    weatherEnv() {
      const g = this.g, w = g.map.w, h = g.map.h;
      const [tx, ty] = this.toTile(this.W / 2, this.H / 2);
      const R = cl(Math.round(4 / this.cam.z) + 1, 2, 9);
      const e = { n: 0, water: 0, mtn: 0, forest: 0, fog: 0, cold: 0, hot: 0, dry: 0, humid: 0, dead: 0, mush: 0, crystal: 0, cherry: 0, silver: 0, camp: 0, city: 0, storm: 0, spots: [], shore: [] };
      const DRY = new Set(['cactus', 'acacia', 'baobab']), HUMID = new Set(['jungle', 'palm', 'bamboo', 'willow', 'cypress', 'coral']);
      for (let y = ty - R; y <= ty + R; y++) for (let x = tx - R; x <= tx + R; x++) {
        e.n++;
        const t = G.T(g, x, y);
        if (!t) { e.water++; continue; }
        if (this.viewer != null && this.viewer >= 0 && !G.explored(g, this.viewer, x, y)) { e.fog++; continue; }
        const tree = (SL.FACTIONS[t.biome] || { biome: {} }).biome.tree, cli = SL.climateOf(t.biome);
        if (G.isWater(t)) { e.water++; if (G.inStorm(g, x, y)) e.storm++; if (e.spots.length < 24) e.spots.push([x, y]); continue; }
        if (t.t === 'mountain') e.mtn++; else if (t.t === 'forest') e.forest++;
        if (cli === 'cold') e.cold++; else if (cli === 'hot') e.hot++;
        if (DRY.has(tree)) e.dry++; if (HUMID.has(tree)) e.humid++;
        if (tree === 'dead') e.dead++; else if (tree === 'mushroom') e.mush++; else if (tree === 'crystal') e.crystal++; else if (tree === 'cherry') e.cherry++; else if (tree === 'silver') e.silver++;
        if (t.camp) e.camp++; if (t.city >= 0) e.city++;
        if (e.shore.length < 30 && U.DIRS8.some(([dx, dy]) => { const n = G.T(g, x + dx, y + dy); return n && G.isWater(n); })) e.shore.push([x, y]);
      }
      const land = Math.max(1, e.n - e.water - e.fog);
      for (const k of ['mtn', 'forest', 'cold', 'hot', 'dry', 'humid', 'dead', 'mush', 'crystal', 'cherry', 'silver']) e[k] /= land;
      e.landF = land / e.n; e.waterF = e.water / e.n; e.fogF = e.fog / e.n; e.tx = tx; e.ty = ty;
      return e;
    }
    weather(dt) {
      const g = this.g, t = this.t, z = this.cam.z;
      this.envT -= dt;
      if (this.envT <= 0 || !this.env) {
        this.envT = 0.5;
        const e = this.env = this.weatherEnv();
        const se = g.flags && g.flags.weather === false ? null : G.season(g), sid = se ? se.id : 'summer';
        // a slow, shifting rain front that differs from place to place
        const front = 0.5 + 0.5 * Math.sin(t / 37 + e.tx * 0.23) * Math.sin(t / 53 + e.ty * 0.19 + 1.3);
        const temperate = Math.max(0, 1 - e.cold - e.hot);
        const wetChance = e.humid * 0.55 + temperate * ({ spring: 0.45, summer: 0.18, autumn: 0.62, winter: 0.3 }[sid]) + e.waterF * 0.15 - e.dry * 0.6;
        let wet = cl((front - (1 - wetChance)) * 4, 0, 1);
        wet = Math.max(wet, cl(e.storm / 4, 0, 1));
        const freezing = e.cold * (sid === 'winter' ? 1 : sid === 'summer' ? 0 : 0.5) + temperate * (sid === 'winter' ? 0.7 : 0);
        const T = this.wxT = {
          rain: wet * (1 - cl(freezing * 1.4, 0, 1)) * (z < 0.55 ? 0.5 : 1),
          snow: Math.max(sid === 'winter' ? 0.3 * (1 - e.hot) : 0, e.cold * ({ spring: 0.08, summer: 0, autumn: 0.2, winter: 0.6 }[sid] + e.mtn * 0.3), wet * cl(freezing * 1.4, 0, 1)) * (1 - e.waterF * 0.5),
          dust: e.dry * (1 - wet) * 0.9 * cl(z, 0.35, 1),
          ash: e.dead * 0.9,
          flies: (e.humid * 0.8 + e.mush * 0.5 + (sid === 'summer' ? temperate * e.forest * 0.6 : 0)) * (1 - wet * 0.7) * (z >= 0.9 ? 1 : 0),
          spores: e.mush * (z >= 0.8 ? 1 : 0),
          glitter: (e.crystal + e.silver * 0.6) * (z >= 0.8 ? 1 : 0),
          petals: (e.cherry * (sid === 'winter' ? 0.2 : 1) + (sid === 'spring' ? temperate * 0.4 : 0)) * (1 - wet),
          leaves: sid === 'autumn' ? temperate * (0.4 + e.forest) * (1 - wet * 0.5) : 0,
          pollen: (sid === 'summer' || sid === 'spring') ? temperate * (0.3 + e.forest * 0.5) * (1 - wet) * (z >= 1 ? 1 : 0) : 0,
          spray: e.waterF > 0.25 ? e.waterF * (z >= 0.9 ? 1 : 0.3) : 0,
          mist: cl((e.humid * 0.5 + e.waterF * 0.3 + (sid === 'autumn' ? 0.3 : 0) + wet * 0.3) - 0.25, 0, 0.8) * (z >= 0.7 ? 1 : 0.4),
          clouds: cl((0.95 - z) / 0.45, 0, 1),
        };
        { const alive = cl(1 - e.dead * 1.5 - e.crystal, 0, 1); T.petals *= alive; T.pollen *= alive; T.leaves *= alive; }
        if (SL.settings.reduceMotion) for (const k in T) if (k !== 'clouds') T[k] *= 0.35;
        // sound bed
        if (this.sound && SL.ambience) {
          SL.ambience.set({
            wind: cl(0.25 + e.mtn * 0.8 + (z < 0.8 ? 0.4 : 0) + T.snow * 0.5 + T.dust * 0.5 + e.fogF * 0.3, 0, 1),
            rain: cl(T.rain * 1.1, 0, 1), waves: cl(e.waterF * 1.2 * cl(z, 0.4, 1.4), 0, 1),
            birds: cl((e.forest * 0.9 + 0.15) * (1 - wet) * (sid === 'winter' ? 0.2 : 1) * (1 - e.dead) * (z > 0.7 ? 1 : 0.3), 0, 1),
            crickets: cl(T.flies * 0.9 + (sid === 'summer' ? e.landF * 0.2 : 0), 0, 1),
            fire: cl(e.camp * 0.5 + e.dead * 0.4 + e.city * 0.05, 0, 1),
          });
        } else if (SL.ambience && !this.sound) SL.ambience.stop();
      }
      // ease toward the target so weather fades in and out
      const I = this.wxI, T = this.wxT || {};
      for (const k in I) I[k] += ((T[k] || 0) - I[k]) * Math.min(1, dt * 0.6);
      this.windA += dt * 0.03;
      const wind = Math.cos(this.windA) * 0.6 + 0.4, W = this.W, H = this.H;
      // ---- screen-space weather: rain, snow, dust, ash ----
      const spawn = (rate, f) => { let n = rate * dt * (this.lite ? 0.55 : 1); while (n > 0) { if (n >= 1 || Math.random() < n) f(); n--; } };
      if (I.rain > 0.02) spawn(320 * I.rain, () => this.wx.push({ k: 'rain', x: Math.random() * (W + 200) - 100, y: -20 - Math.random() * 60, vx: -60 - wind * 140, vy: 820 + Math.random() * 260, life: 0.25 + Math.random() * (H / 900), age: 0 }));
      if (I.snow > 0.02) spawn(110 * I.snow, () => this.wx.push({ k: 'snow', x: Math.random() * (W + 200) - 100, y: -10, vx: -10 - wind * 40, vy: 40 + Math.random() * 40, r: 1 + Math.random() * 1.8 * cl(z, 0.6, 1.6), ph: Math.random() * 6, life: H / 50, age: 0 }));
      if (I.dust > 0.02) { spawn(30 * I.dust, () => this.wx.push({ k: 'dust', x: W + 10, y: Math.random() * H, vx: -(240 + Math.random() * 200) * (0.5 + wind), vy: (Math.random() - 0.5) * 20, len: 20 + Math.random() * 50, life: 3, age: 0 })); spawn(18 * I.dust, () => this.wx.push({ k: 'mote', x: Math.random() * W, y: Math.random() * H, vx: -40 - wind * 60, vy: -5, r: 1 + Math.random() * 1.5, life: 2 + Math.random() * 2, age: 0 })); }
      if (I.ash > 0.02) spawn(40 * I.ash, () => { const emb = Math.random() < 0.15; this.wx.push({ k: emb ? 'emb' : 'ash', x: Math.random() * (W + 100), y: emb ? H + 5 : -10, vx: -15 - wind * 20, vy: emb ? -(30 + Math.random() * 40) : 25 + Math.random() * 25, r: 1 + Math.random() * 1.6, ph: Math.random() * 6, life: H / 30, age: 0 }); });
      for (const p of this.wx) { p.age += dt; p.x += p.vx * dt + (p.k === 'snow' || p.k === 'ash' ? Math.sin(p.age * 1.7 + p.ph) * 14 * dt : 0); p.y += p.vy * dt; }
      const nw = [];
      for (const p of this.wx) {
        if (p.age < p.life && p.y < H + 30 && p.y > -80 && p.x > -150 && p.x < W + 150) nw.push(p);
        else if (p.k === 'rain' && p.y < H + 30 && Math.random() < 0.5) nw.push({ k: 'splash', x: p.x, y: p.y, vx: 0, vy: 0, life: 0.25, age: 0 });
      }
      this.wx = nw.length > 1400 ? nw.slice(-1400) : nw;
      if (I.rain > 0.75 && Math.random() < dt * 0.05) { this.flashA = 0.5; if (this.sound && SL.sfx) setTimeout(() => SL.sfx('thunder', (Math.random() - 0.5) * 1.2, 0.8), 300 + Math.random() * 900); }
      this.flashA = Math.max(0, this.flashA - dt * 2.5);
      // ---- world-space life: fireflies, spores, glitter, petals, leaves, pollen, butterflies, sea spray, mist ----
      if (!this.fxOn) return;
      const hw = W / 2 / z, hh = H / 2 / z, rx = () => this.cam.x + (Math.random() * 2 - 1) * hw, ry = () => this.cam.y + (Math.random() * 2 - 1) * hh;
      const area = cl((hw * hh) / 90000, 0.3, 3) * (this.particles.length > 600 ? 0 : 1);
      if (I.flies > 0.03) spawn(6 * I.flies * area, () => this.add({ kind: 'firefly', x: rx(), y: ry(), vx: (Math.random() - 0.5) * 10, vy: -3, life: 3 + Math.random() * 3, ph: Math.random() * 6, color: Math.random() < 0.7 ? '#e8ff7a' : '#9affd0' }));
      if (I.spores > 0.03) spawn(7 * I.spores * area, () => this.add({ kind: 'spore', x: rx(), y: ry(), vx: (Math.random() - 0.5) * 6, vy: -6 - Math.random() * 6, life: 4, ph: Math.random() * 6, color: Math.random() < 0.5 ? '#c890ff' : '#90f0ff' }));
      if (I.glitter > 0.03) spawn(8 * I.glitter * area, () => this.add({ kind: 'sparkle', x: rx(), y: ry(), vx: 0, vy: -4, life: 1.1, color: Math.random() < 0.5 ? '#e8f0ff' : '#c8a0ff' }));
      if (I.petals > 0.03) spawn(10 * I.petals * area, () => this.add({ kind: 'petal', x: rx() + hw * 0.3, y: this.cam.y - hh + Math.random() * hh, vx: -14 - wind * 10, vy: 9 + Math.random() * 6, life: 4, color: Math.random() < 0.5 ? '#ffb7d5' : '#fff0f6' }));
      if (I.leaves > 0.03) spawn(10 * I.leaves * area, () => this.add({ kind: 'leaves', x: rx() + hw * 0.3, y: this.cam.y - hh + Math.random() * hh, vx: -16 - wind * 12, vy: 10 + Math.random() * 6, life: 4, color: ['#d8842a', '#b8501a', '#e0b030'][(Math.random() * 3) | 0] }));
      if (I.pollen > 0.03) { spawn(6 * I.pollen * area, () => this.add({ kind: 'pollen', x: rx(), y: ry(), vx: -6 - wind * 6, vy: -2, life: 4, ph: Math.random() * 6, color: '#fff6c0' })); if (Math.random() < dt * 0.6 * I.pollen) this.add({ kind: 'butterfly', x: rx(), y: ry(), vx: (Math.random() < 0.5 ? -1 : 1) * 14, vy: -4, life: 6, ph: Math.random() * 6, color: ['#ffd23f', '#ff8ad0', '#8ad0ff', '#ffffff'][(Math.random() * 4) | 0] }); }
      const e = this.env;
      if (I.spray > 0.05 && e && e.shore.length && Math.random() < dt * 4 * I.spray) {
        const [x, y] = e.shore[(Math.random() * e.shore.length) | 0], [sx, sy] = this.wp(x, y);
        for (let i = 0; i < 4; i++) this.add({ kind: 'spark', x: sx + (Math.random() - 0.5) * 30, y: sy + 6, vx: (Math.random() - 0.5) * 30, vy: -30 - Math.random() * 20, g: 90, life: 0.5, color: 'rgba(240,252,255,0.9)' });
      }
      if (I.mist > 0.05 && this.particles.filter(q => q.kind === 'mist').length < 7 * I.mist + 1 && Math.random() < dt * 1.5) this.add({ kind: 'mist', x: rx() + hw * 0.4, y: ry(), vx: -6 - wind * 6, vy: 0, life: 14, r: 50 + Math.random() * 60, alpha: 0.18 * I.mist });
    }
    // soft puffs used by mist and high clouds, drawn once
    puffSprite() {
      if (this._puff) return this._puff;
      const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
      const gr = x.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
      return (this._puff = c);
    }
    cloudSprite(k) {
      this._cs = this._cs || [];
      if (this._cs[k]) return this._cs[k];
      const c = document.createElement('canvas'); c.width = 320; c.height = 160; const x = c.getContext('2d'), pf = this.puffSprite();
      const r = U.makeRng(77 + k * 13);
      for (let i = 0; i < 16; i++) { const px = 100 + r() * 120, py = 78 + r() * 18 - Math.abs(px - 160) * 0.12, rr = 26 + r() * 30 - Math.abs(px - 160) * 0.1; x.globalAlpha = 0.5 + r() * 0.4; x.drawImage(pf, px - rr, py - rr * 0.7, rr * 2, rr * 1.4); }
      // a shaded underside
      x.globalCompositeOperation = 'source-atop'; const gr = x.createLinearGradient(0, 40, 0, 150); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(120,140,170,0.55)'); x.fillStyle = gr; x.fillRect(0, 0, 320, 160);
      return (this._cs[k] = c);
    }
    // screen-space pass: precipitation, flashes and the weather tint
    drawWeather(ctx) {
      const I = this.wxI, W = this.W, H = this.H;
      // a gentle colour grade per season
      const se = this.g && this.g.flags && this.g.flags.weather !== false && G.season(this.g);
      // whole-screen colour washes (season grade, rain gloom, dust, ash, snow glare, lightning) are
      // combined into one colour on a CSS overlay above the canvas: composited, not painted per pixel
      const GR = { spring: [255, 240, 220, 0.06], summer: [255, 214, 140, 0.08], autumn: [230, 140, 60, 0.09], winter: [150, 190, 255, 0.1] };
      const layers = [];
      if (se && GR[se.id]) layers.push(GR[se.id]);
      if (I.rain > 0.02) layers.push([18, 28, 46, 0.2 * I.rain]);
      if (I.dust > 0.05) layers.push([214, 170, 100, 0.04 * I.dust]);
      if (I.ash > 0.05) layers.push([70, 30, 28, 0.07 * I.ash]);
      if (I.snow > 0.05) layers.push([225, 236, 250, 0.05 * I.snow]);
      if (this.flashA > 0) layers.push([235, 242, 255, this.flashA]);
      this.setTint(layers);
      if (this.wx.length) {
        ctx.save(); ctx.lineCap = 'round';
        ctx.strokeStyle = 'rgba(200,220,245,0.45)'; ctx.lineWidth = 1.1; ctx.beginPath();
        for (const p of this.wx) if (p.k === 'rain') { ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 0.022, p.y - p.vy * 0.022); }
        ctx.stroke();
        ctx.strokeStyle = 'rgba(220,235,255,0.5)'; ctx.lineWidth = 0.8;
        for (const p of this.wx) if (p.k === 'splash') { const k = cl(p.age / p.life, 0, 1); ctx.globalAlpha = 1 - k; ctx.beginPath(); ctx.ellipse(p.x, p.y, 2 + k * 5, 1 + k * 2, 0, 0, Math.PI * 2); ctx.stroke(); }
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#ffffff';
        for (const p of this.wx) if (p.k === 'snow') { ctx.globalAlpha = 0.85; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill(); }
        ctx.strokeStyle = 'rgba(230,200,150,0.35)'; ctx.lineWidth = 1;
        ctx.globalAlpha = 1; ctx.beginPath();
        for (const p of this.wx) if (p.k === 'dust') { ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + p.len, p.y + 1); }
        ctx.stroke();
        for (const p of this.wx) {
          if (p.k === 'mote') { ctx.globalAlpha = 0.5 * Math.sin(Math.PI * p.age / p.life); ctx.fillStyle = '#f0d8a8'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill(); }
          else if (p.k === 'ash') { ctx.globalAlpha = 0.7; ctx.fillStyle = '#5a5250'; ctx.fillRect(p.x, p.y, p.r * 1.6, p.r); }
          else if (p.k === 'emb') { const al = 0.9 * (1 - p.age / p.life); ctx.globalAlpha = al * 0.3; ctx.fillStyle = '#ff6a1a'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 2.6, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = al; ctx.fillStyle = '#ff9a3a'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill(); }
        }
        ctx.restore();
      }
    }
    setTint(layers) {
      let r = 0, gg = 0, b = 0, a = 0;
      for (const [lr, lg, lb, la0] of layers || []) { const la = Math.max(0, Math.min(1, la0)), na = la + a * (1 - la); if (na <= 0) continue; r = (lr * la + r * a * (1 - la)) / na; gg = (lg * la + gg * a * (1 - la)) / na; b = (lb * la + b * a * (1 - la)) / na; a = na; }
      const css = a > 0.004 ? 'rgba(' + (r | 0) + ',' + (gg | 0) + ',' + (b | 0) + ',' + a.toFixed(3) + ')' : 'transparent';
      if (css !== this._tintCss) { this._tintCss = css; const el = typeof document !== 'undefined' && document.getElementById('wxtint'); if (el) el.style.background = css; }
    }

    // =================== fog of war ===================
    // One pixel per tile, drawn through the isometric transform with smoothing: the fog edge becomes a soft
    // gradient instead of a hard tile border. A drifting mist texture then rolls over unseen land.
    // the part of each water tile that shows: water sits lower than land, so a land block (or a cloud)
    // in front of it hides the water's front edge; built once per map state, in world coordinates
    waterClip(g, viewer, sig) {
      if (this._wclip && this._wclip.sig === sig && this._wclip.g === g) return this._wclip.p;
      const p = new Path2D(), w = g.map.w, h = g.map.h, hw = A.TW / 2, hh = A.TH / 2, oy = A.DEPTH * 0.75;
      const seen = (x, y) => viewer == null || G.explored(g, viewer, x, y);
      const covers = (x, y) => { const t = G.T(g, x, y); return !!t && (!G.isWater(t) || !seen(x, y)); };
      const cut = (poly, x1, y1, x2, y2) => { // keep the side of the line (x1,y1)->(x2,y2) the water's far corner is on
        const out = [], side = q => (x2 - x1) * (q[1] - y1) - (y2 - y1) * (q[0] - x1);
        for (let i = 0; i < poly.length; i++) {
          const a = poly[i], b = poly[(i + 1) % poly.length], sa = side(a), sb = side(b);
          if (sa >= 0) out.push(a);
          if ((sa >= 0) !== (sb >= 0)) { const k = sa / (sa - sb); out.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]); }
        }
        return out;
      };
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        if (!G.isWater(G.T(g, x, y)) || !seen(x, y)) continue;
        const [cx, cy] = this.iso(x, y);
        let poly = [[cx, cy + oy - hh], [cx + hw, cy + oy], [cx, cy + oy + hh], [cx - hw, cy + oy]];
        if (covers(x + 1, y)) poly = cut(poly, cx + hw, cy, cx, cy + hh);
        if (covers(x, y + 1)) poly = cut(poly, cx, cy + hh, cx - hw, cy);
        if (poly.length < 3) continue;
        p.moveTo(poly[0][0], poly[0][1]); for (let i = 1; i < poly.length; i++) p.lineTo(poly[i][0], poly[i][1]); p.closePath();
      }
      this._wclip = { sig, g, p };
      return p;
    }
    // a fingerprint of everything the cached ground layer shows: land, water, owners, roads, what is
    // explored and in sight, snow, storms and what stands on each tile (bare tiles are dimmed in it)
    groundSig(g, viewer, live) {
      const T = g.map.tiles, p = viewer != null && viewer >= 0 ? g.players[viewer] : null, ex = p && p.explored;
      const bio = this._bioIdx || (this._bioIdx = new Map());
      let hsh = viewer == null ? 7 : viewer + 11;
      for (let i = 0; i < T.length; i++) {
        const tl = T[i];
        let b = bio.get(tl.biome); if (b === undefined) bio.set(tl.biome, b = bio.size + 1);
        let v = b * 3 + (tl.t === 'water' ? 1 : tl.t === 'ocean' ? 2 : 0);
        v = v * 40 + (tl.terr >= 0 ? G.terrOwner(g, tl) + 2 : 0);
        v = v * 4 + (tl.road ? 1 : 0) + (tl.city >= 0 ? 2 : 0);
        v = v * 4 + (ex ? (ex[i] ? 1 : 0) : (viewer === -1 ? 0 : 1)) + (live ? (live[i] ? 2 : 0) : 2);
        v = v * 4 + (tl.t !== 'water' && tl.t !== 'ocean' && G.snowy(g, tl) ? 1 : 0) + (tl.t === 'forest' || tl.t === 'mountain' || (tl.res && !tl.imp) || tl.imp || tl.village || tl.camp || tl.ruin || tl.mon || tl.city >= 0 || tl.wall != null ? 2 : 0);
        hsh = (Math.imul(hsh, 31) + v) | 0;
      }
      if (g.storms) for (const st of g.storms) hsh = (Math.imul(hsh, 31) + st.x * 977 + st.y * 131 + ((st.r || 0) * 7 | 0)) | 0;
      return hsh;
    }
    fogMasks(g, viewer, live) {
      const w = g.map.w, h = g.map.h;
      if (!this._fm || this._fm.w !== w || this._fm.h !== h) {
        const mk = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); return { c, x, d: x.createImageData(w, h) }; };
        this._fm = { w, h, dim: mk(), mist: mk() };
      }
      const F = this._fm, p = g.players[viewer], dd = F.dim.d.data, md = F.mist.d.data;
      let changed = F.viewer !== viewer; F.viewer = viewer;
      for (let i = 0; i < w * h; i++) {
        const ex = p.explored[i], vis = live ? live[i] : ex, j = i * 4;
        const da = !ex ? 60 : !vis ? 95 : 0, ma = !ex ? 255 : !vis ? 46 : 0;
        if (dd[j + 3] !== da || md[j + 3] !== ma || dd[j] !== 8) { changed = true; dd[j] = 8; dd[j + 1] = 16; dd[j + 2] = 32; dd[j + 3] = da; md[j] = 236; md[j + 1] = 242; md[j + 2] = 250; md[j + 3] = ma; }
      }
      if (changed) { F.dim.x.putImageData(F.dim.d, 0, 0); F.mist.x.putImageData(F.mist.d, 0, 0); F.ver = (F.ver || 0) + 1; }
      return F;
    }
    mistPattern() {
      if (this._mp) return this._mp;
      const N = 128, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), img = x.createImageData(N, N);
      // tileable value noise, three octaves
      const lat = (g, seed) => { const r = U.makeRng(seed), a = []; for (let i = 0; i < g * g; i++) a.push(r()); return a; };
      const oct = [[4, lat(4, 11), 0.55], [8, lat(8, 23), 0.3], [16, lat(16, 37), 0.15]];
      const sm = k => k * k * (3 - 2 * k);
      for (let y = 0; y < N; y++) for (let xx = 0; xx < N; xx++) {
        let v = 0;
        for (const [gsz, L, amp] of oct) {
          const fx = xx / N * gsz, fy = y / N * gsz, x0 = Math.floor(fx), y0 = Math.floor(fy), kx = sm(fx - x0), ky = sm(fy - y0);
          const q = (a, b) => L[((b % gsz) * gsz) + (a % gsz)];
          v += amp * ((q(x0, y0) * (1 - kx) + q(x0 + 1, y0) * kx) * (1 - ky) + (q(x0, y0 + 1) * (1 - kx) + q(x0 + 1, y0 + 1) * kx) * ky);
        }
        const j = (y * N + xx) * 4; img.data[j] = img.data[j + 1] = img.data[j + 2] = 255; img.data[j + 3] = Math.round(cl((v - 0.25) * 1.6, 0, 1) * 255);
      }
      x.putImageData(img, 0, 0);
      return (this._mp = { c, pat: null });
    }
    drawFogDim(ctx, F) {
      ctx.save(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'low';
      ctx.transform(A.TW / 2, A.TH / 2, -A.TW / 2, A.TH / 2, 0, A.DEPTH * 0.5);
      ctx.drawImage(F.dim.c, -0.5, -0.5);
      ctx.restore();
    }
    drawMist(ctx, F) {
      const k = this.lite ? 1 / 4 : 1 / 3, W = Math.ceil(this.W * k), H = Math.ceil(this.H * k), z = this.cam.z;
      if (!this._mc || this._mc.width !== W || this._mc.height !== H) { this._mc = document.createElement('canvas'); this._mc.width = W; this._mc.height = H; this._mcx = this._mc.getContext('2d'); this._mp && (this._mp.pat = null); this._mcKey = null; }
      // performance mode: the drifting mist is redrawn 15 times a second while the camera is still
      const mk = this.cam.x + '|' + this.cam.y + '|' + z + '|' + F.ver;
      if (this.lite && this._mcKey === mk && this.t - this._mcT < 1 / 15) { ctx.save(); ctx.imageSmoothingEnabled = true; ctx.globalAlpha = 0.8; ctx.drawImage(this._mc, 0, 0, this.W, this.H); ctx.restore(); return; }
      this._mcKey = mk; this._mcT = this.t;
      const m = this._mcx, mp = this.mistPattern();
      if (!mp.pat) mp.pat = m.createPattern(mp.c, 'repeat');
      const toWorld = () => m.setTransform(k * z, 0, 0, k * z, k * (this.W / 2 - this.cam.x * z), k * (this.H / 2 - this.cam.y * z));
      m.globalCompositeOperation = 'source-over'; m.setTransform(1, 0, 0, 1, 0, 0); m.clearRect(0, 0, W, H);
      toWorld(); m.imageSmoothingEnabled = true; m.transform(A.TW / 2, A.TH / 2, -A.TW / 2, A.TH / 2, 0, 0); m.drawImage(F.mist.c, -0.5, -0.5);
      // two drifting layers of mist, kept inside the fog
      m.globalCompositeOperation = 'source-in';
      const t = this.t, x0 = this.cam.x - this.W / z, y0 = this.cam.y - this.H / z;
      toWorld(); m.translate(t * 7, t * 2.5); m.scale(2.6, 1.6); m.fillStyle = mp.pat; m.globalAlpha = 1;
      m.fillRect((x0 - t * 7) / 2.6 - 200, (y0 - t * 2.5) / 1.6 - 200, this.W * 2 / z / 2.6 + 400, this.H * 2 / z / 1.6 + 400);
      m.globalCompositeOperation = 'source-atop';
      toWorld(); m.translate(-t * 4, t * 1.2); m.scale(1.4, 0.9); m.globalAlpha = 0.6;
      m.fillRect((x0 + t * 4) / 1.4 - 200, (y0 - t * 1.2) / 0.9 - 200, this.W * 2 / z / 1.4 + 400, this.H * 2 / z / 0.9 + 400);
      m.globalAlpha = 1;
      ctx.save(); ctx.imageSmoothingEnabled = true; ctx.globalAlpha = 0.8; ctx.drawImage(this._mc, 0, 0, this.W, this.H); ctx.restore();
    }

    // =================== sprite cache for static tile blocks ===================
    // Each distinct block (ground colour x shade variant, or water depth) is rasterised once at the
    // current zoom and stamped with drawImage: far cheaper than re-filling ~900 tile paths per frame.
    // may another sprite be baked this frame? (if not, the caller uses the one from the last zoom size)
    bakeOk(key) {
      if (this.bakeBudget > 0 && performance.now() < (this.bakeUntil || 0)) { this.bakeBudget--; return null; }
      const old = this.oldSprites ? this.oldSprites.get(key) : null;
      if (old) this.stoodIn = true; // a sprite from the last zoom stood in for one not baked yet
      return old;
    }
    sprite(kind, col, seed, th) {
      const sc = this.spriteScale, ws = kind !== 'land' && th ? A.VWATER[th] : null;
      const key = kind + '|' + col + '|' + (kind === 'land' ? seed % 7 + (th ? '|' + th.pat + '/' + th.side : '') : ws ? th + (ws.seeded ? seed % ws.seeded : '') : (A.WATER ? A.WATER[0] : 0));
      let c = this.sprites.get(key);
      if (!c) { const old = this.bakeOk(key); if (old) return old; }
      if (!c) {
        const hw = A.TW / 2, hh = A.TH / 2, pad = 3, W = (A.TW + pad * 2), H = (A.TH + A.DEPTH + pad * 2 + 6);
        c = document.createElement('canvas'); c.width = Math.ceil(W * sc); c.height = Math.ceil(H * sc);
        const x = c.getContext('2d'); x.scale(sc, sc);
        if (kind === 'land') A.drawLandBlock(x, hw + pad, hh + pad, 1, col, seed, th);
        else A.drawWaterBase(x, hw + pad, hh + pad, 1, col === 'ocean', ws ? th : null, ws && ws.seeded ? seed % ws.seeded : 0);
        c._ox = hw + pad; c._oy = hh + pad; c._w = W; c._h = H;
        this.sprites.set(key, c);
      }
      return c;
    }
    // the size a piece is baked at: formation figures are small on screen, so they bake small
    // (on the same ladder of sizes, so they stay sharp), and their keys say which size
    pieceBake() {
      const m = this.pieceScale || 1;
      if (m === 1) return [this.spriteScale, ''];
      const z = this.spriteScale * m, q = Math.min(7.5, Math.max(0.5, 0.5 * Math.pow(1.2, Math.ceil(Math.log(Math.max(0.5, z) / 0.5) / Math.log(1.2) - 1e-6))));
      return [q, '@' + q.toFixed(2)];
    }
    // animated pieces baked per animation frame: frames steps through period seconds
    popCached(key, box, draw, opt, t, period, frames) {
      const [bs, bk] = this.pieceBake(), raw = key;
      key += bk + (A.popEnabled ? '' : '|flat');
      if (this.lite && frames > 4) frames = 4; // performance mode: half the breathing steps to bake
      if (bs > 4.2 && frames > 4) frames = 4; // big sprites are costly to bake: fewer breathing steps
      const f = Math.floor(((t % period) + period) % period / period * frames), k = key + '#' + f;
      let c = this.sprites.get(k);
      if (!c) {
        if (this.bakeBudget <= 0 || performance.now() > this.bakeUntil) { // over budget: reuse another frame, or this frame at the old zoom
          const o = this.oldSprites, any = this.sprites.get(key + '#last') || (o && (o.get(k) || o.get(key + '#last')))
            || (bk && (this.sprites.get(raw + '#last') || (o && o.get(raw + '#last')))); // a formation figure can borrow the full-size piece
          if (any) return any;
          if (bk) return null; // a figure waits a frame rather than stall this one
        }
        this.bakeBudget--;
        c = A.popEnabled ? A.popBake(bs, box, (b, x, y) => draw(b, x, y, f / frames * period), opt) : A.flatBake(bs, box, (b, x, y) => draw(b, x, y, f / frames * period));
        this.sprites.set(k, c); this.sprites.set(key + '#last', c);
      }
      return c;
    }
    // trees and peaks are static: bake each variant once with its pop-out edge and thickness
    treeSprite(kind, col, size, dark) {
      const key = 'tree|' + kind + '|' + col + '|' + size + '|' + dark;
      let c = this.sprites.get(key);
      if (!c) { const old = this.bakeOk(key); if (old) return old; }
      if (!c) {
        const sc = 0.85 + size * 0.08, cc = dark ? U.shade(col, -0.06) : col;
        c = A.popSprite(this.spriteScale, { OX: 20, OY: 44, W: 40, H: 50 }, (b, x, y) => A.drawTree(b, x, y, sc, kind, cc, size), { thick: 2, outline: 0.7, rim: 0.55, solid: 6 });
        this.sprites.set(key, c);
      }
      return c;
    }
    mountainSprite(col, seed, kind) {
      const vk = kind && A.VMTN && A.VMTN[kind] ? kind : null, key = 'mtn|' + col + '|' + (seed % 2) + (vk ? '|' + vk : '');
      let c = this.sprites.get(key);
      if (!c) { const old = this.bakeOk(key); if (old) return old; }
      if (!c) { c = A.popSprite(this.spriteScale, vk ? { OX: 30, OY: 46, W: 60, H: 56 } : { OX: 26, OY: 30, W: 52, H: 40 }, (b, x, y) => A.drawMountain(b, x, y, 1, col, seed, true, vk), { thick: 3, outline: 0.8, rim: 0.6, solid: 0 }); this.sprites.set(key, c); }
      return c;
    }
    stamp(ctx, c, cx, cy) { if (A._rec) A._rec(ctx, c, cx, cy, 1); ctx.drawImage(c, cx - c._ox, cy - c._oy, c._w, c._h); }
    // What was drawn under a point, from the stamps of the last frame drawn while a press was down:
    // the front-most opaque pixel wins, so a click picks the town, figure, peak or tree the player sees.
    // Returns { piece: [x, y] of a unit or town or null, tile: [x, y] of tile content or null }, or null
    // when no such frame matches the current camera.
    pickDrawn(sx, sy) {
      const H = this.hits;
      if (!H || H.cam !== this.cam.x + '|' + this.cam.y + '|' + this.cam.z || H.at < (this.pressAt || 0) || performance.now() - H.at > 4000) return null;
      const px = sx * this.dpr, py = sy * this.dpr;
      for (let k = H.list.length - 1; k >= 0; k--) {
        const r = H.list[k], m = r.inv, lx = m.a * px + m.c * py + m.e, ly = m.b * px + m.d * py + m.f;
        if (lx < r.x0 || ly < r.y0 || lx >= r.x0 + r.w || ly >= r.y0 + r.h) continue;
        const c = r.c, ix = Math.floor((lx - r.x0) / r.w * c.width), iy = Math.floor((ly - r.y0) / r.h * c.height);
        let a = 255;
        try { a = c.getContext('2d').getImageData(ix, iy, 1, 1).data[3]; } catch (e) { }
        if (a < 60) continue;
        const [kind, x, y] = r.tag;
        return kind === 'tile' ? { piece: null, tile: [x, y] } : { piece: [x, y], tile: null };
      }
      return { piece: null, tile: null };
    }

    // =================== rendering ===================
    render(now) {
      this.step(now);
      const ctx = this.ctx, g = this.g;
      // the sky gradient and vignette are CSS layers (#map background, #vignette): composited for free
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, this.cv.width, this.cv.height);
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      if (!g) { this.setTint(null); return; }
      ctx.save();
      const shx = this.shake ? (Math.random() - 0.5) * this.shake * 2 : 0, shy = this.shake ? (Math.random() - 0.5) * this.shake * 1.4 : 0;
      ctx.translate(this.W / 2 + shx, this.H / 2 + shy); ctx.scale(this.cam.z, this.cam.z); ctx.translate(-this.cam.x, -this.cam.y);
      const w = g.map.w, h = g.map.h, t = this.t, s = 1, viewer = this.viewer;
      // sprites are baked on a ladder of sizes ~20% apart (rounded up, so they stay sharp); the last
      // few sizes are kept, so zooming back and forth reuses them, and while a new size bakes the
      // previous one stands in
      const want = Math.min(7.5, Math.max(0.5, 0.5 * Math.pow(1.2, Math.ceil(Math.log(Math.max(0.5, this.cam.z * this.dpr) / 0.5) / Math.log(1.2) - 1e-6))));
      if (!this.sprites || this.spriteScale !== want) {
        if (!this.scaleCache) this.scaleCache = new Map();
        if (this.sprites) { this.oldSprites = this.sprites; this.scaleCache.set(this.spriteScale, this.sprites); }
        this.sprites = this.scaleCache.get(want) || new A.SpriteCache(110, 600, 3000); this.scaleCache.delete(want); this.spriteScale = want;
        while (this.scaleCache.size > A.memTier() + 1) this.scaleCache.delete(this.scaleCache.keys().next().value); // a phone keeps one older zoom, a small computer two, a computer three
      }
      const lod = this.cam.z * this.dpr >= 1.1; // fine details only when they are big enough to see
      if (!this.treeFn) this.treeFn = (k, c, sz, dk) => this.treeSprite(k, c, sz, dk);
      const popScale = this.cam.z * this.dpr, POPB = { OX: 36, OY: 46, W: 72, H: 60 }, CITYB = { OX: 50, OY: 96, W: 100, H: 116 }, BLDB = { OX: 14, OY: 22, W: 28, H: 28 };
      const BSPOT = [[-21, 6], [21, 6], [-11, 12], [11, 12], [-27, 0], [27, 0]];
      // buildings and camps are drawn as raised toy pieces (outline, thickness and rim light)
      this.lite = !!(SL.Mobile && SL.Mobile.lite && SL.Mobile.lite());
      this.bakeBudget = this.lite ? 14 : 24; this.bakeUntil = performance.now() + (this.lite ? 5 : 7); // new baked frames allowed per rendered frame, and at most ~7 ms of baking (the rest reuse a neighbour)
      const POPO = { thick: 2, outline: 0.8, rim: 0.55 };
      const MONB = { OX: 36, OY: 74, W: 72, H: 86 }, CAMPB = { OX: 38, OY: 56, W: 76, H: 70 };
      const popDraw = (fn, x, y, box, key) => {
        if (!A.popEnabled && !key) { fn(ctx, x, y, t); return; }
        if (key) A.stampPop(ctx, this.popCached(key, box || POPB, (b, ox, oy, tq) => fn(b, ox, oy, tq), POPO, t, 2.4, 8), x, y, 1);
        else A.pop(ctx, x, y, 1, popScale, box || POPB, (b, ox, oy) => fn(b, ox, oy, t), POPO);
      };
      const vx0 = this.cam.x - this.W / 2 / this.cam.z - 80, vx1 = this.cam.x + this.W / 2 / this.cam.z + 80;
      const vy0 = this.cam.y - this.H / 2 / this.cam.z - 80, vy1 = this.cam.y + this.H / 2 / this.cam.z + 120;
      const visibleTile = (x, y) => viewer == null || G.explored(g, viewer, x, y);
      const fogOn = viewer != null && viewer >= 0 && !(g.flags && g.flags.fog === false);
      const live = fogOn ? G.visible(g, viewer) : null;
      const seenBy = {};
      if (fogOn) for (const m of G.seenMarkers(g, viewer)) (seenBy[m.y * w + m.x] = seenBy[m.y * w + m.x] || []).push(m);
      const stormSpots = [], fcSpots = [];
      const unitsBy = {};
      // which units the viewer sees, from this frame's sight map (asking the engine unit by unit re-checks
      // every unit and city each time, which adds up on a crowded map)
      const hiddenNow = u => {
        if (viewer == null || viewer < 0 || u.owner === viewer || !live) return G.hidden(g, viewer, u);
        if (u.owner >= 0 && G.allied(g, viewer, u.owner)) return false;
        if (!live[u.y * w + u.x] || !G.explored(g, viewer, u.x, u.y)) return true;
        if (!G.stats(g, u).ab.has('stealth') || !G.enemy(g, viewer, u.owner)) return false;
        return G.hidden(g, viewer, u);
      };
      for (const u of g.units) {
        if (hiddenNow(u)) continue;
        const o = this.offsets[u.id];
        const tx = o ? Math.round(o.x) : u.x, ty = o ? Math.round(o.y) : u.y;
        (unitsBy[ty * w + tx] = unitsBy[ty * w + tx] || []).push(u);
      }
      const moveSet = this.moves ? new Set([...this.moves.keys()]) : null;
      // road tiles carrying trade (refreshed about once a second)
      if (!this._routes || t - this._routesT > 1 || t < this._routesT) {
        this._routesT = t; this._routes = new Set();
        if (G.routeTiles) for (const p of g.players) if (p.alive) for (const i of G.routeTiles(g, p.id)) this._routes.add(i);
      }
      const routeSet = this._routes;
      const atkSet = new Set(this.attacks.map(u => u.y * w + u.x));
      const fish = [], smoke = [];
      const isW = (x, y) => { const n = G.T(g, x, y); return !n || G.isWater(n); };
      const hw = A.TW / 2, hh = A.TH / 2;
      // The map is drawn in three passes. 1) The ground: blocks, water, territory colour and borders,
      // roads, the cloud over unexplored land and the dimming of bare remembered tiles. It only changes
      // when the map does, so it is drawn once into a cached layer that is reused while the camera pans
      // within its margin (while zooming, or while land is being remade, it is drawn straight onto the
      // map). 2) What moves on the ground (water ripples, foam, glints, the shimmer of borders), batched
      // into a few draw calls. 3) Everything that stands up, back to front.
      const staticOn = tile => tile.t === 'forest' || tile.t === 'mountain' || (tile.res && !tile.imp) || tile.imp || tile.village || tile.camp || tile.ruin || tile.city >= 0 || tile.wall != null;
      // land being remade by a capture shows its old look until the wave reaches it, then pops up
      const lifts = this.tfx.size ? new Map() : null;
      if (lifts) for (const [i, tf] of [...this.tfx]) {
        if (t < tf.t0) { lifts.set(i, [tf.from, 0]); continue; }
        const k = (t - tf.t0) / 0.45;
        if (k >= 1) { this.tfx.delete(i); continue; }
        lifts.set(i, [null, Math.sin(k * Math.PI) * 5]);
        if (!tf.fx) { tf.fx = true; const x = i % w, y = (i / w) | 0; this.sparkles(x, y, '#d8ffa0', 6); this.dust(x, y, 4); }
      }
      const groundTile = (gc, x, y, i, tile, cx, cy) => {
        const seed = (x * 73856093 ^ y * 19349663) >>> 0;
        if (!visibleTile(x, y)) { A.drawCloud(gc, cx, cy, s, seed, 0); return; }
        const lf = lifts && lifts.get(i), bio = (lf && lf[0]) || tile.biome, lift = lf ? lf[1] : 0;
        const bl = this.seasonLook(this.biomeLook(bio), bio, G.snowy(g, tile));
        const water = tile.t === 'water' || tile.t === 'ocean';
        if (lift) { gc.save(); gc.translate(0, -lift); }
        if (water) {
          this.stamp(gc, this.sprite('water', tile.t, seed, this.waterStyle(bio)), cx, cy);
          if (G.inStorm(g, x, y)) { gc.globalAlpha = 0.28; A.poly(gc, A.diamond(cx, cy + A.DEPTH * 0.75, hw, hh), '#1a2232'); gc.globalAlpha = 1; }
        } else this.stamp(gc, this.sprite('land', bl.ground, seed, bl.th), cx, cy);
        const gy = water ? cy + A.DEPTH * 0.75 : cy;
        if (tile.terr >= 0) {
          const owner = G.terrOwner(g, tile);
          if (owner >= 0) {
            const col = this.ownerColor(owner), edge = U.shade(col, 0.15);
            gc.globalAlpha = 0.16; A.poly(gc, A.diamond(cx, gy, hw, hh), col); gc.globalAlpha = 1;
            for (const [dx, dy, pts] of [[0, -1, [cx, gy - hh, cx + hw, gy]], [1, 0, [cx + hw, gy, cx, gy + hh]], [0, 1, [cx, gy + hh, cx - hw, gy]], [-1, 0, [cx - hw, gy, cx, gy - hh]]]) {
              const nt = G.T(g, x + dx, y + dy);
              if (!nt || G.terrOwner(g, nt) !== owner) A.line(gc, pts, edge, 2.4);
            }
          }
        }
        if (this.grid) { gc.globalAlpha = 0.15; A.poly(gc, A.diamond(cx, gy, hw, hh), null, '#000'); gc.globalAlpha = 1; }
        if (tile.road) {
          const dirs = [];
          for (const [dx, dy] of U.DIRS8) { const n = G.T(g, x + dx, y + dy); if (n && (n.road || n.city >= 0)) dirs.push([dx, dy]); }
          A.drawRoad(gc, cx, gy, s, dirs);
        }
        if (lift) gc.restore();
        // remembered land outside current sight is dimmed (a tile with something standing on it is dimmed in pass 3, over it)
        if (live && !live[i] && !staticOn(tile)) { gc.globalAlpha = 0.2; A.poly(gc, [cx - hw, gy, cx, gy - hh, cx + hw, gy, cx + hw, gy + A.DEPTH, cx, gy + hh + A.DEPTH, cx - hw, gy + A.DEPTH], '#0c1628'); gc.globalAlpha = 1; }
      };
      const eachTile = (x0, x1, y0, y1, fn) => {
        for (let d = 0; d <= w + h - 2; d++) {
          for (let x = Math.max(0, d - h + 1); x <= Math.min(w - 1, d); x++) {
            const y = d - x, [cx, cy] = this.iso(x, y);
            if (cx < x0 || cx > x1 || cy < y0 || cy > y1) continue;
            fn(x, y, y * w + x, g.map.tiles[y * w + x], cx, cy);
          }
        }
      };
      // ---- pass 1: the ground ----
      const z = this.cam.z, zStill = !this.zoomGoal && this._lastZ === z, sig = this.groundSig(g, viewer, live);
      this._lastZ = z;
      if (zStill && !lifts && SL.settings.groundCache !== false) {
        const key = [z, this.dpr, this.spriteScale, viewer, this.grid, SL.settings.cb, G.season(g) && G.season(g).id, this.W, this.H, w, h].join('|');
        const GC = this._gc || (this._gc = { c: document.createElement('canvas') });
        const mx = A.lowMem() ? 110 : 170, my = A.lowMem() ? 110 : 140;
        if (GC.key !== key || GC.sig !== sig || Math.abs((this.cam.x - GC.cx) * z) > mx - 6 || Math.abs((this.cam.y - GC.cy) * z) > my - 6) {
          const cw = Math.ceil((this.W + 2 * mx) * this.dpr), ch = Math.ceil((this.H + 2 * my) * this.dpr);
          if (GC.c.width !== cw || GC.c.height !== ch) { GC.c.width = cw; GC.c.height = ch; GC.x = GC.c.getContext('2d'); } else { GC.x.setTransform(1, 0, 0, 1, 0, 0); GC.x.clearRect(0, 0, cw, ch); }
          const gc = GC.x;
          GC.key = key; GC.sig = sig; GC.cx = this.cam.x; GC.cy = this.cam.y; this.stoodIn = false;
          gc.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); gc.translate(this.W / 2 + mx, this.H / 2 + my); gc.scale(z, z); gc.translate(-GC.cx, -GC.cy);
          eachTile(vx0 - mx / z, vx1 + mx / z, vy0 - my / z, vy1 + my / z, (x, y, i, tile, cx, cy) => groundTile(gc, x, y, i, tile, cx, cy));
          GC.mx = mx; GC.my = my; this.groundBuilds = (this.groundBuilds || 0) + 1;
          if (this.stoodIn) GC.key = null; // drawn partly with last zoom's blocks: draw it again once they are baked
        }
        ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.drawImage(GC.c, Math.round((shx + (GC.cx - this.cam.x) * z - GC.mx) * this.dpr), Math.round((shy + (GC.cy - this.cam.y) * z - GC.my) * this.dpr));
        ctx.restore();
      } else eachTile(vx0, vx1, vy0, vy1, (x, y, i, tile, cx, cy) => groundTile(ctx, x, y, i, tile, cx, cy));

      // ---- pass 2: what moves on the ground, a few draw calls for the whole screen ----
      // water effects are kept to the part of the water not hidden behind the land in front of it
      const batch = new Map(), wbatch = new Map();
      const bpath = (fill, style, width, a, wat) => { a = Math.round(a * 10) / 10; const B = wat ? wbatch : batch, k = (fill ? 'f' : 's') + style + '|' + width + '|' + a; let e = B.get(k); if (!e) B.set(k, e = { p: new Path2D(), fill, style, width, a }); return e.p; };
      const seg = (p, x0, y0, x1, y1) => { p.moveTo(x0, y0); p.lineTo(x1, y1); };
      eachTile(vx0, vx1, vy0, vy1, (x, y, i, tile, cx, cy) => {
        if (!visibleTile(x, y)) return;
        const seed = (x * 73856093 ^ y * 19349663) >>> 0, lf = lifts && lifts.get(i), ly = lf ? -lf[1] : 0;
        if (tile.t === 'water' || tile.t === 'ocean') {
          const oy = A.DEPTH * 0.75 + ly, sd = seed % 13, deep = tile.t === 'ocean', wsk = this.waterStyle(tile.biome), ws = wsk && A.VWATER[wsk];
          if (ws && ws.stars) { // open space: no waves, only stars that twinkle
            for (let k = 0; k < 2; k++) { const ph = (t * (0.5 + k * 0.23) + ((seed >> (k * 5)) % 97) * 0.07) % 3; if (ph > 0.8) continue;
              const a = Math.sin(ph / 0.8 * Math.PI), gx = cx + ((seed >> (3 + k * 4)) % 36 - 18), gy = cy + oy + ((seed >> (7 + k * 3)) % 14 - 7), r = 1.6 + k, q = bpath(true, ws.stars, 0, Math.round(a * 9) / 10, true);
              q.moveTo(gx, gy - r * 1.8); q.lineTo(gx + 0.5, gy); q.lineTo(gx, gy + r * 1.8); q.lineTo(gx - 0.5, gy); q.closePath(); q.moveTo(gx - r * 1.8, gy); q.lineTo(gx, gy - 0.5); q.lineTo(gx + r * 1.8, gy); q.lineTo(gx, gy + 0.5); q.closePath(); }
          } else {
          if (ws && ws.bubbles && lod) { const ph = (t * 0.7 + (seed % 53) * 0.11) % 2.2; if (ph < 1) { const bx = cx + ((seed >> 4) % 30 - 15), by = cy + oy + ((seed >> 9) % 10 - 5), q = bpath(false, ws.bubbles, 1, 0.7 * (1 - ph), true); q.moveTo(bx + 1.5 + ph * 2, by); q.arc(bx, by, 1.5 + ph * 2, 0, Math.PI * 2); } }
          if (lod) { // slow light caustics: a lighter inner diamond that breathes
            const br = 0.5 + Math.sin(t * 0.9 + sd * 1.3) * 0.5, d = A.diamond(cx, cy + oy, hw * 0.62, hh * 0.62), q = bpath(true, '#ffffff', 0, deep ? 0.035 + br * 0.035 : 0.045 + br * 0.045, true);
            q.moveTo(d[0], d[1]); for (let k = 2; k < d.length; k += 2) q.lineTo(d[k], d[k + 1]); q.closePath();
          }
          const sx = Math.sin(t * 1.2 + sd * 0.7) * hw * 0.25, rp = bpath(false, (ws && ws.rip) || '#e8f8ff', 1.2, 0.35, true);
          seg(rp, cx - hw * 0.35 + sx, cy + oy - 2, cx - hw * 0.1 + sx, cy + oy - 2);
          seg(rp, cx + hw * 0.1 - sx, cy + oy + 5, cx + hw * 0.35 - sx, cy + oy + 5);
          if (lod) {
            // shoreline foam that breathes in and out
            for (const [dx, dy, pts] of [[0, -1, [cx, cy + oy - hh, cx + hw, cy + oy]], [1, 0, [cx + hw, cy + oy, cx, cy + oy + hh]], [0, 1, [cx, cy + oy + hh, cx - hw, cy + oy]], [-1, 0, [cx - hw, cy + oy, cx, cy + oy - hh]]]) if (!isW(x + dx, y + dy)) {
              const k = 0.5 + Math.sin(t * 1.8 + seed * 0.3 + dx * 2 + dy) * 0.5;
              const mx = (pts[0] + pts[2]) / 2, my = (pts[1] + pts[3]) / 2, ix = (cx - mx) * 0.12 * k, iy = (cy + oy - my) * 0.12 * k;
              seg(bpath(false, (ws && ws.foam) || '#f4fcff', 1.6, 0.35 + 0.35 * (1 - k), true), pts[0] + ix, pts[1] + iy, pts[2] + ix, pts[3] + iy);
            }
            // sun glints
            const gl = (t * 0.6 + (seed % 97) * 0.031) % 2.4;
            if (gl < 0.45 && !(ws && ws.noGlint)) { const a = Math.sin(gl / 0.45 * Math.PI), gx = cx + ((seed >> 3) % 30 - 15), gy = cy + oy + ((seed >> 7) % 12 - 6), q = bpath(true, '#ffffff', 0, a * 0.9, true);
              q.moveTo(gx, gy - 3); q.lineTo(gx + 0.8, gy); q.lineTo(gx, gy + 3); q.lineTo(gx - 0.8, gy); q.closePath();
              q.moveTo(gx - 3, gy); q.lineTo(gx, gy - 0.6); q.lineTo(gx + 3, gy); q.lineTo(gx, gy + 0.6); q.closePath(); }
          }
          }
          if ((tile.res === 'fish' || tile.res === 'leviathan') && !(ws && (ws.stars || ws.nofish))) fish.push([cx, cy + oy]); // nothing leaps out of space
        }
        // a soft white shimmer runs along borders when zoomed in
        if (lod && tile.terr >= 0) {
          const owner = G.terrOwner(g, tile);
          if (owner >= 0) {
            const gy = (tile.t === 'water' || tile.t === 'ocean' ? cy + A.DEPTH * 0.75 : cy) + ly, a = 0.25 + Math.sin(t * 2 + (x + y) * 0.5) * 0.12;
            for (const [dx, dy, pts] of [[0, -1, [cx, gy - hh, cx + hw, gy]], [1, 0, [cx + hw, gy, cx, gy + hh]], [0, 1, [cx, gy + hh, cx - hw, gy]], [-1, 0, [cx - hw, gy, cx, gy - hh]]]) {
              const nt = G.T(g, x + dx, y + dy);
              // a front edge is hidden by the block of the tile in front of it, unless it is the map's edge
              if ((!nt || G.terrOwner(g, nt) !== owner) && (dx + dy < 0 || !nt)) seg(bpath(false, '#ffffff', 1, a), pts[0], pts[1], pts[2], pts[3]);
            }
          }
        }
      });
      ctx.lineCap = 'round';
      const flush = B => { for (const e of B.values()) { if (e.a <= 0) continue; ctx.globalAlpha = e.a; if (e.fill) { ctx.fillStyle = e.style; ctx.fill(e.p); } else { ctx.strokeStyle = e.style; ctx.lineWidth = e.width; ctx.stroke(e.p); } } };
      if (wbatch.size) { ctx.save(); ctx.clip(this.waterClip(g, viewer, sig)); flush(wbatch); ctx.restore(); }
      flush(batch);
      ctx.globalAlpha = 1;

      // ---- pass 3: everything that stands up, back to front ----
      // while a press is down, note each stamp with what it belongs to, so the tap picks what is drawn
      const rec = this.recHits ? [] : null;
      if (rec) A._rec = (c2, cv, gx, gy, sc) => { if (c2 === ctx && this._hitTag) { const m = ctx.getTransform().invertSelf(); rec.push({ tag: this._hitTag, inv: m, c: cv, x0: gx - cv._ox * sc, y0: gy - cv._oy * sc, w: cv._w * sc, h: cv._h * sc }); } };
      eachTile(vx0, vx1, vy0, vy1, (x, y, i, tile, cx, cy) => {
          if (!visibleTile(x, y)) return;
          if (rec) this._hitTag = ['tile', x, y];
          const seed = (x * 73856093 ^ y * 19349663) >>> 0;
          const lf = lifts && lifts.get(i), bio = (lf && lf[0]) || tile.biome, lift = lf ? lf[1] : 0;
          const bl = this.seasonLook(this.biomeLook(bio), bio, G.snowy(g, tile));
          const water = tile.t === 'water' || tile.t === 'ocean';
          if (lift) { ctx.save(); ctx.translate(0, -lift); }
          const gy = water ? cy + A.DEPTH * 0.75 : cy;
          if (this.sel && this.sel.x === x && this.sel.y === y) {
            ctx.globalAlpha = 0.5 + Math.sin(t * 5) * 0.15; ctx.lineWidth = 2.5; A.poly(ctx, A.diamond(cx, gy, hw - 2, hh - 1), null, '#ffffff'); ctx.lineWidth = 1;
            ctx.globalAlpha = 0.9; ctx.save(); ctx.setLineDash([6, 5]); ctx.lineDashOffset = -t * 18; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(cx, gy, 16, 8, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); ctx.globalAlpha = 1;
          }
          if (this.hl.length && this.hl.some(([a, b]) => a === x && b === y)) { ctx.globalAlpha = 0.25 + Math.sin(t * 4) * 0.12; A.poly(ctx, A.diamond(cx, gy, hw, hh), '#ffe680'); ctx.globalAlpha = 1; }
          {
            // a trade caravan glints along roads that carry a trade route
            if (tile.road && routeSet.has(i) && (!live || live[i])) {
              const ph = t * 0.9 + x * 1.7 + y * 2.3;
              ctx.globalAlpha = 0.85; A.ell(ctx, cx + Math.sin(ph) * hw * 0.32, gy - 1.5 + Math.cos(ph * 2) * 0.6, 2.4, 1.5, '#ffd84a'); ctx.globalAlpha = 1;
            }
          }
          if (tile.wall != null) {
            const dirs = [];
            for (const [dx, dy] of U.DIRS8) { const n = G.T(g, x + dx, y + dy); if (n && n.wall === tile.wall && G.isLand(n)) dirs.push([dx, dy]); }
            const wp = g.players[tile.wall], wsk = wp ? this.skinOf(tile.wall) : null, wf = wp ? SL.FACTIONS[wp.faction] : null;
            const wk = A.wallLook((wsk && wsk.city) || (wf ? wf.city : 'stone')), wc = this.ownerColor(tile.wall), dk = dirs.map(d => d.join('')).join(',');
            popDraw((b, xx, yy, tq) => A.drawWallTile(b, xx, yy, s, dirs, wk, wc, tq), cx, gy, null, 'wall|' + wk + '|' + wc + '|' + dk);
          }
          if (tile.t === 'forest') A.drawForest(ctx, cx, gy, s, bl.tree, bl.treeColor, seed, lod ? t : null, A.popEnabled ? this.treeFn : null);
          else if (tile.t === 'mountain') {
            if (A.popEnabled) { ctx.globalAlpha = 0.2; A.ell(ctx, cx + 4, gy + 4, 17, 5.5, '#000'); ctx.globalAlpha = 1; this.stamp(ctx, this.mountainSprite(bl.mountain, seed, bl.th && bl.th.mtn), cx, gy); }
            else A.drawMountain(ctx, cx, gy, s, bl.mountain, seed, false, bl.th && bl.th.mtn);
          }
          if (lift) { ctx.restore(); ctx.globalAlpha = lift / 5 * 0.5; A.poly(ctx, A.diamond(cx, gy - lift, hw, hh), '#fff8d8'); ctx.globalAlpha = 1; }
          if (tile.res && !tile.imp) {
            const vk = bl.th && bl.th.rk[tile.res], fl = vk && A.VRES && !water; // the region's own resources; those on land stand still
            if (A.popEnabled && (fl || tile.res === 'fruit' || tile.res === 'game' || tile.res === 'ore')) popDraw((b, x, y, tq) => A.drawResource(b, x, y, s, tile.res, tq, vk), cx, gy, null, 'res|' + tile.res + (vk ? '|' + vk : ''));
            else A.drawResource(ctx, cx, gy, s, tile.res, t + (seed % 7), vk);
          }
          if (tile.imp) {
            const o = G.terrOwner(g, tile), t0 = this.impFx.get(i);
            const k = t0 != null ? cl((t - t0) / 0.55, 0, 1) : 1;
            if (k < 1) { ctx.save(); ctx.translate(cx, gy); const e = E.elastic(k); ctx.scale(0.4 + 0.6 * e, e); ctx.translate(-cx, -gy); } else if (t0 != null) this.impFx.delete(i);
            const ic = o >= 0 ? this.ownerColor(o) : '#a0a0a0';
            popDraw((b, x, y, tq) => A.drawImprovement(b, x, y, s, tile.imp, ic, tq), cx, gy, null, 'imp|' + tile.imp + '|' + ic + '|' + (A.IMPWORLD || ''));
            if (k < 1) ctx.restore();
          }
          if (tile.village) popDraw((b, x, y, tq) => A.drawVillage(b, x, y, s, tq), cx, gy, null, 'vil');
          if (tile.camp) { const ck = SL.campOf(tile), tr = tile.campTier | 0; popDraw((b, x, y, tq) => { A.drawCamp(b, x, y, s, tq, ck); A.drawCampTier(b, x, y, s, tr, tq); }, cx, gy, tr >= 3 ? CAMPB : null, 'camp|' + ck + '|' + tr); if (this.fxOn && Math.random() < 0.08) this.add({ kind: 'ember', x: cx + (Math.random() - 0.5) * 4, y: gy - 4, vy: -14, life: 0.9, color: Math.random() < 0.5 ? '#ff8a1a' : '#ffd04a', world: true }); }
          if (tile.ruin) { const rk = A.ruinKind(x, y, G.isWater(tile)); popDraw((b, xx, yy) => A.drawRuin(b, xx, yy, s, rk), cx, gy, null, 'ruin|' + rk); if ((t * 0.5 + seed % 11) % 3 < 0.05 && Math.random() < 0.3) this.add({ kind: 'sparkle', x: cx + (Math.random() - 0.5) * 20, y: gy - 10, vy: -8, life: 0.9, color: '#ffe680' }); }
          if (tile.mon) { const mf = SL.FACTIONS[tile.monFid] ? tile.monFid : 'valdren', mk = SL.getSkin(mf, tile.monSkin | 0), ms = (SL.WONDERS[mf] || {}).shape || 'obelisk'; popDraw((b, xx, yy, tq) => A.drawMonument(b, xx, yy, 1, tile.mon, ms, mk.primary, mk.secondary, tq), cx, gy, MONB, 'mon|' + tile.mon + '|' + mf + '|' + (tile.monSkin | 0)); if (this.fxOn && Math.random() < (tile.mon === 'apex' ? 0.12 : 0.03)) this.add({ kind: 'sparkle', x: cx + (Math.random() - 0.5) * 18, y: gy - 20 - Math.random() * (tile.mon === 'apex' ? 40 : 20), vy: -6, life: 1, color: '#ffe680' }); }
          if (tile.city >= 0) {
            const c = G.city(g, tile.city);
            if (rec) this._hitTag = ['city', x, y];
            const f = c.owner >= 0 ? SL.FACTIONS[g.players[c.owner].faction] : null;
            const sk = c.owner >= 0 ? this.skinOf(c.owner) : null;
            const fx = this.cfx.get(c.id);
            let sy = 1, sxs = 1;
            if (fx) {
              if (fx.rise != null) { const k = cl((t - fx.rise) / 0.7, 0, 1); sy = E.elastic(k); sxs = 0.6 + 0.4 * E.out(k); if (k >= 1) fx.rise = null; }
              if (fx.bump != null) { const k = cl((t - fx.bump) / 0.45, 0, 1); sy *= 1 + Math.sin(k * Math.PI) * 0.18; sxs *= 1 - Math.sin(k * Math.PI) * 0.06; if (k >= 1) fx.bump = null; }
            }
            if (sy !== 1 || sxs !== 1) { ctx.save(); ctx.translate(cx, gy + 6); ctx.scale(sxs, sy); ctx.translate(-cx, -gy - 6); }
            if (c.wonder) { const wd = SL.WONDERS[c.wonder], wsk = SL.getSkin(c.wonder, 0); popDraw((b, x, y, tq) => A.drawWonder(b, x, y, 1.3, wd.shape, wsk.primary, wsk.secondary, tq), cx + 15, gy - 3, { OX: 34, OY: 64, W: 68, H: 74 }, 'wonder|' + c.wonder); if (this.fxOn && Math.random() < 0.05) this.add({ kind: 'sparkle', x: cx + 15 + (Math.random() - 0.5) * 14, y: gy - 36 - Math.random() * 12, vy: -6, life: 0.9, color: '#ffe680', world: true }); }
            // a city you can act on (train a unit, or claim a level-up reward) glows softly
            if (c.owner >= 0 && c.owner === g.current && c.owner === this.viewer && g.players[c.owner].human && !this.anims.length && SL.settings.idleGlow !== false
              && (c.pending.length || (G.canTrainAt(g, c) && G.trainable(g, c).some(o => o.cost <= g.players[c.owner].stars)))) {
              const k = 0.5 + 0.5 * Math.sin(t * 3.2 + c.id);
              ctx.save(); ctx.globalAlpha = 0.35 + 0.3 * k;
              const gr = ctx.createRadialGradient(cx, gy, 4, cx, gy, 30); gr.addColorStop(0, c.pending.length ? '#ffe680' : '#fff6c8'); gr.addColorStop(1, 'rgba(255,255,255,0)');
              ctx.fillStyle = gr; ctx.beginPath(); ctx.ellipse(cx, gy, 31, 15.5, 0, 0, Math.PI * 2); ctx.fill();
              ctx.globalAlpha = 0.55 + 0.35 * k; ctx.lineWidth = 2; ctx.strokeStyle = c.pending.length ? '#ffe680' : '#ffffff';
              A.poly(ctx, A.diamond(cx, gy, hw - 3, hh - 1.5), null, ctx.strokeStyle); ctx.restore();
            }
            const cityOpt = { style: (sk && sk.city) || (f ? f.city : 'hut'), level: c.level, primary: sk ? sk.primary : '#aaa', secondary: sk ? sk.secondary : '#ddd', capital: c.capital && c.owner === c.founder, walls: c.walls, legendary: sk && sk.legendary, aura: sk && sk.aura, deco: sk && sk.deco, t, ground: bl.ground, seed: c.id + ':' + c.name, tree: bl.tree, treeColor: bl.treeColor, spec: c.spec || null };
            popDraw((b, x, y, tq) => A.drawCity(b, x, y, s, Object.assign(cityOpt, { t: tq })), cx, gy, CITYB, 'city|' + c.id + '|' + cityOpt.style + '|' + c.level + '|' + cityOpt.primary + '|' + cityOpt.secondary + '|' + cityOpt.capital + '|' + cityOpt.walls + '|' + cityOpt.ground + '|' + (sk ? sk.name : '') + '|' + (c.spec || ''));
            if (sy !== 1 || sxs !== 1) ctx.restore();
            // the city's production buildings stand around its edge
            if (lod && c.owner >= 0) { const bs = this.cityProps(c); for (let q = 0; q < bs.length && q < BSPOT.length; q++) { const b = bs[q], [bx, by] = BSPOT[q]; popDraw((bb, x, y, tq) => A.drawBuilding(bb, x, y, 0.5, b.look, cityOpt.primary, cityOpt.secondary, tq, b.icon), cx + bx, gy + by, BLDB, 'bld|' + b.look + '|' + cityOpt.primary + '|' + cityOpt.secondary + '|' + (b.icon || '')); } }
            if (c.level >= 2) smoke.push([cx, gy, Math.min(4, c.level - 1)]);
            if (sk && sk.fx && this.fxOn && Math.random() < 0.04) this.particles.push(Object.assign(A.fxSpawn(sk.fx, cx, gy, 1, sk.aura), { world: true }));
          }
          if (moveSet && moveSet.has(i)) {
            // orange: land of a faction you have no open-borders treaty with (they may take it as an act of war)
            const b = Math.sin(t * 4 - (x + y) * 0.7), mc = this.moves.get(i).trespass != null ? '#ffa040' : '#ffffff';
            ctx.globalAlpha = 0.2 + b * 0.06; A.poly(ctx, A.diamond(cx, gy, hw - 3, hh - 1.5), mc);
            ctx.globalAlpha = 0.9; A.ell(ctx, cx, gy - 1 - b * 1.2, 5.5 + b * 0.6, 2.8 + b * 0.3, mc); ctx.globalAlpha = 1;
          }
          // explored land outside current sight is dimmed: it may hide enemies
          if (live && !live[i] && staticOn(tile)) { ctx.globalAlpha = 0.2; A.poly(ctx, [cx - hw, gy, cx, gy - hh, cx + hw, gy, cx + hw, gy + A.DEPTH, cx, gy + hh + A.DEPTH, cx - hw, gy + A.DEPTH], '#0c1628'); ctx.globalAlpha = 1; }
          const marks = seenBy[i];
          if (marks) for (const m of marks) this.drawSeenMarker(ctx, m, cx, gy + (water ? 0 : 0), t);
          if (water && g.storms && g.storms.some(st => st.x === x && st.y === y)) stormSpots.push([cx, gy]);
          const list = unitsBy[i];
          if (list) for (const u of list) { if (rec) this._hitTag = this.offsets[u.id] ? null : ['unit', u.x, u.y]; this.drawUnitAt(ctx, u, t); }
          if (rec) this._hitTag = null;
          if (atkSet.has(i)) {
            ctx.save(); ctx.translate(cx, gy - 2); ctx.strokeStyle = '#ff3a2a'; ctx.lineWidth = 2.5; ctx.globalAlpha = 0.75 + Math.sin(t * 6) * 0.2;
            const rr = 1 + Math.sin(t * 6) * 0.06;
            for (let q = 0; q < 4; q++) { const a0 = t * 1.6 + q * Math.PI / 2; ctx.beginPath(); ctx.ellipse(0, 0, 20 * rr, 10 * rr, 0, a0, a0 + 0.9); ctx.stroke(); }
            ctx.restore();
            const fc = this.forecast && this.forecast.get(i); if (fc) fcSpots.push([cx, gy, fc]);
          }
          const rv = this.reveal.get(i);
          if (rv != null) {
            const k = (t - rv) / 0.6;
            if (k >= 1) this.reveal.delete(i);
            else { ctx.save(); ctx.globalAlpha = 1 - E.out(cl(k, 0, 1)); ctx.translate(cx, cy - k * 10); const sc = 1 + cl(k, 0, 1) * 0.35; ctx.scale(sc, sc); A.drawCloud(ctx, 0, 0, s, seed, t); ctx.restore(); }
          }
      });
      if (rec) { A._rec = null; this._hitTag = null; this.hits = { list: rec, cam: this.cam.x + '|' + this.cam.y + '|' + this.cam.z, at: performance.now() }; }
      this.fishSpots = fish; this.smokeSpots = smoke; this.stormSpots = stormSpots;
      for (const [sx, sy] of stormSpots) A.drawStorm(ctx, sx, sy, 1, t, (sx * 7 + sy * 3) | 0);
      for (const [fx, fy, fc] of fcSpots) this.drawForecast(ctx, fx, fy, fc, t);
      for (const gh of this.ghosts) this.drawGhost(ctx, gh, t);
      this.drawProjectiles(ctx, t);
      for (const p of this.particles) if (p.world) this.drawFx(ctx, p);
      // soft fog: a smooth dark falloff over land you remember, then rolling mist over what you have not seen
      if (fogOn && SL.settings.softFog !== false) { const F = this.fogMasks(g, viewer, live); this.drawFogDim(ctx, F); ctx.save(); ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0); this.drawMist(ctx, F); ctx.restore(); }
      // zoomed far out, high clouds drift over the whole map
      if (this.fxOn && this.wxI.clouds > 0.02 && this.hclouds) {
        const span = (w + h) * hw, [ox] = this.iso(0, 0);
        for (const c of this.hclouds) {
          c.x += c.v * this.dt / 300; if (c.x > 1.25) { c.x = -0.25; c.y = Math.random(); }
          const px = ox - span / 2 + c.x * span * 1.1, py = c.y * (w + h) * hh - 40, sc = c.s * (1.5 + (w + h) / 40);
          ctx.globalAlpha = 0.1 * this.wxI.clouds; ctx.drawImage(this.cloudSprite(c.k), px - 160 * sc + 30, py - 80 * sc + 90, 320 * sc, 160 * sc * 0.9);
          ctx.globalAlpha = 0.38 * this.wxI.clouds; ctx.drawImage(this.cloudSprite(c.k), px - 160 * sc, py - 80 * sc, 320 * sc, 160 * sc);
        }
        ctx.globalAlpha = 1;
      }
      // ambient: drifting cloud shadows and birds above everything
      if (this.fxOn) {
        const span = (w + h) * hw;
        for (const c of this.clouds) {
          const [ox, oy] = this.iso(0, 0); const px = ox - span / 2 + c.x * span * 1.2, py = c.y * (w + h) * hh;
          const gr = ctx.createRadialGradient(px, py, 0, px, py, c.r); gr.addColorStop(0, 'rgba(10,25,45,0.10)'); gr.addColorStop(1, 'rgba(10,25,45,0)');
          ctx.fillStyle = gr; ctx.beginPath(); ctx.ellipse(px, py, c.r, c.r * 0.55, 0, 0, Math.PI * 2); ctx.fill();
        }
        for (const b of this.birds) {
          const f = Math.sin(t * 9 + b.ph) * 3.2, dir = Math.sign(b.vx);
          ctx.globalAlpha = 0.18; A.ell(ctx, b.x, b.y + 70, 3, 1.2, '#000'); ctx.globalAlpha = 0.85;
          A.line(ctx, [b.x - 5, b.y - f, b.x - 1 * dir, b.y + 1, b.x + 5, b.y - f], '#2a2a34', 1.4); ctx.globalAlpha = 1;
        }
      }
      for (const c of g.cities) {
        if (viewer != null && !G.explored(g, viewer, c.x, c.y)) continue;
        const [lx, ly] = this.iso(c.x, c.y); if (lx < vx0 - 60 || lx > vx1 + 60 || ly < vy0 - 40 || ly > vy1 + 60) continue; // off screen
        this.drawCityLabel(ctx, c);
      }
      // zoomed all the way in on a city centre: the city hub opens
      let hub = null;
      if (this.cam.z >= A.ZOOM_MAX * 0.8 && !this.zoomGoal) for (const c of g.cities) { if (viewer != null && !G.explored(g, viewer, c.x, c.y)) continue; const [ix, iy] = this.iso(c.x, c.y); if (Math.abs(ix - this.cam.x) < 22 && Math.abs(iy - 10 - this.cam.y) < 18) { hub = c; break; } }
      if ((hub && hub.id) !== this.hubCity) { this.hubCity = hub && hub.id; if (this.onHub) this.onHub(hub); }
      ctx.restore();
      if (this.fxOn) this.drawWeather(ctx); else this.setTint(null);
    }
    // compose the pose for a unit: director pose + one-shot fx + idle fidgets
    poseFor(key, t, base) {
      const ps = Object.assign({}, base || this.poses[key] || {});
      const f = this.ufx.get(key);
      if (f) {
        if (f.spawn != null) { const k = (t - f.spawn) / 0.45; if (k < 1) ps.spawn = cl(k, 0, 1); else f.spawn = null; }
        if (f.flashAt != null) { const k = (t - f.flashAt) / 0.3; if (k < 1) { ps.flash = Math.max(ps.flash || 0, 1 - k); ps.dx = Math.sin(k * 40) * 2 * (1 - k); } else f.flashAt = null; }
        if (f.jump != null) { const k = (t - f.jump) / 0.5; if (k < 1) { ps.hop = (ps.hop || 0) + Math.sin(k * Math.PI) * 9; ps.arm = (ps.arm || 0) - Math.sin(k * Math.PI) * 2.2; } else f.jump = null; }
        if (f.pick != null) { const k = (t - f.pick) / 0.28; if (k < 1) { ps.hop = (ps.hop || 0) + Math.sin(k * Math.PI) * 5; ps.squash = (ps.squash || 0) + (k > 0.8 ? -0.08 : 0.04); } else f.pick = null; }
        if (f.land != null) { const k = (t - f.land) / 0.22; if (k < 1) ps.squash = (ps.squash || 0) - 0.1 * (1 - k); else f.land = null; }
      }
      if (!this.poses[key] && !ps.hop) {
        const cyc = (t * 0.09 + (typeof key === 'number' ? key : 0) * 0.618) % 1;
        if (cyc < 0.03) { const k = cyc / 0.03; ps.hop = Math.sin(k * Math.PI) * 3; ps.squash = k < 0.2 ? -0.05 : 0; }
        else if (cyc > 0.5 && cyc < 0.53) { const k = (cyc - 0.5) / 0.03; ps.arm = (ps.arm || 0) - Math.sin(k * Math.PI) * 0.9; }
      }
      return ps;
    }
    drawUnitAt(ctx, u, t) {
      const g = this.g, o = this.offsets[u.id];
      const x = o ? o.x : u.x, y = o ? o.y : u.y;
      let [cx, cy] = this.iso(x, y);
      const tile = G.T(g, u.x, u.y);
      if (G.isWater(tile) && !o) cy += A.DEPTH * 0.75;
      const p = u.owner >= 0 ? g.players[u.owner] : { faction: 'wilds', human: false };
      const asc = u.owner >= 0 && p.techs && p.techs.asc_champion && SL.UNITS[u.type].champion;
      const sk = u.inv ? SL.invaderSkin(u.inv) : asc ? this.ascSkin(this.skinOf(u.owner)) : this.skinOf(u.owner);
      const spent = u.owner === g.current && p.human && u.moved && u.attacked;
      const f = this.uf(u.id);
      if (o) f.flip = o.flip;
      const flip = f.flip != null ? f.flip : (u.x - u.y) > (g.map.w / 2 - g.map.h / 2);
      const stealthMine = G.stats(g, u).ab.has('stealth') && u.owner === this.viewer;
      const pose = this.poseFor(u.id, t);
      // pieces the player can still use glow softly, like they are ready to be picked up
      const ready = p.human && u.owner === g.current && u.owner === this.viewer && !this.anims.length && !o && !u.frozen && (!u.moved || G.attackTargets(g, u).length > 0) && SL.settings.idleGlow !== false;
      const uo = { type: u.type, faction: p.faction, skin: sk, boat: u.boat, t: t + u.id, flip, alpha: stealthMine ? 0.6 : (spent ? 0.72 : 1), pose };
      const still = !o && !this.poses[u.id] && !Object.keys(pose).length;
      let troops = null;
      if (this.realArmy && !u.boat && A.popEnabled) troops = this.drawFormation(ctx, cx, cy, u, uo, ready ? '#fff6c8' : null, still);
      else this.drawPiece(ctx, cx, cy, uo, ready ? '#fff6c8' : null, still);
      if (asc) { const k = 0.6 + 0.4 * Math.sin(t * 2 + u.id); ctx.save(); ctx.globalAlpha = 0.5 + 0.3 * k; ctx.strokeStyle = '#ffe680'; ctx.shadowColor = '#ffd040'; ctx.shadowBlur = 8; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.ellipse(cx, cy - 44 - k, 7, 2.4, 0, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 0.18 * k; A.circ(ctx, cx, cy - 18, 22, '#fff2b0', 10); ctx.restore(); if (this.fxOn && Math.random() < 0.12) this.add({ kind: 'sparkle', x: cx + (Math.random() - 0.5) * 18, y: cy - 10 - Math.random() * 26, vy: -14, life: 0.9, color: '#ffe680' }); }
      if (SL.UNITS[u.type].champion && !troops) { const k = 0.6 + 0.4 * Math.sin(t * 2.4 + u.id); ctx.save(); ctx.globalAlpha = 0.85; ctx.font = 'bold 9px sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#ffe04a'; ctx.shadowColor = '#ffb020'; ctx.shadowBlur = 4 + 4 * k; ctx.fillText('♛', cx, cy - 46 - k * 1.5); ctx.restore(); }
      if (u.burn > 0) { if (this.fxOn && Math.random() < 0.25) this.add({ kind: 'ember', x: cx + (Math.random() - 0.5) * 16, y: cy - 6 - Math.random() * 18, vy: -22, life: 0.6, color: Math.random() < 0.5 ? '#ff6a1a' : '#ffd04a', world: true }); ctx.globalAlpha = 0.85; A.circ(ctx, cx - 9, cy - 32 + Math.sin(t * 6) * 1.2, 2.4, '#ff7a1a', 6); ctx.globalAlpha = 1; }
      if (u.pinned > 0) { ctx.save(); ctx.globalAlpha = 0.7; ctx.strokeStyle = '#e8e0c8'; ctx.lineWidth = 1.1; for (let q = 0; q < 3; q++) { ctx.beginPath(); ctx.ellipse(cx, cy - 2 - q * 2.2, 11 - q * 1.5, 4.5 - q * 0.6, 0, 0, Math.PI * 2); ctx.stroke(); } ctx.restore(); }
      if (u.shaken > 0) { ctx.save(); ctx.globalAlpha = 0.8; ctx.strokeStyle = '#c8a0ff'; ctx.lineWidth = 1.2; ctx.beginPath(); for (let q = 0; q < 14; q++) { const a = t * 5 + q * 0.6, r = 1 + q * 0.35; ctx.lineTo(cx + 9 + Math.cos(a) * r, cy - 38 + Math.sin(a) * r * 0.6); } ctx.stroke(); ctx.restore(); }
      if (u.frozen) { ctx.globalAlpha = 0.45 + Math.sin(t * 3) * 0.08; A.poly(ctx, [cx - 10, cy, cx - 8, cy - 30, cx + 8, cy - 30, cx + 10, cy], '#bff0ff'); ctx.globalAlpha = 1; if (Math.random() < 0.03) this.add({ kind: 'snow', x: cx + (Math.random() - 0.5) * 16, y: cy - 28, vy: 8, life: 1, color: '#fff' }); }
      if (u.poison) { ctx.globalAlpha = 0.8; A.circ(ctx, cx + 9, cy - 32 + Math.sin(t * 4) * 1.5, 2.6, '#7aff3a', 6); ctx.globalAlpha = 1; if (Math.random() < 0.04) this.add({ kind: 'bubble', x: cx + (Math.random() - 0.5) * 12, y: cy - 20, vy: -10, life: 0.8, color: '#9aff5a' }); }
      if (sk.fx && this.fxOn && sk.legendary && Math.random() < 0.06) this.particles.push(Object.assign(A.fxSpawn(sk.fx, cx, cy, 1, sk.aura), { world: true }));
      // health badge (tweens toward the real value once the hit lands)
      if (f.hs == null) f.hs = u.hp;
      if (!(f.hold > t)) f.hs += (u.hp - f.hs) * Math.min(1, this.dt * 7);
      const hp = Math.max(0, Math.round(f.hs)), pulse = Math.abs(f.hs - u.hp) > 0.3 ? 1.25 : 1;
      const bx = cx - 13, by = cy + 2;
      const bc = u.inv ? SL.INVADERS[u.inv].primary : this.ownerColor(u.owner), gl = u.owner >= 0 && SL.cbGlyph ? SL.cbGlyph(u.owner) || '' : '';
      const mark = u.inv ? SL.INVADERS[u.inv].icon : SL.UNITS[u.type].boss ? '👑' : '☠';
      const hb = this.miniSprite('hb|' + hp + '|' + bc + '|' + (u.owner < 0 ? 1 : 0) + '|' + gl + '|' + pulse + '|' + (u.owner < 0 ? mark : ''), 22, 30, 11, 19, x => {
        A.circ(x, 0, 0, 6.5 * pulse, u.owner < 0 ? '#2a1a10' : '#ffffff', 10); A.circ(x, 0, 0, 5.3 * pulse, bc, 10);
        x.font = 'bold 7px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
        x.fillStyle = U.hex2rgb(bc).reduce((a, b) => a + b, 0) > 420 ? '#111' : '#fff'; x.fillText(hp, 0, 0.5);
        if (u.owner < 0) { x.font = 'bold 8px sans-serif'; x.fillStyle = '#e8d8b0'; x.fillText(mark, 0, -9); }
        else if (gl) { x.font = 'bold 7px sans-serif'; x.fillStyle = '#fff'; x.strokeStyle = '#000'; x.lineWidth = 2; x.strokeText(gl, 0, -9); x.fillText(gl, 0, -9); }
      });
      ctx.drawImage(hb, bx - hb._ox, by - hb._oy, hb._w, hb._h);
      ctx.font = 'bold 7px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      if (troops && this.cam.z * this.dpr >= 1.5) { ctx.font = 'bold 6px sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(0,0,0,0.75)'; ctx.fillStyle = '#fff'; const tx = troops.label; ctx.strokeText(tx, bx, by + 10); ctx.fillText(tx, bx, by + 10); }
      if (u.promos.length || G.canPromote(u)) { const cp = G.canPromote(u); ctx.fillStyle = cp ? '#ffe04a' : '#f2c230'; ctx.font = 'bold 7px sans-serif'; ctx.fillText('★'.repeat(Math.max(1, u.promos.length)) + (cp ? '!' : ''), cx + 12, cy + 2 - (cp ? Math.abs(Math.sin(t * 4)) * 2 : 0)); }
    }
    // Realistic Army: the unit as a body of troops, each figure a small copy of its model, all inside the tile
    drawFormation(ctx, cx, cy, u, uo, glow, still) {
      const L = this.look(uo.type, uo.faction, uo.skin), T = A.troops(u.type, L), s = G.stats(this.g, u);
      const frac = Math.max(0, Math.min(1, u.hp / s.maxHp));
      const n = T.shape === 'hero' ? 5 : Math.max(1, Math.ceil(T.n * frac));
      const pts = A.formation(T.shape, n), hw = A.TW / 2, hh = A.TH / 2;
      if (glow) { const k = 0.55 + 0.45 * Math.sin(uo.t * 3.2); ctx.save(); ctx.globalAlpha = (uo.alpha == null ? 1 : uo.alpha) * (0.22 + 0.16 * k); const gr = ctx.createRadialGradient(cx, cy, 2, cx, cy, 26); gr.addColorStop(0, glow); gr.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.ellipse(cx, cy, 27, 13, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
      let guard = null;
      if (T.shape === 'hero') { const fid = uo.faction; guard = this.guardType || (this.guardType = {}); if (!guard[fid]) guard[fid] = SL.rosterFor(fid).find(t => (SL.UNITS[t].baseType || t) === 'defender') || SL.rosterFor(fid)[0]; guard = guard[fid]; }
      for (let i = 0; i < pts.length; i++) {
        const [pu, pv] = pts[i], hero = T.shape === 'hero' && i === pts.length - 1;
        const fx = cx + pu * hw, fy = cy + pv * hh, sc = hero ? T.sc : guard ? 0.36 : T.sc;
        const fuo = Object.assign({}, uo, { t: uo.t + i * 0.37, type: guard && !hero ? guard : uo.type });
        fuo.L = guard && !hero ? this.look(guard, uo.faction, uo.skin) : L;
        ctx.save(); ctx.translate(fx, fy); ctx.scale(sc, sc);
        this.pieceScale = sc;
        try { this.drawPiece(ctx, 0, 0, fuo, null, still); } finally { this.pieceScale = 1; }
        ctx.restore();
      }
      const men = T.shape === 'hero' ? 'Hero +' + Math.round(T.guard) : (Math.max(1, Math.round(T.men * frac)) + (T.what === 'engines' ? ' engines' : T.what === 'beasts' ? ' beasts' : T.what === 'drakes' ? ' drakes' : T.what === 'rats' ? ' rats' : '') + (T.crew ? ' · ' + T.crew + ' crew' : ''));
      return { label: men };
    }
    // the buildings to show around a city: production halls first (the faction's own first of all)
    cityProps(c) {
      const out = [];
      for (const k of Object.keys(c.upgrades)) {
        if (!c.upgrades[k]) continue;
        if (k.includes(':')) { const b = SL.buildingDef(k); if (b) out.unshift({ k, look: 'faction', icon: b.icon }); }
        else if (SL.CITY_BUILDINGS[k]) out.push({ k, look: SL.CITY_BUILDINGS[k].look });
        else if (k === 'barracks') out.push({ k, look: 'hall' });
        else if (k === 'sanctum') out.push({ k, look: 'temple' });
        else if (k === 'shipyard') out.push({ k, look: 'workshop' });
      }
      return out;
    }
    // a unit's resolved look, kept (a faction's units do not change mid-game)
    look(type, fid, skin) {
      const k = type + '|' + fid + '|' + (skin && skin.name || '');
      let L = this.lookCache && this.lookCache.get(k);
      if (!L) { if (!this.lookCache || this.lookCache.size > 4000) this.lookCache = new Map(); L = A.resolve(type, fid, skin); this.lookCache.set(k, L); }
      return L;
    }
    // a unit as a pop-out piece: idle ones use baked frames, animated ones are composed live
    drawPiece(ctx, cx, cy, uo, glow, still) {
      const L = uo.L || this.look(uo.type, uo.faction, uo.skin);
      uo.L = L;
      if (!A.popEnabled) { // flat look: a still unit is a baked flat sprite, a moving one is drawn as it moves
        if (!still) { A.drawUnit(ctx, cx, cy, 1, uo); return; }
        this.shadowAt(ctx, cx, cy, L, uo);
        const fc = this.popCached('u|' + uo.type + '|' + uo.faction + '|' + (uo.skin.name || '') + '|' + (uo.boat || '') + '|' + (uo.flip ? 1 : 0), A.unitBox(L),
          (b, x, y, tq) => A.drawUnit(b, x, y, 1, { type: uo.type, faction: uo.faction, skin: uo.skin, boat: uo.boat, flip: uo.flip, t: tq, noShadow: true, L }), null, uo.t, A.BREATH, 8);
        if (fc) A.stampPop(ctx, fc, cx, cy, 1, uo.alpha); else A.drawUnit(ctx, cx, cy, 1, uo);
        return;
      }
      if (!still) { this.drawPosed(ctx, cx, cy, uo, L); return; }
      this.shadowAt(ctx, cx, cy, L, uo);
      const key = 'u|' + uo.type + '|' + uo.faction + '|' + (uo.skin.name || '') + '|' + (uo.boat || '') + '|' + (uo.flip ? 1 : 0);
      const c = this.popCached(key, A.unitBox(L), (b, x, y, tq) => A.drawUnit(b, x, y, 1, { type: uo.type, faction: uo.faction, skin: uo.skin, boat: uo.boat, flip: uo.flip, t: tq, noShadow: true, L }),
        { thick: uo.boat ? 2 : 3, rim: 0.5, halo: true, ink: L.ghost ? 'rgba(20,40,60,0.5)' : null, top: L.ghost ? 0.85 : 1 }, uo.t, A.BREATH, 8);
      if (c) A.stampPop(ctx, c, cx, cy, 1, uo.alpha, glow, uo.t, A.unitBox(L).W > 110 ? 22 : 16);
    }
    // an animated unit: the model is baked once per walk-cycle step (8 per stride) and weapon-swing
    // step; hops, leans, squashes, falls and hit flashes are applied to that sprite as transforms,
    // so a moving, fighting or idling unit costs about as much as a still one
    drawPosed(ctx, cx, cy, uo, L) {
      const ps = uo.pose || {}, TAU = Math.PI * 2;
      const walk = ps.walkAmp ? Math.round((((ps.walkPh || 0) % TAU) + TAU) % TAU / TAU * 8) % 8 : -1;
      const arm = ps.arm ? Math.max(-2.5, Math.min(2.5, Math.round(ps.arm * 4) / 4)) : 0;
      const [bs, bk] = this.pieceBake();
      const base = 'u|' + uo.type + '|' + uo.faction + '|' + (uo.skin.name || '') + '|' + (uo.boat || '') + '|' + (uo.flip ? 1 : 0);
      const key = 'p|' + base + bk + '|' + walk + '|' + arm;
      const box = A.unitBox(L);
      let c = this.sprites.get(key);
      if (!c) {
        if (this.bakeBudget > 0 && performance.now() < this.bakeUntil) {
          this.bakeBudget--;
          const pose = walk >= 0 ? { walkPh: walk / 8 * TAU, walkAmp: ps.walkAmp, arm } : { arm };
          c = A.popBake(bs, box, (b, x, y) => A.drawUnit(b, x, y, 1, { type: uo.type, faction: uo.faction, skin: uo.skin, boat: uo.boat, flip: uo.flip, t: 0, noShadow: true, L, pose }),
            { thick: uo.boat ? 2 : 3, rim: 0.5, ink: L.ghost ? 'rgba(20,40,60,0.5)' : null, top: L.ghost ? 0.85 : 1 });
          this.sprites.set(key, c);
        } else c = this.sprites.get(base + bk + '#last') || (this.oldSprites && (this.oldSprites.get(key) || this.oldSprites.get(base + bk + '#last')));
        if (!c) { // nothing baked yet for this unit: bake its still frame now
          c = this.popCached(base, box, (b, x, y, tq) => A.drawUnit(b, x, y, 1, { type: uo.type, faction: uo.faction, skin: uo.skin, boat: uo.boat, flip: uo.flip, t: tq, noShadow: true, L }),
            { thick: uo.boat ? 2 : 3, rim: 0.5, halo: true, ink: L.ghost ? 'rgba(20,40,60,0.5)' : null, top: L.ghost ? 0.85 : 1 }, uo.t, A.BREATH, 8);
        }
      }
      if (!c) return;
      if (!uo.noShadow) this.shadowAt(ctx, cx, cy, L, uo);
      ctx.save();
      ctx.translate(cx, cy);
      if (ps.spawn != null && ps.spawn < 1) { const k = ps.spawn, e = k < 0.6 ? (k / 0.6) * 1.18 : 1.18 - (k - 0.6) / 0.4 * 0.18; ctx.scale(e, e); }
      ctx.translate(ps.dx || 0, -(ps.hop || 0) + (ps.dy || 0));
      if (ps.rot) ctx.rotate(ps.rot);
      if (ps.squash) ctx.scale(1 - ps.squash * 0.6, 1 + ps.squash);
      if (ps.lean) ctx.rotate(ps.lean * (uo.flip ? -1 : 1));
      A.stampPop(ctx, c, 0, 0, 1, uo.alpha);
      if (ps.flash > 0.02) { // hit flash: the same sprite added on top, brightening it
        ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, ps.flash) * 0.85 * (uo.alpha == null ? 1 : uo.alpha);
        ctx.drawImage(c, -c._ox, -c._oy, c._w, c._h);
      }
      ctx.restore();
    }
    drawGhost(ctx, gh, t) {
      const g = this.g, p = { faction: this.fid(gh.owner) };
      const o = gh.key && this.offsets[gh.key];
      const [cx, cy0] = this.iso(o ? o.x : gh.x, o ? o.y : gh.y);
      const tl = G.T(g, gh.x, gh.y), cy = cy0 + (G.isWater(tl) ? A.DEPTH * 0.75 : 0);
      let pose = Object.assign({}, gh.key ? this.poses[gh.key] : {}), alpha = 1;
      const f = gh.key && this.ufx.get(gh.key);
      if (gh.dieAt == null) alpha = 1 - (t - gh.t0) / gh.dur;
      else if (t >= gh.dieAt) {
        const k = cl((t - gh.dieAt) / 0.7, 0, 1), side = (o && o.flip) ? -1 : 1;
        pose.rot = -side * 1.35 * E.out(Math.min(1, k * 1.7)); pose.dy = k * 7; pose.flash = Math.max(pose.flash || 0, 1 - k * 3);
        alpha = 1 - Math.max(0, (k - 0.35) / 0.65);
      }
      if (!A.popEnabled) { A.drawUnit(ctx, cx, cy, 1, { type: gh.type, faction: p.faction, skin: this.skinOf(gh.owner), boat: gh.boat, t, alpha: Math.max(0, alpha), flip: o ? o.flip : (f && f.flip), pose }); return; }
      const guo = { type: gh.type, faction: p.faction, skin: this.skinOf(gh.owner), boat: gh.boat, t, alpha: Math.max(0, alpha), flip: o ? o.flip : (f && f.flip), pose };
      this.drawPosed(ctx, cx, cy, guo, A.resolve(gh.type, p.faction, guo.skin));
    }
    drawProjectiles(ctx, t) {
      for (const pr of this.projectiles) {
        const k = (t - pr.t0) / pr.dur; if (k < 0 || k > 1) continue;
        const pos = q => { const x = pr.sx + (pr.ex - pr.sx) * q, y = pr.sy + (pr.ey - pr.sy) * q - pr.arc * 4 * q * (1 - q); return [x, y]; };
        const [x, y] = pos(k), [x2, y2] = pos(Math.min(1, k + 0.04)), ang = Math.atan2(y2 - y, x2 - x);
        ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
        switch (pr.kind) {
          case 'arrow': A.line(ctx, [-9, 0, 5, 0], '#7a5230', 1.4); A.poly(ctx, [5, -2, 9, 0, 5, 2], '#d0d8e0'); A.poly(ctx, [-9, 0, -12, -2.5, -8, 0, -12, 2.5], '#f4f4f4'); break;
          case 'dart': A.line(ctx, [-4, 0, 4, 0], '#5a8a3a', 1); A.poly(ctx, [4, -1, 6, 0, 4, 1], '#9aff5a'); break;
          case 'javelin': A.line(ctx, [-12, 0, 8, 0], '#8a5a2a', 1.6); A.poly(ctx, [8, -2, 13, 0, 8, 2], '#d0d8e0'); break;
          case 'laser': { const lc = pr.color || '#ff3a2a'; ctx.save(); ctx.shadowColor = lc; ctx.shadowBlur = 8; A.line(ctx, [-12, 0, 2, 0], lc, 2.6); A.line(ctx, [-11, 0, 1, 0], '#ffffff', 0.9); ctx.restore(); break; }
          case 'bullet': ctx.globalAlpha = 0.6; A.line(ctx, [-10, 0, 0, 0], '#fff2b0', 1.2); ctx.globalAlpha = 1; A.circ(ctx, 0, 0, 1.4, '#ffe080', 6); break;
          case 'stone': A.circ(ctx, 0, 0, 2.2, '#9a9088', 6); break;
          case 'axe': ctx.rotate(t * 14); A.line(ctx, [-5, 0, 5, 0], '#7a5230', 1.6); A.poly(ctx, [2, -1, 6, -4.5, 7, 0, 6, 4.5, 2, 1], '#c8d0d8'); break; // a thrown axe, spinning end over end
          case 'rock': ctx.rotate(t * 9); A.poly(ctx, [-4, -3, 1, -5, 5, -1, 3, 4, -3, 4], '#8a8078'); A.poly(ctx, [1, -5, 5, -1, 0, 0], '#a8a098'); break;
          case 'ball': case 'shell': A.circ(ctx, 0, 0, pr.kind === 'shell' ? 3.6 : 3, '#22222a', 8); A.circ(ctx, -1, -1, 1, '#6a6a7a', 4); break;
          case 'bombshell': A.circ(ctx, 0, 0, 3.4, '#22222a', 8); A.circ(ctx, -3, -3, 1.4 + Math.random(), '#ffd04a', 4); break;
          case 'web': A.circ(ctx, 0, 0, 3, '#f4f4f4', 8); A.line(ctx, [-8, -2, 0, 0, -8, 2], '#e8e8e8', 0.8); break;
          case 'thorn': A.poly(ctx, [-6, -1.5, 6, 0, -6, 1.5], '#4a8a2a'); break;
          case 'magic': { ctx.rotate(-ang); const gr = ctx.createRadialGradient(0, 0, 0, 0, 0, 9); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.35, pr.color); gr.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2); ctx.fill(); break; }
          case 'zap': { ctx.rotate(-ang); ctx.translate(-x, -y); const n = 7, pts = []; for (let q = 0; q <= n; q++) { const [px, py] = pos(q / n); pts.push(px + (q && q < n ? (Math.random() - 0.5) * 8 : 0), py + (q && q < n ? (Math.random() - 0.5) * 8 : 0)); } ctx.shadowColor = pr.color; ctx.shadowBlur = 8; A.line(ctx, pts, '#fffbe0', 2); A.line(ctx, pts, pr.color, 0.8); break; }
          case 'fire': ctx.rotate(-ang); A.circ(ctx, 0, 0, 5, '#ff8a1a', 8); A.circ(ctx, 0, 0, 2.6, '#ffe080', 6); break;
          default: A.circ(ctx, 0, 0, 2, '#fff', 6);
        }
        ctx.restore();
        // trails
        if (pr.kind === 'magic' && Math.random() < 0.8) this.add({ kind: 'sparkle', x, y, vx: (Math.random() - 0.5) * 10, vy: (Math.random() - 0.5) * 10, life: 0.35, color: pr.color });
        if ((pr.kind === 'ball' || pr.kind === 'shell' || pr.kind === 'bombshell') && Math.random() < 0.6) this.add({ kind: 'smoke', x, y, vy: -4, life: 0.5, color: 'rgba(200,200,205,0.5)', alpha: 0.5, grow: 2 });
        if (pr.kind === 'fire') for (let q = 0; q < 2; q++) this.add({ kind: 'fireball', x: x + (Math.random() - 0.5) * 6, y: y + (Math.random() - 0.5) * 6, vx: (Math.random() - 0.5) * 12, vy: -10, drag: 2, life: 0.35, color: q ? '#ff6a1a' : '#ffd04a' });
        if (pr.kind === 'rock' && Math.random() < 0.3) this.add({ kind: 'puff', x, y, vy: 0, life: 0.3, color: 'rgba(200,190,170,0.4)' });
      }
    }
    drawFx(ctx, p) {
      if (p.delay) { if (p.age < p.delay) return; }
      const age = p.age - (p.delay || 0), life = p.life - (p.delay || 0), k = cl(age / life, 0, 1), a = 1 - k;
      switch (p.kind) {
        case 'dmg': {
          const pop = age < 0.12 ? 1.6 - age / 0.12 * 0.6 : 1;
          ctx.save(); ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1; ctx.translate(p.x, p.y); ctx.scale(pop, pop);
          ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = '#000'; ctx.strokeText(p.text, 0, 0); ctx.fillStyle = p.color; ctx.fillText(p.text, 0, 0); ctx.restore(); return;
        }
        case 'ring': ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = p.color; ctx.lineWidth = p.w * a + 0.4; const rr = p.r0 + (p.r1 - p.r0) * E.out(k); ctx.beginPath(); ctx.ellipse(p.x, p.y, rr, rr * 0.5, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); return;
        case 'spark': ctx.save(); ctx.globalAlpha = a; A.line(ctx, [p.x, p.y, p.x - p.vx * 0.04, p.y - p.vy * 0.04], p.color, 1.5); ctx.restore(); return;
        case 'flash': { ctx.save(); ctx.globalAlpha = a; const gr = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r); gr.addColorStop(0, p.color); gr.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill(); ctx.restore(); return; }
        case 'fireball': ctx.save(); ctx.globalAlpha = a; A.circ(ctx, p.x, p.y, 1.5 + 3.5 * (1 - k), p.color, 7); ctx.restore(); return;
        case 'smoke': ctx.save(); ctx.globalAlpha = a * (p.alpha || 0.5); A.circ(ctx, p.x, p.y, 2 + k * (p.grow || 3) * 1.6, p.color, 8); ctx.restore(); return;
        case 'slash': { ctx.save(); ctx.globalAlpha = a; ctx.translate(p.x, p.y); ctx.scale(p.dir || 1, 1); ctx.strokeStyle = p.color; ctx.lineCap = 'round'; ctx.lineWidth = 3.2 * a + 0.5; ctx.beginPath(); ctx.arc(-4, 0, 13, -1.9 + k * 0.6, 0.6 + k * 0.6); ctx.stroke(); ctx.restore(); return; }
        case 'confetti': ctx.save(); ctx.globalAlpha = Math.min(1, a * 2); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.color; ctx.fillRect(-2, -1, 4, 2); ctx.restore(); return;
        case 'plus': ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = p.color; ctx.fillRect(p.x - 2.5, p.y - 0.8, 5, 1.6); ctx.fillRect(p.x - 0.8, p.y - 2.5, 1.6, 5); ctx.restore(); return;
        case 'soul': { ctx.save(); ctx.globalAlpha = a * 0.85; const xx = p.x + Math.sin(age * 6 + p.ph) * 3; const gr = ctx.createRadialGradient(xx, p.y, 0, xx, p.y, 7); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.4, p.color); gr.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(xx, p.y, 7, 0, Math.PI * 2); ctx.fill(); ctx.restore(); return; }
        case 'castcircle': case 'glyph': { // a rune circle on the ground, turning
          const rr = p.r * (p.kind === 'castcircle' ? (0.6 + 0.4 * E.out(Math.min(1, age / 0.2))) : (1 + 0.15 * k)), al = p.kind === 'castcircle' ? Math.min(1, a * 3) : a * 0.85;
          ctx.save(); ctx.globalAlpha = al * 0.9; ctx.translate(p.x, p.y); ctx.scale(1, 0.5); ctx.rotate(p.ph + age * (p.kind === 'castcircle' ? 2.4 : 0.8));
          ctx.shadowColor = p.color; ctx.shadowBlur = 6; ctx.strokeStyle = p.color; ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.arc(0, 0, rr, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, rr * 0.7, 0, Math.PI * 2); ctx.stroke();
          ctx.beginPath(); for (let q = 0; q < 6; q++) { const an = q / 6 * Math.PI * 2, an2 = an + Math.PI * 2 / 3; ctx.moveTo(Math.cos(an) * rr * 0.7, Math.sin(an) * rr * 0.7); ctx.lineTo(Math.cos(an2) * rr * 0.7, Math.sin(an2) * rr * 0.7); } ctx.stroke();
          ctx.fillStyle = p.color; for (let q = 0; q < 8; q++) { const an = q / 8 * Math.PI * 2; ctx.fillRect(Math.cos(an) * rr * 0.85 - 1, Math.sin(an) * rr * 0.85 - 1, 2, 2); }
          ctx.restore(); return;
        }
        case 'orb': { const gk = Math.min(1, age / Math.max(0.05, life * 0.85)), rr = p.r * (0.3 + gk), fl = 0.85 + Math.sin(age * 40) * 0.15;
          ctx.save(); ctx.globalAlpha = Math.min(1, a * 4); const gr = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, rr * 2.2 * fl); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.3, p.color); gr.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(p.x, p.y, rr * 2.2 * fl, 0, Math.PI * 2); ctx.fill(); ctx.restore(); return; }
        case 'mote': { const q = E.in(k), xx = p.x0 + (p.tx - p.x0) * q, yy = p.y0 + (p.ty - p.y0) * q; ctx.save(); ctx.globalAlpha = Math.min(1, k * 4) * 0.9; A.circ(ctx, xx, yy, 1.3, p.color, 6); ctx.globalAlpha *= 0.35; A.circ(ctx, xx, yy, 3, p.color, 8); ctx.restore(); return; }
        case 'arc': { ctx.save(); ctx.globalAlpha = 0.9; ctx.shadowColor = '#9ad8ff'; ctx.shadowBlur = 6; const pts = []; let an = Math.random() * Math.PI * 2; for (let q = 0; q < 5; q++) { pts.push(p.x + Math.cos(an) * p.r * (q / 4), p.y + Math.sin(an) * p.r * (q / 4) * 0.7 + (Math.random() - 0.5) * 4); an += (Math.random() - 0.5) * 1.2; } A.line(ctx, pts, p.color, 1.2); ctx.restore(); return; }
        case 'scorch': { ctx.save(); ctx.globalAlpha = Math.min(1, a * 1.6) * 0.5; const gr = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r); gr.addColorStop(0, 'rgba(20,14,10,0.9)'); gr.addColorStop(0.7, 'rgba(40,26,16,0.5)'); gr.addColorStop(1, 'rgba(40,26,16,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r, p.r * 0.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); return; }
        case 'vine': { const gk = k < 0.3 ? E.out(k / 0.3) : k > 0.75 ? (1 - k) / 0.25 : 1, hh = p.h * gk; ctx.save(); ctx.globalAlpha = 0.95; A.poly(ctx, [p.x - 1.6, p.y, p.x + p.lean * gk, p.y - hh, p.x + 1.6, p.y], p.color); A.poly(ctx, [p.x + p.lean * gk * 0.5, p.y - hh * 0.5, p.x + p.lean * gk * 0.5 + 3, p.y - hh * 0.6, p.x + p.lean * gk * 0.5, p.y - hh * 0.4], '#6ac04a'); ctx.restore(); return; }
        case 'webmark': { ctx.save(); ctx.globalAlpha = a * 0.8; ctx.strokeStyle = p.color; ctx.lineWidth = 0.8; ctx.translate(p.x, p.y); for (let q = 0; q < 8; q++) { const an = q / 8 * Math.PI * 2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(an) * p.r, Math.sin(an) * p.r * 0.7); ctx.stroke(); } for (const f of [0.35, 0.65, 0.95]) { ctx.beginPath(); for (let q = 0; q <= 8; q++) { const an = q / 8 * Math.PI * 2; ctx.lineTo(Math.cos(an) * p.r * f, Math.sin(an) * p.r * f * 0.7); } ctx.stroke(); } ctx.restore(); return; }
        case 'target': { ctx.save(); ctx.globalAlpha = Math.min(1, a * 3); ctx.strokeStyle = p.color; ctx.lineWidth = 2; const rr = p.r * (1.6 - 0.6 * E.out(Math.min(1, k * 1.6))); ctx.beginPath(); ctx.ellipse(p.x, p.y, rr, rr * 0.5, 0, 0, Math.PI * 2); ctx.stroke(); for (let q = 0; q < 4; q++) { const an = q * Math.PI / 2 + age * 2; ctx.beginPath(); ctx.moveTo(p.x + Math.cos(an) * rr * 0.6, p.y + Math.sin(an) * rr * 0.3); ctx.lineTo(p.x + Math.cos(an) * rr * 1.15, p.y + Math.sin(an) * rr * 0.58); ctx.stroke(); } ctx.restore(); return; }
        case 'dim': { ctx.save(); ctx.globalAlpha = (p.alpha || 0.4) * Math.sin(Math.PI * k); const gr = ctx.createRadialGradient(p.x, p.y, 20, p.x, p.y, p.r); gr.addColorStop(0, 'rgba(10,0,0,0)'); gr.addColorStop(1, 'rgba(10,0,10,1)'); ctx.fillStyle = gr; ctx.fillRect(p.x - p.r * 2, p.y - p.r * 2, p.r * 4, p.r * 4); ctx.restore(); return; }
        case 'beam': { const w = 14 * Math.sin(Math.PI * Math.min(1, k * 1.2)) + 2; ctx.save(); ctx.globalAlpha = Math.min(1, a * 3); const gr = ctx.createLinearGradient(p.x - w, 0, p.x + w, 0); gr.addColorStop(0, 'rgba(255,80,40,0)'); gr.addColorStop(0.35, p.color); gr.addColorStop(0.5, '#fffbe8'); gr.addColorStop(0.65, p.color); gr.addColorStop(1, 'rgba(255,80,40,0)'); ctx.fillStyle = gr; ctx.fillRect(p.x - w, p.y - 600, w * 2, 600); ctx.globalAlpha *= 0.6; A.circ(ctx, p.x, p.y - 4, w * 1.6, '#fff2c0', 10); ctx.restore(); return; }
        case 'meteor': { const q = Math.min(1, k / 0.85), mx = p.x + 160 * (1 - q), my = p.y - 260 * (1 - q) - 10; if (q >= 1) return; ctx.save(); const tl = ctx.createLinearGradient(mx, my, mx + 60, my - 100); tl.addColorStop(0, 'rgba(255,200,90,0.9)'); tl.addColorStop(1, 'rgba(255,90,30,0)'); ctx.strokeStyle = tl; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(mx + 60, my - 100); ctx.stroke(); A.circ(ctx, mx, my, 9, '#ff8a1a', 12); A.circ(ctx, mx, my, 5, '#fff2c0', 8); ctx.restore(); if (Math.random() < 0.7) this.add({ kind: 'fireball', x: mx, y: my, vx: (Math.random() - 0.5) * 20, vy: -10, drag: 2, life: 0.4, color: '#ffb02e' }); return; }
        case 'stormfall': case 'voidfall': { ctx.save(); ctx.globalAlpha = Math.min(1, a * 3); ctx.shadowColor = p.color; ctx.shadowBlur = 12; for (let q = 0; q < 3; q++) { const pts = []; let xx = p.x + (Math.random() - 0.5) * 30; for (let yy = p.y - 320; yy <= p.y; yy += 32) { pts.push(xx, yy); xx += (Math.random() - 0.5) * 24; } pts.push(p.x, p.y); A.line(ctx, pts, q ? p.color : '#ffffff', q ? 2 : 3.5); } if (p.kind === 'voidfall') { ctx.globalAlpha *= 0.6; A.circ(ctx, p.x, p.y - 8, 22 * Math.sin(Math.PI * k), '#1a0a2a', 14); } ctx.restore(); return; }
        case 'foot': { const q = k < 0.6 ? E.in(k / 0.6) : 1, fy = p.y - 220 * (1 - q); ctx.save(); ctx.globalAlpha = Math.min(1, a * 3) * 0.92; A.ell(ctx, p.x, p.y + 2, 34 * q, 15 * q, 'rgba(0,0,0,0.35)'); ctx.fillStyle = '#c8a07a'; ctx.beginPath(); ctx.ellipse(p.x, fy - 10, 30, 14, -0.15, 0, Math.PI * 2); ctx.fill(); ctx.fillRect(p.x - 16, fy - 120, 32, 110); ctx.fillStyle = '#3a5a9a'; ctx.fillRect(p.x - 19, fy - 220, 38, 110); ctx.restore(); return; }
        case 'bolt': { ctx.save(); ctx.globalAlpha = a; const pts = [p.x, p.y]; let yy = p.y, xx = p.x; for (let q = 0; q < 5; q++) { xx += (Math.random() - 0.5) * 10; yy += 8; pts.push(xx, yy); } A.line(ctx, pts, '#f4faff', 1.8); ctx.restore(); return; }
        case 'firefly': { const b = 0.5 + 0.5 * Math.sin(age * 5 + p.ph); ctx.save(); const fa = Math.min(1, a * 3, k * 6) * b, fx = p.x + Math.sin(age * 1.7 + p.ph) * 6, fy = p.y + Math.cos(age * 1.3 + p.ph) * 3; ctx.globalAlpha = fa * 0.3; A.circ(ctx, fx, fy, 3.4, p.color, 8); ctx.globalAlpha = fa; A.circ(ctx, fx, fy, 1.3, p.color, 6); ctx.restore(); return; }
        case 'spore': case 'pollen': { ctx.save(); ctx.globalAlpha = Math.min(1, a * 3, k * 5) * (p.kind === 'spore' ? 0.8 : 0.6); A.circ(ctx, p.x + Math.sin(age * 1.4 + p.ph) * 5, p.y, p.kind === 'spore' ? 1.4 : 0.9, p.color, 6); ctx.restore(); return; }
        case 'butterfly': { const xx = p.x + Math.sin(age * 1.1 + p.ph) * 14, yy = p.y + Math.sin(age * 2.3 + p.ph) * 6, f = Math.abs(Math.sin(age * 14 + p.ph)); ctx.save(); ctx.globalAlpha = Math.min(1, a * 3, k * 5); A.ell(ctx, xx, yy + 22, 1.6, 0.6, 'rgba(0,0,0,0.15)'); A.poly(ctx, [xx, yy, xx - 3.2 * f, yy - 2.6, xx - 2.6 * f, yy + 1.6], p.color); A.poly(ctx, [xx, yy, xx + 3.2 * f, yy - 2.6, xx + 2.6 * f, yy + 1.6], U.shade(p.color, -0.15)); ctx.restore(); return; }
        case 'mist': { ctx.save(); ctx.globalAlpha = (p.alpha || 0.15) * Math.sin(Math.PI * k); ctx.drawImage(this.puffSprite(), p.x - p.r, p.y - p.r * 0.45, p.r * 2, p.r * 0.9); ctx.restore(); return; }
        case 'fish': { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(Math.atan2(p.vy, p.vx)); A.poly(ctx, [-4, 0, 0, -2, 3, 0, 0, 2], p.color); A.poly(ctx, [-4, 0, -7, -2, -7, 2], '#e08a30'); ctx.restore(); return; }
        default: A.drawParticle(ctx, p, 1);
      }
    }

    // a faded silhouette where an enemy was last spotted, with how long ago
    drawSeenMarker(ctx, m, cx, cy, t) {
      const fid = this.fid(m.owner);
      ctx.save();
      A.drawUnit(ctx, cx, cy, 1, { type: m.type, faction: fid, skin: this.skinOf(m.owner), boat: m.boat, t: 0, alpha: 0.32 - Math.min(0.15, m.age * 0.025), pose: {} });
      const bx = cx + 11, by = cy - 30 + Math.sin(t * 2 + m.id) * 1.2;
      ctx.globalAlpha = 0.85; A.circ(ctx, bx, by, 6, 'rgba(10,16,30,0.8)', 10);
      ctx.font = 'bold 7px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = m.owner < 0 ? '#e8c890' : this.ownerColor(m.owner);
      ctx.fillText(m.age ? m.age + 't' : '?', bx, by + 0.5);
      ctx.restore();
    }
    // expected result of attacking this target: damage dealt, a kill, and damage taken back
    drawForecast(ctx, x, y, f, t) {
      const parts = [];
      if (f.convert) parts.push(['✦ Convert', '#c9a8ff']);
      else {
        parts.push([f.kills ? '✖ Defeat' : '−' + f.dmg, f.kills ? '#ffe04a' : '#ff7a6a']);
        if (f.ret > 0) parts.push(['↩ −' + f.ret, f.dies ? '#ff3a2a' : '#ffb35a']);
        if (f.dies) parts.push(['☠', '#ff3a2a']);
      }
      ctx.save(); ctx.font = 'bold 9px sans-serif'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
      const gap = 4, ws = parts.map(p => ctx.measureText(p[0]).width), w = ws.reduce((a, b) => a + b, 0) + gap * (parts.length - 1) + 10, hgt = 13;
      const bx = x - w / 2, by = y - 46 + Math.sin(t * 3) * 1.2;
      ctx.fillStyle = 'rgba(14,20,34,0.88)'; ctx.strokeStyle = f.dies ? '#ff3a2a' : f.kills ? '#ffe04a' : 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1;
      ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(bx, by - hgt / 2, w, hgt, 6); else ctx.rect(bx, by - hgt / 2, w, hgt); ctx.fill(); ctx.stroke();
      let px = bx + 5; parts.forEach((p, k) => { ctx.fillStyle = p[1]; ctx.fillText(p[0], px, by + 0.5); px += ws[k] + gap; });
      ctx.restore();
    }
    // a small drawing (a name tag, a health badge, a shadow) baked once at the current sprite size and
    // stamped afterwards: one image instead of a handful of shapes and text every frame
    miniSprite(key, w, h, ox, oy, draw) {
      key = 'm|' + key;
      let c = this.sprites.get(key);
      if (!c) {
        const sc = this.spriteScale || 1;
        c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w * sc)); c.height = Math.max(1, Math.ceil(h * sc));
        c._ox = ox; c._oy = oy; c._w = w; c._h = h;
        const x = c.getContext('2d'); x.scale(sc, sc); x.translate(ox, oy); draw(x);
        this.sprites.set(key, c);
      }
      return c;
    }
    drawCityLabel(ctx, c) {
      const g = this.g; const [cx, cy0] = this.iso(c.x, c.y); const cy = cy0 + A.TH / 2 + 5;
      const col = c.owner >= 0 ? this.ownerColor(c.owner) : '#888';
      const ts = SL.settings.textScale || 1;
      const glyph = c.owner >= 0 && SL.cbGlyph ? SL.cbGlyph(c.owner) : '';
      const label = (glyph ? glyph + ' ' : '') + (c.capital && c.owner === c.founder ? '♛ ' : '') + (c.wonder ? '✦ ' : '') + c.name + ' ' + c.level;
      const need = G.cityNeed(g, c), pend = !!(c.pending.length && c.owner === g.current && g.players[c.owner].human);
      const key = 'lbl|' + label + '|' + col + '|' + ts + '|' + need + '|' + c.pop + '|' + (pend ? 1 : 0);
      let sp = this.sprites.get('m|' + key);
      if (!sp) {
        const font = 'bold ' + (9 * ts).toFixed(1) + 'px sans-serif';
        ctx.font = font; const tw = ctx.measureText(label).width + 10, lh = 14 * ts, pw = 6, tot = need * pw;
        const half = Math.ceil(Math.max(tw / 2 + (pend ? 14 : 2), tot / 2 + 2)), top = Math.ceil(lh / 2 + 2);
        sp = this.miniSprite(key, half * 2, top + 13, half, top, x => {
          x.font = font; x.textAlign = 'center'; x.textBaseline = 'middle';
          x.fillStyle = 'rgba(0,0,0,0.55)'; this.rr(x, -tw / 2, -lh / 2, tw, lh, 4); x.fill();
          x.fillStyle = col; this.rr(x, -tw / 2, -lh / 2, 4, lh, 2); x.fill();
          x.fillStyle = '#fff'; x.fillText(label, 1, 0.5);
          // population pips
          for (let k = 0; k < need; k++) { x.fillStyle = k < c.pop ? '#7ee06a' : 'rgba(255,255,255,0.35)'; x.fillRect(-tot / 2 + k * pw + 0.5, 8, pw - 1.5, 3); }
          if (pend) { x.fillStyle = '#ffe04a'; x.font = 'bold 11px sans-serif'; x.fillText('▲', tw / 2 + 6, 0); }
        });
      }
      ctx.drawImage(sp, cx - sp._ox, cy - sp._oy, sp._w, sp._h);
    }
    // a unit's ground shadow, baked (a hopping unit's shrinks, so it is drawn as it is)
    shadowAt(ctx, cx, cy, L, uo) {
      if (uo.pose && uo.pose.hop) { A.unitShadow(ctx, cx, cy, 1, L, uo); return; }
      const c = this.miniSprite('sh|' + A.unitBox(L).W + '|' + A.unitBox(L).H + '|' + (uo.boat ? 1 : 0), 54, 22, 27, 10, x => A.unitShadow(x, 0, 0, 1, L, { boat: uo.boat }));
      const a0 = ctx.globalAlpha; if (uo.alpha != null) ctx.globalAlpha = a0 * uo.alpha;
      ctx.drawImage(c, cx - c._ox, cy - c._oy, c._w, c._h); ctx.globalAlpha = a0;
    }
    rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  }
  SL.View = View;
})(globalThis.SL = globalThis.SL || {});
