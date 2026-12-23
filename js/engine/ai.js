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
  // personalities shape what an AI wants; any faction can roll any of them
  AI.PERSONA = {
    rusher:   { army: 1.5, agg: 0.3, eco: 0.9, def: 0.8, wonder: 0.6, peace: -0.45, war: 0.6, mil: 3 },
    turtle:   { army: 1.1, agg: -0.25, eco: 1.0, def: 2.5, wonder: 1.0, peace: 0.35, war: -0.5, mil: 0 },
    builder:  { army: 0.85, agg: -0.15, eco: 1.25, def: 1.2, wonder: 1.8, peace: 0.5, war: -0.3, mil: -1 },
    balanced: { army: 1, agg: 0, eco: 1, def: 1, wonder: 1, peace: 0, war: 0, mil: 0 },
  };
  const skillOf = (g, pid) => AI.SKILL[g.players[pid].skill || g.difficulty] || AI.SKILL.normal;
  const persOf = (g, pid) => AI.PERSONA[g.players[pid].persona] || AI.PERSONA.balanced;
  const aggOf = (g, pid) => U.clamp(G.F(g, pid).ai.agg + persOf(g, pid).agg, 0, 1);

  function pickReward(g, c, pid) {
    const lvl = c.pending[0], opts = SL.LEVEL_REWARDS[lvl], f = G.F(g, pid);
    const threat = g.units.some(u => G.enemy(g, u.owner, pid) && U.dist(u.x, u.y, c.x, c.y) <= 3);
    const r = G.rand(g);
    switch (lvl) {
      case 2: return r < 0.75 ? 'workshop' : (r < 0.9 ? 'granary' : 'explorer');
      case 3: return threat || (g.players[pid].persona === 'turtle' && r < 0.6) ? 'walls' : (r < 0.5 ? 'treasury' : 'watchtower');
      case 4: return r < 0.45 ? 'borders' : (r < 0.8 ? 'growth' : 'academy');
      default: return aggOf(g, pid) > 0.55 || threat ? 'super' : (r < 0.5 ? 'park' : 'citadel');
    }
  }
  function pickPromo(g, u) {
    const s = G.stats(g, u), opts = G.promoOptions(u);
    const pref = s.rng >= 2 ? ['brutal', 'keen', 'veteran', 'swift'] : s.def >= 3 ? ['bulwark', 'veteran', 'brutal'] : ['veteran', 'brutal', 'swift', 'bulwark'];
    return pref.find(p => opts.includes(p)) || opts[0];
  }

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
        sc = pv.dmg * 1.2 - pv.ret * 0.9 + (pv.kills ? 6 + unitValue(g, t) + sk.finish : 0) - (pv.dies ? 8 + unitValue(g, u) + sk.finish : 0);
        sc += sk.focus * (1 - t.hp / ts.maxHp); // pile onto the wounded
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
    const hurt = u.hp < s.maxHp * sk.retreat;
    if (hurt && myCities.length) { for (const c of myCities) if (!G.unitAt(g, c.x, c.y) || (c.x === u.x && c.y === u.y)) out.push([c.x, c.y, 30]); }
    g.map.tiles.forEach((t, i) => {
      const x = i % w, y = (i / w) | 0;
      if (!G.explored(g, pid, x, y)) return;
      if (t.village) out.push([x, y, 34 + f.ai.exp * 12]);
      else if (t.ruin) out.push([x, y, 18]);
      else if (t.camp && s.atk > 0) out.push([x, y, 16 + agg * 6]);
      else if (t.city >= 0) {
        const c = G.city(g, t.city);
        if (c.owner >= 0 && G.enemy(g, c.owner, pid)) {
          let v = 26 + agg * 26 - (c.walls ? 6 : 0);
          // the best AIs mass up before a siege instead of trickling in one by one
          if (sk.coord) { const near = g.units.filter(o => o.owner === pid && U.dist(o.x, o.y, x, y) <= 3).length; v += Math.min(3, near) * 4 - 6; }
          if (pers.def > 2 && U.dist(u.x, u.y, x, y) > 4) v *= 0.6;
          out.push([x, y, v]);
        }
      }
    });
    if (s.atk > 0) for (const o of g.units) if (G.enemy(g, o.owner, pid) && !G.hidden(g, pid, o)) {
      const near = myCities.some(c => U.dist(c.x, c.y, o.x, o.y) <= 3);
      if (o.owner < 0) { out.push([o.x, o.y, (near ? 24 : 8) - o.hp * 0.3]); continue; }
      out.push([o.x, o.y, (near ? 30 : 10 + agg * 14) - o.hp * 0.3]);
    }
    // exploration frontier
    let frontier = 0;
    for (let i = 0; i < g.map.tiles.length && frontier < 40; i += 1 + ((G.rand(g) * 3) | 0)) {
      const x = i % w, y = (i / w) | 0;
      if (!G.explored(g, pid, x, y) && U.neighbors(x, y, w, g.map.h).some(([a, b]) => G.explored(g, pid, a, b))) { out.push([x, y, 12]); frontier++; }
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
    if (G.rand(g) > smart) { const arr = [...targets.values()]; return arr[(G.rand(g) * arr.length) | 0]; }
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
    let best = null, bs = toG[u.y * w + u.x] - 0.01;
    for (const tg of targets.values()) {
      const i = tg.y * w + tg.x;
      let sc = toG[i];
      const t = g.map.tiles[i];
      if (t.village || (t.city >= 0 && G.city(g, t.city).owner !== pid)) sc -= 3;
      if (t.t === 'forest' || t.t === 'mountain') sc -= 0.3;
      // avoid ending next to many enemies when fragile
      const danger = g.units.filter(o => G.enemy(g, o.owner, pid) && U.dist(o.x, o.y, tg.x, tg.y) <= G.stats(g, o).rng + 1).length;
      sc += danger * (s.def < 1.5 ? 0.8 : 0.3) * skillOf(g, pid).danger;
      if (sc < bs) { bs = sc; best = tg; }
    }
    return best;
  }

  // the measure of this player's unfulfilled champion oath (null once sworn)
  const oathKind = (g, pid) => { const p = g.players[pid]; if (p.oath != null || !SL.oathOf) return null; const o = SL.oathIn(g, p.faction); return o ? o.kind : null; };
  const OATH_TECH = { farms: ['farming', 6], mines: ['mining', 6], shrines: ['rites', 6], ports: ['fishing', 5], walls: ['wallcraft', 12], roads: ['roads', 5] };
  function techValue(g, pid, tech) {
    const T = SL.TECHS[tech], f = G.F(g, pid), w = g.map.w;
    let v = 0;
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
      case 'commerce': v += cnt(t => t.imp === 'market') * 2; break;
      case 'herbalism': v += 2 + g.units.filter(u => u.owner === pid).length * 0.2; break;
      case 'granaries': v += myC.length * 2.2; break;
      case 'theology': v += Math.min(4, cnt(t => t.imp === 'shrine')) * 2; break;
      case 'festivals': v += myC.filter(c => c.level >= 3).length * 2; break;
      case 'fortification': v += 1 + myC.filter(c => c.walls).length; break;
      case 'wallcraft': v += 0.5 + Math.min(4, g.units.filter(o => o.owner !== pid && o.owner >= 0 && G.enemy(g, o.owner, pid) && myC.some(c => U.dist(c.x, c.y, o.x, o.y) <= 4)).length) * 1.2 + (persOf(g, pid).def > 2 ? 1.5 : 0); break;
      case 'woodcraft': v += cnt(t => t.t === 'forest') * 0.3 + 1; break;
      case 'wildlore': v += 1 + g.units.filter(u => u.owner === pid && G.stats(g, u).rng >= 2).length; break;
      case 'shipwright': case 'admiralty': case 'broadsides': v += f.ai.naval * 4; break;
      case 'pearldiving': v += Math.min(4, cnt(t => t.imp === 'port')) * 2; break;
      case 'tidemastery': v += f.ai.naval * 2.5; break;
      case 'gathering': v += cnt(t => t.res === 'fruit') * 3; break;
      case 'hunting': v += cnt(t => t.res === 'game') * 3; break;
      case 'fishing': v += cnt(t => t.res === 'fish') * 3 + cnt(t => t.t === 'water') * 0.3 + f.ai.naval * 3; break;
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
      case 'sailing': v += f.ai.naval * 6; break;
      case 'navigation': v += f.ai.naval * 5; break;
      case 'aquaculture': v += f.ai.naval * 2 + cnt(t => G.isWater(t)) * 0.2; break;
      case 'rites': v += 2 + (f.trait === 'sanctified' ? 5 : 0); break;
      case 'mysticism': v += 2 + (f.trait === 'zealots' ? 5 : 0); break;
      case 'milling': v += cnt(t => t.imp === 'farm') * 2; break;
      case 'carpentry': v += cnt(t => t.imp === 'hut') * 1.5; break;
      case 'barter': v += own.filter(t => t.imp).length * 0.6; break;
      case 'harbors': v += cnt(t => t.imp === 'port') * 1.5; break;
      default: v += 1.5;
    }
    const mil = persOf(g, pid).mil;
    if (mil && ['riding', 'archery', 'smithing', 'chivalry', 'masonry'].includes(tech)) v += mil;
    if (T.faction) v += 3; // the faction's own exclusive tech
    if (T.building) v += 3; // it unlocks the faction's own building
    if (f.uniqueB.tech === tech || (T.replaces && f.uniqueB.tech === T.replaces)) v += 5;
    if (f.uniqueA.tech === tech) v += 3;
    // hazard: islands need boats
    if (tech === 'fishing' && !own.some(() => true)) v += 2;
    return v;
  }

  function spend(g, pid, smart) {
    const p = g.players[pid], f = G.F(g, pid), w = g.map.w;
    const myCities = g.cities.filter(c => c.owner === pid);
    const myUnits = g.units.filter(u => u.owner === pid);
    const enemyNear = g.units.filter(o => G.enemy(g, o.owner, pid) && myCities.some(c => U.dist(c.x, c.y, o.x, o.y) <= 4)).length;
    const pers = persOf(g, pid), sk = skillOf(g, pid);
    const armyTarget = (myCities.length * (1.2 + aggOf(g, pid)) + enemyNear * 1.5 + 1) * pers.army;
    const cands = [];
    // tile actions
    const foes = G.has(g, pid, 'wallcraft') ? g.units.filter(o => o.owner !== pid && (o.owner < 0 || G.enemy(g, o.owner, pid))) : [];
    let walls = 0; const ok = oathKind(g, pid);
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
          else if (a.id === 'port') v = 2 + f.ai.naval * 3;
          else if (['mill', 'sawmill', 'forge'].includes(a.id)) { const d = SL.BUILDINGS[a.id]; v = U.neighbors(x, y, w, g.map.h).filter(([q, r]) => G.T(g, q, r).imp === d.near).length * d.per * 2.6; }
          else if (a.id === 'market' || a.id === 'customs') v = U.neighbors(x, y, w, g.map.h).filter(([q, r]) => G.T(g, q, r).imp).length * 1.8;
          else if (a.id === 'shrine') v = f.trait === 'sanctified' ? 4 : 1.2;
          else if (a.id === 'clear') { if (ok === 'forests') continue; v = 0.5; }
          else if (a.id === 'grow' && ok === 'forests') v = 3.5;
          else if (a.id === 'wall') { // wall off the border where the enemy is pressing
            if (walls >= 2) continue;
            const near = foes.filter(o => U.dist(o.x, o.y, x, y) <= 3).length;
            if (!near && ok !== 'walls') continue;
            v = 1.6 + near * 1.4 * (pers.def > 2 ? 1.4 : 1) + (ok === 'walls' ? 3 : 0); walls++;
          }
          else continue;
          if (c && c.pop + 1 >= G.cityNeed(g, c)) v += 1.5;
          if (ok && ((ok === 'farms' && a.id === 'farm') || (ok === 'mines' && a.id === 'mine') || (ok === 'shrines' && a.id === 'shrine') || (ok === 'ports' && a.id === 'port'))) v = v * 1.5 + 4;
          if ((ok === 'level' || ok === 'pop') && ['harvest', 'farm', 'mine', 'hut'].includes(a.id)) v += 1.2;
          cands.push({ kind: 'tile', x, y, id: a.id, cost: a.cost, v: v * pers.eco });
        }
      }
    });
    // research
    for (const tech in SL.TECHS) if (G.canResearch(g, pid, tech)) {
      const v = techValue(g, pid, tech);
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
        if (d.ab.includes('rally') || d.ab.includes('guard')) v *= 0.85;
        if (pers.def > 2 && (d.def >= 3 || d.rng >= 2)) v *= 1.3;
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
      } else v = up.id === 'bastion' ? (enemyNear ? 6 : 0.5) * pers.def : up.id === 'barracks' ? 1.5 * pers.army : up.id === 'sanctum' ? 1 : (f.ai.naval > 0.6 ? 2 : 0.3);
      cands.push({ kind: 'upgrade', city: c.id, id: up.id, cost: up.cost, v });
    }
    // boat upgrades
    for (const u of myUnits) if (u.boat) for (const a of G.unitActions(g, u)) if (a.id.startsWith('boat:') && a.ok) cands.push({ kind: 'unit', uid: u.id, id: a.id, cost: a.cost, v: 3 + f.ai.naval * 4 });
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
      if (ok) return c;
    }
    return null;
  }

  AI.turn = function* (g, pid) {
    const smart = skillOf(g, pid).smart;
    for (const ev of diplomacy(g, pid)) yield ev;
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
  // would this AI sign the offer it was sent?
  AI.judgeOffer = function (g, pid, o) {
    if (G.treacherous(g, o.from)) return false;
    const pers = persOf(g, pid), rt = ratio(g, pid, o.from), att = G.attitude(g, pid, o.from), near = nearest(g, pid, o.from) <= 5;
    let want = att * 0.06 + pers.peace * 0.6 + o.give * 0.07 - o.ask * 0.09 + (G.rand(g) - 0.5) * 0.3;
    if (o.kind === 'peace') {
      want += (rt < 0.8 ? 0.55 : 0) - (rt > 1.6 ? 0.6 : 0) + (near ? -0.1 : 0.25) + (G.relState(g, pid, o.from) === 'cease' ? 0.15 : 0);
      if (g.players[pid].persona === 'rusher' && rt > 1.1 && near) return false;
      return want > 0.2;
    }
    if (o.kind === 'demand') { // pay off a stronger neighbour, or call the bluff
      const theirs = 1 / rt;
      if (g.players[pid].stars < o.ask) return false;
      return theirs > 1.35 && pers.war < 0.4 && G.rand(g) < 0.35 + (theirs - 1.35) * 0.6 + pers.peace * 0.3;
    }
    if (o.kind === 'ally') {
      if (G.wouldEndGame(g, pid, o.from)) return false;
      want += (sharedEnemy(g, pid, o.from) ? 0.5 : 0) + (rt < 1 ? 0.15 : 0) + (att >= 3 ? 0.2 : -0.3);
      return want > 0.45;
    }
    return false;
  };
  function* diplomacy(g, pid) {
    if (!g.flags || g.flags.diplomacy === false) return;
    const me = g.players[pid], pers = persOf(g, pid);
    me.aimem = me.aimem || {}; const asked = me.aimem;
    for (const q of g.players) {
      if (q.id === pid || !q.alive || q.team === me.team || !G.met(g, pid, q.id)) continue;
      const st = G.relState(g, pid, q.id), rt = ratio(g, pid, q.id), near = nearest(g, pid, q.id);
      const since = g.turn - (asked[q.id] || -99);
      if (st === 'war' && since >= 3 && !G.treacherous(g, pid)) {
        // sue for peace when losing, or when there is nothing to fight over
        let pr = 0.12 + pers.peace * 0.3 + (rt < 0.7 ? 0.4 : 0) - (rt > 1.5 ? 0.25 : 0) + (near > 6 ? 0.15 : 0);
        if (G.rand(g) < pr) {
          asked[q.id] = g.turn;
          const give = rt < 0.6 ? Math.min(SL.DIPLO.TRIBUTE[0], Math.floor(me.stars / 3)) : 0, ask = rt > 1.6 ? SL.DIPLO.TRIBUTE[0] : 0;
          const r = G.propose(g, pid, q.id, 'peace', give, ask);
          if (r) yield { type: 'diplo', kind: 'peace', from: pid, to: q.id, ok: r.accepted };
        }
      } else if (st === 'peace') {
        const rel = G.rel(g, pid, q.id), age = g.turn - rel.t;
        // fighting someone dangerous already? then keep the other borders quiet
        const busy = g.players.some(o => o.alive && o.id !== pid && o.id !== q.id && G.relState(g, pid, o.id) === 'war' && G.met(g, pid, o.id) && ratio(g, pid, o.id) < 1.4 && nearest(g, pid, o.id) <= 6);
        const spurned = asked.spurned && asked.spurned[q.id] != null && g.turn - asked.spurned[q.id] <= 6;
        let pw;
        if (rel.auto) { // an unsigned peace: land-hungry, stronger neighbours pick a fight
          pw = (near <= 6 ? 0.05 : 0) + Math.max(0, pers.war) * 0.15 + Math.max(0, aggOf(g, pid) - 0.45) * 0.35 + (rt > 1.25 ? 0.08 : 0) + (rt > 1.7 ? 0.1 : 0) + (spurned ? 0.25 : 0) - (G.attitude(g, pid, q.id) >= 6 ? 0.15 : 0);
          if (age < 2 || near > 7 || rt < 1.05 || busy) pw = 0;
        } else { // betrayal: strong, aggressive neighbours may tear up a signed treaty
          pw = age > 6 && near <= 5 && rt > 1.4 && !busy ? 0.04 + Math.max(0, pers.war) * 0.12 + (spurned ? 0.15 : 0) : 0;
        }
        if (pw > 0 && G.rand(g) < pw) {
          if (G.declareWar(g, pid, q.id)) { yield { type: 'diplo', kind: 'war', from: pid, to: q.id }; continue; }
        }
        // a stronger neighbour first leans on the weaker for tribute
        if (since >= 5 && rel.auto && rt > 1.3 && near <= 6 && pers.peace < 0.3 && !busy && G.rand(g) < 0.12 + Math.max(0, pers.war) * 0.15 && G.canPropose(g, pid, q.id, 'demand').ok) {
          asked[q.id] = g.turn;
          const amt = rt > 1.8 ? SL.DIPLO.TRIBUTE[1] : SL.DIPLO.TRIBUTE[0];
          const r = G.demand(g, pid, q.id, amt);
          if (r) yield { type: 'diplo', kind: 'demand', from: pid, to: q.id, ok: r.accepted, amt };
          continue;
        }
        if (since >= 4 && G.canPropose(g, pid, q.id, 'ally').ok && !G.wouldEndGame(g, pid, q.id) && (sharedEnemy(g, pid, q.id) || pers.peace > 0.3) && G.attitude(g, pid, q.id) >= 2 && G.rand(g) < 0.35) {
          asked[q.id] = g.turn;
          const r = G.propose(g, pid, q.id, 'ally', 0, 0);
          if (r) yield { type: 'diplo', kind: 'ally', from: pid, to: q.id, ok: r.accepted };
        }
      } else if (st === 'war' && pers.peace > 0.3 && rt < 0.5 && me.stars >= 20 && since >= 3 && G.rand(g) < 0.3) {
        asked[q.id] = g.turn;
        if (G.tribute(g, pid, q.id, SL.DIPLO.TRIBUTE[0])) yield { type: 'diplo', kind: 'tribute', from: pid, to: q.id };
      }
    }
  }

  AI.runTurn = function (g, pid) { const it = AI.turn(g, pid); let n = 0; while (!it.next().done && n++ < 2000); };
})(globalThis.SL = globalThis.SL || {});
