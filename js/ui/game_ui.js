/* In-game controller: HUD, selection, actions, AI turns with animation, modals, game over + rewards. */
(function (SL) {
  'use strict';
  const W = SL.W, h = W.h, G = SL.G, U = SL.U;
  const GUI = SL.GameUI = {};
  GUI.game = () => g;
  let g = null, view = null, sel = null, busy = false, humanView = null, hud = null, lastOpts = null;

  const cur = () => g.players[g.current];
  const isMyTurn = () => g && !g.over && cur().human && !busy;
  const nextFrame = () => new Promise(r => requestAnimationFrame(() => r()));
  const sleep = ms => new Promise(r => setTimeout(r, ms / (SL.settings.animSpeed || 1)));

  GUI.start = function (game, opts) {
    for (const k in shown) delete shown[k];
    g = game; lastOpts = opts || null;
    SL.main.setMode('game');
    view = SL.main.view;
    humanView = (g.players.find(p => p.human) || g.players[0]).id;
    view.setGame(g, cur().human ? g.current : humanView);
    view.grid = SL.settings.grid; view.fxOn = SL.settings.fx;
    W.show(null);
    buildHUD();
    const cap = g.cities.find(c => c.owner === humanView) || g.cities[0];
    view.cam.z = 1.25; view.centerOn(cap.x, cap.y, true);
    sel = null; busy = false;
    g.events = [];
    SL.sfx('turn');
    if (!cur().human) processTurns(); else beginHumanTurn(true);
  };
  GUI.load = function (data) {
    try { GUI.start(U.deepCopy(data)); W.toast('Game loaded — turn ' + data.turn); }
    catch (e) { console.error(e); W.toast('Could not load that save'); }
  };
  GUI.active = () => !!g;
  GUI.quit = function () { g = null; document.getElementById('hud').classList.add('hidden'); SL.Menus.main(); };

  // ---------------- HUD ----------------
  function buildHUD() {
    hud = document.getElementById('hud');
    hud.classList.remove('hidden'); hud.innerHTML = '';
    hud.append(
      h('div', { class: 'corner l' }, h('button', { class: 'iconbtn', title: 'Menu (Esc)', onclick: openMenu }, '☰'), h('button', { class: 'iconbtn', title: 'Statistics', onclick: openStats }, '📊')),
      h('div', { class: 'topbar' }, h('div', { class: 'stat' }, h('div', { class: 'k' }, 'Score'), h('div', { class: 'v', id: 'h-score' }, '0')),
        h('div', { class: 'stat' }, h('div', { class: 'k' }, 'Turn'), h('div', { class: 'v', id: 'h-turn' }, '1')),
        h('div', { class: 'stat stars' }, h('div', { class: 'k' }, 'Stars'), h('div', { class: 'v', id: 'h-stars' }, '5'))),
      h('div', { class: 'corner r' }, h('button', { class: 'iconbtn', title: 'Tech tree (T)', onclick: openTech }, '🔬'), h('button', { class: 'iconbtn', title: 'Zoom in', onclick: () => view.zoomAt(1.2, view.W / 2, view.H / 2) }, '+'), h('button', { class: 'iconbtn', title: 'Zoom out', onclick: () => view.zoomAt(1 / 1.2, view.W / 2, view.H / 2) }, '−')),
      h('div', { id: 'h-info', class: 'infopanel panel hidden' }),
      h('button', { class: 'btn nextunit small', id: 'h-next', onclick: nextUnit }, 'Next unit ⟳'),
      h('button', { class: 'btn primary endturn', id: 'h-end', onclick: endTurnClick }, 'End Turn'),
      h('div', { id: 'h-wait', class: 'aiwait panel hidden' }),
    );
    refresh();
  }
  function refresh() {
    if (!g || !hud) return;
    const me = cur().human ? cur() : g.players[humanView];
    setStat('h-score', G.score(g, me.id), v => v.toLocaleString());
    const lim = g.turnLimit, inc = G.income(g, me.id);
    setStat('h-turn', g.turn, v => lim ? v + '/' + lim : v);
    setStat('h-stars', me.stars, v => v + ' <span style="font-size:12px;color:#cfe">(+' + inc + ')</span>', true);
    const mine = isMyTurn();
    document.getElementById('h-end').classList.toggle('hidden', !mine);
    document.getElementById('h-next').classList.toggle('hidden', !mine);
    // End Turn glows once nothing is left to do
    const idle = mine && !g.units.some(u => u.owner === g.current && !u.frozen && (!u.moved || !u.attacked) && (G.moveTargets(g, u).size || G.attackTargets(g, u).length || G.canCapture(g, u)));
    document.getElementById('h-end').classList.toggle('ready', idle);
    renderInfo();
  }
  // HUD numbers count up/down and bump when they change
  const shown = {};
  function setStat(id, val, fmt, html) {
    const el = document.getElementById(id); if (!el) return;
    const prev = shown[id];
    shown[id] = val;
    const put = v => { if (html) el.innerHTML = fmt(v); else el.textContent = fmt(v); };
    if (prev == null || prev === val || typeof val !== 'number') return put(val);
    const box = el.parentElement; box.classList.remove('bump', 'up', 'down'); void box.offsetWidth; box.classList.add('bump', val > prev ? 'up' : 'down');
    const t0 = performance.now(), dur = Math.min(600, 120 + Math.abs(val - prev) * 25);
    const game = g;
    const tick = now => { if (shown[id] !== val || g !== game) return; const k = Math.min(1, (now - t0) / dur); put(Math.round(prev + (val - prev) * (1 - Math.pow(1 - k, 3)))); if (k < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }
  function setWait(text) { const w = document.getElementById('h-wait'); if (!w) return; if (text) { w.textContent = text; w.classList.remove('hidden'); } else w.classList.add('hidden'); }
  function banner(text, color) { const b = h('div', { class: 'turnbanner', style: color ? 'color:' + color : '' }, text); hud.append(b); setTimeout(() => b.remove(), 1700); }

  // ---------------- selection ----------------
  GUI.onTap = function (sx, sy) {
    if (!g || g.over || busy) return;
    const [x, y] = view.toTile(sx, sy);
    if (!G.T(g, x, y)) { deselect(); return; }
    const me = cur();
    if (me.human && sel && sel.kind === 'unit') {
      const u = G.unit(g, sel.uid);
      if (u && u.owner === g.current) {
        const t = G.attackTargets(g, u).find(o => o.x === x && o.y === y);
        if (t) return doAttack(u, t);
        const mv = G.moveTargets(g, u).get(y * g.map.w + x);
        if (mv) return doMove(u, x, y);
      }
    }
    const viewer = view.viewer;
    if (viewer != null && !G.explored(g, viewer, x, y)) { deselect(); return; }
    const kinds = [];
    const u = G.unitAt(g, x, y);
    if (u && !G.hidden(g, viewer, u)) kinds.push('unit');
    if (G.T(g, x, y).city >= 0) kinds.push('city');
    kinds.push('tile');
    let k = kinds[0];
    if (sel && sel.x === x && sel.y === y) k = kinds[(kinds.indexOf(sel.kind) + 1) % kinds.length];
    select(k, x, y);
  };
  function select(kind, x, y) {
    sel = { kind, x, y };
    view.sel = { x, y }; view.moves = null; view.attacks = []; view.hl = [];
    if (kind === 'unit') {
      const u = G.unitAt(g, x, y); sel.uid = u.id;
      view.uf(u.id).pick = view.t;
      if (u.owner === g.current && cur().human) { view.moves = G.moveTargets(g, u); view.attacks = G.attackTargets(g, u); }
      SL.sfx('select');
    } else if (kind === 'city') {
      const c = G.cityAt(g, x, y); sel.cid = c.id;
      view.hl = U.area(c.x, c.y, c.border, g.map.w, g.map.h).filter(([a, b]) => G.T(g, a, b).terr === c.id);
      if (c.owner === g.current && cur().human && c.pending.length) setTimeout(() => rewardModal(c), 50);
    }
    renderInfo();
  }
  function deselect() { sel = null; view.sel = null; view.moves = null; view.attacks = []; view.hl = []; renderInfo(); }
  function reselect() { if (!sel) return renderInfo(); if (sel.kind === 'unit') { const u = G.unit(g, sel.uid); if (u) return select('unit', u.x, u.y); return deselect(); } select(sel.kind, sel.x, sel.y); }

  // ---------------- info panel ----------------
  function renderInfo() {
    const box = document.getElementById('h-info'); if (!box) return;
    box.innerHTML = '';
    if (!sel || !g) { box.classList.add('hidden'); return; }
    box.classList.remove('hidden');
    const mine = isMyTurn();
    if (sel.kind === 'unit') unitInfo(box, G.unit(g, sel.uid), mine);
    else if (sel.kind === 'city') cityInfo(box, G.city(g, sel.cid), mine);
    else tileInfo(box, sel.x, sel.y, mine);
  }
  const ownerTag = pid => { if (pid < 0) return h('span', { class: 'chip' }, 'Neutral'); const p = g.players[pid]; const sk = SL.getSkin(p.faction, p.skin); return h('span', { class: 'chip', style: `background:${sk.primary};color:${U.hex2rgb(sk.primary).reduce((a, b) => a + b) > 420 ? '#111' : '#fff'}` }, p.name); };
  function unitInfo(box, u, mine) {
    if (!u) return deselect();
    const s = G.stats(g, u), p = g.players[u.owner], def = SL.UNITS[u.type];
    const own = u.owner === g.current && mine;
    box.append(W.unitPreview(u.type, p.faction, p.skin, 92, 92, { boat: u.boat, live: true }));
    const body = h('div', { class: 'body' });
    body.append(h('div', { class: 'title' }, s.name, u.boat ? h('span', { class: 'dim', style: 'font-size:12px' }, '(' + def.name + ')') : null, def.unique ? h('span', { class: 'chip' }, 'Unique') : null, def.super ? h('span', { class: 'chip r-Legendary' }, 'Super') : null, ownerTag(u.owner)));
    body.append(h('div', { class: 'stats' }, 'HP ', h('b', null, u.hp + '/' + s.maxHp), ' · ATK ', h('b', null, +s.atk.toFixed(1)), ' · DEF ', h('b', null, +s.def.toFixed(1)), ' · MOVE ', h('b', null, s.mv), ' · RANGE ', h('b', null, s.rng), ' · XP ', h('b', null, u.xp + (u.promos.length < 3 ? '/' + SL.PROMO_XP[u.promos.length] : '')),
      u.promos.length ? [' · ', h('span', { class: 'gold' }, u.promos.map(k => SL.PROMOTIONS[k].name).join(', '))] : null,
      u.frozen ? h('span', { class: 'chip' }, '❄ Frozen') : null, u.poison ? h('span', { class: 'chip' }, '☠ Poisoned') : null));
    body.append(h('div', null, W.abChips(s.ab)));
    if (own) {
      const acts = h('div', { class: 'actions' });
      for (const a of G.unitActions(g, u)) {
        acts.append(h('button', { class: 'act', disabled: !a.ok, title: a.tech && !G.has(g, u.owner, a.tech) ? 'Requires ' + SL.TECHS[a.tech].name : '', onclick: () => doUnitAction(u, a) }, a.name, a.cost ? h('span', { class: 'c' }, '★' + a.cost) : null));
      }
      const hint = !u.moved || !u.attacked ? (view.attacks.length ? 'Tap a red ring to attack.' : (view.moves && view.moves.size ? 'Tap a white dot to move.' : '')) : 'This unit has finished its turn.';
      body.append(acts, h('div', { class: 'dim', style: 'font-size:12px' }, hint));
    } else if (sel && cur().human && g.units.some(o => o.owner === g.current)) {
      body.append(h('div', { class: 'dim', style: 'font-size:12px' }, SL.FACTIONS[p.faction].name + ' · ' + SL.TRAITS[SL.FACTIONS[p.faction].trait].name));
    }
    box.append(body);
  }
  function cityInfo(box, c, mine) {
    const own = c.owner === g.current && mine;
    const p = c.owner >= 0 ? g.players[c.owner] : null;
    box.append(p ? W.cityPreview(p.faction, p.skin, 92, 92, c.level) : h('div', { class: 'portrait' }));
    const body = h('div', { class: 'body' });
    body.append(h('div', { class: 'title' }, (c.capital && c.owner === c.founder ? '♛ ' : '') + c.name, h('span', { class: 'chip' }, 'Level ' + c.level), c.owner >= 0 ? ownerTag(c.owner) : null, c.walls ? h('span', { class: 'chip' }, '🧱 Walls') : null));
    const need = G.cityNeed(g, c);
    body.append(h('div', { class: 'row' }, h('div', { class: 'bar grow' }, h('i', { style: `width:${c.pop / need * 100}%` })), h('span', { class: 'dim', style: 'font-size:12px' }, 'Pop ' + c.pop + '/' + need)));
    if (c.owner >= 0) body.append(h('div', { class: 'stats' }, 'Income ', h('b', { class: 'gold' }, '+' + G.cityIncome(g, c) + '★'), ' · Units ', h('b', null, G.supported(g, c) + '/' + G.unitCap(g, c)),
      Object.keys(c.upgrades).length ? ' · ' + Object.keys(c.upgrades).map(k => SL.CITY_UPGRADES[k].name).join(', ') : '', c.workshop ? ' · Workshop' : '', c.park ? ' · Park' : '', c.citadel ? ' · Citadel' : ''));
    if (own) {
      if (c.pending.length) body.append(h('button', { class: 'btn gold small', onclick: () => rewardModal(c) }, '▲ Choose level ' + c.pending[0] + ' reward'));
      const canT = G.canTrainAt(g, c);
      const train = h('div', { class: 'train' });
      for (const o of G.trainable(g, c)) {
        const d = SL.UNITS[o.type];
        train.append(h('button', { class: 'act', disabled: !canT || cur().stars < o.cost, title: d.name + ' — HP ' + d.hp + ' ATK ' + d.atk + ' DEF ' + d.def + ' MOVE ' + d.mv + ' RANGE ' + d.rng + '\n' + d.ab.map(a => SL.ABILITIES[a].name).join(', '), onclick: () => doTrain(c, o.type) },
          W.unitPreview(o.type, p.faction, p.skin, 54, 50, { bg: false }), h('span', { class: 'nm' }, d.name), h('span', { class: 'c' }, '★' + o.cost)));
      }
      body.append(h('div', { class: 'dim', style: 'font-size:12px' }, canT ? 'Train a unit:' : (G.unitAt(g, c.x, c.y) ? 'Move the unit out of the city to train.' : 'Unit limit reached — level up the city.')), train);
      const ups = G.cityUpgrades(g, c);
      if (ups.length) {
        const row = h('div', { class: 'actions' });
        for (const up of ups) row.append(h('button', { class: 'act', disabled: !up.ok, title: up.desc + (G.has(g, c.owner, up.tech) ? '' : ' (requires ' + SL.TECHS[up.tech].name + ')'), onclick: () => { if (G.buyUpgrade(g, c.id, up.id)) { SL.sfx('coin'); refresh(); } } }, up.name, h('span', { class: 'c' }, '★' + up.cost)));
        body.append(row);
      }
    }
    box.append(body);
  }
  const TERR = { field: 'Field', forest: 'Forest', mountain: 'Mountain', water: 'Shallow water', ocean: 'Ocean' };
  const RES = { fruit: 'Wild fruit', crop: 'Crops', game: 'Wild game', ore: 'Ore', fish: 'Fish', leviathan: 'Leviathan' };
  function tileInfo(box, x, y, mine) {
    const t = G.T(g, x, y);
    const f = SL.FACTIONS[t.biome];
    const body = h('div', { class: 'body' });
    const owner = G.terrOwner(g, t);
    body.append(h('div', { class: 'title' }, TERR[t.t], t.res ? h('span', { class: 'chip' }, RES[t.res]) : null, t.imp ? h('span', { class: 'chip' }, SL.BUILDINGS[t.imp].name) : null, t.village ? h('span', { class: 'chip' }, 'Village') : null, t.ruin ? h('span', { class: 'chip' }, 'Ruins') : null, t.road ? h('span', { class: 'chip' }, 'Road') : null, owner >= 0 ? ownerTag(owner) : null));
    body.append(h('div', { class: 'dim', style: 'font-size:12px' }, f.name + ' lands'));
    if (mine) {
      const acts = h('div', { class: 'actions' });
      for (const a of G.tileActions(g, g.current, x, y)) acts.append(h('button', { class: 'act', disabled: !a.ok, title: a.tech && !G.has(g, g.current, a.tech) ? 'Requires ' + SL.TECHS[a.tech].name : '', onclick: () => doTile(x, y, a.id) }, a.name, a.cost ? h('span', { class: 'c' }, '★' + a.cost) : null, a.tech && !G.has(g, g.current, a.tech) ? h('span', { class: 'dim' }, '🔒') : null));
      if (acts.childNodes.length) body.append(acts);
      else if (owner !== g.current) body.append(h('div', { class: 'dim', style: 'font-size:12px' }, 'Outside your borders.'));
    }
    box.append(body);
  }

  // ---------------- human actions ----------------
  async function doMove(u, x, y) {
    busy = true;
    const res = G.move(g, u, x, y);
    view.moves = null; view.attacks = [];
    SL.sfx('move');
    await view.play({ type: 'move', uid: u.id, path: res.path });
    for (const tr of res.trample) view.burst(tr.x, tr.y, '#ff8040', '-' + tr.dmg);
    busy = false;
    afterAction();
    if (G.unit(g, u.id)) select('unit', u.x, u.y); else deselect();
  }
  async function doAttack(u, t) {
    busy = true;
    const res = G.attack(g, u, t);
    view.moves = null; view.attacks = [];
    SL.sfx('attack');
    if (res.killed) view.addGhost(res.dSnap, 0.7);
    if (res.died) view.addGhost(res.aSnap, 0.7);
    await view.play({ type: 'attack', res });
    if (res.killed || res.died) SL.sfx('death');
    busy = false;
    afterAction();
    const uu = G.unit(g, u.id);
    if (uu) select('unit', uu.x, uu.y); else deselect();
  }
  function doUnitAction(u, a) {
    if (a.id === 'promote') return promoModal(u);
    if (a.id === 'disband') return W.confirm('Disband this unit?', () => { G.doUnitAction(g, u, 'disband'); deselect(); afterAction(); });
    const x = u.x, y = u.y;
    const res = G.doUnitAction(g, u, a.id);
    if (!res) return;
    if (a.id === 'capture') { SL.sfx('capture'); W.toast((res.city ? res.city.name : 'City') + ' is now yours!'); view.burst(x, y, '#ffe04a', '★'); }
    else if (a.id === 'ruin') { SL.sfx('coin'); W.toast('🏛 ' + res.reward); }
    else if (a.id === 'heal') { SL.sfx('levelup'); for (const hh of res.healed) if (hh.amt) view.burst(hh.x, hh.y, '#7ee06a', '+' + hh.amt); }
    else if (a.id === 'explode') { SL.sfx('death'); view.burst(x, y, '#ff8a1a', 'BOOM'); for (const hh of res.hits) view.burst(hh.x, hh.y, '#ff5040', '-' + hh.dmg); }
    else if (a.id === 'found') { SL.sfx('capture'); W.toast('Founded ' + res.city.name); }
    else SL.sfx('coin');
    afterAction();
    if (G.unit(g, u.id)) select('unit', u.x, u.y); else deselect();
  }
  function doTrain(c, type) {
    const u = G.train(g, c.id, type);
    if (u) { SL.sfx('coin'); afterAction(); select('unit', c.x, c.y); }
  }
  function doTile(x, y, id) {
    if (G.doTileAction(g, g.current, x, y, id)) { SL.sfx(id === 'harvest' ? 'coin' : 'select'); view.burst(x, y, '#7ee06a', id === 'harvest' ? '+pop' : '✓'); afterAction(); select('tile', x, y); }
  }
  function afterAction() {
    drainEvents(true);
    G.checkGameOver(g);
    refresh();
    if (g.over) return gameOver();
  }
  function drainEvents(human) {
    const evs = g.events; g.events = [];
    for (const e of evs) {
      if (e.type === 'levelup' && e.owner === g.current && cur().human) { SL.sfx('levelup'); const c = G.city(g, e.city); W.toast('🎉 ' + c.name + ' reached level ' + c.level + '!'); setTimeout(() => { if (!document.querySelector('#modal:not(.hidden)')) rewardModal(c); }, 250); }
      else if (e.type === 'eliminated') { W.toast('☠ ' + g.players[e.pid].name + ' has been destroyed!'); }
      else if (e.type === 'capture' && e.prev === humanView && !human) { W.toast('⚠ ' + G.city(g, e.city).name + ' was captured by ' + g.players[e.owner].name + '!'); }
    }
  }

  // ---------------- modals ----------------
  function rewardModal(c) {
    if (!c.pending.length) return;
    const lvl = c.pending[0];
    const opts = SL.LEVEL_REWARDS[lvl];
    const f = G.F(g, c.owner);
    W.modal(h('div', { class: 'mbox panel' }, h('h2', null, c.name + ' — Level ' + (c.level - c.pending.length + 1) + '!'), h('div', { class: 'dim', style: 'text-align:center' }, 'Choose a reward'),
      h('div', { class: 'choices' }, opts.map(k => h('button', { class: 'choice', onclick: () => { G.chooseReward(g, c.id, k); SL.sfx('coin'); W.closeModal(); if (k === 'super') W.toast(f.superUnit.name + ' has arrived!'); afterAction(); if (c.pending.length) rewardModal(c); else reselect(); } },
        k === 'super' ? W.unitPreview(f.superUnit.id, f.id, cur().skin, 120, 90) : null,
        h('b', null, k === 'super' ? f.superUnit.name : SL.REWARDS[k].name), h('span', { class: 'dim' }, SL.REWARDS[k].desc))))), false);
  }
  function promoModal(u) {
    W.modal(h('div', { class: 'mbox panel' }, h('h2', null, 'Promotion — rank ' + (u.promos.length + 1)),
      h('div', { class: 'choices' }, G.promoOptions(u).map(k => h('button', { class: 'choice', onclick: () => { G.doUnitAction(g, u, 'promote', k); SL.sfx('levelup'); W.closeModal(); afterAction(); select('unit', u.x, u.y); } }, h('b', null, SL.PROMOTIONS[k].name), h('span', { class: 'dim' }, SL.PROMOTIONS[k].desc))))));
  }
  function openTech() {
    if (!g) return;
    const me = cur().human ? cur() : g.players[humanView];
    const mine = isMyTurn();
    const tree = h('div', { class: 'techtree' });
    SL.BRANCHES.forEach((b, bi) => {
      const col = h('div', { class: 'branch' }, h('h3', { style: 'background:' + U.rgba(b.color, 0.35) }, b.name));
      const techs = Object.entries(SL.TECHS).filter(([, t]) => t.branch === bi).sort((a, b2) => a[1].tier - b2[1].tier);
      for (const [id, t] of techs) {
        const owned = me.techs[id], avail = !owned && G.canResearch(g, me.id, id), cost = G.techCost(g, me.id, id);
        const fx = SL.FACTIONS[me.faction];
        const uniq = [fx.uniqueA, fx.uniqueB].filter(u => (u.tech || SL.UNITS[u.baseType].tech) === id).map(u => u.name);
        col.append(h('button', { class: 'tech ' + (owned ? 'owned' : avail ? 'avail' : 'locked'), style: 'margin-left:' + (t.tier - 1) * 0 + 'px', disabled: !avail || !mine,
          onclick: () => { if (G.research(g, me.id, id)) { SL.sfx('research'); W.closeModal(); W.toast('🔬 Learned ' + t.name); refresh(); reselect(); } else W.toast('Not enough stars'); } },
          owned ? null : h('span', { class: 'cost' }, '★' + cost), h('b', null, (t.tier > 1 ? '·'.repeat(t.tier - 1) + ' ' : '') + t.name), h('span', { class: 'dim' }, t.desc), uniq.length ? h('div', { class: 'gold', style: 'font-size:11px' }, '✦ ' + uniq.join(', ')) : null));
      }
      tree.append(col);
    });
    W.modal(h('div', { class: 'mbox panel wide' }, h('h2', null, 'Technology'), h('div', { class: 'dim', style: 'text-align:center' }, 'You have ★' + me.stars + '. Costs rise with each city you own.'), tree, h('div', { class: 'row', style: 'justify-content:center' }, h('button', { class: 'btn', onclick: W.closeModal }, 'Close'))));
  }
  function openStats() {
    const rows = g.players.map(p => ({ p, s: G.score(g, p.id), c: g.cities.filter(c => c.owner === p.id).length, u: g.units.filter(u => u.owner === p.id).length })).sort((a, b) => b.s - a.s);
    const met = p => p.id === humanView || g.units.some(u => u.owner === p.id && G.explored(g, humanView, u.x, u.y)) || g.cities.some(c => c.owner === p.id && G.explored(g, humanView, c.x, c.y));
    W.modal(h('div', { class: 'mbox panel' }, h('h2', null, 'Factions'),
      h('table', { class: 'scoretable' }, h('tr', null, h('th', null, ''), h('th', null, 'Faction'), h('th', null, 'Score'), h('th', null, 'Cities'), h('th', null, 'Units'), h('th', null, 'Techs')),
        rows.map(({ p, s, c, u }) => met(p) ? h('tr', { class: p.alive ? '' : 'dim' }, h('td', null, W.unitPreview('warrior', p.faction, p.skin, 34, 34, { bg: false })), h('td', null, p.name, p.human ? ' 👤' : '', p.alive ? '' : ' ☠'), h('td', { class: 'gold' }, s), h('td', null, c), h('td', null, u), h('td', null, Object.keys(p.techs).length))
          : h('tr', { class: 'dim' }, h('td'), h('td', null, 'Unknown faction'), h('td', null, '?'), h('td', null, '?'), h('td', null, '?'), h('td', null, '?')))),
      h('div', { class: 'dim', style: 'text-align:center' }, G.MODES[g.mode].name + ' · ' + G.DIFFICULTY[g.difficulty].name + ' · ' + (SL.MAP_TYPES[g.mapType] ? SL.MAP_TYPES[g.mapType].name : 'Custom map')),
      h('div', { class: 'row', style: 'justify-content:center' }, h('button', { class: 'btn', onclick: W.closeModal }, 'Close'))));
  }
  function openMenu() {
    const menu = h('div', { class: 'mbox panel', style: 'width:min(380px,92vw)' }, h('h2', null, 'Paused'),
      h('button', { class: 'btn primary', onclick: W.closeModal }, 'Resume'),
      h('button', { class: 'btn', onclick: () => { const name = 'Turn ' + g.turn + ' · ' + SL.FACTIONS[g.players[humanView].faction].name + ' · ' + new Date().toLocaleTimeString(); if (SL.saves.put(name, g)) W.toast('💾 Saved'); else W.toast('Save failed (storage full?)'); W.closeModal(); } }, '💾 Save Game'),
      h('button', { class: 'btn', onclick: () => { W.closeModal(); SL.Menus.loadGame(() => { W.show(null); }); } }, 'Load Game'),
      h('button', { class: 'btn', onclick: () => W.modal(h('div', { class: 'mbox panel' }, h('h2', null, 'Settings'), SL.Menus.settingsBody(), h('button', { class: 'btn', onclick: openMenu }, 'Back'))) }, '⚙ Settings'),
      h('button', { class: 'btn', onclick: () => W.modal(h('div', { class: 'mbox panel wide' }, h('h2', null, 'How to Play'), h('div', { class: 'scroll', style: 'max-height:65vh' }, SL.Menus.helpBody()), h('button', { class: 'btn', onclick: openMenu }, 'Back'))) }, '❓ How to Play'),
      h('button', { class: 'btn', onclick: () => W.confirm('Restart with a new map?', restart) }, '⟲ Restart'),
      h('button', { class: 'btn danger', onclick: () => { W.closeModal(); W.confirm('Quit to main menu? (Progress is autosaved)', GUI.quit); } }, 'Quit to Menu'));
    W.modal(menu);
  }
  function restart() {
    const players = g.players.map(p => ({ faction: p.faction, skin: p.skin, human: p.human, name: p.human && g.players.filter(q => q.human).length > 1 ? p.name : undefined }));
    const ng = G.newGame({ mode: g.mode, size: g.size, mapType: g.mapType || 'continents', difficulty: g.difficulty, players, turnLimit: g.turnLimit, winRule: g.winRule });
    GUI.start(ng);
  }

  // ---------------- turns ----------------
  function nextUnit() {
    const mine = g.units.filter(u => u.owner === g.current && !u.frozen && (G.moveTargets(g, u).size || G.attackTargets(g, u).length || G.canCapture(g, u)));
    if (!mine.length) { W.toast('All units have acted'); return; }
    const i = sel && sel.kind === 'unit' ? mine.findIndex(u => u.id === sel.uid) : -1;
    const u = mine[(i + 1) % mine.length];
    view.centerOn(u.x, u.y); select('unit', u.x, u.y);
  }
  function endTurnClick() {
    if (!isMyTurn()) return;
    const go = () => { W.closeModal(); deselect(); G.endTurn(g); SL.store.set('sl_autosave', g); processTurns(); };
    if (SL.settings.confirmEnd) W.confirm('End your turn?', go); else go();
  }
  GUI.key = function (e) {
    if (!g) return;
    const k = e.key;
    if (k === 'Escape') { if (!document.getElementById('modal').classList.contains('hidden')) W.closeModal(); else openMenu(); }
    else if (!document.getElementById('modal').classList.contains('hidden')) return;
    else if (k === ' ' || k === 'Enter') { e.preventDefault(); endTurnClick(); }
    else if (k === 'n' || k === 'N') nextUnit();
    else if (k === 't' || k === 'T') openTech();
    else if (k === '+' || k === '=') view.zoomAt(1.2, view.W / 2, view.H / 2);
    else if (k === '-') view.zoomAt(1 / 1.2, view.W / 2, view.H / 2);
  };
  function visible(x, y) { return G.explored(g, humanView, x, y); }
  async function processTurns() {
    busy = true; refresh();
    while (!g.over) {
      const p = cur();
      if (p.human) {
        const humans = g.players.filter(q => q.human && q.alive).length;
        if (humans > 1) {
          view.viewer = -1; // hide map between hotseat players
          await new Promise(res => W.modal(h('div', { class: 'mbox panel', style: 'text-align:center' }, W.unitPreview(SL.FACTIONS[p.faction].uniqueA.id, p.faction, p.skin, 160, 140, { live: true }), h('h2', null, p.name), h('div', { class: 'dim' }, 'Pass the device — turn ' + g.turn), h('button', { class: 'btn primary', onclick: () => { W.closeModal(); res(); } }, 'Start my turn')), false));
        }
        humanView = p.id;
        view.viewer = p.id;
        busy = false;
        beginHumanTurn();
        return;
      }
      setWait(p.name + ' is moving…');
      const it = SL.AI.turn(g, g.current);
      let n = 0;
      for (let r = it.next(); !r.done; r = it.next()) {
        const ev = r.value; n++;
        if (!SL.settings.fastAI) await animateAI(ev);
        else if (n % 12 === 0) await nextFrame();
        drainEvents(false);
        if (g.over) break;
      }
      setWait(null);
      if (g.over) break;
      G.endTurn(g);
      refresh();
      await nextFrame();
    }
    busy = false;
    setWait(null);
    if (g.over) gameOver();
  }
  async function animateAI(ev) {
    if (ev.type === 'move') {
      if (!ev.path.some(([x, y]) => visible(x, y))) return;
      const u = G.unit(g, ev.uid);
      if (u && G.hidden(g, humanView, u)) return;
      await view.play({ type: 'move', uid: ev.uid, path: ev.path });
      for (const tr of ev.trample || []) view.burst(tr.x, tr.y, '#ff8040', '-' + tr.dmg);
    } else if (ev.type === 'attack' && ev.res) {
      const r = ev.res;
      if (!visible(r.ax, r.ay) && !visible(r.dx, r.dy)) return;
      SL.sfx('attack');
      if (r.killed) view.addGhost(r.dSnap, 0.7);
      if (r.died) view.addGhost(r.aSnap, 0.7);
      await view.play({ type: 'attack', res: r });
      if (r.killed || r.died) SL.sfx('death');
    } else if (ev.type === 'capture' && visible(ev.x, ev.y)) {
      view.burst(ev.x, ev.y, '#ffe04a', 'Captured!'); await sleep(250);
    } else if (ev.type === 'found' && visible(ev.x, ev.y)) {
      view.burst(ev.x, ev.y, '#ffe04a', 'Founded!'); await sleep(200);
    } else if (ev.type === 'spend' && ev.act.kind === 'train' && visible(G.city(g, ev.act.city).x, G.city(g, ev.act.city).y)) {
      await sleep(80);
    }
    refresh();
  }
  function beginHumanTurn(first) {
    const p = cur();
    banner(first ? SL.FACTIONS[p.faction].name + ' — Turn ' + g.turn : 'Turn ' + g.turn, SL.getSkin(p.faction, p.skin).primary);
    SL.sfx('turn');
    const cap = g.cities.find(c => c.owner === p.id && c.capital) || g.cities.find(c => c.owner === p.id);
    if (cap && !first && g.players.filter(q => q.human).length > 1) view.centerOn(cap.x, cap.y);
    refresh();
    // pending city rewards first
    const pend = g.cities.find(c => c.owner === p.id && c.pending.length);
    if (pend) setTimeout(() => rewardModal(pend), 400);
    if (g.turnLimit && g.turn === g.turnLimit) setTimeout(() => W.toast('⏳ Final turn!'), 900);
  }

  // ---------------- game over ----------------
  function gameOver() {
    busy = true; refresh();
    const humans = g.players.filter(p => p.human);
    const winner = g.winner >= 0 ? g.players[g.winner] : null;
    const winnerHuman = winner && winner.human ? winner : null;
    const me = winnerHuman || g.players[humanView];
    const won = !!winnerHuman || (winner && humans.some(p => p.team === winner.team));
    if (won) { // fireworks over the winner's cities
      const mineC = g.cities.filter(c => c.owner === (winnerHuman || winner).id).slice(0, 6);
      for (let k = 0; k < 10; k++) setTimeout(() => { const c = mineC[k % Math.max(1, mineC.length)]; if (c) { view.confetti(c.x, c.y); view.ring(c.x, c.y, '#ffe680', 3, true); } }, 250 + k * 380);
    }
    const score = G.score(g, me.id);
    let unlocks = [];
    if (humans.length === 1 || winnerHuman) unlocks = SL.profile.recordGame(me.faction, won, g.difficulty, score, g.mode);
    SL.store.del('sl_autosave');
    SL.sfx(won ? 'victory' : 'defeat');
    if (unlocks.length) setTimeout(() => SL.sfx('unlock'), 1400);
    const reason = { domination: 'by conquest', score: 'on score', glory: 'by renown', eliminated: 'after your fall' }[g.endReason] || '';
    const rows = g.players.map(p => ({ p, s: G.score(g, p.id) })).sort((a, b) => b.s - a.s);
    W.modal(h('div', { class: 'mbox panel wide', style: 'text-align:center' },
      h('div', { class: 'logo', style: 'font-size:56px' }, won ? 'VICTORY' : 'DEFEAT'),
      h('div', { class: 'dim' }, winner ? winner.name + ' wins ' + reason + ' on turn ' + g.turn : 'The Shardlands fall silent.'),
      h('table', { class: 'scoretable' }, rows.map(({ p, s }) => h('tr', { class: p === winner ? 'gold' : (p.alive ? '' : 'dim') }, h('td', null, W.unitPreview(SL.FACTIONS[p.faction].uniqueA.id, p.faction, p.skin, 40, 40, { bg: false })), h('td', null, p.name, p.human ? ' 👤' : ''), h('td', null, p.alive ? 'Alive' : 'Destroyed'), h('td', null, s.toLocaleString())))),
      unlocks.length ? h('div', { class: 'col' }, h('h2', { class: 'r-Legendary' }, '🎁 Skin Pack' + (unlocks.length > 1 ? 's' : '') + ' Unlocked!'),
        h('div', { class: 'row', style: 'justify-content:center' }, unlocks.map(u => { const sk = SL.getSkin(u.fid, u.idx); return h('div', { class: 'skin' + (u.idx === 5 ? ' legendary' : ''), style: 'width:220px' }, W.skinScene(u.fid, u.idx, 210, 150), h('div', { class: 'nm r-' + sk.rarity }, sk.name), h('div', { class: 'tag r-' + sk.rarity }, sk.rarity + (u.bonus ? ' · bonus pack' : ''))); }))) : (won ? h('div', { class: 'dim' }, 'You own every skin pack for this faction!') : h('div', { class: 'dim' }, 'Win a match to earn skin packs.')),
      h('div', { class: 'row', style: 'justify-content:center' }, h('button', { class: 'btn', onclick: () => { W.closeModal(); busy = false; } }, 'View map'), h('button', { class: 'btn primary', onclick: () => { W.closeModal(); restart(); } }, 'Play again'), h('button', { class: 'btn gold', onclick: () => { W.closeModal(); GUI.quit(); } }, 'Main menu'))), false);
  }
})(globalThis.SL = globalThis.SL || {});
