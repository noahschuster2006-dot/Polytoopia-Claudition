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
  const unitValue = (g, u) => { const d = SL.UNITS[u.type]; return d.super ? 20 : d.cost + 2; };

  function pickReward(g, c, pid) {
    const lvl = c.pending[0], opts = SL.LEVEL_REWARDS[lvl], f = G.F(g, pid);
    const threat = g.units.some(u => G.enemy(g, u.owner, pid) && U.dist(u.x, u.y, c.x, c.y) <= 3);
    const r = G.rand(g);
    switch (lvl) {
      case 2: return r < 0.75 ? 'workshop' : (r < 0.9 ? 'granary' : 'explorer');
      case 3: return threat ? 'walls' : (r < 0.5 ? 'treasury' : 'watchtower');
      case 4: return r < 0.45 ? 'borders' : (r < 0.8 ? 'growth' : 'academy');
      default: return f.ai.agg > 0.55 || threat ? 'super' : (r < 0.5 ? 'park' : 'citadel');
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
        sc = pv.dmg * 1.2 - pv.ret * 0.9 + (pv.kills ? 6 + unitValue(g, t) : 0) - (pv.dies ? 8 + unitValue(g, u) : 0);
        if (G.T(g, t.x, t.y).city >= 0) sc += 3; // pressure units in cities
        if (s.ab.has('splash')) sc += g.units.filter(o => G.enemy(g, o.owner, u.owner) && U.dist(o.x, o.y, t.x, t.y) === 1).length * 2;
      }
      if (sc > bs) { bs = sc; best = t; }
    }
    return bs > 0.5 ? best : null;
  }

  function goals(g, u, pid) {
    const f = G.F(g, pid), out = [], s = G.stats(g, u);
    const w = g.map.w;
    const myCities = g.cities.filter(c => c.owner === pid);
    const hurt = u.hp < s.maxHp * 0.4;
    if (hurt && myCities.length) { for (const c of myCities) if (!G.unitAt(g, c.x, c.y) || (c.x === u.x && c.y === u.y)) out.push([c.x, c.y, 30]); }
    g.map.tiles.forEach((t, i) => {
      const x = i % w, y = (i / w) | 0;
      if (!G.explored(g, pid, x, y)) return;
      if (t.village) out.push([x, y, 34 + f.ai.exp * 12]);
      else if (t.ruin) out.push([x, y, 18]);
      else if (t.city >= 0) {
        const c = G.city(g, t.city);
        if (c.owner >= 0 && G.enemy(g, c.owner, pid)) out.push([x, y, 26 + f.ai.agg * 26 - (c.walls ? 6 : 0)]);
      }
    });
    if (s.atk > 0) for (const o of g.units) if (G.enemy(g, o.owner, pid) && !G.hidden(g, pid, o)) {
      const near = myCities.some(c => U.dist(c.x, c.y, o.x, o.y) <= 3);
      out.push([o.x, o.y, (near ? 30 : 10 + f.ai.agg * 14) - o.hp * 0.3]);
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
      if (threat && !G.unitAt(g, c.x, c.y)) out.push([c.x, c.y, 28 + threat * 6]);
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
      sc += danger * (s.def < 1.5 ? 0.8 : 0.3);
      if (sc < bs) { bs = sc; best = tg; }
    }
    return best;
  }

  function techValue(g, pid, tech) {
    const T = SL.TECHS[tech], f = G.F(g, pid), w = g.map.w;
    let v = 0;
    const own = g.map.tiles.filter(t => G.terrOwner(g, t) === pid && t.city < 0);
    const cnt = pred => own.filter(pred).length;
    switch (tech) {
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
    if (f.uniqueB.tech === tech) v += 5;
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
    const armyTarget = myCities.length * (1.2 + f.ai.agg) + enemyNear * 1.5 + 1;
    const cands = [];
    // tile actions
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
          else if (a.id === 'clear') v = 0.5;
          else continue;
          if (c && c.pop + 1 >= G.cityNeed(g, c)) v += 1.5;
          cands.push({ kind: 'tile', x, y, id: a.id, cost: a.cost, v });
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
      if (!G.canTrainAt(g, c)) continue;
      const opts = G.trainable(g, c);
      const deficit = Math.max(0, armyTarget - myUnits.length);
      for (const o of opts) {
        const d = SL.UNITS[o.type];
        let pw = d.atk * 1.2 + d.def + d.hp * 0.12 + d.mv * 0.6 + (d.rng - 1) * 1.2 + (d.ab.includes('convert') ? 2 : 0);
        if (d.ab.includes('heal') && !d.ab.includes('convert') && d.atk === 0) pw = 2;
        let v = (deficit * 1.6 + (enemyNear ? 4 : 1)) * pw / 6;
        if (o.type === 'scout' && myUnits.some(u => u.type === 'scout')) v *= 0.3;
        cands.push({ kind: 'train', city: c.id, id: o.type, cost: o.cost, v });
      }
    }
    // city upgrades
    for (const c of myCities) for (const up of G.cityUpgrades(g, c)) if (up.ok) {
      let v = up.id === 'bastion' ? (enemyNear ? 6 : 0.5) : up.id === 'barracks' ? 1.5 : up.id === 'sanctum' ? 1 : (f.ai.naval > 0.6 ? 2 : 0.3);
      cands.push({ kind: 'upgrade', city: c.id, id: up.id, cost: up.cost, v });
    }
    // boat upgrades
    for (const u of myUnits) if (u.boat) for (const a of G.unitActions(g, u)) if (a.id.startsWith('boat:') && a.ok) cands.push({ kind: 'unit', uid: u.id, id: a.id, cost: a.cost, v: 3 + f.ai.naval * 4 });
    cands.sort((a, b) => b.v / Math.max(1, b.cost) - a.v / Math.max(1, a.cost));
    for (const c of cands) {
      if (c.cost > p.stars || c.v <= 0.3) continue;
      if (G.rand(g) > smart + 0.25) continue;
      let ok = false;
      if (c.kind === 'tile') ok = G.doTileAction(g, pid, c.x, c.y, c.id);
      else if (c.kind === 'tech') ok = G.research(g, pid, c.id);
      else if (c.kind === 'train') ok = !!G.train(g, c.city, c.id);
      else if (c.kind === 'upgrade') ok = G.buyUpgrade(g, c.city, c.id);
      else if (c.kind === 'unit') { const u = G.unit(g, c.uid); ok = u && !!G.doUnitAction(g, u, c.id); }
      if (ok) return c;
    }
    return null;
  }

  AI.turn = function* (g, pid) {
    const smart = G.DIFFICULTY[g.difficulty].smart;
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
      const s = G.stats(g, u);
      if (s.ab.has('heal') && !u.moved && !u.attacked) {
        const need = g.units.filter(o => o.owner === pid && U.dist(o.x, o.y, u.x, u.y) === 1).reduce((a, o) => a + Math.min(4, G.stats(g, o).maxHp - o.hp), 0);
        if (need >= 5) { const r = G.doUnitAction(g, u, 'heal'); yield { type: 'heal', uid: u.id, x: u.x, y: u.y, res: r }; continue; }
      }
      if (s.ab.has('explode') && g.units.filter(o => G.enemy(g, o.owner, pid) && U.dist(o.x, o.y, u.x, u.y) === 1).length >= 2) {
        const x = u.x, y = u.y; const r = G.doUnitAction(g, u, 'explode'); yield { type: 'explode', x, y, res: r }; continue;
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
  AI.runTurn = function (g, pid) { const it = AI.turn(g, pid); let n = 0; while (!it.next().done && n++ < 2000); };
})(globalThis.SL = globalThis.SL || {});
