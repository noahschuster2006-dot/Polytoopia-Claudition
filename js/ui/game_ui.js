/* In-game controller: HUD, selection, actions, AI turns with animation, modals, game over + rewards. */
(function (SL) {
  'use strict';
  const W = SL.W, h = W.h, G = SL.G, U = SL.U;
  const GUI = SL.GameUI = {};
  GUI.game = () => g;
  let g = null, view = null, sel = null, busy = false, humanView = null, hud = null, lastOpts = null, hubShown = null;

  const cur = () => g.players[g.current];
  const isMyTurn = () => g && !g.over && cur().human && !busy;
  const nextFrame = () => new Promise(r => requestAnimationFrame(() => r()));
  const sleep = ms => new Promise(r => setTimeout(r, ms / (SL.settings.animSpeed || 1)));

  GUI.start = function (game, opts) {
    talkQ = []; bannerQ.length = 0; W.closeModal(); // nothing from a menu stays open over a new match
    for (const k in shown) delete shown[k];
    g = G.migrate(game); lastOpts = opts || null;
    SL.main.setMode('game');
    view = SL.main.view;
    humanView = (g.players.find(p => p.human) || g.players[0]).id;
    view.setGame(g, cur().human ? g.current : humanView); view.sound = true;
    view.grid = SL.settings.grid; view.fxOn = SL.settings.fx; view.realArmy = !!SL.settings.realArmy;
    view.onHub = c => { if (c && !hubShown && document.getElementById('modal').classList.contains('hidden')) openHub(c, true); };
    W.show(null);
    g.feed = g.feed || [];
    W.feed = text => {
      if (!g) return;
      const last = g.feed[g.feed.length - 1];
      if (last && last.turn === g.turn && last.text === text && last.pid === humanView) { last.n = (last.n || 1) + 1; return; } // the same news again
      g.feed.push({ turn: g.turn, text, pid: humanView, i: (g.logN || 0) + 0.5 }); if (g.feed.length > 150) g.feed.shift();
    };
    W.onMore = () => { if (document.getElementById('modal').classList.contains('hidden')) openLog(); };
    buildHUD();
    const cap = g.cities.find(c => c.owner === humanView) || g.cities[0];
    view.cam.z = 1.25; view.centerOn(cap.x, cap.y, true);
    sel = null; busy = false;
    g.events = [];
    SL.sfx('turn');
    const myF = SL.FACTIONS[g.players[humanView].faction];
    if (SL.music.setTheme) SL.music.setTheme(myF.cat, true);
    if (GUI.onStart) GUI.onStart(g);
    if (!cur().human) processTurns(); else beginHumanTurn(true);
    setTimeout(padHint, 1400);
  };
  // once, on a Chromebook: how the map follows the touchpad (the tutorial has its own coach)
  function padHint() {
    if (!g || !hud || !(SL.Mobile && SL.Mobile.chromeos && !SL.Mobile.phone()) || document.querySelector('.coach')) return;
    try { if (localStorage.getItem('sl_padhint')) return; localStorage.setItem('sl_padhint', '1'); } catch (_) { return; }
    const box = h('div', { class: 'padhint panel' },
      h('b', null, '👆 Playing on a touchpad'),
      h('ul', null, h('li', null, 'Swipe with two fingers to move the map'), h('li', null, 'Pinch to zoom'), h('li', null, 'Tap to select · two-finger tap to let go'), h('li', null, 'Arrow keys move the map · F full screen · W wiki')),
      h('button', { class: 'btn small primary', onclick: () => box.remove() }, 'Got it'));
    hud.append(box); setTimeout(() => box.remove(), 16000);
    setTimeout(() => { const m = document.getElementById('map'); if (m) m.addEventListener('pointerup', () => box.remove(), { once: true }); }, 2500); // gone once you start playing
  }
  GUI.load = function (data) {
    try { GUI.start(U.deepCopy(data)); W.toast('Game loaded — turn ' + data.turn); }
    catch (e) { console.error(e); W.toast('Could not load that save'); }
  };
  GUI.active = () => !!g;
  GUI.quit = function () { g = null; W.feed = null; W.onMore = null; document.getElementById('hud').classList.add('hidden'); if (SL.music.setTheme) SL.music.setTheme(null); if (GUI.onQuit) GUI.onQuit(); SL.Menus.main(); };
  GUI.selection = () => sel;
  GUI.viewer = () => humanView;

  // ---------------- HUD ----------------
  function buildHUD() {
    hud = document.getElementById('hud');
    hud.classList.remove('hidden'); hud.innerHTML = '';
    hud.append(
      h('div', { class: 'corner l' }, h('button', { class: 'iconbtn', title: 'Menu (Esc)', onclick: openMenu }, '☰'), h('button', { class: 'iconbtn', title: 'Statistics', onclick: openStats }, '📊'), h('button', { class: 'iconbtn', title: 'Message log (L)', onclick: () => openLog() }, '📜')),
      h('div', { class: 'topbar' }, h('div', { class: 'stat' }, h('div', { class: 'k' }, 'Score'), h('div', { class: 'v', id: 'h-score' }, '0')),
        h('div', { class: 'stat' }, h('div', { class: 'k' }, 'Turn'), h('div', { class: 'v', id: 'h-turn' }, '1')),
        h('div', { class: 'stat stars' }, h('div', { class: 'k' }, 'Stars'), h('div', { class: 'v', id: 'h-stars' }, '5')),
        g.flags.weather ? h('div', { class: 'stat season', id: 'h-season', title: '' }, h('div', { class: 'k' }, 'Season'), h('div', { class: 'v' }, '')) : null),
      h('div', { class: 'corner r' }, g.flags.diplomacy ? h('button', { class: 'iconbtn', id: 'h-diplo', title: 'Diplomacy (D)', onclick: openDiplomacy }, '🤝') : null, h('button', { class: 'iconbtn', title: 'Tech tree (T)', onclick: openTech }, '🔬'), SL.Wiki ? h('button', { class: 'iconbtn', title: 'Game wiki (W)', onclick: openWiki }, '📖') : null, h('button', { class: 'iconbtn' + (SL.settings.realArmy ? ' on' : ''), id: 'h-army', title: 'Realistic Army (R): show units as companies of soldiers', onclick: () => toggleArmy() }, '⚔'), h('button', { class: 'iconbtn zoombtn', title: 'Zoom in', onclick: () => view.zoomSmooth(1.5, view.W / 2, view.H / 2) }, '+'), h('button', { class: 'iconbtn zoombtn', title: 'Zoom out', onclick: () => view.zoomSmooth(1 / 1.5, view.W / 2, view.H / 2) }, '−')),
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
    setStat('h-turn', lim ? Math.min(g.turn, lim) : g.turn, v => lim ? v + '/' + lim : v); // the last turn is still turn N/N when the match ends
    setStat('h-stars', me.stars, v => v + ' <span style="font-size:12px;color:#cfe">(+' + inc + ')</span>', true);
    { const st = document.getElementById('h-stars'), links = G.tradeLinks(g, me.id), rs = [...links.keys()].reduce((a, id) => a + G.routeStars(g, G.city(g, id)), 0), bt = G.borderTrade(g, me.id);
      if (st) st.title = 'Income +' + inc + '★ a turn' + (rs ? '\nTrade routes: +' + rs + '★ (' + links.size + (links.size === 1 ? ' city' : ' cities') + ' joined to your capital)' : '\nNo trade routes yet: join cities to your capital by road, or by port once you know Sailing.') + (bt ? '\nBorder trade: +' + bt + '★ (open-borders treaties)' : ''); }
    const se = G.season(g), seEl = document.getElementById('h-season');
    if (se && seEl) {
      const left = SL.SEASON_LEN - (g.turn - 1) % SL.SEASON_LEN;
      seEl.querySelector('.v').textContent = se.icon + ' ' + se.name;
      seEl.title = se.desc + ' ' + left + ' turn' + (left > 1 ? 's' : '') + ' left.' + (g.storms.length ? ' ' + g.storms.length + ' storm(s) at sea.' : '');
      seEl.dataset.season = se.id;
    }
    const dip = document.getElementById('h-diplo');
    if (dip) dip.classList.toggle('alert', (g.offers || []).some(o => o.to === me.id));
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
  // big centre banners play one after another (a turn banner and an invasion banner must not overlap)
  const bannerQ = []; let bannerOn = false;
  function banner(text, color) {
    if (bannerQ.some(q => q[0] === text)) return;
    bannerQ.push([text, color]); if (!bannerOn) nextBanner();
  }
  function nextBanner() {
    const q = bannerQ.shift(); if (!q || !hud || !g) { bannerOn = false; bannerQ.length = 0; return; }
    bannerOn = true;
    const b = h('div', { class: 'turnbanner', style: q[1] ? 'color:' + q[1] : '' }, q[0]); hud.append(b);
    const hold = bannerQ.length ? 1150 : 1700; // hurry when more are waiting
    setTimeout(() => { b.remove(); nextBanner(); }, hold);
  }

  // ---------------- selection ----------------
  GUI.onTap = function (sx, sy) {
    if (!g || g.over || busy) return;
    // the tile drawn under the pointer, or the figure or town standing up over it
    // (from what was drawn on the last frame of the press when there is one: pixel-exact for towns,
    // figures, peaks and trees; otherwise from their measured shapes)
    const drawn = view.pickDrawn(sx, sy);
    const terr = (drawn && drawn.tile) || view.pickTile(sx, sy), piece = drawn ? drawn.piece : view.pickPiece(sx, sy);
    let [x, y] = piece || terr;
    const me = cur();
    if (me.human && sel && sel.kind === 'unit') {
      const u = G.unit(g, sel.uid);
      if (u && u.owner === g.current) { // with a unit in hand: an enemy figure to strike, else a tile it can reach
        const atk = G.attackTargets(g, u), mvs = G.moveTargets(g, u), hit = p => p && atk.some(o => o.x === p[0] && o.y === p[1]);
        if (hit(piece)) [x, y] = piece;
        else if (hit(terr) || mvs.get(terr[1] * g.map.w + terr[0])) [x, y] = terr;
      }
    }
    if (!G.T(g, x, y)) { deselect(); return; }
    if (me.human && sel && sel.kind === 'unit') {
      const u = G.unit(g, sel.uid);
      if (u && u.owner === g.current) {
        const t = G.attackTargets(g, u).find(o => o.x === x && o.y === y);
        if (t) return doAttack(u, t);
        const mv = G.moveTargets(g, u).get(y * g.map.w + x);
        if (mv && mv.trespass != null && G.terrOwner(g, G.T(g, u.x, u.y)) !== mv.trespass) {
          // crossing into land without an open-borders treaty: allowed, but they may take it as an act of war
          const q = g.players[mv.trespass];
          return W.confirm('⚠ Enter ' + q.name + ' land? You have no open-borders treaty with the ' + q.name + ': they could take it as an act of war.', () => doMove(u, x, y));
        }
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
      if (u.owner === g.current && cur().human) { view.moves = G.moveTargets(g, u); view.attacks = G.attackTargets(g, u); view.forecast = new Map(view.attacks.map(o => [o.y * g.map.w + o.x, G.preview(g, u, o)])); }
      SL.sfx('click'); view.uSound('voice', u.type, u.owner, u.boat, u.x, u.y, 0.9);
    } else if (kind === 'city') {
      const c = G.cityAt(g, x, y); sel.cid = c.id;
      view.hl = U.area(c.x, c.y, c.border, g.map.w, g.map.h).filter(([a, b]) => G.T(g, a, b).terr === c.id);
      if (c.owner === g.current && cur().human && c.pending.length) setTimeout(() => rewardModal(c), 50);
    }
    renderInfo();
  }
  function deselect() { sel = null; view.sel = null; view.moves = null; view.attacks = []; view.hl = []; renderInfo(); }
  // right-click, or a two-finger tap on a touchpad: let go of whatever is selected
  GUI.cancel = function () { if (g && sel && !busy) { deselect(); SL.sfx('click'); } };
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
  const ownerTag = pid => { if (pid < 0) return h('span', { class: 'chip wildchip' }, '☠ The Wilds'); const p = g.players[pid]; const col = (SL.cbColor && SL.cbColor(pid)) || SL.getSkin(p.faction, p.skin).primary; const gl = SL.cbGlyph ? SL.cbGlyph(pid) : ''; return h('span', { class: 'chip', style: `background:${col};color:${U.hex2rgb(col).reduce((a, b) => a + b) > 420 ? '#111' : '#fff'}` }, (gl ? gl + ' ' : '') + p.name, viewerRel(pid)); };
  const REL_LABEL = { war: '⚔ War', cease: '🕊 Truce', peace: '☮ Peace', ally: '🤝 Ally', team: 'Team' };
  const viewerRel = pid => { if (!g.flags.diplomacy || pid === humanView || pid < 0 || !G.met(g, humanView, pid)) return null; const st = G.relState(g, humanView, pid); return st === 'war' ? null : h('span', { class: 'relmini' }, ' · ' + REL_LABEL[st]); };
  function unitInfo(box, u, mine) {
    if (!u) return deselect();
    const s = G.stats(g, u), p = u.owner >= 0 ? g.players[u.owner] : { faction: 'wilds', skin: 0 }, def = SL.UNITS[u.type];
    const own = u.owner === g.current && mine;
    box.append(W.unitPreview(u.type, p.faction, p.skin, 92, 92, { boat: u.boat, live: true }));
    const body = h('div', { class: 'body' });
    body.append(h('div', { class: 'title' }, s.name, SL.Wiki ? h('button', { class: 'wkbtn', title: 'Read about this unit in the wiki', onclick: () => SL.Wiki.open('unit', u.type) }, '📖') : null, u.boat ? h('span', { class: 'dim', style: 'font-size:12px' }, '(' + def.name + ')') : null, def.champion ? h('span', { class: 'chip champchip', title: 'The leader of the faction, in the field' }, '♛ Leader') : def.fbUnit ? h('span', { class: 'chip' }, 'Faction unit') : def.unique ? h('span', { class: 'chip' }, 'Unique') : null, def.super ? h('span', { class: 'chip r-Legendary' }, 'Super') : null, ownerTag(u.owner)));
    body.append(h('div', { class: 'stats' }, 'HP ', h('b', null, u.hp + '/' + s.maxHp), ' · ATK ', h('b', null, +s.atk.toFixed(1)), ' · DEF ', h('b', null, +s.def.toFixed(1)), ' · MOVE ', h('b', null, s.mv), ' · RANGE ', h('b', null, s.rng), ' · XP ', h('b', null, u.xp + (u.promos.length < 3 ? '/' + SL.PROMO_XP[u.promos.length] : '')),
      u.promos.length ? [' · ', h('span', { class: 'gold' }, u.promos.map(k => SL.PROMOTIONS[k].name).join(', '))] : null,
      u.frozen ? h('span', { class: 'chip' }, '❄ Frozen') : null, u.poison ? h('span', { class: 'chip' }, '☠ Poisoned') : null));
    body.append(h('div', null, W.abChips(s.ab)));
    if (def.heroSlot) body.append(h('div', { class: 'gold', style: 'font-size:12px' }, def.named ? '★ Named champion ' + def.heroSlot + ' of 3: called only once, and gone for good if it falls.' : '★ Generic champion: can be called again and again.'));
    const qk = u.owner >= 0 && SL.QUIRKS[p.faction];
    if (qk && (def.champion || G.inGroup(def, u, qk[1]))) body.append(h('div', { class: 'gold', style: 'font-size:12px' }, '✧ ' + (def.champion ? qk[3] + ': ' + SL.quirkText(qk[4]) : qk[0] + ': ' + SL.quirkText(qk[2])) + (s.ascended ? ' · ✨ Ascended: ' + SL.ABILITIES[SL.ascPower(p.faction)].name : '')));
    if (u.tier > 1) body.append(h('div', { class: 'dim', style: 'font-size:12px' }, 'Tier ' + u.tier + ' raider: tougher than most.'));
    if (own) {
      const acts = h('div', { class: 'actions' });
      for (const a of G.unitActions(g, u)) {
        acts.append(h('button', { class: 'act', disabled: !a.ok, title: a.tech && !G.has(g, u.owner, a.tech) ? 'Requires ' + SL.techName(g.players[u.owner].faction, a.tech) : '', onclick: () => doUnitAction(u, a) }, a.name, a.cost ? h('span', { class: 'c' }, '★' + a.cost) : null));
      }
      const hint = !u.moved || !u.attacked ? (view.attacks.length ? 'Tap a red ring to attack. Labels show the damage you deal and (↩) the damage you take back.' : (view.moves && view.moves.size ? 'Tap a white dot to move. Orange dots are another faction\'s land: entering without an open-borders treaty may be taken as an act of war.' : '')) : 'This unit has finished its turn.';
      body.append(acts, h('div', { class: 'dim', style: 'font-size:12px' }, hint));
    } else if (u.owner < 0) {
      if (u.inv) { const D = SL.INVADERS[u.inv]; body.append(h('div', { class: 'dim', style: 'font-size:12px' }, D.icon + ' ' + D.name + (def.boss ? ' — their leader. Slay it and the rest lose heart. ' : '. ') + D.way + ' Slay it for ★' + (def.bounty || 2) + '.')); }
      else body.append(h('div', { class: 'dim', style: 'font-size:12px' }, def.water ? 'A sea monster that roams the seas. ' : '', def.boss ? 'A camp\'s Warlord: it commands the raiders around it. ' : '', u.tier > 1 ? 'Sent by a tier ' + u.tier + ' camp, so it is tougher. ' : '', 'Monsters guard their lair and attack anything nearby. Slay it for ★' + (def.bounty || 2) + '.'));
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
    body.append(h('div', { class: 'title' }, (c.capital && c.owner === c.founder ? '♛ ' : '') + c.name, h('span', { class: 'chip' }, 'Level ' + c.level), c.owner >= 0 ? ownerTag(c.owner) : null, c.walls ? h('span', { class: 'chip' }, '🧱 Walls') : null, c.spec ? h('span', { class: 'chip gold', title: SL.REWARDS[c.spec].desc }, SL.REWARDS[c.spec].icon + ' ' + SL.REWARDS[c.spec].name) : null));
    { const L = c.capital && c.owner >= 0 && c.owner === c.founder && SL.VERSE_CITY && SL.VERSE_CITY[p.faction]; // an Other-Verse capital's landmark
      if (L) body.append(h('div', { class: c.level >= 3 ? 'gold' : 'dim', style: 'font-size:12px' }, '🏛 ' + L.name + (c.level >= 3 ? ' — ' : ' (rises at level 3) — ') + L.d)); }
    if (c.wonder) { const wd = SL.WONDERS[c.wonder]; body.append(h('div', { class: 'gold', style: 'font-size:12px' }, '✦ ' + wd.name + ' — ' + SL.WONDER_BONUS[wd.bonus].name + ': ' + SL.WONDER_BONUS[wd.bonus].desc)); }
    const need = G.cityNeed(g, c);
    body.append(h('div', { class: 'row' }, h('div', { class: 'bar grow' }, h('i', { style: `width:${c.pop / need * 100}%` })), h('span', { class: 'dim', style: 'font-size:12px' }, 'Pop ' + c.pop + '/' + need)));
    if (c.owner >= 0) { const rt = G.tradeRoute(g, c), hub = G.tradeHub(g, c.owner);
      if (rt) body.append(h('div', { class: 'gold', style: 'font-size:12px' }, (rt === 'sea' ? '⚓ Sea' : '🛣 Road') + ' trade route to ' + hub.name + ': +' + G.routeStars(g, c) + '★ a turn'));
      else if (c.owner === humanView && hub && hub !== c) body.append(h('div', { class: 'dim', style: 'font-size:12px' }, 'No trade route: join it to ' + hub.name + ' by road, or give both a port' + (G.has(g, c.owner, 'sailing') ? '' : ' and learn Sailing') + ', for +1★ a turn.')); }
    if (c.owner >= 0) body.append(h('div', { class: 'stats' }, 'Income ', h('b', { class: 'gold' }, '+' + G.cityIncome(g, c) + '★'), ' · Units ', h('b', null, G.supported(g, c) + '/' + G.unitCap(g, c)),
      c.workshop ? ' · Workshop' : '', c.park ? ' · Park' : '', c.citadel ? ' · Citadel' : ''));
    const blt = G.cityBuildings(c);
    if (blt.length) body.append(h('div', { class: 'bchips' }, ...blt.map(k => { const b = W.bDef(k); return h('span', { class: 'chip bchip' + (k.includes(':') ? ' fbchip' : ''), title: b.desc || '' }, (b.icon || '🏛') + ' ' + b.name); })));
    body.append(h('button', { class: 'act hubbtn', title: 'Open the city hub (or zoom all the way in on the city)', onclick: () => openHub(c) }, '🏛 City hub'));
    if (mine && c.owner !== g.current && G.doomCharge(g, g.current) != null) { const why = G.doomOk(g, g.current, c); body.append(h('div', { class: 'actions' }, h('button', { class: 'act doombtn', disabled: !!why, title: why || 'Wipe ' + c.name + ' from the map.', onclick: () => doDoom(c) }, '☄️ ' + G.doomName(g, g.current), h('span', { class: 'c' }, '★' + SL.DOOM_COST)), why ? h('span', { class: 'dim', style: 'font-size:12px' }, why) : null)); }
    if (own) {
      if (c.pending.length) body.append(h('button', { class: 'btn gold small', onclick: () => rewardModal(c) }, c.pending[0] === 'S' ? '▲ Choose a specialisation' : '▲ Choose level ' + c.pending[0] + ' reward'));
      const canT = G.canTrainAt(g, c);
      body.append(h('div', { class: 'dim', style: 'font-size:12px' }, canT ? 'Train a unit:' : (G.unitAt(g, c.x, c.y) ? 'Move the unit out of the city to train.' : 'Unit limit reached — level up the city.')), trainGrid(c, canT));
      const ws = G.wonderStatus(g, c);
      if (ws && !ws.built) body.append(h('div', { class: 'actions' }, h('button', { class: 'act wonderbtn', disabled: !ws.ok, title: SL.WONDER_BONUS[ws.w.bonus].desc + ' +' + SL.WONDER_SCORE + ' score.' + (ws.ok ? '' : ' ' + ws.why), onclick: () => { if (G.buildWonder(g, c.id)) { W.toast('✦ The ' + ws.w.name + ' rises over ' + c.name + '!'); view.confetti(c.x, c.y); view.ring(c.x, c.y, '#ffe680', 4, true); afterAction(); reselect(); } } }, '✦ Build ' + ws.w.name, h('span', { class: 'c' }, '★' + SL.WONDER_COST)), h('span', { class: 'dim', style: 'font-size:11px' }, SL.WONDER_BONUS[ws.w.bonus].name + ': ' + SL.WONDER_BONUS[ws.w.bonus].desc)));
      const ups = G.cityUpgrades(g, c);
      if (ups.length) {
        const row = h('div', { class: 'actions' });
        row.classList.add('bldrow');
        for (const up of ups) row.append(h('button', { class: 'act sm' + (up.mil ? ' bldbtn' : ''), disabled: !up.ok, title: up.desc + (G.has(g, c.owner, up.tech) ? '' : ' (requires ' + SL.techName(g.players[c.owner].faction, up.tech) + ')'), onclick: () => buyBuilding(c, up) }, up.icon ? up.icon + ' ' : '', up.name, h('span', { class: 'c' }, '★' + up.cost)));
        body.append(h('div', { class: 'dim', style: 'font-size:12px' }, 'Build in this city:'), row);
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
    const vt = SL.VERSE_TERRAIN && SL.VERSE_TERRAIN[t.biome]; // an Other-Verse region names its own land, water and resources
    body.append(h('div', { class: 'title' }, (vt && vt.tn[t.t]) || TERR[t.t], t.res ? h('span', { class: 'chip' }, (vt && vt.rn[t.res]) || RES[t.res]) : null, t.imp ? h('span', { class: 'chip' }, SL.impName ? SL.impName(g.verse && owner >= 0 ? g.players[owner].faction : null, t.imp) : SL.BUILDINGS[t.imp].name) : null, t.village ? h('span', { class: 'chip' }, 'Village') : null, t.ruin ? h('span', { class: 'chip' }, 'Ruins') : null, t.camp ? h('span', { class: 'chip wildchip' }, '⛺ ' + G.campInfo(t).name) : null, t.road ? h('span', { class: 'chip' }, 'Road') : null, G.snowy(g, t) ? h('span', { class: 'chip' }, '❄ Snow') : null, G.inStorm(g, x, y) ? h('span', { class: 'chip' }, '⛈ Storm') : null, owner >= 0 ? ownerTag(owner) : null));
    if (t.camp) { const C = G.campInfo(t); body.append(h('div', { class: 'dim', style: 'font-size:13px' }, 'Tier ' + (t.campTier || 1) + ' ' + SL.CAMP_TIERS[(t.campTier || 1) - 1] + ((t.campTier || 1) < 5 ? ' (grows in ' + (SL.CAMP_TIER_TURNS - ((g.turn - (t.campBorn || 0)) % SL.CAMP_TIER_TURNS)) + ' turns; at tier 5 its Warlord rides out)' : ' (maxed out: its Warlord leads the raids)') + '. Raiders (' + [...new Set(C.raid.map(r => SL.UNITS[r[0]].name))].join(', ') + ') come out every ' + ((t.campTier || 1) >= 5 ? 2 : (t.campTier || 1) >= 3 ? 3 : 4) + ' turns. Move a unit onto it and raze it for ★' + C.bounty + ({ stars: ' plus a hidden stash', pop: ' and freed captives', tech: ' and stolen lore' }[C.loot] || '') + '.')); }
    if (G.snowy(g, t)) body.append(h('div', { class: 'dim', style: 'font-size:12px' }, 'Deep snow: units entering this tile stop (cold-climate factions are used to it).'));
    if (G.inStorm(g, x, y)) body.append(h('div', { class: 'dim', style: 'font-size:12px' }, 'A storm: boats entering stop, and boats inside move 1 less.'));
    body.append(h('div', { class: 'dim', style: 'font-size:12px' }, f.name + ' lands'));
    if (mine) {
      const acts = h('div', { class: 'actions' });
      for (const a of G.tileActions(g, g.current, x, y)) acts.append(h('button', { class: 'act', disabled: !a.ok, title: a.tech && !G.has(g, g.current, a.tech) ? 'Requires ' + SL.techName(g.players[g.current].faction, a.tech) : '', onclick: () => doTile(x, y, a.id) }, a.name, a.cost ? h('span', { class: 'c' }, '★' + a.cost) : null, a.tech && !G.has(g, g.current, a.tech) ? h('span', { class: 'dim' }, '🔒') : null));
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
    SL.sfx('windup');
    if (res.killed) view.addGhost(res.dSnap, 0.7);
    if (res.died) view.addGhost(res.aSnap, 0.7);
    await view.play({ type: 'attack', res });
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
    if (a.id === 'capture') { W.toast((res.city ? res.city.name : 'City') + ' is now yours!'); view.burst(x, y, '#ffe04a', '★'); }
    else if (a.id === 'ruin') { SL.sfx('coin'); W.toast('🏛 ' + res.reward); }
    else if (a.id === 'raze') { W.toast('🔥 Camp razed: +' + SL.CAMP_BOUNTY + '★'); view.burst(x, y, '#ff8a2a', 'Razed!'); view.explosion && view.explosion(x, y); }
    else if (a.id === 'heal') { for (const hh of res.healed) if (hh.amt) view.burst(hh.x, hh.y, '#7ee06a', '+' + hh.amt); }
    else if (a.id === 'explode') { SL.sfx('boom'); view.burst(x, y, '#ff8a1a', 'BOOM'); for (const hh of res.hits) view.burst(hh.x, hh.y, '#ff5040', '-' + hh.dmg); }
    else if (a.id === 'found') { W.toast('Founded ' + res.city.name); }
    else SL.sfx('coin');
    afterAction();
    if (G.unit(g, u.id)) select('unit', u.x, u.y); else deselect();
  }
  // the city's training buttons: units it can train, units whose building it lacks, and the champion
  function trainGrid(c, canT) {
    const p = g.players[c.owner], train = h('div', { class: 'train' });
    const opts = G.trainOptions(g, c).sort((a, b) => (b.champion ? 1 : 0) - (a.champion ? 1 : 0) || (b.ok - a.ok));
    for (const o of opts) {
      const d = SL.UNITS[o.type], b = o.home ? W.bDef(o.home) : null, dn = G.uName(g, o.type, c.owner);
      const why = o.champion ? o.why : !o.ok ? 'Build ' + (/^[AEIOU]/.test(b.name) ? 'an ' : 'a ') + b.name + ' in this city to train ' + dn + 's here.' : '';
      const tip = dn + (dn !== d.name ? ' (' + d.name + ')' : '') + (o.champion ? ' (your faction\'s leader)' : '') + ' — HP ' + d.hp + ' ATK ' + d.atk + ' DEF ' + d.def + ' MOVE ' + d.mv + ' RANGE ' + d.rng + '\n' + d.ab.map(a => SL.ABILITIES[a].name).join(', ') + (d.blurb ? '\n' + d.blurb : d.role ? '\n' + d.role : '') + (why ? '\n🔒 ' + why : '');
      const canChamp = o.champion && o.ok;
      train.append(h('button', { class: 'act' + (o.champion ? ' champ' : '') + (o.ok ? '' : ' locked'), disabled: !o.ok || !(canT || canChamp && !G.unitAt(g, c.x, c.y)) || cur().stars < o.cost, title: tip, onclick: () => doTrain(c, o.type) },
        W.unitPreview(o.type, p.faction, p.skin, 54, 50, { bg: false }), h('span', { class: 'nm' }, (o.champion ? '★ ' : '') + dn), o.ok ? h('span', { class: 'c' }, '★' + o.cost) : h('span', { class: 'lockc' }, '🔒 ' + (o.champion ? (G.oathDone && !G.oathDone(g, c.owner) ? (() => { const ot = SL.oathIn(g, p.faction); return ot.icon + ' ' + Math.min(ot.goal, G.oathValue(g, c.owner, ot.kind)) + '/' + ot.goal; })() : 'Leader') : b.name))));
    }
    return train;
  }
  function buyBuilding(c, up) {
    if (!G.buyUpgrade(g, c.id, up.id)) return;
    SL.sfx('build'); view.burst(c.x, c.y, '#ffd84a', (up.icon || '') + ' ' + up.name);
    refresh();
    if (hubShown === c.id) openHub(c);
  }
  // ---------------- the city hub: the city up close, its buildings, training and garrison ----------------
  // the city's neighbour tiles in the hub picture, front ones first so they get the first buildings
  const HUB_SPOTS = [[-66, 33], [66, 33], [-132, 0], [132, 0], [0, 66], [-66, -33], [66, -33], [0, -66], [-198, 33], [198, 33], [-132, 66], [132, 66]];
  function hubScene(c, w, hh) {
    const p = c.owner >= 0 ? g.players[c.owner] : null, fid = p ? p.faction : g.map.tiles[c.y * g.map.w + c.x].biome;
    const skin = p ? SL.getSkin(fid, p.skin) : SL.getSkin(fid, 0), f = SL.FACTIONS[fid], A = SL.Art;
    const props = view.cityProps(c);
    return W.liveCanvas(w, hh, (ctx, cw, ch, t) => {
      const cx = cw / 2, cy = ch * 0.56, bl = view.biomeLook(g.map.tiles[c.y * g.map.w + c.x].biome), th = bl.th, space = th && (th.water === 'space' || th.water === 'cosmic');
      const sky = ctx.createLinearGradient(0, 0, 0, ch); sky.addColorStop(0, space ? '#06081a' : '#9fd8f0'); sky.addColorStop(1, space ? (th.water === 'cosmic' ? '#3a2462' : '#1e2448') : '#e8f4d8'); ctx.fillStyle = sky; ctx.fillRect(0, 0, cw, ch);
      if (space) for (let i = 0; i < 40; i++) { ctx.globalAlpha = 0.4 + 0.5 * Math.abs(Math.sin(t * 0.7 + i * 1.9)); A.ell(ctx, (i * 97.3) % cw, (i * 53.1) % (ch * 0.7), 0.9, 0.9, '#ffffff'); } // the worlds out in space hang among the stars
      ctx.globalAlpha = 1;
      // the city's ground: its own tile and a ring of land around it
      for (let r = 2; r >= 0; r--) for (let dx = -r; dx <= r; dx++) for (let dy = -r; dy <= r; dy++) { if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue; const x = cx + (dx - dy) * 66, y = cy + (dx + dy) * 33; A.drawLandBlock(ctx, x, y, 2.06, r ? U.shade(bl.ground, -0.04 * r) : bl.ground, (dx * 7 + dy * 3 + 9) | 0, th); }
      ctx.save(); ctx.globalAlpha = 0.25; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(cx, cy + 4, 70, 30, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      const ordered = props.slice(0, HUB_SPOTS.length).map((b, i) => [b, HUB_SPOTS[i], W.bDef(b.k)]);
      const back = ordered.filter(o => o[1][1] < 0), front = ordered.filter(o => o[1][1] >= 0);
      const bld = ([b, [bx, by]]) => A.drawBuilding(ctx, cx + bx, cy + by, 2.3, b.look, skin.primary, skin.secondary, t, b.icon);
      back.forEach(bld);
      A.drawCity(ctx, cx, cy, 2.1, { style: skin.city || f.city, seed: c.id + ':' + c.name, tree: bl.tree, treeColor: bl.treeColor, level: c.level, primary: skin.primary, secondary: skin.secondary, capital: c.capital && c.owner === c.founder, walls: c.walls, legendary: skin.legendary, aura: skin.aura, deco: skin.deco, t, ground: bl.ground, spec: c.spec || null });
      if (c.wonder) { const wd = SL.WONDERS[c.wonder], wsk = SL.getSkin(c.wonder, 0); A.drawWonder(ctx, cx + 40, cy - 6, 2.6, wd.shape, wsk.primary, wsk.secondary, t); }
      front.forEach(bld);
      ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(10,20,30,0.75)'; ctx.fillStyle = '#fff';
      for (const [b, [bx, by], nm] of ordered) { const tx = nm ? nm.name : ''; ctx.strokeText(tx, cx + bx, cy + by + 26); ctx.fillText(tx, cx + bx, cy + by + 26); }
      if (!ordered.length) { ctx.font = 'bold 13px sans-serif'; ctx.strokeText('No buildings yet', cx, ch - 14); ctx.fillText('No buildings yet', cx, ch - 14); }
    });
  }
  function openHub(c, fromZoom) {
    const own = c.owner === g.current && c.owner === humanView && cur().human;
    const p = c.owner >= 0 ? g.players[c.owner] : null;
    const known = c.owner === humanView || view.canSee(c.x, c.y);
    hubShown = c.id;
    const need = G.cityNeed(g, c);
    const head = h('div', { class: 'hubhead' },
      h('h2', null, (c.capital && c.owner === c.founder ? '♛ ' : '') + c.name),
      h('span', { class: 'chip' }, 'Level ' + c.level), p ? ownerTag(c.owner) : h('span', { class: 'chip' }, 'Unclaimed'), c.walls ? h('span', { class: 'chip' }, '🧱 Walls') : null,
      c.spec ? h('span', { class: 'chip gold', title: SL.REWARDS[c.spec].desc }, SL.REWARDS[c.spec].icon + ' ' + SL.REWARDS[c.spec].name) : null,
      p ? h('span', { class: 'chip gold' }, '+' + G.cityIncome(g, c) + '★ a turn') : null,
      p && G.tradeRoute(g, c) ? h('span', { class: 'chip gold', title: 'Joined to ' + G.tradeHub(g, c.owner).name + ' for trade' }, (G.tradeRoute(g, c) === 'sea' ? '⚓' : '🛣') + ' Trade route') : null,
      h('span', { class: 'chip' }, '👥 Pop ' + c.pop + '/' + need), p ? h('span', { class: 'chip' }, '⚔ Units ' + G.supported(g, c) + '/' + G.unitCap(g, c)) : null);
    const body = h('div', { class: 'hubbody' });
    const left = h('div', { class: 'hubleft' }, hubScene(c, 440, 280));
    if (c.wonder) { const wd = SL.WONDERS[c.wonder]; left.append(h('div', { class: 'gold', style: 'font-size:13px' }, '✦ ' + wd.name + ' — ' + SL.WONDER_BONUS[wd.bonus].desc)); }
    // the garrison: who stands in and around the city, and whom it supports
    const here = g.units.filter(u => U.dist(u.x, u.y, c.x, c.y) <= 1 && !G.hidden(g, humanView, u));
    const homed = p ? g.units.filter(u => u.home === c.id && u.owner === c.owner) : [];
    if (known && here.length) left.append(h('div', null, h('b', null, 'Around the city'), h('div', { class: 'hubunits' }, here.map(u => { const d = SL.UNITS[u.type], q = u.owner >= 0 ? g.players[u.owner] : null; return h('span', { class: 'chip', title: d.name + ' ' + u.hp + '/' + G.stats(g, u).maxHp + ' HP' }, (u.owner === c.owner ? '' : '⚠ ') + d.name + ' · ' + u.hp + '♥'); }))));
    if (own && homed.length) left.append(h('div', { class: 'dim', style: 'font-size:12px' }, 'Supports: ' + homed.map(u => G.uName(g, u.type, u.owner)).join(', ')));
    const right = h('div', { class: 'hubright' });
    // buildings: what stands, and (for your own city) what can be built
    const built = G.cityBuildings(c);
    const fid = p && p.faction;
    right.append(h('h3', null, '🏛 Buildings'));
    const bl = h('div', { class: 'hubblist' });
    if (!known) bl.append(h('div', { class: 'dim' }, 'Scout the city to see what stands inside.'));
    else for (const k of built) { const b = W.bDef(k), tr = fid ? SL.buildingTrains(k, fid).filter(t => !SL.UNITS[t].tech || G.has(g, c.owner, SL.UNITS[t].tech)) : []; bl.append(h('div', { class: 'hubb built' }, h('span', { class: 'bi' }, b.icon || '🏛'), h('div', null, h('b', null, b.name), h('div', { class: 'dim' }, tr.length ? 'Trains ' + tr.map(t => SL.UNITS[t].name).join(', ') : (b.desc || ''))), h('span', { class: 'ok' }, '✓'))); }
    if (own) for (const up of G.cityUpgrades(g, c)) bl.append(h('div', { class: 'hubb' }, h('span', { class: 'bi' }, up.icon || W.bDef(up.id).icon || '🏛'), h('div', null, h('b', null, up.name), h('div', { class: 'dim' }, up.desc)), h('button', { class: 'act', disabled: !up.ok, onclick: () => buyBuilding(c, up) }, 'Build', h('span', { class: 'c' }, '★' + up.cost))));
    if (own && known) {
      const locked = G.buildingsFor(g, c.owner).length === 0 && !built.length;
      if (locked) bl.append(h('div', { class: 'dim', style: 'font-size:12px' }, 'Research technologies to unlock buildings: each one lets this city train a new kind of unit.'));
    }
    right.append(bl);
    if (own) {
      const canT = G.canTrainAt(g, c);
      right.append(h('h3', null, '⚔ Train'), h('div', { class: 'dim', style: 'font-size:12px' }, canT ? 'Units this city can train now, and the ones a building would add:' : (G.unitAt(g, c.x, c.y) ? 'Move the unit out of the city to train.' : 'Unit limit reached — level up the city.')), trainGrid(c, canT));
      if (c.pending.length) right.append(h('button', { class: 'btn gold small', onclick: () => { W.closeModal(); hubShown = null; rewardModal(c); } }, c.pending[0] === 'S' ? '▲ Choose a specialisation' : '▲ Choose level ' + c.pending[0] + ' reward'));
    }
    body.append(left, right);
    W.modal(h('div', { class: 'mbox panel hub' }, head, body, h('div', { class: 'row', style: 'justify-content:flex-end' }, h('button', { class: 'btn', onclick: () => { W.closeModal(); hubShown = null; } }, 'Close'))), () => { hubShown = null; });
    if (fromZoom) SL.sfx('select');
  }
  function doTrain(c, type) {
    const u = G.train(g, c.id, type);
    if (u) { SL.sfx('coin'); if (hubShown != null) { W.closeModal(); hubShown = null; } afterAction(); select('unit', c.x, c.y); }
  }
  function doDoom(c) { W.confirm('Unleash the ' + G.doomName(g, g.current) + ' on ' + c.name + '? The city and everything in it will be destroyed.', () => goDoom(c)); }
  async function goDoom(c) {
    const style = G.doomStyle(g, g.current), x = c.x, y = c.y, pid = g.current;
    busy = true; deselect(); view.centerOn(x, y);
    const fx = view.doomFx(x, y, style, SL.getSkin(g.players[pid].faction, g.players[pid].skin).aura);
    await sleep(820 / view.speed());
    const r = G.doomsday(g, pid, c.id);
    await fx;
    g.events = g.events.filter(e => e.type !== 'doomsday');
    busy = false;
    if (r) { banner('☄️ ' + r.weapon, '#ff6a3a'); W.toast(r.name + ' is gone.'); }
    afterAction();
  }
  function doTile(x, y, id) {
    if (id && id.startsWith('mon:')) { if (G.doTileAction(g, g.current, x, y, id)) { SL.sfx('wonder'); view.ring(x, y, '#ffe04a', 4, true); view.sparkles(x, y, '#ffe680', 26); view.confetti(x, y); afterAction(); select('tile', x, y); } return; }
    if (G.doTileAction(g, g.current, x, y, id)) { SL.sfx('coin'); view.burst(x, y, '#7ee06a', id === 'harvest' ? '+pop' : '✓'); afterAction(); select('tile', x, y); }
  }
  function afterAction() {
    drainEvents(true);
    G.checkGameOver(g);
    refresh();
    if (g.over) return gameOver();
    if (talkQ.length) setTimeout(flushTalk, 500);
  }
  function drainEvents(human) {
    const evs = g.events; g.events = [];
    for (const e of evs) {
      if (e.type === 'levelup' && e.owner === g.current && cur().human) { const c = G.city(g, e.city); W.toast('🎉 ' + c.name + ' reached level ' + (e.level || c.level) + '!'); setTimeout(() => { if (!document.querySelector('#modal:not(.hidden)')) rewardModal(c); }, 250); }
      else if (e.type === 'oath' && e.owner === humanView) { const ch = SL.FACTIONS[g.players[humanView].faction].champion; SL.sfx('unlock'); banner('★ Oath fulfilled!', '#ffe04a'); W.toast('★ Your leader\'s oath is fulfilled: ' + (ch ? G.uName(g, ch.id, humanView) + ' can now be called from a level ' + SL.CHAMP_LEVEL + '+ city.' : '')); }
      else if (e.type === 'champion' && view.canSee(e.x, e.y)) { SL.sfx('unlock'); view.ring(e.x, e.y, '#ffe04a', 4, true); view.sparkles(e.x, e.y, '#ffe680', 22); view.confetti(e.x, e.y); if (e.owner === humanView) banner('♛ ' + SL.UNITS[e.utype].name, '#ffe04a'); else W.toast('♛ ' + g.players[e.owner].name + ' called their leader, ' + SL.UNITS[e.utype].name + ', into the field!'); }
      else if (e.type === 'rebirth') { if (view.canSee(e.x, e.y)) { SL.sfx('grow'); view.ring(e.x, e.y, '#bff0ff', 4, true); view.sparkles(e.x, e.y, '#e0f8ff', 20); view.burst(e.x, e.y, '#bff0ff', 'Reborn!'); } }
      else if (e.type === 'terraform' && e.owner === humanView && e.tiles.length >= 3) W.toast('🌿 The land around ' + G.city(g, e.city).name + ' takes on your homeland\'s look.');
      else if (e.type === 'eliminated') { W.toast('☠ ' + g.players[e.pid].name + ' has been destroyed!'); }
      else if (e.type === 'capture' && e.prev === humanView && !human) { W.toast('⚠ ' + G.city(g, e.city).name + ' was captured by ' + g.players[e.owner].name + '!'); }
      else if (e.type === 'contact' && (e.a === humanView || e.b === humanView)) { const o = g.players[e.a === humanView ? e.b : e.a]; SL.sfx('diplo'); W.toast('🕊 You met ' + o.name + ': a ' + SL.DIPLO.CEASE + '-turn truce begins, then peace unless someone breaks it.'); if (g.flags.diplomacy && !o.human) queueTalk({ pid: o.id, mode: 'meet' }); }
      else if (e.type === 'war' && e.b === humanView) { SL.sfx('war'); W.toast('⚔ ' + g.players[e.a].name + ' declared war on you' + (e.was === 'peace' || e.was === 'ally' ? ', breaking your treaty!' : '!')); if (!g.players[e.a].human) queueTalk({ pid: e.a, mode: 'war', was: e.was, provoked: e.provoked }); }
      else if (e.type === 'war' && e.a !== humanView && G.relState(g, humanView, e.b) === 'ally') W.toast('⚔ ' + g.players[e.a].name + ' attacked your ally ' + g.players[e.b].name + '.');
      else if (e.type === 'trespass' && e.b === humanView) { SL.sfx('alarm'); W.toast('⚠ ' + g.players[e.a].name + ' troops crossed into your land without an open-borders treaty. You may declare war on them without being called treacherous.'); view.ring && view.ring(e.x, e.y, '#ff8a2a', 3); }
      else if (e.type === 'trespass' && e.a === humanView) W.toast('⚠ You crossed into ' + g.players[e.b].name + ' land without leave. They may take it as an act of war.');
      else if (e.type === 'deal' && (e.offer.from === humanView || e.offer.to === humanView) && e.offer.kind === 'map') view.dirty && (view.dirty = true);
      else if (e.type === 'truceEnd' && (e.a === humanView || e.b === humanView)) W.toast('☮ Your truce with ' + g.players[e.a === humanView ? e.b : e.a].name + ' has settled into peace.');
      else if (e.type === 'diplo' && (e.s === 'peace' || e.s === 'ally') && (e.a === humanView || e.b === humanView) && !human) W.toast((e.s === 'ally' ? '🤝 Alliance with ' : '☮ Peace with ') + g.players[e.a === humanView ? e.b : e.a].name + '!');
      else if (e.type === 'tribute' && e.to === humanView) { SL.sfx('coin'); W.toast('💰 ' + g.players[e.from].name + ' sent you ' + e.amt + ' stars.'); }
      else if (e.type === 'offer' && e.offer.to === humanView && cur().human && g.current === humanView) setTimeout(showOffers, 300);
      else if (e.type === 'wonder' && e.owner !== humanView) { const c = G.city(g, e.city); if (G.explored(g, humanView, c.x, c.y)) W.toast('✦ ' + g.players[e.owner].name + ' completed the ' + SL.WONDERS[c.wonder].name + '.'); }
      else if (e.type === 'season' && g.players[humanView]) { const se = SL.SEASONS.find(x => x.id === e.season); banner(se.icon + ' ' + se.name, '#fff'); SL.sfx('season'); if (se.id === 'winter') W.toast('❄ Winter: snow slows movement on cold lands, forests and mountains.'); }
      else if (e.type === 'monumentOk' && e.pid === humanView) { const m = SL.MONUMENT[e.id]; SL.sfx('unlock'); banner(m.icon + ' Wonder unlocked!', '#ffe04a'); W.toast(m.icon + ' ' + m.deed + ': done! Raise the ' + G.monName(g, humanView, e.id) + ' on a free tile in your land (+' + SL.MONUMENT_POP + ' pop).'); }
      else if (e.type === 'monument' && e.pid !== humanView && G.explored(g, humanView, e.x, e.y)) W.toast('✦ ' + g.players[e.pid].name + ' raised the ' + G.monName(g, e.pid, e.id) + '.');
      else if (e.type === 'ascend' && e.pid === humanView) { SL.sfx('wonder'); banner('✨ ' + SL.TECHS[e.tech].name, '#ffe680'); const ch = G.championOf(g, humanView); if (ch && e.tech === 'asc_champion') { view.ring(ch.x, ch.y, '#ffe680', 4, true); view.sparkles(ch.x, ch.y, '#fff2b0', 30); } }
      else if (e.type === 'ascend' && g.players[e.pid] && G.met(g, humanView, e.pid)) W.toast('✨ ' + g.players[e.pid].name + ' reached Ascension: ' + SL.TECHS[e.tech].name + '.');
      else if (e.type === 'doomsday') { if (G.explored(g, humanView, e.x, e.y)) { view.doomFx(e.x, e.y, e.style); } W.toast('☄️ ' + g.players[e.pid].name + ' unleashed the ' + G.doomName(g, e.pid) + '!'); }
      else if (e.type === 'razed' && e.owner === humanView && e.why !== 'doomsday') W.toast('🔥 ' + e.name + ' was razed to the ground!');
      else if (e.type === 'betrayal' && e.b === humanView) { banner('🗡 Betrayed!', '#ff5a5a'); setTimeout(() => W.toast('🗡 ' + g.players[e.a].name + '\'s friendship was a mask. Their army was gathering on your border all along.'), 600); }
      else if (e.type === 'invBroken') { if (view.canSee(e.x, e.y)) { view.ring(e.x, e.y, '#ffe04a', 4, true); view.burst(e.x, e.y, '#ffe04a', 'Leader slain!'); } }
      if (GUI.onEvent) GUI.onEvent(e, g);
    }
  }

  // ---------------- the message log: everything that happened, newest first ----------------
  const LOG_KIND = [
    ['war', '⚔', /war\b|captur|attack|destroy|fallen|razed|raze|pillage|slain|struck|marauder|trespass|crossed into|invad|has been/i],
    ['dip', '🕊', /peace|truce|alliance|allied|ally|treaty|tribute|stars to|sent you|\bmet\b|borders|maps|knowledge|demand|joined|joins|refused/i],
    ['emp', '🏛', /level|founded|learned|wonder|oath|champion|leader|specialis|is now a|arrived|land around|camp|rises|became|completed|answers the call/i],
  ];
  function logKind(text) { for (const [k, ic, re] of LOG_KIND) if (re.test(text)) return [k, ic]; return ['etc', '•']; }
  function openLog() {
    if (!g) return;
    const me = g.players[humanView], seen = pid => pid == null || pid < 0 || pid === humanView || (g.players[pid] && g.players[pid].team === me.team) || G.met(g, humanView, pid);
    const all = [...(g.log || []).filter(m => seen(m.pid)).map(m => ({ turn: m.turn, text: m.text, pid: m.pid, i: m.i || 0, src: 'w' })),
      ...(g.feed || []).filter(m => m.pid === humanView || g.players[m.pid] && g.players[m.pid].team === me.team).map(m => ({ turn: m.turn, text: m.text, pid: m.pid, i: m.i || 0, n: m.n || 1, src: 'f' }))];
    all.sort((a, b) => b.turn - a.turn || b.i - a.i);
    const box = h('div', { class: 'logbox' }), tabs = h('div', { class: 'logtabs' });
    let filter = 'all';
    const paint = () => {
      box.innerHTML = '';
      let last = null, n = 0;
      for (const m of all) {
        const [k, ic] = logKind(m.text), mine = m.pid === humanView;
        if (filter === 'mine' ? !mine : filter !== 'all' && filter !== k) continue;
        if (m.turn !== last) { box.append(h('div', { class: 'logturn' }, 'Turn ' + m.turn)); last = m.turn; }
        const lead = m.text.match(/^(\p{Extended_Pictographic}\uFE0F?|[★♛☮☠⚠✦❄⚔🕊])\s*/u); // a message's own icon goes in the icon column
        box.append(h('div', { class: 'logrow' + (mine ? ' mine' : '') }, h('span', { class: 'lk' }, lead ? lead[1] : ic), h('span', null, lead ? m.text.slice(lead[0].length) : m.text), m.n > 1 ? h('b', { class: 'logn' }, '×' + m.n) : null));
        n++;
      }
      if (!n) box.append(h('div', { class: 'dim', style: 'text-align:center;padding:20px' }, 'Nothing yet.'));
      tabs.querySelectorAll('button').forEach(b => b.classList.toggle('primary', b.dataset.k === filter));
    };
    for (const [k, label] of [['all', 'All'], ['mine', '★ Yours'], ['war', '⚔ War'], ['dip', '🕊 Diplomacy'], ['emp', '🏛 Empires']]) tabs.append(h('button', { class: 'btn', 'data-k': k, onclick: () => { filter = k; paint(); } }, label));
    paint();
    W.modal(h('div', { class: 'mbox panel wide' }, h('h2', null, '📜 Message log'), tabs, box, h('div', { class: 'row', style: 'justify-content:center' }, h('button', { class: 'btn', onclick: W.closeModal }, 'Close'))));
  }
  GUI.openLog = () => openLog();

  // ---------------- modals ----------------
  function rewardModal(c) {
    if (!c.pending.length) return;
    const lvl = c.pending[0];
    const f = G.F(g, c.owner);
    if (lvl === 'S') return specModal(c);
    const opts = SL.LEVEL_REWARDS[lvl];
    // the Super Unit reward calls the next champion in the faction's line
    const sup = G.nextSuper(g, c.owner), supName = G.uName(g, G.vswap(g, c.owner, sup), c.owner), sd = SL.UNITS[sup];
    const supDesc = !sd.heroSlot ? SL.REWARDS.super.desc : sd.named ? 'Named champion ' + sd.heroSlot + ' of 3. Each answers only once: if they fall, they are gone for good.' : 'All three named champions have been called: this generic champion answers every time.';
    W.modal(h('div', { class: 'mbox panel' }, h('h2', null, c.name + ' — Level ' + (c.level - c.pending.filter(k => k !== 'S').length + 1) + '!'), h('div', { class: 'dim', style: 'text-align:center' }, 'Choose a reward'),
      h('div', { class: 'choices' }, opts.map(k => h('button', { class: 'choice', onclick: () => { G.chooseReward(g, c.id, k); SL.sfx('coin'); W.closeModal(); if (k === 'super') W.toast(supName + ' has arrived!'); afterAction(); if (c.pending.length) rewardModal(c); else reselect(); } },
        k === 'super' ? W.unitPreview(sup, f.id, cur().skin, 120, 90) : null,
        h('b', null, k === 'super' ? supName : SL.REWARDS[k].name), h('span', { class: 'dim' }, k === 'super' ? supDesc : SL.REWARDS[k].desc))))), false);
  }
  // a level-3 city chooses what it will be known for; each choice shows the town as it would look
  function specModal(c) {
    const p = g.players[c.owner], sk = SL.getSkin(p.faction, p.skin || 0), f = SL.FACTIONS[p.faction], bl = view.biomeLook(g.map.tiles[c.y * g.map.w + c.x].biome);
    const look = k => W.canvas(196, 132, (ctx, w2, h2) => SL.Art.drawSpec(ctx, w2 / 2, h2 * 0.64, 2.3, { style: sk.city || f.city, primary: sk.primary, secondary: sk.secondary, legendary: sk.legendary, aura: sk.aura, ground: bl.ground, spec: k, t: 0 }));
    W.modal(h('div', { class: 'mbox panel wide' }, h('h2', null, c.name + ' — Specialisation'),
      h('div', { class: 'dim', style: 'text-align:center' }, 'A level 3 city can specialise. The choice is permanent and changes how the city looks.'),
      h('div', { class: 'choices specs' }, SL.SPECS.map(k => { const ok = G.specOk(g, c, k), R = SL.REWARDS[k];
        return h('button', { class: 'choice' + (ok ? '' : ' off'), disabled: !ok, title: ok ? '' : 'Needs the sea next to the city', onclick: () => { if (!G.chooseReward(g, c.id, k)) return; SL.sfx('coin'); W.closeModal(); W.toast(R.icon + ' ' + c.name + ' is now a ' + R.name + '.'); afterAction(); if (c.pending.length) setTimeout(() => rewardModal(c), 250); } },
          look(k), h('b', null, R.icon + ' ' + R.name), h('span', { class: 'dim' }, R.desc)); }))), false);
  }
  function promoModal(u) {
    W.modal(h('div', { class: 'mbox panel' }, h('h2', null, 'Promotion — rank ' + (u.promos.length + 1)),
      h('div', { class: 'choices' }, G.promoOptions(u).map(k => h('button', { class: 'choice', onclick: () => { G.doUnitAction(g, u, 'promote', k); W.closeModal(); afterAction(); select('unit', u.x, u.y); } }, h('b', null, SL.PROMOTIONS[k].name), h('span', { class: 'dim' }, SL.PROMOTIONS[k].desc))))));
  }
  // the research tree, as this faction sees it: its own names, costs, locked paths and exclusive tech
  function openTech() {
    if (!g) return;
    const me = cur().human ? cur() : g.players[humanView];
    const mine = isMyTurn(), f = SL.FACTIONS[me.faction], tr = SL.treeFor(me.faction);
    const roster = SL.rosterFor(me.faction);
    const unlocks = id => { const T = SL.TECHS[id], key = T.replaces || id; return roster.filter(t => SL.UNITS[t].tech === key || SL.UNITS[t].tech === id).map(t => SL.UNITS[t]); };
    const order = [0, 1, 2, 3, 4].sort((a, b) => (tr.fav.has(b) ? 1 : 0) - (tr.fav.has(a) ? 1 : 0) || (a === tr.weak) - (b === tr.weak) || a - b);
    const tree = h('div', { class: 'techtree' });
    const learnedN = Object.keys(me.techs).filter(id => !SL.TECHS[id].endgame).length, visible = G.treeTechs(g, me.id).length;
    const stn = SL.skinTree && SL.skinTree(me.faction, me.skin | 0), skinNm = stn ? SL.getSkin(me.faction, me.skin | 0).name : null;
    for (const bi of order) {
      const b = SL.BRANCHES[bi];
      const tag = [tr.fav.has(bi) ? h('span', { class: 'btag fav' }, '▲ Favoured −20%') : bi === tr.weak ? h('span', { class: 'btag weak' }, '▼ Weak +25%') : null, stn && stn.fav === bi ? h('span', { class: 'btag fav', title: 'Your ' + skinNm + ' skin' }, '✦ Skin −15%') : null];
      const col = h('div', { class: 'branch' + (tr.fav.has(bi) ? ' favb' : '') }, h('h3', { style: 'background:linear-gradient(180deg,' + U.rgba(b.color, 0.75) + ',' + U.rgba(b.color, 0.35) + ')' }, h('span', { class: 'bicon' }, b.icon), ' ', tr.branchNames[bi], tag));
      for (let tier = 1; tier <= SL.TECH_TIERS; tier++) {
        const ids = SL.techsFor(me.faction).filter(id => SL.TECHS[id].branch === bi && SL.TECHS[id].tier === tier);
        if (!ids.length) continue;
        const row = h('div', { class: 'trow' }, h('span', { class: 'tier' }, ['I', 'II', 'III', 'IV', 'V'][tier - 1]));
        for (const id of ids) {
          const t = SL.TECHS[id], owned = me.techs[id], why = G.techBlocked(g, me.id, id), avail = !owned && G.canResearch(g, me.id, id), cost = G.techCost(g, me.id, id);
          const name = (stn && !t.faction && stn.names[id]) || SL.techName(me.faction, id), units = unlocks(id);
          const cls = 'tech ' + (owned ? 'owned' : why ? 'barred' : avail ? 'avail' : 'locked') + (t.faction ? ' excl' : '');
          row.append(h('button', { class: cls, disabled: !avail || !mine, title: why === 'locked' ? U.tidy('The ' + f.name + ' never walk this path.') : '',
            onclick: () => { if (G.research(g, me.id, id)) { SL.sfx('research'); W.closeModal(); W.toast('🔬 Learned ' + name); refresh(); reselect(); } else W.toast('Not enough stars'); } },
            owned ? h('span', { class: 'cost ok' }, '✔') : why ? h('span', { class: 'cost' }, '🔒') : h('span', { class: 'cost' }, '★' + cost),
            h('b', null, name), t.faction ? h('div', { class: 'excltag' }, '✦ ' + f.name + ' only') : null,
            h('span', { class: 'dim' }, why === 'locked' ? U.tidy('Closed to the ' + f.name + '.') : SL.techDesc(me.faction, id)),
            units.length ? h('div', { class: 'tunits' }, units.map(u => h('span', { class: 'uchip' }, u.name))) : null));
        }
        col.append(row);
      }
      tree.append(col);
    }
    W.modal(h('div', { class: 'mbox panel wide techbox' }, h('h2', null, f.name + ' Research'),
      h('div', { class: 'techhead' }, h('span', { class: 'pill' }, '★ ' + me.stars), h('span', { class: 'pill' }, '🔬 ' + learnedN + ' / ' + visible + ' learned'), h('span', { class: 'dim' }, 'Costs rise with each city you own.')),
      h('div', { class: 'techscroll' }, tree, ascRow(me, mine)), h('div', { class: 'row', style: 'justify-content:center' }, h('button', { class: 'btn', onclick: W.closeModal }, 'Close'))));
  }
  // research past the end of the tree
  function ascRow(me, mine) {
    const tt = G.treeTechs(g, me.id), have = tt.filter(id => me.techs[id]).length, open = G.treeDone(g, me.id);
    const row = h('div', { class: 'ascrow' + (open ? ' open' : '') }, h('h3', null, '✨ Ascension ', h('span', { class: 'dim' }, open ? '— your tree is complete: reach beyond it' : '— learn all ' + tt.length + ' technologies to open (' + have + '/' + tt.length + ')')));
    const grid = h('div', { class: 'trow' });
    for (const a of SL.ASCENSION) {
      const id = a.id, owned = me.techs[id], avail = !owned && G.canResearch(g, me.id, id), cost = G.techCost(g, me.id, id);
      const label = id === 'asc_doomsday' ? G.doomName(g, me.id) : id === 'asc_apex' ? G.monName(g, me.id, 'apex') : a.name;
      grid.append(h('button', { class: 'tech asc ' + (owned ? 'owned' : avail ? 'avail' : 'locked'), disabled: !avail || !mine,
        onclick: () => { if (G.research(g, me.id, id)) { SL.sfx('research'); W.closeModal(); drainEvents(true); W.toast('✨ ' + label); refresh(); reselect(); } else W.toast('Not enough stars'); } },
        owned ? h('span', { class: 'cost ok' }, '✔') : open ? h('span', { class: 'cost' }, '★' + cost) : h('span', { class: 'cost' }, '🔒'),
        h('b', null, a.icon + ' ' + label), h('span', { class: 'dim' }, a.desc + (id === 'asc_champion' ? ' New power: ' + SL.ABILITIES[SL.ascPower(me.faction)].name + '.' : ''))));
    }
    row.append(grid);
    // the task wonders and how far along each deed is
    const ms = G.monumentState(g, me.id), mrow = h('div', { class: 'monrow' });
    for (const st of ms) mrow.append(h('div', { class: 'mon ' + (st.built != null ? 'built' : st.ok ? 'ok' : '') , title: st.m.deed },
      h('b', null, st.m.icon + ' ' + G.monName(g, me.id, st.m.id)), h('span', { class: 'dim' }, st.m.deed),
      st.built != null ? h('span', { class: 'gold' }, '✔ Built') : st.ok ? h('span', { class: 'gold' }, 'Unlocked: build it on a free tile') : h('div', { class: 'bar' }, h('i', { style: 'width:' + Math.round(st.done / st.goal * 100) + '%' })), st.built == null && !st.ok ? h('span', { class: 'dim' }, st.done + ' / ' + st.goal) : null));
    return h('div', null, row, h('h3', { class: 'monhead' }, '🏛 Wonders of Deeds ', h('span', { class: 'dim' }, '— each gives +' + SL.MONUMENT_POP + ' population and renown')), mrow);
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
  // the soundtrack: what is playing, and buttons to step through the 40 arrangements
  function musicStrip() {
    const name = h('b', { class: 'grow', style: 'text-align:center' });
    const upd = () => { const v = SL.music.nowPlaying; name.textContent = SL.settings.music ? (v ? '♪ ' + v.name + '  ·  ' + (v.id + 1) + '/40' : '♪ …') : '♪ Music is off'; };
    upd(); SL.music.onTrack = upd;
    return h('div', { class: 'row musicstrip' }, h('button', { class: 'btn small', title: 'Previous track', onclick: () => { SL.music.prev(); upd(); } }, '⏮'), name, h('button', { class: 'btn small', title: 'Next track', onclick: () => { SL.music.next(); upd(); } }, '⏭'));
  }
  function openSaves() {
    W.modal(h('div', { class: 'mbox panel wide' }, h('h2', null, '💾 Save Game'), h('div', { class: 'scroll', style: 'max-height:66vh' }, SL.Menus.slotsBody('save', g, () => W.closeModal())),
      h('div', { class: 'row', style: 'justify-content:center' }, h('button', { class: 'btn', onclick: openMenu }, 'Back'))));
  }
  function openMenu() {
    const menu = h('div', { class: 'mbox panel', style: 'width:min(380px,92vw)' }, h('h2', null, 'Paused'),
      h('button', { class: 'btn primary', onclick: W.closeModal }, 'Resume'),
      musicStrip(),
      h('button', { class: 'btn', onclick: openSaves }, '💾 Save Game'),
      h('button', { class: 'btn', onclick: () => { W.closeModal(); SL.Menus.loadGame(() => { W.show(null); }); } }, 'Load Game'),
      h('button', { class: 'btn', onclick: () => W.modal(h('div', { class: 'mbox panel' }, h('h2', null, 'Settings'), SL.Menus.settingsBody(), h('button', { class: 'btn', onclick: openMenu }, 'Back'))) }, '⚙ Settings'),
      h('button', { class: 'btn', onclick: () => W.modal(h('div', { class: 'mbox panel wide' }, h('h2', null, 'How to Play'), h('div', { class: 'scroll', style: 'max-height:65vh' }, SL.Menus.helpBody()), h('button', { class: 'btn', onclick: openMenu }, 'Back'))) }, '❓ How to Play'),
      SL.Wiki ? h('button', { class: 'btn', onclick: () => { W.closeModal(); SL.Wiki.open(); } }, '📖 Game Wiki') : null,
      h('button', { class: 'btn', onclick: () => W.confirm('Restart with a new map?', restart) }, '⟲ Restart'),
      h('button', { class: 'btn danger', onclick: () => { W.closeModal(); W.confirm('Quit to main menu? (Progress is autosaved)', GUI.quit); } }, 'Quit to Menu'));
    W.modal(menu);
  }
  function restart() {
    if (g.tag && SL.Modes && SL.Modes.restart(g)) return;
    const players = g.players.map(p => ({ faction: p.faction, skin: p.skin, human: p.human, name: p.human && g.players.filter(q => q.human).length > 1 ? p.name : undefined }));
    const ng = G.newGame({ mode: g.mode, size: g.size, mapType: g.mapType || 'continents', difficulty: g.difficulty, players, turnLimit: g.turnLimit, winRule: g.winRule, invasions: g.flags.invasions || 0, verse: g.verse, wilds: g.flags.wilds, weather: g.flags.weather, diplomacy: g.flags.diplomacy, fog: g.flags.fog });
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
    const go = () => { W.closeModal(); deselect(); G.endTurn(g, { deferWilds: true }); SL.saves.autosave(g); processTurns(); };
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
    else if (k === 'l' || k === 'L') openLog();
    else if ((k === 'd' || k === 'D') && g.flags.diplomacy) openDiplomacy();
    else if (k === '+' || k === '=') view.zoomSmooth(1.5, view.W / 2, view.H / 2);
    else if (k === '-') view.zoomSmooth(1 / 1.5, view.W / 2, view.H / 2);
    else if ((k === 'F1' || ((k === 'w' || k === 'W') && !e.ctrlKey && !e.metaKey && !e.altKey)) && SL.Wiki) { e.preventDefault(); openWiki(); } // Chromebook keyboards have no F-keys
    else if ((k === 'f' || k === 'F') && !e.ctrlKey && !e.metaKey && SL.Mobile && SL.Mobile.canFullscreen) SL.Mobile.toggleFullscreen();
    else if (k === 'r' || k === 'R') toggleArmy();
  };
  function toggleArmy() {
    SL.settings.realArmy = !SL.settings.realArmy; SL.saveSettings(); view.realArmy = SL.settings.realArmy;
    const b = document.getElementById('h-army'); if (b) b.classList.toggle('on', view.realArmy);
    W.toast(view.realArmy ? '⚔ Realistic Army on: zoom in to see the troops' : 'Realistic Army off'); SL.sfx('click');
  }
  // the wiki opens on whatever is selected: a unit's page, or the faction you play
  function openWiki() {
    const u = sel && sel.kind === 'unit' ? G.unit(g, sel.uid) : null;
    if (u) return SL.Wiki.open('unit', u.type);
    SL.Wiki.open();
  }
  function visible(x, y) { return G.explored(g, humanView, x, y) && G.tileVisible(g, humanView, x, y); }
  async function runWilds() {
    if (!g.wildsDue) return;
    setWait('☠ The Wilds stir…');
    const it = G.wildsTurn(g);
    let n = 0;
    for (let r = it.next(); !r.done; r = it.next()) {
      const ev = r.value; n++;
      if (ev.type === 'spawn') { if (visible(ev.x, ev.y)) await sleep(120); }
      else if (ev.type === 'campUp') { if (visible(ev.x, ev.y)) { view.ring(ev.x, ev.y, '#ff8a3a', 3, ev.tier >= 5); view.burst(ev.x, ev.y, '#ffb02e', ev.tier >= 5 ? 'Warlord!' : 'Tier ' + ev.tier); SL.sfx(ev.tier >= 5 ? 'horn' : 'alarm'); await sleep(350); } }
      else if (ev.type === 'invWarn') { const D = SL.INVADERS[ev.kind]; SL.sfx('horn'); banner(D.icon + ' ' + D.short + ' sighted!', '#ff8a5a'); W.toast('⚠ A fleet of ' + D.name + ' will land from the ' + ev.side + ' in ' + ev.turns + ' turns. ' + D.way); await sleep(500); }
      else if (ev.type === 'invArrive') { const D = SL.INVADERS[ev.kind]; SL.sfx('war'); banner(D.icon + ' ' + D.name + '!', '#ff5a3a'); if (G.explored(g, humanView, ev.x, ev.y)) { view.centerOn(ev.x, ev.y); for (const id of ev.units) { const u = G.unit(g, id); if (u) view.ring(u.x, u.y, '#ff5a3a', 2); } } W.toast(D.icon + ' ' + D.arrive); await sleep(700); }
      else if (ev.type === 'invGone') { const D = SL.INVADERS[ev.kind]; W.toast(ev.beaten ? '🏆 The ' + D.name + ' are beaten!' : D.icon + ' ' + D.leave); }
      else if (ev.type === 'sack' || ev.type === 'burn' || ev.type === 'plunder' || ev.type === 'bombard') {
        const D = SL.INVADERS[ev.kind], lbl = ev.type === 'sack' ? 'Sacked!' : ev.type === 'burn' ? (ev.razed ? 'Razed!' : 'Burned!') : ev.type === 'bombard' ? 'Shelled!' : 'Plundered!';
        const tx = ev.tx != null ? ev.tx : ev.x, ty = ev.ty != null ? ev.ty : ev.y;
        if (visible(tx, ty)) { if (ev.type === 'bombard') { view.launch('ball', ev.x, ev.y, tx, ty, 0.35, '#222'); await sleep(330); } view.burst(tx, ty, '#ff6a3a', lbl + (ev.loot ? ' −' + ev.loot + '★' : '')); view.explosion(...view.wp(tx, ty), ev.type === 'burn'); view.wSound('pillage', tx, ty); await sleep(320); }
        if (ev.owner === humanView) W.toast(D.icon + ' ' + (ev.type === 'plunder' ? 'The ' + D.short + ' destroyed your ' + ev.what + '!' : ev.type === 'bombard' ? 'Pirate guns shell ' + (G.city(g, ev.city) || { name: 'a city' }).name + '!' : ev.razed ? ev.razed + ' was razed!' : (G.city(g, ev.city) || { name: 'A city' }).name + ' was ' + lbl.toLowerCase().replace('!', '') + '!'));
      }
      else if (ev.type === 'pillage') { if (visible(ev.x, ev.y)) { view.burst(ev.x, ev.y, '#ff6a3a', 'Pillaged!'); view.wSound('pillage', ev.x, ev.y); await sleep(300); } if (G.city(g, ev.city).owner === humanView) W.toast('🔥 Marauders pillage ' + G.city(g, ev.city).name + '!'); }
      else if (!SL.settings.fastAI) await animateAI(ev);
      else if (n % 12 === 0) await nextFrame();
      drainEvents(false);
      if (g.over) break;
    }
    g.wildsDue = false;
    setWait(null);
  }
  async function processTurns() {
    busy = true; refresh();
    while (!g.over) {
      await runWilds();
      if (g.over) break;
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
      G.endTurn(g, { deferWilds: true });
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
      SL.sfx('windup');
      if (r.killed) view.addGhost(r.dSnap, 0.7);
      if (r.died) view.addGhost(r.aSnap, 0.7);
      await view.play({ type: 'attack', res: r });
    } else if (ev.type === 'capture' && visible(ev.x, ev.y)) {
      view.burst(ev.x, ev.y, '#ffe04a', 'Captured!'); await sleep(250);
    } else if (ev.type === 'raze' && visible(ev.x, ev.y)) {
      view.burst(ev.x, ev.y, '#ff8a2a', 'Razed!'); await sleep(200);
    } else if (ev.type === 'diplo' && (ev.to === humanView || ev.from === humanView)) {
      // offers to the human are shown at the start of their turn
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
    else if ((g.offers || []).some(o => o.to === p.id)) setTimeout(showOffers, 500);
    else setTimeout(flushTalk, 600);
    const tb = G.tributeDue && G.tributeDue(g, p.id);
    if (tb) setTimeout(() => tributeModal(tb), 800);
    if (GUI.onHumanTurn) GUI.onHumanTurn(g, p);
    if (g.turnLimit && g.turn === g.turnLimit) setTimeout(() => W.toast('⏳ Final turn!'), 900);
  }

  // the Horde's envoys at the gate
  function tributeModal(tb) {
    const me = g.players[humanView], D = SL.INVADERS[tb.kind];
    const answer = yes => { W.closeModal(); if (G.payTribute(g, humanView, yes)) { SL.sfx(yes ? 'coin' : 'war'); W.toast(yes ? D.icon + ' You paid ' + tb.amount + '★. The Horde will pass you by.' : D.icon + ' You refused. The Horde will come for you.'); } refresh(); };
    W.modal(h('div', { class: 'mbox panel', style: 'text-align:center' }, h('h2', null, D.icon + ' The Khan\'s envoys'),
      W.unitPreview('inv_khan', 'wilds', 0, 120, 110, { live: true }),
      h('p', null, '"Pay ' + tb.amount + '★ and the Horde rides past your lands. Refuse, and we burn them."'),
      h('div', { class: 'row', style: 'justify-content:center' },
        h('button', { class: 'btn', onclick: () => answer(false) }, 'Refuse'),
        h('button', { class: 'btn primary', disabled: me.stars < tb.amount, onclick: () => answer(true) }, 'Pay ★' + tb.amount))));
  }
  // ---------------- diplomacy ----------------
  function relChip(st, pid) {
    const r = pid != null ? G.rel(g, humanView, pid) : null;
    const extra = st === 'cease' && r ? ' (' + Math.max(0, r.until - g.turn) + 't)' : '';
    return h('span', { class: 'chip rel-' + st }, REL_LABEL[st] + extra);
  }
  function openDiplomacy() {
    if (!g || !g.flags.diplomacy) return;
    const me = g.players[humanView], mine = isMyTurn() && g.current === humanView;
    const list = h('div', { class: 'col scroll', style: 'max-height:62vh' });
    const myPow = G.power(g, humanView);
    for (const q of g.players) {
      if (q.id === humanView || q.team === me.team) continue;
      if (!G.met(g, humanView, q.id)) { list.append(h('div', { class: 'diprow dim' }, h('div', { class: 'portrait' }, '?'), h('div', { class: 'grow' }, h('b', null, 'Unknown faction'), h('div', { style: 'font-size:12px' }, 'Explore to make contact.')))); continue; }
      const st = G.relState(g, humanView, q.id), rt = (G.power(g, q.id) + 4) / (myPow + 4);
      const rel = G.relation(g, q.id, humanView), mood = h('b', { style: 'color:' + rel.tier.color }, rel.tier.icon + ' ' + rel.tier.name);
      const strength = rt > 1.5 ? 'Much stronger' : rt > 1.15 ? 'Stronger' : rt < 0.67 ? 'Much weaker' : rt < 0.87 ? 'Weaker' : 'Evenly matched';
      const persona = q.persona ? SL.PERSONAS[q.persona] : null;
      const acts = h('div', { class: 'actions' }, q.alive ? h('button', { class: 'act gold', onclick: () => talkTo(q.id, 'talk') }, '🗣 Meet ' + SL.Leader.leaderName(q.faction)) : null);
      list.append(h('div', { class: 'diprow' + (q.alive ? ' clickable' : ' dim'), onclick: e => { if (q.alive && e.target.tagName !== 'BUTTON') talkTo(q.id, 'talk'); } }, W.unitPreview((SL.FACTIONS[q.faction].champion || SL.FACTIONS[q.faction].uniqueA).id, q.faction, q.skin, 56, 56, { bg: false }),
        h('div', { class: 'col grow', style: 'gap:3px' },
          h('div', { class: 'row', style: 'gap:6px' }, h('b', null, q.name), q.alive ? relChip(st, q.id) : h('span', { class: 'chip' }, '☠ Destroyed'), persona ? h('span', { class: 'chip', title: persona.desc }, persona.icon + ' ' + persona.name) : null, G.treacherous(g, q.id) ? h('span', { class: 'chip bad' }, 'Treacherous') : null),
          q.alive ? h('div', { class: 'row', style: 'gap:8px;font-size:12px;align-items:center' }, mood, SL.Leader.meter(g, q.id, humanView, { small: true }), h('span', { class: 'dim' }, strength + ' · score ' + G.score(g, q.id).toLocaleString())) : null,
          acts)));
    }
    const offers = (g.offers || []).filter(o => o.to === humanView);
    // two views: the leaders you can meet, and a map of who stands where with whom
    const relBox = h('div', { class: 'relmap hidden' });
    const tabs = h('div', { class: 'row diptabs', style: 'justify-content:center;gap:6px' });
    const show = k => { list.classList.toggle('hidden', k !== 'list'); relBox.classList.toggle('hidden', k !== 'map'); tabs.querySelectorAll('button').forEach(b => b.classList.toggle('primary', b.dataset.k === k)); if (k === 'map' && !relBox.firstChild) relBox.append(relationsMap(() => W.closeModal())); };
    tabs.append(h('button', { class: 'btn primary', 'data-k': 'list', onclick: () => show('list') }, '🗣 Leaders'), h('button', { class: 'btn', 'data-k': 'map', onclick: () => show('map') }, '🕸 Relations map'));
    W.modal(h('div', { class: 'mbox panel wide' }, h('h2', null, '🤝 Diplomacy'), tabs,
      h('div', { class: 'dim', style: 'text-align:center;font-size:12px' }, 'Pick a faction to meet its leader. First contact brings a ' + SL.DIPLO.CEASE + '-turn truce that settles into peace unless someone breaks it. Peace stops all fighting; after ' + SL.DIPLO.ALLY_AFTER + ' turns of peace you may ally, sharing vision and winning together. Breaking a treaty makes you treacherous for ' + SL.DIPLO.TREACHERY + ' turns.'),
      G.treacherous(g, humanView) ? h('div', { class: 'bad', style: 'text-align:center' }, 'You are treacherous: nobody will sign with you until turn ' + me.treachery + '.') : null,
      offers.length ? h('button', { class: 'btn gold', onclick: showOffers }, '📜 ' + offers.length + ' offer(s) waiting') : null,
      list, relBox, h('div', { class: 'row', style: 'justify-content:center' }, h('button', { class: 'btn', onclick: W.closeModal }, 'Close'))));
  }
  GUI.openDiplomacy = openDiplomacy;
  // every faction you have met in a ring, joined by how they stand with each other
  const REL_STYLE = { war: ['#ff4a3a', 3.2, []], cease: ['#ffd84a', 2, [6, 5]], peace: ['#7ac8ff', 1.6, []], ally: ['#ffd24a', 4.5, []], team: ['#ffd24a', 4.5, []] };
  function relationsMap() {
    const me = g.players[humanView];
    const known = g.players.filter(q => q.alive && (q.id === humanView || G.met(g, humanView, q.id)));
    // phones get a smaller, squarer ring with smaller heads
    const small = window.innerWidth < 660, W0 = small ? Math.max(290, Math.min(600, window.innerWidth - 40)) : 600, H0 = small ? Math.round(W0 * 0.96) : 440;
    const cx = W0 / 2, cy = H0 / 2 - 6, R = Math.min(W0, H0) / 2 - (small ? 46 : 62);
    const pos = new Map(known.map((q, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / known.length; return [q.id, [cx + Math.cos(a) * R, cy + Math.sin(a) * R]]; }));
    const wrap = h('div', { class: 'relwrap', style: 'width:' + W0 + 'px;height:' + H0 + 'px' });
    const cv = h('canvas', { width: W0 * 2, height: H0 * 2, style: 'width:' + W0 + 'px;height:' + H0 + 'px' });
    const ctx = cv.getContext('2d'); ctx.scale(2, 2);
    let focus = null;
    const pairs = [];
    for (let i = 0; i < known.length; i++) for (let j = i + 1; j < known.length; j++) {
      const a = known[i], b = known[j];
      if (a.team === b.team) { pairs.push([a.id, b.id, 'team', false]); continue; }
      // relations between two others are known once you have met both and they have met each other
      if (!G.met(g, a.id, b.id)) continue;
      pairs.push([a.id, b.id, G.relState(g, a.id, b.id), G.bordersOpen(g, a.id, b.id)]);
    }
    const draw = () => {
      ctx.clearRect(0, 0, W0, H0);
      for (const [a, b, st, open] of pairs) {
        const [x1, y1] = pos.get(a), [x2, y2] = pos.get(b), sty = REL_STYLE[st] || REL_STYLE.peace;
        const lit = focus == null || focus === a || focus === b;
        ctx.save(); ctx.globalAlpha = lit ? 0.95 : 0.12; ctx.strokeStyle = sty[0]; ctx.lineWidth = sty[1]; ctx.setLineDash(sty[2]); ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
        if (st === 'war' && lit) { // crossed swords at the middle of a war
          ctx.setLineDash([]); ctx.fillStyle = '#1a0e10'; ctx.beginPath(); ctx.arc((x1 + x2) / 2, (y1 + y2) / 2, 9, 0, Math.PI * 2); ctx.fill(); ctx.font = '11px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#ff7a6a'; ctx.fillText('⚔', (x1 + x2) / 2, (y1 + y2) / 2 + 0.5);
        }
        if (open && lit) { ctx.setLineDash([]); ctx.font = '11px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('🚪', (x1 * 0.62 + x2 * 0.38), (y1 * 0.62 + y2 * 0.38)); }
        ctx.restore();
      }
    };
    wrap.append(cv);
    for (const q of known) {
      const [x, y] = pos.get(q.id), f = SL.FACTIONS[q.faction], sk = SL.getSkin(q.faction, q.skin || 0), persona = q.persona ? SL.PERSONAS[q.persona] : null;
      const st = q.id === humanView ? null : G.relState(g, humanView, q.id);
      const node = h('div', { class: 'relnode' + (q.id === humanView ? ' me' : '') + (small ? ' small' : ''), style: 'left:' + x + 'px;top:' + y + 'px;--c:' + sk.primary,
        title: q.name + (persona ? ' · ' + persona.name : '') + (q.id === humanView ? ' (you)' : ''),
        onmouseenter: () => { focus = q.id; draw(); }, onmouseleave: () => { focus = null; draw(); },
        // on a touch screen the first tap lights up their ties (there is no mouse-over), the second talks
        onclick: () => { if (SL.Mobile && SL.Mobile.touch && focus !== q.id) { focus = q.id; draw(); return; } if (q.id !== humanView && q.alive) talkTo(q.id, 'talk'); } },
        h('div', { class: 'relhead' }, W.unitPreview((f.champion || f.uniqueA).id, q.faction, q.skin, small ? 40 : 54, small ? 40 : 54, { bg: false })),
        h('div', { class: 'relname' }, (q.id === humanView ? '★ ' : '') + q.name),
        persona && q.id !== humanView ? h('div', { class: 'relper' }, persona.icon + ' ' + persona.name) : null);
      wrap.append(node);
    }
    draw();
    const key = (c, w, dash, t) => h('span', { class: 'relkey' }, h('i', { style: 'border-top:' + w + 'px ' + (dash ? 'dashed' : 'solid') + ' ' + c }), t);
    const unknown = g.players.filter(q => q.alive && q.id !== humanView && !G.met(g, humanView, q.id)).length;
    return h('div', { class: 'col', style: 'align-items:center;gap:6px' }, wrap,
      h('div', { class: 'row relkeys' }, key('#ff4a3a', 3, false, 'War'), key('#ffd84a', 2, true, 'Truce'), key('#7ac8ff', 2, false, 'Peace'), key('#ffd24a', 4, false, 'Alliance'), h('span', { class: 'relkey' }, '🚪 Open borders')),
      h('div', { class: 'dim', style: 'font-size:12px;text-align:center' }, (SL.Mobile && SL.Mobile.touch ? 'Tap a faction to see its ties; tap it again to meet its leader.' : 'Hover a faction to see its ties; click one to meet its leader.') + ' A line appears once you have met both sides and they have met each other.' + (unknown ? ' ' + unknown + ' faction(s) not yet met.' : '')));
  }
  // ---- talking to leaders ----
  let talkQ = [];
  const modalOpen = () => !!document.querySelector('#modal:not(.hidden)');
  function leaderApi(next) {
    return { mine: () => isMyTurn() && g.current === humanView, after: () => { afterAction(); }, relChip, onClose: () => { refresh(); if (next) setTimeout(next, 200); } };
  }
  function talkTo(pid, mode, extra) {
    if (!g || g.over) return;
    SL.Leader.open(Object.assign({ g, me: humanView, pid, mode, api: leaderApi(mode === 'talk' ? null : flushTalk) }, extra || {}));
  }
  function queueTalk(t) { if (!talkQ.some(x => x.pid === t.pid && x.mode === t.mode)) talkQ.push(t); if (isMyTurn() && g.current === humanView) setTimeout(flushTalk, 450); }
  function flushTalk() {
    if (!g || g.over || !isMyTurn() || g.current !== humanView || modalOpen()) return;
    if ((g.offers || []).some(o => o.to === humanView)) return showOffers();
    const t = talkQ.shift(); if (!t) return;
    if (!g.players[t.pid].alive) return flushTalk();
    talkTo(t.pid, t.mode, { was: t.was, provoked: t.provoked });
  }
  GUI.talkTo = talkTo;
  function showOffers() {
    if (!g) return;
    const offers = (g.offers || []).filter(o => o.to === humanView);
    if (!offers.length || !isMyTurn() || modalOpen()) return;
    const o = offers[0];
    SL.Leader.open({ g, me: humanView, pid: o.from, mode: 'offer', offer: o, api: leaderApi(() => { if ((g.offers || []).some(x => x.to === humanView)) showOffers(); else flushTalk(); }) });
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
    if ((humans.length === 1 || winnerHuman) && g.tag !== 'tutorial') unlocks = SL.profile.recordGame(me.faction, won, g.difficulty, score, g.mode);
    SL.store.del('sl_autosave');
    SL.sfx(won ? 'victory' : 'defeat');
    if (unlocks.length) setTimeout(() => SL.sfx('unlock'), 1400);
    const reason = { domination: 'by conquest', score: 'on score', glory: 'by renown', eliminated: 'after your fall', alliance: 'with their allies' }[g.endReason] || '';
    const feats = (humans.length === 1 && SL.Feats) ? SL.Feats.evaluate(g, me.id, won) : [];
    for (const f of feats) if (f.unlock) unlocks.push(f.unlock);
    if (SL.Replays) SL.Replays.save(g, me.id, won);
    if (GUI.onGameOver) GUI.onGameOver(g, me.id, won, score);
    const rows = g.players.map(p => ({ p, s: G.score(g, p.id) })).sort((a, b) => b.s - a.s);
    W.modal(h('div', { class: 'mbox panel wide', style: 'text-align:center' },
      h('div', { class: 'logo', style: 'font-size:56px' }, won ? 'VICTORY' : 'DEFEAT'),
      h('div', { class: 'dim' }, winner ? winner.name + ' wins ' + reason + ' on turn ' + (g.turnLimit ? Math.min(g.turn, g.turnLimit) : g.turn) : 'The Shardlands fall silent.'),
      h('table', { class: 'scoretable' }, rows.map(({ p, s }) => h('tr', { class: p === winner ? 'gold' : (p.alive ? '' : 'dim') }, h('td', null, W.unitPreview(SL.FACTIONS[p.faction].uniqueA.id, p.faction, p.skin, 40, 40, { bg: false })), h('td', null, p.name, p.human ? ' 👤' : ''), h('td', null, p.alive ? 'Alive' : 'Destroyed'), h('td', null, s.toLocaleString())))),
      feats.length ? h('div', { class: 'col featlist' }, h('h3', null, '🏅 Achievements earned'), h('div', { class: 'row', style: 'justify-content:center' }, feats.map(f => h('span', { class: 'chip feat', title: f.desc }, f.icon + ' ' + f.name + (f.first ? ' · new!' : ''))))) : null,
      unlocks.length ? h('div', { class: 'col' }, h('h2', { class: 'r-Legendary' }, '🎁 Skin Pack' + (unlocks.length > 1 ? 's' : '') + ' Unlocked!'),
        h('div', { class: 'row', style: 'justify-content:center' }, unlocks.map(u => { const sk = SL.getSkin(u.fid, u.idx); return h('div', { class: 'skin' + (SL.LEGENDARY_IDX.includes(u.idx) ? ' legendary' : ''), style: 'width:220px' }, W.skinScene(u.fid, u.idx, 210, 150), h('div', { class: 'nm r-' + sk.rarity }, sk.name), h('div', { class: 'tag r-' + sk.rarity }, sk.rarity + (u.bonus ? ' · bonus pack' : ''))); }))) : (won ? h('div', { class: 'dim' }, 'You own every skin pack for this faction!') : h('div', { class: 'dim' }, 'Win a match to earn skin packs.')),
      h('div', { class: 'row', style: 'justify-content:center' }, h('button', { class: 'btn', onclick: () => { W.closeModal(); busy = false; } }, 'View map'), SL.Replays ? h('button', { class: 'btn', onclick: () => { W.closeModal(); const rep = SL.Replays.fromGame(g, me.id, won); GUI.quit(); SL.Replays.play(rep); } }, '🎬 Watch replay') : null, h('button', { class: 'btn primary', onclick: () => { W.closeModal(); restart(); } }, 'Play again'), h('button', { class: 'btn gold', onclick: () => { W.closeModal(); GUI.quit(); } }, 'Main menu'))), false);
  }
})(globalThis.SL = globalThis.SL || {});
