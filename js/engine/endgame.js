// Shardlands — endgame rules: camp tiers, faction quirks, Ascension research, task wonders,
// the doomsday weapon and the invasions from over the sea.
// Loaded after game.js and before world.js, so the replay recorder wraps the new actions too.
(function (SL) {
  'use strict';
  const U = SL.U, G = SL.G;
  const wrap = (name, fn) => { const base = G[name]; G[name] = function () { return fn.call(this, base, ...arguments); }; };

  // ================= stats: camp tiers, quirks, ascension =================
  const ASC = {};
  SL.ascPower = function (fid) {
    if (ASC[fid]) return ASC[fid];
    const d = SL.UNITS[fid + '_champ']; if (!d) return 'inspire';
    const cls = d.baseType || 'warrior', want = SL.ASC_POWER[cls];
    const has = new Set(d.ab || []), q = SL.QUIRKS[fid];
    if (q && !/^\+/.test(q[4])) has.add(q[4]);
    return (ASC[fid] = want && !has.has(want) ? want : SL.ASC_FALLBACK.find(a => !has.has(a)) || 'inspire');
  };
  wrap('stats', function (base, g, u) {
    const s = base(g, u), def = SL.UNITS[u.type];
    if (u.tier > 1) { const k = u.tier - 1, B = SL.CAMP_TIER_BONUS; s.maxHp += Math.round(B[0] * k); s.atk += B[1] * k; s.def += B[2] * k; }
    if (u.owner >= 0) {
      const p = g.players[u.owner]; if (!p) return s;
      const q = SL.QUIRKS[p.faction];
      if (q) { if (def.champion) SL.applyQuirk(s, q[4]); else if (G.inGroup(def, u, q[1])) SL.applyQuirk(s, q[2]); }
      const T = p.techs;
      if (T.asc_champion && def.champion) { s.maxHp += 8; s.atk += 1; s.mv += 1; s.ab.add(SL.ascPower(p.faction)); s.ascended = true; }
      if (T.asc_sovereign) {
        if (def.champion) { s.maxHp += 10; s.ab.add('command'); }
        const t = G.T(g, u.x, u.y); if (t && t.terr >= 0 && G.terrOwner(g, t) === u.owner) { s.atk += 1; s.def += 1; }
      }
    }
    return s;
  });
  // invaders go by their own names, not the Wilds' look of the game
  wrap('uName', function (base, g, type, pid) { const d = SL.UNITS[type]; if (pid != null && pid < 0 && d && d.inv) return d.name; return base(g, type, pid); });

  // ================= training under a Legendary skin =================
  wrap('trainOptions', function (base, g, c) {
    const out = base(g, c), p = g.players[c.owner];
    const kit = p && SL.skinKit && SL.skinKit(p.faction, p.skin | 0);
    if (!kit) return out;
    for (const o of out) {
      const d = SL.UNITS[o.type], cls = d.baseType || o.type;
      if (kit[cls] && !d.champion && !d.fbUnit && !d.super && (!d.unique || d.skinUnit != null)) {
        o.type = kit[cls]; o.cost = G.unitCost(g, c.owner, o.type);
        const home = SL.homeOf(o.type); o.home = home; o.ok = !home || !!c.upgrades[home];
      }
    }
    return out;
  });

  // ================= an Other-Verse Variant fields its own army =================
  // every unit the faction trains or calls becomes the Variant's version of it (js/data/otherverse.js builds them)
  G.vswap = function (g, pid, type) {
    const p = pid != null && pid >= 0 && g.players[pid]; if (!p || (p.skin | 0) !== 1) return type;
    const m = SL.VARIANT_MAP && SL.VARIANT_MAP[p.faction]; return (m && m[type]) || type;
  };
  wrap('trainOptions', function (base, g, c) {
    const out = base(g, c);
    for (const o of out) { const t = G.vswap(g, c.owner, o.type); if (t !== o.type) { o.type = t; o.cost = G.unitCost(g, c.owner, t); } }
    return out;
  });
  wrap('spawn', function (base, g, type, owner, x, y, home) { return base.call(this, g, G.vswap(g, owner, type), owner, x, y, home); });

  // ================= Ascension research =================
  // every technology the faction's tree offers, Ascension aside
  G.treeTechs = (g, pid) => SL.techsFor(g.players[pid].faction).filter(id => !SL.TECHS[id].endgame && !G.techBlocked(g, pid, id));
  G.treeDone = function (g, pid) {
    const p = g.players[pid], n = Object.keys(p.techs).length;
    if (p._td != null && p._tdN === n) return p._td;
    const all = G.treeTechs(g, pid), done = all.every(id => p.techs[id]);
    Object.defineProperty(p, '_td', { value: done, writable: true, configurable: true, enumerable: false });
    Object.defineProperty(p, '_tdN', { value: n, writable: true, configurable: true, enumerable: false });
    return done;
  };
  wrap('canResearch', function (base, g, pid, tech) {
    const T = SL.TECHS[tech];
    if (T && T.endgame) { const p = g.players[pid]; return !!p && !p.techs[tech] && G.treeDone(g, pid); }
    return base(g, pid, tech);
  });
  wrap('techCost', function (base, g, pid, tech) {
    const T = SL.TECHS[tech], p = g.players[pid];
    if (T && T.endgame) return SL.ASC_COST + 3 * g.cities.filter(c => c.owner === pid).length;
    let c = base(g, pid, tech);
    const st = p && SL.skinTree && SL.skinTree(p.faction, p.skin | 0);
    if (st && T && T.branch === st.fav) c = Math.max(1, Math.round(c * 0.85));
    return c;
  });
  wrap('learned', function (base, g, pid, tech) {
    base(g, pid, tech);
    const p = g.players[pid], T = SL.TECHS[tech];
    if (!T || !T.endgame) return;
    G.msg(g, `${p.name} achieve Ascension: ${T.name}!`, pid);
    G.event(g, { type: 'ascend', pid, tech });
    if (tech === 'asc_champion') { const ch = G.championOf(g, pid); if (ch) ch.hp = G.stats(g, ch).maxHp; }
    if (tech === 'asc_doomsday') p.doomAt = g.turn - SL.DOOM_RECHARGE;
  });
  wrap('income', function (base, g, pid) {
    let s = base(g, pid); const p = g.players[pid];
    if (p.techs.asc_sovereign) s += 3;
    if (p.apex != null) s += 2;
    return s;
  });

  // ================= task wonders =================
  // tallies the deeds need that the base game does not keep
  wrap('attack', function (base, g, a, d) {
    const r = base(g, a, d);
    if (r && a && a.owner >= 0) { const p = g.players[a.owner]; p.stats.lastAttack = g.turn; }
    if (r && a && a.owner >= 0 && d && d.inv && g.inv) for (const w of g.inv.plan) if (w.spared && w.kind === SL.UNITS[d.type].inv) delete w.spared[a.owner];
    return r;
  });
  wrap('kill', function (base, g, victim, killer) {
    const wasInv = victim && victim.inv, boss = victim && SL.UNITS[victim.type] && SL.UNITS[victim.type].boss;
    base(g, victim, killer);
    if (killer && killer.owner >= 0 && g.players[killer.owner]) { const st = g.players[killer.owner].stats; st.bestKills = Math.max(st.bestKills || 0, killer.kills || 0); }
    if (wasInv && boss && g.inv) {
      const w = g.inv.plan.find(o => o.kind === victim.inv && o.state === 'active');
      if (w && !w.broken) { w.broken = g.turn; G.msg(g, `The leader of the ${SL.INVADERS[w.kind].name} has fallen! The invaders lose heart.`, killer && killer.owner >= 0 ? killer.owner : undefined); G.event(g, { type: 'invBroken', kind: w.kind, x: victim.x, y: victim.y }); }
    }
  });
  G.connectedCount = (g, pid) => G.tradeLinks(g, pid).size;
  G.monumentState = function (g, pid) {
    const p = g.players[pid]; p.monOk = p.monOk || {}; p.mons = p.mons || {};
    return SL.MONUMENTS.map(m => { const [done, goal] = m.check(g, pid, p); return { m, done: Math.min(done, goal), goal, ok: !!p.monOk[m.id], built: p.mons[m.id] != null ? p.mons[m.id] : null }; });
  };
  // unlock any wonder whose deed is done (a deed done stays done)
  G.checkMonuments = function (g, pid) {
    const p = g.players[pid]; if (!p || !p.alive) return [];
    p.monOk = p.monOk || {}; p.mons = p.mons || {};
    p.stats.mostStars = Math.max(p.stats.mostStars || 0, p.stars);
    const got = [];
    for (const m of SL.MONUMENTS) {
      if (p.monOk[m.id]) continue;
      const [done, goal] = m.check(g, pid, p);
      if (done >= goal) { p.monOk[m.id] = g.turn; got.push(m.id); G.msg(g, `${m.icon} ${p.name} unlocked the ${G.monName(g, pid, m.id)}! Raise it on a free tile in your land.`, pid); G.event(g, { type: 'monumentOk', pid, id: m.id }); }
    }
    return got;
  };
  // the wonder as this faction would name it: the deed's name is shared, the people's own word leads
  const MON_WORD = { tribe: '', myth: 'Sacred ', evil: 'Dread ', fantasy: 'Fabled ', marvel: '', starwars: '', lotr: '', wh40k: '', toys: '' };
  G.monName = function (g, pid, id) {
    if (id === 'apex') { const f = SL.FACTIONS[g.players[pid].faction]; return (SL.APEX_NAME && SL.APEX_NAME[f.id]) || U.tidy('Apex of the ' + f.name); }
    const m = SL.MONUMENT[id], f = pid != null && pid >= 0 ? SL.FACTIONS[g.players[pid].faction] : null;
    return (f && MON_WORD[f.cat] || '') + m.name;
  };
  wrap('startTurn', function (base, g, pid, first) {
    const r = base(g, pid, first);
    if (pid >= 0 && g.players[pid]) G.checkMonuments(g, pid);
    return r;
  });
  wrap('tileActions', function (base, g, pid, x, y) {
    const out = base(g, pid, x, y), t = G.T(g, x, y), p = g.players[pid];
    if (!t || !p || G.terrOwner(g, t) !== pid || t.city >= 0) return out;
    if (!((t.t === 'field' || t.t === 'forest') && !t.imp && !t.res && !t.village && !t.ruin && !t.camp && !t.mon)) return out;
    const enemyHere = (() => { const o = G.unitAt(g, x, y); return o && o.owner !== pid; })();
    p.monOk = p.monOk || {}; p.mons = p.mons || {};
    for (const m of SL.MONUMENTS) if (p.monOk[m.id] && p.mons[m.id] == null)
      out.push({ id: 'mon:' + m.id, name: m.icon + ' Raise ' + G.monName(g, pid, m.id) + ' (+' + SL.MONUMENT_POP + ' pop)', cost: SL.MONUMENT_COST, tech: null, ok: p.stars >= SL.MONUMENT_COST && !enemyHere, monument: m.id });
    if (p.techs.asc_apex && p.apex == null)
      out.push({ id: 'mon:apex', name: '🏛️ Raise ' + G.monName(g, pid, 'apex') + ' (+' + SL.MONUMENT_POP + ' pop, +2★/turn)', cost: SL.APEX_COST, tech: 'asc_apex', ok: p.stars >= SL.APEX_COST && !enemyHere, monument: 'apex' });
    return out;
  });
  wrap('doTileAction', function (base, g, pid, x, y, id) {
    if (!id || !id.startsWith('mon:')) return base(g, pid, x, y, id);
    const a = G.tileActions(g, pid, x, y).find(o => o.id === id);
    if (!a || !a.ok) return false;
    const t = G.T(g, x, y), p = g.players[pid], mid = id.slice(4), i = y * g.map.w + x;
    p.stars -= a.cost;
    t.mon = mid; t.monFid = p.faction; t.monSkin = p.skin | 0; t.monBy = pid;
    if (mid === 'apex') p.apex = i; else p.mons[mid] = i;
    if (t.t === 'forest') t.t = 'field';
    const c = G.city(g, t.terr); if (c) G.addPop(g, c, SL.MONUMENT_POP);
    p.stats.built++;
    G.msg(g, `${p.name} raised the ${G.monName(g, pid, mid)}!`, pid);
    G.event(g, { type: 'monument', pid, id: mid, x, y });
    return true;
  });
  wrap('score', function (base, g, pid) {
    let s = base(g, pid);
    for (const t of g.map.tiles) if (t.mon && G.terrOwner(g, t) === pid) s += t.mon === 'apex' ? 1200 : SL.MONUMENT_SCORE;
    return s;
  });

  // ================= the doomsday weapon =================
  G.doomName = function (g, pid) {
    const f = SL.FACTIONS[g.players[pid].faction];
    return SL.DOOM_NAME[f.id] || (SL.DOOM_LOOK[f.verse || f.cat] || SL.DOOM_LOOK.tribe)[0];
  };
  G.doomStyle = (g, pid) => { const f = SL.FACTIONS[g.players[pid].faction]; return (SL.DOOM_LOOK[f.verse || f.cat] || SL.DOOM_LOOK.tribe)[1]; };
  G.doomCharge = function (g, pid) { const p = g.players[pid]; if (!p.techs.asc_doomsday) return null; return Math.max(0, SL.DOOM_RECHARGE - (g.turn - (p.doomAt != null ? p.doomAt : -99))); };
  G.doomOk = function (g, pid, c) {
    const p = g.players[pid];
    if (!p.techs.asc_doomsday) return 'Needs the Doomsday Engine.';
    if (!c || c.owner === pid) return 'Choose an enemy city.';
    if (c.owner >= 0 && G.allied && G.allied(g, pid, c.owner)) return 'You will not strike an ally.';
    if (c.owner >= 0 && g.flags.diplomacy && G.relState && G.relState(g, pid, c.owner) !== 'war') return 'Only a city you are at war with.';
    if (!G.explored(g, pid, c.x, c.y)) return 'You must have seen the city.';
    const ch = G.doomCharge(g, pid); if (ch > 0) return 'Recharging: ' + ch + ' more turn' + (ch > 1 ? 's' : '') + '.';
    if (p.stars < SL.DOOM_COST) return 'Needs ' + SL.DOOM_COST + '★.';
    return null;
  };
  // a city wiped from the map: its land goes free, its square becomes ruins
  G.razeCity = function (g, c, why) {
    const t = G.T(g, c.x, c.y), owner = c.owner;
    for (const tt of g.map.tiles) if (tt.terr === c.id) { tt.terr = -1; if (tt.wall != null && tt.wall === owner) delete tt.wall; }
    t.city = -1; t.ruin = true; t.imp = null; t.road = false; t.mon = t.mon || null;
    const k = g.cities.indexOf(c); if (k >= 0) g.cities.splice(k, 1);
    for (const o of g.units) if (o.home === c.id) o.home = null;
    G.event(g, { type: 'razed', x: c.x, y: c.y, owner, why: why || null, name: c.name });
    if (owner >= 0) { const pp = g.players[owner]; pp.stats.lost = (pp.stats.lost || 0) + 1; G.checkElimination(g, owner); }
  };
  G.doomsday = function (g, pid, cid) {
    const c = G.city(g, cid), why = G.doomOk(g, pid, c);
    if (why) return null;
    const p = g.players[pid];
    p.stars -= SL.DOOM_COST; p.doomAt = g.turn; p.stats.doomed = (p.stats.doomed || 0) + 1;
    const hits = [];
    for (const o of g.units.slice()) {
      const d = U.dist(o.x, o.y, c.x, c.y);
      if (d > 1 || o.owner === pid) continue;
      const dmg = d === 0 ? 999 : 8; o.hp -= dmg; hits.push({ x: o.x, y: o.y, dmg: Math.min(dmg, 99) });
      if (o.hp <= 0) G.kill(g, o, null);
    }
    if (c.owner >= 0 && G.remember) G.remember(g, c.owner, pid, 'doomed', c.name, -12);
    const name = c.name, style = G.doomStyle(g, pid), weapon = G.doomName(g, pid);
    G.event(g, { type: 'doomsday', pid, x: c.x, y: c.y, style, hits });
    G.msg(g, `☄️ ${p.name} unleashed the ${weapon} on ${name}! The city is gone.`, pid);
    G.razeCity(g, c, 'doomsday');
    return { x: c.x, y: c.y, name, style, weapon };
  };

  // ================= invasions =================
  const INV_TURNS = { 1: [0.7], 2: [0.6, 0.82], 3: [0.55, 0.72, 0.88] }, INV_OPEN = [30, 44, 58];
  G.setupInvasions = function (g, n) {
    n = U.clamp(n | 0, 0, 3);
    g.flags.invasions = n;
    if (!n) { g.inv = null; return; }
    const r = () => G.rand(g), kinds = U.shuffle(r, SL.INVASION_KINDS.slice());
    const turns = g.turnLimit ? INV_TURNS[n].map(k => Math.max(8, Math.round(g.turnLimit * k))) : INV_OPEN.slice(0, n);
    g.inv = { plan: turns.map((turn, i) => ({ turn, kind: kinds[i], state: 'due', n: i })) };
  };
  wrap('newGame', function (base, opt) {
    const g = base(opt);
    g.verse = opt.verse || null;
    // a won variant goes by its own name
    g.players.forEach((pl, i) => { const sk = SL.getSkin(pl.faction, pl.skin); if (sk && sk.variant && !(opt.players[i] && opt.players[i].name)) pl.name = sk.variant; });
    G.setupInvasions(g, opt.verse ? 0 : (opt.invasions | 0));
    return g;
  });
  // the side of the map with the most open water
  function pickSide(g) {
    const w = g.map.w, h = g.map.h, sides = [['north', (x, y) => y < 2], ['south', (x, y) => y >= h - 2], ['west', (x, y) => x < 2], ['east', (x, y) => x >= w - 2]];
    let best = null, bn = -1;
    for (const [id, f] of sides) {
      let n = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (f(x, y) && G.isWater(G.T(g, x, y))) n++;
      n += G.rand(g) * 2;
      if (n > bn) { bn = n; best = id; }
    }
    return best;
  }
  const SIDE_TEXT = { north: 'the north', south: 'the south', west: 'the west', east: 'the east' };
  function edgeTiles(g, side) {
    const w = g.map.w, h = g.map.h, out = [];
    for (let d = 0; d < 3; d++) for (let k = 0; k < (side === 'north' || side === 'south' ? w : h); k++) {
      const x = side === 'west' ? d : side === 'east' ? w - 1 - d : k, y = side === 'north' ? d : side === 'south' ? h - 1 - d : k;
      out.push([x, y, d]);
    }
    return out;
  }
  function arrive(g, w) {
    const D = SL.INVADERS[w.kind], alive = g.players.filter(p => p.alive).length;
    const size = Math.min(10, 3 + alive + w.n * 2);
    const types = [D.leader]; for (let i = 0; types.length < size; i++) types.push(D.units[i % D.units.length]);
    const spots = edgeTiles(g, w.side).filter(([x, y]) => !G.unitAt(g, x, y) && G.T(g, x, y).city < 0 && !g.cities.some(c => U.dist(c.x, c.y, x, y) <= 1));
    // ships come in on the water; with no sea on that side they land straight on the shore
    const wet = U.shuffle(() => G.rand(g), spots.filter(([x, y]) => G.isWater(G.T(g, x, y)))).sort((a, b) => a[2] - b[2]);
    const dry = U.shuffle(() => G.rand(g), spots.filter(([x, y]) => G.isLand(G.T(g, x, y)))).sort((a, b) => a[2] - b[2]);
    // keep the fleet together: start from the water nearest the middle of that side
    const mid = w.side === 'north' || w.side === 'south' ? g.map.w / 2 : g.map.h / 2, along = s => (w.side === 'north' || w.side === 'south' ? s[0] : s[1]);
    const near = s => Math.abs(along(s) - mid + (w.n - 1) * 3);
    const pool = (wet.length >= types.length ? wet : wet.concat(dry)).sort((a, b) => near(a) - near(b) || a[2] - b[2]);
    const made = []; let cx = 0, cy = 0;
    G.REC.mute++;
    try {
      for (const ty of types) {
        const s = pool.shift(); if (!s) break;
        const u = G.spawn(g, ty, -1, s[0], s[1], null);
        u.inv = w.kind; u.wave = w.n; u.raider = true;
        if (G.isWater(G.T(g, s[0], s[1])) && !G.stats(g, u).ab.has('swim')) u.boat = D.ship;
        u.hp = G.stats(g, u).maxHp; u.moved = u.attacked = true;
        made.push(u); cx += s[0]; cy += s[1];
      }
    } finally { G.REC.mute--; }
    w.state = 'active'; w.at = g.turn; w.spared = {};
    return { units: made, x: made.length ? Math.round(cx / made.length) : 0, y: made.length ? Math.round(cy / made.length) : 0 };
  }
  // the Horde's envoys: pay and be spared
  G.tributeAsk = (g, pid) => 6 + 2 * g.cities.filter(c => c.owner === pid).length;
  G.payTribute = function (g, pid, yes) {
    const w = g.inv && g.inv.plan.find(o => o.kind === 'mongols' && o.state === 'active');
    const p = g.players[pid];
    if (!w || !w.ask || w.ask[pid] == null) return false;
    const amt = w.ask[pid]; delete w.ask[pid];
    if (!yes) { G.msg(g, `${p.name} refused the Khan's demand.`, pid); return true; }
    if (p.stars < amt) return false;
    p.stars -= amt; w.spared[pid] = true;
    G.msg(g, `${p.name} paid the Horde ${amt}★ and will be spared.`, pid);
    return true;
  };
  G.tributeDue = function (g, pid) { const w = g.inv && g.inv.plan.find(o => o.kind === 'mongols' && o.state === 'active'); return w && w.ask && w.ask[pid] != null ? { amount: w.ask[pid], kind: w.kind } : null; };
  const strength = (g, pid) => g.units.filter(u => u.owner === pid).reduce((a, u) => a + G.stats(g, u).atk + G.stats(g, u).def, 0);
  function invTargets(g, u, s, w) {
    return g.units.filter(o => o.owner >= 0 && !(w.spared && w.spared[o.owner]) && U.dist(o.x, o.y, u.x, u.y) <= s.rng && !G.hidden(g, -1, o));
  }
  function goalFor(g, u, w) {
    const D = SL.INVADERS[w.kind];
    const cities = g.cities.filter(c => c.owner >= 0 && !(w.spared && w.spared[c.owner]));
    const units = g.units.filter(o => o.owner >= 0 && !(w.spared && w.spared[o.owner]) && !G.hidden(g, -1, o));
    // what each people goes for first
    const score = c => U.dist(c.x, c.y, u.x, u.y) - (w.kind === 'pirates' && G.coastal && G.coastal(g, c) ? 4 : 0) - (w.kind === 'seapeoples' ? 3 - Math.min(3, c.level) : 0) - (w.kind === 'vikings' ? (c.level >= 3 ? 2 : 0) : 0);
    const c = cities.sort((a, b) => score(a) - score(b))[0];
    // Vikings burn the farms and huts on their way
    if (w.kind === 'vikings' && !u.boat) {
      let best = null, bd = 4;
      for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
        const t = G.T(g, u.x + dx, u.y + dy); if (!t || !t.imp || t.city >= 0 || G.terrOwner(g, t) < 0 || (w.spared && w.spared[G.terrOwner(g, t)])) continue;
        const d = Math.max(Math.abs(dx), Math.abs(dy)); if (d < bd && !G.unitAt(g, u.x + dx, u.y + dy)) { bd = d; best = [u.x + dx, u.y + dy]; }
      }
      if (best) return best;
    }
    const prey = units.filter(o => U.dist(o.x, o.y, u.x, u.y) <= 3).sort((a, b) => U.dist(a.x, a.y, u.x, u.y) - U.dist(b.x, b.y, u.x, u.y) || a.hp - b.hp)[0];
    if (prey && (!c || U.dist(prey.x, prey.y, u.x, u.y) < U.dist(c.x, c.y, u.x, u.y))) return [prey.x, prey.y];
    if (c) return [c.x, c.y];
    if (prey) return [prey.x, prey.y];
    return null;
  }
  function plunderTile(g, u, w) {
    const t = G.T(g, u.x, u.y);
    if (!t || u.boat) return null;
    const own = G.terrOwner(g, t);
    if (own < 0 || (w.spared && w.spared[own])) return null;
    if (t.city >= 0) return null;
    if (t.imp && SL.BUILDINGS[t.imp]) {
      const c = G.city(g, t.terr), imp = t.imp, d = SL.BUILDINGS[imp];
      t.imp = null; if (imp === 'farm' || imp === 'mine') t.res = null;
      if (c) c.pop = Math.max(0, c.pop - Math.max(1, d.pop || 1));
      return { type: 'plunder', x: u.x, y: u.y, kind: w.kind, what: d.name, owner: own };
    }
    return null;
  }
  function sack(g, u, w) {
    const c = G.cityAt(g, u.x, u.y);
    if (!c || c.owner < 0 || (w.spared && w.spared[c.owner])) return null;
    if (c.sackedT != null && g.turn - c.sackedT < 2) return null;
    c.sackedT = g.turn;
    const p = g.players[c.owner], D = SL.INVADERS[w.kind];
    const loot = Math.min(p.stars, w.kind === 'pirates' ? 6 : w.kind === 'vikings' ? 5 : 4);
    p.stars -= loot;
    if (w.kind === 'seapeoples') {
      // the Sea Peoples burn what they take
      if (c.level > 1) { c.level--; c.pop = 0; G.msg(g, `🔥 The Sea Peoples burn ${c.name}! It falls to level ${c.level}.`, c.owner); return { type: 'burn', x: c.x, y: c.y, kind: w.kind, city: c.id, owner: c.owner, loot }; }
      if (!c.capital) { const nm = c.name, ow = c.owner; G.msg(g, `🔥 The Sea Peoples raze ${nm} to the ground!`, ow); G.razeCity(g, c, 'invaders'); return { type: 'burn', x: u.x, y: u.y, kind: w.kind, razed: nm, owner: ow, loot }; }
      c.pop = 0;
    } else c.pop = Math.max(0, c.pop - (w.kind === 'mongols' ? 1 : 2));
    G.msg(g, `${D.icon} The ${D.short} sack ${c.name}${loot ? ' and carry off ' + loot + '★' : ''}!`, c.owner);
    return { type: 'sack', x: c.x, y: c.y, kind: w.kind, city: c.id, owner: c.owner, loot };
  }
  // pirate galleons shell a coastal city from the sea and take a toll
  function bombard(g, u, w) {
    if (w.kind !== 'pirates' || !u.boat) return null;
    const c = g.cities.find(c => c.owner >= 0 && U.dist(c.x, c.y, u.x, u.y) <= 2 && !(w.spared && w.spared[c.owner]));
    if (!c || (c.shelledT === g.turn)) return null;
    c.shelledT = g.turn;
    const p = g.players[c.owner], loot = Math.min(p.stars, 2); p.stars -= loot; if (c.pop > 0) c.pop--;
    return { type: 'bombard', x: u.x, y: u.y, tx: c.x, ty: c.y, kind: w.kind, city: c.id, owner: c.owner, loot };
  }
  function* waveTurn(g, w) {
    const REC = G.REC, mine = () => g.units.filter(u => u.inv === w.kind && u.wave === w.n);
    const ids = mine().map(u => u.id);
    for (const id of ids) {
      const u = G.unit(g, id); if (!u || g.over) continue;
      const s0 = G.stats(g, u);
      u.moved = u.attacked = false; u.frozen = 0;
      if (s0.ab.has('regen')) u.hp = Math.min(s0.maxHp, u.hp + 2);
      // 1. strike: horse archers loose and ride off, the rest pick the weakest in reach
      let tg = invTargets(g, u, s0, w).sort((a, b) => (w.kind === 'pirates' ? (!!b.boat - !!a.boat) : 0) || a.hp - b.hp)[0];
      if (tg) { REC.mute++; const res = G.attack(g, u, tg); REC.mute--; if (res) yield { type: 'attack', res }; }
      let uu = G.unit(g, id); if (!uu) continue;
      // 2. move toward what they want
      const goal = goalFor(g, uu, w);
      if (goal && (!uu.moved)) {
        const opts = [...G.moveTargets(g, uu).values()];
        if (opts.length) {
          const dd = o => U.dist(o.x, o.y, goal[0], goal[1]) + (w.kind === 'pirates' && G.isWater(G.T(g, o.x, o.y)) ? -0.5 : 0);
          opts.sort((a, b) => dd(a) - dd(b));
          const best = opts[0];
          if (U.dist(best.x, best.y, goal[0], goal[1]) < U.dist(uu.x, uu.y, goal[0], goal[1]) || (uu.boat && G.isLand(G.T(g, best.x, best.y)))) {
            REC.mute++; const mv = G.move(g, uu, best.x, best.y); REC.mute--;
            if (mv) yield { type: 'move', uid: uu.id, path: mv.path, trample: mv.trample };
          }
        }
      }
      uu = G.unit(g, id); if (!uu) continue;
      // 3. strike again if they can
      if (G.canAttack(g, uu)) { tg = invTargets(g, uu, G.stats(g, uu), w).sort((a, b) => a.hp - b.hp)[0]; if (tg) { REC.mute++; const res = G.attack(g, uu, tg); REC.mute--; if (res) yield { type: 'attack', res }; } }
      uu = G.unit(g, id); if (!uu) continue;
      // 4. plunder: burn the improvement underfoot, sack the city they stand in, shell the coast
      const ev = sack(g, uu, w) || plunderTile(g, uu, w) || bombard(g, uu, w);
      if (ev) yield ev;
      // Vikings put the torch to a farm next door too
      if (w.kind === 'vikings' && !uu.boat) for (const [a, b] of U.neighbors(uu.x, uu.y, g.map.w, g.map.h)) {
        const t = G.T(g, a, b), own = G.terrOwner(g, t);
        if (t.imp && SL.BUILDINGS[t.imp] && t.city < 0 && own >= 0 && !(w.spared && w.spared[own]) && G.rand(g) < 0.5) {
          const c = G.city(g, t.terr), d = SL.BUILDINGS[t.imp], what = d.name; t.imp = null; if (c) c.pop = Math.max(0, c.pop - Math.max(1, d.pop || 1));
          yield { type: 'plunder', x: a, y: b, kind: w.kind, what, owner: own }; break;
        }
      }
    }
  }
  G.invasionRound = function* (g) {
    if (!g.inv || !g.flags.invasions) return;
    for (const w of g.inv.plan) {
      const D = SL.INVADERS[w.kind];
      if (w.state === 'due' && g.turn >= w.turn - 2) {
        w.state = 'warned'; w.side = pickSide(g);
        for (const p of g.players) if (p.alive) G.msg(g, `⚠ Scouts sight a fleet: the ${D.name} will come from ${SIDE_TEXT[w.side]} in ${w.turn - g.turn} turns!`, p.id);
        yield { type: 'invWarn', kind: w.kind, side: w.side, turns: w.turn - g.turn };
      }
      if (w.state === 'warned' && g.turn >= w.turn) {
        const a = arrive(g, w);
        for (const p of g.players) if (p.alive) G.msg(g, `${D.icon} ${D.arrive}`, p.id);
        yield { type: 'invArrive', kind: w.kind, x: a.x, y: a.y, side: w.side, units: a.units.map(u => u.id) };
        if (w.kind === 'mongols') {
          w.ask = {};
          for (const p of g.players) if (p.alive) {
            const amt = G.tributeAsk(g, p.id);
            if (p.human) { w.ask[p.id] = amt; continue; }
            // the weak and the wise pay; the proud refuse
            const proud = /conqueror|raider|zealot/.test(p.persona || '');
            const weak = strength(g, p.id) < a.units.length * 6;
            if (p.stars >= amt && (weak || !proud) && G.rand(g) < 0.75) { p.stars -= amt; w.spared[p.id] = true; G.msg(g, `${p.name} paid tribute to the Horde.`, p.id); }
          }
        }
        continue; // they act from next round
      }
      if (w.state !== 'active') continue;
      const left = g.units.filter(u => u.inv === w.kind && u.wave === w.n);
      if (!left.length) { w.state = 'gone'; for (const p of g.players) if (p.alive) G.msg(g, `The ${D.name} have been driven off!`, p.id); yield { type: 'invGone', kind: w.kind, beaten: true }; continue; }
      if (g.turn - w.at >= 12 || (w.broken && g.turn > w.broken)) {
        w.state = 'gone'; g.units = g.units.filter(u => !(u.inv === w.kind && u.wave === w.n));
        for (const p of g.players) if (p.alive) G.msg(g, `${D.icon} ${w.broken ? 'Leaderless, the ' + D.short + ' flee for their ships.' : D.leave}`, p.id);
        yield { type: 'invGone', kind: w.kind, beaten: !!w.broken, x: left[0].x, y: left[0].y };
        continue;
      }
      yield* waveTurn(g, w);
    }
  };
  G.invasionStatus = g => g.inv ? g.inv.plan.map(w => ({ kind: w.kind, state: w.state, turn: w.turn, side: w.side, left: g.units.filter(u => u.inv === w.kind && u.wave === w.n).length })) : [];
})(globalThis.SL = globalThis.SL || {});
