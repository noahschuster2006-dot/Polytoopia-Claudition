/* Opening splash, main menu, new-game setup, faction codex, collection, records, settings, help. */
(function (SL) {
  'use strict';
  const W = SL.W, h = W.h, U = SL.U, P = SL.profile;
  const M = SL.Menus = {};
  const CAT_ORDER = ['tribe', 'myth', 'evil', 'fantasy'];

  // ---------- opening ----------
  M.splash = function () {
    SL.main.setMode('splash');
    const fx = h('canvas', { class: 'splashfx' });
    const el = h('div', { class: 'screen splash', onclick: () => { SL.music.start(); SL.sfx('levelup'); M.main(); } },
      fx, h('div', { class: 'logo' }, 'SHARDLANDS'), h('div', { class: 'subtitle' }, 'A low-poly world of sixty factions'), h('div', { class: 'tap' }, 'TAP TO BEGIN'));
    W.show(el);
    // shards assembling animation
    const ctx = fx.getContext('2d'); const shards = [];
    for (let i = 0; i < 70; i++) shards.push({ a: Math.random() * 6.28, r: 300 + Math.random() * 500, t: Math.random() * 0.6, c: U.pick(Math.random, ['#3fd0ff', '#7ee06a', '#ffd23f', '#ff6a5a', '#b08aff', '#ffffff']), s: 6 + Math.random() * 16, rot: Math.random() * 6 });
    const t0 = performance.now();
    const loop = now => {
      if (!fx.isConnected) return;
      const W2 = fx.width = fx.clientWidth, H2 = fx.height = fx.clientHeight, t = (now - t0) / 1000;
      for (const s of shards) {
        const k = U.clamp((t - s.t) / 1.4, 0, 1), e = 1 - Math.pow(1 - k, 3);
        const r = s.r * (1 - e) + (90 + s.s * 6) * e;
        const x = W2 / 2 + Math.cos(s.a + t * 0.15) * r, y = H2 / 2 + Math.sin(s.a + t * 0.15) * r * 0.55;
        ctx.save(); ctx.translate(x, y); ctx.rotate(s.rot + t * 0.4); ctx.globalAlpha = 0.25 + 0.5 * e;
        SL.Art.poly(ctx, [0, -s.s, s.s * 0.8, s.s * 0.6, -s.s * 0.8, s.s * 0.6], s.c); ctx.restore();
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  };

  // ---------- main menu ----------
  M.main = function () {
    SL.main.setMode('menu');
    const hasAuto = !!SL.store.get('sl_autosave', null);
    const legend = SL.FACTION_LIST.reduce((a, f) => a + SL.LEGENDARY_IDX.filter(i => P.isUnlocked(f.id, i)).length, 0);
    const today = SL.Daily ? SL.Daily.today() : null, dailyBest = today && P.daily[today.date] ? P.daily[today.date].best : null;
    const skins = SL.FACTION_LIST.reduce((a, f) => a + P.unlockCount(f.id), 0);
    W.show(h('div', { class: 'screen menu' },
      h('div', { class: 'logo' }, 'SHARDLANDS'), h('div', { class: 'tagline' }, '60 factions · 5 Other-Verse worlds · conquer the shards'),
      h('div', { class: 'profile-strip' }, h('span', { class: 'chip' }, '🏆 ', P.totalWins, ' wins'), h('span', { class: 'chip' }, '🎨 ', skins, '/', SL.FACTION_LIST.length * SL.SKIN_COUNT, ' skins'), h('span', { class: 'chip r-Legendary' }, '✦ ', legend, ' legendary'), SL.Feats ? h('span', { class: 'chip' }, '🏅 ', SL.Feats.count(), ' feats') : null),
      h('div', { class: 'menu-grid' },
        h('button', { class: 'btn primary wide', onclick: () => M.newGame(false) }, '▶  New Game'),
        hasAuto ? h('button', { class: 'btn gold wide', onclick: () => SL.GameUI.load(SL.store.get('sl_autosave')) }, '⟲  Continue') : null,
        h('button', { class: 'btn', onclick: () => M.newGame(true) }, '👥 Hotseat'),
        SL.VERSES ? h('button', { class: 'btn verse glow', onclick: () => M.otherVerse() }, '🌌 Other-Verse') : null,
        SL.Daily ? h('button', { class: 'btn daily', onclick: () => SL.Daily.screen() }, '📅 Daily Challenge', dailyBest != null ? h('span', { class: 'mini' }, ' ★' + dailyBest.toLocaleString()) : h('span', { class: 'mini new' }, ' new')) : null,
        SL.Tutorial ? h('button', { class: 'btn' + (P.tutorial ? '' : ' glow'), onclick: () => SL.Tutorial.start() }, '🎓 Tutorial') : null,
        h('button', { class: 'btn', onclick: () => M.loadGame() }, '💾 Load Game'),
        h('button', { class: 'btn edbtn', onclick: () => SL.Editor.open() }, '🗺 World Editor'),
        h('button', { class: 'btn', onclick: () => M.codex() }, '📜 Factions'),
        SL.Wheel ? h('button', { class: 'btn wheelmenu' + (SL.Wheel.ready() ? ' glow' : ''), onclick: () => SL.Wheel.screen() }, '🎡 Daily Spin', SL.Wheel.ready() ? h('span', { class: 'mini new' }, ' ready!') : null) : null,
        h('button', { class: 'btn', onclick: () => M.collection() }, '🎨 Skin Collection'),
        h('button', { class: 'btn', onclick: () => M.records() }, '🏛 Hall of Records'),
        SL.Feats ? h('button', { class: 'btn', onclick: () => SL.Feats.screen() }, '🏅 Achievements') : null,
        SL.Replays ? h('button', { class: 'btn', onclick: () => SL.Replays.screen() }, '🎬 Replays') : null,
        h('button', { class: 'btn', onclick: () => M.settings() }, '⚙ Settings'),
        h('button', { class: 'btn', onclick: () => M.help() }, '❓ How to Play'),
        SL.Wiki ? h('button', { class: 'btn', title: 'Every rule, unit, tech and faction (W)', onclick: () => SL.Wiki.open() }, '📖 Game Wiki') : null,
      ),
      h('div', { class: 'version' }, 'Shardlands v1.2 · Complete Edition · an original strategy game')));
  };

  function page(title, back, ...body) {
    return h('div', { class: 'screen dimbg' }, h('div', { class: 'page panel' },
      h('div', { class: 'page-head' }, h('button', { class: 'btn small', onclick: back || M.main }, '← Back'), h('h2', null, title)), ...body));
  }

  // ---------- faction picker grid ----------
  function factionGrid(selected, onPick, opts) {
    opts = opts || {};
    let cat = opts.cat || 'all';
    const tabs = h('div', { class: 'tabs' });
    const grid = h('div', { class: 'fgrid scroll grow' });
    const render = () => {
      tabs.innerHTML = '';
      if (!opts.list) for (const [k, n] of [['all', 'All 60'], ...CAT_ORDER.map(c => [c, SL.CATEGORIES[c]])]) tabs.append(h('button', { class: cat === k ? 'on' : '', onclick: () => { cat = k; render(); } }, n));
      if (opts.random) tabs.append(h('button', { class: selected === 'random' ? 'on' : '', onclick: () => onPick('random') }, '🎲 Random'));
      grid.innerHTML = '';
      for (const f of opts.list || SL.FACTION_LIST) {
        if (cat !== 'all' && f.cat !== cat && !opts.list) continue;
        const skin = opts.skinOf ? opts.skinOf(f.id) : 0;
        grid.append(h('div', { class: 'fcard' + (selected === f.id ? ' on' : ''), onclick: () => onPick(f.id) },
          h('span', { class: 'badge tag ' + f.cat }, f.verse ? SL.VERSES[f.verse].icon : SL.CATEGORIES[f.cat].slice(0, 5)),
          W.unitPreview(f.verse && f.champion ? f.champion.id : f.uniqueA.id, f.id, skin, 140, 96),
          h('div', { class: 'nm' }, f.name), f.verse ? h('div', { class: 'tr' }, '👑 ', f.champion.name) : null,
          h('div', { class: 'tr' }, SL.TRAITS[f.trait].name, ' · ', P.unlockCount(f.id), '/' + SL.skinIdxFor(f.id).length + ' skins')));
      }
    };
    render();
    return { el: h('div', { class: 'col grow', style: 'min-height:0' }, tabs, grid), render };
  }

  // ---------- new game ----------
  M.newGame = function (hotseat, verse) {
    const VW = verse && SL.VERSES[verse], VLIST = VW ? SL.verseFactions(verse) : null;
    const cfg = { mode: 'perfection', difficulty: 'normal', size: 'normal', mapType: 'continents', opponents: 3, faction: null, skin: 0, turnLimit: 30, winRule: 'domination', oppFactions: [], hotseat, humans: 2, wilds: true, invasions: 1, weather: true, diplomacy: true, fog: true };
    if (VW) { cfg.mapType = VW.mapType; cfg.invasions = 0; cfg.opponents = Math.min(3, VLIST.length - 1); }
    const step1 = () => {
      if (VW) { // one world's factions
        const fg = factionGrid(cfg.faction, fid => { cfg.faction = fid; cfg.skin = 0; step2(); }, { list: VLIST, skinOf: bestSkin });
        W.show(page(VW.icon + ' ' + VW.name + ' — ' + (hotseat ? 'Player 1, pick your faction' : 'pick your faction'), () => M.otherVerse(), h('div', { class: 'dim' }, VW.blurb), fg.el));
        return;
      }
      SL.Tribes.screen({ title: hotseat ? 'Player 1, pick your faction' : 'Pick your faction', back: M.main, onPick: fid => { cfg.faction = fid; cfg.skin = 0; step2(); } });
    };
    const step2 = () => {
      const f = SL.FACTIONS[cfg.faction];
      const skinsBox = h('div', { class: 'skins' });
      const renderSkins = () => {
        skinsBox.innerHTML = '';
        for (const i of SL.skinIdxFor(f.id)) {
          const sk = SL.getSkin(f.id, i), un = P.isUnlocked(f.id, i);
          skinsBox.append(h('div', { class: 'skin' + (cfg.skin === i ? ' on' : '') + (un ? '' : ' locked') + (SL.LEGENDARY_IDX.includes(i) ? ' legendary' : ''), title: un ? '' : P.skinRule(i, f.id), onclick: () => { if (un) { cfg.skin = i; renderSkins(); } else W.toast('🔒 ' + P.skinRule(i)); } },
            W.skinScene(f.id, i, 150, 110), un ? null : h('div', { class: 'lock' }, '🔒'), h('div', { class: 'nm r-' + sk.rarity }, sk.name), h('div', { class: 'tag r-' + sk.rarity }, sk.rarity)));
        }
      };
      renderSkins();
      W.show(page(f.name + ' — choose a skin', step1, factionSummary(f), skinsBox, h('div', { class: 'row', style: 'justify-content:flex-end' }, h('button', { class: 'btn primary', onclick: step3 }, 'Next →'))));
    };
    const step3 = () => {
      const opp = h('div', { class: 'col' });
      const renderOpp = () => {
        opp.innerHTML = '';
        const n = hotseat ? cfg.humans - 1 + cfg.opponents : cfg.opponents;
        cfg.oppFactions.length = n;
        const row = h('div', { class: 'row' });
        for (let i = 0; i < n; i++) {
          const fid = cfg.oppFactions[i] || 'random';
          const human = hotseat && i < cfg.humans - 1;
          row.append(h('button', { class: 'act', onclick: () => pickOpp(i) }, human ? '👤 P' + (i + 2) + ': ' : '🤖 ', fid === 'random' ? 'Random' : SL.FACTIONS[fid].name));
        }
        opp.append(row);
      };
      const pickOpp = i => {
        const fg = factionGrid(cfg.oppFactions[i] || 'random', fid => { cfg.oppFactions[i] = fid; W.closeModal(); renderOpp(); }, { random: true, list: VLIST && VLIST.filter(f => f.id !== cfg.faction) });
        if (VLIST) fg.el.prepend(h('div', { class: 'row' }, h('button', { class: 'act', onclick: () => { cfg.oppFactions[i] = 'random'; W.closeModal(); renderOpp(); } }, '🎲 Random')));
        W.modal(h('div', { class: 'mbox panel wide', style: 'height:80vh' }, h('h2', null, 'Choose faction'), fg.el));
      };
      const maxOpp = { tiny: 2, small: 3, normal: 5, large: 8, huge: 11, massive: 15 };
      const oppSel = h('div');
      const renderOppSel = () => { oppSel.innerHTML = ''; const mx = VLIST ? Math.min(maxOpp[cfg.size], VLIST.length - (hotseat ? cfg.humans : 1)) : maxOpp[cfg.size]; cfg.opponents = Math.min(cfg.opponents, mx); oppSel.append(W.seg([...Array(mx + 1).keys()].slice(hotseat ? 0 : 1).map(n => [n, String(n)]), cfg.opponents, v => { cfg.opponents = v; renderOpp(); })); renderOpp(); };
      const creativeRow = h('div', { class: 'row' });
      const renderCreative = () => { creativeRow.innerHTML = ''; if (cfg.mode !== 'creative') return; creativeRow.append(h('span', { class: 'dim' }, 'Turn limit'), W.seg([[0, 'None'], [20, '20'], [30, '30'], [50, '50'], [80, '80']], cfg.turnLimit, v => cfg.turnLimit = v), h('span', { class: 'dim' }, 'Victory'), W.seg([['domination', 'Conquest'], ['glory', '10k points']], cfg.winRule, v => cfg.winRule = v)); };
      const form = h('div', { class: 'form' },
        h('b', null, 'Game mode'), W.seg(Object.entries(SL.G.MODES).map(([k, m]) => [k, m.name]), cfg.mode, v => { cfg.mode = v; renderCreative(); modeDesc.textContent = SL.G.MODES[v].desc; }),
        h('span'), creativeRow,
        h('span'), null,
        h('b', null, 'Difficulty'), h('div', { class: 'col', style: 'gap:4px' }, W.seg(Object.entries(SL.G.DIFFICULTY).map(([k, d]) => [k, d.name]), cfg.difficulty, v => { cfg.difficulty = v; diffDesc.textContent = SL.G.DIFFICULTY[v].desc + ' No AI gets bonus stars.'; }), diffDesc),
        h('b', null, 'Map size'), W.seg(Object.entries(SL.MAP_SIZES).map(([k, n]) => [k, k[0].toUpperCase() + k.slice(1) + ' ' + n + '²']), cfg.size, v => { cfg.size = v; renderOppSel(); }),
        h('b', null, 'Map type'), W.seg(Object.entries(SL.MAP_TYPES).map(([k, m]) => [k, m.name]), cfg.mapType, v => cfg.mapType = v),
        hotseat ? h('b', null, 'Human players') : null, hotseat ? W.seg([[2, '2'], [3, '3'], [4, '4'], [5, '5'], [6, '6']], cfg.humans, v => { cfg.humans = v; renderOpp(); }) : null,
        h('b', null, hotseat ? 'AI opponents' : 'Opponents'), oppSel,
        h('b', null, 'Factions'), opp,
        h('b', null, 'World'), h('div', { class: 'col', style: 'gap:6px' },
          h('div', { class: 'row' }, h('span', { class: 'dim', style: 'width:150px' }, '☠ Monsters & camps'), W.seg([[true, 'On'], [false, 'Off']], cfg.wilds, v => cfg.wilds = v)),
          VW ? h('div', { class: 'row dim' }, h('span', { style: 'width:150px' }, '⚓ Invasions'), 'Off in the Other-Verse') : h('div', { class: 'row', title: 'Late in the game a fleet of raiders lands at one edge of the map and plunders everything it can: Vikings, Pirates, the Sea Peoples or the Mongols.' }, h('span', { class: 'dim', style: 'width:150px' }, '⚓ Invasions'), W.seg([[0, 'Off'], [1, '1'], [2, '2'], [3, '3']], cfg.invasions, v => cfg.invasions = v)),
          h('div', { class: 'row' }, h('span', { class: 'dim', style: 'width:150px' }, '❄ Seasons & storms'), W.seg([[true, 'On'], [false, 'Off']], cfg.weather, v => cfg.weather = v)),
          h('div', { class: 'row' }, h('span', { class: 'dim', style: 'width:150px' }, '🤝 Diplomacy'), W.seg([[true, 'On'], [false, 'Off (all at war)']], cfg.diplomacy, v => cfg.diplomacy = v)),
          h('div', { class: 'row' }, h('span', { class: 'dim', style: 'width:150px' }, '🌫 Live fog of war'), W.seg([[true, 'On'], [false, 'Off (explored = seen)']], cfg.fog, v => cfg.fog = v))),
      );
      const modeDesc = h('div', { class: 'dim', style: 'text-align:center' }, SL.G.MODES[cfg.mode].desc);
      var diffDesc = h('div', { class: 'dim', style: 'font-size:12px' }, SL.G.DIFFICULTY[cfg.difficulty].desc + ' No AI gets bonus stars.');
      renderOppSel(); renderCreative();
      W.show(page('Game settings', step2, h('div', { class: 'scroll grow' }, form), modeDesc,
        h('div', { class: 'row', style: 'justify-content:flex-end' }, h('button', { class: 'btn gold', style: 'font-size:18px;padding:12px 30px', onclick: start }, 'Start Game ▶'))));
      if (hotseat) setTimeout(() => W.toast('Click a 👤 slot to pick each human player\'s faction'), 300);
    };
    const start = () => {
      const used = new Set([cfg.faction]);
      const pool = U.shuffle(Math.random, (VLIST || SL.FACTION_LIST).map(f => f.id));
      const players = [{ faction: cfg.faction, skin: cfg.skin, human: true, name: hotseat ? 'Player 1' : null }];
      const nOpp = hotseat ? cfg.humans - 1 + cfg.opponents : cfg.opponents;
      if (nOpp < 1) { W.toast('Add at least one opponent'); return; }
      for (let i = 0; i < nOpp; i++) {
        const fid = cfg.oppFactions[i];
        let f = fid && fid !== 'random' && !used.has(fid) ? fid : pool.find(x => !used.has(x));
        used.add(f);
        const human = hotseat && i < cfg.humans - 1;
        if (!f) break;
        players.push({ faction: f, skin: human ? bestSkin(f) : VLIST ? (Math.random() < 0.3 ? 1 : 0) : Math.floor(Math.random() * 3), human, name: human ? 'Player ' + (i + 2) : null });
      }
      for (const p of players) if (!p.name) delete p.name; else p.name = p.name + ' (' + SL.FACTIONS[p.faction].name + ')';
      const g = SL.G.newGame({ mode: cfg.mode, size: SL.MAP_SIZES[cfg.size], mapType: cfg.mapType, difficulty: cfg.difficulty, players,
        turnLimit: cfg.mode === 'creative' ? cfg.turnLimit : undefined, winRule: cfg.mode === 'creative' ? cfg.winRule : null,
        wilds: cfg.wilds, weather: cfg.weather, diplomacy: cfg.diplomacy, fog: cfg.fog, invasions: VW ? 0 : cfg.invasions, verse: verse || null });
      SL.GameUI.start(g);
    };
    step1();
  };
  const bestSkin = fid => { const a = (P.unlocked[fid] || []).filter(i => SL.skinIdxFor(fid).includes(i)); return a.length ? Math.max(...a) : 0; };

  // ---------- Other-Verse: themed worlds with their own factions ----------
  M.otherVerse = function () {
    const grid = h('div', { class: 'vgrid scroll grow' });
    for (const vid of SL.VERSE_ORDER) {
      const V = SL.VERSES[vid], list = SL.verseFactions(vid), won = list.filter(f => P.isUnlocked(f.id, 1)).length;
      const row = h('div', { class: 'vrow' });
      for (const f of list) row.append(h('div', { class: 'vfig', title: f.name + ' — ' + f.champion.name + ' (open)', onclick: () => M.faction(f.id, M.otherVerse) }, W.unitPreview(f.champion.id, f.id, bestSkin(f.id), 76, 64), h('div', { class: 'tr' }, f.name.replace(/^The /, ''))));
      grid.append(h('div', { class: 'vcard panel' },
        h('div', { class: 'vhead' }, h('span', { class: 'vicon' }, V.icon), h('div', { class: 'col grow' }, h('h3', null, V.name), h('div', { class: 'dim' }, V.blurb)),
          h('div', { class: 'col', style: 'gap:6px' }, h('button', { class: 'btn primary', onclick: () => M.newGame(false, vid) }, '▶ Play'), h('button', { class: 'btn small', onclick: () => M.newGame(true, vid) }, '👥 Hotseat'))),
        row, h('div', { class: 'dim', style: 'font-size:12px' }, list.length + ' factions · ', won, '/', list.length, ' Variants earned · Invasions off · map: ' + SL.MAP_TYPES[V.mapType].name)));
    }
    W.show(page('🌌 Other-Verse', M.main, h('div', { class: 'dim' }, 'Worlds from favourite stories, each with its own factions, Leaders, heroes and maps. Win with a faction to earn its Variant — a reskin into a rival power of the same story — and win again for its Legendary.'), grid));
  };

  function factionSummary(f) {
    return h('div', { class: 'row', style: 'align-items:flex-start' },
      h('div', { class: 'col grow' },
        h('div', null, h('span', { class: 'tag ' + f.cat }, SL.CATEGORIES[f.cat]), ' ', h('i', { class: 'dim' }, f.lore)),
        h('div', null, h('b', null, 'Trait — ' + SL.TRAITS[f.trait].name + ': '), SL.TRAITS[f.trait].desc),
        (pz => pz ? h('div', null, h('b', null, 'Personality — ' + pz.icon + ' ' + pz.name + ': '), pz.desc, h('span', { class: 'dim' }, ' (how its AI plays and how its leader treats you)')) : null)(SL.PERSONAS[SL.personaOf(f.id)]),
        f.verse ? h('div', null, h('b', null, '👑 Leader — ' + f.champion.name + ': '), (SL.CH_ROWS[f.id] || [])[5] || '') : null,
        f.verse ? h('div', null, h('b', null, '✦ Variant — ' + f.variant.n + ' (led by ' + f.variant.leader + '): '), f.variant.lore, h('span', { class: 'dim' }, ' Win with ' + f.name + ' to earn it.')) : null,
        h('div', null, h('b', null, 'Starts with: '), SL.techName(f.id, f.tech), ' · ', h('b', null, 'Unique: '), f.uniqueA.name, ' (replaces ', SL.UNITS[f.uniqueA.replaces].name, '), ', f.uniqueB.name, ' (', SL.TECHS[f.uniqueB.tech].name, '), super unit ', f.superUnit.name)));
  }

  // ---------- codex ----------
  M.codex = function (back) {
    const o = { title: 'The sixty factions', back: back || M.main, codex: true, action: 'OPEN', onPick: fid => M.faction(fid, () => M.codex(back)) };
    SL.Tribes.screen(o);
  };
  M.faction = function (fid, back) {
    const f = SL.FACTIONS[fid];
    let skin = bestSkin(fid);
    const left = h('div', { class: 'left' });
    const right = h('div', { class: 'col scroll', style: 'min-height:0' });
    const render = () => {
      left.innerHTML = ''; right.innerHTML = '';
      left.append(W.skinScene(fid, skin, 300, 220), h('h2', null, f.name), factionSummary(f));
      const vu = u => (f.verse && skin === 1 && SL.VARIANT_MAP[fid] && SL.UNITS[SL.VARIANT_MAP[fid][u.id]]) || u; // the Variant's own troop when its skin is picked
      const ucard = (u0, note) => { const u = vu(u0); return h('div', { class: 'ucard' }, W.unitPreview(u.id, fid, skin, 84, 84),
        h('div', { class: 'col', style: 'gap:2px' }, h('b', null, u.name, ' ', h('span', { class: 'dim', style: 'font-weight:400;font-size:12px' }, note)), W.unitStatLine(u), h('div', null, W.abChips(u.ab)),
          f.verse && u.desc ? h('div', { class: 'dim', style: 'font-size:12px' }, u.desc) : null)); };
      right.append(...[h('h3', null, 'Unique units'),
        ucard(f.uniqueA, 'replaces ' + SL.UNITS[f.uniqueA.replaces].name),
        ucard(f.uniqueB, 'needs ' + SL.techName(f.id, f.uniqueB.tech)),
        ...(f.heroLine ? [h('h3', null, 'Champions'), h('div', { class: 'dim', style: 'font-size:12px' }, 'The level 5 Super Unit reward calls them in this order. Each named champion answers only once and is gone for good if it falls; after all three, the generic champion answers every time.'),
          ...f.heroLine.map((id, i) => ucard(SL.UNITS[id], i < 3 ? 'champion ' + (i + 1) + ' of 3' : 'generic champion'))] : [ucard(f.superUnit, 'super unit · city level 5 reward')]),
        f.champion ? ucard(f.champion, 'leader · oath: ' + SL.oathOf(fid).text) : null,
        SL.AI && SL.AI.DOCTRINE[SL.personaOf(fid)] ? h('div', { class: 'quirks' }, h('div', null, h('b', null, '⚔ War doctrine: ' + SL.AI.DOCTRINE[SL.personaOf(fid)].name), ' — ' + SL.AI.DOCTRINE[SL.personaOf(fid)].desc)) : null,
        SL.QUIRKS[fid] ? h('div', { class: 'quirks' }, h('h3', null, 'Quirks'),
          h('div', null, h('b', null, SL.QUIRKS[fid][0]), ' — ' + SL.quirkWho(fid, SL.QUIRKS[fid][1]) + ': ' + SL.quirkText(SL.QUIRKS[fid][2])),
          h('div', null, h('b', null, SL.QUIRKS[fid][3]), ' — the Leader: ' + SL.quirkText(SL.QUIRKS[fid][4]))) : null,
        h('h3', null, 'Full roster'),
        h('div', { class: 'row' }, SL.rosterFor(fid).map(t => h('div', { class: 'col', style: 'align-items:center;gap:0;width:76px', title: SL.UNITS[t].name }, W.unitPreview(t, fid, skin, 70, 64), h('span', { style: 'font-size:11px;text-align:center' }, SL.skinUnitName(t, fid, skin))))),
        h('h3', null, 'Skin packs')].filter(Boolean));
      const sk = h('div', { class: 'skins' });
      for (const i of SL.skinIdxFor(fid)) {
        const s = SL.getSkin(fid, i), un = P.isUnlocked(fid, i);
        sk.append(h('div', { class: 'skin' + (skin === i ? ' on' : '') + (un ? '' : ' locked') + (SL.LEGENDARY_IDX.includes(i) ? ' legendary' : ''), title: un ? '' : P.skinRule(i, fid), onclick: () => { skin = i; render(); } },
          W.skinScene(fid, i, 150, 110), un ? null : h('div', { class: 'lock' }, '🔒'), h('div', { class: 'nm r-' + s.rarity }, s.name), h('div', { class: 'tag r-' + s.rarity }, s.rarity + (un ? '' : ' · locked'))));
      }
      const wd = SL.WONDERS[fid];
      const kit = SL.LEGENDARY_IDX.includes(skin) && SL.skinKit ? SL.skinKit(fid, skin) : null, stree = kit ? SL.skinTree(fid, skin) : null;
      const kitBox = kit ? h('div', { class: 'skinkit' }, h('b', null, '✦ Legendary army: '), 'this skin swaps in three units of its own and renames its ' + SL.BRANCHES[stree.fav].name + ' research (15% cheaper).',
        h('div', { class: 'row' }, Object.values(kit).map(u => h('div', { class: 'col', style: 'align-items:center;gap:0;width:96px', title: SL.UNITS[u].name + ' (replaces the ' + SL.UNITS[SL.UNITS[u].baseType].name + ')' }, W.unitPreview(u, fid, skin, 80, 72), h('span', { style: 'font-size:11px;text-align:center' }, SL.UNITS[u].name), h('span', { class: 'dim', style: 'font-size:10px' }, 'for ' + SL.UNITS[SL.UNITS[u].baseType].name))))) : null;
      right.append(...[sk, h('div', { class: 'skinblurb' }, h('b', null, SL.getSkin(fid, skin).name + ': '), SL.skinBlurb(fid, skin)), kitBox].filter(Boolean), h('div', { class: 'dim', style: 'font-size:12px' }, 'Skins 1–4: win matches with ' + f.name + '. Skins 6–8: earn achievements while playing ' + f.name + '. Legendary: ' + P.legendaryRule + ' Legendary homage: ' + P.legendary2Rule + ' Previewing locked skins is always free.'),
        h('h3', null, 'Wonder'), h('div', { class: 'row' }, W.canvas(90, 90, (ctx, w2, h2) => { SL.Art.drawWonder(ctx, w2 / 2, h2 * 0.85, 1.7, wd.shape, f.primary, f.secondary, performance.now() / 1000); }, true), h('div', { class: 'col', style: 'gap:2px' }, h('b', { class: 'gold' }, '✦ ' + wd.name), h('span', null, SL.WONDER_BONUS[wd.bonus].name + ': ' + SL.WONDER_BONUS[wd.bonus].desc), h('span', { class: 'dim', style: 'font-size:12px' }, 'Build once in a level ' + SL.WONDER_LEVEL + '+ city for ★' + SL.WONDER_COST + '. Worth +' + SL.WONDER_SCORE + ' score. Whoever holds the city enjoys the bonus.'))));
    };
    render();
    W.show(page(f.name, back || (() => f.verse ? M.otherVerse() : M.codex()), h('div', { class: 'detail' }, left, right)));
  };

  // ---------- collection ----------
  M.collection = function () {
    const total = SL.FACTION_LIST.length * SL.SKIN_COUNT;
    const have = SL.FACTION_LIST.reduce((a, f) => a + P.unlockCount(f.id), 0);
    const grid = h('div', { class: 'fgrid scroll grow' });
    for (const f of SL.FACTION_LIST) {
      const n = P.unlockCount(f.id), leg = SL.LEGENDARY_IDX.filter(i => P.isUnlocked(f.id, i)).length;
      grid.append(h('div', { class: 'fcard', onclick: () => M.faction(f.id, M.collection) },
        leg ? h('span', { class: 'badge r-Legendary' }, '✦'.repeat(leg)) : null,
        W.unitPreview(f.uniqueA.id, f.id, bestSkin(f.id), 140, 96),
        h('div', { class: 'nm' }, f.name), h('div', { class: 'bar' }, h('i', { style: `width:${n / SL.SKIN_COUNT * 100}%` })), h('div', { class: 'tr' }, n, '/' + SL.SKIN_COUNT + ' · ', h('span', { class: 'r-Legendary' }, f.legendary.name))));
    }
    W.show(page('Skin Collection — ' + have + ' / ' + total, M.main, h('div', { class: 'dim' }, 'Every faction has 10 looks: the default, 7 themed skins and 2 Legendary skins with extra detail, glowing auras and particle effects. Win matches to earn skins for the faction you played; earn achievements to unlock the second set. Hard and Crazy wins also drop a bonus pack for a random faction. The Daily Spin on the main menu also gives one free skin from any faction every day.'), grid));
  };

  // ---------- records ----------
  M.records = function () {
    const rows = Object.entries(P.wins).sort((a, b) => b[1] - a[1]).slice(0, 10);
    const best = Object.entries(P.best);
    W.show(page('Hall of Records', M.main, h('div', { class: 'scroll grow col' },
      h('div', { class: 'row' }, h('span', { class: 'chip' }, 'Games played: ', P.games), h('span', { class: 'chip' }, 'Victories: ', P.totalWins), h('span', { class: 'chip' }, 'Win rate: ', P.games ? Math.round(P.totalWins / P.games * 100) : 0, '%')),
      h('h3', null, 'Most victorious factions'),
      rows.length ? h('table', { class: 'scoretable' }, rows.map(([fid, n]) => h('tr', null, h('td', null, SL.FACTIONS[fid].name), h('td', null, n, ' wins'), h('td', null, P.plays[fid] || 0, ' played')))) : h('div', { class: 'dim' }, 'No victories yet — go conquer!'),
      h('h3', null, 'Best scores'),
      best.length ? h('table', { class: 'scoretable' }, best.map(([k, v]) => { const [m, d] = k.split(':'); return h('tr', null, h('td', null, (SL.G.MODES[m] || { name: m }).name), h('td', null, (SL.G.DIFFICULTY[d] || { name: d }).name), h('td', { class: 'gold' }, v)); })) : h('div', { class: 'dim' }, 'No scores yet.'),
      h('h3', null, 'Recent matches'),
      h('table', { class: 'scoretable' }, P.history.slice(0, 12).map(r => h('tr', null, h('td', null, new Date(r.date).toLocaleDateString()), h('td', null, SL.FACTIONS[r.fid] ? SL.FACTIONS[r.fid].name : r.fid), h('td', null, (SL.G.MODES[r.mode] || { name: r.mode }).name), h('td', { class: r.won ? 'good' : 'bad' }, r.won ? 'Victory' : 'Defeat'), h('td', null, r.score)))))));
  };

  // ---------- save slots ----------
  // mode 'save' (with the game to save) or 'load'; each slot shows who, when and how far
  M.slotsBody = function (mode, g, done) {
    const S = SL.saves, box = h('div', { class: 'col', style: 'gap:8px' });
    const nameIn = mode === 'save' ? h('input', { class: 'slotname', maxlength: 40, value: S.info(g).name, placeholder: 'Name this save' }) : null;
    const card = (slot, m, auto) => {
      const f = m && SL.FACTIONS[m.faction], ch = f ? (f.champion || f.uniqueA).id : null;
      const when = m && m.date ? new Date(m.date).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) : '';
      const acts = h('div', { class: 'row', style: 'gap:6px' });
      if (mode === 'save' && !auto) acts.append(h('button', { class: 'btn ' + (m ? '' : 'primary') + ' small', onclick: () => {
        const go = () => { if (S.put(slot, g, nameIn.value.trim() || null)) { W.toast('💾 Saved to slot ' + slot); done && done(); } else W.toast('Not enough storage: delete a slot or some replays first', { nolog: true }); };
        if (m) W.confirm('Overwrite “' + m.name + '”?', go); else go();
      } }, m ? 'Overwrite' : 'Save here'));
      if (mode === 'load' && m) acts.append(h('button', { class: 'btn primary small', onclick: () => { const d = auto ? SL.store.get('sl_autosave', null) : S.load(slot); if (d) SL.GameUI.load(d); else W.toast('Save is missing'); } }, 'Load'));
      if (m && !auto) acts.append(h('button', { class: 'btn danger small', title: 'Delete', onclick: () => W.confirm('Delete “' + m.name + '”?', () => { S.del(slot); refresh(); }) }, '✕'));
      if (!m) return h('div', { class: 'ucard slot empty' }, h('div', { class: 'slotnum' }, slot), h('div', { class: 'col grow dim' }, 'Empty slot'), acts);
      return h('div', { class: 'ucard slot' + (auto ? ' auto' : '') }, ch ? W.unitPreview(ch, m.faction, m.skin || 0, 64, 64, { bg: false }) : h('div', { class: 'slotnum' }, slot),
        h('div', { class: 'col grow', style: 'gap:2px' },
          h('b', null, (auto ? '⟲ ' : slot + ' · ') + m.name),
          h('span', { class: 'dim' }, (f ? f.name : '?') + ' · turn ' + m.turn + (m.maxTurns ? '/' + m.maxTurns : '') + ' · ' + ((SL.G.MODES[m.mode] || {}).name || m.mode)),
          h('span', { class: 'dim', style: 'font-size:12px' }, [m.score ? '★ ' + m.score.toLocaleString() : null, m.cities != null ? m.cities + (m.cities === 1 ? ' city' : ' cities') : null, m.rivals != null ? m.rivals + ' rival' + (m.rivals === 1 ? '' : 's') + ' left' : null, when].filter(Boolean).join(' · '))),
        acts);
    };
    const refresh = () => {
      box.innerHTML = '';
      if (nameIn) box.append(h('label', { class: 'row', style: 'gap:8px;align-items:center' }, h('b', null, 'Name'), nameIn));
      const meta = S.meta();
      if (mode === 'load') { const a = S.autoInfo(); if (a) box.append(card(0, a, true)); }
      for (let k = 1; k <= S.SLOTS; k++) box.append(card(k, meta[k] || null));
    };
    refresh();
    return box;
  };
  M.loadGame = function (back) {
    W.show(page('Load Game', back || M.main, h('div', { class: 'col scroll grow' }, M.slotsBody('load'))));
  };

  // ---------- settings ----------
  M.settingsBody = function () {
    const S = SL.settings, save = () => { SL.saveSettings(); SL.music.refresh(); if (SL.main.view) { SL.main.view.grid = S.grid; SL.main.view.fxOn = S.fx; SL.main.view.realArmy = S.realArmy; } };
    const tog = k => W.seg([[true, 'On'], [false, 'Off']], S[k], v => { S[k] = v; save(); });
    return h('div', { class: 'form' },
      h('b', null, 'Sound effects'), tog('sound'),
      h('b', null, 'Music'), tog('music'),
      h('b', null, 'Volume'), W.seg([[0.2, '20%'], [0.4, '40%'], [0.6, '60%'], [0.8, '80%'], [1, '100%']], S.volume, v => { S.volume = v; save(); }),
      h('b', null, 'Animation speed'), W.seg([[0.6, 'Slow'], [1, 'Normal'], [1.8, 'Fast'], [3, 'Turbo']], S.animSpeed, v => { S.animSpeed = v; save(); }),
      h('b', null, 'Skip AI animations'), tog('fastAI'),
      h('b', null, 'Confirm end turn'), tog('confirmEnd'),
      SL.Mobile && SL.Mobile.phone() ? null : h('b', null, 'Two-finger swipe / scroll wheel'),
      SL.Mobile && SL.Mobile.phone() ? null : h('div', { class: 'col', style: 'gap:4px' }, W.seg([['auto', 'Auto'], ['pan', 'Moves the map'], ['zoom', 'Zooms']], S.scroll || 'auto', v => { S.scroll = v; save(); }), h('span', { class: 'dim', style: 'font-size:12px' }, 'Auto: a two-finger swipe on a touchpad moves the map and a mouse wheel zooms. Pinching, or Ctrl + scroll, always zooms.')),
      SL.Mobile && SL.Mobile.canFullscreen && !SL.Mobile.phone() ? h('b', null, 'Full screen') : null,
      SL.Mobile && SL.Mobile.canFullscreen && !SL.Mobile.phone() ? h('div', { class: 'col', style: 'gap:4px' }, h('button', { class: 'btn small', style: 'align-self:flex-start', onclick: () => SL.Mobile.toggleFullscreen() }, '⛶ Full screen on / off'), h('span', { class: 'dim', style: 'font-size:12px' }, 'Or press F in a match' + (SL.Mobile.chromeos ? ', or the full-screen key on the top row of your Chromebook keyboard.' : '.'))) : null,
      SL.Mobile && SL.Mobile.phone() ? null : h('b', null, 'Performance mode'),
      SL.Mobile && SL.Mobile.phone() ? null : h('div', { class: 'col', style: 'gap:4px' }, W.seg([['auto', 'Auto'], ['on', 'On'], ['off', 'Off']], S.perf || 'auto', v => { S.perf = v; save(); document.body.classList.toggle('lite', SL.Mobile.lite()); }),
        h('span', { class: 'dim', style: 'font-size:12px' }, 'For Chromebooks and other small laptops: the map redraws 30 times a second while nothing moves, and mist and weather are lighter, so the game stays smooth and the laptop cool. Auto turns it on by itself on a Chromebook or a smaller computer (4 GB of memory or four processor cores or less)' + (SL.Mobile.lowEnd ? ' (it is on now).' : ' (it is off now).'))),
      h('b', null, 'Tile grid'), tog('grid'),
      h('b', null, 'Realistic Army'), h('div', { class: 'col', style: 'gap:4px' }, W.seg([[false, 'Off'], [true, 'On']], !!S.realArmy, v => { S.realArmy = v; save(); }), h('span', { class: 'dim', style: 'font-size:12px' }, 'Units march as companies of small soldiers, sized to their real troop count (120 warriors, 50 riders, 3 catapults…). Zoom in to see them. Toggle in a match with R.')),
      h('b', null, 'Skin particle effects'), tog('fx'),
      h('b', null, 'Glow on ready units & cities'), W.seg([[true, 'On'], [false, 'Off']], S.idleGlow !== false, v => { S.idleGlow = v; save(); }),
      h('b', null, '3D pop-out pieces'), W.seg([[true, 'On'], [false, 'Off (flat)']], S.pop !== false, v => { S.pop = v; save(); SL.Art.popEnabled = v; }),
      h('b', null, 'Colour-blind palette'), h('div', { class: 'col', style: 'gap:4px' }, W.seg([['off', 'Off'], ['rg', 'Red–green safe'], ['by', 'Blue–yellow safe'], ['mono', 'Symbols only']], S.cb, v => { S.cb = v; save(); SL.applyA11y(); }), h('span', { class: 'dim', style: 'font-size:12px' }, 'Recolours every player with a distinct safe palette and adds a symbol (● ▲ ■ ◆ …) to cities, units and names.')),
      h('b', null, 'Text size'), W.seg([[0.9, 'Small'], [1, 'Normal'], [1.15, 'Large'], [1.3, 'Larger'], [1.5, 'Huge']], S.textScale, v => { S.textScale = v; save(); SL.applyA11y(); }),
      h('b', null, 'Reduce motion'), W.seg([[false, 'Off'], [true, 'On']], S.reduceMotion, v => { S.reduceMotion = v; save(); SL.applyA11y(); }),
      h('b', null, 'Progress'), h('div', null, h('button', { class: 'btn danger small', onclick: () => W.confirm('Reset all unlocked skins and records?', () => { P.reset(); W.toast('Progress reset'); }) }, 'Reset progress')));
  };
  M.settings = function (back) { W.show(page('Settings', back || M.main, h('div', { class: 'scroll grow' }, M.settingsBody()))); };

  // ---------- help ----------
  M.helpBody = function () {
    const sec = (t, ...p) => h('div', null, h('h3', null, t), ...p.map(x => h('p', { class: 'dim', style: 'margin:4px 0' }, x)));
    return h('div', { class: 'col' },
      SL.Wiki ? h('div', { class: 'row', style: 'justify-content:space-between;padding:8px 12px;border-radius:12px;background:rgba(255,210,63,.1)' }, h('span', null, 'Want every number and every faction in detail?'), h('button', { class: 'btn gold small', onclick: () => SL.Wiki.open() }, '📖 Open the Game Wiki')) : null,
      sec('The goal', 'Lead your faction from a single capital to rule the Shardlands. In Score Rush you have 30 turns to earn the highest score; in Conquest you must eliminate every rival; in Renown the first to 10,000 points wins; Custom lets you set the rules.'),
      sec('Stars', 'Stars (★) are your currency. Every city produces stars each turn equal to its level (+1 for your capital, plus Workshops, Markets and more). Spend them on technologies, units, buildings and harvesting. Trade routes add more: every city linked to your capital by road, or port to port by sea once you know Sailing, earns extra stars, and each open-borders treaty adds border trade.'),
      sec('Cities', 'Harvest resources and build on tiles inside your borders to grow population. When the population bar fills, the city levels up and you choose a reward — Workshops, Walls, Border Growth, Parks, Academies, Citadels or your faction\'s own Super Unit. At level 3 a city also picks a specialisation for good: Market Town, Fortress, Temple City or Harbour, each with its own building in the town. Cities also buy upgrades like Barracks, Bastions, Shipyards and Sanctums, and production buildings: a unit a technology unlocks can only be trained in a city with its building (a Forge for swordsmen, a Siege Workshop for catapults...). Each faction also has its own hall for its faction unit. Once your leader\'s oath is fulfilled, any city of level 2+ can call your faction\'s leader into the field: a named hero who fights at the head of your army. Guard them, because if they fall your people mourn before they can return. Roads can be built inside your borders and up to 1 tile beyond; with Wallcraft you can raise Walls along your borders. Zoom all the way into a city to open its hub.'),
      sec('Expansion', 'Move a unit onto a village and capture it at the start of your next turn to found a new city. Enemy cities are captured the same way. Examine ruins for treasure, scrolls and recruits.'),
      sec('Units & combat', 'Tap a unit to see where it can move (white dots) and whom it can attack (red rings). Damage depends on attack versus defence, scaled by remaining health. Forests, mountains, water and city walls boost defence once you know the right technology. Melee attackers advance into the tile they clear.'),
      sec('Promotions', 'Units earn experience from kills. At 3, 6 and 10 experience they can be promoted with a choice of Veteran, Brutal, Bulwark, Swift, Keen or Field Medic. The Tactics tech lets you drill units for experience.'),
      sec('The sea', 'Build a Port on a shallow water tile. Land units that step onto it embark as Skiffs. Upgrade boats at ports into Corsairs, Ironclads or Mortar Barges. Deep ocean needs Sailing. Some factions can wade, swim or fly over water.'),
      sec('Factions', 'Sixty factions in four families — 30 Tribes, 10 Mythological, 10 Evil, 10 Fantasy. Each has a trait that changes the rules, a starting tech, a home biome, a unique unit that replaces a standard one, a signature unit, and its own super unit.'),
      sec('Diplomacy', 'Meeting a faction starts a 3-turn truce, which settles into peace unless someone breaks it. Open 🤝' + (SL.Mobile && SL.Mobile.touch ? '' : ' (or press D)') + ' and pick a faction to meet its leader face to face: propose peace or an alliance, trade knowledge, swap maps, open your borders, pay them to join your war, send gifts, demand tribute or declare war. If they turn you down they may name their price. Every leader keeps a relationship meter toward you, built from everything they remember (cities taken, treaties broken, trespass, gifts, wars fought together) and their personality: tap Why? to see the reasons. Cold leaders refuse alliances and open borders; hostile and furious ones talk only of peace and tribute. Marching into another faction\'s land without an open-borders treaty may be taken as an act of war: move dots turn orange there. The Relations map tab shows who stands with whom. Breaking a treaty makes you treacherous: nobody signs with you for 10 turns, and your victim\'s allies join the war.'),
      sec('Wonders', 'Every faction has one unique wonder. Build it once, in any level 3+ city, for 18 stars: it adds 400 score and a small lasting bonus. Whoever holds the city keeps the bonus, so wonders are worth capturing.'),
      sec('The Wilds', 'Marauder camps guard ruins and send raiders every few turns, and the marauders wear a different look each game. Sea monsters (serpents, krakens, leviathans, giant crabs, sirens, ghost ships and jellyfish) prowl the deep and keep rising from it. Monsters attack anything nearby and pay a bounty when slain. Move a unit onto a camp to raze it for 6 stars.'),
      sec('Seasons & weather', 'Seasons change every 4 turns. In winter, snow covers cold lands, forests and mountains: units entering snowy tiles stop (cold-climate factions are used to it, and roads stay clear). Storms roam the sea, mostly in autumn and winter: boats entering a storm stop, and boats inside move 1 less.'),
      sec('Fog of war', 'You see only what your units and cities can see right now. Explored land outside your sight is dimmed, and faded markers show where enemies were last spotted (with how many turns ago).'),
      sec('Skins & rewards', 'Every faction has 10 looks: default, 7 themed skins and 2 Legendary skins (the second a homage to a famous story). A skin rebuilds your cities in its own style, re-dresses and renames your troops and changes your shots. Win matches to unlock the first set; earn achievements to unlock the second. Skins never change balance.'),
      SL.Mobile && SL.Mobile.touch
        ? sec('Controls', 'Drag with one finger to pan and pinch to zoom. Tap a unit, town or tile; tap the same spot again to cycle between unit, town and terrain. Press and hold any button or chip to read what it does. The tools down the sides of the screen open the menu, statistics, the 📜 log, diplomacy, research, the wiki and Realistic Army. Save Game offers six named slots, and the game autosaves at the end of each of your turns. On a phone, add the game to your home screen (Share → Add to Home Screen on iPhone, ⋮ → Add to Home screen on Android) to play full-screen.')
        : sec('Controls', 'Mouse: drag to pan, scroll to zoom. Touchpad (Chromebooks and laptops): swipe with two fingers to move the map, pinch to zoom, tap to select. Right-click or tap with two fingers to let go of a selected unit. Click a tile repeatedly to cycle between unit, city and terrain. Keyboard: arrow keys move the map, Space/Enter end turn, N next unit, T tech tree, D diplomacy, L message log, W wiki, R Realistic Army, F full screen, Esc menu, +/- zoom. The 📜 log keeps every event you know about. Save Game offers six named slots, and the game autosaves at the end of each of your turns.'));
  };
  M.help = function (back) { W.show(page('How to Play', back || M.main, h('div', { class: 'scroll grow' }, M.helpBody()))); };
})(globalThis.SL = globalThis.SL || {});
