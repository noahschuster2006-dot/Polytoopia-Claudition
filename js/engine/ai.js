/* AI opponents: generator yielding one action at a time (UI animates, simulator fast-forwards). */
(function (SL) {
  'use strict';
  const U = SL.U, G = SL.G;
  const AI = SL.AI = {};

  function passable(g, u, t, s) {
    if (s.ab.has('fly')) return 1;
    if (u.boat) {
      if (G.isWater(t)) return (t.t === 'ocean' && !G.has(g, u.owner, 'sailing')) ? 0 : 1;
      return 2;
    }
    if (G.isLand(t)) return t.t === 'mountain' ? (G.canClimb(g, u.owner) ? 2 : 0) : (t.t === 'forest' ? 1.5 : 1);
    if (G.canBeInWater(g, u, t)) return 1;
    if (G.has(g, u.owner, 'fishing') && (t.t === 'water' || G.has(g, u.owner, 'sailing'))) return 3;
    return 0;
  }
  function field(g, u, srcs) { // multi-source dijkstra-ish BFS over passability
    const w = g.map.w, h = g.map.h, s = G.stats(g, u);
    const d = new Float32Array(w * h).fill(1e9);
    const q = [];
    for (const [x, y] of srcs) { d[y * w + x] = 0; q.push(y * w + x); }
    let qi = 0;
    while (qi < q.length) {
      const i = q[qi++], x = i % w, y = (i / w) | 0;
      for (const [a, b] of U.neighbors(x, y, w, h)) {
        const j = b * w + a, c = passable(g, u, g.map.tiles[j], s);
        if (!c) continue;
        if (d[i] + c < d[j] - 1e-6) { d[j] = d[i] + c; q.push(j); }
      }
    }
    return d;
  }
  const unitValue = (g, u) => { const d = SL.UNITS[u.type]; return d.super ? 20 : d.champion ? 16 : d.wild ? 4 : d.cost + 2; };
  // a rough fighting worth of a unit type, for training and building choices
  const unitPower = d => {
    if (d.ab.includes('heal') && !d.ab.includes('convert') && d.atk === 0) return 2;
    let pw = d.atk * 1.2 + d.def + d.hp * 0.12 + d.mv * 0.6 + (d.rng - 1) * 1.2 + (d.ab.includes('convert') ? 2 : 0);
    for (const a of ['command', 'mend', 'tribute', 'unyielding', 'burn', 'swarm', 'rebirth', 'raise']) if (d.ab.includes(a)) pw += 0.6;
    return pw;
  };

  // Difficulty is skill, not bonus stars: better AIs focus fire, guard their wounded,
  // weigh danger, save up for big purchases and only commit to sieges in force.
  AI.SKILL = {
    easy:   { smart: 0.35, focus: 0, retreat: 0.25, danger: 0.3, plan: false, coord: false, finish: 0 },
    normal: { smart: 0.65, focus: 1.5, retreat: 0.4, danger: 0.7, plan: false, coord: false, finish: 1 },
    hard:   { smart: 0.88, focus: 3, retreat: 0.5, danger: 1.1, plan: true, coord: false, finish: 3 },
    crazy:  { smart: 1, focus: 4, retreat: 0.5, danger: 1.3, plan: true, coord: true, finish: 4 },
  };
  // Every faction's fixed personality (SL.FACTION_PERSONA) drives what its AI wants, strongly:
  // army/def/eco/wonder/tech/faith/explore/plunder/walls scale spending and goals; peace/war/honour/trade/greed/
  // loyal/grudge/ally/border shape diplomacy; naval adds to the faction's love of the sea; merc sells its sword.
  const P = (o) => Object.assign({ army: 1, agg: 0, eco: 1, def: 1, wonder: 1, peace: 0, war: 0, mil: 0, honour: 0.7, trade: 1, greed: 0.4, tech: 1, explore: 1, naval: 0, faith: 1, border: 1, loyal: 0.6, grudge: 1, ally: 0.2, plunder: 1, walls: 1, merc: 0 }, o);
  AI.PERSONA = {
    conqueror: P({ army: 1.45, agg: 0.4, eco: 1.05, def: 0.8, wonder: 0.5, peace: -0.4, war: 0.9, mil: 2.5, honour: 0.35, trade: 0.3, greed: 1, tech: 0.9, faith: 0.6, border: 0.7, loyal: 0.5, ally: -0.2, plunder: 1, walls: 0.6 }),
    raider:    P({ army: 1.35, agg: 0.3, eco: 1.1, def: 0.7, wonder: 0.5, peace: 0.1, war: 0.6, mil: 2, honour: 0.5, trade: 0.5, greed: 0.7, tech: 0.9, explore: 1.25, naval: 0.2, faith: 0.6, border: 0.5, grudge: 0.8, ally: 0, plunder: 2.2, walls: 0.5 }),
    guardian:  P({ army: 1, agg: -0.4, eco: 1.25, def: 1.8, wonder: 1.1, peace: 0.4, war: -0.8, honour: 0.95, trade: 0.6, greed: 0.1, explore: 0.85, border: 1.7, loyal: 0.9, grudge: 1.3, ally: 0.2, plunder: 0.5, walls: 1.4 }),
    builder:   P({ army: 0.8, agg: -0.25, eco: 1.35, def: 1.2, wonder: 2.3, peace: 0.6, war: -0.45, mil: -1, honour: 0.85, trade: 1.1, greed: 0.2, tech: 1.15, explore: 1.05, border: 0.8, loyal: 0.7, grudge: 0.9, ally: 0.3, plunder: 0.6, walls: 1.2 }),
    merchant:  P({ army: 0.85, agg: -0.2, eco: 1.12, def: 1.1, wonder: 1.2, peace: 0.65, war: -0.45, mil: -1, honour: 0.75, trade: 1.6, greed: 0.5, tech: 1.05, explore: 1.15, naval: 0.15, faith: 0.8, border: 0.3, grudge: 0.7, ally: 0.4, plunder: 0.8, walls: 0.9 }),
    scholar:   P({ army: 0.85, agg: -0.2, eco: 1.15, def: 1.35, wonder: 1.4, peace: 0.5, war: -0.45, mil: -1, honour: 0.85, trade: 1.5, greed: 0.2, tech: 1.9, faith: 1.1, border: 0.9, loyal: 0.7, grudge: 0.9, ally: 0.3, plunder: 0.6, walls: 1.3 }),
    explorer:  P({ army: 1, eco: 1.1, def: 0.9, wonder: 0.9, peace: 0.3, war: -0.1, trade: 1.3, greed: 0.3, explore: 2, naval: 0.1, faith: 0.8, border: 0.4, grudge: 0.8, plunder: 1.2, walls: 0.7 }),
    zealot:    P({ army: 1.3, agg: 0.15, def: 1.25, wonder: 1.4, peace: -0.2, war: 0.4, mil: 1, trade: 0.4, greed: 0.5, tech: 0.95, faith: 2.4, border: 1.3, loyal: 0.8, grudge: 1.6, ally: 0, plunder: 0.8, walls: 1.1 }),
    schemer:   P({ army: 1.15, agg: 0.1, eco: 1.2, peace: 0.45, war: 0.45, mil: 1, honour: 0.1, trade: 1.3, greed: 0.8, faith: 0.8, border: 0.8, loyal: 0.2, grudge: 1.1, ally: 0.3, walls: 0.8, merc: 1 }),
    oathkeeper:P({ army: 1.15, agg: -0.1, def: 1.6, wonder: 1.1, peace: 0.35, war: -0.15, mil: 0.5, honour: 1, trade: 0.8, greed: 0.1, explore: 0.9, faith: 1.1, loyal: 1, grudge: 1.8, ally: 0.5, plunder: 0.6, walls: 1.3 }),
    seafarer:  P({ army: 1.1, agg: 0.05, eco: 1, peace: 0.2, war: 0.15, trade: 1.2, explore: 1.3, naval: 0.45, faith: 0.8, border: 0.6, grudge: 0.9, plunder: 1.2, walls: 0.7 }),
    hermit:    P({ army: 1, agg: -0.45, eco: 1.25, def: 1.8, wonder: 1.2, peace: 0.45, war: -0.7, honour: 0.9, trade: 0.3, greed: 0.1, tech: 1.05, explore: 0.8, faith: 1.1, border: 2.2, loyal: 0.5, grudge: 1.4, ally: -0.6, plunder: 0.5, walls: 1.5 }),
    // older saved games
    rusher:   P({ army: 1.5, agg: 0.3, eco: 0.9, def: 0.8, wonder: 0.6, peace: -0.45, war: 0.6, mil: 3 }),
    turtle:   P({ army: 1.1, agg: -0.25, def: 2.5, peace: 0.35, war: -0.5, walls: 2 }),
    balanced: P({}),
  };
  // How each personality makes war, after real commanders, real wars and real strategy games.
  //  focus: which enemy city it goes for · patience: how much more than the defence it gathers before striking
  //  strike: the turn before which it would rather build than start wars · coalition: how readily it gangs up on a runaway leader
  //  scheme: how often it plots a false friendship to catch a rival off guard
  AI.DOCTRINE = {
    conqueror:  { name: 'Blitzkrieg', from: 'Guderian\'s armoured thrusts, and the early rush of real-time strategy games', desc: 'Picks the weakest neighbour, masses on one point and strikes fast before the enemy can react.', focus: 'weak', patience: 0.82 },
    raider:     { name: 'Raid and vanish', from: 'Viking longship raids and the steppe horse-archers', desc: 'Goes for rich towns and capitals, takes what it can and makes peace once the raid is done.', focus: 'rich', patience: 0.72 },
    guardian:   { name: 'Fabian defence', from: 'Fabius Maximus against Hannibal; defence in depth', desc: 'Lets the enemy come to it and bleed, then strikes back at whoever wronged it.', focus: 'revenge', patience: 1.35, strike: 30 },
    builder:    { name: 'Boom, then strike', from: 'the economic \'boom\' openings of Civilization and Age of Empires', desc: 'Grows its economy first and rarely starts a war early; late in the game it strikes with a far bigger army.', focus: 'near', patience: 1.15, strike: 26 },
    merchant:   { name: 'Balance of power', from: 'Britain\'s long policy toward Europe', desc: 'Trades with everyone, but joins any coalition against a faction that grows too strong.', focus: 'leader', patience: 1.1, coalition: 0.35 },
    scholar:    { name: 'Technological edge', from: 'the tech-rush openings of strategy games', desc: 'Researches first, fights later with better units, and keeps the leader in check.', focus: 'leader', patience: 1.25, strike: 24, coalition: 0.2 },
    explorer:   { name: 'Land grab', from: 'the expand-first openings of 4X games', desc: 'Claims land and villages before anyone else and fights over the nearest borders.', focus: 'near', patience: 0.95 },
    zealot:     { name: 'Crusade', from: 'the holy wars of history', desc: 'Wars on factions of a different nature to its own, and does not tire easily.', focus: 'faith', patience: 0.9 },
    schemer:    { name: 'All warfare is deception', from: 'Sun Tzu and Machiavelli', desc: 'Smiles, gifts and treaties while its army gathers on your border; then it strikes.', focus: 'rich', patience: 1, scheme: 0.07 },
    oathkeeper: { name: 'Just war', from: 'chivalric codes and the idea of the just war', desc: 'Never breaks its word, avenges its allies and punishes whoever strikes first.', focus: 'revenge', patience: 1.1, coalition: 0.25 },
    seafarer:   { name: 'Command of the sea', from: 'Mahan\'s sea power', desc: 'Controls the seas and strikes coastal cities from the water.', focus: 'coast', patience: 1 },
    hermit:     { name: 'Closed country', from: 'Edo Japan\'s Sakoku', desc: 'Keeps to itself behind strong walls and only fights those who come to it.', focus: 'revenge', patience: 1.5, strike: 40 },
  };
  AI.DOCTRINE.rusher = AI.DOCTRINE.conqueror; AI.DOCTRINE.turtle = AI.DOCTRINE.hermit; AI.DOCTRINE.balanced = AI.DOCTRINE.explorer;
  const docOf = (g, pid) => AI.DOCTRINE[g.players[pid].persona] || AI.DOCTRINE.balanced;
  AI.docOf = docOf;
  // a faction of a fitting nature may plot a false friendship: schemers often, dark factions without honour now and then
  const canScheme = (g, pid) => { const d = docOf(g, pid), p = g.players[pid], f = SL.FACTIONS[p.faction]; return d.scheme || (f && (f.cat === 'evil' || f.villain) && (persOf(g, pid).honour < 0.6)) ? (d.scheme || 0.035) : 0; };
  // the faction pulling away from everyone else, if any
  function runaway(g, pid) {
    const sc = g.players.filter(q => q.alive).map(q => [q.id, G.score(g, q.id)]).sort((a, b) => b[1] - a[1]);
    if (sc.length < 3 || sc[0][0] === pid) return null;
    return sc[0][1] > sc[1][1] * 1.25 && sc[0][1] > G.score(g, pid) * 1.35 ? sc[0][0] : null;
  }
  const skillOf = (g, pid) => AI.SKILL[g.players[pid].skill || g.difficulty] || AI.SKILL.normal;
  const persOf = (g, pid) => AI.PERSONA[g.players[pid].persona] || AI.PERSONA.balanced;
  const aggOf = (g, pid) => U.clamp(G.F(g, pid).ai.agg + persOf(g, pid).agg, 0, 1);
  const navOf = (g, pid) => U.clamp(G.F(g, pid).ai.naval + persOf(g, pid).naval, 0, 1.3);
  const isWarlike = (g, pid) => ['conqueror', 'rusher'].includes(g.players[pid].persona);

  function pickReward(g, c, pid) {
    const lvl = c.pending[0], opts = SL.LEVEL_REWARDS[lvl], f = G.F(g, pid);
    const threat = g.units.some(u => G.enemy(g, u.owner, pid) && U.dist(u.x, u.y, c.x, c.y) <= 3);
    const r = G.rand(g);
    if (lvl === 'S') { // the specialisation fits the faction's character, and the city's place
      const pers = persOf(g, pid), ports = g.map.tiles.filter(t => t.terr === c.id && t.imp === 'port').length;
      const sc = {
        market: 1 + pers.trade * 0.8 + pers.eco * 0.4 + (G.tradeRoute(g, c) ? 0.6 : 0),
        fortress: pers.def * 0.8 + pers.walls * 0.3 + (threat ? 2 : 0) + (g.cities.some(o => o.owner >= 0 && o.owner !== pid && U.dist(o.x, o.y, c.x, c.y) <= 5) ? 0.6 : 0),
        temple: pers.faith * 1.1 + (G.trait(g, pid) === 'zealots' || G.trait(g, pid) === 'sanctified' ? 1 : 0),
        harbour: G.coastal(g, c) ? 0.5 + navOf(g, pid) * 2.5 + ports * 0.5 : -9,
      };
      let best = 'market', bv = -1e9;
      for (const k of SL.SPECS) { const v = sc[k] + G.rand(g) * 0.5; if (v > bv && G.specOk(g, c, k)) { bv = v; best = k; } }
      return best;
    }
    switch (lvl) {
      case 2: return r < 0.75 ? 'workshop' : (r < 0.9 ? 'granary' : 'explorer');
      case 3: return threat || (persOf(g, pid).walls >= 1.5 && r < 0.7) ? 'walls' : (r < 0.5 * persOf(g, pid).eco ? 'treasury' : 'watchtower');
      case 4: return r < 0.45 ? 'borders' : (r < 0.8 ? 'growth' : 'academy');
      default: return aggOf(g, pid) > 0.55 || threat || persOf(g, pid).army >= 1.4 ? 'super' : (r < 0.5 ? 'park' : 'citadel');
    }
  }
  function pickPromo(g, u) {
    const s = G.stats(g, u), opts = G.promoOptions(u);
    const pref = s.rng >= 2 ? ['brutal', 'keen', 'veteran', 'swift'] : s.def >= 3 ? ['bulwark', 'veteran', 'brutal'] : ['veteran', 'brutal', 'swift', 'bulwark'];
    return pref.find(p => opts.includes(p)) || opts[0];
  }

  // ---------------- armies: sieges, sea landings, retreats and the leader's safety (AI only) ----------------
  const isLeader = u => !!SL.UNITS[u.type].champion;
  const baseOf = u => SL.UNITS[u.type].baseType || u.type;
  const SIEGE = new Set(['catapult', 'ballista', 'sapper']);
  const isSiege = (g, u) => SIEGE.has(baseOf(u)) || G.stats(g, u).ab.has('siege');
  const strength = (g, u) => { const s = G.stats(g, u); return (s.atk * 1.1 + s.def + s.maxHp * 0.15) * (0.35 + 0.65 * u.hp / s.maxHp); };
  const foesNear = (g, pid, x, y, r) => g.units.filter(o => G.enemy(g, o.owner, pid) && !o.frozen && U.dist(o.x, o.y, x, y) <= r && G.stats(g, o).atk > 0 && !G.hidden(g, pid, o));
  // what every enemy that can reach (x, y) next turn could do to u standing there
  function threatAt(g, u, x, y, foes) {
    const ox = u.x, oy = u.y; u.x = x; u.y = y;
    let dmg = 0, n = 0;
    for (const o of foes) {
      const os = G.stats(g, o);
      if (U.dist(o.x, o.y, x, y) > os.mv + os.rng + (os.ab.has('dash') ? 1 : 0)) continue;
      dmg += G.forces(g, o, u).dmg; n++;
    }
    u.x = ox; u.y = oy;
    return { dmg, n };
  }
  // below this share of health a unit pulls back to heal; the leader sooner than anyone
  const hurtLine = (g, u) => { const sk = skillOf(g, u.owner); return isLeader(u) ? Math.max(0.6, sk.retreat + 0.1) : sk.retreat; };
  // pulled back to heal, and staying back until mostly mended (berserkers fight on)
  function mending(g, u) {
    const s = G.stats(g, u);
    if (u.hp >= s.maxHp * 0.85) { if (u.mend) delete u.mend; return false; }
    if (u.mend) return true;
    if (s.ab.has('berserk') && !isLeader(u)) return false;
    if (u.hp < s.maxHp * hurtLine(g, u)) { u.mend = 1; return true; }
    return false;
  }
  // this turn's war plan: which city to take, where to gather, whether to go by sea, who guards the leader
  const PLANS = new WeakMap();
  const planOf = (g, pid) => { const m = PLANS.get(g); return (m && m[pid]) || { guards: new Set() }; };
  function makePlan(g, pid) {
    const sk = skillOf(g, pid), pers = persOf(g, pid), w = g.map.w, h = g.map.h, me = g.players[pid];
    const plan = { leader: null, guards: new Set(), target: null };
    const mine = g.units.filter(u => u.owner === pid);
    // the leader, and one or two sturdy units to stand beside it when enemies are close
    const ld = mine.find(isLeader);
    if (ld && sk.danger >= 0.7) {
      plan.leader = ld.id;
      const foes = foesNear(g, pid, ld.x, ld.y, 5);
      if (foes.length) {
        const cand = mine.filter(u => u !== ld && !u.boat && !isSiege(g, u) && !u.mend && G.stats(g, u).def >= 1 && G.stats(g, u).atk > 0 && U.dist(u.x, u.y, ld.x, ld.y) <= 6)
          .sort((a, b) => (G.stats(g, b).ab.has('guard') - G.stats(g, a).ab.has('guard')) || U.dist(a.x, a.y, ld.x, ld.y) - U.dist(b.x, b.y, ld.x, ld.y));
        for (const u of cand.slice(0, foes.length >= 3 ? 2 : 1)) plan.guards.add(u.id);
      }
    }
    if (sk.smart < 0.6) return plan; // the easiest AIs still trickle in one by one
    const myC = g.cities.filter(c => c.owner === pid);
    if (!myC.length) return plan;
    // land we can walk to from our cities (swimmers wade the shallows too)
    const wade = G.trait(g, pid) === 'amphibious';
    const land = new Uint8Array(w * h), q = [];
    for (const c of myC) { land[c.y * w + c.x] = 1; q.push(c.y * w + c.x); }
    for (let qi = 0; qi < q.length; qi++) { const i = q[qi]; for (const [a, b] of U.neighbors(i % w, (i / w) | 0, w, h)) { const j = b * w + a, t = g.map.tiles[j]; if (!land[j] && (G.isLand(t) || (wade && t.t === 'water'))) { land[j] = 1; q.push(j); } } }
    const canSail = G.has(g, pid, 'fishing'), doc = docOf(g, pid), top = doc.focus === 'leader' ? runaway(g, pid) : null;
    const sch = me.aimem && me.aimem.scheme && me.aimem.scheme.stage === 'mass' ? me.aimem.scheme : null;
    const myPow = G.power(g, pid) + 4, myFam = SL.FACTIONS[me.faction].cat;
    let best = null, bv = 1e9;
    for (const c of g.cities) {
      // a plot under way: the army gathers against the friend it means to betray
      if (sch ? c.owner !== sch.q : (c.owner < 0 || c.owner === pid || !G.enemy(g, c.owner, pid))) continue;
      if (!G.explored(g, pid, c.x, c.y)) continue;
      if (g.flags && g.flags.diplomacy !== false && !G.met(g, pid, c.owner)) continue;
      const byLand = !!land[c.y * w + c.x];
      if (!byLand && !canSail) continue;
      const d = Math.min(...myC.map(m => U.dist(m.x, m.y, c.x, c.y)));
      const defs = g.units.filter(o => o.owner === c.owner && U.dist(o.x, o.y, c.x, c.y) <= 2).length;
      let v = d * (byLand ? 1 : 1.5 - pers.naval) + (c.walls ? 2.5 : 0) + defs * 1.2 - c.level * 0.3 - (me.aimem && me.aimem.siege && me.aimem.siege.id === c.id ? 3 : 0);
      // each doctrine's favourite prey
      if (doc.focus === 'weak') v += U.clamp((G.power(g, c.owner) + 4) / myPow, 0.3, 3) * 2 - 2;
      else if (doc.focus === 'rich') v -= c.level * 0.5 + (c.capital ? 1.5 : 0);
      else if (doc.focus === 'revenge') v -= Math.min(4, Math.max(0, -memScore(g, pid, c.owner)) * 0.3);
      else if (doc.focus === 'leader' && top === c.owner) v -= 3;
      else if (doc.focus === 'faith' && SL.FACTIONS[g.players[c.owner].faction].cat !== myFam) v -= 2;
      else if (doc.focus === 'coast' && U.neighbors(c.x, c.y, w, h).some(([a, b]) => G.isWater(G.T(g, a, b)))) v -= 1.5;
      if (v < bv) { bv = v; best = { c, byLand }; }
    }
    if (!best) { if (me.aimem) delete me.aimem.siege; return plan; }
    const c = best.c, ci = c.y * w + c.x;
    // how much it takes: the defenders, the walls and the city itself, by this faction's patience
    const defStr = g.units.filter(o => o.owner === c.owner && U.dist(o.x, o.y, c.x, c.y) <= 2).reduce((a, o) => a + strength(g, o) * (o.x === c.x && o.y === c.y ? (c.walls ? 2.2 : 1.5) : 1), 0) + 3 + c.level;
    const patience = U.clamp((1 + pers.def * 0.08 - pers.plunder * 0.15 + (sk.plan ? 0.1 : -0.15)) * doc.patience * (sch ? 1.15 : 1), 0.5, 1.8);
    const need = defStr * patience;
    const near = mine.filter(u => !isLeader(u) && G.stats(g, u).atk > 0 && !u.mend && U.dist(u.x, u.y, c.x, c.y) <= 4);
    const hasSiege = near.some(u => isSiege(g, u));
    const force = near.reduce((a, u) => a + strength(g, u) * (c.walls && isSiege(g, u) ? 1.4 : 1), 0);
    me.aimem = me.aimem || {};
    if (!me.aimem.siege || me.aimem.siege.id !== c.id) me.aimem.siege = { id: c.id, t: g.turn };
    const waited = g.turn - me.aimem.siege.t;
    let ready = (force >= need && (!c.walls || hasSiege || force >= need * 1.4 || !sk.plan)) || waited >= 7;
    if (sch) { sch.force = force; sch.need = need; sch.city = c.id; ready = false; } // no blow falls until the mask comes off
    const T = plan.target = { id: c.id, x: c.x, y: c.y, walls: !!c.walls, owner: c.owner, ready, need, force, sea: !best.byLand, scheme: !!sch };
    if (best.byLand) {
      // a gathering point three steps short of the walls, on our side, in cover if possible
      let sb = 1e9;
      g.map.tiles.forEach((t, i) => {
        const x = i % w, y = (i / w) | 0, d = U.dist(x, y, c.x, c.y);
        if (d < 2 || d > 4 || !land[i] || t.city >= 0 || (t.t === 'mountain' && !G.canClimb(g, pid))) return;
        const o = G.unitAt(g, x, y); if (o && o.owner !== pid) return;
        const v = Math.abs(d - 3) * 1.5 + Math.min(...myC.map(m => U.dist(m.x, m.y, x, y))) + (t.t === 'forest' || t.t === 'mountain' ? -0.6 : 0) + (G.terrOwner(g, t) === c.owner ? (sch ? 4 : 0.5) : 0);
        if (v < sb) { sb = v; T.stage = [x, y]; }
      });
    } else {
      // over the sea: muster at our port nearest the target, then sail together and land beside it
      let pb = 1e9;
      g.map.tiles.forEach((t, i) => { if (t.imp === 'port' && G.terrOwner(g, t) === pid) { const d = U.dist(i % w, (i / w) | 0, c.x, c.y); if (d < pb) { pb = d; T.port = [i % w, (i / w) | 0]; } } });
      let lb = 1e9;
      for (let i = 0; i < w * h; i++) {
        const x = i % w, y = (i / w) | 0, t = g.map.tiles[i], d = U.dist(x, y, c.x, c.y);
        if (d > 2 || !G.isLand(t) || (t.t === 'mountain' && !G.canClimb(g, pid))) continue;
        if (!U.neighbors(x, y, w, h).some(([a, b]) => G.isWater(G.T(g, a, b)))) continue;
        const o = G.unitAt(g, x, y); if (o && o.owner !== pid) continue;
        const v = (d === 0 ? 0.5 : d) + (T.port ? U.dist(x, y, T.port[0], T.port[1]) * 0.1 : 0);
        if (v < lb) { lb = v; T.landing = [x, y]; }
      }
      // the target's own island: once ashore there, units fight on foot
      const shore = T.shore = new Uint8Array(w * h), q2 = [ci]; shore[ci] = 1;
      for (let qi = 0; qi < q2.length; qi++) { const i = q2[qi]; for (const [a, b] of U.neighbors(i % w, (i / w) | 0, w, h)) { const j = b * w + a, t = g.map.tiles[j]; if (!shore[j] && (G.isLand(t) || (wade && t.t === 'water'))) { shore[j] = 1; q2.push(j); } } }
      T.fleet = mine.filter(u => u.boat && !land[u.y * w + u.x] && G.isWater(G.T(g, u.x, u.y))).length;
      T.mustered = T.port ? mine.filter(u => !u.boat && G.stats(g, u).atk > 0 && !isLeader(u) && U.dist(u.x, u.y, T.port[0], T.port[1]) <= 2).length : 0;
      T.needN = U.clamp(Math.ceil(need / 5.5), 2, 5);
      T.launch = (me.aimem.siege.launched && T.fleet > 0) || T.fleet >= T.needN || (T.fleet >= 2 && T.mustered === 0) || waited >= 9;
      me.aimem.siege.launched = T.launch; // once under way, the fleet sails on
    }
    return plan;
  }
  function resetPlan(g, pid) {
    let m = PLANS.get(g); if (!m) PLANS.set(g, m = {});
    return (m[pid] = makePlan(g, pid));
  }
  AI.planOf = planOf;

  function bestAttack(g, u) {
    const targets = G.attackTargets(g, u);
    if (!targets.length) return null;
    const s = G.stats(g, u);
    let best = null, bs = -1e9;
    for (const t of targets) {
      let sc;
      if (s.ab.has('convert')) sc = unitValue(g, t) * 2 + 3;
      else {
        const pv = G.preview(g, u, t);
        const sk = skillOf(g, u.owner), ts = G.stats(g, t);
        if (sk.danger >= 0.7) {
          // the leader never trades a fatal or crippling blow; the wounded only strike when it is safe or it finishes the job
          if (isLeader(u) && (pv.dies || (!pv.kills && u.hp - pv.ret < s.maxHp * 0.35))) continue;
          if (isLeader(u) && pv.kills && s.rng === 1 && !s.ab.has('stiff')) { // a kill carries it forward: not into a trap
            const foes = foesNear(g, u.owner, t.x, t.y, 6).filter(o => o !== t);
            if (foes.length && threatAt(g, u, t.x, t.y, foes).dmg >= u.hp - pv.ret) continue;
          }
          if (u.mend && !pv.kills && pv.ret > u.hp * 0.3) continue;
        }
        sc = pv.dmg * 1.2 - pv.ret * 0.9 + (pv.kills ? 6 + unitValue(g, t) + sk.finish : 0) - (pv.dies ? 8 + unitValue(g, u) + sk.finish : 0);
        sc += sk.focus * (1 - t.hp / ts.maxHp); // pile onto the wounded
        if (unitValue(g, t) >= 16) sc += 1 + sk.focus * 0.5; // and onto leaders and great beasts, the real danger
        if (G.T(g, t.x, t.y).city >= 0) sc += 3; // pressure units in cities
        if (s.ab.has('splash')) sc += g.units.filter(o => G.enemy(g, o.owner, u.owner) && U.dist(o.x, o.y, t.x, t.y) === 1).length * 2;
      }
      if (sc > bs) { bs = sc; best = t; }
    }
    return bs > 0.5 ? best : null;
  }

  function goals(g, u, pid) {
    const f = G.F(g, pid), out = [], s = G.stats(g, u), agg = aggOf(g, pid), sk = skillOf(g, pid), pers = persOf(g, pid);
    const w = g.map.w;
    const myCities = g.cities.filter(c => c.owner === pid);
    const plan = planOf(g, pid), T = plan.target;
    // a leader in mortal danger falls back like the wounded do
    const alarm = isLeader(u) && sk.danger >= 0.7 && (() => { const f = foesNear(g, pid, u.x, u.y, 8); return f.length && threatAt(g, u, u.x, u.y, f).dmg >= u.hp * 0.7; })();
    // pulled back to heal: head for a free city of ours (or a healer), and nothing else
    const pressOn = u.boat && T && T.sea && T.launch && u.hp >= s.maxHp * 0.3 && G.isWater(G.T(g, u.x, u.y)); // a landing under way does not turn back for scratches
    if (pressOn && u.mend) delete u.mend;
    if (!pressOn && (alarm || mending(g, u)) && myCities.length) {
      for (const c of myCities) {
        if (!G.unitAt(g, c.x, c.y) || (c.x === u.x && c.y === u.y)) out.push([c.x, c.y, isLeader(u) ? 40 : 30]);
        else for (const [a, b] of U.neighbors(c.x, c.y, w, g.map.h)) if (G.isLand(G.T(g, a, b)) && G.terrOwner(g, G.T(g, a, b)) === pid && (!G.unitAt(g, a, b) || (a === u.x && b === u.y))) out.push([a, b, isLeader(u) ? 34 : 24]);
      }
      for (const o of g.units) if (o.owner === pid && o !== u && G.stats(g, o).ab.has('heal')) for (const [a, b] of U.neighbors(o.x, o.y, w, g.map.h)) if (G.isLand(G.T(g, a, b)) && !G.unitAt(g, a, b)) out.push([a, b, 26]);
      if (out.length) return out;
    }
    // a bodyguard keeps to the leader's side while enemies are near
    if (plan.guards.has(u.id)) {
      const L = G.unit(g, plan.leader);
      if (L) { for (const [a, b] of U.neighbors(L.x, L.y, w, g.map.h)) if (G.isLand(G.T(g, a, b))) out.push([a, b, 48]); return out; }
    }
    // the sea road: march to the port, embark, wait for the fleet, then sail to the landing together
    if (T && T.sea && s.atk > 0 && !isLeader(u) && T.port) {
      const onTheirShore = !u.boat && T.shore[u.y * w + u.x];
      if (u.boat && G.isWater(G.T(g, u.x, u.y))) {
        if (T.launch) { if (T.landing) out.push([T.landing[0], T.landing[1], 52]); out.push([T.x, T.y, 50]); }
        else for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { // wait off the port, leaving it free for the next to board
          const a = T.port[0] + dx, b = T.port[1] + dy;
          if ((dx || dy) && a >= 0 && b >= 0 && a < w && b < g.map.h && G.isWater(G.T(g, a, b)) && (!G.unitAt(g, a, b) || (a === u.x && b === u.y))) out.push([a, b, 40 - Math.max(Math.abs(dx), Math.abs(dy))]);
        }
        return out;
      }
      if (!onTheirShore && !u.boat) {
        if (U.dist(u.x, u.y, T.port[0], T.port[1]) <= 2 && !G.unitAt(g, T.port[0], T.port[1])) out.push([T.port[0], T.port[1], 46]);
        else for (const [a, b] of U.neighbors(T.port[0], T.port[1], w, g.map.h)) if (G.isLand(G.T(g, a, b))) out.push([a, b, 38]);
      }
    }
    g.map.tiles.forEach((t, i) => {
      const x = i % w, y = (i / w) | 0;
      if (!G.explored(g, pid, x, y)) return;
      if (t.village) out.push([x, y, (34 + f.ai.exp * 12) * (0.7 + 0.3 * pers.explore)]);
      else if (t.ruin) out.push([x, y, 18 * (0.6 + 0.4 * pers.explore)]);
      else if (t.camp && s.atk > 0) out.push([x, y, (16 + agg * 6) * (0.6 + 0.4 * pers.plunder)]);
      else if (t.city >= 0) {
        const c = G.city(g, t.city);
        if (c.owner >= 0 && G.enemy(g, c.owner, pid)) {
          let v = 26 + agg * 26 - (c.walls ? 6 : 0);
          const dd = U.dist(u.x, u.y, x, y);
          if (T && T.id === c.id && !T.sea) {
            // the chosen siege: gather first, then go in together, engines behind the line
            if (!T.ready && dd > 2) {
              v *= 0.35;
              if (T.stage && !isLeader(u)) out.push([T.stage[0], T.stage[1], isSiege(g, u) ? 48 : 44]);
            } else if (T.ready) {
              v += 22;
              if (isSiege(g, u)) { for (const [a, b] of U.neighbors(x, y, w, g.map.h)) for (const [a2, b2] of U.neighbors(a, b, w, g.map.h)) if (U.dist(a2, b2, x, y) === 2 && G.isLand(G.T(g, a2, b2))) out.push([a2, b2, 50]); v *= 0.5; }
            }
            if (isLeader(u) && !T.ready) v *= 0.5;
          } else if (T && dd > 3) v *= 0.7; // one siege at a time
          // the best AIs mass up before a siege instead of trickling in one by one
          if (sk.coord) { const near = g.units.filter(o => o.owner === pid && U.dist(o.x, o.y, x, y) <= 3).length; v += Math.min(3, near) * 4 - 6; }
          if (pers.def > 2 && dd > 4) v *= 0.6;
          out.push([x, y, v]);
        }
      }
    });
    if (T && T.scheme && T.stage && s.atk > 0 && !u.boat && !isLeader(u) && !(G.T(g, u.x, u.y).city >= 0 && u.id % 3 === 0)) out.push([T.stage[0], T.stage[1], isSiege(g, u) ? 34 : 30]);
    if (s.atk > 0) for (const o of g.units) if (G.enemy(g, o.owner, pid) && !G.hidden(g, pid, o)) {
      const near = myCities.some(c => U.dist(c.x, c.y, o.x, o.y) <= 3);
      if (o.owner < 0) { out.push([o.x, o.y, (near ? 24 : 8) - o.hp * 0.3]); continue; }
      out.push([o.x, o.y, (near ? 30 : 10 + agg * 14) - o.hp * 0.3]);
    }
    // exploration frontier
    let frontier = 0;
    for (let i = 0; i < g.map.tiles.length && frontier < 40; i += 1 + ((G.rand(g) * 3) | 0)) {
      const x = i % w, y = (i / w) | 0;
      if (!G.explored(g, pid, x, y) && U.neighbors(x, y, w, g.map.h).some(([a, b]) => G.explored(g, pid, a, b))) { out.push([x, y, 12 * pers.explore]); frontier++; }
    }
    // defend threatened cities
    for (const c of myCities) {
      const threat = g.units.filter(o => G.enemy(g, o.owner, pid) && U.dist(o.x, o.y, c.x, c.y) <= 2).length;
      if (threat && !G.unitAt(g, c.x, c.y)) out.push([c.x, c.y, 28 + threat * 6 * (pers.def > 2 ? 1.5 : 1)]);
    }
    return out;
  }

  function chooseMove(g, u, pid, smart) {
    const targets = G.moveTargets(g, u);
    if (!targets.size) return null;
    const s = G.stats(g, u), w = g.map.w;
    // stay inside a city under threat
    const here = G.cityAt(g, u.x, u.y);
    if (here && here.owner === pid && g.units.some(o => G.enemy(g, o.owner, pid) && U.dist(o.x, o.y, u.x, u.y) <= 2) && s.def >= 1 && !G.attackTargets(g, u).length) {
      if (G.rand(g) < 0.85) return null;
    }
    const sk = skillOf(g, pid), leader = isLeader(u), mend = mending(g, u);
    // weigh what the enemy could do to us at each spot (the leader and the wounded above all)
    const T = planOf(g, pid).target, invading = u.boat && T && T.sea && T.shore;
    const foes = sk.danger >= 0.7 ? foesNear(g, pid, u.x, u.y, s.mv + 7) : [];
    const careful = foes.length && (leader || mend || ((s.def < 1.5 || sk.danger >= 1.1) && !(invading && T.launch)));
    const risk = (x, y) => {
      if (!careful) return 0;
      const th = threatAt(g, u, x, y, foes), lethal = th.dmg >= u.hp;
      if (leader) return (lethal ? 20 : 0) + th.dmg / u.hp * 4 - Math.min(2, g.units.filter(o => o.owner === pid && o !== u && U.dist(o.x, o.y, x, y) === 1).length) * 0.4;
      if (mend) return (lethal ? 8 : 0) + th.dmg / u.hp * 3;
      return lethal ? 2.5 * sk.danger : 0;
    };
    // resting to heal on safe ground of our own
    if (mend && !u.boat && (here && here.owner === pid || G.terrOwner(g, G.T(g, u.x, u.y)) === pid) && (!foes.length || threatAt(g, u, u.x, u.y, foes).dmg < u.hp * 0.5)) return null;
    // an invasion fleet only goes ashore on the target's island
    if (invading) for (const [k, tg] of targets) if (G.isLand(G.T(g, tg.x, tg.y)) && !T.shore[k]) targets.delete(k);
    if (!targets.size) return null;
    // a fleet keeps together: ships out in front wait for the stragglers
    if (u.boat && T && T.sea && T.launch && G.isWater(G.T(g, u.x, u.y))) {
      const fleet = g.units.filter(o => o.owner === pid && o.boat && G.isWater(G.T(g, o.x, o.y)));
      const far = Math.max(...fleet.map(o => U.dist(o.x, o.y, T.x, T.y)));
      if (U.dist(u.x, u.y, T.x, T.y) < far - 2 && U.dist(u.x, u.y, T.x, T.y) > 3) return null;
    }
    if (!leader && !invading && G.rand(g) > smart) { // a careless move, but not a careless provocation
      const all = [...targets.values()], arr = all.filter(t => t.trespass == null);
      if (!arr.length) return null;
      return arr[(G.rand(g) * arr.length) | 0];
    }
    const gl = goals(g, u, pid);
    if (!gl.length) return null;
    const fromMe = field(g, u, [[u.x, u.y]]);
    let bestG = null, bv = -1e9;
    for (const [x, y, v] of gl) {
      const d = fromMe[y * w + x];
      if (d >= 1e9) continue;
      const sc = v - d * 2.2;
      if (sc > bv) { bv = sc; bestG = [x, y]; }
    }
    if (!bestG) return null;
    const toG = field(g, u, [bestG]);
    let best = null, bs = toG[u.y * w + u.x] + risk(u.x, u.y) - 0.01;
    // stepping onto land with no leave to enter provokes its owner: only those spoiling for a fight do it lightly
    const pen = {};
    for (const tg of targets.values()) if (tg.trespass != null && pen[tg.trespass] == null) {
      const q = tg.trespass, pp = persOf(g, pid), spoiling = (pp.war > 0.3 && ratio(g, pid, q) > 1.25) || (g.players[pid].aimem && g.players[pid].aimem.target === q);
      pen[q] = spoiling ? 0.5 : 4 + pp.honour * 5;
    }
    for (const tg of targets.values()) {
      const i = tg.y * w + tg.x;
      let sc = toG[i];
      if (tg.trespass != null) sc += pen[tg.trespass];
      const t = g.map.tiles[i];
      if (t.village || (t.city >= 0 && G.city(g, t.city).owner !== pid)) sc -= 3;
      if (t.t === 'forest' || t.t === 'mountain') sc -= 0.3;
      // avoid ending next to many enemies when fragile
      const danger = g.units.filter(o => G.enemy(g, o.owner, pid) && U.dist(o.x, o.y, tg.x, tg.y) <= G.stats(g, o).rng + 1).length;
      sc += danger * (s.def < 1.5 ? 0.8 : 0.3) * sk.danger + risk(tg.x, tg.y);
      if (sc < bs) { bs = sc; best = tg; }
    }
    return best;
  }

  // the measure of this player's unfulfilled champion oath (null once sworn)
  const oathKind = (g, pid) => { const p = g.players[pid]; if (p.oath != null || !SL.oathOf) return null; const o = SL.oathIn(g, p.faction); return o ? o.kind : null; };
  const OATH_TECH = { farms: ['farming', 9], mines: ['mining', 6], shrines: ['rites', 6], ports: ['fishing', 5], walls: ['wallcraft', 12], roads: ['roads', 5], rangedKills: ['archery', 8], mountedKills: ['riding', 8] };
  function techValue(g, pid, tech) {
    const T = SL.TECHS[tech], f = G.F(g, pid), w = g.map.w, pers = persOf(g, pid), nav = navOf(g, pid);
    let v = 0;
    if (T.endgame) return tech === 'asc_doomsday' ? 10 + aggOf(g, pid) * 8 : tech === 'asc_apex' ? 9 + pers.wonder * 3 : 10;
    const own = g.map.tiles.filter(t => G.terrOwner(g, t) === pid && t.city < 0);
    const cnt = pred => own.filter(pred).length;
    const myC = g.cities.filter(c => c.owner === pid);
    { const ok = oathKind(g, pid), ot = ok && OATH_TECH[ok];
      if (ot && (T.replaces || tech) === ot[0]) v += ot[1];
      if (ok === 'walls' && (T.replaces || tech) === 'masonry') v += 4;
      if (ok === 'techs') v += 4 / T.tier; }
    switch (T.replaces || tech) {
      case 'husbandry': case 'warcraft': case 'bronzework': case 'tracking': v += 2 + f.ai.agg * 2.5; break;
      case 'leadership': case 'conquest': v += 2 + f.ai.agg * 3; break;
      case 'espionage': case 'mechanics': case 'siegecraft': case 'alchemy': case 'aeronautics': v += 1.5 + f.ai.agg * 2; break;
      case 'steelworking': v += 2 + f.ai.agg * 2 + g.units.filter(u => u.owner === pid).length * 0.3; break;
      case 'commerce': v += cnt(t => t.imp === 'market') * 2 + (pers.trade - 1) * 2; break;
      case 'herbalism': v += 2 + g.units.filter(u => u.owner === pid).length * 0.2; break;
      case 'granaries': v += myC.length * 2.2; break;
      case 'theology': v += Math.min(4, cnt(t => t.imp === 'shrine')) * 2 + (pers.faith - 1) * 2; break;
      case 'festivals': v += myC.filter(c => c.level >= 3).length * 2; break;
      case 'fortification': v += (1 + myC.filter(c => c.walls).length) * Math.max(0.6, pers.def * 0.6); break;
      case 'wallcraft': v += 0.5 + Math.min(4, g.units.filter(o => o.owner !== pid && o.owner >= 0 && G.enemy(g, o.owner, pid) && myC.some(c => U.dist(c.x, c.y, o.x, o.y) <= 4)).length) * 1.2 + (pers.walls - 1) * 2.5; break;
      case 'woodcraft': v += cnt(t => t.t === 'forest') * 0.3 + 1; break;
      case 'wildlore': v += 1 + g.units.filter(u => u.owner === pid && G.stats(g, u).rng >= 2).length; break;
      case 'shipwright': case 'admiralty': case 'broadsides': v += nav * 4; break;
      case 'pearldiving': v += Math.min(4, cnt(t => t.imp === 'port')) * 2; break;
      case 'tidemastery': v += nav * 2.5; break;
      case 'gathering': v += cnt(t => t.res === 'fruit') * 3; break;
      case 'hunting': v += cnt(t => t.res === 'game') * 3; break;
      case 'fishing': v += cnt(t => t.res === 'fish') * 3 + cnt(t => t.t === 'water') * 0.3 + nav * 3; break;
      case 'farming': v += cnt(t => t.res === 'crop') * 4; break;
      case 'mining': v += cnt(t => t.res === 'ore') * 4; break;
      case 'climbing': v += cnt(t => t.t === 'mountain') * 0.8 + 1; break;
      case 'forestry': v += cnt(t => t.t === 'forest' && !t.res) * 1.2; break;
      case 'riding': v += 4 + f.ai.agg * 3; break;
      case 'archery': v += 4; break;
      case 'masonry': v += 2 + f.ai.agg; break;
      case 'smithing': v += 5 + f.ai.agg * 3 + cnt(t => t.imp === 'mine') * 3; break;
      case 'chivalry': v += 4 + f.ai.agg * 4; break;
      case 'engineering': v += 2 + f.ai.agg * 2; break;
      case 'sailing': v += nav * 6 + (myC.length > 1 && g.map.tiles.some(t => t.imp === 'port' && G.terrOwner(g, t) === pid) ? 3 : 0); break; // sea trade routes
      case 'navigation': v += nav * 5; break;
      case 'aquaculture': v += nav * 2 + cnt(t => G.isWater(t)) * 0.2; break;
      case 'rites': v += 2 * pers.faith + (f.trait === 'sanctified' ? 5 : 0); break;
      case 'mysticism': v += 2 * pers.faith + (f.trait === 'zealots' ? 5 : 0); break;
      case 'milling': v += cnt(t => t.imp === 'farm') * 2; break;
      case 'carpentry': v += cnt(t => t.imp === 'hut') * 1.5; break;
      case 'barter': v += own.filter(t => t.imp).length * 0.6; break;
      case 'harbors': v += cnt(t => t.imp === 'port') * 1.5; break;
      default: v += 1.5;
    }
    if ((T.replaces || tech) === 'roads') { // cities that a road would join to the capital for trade
      const hub = G.tradeHub(g, pid), links = G.tradeLinks(g, pid);
      if (hub) v += myC.filter(c => c !== hub && !links.has(c.id) && U.dist(c.x, c.y, hub.x, hub.y) <= 6).length * 1.6 * (0.6 + 0.4 * pers.trade);
    }
    { // what the current war plan calls for: engines for walls, boats for a landing
      const tg = planOf(g, pid).target, base = T.replaces || tech;
      if (tg && tg.walls && (base === 'engineering' || base === 'siegecraft')) v += 3;
      if (tg && tg.sea && (base === 'fishing' || base === 'sailing')) v += 3;
    }
    const mil = pers.mil;
    if (mil && ['riding', 'archery', 'smithing', 'chivalry', 'masonry', 'husbandry', 'warcraft', 'bronzework', 'siegecraft', 'steelworking'].includes(T.replaces || tech)) v += mil;
    if (T.faction) v += 3; // the faction's own exclusive tech
    if (T.building) v += 3; // it unlocks the faction's own building
    if (f.uniqueB.tech === tech || (T.replaces && f.uniqueB.tech === T.replaces)) v += 5;
    if (f.uniqueA.tech === tech) v += 3;
    // hazard: islands need boats
    if (tech === 'fishing' && !own.some(() => true)) v += 2;
    return v;
  }

  // road tiles that would join an unlinked city to the trade network, shortest gap first
  function roadGaps(g, pid) {
    const out = new Map(), hub = G.tradeHub(g, pid);
    if (!hub || !G.has(g, pid, 'roads')) return out;
    const w = g.map.w, h = g.map.h, links = G.tradeLinks(g, pid), T = g.map.tiles;
    const net = new Set([hub.y * w + hub.x]);
    for (let i = 0; i < T.length; i++) if (T[i].road && G.terrOwner(g, T[i]) === pid) net.add(i);
    for (const c of g.cities) {
      if (c.owner !== pid || c === hub || links.has(c.id)) continue;
      // cheapest path from the city to the road network, over land we may pave (existing road costs nothing)
      const d = new Float32Array(w * h).fill(1e9), prev = new Int32Array(w * h).fill(-1), q = [c.y * w + c.x];
      d[q[0]] = 0; let goal = -1;
      for (let qi = 0; qi < q.length && goal < 0; qi++) {
        const i = q[qi];
        for (const [a, b] of U.neighbors(i % w, (i / w) | 0, w, h)) {
          const j = b * w + a, t = T[j];
          if (!G.isLand(t) || t.t === 'mountain') continue;
          const own = t.road || t.city >= 0 || G.roadOk(g, pid, a, b);
          if (!own) continue;
          const nd = d[i] + (t.road || t.city >= 0 ? 0.2 : 1);
          if (nd < d[j] - 1e-6 && nd <= 8) { d[j] = nd; prev[j] = i; q.push(j); if (net.has(j) || (t.city >= 0 && links.has(t.city))) { goal = j; break; } }
        }
      }
      if (goal < 0) continue;
      const gap = []; for (let j = prev[goal]; j >= 0 && j !== c.y * w + c.x; j = prev[j]) if (!T[j].road && T[j].city < 0) gap.push(j);
      const worth = 1 + (c.level >= 4 ? 1 : 0);
      for (const j of gap) out.set(j, Math.max(out.get(j) || 0, worth / Math.max(1, gap.length)));
    }
    return out;
  }
  function spend(g, pid, smart) {
    const p = g.players[pid], f = G.F(g, pid), w = g.map.w;
    const myCities = g.cities.filter(c => c.owner === pid);
    const myUnits = g.units.filter(u => u.owner === pid);
    const enemyNear = g.units.filter(o => G.enemy(g, o.owner, pid) && myCities.some(c => U.dist(c.x, c.y, o.x, o.y) <= 4)).length;
    const pers = persOf(g, pid), sk = skillOf(g, pid), plan = planOf(g, pid);
    const atWar = g.players.some(q => q.alive && q.id !== pid && G.met(g, pid, q.id) && G.relState(g, pid, q.id) === 'war');
    const armyTarget = (myCities.length * (1.2 + aggOf(g, pid)) + enemyNear * 1.5 + 1) * pers.army;
    const cands = [];
    // tile actions
    const foes = G.has(g, pid, 'wallcraft') ? g.units.filter(o => o.owner !== pid && (o.owner < 0 || G.enemy(g, o.owner, pid))) : [];
    let walls = 0; const ok = oathKind(g, pid);
    const gaps = roadGaps(g, pid);
    g.map.tiles.forEach((t, i) => {
      if (t.terr < 0 && t.res !== 'leviathan') return;
      const x = i % w, y = (i / w) | 0;
      const own = G.terrOwner(g, t) === pid;
      if (!own && t.res !== 'leviathan') return;
      for (const a of G.tileActions(g, pid, x, y)) {
        if (!a.tech || G.has(g, pid, a.tech)) {
          let v = 0;
          const c = G.city(g, t.terr);
          if (a.id === 'harvest') v = t.res === 'leviathan' ? 6 : 3.2;
          else if (a.id === 'farm' || a.id === 'mine') v = 5.5;
          else if (a.id === 'hut') v = 2.4;
          else if (a.id === 'road') { const r = gaps.get(i); if (!r) continue; v = r * 9 * (0.6 + 0.4 * pers.trade); } // pave the way for a trade route
          else if (a.id === 'port') v = 2 + navOf(g, pid) * 4 + (plan.target && plan.target.sea && !plan.target.port ? Math.max(0, 9 - U.dist(x, y, plan.target.x, plan.target.y) * 0.4) : 0);
          else if (['mill', 'sawmill', 'forge'].includes(a.id)) { const d = SL.BUILDINGS[a.id]; v = U.neighbors(x, y, w, g.map.h).filter(([q, r]) => G.T(g, q, r).imp === d.near).length * d.per * 2.6; }
          else if (a.id === 'market' || a.id === 'customs') v = U.neighbors(x, y, w, g.map.h).filter(([q, r]) => G.T(g, q, r).imp).length * 1.8 * (0.7 + 0.3 * pers.trade);
          else if (a.id === 'shrine') v = (f.trait === 'sanctified' ? 4 : 1.2) * pers.faith;
          else if (a.id.startsWith('mon:')) v = (a.id === 'mon:apex' ? 16 : 9) * (0.7 + 0.3 * pers.wonder) + (c && c.pop + SL.MONUMENT_POP >= G.cityNeed(g, c) ? 2 : 0);
          else if (a.id === 'clear') { if (ok === 'forests') continue; v = 0.5; }
          else if (a.id === 'grow' && ok === 'forests') v = 3.5;
          else if (a.id === 'wall') { // wall off the border where the enemy is pressing
            if (walls >= (pers.walls >= 2 ? 4 : 2)) continue;
            const near = foes.filter(o => U.dist(o.x, o.y, x, y) <= 3).length;
            // wall-lovers also close the border where another faction's land begins, enemy or not
            const facing = pers.walls >= 2 && U.neighbors(x, y, w, g.map.h).some(([q, r]) => { const o = G.terrOwner(g, G.T(g, q, r)); return o >= 0 && o !== pid; });
            if (!near && ok !== 'walls' && !facing) continue;
            v = (1.6 + near * 1.4 + (facing ? 1 : 0) + (ok === 'walls' ? 3 : 0)) * pers.walls; walls++;
          }
          else continue;
          if (c && c.pop + 1 >= G.cityNeed(g, c)) v += 1.5;
          if (ok && ((ok === 'farms' && a.id === 'farm') || (ok === 'mines' && a.id === 'mine') || (ok === 'shrines' && a.id === 'shrine') || (ok === 'ports' && a.id === 'port'))) v = v * 1.5 + (ok === 'farms' ? 7 : 4);
          if ((ok === 'level' || ok === 'pop') && ['harvest', 'farm', 'mine', 'hut'].includes(a.id)) v += 1.2;
          cands.push({ kind: 'tile', x, y, id: a.id, cost: a.cost, v: v * pers.eco });
        }
      }
    });
    // research
    for (const tech in SL.TECHS) if (G.canResearch(g, pid, tech)) {
      const v = techValue(g, pid, tech) * pers.tech;
      cands.push({ kind: 'tech', id: tech, cost: G.techCost(g, pid, tech), v });
    }
    // training
    for (const c of myCities) {
      if (G.unitAt(g, c.x, c.y)) continue;
      const full = !G.canTrainAt(g, c);
      const opts = G.trainable(g, c).filter(o => !full || o.champion);
      const deficit = Math.max(0, armyTarget - myUnits.length);
      // each unit takes one of the city's places: the fuller the city, the more a place is worth
      const slot = 1.5 + 5 * G.supported(g, c) / G.unitCap(g, c);
      const levies = myUnits.filter(u => SL.LEVY.has(SL.UNITS[u.type].baseType || u.type)).length;
      for (const o of opts) {
        const d = SL.UNITS[o.type];
        const pw = unitPower(d);
        let v = (deficit * 1.6 + (enemyNear ? 4 : 1)) * pw / 6;
        // a champion is worth calling whenever it can be
        if (o.champion) v = Math.max(v, 5 + pw * 0.6) * (enemyNear ? 1.4 : 1) * pers.army;
        const bt = d.baseType || o.type;
        if (bt === 'scout' && myUnits.some(u => (SL.UNITS[u.type].baseType || u.type) === 'scout')) v *= 0.3;
        if ((bt === 'herald' || bt === 'sapper' || bt === 'glider') && myUnits.filter(u => (SL.UNITS[u.type].baseType || u.type) === bt).length >= 2) v *= 0.3;
        if (d.ab.includes('rally') || d.ab.includes('guard')) v *= plan.leader != null && atWar && !myUnits.some(u => G.stats(g, u).ab.has('guard')) ? 1.4 : 0.85;
        // engines to batter down walls
        if (SIEGE.has(bt) && plan.target && plan.target.walls && myUnits.filter(u => isSiege(g, u)).length < 2) v *= 2.2;
        if (pers.def > 2 && (d.def >= 3 || d.rng >= 2)) v *= 1.3;
        // a leader's oath that asks for ranged or mounted victories wants those troops
        if ((ok === 'rangedKills' && d.rng >= 2 && !d.boat) || (ok === 'mountedKills' && G.mounted(d))) v *= 1.6;
        if (SL.LEVY.has(bt) && myUnits.length >= 4 && levies > myUnits.length * 0.5) v *= 0.6;
        cands.push({ kind: 'train', city: c.id, id: o.type, cost: o.cost, rank: o.cost + (o.champion ? 0 : slot), v });
      }
    }
    // city upgrades and production buildings
    const bestHere = new Map();
    const owned = {};
    for (const c of myCities) for (const k of G.cityBuildings(c)) owned[k] = (owned[k] || 0) + 1;
    for (const c of myCities) for (const up of G.cityUpgrades(g, c)) if (up.ok) {
      let v;
      if (up.mil) {
        // worth the best unit it would add over what this city can already train
        if (!bestHere.has(c.id)) bestHere.set(c.id, Math.max(0, ...G.trainable(g, c).map(o => unitPower(SL.UNITS[o.type]))));
        const gain = Math.max(...up.trains.map(t => unitPower(SL.UNITS[t]))) - bestHere.get(c.id) * 0.8;
        const deficit = Math.max(0, armyTarget - myUnits.length);
        v = Math.max(0.3, gain) * (deficit * 0.5 + (enemyNear ? 2 : 1)) / 3 * pers.army;
        if (up.id.startsWith('fb:')) v *= 1.4;
        if (owned[up.id]) v *= 0.35 / owned[up.id];
        if (c.level < 2 && owned[up.id]) v *= 0.5;
      } else v = up.id === 'bastion' ? (enemyNear ? 6 : 0.5 + (pers.def - 1) * 0.8) * pers.def : up.id === 'barracks' ? 1.5 * pers.army : up.id === 'sanctum' ? pers.faith : (navOf(g, pid) > 0.6 ? 2 + navOf(g, pid) : 0.3);
      cands.push({ kind: 'upgrade', city: c.id, id: up.id, cost: up.cost, v });
    }
    // boat upgrades
    for (const u of myUnits) if (u.boat) for (const a of G.unitActions(g, u)) if (a.id.startsWith('boat:') && a.ok) cands.push({ kind: 'unit', uid: u.id, id: a.id, cost: a.cost, v: 3 + navOf(g, pid) * 5 });
    // the faction wonder
    let saveFor = null;
    if (!p.wonderBuilt) for (const c of myCities) {
      const st = G.wonderStatus(g, c);
      if (!st || st.built || c.level < SL.WONDER_LEVEL) continue;
      const cand = { kind: 'wonder', city: c.id, id: 'wonder', cost: SL.WONDER_COST, v: 13 * pers.wonder * (enemyNear ? 0.5 : 1) };
      cands.push(cand);
      // planners save up for it instead of frittering stars away
      if (sk.plan && !st.ok && !enemyNear && p.stars + G.income(g, pid) * 2 >= SL.WONDER_COST && pers.wonder >= 1) saveFor = cand;
      break;
    }
    // the doomsday weapon: strike the strongest enemy city in sight
    if (G.doomCharge && G.doomCharge(g, pid) === 0 && p.stars >= SL.DOOM_COST) {
      const tgt = g.cities.filter(c => c.owner >= 0 && c.owner !== pid && !G.doomOk(g, pid, c)).sort((a, b) => (b.level + (b.capital ? 2 : 0)) - (a.level + (a.capital ? 2 : 0)))[0];
      if (tgt) cands.push({ kind: 'doom', city: tgt.id, id: 'doom', cost: SL.DOOM_COST, v: (22 + tgt.level * 4) * (0.6 + aggOf(g, pid)) });
    }
    cands.sort((a, b) => b.v / Math.max(1, b.rank || b.cost) - a.v / Math.max(1, a.rank || a.cost));
    const saveRatio = saveFor ? saveFor.v / saveFor.cost : 0;
    for (const c of cands) {
      if (c.cost > p.stars || c.v <= 0.3) continue;
      if (saveFor && c !== saveFor && c.v / Math.max(1, c.cost) < saveRatio * 1.15) continue;
      if (G.rand(g) > smart + 0.25) continue;
      let ok = false;
      if (c.kind === 'tile') ok = G.doTileAction(g, pid, c.x, c.y, c.id);
      else if (c.kind === 'tech') ok = G.research(g, pid, c.id);
      else if (c.kind === 'train') ok = !!G.train(g, c.city, c.id);
      else if (c.kind === 'upgrade') ok = G.buyUpgrade(g, c.city, c.id);
      else if (c.kind === 'unit') { const u = G.unit(g, c.uid); ok = u && !!G.doUnitAction(g, u, c.id); }
      else if (c.kind === 'wonder') ok = G.buildWonder(g, c.city);
      else if (c.kind === 'doom') ok = !!G.doomsday(g, pid, c.city);
      if (ok) return c;
    }
    return null;
  }

  AI.turn = function* (g, pid) {
    const smart = skillOf(g, pid).smart;
    resetPlan(g, pid); // weigh this turn's deals against this turn's war plan (a loaded save has no older one)
    for (const ev of diplomacy(g, pid)) yield ev;
    resetPlan(g, pid); // and plan again, now that wars may have begun or ended
    // city rewards
    for (const c of g.cities) if (c.owner === pid) while (c.pending.length) { const k = pickReward(g, c, pid); G.chooseReward(g, c.id, k); yield { type: 'reward', city: c.id, key: k }; }
    // units: capturers first, then ranged, then others
    const order = g.units.filter(u => u.owner === pid).sort((a, b) => (G.canCapture(g, b) - G.canCapture(g, a)) || (G.stats(g, b).rng - G.stats(g, a).rng));
    for (const u0 of order) {
      if (g.over) return;
      const u = G.unit(g, u0.id);
      if (!u || u.owner !== pid) continue;
      if (G.canPromote(u)) G.promote(g, u, pickPromo(g, u));
      if (G.canCapture(g, u)) { const c = G.capture(g, u); yield { type: 'capture', uid: u.id, x: u.x, y: u.y, city: c && c.id }; continue; }
      if (G.T(g, u.x, u.y).ruin) { const r = G.doUnitAction(g, u, 'ruin'); yield { type: 'ruin', uid: u.id, x: u.x, y: u.y, text: r && r.reward }; continue; }
      if (G.T(g, u.x, u.y).camp && G.doUnitAction(g, u, 'raze')) { yield { type: 'raze', uid: u.id, x: u.x, y: u.y }; continue; }
      const s = G.stats(g, u);
      { // standing on an enemy wall with nothing to strike: tear it down so the army behind can pass
        const wt = G.T(g, u.x, u.y);
        if (wt.wall != null && wt.wall !== pid && !u.attacked && !g.units.some(o => G.enemy(g, o.owner, pid) && U.dist(o.x, o.y, u.x, u.y) <= s.rng) && G.unitActions(g, u).some(a => a.id === 'breach' && a.ok)) {
          const r = G.doUnitAction(g, u, 'breach'); yield { type: 'breach', uid: u.id, x: u.x, y: u.y, res: r }; continue;
        }
      }
      if (s.ab.has('heal') && !u.moved && !u.attacked) {
        const need = g.units.filter(o => o.owner === pid && U.dist(o.x, o.y, u.x, u.y) === 1).reduce((a, o) => a + Math.min(4, G.stats(g, o).maxHp - o.hp), 0);
        if (need >= 5) { const r = G.doUnitAction(g, u, 'heal'); yield { type: 'heal', uid: u.id, x: u.x, y: u.y, res: r }; continue; }
      }
      if (s.ab.has('explode') && g.units.filter(o => G.enemy(g, o.owner, pid) && U.dist(o.x, o.y, u.x, u.y) === 1).length >= 2) {
        const x = u.x, y = u.y; const r = G.doUnitAction(g, u, 'explode'); yield { type: 'explode', x, y, res: r }; continue;
      }
      // builders lay roads at home when no enemy is close
      if (s.ab.has('builder') && !u.moved && !u.attacked && G.terrOwner(g, G.T(g, u.x, u.y)) === pid && G.roadSpots(g, u).length >= 3 &&
          !g.units.some(o => G.enemy(g, o.owner, pid) && U.dist(o.x, o.y, u.x, u.y) <= 3)) {
        const r = G.doUnitAction(g, u, 'build'); yield { type: 'build', uid: u.id, x: u.x, y: u.y, res: r }; continue;
      }
      // the leader or a wounded unit standing somewhere deadly gets out first, and strikes from safety if it can
      if ((isLeader(u) || u.mend || mending(g, u)) && !u.moved && skillOf(g, pid).danger >= 0.7) {
        const foes = foesNear(g, pid, u.x, u.y, 8);
        if (foes.length && threatAt(g, u, u.x, u.y, foes).dmg >= u.hp) {
          const mv = chooseMove(g, u, pid, smart);
          if (mv) {
            const fx = u.x, fy = u.y, r = G.move(g, u, mv.x, mv.y);
            if (r) yield { type: 'move', uid: u.id, from: [fx, fy], path: r.path, trample: r.trample };
            const u3 = G.unit(g, u0.id);
            if (u3) { const t3 = bestAttack(g, u3); if (t3) yield { type: 'attack', res: G.attack(g, u3, t3) }; }
            continue;
          }
        }
      }
      let t = bestAttack(g, u);
      if (t) { const r = G.attack(g, u, t); yield { type: 'attack', res: r }; }
      const u2 = G.unit(g, u0.id);
      if (!u2) continue;
      if (u2.attacked && !G.stats(g, u2).ab.has('escape')) {
        // persist: keep attacking
        while (G.unit(g, u0.id) && !u2.attacked) { const t2 = bestAttack(g, u2); if (!t2) break; yield { type: 'attack', res: G.attack(g, u2, t2) }; }
        continue;
      }
      // nomads settle where they stand (founding needs a unit that has not moved yet)
      if (G.trait(g, pid) === 'nomads' && !u2.moved && !u2.attacked && G.canFound(g, u2) && g.players[pid].stars >= G.foundCost(g, pid) + 3 && G.rand(g) < 0.6) {
        const fx = u2.x, fy = u2.y;
        if (G.doUnitAction(g, u2, 'found')) { yield { type: 'found', x: fx, y: fy }; continue; }
      }
      const mv = chooseMove(g, u2, pid, smart);
      if (mv) {
        const fx = u2.x, fy = u2.y;
        const r = G.move(g, u2, mv.x, mv.y);
        if (r) yield { type: 'move', uid: u2.id, from: [fx, fy], path: r.path, trample: r.trample };
        const u3 = G.unit(g, u0.id);
        if (u3) {
          t = bestAttack(g, u3);
          if (t) yield { type: 'attack', res: G.attack(g, u3, t) };
        }
      }
    }
    // economy
    for (let k = 0; k < 40 && !g.over; k++) {
      const a = spend(g, pid, smart);
      if (!a) break;
      yield { type: 'spend', act: a };
    }
    // newly levelled cities
    for (const c of g.cities) if (c.owner === pid) while (c.pending.length) { const k = pickReward(g, c, pid); G.chooseReward(g, c.id, k); yield { type: 'reward', city: c.id, key: k }; }
  };
  // ---------------- diplomacy ----------------
  const nearest = (g, a, b) => { let d = 99; for (const c of g.cities) if (c.owner === a) for (const o of g.cities) if (o.owner === b) d = Math.min(d, U.dist(c.x, c.y, o.x, o.y)); return d; };
  const ratio = (g, a, b) => (G.power(g, a) + 4) / (G.power(g, b) + 4);
  const sharedEnemy = (g, a, b) => g.players.some(q => q.alive && q.id !== a && q.id !== b && G.relState(g, a, q.id) === 'war' && G.relState(g, b, q.id) === 'war' && G.met(g, a, q.id) && G.met(g, b, q.id));
  // what this faction's memories of another add up to (positive: favours, negative: wrongs), weighed by its grudge
  const GOOD = { gift: 1, paid: 1, joined: 1, traded: 1, helped: 1 };
  const memScore = (g, pid, q) => G.memories ? G.memories(g, pid, q).reduce((a, m) => a + (GOOD[m.k] ? m.w * 0.5 : -m.w * persOf(g, pid).grudge), 0) : 0;
  const feel = (g, pid, q) => G.relation(g, pid, q).score / 6; // the relationship meter: memories, dealings and where things stand
  // what a leader will not even discuss at each level of the meter, and how its prices change
  const REFUSE = { furious: ['ally', 'borders', 'map', 'tech', 'joinwar'], hostile: ['ally', 'borders', 'map', 'tech', 'joinwar'], cold: ['ally', 'borders', 'joinwar'] };
  const PRICE = { furious: 3, hostile: 2, cold: 1.5, wary: 1, cordial: 0.8, devoted: 0.6 };
  const GOODWILL = { devoted: 6, cordial: 2 };
  AI.willDiscuss = (g, pid, from, kind) => !(REFUSE[G.relation(g, pid, from).tier.id] || []).includes(kind);
  const round5 = n => Math.ceil(n / 5) * 5;

  // would this AI sign the offer it was sent? { yes, counter: { give, ask } at which it would }
  AI.weighOffer = function (g, pid, o) {
    if (G.treacherous(g, o.from)) return { yes: false };
    const pers = persOf(g, pid), rt = ratio(g, pid, o.from), att = feel(g, pid, o.from), near = nearest(g, pid, o.from) <= 5;
    const me = g.players[pid], from = g.players[o.from];
    // a counter-offer it made this turn stands
    const ct = me.aimem && me.aimem.counter;
    if (ct && ct.turn === g.turn && ct.from === o.from && ct.kind === o.kind && (ct.gt || null) === (o.gt || null) && (ct.at || null) === (o.at || null) && (ct.target == null ? null : ct.target) === (o.target == null ? null : o.target) && o.give >= ct.give && (o.ask || 0) <= ct.ask) return { yes: true };
    // how this leader feels about the one asking decides what it will discuss, and at what price
    const tier = G.relation(g, pid, o.from).tier.id, mul = PRICE[tier] || 1;
    if ((REFUSE[tier] || []).includes(o.kind)) return { yes: false, refuse: tier };
    const noise = (G.rand(g) - 0.5) * 0.3;
    // turn a shortfall in "want" into the stars that would close it
    const counterFor = (short, per, cap) => {
      if (short <= 0) return null;
      const extra = round5(short / per * mul);
      if (extra > cap * mul) return null;
      return o.ask >= extra ? { give: o.give, ask: o.ask - extra } : { give: o.give + Math.max(0, extra - (o.ask || 0)), ask: 0 };
    };
    const decide = (want, need, per, cap) => want > need ? { yes: true } : { yes: false, counter: counterFor(need - want + 0.01, per, cap) };
    let want = att * 0.06 + o.give * 0.07 - (o.ask || 0) * 0.09 + noise;
    switch (o.kind) {
      case 'peace': {
        want += pers.peace * 0.6 + (rt < 0.8 ? 0.55 : 0) - (rt > 1.6 ? 0.6 : 0) + (near ? -0.1 : 0.25) + (G.relState(g, pid, o.from) === 'cease' ? 0.15 : 0);
        if (rt < 1.1 && G.memories(g, pid, o.from).some(m => m.k === 'took' && g.turn - m.t <= 5)) want += 0.3; // a city just fell: time to stop the bleeding
        if (isWarlike(g, pid) && rt > 1.1 && near) return { yes: false };
        return decide(want, 0.2, 0.07, 20);
      }
      case 'ally': {
        if (G.wouldEndGame(g, pid, o.from)) return { yes: false };
        want += pers.peace * 0.4 + pers.ally * 0.5 + (sharedEnemy(g, pid, o.from) ? 0.5 : 0) + (rt < 1 ? 0.15 : 0) + (att >= 3 ? 0.2 : -0.3);
        if (pers.ally < -0.3 && !sharedEnemy(g, pid, o.from)) return { yes: false };
        return decide(want, 0.45, 0.06, 15);
      }
      case 'demand': { // pay off a stronger neighbour, or call the bluff; the proud never pay
        const theirs = 1 / rt;
        if (me.stars < o.ask || pers.border >= 1.7 || pers.honour >= 1) return { yes: false };
        return { yes: theirs > 1.35 && pers.war < 0.4 && G.rand(g) < 0.35 + (theirs - 1.35) * 0.6 + pers.peace * 0.3 };
      }
      case 'borders': {
        want += 0.12 + pers.trade * 0.25 + pers.peace * 0.3 - (pers.border - 1) * 0.5 - (near && rt < 0.8 ? 0.2 : 0) - (isWarlike(g, o.from) ? 0.2 : 0); // a star of border trade a turn
        if (pers.border >= 2 && att < 8) return { yes: false };
        return decide(want, 0.25, 0.07, 15);
      }
      case 'map': {
        const gain = G.mapGain(g, o.from, pid), lose = G.mapGain(g, pid, o.from);
        want += (gain - lose) / 30 + pers.trade * 0.2 + (pers.explore - 1) * 0.3 - (pers.border - 1) * 0.25 - (near && rt < 0.9 ? 0.15 : 0);
        return decide(want, 0.15, 0.07, 15);
      }
      case 'tech': { // counted in stars
        const recv = o.gt ? G.techCost(g, pid, o.gt) : 0, giveUp = o.at ? G.techCost(g, o.from, o.at) : 0;
        if (att < (pers.trade < 0.6 ? 2 : -8)) return { yes: false };
        const wary = 1.1 + (near ? 0.3 : 0) + (att < 0 ? 0.4 : 0) + (rt < 0.9 ? 0.3 : 0) - (pers.trade - 1) * 0.3;
        const value = recv * (0.8 + 0.2 * pers.tech) + o.give - (o.ask || 0) - giveUp * Math.max(0.6, wary) + att * 0.3 + noise * 4 + (GOODWILL[tier] || 0);
        if (value >= 0) return { yes: true };
        const need = Math.ceil(-value * mul);
        if (need > 25) return { yes: false };
        return { yes: false, counter: (o.ask || 0) >= need ? { give: o.give, ask: o.ask - need } : { give: o.give + need - (o.ask || 0), ask: 0 } };
      }
      case 'joinwar': {
        const t = o.target, stT = G.relState(g, pid, t);
        if (stT === 'ally' || stT === 'team') return { yes: false };
        const r = G.rel(g, pid, t);
        want += -feel(g, pid, t) * 0.05 + (ratio(g, pid, t) - 1) * 0.5 + pers.war * 0.4 + pers.merc * 0.35 + (nearest(g, pid, t) <= 7 ? 0.15 : -0.2)
          + (G.relState(g, pid, o.from) === 'ally' ? 0.35 * pers.loyal : 0) - o.give * 0.01;
        want -= stT === 'peace' ? (r.auto ? 0.25 : 0.7) * pers.honour : stT === 'cease' ? 0.15 * pers.honour : 0;
        return decide(want, 0.45, 0.06, 25);
      }
    }
    return { yes: false };
  };
  AI.judgeOffer = (g, pid, o) => AI.weighOffer(g, pid, o).yes;

  // the deal it would most like to strike with q, if any
  function pickTechDeal(g, pid, q) {
    const mine = G.tradeTechs(g, pid, q), theirs = G.tradeTechs(g, q, pid);
    if (!theirs.length && !mine.length) return null;
    const want = theirs.map(t => [t, techValue(g, pid, t)]).sort((a, b) => b[1] - a[1])[0];
    const spare = mine.map(t => [t, G.techCost(g, q, t)]).sort((a, b) => a[1] - b[1]);
    if (want && spare.length) { // swap: our cheapest spare that roughly matches what we want
      const match = spare.find(([, c]) => c >= G.techCost(g, pid, want[0]) * 0.6) || spare[spare.length - 1];
      return { gt: match[0], at: want[0], give: 0, ask: 0 };
    }
    if (want && g.players[pid].stars >= G.techCost(g, q, want[0]) + 4) return { gt: null, at: want[0], give: Math.ceil(G.techCost(g, pid, want[0]) * 0.8), ask: 0 };
    if (spare.length && g.players[q].stars >= 6) return { gt: spare[0][0], at: null, give: 0, ask: Math.min(g.players[q].stars, Math.max(3, Math.round(spare[0][1] * 0.7))) };
    return null;
  }

  function* diplomacy(g, pid) {
    if (!g.flags || g.flags.diplomacy === false) return;
    const me = g.players[pid], pers = persOf(g, pid);
    me.aimem = me.aimem || {}; const asked = me.aimem;
    const deal = asked.deal = asked.deal || {};
    const offer = function* (q, kind, give, ask, ex) {
      asked[q] = g.turn;
      const r = G.propose(g, pid, q, kind, give, ask, ex);
      if (r) yield { type: 'diplo', kind, from: pid, to: q, ok: r.accepted };
      return r;
    };
    const doc = docOf(g, pid), early = doc.strike && g.turn < doc.strike;
    yield* plot(g, pid, offer);
    // balance of power: gang up on whoever is running away with the game
    const top = doc.coalition ? runaway(g, pid) : null;
    if (top != null && G.met(g, pid, top) && G.relState(g, pid, top) !== 'war' && G.relState(g, pid, top) !== 'ally' && !G.treacherous(g, pid) && nearest(g, pid, top) <= 9 && G.rand(g) < doc.coalition * 0.25) {
      const allies = g.players.filter(o => o.alive && o.id !== pid && o.id !== top && G.relState(g, o.id, top) === 'war').length;
      if ((allies || ratio(g, pid, top) > 0.75) && G.declareWar(g, pid, top)) { G.msg(g, `${me.name} joins the stand against ${g.players[top].name}'s rise.`, pid); yield { type: 'diplo', kind: 'war', from: pid, to: top }; }
    }
    for (const q of g.players) {
      if (q.id === pid || !q.alive || q.team === me.team || !G.met(g, pid, q.id)) continue;
      if (asked.scheme && asked.scheme.q === q.id) continue; // the mark of a plot: only the plot deals with them
      const st = G.relState(g, pid, q.id), rt = ratio(g, pid, q.id), near = nearest(g, pid, q.id);
      const since = g.turn - (asked[q.id] || -99), relS = G.relation(g, pid, q.id).score, att = relS / 6, mem = memScore(g, pid, q.id);
      // trespassers on our land: a provocation every personality answers in its own way
      const tres = st !== 'war' ? G.trespassers(g, pid, q.id).length : 0;
      if (tres && !G.treacherous(g, pid)) {
        // one crossing is a warning; repeated crossings wear out its patience
        const times = (G.memories(g, pid, q.id).find(m => m.k === 'trespass') || { n: 0 }).n;
        const pw = (pers.border * 0.05 * Math.min(3, tres) * (rt > 0.8 ? 1 : 0.4) + (isWarlike(g, pid) && rt > 1.1 ? 0.1 : 0)) * Math.min(1, (times - 1) / 2);
        if (G.rand(g) < pw && G.declareWar(g, pid, q.id)) { yield { type: 'diplo', kind: 'war', from: pid, to: q.id }; continue; }
      }
      if (st === 'war' && since >= 3 && !G.treacherous(g, pid)) {
        // sue for peace when losing, or when there is nothing to fight over (raiders, once the raid is done)
        let pr = 0.12 + pers.peace * 0.3 + (rt < 0.7 ? 0.4 : 0) - (rt > 1.5 ? 0.25 : 0) + (near > 6 ? 0.15 : 0) + (mem < -6 ? -0.2 : 0);
        if (g.players[pid].persona === 'raider' && g.turn - G.rel(g, pid, q.id).t >= 5) pr += 0.2;
        // losing ground: even the proudest leader looks for a way out once a city has fallen to this enemy
        if (G.memories(g, pid, q.id).some(m => m.k === 'took' && g.turn - m.t <= 5)) pr += rt < 1 ? 0.35 : 0.15;
        // a conqueror that has taken what it came for makes peace on its own terms, then looks for the next prey
        if (pers.war > 0.7 && G.memories(g, q.id, pid).some(m => m.k === 'took' && g.turn - m.t <= 4) && rt > 1.1) pr += 0.3;
        if (G.rand(g) < pr) {
          const give = rt < 0.6 ? Math.min(SL.DIPLO.TRIBUTE[0], Math.floor(me.stars / 3)) : 0, ask = rt > 1.6 ? SL.DIPLO.TRIBUTE[0] : 0;
          const r = yield* offer(q.id, 'peace', give, ask);
          // they named their price: pay it, if it is worth it
          if (r && r.counter && r.counter.give <= Math.min(15, me.stars / 2) && rt < 1) yield* offer(q.id, 'peace', r.counter.give, r.counter.ask);
          continue;
        }
      }
      if (st === 'peace' || st === 'cease') {
        const rel = G.rel(g, pid, q.id), age = g.turn - rel.t;
        // fighting someone dangerous already? then keep the other borders quiet
        const busy = g.players.some(o => o.alive && o.id !== pid && o.id !== q.id && G.relState(g, pid, o.id) === 'war' && G.met(g, pid, o.id) && ratio(g, pid, o.id) < 1.4 && nearest(g, pid, o.id) <= 6);
        const spurned = asked.spurned && asked.spurned[q.id] != null && g.turn - asked.spurned[q.id] <= 6;
        const grudge = (mem < -5 ? Math.min(0.25, -mem * 0.015) * pers.grudge : 0) + (relS < -25 ? Math.min(0.2, (-relS - 25) * 0.005) : 0);
        let pw = 0;
        if (st === 'peace' && rel.auto) { // an unsigned peace: land-hungry, stronger neighbours pick a fight
          // how much this personality wants war at all: a conqueror a lot, a guardian or a builder hardly
          const warF = U.clamp(0.25 + pers.war + pers.agg * 0.5, 0.04, 1.6);
          pw = ((near <= 6 ? 0.05 : 0) + 0.1 + Math.max(0, aggOf(g, pid) - 0.45) * 0.35 + (rt > 1.25 ? 0.08 : 0) + (rt > 1.7 ? 0.1 : 0) + (spurned ? 0.25 : 0)) * warF + grudge - (relS >= 15 ? 0.15 : 0) - (relS >= 45 ? 0.15 : 0);
          pw *= 1.4 - pers.honour * 0.6;
          if (age < 2 || near > 7 || rt < (pers.war > 0.7 ? 1.25 : 1.05) || busy) pw = 0;
        } else if (st === 'peace') { // betrayal: an oathkeeper never, a schemer whenever it pays
          pw = age > 4 && near <= 6 && rt > 1.3 && !busy ? (0.04 + Math.max(0, pers.war) * 0.12 + (spurned ? 0.15 : 0) + grudge) * Math.max(0, 1.6 - pers.honour * 1.6) : 0;
        }
        if (early) pw *= 0.3; // still building up: the war can wait
        if (pw > 0 && G.rand(g) < pw) {
          if (G.declareWar(g, pid, q.id)) { yield { type: 'diplo', kind: 'war', from: pid, to: q.id }; continue; }
        }
        // a stronger neighbour first leans on the weaker for tribute
        if (since >= 5 && rt > 1.3 && near <= 6 && pers.greed >= 0.5 && !busy && G.rand(g) < 0.08 + pers.greed * 0.12 && G.canPropose(g, pid, q.id, 'demand').ok) {
          asked[q.id] = g.turn;
          const amt = rt > 1.8 ? SL.DIPLO.TRIBUTE[1] : SL.DIPLO.TRIBUTE[0];
          const r = G.demand(g, pid, q.id, amt);
          if (r) yield { type: 'diplo', kind: 'demand', from: pid, to: q.id, ok: r.accepted, amt };
          continue;
        }
        if (st === 'peace' && since >= 4 && G.canPropose(g, pid, q.id, 'ally').ok && !G.wouldEndGame(g, pid, q.id) && (sharedEnemy(g, pid, q.id) || pers.ally > 0.25) && pers.ally > -0.3 && att >= 2 && G.rand(g) < 0.2 + pers.ally * 0.3) {
          yield* offer(q.id, 'ally', 0, 0); continue;
        }
      }
      // trade: knowledge, maps and open borders, as each personality likes (never with those it resents)
      if (st !== 'war' && relS >= -25 && att >= (pers.trade >= 1.5 ? -2 : 1) && g.turn - (deal[q.id] || -99) >= Math.max(2, Math.round(6 / pers.trade))) {
        const roll = G.rand(g);
        if (roll < 0.22 * pers.trade) {
          const d = pickTechDeal(g, pid, q.id);
          if (d) { deal[q.id] = g.turn; const r = yield* offer(q.id, 'tech', d.give, d.ask, { gt: d.gt, at: d.at }); if (r && r.counter && r.counter.give <= me.stars * 0.4) yield* offer(q.id, 'tech', r.counter.give, r.counter.ask, { gt: d.gt, at: d.at }); continue; }
        }
        if (roll < 0.15 * (pers.trade + pers.explore - 1) && G.mapGain(g, q.id, pid) > 12 && G.mapGain(g, pid, q.id) > 6 && pers.border < 1.5) {
          deal[q.id] = g.turn; yield* offer(q.id, 'map', 0, 0); continue;
        }
        if (st === 'peace' && !G.bordersOpen(g, pid, q.id) && pers.border <= 1 && roll < 0.12 * pers.trade && att >= 2) {
          deal[q.id] = g.turn; yield* offer(q.id, 'borders', 0, 0); continue;
        }
      }
      // a leader devoted to you shows it: a gift now and then, or its maps
      if (st !== 'war' && relS >= 45 && since >= 6 && G.rand(g) < 0.08 + Math.max(0, pers.trade - 1) * 0.04) {
        asked[q.id] = g.turn;
        if (me.stars >= 18 && G.tribute(g, pid, q.id, 5)) { yield { type: 'diplo', kind: 'tribute', from: pid, to: q.id }; continue; }
        if (G.mapGain(g, pid, q.id) > 4 && pers.border < 1.5) { deal[q.id] = g.turn; yield* offer(q.id, 'map', 0, 0); continue; }
      }
      if (st === 'war' && pers.peace > 0.3 && rt < 0.5 && me.stars >= 20 && since >= 3 && G.rand(g) < 0.3) {
        asked[q.id] = g.turn;
        if (G.tribute(g, pid, q.id, SL.DIPLO.TRIBUTE[0])) yield { type: 'diplo', kind: 'tribute', from: pid, to: q.id };
      }
    }
    // our wars: call on friends (allies freely, others for pay), and stand by allies in theirs
    for (const t of g.players) {
      if (!t.alive || t.id === pid || G.relState(g, pid, t.id) !== 'war' || !G.met(g, pid, t.id)) continue;
      for (const q of g.players) {
        if (!q.alive || q.id === pid || q.id === t.id || q.team === me.team || !G.met(g, pid, q.id) || g.turn - (asked['jw' + q.id] || -99) < 5) continue;
        const ally = G.relState(g, pid, q.id) === 'ally';
        if (!ally && (pers.trade < 1 || me.stars < 12)) continue;
        if (G.rand(g) > 0.18 + (ally ? 0.2 : 0)) continue;
        if (!G.offerOk(g, { kind: 'joinwar', from: pid, to: q.id, target: t.id, give: 0 })) continue;
        asked['jw' + q.id] = g.turn;
        const pay = ally ? 0 : me.stars >= 20 ? 10 : 5;
        const r = G.propose(g, pid, q.id, 'joinwar', pay, 0, { target: t.id });
        if (r) yield { type: 'diplo', kind: 'joinwar', from: pid, to: q.id, ok: r.accepted };
      }
    }
    // loyal allies join their allies' wars of their own accord
    if (pers.loyal >= 0.9 && !G.treacherous(g, pid)) for (const a of g.players) {
      if (!a.alive || a.id === pid || G.relState(g, pid, a.id) !== 'ally') continue;
      for (const t of g.players) {
        if (!t.alive || t.id === pid || t.id === a.id || G.relState(g, a.id, t.id) !== 'war' || !G.met(g, pid, t.id)) continue;
        const st = G.relState(g, pid, t.id);
        if (st === 'war' || st === 'ally' || st === 'team' || (st === 'peace' && !G.rel(g, pid, t.id).auto)) continue;
        if (G.rand(g) < 0.25 && G.declareWar(g, pid, t.id)) { G.remember(g, a.id, pid, 'helped', null, 3); yield { type: 'diplo', kind: 'war', from: pid, to: t.id }; }
      }
    }
  }

  // ---- plots: a false friendship while the army gathers, then the knife ----
  // stages: lull (gifts and treaties to lower the mark's guard), mass (troops gather on our side of the border), strike
  function* plot(g, pid, offer) {
    const me = g.players[pid], mem = me.aimem, pers = persOf(g, pid);
    let sch = mem.scheme;
    if (sch) {
      const q = g.players[sch.q], age = g.turn - sch.t;
      if (!q || !q.alive || G.relState(g, pid, sch.q) === 'war' && sch.stage !== 'strike' || age > 18) { mem.scheme = null; mem.schemeEnd = g.turn; return; }
      if (sch.stage === 'lull') {
        // keep the mark sweet: a gift, open borders, even an alliance
        if (age >= 1 && G.rand(g) < 0.35 && me.stars >= 14 && !sch.gifted) { if (G.tribute(g, pid, sch.q, 4 + (me.stars >= 30 ? 4 : 0))) { sch.gifted = true; yield { type: 'diplo', kind: 'tribute', from: pid, to: sch.q }; } }
        else if (G.relState(g, pid, sch.q) === 'peace' && !G.bordersOpen(g, pid, sch.q) && G.rand(g) < 0.3) yield* offer(sch.q, 'borders', 0, 0);
        else if (G.relState(g, pid, sch.q) === 'peace' && G.canPropose(g, pid, sch.q, 'ally').ok && G.rand(g) < 0.25) yield* offer(sch.q, 'ally', 0, 0); // a false alliance
        if (age >= 3) sch.stage = 'mass';
      } else if (sch.stage === 'mass') {
        const ready = sch.need && sch.force >= sch.need * 1.1;
        if (ready || age >= 13) {
          if (G.declareWar(g, pid, sch.q)) {
            sch.stage = 'strike'; mem.scheme = null; mem.schemeEnd = g.turn;
            G.msg(g, `${me.name}'s friendship was a mask: ${SL.Leader ? SL.Leader.leaderName(me.faction) : me.name} breaks faith with ${q.name} and strikes!`, pid);
            G.event(g, { type: 'betrayal', a: pid, b: sch.q });
            yield { type: 'diplo', kind: 'war', from: pid, to: sch.q };
          } else { mem.scheme = null; mem.schemeEnd = g.turn; }
        }
      }
      return;
    }
    const chance = canScheme(g, pid);
    if (!chance || g.turn < 8 || g.turn - (mem.schemeEnd || -99) < 16 || G.treacherous(g, pid) || G.rand(g) > chance) return;
    if (g.players.some(o => o.alive && o.id !== pid && G.relState(g, pid, o.id) === 'war' && nearest(g, pid, o.id) <= 6 && ratio(g, pid, o.id) < 1.3)) return; // not while fighting for its life
    // the mark: a near rival worth catching off guard, with cities worth taking
    let best = null, bv = -1e9;
    for (const q of g.players) {
      if (!q.alive || q.id === pid || q.team === me.team || !G.met(g, pid, q.id)) continue;
      const st = G.relState(g, pid, q.id), near = nearest(g, pid, q.id), rt = ratio(g, pid, q.id);
      if (near > 7 || rt < 0.65 || st === 'ally') continue;
      const v = g.cities.filter(c => c.owner === q.id).reduce((a, c) => a + c.level, 0) - near * 0.8 + (rt > 1.3 ? -2 : 0) + (q.human ? 1 : 0) + (G.relation(g, pid, q.id).score < 0 ? 1 : 0);
      if (v > bv) { bv = v; best = q; }
    }
    if (!best) return;
    const st = G.relState(g, pid, best.id);
    if (st === 'war') { // a false peace: sue for peace now, to strike again when ready
      const r = yield* offer(best.id, 'peace', Math.min(6, Math.floor(me.stars / 3)), 0);
      if (!r || !r.accepted) return;
    } else if (me.stars >= 10 && G.tribute(g, pid, best.id, 5)) yield { type: 'diplo', kind: 'tribute', from: pid, to: best.id };
    mem.scheme = { q: best.id, t: g.turn, stage: 'lull' };
  }

  AI.runTurn = function (g, pid) { const it = AI.turn(g, pid); let n = 0; while (!it.next().done && n++ < 2000); };
})(globalThis.SL = globalThis.SL || {});
