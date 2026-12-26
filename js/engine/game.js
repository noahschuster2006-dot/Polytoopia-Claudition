/* Shardlands rules engine (DOM-free). */
(function (SL) {
  'use strict';
  const U = SL.U;
  const G = SL.G = {};

  G.DIFFICULTY = {
    // AI players get no extra stars: harder levels simply play better (see SL.AI skill tables)
    easy:   { name: 'Easy', bonus: 0, startStars: 0, smart: 0.35, desc: 'Plays loosely and makes mistakes.' },
    normal: { name: 'Normal', bonus: 0, startStars: 0, smart: 0.65, desc: 'A fair, steady opponent.' },
    hard:   { name: 'Hard', bonus: 0, startStars: 0, smart: 0.88, desc: 'Focuses fire, retreats the wounded, plans its economy.' },
    crazy:  { name: 'Crazy', bonus: 0, startStars: 0, smart: 1, desc: 'Plays its sharpest: coordinated attacks and long-term planning.' },
  };
  G.MODES = {
    perfection: { name: 'Score Rush', desc: 'Highest score after 30 turns wins.', turnLimit: 30 },
    domination: { name: 'Conquest', desc: 'Be the last faction standing.', turnLimit: 0 },
    glory:      { name: 'Renown', desc: 'First to 10,000 points, or eliminate everyone.', turnLimit: 0, glory: 10000 },
    creative:   { name: 'Custom', desc: 'Your rules: choose turn limit and victory condition.', turnLimit: 0 },
  };

  // ---------- creation ----------
  G.newGame = function (opt) {
    const seed = opt.seed ?? (Math.random() * 1e9) >>> 0;
    const factions = opt.players.map(p => p.faction);
    const map = opt.map ? U.deepCopy(opt.map) : SL.genMap({ size: opt.size, type: opt.mapType, factions, seed });
    const g = {
      v: 1, seed, rs: seed ^ 0x9e3779b9, turn: 1, current: 0, mode: opt.mode || 'perfection',
      turnLimit: opt.turnLimit ?? (G.MODES[opt.mode || 'perfection'].turnLimit), winRule: opt.winRule || null,
      difficulty: opt.difficulty || 'normal', mapType: opt.mapType, size: map.w,
      map: { w: map.w, h: map.h, tiles: map.tiles, custom: !!opt.map }, players: [], cities: [], units: [], nextId: 1,
      log: [], over: false, winner: null, events: [],
      flags: { wilds: opt.wilds !== false, weather: opt.weather !== false, diplomacy: opt.diplomacy !== false, fog: opt.fog !== false },
      dip: {}, offers: [], storms: [], camps: [], tag: opt.tag || null,
    };
    // everything needed to replay the match: the starting options plus every action taken
    const ro = U.deepCopy(Object.assign({}, opt, { seed }));
    g.replay = { opts: ro, log: [] };
    const w = map.w, h = map.h;
    opt.players.forEach((p, i) => {
      const f = SL.FACTIONS[p.faction];
      const d = G.DIFFICULTY[g.difficulty];
      const pl = {
        id: i, faction: p.faction, skin: p.skin || 0, human: !!p.human, name: p.name || f.name, alive: true, team: p.team ?? i,
        stars: 5 + (p.human ? 0 : d.startStars), techs: {}, explored: new Array(w * h).fill(0), kills: 0, losses: 0,
        stats: { trained: 0, captured: 0, built: 0 }, academy: 0, seen: {}, att: {}, skill: p.difficulty || null,
        persona: p.human ? null : (p.persona || SL.pickPersona(f, U.hash(seed + ':' + i + ':' + p.faction))),
      };
      pl.techs[f.tech] = true;
      g.players.push(pl);
    });
    // place capitals (from map starts or editor cities)
    const starts = map.starts || [];
    g.players.forEach((pl, i) => {
      let s = starts[i];
      if (!s) return;
      const c = G.makeCity(g, s[0], s[1], pl.id, true);
      const f = SL.FACTIONS[pl.faction];
      if (f.trait === 'fortress') c.walls = true;
      const startType = SL.kitUnit(pl.faction, f.tech === 'riding' ? 'rider' : 'warrior'); // horse peoples ride out from the first day
      G.spawn(g, startType, pl.id, s[0], s[1], c.id);
      if (f.trait === 'horde') { const free = G.freeNear(g, s[0], s[1], null); if (free) G.spawn(g, startType, pl.id, free[0], free[1], c.id); }
      G.reveal(g, pl.id, s[0], s[1], f.trait === 'explorers' ? 3 : 2);
    });
    // editor-placed extra cities/units
    if (opt.map && opt.map.extraCities) for (const ec of opt.map.extraCities) if (g.players[ec.owner]) { const c = G.makeCity(g, ec.x, ec.y, ec.owner, false); c.level = ec.level || 1; }
    if (opt.map && opt.map.extraUnits) for (const eu of opt.map.extraUnits) if (g.players[eu.owner] && SL.UNITS[eu.type]) G.spawn(g, eu.type, eu.owner, eu.x, eu.y, null);
    if (g.flags.wilds && SL.G.initWilds) { g.wildSkin = SL.WILD_SKINS ? (opt.wildSkin != null ? opt.wildSkin : U.hash('wilds:' + seed) % SL.WILD_SKINS.length) : 0; G.initWilds(g); }
    G.startTurn(g, 0, true);
    return g;
  };

  G.rand = g => U.next(g);
  G.T = (g, x, y) => (x < 0 || y < 0 || x >= g.map.w || y >= g.map.h) ? null : g.map.tiles[y * g.map.w + x];
  G.unitAt = (g, x, y) => g.units.find(u => u.x === x && u.y === y) || null;
  G.cityAt = (g, x, y) => { const t = G.T(g, x, y); return t && t.city >= 0 ? G.city(g, t.city) : null; };
  G.city = (g, id) => g.cities.find(c => c.id === id) || null;
  G.unit = (g, id) => g.units.find(u => u.id === id) || null;
  G.P = (g, pid) => g.players[pid];
  // owner -1 is the Wilds (monsters and marauders): no faction, no techs
  G.F = (g, pid) => pid < 0 ? SL.FACTIONS.wilds : SL.FACTIONS[g.players[pid].faction];
  G.trait = (g, pid) => pid < 0 ? null : SL.FACTIONS[g.players[pid].faction].trait;
  G.has = (g, pid, tech) => pid >= 0 && !!g.players[pid].techs[tech];
  // the summed passive effects of every tech a player owns (cached until they learn another)
  const NOFX = {};
  G.tfx = function (g, pid) {
    if (pid < 0) return NOFX;
    const p = g.players[pid]; if (!p) return NOFX;
    // an Other-Verse faction's landmark works while it holds its own capital at level 3 or more
    const lm = G.landmarkOn(g, pid), n = Object.keys(p.techs).length * 2 + (lm ? 1 : 0);
    if (p._fx && p._fxN === n) return p._fx;
    const fx = {};
    // numbers add up; grants collect; per-group tables merge
    const merge = (into, from) => { for (const e in from) { const v = from[e]; if (typeof v === 'number') into[e] = (into[e] || 0) + v; else if (Array.isArray(v)) into[e] = (into[e] || []).concat(v); else merge(into[e] = into[e] || {}, v); } };
    for (const k in p.techs) { const T = SL.TECHS[k]; if (T && T.fx) merge(fx, T.fx); }
    if (lm) merge(fx, lm.fx);
    Object.defineProperty(p, '_fx', { value: fx, writable: true, configurable: true, enumerable: false });
    Object.defineProperty(p, '_fxN', { value: n, writable: true, configurable: true, enumerable: false });
    return fx;
  };
  // the landmark of an Other-Verse faction (SL.VERSE_CITY), when it is working for this player, else null
  G.landmarkOn = function (g, pid) {
    const p = pid >= 0 && g.players[pid], L = p && SL.VERSE_CITY && SL.VERSE_CITY[p.faction];
    if (!L) return null;
    for (const c of g.cities) if (c.capital && c.owner === pid && c.founder === pid && c.level >= 3) return L;
    return null;
  };
  G.mounted = def => !!(def.look && (def.look.mount || def.look.body === 'beast'));
  // does a unit belong to an effect group (see the exclusive techs in trees.js)?
  G.inGroup = function (def, u, grp) {
    switch (grp) {
      case 'all': return true;
      case 'melee': return def.rng === 1 && !(u && u.boat);
      case 'ranged': return def.rng >= 2 && !(u && u.boat);
      case 'mounted': return G.mounted(def);
      case 'naval': return !!(u && u.boat);
      case 'flyer': return def.ab.includes('fly');
      case 'machine': return !!(def.look && (def.look.body === 'machine' || def.look.body === 'construct'));
      case 'sig': return !!def.unique;
    }
    return (def.baseType || def.id) === grp;
  };
  G.isLand = t => t && (t.t === 'field' || t.t === 'forest' || t.t === 'mountain');
  G.isWater = t => t && (t.t === 'water' || t.t === 'ocean');
  G.enemy = (g, a, b) => a !== b && g.players[a].team !== g.players[b].team;
  G.msg = (g, text, pid) => { text = U.tidy(text); g.log.push({ turn: g.turn, text, pid, i: g.logN = (g.logN || 0) + 1 }); if (g.log.length > 200) g.log.shift(); };
  G.event = (g, e) => g.events.push(e);

  G.makeCity = function (g, x, y, owner, capital) {
    const t = G.T(g, x, y);
    const c = { id: g.nextId++, x, y, owner, founder: owner, capital: !!capital, name: G.cityName(g, owner), level: 1, pop: 0, border: 1,
      walls: false, workshop: 0, watch: false, park: 0, citadel: false, granary: 0, pending: [], upgrades: {} };
    t.city = c.id; t.village = false; t.ruin = false; t.res = null; t.imp = null; t.t = 'field'; t.road = false;
    g.cities.push(c);
    G.claim(g, c);
    if (owner >= 0) G.reveal(g, owner, x, y, 2);
    return c;
  };
  G.cityName = function (g, owner) {
    const f = owner >= 0 ? G.F(g, owner) : null;
    const r = () => G.rand(g);
    // an Other-Verse faction names its towns after the places of its story (its Variant's, when it plays as one)
    if (f && f.cities) {
      const sk = SL.getSkin(f.id, g.players[owner].skin), list = (sk && sk.vrow && sk.vrow.cities) ? sk.vrow.cities.concat(f.cities) : f.cities;
      const free = list.find(n => !g.cities.some(c => c.name === n));
      if (free) return free;
      for (const pre of ['New ', 'Fort ', 'Outer ', 'Lower ']) { const n2 = list.map(n => pre + n).find(n => !g.cities.some(c => c.name === n)); if (n2) return n2; }
    }
    const syl = f ? SL.NAME_SYL[f.cat] : SL.NAME_SYL.tribe;
    const seedS = f ? f.name.slice(0, 2) : '';
    for (let k = 0; k < 20; k++) {
      let n = (r() < 0.35 ? seedS : '') + U.pick(r, syl[0]) + U.pick(r, syl[1]) + (r() < 0.5 ? U.pick(r, syl[2]) : '');
      n = n.charAt(0).toUpperCase() + n.slice(1).toLowerCase();
      if (!g.cities.some(c => c.name === n)) return n;
    }
    return 'City ' + g.nextId;
  };
  G.claim = function (g, c) {
    for (const [x, y] of U.area(c.x, c.y, c.border, g.map.w, g.map.h)) {
      const t = G.T(g, x, y);
      if (t.terr === -1 || (x === c.x && y === c.y)) t.terr = c.id;
    }
  };
  G.terrOwner = (g, t) => { if (t.terr < 0) return -1; const c = G.city(g, t.terr); return c ? c.owner : -1; };

  G.spawn = function (g, type, owner, x, y, home) {
    const def = SL.UNITS[type];
    const u = { id: g.nextId++, type, owner, x, y, hp: 0, moved: true, attacked: true, xp: 0, kills: 0, promos: [], boat: null,
      home: home ?? null, frozen: 0, poison: 0, idle: false };
    // a unit spawned on water (editor/thrall) gets a skiff unless it can be there
    g.units.push(u);
    if (G.isWater(G.T(g, x, y)) && !G.canBeInWater(g, u)) u.boat = 'skiff';
    u.hp = G.stats(g, u).maxHp;
    if (owner >= 0) G.reveal(g, owner, x, y, G.stats(g, u).vision);
    return u;
  };
  G.freeNear = function (g, x, y, filter) {
    for (let r = 1; r <= 2; r++) for (const [a, b] of U.area(x, y, r, g.map.w, g.map.h)) {
      if (G.unitAt(g, a, b)) continue;
      const t = G.T(g, a, b);
      if (!G.isLand(t) && !(filter && filter(t))) continue;
      return [a, b];
    }
    return null;
  };

  // ---------- vision ----------
  G.reveal = function (g, pid, x, y, r) {
    if (pid < 0) return;
    const ex = g.players[pid].explored;
    for (const [a, b] of U.area(x, y, r, g.map.w, g.map.h)) ex[b * g.map.w + a] = 1;
  };
  G.explored = (g, pid, x, y) => { if (pid < 0) return true; const p = g.players[pid]; return !!(p && p.explored[y * g.map.w + x]); };
  G.hiddenExplored = function (g, viewer, u) {
    if (viewer == null || viewer < 0 || u.owner === viewer || !G.enemy(g, viewer, u.owner)) return false;
    if (!G.explored(g, viewer, u.x, u.y)) return true;
    if (!G.stats(g, u).ab.has('stealth')) return false;
    if (g.units.some(o => o.owner === viewer && U.dist(o.x, o.y, u.x, u.y) <= 1)) return false;
    if (g.cities.some(c => c.owner === viewer && U.dist(c.x, c.y, u.x, u.y) <= 1)) return false;
    return true;
  };

  // what a unit is called: its owner's skin renames it
  G.uName = function (g, type, pid) {
    if (pid == null || !SL.skinUnitName) return SL.UNITS[type].name;
    if (pid < 0) return SL.wildUnitName ? SL.wildUnitName(type, g.wildSkin) : SL.UNITS[type].name;
    const p = g.players[pid]; return p ? SL.skinUnitName(type, p.faction, p.skin || 0) : SL.UNITS[type].name;
  };
  // a unit's boat: its faction's own (an Other-Verse fleet) or the plain one
  G.boatDef = (g, u) => { const p = u.owner >= 0 && g.players[u.owner]; return SL.boatFor ? SL.boatFor(p && p.faction, u.boat) : SL.BOATS[u.boat]; };
  // ---------- stats ----------
  G.stats = function (g, u) {
    const def = SL.UNITS[u.type];
    const tr = u.owner >= 0 ? G.trait(g, u.owner) : null;
    const s = { name: G.uName(g, u.type, u.owner), maxHp: def.hp, atk: def.atk, def: def.def, mv: def.mv, rng: def.rng, ab: new Set(def.ab), vision: 1, boat: null, def0: def };
    if (tr === 'ironhide') s.maxHp += 2;
    for (const p of u.promos) {
      if (p === 'veteran') s.maxHp += 5;
      else if (p === 'brutal') s.atk += 0.5;
      else if (p === 'bulwark') s.def += 0.5;
      else if (p === 'swift') s.mv += 1;
      else if (p === 'keen') { s.vision += 1; s.ab.add('dash'); s.ab.add('pierce'); }
      else if (p === 'medic') { s.ab.add('heal'); s.ab.add('regen'); }
    }
    const body = def.look && def.look.body;
    const fx = G.tfx(g, u.owner), mounted = G.mounted(def);
    if (fx.hp) s.maxHp += fx.hp;
    if (fx.cls) for (const grp in fx.cls) if (G.inGroup(def, u, grp)) { const b = fx.cls[grp]; if (b.atk) s.atk += b.atk; if (b.def) s.def += b.def; if (b.hp) s.maxHp += b.hp; if (b.mv) s.mv += b.mv; if (b.rng && def.rng >= 2) s.rng += b.rng; }
    if (fx.grant) for (const [grp, ab] of fx.grant) if (G.inGroup(def, u, grp)) s.ab.add(ab);
    if (fx.atk) s.atk += fx.atk;
    if (fx.vision) s.vision += fx.vision;
    if (mounted) { if (fx.mountAtk) s.atk += fx.mountAtk; if (fx.mountMv) s.mv += fx.mountMv; }
    if (def.rng === 1 && !u.boat && !s.ab.has('fly')) { if (fx.meleeHp) s.maxHp += fx.meleeHp; if (fx.meleeDef) s.def += fx.meleeDef; }
    if (def.rng >= 2 && fx.rangedAtk) s.atk += fx.rangedAtk;
    if (tr === 'swiftriders' && def.look && def.look.mount) s.mv += 1;
    if (tr === 'tinkerers' && (body === 'machine' || body === 'construct')) s.mv += 1;
    if (tr === 'marksmen' && s.rng >= 2) s.atk += 0.5;
    if (u.boat) {
      const B = G.boatDef(g, u);
      s.name = B.name; s.boat = u.boat; s.atk = B.atk; s.def = B.def; s.mv = B.mv; s.rng = B.rng; s.maxHp += B.hpBonus;
      const keep = ['persist', 'scout', 'lifesteal', 'poison', 'freeze', 'pierce', 'regen', 'heal'];
      s.ab = new Set([...B.ab, ...[...s.ab].filter(a => keep.includes(a))]);
      if (u.promos.includes('brutal')) s.atk += 0.5;
      if (u.promos.includes('bulwark')) s.def += 0.5;
      if (tr === 'tidecaller') { s.mv += 1; s.def += 1; }
      if (u.owner >= 0 && G.wonderBonus(g, u.owner, 'tides')) { s.mv += 1; s.def += 0.5; }
      if (fx.boatMv) s.mv += fx.boatMv;
      if (fx.boatAtk) s.atk += fx.boatAtk;
      if (fx.boatDef) s.def += fx.boatDef;
      if (fx.boatHp) s.maxHp += fx.boatHp;
      if (G.inStorm(g, u.x, u.y)) s.mv = Math.max(1, s.mv - 1);
    } else if (s.ab.has('tidal') && G.isWater(G.T(g, u.x, u.y))) { s.atk += 1; s.mv += 1; }
    if (u.bonusMv) s.mv += u.bonusMv;
    if (s.ab.has('scout')) s.vision += 1;
    if (s.ab.has('farsight')) s.vision += 2;
    if (u.owner >= 0 && G.has(g, u.owner, 'cartography')) s.vision += 1;
    if (tr === 'explorers') s.vision += 1;
    if (u.owner >= 0 && G.wonderBonus(g, u.owner, 'vigil')) s.vision += 1;
    if (tr === 'skyborn' && s.ab.has('fly')) { s.vision += 1; s.maxHp += 2; }
    if (G.T(g, u.x, u.y) && G.T(g, u.x, u.y).t === 'mountain') s.vision += 1;
    if (fx.waterVision && G.T(g, u.x, u.y) && G.isWater(G.T(g, u.x, u.y))) s.vision += fx.waterVision;
    return s;
  };
  G.unitCost = function (g, pid, type) {
    const def = SL.UNITS[type], tr = G.trait(g, pid);
    let c = def.cost;
    if (def.champion) return c;
    const body = def.look && def.look.body;
    if (tr === 'zealots' && (def.ab.includes('convert') || def.baseType === 'mystic' || type === 'mystic')) c -= 3;
    if (tr === 'skyborn' && def.ab.includes('fly')) c -= 2;
    if (tr === 'tinkerers' && (body === 'machine' || body === 'construct')) c -= 3;
    if (tr === 'swiftriders' && def.look && def.look.mount) c -= 1;
    if (G.tfx(g, pid).flyDisc && def.ab.includes('fly')) c -= G.tfx(g, pid).flyDisc;
    { const ch = G.tfx(g, pid).cheap; if (ch) for (const grp in ch) if (G.inGroup(def, null, grp)) c -= ch[grp]; }
    return Math.max(1, c);
  };
  G.canBeInWater = function (g, u, t) {
    const s = G.stats(g, u);
    if (s.ab.has('fly') || u.boat) return true;
    if (SL.UNITS[u.type].water) return true; // sea monsters swim the deep too (even one a mystic has converted)
    if (t && t.t === 'ocean') return false;
    return s.ab.has('swim') || G.trait(g, u.owner) === 'amphibious';
  };
  G.canClimb = (g, pid) => G.has(g, pid, 'climbing') || G.trait(g, pid) === 'mountaineer';

  // ---------- movement ----------
  G.canMove = u => !u.frozen && !(u.pinned > 0 && u.pinned < 2) && !u.moved && (!u.attacked || u._escape);
  G.moveTargets = function (g, u) {
    const out = new Map();
    if (u.frozen) return out;
    if (u.moved && !u.bonusMv) return out;
    if (u.attacked && !G.stats(g, u).ab.has('escape') && !u.bonusMv) return out;
    const s = G.stats(g, u), tr = G.trait(g, u.owner);
    const fly = s.ab.has('fly'), sneak = s.ab.has('sneak') || fly, creep = s.ab.has('creep');
    const w = g.map.w, h = g.map.h;
    const enemyNear = new Uint8Array(w * h);
    for (const o of g.units) if (G.enemy(g, o.owner, u.owner) && !G.hidden(g, u.owner, o)) for (const [a, b] of U.area(o.x, o.y, 1, w, h)) enemyNear[b * w + a] = 1;
    const best = new Float32Array(w * h).fill(-1);
    const start = u.y * w + u.x;
    // at peace or in a truce, entering another faction's land without an open-borders treaty is trespassing:
    // allowed, but marked so the player is warned (and the owner may take it as an act of war)
    const closed = u.owner >= 0 && G.closedTo ? g.players.map(q => q.id !== u.owner && G.closedTo(g, u.owner, q.id)) : null;
    best[start] = s.mv;
    const q = [[u.x, u.y, s.mv, null]];
    const prev = {};
    while (q.length) {
      q.sort((a, b) => b[2] - a[2]);
      const [x, y, rem] = q.shift();
      if (rem < best[y * w + x] - 1e-9) continue;
      const from = G.T(g, x, y);
      for (const [nx, ny] of U.neighbors(x, y, w, h)) {
        const i = ny * w + nx, t = G.T(g, nx, ny);
        if (!G.explored(g, u.owner, nx, ny) && !fly) { /* unexplored: allow but stop */ }
        const occ = G.unitAt(g, nx, ny);
        if (occ) continue;
        let c = 1, stop = false;
        const cityHere = t.city >= 0 ? G.city(g, t.city) : null;
        if (fly) { c = 1; }
        else if (u.boat) {
          if (G.inStorm(g, nx, ny)) stop = true;
          if (G.isLand(t)) { stop = true; if (cityHere && G.enemy(g, cityHere.owner, u.owner)) {/* can land on enemy city */} }
          else if (t.t === 'ocean' && !G.has(g, u.owner, 'sailing')) continue;
        } else {
          if (G.isWater(t)) {
            const ownPort = t.imp === 'port' && G.terrOwner(g, t) === u.owner;
            if (ownPort && G.has(g, u.owner, 'fishing')) stop = true; // embark
            else if (G.canBeInWater(g, u, t)) { c = 1; if (G.inStorm(g, nx, ny)) stop = true; }
            else continue;
          } else if (t.t === 'mountain') {
            if (!G.canClimb(g, u.owner)) continue;
            if (!(creep || tr === 'mountaineer')) stop = true;
          } else if (t.t === 'forest') {
            if (!(creep || tr === 'forestwalk' || (t.road))) stop = true;
          }
          if (!creep && !t.road && G.snowy(g, t) && !G.frostHardy(g, u.owner)) stop = true;
          if ((from.road || from.city >= 0) && (t.road || t.city >= 0) && G.isLand(t) && G.has(g, u.owner, 'roads')) { c = 0.5; stop = false; }
        }
        if (t.wall != null && t.wall !== u.owner && G.isLand(t)) stop = true; // a wall halts anyone but its builder
        if (!G.explored(g, u.owner, nx, ny)) stop = true;
        if (SL.UNITS[u.type].water && G.isLand(t)) continue; // sea creatures never leave the water, whoever commands them
        if (rem < c - 1e-9) continue;
        let nrem = rem - c;
        if (stop) nrem = 0;
        if (!sneak && enemyNear[i]) nrem = 0;
        if (nrem > best[i] + 1e-9) {
          best[i] = nrem; prev[i] = y * w + x;
          q.push([nx, ny, nrem]);
          out.set(i, { x: nx, y: ny });
        }
      }
    }
    for (const [i, v] of out) {
      const path = []; let k = i; while (k !== start && k !== undefined) { path.unshift([k % w, Math.floor(k / w)]); k = prev[k]; } v.path = path;
      if (closed) { const t = g.map.tiles[i]; if (G.isLand(t) && t.terr >= 0) { const to = G.terrOwner(g, t); if (to >= 0 && closed[to]) v.trespass = to; } }
    }
    return out;
  };

  G.move = function (g, u, x, y) {
    const tg = G.moveTargets(g, u).get(y * g.map.w + x);
    if (!tg) return null;
    const wasAttacked = u.attacked;
    const path = [[u.x, u.y], ...tg.path];
    const fromOwner = G.terrOwner(g, G.T(g, u.x, u.y));
    for (const [px, py] of tg.path) {
      u.x = px; u.y = py;
      G.reveal(g, u.owner, px, py, G.stats(g, u).vision);
    }
    if (u.moved || (u.attacked && !G.stats(g, u).ab.has('escape'))) u.bonusMv = 0;
    u.moved = true;
    if (wasAttacked) u.attacked = true;
    // embark / disembark
    const t = G.T(g, x, y);
    if (G.isWater(t) && !u.boat && !G.canBeInWater(g, u, t)) u.boat = 'skiff';
    else if (G.isWater(t) && !u.boat && t.imp === 'port' && G.terrOwner(g, t) === u.owner && !G.stats(g, u).ab.has('fly') && !G.stats(g, u).ab.has('swim') && G.trait(g, u.owner) !== 'amphibious') u.boat = 'skiff';
    else if (G.isLand(t) && u.boat) { u.boat = null; u.attacked = true; }
    const s = G.stats(g, u);
    u.hp = Math.min(u.hp, s.maxHp);
    G.reveal(g, u.owner, x, y, s.vision);
    const res = { path, trample: [] };
    // crossing into land without leave (walking about inside it is no fresh offence)
    if (tg.trespass != null && G.trespass && fromOwner !== tg.trespass) { G.trespass(g, u.owner, tg.trespass, x, y); res.trespass = tg.trespass; }
    if (s.ab.has('trample')) {
      for (const o of g.units.slice()) if (G.enemy(g, o.owner, u.owner) && U.dist(o.x, o.y, u.x, u.y) === 1) {
        o.hp -= 2; res.trample.push({ id: o.id, dmg: 2, x: o.x, y: o.y });
        if (o.hp <= 0) G.kill(g, o, u);
      }
    }
    return res;
  };

  // ---------- combat ----------
  G.canAttack = function (g, u) {
    if (u.frozen || u.attacked) return false;
    const s = G.stats(g, u);
    if (s.atk <= 0 && !s.ab.has('convert')) return false;
    if (u.moved && !s.ab.has('dash')) return false;
    return true;
  };
  G.attackTargets = function (g, u) {
    if (!G.canAttack(g, u)) return [];
    const s = G.stats(g, u);
    const conv = s.ab.has('convert');
    return g.units.filter(o => G.enemy(g, o.owner, u.owner) && U.dist(o.x, o.y, u.x, u.y) <= s.rng && !G.hidden(g, u.owner, o) && !(conv && (SL.UNITS[o.type].champion || SL.UNITS[o.type].named)));
  };
  const adjAlly = (g, u, pred) => g.units.some(o => o !== u && o.owner === u.owner && U.dist(o.x, o.y, u.x, u.y) === 1 && (!pred || pred(o)));
  G.defBonus = function (g, d, ds) {
    const t = G.T(g, d.x, d.y), tr = G.trait(g, d.owner);
    let b = 1;
    const c = t.city >= 0 ? G.city(g, t.city) : null;
    if (c && c.owner === d.owner) {
      if (c.walls && ds.ab.has('fortify')) b = Math.max(b, (tr === 'fortress' ? 3.5 : 3) + (G.tfx(g, d.owner).wall || 0));
      else if (ds.ab.has('fortify')) b = Math.max(b, 1.5);
    }
    if (t.wall === d.owner && G.isLand(t)) b = Math.max(b, 2 + (G.tfx(g, d.owner).wall || 0));
    if (t.t === 'forest' && (G.has(g, d.owner, 'archery') || tr === 'forestwalk')) b = Math.max(b, 1.5);
    if (t.t === 'mountain' && G.canClimb(g, d.owner)) b = Math.max(b, 1.5);
    if (G.isWater(t) && G.has(g, d.owner, 'aquaculture')) b = Math.max(b, 1.5);
    return b;
  };
  G.forces = function (g, a, d) {
    const as = G.stats(g, a), ds = G.stats(g, d);
    let atk = as.atk;
    const atr = G.trait(g, a.owner), dtr = G.trait(g, d.owner);
    if (adjAlly(g, a, o => G.stats(g, o).ab.has('rally'))) atk += 0.5;
    if (g.units.some(o => o !== a && o.owner === a.owner && U.dist(o.x, o.y, a.x, a.y) <= 2 && G.stats(g, o).ab.has('command'))) atk += 0.5;
    if (as.ab.has('swarm')) atk += 0.5 * Math.min(3, g.units.filter(o => o !== a && o.owner === a.owner && U.dist(o.x, o.y, d.x, d.y) === 1).length);
    if (as.ab.has('ambush') && G.T(g, a.x, a.y).t === 'forest') atk += 1;
    if (a.shaken > 0 && a.shaken < 2) atk *= 0.7;
    if ((as.ab.has('berserk') && a.hp < as.maxHp / 2) || (atr === 'berserkers' && a.hp < as.maxHp * 0.7)) atk *= 1.5;
    if (as.ab.has('charge') && a.moved) atk += 1;
    const at = G.T(g, a.x, a.y);
    if (atr === 'ambush' && (at.t === 'forest' || at.t === 'mountain')) atk += 1;
    const dtl = G.T(g, d.x, d.y);
    if (atr === 'phalanx' && adjAlly(g, a)) atk += 0.25;
    let def = ds.def;
    if (dtr === 'ambush' && (dtl.t === 'forest' || dtl.t === 'mountain')) def += 0.5;
    if (adjAlly(g, d, o => G.stats(g, o).ab.has('guard'))) def += 0.5;
    if (dtl.city >= 0) { const dc = G.city(g, dtl.city); if (dc && dc.owner === d.owner && dc.spec === 'fortress') def += 1; }
    if (ds.ab.has('duelist') && !adjAlly(g, d)) def += 1;
    if (dtr === 'phalanx' && adjAlly(g, d)) def += 0.5;
    if (d.owner >= 0 && G.terrOwner(g, dtl) === d.owner && G.wonderBonus(g, d.owner, 'bulwark')) def += 0.5;
    if (a.owner >= 0 && G.terrOwner(g, at) !== a.owner && G.wonderBonus(g, a.owner, 'fury')) atk += 0.5;
    { const dfx = G.tfx(g, d.owner);
      if (dfx.mtnDef && dtl.t === 'mountain') def += dfx.mtnDef;
      if (dfx.forestDef && dtl.t === 'forest') def += dfx.forestDef;
      if (dfx.waterDef && G.isWater(dtl)) def += dfx.waterDef;
      if (dfx.cityDef && dtl.city >= 0 && G.city(g, dtl.city).owner === d.owner) def += dfx.cityDef; }
    if (ds.ab.has('brace') && G.mounted(SL.UNITS[a.type]) && !a.boat) def *= 1.5;
    if (d.poison > 0) def *= 0.7;
    const bonus = as.ab.has('pierce') ? 1 : G.defBonus(g, d, ds);
    const af = atk * a.hp / as.maxHp, df = def * bonus * d.hp / ds.maxHp;
    const tot = af + df || 1;
    let dmg = Math.round(af / tot * atk * 4.5);
    const dt = G.T(g, d.x, d.y);
    if (as.ab.has('siege') && (dt.city >= 0 || dt.wall != null)) dmg *= 2;
    if (as.ab.has('skyshot') && ds.ab.has('fly')) dmg *= 2;
    if (ds.ab.has('unyielding')) dmg = Math.min(dmg, 5);
    const canRet = !ds.ab.has('stiff') && !(as.ab.has('pounce') && a.moved) && U.dist(a.x, a.y, d.x, d.y) <= ds.rng && !d.frozen && ds.def > 0;
    let ret = canRet ? Math.round(df / tot * def * 4.5) : 0;
    if (as.ab.has('unyielding')) ret = Math.min(ret, 5);
    return { dmg, ret, as, ds };
  };
  G.preview = function (g, a, d) {
    const as = G.stats(g, a);
    if (as.ab.has('convert')) return { convert: true, dmg: 0, ret: 0 };
    const f = G.forces(g, a, d);
    return { dmg: f.dmg, ret: d.hp - f.dmg > 0 ? f.ret : 0, kills: f.dmg >= d.hp, dies: d.hp - f.dmg > 0 && f.ret >= a.hp };
  };
  G.attack = function (g, a, d) {
    if (!G.attackTargets(g, a).includes(d)) return null;
    const as = G.stats(g, a);
    const res = { attacker: a.id, target: d.id, ax: a.x, ay: a.y, dx: d.x, dy: d.y, dmg: 0, ret: 0, splash: [], killed: false, died: false,
      aSnap: { type: a.type, owner: a.owner, boat: a.boat, x: a.x, y: a.y }, dSnap: { type: d.type, owner: d.owner, boat: d.boat, x: d.x, y: d.y } };
    a.attacked = true;
    if (as.ab.has('convert')) {
      res.converted = true; g.players[a.owner].stats.converts = (g.players[a.owner].stats.converts || 0) + 1;
      d.owner = a.owner; d.home = null; d.moved = d.attacked = true;
      if (G.trait(g, a.owner) === 'zealots') d.hp = G.stats(g, d).maxHp;
      else d.hp = Math.min(d.hp, G.stats(g, d).maxHp); // the old owner's hp boosts stay behind
      G.msg(g, `${as.name} converted an enemy ${G.stats(g, d).name}!`, a.owner);
      return res;
    }
    const f = G.forces(g, a, d);
    res.dmg = f.dmg; res.arng = as.rng; res.drng = f.ds ? f.ds.rng : 1;
    d.hp -= f.dmg;
    const dHero = SL.UNITS[d.type].champion;
    if (as.ab.has('poison')) d.poison = 2;
    if (as.ab.has('freeze') && !dHero) d.frozen = 1;
    if (d.hp > 0) {
      if (as.ab.has('burn')) d.burn = 2;
      if (as.ab.has('pin') && !dHero) d.pinned = 2;
      if (as.ab.has('terror')) d.shaken = 2;
    }
    if (as.ab.has('drain') && d.owner >= 0) { const vp = g.players[d.owner]; if (vp.stars > 0) { vp.stars--; if (a.owner >= 0) g.players[a.owner].stars++; res.drained = 1; } }
    const ltr = G.trait(g, a.owner);
    const steal = (as.ab.has('lifesteal') ? 0.5 : 0) + (ltr === 'vampiric' ? 0.5 : 0);
    if (steal) a.hp = Math.min(as.maxHp, a.hp + Math.round(f.dmg * steal));
    if (as.ab.has('splash')) {
      for (const o of g.units.slice()) if (o !== d && G.enemy(g, o.owner, a.owner) && U.dist(o.x, o.y, d.x, d.y) === 1) {
        const sd = Math.max(1, Math.round(f.dmg / 2)); o.hp -= sd; res.splash.push({ id: o.id, x: o.x, y: o.y, dmg: sd });
        if (o.hp <= 0) G.kill(g, o, a);
      }
    }
    { // siege engines and sappers knock down the wall the target stands on
      const wt = G.T(g, d.x, d.y), cls = SL.UNITS[a.type].baseType || a.type;
      if (wt.wall != null && wt.wall !== a.owner && (as.ab.has('siege') || cls === 'catapult' || cls === 'ballista')) { delete wt.wall; res.breached = true; }
    }
    if (d.hp <= 0) {
      res.killed = true;
      const dx = d.x, dy = d.y;
      G.kill(g, d, a);
      // melee advance
      const t = G.T(g, dx, dy);
      if (as.rng === 1 && !G.unitAt(g, dx, dy) && !as.ab.has('stiff')) {
        const ok = (a.boat ? G.isWater(t) : (G.isLand(t) ? !SL.UNITS[a.type].water : G.canBeInWater(g, a, t))); // sea beasts stay in the water
        if (ok && (t.t !== 'mountain' || G.canClimb(g, a.owner))) { a.x = dx; a.y = dy; G.reveal(g, a.owner, dx, dy, G.stats(g, a).vision); res.advanced = true; }
      }
      if (as.ab.has('persist')) a.attacked = false;
    } else if (f.ret > 0 && U.dist(a.x, a.y, d.x, d.y) <= f.ds.rng) {
      res.ret = f.ret;
      a.hp -= f.ret;
      const ds = f.ds;
      if (ds.ab.has('poison')) a.poison = 2;
      if (a.hp <= 0) { res.died = true; G.kill(g, a, d); }
    }
    // after the exchange: knock the target back (shove) or drag it in (hook) along the line between them
    const push = d.hp > 0 && g.units.includes(d) ? (as.ab.has('shove') ? 1 : as.ab.has('hook') && U.dist(a.x, a.y, d.x, d.y) > 1 ? -1 : 0) : 0;
    if (push) {
      const sx = Math.sign(d.x - a.x) * push, sy = Math.sign(d.y - a.y) * push, nx = d.x + sx, ny = d.y + sy, nt = G.T(g, nx, ny);
      const fits = nt && !G.unitAt(g, nx, ny) && !(nx === a.x && ny === a.y) &&
        (d.boat ? G.isWater(nt) : (G.isLand(nt) ? (!SL.UNITS[d.type].sea && (nt.t !== 'mountain' || d.owner < 0 || G.canClimb(g, d.owner))) : G.canBeInWater(g, d, nt))); // sea beasts are never dragged ashore
      if (fits) { res.pushed = { id: d.id, fx: d.x, fy: d.y, x: nx, y: ny, hook: push < 0 }; d.x = nx; d.y = ny; }
    }
    return res;
  };
  G.kill = function (g, victim, killer) {
    const i = g.units.indexOf(victim);
    if (i < 0) return;
    const vdef = SL.UNITS[victim.type], vs = G.stats(g, victim);
    if (vdef.champion && killer && killer.owner >= 0 && victim.owner >= 0 && G.remember && !(vs.ab.has('rebirth') && !victim.reborn)) G.remember(g, victim.owner, killer.owner, 'slew', vdef.name, -4);
    // a unit with Rebirth that falls in battle rises again in one of its cities, once
    if (vs.ab.has('rebirth') && !victim.reborn && !vdef.named && victim.hp <= 0 && victim.owner >= 0) {
      const home = g.cities.filter(c => c.owner === victim.owner).sort((a, b) => (b.capital - a.capital) || (b.level - a.level))
        .map(c => G.unitAt(g, c.x, c.y) ? G.freeNear(g, c.x, c.y) : [c.x, c.y]).find(Boolean);
      if (home) {
        G.event(g, { type: 'death', x: victim.x, y: victim.y, owner: victim.owner, utype: victim.type, reborn: true });
        victim.reborn = true; victim.x = home[0]; victim.y = home[1]; victim.hp = vs.maxHp; victim.moved = victim.attacked = true;
        victim.poison = victim.burn = victim.frozen = victim.pinned = victim.shaken = 0; victim.boat = null;
        G.msg(g, `${G.uName(g, victim.type, victim.owner)} rises again!`, victim.owner);
        G.event(g, { type: 'rebirth', id: victim.id, x: home[0], y: home[1], owner: victim.owner, utype: victim.type });
        return;
      }
    }
    g.units.splice(i, 1);
    if (victim.owner >= 0) g.players[victim.owner].losses++;
    if (vdef.champion && victim.owner >= 0) { g.players[victim.owner].champFell = g.turn; G.msg(g, `${vdef.name}, leader of the ${g.players[victim.owner].name}, has fallen!`, victim.owner); }
    // a named champion falls for good: it is never called again
    if (vdef.named && victim.owner >= 0) { const p = g.players[victim.owner], hid = G.heroBase(victim.type); p.heroDead = (p.heroDead || []).concat(hid); G.msg(g, `${G.uName(g, victim.type, victim.owner)}, champion of the ${p.name}, has fallen and will never return.`, victim.owner); }
    G.event(g, { type: 'death', x: victim.x, y: victim.y, owner: victim.owner, utype: victim.type });
    // a martyr takes its neighbours with it
    if (vs.ab.has('martyr')) {
      const hits = [];
      for (const o of g.units.slice()) if (o.owner !== victim.owner && (victim.owner < 0 || o.owner < 0 || G.enemy(g, o.owner, victim.owner)) && U.dist(o.x, o.y, victim.x, victim.y) === 1) { o.hp -= 3; hits.push({ x: o.x, y: o.y, dmg: 3 }); }
      if (hits.length) G.event(g, { type: 'blast', x: victim.x, y: victim.y, hits });
      for (const o of g.units.slice()) if (o.hp <= 0) G.kill(g, o, null);
    }
    if (!killer || !g.units.includes(killer)) return;
    if (killer.owner < 0) { killer.xp++; return; }
    const kp = g.players[killer.owner];
    if (victim.owner < 0) { kp.stars += SL.UNITS[victim.type].bounty || 2; kp.monsters = (kp.monsters || 0) + 1; }
    kp.kills++;
    killer.kills++; killer.xp++;
    const ks = G.stats(g, killer), tr = G.trait(g, killer.owner);
    { // tallies for champion oaths
      const st = kp.stats, kd = SL.UNITS[killer.type], kcls = kd.baseType || killer.type;
      if (killer.boat || victim.boat || (kd.look && kd.look.body === 'ship')) st.navalKills = (st.navalKills || 0) + 1;
      if (!killer.boat && ((kd.look && kd.look.mount) || ['rider', 'knight', 'beast'].includes(kcls))) st.mountedKills = (st.mountedKills || 0) + 1;
      if (ks.rng >= 2) st.rangedKills = (st.rangedKills || 0) + 1;
    }
    if (ks.ab.has('zealous')) killer.hp = Math.min(ks.maxHp, killer.hp + 4);
    if (tr === 'bloodlust') { killer.hp = Math.min(ks.maxHp, killer.hp + 5); killer.bonusMv = 1; }
    if (tr === 'berserkers') killer.hp = Math.min(ks.maxHp, killer.hp + 3);
    if (tr === 'plunder') kp.stars += 2;
    if (G.tfx(g, killer.owner).killStar) kp.stars += G.tfx(g, killer.owner).killStar;
    if (tr === 'raise' && !kp._raised && !G.unitAt(g, victim.x, victim.y) && G.isLand(G.T(g, victim.x, victim.y))) {
      kp._raised = true;
      G.spawn(g, 'thrall', killer.owner, victim.x, victim.y, null); kp.stats.converts = (kp.stats.converts || 0) + 1;
    }
    if (ks.ab.has('plunder')) kp.stars += 3;
    if (ks.ab.has('raise') && killer._raisedT !== g.turn && !G.unitAt(g, victim.x, victim.y) && G.isLand(G.T(g, victim.x, victim.y))) {
      killer._raisedT = g.turn;
      G.spawn(g, 'thrall', killer.owner, victim.x, victim.y, null); kp.stats.converts = (kp.stats.converts || 0) + 1;
    }
    if (ks.ab.has('inspire')) for (const o of g.units) if (o !== killer && o.owner === killer.owner && U.dist(o.x, o.y, killer.x, killer.y) === 1) o.hp = Math.min(G.stats(g, o).maxHp, o.hp + 3);
  };
  G.canPromote = u => u.promos.length < 3 && u.xp >= SL.PROMO_XP[u.promos.length];
  G.promoOptions = u => Object.keys(SL.PROMOTIONS).filter(p => !u.promos.includes(p));
  G.promote = function (g, u, p) {
    if (!G.canPromote(u) || u.promos.includes(p)) return false;
    u.promos.push(p);
    if (p === 'veteran') u.hp = G.stats(g, u).maxHp;
    return true;
  };

  // ---------- cities ----------
  G.cityNeed = (g, c) => c.level + 1 - (c.level >= 3 && c.owner >= 0 && G.trait(g, c.owner) === 'fertile' ? 1 : 0);
  G.addPop = function (g, c, n) {
    if (!c) return;
    c.pop += n;
    while (c.pop >= G.cityNeed(g, c)) {
      c.pop -= G.cityNeed(g, c);
      c.level++;
      c.pending.push(Math.min(5, c.level));
      if (c.level === 3 && !c.spec && !c.pending.includes('S')) c.pending.push('S'); // and it may specialise
      if (c.level === 3 && c.capital && c.owner >= 0 && c.owner === c.founder) { const L = SL.VERSE_CITY && SL.VERSE_CITY[g.players[c.owner].faction]; if (L) G.msg(g, `${L.name} rises over ${c.name}: ${L.d}`, c.owner); }
      if (c.granary) { c.granary = 0; c.pop += 1; }
      G.event(g, { type: 'levelup', city: c.id, owner: c.owner, level: c.level });
    }
    while (c.pop < 0 && c.level > 1) { c.level--; c.pop += G.cityNeed(g, c); }
    if (c.pop < 0) c.pop = 0;
  };
  G.unitCap = (g, c) => c.level + 1 + (G.trait(g, c.owner) === 'horde' ? 1 : 0);
  G.supported = (g, c) => g.units.filter(u => u.home === c.id && u.owner === c.owner).length;
  G.cityIncome = function (g, c, noRoute) {
    let s = c.level + c.workshop * (G.trait(g, c.owner) === 'tinkerers' ? 2 : 1) + (c.watch ? 1 : 0) + c.park + (c.citadel ? 2 : 0);
    const cap = c.capital && c.owner === c.founder;
    if (cap) s += 1;
    const tr = G.trait(g, c.owner);
    if (cap && tr === 'traders' && c.level >= 2) s += 1;
    let gems = 0;
    // economy traits pay out in a player's first four cities only, so they don't snowball on big maps
    const early = (tr === 'gemrich' || tr === 'sanctified') && g.cities.filter(o => o.owner === c.owner && o.id < c.id).length < 4;
    if (early) for (const t of g.map.tiles) {
      if (t.terr !== c.id || !t.imp) continue;
      if (t.imp === 'mine' && tr === 'gemrich' && gems < 1) { s += 1; gems++; }
      if (t.imp === 'shrine' && tr === 'sanctified') s += 1;
    }
    for (let i = 0; i < g.map.tiles.length; i++) {
      const t = g.map.tiles[i];
      if (t.terr !== c.id || (t.imp !== 'market' && t.imp !== 'customs')) continue;
      const x = i % g.map.w, y = Math.floor(i / g.map.w);
      let n = 0;
      for (const [a, b] of U.neighbors(x, y, g.map.w, g.map.h)) {
        const o = G.T(g, a, b);
        if (t.imp === 'market' && o.imp && o.imp !== 'market' && o.imp !== 'customs' && o.imp !== 'shrine') n++;
        if (t.imp === 'customs' && o.imp === 'port') n++;
      }
      s += Math.min(t.imp === 'market' ? 4 : 3, n);
    }
    if (c.spec === 'market' || c.spec === 'temple' || c.spec === 'fortress') s += 1;
    else if (c.spec === 'harbour') { let ports = 0; for (const t of g.map.tiles) if (t.terr === c.id && t.imp === 'port') ports++; s += 1 + Math.min(2, ports); }
    if (!noRoute && c.owner >= 0) s += G.routeStars(g, c);
    return s;
  };
  // ---- trade routes: a city joined to its capital by road, or by sea between two ports, does extra trade ----
  G.tradeHub = (g, pid) => g.cities.filter(c => c.owner === pid).sort((a, b) => ((b.capital && b.founder === pid) - (a.capital && a.founder === pid)) || (b.capital - a.capital) || a.id - b.id)[0] || null;
  G.tradeLinks = function (g, pid) {
    const out = new Map(), hub = G.tradeHub(g, pid);
    if (!hub) return out;
    const w = g.map.w, h = g.map.h, n = w * h, T = g.map.tiles;
    const mine = c => c && c.owner === pid;
    // overland: along roads and through our own cities
    const seen = new Uint8Array(n), q = [hub.y * w + hub.x]; seen[q[0]] = 1;
    for (let qi = 0; qi < q.length; qi++) {
      const i = q[qi];
      for (const [a, b] of U.neighbors(i % w, (i / w) | 0, w, h)) {
        const j = b * w + a, t = T[j];
        if (seen[j] || !G.isLand(t)) continue;
        const c = t.city >= 0 ? G.city(g, t.city) : null;
        if (!t.road && !mine(c)) continue;
        seen[j] = 1; q.push(j);
        if (mine(c) && c !== hub) out.set(c.id, 'road');
      }
    }
    // by sea: from the hub's ports across the water to other cities' ports, once the faction knows Sailing
    const sail = G.has(g, pid, 'sailing'), ports = [];
    if (sail) for (let i = 0; i < n; i++) if (T[i].imp === 'port' && T[i].terr === hub.id) ports.push(i);
    if (ports.length) {
      const sw = new Uint8Array(n); for (const i of ports) sw[i] = 1;
      const q2 = ports.slice();
      for (let qi = 0; qi < q2.length; qi++) {
        const i = q2[qi], t0 = T[i];
        if (t0.imp === 'port' && t0.terr >= 0 && t0.terr !== hub.id) { const c = G.city(g, t0.terr); if (mine(c) && !out.has(c.id)) out.set(c.id, 'sea'); }
        for (const [a, b] of U.neighbors(i % w, (i / w) | 0, w, h)) {
          const j = b * w + a, t = T[j];
          if (sw[j] || !G.isWater(t) || (t.t === 'ocean' && !sail)) continue;
          sw[j] = 1; q2.push(j);
        }
      }
    }
    return out;
  };
  // the road tiles that carry a player's overland trade (for drawing the caravans)
  G.routeTiles = function (g, pid) {
    const out = new Set(), hub = G.tradeHub(g, pid);
    if (!hub || ![...G.tradeLinks(g, pid).values()].includes('road')) return out;
    const w = g.map.w, h = g.map.h, seen = new Uint8Array(w * h), q = [hub.y * w + hub.x]; seen[q[0]] = 1;
    for (let qi = 0; qi < q.length; qi++) for (const [a, b] of U.neighbors(q[qi] % w, (q[qi] / w) | 0, w, h)) {
      const j = b * w + a, t = g.map.tiles[j];
      if (seen[j] || !G.isLand(t)) continue;
      const c = t.city >= 0 ? G.city(g, t.city) : null;
      if (!t.road && !(c && c.owner === pid)) continue;
      seen[j] = 1; q.push(j); if (t.road) out.add(j);
    }
    return out;
  };
  G.tradeRoute = (g, c) => c.owner >= 0 ? G.tradeLinks(g, c.owner).get(c.id) || null : null;
  const routeWorth = c => (1 + (c.level >= 4 ? 1 : 0)) * (c.spec === 'market' ? 2 : 1);
  G.routeStars = (g, c) => G.tradeRoute(g, c) ? routeWorth(c) : 0;
  // each open-borders treaty brings a star of trade across the border
  G.borderTrade = (g, pid) => G.bordersOpen ? Math.min(2, g.players.filter(q => q.alive && q.id !== pid && G.bordersOpen(g, pid, q.id)).length) : 0; // at most +2
  G.income = function (g, pid) {
    let s = 0;
    { const links = G.tradeLinks(g, pid); // computed once here rather than once per city
      for (const c of g.cities) if (c.owner === pid) s += G.cityIncome(g, c, true) + (links.has(c.id) ? routeWorth(c) : 0); }
    s += G.borderTrade(g, pid);
    const fx = G.tfx(g, pid);
    if (fx.cityStar || fx.marketStar || fx.shrineStar || fx.lvlStar || fx.portStar) {
      const mine = g.cities.filter(c => c.owner === pid);
      if (fx.cityStar) s += fx.cityStar * Math.min(4, mine.length);
      if (fx.lvlStar) s += fx.lvlStar * mine.filter(c => c.level >= 4).length;
      let markets = 0; const shrineC = new Set(), portC = new Set();
      for (const t of g.map.tiles) {
        if (t.terr < 0 || !t.imp) continue;
        const c = G.city(g, t.terr); if (!c || c.owner !== pid) continue;
        if (t.imp === 'market') markets++;
        else if (t.imp === 'shrine') shrineC.add(c.id);
        else if (t.imp === 'port') portC.add(c.id);
      }
      if (fx.marketStar) s += fx.marketStar * markets;
      if (fx.shrineStar) s += fx.shrineStar * Math.min(4, shrineC.size);
      if (fx.portStar) s += fx.portStar * Math.min(4, portC.size);
    }
    for (const u of g.units) if (u.owner === pid && !u.boat && G.terrOwner(g, G.T(g, u.x, u.y)) === pid && G.stats(g, u).ab.has('tribute')) s += 1;
    if (G.wonderBonus(g, pid, 'bounty')) s += 2;
    if (G.wonderBonus(g, pid, 'renown')) s += 1;
    return s;
  };
  // every unit the city could ever train now or later: tech known, plus whether its building stands here
  G.trainOptions = function (g, c) {
    const pid = c.owner, f = G.F(g, pid), out = [];
    for (const t of SL.rosterFor(f.id)) {
      const d = SL.UNITS[t];
      if (d.tech && !G.has(g, pid, d.tech)) continue;
      const home = SL.homeOf(t);
      out.push({ type: t, cost: G.unitCost(g, pid, t), home, ok: !home || !!c.upgrades[home] });
    }
    if (f.champion) { const why = G.championBlock(g, c); out.push({ type: f.champion.id, cost: G.unitCost(g, pid, f.champion.id), champion: true, ok: !why, why }); }
    return out;
  };
  // what the city can train right now (tech, building and champion rules all met)
  G.trainable = (g, c) => G.trainOptions(g, c).filter(o => o.ok).map(o => ({ type: o.type, cost: o.cost, champion: o.champion }));
  // ---- champions ----
  // ---- champions of the Super Unit reward (Other-Verse): three named heroes in turn, then a generic one ----
  // a unit type back to its champion place in the faction's line (a Variant's copy ends in _V)
  G.heroBase = type => { const d = SL.UNITS[type]; return d && d.vvar && type.endsWith('_V') ? type.slice(0, -2) : type; };
  // the super unit the reward calls next: the first named champion not yet called, else the generic one
  G.nextSuper = function (g, pid) {
    const p = g.players[pid], f = SL.FACTIONS[p.faction], line = f.heroLine;
    if (!line) return f.superUnit.id;
    const used = p.heroUsed || [];
    for (let i = 0; i < 3; i++) if (!used.includes(line[i])) return line[i];
    return line[3];
  };
  // where the faction stands with its champions: [{ id, name, state: 'ready' | 'field' | 'fallen' | 'waiting' }]
  G.heroRoll = function (g, pid) {
    const p = g.players[pid], f = SL.FACTIONS[p.faction], line = f.heroLine; if (!line) return null;
    const used = p.heroUsed || [], dead = p.heroDead || [], next = G.nextSuper(g, pid);
    return line.map((id, i) => ({ id, type: G.vswap ? G.vswap(g, pid, id) : id, named: i < 3, state: i === 3 ? (next === id ? 'ready' : 'waiting') : dead.includes(id) ? 'fallen' : used.includes(id) ? 'field' : next === id ? 'ready' : 'waiting' }));
  };
  G.callSuper = function (g, c, pos) {
    const p = g.players[c.owner], id = G.nextSuper(g, c.owner), d = SL.UNITS[id];
    const u = G.spawn(g, id, c.owner, pos[0], pos[1], null);
    if (d && d.named) {
      p.heroUsed = (p.heroUsed || []).concat(id);
      const left = 3 - p.heroUsed.length;
      G.msg(g, `${G.uName(g, u.type, c.owner)} answers the call at ${c.name}! ` + (left ? left + ' named champion' + (left > 1 ? 's' : '') + ' still to come.' : 'All three named champions have now been called.'), c.owner);
    }
    return u;
  };
  G.championOf = (g, pid) => g.units.find(u => u.owner === pid && SL.UNITS[u.type].champion) || null;
  // why this city cannot call its faction's champion now (null when it can)
  G.championBlock = function (g, c) {
    const p = g.players[c.owner];
    if (G.championOf(g, c.owner)) return 'Your leader is already in the field.';
    if (!G.oathDone(g, c.owner)) { const o = SL.oathIn(g, p.faction); return 'Oath: ' + o.text + ' (' + Math.min(o.goal, G.oathValue(g, c.owner, o.kind)) + '/' + o.goal + ').'; }
    if (c.level < SL.CHAMP_LEVEL) return 'Needs a city of level ' + SL.CHAMP_LEVEL + '.';
    if (p.champFell != null && g.turn < p.champFell + SL.CHAMP_WAIT) return 'Mourning: ready again on turn ' + (p.champFell + SL.CHAMP_WAIT) + '.';
    return null;
  };
  // ---- champion oaths: what the faction has done towards its leader's oath ----
  G.oathValue = function (g, pid, kind) {
    const p = g.players[pid], st = p.stats || {}, mine = g.cities.filter(c => c.owner === pid);
    const ownTiles = () => g.map.tiles.filter(t => t.terr >= 0 && G.terrOwner(g, t) === pid);
    switch (kind) {
      case 'kills': return p.kills || 0;
      case 'wildKills': return p.monsters || 0;
      case 'camps': return p.camps || 0;
      case 'captured': return st.captured || 0;
      case 'navalKills': case 'mountedKills': case 'rangedKills': case 'converts': case 'ruins': return st[kind] || 0;
      case 'cities': return mine.length;
      case 'level': return mine.reduce((m, c) => Math.max(m, c.level), 0);
      case 'pop': return mine.reduce((n, c) => n + c.pop + (c.level - 1) * (c.level + 2) / 2, 0);
      case 'techs': return Object.keys(p.techs).filter(k => p.techs[k] && SL.TECHS[k]).length;
      case 'explore': { let n = 0; for (let i = 0; i < p.explored.length; i++) if (p.explored[i]) n++; return Math.floor(n * 100 / p.explored.length); }
      case 'shrines': return ownTiles().filter(t => t.imp === 'shrine').length;
      case 'farms': return ownTiles().filter(t => t.imp === 'farm').length;
      case 'mines': return ownTiles().filter(t => t.imp === 'mine').length;
      case 'ports': return ownTiles().filter(t => t.imp === 'port').length;
      case 'forests': return ownTiles().filter(t => t.t === 'forest').length;
      case 'roads': return g.map.tiles.filter(t => t.road && G.terrOwner(g, t) === pid).length;
      case 'walls': return g.map.tiles.filter(t => t.wall === pid).length;
      case 'stars': return p.stars;
      case 'income': return G.income(g, pid);
      case 'army': return g.units.filter(u => u.owner === pid).length;
      case 'buildings': return mine.reduce((n, c) => n + G.cityBuildings(c).length, 0);
      case 'treaties': return g.players.filter(q => q.id !== pid && q.alive && ['peace', 'ally'].includes(G.relState(g, pid, q.id))).length;
    }
    return 0;
  };
  // an oath, once fulfilled, stays fulfilled
  G.oathDone = function (g, pid) {
    const p = g.players[pid];
    if (p.oath != null) return true;
    const o = SL.oathIn && SL.oathIn(g, p.faction);
    if (!o || G.oathValue(g, pid, o.kind) >= o.goal) { p.oath = g.turn; if (o) { G.msg(g, `${p.name} fulfilled their oath: ${o.text.split(':')[0]}. ${SL.FACTIONS[p.faction].champion ? SL.FACTIONS[p.faction].champion.name + ', their leader, will take the field!' : ''}`, pid); G.event(g, { type: 'oath', owner: pid }); } return true; }
    return false;
  };
  G.canTrainAt = (g, c) => !G.unitAt(g, c.x, c.y) && G.supported(g, c) < G.unitCap(g, c);
  G.train = function (g, cid, type) {
    const c = G.city(g, cid), p = g.players[c.owner];
    const opt = G.trainable(g, c).find(o => o.type === type);
    if (!opt || p.stars < opt.cost || !(opt.champion ? !G.unitAt(g, c.x, c.y) : G.canTrainAt(g, c))) return null;
    p.stars -= opt.cost;
    // a champion answers the call without taking one of the city's unit places
    const u = G.spawn(g, type, c.owner, c.x, c.y, opt.champion ? null : c.id);
    if (opt.champion) { p.champs = (p.champs || 0) + 1; G.msg(g, `${G.uName(g, type, c.owner)}, leader of the ${g.players[c.owner].name}, takes the field at ${c.name}!`, c.owner); G.event(g, { type: 'champion', x: c.x, y: c.y, owner: c.owner, utype: type }); }
    if (c.upgrades.barracks) u.xp = 2;
    if (G.wonderBonus(g, c.owner, 'muster')) u.xp += 1;
    p.stats.trained++;
    return u;
  };
  // a harbour needs the sea at its door
  G.coastal = (g, c) => U.neighbors(c.x, c.y, g.map.w, g.map.h).some(([a, b]) => G.isWater(G.T(g, a, b)));
  G.specOk = (g, c, key) => SL.SPECS.includes(key) && (key !== 'harbour' || G.coastal(g, c));
  G.chooseReward = function (g, cid, key) {
    const c = G.city(g, cid);
    if (!c || !c.pending.length) return false;
    const lvl = c.pending[0];
    if (!SL.LEVEL_REWARDS[lvl].includes(key)) return false;
    if (lvl === 'S' && !G.specOk(g, c, key)) return false;
    c.pending.shift();
    const p = g.players[c.owner];
    if (lvl === 'S') {
      c.spec = key;
      if (key === 'fortress') c.walls = true;
      if (key === 'temple') G.addPop(g, c, 2);
      G.msg(g, `${c.name} became a ${SL.REWARDS[key].name}.`, c.owner);
      G.event(g, { type: 'spec', city: c.id, spec: key, owner: c.owner });
      return true;
    }
    switch (key) {
      case 'workshop': c.workshop++; break;
      case 'explorer': {
        for (let k = 0; k < 4; k++) {
          const ang = G.rand(g) * Math.PI * 2, d = 3 + G.rand(g) * 4;
          G.reveal(g, c.owner, Math.round(c.x + Math.cos(ang) * d), Math.round(c.y + Math.sin(ang) * d), 2);
        }
        G.reveal(g, c.owner, c.x, c.y, 3);
        break;
      }
      case 'granary': c.granary = 1; G.addPop(g, c, 1); break;
      case 'walls': c.walls = true; break;
      case 'treasury': p.stars += 5; break;
      case 'watchtower': c.watch = true; G.reveal(g, c.owner, c.x, c.y, 3); break;
      case 'growth': G.addPop(g, c, 3); break;
      case 'borders': c.border = 2; G.claim(g, c); break;
      case 'academy': p.academy++; break;
      case 'park': c.park++; break;
      case 'citadel': c.citadel = true; c.walls = true; break;
      case 'super': {
        const pos = G.unitAt(g, c.x, c.y) ? G.freeNear(g, c.x, c.y) : [c.x, c.y];
        if (pos) G.callSuper(g, c, pos);
        break;
      }
    }
    return true;
  };
  G.cityUpgrades = function (g, c) {
    const out = [], p = g.players[c.owner];
    for (const k in SL.CITY_UPGRADES) {
      const d = SL.CITY_UPGRADES[k];
      if (c.upgrades[k] || (k === 'bastion' && c.walls)) continue;
      let cost = d.cost;
      if (k === 'bastion' && G.trait(g, c.owner) === 'fortress') cost -= 5;
      out.push({ id: k, name: d.name, desc: d.desc, cost, ok: G.has(g, c.owner, d.tech) && p.stars >= cost, tech: d.tech });
    }
    // production buildings whose tech is known: each trains its units in this city only
    for (const b of G.buildingsFor(g, c.owner)) {
      if (c.upgrades[b.id]) continue;
      out.push({ id: b.id, name: b.name, icon: b.icon, desc: 'Trains ' + b.trains.map(t => SL.UNITS[t].name).join(', ') + ' in this city.', cost: b.cost, ok: p.stars >= b.cost, tech: b.tech, trains: b.trains, mil: true });
    }
    return out;
  };
  // the production buildings a player can build (their tech known), with what each trains for them
  G.buildingsFor = function (g, pid) {
    const fid = g.players[pid].faction, out = [];
    const add = (k, b) => { if (!G.has(g, pid, b.tech)) return; const trains = SL.buildingTrains(k, fid).filter(t => { const d = SL.UNITS[t]; return !d.tech || G.has(g, pid, d.tech); }); if (trains.length) out.push(Object.assign({ id: k, trains }, b)); };
    for (const k in SL.CITY_BUILDINGS) add(k, SL.CITY_BUILDINGS[k]);
    for (const k of ['sig:' + fid, 'fb:' + fid]) if (SL.FACTION_BUILDINGS[k]) add(k, SL.FACTION_BUILDINGS[k]);
    return out;
  };
  // the buildings that stand in a city (civic upgrades and production buildings)
  G.cityBuildings = c => Object.keys(c.upgrades).filter(k => c.upgrades[k]);
  G.buyUpgrade = function (g, cid, k) {
    const c = G.city(g, cid);
    const o = G.cityUpgrades(g, c).find(x => x.id === k);
    if (!o || !o.ok) return false;
    g.players[c.owner].stars -= o.cost;
    c.upgrades[k] = true;
    if (k === 'bastion') c.walls = true;
    return true;
  };

  // ---------- capture ----------
  G.canCapture = function (g, u) {
    if (u.moved || u.attacked || u.frozen || u.boat) return false;
    const t = G.T(g, u.x, u.y);
    if (t.village) return true;
    if (t.city >= 0) { const c = G.city(g, t.city); return c.owner !== u.owner && (c.owner < 0 || G.enemy(g, c.owner, u.owner)); }
    return false;
  };
  G.capture = function (g, u) {
    if (!G.canCapture(g, u)) return null;
    const t = G.T(g, u.x, u.y), p = g.players[u.owner];
    u.moved = u.attacked = true;
    let c;
    if (t.village) {
      c = G.makeCity(g, u.x, u.y, u.owner, false);
      if (G.trait(g, u.owner) === 'explorers') p.stars += 5;
      G.msg(g, `${p.name} founded ${c.name}.`, u.owner);
    } else {
      c = G.city(g, t.city);
      const prev = c.owner;
      if (G.remember) G.remember(g, prev, u.owner, 'took', c.name, -5);
      c.owner = u.owner; c.pending = [];
      // the old owner's own halls are torn down; the new owner keeps the common buildings
      for (const k of Object.keys(c.upgrades)) if ((k.startsWith('fb:') || k.startsWith('sig:')) && k.slice(k.indexOf(':') + 1) !== p.faction) delete c.upgrades[k];
      for (const o of g.units) if (o.home === c.id && o.owner === prev) o.home = null;
      for (const tt of g.map.tiles) if (tt.terr === c.id && tt.wall === prev) tt.wall = u.owner;
      if (G.trait(g, u.owner) === 'plunder') p.stars += 5;
      G.msg(g, `${p.name} captured ${c.name}!`, u.owner);
      G.event(g, { type: 'capture', city: c.id, owner: u.owner, prev });
      p.stats.captured++;
      if (prev >= 0) { const pp = g.players[prev]; pp.stats.lost = (pp.stats.lost || 0) + 1; G.checkElimination(g, prev); }
    }
    u.home = u.home ?? c.id;
    G.terraform(g, c, u.owner);
    return c;
  };
  // a captured city or village remakes the land around it in its new owner's image: ground, trees
  // and stone take on their home biome out to the city's borders
  G.terraform = function (g, c, pid) {
    if (pid < 0) return [];
    const fid = g.players[pid].faction, tiles = [];
    for (const [x, y] of U.area(c.x, c.y, Math.max(1, c.border), g.map.w, g.map.h)) {
      const t = G.T(g, x, y);
      if (t.terr !== c.id || t.biome === fid) continue;
      tiles.push({ x, y, from: t.biome, d: U.dist(x, y, c.x, c.y) });
      t.biome = fid;
    }
    if (tiles.length) G.event(g, { type: 'terraform', city: c.id, x: c.x, y: c.y, owner: pid, tiles });
    return tiles;
  };
  G.checkElimination = function (g, pid) {
    const p = g.players[pid];
    if (!p.alive) return;
    if (!g.cities.some(c => c.owner === pid)) {
      p.alive = false;
      g.units = g.units.filter(u => u.owner !== pid);
      G.msg(g, `${p.name} has been destroyed!`, pid);
      G.event(g, { type: 'eliminated', pid });
    }
  };

  // ---------- research ----------
  G.techCost = function (g, pid, tech) {
    const cities = g.cities.filter(c => c.owner === pid).length, p = g.players[pid];
    const tree = SL.treeFor && SL.treeFor(p.faction), mult = tree && tree.cost[tech] ? tree.cost[tech] : 1;
    const disc = (G.tfx(g, pid).techDisc || 0);
    return Math.max(1, Math.round(SL.techCost(SL.TECHS[tech].tier, cities, G.trait(g, pid)) * mult) - p.academy - (G.wonderBonus(g, pid, 'lore') ? 2 : 0) - disc);
  };
  // why a faction can never learn a tech (another faction's exclusive, replaced by its own, or locked)
  G.techBlocked = function (g, pid, tech) {
    const T = SL.TECHS[tech], p = g.players[pid];
    if (!T) return 'unknown';
    if (T.faction && T.faction !== p.faction) return 'foreign';
    const tree = SL.treeFor && SL.treeFor(p.faction);
    if (tree && tree.hidden.has(tech)) return 'replaced';
    if (tree && tree.locked.has(tech)) return 'locked';
    return null;
  };
  G.canResearch = function (g, pid, tech) {
    const T = SL.TECHS[tech], p = g.players[pid];
    if (!T || p.techs[tech]) return false;
    if (G.techBlocked(g, pid, tech)) return false;
    if (T.req && !p.techs[T.req]) return false;
    return true;
  };
  G.research = function (g, pid, tech) {
    if (!G.canResearch(g, pid, tech)) return false;
    const cost = G.techCost(g, pid, tech), p = g.players[pid];
    if (p.stars < cost) return false;
    p.stars -= cost; p.techs[tech] = true;
    G.learned(g, pid, tech);
    return true;
  };

  // a tech's one-time effects, and the generic tech an exclusive one stands in for
  G.learned = function (g, pid, tech) {
    const T = SL.TECHS[tech], p = g.players[pid];
    if (T.replaces) p.techs[T.replaces] = true;
    if (T.fx && T.fx.cityPop) for (const c of g.cities) if (c.owner === pid) G.addPop(g, c, T.fx.cityPop);
  };
  // ---------- tile actions ----------
  const bcost = (g, pid, k) => {
    const d = SL.BUILDINGS[k], tr = G.trait(g, pid);
    let c = d.cost;
    if (tr === 'industrious' && k !== 'shrine' && k !== 'market' && k !== 'customs') c -= 1;
    if (tr === 'traders' && (k === 'market' || k === 'customs')) c -= 3;
    if (tr === 'tidecaller' && k === 'port') c -= 3;
    if (tr === 'sanctified' && k === 'shrine') c -= 1;
    return Math.max(1, c);
  };
  G.tileActions = function (g, pid, x, y) {
    const t = G.T(g, x, y), p = g.players[pid];
    const out = [];
    if (!t || !G.explored(g, pid, x, y)) return out;
    const own = G.terrOwner(g, t) === pid && t.city < 0;
    const occEnemy = (() => { const o = G.unitAt(g, x, y); return o && G.enemy(g, o.owner, pid); })();
    const add = (id, name, cost, tech, extra) => out.push(Object.assign({ id, name, cost, tech, ok: (!tech || G.has(g, pid, tech)) && p.stars >= cost && !occEnemy }, extra));
    const tr = G.trait(g, pid), IN = k => SL.impName ? SL.impName(p.faction, k) : SL.BUILDINGS[k].name; // an Other-Verse world names its own improvements
    if (own) {
      if (t.res && SL.HARVEST[t.res]) {
        const h = SL.HARVEST[t.res];
        add('harvest', h.name, Math.max(1, h.cost - (tr === 'harvest' ? 1 : 0)), h.tech);
      }
      if (!t.imp) {
        if (t.res === 'crop') add('farm', 'Build ' + IN('farm'), bcost(g, pid, 'farm'), 'farming');
        if (t.res === 'ore' && t.t === 'mountain') add('mine', 'Build ' + IN('mine'), bcost(g, pid, 'mine'), 'mining');
        if (t.t === 'forest' && !t.res) add('hut', 'Build ' + IN('hut'), bcost(g, pid, 'hut'), 'forestry');
        if (t.t === 'water' && !t.res) add('port', 'Build ' + IN('port'), bcost(g, pid, 'port'), 'fishing');
        if (t.t === 'field' && !t.res && !t.village) {
          for (const k of ['mill', 'sawmill', 'forge', 'market', 'customs']) {
            const d = SL.BUILDINGS[k];
            if (d.near && !U.neighbors(x, y, g.map.w, g.map.h).some(([a, b]) => G.T(g, a, b).imp === d.near)) continue;
            add(k, 'Build ' + IN(k), bcost(g, pid, k), d.tech);
          }
        }
        const shrines = g.map.tiles.filter(o => o.terr === t.terr && o.imp === 'shrine').length;
        if (!t.res && t.t !== 'ocean' && !t.village && shrines < 1) add('shrine', 'Build ' + IN('shrine'), bcost(g, pid, 'shrine'), G.isWater(t) ? 'aquaculture' : 'rites');
        if (t.t === 'forest' && !t.res) add('clear', 'Clear Forest (+2★)', 0, 'forestry');
        if (t.t === 'field' && !t.res) add('grow', 'Grow Forest', 5, 'carpentry');
      }
    }
    if (G.roadOk(g, pid, x, y)) add('road', 'Build Road', 3, 'roads');
    if (G.wallOk(g, pid, x, y)) add('wall', 'Build Wall', G.WALL_COST, 'wallcraft');
    if (t.res === 'leviathan' && !own) {
      const u = G.unitAt(g, x, y);
      if (u && u.owner === pid) add('harvest', SL.HARVEST.leviathan.name, SL.HARVEST.leviathan.cost, 'aquaculture');
    }
    return out;
  };
  G.doTileAction = function (g, pid, x, y, id) {
    const a = G.tileActions(g, pid, x, y).find(o => o.id === id);
    if (!a || !a.ok) return false;
    const t = G.T(g, x, y), p = g.players[pid];
    const city = t.terr >= 0 ? G.city(g, t.terr) : null;
    p.stars -= a.cost;
    const w = g.map.w, h = g.map.h;
    if (id === 'harvest') {
      const hv = SL.HARVEST[t.res];
      if (hv.stars) p.stars += hv.stars;
      if (hv.pop && city && city.owner === pid) G.addPop(g, city, hv.pop);
      t.res = null;
    } else if (id === 'clear') { t.t = 'field'; p.stars += 2; }
    else if (id === 'grow') { t.t = 'forest'; }
    else if (id === 'road') { t.road = true; }
    else if (id === 'wall') { t.wall = pid; if (G.remember) { const near = new Set(); for (const [a, b] of U.neighbors(x, y, g.map.w, g.map.h)) { const o = G.terrOwner(g, G.T(g, a, b)); if (o >= 0 && o !== pid) near.add(o); } for (const o of near) G.remember(g, o, pid, 'walled', null, -1); } }
    else {
      const d = SL.BUILDINGS[id];
      t.imp = id;
      if (id === 'farm' || id === 'mine') t.res = null;
      let pop = d.pop || 0;
      if (G.trait(g, pid) === 'harvest' && id === 'farm') pop += 1;
      if (G.trait(g, pid) === 'industrious' && id === 'forge') pop += 1;
      if (d.near) pop = U.neighbors(x, y, w, h).filter(([a, b]) => G.T(g, a, b).imp === d.near).length * d.per;
      if (city) G.addPop(g, city, pop);
      // existing adjacency boosters gain from new producers
      for (const [a, b] of U.neighbors(x, y, w, h)) {
        const o = G.T(g, a, b);
        if (!o.imp) continue;
        const od = SL.BUILDINGS[o.imp];
        if (od.near === id && o.terr >= 0) G.addPop(g, G.city(g, o.terr), od.per);
      }
      p.stats.built++;
    }
    return true;
  };

  // ---------- unit actions ----------
  G.unitActions = function (g, u) {
    const out = [], s = G.stats(g, u), p = g.players[u.owner], t = G.T(g, u.x, u.y);
    const fresh = !u.moved && !u.attacked && !u.frozen;
    if (G.canCapture(g, u)) out.push({ id: 'capture', name: t.village ? 'Capture Village' : 'Capture City', cost: 0, ok: true });
    if (t.ruin && !u.attacked && !u.frozen) out.push({ id: 'ruin', name: 'Examine Ruins', cost: 0, ok: true });
    if (t.camp && !u.attacked && !u.frozen && !u.boat) out.push({ id: 'raze', name: 'Raze ' + G.campInfo(t).name + ' (+' + G.campInfo(t).bounty + '★)', cost: 0, ok: true });
    if (t.wall != null && t.wall !== u.owner && (t.wall < 0 || G.enemy(g, t.wall, u.owner)) && !u.attacked && !u.frozen && !u.boat) out.push({ id: 'breach', name: 'Tear Down Wall', cost: 0, ok: true });
    if (s.ab.has('heal') && fresh) out.push({ id: 'heal', name: 'Heal Others', cost: 0, ok: true });
    if (s.ab.has('explode') && !u.attacked && !u.frozen) out.push({ id: 'explode', name: 'Explode', cost: 0, ok: true });
    if (s.ab.has('builder') && fresh && !u.boat && G.roadSpots(g, u).length) out.push({ id: 'build', name: 'Lay Roads', cost: 0, ok: true });
    if (G.trait(g, u.owner) === 'nomads' && fresh && !u.boat && G.canFound(g, u)) { const fc = G.foundCost(g, u.owner); out.push({ id: 'found', name: 'Found Settlement', cost: fc, ok: p.stars >= fc }); }
    if (G.has(g, u.owner, 'tactics') && fresh && u.promos.length < 3) out.push({ id: 'drill', name: 'Drill (+1 XP)', cost: 4, ok: p.stars >= 4 });
    if (u.boat && t.imp === 'port' && G.terrOwner(g, t) === u.owner) {
      const yard = U.neighbors(u.x, u.y, g.map.w, g.map.h).some(([a, b]) => { const c = G.cityAt(g, a, b); return c && c.owner === u.owner && c.upgrades.shipyard; });
      for (const k of ['corsair', 'ironclad', 'mortar']) {
        if (u.boat === k) continue;
        const B = SL.boatFor(p.faction, k);
        const cost = Math.max(1, B.cost - (yard ? 2 : 0));
        out.push({ id: 'boat:' + k, name: 'Upgrade: ' + B.name, cost, ok: G.has(g, u.owner, B.tech) && p.stars >= cost, tech: B.tech });
      }
    }
    if (G.canPromote(u)) out.push({ id: 'promote', name: 'Promote!', cost: 0, ok: true });
    if (!SL.UNITS[u.type].super) out.push({ id: 'disband', name: 'Disband', cost: 0, ok: true });
    return out;
  };
  G.foundCost = (g, pid) => 5 + 2 * (g.players[pid].founded || 0);
  // roads go inside your borders and at most one tile beyond them (an unclaimed tile touching your land)
  G.touchesOwn = (g, pid, x, y) => U.neighbors(x, y, g.map.w, g.map.h).some(([a, b]) => G.terrOwner(g, G.T(g, a, b)) === pid);
  G.roadOk = function (g, pid, x, y) {
    const t = G.T(g, x, y), o = G.terrOwner(g, t);
    if (!G.isLand(t) || t.road || t.city >= 0) return false;
    return o === pid || (o === -1 && G.touchesOwn(g, pid, x, y));
  };
  // walls stand on your border tiles or on unclaimed land one tile outside them
  G.wallOk = function (g, pid, x, y) {
    const t = G.T(g, x, y), o = G.terrOwner(g, t);
    if (!G.isLand(t) || t.city >= 0 || t.wall != null || t.village || t.ruin || t.camp) return false;
    if (o === pid) return U.neighbors(x, y, g.map.w, g.map.h).some(([a, b]) => G.terrOwner(g, G.T(g, a, b)) !== pid);
    return o === -1 && G.touchesOwn(g, pid, x, y);
  };
  G.WALL_COST = 4;
  // where a builder can lay road: its own tile and its neighbours, wherever roads may go
  G.roadSpots = function (g, u) {
    const out = [];
    for (const [x, y] of U.area(u.x, u.y, 1, g.map.w, g.map.h)) if (G.roadOk(g, u.owner, x, y)) out.push([x, y]);
    return out;
  };
  G.canFound = function (g, u) {
    const t = G.T(g, u.x, u.y);
    if (!G.isLand(t) || t.t === 'mountain' || t.city >= 0 || t.village) return false;
    if (t.terr >= 0 && G.terrOwner(g, t) !== u.owner) return false;
    return !g.cities.some(c => U.dist(c.x, c.y, u.x, u.y) < 3) && !g.map.tiles.some((o, i) => o.village && U.dist(i % g.map.w, Math.floor(i / g.map.w), u.x, u.y) < 2);
  };
  G.doUnitAction = function (g, u, id, arg) {
    const a = G.unitActions(g, u).find(o => o.id === id);
    if (!a || !a.ok) return null;
    const p = g.players[u.owner], t = G.T(g, u.x, u.y);
    p.stars -= a.cost;
    const res = { id };
    if (id === 'capture') res.city = G.capture(g, u);
    else if (id === 'ruin') { t.ruin = false; u.moved = u.attacked = true; p.stats.ruins = (p.stats.ruins || 0) + 1; res.reward = G.ruinReward(g, u); }
    else if (id === 'breach') { const was = t.wall; delete t.wall; u.moved = u.attacked = true; res.breached = was; G.event(g, { type: 'breach', x: u.x, y: u.y, owner: u.owner, prev: was }); }
    else if (id === 'raze') {
      const C = G.campInfo(t); t.camp = false; u.moved = u.attacked = true; u.xp++; p.stars += C.bounty; p.camps = (p.camps || 0) + 1;
      let extra = '';
      if (C.loot === 'stars') { p.stars += 3; extra = ' and found a hidden stash (+3★)'; }
      else if (C.loot === 'pop') { const c = g.cities.filter(c => c.owner === u.owner).sort((a, b) => U.dist(a.x, a.y, u.x, u.y) - U.dist(b.x, b.y, u.x, u.y))[0]; if (c) { G.addPop(g, c, 2); extra = ' and freed captives who settle in ' + c.name; } }
      else if (C.loot === 'tech') { const av = Object.keys(SL.TECHS).filter(k => G.canResearch(g, u.owner, k) && SL.TECHS[k].tier <= 2); if (av.length) { const k = av[(G.rand(g) * av.length) | 0]; p.techs[k] = true; G.learned(g, u.owner, k); extra = ' and took its lore: ' + SL.techName(p.faction, k); } }
      G.msg(g, `${p.name} razed a ${C.name}${extra}.`, u.owner); G.event(g, { type: 'raze', x: u.x, y: u.y, owner: u.owner });
    }
    else if (id === 'heal') {
      u.moved = u.attacked = true; res.healed = [];
      for (const o of g.units) if (o.owner === u.owner && U.dist(o.x, o.y, u.x, u.y) === 1) { const m = G.stats(g, o).maxHp; const before = o.hp; o.hp = Math.min(m, o.hp + 4); res.healed.push({ id: o.id, x: o.x, y: o.y, amt: o.hp - before }); }
    } else if (id === 'explode') {
      res.hits = [];
      for (const o of g.units.slice()) if (G.enemy(g, o.owner, u.owner) && U.dist(o.x, o.y, u.x, u.y) === 1) { o.hp -= 4; res.hits.push({ x: o.x, y: o.y, dmg: 4 }); if (o.hp <= 0) G.kill(g, o, u); }
      G.kill(g, u, null);
    } else if (id === 'build') {
      res.roads = G.roadSpots(g, u); for (const [x, y] of res.roads) G.T(g, x, y).road = true; u.moved = u.attacked = true;
    } else if (id === 'found') {
      const c = G.makeCity(g, u.x, u.y, u.owner, false); u.moved = u.attacked = true; res.city = c; p.founded = (p.founded || 0) + 1;
      G.terraform(g, c, u.owner);
      G.msg(g, `${p.name} founded ${c.name}.`, u.owner);
    } else if (id === 'drill') { u.xp++; u.moved = u.attacked = true; }
    else if (id.startsWith('boat:')) { u.boat = id.slice(5); u.hp = Math.min(u.hp + G.boatDef(g, u).hpBonus, G.stats(g, u).maxHp); }
    else if (id === 'promote') { if (!G.promote(g, u, arg)) { p.stars += a.cost; return null; } }
    else if (id === 'disband') { const c = SL.UNITS[u.type].cost; p.stars += Math.floor(c / 2); G.kill(g, u, null); }
    return res;
  };
  G.ruinReward = function (g, u) {
    const p = g.players[u.owner];
    const opts = ['stars', 'tech', 'unit', 'explore', 'pop'];
    const k = opts[Math.floor(G.rand(g) * opts.length)];
    if (k === 'stars') { p.stars += 10; return 'Found a treasure chest: +10 stars!'; }
    if (k === 'tech') {
      const avail = Object.keys(SL.TECHS).filter(t => G.canResearch(g, u.owner, t)).sort((a, b) => SL.TECHS[a].tier - SL.TECHS[b].tier);
      if (avail.length) { p.techs[avail[0]] = true; G.learned(g, u.owner, avail[0]); return 'Ancient scrolls teach ' + SL.techName(p.faction, avail[0]) + '!'; }
      p.stars += 10; return 'Found a treasure chest: +10 stars!';
    }
    if (k === 'unit') {
      const pos = G.freeNear(g, u.x, u.y);
      if (pos) { const f = G.F(g, u.owner); const ty = SL.kitUnit(f.id, 'swordsman'); const n = G.spawn(g, ty, u.owner, pos[0], pos[1], null); return 'A lost ' + G.uName(g, n.type, n.owner) + ' joins you!'; }
      p.stars += 10; return 'Found a treasure chest: +10 stars!';
    }
    if (k === 'explore') { G.reveal(g, u.owner, u.x, u.y, 4); return 'From the tower top you see far and wide.'; }
    const cap = g.cities.find(c => c.owner === u.owner && c.capital) || g.cities.find(c => c.owner === u.owner);
    if (cap) { G.addPop(g, cap, 3); return 'Refugees settle in ' + cap.name + ' (+3 population).'; }
    p.stars += 10; return 'Found a treasure chest: +10 stars!';
  };

  // ---------- turn flow ----------
  G.startTurn = function (g, pid, first) {
    const p = g.players[pid];
    p._raised = false;
    if (G.beginTurnWorld) G.beginTurnWorld(g, pid);
    if (!first) p.stars += G.income(g, pid);
    if (p.oath == null && pid >= 0) G.oathDone(g, pid);
    const tr = G.trait(g, pid);
    for (const u of g.units) {
      if (u.owner !== pid) continue;
      const s = G.stats(g, u), t = G.T(g, u.x, u.y);
      let heal = 0;
      if (u.idle) { heal += 2; if (G.terrOwner(g, t) === pid) heal += 2; }
      if (s.ab.has('regen')) heal += 2;
      if (tr === 'regrowth') heal += 1;
      if (tr === 'zealots' && G.terrOwner(g, t) === pid) heal += 2;
      if (G.wonderBonus(g, pid, 'mending')) heal += 2;
      { const fx = G.tfx(g, pid); if (fx.heal && G.terrOwner(g, t) === pid) heal += fx.heal; if (fx.forestHeal && t.t === 'forest') heal += fx.forestHeal; }
      if (heal && g.cities.some(c => c.owner === pid && (c.upgrades.sanctum || c.spec === 'temple') && U.dist(c.x, c.y, u.x, u.y) <= 1)) heal += 2;
      if (heal && g.cities.some(c => c.owner === pid && c.spec === 'fortress' && c.x === u.x && c.y === u.y)) heal += 2;
      if (u.poison > 0) { heal = 0; u.poison--; }
      u.hp = Math.min(s.maxHp, u.hp + heal);
      if (u.burn > 0) { u.hp = Math.max(1, u.hp - 2); u.burn--; }
      if (u.pinned > 0) u.pinned--;
      if (u.shaken > 0) u.shaken--;
      u.bonusMv = 0;
      if (u.frozen > 0) { u.frozen--; u.moved = u.attacked = true; u._wasFrozen = true; }
      else { u.moved = false; u.attacked = false; u._wasFrozen = false; }
    }
    // menders tend the allies beside them
    for (const m of g.units) if (m.owner === pid && G.stats(g, m).ab.has('mend'))
      for (const o of g.units) if (o !== m && o.owner === pid && !(o.poison > 0) && U.dist(o.x, o.y, m.x, m.y) === 1) o.hp = Math.min(G.stats(g, o).maxHp, o.hp + 2);
    if (tr === 'blight') {
      for (const u of g.units) if (G.enemy(g, u.owner, pid) && G.terrOwner(g, G.T(g, u.x, u.y)) === pid && u.hp > 1) u.hp = Math.max(1, u.hp - 2);
    }
    // frozen units: thaw flag so they can act next turn
    for (const u of g.units) if (u.owner === pid && u._wasFrozen) { u.frozen = 0; }
  };
  G.endTurn = function (g, opt) {
    if (g.over) return;
    const cur = g.current;
    if (G.updateSeen) G.updateSeen(g, cur);
    for (const u of g.units) if (u.owner === cur) u.idle = !u.moved && !u.attacked;
    // AI auto-resolve leftover choices; humans auto-pick first if they skipped
    for (const c of g.cities) if (c.owner === cur) while (c.pending.length) G.chooseReward(g, c.id, SL.LEVEL_REWARDS[c.pending[0]][0]);
    let n = cur, wrapped = false;
    for (let k = 0; k < g.players.length; k++) {
      n = (n + 1) % g.players.length;
      if (n <= cur) wrapped = true;
      if (g.players[n].alive) break;
    }
    if (wrapped || n === cur) g.turn++;
    g.current = n;
    G.checkGameOver(g);
    if (g.over) return;
    const newRound = wrapped || n === cur;
    if (newRound && G.newRound) G.newRound(g);
    G.startTurn(g, n);
    // the Wilds act once per round, right after the first player's turn begins.
    // The UI defers this to animate it; everything else (AI sims, replays) runs it here.
    if (newRound && g.flags && (g.flags.wilds || g.flags.invasions)) { g.wildsDue = true; if (!(opt && opt.deferWilds)) G.runWilds(g); }
  };
  G.score = function (g, pid) {
    const p = g.players[pid];
    let s = 0;
    for (const k in p.techs) s += SL.TECHS[k].tier * 100;
    for (const c of g.cities) if (c.owner === pid) s += 100 + c.level * 50 + c.park * 250 + (c.walls ? 50 : 0) + (c.wonder ? SL.WONDER_SCORE + (SL.WONDERS[c.wonder].bonus === 'renown' ? 300 : 0) : 0);
    for (const t of g.map.tiles) {
      if (G.terrOwner(g, t) === pid) { s += 20; if (t.imp === 'shrine') s += 100; }
    }
    s += p.explored.reduce((a, b) => a + b, 0) * 5;
    for (const u of g.units) if (u.owner === pid) s += (SL.UNITS[u.type].super ? 50 : SL.UNITS[u.type].cost) * 5;
    return p.alive ? s : Math.floor(s / 4);
  };
  G.checkGameOver = function (g) {
    const alive = g.players.filter(p => p.alive);
    const bloc = alive.every(p => alive.every(q => G.allied(g, p.id, q.id)));
    const humans = g.players.filter(p => p.human);
    const mode = G.MODES[g.mode] || G.MODES.perfection;
    const finish = (winnerPid, reason) => { g.over = true; g.winner = winnerPid; g.endReason = reason; G.event(g, { type: 'gameover', winner: winnerPid }); };
    if (bloc) {
      const lead = alive.find(p => p.human) || alive.slice().sort((a, b) => G.score(g, b.id) - G.score(g, a.id))[0];
      return finish(lead ? lead.id : -1, alive.length > 1 && alive.some(p => p.team !== alive[0].team) ? 'alliance' : 'domination');
    }
    if (humans.length && humans.every(p => !p.alive)) {
      const best = alive.slice().sort((a, b) => G.score(g, b.id) - G.score(g, a.id))[0];
      return finish(best.id, 'eliminated');
    }
    const glory = mode.glory || (g.winRule === 'glory' ? 10000 : 0);
    if (glory) { const top = alive.find(p => G.score(g, p.id) >= glory); if (top) return finish(top.id, 'glory'); }
    if (g.turnLimit && g.turn > g.turnLimit) {
      const best = alive.slice().sort((a, b) => G.score(g, b.id) - G.score(g, a.id))[0];
      return finish(best.id, 'score');
    }
  };
})(globalThis.SL = globalThis.SL || {});
