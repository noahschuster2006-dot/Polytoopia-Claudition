/* Map view: camera, isometric rendering, overlays, animations, input mapping. */
(function (SL) {
  'use strict';
  const U = SL.U, A = SL.Art, G = SL.G;

  class View {
    constructor(canvas) {
      this.cv = canvas; this.ctx = canvas.getContext('2d');
      this.cam = { x: 0, y: 0, z: 1 };
      this.g = null; this.viewer = null;
      this.sel = null; this.moves = null; this.attacks = []; this.hover = null; this.hl = [];
      this.anims = []; this.ghosts = []; this.particles = []; this.offsets = {};
      this.t = 0; this.last = performance.now();
      this.fxOn = true; this.grid = false;
      this.resize();
    }
    resize() {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const r = this.cv.getBoundingClientRect();
      this.dpr = dpr; this.W = r.width; this.H = r.height;
      this.cv.width = Math.round(r.width * dpr); this.cv.height = Math.round(r.height * dpr);
    }
    setGame(g, viewer) { this.g = g; this.viewer = viewer; this.anims = []; this.ghosts = []; this.particles = []; this.offsets = {}; }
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

    skinOf(pid) { const p = this.g.players[pid]; return SL.getSkin(p.faction, p.skin); }
    biomeLook(fid) {
      this._bl = this._bl || {};
      if (this._bl[fid]) return this._bl[fid];
      const p = this.g.players.find(p => p.faction === fid);
      const sk = SL.getSkin(fid, p ? p.skin : 0);
      return (this._bl[fid] = { ground: sk.ground, tree: sk.tree, treeColor: sk.treeColor, mountain: sk.mountain });
    }
    ownerColor(pid) { return this.skinOf(pid).primary; }

    // ---------- animation ----------
    play(ev) {
      if (!ev) return Promise.resolve();
      const speed = SL.settings ? SL.settings.animSpeed : 1;
      return new Promise(res => {
        const now = this.t;
        if (ev.type === 'move') { const d = Math.max(0.12, ev.path.length * 0.11) / speed; this.anims.push({ ...ev, t0: now, dur: d, done: res }); }
        else if (ev.type === 'attack') { this.anims.push({ ...ev, t0: now, dur: 0.38 / speed, done: res }); }
        else { this.anims.push({ ...ev, t0: now, dur: 0.15 / speed, done: res }); }
      });
    }
    burst(x, y, color, text) {
      const [sx, sy] = this.iso(x, y);
      if (text) this.particles.push({ kind: 'dmg', x: sx, y: sy - 34, vy: -18, vx: 0, age: 0, life: 1.1, color, text, world: true });
      for (let i = 0; i < 6; i++) this.particles.push({ kind: 'puff', x: sx + (Math.random() - 0.5) * 16, y: sy - 8 - Math.random() * 10, vx: (Math.random() - 0.5) * 20, vy: -10, age: 0, life: 0.6, color: 'rgba(240,240,240,0.7)', world: true });
    }
    addGhost(snap, dur) { this.ghosts.push({ ...snap, t0: this.t, dur: dur || 0.6 }); }

    step(now) {
      const dt = Math.min(0.05, (now - this.last) / 1000); this.last = now; this.t += dt;
      if (this.camTarget) { this.cam.x += (this.camTarget[0] - this.cam.x) * Math.min(1, dt * 7); this.cam.y += (this.camTarget[1] - this.cam.y) * Math.min(1, dt * 7); if (Math.hypot(this.camTarget[0] - this.cam.x, this.camTarget[1] - this.cam.y) < 1) this.camTarget = null; }
      this.offsets = {};
      for (const a of this.anims) {
        const k = U.clamp((this.t - a.t0) / a.dur, 0, 1);
        if (a.type === 'move') {
          const n = a.path.length - 1;
          if (n <= 0) continue;
          const f = k * n, i = Math.min(n - 1, Math.floor(f)), r = f - i;
          const [x0, y0] = a.path[i], [x1, y1] = a.path[i + 1];
          this.offsets[a.uid] = { x: x0 + (x1 - x0) * r, y: y0 + (y1 - y0) * r, flip: x1 - y1 < x0 - y0 };
        } else if (a.type === 'attack' && a.res) {
          const r = a.res; const lunge = Math.sin(k * Math.PI) * 0.35;
          if (!r.converted) this.offsets[r.attacker] = { x: r.ax + (r.dx - r.ax) * lunge, y: r.ay + (r.dy - r.ay) * lunge, flip: (r.dx - r.dy) < (r.ax - r.ay) };
          if (!a.fired && k > 0.5) {
            a.fired = true;
            if (r.converted) this.burst(r.dx, r.dy, '#d0a0ff', 'Converted!');
            else {
              this.burst(r.dx, r.dy, '#ff5040', '-' + r.dmg);
              for (const s of r.splash || []) this.burst(s.x, s.y, '#ff8040', '-' + s.dmg);
              if (r.ret) this.burst(r.ax, r.ay, '#ffb040', '-' + r.ret);
            }
          }
        }
      }
      this.anims = this.anims.filter(a => { if (this.t - a.t0 >= a.dur) { a.done && a.done(); return false; } return true; });
      this.ghosts = this.ghosts.filter(gh => this.t - gh.t0 < gh.dur);
      for (const p of this.particles) { p.age += dt; p.x += (p.vx || 0) * dt; p.y += (p.vy || 0) * dt; }
      this.particles = this.particles.filter(p => p.age < p.life);
    }

    // ---------- rendering ----------
    render(now) {
      this.step(now);
      const ctx = this.ctx, g = this.g;
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      const bg = ctx.createLinearGradient(0, 0, 0, this.H); bg.addColorStop(0, '#1d3b5a'); bg.addColorStop(1, '#0f2238');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, this.W, this.H);
      if (!g) return;
      ctx.save();
      ctx.translate(this.W / 2, this.H / 2); ctx.scale(this.cam.z, this.cam.z); ctx.translate(-this.cam.x, -this.cam.y);
      const w = g.map.w, h = g.map.h, t = this.t, s = 1, viewer = this.viewer;
      // viewport culling in iso space
      const vx0 = this.cam.x - this.W / 2 / this.cam.z - 80, vx1 = this.cam.x + this.W / 2 / this.cam.z + 80;
      const vy0 = this.cam.y - this.H / 2 / this.cam.z - 80, vy1 = this.cam.y + this.H / 2 / this.cam.z + 120;
      const visibleTile = (x, y) => viewer == null || G.explored(g, viewer, x, y);
      const unitsBy = {};
      for (const u of g.units) {
        if (G.hidden(g, viewer, u)) continue;
        const o = this.offsets[u.id];
        const tx = o ? Math.round(o.x) : u.x, ty = o ? Math.round(o.y) : u.y;
        (unitsBy[ty * w + tx] = unitsBy[ty * w + tx] || []).push(u);
      }
      const moveSet = this.moves ? new Set([...this.moves.keys()]) : null;
      const atkSet = new Set(this.attacks.map(u => u.y * w + u.x));
      for (let d = 0; d <= w + h - 2; d++) {
        for (let x = Math.max(0, d - h + 1); x <= Math.min(w - 1, d); x++) {
          const y = d - x, i = y * w + x, tile = g.map.tiles[i];
          const [cx, cy] = this.iso(x, y);
          if (cx < vx0 || cx > vx1 || cy < vy0 || cy > vy1) continue;
          const seed = (x * 73856093 ^ y * 19349663) >>> 0;
          if (!visibleTile(x, y)) { A.drawCloud(ctx, cx, cy, s, seed, t); continue; }
          const bl = this.biomeLook(tile.biome);
          const water = tile.t === 'water' || tile.t === 'ocean';
          if (water) A.drawWater(ctx, cx, cy, s, tile.t === 'ocean', t, seed % 13);
          else A.drawLandBlock(ctx, cx, cy, s, bl.ground, seed);
          const gy = water ? cy + A.DEPTH * 0.75 : cy;
          // territory
          if (tile.terr >= 0) {
            const owner = G.terrOwner(g, tile);
            if (owner >= 0) {
              const col = this.ownerColor(owner);
              ctx.globalAlpha = 0.16; A.poly(ctx, A.diamond(cx, gy, A.TW / 2, A.TH / 2), col); ctx.globalAlpha = 1;
              const hw = A.TW / 2, hh = A.TH / 2;
              const edges = [[0, -1, [cx, gy - hh, cx + hw, gy]], [1, 0, [cx + hw, gy, cx, gy + hh]], [0, 1, [cx, gy + hh, cx - hw, gy]], [-1, 0, [cx - hw, gy, cx, gy - hh]]];
              for (const [dx, dy, pts] of edges) {
                const nt = G.T(g, x + dx, y + dy);
                if (!nt || G.terrOwner(g, nt) !== owner) { A.line(ctx, pts, U.shade(col, 0.15), 2.4); }
              }
            }
          }
          if (this.grid) { ctx.globalAlpha = 0.15; A.poly(ctx, A.diamond(cx, gy, A.TW / 2, A.TH / 2), null, '#000'); ctx.globalAlpha = 1; }
          // highlights
          if (this.sel && this.sel.x === x && this.sel.y === y) { ctx.globalAlpha = 0.5 + Math.sin(t * 5) * 0.15; A.poly(ctx, A.diamond(cx, gy, A.TW / 2 - 2, A.TH / 2 - 1), null, '#ffffff'); ctx.lineWidth = 2.5; A.poly(ctx, A.diamond(cx, gy, A.TW / 2 - 2, A.TH / 2 - 1), null, '#ffffff'); ctx.lineWidth = 1; ctx.globalAlpha = 1; }
          if (this.hl.length && this.hl.some(([a, b]) => a === x && b === y)) { ctx.globalAlpha = 0.35; A.poly(ctx, A.diamond(cx, gy, A.TW / 2, A.TH / 2), '#ffe680'); ctx.globalAlpha = 1; }
          // roads
          if (tile.road || (tile.city >= 0 && G.has(g, G.city(g, tile.city).owner, 'roads'))) {
            const dirs = [];
            for (const [dx, dy] of U.DIRS8) { const n = G.T(g, x + dx, y + dy); if (n && (n.road || n.city >= 0)) dirs.push([dx, dy]); }
            if (tile.road) A.drawRoad(ctx, cx, gy, s, dirs);
          }
          // terrain features
          if (tile.t === 'forest') A.drawForest(ctx, cx, gy, s, bl.tree, bl.treeColor, seed);
          else if (tile.t === 'mountain') A.drawMountain(ctx, cx, gy, s, bl.mountain, seed);
          if (tile.res && !tile.imp) A.drawResource(ctx, cx, gy, s, tile.res, t);
          if (tile.imp) { const o = G.terrOwner(g, tile); A.drawImprovement(ctx, cx, gy, s, tile.imp, o >= 0 ? this.ownerColor(o) : '#a0a0a0', t); }
          if (tile.village) A.drawVillage(ctx, cx, gy, s, t);
          if (tile.ruin) A.drawRuin(ctx, cx, gy, s);
          if (tile.city >= 0) {
            const c = G.city(g, tile.city);
            const f = c.owner >= 0 ? SL.FACTIONS[g.players[c.owner].faction] : null;
            const sk = c.owner >= 0 ? this.skinOf(c.owner) : null;
            A.drawCity(ctx, cx, gy, s, { style: f ? f.city : 'hut', level: c.level, primary: sk ? sk.primary : '#aaa', secondary: sk ? sk.secondary : '#ddd', capital: c.capital && c.owner === c.founder, walls: c.walls, legendary: sk && sk.legendary, aura: sk && sk.aura, deco: sk && sk.deco, t, ground: bl.ground });
            if (sk && sk.fx && this.fxOn && Math.random() < 0.04) this.particles.push(Object.assign(A.fxSpawn(sk.fx, cx, gy, 1, sk.aura), { world: true }));
          }
          // move / attack markers
          if (moveSet && moveSet.has(i)) { ctx.globalAlpha = 0.85; A.ell(ctx, cx, gy, 6, 3, '#ffffff'); ctx.globalAlpha = 0.25; A.poly(ctx, A.diamond(cx, gy, A.TW / 2 - 3, A.TH / 2 - 1.5), '#ffffff'); ctx.globalAlpha = 1; }
          // units
          const list = unitsBy[i];
          if (list) for (const u of list) this.drawUnitAt(ctx, u, t);
          if (atkSet.has(i)) { ctx.globalAlpha = 0.6 + Math.sin(t * 6) * 0.2; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(cx, gy, 20, 10, 0, 0, Math.PI * 2); ctx.strokeStyle = '#ff3a2a'; ctx.stroke(); ctx.lineWidth = 1; ctx.globalAlpha = 1; }
        }
      }
      for (const gh of this.ghosts) { const k = (this.t - gh.t0) / gh.dur; const [cx, cy] = this.iso(gh.x, gh.y); const p = g.players[gh.owner]; A.drawUnit(ctx, cx, cy, 1, { type: gh.type, faction: p.faction, skin: this.skinOf(gh.owner), boat: gh.boat, t, alpha: 1 - k }); }
      for (const p of this.particles) if (p.world) A.drawParticle(ctx, p, 1);
      // city labels on top
      for (const c of g.cities) {
        if (viewer != null && !G.explored(g, viewer, c.x, c.y)) continue;
        this.drawCityLabel(ctx, c);
      }
      ctx.restore();
    }
    drawUnitAt(ctx, u, t) {
      const g = this.g, o = this.offsets[u.id];
      const x = o ? o.x : u.x, y = o ? o.y : u.y;
      let [cx, cy] = this.iso(x, y);
      const tile = G.T(g, u.x, u.y);
      if (G.isWater(tile) && !o) cy += A.DEPTH * 0.75;
      const p = g.players[u.owner], sk = this.skinOf(u.owner);
      const spent = u.owner === g.current && p.human && u.moved && u.attacked;
      const flip = o ? o.flip : (u.x - u.y) > (g.map.w / 2 - g.map.h / 2) + 0; // face toward map centre-ish
      const stealthMine = G.stats(g, u).ab.has('stealth') && u.owner === this.viewer;
      A.drawUnit(ctx, cx, cy, 1, { type: u.type, faction: p.faction, skin: sk, boat: u.boat, t: t + u.id, flip, alpha: stealthMine ? 0.6 : (spent ? 0.78 : 1) });
      if (u.frozen) { ctx.globalAlpha = 0.45; A.poly(ctx, [cx - 10, cy, cx - 8, cy - 30, cx + 8, cy - 30, cx + 10, cy], '#bff0ff'); ctx.globalAlpha = 1; }
      if (u.poison) { ctx.globalAlpha = 0.8; A.circ(ctx, cx + 9, cy - 32, 2.6, '#7aff3a', 6); ctx.globalAlpha = 1; }
      if (sk.fx && this.fxOn && sk.legendary && Math.random() < 0.06) this.particles.push(Object.assign(A.fxSpawn(sk.fx, cx, cy, 1, sk.aura), { world: true }));
      // health badge
      const hp = Math.max(0, Math.round(u.hp));
      const bx = cx - 13, by = cy + 2;
      A.circ(ctx, bx, by, 6.5, '#ffffff', 10); A.circ(ctx, bx, by, 5.3, sk.primary, 10);
      ctx.font = 'bold 7px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = U.hex2rgb(sk.primary).reduce((a, b) => a + b, 0) > 420 ? '#111' : '#fff'; ctx.fillText(hp, bx, by + 0.5);
      if (u.promos.length || G.canPromote(u)) { ctx.fillStyle = G.canPromote(u) ? '#ffe04a' : '#f2c230'; ctx.font = 'bold 7px sans-serif'; ctx.fillText('★'.repeat(Math.max(1, u.promos.length)) + (G.canPromote(u) ? '!' : ''), cx + 12, cy + 2); }
    }
    drawCityLabel(ctx, c) {
      const g = this.g; const [cx, cy0] = this.iso(c.x, c.y); const cy = cy0 + A.TH / 2 + 5;
      const col = c.owner >= 0 ? this.ownerColor(c.owner) : '#888';
      ctx.font = 'bold 9px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const label = (c.capital && c.owner === c.founder ? '♛ ' : '') + c.name + ' ' + c.level;
      const tw = ctx.measureText(label).width + 10;
      ctx.fillStyle = 'rgba(0,0,0,0.55)'; this.rr(ctx, cx - tw / 2, cy - 7, tw, 14, 4); ctx.fill();
      ctx.fillStyle = col; this.rr(ctx, cx - tw / 2, cy - 7, 4, 14, 2); ctx.fill();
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
