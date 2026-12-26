/* World systems layered on the core rules:
   live vision + last-seen markers, diplomacy, wonders, seasons and storms,
   the Wilds (monsters and marauder camps), AI personalities and the replay recorder.
   Pure logic, no DOM: loads in Node for simulations. */
(function (SL) {
  'use strict';
  const U = SL.U, G = SL.G;

  // ================= AI personalities =================
  // Every faction has one fixed personality that its AI follows closely, game after game.
  SL.PERSONAS = {
    conqueror: { name: 'Conqueror', icon: '⚔', desc: 'Builds big armies, strikes first and often, and leans on weaker neighbours for tribute. Treaties last only while they are useful.' },
    raider:    { name: 'Raider', icon: '🏴', desc: 'Hits fast, plunders camps and borderlands, then pulls back. Quick to make war and quick to make peace again.' },
    guardian:  { name: 'Guardian', icon: '🛡', desc: 'Walls its borders, keeps a strong garrison and never strikes first, but punishes anyone who crosses it.' },
    builder:   { name: 'Builder', icon: '🏛', desc: 'Grows rich cities and raises its wonder. Prefers peace and treaties to war.' },
    merchant:  { name: 'Merchant', icon: '💰', desc: 'Lives for the deal: trades knowledge and maps, opens its borders, and will sell almost anything for the right price.' },
    scholar:   { name: 'Scholar', icon: '📜', desc: 'Researches before anything else and trades knowledge freely. Avoids wars it cannot win.' },
    explorer:  { name: 'Pathfinder', icon: '🧭', desc: 'Spreads out fast, scouts every corner of the map, founds towns and swaps maps with anyone.' },
    zealot:    { name: 'Zealot', icon: '✦', desc: 'Raises shrines, converts the faithless and wages holy war on those it distrusts. Slow to forgive.' },
    schemer:   { name: 'Schemer', icon: '🐍', desc: 'Sweet words and easy treaties, but breaks them the moment it is strong enough. Will join any war for pay.' },
    oathkeeper:{ name: 'Oathkeeper', icon: '⚖', desc: 'Keeps every treaty it signs, stands by its allies in war, and never forgives a betrayal.' },
    seafarer:  { name: 'Sea Power', icon: '⚓', desc: 'Builds ports and fleets, rules the coasts and lands its armies from the sea.' },
    hermit:    { name: 'Hermit', icon: '🌲', desc: 'Keeps to itself behind closed borders, rarely allies with anyone and takes trespassing very badly.' },
    // older saved games
    rusher:   { name: 'Rusher', icon: '⚔', desc: 'Builds an army early and strikes first.', legacy: true },
    turtle:   { name: 'Turtle', icon: '🛡', desc: 'Fortifies its cities and punishes attackers.', legacy: true },
    balanced: { name: 'Balanced', icon: '⚖', desc: 'Adapts to the situation.', legacy: true },
  };
  SL.FACTION_PERSONA = {
    zambaru: 'conqueror', kaskara: 'conqueror', skaldheim: 'conqueror', necrovar: 'conqueror', infernus: 'conqueror', vorgoth: 'conqueror',
    valdren: 'raider', seluun: 'raider', tamberu: 'raider', blightspawn: 'raider', abyssal: 'raider', drakmoor: 'raider', rimehold: 'raider',
    hollenvar: 'guardian', kethari: 'guardian', mossgarde: 'guardian', titanforge: 'guardian', durgrim: 'guardian',
    quilloa: 'builder', dravik: 'builder', ombasi: 'builder', longwei: 'builder', dreadforge: 'builder', burrowmere: 'builder',
    marovia: 'merchant', gemmora: 'merchant', arrinmar: 'merchant', velloran: 'merchant',
    rhunvale: 'scholar', khemetra: 'scholar', cogsprocket: 'scholar', prismari: 'scholar',
    ashkari: 'explorer', haldune: 'explorer', yunari: 'explorer', garudan: 'explorer', faelight: 'explorer', oruvan: 'explorer',
    ixtaca: 'zealot', teokan: 'zealot', xochital: 'zealot', gloomreach: 'zealot', voidborn: 'zealot',
    aetherion: 'schemer', tuathan: 'schemer', kitsuneya: 'schemer', sanguine: 'schemer',
    tenmori: 'oathkeeper', pandrel: 'oathkeeper', bellacor: 'oathkeeper',
    koralai: 'seafarer', ilvak: 'seafarer', atlantar: 'seafarer', merrowyn: 'seafarer',
    lumeri: 'hermit', tsurai: 'hermit', brakka: 'hermit', hexmire: 'hermit', sylvanari: 'hermit', oakenkin: 'hermit',
  };
  SL.personaOf = fid => SL.FACTION_PERSONA[fid] || (SL.FACTIONS[fid] && SL.FACTIONS[fid].persona) || 'builder';
  SL.pickPersona = f => SL.personaOf(f.id);

  // ================= wonders =================
  G.wonderBonus = function (g, pid, key) {
    if (pid < 0) return false;
    for (const c of g.cities) if (c.wonder && c.owner === pid && SL.WONDERS[c.wonder].bonus === key) return true;
    return false;
  };
  G.wonderFor = (g, pid) => SL.WONDERS[g.players[pid].faction];
  G.wonderStatus = function (g, c) {
    if (!c || c.owner < 0) return null;
    const p = g.players[c.owner], w = G.wonderFor(g, c.owner);
    if (!w) return null;
    if (p.wonderBuilt) return { w, built: true, ok: false, why: 'Already built' };
    if (c.wonder) return { w, ok: false, why: 'This city already has a wonder' };
    if (c.level < SL.WONDER_LEVEL) return { w, ok: false, why: 'Needs a level ' + SL.WONDER_LEVEL + ' city' };
    if (p.stars < SL.WONDER_COST) return { w, ok: false, why: 'Needs ★' + SL.WONDER_COST, cost: SL.WONDER_COST };
    return { w, ok: true, cost: SL.WONDER_COST };
  };
  G.buildWonder = function (g, cid) {
    const c = G.city(g, cid), st = G.wonderStatus(g, c);
    if (!st || !st.ok) return false;
    const p = g.players[c.owner];
    p.stars -= SL.WONDER_COST; p.wonderBuilt = true; c.wonder = p.faction;
    if (st.w.bonus === 'feast') { G.addPop(g, c, 2); for (const o of g.cities) if (o !== c && o.owner === c.owner) G.addPop(g, o, 1); }
    G.msg(g, `${p.name} completed the ${st.w.name}!`, c.owner);
    G.event(g, { type: 'wonder', city: c.id, owner: c.owner });
    return true;
  };

  // ================= seasons and storms =================
  G.season = g => (g.flags && g.flags.weather === false) ? null : SL.SEASONS[Math.floor((g.turn - 1) / SL.SEASON_LEN) % 4];
  G.isWinter = g => { const s = G.season(g); return !!s && s.id === 'winter'; };
  G.snowy = function (g, t) {
    if (!t || !G.isWinter(g) || !G.isLand(t) || t.city >= 0 || t.village) return false;
    if (t.t === 'mountain') return true;
    const cl = SL.climateOf(t.biome);
    return cl === 'cold' || (cl === 'temperate' && t.t === 'forest');
  };
  G.frostHardy = (g, pid) => pid >= 0 && (SL.climateOf(g.players[pid].faction) === 'cold' || G.trait(g, pid) === 'mountaineer');
  G.inStorm = function (g, x, y) {
    if (!g.storms || !g.storms.length) return false;
    const t = G.T(g, x, y);
    if (!G.isWater(t)) return false;
    for (const s of g.storms) if (U.dist(s.x, s.y, x, y) <= 1) return true;
    return false;
  };
  function weatherRound(g) {
    if (!g.flags.weather) return;
    const w = g.map.w, h = g.map.h;
    // drift storms; they blow out after a few rounds
    for (const s of g.storms) { s.x += s.dx; s.y += s.dy; s.life--; if (G.rand(g) < 0.3) s.dx = Math.sign(G.rand(g) - 0.5); }
    g.storms = g.storms.filter(s => s.life > 0 && s.x >= 0 && s.y >= 0 && s.x < w && s.y < h && G.isWater(G.T(g, s.x, s.y)));
    const se = G.season(g), maxStorms = Math.max(1, Math.round(w * h / 160));
    if (g.storms.length < maxStorms && G.rand(g) < se.storm) {
      for (let k = 0; k < 12; k++) {
        const x = (G.rand(g) * w) | 0, y = (G.rand(g) * h) | 0, t = G.T(g, x, y);
        if (t.t !== 'ocean' || g.cities.some(c => U.dist(c.x, c.y, x, y) <= 2)) continue;
        g.storms.push({ x, y, dx: G.rand(g) < 0.5 ? -1 : 1, dy: G.rand(g) < 0.5 ? 0 : (G.rand(g) < 0.5 ? -1 : 1), life: 3 + ((G.rand(g) * 3) | 0), id: g.nextId++ });
        G.event(g, { type: 'storm', x, y });
        break;
      }
    }
    if ((g.turn - 1) % SL.SEASON_LEN === 0) G.event(g, { type: 'season', season: se.id });
  }

  // ================= live vision and fog memory =================
  const visCache = new WeakMap();
  function visKey(g) {
    let k = g.units.length * 7 + g.cities.length * 131 + g.turn * 17 + (g.dipV || 0) * 7919;
    for (const u of g.units) k = (Math.imul(k, 31) + u.x * 131 + u.y * 17 + (u.owner + 2) * 7 + u.id * 3 + (u.boat ? 5 : 0)) | 0;
    for (const c of g.cities) k = (Math.imul(k, 31) + (c.owner + 2) * 13 + c.id + (c.watch ? 5 : 0) + c.border * 3) | 0;
    return k;
  }
  G.visible = function (g, pid) {
    let ent = visCache.get(g);
    const key = visKey(g);
    if (!ent || ent.key !== key) { ent = { key, v: {} }; visCache.set(g, ent); }
    if (ent.v[pid]) return ent.v[pid];
    const w = g.map.w, h = g.map.h, vis = new Uint8Array(w * h);
    const mark = (x, y, r) => { for (const [a, b] of U.area(x, y, r, w, h)) vis[b * w + a] = 1; };
    const vig = G.wonderBonus(g, pid, 'vigil') ? 1 : 0;
    for (const u of g.units) if (u.owner >= 0 && G.allied(g, pid, u.owner)) mark(u.x, u.y, G.stats(g, u).vision);
    for (const c of g.cities) if (c.owner >= 0 && G.allied(g, pid, c.owner)) mark(c.x, c.y, c.border + 1 + (c.watch ? 1 : 0) + vig);
    ent.v[pid] = vis;
    return vis;
  };
  G.allied = function (g, a, b) {
    if (a === b) return true;
    if (a < 0 || b < 0) return false;
    if (g.players[a].team === g.players[b].team) return true;
    const r = g.dip && g.dip[dkey(a, b)];
    return !!r && r.s === 'ally';
  };
  // a unit is hidden from a viewer when it is outside that viewer's current sight
  G.hidden = function (g, viewer, u) {
    if (viewer == null || viewer < 0 || u.owner === viewer) return false;
    if (u.owner >= 0 && G.allied(g, viewer, u.owner)) return false;
    if (g.flags && g.flags.fog === false) return G.hiddenExplored(g, viewer, u);
    if (!G.explored(g, viewer, u.x, u.y)) return true;
    if (!G.visible(g, viewer)[u.y * g.map.w + u.x]) return true;
    if (!G.stats(g, u).ab.has('stealth') || !G.enemy(g, viewer, u.owner)) return false;
    if (g.units.some(o => o.owner === viewer && U.dist(o.x, o.y, u.x, u.y) <= 1)) return false;
    if (g.cities.some(c => c.owner === viewer && U.dist(c.x, c.y, u.x, u.y) <= 1)) return false;
    return true;
  };
  G.tileVisible = (g, pid, x, y) => pid == null || pid < 0 || (g.flags && g.flags.fog === false ? G.explored(g, pid, x, y) : !!G.visible(g, pid)[y * g.map.w + x]);
  // remember where enemies were last seen (humans only: the AI does not need markers)
  G.SEEN_TURNS = 6;
  G.updateSeen = function (g, pid) {
    if (pid == null || pid < 0) return;
    const p = g.players[pid];
    if (!p || !p.human || (g.flags && g.flags.fog === false)) return;
    const seen = p.seen || (p.seen = {}), w = g.map.w, vis = G.visible(g, pid);
    for (const u of g.units) {
      if (u.owner === pid || (u.owner >= 0 && G.allied(g, pid, u.owner))) continue;
      if (!G.hidden(g, pid, u)) seen[u.id] = [u.x, u.y, u.type, u.owner, g.turn, u.boat || 0];
    }
    for (const id in seen) {
      const e = seen[id], u = G.unit(g, +id);
      const stillThere = u && u.x === e[0] && u.y === e[1];
      if ((vis[e[1] * w + e[0]] && !stillThere) || g.turn - e[4] > G.SEEN_TURNS || (u && !G.hidden(g, pid, u) && !stillThere)) delete seen[id];
    }
  };
  // markers worth drawing: last-seen enemies that are not currently in sight
  G.seenMarkers = function (g, pid) {
    const p = pid >= 0 && g.players[pid];
    if (!p || !p.seen) return [];
    const out = [];
    for (const id in p.seen) {
      const e = p.seen[id], u = G.unit(g, +id);
      if (u && !G.hidden(g, pid, u)) continue;
      out.push({ id: +id, x: e[0], y: e[1], type: e[2], owner: e[3], age: g.turn - e[4], boat: e[5] || null });
    }
    return out;
  };
  function shareAllyMaps(g, pid) {
    for (const q of g.players) {
      if (q.id === pid || !q.alive || !G.allied(g, pid, q.id) || g.players[pid].team === q.team) continue;
      const a = g.players[pid].explored, b = q.explored;
      for (let i = 0; i < a.length; i++) if (b[i]) a[i] = 1;
    }
  }

  // ================= diplomacy =================
  // states: war (default) · cease (first-contact truce) · peace · ally.  Same-team players are always allied.
  SL.DIPLO = { CEASE: 3, ALLY_AFTER: 3, TREACHERY: 10, TRIBUTE: [5, 10] };
  const dkey = (a, b) => a < b ? a + ',' + b : b + ',' + a;
  G.rel = function (g, a, b) {
    g.dip = g.dip || {};
    const k = dkey(a, b);
    return g.dip[k] || (g.dip[k] = { s: 'war', met: false, t: 0, until: 0 });
  };
  G.relState = function (g, a, b) {
    if (a === b) return 'self';
    if (a < 0 || b < 0) return 'war';
    if (g.players[a].team === g.players[b].team) return 'team';
    const r = g.dip && g.dip[dkey(a, b)];
    return r ? r.s : 'war';
  };
  G.met = (g, a, b) => a === b || (a >= 0 && b >= 0 && (g.players[a].team === g.players[b].team || !!(g.dip && g.dip[dkey(a, b)] && g.dip[dkey(a, b)].met)));
  G.enemy = function (g, a, b) {
    if (a === b) return false;
    if (a < 0 || b < 0) return true; // the Wilds fight everyone
    if (g.players[a].team === g.players[b].team) return false;
    if (g.flags && g.flags.diplomacy === false) return true;
    const r = g.dip && g.dip[dkey(a, b)];
    return !r || r.s === 'war';
  };
  function setState(g, a, b, s, extra) {
    const r = G.rel(g, a, b);
    r.s = s; r.t = g.turn; r.met = true;
    if (s === 'war') r.open = false;
    Object.assign(r, extra || {});
    g.dipV = (g.dipV || 0) + 1;
    g.offers = (g.offers || []).filter(o => !((o.from === a && o.to === b) || (o.from === b && o.to === a)));
    G.event(g, { type: 'diplo', a, b, s });
  }
  G.checkContact = function (g, pid) {
    if (pid == null || pid < 0 || !g.flags || g.flags.diplomacy === false) return;
    const vis = G.visible(g, pid), w = g.map.w;
    for (const q of g.players) {
      if (q.id === pid || !q.alive || q.team === g.players[pid].team) continue;
      const r = G.rel(g, pid, q.id);
      if (r.met) continue;
      const seen = g.units.some(u => u.owner === q.id && vis[u.y * w + u.x]) || g.cities.some(c => c.owner === q.id && vis[c.y * w + c.x]);
      if (!seen) continue;
      setState(g, pid, q.id, 'cease', { until: g.turn + SL.DIPLO.CEASE });
      G.msg(g, `${g.players[pid].name} met ${q.name}: a ${SL.DIPLO.CEASE}-turn truce begins.`, pid);
      G.event(g, { type: 'contact', a: pid, b: q.id });
    }
  };
  G.treacherous = (g, pid) => (g.players[pid].treachery || 0) > g.turn;
  G.attitude = function (g, of, toward) { const a = g.players[of].att || {}; return a[toward] || 0; };
  const bump = (g, of, toward, v) => { const p = g.players[of]; p.att = p.att || {}; p.att[toward] = Math.max(-30, Math.min(30, (p.att[toward] || 0) + v)); };
  // ---- memory: what each faction remembers about the others, for its leader to bring up ----
  // kinds: took (a city), slew (our leader), walled (walls on our border), betrayed, attacked, demanded, refused,
  //        gift, paid, joined (our war), traded, helped
  G.remember = function (g, of, toward, kind, arg, att) {
    if (of == null || toward == null || of < 0 || toward < 0 || of === toward || !g.players[of] || !g.players[toward]) return;
    const p = g.players[of]; p.mem = p.mem || {};
    const list = p.mem[toward] = p.mem[toward] || [];
    let m = list.find(x => x.k === kind);
    if (m) { m.n++; m.t = g.turn; if (arg != null) m.a = arg; }
    else { list.push(m = { k: kind, t: g.turn, n: 1, a: arg != null ? arg : null }); if (list.length > 10) list.sort((x, y) => y.t - x.t).length = 10; }
    if (att) bump(g, of, toward, att);
  };
  const MEM_W = { took: 9, slew: 8, betrayed: 8, walled: 3, attacked: 5, demanded: 4, refused: 2, gift: 4, paid: 5, joined: 7, traded: 3, helped: 5, trespass: 3, allyfoe: 4, hitally: 5, peace: 3 };
  // ---- the relationship meter: how one leader feels about another (-100 to 100), and every reason why ----
  const MEM_TEXT = {
    took: m => 'You took ' + (m.a || 'one of our cities'), slew: m => 'You struck down ' + (m.a || 'our leader'), walled: () => 'You walled off our border',
    betrayed: () => 'You broke a treaty with us', attacked: () => 'You made war on us', demanded: () => 'You demanded tribute from us', refused: () => 'You turned down our offers',
    trespass: () => 'Your troops entered our land uninvited', allyfoe: m => 'You allied with our enemy' + (m.a ? ', the ' + m.a : ''), hitally: m => 'You attacked our ally' + (m.a ? ', the ' + m.a : ''),
    gift: () => 'You sent us gifts', paid: () => 'You paid us tribute', joined: m => 'You fought beside us' + (m.a ? ' against the ' + m.a : ''), traded: () => 'We have traded well together',
    helped: () => 'You came to our aid', peace: () => 'You made peace with us',
  };
  const GOOD_MEM = { gift: 1, paid: 1, joined: 1, traded: 1, helped: 1, peace: 1 };
  const GRAVE = { took: 1, slew: 1, betrayed: 1 }; // grave wrongs fade slowly; the rest are forgotten in time
  SL.REL_TIERS = [
    { min: 45, id: 'devoted', name: 'Devoted', icon: '😊', color: '#5ad06a', desc: 'They trust you completely: generous terms, favours granted, war at your side.' },
    { min: 15, id: 'cordial', name: 'Cordial', icon: '🙂', color: '#a8d85a', desc: 'They like you: fair or better terms, open to alliances and open borders.' },
    { min: -5, id: 'wary', name: 'Wary', icon: '😐', color: '#e8d050', desc: 'They are unsure of you: ordinary terms, no favours.' },
    { min: -25, id: 'cold', name: 'Cold', icon: '😒', color: '#e8a040', desc: 'They distrust you: steep prices, no alliances, borders or joint wars.' },
    { min: -60, id: 'hostile', name: 'Hostile', icon: '😠', color: '#e86a3a', desc: 'They resent you: they will talk only of peace and tribute.' },
    { min: -1e9, id: 'furious', name: 'Furious', icon: '😡', color: '#d83030', desc: 'They hate you: they barely listen, and peace will cost you dearly.' },
  ];
  SL.relTier = score => SL.REL_TIERS.find(t => score >= t.min);
  G.relation = function (g, of, toward) {
    const P = g.players[of], Q = g.players[toward], reasons = [];
    if (!P || !Q || of === toward) return { score: 0, tier: SL.relTier(0), reasons };
    const add = (text, v) => { v = Math.round(v); if (v) reasons.push({ text: U.tidy(text), v }); };
    const pers = (SL.AI && SL.AI.PERSONA && SL.AI.PERSONA[P.persona]) || {}, grudge = pers.grudge || 1, kind = P.persona;
    // what they remember: each wrong or favour, weighed by how grave, how often and how long ago
    for (const m of (P.mem && P.mem[toward]) || []) {
      const age = Math.max(0, g.turn - m.t), fade = 1 / (1 + age / (GRAVE[m.k] ? 30 : 10));
      const base = (MEM_W[m.k] || 2) * (1 + Math.min(3, m.n - 1) * 0.35) * fade;
      add((MEM_TEXT[m.k] ? MEM_TEXT[m.k](m) : m.k) + (m.n > 1 ? ' (' + m.n + ' times)' : ''), GOOD_MEM[m.k] ? base * 2 : -base * 2.4 * grudge);
    }
    // where things stand now
    const st = G.relState(g, of, toward), r = G.rel(g, of, toward);
    if (st === 'war') add('We are at war', -30);
    else if (st === 'cease') add('Only a fragile truce holds between us', -4);
    else if (st === 'peace') add(r.auto ? 'We live in peace' : 'We signed a peace treaty', r.auto ? 4 : 8);
    else if (st === 'ally' || st === 'team') add('We are allies', 30);
    if (G.bordersOpen(g, of, toward)) add('Our borders are open to each other', 6 + (kind === 'merchant' ? 6 : 0));
    if (G.treacherous(g, toward)) add('You are known to break your word', kind === 'oathkeeper' ? -30 : kind === 'schemer' ? -5 : -15);
    const tres = G.trespassers ? G.trespassers(g, of, toward).length : 0;
    if (tres) add('Your troops stand on our land right now', -5 * Math.min(3, tres) * (pers.border || 1));
    for (const x of g.players) {
      if (!x.alive || x.id === of || x.id === toward || !G.met(g, of, x.id)) continue;
      const a = G.relState(g, of, x.id), b = G.relState(g, toward, x.id);
      if (a === 'war' && b === 'war' && st !== 'war') add('We share an enemy: the ' + x.name, 12);
      else if (a === 'war' && (b === 'ally' || b === 'team')) add('You stand with our enemy, the ' + x.name, -12);
      else if ((a === 'ally' || a === 'team') && b === 'war') add('You are at war with our ally, the ' + x.name, -14);
    }
    // the way they see the world
    const rt = (G.power(g, toward) + 4) / (G.power(g, of) + 4);
    if (kind === 'conqueror') add(rt > 1.4 ? 'They respect your strength' : rt < 0.7 ? 'They think you weak' : '', rt > 1.4 ? 8 : rt < 0.7 ? -8 : 0);
    else if (kind === 'raider' && rt < 0.7) add('They see easy prey', -6);
    else if (kind === 'hermit') add('They distrust all outsiders', -10);
    else if (kind === 'zealot') { const sh = g.map.tiles.filter(t => t.imp === 'shrine' && G.terrOwner(g, t) === toward).length; add(sh >= 3 ? 'They admire your shrines' : 'They find you faithless', sh >= 3 ? 8 : -5); }
    else if (kind === 'scholar' && Object.keys(Q.techs).length > Object.keys(P.techs).length + 3) add('They admire your learning', 6);
    else if (kind === 'guardian' && g.cities.some(c => c.owner === toward && g.cities.some(o => o.owner === of && U.dist(o.x, o.y, c.x, c.y) <= 3))) add('Your cities crowd our border', -6);
    if (kind !== 'hermit' && kind !== 'guardian' && g.cities.some(c => c.owner === toward && g.cities.some(o => o.owner === of && U.dist(o.x, o.y, c.x, c.y) <= 3))) add('Our borders press against each other', -3);
    // all the rest of your dealings
    add('Your dealings so far', G.attitude(g, of, toward) * 0.8);
    reasons.sort((a, b) => Math.abs(b.v) - Math.abs(a.v));
    const score = Math.max(-100, Math.min(100, Math.round(reasons.reduce((a, x) => a + x.v, 0))));
    return { score, tier: SL.relTier(score), reasons };
  };
  G.memories = function (g, of, toward) {
    const p = g.players[of], list = (p && p.mem && p.mem[toward]) || [];
    return list.map(m => Object.assign({ w: (MEM_W[m.k] || 1) * (1 + Math.min(3, m.n - 1) * 0.3) / (1 + Math.max(0, g.turn - m.t) / 8) }, m)).sort((a, b) => b.w - a.w);
  };
  // ---- borders: at peace or in a truce, a faction's land is closed to the other unless borders are open ----
  G.bordersOpen = (g, a, b) => { const r = g.dip && g.dip[dkey(a, b)]; return !!(r && r.open); };
  G.closedTo = function (g, a, b) {
    if (a === b || a < 0 || b < 0 || !g.flags || g.flags.diplomacy === false) return false;
    if (g.players[a].team === g.players[b].team) return false;
    const r = g.dip && g.dip[dkey(a, b)];
    return !!r && (r.s === 'peace' || r.s === 'cease') && !r.open;
  };
  // a unit entered land it has no leave to enter: the owner resents it, and may take it as an act of war
  G.trespass = function (g, who, owner, x, y) {
    if (!G.closedTo(g, who, owner)) return;
    const r = G.rel(g, who, owner), key = who < owner ? 'ta' : 'tb';
    if (r[key] === g.turn) return; // once per turn
    r[key] = g.turn;
    bump(g, owner, who, -3);
    G.remember(g, owner, who, 'trespass');
    G.msg(g, `${g.players[who].name} troops entered ${g.players[owner].name} land without an open-borders treaty.`, owner);
    G.event(g, { type: 'trespass', a: who, b: owner, x, y });
  };
  // units of `who` standing in `owner`'s land without leave
  G.trespassers = (g, owner, who) => G.closedTo(g, who, owner) ? g.units.filter(u => u.owner === who && !u.boat && G.isLand(G.T(g, u.x, u.y)) && G.terrOwner(g, G.T(g, u.x, u.y)) === owner) : [];
  // the techs `from` could teach `to`
  G.tradeTechs = function (g, from, to) {
    const pf = g.players[from];
    return Object.keys(pf.techs).filter(t => pf.techs[t] && SL.TECHS[t] && G.canResearch(g, to, t)).sort((a, b) => SL.TECHS[a].tier - SL.TECHS[b].tier);
  };
  // land tiles `of` has explored that `to` has not
  G.mapGain = function (g, of, to) {
    const a = g.players[of].explored, b = g.players[to].explored; let n = 0;
    for (let i = 0; i < a.length; i++) if (a[i] && !b[i]) n++;
    return n;
  };
  // whether a deal's particulars still hold
  G.offerOk = function (g, o) {
    const pf = g.players[o.from], pt = g.players[o.to];
    if (!pf || !pt || !pf.alive || !pt.alive || pf.stars < (o.give || 0)) return false;
    if (o.kind === 'tech') return !!(o.gt || o.at) && (!o.gt || (pf.techs[o.gt] && G.canResearch(g, o.to, o.gt))) && (!o.at || (pt.techs[o.at] && G.canResearch(g, o.from, o.at)));
    if (o.kind === 'joinwar') { const tq = g.players[o.target]; return !!tq && tq.alive && G.met(g, o.to, o.target) && G.relState(g, o.from, o.target) === 'war' && !['war', 'ally', 'team', 'self'].includes(G.relState(g, o.to, o.target)); }
    return true;
  };
  // what a proposal would need before it can be made
  G.canPropose = function (g, from, to, kind) {
    if (!g.flags || g.flags.diplomacy === false) return { ok: false, why: 'Diplomacy is off' };
    if (from === to || !g.players[to] || !g.players[to].alive) return { ok: false, why: 'Unavailable' };
    if (g.players[from].team === g.players[to].team) return { ok: false, why: 'Teammates' };
    const r = G.rel(g, from, to);
    if (!r.met) return { ok: false, why: 'Not met yet' };
    if ((g.offers || []).some(o => o.from === from && o.to === to)) return { ok: false, why: 'Offer pending' };
    if (kind === 'peace') return (r.s === 'war' || r.s === 'cease') ? { ok: true } : { ok: false, why: 'Already at peace' };
    if (kind === 'demand') return (r.s === 'peace' || r.s === 'cease') ? (g.players[to].stars > 0 ? { ok: true } : { ok: false, why: 'They have no stars' }) : { ok: false, why: 'Only while not at war' };
    if (kind === 'borders') return r.s === 'peace' ? (r.open ? { ok: false, why: 'Borders already open' } : { ok: true }) : { ok: false, why: r.s === 'ally' ? 'Allies already share their lands' : 'Make peace first' };
    if (kind === 'tech' || kind === 'map') return r.s === 'war' ? { ok: false, why: 'Not while at war' } : { ok: true };
    if (kind === 'joinwar') return r.s === 'war' ? { ok: false, why: 'Make peace with them first' } : { ok: true };
    if (kind === 'ally') {
      if (r.s === 'ally') return { ok: false, why: 'Already allied' };
      if (r.s !== 'peace') return { ok: false, why: 'Make peace first' };
      if (g.turn - r.t < SL.DIPLO.ALLY_AFTER) return { ok: false, why: 'Peace must hold ' + (SL.DIPLO.ALLY_AFTER - (g.turn - r.t)) + ' more turn(s)' };
      return { ok: true };
    }
    return { ok: false, why: 'Unknown' };
  };
  // forming this alliance would leave every survivor allied: the match would end on the spot
  G.wouldEndGame = function (g, a, b) {
    const alive = g.players.filter(p => p.alive);
    const r = G.rel(g, a, b), was = r.s; r.s = 'ally';
    const all = alive.every(p => alive.every(q => G.allied(g, p.id, q.id)));
    r.s = was;
    return all;
  };
  // ex: { gt: tech `from` gives, at: tech `from` asks for, target: the faction a joint war is against }
  G.propose = function (g, from, to, kind, give, ask, ex) {
    give = Math.max(0, give | 0); ask = Math.max(0, ask | 0);
    const ok = G.canPropose(g, from, to, kind);
    if (!ok.ok || g.players[from].stars < give) return null;
    const offer = Object.assign({ id: g.nextId++, from, to, kind, give, ask, turn: g.turn }, ex ? { gt: ex.gt || null, at: ex.at || null, target: ex.target != null ? ex.target : null } : {});
    if (!G.offerOk(g, offer)) return null;
    if (!g.players[to].human) {
      const v = SL.AI && SL.AI.weighOffer ? SL.AI.weighOffer(g, to, offer) : { yes: false };
      if (v.yes) applyOffer(g, offer);
      else { bump(g, from, to, -1); G.remember(g, from, to, 'refused'); }
      // a counter-offer: the price at which they would say yes, good for the rest of this turn
      let counter = null;
      if (!v.yes && v.counter && g.players[from].stars >= v.counter.give && g.players[to].stars >= v.counter.ask) {
        counter = { kind, from, to, give: v.counter.give, ask: v.counter.ask, gt: offer.gt || null, at: offer.at || null, target: offer.target != null ? offer.target : null, turn: g.turn };
        const am = g.players[to].aimem = g.players[to].aimem || {}; am.counter = counter;
      }
      return { accepted: !!v.yes, offer, counter, refuse: v.refuse || null };
    }
    g.offers.push(offer);
    G.event(g, { type: 'offer', offer });
    return { pending: true, offer };
  };
  // a demand for tribute: pay up, or the demander remembers the insult
  G.demand = function (g, from, to, amt) {
    amt = Math.max(1, amt | 0);
    if (!G.canPropose(g, from, to, 'demand').ok) return null;
    const offer = { id: g.nextId++, from, to, kind: 'demand', give: 0, ask: amt, turn: g.turn };
    G.remember(g, to, from, 'demanded');
    if (!g.players[to].human) {
      const yes = SL.AI && SL.AI.judgeOffer ? SL.AI.judgeOffer(g, to, offer) : false;
      if (yes) applyOffer(g, offer); else spurn(g, offer);
      return { accepted: !!yes, offer };
    }
    g.offers.push(offer);
    G.event(g, { type: 'offer', offer });
    return { pending: true, offer };
  };
  function spurn(g, o) {
    const pf = g.players[o.from];
    bump(g, o.from, o.to, -4);
    pf.aimem = pf.aimem || {}; (pf.aimem.spurned = pf.aimem.spurned || {})[o.to] = g.turn;
    G.msg(g, `${g.players[o.to].name} refused ${pf.name}'s demand for tribute.`, o.from);
  }
  function applyOffer(g, o) {
    const pf = g.players[o.from], pt = g.players[o.to];
    if (o.kind === 'demand') {
      const amt = Math.min(o.ask, pt.stars);
      pt.stars -= amt; pf.stars += amt;
      bump(g, o.from, o.to, 3); bump(g, o.to, o.from, -3);
      G.msg(g, `${pt.name} paid ${pf.name} ${amt} stars in tribute.`, o.from);
      G.event(g, { type: 'tribute', from: o.to, to: o.from, amt });
      G.remember(g, o.from, o.to, 'paid');
      return;
    }
    if (o.kind === 'tech' || o.kind === 'map' || o.kind === 'borders' || o.kind === 'joinwar') {
      const give = Math.min(o.give || 0, pf.stars), ask = Math.min(o.ask || 0, pt.stars);
      pf.stars -= give; pt.stars += give; pt.stars -= ask; pf.stars += ask;
      let text;
      if (o.kind === 'tech') {
        if (o.gt) { pt.techs[o.gt] = true; G.learned(g, o.to, o.gt); }
        if (o.at) { pf.techs[o.at] = true; G.learned(g, o.from, o.at); }
        const nm = (pid, t) => SL.techName ? SL.techName(g.players[pid].faction, t) : SL.TECHS[t].name;
        text = o.gt && o.at ? `${pf.name} and ${pt.name} traded knowledge: ${nm(o.from, o.gt)} for ${nm(o.to, o.at)}.` : o.gt ? `${pf.name} taught ${pt.name} ${nm(o.to, o.gt)}.` : `${pt.name} taught ${pf.name} ${nm(o.from, o.at)}.`;
      } else if (o.kind === 'map') {
        const a = pf.explored, b = pt.explored;
        for (let i = 0; i < a.length; i++) if (a[i] || b[i]) a[i] = b[i] = 1;
        text = `${pf.name} and ${pt.name} shared their maps.`;
      } else if (o.kind === 'borders') {
        G.rel(g, o.from, o.to).open = true; g.dipV = (g.dipV || 0) + 1;
        text = `${pf.name} and ${pt.name} opened their borders to each other.`;
      } else {
        G.declareWar(g, o.to, o.target);
        G.remember(g, o.from, o.to, 'joined', g.players[o.target].name, 4);
        text = `${pt.name} joined ${pf.name}'s war against ${g.players[o.target].name}.`;
      }
      bump(g, o.to, o.from, 2 + give); bump(g, o.from, o.to, 2);
      if (o.kind !== 'joinwar') { G.remember(g, o.to, o.from, 'traded'); G.remember(g, o.from, o.to, 'traded'); }
      G.msg(g, text, o.from);
      G.event(g, { type: 'deal', offer: o });
      return;
    }
    const give = Math.min(o.give, pf.stars), ask = Math.min(o.ask, pt.stars);
    pf.stars -= give; pt.stars += give; pt.stars -= ask; pf.stars += ask;
    const wasWar = G.relState(g, o.from, o.to) === 'war';
    setState(g, o.from, o.to, o.kind === 'ally' ? 'ally' : 'peace', { auto: false });
    bump(g, o.to, o.from, 3 + give); bump(g, o.from, o.to, 3);
    if (wasWar) { G.remember(g, o.from, o.to, 'peace'); G.remember(g, o.to, o.from, 'peace'); }
    if (o.kind === 'ally') for (const x of g.players) { // whoever is at war with one of them takes note
      if (!x.alive || x.id === o.from || x.id === o.to) continue;
      if (G.relState(g, x.id, o.from) === 'war' && G.met(g, x.id, o.to)) G.remember(g, x.id, o.to, 'allyfoe', pf.name, -3);
      if (G.relState(g, x.id, o.to) === 'war' && G.met(g, x.id, o.from)) G.remember(g, x.id, o.from, 'allyfoe', pt.name, -3);
    }
    if (o.kind === 'ally') shareAllyMaps(g, o.from), shareAllyMaps(g, o.to);
    G.msg(g, o.kind === 'ally' ? `${pf.name} and ${pt.name} formed an alliance.` : `${pf.name} and ${pt.name} made peace.`, o.from);
  }
  G.respond = function (g, offerId, accept) {
    const o = (g.offers || []).find(x => x.id === offerId);
    if (!o) return null;
    g.offers = g.offers.filter(x => x !== o);
    if (o.kind === 'demand') {
      if (accept && g.players[o.to].stars >= o.ask) { applyOffer(g, o); return { accepted: true, offer: o }; }
      spurn(g, o); return { accepted: false, offer: o };
    }
    if (accept && G.canPropose(g, o.from, o.to, o.kind).ok && G.offerOk(g, o) && g.players[o.from].stars >= o.give && g.players[o.to].stars >= (o.ask || 0)) { applyOffer(g, o); return { accepted: true, offer: o }; }
    if (!accept) { bump(g, o.from, o.to, -2); G.remember(g, o.from, o.to, 'refused'); }
    return { accepted: false, offer: o };
  };
  G.declareWar = function (g, a, b) {
    if (!g.flags || g.flags.diplomacy === false || a === b || g.players[a].team === g.players[b].team) return false;
    const r = G.rel(g, a, b), was = r.s;
    if (was === 'war') return false;
    const informal = was === 'peace' && r.auto; // a peace nobody signed is easier (but not free) to break
    const provoked = G.trespassers(g, a, b).length > 0; // their troops stand on our land uninvited: war is justified
    setState(g, a, b, 'war', { auto: false });
    // breaking a truce or treaty marks you as treacherous: nobody will sign with you for a while
    const brk = provoked ? 0 : was === 'cease' ? 5 : informal ? 3 : SL.DIPLO.TREACHERY;
    if (brk) g.players[a].treachery = Math.max(g.players[a].treachery || 0, g.turn + brk);
    for (const q of g.players) if (q.alive && q.id !== a) bump(g, q.id, a, provoked ? (q.id === b ? -6 : 0) : q.id === b ? (informal ? -12 : -20) : (informal ? -2 : -6));
    if (!provoked) G.remember(g, b, a, was === 'peace' && !informal || was === 'ally' ? 'betrayed' : 'attacked');
    for (const x of g.players) if (x.alive && x.id !== a && x.id !== b && G.relState(g, x.id, b) === 'ally' && G.met(g, x.id, a)) G.remember(g, x.id, a, 'hitally', g.players[b].name, provoked ? -1 : -3);
    // allies honour their pact
    for (const q of g.players) {
      if (!q.alive || q.id === a || q.id === b || q.team === g.players[a].team) continue;
      if (G.relState(g, q.id, b) === 'ally' && G.relState(g, q.id, a) !== 'ally' && G.relState(g, q.id, a) !== 'war') { setState(g, q.id, a, 'war'); G.msg(g, `${q.name} joins the war to defend ${g.players[b].name}.`, q.id); }
    }
    G.msg(g, `${g.players[a].name} declared war on ${g.players[b].name}${provoked ? ' to drive out their trespassing troops' : was === 'peace' || was === 'ally' ? ', breaking their treaty' : ''}!`, a);
    G.event(g, { type: 'war', a, b, was, provoked });
    return true;
  };
  G.tribute = function (g, from, to, amt) {
    amt = amt | 0;
    if (amt <= 0 || from === to || !g.players[to] || !g.players[to].alive || g.players[from].stars < amt || !G.met(g, from, to)) return false;
    g.players[from].stars -= amt; g.players[to].stars += amt;
    bump(g, to, from, Math.round(amt * 1.5));
    G.remember(g, to, from, 'gift', amt);
    G.msg(g, `${g.players[from].name} sent ${amt} stars to ${g.players[to].name}.`, from);
    G.event(g, { type: 'tribute', from, to, amt });
    return true;
  };
  G.power = function (g, pid) {
    let s = 0;
    for (const u of g.units) if (u.owner === pid) { const d = SL.UNITS[u.type]; s += (d.super ? 20 : d.cost + 2) * (0.5 + 0.5 * u.hp / G.stats(g, u).maxHp); }
    for (const c of g.cities) if (c.owner === pid) s += 4 + c.level;
    return s;
  };

  // ================= the Wilds =================
  G.initWilds = function (g) {
    const w = g.map.w, h = g.map.h;
    const starts = g.cities.filter(c => c.capital).map(c => [c.x, c.y]);
    const far = (x, y, d) => starts.every(([a, b]) => U.dist(a, b, x, y) >= d);
    // marauder camps sit beside ruins, guarding their treasure
    const camps = g.map.tiles.map((t, i) => t.camp ? i : -1).filter(i => i >= 0);
    if (!camps.length && !g.map.custom) {
      const want = Math.max(2, Math.round(w * h / 85));
      const free = (a, b, d) => { const t = G.T(g, a, b); return (t.t === 'field' || t.t === 'forest') && !t.res && !t.village && !t.ruin && t.city < 0 && far(a, b, d) && !camps.some(ci => U.dist(ci % w, (ci / w) | 0, a, b) < 4); };
      const ruins = g.map.tiles.map((t, i) => t.ruin ? i : -1).filter(i => i >= 0);
      // first beside existing ruins (far from capitals, then a little closer)
      for (const d of [4, 3]) for (const ri of ruins) {
        if (camps.length >= want) break;
        const rx = ri % w, ry = (ri / w) | 0;
        if (!far(rx, ry, d)) continue;
        const spot = U.neighbors(rx, ry, w, h).find(([a, b]) => free(a, b, d));
        if (!spot) continue;
        G.T(g, spot[0], spot[1]).camp = true; camps.push(spot[1] * w + spot[0]);
      }
      // still short: raise a camp in the wilderness with a ruin of its own beside it
      const land = g.map.tiles.map((t, i) => i).filter(i => free(i % w, (i / w) | 0, 4));
      for (let tries = 0; camps.length < want && land.length && tries < 40; tries++) {
        const i = land.splice((G.rand(g) * land.length) | 0, 1)[0], x = i % w, y = (i / w) | 0;
        if (!free(x, y, 4)) continue;
        const rs = U.neighbors(x, y, w, h).find(([a, b]) => { const t = G.T(g, a, b); return G.isLand(t) && !t.res && !t.village && !t.ruin && t.city < 0 && t.t !== 'mountain'; });
        if (!rs) continue;
        G.T(g, rs[0], rs[1]).ruin = true;
        G.T(g, x, y).camp = true; camps.push(i);
      }
    }
    // each camp takes the type that suits its land
    for (const ci of camps) { const t = g.map.tiles[ci]; if (t.camp === true || !SL.CAMPS[t.camp]) t.camp = G.pickCamp(g, ci % w, (ci / w) | 0); }
    for (const ci of camps) {
      const x = ci % w, y = (ci / w) | 0, C = SL.CAMPS[g.map.tiles[ci].camp];
      if (!G.unitAt(g, x, y)) { const u = G.spawn(g, C.guard[(G.rand(g) * C.guard.length) | 0], -1, x, y, null); u.lair = ci; }
    }
    // every camp starts at tier 1 and grows every SL.CAMP_TIER_TURNS rounds
    for (const ci of camps) { const t = g.map.tiles[ci]; t.campTier = t.campTier || 1; t.campBorn = t.campBorn != null ? t.campBorn : g.turn; }
    // sea monsters roam the open water from the first day: more seas, more monsters
    const wet = g.map.tiles.map((t, i) => G.isWater(t) ? i : -1).filter(i => i >= 0 && far(i % w, (i / w) | 0, 3));
    const deep = wet.filter(i => g.map.tiles[i].t === 'ocean');
    const nSea = wet.length < 10 ? 0 : U.clamp(Math.round(wet.length / 26), 1, 7);
    for (let k = 0, tries = 0; k < nSea && tries < 40; tries++) {
      const pool = deep.length > k * 6 ? deep : wet, i = pool[(G.rand(g) * pool.length) | 0];
      if (G.unitAt(g, i % w, (i / w) | 0) || g.units.some(o => o.owner < 0 && SL.UNITS[o.type].sea && U.dist(o.x, o.y, i % w, (i / w) | 0) < 3)) continue;
      const u = G.spawn(g, G.pickSeaMonster(g), -1, i % w, (i / w) | 0, null); u.roamer = true; k++;
    }
  };
  // the water a sea monster can wander to: a random sea tile a few steps away
  function roamGoal(g, u) {
    const w = g.map.w, h = g.map.h, opts = [];
    for (let y = Math.max(0, u.y - 7); y <= Math.min(h - 1, u.y + 7); y++) for (let x = Math.max(0, u.x - 7); x <= Math.min(w - 1, u.x + 7); x++) {
      const d = U.dist(x, y, u.x, u.y); if (d < 3) continue;
      const t = G.T(g, x, y); if (G.isWater(t) && !g.cities.some(c => U.dist(c.x, c.y, x, y) <= 1)) opts.push(y * w + x);
    }
    return opts.length ? opts[(G.rand(g) * opts.length) | 0] : null;
  }
  G.pickSeaMonster = function (g) {
    const pool = SL.SEA_MONSTERS.filter(m => g.turn >= m[2]), tot = pool.reduce((a, m) => a + m[1], 0);
    let r = G.rand(g) * tot; for (const m of pool) { r -= m[1]; if (r <= 0) return m[0]; } return pool[0][0];
  };
  // now and then something new rises from the deep, far from any city
  function seaRise(g) {
    const w = g.map.w, sea = g.units.filter(u => u.owner < 0 && SL.UNITS[u.type].sea).length;
    const wet = g.map.tiles.map((t, i) => G.isWater(t) ? i : -1).filter(i => i >= 0);
    const deep = wet.filter(i => g.map.tiles[i].t === 'ocean');
    const cap = wet.length < 10 ? 0 : U.clamp(Math.round(wet.length / 22), 1, 9);
    if (sea >= cap) return null;
    for (let k = 0; k < 14; k++) {
      const pool = deep.length && k < 8 ? deep : wet, i = pool[(G.rand(g) * pool.length) | 0], x = i % w, y = (i / w) | 0;
      if (G.unitAt(g, x, y) || g.cities.some(c => U.dist(c.x, c.y, x, y) <= 2) || g.units.some(u => u.owner >= 0 && U.dist(u.x, u.y, x, y) <= 2)) continue;
      const u = G.spawn(g, G.pickSeaMonster(g), -1, x, y, null); u.roamer = true;
      return u;
    }
    return null;
  }
  // which camp type fits a tile: cold, hot, dead, wet, coastal, mountain-side or forest land
  G.pickCamp = function (g, x, y) {
    const t = G.T(g, x, y), cl = SL.climateOf(t.biome), f = SL.FACTIONS[t.biome];
    const nb = U.neighbors(x, y, g.map.w, g.map.h).map(([a, b]) => G.T(g, a, b));
    const ok = [];
    const dead = f && (f.cat === 'evil' || ['dead', 'bone', 'mushroom', 'ashen'].includes(f.biome.tree));
    const wet = f && ['willow', 'mushroom', 'jungle', 'bamboo'].includes(f.biome.tree);
    for (const id in SL.CAMPS) {
      const w = SL.CAMPS[id].where;
      if (w === 'any' || (w === 'forest' && t.t === 'forest') || (w === 'field' && t.t === 'field') || (w === 'cold' && cl === 'cold') || (w === 'hot' && cl === 'hot')
        || (w === 'dead' && dead) || (w === 'wet' && wet) || (w === 'coast' && nb.some(o => G.isWater(o))) || (w === 'mountain' && nb.some(o => o.t === 'mountain')))
        ok.push(id, ...(['any', 'coast', 'field'].includes(w) ? [] : [id])); // camps tied to rarer land are twice as likely
    }
    return ok[(G.rand(g) * ok.length) | 0] || 'marauder';
  };
  G.campInfo = t => SL.CAMPS[SL.campOf(t)] || null;
  function wildTargets(g, u, s) {
    return g.units.filter(o => o.owner >= 0 && U.dist(o.x, o.y, u.x, u.y) <= s.rng && !G.hidden(g, -1, o));
  }
  // Monsters act once per round. A generator so the UI can animate each step.
  G.wildsTurn = function* (g) {
    const REC = G.REC;
    g.wildsDue = false;
    const w = g.map.w;
    // camps grow every SL.CAMP_TIER_TURNS rounds; a tier-5 camp calls its Warlord and is maxed out
    if (g.flags.wilds && !g.tameWilds) for (let i = 0; i < g.map.tiles.length; i++) {
      const t = g.map.tiles[i]; if (!t.camp) continue;
      if (t.campBorn == null) { t.campBorn = g.turn; t.campTier = 1; }
      const tier = Math.min(5, 1 + Math.floor((g.turn - t.campBorn) / SL.CAMP_TIER_TURNS));
      if (tier <= (t.campTier || 1)) continue;
      t.campTier = tier;
      const x = i % w, y = (i / w) | 0, C = G.campInfo(t);
      for (const p of g.players) if (p.alive && G.explored(g, p.id, x, y)) G.msg(g, `${C.name} grows to tier ${tier}${tier >= 5 ? ': its Warlord takes the field!' : '.'}`, p.id);
      yield { type: 'campUp', x, y, tier };
      if (tier >= 5 && !t.campBoss) {
        const pos = G.unitAt(g, x, y) ? G.freeNear(g, x, y) : [x, y];
        if (pos) { t.campBoss = true; REC.mute++; const b = G.spawn(g, SL.campBoss(SL.campOf(t)), -1, pos[0], pos[1], null); REC.mute--; b.lair = i; b.tier = 5; b.raider = true; b.boss = true; yield { type: 'spawn', uid: b.id, x: pos[0], y: pos[1], boss: true }; }
      }
    }
    // camps call raiders every few rounds while they have room: bigger camps more often, more of them, stronger
    if (g.flags.wilds && g.turn > 2 && !g.tameWilds) {
      for (let i = 0; i < g.map.tiles.length; i++) {
        if (!g.map.tiles[i].camp) continue;
        const C = G.campInfo(g.map.tiles[i]), tier = g.map.tiles[i].campTier || 1;
        if (g.turn % (tier >= 5 ? 2 : tier >= 3 ? 3 : 4) !== 0) continue;
        const x = i % w, y = (i / w) | 0;
        if (g.units.filter(u => u.owner < 0 && u.lair === i && !u.boss).length >= 2 + Math.floor(tier / 2)) continue;
        const pos = G.unitAt(g, x, y) ? G.freeNear(g, x, y) : [x, y];
        if (!pos) continue;
        // a grown camp can call raiders before their time
        const pool = C.raid.filter(r => g.turn + (tier - 1) * 6 >= r[1]);
        // later arrivals are favoured once they unlock, the more so the bigger the camp
        let type = pool[0][0];
        for (let k = pool.length - 1; k >= 0; k--) if (k === 0 || G.rand(g) < 0.3 + tier * 0.08) { type = pool[k][0]; break; }
        let at = pos;
        if (SL.UNITS[type].water) { // sea raiders rise from water next to the camp, or a land raider comes instead
          at = null;
          for (const [a, b] of U.neighbors(x, y, w, g.map.h)) { const tt = G.T(g, a, b); if (tt && G.isWater(tt) && !G.unitAt(g, a, b)) { at = [a, b]; break; } }
          if (!at) { type = pool[0][0]; at = pos; if (SL.UNITS[type].water) continue; }
        }
        REC.mute++; const nu = G.spawn(g, type, -1, at[0], at[1], null); REC.mute--;
        nu.lair = i; nu.raider = true; nu.tier = tier; nu.hp = G.stats(g, nu).maxHp;
        yield { type: 'spawn', uid: nu.id, x: at[0], y: at[1] };
      }
    }
    if (g.flags.wilds && g.turn > 3 && g.turn % 3 === 0 && !g.tameWilds) { G.REC.mute++; const nu = seaRise(g); G.REC.mute--; if (nu) yield { type: 'spawn', uid: nu.id, x: nu.x, y: nu.y }; }
    // invaders (js/engine/endgame.js) land and plunder on their own plan
    if (G.invasionRound) yield* G.invasionRound(g);
    const list = g.units.filter(u => u.owner < 0 && !u.inv).map(u => u.id);
    for (const id of list) {
      const u = G.unit(g, id);
      if (!u || g.over) continue;
      const s0 = G.stats(g, u);
      if (u.idle) u.hp = Math.min(s0.maxHp, u.hp + 2);
      if (s0.ab.has('regen')) u.hp = Math.min(s0.maxHp, u.hp + 2);
      u.moved = u.attacked = false; u.frozen = 0;
      // a roaming sea monster's lair is wherever it is heading
      if (u.roamer || (SL.UNITS[u.type].sea && u.lair == null)) {
        u.roamer = true;
        if (u.roam == null || U.dist(u.x, u.y, u.roam % w, (u.roam / w) | 0) <= 1 || G.rand(g) < 0.08) u.roam = roamGoal(g, u);
        u.lair = u.roam != null ? u.roam : u.y * w + u.x; u.leash = 9;
      }
      const lx = u.lair != null ? u.lair % w : u.x, ly = u.lair != null ? (u.lair / w) | 0 : u.y;
      const leash = u.leash != null ? u.leash : u.raider ? 6 + (u.tier || 1) : 3;
      let acted = false;
      // 1. strike anything in reach
      let tg = wildTargets(g, u, s0).sort((a, b) => a.hp - b.hp)[0];
      if (tg) {
        REC.mute++; const res = G.attack(g, u, tg); REC.mute--;
        if (res) { acted = true; yield { type: 'attack', res }; }
      }
      // 2. otherwise hunt prey near the lair (raiders roam further, towards cities)
      const uu = G.unit(g, id);
      if (!uu || acted) continue;
      const prey = g.units.filter(o => o.owner >= 0 && U.dist(o.x, o.y, lx, ly) <= leash && U.dist(o.x, o.y, uu.x, uu.y) <= 4 && !G.hidden(g, -1, o));
      let goal = null;
      if (prey.length) { const p = prey.sort((a, b) => U.dist(a.x, a.y, uu.x, uu.y) - U.dist(b.x, b.y, uu.x, uu.y) || a.hp - b.hp)[0]; goal = [p.x, p.y]; }
      else if (uu.raider) {
        const c = g.cities.filter(c => c.owner >= 0 && U.dist(c.x, c.y, lx, ly) <= leash).sort((a, b) => U.dist(a.x, a.y, uu.x, uu.y) - U.dist(b.x, b.y, uu.x, uu.y))[0];
        if (c) goal = [c.x, c.y];
      }
      if (!goal && uu.roamer && uu.roam != null) goal = [uu.roam % w, (uu.roam / w) | 0];
      if (!goal && U.dist(uu.x, uu.y, lx, ly) > 1) goal = [lx, ly];
      if (!goal && G.rand(g) < 0.35) goal = [lx + ((G.rand(g) * 5) | 0) - 2, ly + ((G.rand(g) * 5) | 0) - 2];
      if (!goal) { uu.idle = true; continue; }
      const opts = [...G.moveTargets(g, uu).values()].filter(o => U.dist(o.x, o.y, lx, ly) <= leash);
      if (!opts.length) { uu.idle = true; continue; }
      opts.sort((a, b) => U.dist(a.x, a.y, goal[0], goal[1]) - U.dist(b.x, b.y, goal[0], goal[1]));
      const best = opts[0];
      if (U.dist(best.x, best.y, goal[0], goal[1]) >= U.dist(uu.x, uu.y, goal[0], goal[1])) { uu.idle = true; continue; }
      REC.mute++; const mv = G.move(g, uu, best.x, best.y); REC.mute--;
      uu.idle = false;
      if (mv) yield { type: 'move', uid: uu.id, path: mv.path, trample: mv.trample };
      const u3 = G.unit(g, id);
      if (!u3) continue;
      tg = G.canAttack(g, u3) ? wildTargets(g, u3, G.stats(g, u3)).sort((a, b) => a.hp - b.hp)[0] : null;
      if (tg) { REC.mute++; const res = G.attack(g, u3, tg); REC.mute--; if (res) yield { type: 'attack', res }; }
      // marauders standing in a city pillage it
      const ct = G.cityAt(g, u3.x, u3.y);
      if (ct && ct.owner >= 0 && G.unit(g, id)) {
        const p = g.players[ct.owner], loot = Math.min(2, p.stars);
        p.stars -= loot; if (ct.pop > 0) ct.pop--;
        G.msg(g, `Marauders pillage ${ct.name}!`, ct.owner);
        yield { type: 'pillage', x: u3.x, y: u3.y, city: ct.id, loot };
      }
    }
  };
  G.runWilds = function (g) { const it = G.wildsTurn(g); let n = 0; while (!it.next().done && n++ < 500); g.wildsDue = false; };

  // saves from before these systems existed play on with them switched off
  G.migrate = function (g) {
    // v1.2: the Toy Soldiers' Red Army became the Blue Nation; its troops, techs and lands carry over under the new id
    if (g.players && g.players.some(p => p.faction === 'redarmy')) {
      g = JSON.parse(JSON.stringify(g).replace(/redarmy/g, 'bluearmy'));
      if (G.stats) for (const u of g.units || []) { if (!SL.UNITS[u.type]) continue; const mx = G.stats(g, u).maxHp; if (u.hp > mx) u.hp = mx; }
    }
    if (!g.flags) g.flags = { wilds: false, weather: false, diplomacy: false, fog: false };
    g.dip = g.dip || {}; g.offers = g.offers || []; g.storms = g.storms || [];
    for (const p of g.players) { p.seen = p.seen || {}; p.att = p.att || {}; }
    return g;
  };

  // ================= turn hooks =================
  G.newRound = function (g) {
    // first-contact truces run out
    if (g.dip) for (const k in g.dip) {
      const r = g.dip[k];
      if (r.s === 'cease' && g.turn >= r.until) {
        // an unbroken truce settles into peace: someone has to choose war
        const [a, b] = k.split(',').map(Number);
        setState(g, a, b, 'peace', { auto: true });
        G.msg(g, `The truce between ${g.players[a].name} and ${g.players[b].name} has settled into peace.`, a);
        G.event(g, { type: 'truceEnd', a, b, s: 'peace' });
      }
    }
    weatherRound(g);
  };
  G.beginTurnWorld = function (g, pid) {
    // a player's unanswered offers lapse when their next turn comes round
    if (g.offers && g.offers.length) g.offers = g.offers.filter(o => o.from !== pid);
    shareAllyMaps(g, pid);
    G.checkContact(g, pid);
    G.updateSeen(g, pid);
  };

  // movement and combat feed vision, contact and fog memory
  const after = (name, fn) => { const f = G[name]; G[name] = function () { const r = f.apply(this, arguments); if (r) fn.apply(this, [r].concat([].slice.call(arguments))); return r; }; };
  const touch = g => { for (const p of g.players) if (p.human && p.alive) G.updateSeen(g, p.id); };
  after('move', (r, g, u) => { if (u.owner >= 0) G.checkContact(g, u.owner); touch(g); });
  after('attack', (r, g) => touch(g));
  after('spawn', (r, g, type, owner) => { if (owner >= 0 && g.players[owner] && g.flags) G.checkContact(g, owner); });

  // ================= replay recorder =================
  // Every top-level action is logged with the RNG state it started from, so a
  // match can be rebuilt exactly from its starting options.
  const REC = G.REC = { depth: 0, mute: 0 };
  const ENC = {
    move: (u, x, y) => [u.id, x, y], attack: (a, d) => [a.id, d.id], train: (cid, ty) => [cid, ty], research: (pid, t) => [pid, t],
    doTileAction: (pid, x, y, id) => [pid, x, y, id], buyUpgrade: (cid, k) => [cid, k], chooseReward: (cid, k) => [cid, k], promote: (u, p) => [u.id, p],
    doUnitAction: (u, id, arg) => [u.id, id, arg == null ? null : arg], capture: u => [u.id], endTurn: () => [], buildWonder: cid => [cid],
    propose: (a, b, k, gv, ak, ex) => [a, b, k, gv || 0, ak || 0, ex || null], respond: (id, yes) => [id, !!yes], declareWar: (a, b) => [a, b], tribute: (a, b, n) => [a, b, n],
    demand: (a, b, n) => [a, b, n], doomsday: (pid, cid) => [pid, cid], payTribute: (pid, yes) => [pid, !!yes],
  };
  for (const name in ENC) {
    const f = G[name];
    G[name] = function (g) {
      const top = REC.depth === 0 && REC.mute === 0 && g && g.replay && !g.replay.off && !(name === 'endTurn' && g.over);
      const rs = g && g.rs;
      REC.depth++;
      let r;
      try { r = f.apply(this, arguments); } finally { REC.depth--; }
      // every top-level action can end the match, whoever takes it
      if (REC.depth === 0 && REC.mute === 0 && name !== 'endTurn' && g && !g.over) G.checkGameOver(g);
      if (top && (name === 'endTurn' || (r !== null && r !== false && r !== undefined))) g.replay.log.push([name, rs].concat(ENC[name].apply(null, [].slice.call(arguments, 1))));
      return r;
    };
  }
  // re-apply one logged action to a game rebuilt from the same options
  G.applyAction = function (g, e, opt) {
    const [name, rs, ...a] = e;
    g.rs = rs;
    const U_ = id => G.unit(g, id);
    REC.mute++;
    let r = null;
    try {
      switch (name) {
        case 'move': r = U_(a[0]) && G.move(g, U_(a[0]), a[1], a[2]); break;
        case 'attack': r = U_(a[0]) && U_(a[1]) && G.attack(g, U_(a[0]), U_(a[1])); break;
        case 'promote': r = U_(a[0]) && G.promote(g, U_(a[0]), a[1]); break;
        case 'doUnitAction': r = U_(a[0]) && G.doUnitAction(g, U_(a[0]), a[1], a[2] == null ? undefined : a[2]); break;
        case 'capture': r = U_(a[0]) && G.capture(g, U_(a[0])); break;
        case 'endTurn': G.endTurn(g, opt); r = true; break;
        default: r = G[name].apply(null, [g].concat(a));
      }
    } finally { REC.mute--; }
    if (name !== 'endTurn' && !g.over) G.checkGameOver(g);
    return r;
  };
  G.replayFrom = function (rep) {
    const g = G.newGame(U.deepCopy(rep.opts));
    g.replay.off = true;
    return g;
  };
})(globalThis.SL = globalThis.SL || {});
