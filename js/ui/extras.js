/* Accessibility (colour-blind palettes, text scale), achievements, daily challenge, match replays, tutorial and map share codes. */
(function (SL) {
  'use strict';
  const W = SL.W, h = W.h, G = SL.G, U = SL.U, P = SL.profile;

  // =================== accessibility ===================
  // palettes chosen to stay distinct under the named colour-vision deficiency
  const CB = {
    rg: ['#0072B2', '#E69F00', '#56B4E9', '#F0E442', '#CC79A7', '#D55E00', '#009E73', '#F4F4F4', '#332288', '#88CCEE', '#AA4499', '#DDCC77', '#117733', '#882255', '#44AA99', '#555555'],
    by: ['#E41A1C', '#00A6A6', '#FF7F00', '#984EA3', '#F4F4F4', '#F781BF', '#A65628', '#4DAF4A', '#222222', '#FF9DA7', '#9C755F', '#B07AA1', '#76B7B2', '#E15759', '#59A14F', '#8C8C8C'],
  };
  const GLYPHS = ['●', '▲', '■', '◆', '★', '✚', '⬟', '✖', '◐', '♣', '♠', '♥', '☀', '☾', '⬢', '✿'];
  SL.cbColor = pid => { const m = SL.settings.cb; return pid >= 0 && CB[m] ? CB[m][pid % CB[m].length] : null; };
  SL.cbGlyph = pid => (SL.settings.cb && SL.settings.cb !== 'off' && pid >= 0) ? GLYPHS[pid % GLYPHS.length] : '';
  SL.applyA11y = function () {
    const S = SL.settings, root = document.documentElement;
    root.style.setProperty('--ts', S.textScale || 1);
    document.body.classList.toggle('scaled', (S.textScale || 1) !== 1);
    document.body.classList.toggle('reduce-motion', !!S.reduceMotion);
    if (SL.main && SL.main.view) SL.main.view._sl = null;
  };

  // =================== achievements ===================
  const myCities = (g, pid) => g.cities.filter(c => c.owner === pid).length;
  const FEATS = [
    { id: 'unbroken', icon: '🛡', name: 'Unbroken', desc: 'Win without ever losing a city.', check: (g, p, won) => won && !(p.stats.lost > 0) },
    { id: 'blitz', icon: '⚡', name: 'Lightning War', desc: 'Win by conquest before turn 25.', check: (g, p, won) => won && g.endReason === 'domination' && g.turn < 25 },
    { id: 'peacemaker', icon: '☮', name: 'Peacemaker', desc: 'End a match at peace or allied with 2 or more factions.', check: (g, p) => g.flags.diplomacy && g.players.filter(q => q.id !== p.id && q.alive && ['peace', 'ally'].includes(G.relState(g, p.id, q.id))).length >= 2 },
    { id: 'united', icon: '🤝', name: 'United Front', desc: 'Win together with an ally from another faction.', check: (g, p, won) => won && g.endReason === 'alliance' },
    { id: 'hunter', icon: '🐺', name: 'Monster Hunter', desc: 'Slay 8 monsters in one match.', check: (g, p) => (p.monsters || 0) >= 8 },
    { id: 'campbreaker', icon: '🔥', name: 'Camp Breaker', desc: 'Raze 3 marauder camps in one match.', check: (g, p) => (p.camps || 0) >= 3 },
    { id: 'marvel', icon: '✦', name: 'Marvel of the Age', desc: 'Build your faction\'s wonder.', check: (g, p) => !!p.wonderBuilt },
    { id: 'ironclad', icon: '⚔', name: 'Iron Discipline', desc: 'Win while losing 3 units or fewer.', check: (g, p, won) => won && p.losses <= 3 },
    { id: 'empire', icon: '🏰', name: 'Grand Empire', desc: 'Hold 8 or more cities at the end of a match.', check: (g, p) => myCities(g, p.id) >= 8 },
    { id: 'scholar', icon: '📚', name: 'Scholar', desc: 'Know 20 technologies in one match.', check: (g, p) => Object.keys(p.techs).length >= 20 },
    { id: 'odds', icon: '💀', name: 'Against All Odds', desc: 'Win on Crazy difficulty.', check: (g, p, won) => won && g.difficulty === 'crazy' },
    { id: 'daily', icon: '📅', name: 'Daily Grind', desc: 'Finish a Daily Challenge.', check: g => g.tag === 'daily' },
    { id: 'graduate', icon: '🎓', name: 'Graduate', desc: 'Complete the tutorial.', check: () => false },
  ];
  const Feats = SL.Feats = { list: FEATS };
  Feats.count = () => FEATS.filter(f => P.feats[f.id]).length;
  Feats.grant = function (id, fid) {
    const f = FEATS.find(x => x.id === id); if (!f) return null;
    const rec = P.feats[id] = P.feats[id] || { n: 0, factions: {}, date: Date.now() };
    const first = rec.n === 0, newFaction = fid && !rec.factions[fid];
    rec.n++; if (fid) rec.factions[fid] = 1;
    // each achievement unlocks the next achievement skin once per faction
    let unlock = null;
    if (newFaction) { unlock = P.featReward(fid); const l2 = P.checkLegendary2(fid, false); if (l2 && !unlock) unlock = l2; }
    P.save();
    return Object.assign({}, f, { first, unlock });
  };
  Feats.evaluate = function (g, pid, won) {
    if (g.featsDone || g.tag === 'tutorial') return [];
    g.featsDone = true;
    const p = g.players[pid], out = [];
    for (const f of FEATS) { let ok = false; try { ok = f.check(g, p, won); } catch (e) { } if (ok) out.push(Feats.grant(f.id, p.faction)); }
    if (out.length) setTimeout(() => SL.sfx('feat'), 900);
    return out;
  };
  Feats.screen = function () {
    const rows = FEATS.map(f => { const r = P.feats[f.id];
      return h('div', { class: 'featrow' + (r ? ' got' : '') }, h('div', { class: 'ficon' }, f.icon), h('div', { class: 'col grow', style: 'gap:2px' }, h('b', null, f.name), h('span', { class: 'dim', style: 'font-size:12px' }, f.desc)),
        r ? h('div', { class: 'col', style: 'align-items:flex-end;gap:2px' }, h('span', { class: 'chip good' }, '✔ ×' + r.n), h('span', { class: 'dim', style: 'font-size:11px' }, Object.keys(r.factions).length + ' faction' + (Object.keys(r.factions).length === 1 ? '' : 's'))) : h('span', { class: 'chip' }, 'Locked')); });
    W.show(h('div', { class: 'screen dimbg' }, h('div', { class: 'page panel' }, h('div', { class: 'page-head' }, h('button', { class: 'btn small', onclick: SL.Menus.main }, '← Back'), h('h2', null, '🏅 Achievements — ' + Feats.count() + ' / ' + FEATS.length)),
      h('div', { class: 'dim' }, 'Each achievement unlocks the next achievement skin (6–9) of the faction you played, once per faction. Earn all four with a faction to unlock its second Legendary skin.'),
      h('div', { class: 'col scroll grow' }, rows))));
  };

  // =================== daily challenge ===================
  const Daily = SL.Daily = {};
  const dateStr = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  Daily.forDate = function (date) {
    const seed = U.hash('shardlands-daily:' + date) >>> 0, r = U.makeRng(seed);
    const ids = U.shuffle(r, SL.FACTION_LIST.map(f => f.id));
    const mapType = U.pick(r, ['continents', 'pangea', 'lakes', 'archipelago', 'drylands']);
    const twist = U.pick(r, [
      { id: 'none', name: 'Standard rules', opts: {} },
      { id: 'storm', name: 'Stormy seas: no diplomacy, all at war', opts: { diplomacy: false } },
      { id: 'wild', name: 'Untamed lands: monsters and camps everywhere', opts: {} },
      { id: 'calm', name: 'Calm skies: no seasons or storms', opts: { weather: false } },
    ]);
    return { date, seed, faction: ids[0], opponents: ids.slice(1, 4), mapType, size: 'small', mode: 'perfection', difficulty: 'hard', twist };
  };
  Daily.today = () => Daily.forDate(dateStr(new Date()));
  Daily.start = function (d) {
    d = d || Daily.today();
    const players = [{ faction: d.faction, skin: Math.max(0, ...(P.unlocked[d.faction] || [0])), human: true }].concat(d.opponents.map(f => ({ faction: f, skin: 0 })));
    const g = G.newGame(Object.assign({ mode: d.mode, size: SL.MAP_SIZES[d.size], mapType: d.mapType, difficulty: d.difficulty, players, seed: d.seed, tag: 'daily', daily: d.date }, d.twist.opts));
    if (d.twist.id === 'wild') { // extra camps on top of the usual ones
      const extra = g.map.tiles.map((t, i) => i).filter(i => { const t = g.map.tiles[i], x = i % g.map.w, y = (i / g.map.w) | 0; return t.t === 'forest' && !t.res && t.city < 0 && g.cities.every(c => U.dist(c.x, c.y, x, y) >= 4) && !G.unitAt(g, x, y); });
      const r = U.makeRng(d.seed ^ 77);
      for (let k = 0; k < 3 && extra.length; k++) { const i = extra.splice(Math.floor(r() * extra.length), 1)[0]; g.map.tiles[i].camp = 'troll'; G.REC.mute++; const u = G.spawn(g, 'troll', -1, i % g.map.w, (i / g.map.w) | 0, null); G.REC.mute--; u.lair = i; }
      g.replay.extra = 'wild';
    }
    SL.GameUI.start(g);
  };
  Daily.record = function (g, won, score) {
    const date = g.replay && g.replay.opts.daily; if (!date) return null;
    const rec = P.daily[date] = P.daily[date] || { best: 0, runs: [] };
    rec.runs.push({ score, won, turn: g.turn, t: Date.now() });
    rec.runs.sort((a, b) => b.score - a.score); rec.runs.length = Math.min(rec.runs.length, 10);
    const best = score > rec.best; rec.best = Math.max(rec.best, score);
    P.save();
    return { best, rank: rec.runs.findIndex(r => r.score === score) + 1 };
  };
  Daily.streak = function () { let n = 0; const d = new Date(); for (;;) { if (!P.daily[dateStr(d)]) { if (n === 0 && dateStr(d) === dateStr(new Date())) { d.setDate(d.getDate() - 1); if (!P.daily[dateStr(d)]) return 0; continue; } return n; } n++; d.setDate(d.getDate() - 1); } };
  Daily.screen = function () {
    const d = Daily.today(), f = SL.FACTIONS[d.faction], rec = P.daily[d.date];
    const past = Object.entries(P.daily).filter(([k]) => k !== d.date).sort((a, b) => b[0] < a[0] ? -1 : 1).slice(0, 10);
    W.show(h('div', { class: 'screen dimbg' }, h('div', { class: 'page panel' },
      h('div', { class: 'page-head' }, h('button', { class: 'btn small', onclick: SL.Menus.main }, '← Back'), h('h2', null, '📅 Daily Challenge — ' + d.date)),
      h('div', { class: 'detail' },
        h('div', { class: 'left' }, W.skinScene(d.faction, Math.max(0, ...(P.unlocked[d.faction] || [0])), 300, 200), h('h2', null, f.name), h('div', { class: 'dim' }, SL.TRAITS[f.trait].name + ' — ' + SL.TRAITS[f.trait].desc),
          h('div', { class: 'col', style: 'gap:4px;margin-top:8px' },
            h('div', null, h('b', null, 'Rivals: '), d.opponents.map(o => SL.FACTIONS[o].name).join(', ')),
            h('div', null, h('b', null, 'Map: '), SL.MAP_TYPES[d.mapType].name, ' · small'),
            h('div', null, h('b', null, 'Rules: '), 'Score Rush, 30 turns, Hard AI'),
            h('div', null, h('b', null, 'Twist: '), d.twist.name)),
          h('button', { class: 'btn gold', style: 'margin-top:12px;font-size:18px;padding:12px 30px', onclick: () => Daily.start(d) }, rec ? 'Try again ▶' : 'Play today\'s challenge ▶'),
          h('div', { class: 'dim', style: 'font-size:12px' }, 'Everyone gets the same seed, faction, rivals and map today. Every match plays out the same way for the same moves.')),
        h('div', { class: 'col scroll', style: 'min-height:0' },
          h('h3', null, 'Today\'s leaderboard'),
          rec ? h('table', { class: 'scoretable' }, rec.runs.map((r, i) => h('tr', null, h('td', null, '#' + (i + 1)), h('td', { class: 'gold' }, r.score.toLocaleString()), h('td', { class: r.won ? 'good' : 'dim' }, r.won ? 'Victory' : 'Finished'), h('td', { class: 'dim' }, new Date(r.t).toLocaleTimeString())))) : h('div', { class: 'dim' }, 'No runs yet today.'),
          h('div', null, h('span', { class: 'chip' }, '🔥 Streak: ' + Daily.streak() + ' day' + (Daily.streak() === 1 ? '' : 's'))),
          h('h3', null, 'Previous days'),
          past.length ? h('table', { class: 'scoretable' }, past.map(([k, v]) => h('tr', null, h('td', null, k), h('td', null, SL.FACTIONS[Daily.forDate(k).faction].name), h('td', { class: 'gold' }, v.best.toLocaleString()), h('td', { class: 'dim' }, v.runs.length + ' run' + (v.runs.length === 1 ? '' : 's'))))) : h('div', { class: 'dim' }, 'Come back tomorrow for a new challenge.'))))));
  };

  // =================== replays ===================
  const R = SL.Replays = {};
  const KEY = 'sl_replays', KEEP = 5;
  R.list = () => SL.store.get(KEY, []);
  R.fromGame = function (g, pid, won) {
    return { id: Date.now(), date: Date.now(), faction: g.players[pid].faction, name: g.players[pid].name, pid, won, turn: g.turn, score: G.score(g, pid), mode: g.mode, difficulty: g.difficulty, tag: g.tag, extra: g.replay.extra || null, opts: g.replay.opts, log: g.replay.log };
  };
  R.save = function (g, pid, won) {
    if (!g.replay || g.replay.off || g.tag === 'tutorial' || g.replaySaved) return;
    g.replaySaved = true;
    const list = R.list(); list.unshift(R.fromGame(g, pid, won));
    while (list.length) { if (SL.store.set(KEY, list.slice(0, KEEP))) return; list.pop(); } // drop the oldest until it fits
  };
  R.del = id => SL.store.set(KEY, R.list().filter(r => r.id !== id));
  R.screen = function () {
    const list = R.list();
    const body = h('div', { class: 'col scroll grow' });
    if (!list.length) body.append(h('div', { class: 'dim' }, 'Finished matches are saved here automatically (the last ' + KEEP + '). Every match is deterministic, so the whole game can be watched again move by move.'));
    for (const r of list) body.append(h('div', { class: 'ucard' }, W.unitPreview(SL.FACTIONS[r.faction].uniqueA.id, r.faction, 0, 64, 64),
      h('div', { class: 'col grow', style: 'gap:2px' }, h('b', null, (r.won ? '🏆 ' : '') + SL.FACTIONS[r.faction].name + (r.tag === 'daily' ? ' · Daily ' + r.opts.daily : '')),
        h('span', { class: 'dim' }, (G.MODES[r.mode] || {}).name, ' · ', (G.DIFFICULTY[r.difficulty] || {}).name, ' · ', r.turn, ' turns · score ', r.score.toLocaleString(), ' · ', r.log.length, ' actions · ', new Date(r.date).toLocaleString())),
      h('button', { class: 'btn primary small', onclick: () => R.play(r) }, '▶ Watch'),
      h('button', { class: 'btn danger small', onclick: () => { R.del(r.id); R.screen(); } }, '✕')));
    W.show(h('div', { class: 'screen dimbg' }, h('div', { class: 'page panel' }, h('div', { class: 'page-head' }, h('button', { class: 'btn small', onclick: SL.Menus.main }, '← Back'), h('h2', null, '🎬 Match Replays')), body)));
  };
  // rebuild the match from its options, then re-apply every recorded action with full animation
  R.build = function (rep) {
    const g = G.replayFrom(rep);
    if (rep.extra === 'wild') { // the daily twist adds camps after setup, so redo it the same way
      const d = Daily.forDate(rep.opts.daily);
      const extra = g.map.tiles.map((t, i) => i).filter(i => { const t = g.map.tiles[i], x = i % g.map.w, y = (i / g.map.w) | 0; return t.t === 'forest' && !t.res && t.city < 0 && g.cities.every(c => U.dist(c.x, c.y, x, y) >= 4) && !G.unitAt(g, x, y); });
      const r = U.makeRng(d.seed ^ 77);
      for (let k = 0; k < 3 && extra.length; k++) { const i = extra.splice(Math.floor(r() * extra.length), 1)[0]; g.map.tiles[i].camp = 'troll'; const u = G.spawn(g, 'troll', -1, i % g.map.w, (i / g.map.w) | 0, null); u.lair = i; }
    }
    return g;
  };
  R.play = function (rep) {
    const view = SL.main.view;
    let g = R.build(rep), idx = 0, playing = true, speed = 2, token = 0, perspective = 'all';
    const savedSpeed = SL.settings.animSpeed;
    SL.main.setMode('replay'); W.show(null); W.closeModal();
    view.setGame(g, null); view.sound = true; view.fit();
    if (SL.music.setTheme) SL.music.setTheme(SL.FACTIONS[rep.faction].cat);
    const bar = h('div', { class: 'replaybar panel' });
    const label = h('b', null, ''), prog = h('input', { type: 'range', min: 1, max: rep.turn, value: 1, style: 'width:200px' });
    const playBtn = h('button', { class: 'btn small', onclick: () => { playing = !playing; playBtn.textContent = playing ? '⏸' : '▶'; if (playing) run(); } }, '⏸');
    const close = () => { token++; SL.settings.animSpeed = savedSpeed; bar.remove(); document.removeEventListener('keydown', onKey); if (SL.music.setTheme) SL.music.setTheme(null); SL.Menus.main(); };
    const onKey = e => { if (e.key === 'Escape') close(); else if (e.key === ' ') { e.preventDefault(); playBtn.click(); } };
    document.addEventListener('keydown', onKey);
    prog.onchange = () => seek(+prog.value);
    bar.append(h('button', { class: 'btn small', onclick: close }, '✕'), h('button', { class: 'btn small', title: 'Restart', onclick: () => seek(1) }, '⏮'), playBtn,
      W.seg([[1, '1×'], [2, '2×'], [4, '4×'], [8, '8×']], speed, v => { speed = v; SL.settings.animSpeed = v; }),
      prog, label,
      W.seg([['all', 'See all'], ['me', 'Player\'s view']], perspective, v => { perspective = v; view.setGame(g, v === 'me' ? rep.pid : null); }));
    document.body.append(bar);
    SL.settings.animSpeed = speed;
    const sleep = ms => new Promise(r => setTimeout(r, ms / speed));
    const upd = () => { label.textContent = 'Turn ' + g.turn + ' · ' + g.players[g.current].name + (g.over ? ' · match over' : ''); prog.value = g.turn; };
    const seen = (x, y) => perspective === 'all' || (G.explored(g, rep.pid, x, y) && G.tileVisible(g, rep.pid, x, y));
    function seek(turn) { // rebuild silently up to the start of the given turn
      token++; g = R.build(rep); idx = 0;
      while (idx < rep.log.length && g.turn < turn) G.applyAction(g, rep.log[idx++]);
      g.events = [];
      view.setGame(g, perspective === 'me' ? rep.pid : null); upd();
      if (playing) run();
    }
    async function run() {
      const my = ++token;
      while (playing && my === token && idx < rep.log.length && bar.isConnected) {
        const e = rep.log[idx++], name = e[0];
        if (name === 'move') {
          const r = G.applyAction(g, e);
          if (r && r.path && seen(r.path[r.path.length - 1][0], r.path[r.path.length - 1][1])) await view.play({ type: 'move', uid: e[2], path: r.path });
        } else if (name === 'attack') {
          const r = G.applyAction(g, e);
          if (r && (seen(r.ax, r.ay) || seen(r.dx, r.dy))) { SL.sfx('windup'); if (r.killed) view.addGhost(r.dSnap, 0.7); if (r.died) view.addGhost(r.aSnap, 0.7); await view.play({ type: 'attack', res: r }); }
        } else if (name === 'endTurn') {
          G.applyAction(g, e, { deferWilds: true });
          if (g.wildsDue) {
            const it = G.wildsTurn(g);
            for (let s = it.next(); !s.done; s = it.next()) {
              const ev = s.value; if (my !== token) break;
              if (ev.type === 'move' && seen(ev.path[ev.path.length - 1][0], ev.path[ev.path.length - 1][1])) await view.play({ type: 'move', uid: ev.uid, path: ev.path });
              else if (ev.type === 'attack' && ev.res && (seen(ev.res.ax, ev.res.ay) || seen(ev.res.dx, ev.res.dy))) await view.play({ type: 'attack', res: ev.res });
            }
            g.wildsDue = false;
          }
          upd(); await sleep(250);
        } else {
          const r = G.applyAction(g, e);
          if (r && (name === 'train' || name === 'capture' || name === 'buildWonder' || name === 'doTileAction')) await sleep(140);
          if (name === 'buildWonder' && r) { const c = G.city(g, e[2]); if (c) { view.confetti(c.x, c.y); } await sleep(500); }
        }
        g.events = [];
      }
      if (my === token && idx >= rep.log.length && bar.isConnected) {
        upd(); playing = false; playBtn.textContent = '▶';
        const w = g.winner >= 0 ? g.players[g.winner] : null;
        W.toast('🎬 Replay finished' + (w ? ' — ' + w.name + ' won' : ''));
      }
    }
    upd(); run();
  };

  // =================== tutorial ===================
  const Tut = SL.Tutorial = {};
  // a small fixed island: your capital in the west, a rival in the east, a village, fruit, a ruin guarded by a camp
  const TUT_MAP = [
    '~~~~~~~~~~~~',
    '~~..^^...~~~',
    '~.f.F..ff.~~',
    '~.S.v..F.T.~',
    '~..f...^...~',
    '~.F..r.F..~~',
    '~~..cF..o.~~',
    '~~~..~~~..~~',
    '~~~~~~~~~~~~',
  ];
  Tut.map = function () {
    const me = 'hollenvar', rival = 'marovia';
    const w = TUT_MAP[0].length, hgt = TUT_MAP.length, tiles = [], starts = [];
    for (let y = 0; y < hgt; y++) for (let x = 0; x < w; x++) {
      const ch = TUT_MAP[y][x], t = SL.newTile(x < 6 ? me : rival);
      t.t = ch === '~' ? (x === 0 || y === 0 || x === w - 1 || y === hgt - 1 ? 'ocean' : 'water') : ch === '^' ? 'mountain' : (ch === 'F' || ch === 'c') ? 'forest' : 'field';
      if (ch === '^' || ch === 'o') { t.t = 'mountain'; if (ch === 'o') t.res = 'ore'; }
      if (ch === 'f') t.res = 'fruit';
      if (ch === 'v') t.village = true;
      if (ch === 'r') t.ruin = true;
      if (ch === 'c') t.camp = true;
      if (ch === 'S') starts[0] = [x, y];
      if (ch === 'T') starts[1] = [x, y];
      tiles.push(t);
    }
    // a little shallow water with fish beside the capital
    tiles[1 * w + 1].t = 'water';
    return { w, h: hgt, tiles, starts, extraCities: [], extraUnits: [] };
  };
  const STEPS = [
    { id: 'select', title: 'Welcome to the Shardlands!', text: 'You lead the Hollenvar. Tap your Warrior standing on your capital to select it.', done: (g, s) => { const sel = SL.GameUI.selection(); return sel && sel.kind === 'unit'; } },
    { id: 'move', title: 'Moving', text: 'White dots show where it can go. Tap a dot to move toward the village (the huts) to the east.', done: (g, s) => g.units.some(u => u.owner === 0 && (u.x !== s.ux || u.y !== s.uy)) },
    { id: 'end', title: 'Ending your turn', text: 'Each unit can move and attack once per turn. Press END TURN (bottom right) to let the world move.', done: g => g.turn >= 2 },
    { id: 'capture', title: 'Founding a city', text: 'Walk your Warrior onto the village, then press Capture at the start of your next turn. Villages become new cities.', done: g => g.cities.filter(c => c.owner === 0).length >= 2 },
    { id: 'harvest', title: 'Growing your cities', text: 'Tap a fruit tile (🍎) inside your borders and press Harvest. Population fills the city bar; a full bar levels the city up.', done: (g, s) => grow(g) > s.grow },
    { id: 'tech', title: 'Technology', text: 'Open the tech tree (🔬, top right' + (SL.Mobile && SL.Mobile.touch ? '' : ', or press T') + ') and research something new. Each tech unlocks units, buildings or harvests.', done: (g, s) => Object.keys(g.players[0].techs).length > s.techs },
    { id: 'train', title: 'Training units', text: 'Tap one of your cities and train a unit. Cities can hold a few units each, so grow them to raise a bigger army.', done: g => g.players[0].stats.trained >= 1 },
    { id: 'wilds', title: 'The Wilds', text: 'A marauder camp (⛺) to the south guards a ruin. Monsters attack anything that comes close. Defeat the guardian, then move onto the camp and raze it for stars.', done: g => (g.players[0].monsters || 0) >= 1 || (g.players[0].camps || 0) >= 1 },
    { id: 'diplo', title: 'Diplomacy', text: 'Explore east to meet the Marovia. First contact brings a short truce. Then open 🤝 Diplomacy' + (SL.Mobile && SL.Mobile.touch ? '' : ' (or press D)') + ' to propose peace or send a gift.', done: (g, s) => s.diploOpened },
    { id: 'done', title: 'You are ready!', text: 'Build your wonder in a level 3 city (✦), watch the seasons (❄ snow slows units), and win! Keep playing this match, or return to the menu for a real game.', done: () => false, final: true },
  ];
  const grow = g => g.cities.filter(c => c.owner === 0).reduce((a, c) => a + c.level * 20 + c.pop, 0);
  let tst = null;
  Tut.start = function () {
    const g = G.newGame({ mode: 'perfection', map: Tut.map(), mapType: 'custom', difficulty: 'easy', seed: 4242, tag: 'tutorial', turnLimit: 30,
      players: [{ faction: 'hollenvar', skin: Math.max(0, ...(P.unlocked.hollenvar || [0])), human: true }, { faction: 'marovia', skin: 0, persona: 'turtle' }] });
    g.replay.off = true;
    // a gentle introduction: the camp's guardian stays home and sends no raiders
    g.tameWilds = true;
    for (const w of g.units.filter(x => x.owner < 0)) { w.leash = 1; if (w.type === 'marauder') { w.type = 'wolf'; w.hp = Math.min(w.hp, SL.UNITS.wolf.hp); } }
    SL.GameUI.start(g);
    const u = g.units.find(x => x.owner === 0);
    tst = { g, i: 0, ux: u.x, uy: u.y, grow: grow(g), techs: Object.keys(g.players[0].techs).length, diploOpened: false };
    const coach = h('div', { class: 'coach panel', id: 'coach' });
    document.getElementById('hud').append(coach);
    const orig = SL.GameUI.openDiplomacy;
    tst.timer = setInterval(() => {
      if (!tst || SL.GameUI.game() !== tst.g || !coach.isConnected) { clearInterval(tst && tst.timer); tst = null; return; }
      const m = document.querySelector('#modal:not(.hidden) h2');
      if (m && /Diplomacy/.test(m.textContent)) tst.diploOpened = true;
      const st = STEPS[tst.i];
      if (st.done(tst.g, tst)) { tst.i++; SL.sfx('research'); enter(); }
    }, 300);
    const enter = () => {
      const st = STEPS[tst.i];
      tst.grow = Math.max(tst.grow, grow(tst.g)); tst.techs = Object.keys(tst.g.players[0].techs).length;
      if (st.final && !P.tutorial) { P.tutorial = true; P.save(); const f = Feats.grant('graduate', 'hollenvar'); W.toast('🎓 Achievement: Graduate' + (f && f.unlock ? ' — new Hollenvar skin unlocked!' : '')); }
      coach.innerHTML = '';
      coach.append(h('div', { class: 'row', style: 'justify-content:space-between' }, h('b', null, '🎓 ' + st.title), h('span', { class: 'dim' }, (tst.i + 1) + ' / ' + STEPS.length)),
        h('div', null, st.text),
        h('div', { class: 'row', style: 'justify-content:flex-end' },
          st.final ? h('button', { class: 'btn small', onclick: () => coach.remove() }, 'Hide') : h('button', { class: 'btn small', onclick: () => { tst.i++; enter(); } }, 'Skip step'),
          h('button', { class: 'btn small', onclick: () => W.confirm('Leave the tutorial?', () => SL.GameUI.quit()) }, 'Quit')));
      coach.classList.remove('pop'); void coach.offsetWidth; coach.classList.add('pop');
    };
    enter();
  };

  // =================== map share codes ===================
  const MC = SL.MapCode = {};
  const TER = ['field', 'forest', 'mountain', 'water', 'ocean'];
  const b64 = bytes => { let s = ''; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  const unb64 = str => { const s = atob(str.replace(/-/g, '+').replace(/_/g, '/')); const b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return b; };
  async function pipe(bytes, Stream) { const cs = new Stream('deflate-raw'); const wr = cs.writable.getWriter(); wr.write(bytes); wr.close(); return new Uint8Array(await new Response(cs.readable).arrayBuffer()); }
  // the map packs into 4 bytes per tile plus a small header, then deflates: a 16×16 map is usually a few hundred characters
  MC.encode = async function (m, slots) {
    const dict = k => [...new Set(m.tiles.map(t => t[k]).filter(Boolean))];
    const res = dict('res'), imp = dict('imp'), bio = dict('biome');
    const head = { n: m.name, w: m.w, h: m.h, s: m.starts, c: m.extraCities, u: m.extraUnits, f: (slots || []).slice(0, m.starts.length).map(x => x.faction), r: res, i: imp, b: bio };
    const hj = new TextEncoder().encode(JSON.stringify(head));
    const out = new Uint8Array(2 + hj.length + m.tiles.length * 4);
    out[0] = hj.length >> 8; out[1] = hj.length & 255; out.set(hj, 2);
    let o = 2 + hj.length;
    for (const t of m.tiles) {
      out[o++] = TER.indexOf(t.t) | (t.road ? 8 : 0) | (t.village ? 16 : 0) | (t.ruin ? 32 : 0) | (t.camp ? 64 : 0);
      out[o++] = bio.indexOf(t.biome); out[o++] = t.res ? res.indexOf(t.res) + 1 : 0; out[o++] = t.imp ? imp.indexOf(t.imp) + 1 : 0;
    }
    if (typeof CompressionStream !== 'undefined') return 'SL1z-' + b64(await pipe(out, CompressionStream));
    return 'SL1r-' + b64(out);
  };
  MC.decode = async function (code) {
    code = code.trim().replace(/\s+/g, '');
    const mt = /^SL1([zr])-([A-Za-z0-9_-]+)$/.exec(code);
    if (!mt) throw new Error('That is not a Shardlands map code');
    let bytes = unb64(mt[2]);
    if (mt[1] === 'z') { if (typeof DecompressionStream === 'undefined') throw new Error('This browser cannot read compressed codes'); bytes = await pipe(bytes, DecompressionStream); }
    const hl = (bytes[0] << 8) | bytes[1];
    const head = JSON.parse(new TextDecoder().decode(bytes.subarray(2, 2 + hl)));
    if (!(head.w > 0 && head.h > 0 && head.w * head.h <= 64 * 64)) throw new Error('Bad map size');
    const tiles = []; let o = 2 + hl;
    for (let i = 0; i < head.w * head.h; i++) {
      const f = bytes[o++], bi = bytes[o++], ri = bytes[o++], ii = bytes[o++];
      const fid = SL.FACTIONS[head.b[bi]] ? head.b[bi] : SL.FACTION_LIST[0].id;
      tiles.push(Object.assign(SL.newTile(fid), { t: TER[f & 7] || 'field', road: !!(f & 8), village: !!(f & 16), ruin: !!(f & 32), camp: !!(f & 64), res: ri ? head.r[ri - 1] : null, imp: ii ? head.i[ii - 1] : null }));
    }
    if (o > bytes.length) throw new Error('The code is cut short');
    return { name: head.n || 'Shared map', w: head.w, h: head.h, tiles, starts: head.s || [], extraCities: head.c || [], extraUnits: head.u || [], slots: (head.f || []).map(fid => ({ faction: SL.FACTIONS[fid] ? fid : SL.FACTION_LIST[0].id, fixed: true })) };
  };

  // =================== hooks into the match ===================
  // (the wiki page loads this file without the match screen)
  const GUI = SL.GameUI || {};
  GUI.onGameOver = function (g, pid, won, score) {
    if (g.tag === 'daily') { const r = Daily.record(g, won, score); if (r) setTimeout(() => W.toast(r.best ? '📅 New best for today: ' + score.toLocaleString() + '!' : '📅 Daily run #' + r.rank + ' on today\'s board'), 1200); }
  };
  SL.Modes = { restart(g) { if (g.tag === 'daily') { Daily.start(Daily.forDate(g.replay.opts.daily)); return true; } if (g.tag === 'tutorial') { Tut.start(); return true; } return false; } };
  if (typeof document !== 'undefined') SL.applyA11y();
})(globalThis.SL = globalThis.SL || {});
