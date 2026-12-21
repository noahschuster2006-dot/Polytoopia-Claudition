/* Map view: camera, isometric rendering, overlays, animation director and ambient life. */
(function (SL) {
  'use strict';
  const U = SL.U, A = SL.Art, G = SL.G;
  const cl = U.clamp;
  const E = {
    out: k => 1 - (1 - k) * (1 - k),
    inOut: k => k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2,
    back: k => { const c = 1.9; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); },
    elastic: k => k <= 0 ? 0 : k >= 1 ? 1 : Math.pow(2, -10 * k) * Math.sin((k * 10 - 0.75) * (2 * Math.PI) / 3) + 1,
  };
  const BIG_SHOTS = new Set(['rock', 'shell', 'bombshell', 'ball']);
  const ARC = { arrow: 22, dart: 8, bullet: 3, stone: 18, rock: 46, ball: 14, shell: 70, bombshell: 40, javelin: 18, magic: 10, zap: 0, fire: 4, thorn: 12, web: 16 };

  class View {
    constructor(canvas) {
      this.cv = canvas; this.ctx = canvas.getContext('2d');
      this.cam = { x: 0, y: 0, z: 1 };
      this.g = null; this.viewer = null;
      this.sel = null; this.moves = null; this.attacks = []; this.hover = null; this.hl = [];
      this.anims = []; this.ghosts = []; this.particles = []; this.offsets = {}; this.poses = {};
      this.projectiles = []; this.ufx = new Map(); this.cfx = new Map(); this.impFx = new Map(); this.reveal = new Map();
      this.birds = []; this.nextBird = 4; this.nextFish = 1; this.shake = 0; this.gid = 0; this.snap = null; this.dt = 0;
      this.t = 0; this.last = performance.now();
      this.fxOn = true; this.grid = false;
      this.resize();
    }
    resize() {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const r = this.cv.getBoundingClientRect();
      this.dpr = dpr; this.W = r.width; this.H = r.height;
      this.cv.width = Math.round(r.width * dpr); this.cv.height = Math.round(r.height * dpr);
      this.vig = null;
    }
    setGame(g, viewer) {
      this.g = g; this.viewer = viewer; this.anims = []; this.ghosts = []; this.particles = []; this.offsets = {}; this.poses = {};
      this.projectiles = []; this.ufx = new Map(); this.cfx = new Map(); this.impFx = new Map(); this.reveal = new Map(); this.birds = []; this.snap = null; this._bl = null; this.shore = null;
      this.clouds = [0, 1, 2].map(i => ({ x: Math.random(), y: Math.random(), r: 90 + Math.random() * 80, v: 6 + Math.random() * 5 }));
    }
    iso(x, y) { return [(x - y) * A.TW / 2, (x + y) * A.TH / 2]; }
    toScreen(x, y) { const [ix, iy] = this.iso(x, y); return [(ix - this.cam.x) * this.cam.z + this.W / 2, (iy - this.cam.y) * this.cam.z + this.H / 2]; }
    toTile(sx, sy) {
      const ix = (sx - this.W / 2) / this.cam.z + this.cam.x, iy = (sy - this.H / 2) / this.cam.z + this.cam.y;
      const a = ix / (A.TW / 2), b = iy / (A.TH / 2);
      return [Math.round((a + b) / 2), Math.round((b - a) / 2)];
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
      this.cam.z = U.clamp(this.cam.z * f, 0.3, 3.2);
      const after = this.screenToIso(sx, sy);
      this.cam.x += before[0] - after[0]; this.cam.y += before[1] - after[1];
    }
    screenToIso(sx, sy) { return [(sx - this.W / 2) / this.cam.z + this.cam.x, (sy - this.H / 2) / this.cam.z + this.cam.y]; }
    pan(dx, dy) { this.cam.x -= dx / this.cam.z; this.cam.y -= dy / this.cam.z; this.camTarget = null; }

    skinOf(pid) { if (pid < 0) return this._wild || (this._wild = SL.getSkin('wilds', 0)); const p = this.g.players[pid]; return SL.getSkin(p.faction, p.skin); }
    fid(pid) { return pid < 0 ? 'wilds' : this.g.players[pid].faction; }
    // seasonal recolouring of a biome: snow in winter, gold in autumn, fresh green in spring
    seasonLook(bl, fid, snowy) {
      const se = this.g && G.season(this.g); if (!se) return bl;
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
      return (this._bl[fid] = { ground: sk.ground, tree: sk.tree, treeColor: sk.treeColor, mountain: sk.mountain });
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
      const wind = r.converted ? 0.3 : ranged ? 0.22 : 0.2, strike = ranged ? 0 : 0.1;
      const flight = ranged ? (proj === 'zap' ? 0.07 : 0.14 + dist * 0.07 + (BIG_SHOTS.has(proj) ? 0.12 : 0)) : 0;
      const impact = wind + strike + flight;
      let retStart = null, retImpact = null, retRanged = false, retProj = null, retWind = 0.16, retFlight = 0;
      if (r.ret) {
        retRanged = dist > 1 || (r.drng || 1) > 1;
        retProj = retRanged ? A.projectileFor(r.dSnap.type, pd.faction, this.skinOf(r.dSnap.owner), r.dSnap.boat) : null;
        retStart = impact + 0.18; retWind = retRanged ? 0.18 : 0.15;
        retFlight = retRanged ? 0.14 + dist * 0.07 + (BIG_SHOTS.has(retProj) ? 0.12 : 0) : 0.08;
        retImpact = retStart + retWind + retFlight;
      }
      const end = (retImpact || impact) + (r.killed || r.died ? 0.45 : 0.3) + (r.advanced ? 0.15 : 0);
      const a = { type: 'attack', res: r, t0: now, dur: end * k, done, ranged, proj, dist, flight: flight * k,
        wind: wind * k, impact: impact * k, retStart: retStart != null ? retStart * k : null, retImpact: retImpact != null ? retImpact * k : null,
        retWind: retWind * k, retFlight: retFlight * k, retRanged, retProj, fired: {}, aKey: r.attacker, dKey: r.target };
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
    soul(sx, sy, color) { this.add({ kind: 'soul', x: sx, y: sy - 18, vy: -24, life: 1.3, color: color || '#e8f4ff', ph: Math.random() * 6 }); }

    // what each projectile looks like on impact
    impactFx(kind, sx, sy, color, dirx) {
      if (this.sound && SL.sfxShot) SL.sfxShot(kind, 'hit');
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
      const dt = Math.min(0.05, (now - this.last) / 1000); this.last = now; this.t += dt; this.dt = dt;
      const t = this.t, g = this.g;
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
      if (g) this.ambient(dt);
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
      if (i !== a.seg) { if (a.seg >= 0 && !(u && u.boat)) this.dust(x0, y0, 3); a.seg = i; }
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
      this.offsets[a.dKey] = { x: r.dx - ux * dL, y: r.dy - uy * dL, flip: r.converted ? flipD : flipD };
      this.poses[a.dKey] = { arm: dArm, lean: dLean, hop: dHop, squash: dSq, flash: dFlash };
      this.uf(a.aKey).flip = flipA; this.uf(a.dKey).flip = flipD;
      // ---- one-shot events ----
      const F = a.fired, sk = this.skinOf(r.aSnap.owner);
      const pcol = sk.aura || U.shade(sk.secondary, 0.2);
      if (a.ranged && !F.rel && e >= a.wind) { F.rel = true; this.launch(a.proj, r.ax, r.ay, r.dx, r.dy, a.flight, pcol); }
      if (!F.imp && e >= a.impact) {
        F.imp = true;
        if (r.converted) {
          for (let i = 0; i < 18; i++) { const an = i / 18 * Math.PI * 2; this.add({ kind: 'sparkle', x: dsx + Math.cos(an) * 16, y: dsy - 14 + Math.sin(an) * 8, vx: -Math.sin(an) * 40, vy: Math.cos(an) * 20 - 10, drag: 2, life: 0.8, color: '#d0a0ff' }); }
          this.burst(r.dx, r.dy, '#d0a0ff', 'Converted!');
        } else {
          this.burst(r.dx, r.dy, '#ff5040', '-' + r.dmg);
          if (a.ranged) this.impactFx(a.proj, dsx, dsy, pcol, dirx);
          else { this.add({ kind: 'slash', x: dsx, y: dsy - 14, life: 0.25, color: '#ffffff', dir: dirx || 1 }); this.sparks(dsx, dsy - 12, '#fff2c0', 6, dirx); if (this.sound && SL.sfxMelee) SL.sfxMelee(r.aSnap.type, this.fid(r.aSnap.owner), r.dmg); }
          if (r.killed && this.sound) SL.sfx('death');
          this.shake = Math.max(this.shake, Math.min(6, 1 + r.dmg * 0.45));
          for (const s of r.splash || []) { this.burst(s.x, s.y, '#ff8040', '-' + s.dmg); this.ring(s.x, s.y, 'rgba(255,170,80,0.9)', 2); }
          if (r.killed) { this.soul(dsx, dsy, this.skinOf(r.dSnap.owner).aura); this.dust(r.dx, r.dy, 8); }
        }
      }
      if (a.retRanged && !F.rrel && a.retStart != null && e >= a.retStart + a.retWind) {
        F.rrel = true; const sd = this.skinOf(r.dSnap.owner);
        this.launch(a.retProj, r.dx, r.dy, r.ax, r.ay, a.retFlight, sd.aura || U.shade(sd.secondary, 0.2));
      }
      if (a.retImpact != null && !F.rimp && e >= a.retImpact) {
        F.rimp = true; this.burst(r.ax, r.ay, '#ffb040', '-' + r.ret);
        if (a.retRanged) this.impactFx(a.retProj, asx, asy, '#ffffff', -dirx);
        else { this.add({ kind: 'slash', x: asx, y: asy - 14, life: 0.25, color: '#ffe0b0', dir: -dirx || -1 }); this.sparks(asx, asy - 12, '#fff2c0', 5, -dirx); if (this.sound && SL.sfxMelee) SL.sfxMelee(r.dSnap.type, this.fid(r.dSnap.owner), r.ret); }
        this.shake = Math.max(this.shake, Math.min(5, 1 + r.ret * 0.4));
        if (r.died) { this.soul(asx, asy, this.skinOf(r.aSnap.owner).aura); this.dust(r.ax, r.ay, 8); }
      }
    }
    launch(kind, x0, y0, x1, y1, dur, color) {
      const [sx, sy] = this.wp(x0, y0), [ex, ey] = this.wp(x1, y1);
      this.projectiles.push({ kind, sx, sy: sy - 18, ex, ey: ey - 13, t0: this.t, dur: Math.max(0.05, dur), color, arc: ARC[kind] != null ? ARC[kind] : 16 });
      if (this.sound && SL.sfxShot) SL.sfxShot(kind, 'launch');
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
          S.units.set(u.id, { hp: u.hp, pr: u.promos.length });
          if (!first && this.canSee(u.x, u.y)) { this.uf(u.id).spawn = t; this.ring(u.x, u.y, 'rgba(255,255,255,0.9)', 2); this.dust(u.x, u.y, 8); this.sparkles(u.x, u.y, this.ownerColor(u.owner), 6); }
          continue;
        }
        if (!first && this.canSee(u.x, u.y) && !this.busyWith(u.id)) {
          if (u.hp > p.hp + 0.01) this.healFx(u.x, u.y, u.hp - p.hp);
          else if (u.hp < p.hp - 0.01) { const f = this.uf(u.id); f.flashAt = t; if (!this.anims.length) this.burst(u.x, u.y, '#9aff5a', '-' + Math.round(p.hp - u.hp)); }
          if (u.promos.length > p.pr) { this.uf(u.id).jump = t; this.ring(u.x, u.y, '#ffd84a', 3, true); this.sparkles(u.x, u.y, '#ffe680', 16); }
        }
        p.hp = u.hp; p.pr = u.promos.length;
      }
      if (S.units.size !== seen.size) for (const id of [...S.units.keys()]) if (!seen.has(id)) S.units.delete(id);
      for (const c of g.cities) {
        const p = S.cities.get(c.id);
        if (!p) { S.cities.set(c.id, { lv: c.level, own: c.owner }); if (!first && this.canSee(c.x, c.y)) { this.cf(c.id).rise = t; this.dust(c.x, c.y, 16); this.ring(c.x, c.y, '#ffe680', 3, true); } continue; }
        if (!first && this.canSee(c.x, c.y)) {
          if (c.level > p.lv) { this.cf(c.id).bump = t; this.confetti(c.x, c.y); this.ring(c.x, c.y, '#ffe680', 3, true); }
          if (c.owner !== p.own) { this.cf(c.id).bump = t; this.ring(c.x, c.y, c.owner >= 0 ? this.ownerColor(c.owner) : '#fff', 4, true); this.dust(c.x, c.y, 14); this.shake = Math.max(this.shake, 3); const [sx, sy] = this.wp(c.x, c.y); this.sparks(sx, sy - 16, c.owner >= 0 ? this.ownerColor(c.owner) : '#fff', 14); }
        }
        p.lv = c.level; p.own = c.owner;
      }
      const T = g.map.tiles, n = T.length, w = g.map.w;
      const vp = this.viewer != null && this.viewer >= 0 ? g.players[this.viewer] : null;
      if (first || S.n !== n) {
        S.n = n; S.imp = T.map(x => x.imp || ''); S.res = T.map(x => x.res || ''); S.road = T.map(x => !!x.road); S.ruin = T.map(x => !!x.ruin);
        S.exp = vp ? T.map((_, i) => !!vp.explored[i]) : null;
        return;
      }
      for (let i = 0; i < n; i++) {
        const tl = T[i], x = i % w, y = (i / w) | 0;
        const imp = tl.imp || '';
        if (imp !== S.imp[i]) { if (imp && this.canSee(x, y)) { this.impFx.set(i, t); this.dust(x, y, 10); } S.imp[i] = imp; }
        const res = tl.res || '';
        if (res !== S.res[i]) { if (!res && S.res[i] && this.canSee(x, y)) { this.sparkles(x, y, '#c8ff8a', 12); this.ring(x, y, 'rgba(200,255,160,0.9)', 2); } S.res[i] = res; }
        if (!!tl.road !== S.road[i]) { if (tl.road && this.canSee(x, y)) this.dust(x, y, 6); S.road[i] = !!tl.road; }
        if (!!tl.ruin !== S.ruin[i]) { if (!tl.ruin && this.canSee(x, y)) { this.dust(x, y, 12); this.sparkles(x, y, '#ffe680', 16); } S.ruin[i] = !!tl.ruin; }
        if (S.exp) { const ex = !!vp.explored[i]; if (ex !== S.exp[i]) { if (ex) this.reveal.set(i, t + Math.random() * 0.18); S.exp[i] = ex; } }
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
      // seasonal weather in view: snowfall in winter, drifting leaves in autumn, petals in spring
      const se = this.g && G.season(this.g);
      if (se && se.id !== 'summer' && !SL.settings.reduceMotion) {
        const hw = this.W / 2 / this.cam.z, hh = this.H / 2 / this.cam.z, rate = se.id === 'winter' ? 40 : 4;
        // short-lived flakes scattered over the view keep the particle budget small
        for (let k = 0; k < rate * dt + Math.random() - 0.5; k++) {
          const x = this.cam.x + (Math.random() * 2 - 1) * hw, y = this.cam.y + (Math.random() * 2 - 1.1) * hh;
          if (se.id === 'winter') this.add({ kind: 'snow', x, y, vx: 5 + Math.random() * 6, vy: 14 + Math.random() * 10, life: 2.4, world: true });
          else this.add({ kind: se.id === 'autumn' ? 'leaves' : 'petal', x, y, vx: 10, vy: 10, life: 3.5, world: true, color: se.id === 'autumn' ? (Math.random() < 0.5 ? '#d8842a' : '#b8501a') : (Math.random() < 0.5 ? '#ffb7d5' : '#fff0f6') });
        }
      }
      if (this.stormSpots) for (const [sx, sy] of this.stormSpots) if (Math.random() < dt * 0.25) {
        this.add({ kind: 'flash', x: sx, y: sy - 30, r: 60, life: 0.18, color: 'rgba(220,235,255,0.9)', world: true });
        this.add({ kind: 'bolt', x: sx + (Math.random() - 0.5) * 20, y: sy - 40, life: 0.22, world: true });
        if (SL.sfx) SL.sfx('thunder');
      }
      if (this.smokeSpots) for (const [sx, sy, lv] of this.smokeSpots) if (Math.random() < 0.012 * lv) this.add({ kind: 'smoke', x: sx + (Math.random() - 0.5) * 14, y: sy - 24, vx: 4, vy: -9, life: 2.2, color: 'rgba(225,225,232,0.5)', alpha: 0.5, grow: 4 });
    }

    // =================== sprite cache for static tile blocks ===================
    // Each distinct block (ground colour x shade variant, or water depth) is rasterised once at the
    // current zoom and stamped with drawImage: far cheaper than re-filling ~900 tile paths per frame.
    sprite(kind, col, seed) {
      const sc = this.spriteScale;
      const key = kind + '|' + col + '|' + (kind === 'land' ? seed % 7 : 0);
      let c = this.sprites.get(key);
      if (!c) {
        const hw = A.TW / 2, hh = A.TH / 2, pad = 3, W = (A.TW + pad * 2), H = (A.TH + A.DEPTH + pad * 2 + 6);
        c = document.createElement('canvas'); c.width = Math.ceil(W * sc); c.height = Math.ceil(H * sc);
        const x = c.getContext('2d'); x.scale(sc, sc);
        if (kind === 'land') A.drawLandBlock(x, hw + pad, hh + pad, 1, col, seed);
        else { const oy = A.DEPTH * 0.75; A.poly(x, A.diamond(hw + pad, hh + pad + oy, hw, hh), col === 'ocean' ? '#2b74b8' : '#4fb3e0'); }
        c._ox = hw + pad; c._oy = hh + pad; c._w = W; c._h = H;
        this.sprites.set(key, c);
      }
      return c;
    }
    stamp(ctx, c, cx, cy) { ctx.drawImage(c, cx - c._ox, cy - c._oy, c._w, c._h); }

    // =================== rendering ===================
    render(now) {
      this.step(now);
      const ctx = this.ctx, g = this.g;
      // the sky gradient and vignette are CSS layers (#map background, #vignette): composited for free
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, this.cv.width, this.cv.height);
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      if (!g) return;
      ctx.save();
      const shx = this.shake ? (Math.random() - 0.5) * this.shake * 2 : 0, shy = this.shake ? (Math.random() - 0.5) * this.shake * 1.4 : 0;
      ctx.translate(this.W / 2 + shx, this.H / 2 + shy); ctx.scale(this.cam.z, this.cam.z); ctx.translate(-this.cam.x, -this.cam.y);
      const w = g.map.w, h = g.map.h, t = this.t, s = 1, viewer = this.viewer;
      const want = Math.min(6, Math.max(0.5, Math.ceil(this.cam.z * this.dpr * 4) / 4));
      if (!this.sprites || this.spriteScale !== want) { this.sprites = new Map(); this.spriteScale = want; }
      const lod = this.cam.z * this.dpr >= 1.1; // fine details only when they are big enough to see
      const vx0 = this.cam.x - this.W / 2 / this.cam.z - 80, vx1 = this.cam.x + this.W / 2 / this.cam.z + 80;
      const vy0 = this.cam.y - this.H / 2 / this.cam.z - 80, vy1 = this.cam.y + this.H / 2 / this.cam.z + 120;
      const visibleTile = (x, y) => viewer == null || G.explored(g, viewer, x, y);
      const fogOn = viewer != null && viewer >= 0 && !(g.flags && g.flags.fog === false);
      const live = fogOn ? G.visible(g, viewer) : null;
      const seenBy = {};
      if (fogOn) for (const m of G.seenMarkers(g, viewer)) (seenBy[m.y * w + m.x] = seenBy[m.y * w + m.x] || []).push(m);
      const stormSpots = [];
      const unitsBy = {};
      for (const u of g.units) {
        if (G.hidden(g, viewer, u)) continue;
        const o = this.offsets[u.id];
        const tx = o ? Math.round(o.x) : u.x, ty = o ? Math.round(o.y) : u.y;
        (unitsBy[ty * w + tx] = unitsBy[ty * w + tx] || []).push(u);
      }
      const moveSet = this.moves ? new Set([...this.moves.keys()]) : null;
      const atkSet = new Set(this.attacks.map(u => u.y * w + u.x));
      const fish = [], smoke = [];
      const isW = (x, y) => { const n = G.T(g, x, y); return !n || G.isWater(n); };
      const hw = A.TW / 2, hh = A.TH / 2;
      for (let d = 0; d <= w + h - 2; d++) {
        for (let x = Math.max(0, d - h + 1); x <= Math.min(w - 1, d); x++) {
          const y = d - x, i = y * w + x, tile = g.map.tiles[i];
          const [cx, cy] = this.iso(x, y);
          if (cx < vx0 || cx > vx1 || cy < vy0 || cy > vy1) continue;
          const seed = (x * 73856093 ^ y * 19349663) >>> 0;
          if (!visibleTile(x, y)) { A.drawCloud(ctx, cx, cy, s, seed, t); continue; }
          const bl = this.seasonLook(this.biomeLook(tile.biome), tile.biome, G.snowy(g, tile));
          const water = tile.t === 'water' || tile.t === 'ocean';
          if (water) {
            this.stamp(ctx, this.sprite('water', tile.t, 0), cx, cy);
            A.waterDetail(ctx, cx, cy, s, tile.t === 'ocean', t, seed % 13, lod);
            const oy = A.DEPTH * 0.75;
            // shoreline foam that breathes in and out
            const edges = [[0, -1, [cx, cy + oy - hh, cx + hw, cy + oy]], [1, 0, [cx + hw, cy + oy, cx, cy + oy + hh]], [0, 1, [cx, cy + oy + hh, cx - hw, cy + oy]], [-1, 0, [cx - hw, cy + oy, cx, cy + oy - hh]]];
            if (lod) for (const [dx, dy, pts] of edges) if (!isW(x + dx, y + dy)) {
              const k = 0.5 + Math.sin(t * 1.8 + seed * 0.3 + dx * 2 + dy) * 0.5;
              const mx = (pts[0] + pts[2]) / 2, my = (pts[1] + pts[3]) / 2, ix = (cx - mx) * 0.12 * k, iy = (cy + oy - my) * 0.12 * k;
              ctx.globalAlpha = 0.35 + 0.35 * (1 - k); A.line(ctx, [pts[0] + ix, pts[1] + iy, pts[2] + ix, pts[3] + iy], '#f4fcff', 1.6); ctx.globalAlpha = 1;
            }
            // sun glints
            const gl = (t * 0.6 + (seed % 97) * 0.031) % 2.4;
            if (gl < 0.45 && lod) { const a = Math.sin(gl / 0.45 * Math.PI), gx = cx + ((seed >> 3) % 30 - 15), gy = cy + oy + ((seed >> 7) % 12 - 6); ctx.globalAlpha = a * 0.9; A.poly(ctx, [gx, gy - 3, gx + 0.8, gy, gx, gy + 3, gx - 0.8, gy], '#ffffff'); A.poly(ctx, [gx - 3, gy, gx, gy - 0.6, gx + 3, gy, gx, gy + 0.6], '#ffffff'); ctx.globalAlpha = 1; }
            if (tile.res === 'fish' || tile.res === 'leviathan') fish.push([cx, cy + oy]);
            if (G.inStorm(g, x, y)) { ctx.globalAlpha = 0.28; A.poly(ctx, A.diamond(cx, cy + oy, hw, hh), '#1a2232'); ctx.globalAlpha = 1; }
          } else this.stamp(ctx, this.sprite('land', bl.ground, seed), cx, cy);
          const gy = water ? cy + A.DEPTH * 0.75 : cy;
          if (tile.terr >= 0) {
            const owner = G.terrOwner(g, tile);
            if (owner >= 0) {
              const col = this.ownerColor(owner);
              ctx.globalAlpha = 0.16; A.poly(ctx, A.diamond(cx, gy, hw, hh), col); ctx.globalAlpha = 1;
              const edges = [[0, -1, [cx, gy - hh, cx + hw, gy]], [1, 0, [cx + hw, gy, cx, gy + hh]], [0, 1, [cx, gy + hh, cx - hw, gy]], [-1, 0, [cx - hw, gy, cx, gy - hh]]];
              for (const [dx, dy, pts] of edges) {
                const nt = G.T(g, x + dx, y + dy);
                if (!nt || G.terrOwner(g, nt) !== owner) { A.line(ctx, pts, U.shade(col, 0.15), 2.4); if (lod) { ctx.globalAlpha = 0.25 + Math.sin(t * 2 + (x + y) * 0.5) * 0.12; A.line(ctx, pts, '#ffffff', 1); ctx.globalAlpha = 1; } }
              }
            }
          }
          if (this.grid) { ctx.globalAlpha = 0.15; A.poly(ctx, A.diamond(cx, gy, hw, hh), null, '#000'); ctx.globalAlpha = 1; }
          if (this.sel && this.sel.x === x && this.sel.y === y) {
            ctx.globalAlpha = 0.5 + Math.sin(t * 5) * 0.15; ctx.lineWidth = 2.5; A.poly(ctx, A.diamond(cx, gy, hw - 2, hh - 1), null, '#ffffff'); ctx.lineWidth = 1;
            ctx.globalAlpha = 0.9; ctx.save(); ctx.setLineDash([6, 5]); ctx.lineDashOffset = -t * 18; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(cx, gy, 16, 8, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); ctx.globalAlpha = 1;
          }
          if (this.hl.length && this.hl.some(([a, b]) => a === x && b === y)) { ctx.globalAlpha = 0.25 + Math.sin(t * 4) * 0.12; A.poly(ctx, A.diamond(cx, gy, hw, hh), '#ffe680'); ctx.globalAlpha = 1; }
          if (tile.road || (tile.city >= 0 && G.has(g, G.city(g, tile.city).owner, 'roads'))) {
            const dirs = [];
            for (const [dx, dy] of U.DIRS8) { const n = G.T(g, x + dx, y + dy); if (n && (n.road || n.city >= 0)) dirs.push([dx, dy]); }
            if (tile.road) A.drawRoad(ctx, cx, gy, s, dirs);
          }
          if (tile.t === 'forest') A.drawForest(ctx, cx, gy, s, bl.tree, bl.treeColor, seed, lod ? t : null);
          else if (tile.t === 'mountain') A.drawMountain(ctx, cx, gy, s, bl.mountain, seed);
          if (tile.res && !tile.imp) A.drawResource(ctx, cx, gy, s, tile.res, t + (seed % 7));
          if (tile.imp) {
            const o = G.terrOwner(g, tile), t0 = this.impFx.get(i);
            const k = t0 != null ? cl((t - t0) / 0.55, 0, 1) : 1;
            if (k < 1) { ctx.save(); ctx.translate(cx, gy); const e = E.elastic(k); ctx.scale(0.4 + 0.6 * e, e); ctx.translate(-cx, -gy); } else if (t0 != null) this.impFx.delete(i);
            A.drawImprovement(ctx, cx, gy, s, tile.imp, o >= 0 ? this.ownerColor(o) : '#a0a0a0', t);
            if (k < 1) ctx.restore();
          }
          if (tile.village) A.drawVillage(ctx, cx, gy, s, t);
          if (tile.camp) { A.drawCamp(ctx, cx, gy, s, t); if (this.fxOn && Math.random() < 0.08) this.add({ kind: 'ember', x: cx + (Math.random() - 0.5) * 4, y: gy - 4, vy: -14, life: 0.9, color: Math.random() < 0.5 ? '#ff8a1a' : '#ffd04a', world: true }); }
          if (tile.ruin) { A.drawRuin(ctx, cx, gy, s); if ((t * 0.5 + seed % 11) % 3 < 0.05 && Math.random() < 0.3) this.add({ kind: 'sparkle', x: cx + (Math.random() - 0.5) * 20, y: gy - 10, vy: -8, life: 0.9, color: '#ffe680' }); }
          if (tile.city >= 0) {
            const c = G.city(g, tile.city);
            const f = c.owner >= 0 ? SL.FACTIONS[g.players[c.owner].faction] : null;
            const sk = c.owner >= 0 ? this.skinOf(c.owner) : null;
            const fx = this.cfx.get(c.id);
            let sy = 1, sxs = 1;
            if (fx) {
              if (fx.rise != null) { const k = cl((t - fx.rise) / 0.7, 0, 1); sy = E.elastic(k); sxs = 0.6 + 0.4 * E.out(k); if (k >= 1) fx.rise = null; }
              if (fx.bump != null) { const k = cl((t - fx.bump) / 0.45, 0, 1); sy *= 1 + Math.sin(k * Math.PI) * 0.18; sxs *= 1 - Math.sin(k * Math.PI) * 0.06; if (k >= 1) fx.bump = null; }
            }
            if (sy !== 1 || sxs !== 1) { ctx.save(); ctx.translate(cx, gy + 6); ctx.scale(sxs, sy); ctx.translate(-cx, -gy - 6); }
            if (c.wonder) { const wd = SL.WONDERS[c.wonder], wsk = SL.getSkin(c.wonder, 0); A.drawWonder(ctx, cx + 15, gy - 3, 1.3, wd.shape, wsk.primary, wsk.secondary, t); if (this.fxOn && Math.random() < 0.05) this.add({ kind: 'sparkle', x: cx + 15 + (Math.random() - 0.5) * 14, y: gy - 36 - Math.random() * 12, vy: -6, life: 0.9, color: '#ffe680', world: true }); }
            A.drawCity(ctx, cx, gy, s, { style: f ? f.city : 'hut', level: c.level, primary: sk ? sk.primary : '#aaa', secondary: sk ? sk.secondary : '#ddd', capital: c.capital && c.owner === c.founder, walls: c.walls, legendary: sk && sk.legendary, aura: sk && sk.aura, deco: sk && sk.deco, t, ground: bl.ground });
            if (sy !== 1 || sxs !== 1) ctx.restore();
            if (c.level >= 2) smoke.push([cx, gy, Math.min(4, c.level - 1)]);
            if (sk && sk.fx && this.fxOn && Math.random() < 0.04) this.particles.push(Object.assign(A.fxSpawn(sk.fx, cx, gy, 1, sk.aura), { world: true }));
          }
          if (moveSet && moveSet.has(i)) {
            const b = Math.sin(t * 4 - (x + y) * 0.7);
            ctx.globalAlpha = 0.2 + b * 0.06; A.poly(ctx, A.diamond(cx, gy, hw - 3, hh - 1.5), '#ffffff');
            ctx.globalAlpha = 0.9; A.ell(ctx, cx, gy - 1 - b * 1.2, 5.5 + b * 0.6, 2.8 + b * 0.3, '#ffffff'); ctx.globalAlpha = 1;
          }
          // explored land outside current sight is dimmed: it may hide enemies
          if (live && !live[i]) { ctx.globalAlpha = 0.34; A.poly(ctx, [cx - hw, gy, cx, gy - hh, cx + hw, gy, cx + hw, gy + A.DEPTH, cx, gy + hh + A.DEPTH, cx - hw, gy + A.DEPTH], '#0c1628'); ctx.globalAlpha = 1; }
          const marks = seenBy[i];
          if (marks) for (const m of marks) this.drawSeenMarker(ctx, m, cx, gy + (water ? 0 : 0), t);
          if (water && g.storms && g.storms.some(st => st.x === x && st.y === y)) stormSpots.push([cx, gy]);
          const list = unitsBy[i];
          if (list) for (const u of list) this.drawUnitAt(ctx, u, t);
          if (atkSet.has(i)) {
            ctx.save(); ctx.translate(cx, gy - 2); ctx.strokeStyle = '#ff3a2a'; ctx.lineWidth = 2.5; ctx.globalAlpha = 0.75 + Math.sin(t * 6) * 0.2;
            const rr = 1 + Math.sin(t * 6) * 0.06;
            for (let q = 0; q < 4; q++) { const a0 = t * 1.6 + q * Math.PI / 2; ctx.beginPath(); ctx.ellipse(0, 0, 20 * rr, 10 * rr, 0, a0, a0 + 0.9); ctx.stroke(); }
            ctx.restore();
          }
          const rv = this.reveal.get(i);
          if (rv != null) {
            const k = (t - rv) / 0.6;
            if (k >= 1) this.reveal.delete(i);
            else { ctx.save(); ctx.globalAlpha = 1 - E.out(cl(k, 0, 1)); ctx.translate(cx, cy - k * 10); const sc = 1 + cl(k, 0, 1) * 0.35; ctx.scale(sc, sc); A.drawCloud(ctx, 0, 0, s, seed, t); ctx.restore(); }
          }
        }
      }
      this.fishSpots = fish; this.smokeSpots = smoke; this.stormSpots = stormSpots;
      for (const [sx, sy] of stormSpots) A.drawStorm(ctx, sx, sy, 1, t, (sx * 7 + sy * 3) | 0);
      for (const gh of this.ghosts) this.drawGhost(ctx, gh, t);
      this.drawProjectiles(ctx, t);
      for (const p of this.particles) if (p.world) this.drawFx(ctx, p);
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
        this.drawCityLabel(ctx, c);
      }
      ctx.restore();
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
      const p = u.owner >= 0 ? g.players[u.owner] : { faction: 'wilds', human: false }, sk = this.skinOf(u.owner);
      const spent = u.owner === g.current && p.human && u.moved && u.attacked;
      const f = this.uf(u.id);
      if (o) f.flip = o.flip;
      const flip = f.flip != null ? f.flip : (u.x - u.y) > (g.map.w / 2 - g.map.h / 2);
      const stealthMine = G.stats(g, u).ab.has('stealth') && u.owner === this.viewer;
      const pose = this.poseFor(u.id, t);
      A.drawUnit(ctx, cx, cy, 1, { type: u.type, faction: p.faction, skin: sk, boat: u.boat, t: t + u.id, flip, alpha: stealthMine ? 0.6 : (spent ? 0.78 : 1), pose });
      if (u.frozen) { ctx.globalAlpha = 0.45 + Math.sin(t * 3) * 0.08; A.poly(ctx, [cx - 10, cy, cx - 8, cy - 30, cx + 8, cy - 30, cx + 10, cy], '#bff0ff'); ctx.globalAlpha = 1; if (Math.random() < 0.03) this.add({ kind: 'snow', x: cx + (Math.random() - 0.5) * 16, y: cy - 28, vy: 8, life: 1, color: '#fff' }); }
      if (u.poison) { ctx.globalAlpha = 0.8; A.circ(ctx, cx + 9, cy - 32 + Math.sin(t * 4) * 1.5, 2.6, '#7aff3a', 6); ctx.globalAlpha = 1; if (Math.random() < 0.04) this.add({ kind: 'bubble', x: cx + (Math.random() - 0.5) * 12, y: cy - 20, vy: -10, life: 0.8, color: '#9aff5a' }); }
      if (sk.fx && this.fxOn && sk.legendary && Math.random() < 0.06) this.particles.push(Object.assign(A.fxSpawn(sk.fx, cx, cy, 1, sk.aura), { world: true }));
      // health badge (tweens toward the real value once the hit lands)
      if (f.hs == null) f.hs = u.hp;
      if (!(f.hold > t)) f.hs += (u.hp - f.hs) * Math.min(1, this.dt * 7);
      const hp = Math.max(0, Math.round(f.hs)), pulse = Math.abs(f.hs - u.hp) > 0.3 ? 1.25 : 1;
      const bx = cx - 13, by = cy + 2;
      const bc = this.ownerColor(u.owner);
      A.circ(ctx, bx, by, 6.5 * pulse, u.owner < 0 ? '#2a1a10' : '#ffffff', 10); A.circ(ctx, bx, by, 5.3 * pulse, bc, 10);
      ctx.font = 'bold 7px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = U.hex2rgb(bc).reduce((a, b) => a + b, 0) > 420 ? '#111' : '#fff'; ctx.fillText(hp, bx, by + 0.5);
      if (u.owner < 0) { ctx.font = 'bold 8px sans-serif'; ctx.fillStyle = '#e8d8b0'; ctx.fillText('☠', bx, by - 9); }
      else if (SL.cbGlyph && SL.cbGlyph(u.owner)) { ctx.font = 'bold 7px sans-serif'; ctx.fillStyle = '#fff'; ctx.strokeStyle = '#000'; ctx.lineWidth = 2; ctx.strokeText(SL.cbGlyph(u.owner), bx, by - 9); ctx.fillText(SL.cbGlyph(u.owner), bx, by - 9); }
      if (u.promos.length || G.canPromote(u)) { const cp = G.canPromote(u); ctx.fillStyle = cp ? '#ffe04a' : '#f2c230'; ctx.font = 'bold 7px sans-serif'; ctx.fillText('★'.repeat(Math.max(1, u.promos.length)) + (cp ? '!' : ''), cx + 12, cy + 2 - (cp ? Math.abs(Math.sin(t * 4)) * 2 : 0)); }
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
      A.drawUnit(ctx, cx, cy, 1, { type: gh.type, faction: p.faction, skin: this.skinOf(gh.owner), boat: gh.boat, t, alpha: Math.max(0, alpha), flip: o ? o.flip : (f && f.flip), pose });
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
          case 'bullet': ctx.globalAlpha = 0.6; A.line(ctx, [-10, 0, 0, 0], '#fff2b0', 1.2); ctx.globalAlpha = 1; A.circ(ctx, 0, 0, 1.4, '#ffe080', 6); break;
          case 'stone': A.circ(ctx, 0, 0, 2.2, '#9a9088', 6); break;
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
        case 'bolt': { ctx.save(); ctx.globalAlpha = a; ctx.shadowColor = '#cfe8ff'; ctx.shadowBlur = 8; const pts = [p.x, p.y]; let yy = p.y, xx = p.x; for (let q = 0; q < 5; q++) { xx += (Math.random() - 0.5) * 10; yy += 8; pts.push(xx, yy); } A.line(ctx, pts, '#f4faff', 1.8); ctx.restore(); return; }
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
    drawCityLabel(ctx, c) {
      const g = this.g; const [cx, cy0] = this.iso(c.x, c.y); const cy = cy0 + A.TH / 2 + 5;
      const col = c.owner >= 0 ? this.ownerColor(c.owner) : '#888';
      const ts = SL.settings.textScale || 1;
      ctx.font = 'bold ' + (9 * ts).toFixed(1) + 'px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const glyph = c.owner >= 0 && SL.cbGlyph ? SL.cbGlyph(c.owner) : '';
      const label = (glyph ? glyph + ' ' : '') + (c.capital && c.owner === c.founder ? '♛ ' : '') + (c.wonder ? '✦ ' : '') + c.name + ' ' + c.level;
      const tw = ctx.measureText(label).width + 10;
      const lh = 14 * ts;
      ctx.fillStyle = 'rgba(0,0,0,0.55)'; this.rr(ctx, cx - tw / 2, cy - lh / 2, tw, lh, 4); ctx.fill();
      ctx.fillStyle = col; this.rr(ctx, cx - tw / 2, cy - lh / 2, 4, lh, 2); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.fillText(label, cx + 1, cy + 0.5);
      // population pips
      const need = G.cityNeed(g, c), pw = 6, tot = need * pw;
      for (let k = 0; k < need; k++) { ctx.fillStyle = k < c.pop ? '#7ee06a' : 'rgba(255,255,255,0.35)'; ctx.fillRect(cx - tot / 2 + k * pw + 0.5, cy + 8, pw - 1.5, 3); }
      if (c.pending.length && c.owner === g.current && g.players[c.owner].human) { ctx.fillStyle = '#ffe04a'; ctx.font = 'bold 11px sans-serif'; ctx.fillText('▲', cx + tw / 2 + 6, cy); }
    }
    rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  }
  SL.View = View;
})(globalThis.SL = globalThis.SL || {});
