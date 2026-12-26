/* The Shardlands wiki: a searchable guide to every rule, unit, tech and faction.
   Every table is built from the game's own data, so the numbers always match play.
   It opens over the game (SL.Wiki.open) or as a page of its own (wiki.html). */
(function (SL) {
  'use strict';
  const W = SL.W, G = SL.G;
  // like W.h, but children may be nested lists to any depth
  const h = (tag, attrs, ...kids) => W.h(tag, attrs, kids.flat(Infinity));
  const Wk = SL.Wiki = {};
  const PAGES = [], PAGE = {};
  let root = null, body = null, side = null, search = null, standalone = false, cur = null, indexing = false, index = null;
  const hist = [];

  // ================= small builders =================
  const slug = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const num = v => String(Math.round(v * 100) / 100);
  const link = (text, id, arg, anchor) => h('a', { class: 'wk-l', href: '#', onclick: e => { e.preventDefault(); go(id, arg, anchor); } }, text);
  const H2 = (t, id) => h('h2', { id: 'wk-' + (id || slug(t)) }, t);
  const H3 = (t, id) => h('h3', { id: 'wk-' + (id || slug(t)) }, t);
  const P = (...k) => h('p', null, ...k);
  const UL = items => h('ul', null, items.map(i => h('li', null, i)));
  const OL = items => h('ol', null, items.map(i => h('li', null, i)));
  const note = (...k) => h('div', { class: 'wk-note' }, ...k);
  const chip = (t, cls, title) => h('span', { class: 'wk-chip' + (cls ? ' ' + cls : ''), title }, t);
  const B = t => h('b', null, t);
  const star = n => n + '★';
  const art = (...k) => h('div', { class: 'wk-art' }, ...k);
  const lead = (...k) => h('p', { class: 'wk-lead' }, ...k);
  const cards = (...k) => h('div', { class: 'wk-cards' }, ...k);
  const card = (title, text, id) => h('button', { class: 'wk-card', onclick: () => go(id) }, h('b', null, title), h('span', null, text));
  const prof = () => SL.profile || null;
  const fname = fid => SL.FACTIONS[fid] ? SL.FACTIONS[fid].name : fid;
  const flink = fid => link(fname(fid), 'faction', fid);
  const page = (id, group, icon, title, render, opt) => { const p = Object.assign({ id, group, icon, title, render }, opt || {}); PAGES.push(p); PAGE[id] = p; };

  // a cell can be plain content or { v: sort value, c: content }
  function table(head, rows, opt) {
    opt = opt || {};
    const isBox = c => c && typeof c === 'object' && !c.nodeType && !Array.isArray(c) && 'v' in c;
    const val = c => isBox(c) ? c.v : (c && c.nodeType ? c.textContent : c);
    const cell = c => isBox(c) ? (c.c !== undefined ? c.c : c.v) : c;
    const tb = h('tbody');
    const data = rows.slice();
    let sortK = -1, dir = 1;
    const fill = () => {
      tb.innerHTML = '';
      for (const r of data) tb.append(h('tr', { id: r._id ? 'wk-' + r._id : null, class: r._cls || null }, r.map(c => h('td', null, cell(c)))));
    };
    const ths = head.map((t, k) => h('th', opt.sort ? {
      class: 'sortable', title: 'Sort', onclick: () => {
        dir = sortK === k ? -dir : 1; sortK = k;
        data.sort((x, y) => { const A = val(x[k]), Bv = val(y[k]); return (typeof A === 'number' && typeof Bv === 'number' ? A - Bv : String(A == null ? '' : A).localeCompare(String(Bv == null ? '' : Bv))) * dir; });
        fill();
      },
    } : null, t));
    fill();
    return h('div', { class: 'wk-tw' }, h('table', { class: 'wk-t' + (opt.cls ? ' ' + opt.cls : '') }, h('thead', null, h('tr', null, ths)), tb));
  }

  // pictures are drawn only once they scroll into view
  let io = null;
  function lazy(w, hh, make, cls) {
    const box = h('div', { class: 'wk-pic' + (cls ? ' ' + cls : ''), style: 'width:' + w + 'px;height:' + hh + 'px' });
    if (indexing || !SL.Art || typeof document === 'undefined') return box;
    box._make = make;
    if (typeof IntersectionObserver === 'undefined') { setTimeout(() => paint(box)); return box; }
    if (!io) io = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { io.unobserve(e.target); paint(e.target); } }, { rootMargin: '150px' });
    io.observe(box);
    return box;
  }
  function paint(box) { const m = box._make; box._make = null; if (!m || !box.isConnected) return; try { box.append(m()); } catch (e) { console.warn('wiki picture', e); } }
  const dpr = () => Math.min(2, (typeof window !== 'undefined' && window.devicePixelRatio) || 1);
  const portrait = (type, fid, skin, size, live) => lazy(size, size, () => W.unitPreview(type, fid || SL.UNITS[type].faction || (SL.UNITS[type].wild ? 'wilds' : 'hollenvar'), skin || 0, size, size, { live, scale: size <= 56 ? 1.3 : 1 }), 'wk-por');
  const badge = (fid, size) => lazy(size, size, () => { const s = size / 92 * 2.9; return W.canvas(size, size, ctx => SL.Art.drawHead(ctx, size / 2 - 1, size * 0.6, s, fid, 0, s * dpr())); }, 'wk-badge');

  // ================= shared pieces =================
  const abChips = ab => (ab || []).filter(k => k !== 'carry' && SL.ABILITIES[k]).map(k => h('a', { class: 'wk-chip ab', href: '#', title: SL.ABILITIES[k].desc, onclick: e => { e.preventDefault(); go('abilities', null, 'ab-' + k); } }, SL.ABILITIES[k].name));
  function techLink(id, fid) {
    if (!id) return h('span', { class: 'dim' }, 'none');
    const t = SL.TECHS[id];
    if (!t) return id;
    if (t.faction) return link(SL.techName(t.faction, id) + ' ✦', 'faction', t.faction, 'ex-' + id);
    return link(fid ? SL.techName(fid, id) : t.name, 'techs', null, 't-' + id);
  }
  const unitLink = id => link(SL.UNITS[id].name, 'unit', id);
  // a stat with its difference from the class it is based on
  function stat(u, base, k) {
    const v = u[k], d = base ? v - base[k] : 0;
    return { v, c: h('span', { class: d > 0 ? 'good' : d < 0 ? 'bad' : '' }, num(v), d ? h('sup', null, (d > 0 ? '+' : '') + num(d)) : null) };
  }
  const STAT_HEAD = ['HP', 'ATK', 'DEF', 'MOVE', 'RNG', 'Cost'];
  const statCells = (u, base) => ['hp', 'atk', 'def', 'mv', 'rng'].map(k => stat(u, base, k)).concat([!u.cost ? { v: 0, c: h('span', { class: 'dim' }, '—') }
    : { v: u.cost, c: h('span', { class: base && u.cost > base.cost ? 'bad' : base && u.cost < base.cost ? 'good' : '' }, star(u.cost), base && base.cost && u.cost !== base.cost ? h('sup', null, (u.cost > base.cost ? '+' : '') + (u.cost - base.cost)) : null) }]);
  function statBox(u) {
    return h('div', { class: 'wk-stats' }, [['HP', u.hp], ['Attack', u.atk], ['Defence', u.def], ['Move', u.mv], ['Range', u.rng], ['Cost', u.cost ? star(u.cost) : '—']]
      .map(([k, v]) => h('div', null, h('span', null, k), h('b', null, typeof v === 'number' ? num(v) : v))));
  }
  const famName = cat => (SL.CATEGORIES && SL.CATEGORIES[cat]) || cat;
  const CAT_DESC = {
    tribe: 'Human peoples drawn from many cultures and climates. The largest family, with thirty factions and the most varied playstyles.',
    myth: 'Peoples of legend: gods, giants and sky-folk. Their trees use mythic names and their units lean on powerful signature troops.',
    evil: 'Dark powers: the undead, demons and blood-drinkers. Many steal life, spread poison or raise the fallen. Their unique fliers have bat wings.',
    fantasy: 'Elves, dwarves, fae and stranger folk. Their technologies carry fantasy names and their units mix magic with craft.',
  };
  const WHERE = { any: 'any land', forest: 'forests', coast: 'coasts', mountain: 'mountains', dead: 'blighted lands', cold: 'cold lands', hot: 'hot lands', wet: 'wetlands', field: 'open fields' };
  const LOOT = { stars: 'a hidden stash: +3★', pop: 'freed captives: +2 population in your nearest city', tech: 'a free tier 1–2 technology' };
  const baseClassOf = u => u.baseType && SL.UNITS[u.baseType] ? u.baseType : null;
  const traitsOf = tid => SL.FACTION_LIST.filter(f => f.trait === tid);
  function unlocksOf(id) {
    const out = [];
    for (const k of SL.BASE_TRAINABLE) if (SL.UNITS[k].tech === id) out.push(link(SL.UNITS[k].name, 'unit', k));
    for (const k in SL.BUILDINGS) if (SL.BUILDINGS[k].tech === id) out.push(link(SL.BUILDINGS[k].name, 'tiles', null, 'b-' + k));
    for (const k in SL.HARVEST) if (SL.HARVEST[k].tech === id) out.push(link(SL.HARVEST[k].name, 'tiles', null, 'hv-' + k));
    for (const k in SL.BOATS) if (SL.BOATS[k].tech === id) out.push(link(SL.BOATS[k].name, 'naval', null, 'boat-' + k));
    for (const k in SL.CITY_UPGRADES) if (SL.CITY_UPGRADES[k].tech === id) out.push(link(SL.CITY_UPGRADES[k].name, 'cities', null, 'up-' + k));
    if (id === 'roads') out.push(link('Roads', 'tiles', null, 'roads-and-forests'));
    if (id === 'climbing') out.push(link('Climb mountains', 'movement'));
    if (id === 'sailing') out.push(link('Cross deep ocean', 'naval'));
    const sig = SL.FACTION_LIST.filter(f => f.uniqueB && f.uniqueB.tech === id).length;
    if (sig) out.push(h('span', { class: 'dim' }, sig + ' signature unit' + (sig > 1 ? 's' : '')));
    return out;
  }
  const join = (list, sep) => { const out = []; list.forEach((x, i) => { if (i) out.push(sep || ', '); out.push(x); }); return out; };
  const tier = n => h('span', { class: 'wk-tier' }, 'T' + n);
  function bar(v, label) { return h('div', { class: 'wk-bar', title: label + ': ' + Math.round(v * 100) + '%' }, h('span', null, label), h('i', null, h('u', { style: 'width:' + Math.round(v * 100) + '%' }))); }

  // ================= pages: the basics =================
  page('home', 'Start here', '🏠', 'Welcome', () => {
    const nT = Object.keys(SL.TECHS).filter(k => !SL.TECHS[k].faction).length, nX = Object.keys(SL.TECHS).length - nT;
    const nU = Object.keys(SL.UNITS).length;
    return art(
      h('div', { class: 'wk-hero' }, h('div', { class: 'wk-hero-t' }, 'SHARDLANDS WIKI'), h('div', { class: 'dim' }, 'Everything about the game, built from its own rules')),
      lead('Shardlands is a turn-based strategy game of exploring, expanding, researching and conquering a world of floating island shards. You lead one of ', B(SL.FACTION_LIST.length + ' factions'), ' from a single capital. Every number in this wiki is read straight from the game\'s rules, so it always matches what you play.'),
      h('div', { class: 'wk-counts' }, [[SL.FACTION_LIST.length, 'factions'], [nU, 'units'], [nT, 'shared techs'], [nX, 'faction-only techs'], [Object.keys(SL.ABILITIES).length - 1, 'abilities'], [Object.keys(SL.TRAITS).length, 'traits'], [SL.FACTION_LIST.length * SL.SKIN_COUNT, 'skins'], [Object.keys(SL.CAMPS).length, 'camp types']]
        .map(([n, t]) => h('div', null, h('b', null, n), h('span', null, t)))),
      H2('Your first game'),
      OL([
        ['Press ', B('New Game'), ', pick a faction and choose a game mode. ', link('Score Rush', 'winning'), ' on a small map is a good start. The ', link('Tutorial', 'modes', null, 'tutorial'), ' walks you through everything below.'],
        ['You start with a capital, one unit (a rider, if your faction starts with Riding) and ' + star(5) + '. Move the unit to explore: unexplored land is hidden under clouds.'],
        ['Find ', B('villages'), ' (huts on the map). Move a unit onto one, then capture it at the start of your next turn to found a new ', link('city', 'cities'), '.'],
        ['Every city earns ', link('stars', 'stars'), ' each turn. Spend them on ', link('technologies', 'techs'), ', ', link('units', 'units'), ', ', link('buildings and harvests', 'tiles'), '.'],
        ['Harvest and build inside your borders to grow your cities. Each new city level gives a ', link('reward', 'cities', null, 'level-rewards'), ' of your choice.'],
        ['Defend your cities, raze ', link('marauder camps', 'wilds'), ', make friends or enemies through ', link('diplomacy', 'diplomacy'), ', and ', link('win', 'winning'), '.'],
      ]),
      H2('Explore the wiki'),
      cards(
        card('⭐ Stars & economy', 'Income, spending and growth', 'stars'),
        card('🏰 Cities', 'Levels, rewards and upgrades', 'cities'),
        card('⚔ Combat', 'The damage formula and a calculator', 'combat'),
        card('🛡 Units', 'Every unit class and its stats', 'units'),
        card('🔬 Technology', 'All 50 shared techs by branch', 'techs'),
        card('🏳 Factions', 'All ' + SL.FACTION_LIST.length + ' factions in detail', 'factions'),
        card('☠ The Wilds', 'Monsters and marauder camps', 'wilds'),
        card('🎨 Skins', 'Rarities and how to unlock them', 'skins')),
      note('Tip: search finds any unit, tech, faction, trait, ability or rule. Press ', B('W'), ' (or F1) in the game to open this wiki at any time.'));
  });

  page('winning', 'Start here', '🏆', 'Game modes & winning', () => art(
    H2('Game modes & winning'),
    lead('Choose how a match is won before it starts. Every mode ends early if only one side is left, or if every surviving faction is allied.'),
    table(['Mode', 'How to win', 'Turn limit'], Object.entries(G.MODES).map(([k, m]) => [B(m.name), m.desc, m.turnLimit ? m.turnLimit + ' turns' : k === 'creative' ? 'None, 20, 30, 50 or 80' : 'None'])),
    H3('Ways a match ends'),
    UL([
      [B('Conquest: '), 'a faction is eliminated when it loses its last city; its units vanish with it.'],
      [B('Alliance victory: '), 'when every faction still standing is allied with every other, the match ends and the allies win together.'],
      [B('Turn limit: '), 'after the last turn the highest score wins.'],
      [B('Renown: '), 'the first faction to reach 10,000 score wins at once.'],
      [B('Defeat: '), 'if every human player is eliminated, the best-scoring survivor wins.'],
    ]),
    H3('Score'),
    P('Score is shown at the top of the screen. It counts everything you have built and learned:'),
    table(['Source', 'Points'], [
      ['Each technology known', '100 × its tier'],
      ['Each city', '100, plus 50 per level'],
      ['Each Park', '250'], ['City walls', '50'],
      ['A wonder', SL.WONDER_SCORE + ' (Renown wonders: +300 more)'],
      ['Each tile of your territory', '20'], ['Each Shrine', '100'],
      ['Each explored tile', '5'],
      ['Each unit', '5 × its cost (super units count as 250)'],
      ['Eliminated factions', 'their score is divided by 4'],
    ]),
    note('Winning unlocks ', link('skins', 'skins'), ' for the faction you played, and finished matches can earn ', link('achievements', 'achievements'), '.')));

  page('setup', 'Start here', '🗺', 'Game setup', () => art(
    H2('Game setup'),
    lead('The game settings screen sets the rules of a match. Everything here can be changed for every new game.'),
    H3('Difficulty'),
    P('No AI ever gets bonus stars or free units. Harder opponents simply play better.'),
    table(['Level', 'How the AI plays'], Object.values(G.DIFFICULTY).map(d => [B(d.name), d.desc])),
    H3('Map size'),
    table(['Size', 'Tiles', 'Most opponents'], Object.entries(SL.MAP_SIZES).map(([k, n]) => [B(k[0].toUpperCase() + k.slice(1)), n + ' × ' + n, { tiny: 2, small: 3, normal: 5, large: 8, huge: 11, massive: 15 }[k]])),
    H3('Map type'),
    table(['Type', 'Land', 'Shape'], Object.entries(SL.MAP_TYPES).map(([k, m]) => [B(m.name), Math.round(m.land * 100) + '%', m.center ? 'One central landmass' : m.small ? 'Many small islands' : m.blobs ? 'Several large landmasses' : 'Mostly land'])),
    H3('World options'),
    table(['Option', 'When on', 'When off'], [
      [B('☠ Monsters & camps'), ['Marauder camps and monsters roam the map. See ', link('The Wilds', 'wilds'), '.'], 'No monsters or camps.'],
      [B('❄ Seasons & storms'), ['Seasons turn every ' + SL.SEASON_LEN + ' turns; winter snow and sea storms. See ', link('Seasons', 'seasons'), '.'], 'Always mild weather.'],
      [B('🤝 Diplomacy'), ['Truces, peace, alliances and tribute. See ', link('Diplomacy', 'diplomacy'), '.'], 'Everyone is at war with everyone.'],
      [B('🌫 Live fog of war'), ['You see only what your units and cities see right now. See ', link('Vision', 'vision'), '.'], 'Explored land stays visible.'],
    ]),
    H3('Starting position'),
    UL([
      'Every faction starts with a capital city, ' + star(5) + ' and its starting technology.',
      'Your first unit is your faction\'s version of the Warrior. The Horde trait adds a second one.',
      'You see 2 tiles around your capital (3 with the Explorers trait). The Fortress trait starts with city walls.',
    ]),
    H3('Hotseat'),
    P('Hotseat lets 2 to 6 people play on one device, passing it between turns, with optional AI opponents. Each human picks a faction from their slot on the settings screen.')));

  page('controls', 'Start here', '🎮', 'Controls', () => art(
    H2('Controls'),
    H3('Mouse and touch'),
    UL([
      'Tap or click a unit, city or tile to select it. Tap the same tile again to cycle between the unit, the city and the terrain.',
      'With a unit selected, white dots show where it can move and red rings show what it can attack. Tap one to act.',
      'Drag to move the camera, or swipe with two fingers on a touchpad. Scroll the mouse wheel or pinch to zoom: zoom glides toward the cursor and goes in deep enough to see single soldiers.',
      'Right-click, or tap with two fingers on a touchpad, to let go of the selected unit or city.',
      'Zoom all the way into one of your cities to open its city hub: the city with its buildings, the units around it, and everything it can build and train.',
      'The info panel at the bottom shows the selection and its actions: train, build, harvest, capture, promote and more.',
      'Units and towns stand up out of their tiles: tapping a figure\'s body or a town\'s towers picks that piece, and with a unit selected, tapping an enemy figure attacks it.',
    ]),
    H3('Chromebooks and touchpads', 'chromebooks'),
    P('On a Chromebook, or any laptop with a touchpad, the map follows your fingers: no click-and-drag needed.'),
    UL([
      'Swipe with two fingers to move the map, the way you scroll a page. Pinch to zoom.',
      'Tap (or click) to select and to act; tap with two fingers (a right-click) to let go of the selection.',
      'Swiping over the stat bar or the tool buttons moves the map too. A sideways swipe never takes the page Back, and a pinch never zooms the page instead of the map.',
      'A mouse plugged in still works the usual way: its wheel zooms. Settings → Two-finger swipe / scroll wheel can make swiping zoom, or the wheel pan, if you prefer.',
      'Chromebook keyboards have no F-keys: press W for this wiki, F (or the full-screen key on the top row) for full screen, and the arrow keys to move the map.',
      'Chromebooks with 4 GB of memory keep fewer pictures cached, and the map drops to a lower resolution if frames come slowly.',
    ]),
    H3('Phones and tablets', 'phones'),
    P('Shardlands plays on iPhone and Android phones as well as on computers. The screen rearranges itself to fit: on a phone held upright the score, turn, stars and season sit across the top, the tools run down both edges, and ', B('Next unit'), ' and ', B('End Turn'), ' sit along the bottom with the info panel just above them. Turned sideways, the info panel moves to the left and the turn buttons to the right. Pop-ups fill the screen and scroll; the research tree stacks its branches; the leader screen puts a small portrait beside the leader\'s name.'),
    UL([
      'Drag with one finger to pan; pinch with two to zoom. The zoom buttons are left out on touch screens.',
      'Press and hold any button, chip or number to read what it does (the tips a mouse shows on hover). A quick tap on a chip or a counter shows its tip too.',
      'On the relations map, tap a faction once to light up its ties and tap it again to meet its leader.',
      'The world editor needs a mouse and a big screen, so it is hidden on phones; it is still there on tablets and computers.',
      'Add the game to your home screen to play full-screen like an app: on iPhone, Share → Add to Home Screen in Safari; on Android, ⋮ → Add to Home screen (or Install app) in Chrome. The notch, rounded corners and home bar are kept clear.',
      'If frames come slowly the map is drawn at a lower resolution, and phones keep fewer pictures cached, so long games stay smooth and within the phone\'s memory.',
    ]),
    H3('Keyboard'),
    table(['Key', 'Action'], [
      ['Space or Enter', 'End turn'], ['N', 'Select the next unit that can still act'], ['T', 'Open the tech tree'],
      ['D', 'Open diplomacy'], ['L', 'Open the message log'], ['R', 'Realistic Army on or off'], ['Arrow keys', 'Move the map'], ['+ / −', 'Zoom in and out'], ['F', 'Full screen on or off'], ['Esc', 'Open the menu, or close a window'], ['W or F1', 'Open this wiki'],
    ]),
    H3('Top bar buttons'),
    UL(['☰ menu: save, load, settings, help, restart or quit.', '📊 statistics: scores and records of every faction.', '📜 message log: every event you know about, newest first, with filters for your own news, war, diplomacy and empires. Repeated news merges into one line, and pop-ups never pile up: older ones fold into the log.', '🤝 diplomacy, 🔬 tech tree and 📖 this wiki.', '⚔ Realistic Army: draws each unit as the band of soldiers it stands for (see below).']),
    H3('Realistic Army', 'realistic-army'),
    P('With Realistic Army on, a unit is drawn as a small formation of soldiers sized to the troops it represents: a block of spearmen, ranks of archers, a wedge of riders, a pair of siege engines with their crews. Figures fall away as the unit loses health, and a label under its health badge says how many it stands for once you zoom in. It changes nothing in the rules.'),
    table(['Class', 'Soldiers', 'Formation'], SL.BASE_TRAINABLE.filter(k => SL.UNITS[k]).map(k => { const T = SL.Art && SL.Art.troops ? SL.Art.troops(k, SL.Art.resolve(k, 'hollenvar')) : null; return T ? [unitLink(k), T.men + (T.what && T.what !== 'men' ? ' ' + T.what : '') + (T.crew ? ' (' + T.crew + ' crew)' : ''), T.shape] : [unitLink(k), '', '']; })),
    note('Factions with the Horde trait field bigger bands; small peoples field more, smaller figures; a faction leader is drawn with a bodyguard of 24.'),
    H3('Saving', 'saving'),
    P('Progress is saved automatically at the end of each of your turns: use ', B('Continue'), ' on the main menu to pick up where you left off. ', B('Save Game'), ' in the menu offers six named slots; each shows the leader, faction, turn, mode, score, cities and rivals left. Saving over a slot asks first; load or delete from the main menu or in game.')));

  // ================= pages: economy =================
  page('stars', 'Economy', '⭐', 'Stars & economy', () => art(
    H2('Stars & economy'),
    lead('Stars (★) are the only currency. You earn them at the start of every turn and spend them on everything.'),
    H3('Income each turn'),
    table(['Source', 'Stars per turn'], [
      ['Each city', 'Its level'], ['Your original capital', '+1'], ['Workshop (level 2 reward)', '+1'], ['Watchtower (level 3 reward)', '+1'],
      ['Each Park (level 5 reward)', '+1'], ['Citadel (level 5 reward)', '+2'],
      [link('Market', 'tiles', null, 'b-market'), '+1 for each building next to it (farm, mine, hut, port, mill, sawmill, smelter), up to +4'],
      [link('Customs House', 'tiles', null, 'b-customs'), '+1 for each Port next to it, up to +3'],
      ['Traits, techs and wonders', ['Some add more. See ', link('Traits', 'traits'), ' and ', link('Wonders', 'wonders'), '.']],
    ]),
    H3('One-off income'),
    UL([
      'Treasury (level 3 reward): +5★ at once.',
      ['Ruins: a treasure chest can hold +10★. See ', link('Exploring', 'vision', null, 'ruins'), '.'],
      ['Monsters pay a bounty when slain, and razing a camp pays its bounty. See ', link('The Wilds', 'wilds'), '.'],
      'Clearing a forest gives +2★. Disbanding a unit refunds half its cost.',
      ['Tribute and gifts from other factions. See ', link('Diplomacy', 'diplomacy'), '.'],
    ]),
    H3('Spending'),
    table(['On', 'Cost'], [
      [link('Technologies', 'techs'), 'tier × (cities + 3), see below'],
      [link('Units', 'units'), 'From ' + star(2) + ' (Warrior) to about ' + star(9) + ' (War Beast)'],
      [link('Buildings', 'tiles'), star(3) + ' to ' + star(10)], [link('Harvests', 'tiles', null, 'harvests'), star(2) + ' (Leviathan ' + star(5) + ')'],
      ['Roads', star(3) + ' per tile'], ['Grow a forest', star(5)], [link('City upgrades', 'cities', null, 'city-upgrades'), star(6) + ' to ' + star(10)],
      [link('Wonder', 'wonders'), star(SL.WONDER_COST)], [link('Boat upgrades', 'naval'), star(5) + ' to ' + star(10)], ['Drill (Tactics)', star(4) + ' for +1 experience'],
    ]),
    H3('Technology cost'),
    P('A technology costs its ', B('tier × (number of cities + 3)'), ' stars, so research gets dearer as your empire grows. Your faction pays ×0.8 in its favoured branches and ×1.25 in its weak one. Every Academy takes 1★ off every tech, and the Scholars trait takes 25% off.'),
    table(['Tier'].concat([1, 2, 3, 4, 5, 6, 8].map(n => n + (n === 1 ? ' city' : ' cities'))), [1, 2, 3, 4, 5].map(t => [B('Tier ' + t)].concat([1, 2, 3, 4, 5, 6, 8].map(n => star(SL.techCost(t, n)))))),
    note('Plan ahead: research the techs you need before founding many cities, while they are still cheap.')));

  page('cities', 'Economy', '🏰', 'Cities', () => {
    const lv = Object.keys(SL.LEVEL_REWARDS).filter(k => !isNaN(+k)).map(Number);
    return art(
      H2('Cities'),
      lead('Cities earn your stars, train your units and claim the land around them. More cities and bigger cities mean a stronger empire.'),
      H3('Founding and capturing'),
      UL([
        'Move a unit onto a village, then use Capture at the start of a later turn (the unit must not have moved or attacked that turn). The village becomes your city.',
        'Enemy cities are captured the same way once you stand in them. Units that called that city home lose their home.',
        'A city claims the tiles within 1 step as its territory (2 with Border Growth). You can only build and harvest inside your territory.',
        'The Nomads trait can also found brand-new settlements on open land.',
      ]),
      H3('Population and levels'),
      P('Harvests and buildings add ', B('population'), '. When a city has as much population as its level + 1, it levels up and you choose one reward. Leftover population carries over.'),
      table(['Level up', 'Population needed'], [1, 2, 3, 4, 5, 6].map(l => ['Level ' + l + ' → ' + (l + 1), l + 1])),
      P('A city can support level + 1 units at a time (Horde: one more). Units trained there count against it until they die. A city can only train when no unit stands on it.'),
      H3('Level rewards'),
      table(['Reaching', 'Choose one of'], lv.map(l => [B('Level ' + l + (l === 5 ? '+' : '')), h('div', { class: 'wk-opts' }, SL.LEVEL_REWARDS[l].map(k => h('div', null, B(SL.REWARDS[k].name), ' — ', SL.REWARDS[k].desc)))])),
      note('Every level from 5 upwards offers the level 5 choices again. The Super Unit reward summons your faction\'s ', link('super unit', 'units', null, 'super-units'), '. In the Other-Verse it calls the faction\'s champions instead: three named heroes in turn, each only once a game and gone for good if it falls, then a generic champion every time after.'),
      H3('Specialisations', 'specialisations'),
      P('When a city reaches level 3 it also chooses, once and for good, what it will be known for. Each specialisation adds its own building to the town, built in that town\'s architecture and colours.'),
      table(['Specialisation', 'Effect'], (SL.SPECS || []).map(k => Object.assign([B(SL.REWARDS[k].icon + ' ' + SL.REWARDS[k].name), SL.REWARDS[k].desc], { _id: 'spec-' + k }))),
      note('A Harbour needs the sea next to the city. A captured city keeps its specialisation, rebuilt in the new owner\'s style.'),
      H3('Trade routes', 'trade-routes'),
      P('Your trade hub is your original capital (or your oldest city if it is lost). Every other city linked to the hub earns extra stars each turn:'),
      UL([
        'By road: a chain of roads (and your own cities) from the city to the hub.',
        'By sea, once you know Sailing: a port in the hub\'s land and a port in the city\'s land joined by water.',
        'A route pays +1★, +2★ once the city reaches level 4, and double for a Market Town.',
        'Every faction you have an open-borders treaty with adds +1★ of border trade, up to +2★.',
      ]),
      note('Linked cities show gold caravans moving along their roads. The city panel shows each route, and the stars tooltip breaks your income down.'),
      H3('City upgrades'),
      P('Bought from the city panel with stars once you know the tech.'),
      table(['Upgrade', 'Tech', 'Cost', 'Effect'], Object.entries(SL.CITY_UPGRADES).map(([k, u]) => Object.assign([B(u.name), techLink(u.tech), star(u.cost), u.desc], { _id: 'up-' + k }))),
      H3('Production buildings', 'production'),
      P('Every unit unlocked by a technology is trained in a building made for it: swordsmen at a Forge, catapults at a Siege Workshop, archers at an Archery Range and so on. The technology lets you build the building; a city can only train the unit once it has one. Build them from the city panel or the city hub. Only low-quality levies (', unitLink('warrior'), ') can be raised in any city.'),
      table(['Building', 'Tech', 'Cost', 'Trains'], Object.entries(SL.CITY_BUILDINGS).map(([k, b]) => Object.assign([h('span', null, b.icon + ' ', B(b.name)), techLink(b.tech), star(b.cost), unitLink(b.cls)], { _id: 'cb-' + k }))),
      UL([
        'A faction\'s own version of a class is trained in the same building as the standard one.',
        'Every faction also has a faction hall, unlocked by its own technology, that trains its faction unit (see ', link('Units', 'units', null, 'faction-units'), ').',
        'A faction\'s signature unit comes from its signature hall when its technology is not the one that unlocks the usual building for its class.',
        'Leaders need no building: any city of level ' + SL.CHAMP_LEVEL + ' or more can call yours into the field.',
      ]),
      H3('Capturing cities', 'capturing'),
      UL([
        'The land around a captured city turns into the conqueror\'s home landscape, tile by tile, in a wave from the city centre: forests, ground and colours change to match.',
        'The loser\'s faction hall and signature hall are torn down: a city never trains another faction\'s special units.',
        'Production buildings for ordinary classes stay and work for the new owner.',
      ]),
      H3('Defending cities'),
      UL([
        'Units with Fortify defend ×1.5 inside a city, or ×3 behind city walls (×3.5 with the Fortress trait).',
        'City walls come from the level 3 reward, the Bastion upgrade or a Citadel.',
        'A faction that loses its last city is eliminated.',
      ]));
  });

  page('tiles', 'Economy', '🌾', 'Buildings & harvests', () => art(
    H2('Buildings & harvests'),
    lead('Tiles inside your territory can be harvested once or built on. Both add population to the city that owns the tile.'),
    H3('Harvests', 'harvests'),
    P('A harvest uses up the resource on the tile. The Harvest trait makes harvests 1★ cheaper.'),
    table(['Harvest', 'Tech', 'Cost', 'Gives'], Object.entries(SL.HARVEST).map(([k, v]) => Object.assign([B(v.name), techLink(v.tech), star(v.cost), (v.pop ? '+' + v.pop + ' population' : '') + (v.stars ? '+' + v.stars + '★' : '')], { _id: 'hv-' + k }))),
    note('Leviathans swim in the deep sea: hunt one with a unit of yours standing on it.'),
    H3('Buildings'),
    table(['Building', 'Tech', 'Cost', 'Where', 'Effect'], Object.entries(SL.BUILDINGS).map(([k, b]) => {
      const where = { crop: 'A crop tile', ore: 'Ore on a mountain', forest: 'A forest without a resource', coast: 'Shallow water', any: 'Any free tile (one per city)', field: 'An empty field' }[b.on] || b.on;
      let fx = b.pop ? '+' + b.pop + ' population' : '';
      if (b.near) fx = '+' + b.per + ' population for each ' + SL.BUILDINGS[b.near].name + ' next to it (needs at least one)';
      if (k === 'market') fx = '+1★ per turn for each farm, mine, hut, port, mill, sawmill or smelter next to it, up to +4';
      if (k === 'customs') fx = '+1★ per turn for each Port next to it, up to +3';
      if (k === 'shrine') fx = '+1 population and +100 score. On water it needs Aquaculture.';
      if (k === 'port') fx = '+1 population. Land units embark here.';
      return Object.assign([B(b.name), techLink(b.tech), star(b.cost), where, fx], { _id: 'b-' + k });
    })),
    P('Building next to a Mill, Sawmill or Smelter later still counts: the booster gains population as new producers appear around it. Industrious factions get +1 population from each Smelter, and Harvest factions +1 from each Farm.'),
    H3('Roads, walls and forests', 'roads-and-forests'),
    UL([
      'Roads (Roads tech, ' + star(3) + '): moving between road and city tiles costs half a move. Roads also let units walk through forests without stopping. You can build them inside your borders and on unclaimed land up to 1 tile beyond them.',
      'Walls (Wallcraft tech, ' + star(SL.G.WALL_COST || 4) + '): raised on land along your borders, or on unclaimed land up to 1 tile outside them. Your units standing on a wall defend ×2 (more with Fortification), and enemy units must stop when they reach one. Walls follow their tiles: capture a city and its walls are yours. Siege engines smash walls they hit, and any enemy unit standing on a wall can spend its turn tearing it down.',
      'Clear Forest (Forestry): turns a forest into a field and gives +2★.',
      'Grow Forest (Carpentry, ' + star(5) + '): turns an empty field into a forest.',
    ])));

  page('movement', 'Economy', '🥾', 'Terrain & movement', () => art(
    H2('Terrain & movement'),
    lead('Each unit can move once and attack once per turn. Its Move stat is how many steps it can take; terrain and enemies can end a move early.'),
    table(['Terrain', 'Movement', 'Defence'], [
      [B('Field'), 'Normal', 'No bonus'],
      [B('Forest'), 'Entering ends your move, unless there is a road', '×1.5 with Archery'],
      [B('Mountain'), 'Needs Climbing; entering ends your move', '×1.5 once you can climb; +1 vision'],
      [B('Shallow water'), 'Only boats, swimmers and fliers', '×1.5 with Aquaculture'],
      [B('Deep ocean'), 'Boats need Sailing; swimmers cannot enter', '×1.5 with Aquaculture'],
    ]),
    H3('What ends a move early'),
    UL([
      [B('Zone of control: '), 'stepping next to an enemy ends your move. Units with Sneak or Fly ignore this.'],
      [B('Unexplored tiles: '), 'stepping into the unknown ends your move.'],
      [B('Winter snow: '), ['snowy tiles end your move, unless you walk a road. Cold-climate factions are used to it. See ', link('Seasons', 'seasons'), '.']],
      [B('Storms: '), ['sailing into a storm ends your move. See ', link('Seasons', 'seasons', null, 'storms'), '.']],
    ]),
    H3('Movement abilities'),
    table(['Ability', 'Effect'], ['dash', 'escape', 'persist', 'sneak', 'creep', 'fly', 'swim', 'tidal'].map(k => [link(SL.ABILITIES[k].name, 'abilities', null, 'ab-' + k), SL.ABILITIES[k].desc])),
    P('Traits change movement too: Forest Walkers move freely through forests, Mountaineers climb without the tech and are not stopped by mountains or snow, Amphibious factions wade into shallow water, and Swift Riders give mounted units +1 move.'),
    H3('Attacking'),
    UL([
      'A unit can attack an enemy within its Range. Most units must attack before moving unless they have Dash.',
      'When a melee unit (range 1) kills its target, it moves into the empty tile.',
      ['See ', link('Combat', 'combat'), ' for how damage is worked out.'],
    ])));

  // ================= pages: war =================
  page('combat', 'War', '⚔', 'Combat', () => art(
    H2('Combat'),
    lead('Damage depends on attack against defence, both scaled by how healthy each unit is. A wounded unit hits softer and defends worse.'),
    P('You never have to work it out yourself: select a unit and every target in reach shows a ', B('damage preview'), ' above it: the damage you will deal, the retaliation you will take (↩), and a ☠ mark when either side would fall.'),
    H3('The formula'),
    h('div', { class: 'wk-formula' },
      h('div', null, B('Attack force'), ' = attack × (health ÷ max health)'),
      h('div', null, B('Defence force'), ' = defence × defence bonus × (health ÷ max health)'),
      h('div', null, B('Damage'), ' = round( attack force ÷ (attack force + defence force) × attack × 4.5 )'),
      h('div', null, B('Retaliation'), ' = round( defence force ÷ (attack force + defence force) × defence × 4.5 )')),
    P('The defender strikes back only if it survives, the attacker is within its range, and it has some defence. Units with Stiff never strike back, and Pounce avoids it when attacking after a move.'),
    H3('Defence bonuses'),
    table(['Where', 'Bonus'], [
      ['In a city (units with Fortify)', '×1.5'], ['Behind city walls (units with Fortify)', '×3 (×3.5 with the Fortress trait)'],
      ['Forest, once you know Archery', '×1.5'], ['Mountain, once you can climb', '×1.5'], ['Water, once you know Aquaculture', '×1.5'],
    ]),
    P('Only the biggest bonus counts. Pierce ignores all of them.'),
    H3('Other modifiers'),
    UL([
      'Rally: allies next to a Herald attack +0.5. Guard: allies next to one defend +0.5.',
      'Charge: +1 attack after moving. Berserk: +50% attack below half health.',
      'Brace: defence ×1.5 against mounted attackers. Poisoned units defend at 70%.',
      'Siege: double damage to units in cities. Skyshot: double damage to fliers. Splash: half damage to enemies next to the target.',
      ['Traits, exclusive techs and wonders add more. See ', link('Traits', 'traits'), '.'],
    ]),
    H3('Damage calculator'),
    calculator(),
    H3('Health and healing'),
    table(['Source', 'Healing at the start of your turn'], [
      ['A unit that did nothing last turn', '+2, or +4 inside your territory'], ['Regen ability', '+2, even after acting'],
      ['Sanctum upgrade', '+2 more in and next to the city (when already healing)'], ['Mending wonder', '+2, even after acting'],
      ['Field Medic, Mystic or other healers', 'Action: heal adjacent allies by 4'], ['Poisoned', 'No healing for 2 turns'],
    ]),
    H3('Experience'),
    P('Each kill gives 1 experience. See ', link('Promotions', 'promotions'), '.')));

  function calculator() {
    const pool = SL.BASE_TRAINABLE.concat(['colossus']).filter(k => SL.UNITS[k]);
    const st = { a: 'swordsman', d: 'defender', ahp: SL.UNITS.swordsman.hp, dhp: SL.UNITS.defender.hp, bonus: 'city', moved: false, city: true, dist: 1 };
    const out = h('div', { class: 'wk-calc-out' });
    const sel = (key, onchange) => { const s = h('select', { onchange: e => { st[key] = e.target.value; onchange && onchange(); calc(); } }, pool.map(k => h('option', { value: k, selected: st[key] === k ? true : null }, SL.UNITS[k].name))); return s; };
    const hpA = h('input', { type: 'range', min: 1, max: SL.UNITS[st.a].hp, value: st.ahp, oninput: e => { st.ahp = +e.target.value; calc(); } });
    const hpD = h('input', { type: 'range', min: 1, max: SL.UNITS[st.d].hp, value: st.dhp, oninput: e => { st.dhp = +e.target.value; calc(); } });
    const distBox = h('span');
    const setDist = () => { distBox.innerHTML = ''; const r = SL.UNITS[st.a].rng; st.dist = Math.min(st.dist, r); if (r > 1) distBox.append(h('label', null, 'From ', h('select', { onchange: e => { st.dist = +e.target.value; calc(); } }, [...Array(r).keys()].map(i => h('option', { value: i + 1, selected: st.dist === i + 1 ? true : null }, (i + 1) + ' tile' + (i ? 's' : '')))), ' away')); };
    const bonusSel = h('select', { onchange: e => { st.bonus = e.target.value; calc(); } }, [['none', 'Open ground (×1)'], ['terrain', 'Forest, mountain or water with the tech (×1.5)'], ['city', 'In a city (×1.5 with Fortify)'], ['walls', 'Behind walls (×3 with Fortify)']].map(([v, t]) => h('option', { value: v, selected: st.bonus === v ? true : null }, t)));
    const moved = h('input', { type: 'checkbox', onchange: e => { st.moved = e.target.checked; calc(); } });
    function calc() {
      const A = SL.UNITS[st.a], D = SL.UNITS[st.d], ab = new Set(A.ab), db = new Set(D.ab);
      hpA.max = A.hp; hpD.max = D.hp; st.ahp = Math.min(st.ahp, A.hp); st.dhp = Math.min(st.dhp, D.hp); hpA.value = st.ahp; hpD.value = st.dhp;
      out.innerHTML = '';
      if (ab.has('convert')) { out.append(P(B(A.name), ' converts its target to your side instead of dealing damage.')); return; }
      let atk = A.atk;
      if (ab.has('berserk') && st.ahp < A.hp / 2) atk *= 1.5;
      if (ab.has('charge') && st.moved) atk += 1;
      let def = D.def;
      if (db.has('brace') && G.mounted(A)) def *= 1.5;
      const inCity = st.bonus === 'city' || st.bonus === 'walls';
      let bonus = st.bonus === 'terrain' ? 1.5 : inCity && db.has('fortify') ? (st.bonus === 'walls' ? 3 : 1.5) : 1;
      if (ab.has('pierce')) bonus = 1;
      const af = atk * st.ahp / A.hp, df = def * bonus * st.dhp / D.hp, tot = af + df || 1;
      let dmg = Math.round(af / tot * atk * 4.5);
      if (ab.has('siege') && inCity) dmg *= 2;
      if (ab.has('skyshot') && db.has('fly')) dmg *= 2;
      const kills = dmg >= st.dhp;
      const canRet = !kills && !db.has('stiff') && !(ab.has('pounce') && st.moved) && st.dist <= D.rng && D.def > 0;
      const ret = canRet ? Math.round(df / tot * def * 4.5) : 0;
      const dies = ret >= st.ahp;
      out.append(
        h('div', { class: 'wk-calc-res' },
          h('div', null, h('span', null, 'Damage dealt'), h('b', { class: 'bad' }, dmg)),
          h('div', null, h('span', null, 'Retaliation'), h('b', { class: ret ? 'bad' : 'dim' }, ret)),
          h('div', null, h('span', null, 'Outcome'), h('b', { class: kills ? 'good' : dies ? 'bad' : '' }, kills ? D.name + ' is destroyed' : dies ? A.name + ' dies' : D.name + ' left on ' + (st.dhp - dmg) + ' HP'))),
        h('div', { class: 'dim wk-small' }, 'Attack force ' + num(af) + ' vs defence force ' + num(df) + (bonus > 1 ? ' (bonus ×' + bonus + ')' : '') + (ab.has('pierce') ? ' · Pierce ignores bonuses' : '') + (inCity && !db.has('fortify') && !ab.has('pierce') ? ' · ' + D.name + ' has no Fortify, so the city gives no bonus' : '') + '. Traits, techs and promotions are not included.'));
    }
    const grid = h('div', { class: 'wk-calc' },
      h('div', null, h('b', null, 'Attacker'), sel('a', () => { st.ahp = SL.UNITS[st.a].hp; st.dist = SL.UNITS[st.a].rng; setDist(); }), h('label', null, 'Health ', hpA), h('label', null, moved, ' Moved before attacking'), distBox),
      h('div', null, h('b', null, 'Defender'), sel('d', () => { st.dhp = SL.UNITS[st.d].hp; }), h('label', null, 'Health ', hpD), bonusSel));
    setDist(); calc();
    return h('div', { class: 'wk-calcbox' }, grid, out);
  }

  page('units', 'War', '🛡', 'Units', () => {
    const list = SL.BASE_TRAINABLE.filter(k => SL.UNITS[k]);
    return art(
      H2('Units'),
      lead('There are ' + list.length + ' unit classes. Every faction fields its own version of each class: same role, its own name and look, and sometimes a small stat perk. Click a unit for every faction\'s version.'),
      table(['', 'Unit', ...STAT_HEAD, 'Needs', 'Trained at', 'Abilities'], list.map(k => { const u = SL.UNITS[k], hm = SL.homeOf(k), bd = hm && SL.buildingDef(hm); return [portrait(k, null, 0, 52), { v: u.name, c: unitLink(k) }, ...statCells(u), { v: u.tech || '', c: techLink(u.tech) }, bd ? (bd.icon || '') + ' ' + bd.name : h('span', { class: 'dim' }, 'Any city'), h('div', null, abChips(u.ab))]; }), { sort: true }),
      H3('Unique units'),
      P('Every faction also has three units of its own:'),
      UL([
        [B('Unique unit: '), 'replaces one standard class with a stronger or stranger version.'],
        [B('Signature unit: '), 'an extra unit unlocked by a technology, found only in that faction.'],
        [B('Faction unit: '), 'trained only in the faction\'s own hall, which its own technology unlocks. Each has its own weapon, role and way to play.'],
        [B('Leader: '), 'every faction\'s own leader, a named hero called into the field from any city of level ' + SL.CHAMP_LEVEL + '+ for ' + SL.CHAMP_COST + '★.'],
        [B('Super unit: '), 'a towering hero, summoned by choosing the Super Unit reward when a city reaches level 5.'],
      ]),
      P('Every class dresses differently, and every faction dresses its classes in its own style: archers wear hoods and quivers, spearmen padded coats and kettle hats, shieldbearers plate and closed helmets, berserkers furs and war paint, all in the metals, cloth and helmet shapes of their culture.'),
      P('See any ', link('faction page', 'factions'), ' for its full roster.'),
      H3('Faction units', 'faction-units'),
      P('Each faction researches one technology of its own that unlocks its faction hall. Only cities with that hall can train the faction unit.'),
      table(['', 'Faction', 'Unit', 'Hall', ...STAT_HEAD, 'Role'], SL.FACTION_LIST.map(f => { const u = f.fbUnit, B0 = SL.buildingDef('fb:' + f.id); return [portrait(u.id, f.id, 0, 44), flink(f.id), unitLink(u.id), B0 ? B0.icon + ' ' + B0.name : '', ...statCells(u), u.role || '']; }), { sort: true }),
      H3('Leaders', 'champions'),
      P('Every faction is led by one named hero, its leader, with its own weapon and way to fight. The same leader meets you in diplomacy. Rules for calling them into the field:'),
      UL([
        'First the faction must fulfil its leader\'s oath: a deed that suits it (win battles, raise shrines, chart the map, build walls, grow a great city...). Every oath can be done within about 30 turns. The oath is shown on the leader\'s button in the city menu, and on each faction page.',
        'Called from any of your cities of level ' + SL.CHAMP_LEVEL + ' or more with an empty city tile, for ' + SL.CHAMP_COST + '★. It does not count against the city\'s unit limit.',
        'Only one leader can be in the field at a time. If they fall, your people mourn for ' + SL.CHAMP_WAIT + ' turns before another can be called.',
        'Leaders have the Heroic ability: they cannot be converted, frozen or pinned, and their death is announced to every player. AI factions guard their leaders and pull them back when hurt; yours go wherever you send them.',
      ]),
      table(['', 'Faction', 'Leader', ...STAT_HEAD, 'Abilities', 'Oath', 'Legend'], SL.FACTION_LIST.map(f => { const u = f.champion; return [portrait(u.id, f.id, 0, 48), flink(f.id), unitLink(u.id), ...statCells(u), h('div', null, abChips(u.ab)), SL.oathOf ? SL.oathOf(f.id).icon + ' ' + SL.oathOf(f.id).text : '', h('span', { class: 'dim' }, u.blurb || '')]; }), { sort: true }),
      H3('Super units'),
      P('Super units are worth 250 score, cannot be disbanded and do not count against a city\'s unit limit. The base template is the ', unitLink('colossus'), ':'),
      table(['', 'Unit', ...STAT_HEAD], [[portrait('colossus', null, 0, 52), unitLink('colossus'), ...statCells(SL.UNITS.colossus)]]),
      H3('Other units'),
      UL([
        [unitLink('thrall'), ': raised from fallen enemies by factions with the ', link(SL.TRAITS.raise ? SL.TRAITS.raise.name : 'Raise', 'traits', null, 'tr-raise'), ' trait (once per turn).'],
        ['Boats: any land unit that steps onto your Port becomes a boat. See ', link('Naval', 'naval'), '.'],
        ['Monsters: the Wilds field ' + SL.WILD_TYPES.length + ' kinds of monster. See ', link('The Wilds', 'wilds'), '.'],
      ]),
      H3('Disbanding'),
      P('Any unit except a super unit can be disbanded from its panel for half its cost back.'));
  });

  page('unit', 'War', '🛡', 'Unit', fid => unitPage(fid), { hidden: true });
  function unitPage(id) {
    const u = SL.UNITS[id];
    if (!u) return art(H2('Unknown unit'));
    const baseId = baseClassOf(u), base = baseId ? SL.UNITS[baseId] : null, f = u.faction ? SL.FACTIONS[u.faction] : null;
    const facts = [];
    if (f) facts.push(['Faction', flink(f.id)]);
    if (base && !u.super) facts.push(['Class', unitLink(baseId)]);
    if (u.tech) facts.push(['Needs', techLink(u.tech, u.faction)]);
    facts.push(['Mounted', G.mounted(u) ? 'Yes (Brace defends ×1.5 against it)' : 'No']);
    const roles = [];
    if (f && f.uniqueA && f.uniqueA.id === id) roles.push(['Unique unit: replaces the ', unitLink(f.uniqueA.replaces), ' for ' + f.name + '.']);
    if (f && f.uniqueB && f.uniqueB.id === id) roles.push(['Signature unit of ' + f.name + ', unlocked by ', techLink(u.tech, f.id), '.']);
    if (u.heroSlot) roles.push(u.named ? 'Champion ' + u.heroSlot + ' of 3: called by the level 5 Super Unit reward once the champions before it have answered. It answers only once a game; if it falls it is gone for good and cannot be brought back or converted.' : 'Generic champion: called by the Super Unit reward once all three named champions have answered, and as often as you like after that.');
    else if (u.super) roles.push('Super unit: summoned by choosing the Super Unit reward when a city reaches level 5. Worth 250 score; cannot be disbanded.');
    if (u.wild) roles.push(['Monster of the Wilds. Pays a bounty of ' + star(u.bounty || 2) + ' when slain.' + (u.water ? ' Swims the sea.' : ''), ' See ', link('The Wilds', 'wilds'), '.']);
    if (u.summon) roles.push(['Raised from a fallen enemy by factions with the ', link(SL.TRAITS.raise ? SL.TRAITS.raise.name : 'Raise', 'traits', null, 'tr-raise'), ' trait.']);
    if (u.variant && u.perk) roles.push('This faction\'s version has a stat perk over the standard class (highlighted below).');
    const out = art(
      h('div', { class: 'wk-unithead' }, h('div', { class: 'wk-bigpic' }, lazy(150, 150, () => W.unitPreview(id, u.faction || (u.wild ? 'wilds' : 'hollenvar'), 0, 150, 150, { live: true }))),
        h('div', { class: 'grow' }, H2(u.name, 'top'), statBox(u), h('div', { class: 'wk-abrow' }, abChips(u.ab)))),
      roles.length ? UL(roles) : null,
      table(['', ''], facts, { cls: 'wk-facts' }),
      H3('Abilities'),
      (u.ab || []).filter(k => k !== 'carry').length ? table(['Ability', 'Effect'], u.ab.filter(k => k !== 'carry' && SL.ABILITIES[k]).map(k => [link(SL.ABILITIES[k].name, 'abilities', null, 'ab-' + k), SL.ABILITIES[k].desc])) : P(h('span', { class: 'dim' }, 'No special abilities.')));
    if (base && u.variant) {
      out.append(H3('Compared with the standard ' + base.name), table(['Unit', ...STAT_HEAD], [[B(u.name), ...statCells(u, base)], [unitLink(baseId), ...statCells(base)]]));
    }
    const cls = !u.faction && !u.wild && !u.summon ? id : null;
    if (cls) {
      const vers = SL.FACTION_LIST.map(fc => [fc, SL.kitUnit(fc.id, cls)]).filter(([, v]) => v && SL.UNITS[v]);
      out.append(H3('Every faction\'s ' + u.name),
        P('Each faction fields its own version. Stats different from the standard ' + u.name + ' are marked.'),
        table(['', 'Faction', 'Unit', ...STAT_HEAD, 'Extra abilities'], vers.map(([fc, v]) => { const U = SL.UNITS[v]; return [portrait(v, fc.id, 0, 48), { v: fc.name, c: flink(fc.id) }, { v: U.name, c: unitLink(v) }, ...statCells(U, u), h('div', null, abChips(U.ab.filter(k => !u.ab.includes(k))))]; }), { sort: true }));
      const uniq = SL.FACTION_LIST.filter(fc => fc.uniqueA && fc.uniqueA.replaces === cls);
      if (uniq.length) out.append(H3('Replaced by unique units'), P(join(uniq.map(fc => [unitLink(fc.uniqueA.id), ' (', flink(fc.id), ')']))));
    }
    return out;
  }

  page('abilities', 'War', '✨', 'Abilities', () => art(
    H2('Abilities'),
    lead('Abilities are special rules a unit carries. Hover an ability chip anywhere in the game to see what it does.'),
    table(['Ability', 'Effect', 'Standard units with it'], Object.entries(SL.ABILITIES).filter(([k]) => k !== 'carry').map(([k, a]) => {
      const who = SL.BASE_TRAINABLE.filter(id => SL.UNITS[id].ab.includes(k));
      return Object.assign([B(a.name), a.desc, who.length ? h('div', null, join(who.map(unitLink))) : h('span', { class: 'dim' }, 'Unique units only')], { _id: 'ab-' + k });
    }), { sort: true }),
    note('Some technologies, traits and promotions grant extra abilities: Keen gives Dash and Pierce, Field Medic gives Heal and Regen.')));

  page('promotions', 'War', '🎖', 'Promotions', () => art(
    H2('Promotions'),
    lead('Units gain 1 experience for each kill. At ' + SL.PROMO_XP.join(', ') + ' experience they can be promoted, up to three times. Choose a different promotion each time.'),
    table(['Promotion', 'Effect'], Object.entries(SL.PROMOTIONS).map(([k, p]) => Object.assign([B(p.name), p.desc], { _id: 'pr-' + k }))),
    H3('Gaining experience faster'),
    UL([
      'Drill (Tactics tech): spend ' + star(4) + ' and the unit\'s turn for +1 experience.',
      'Barracks (city upgrade): units trained in that city start with 2 experience.',
      'Razing a marauder camp gives the unit +1 experience.',
      ['The Muster wonder: newly trained units start with 1 extra experience. See ', link('Wonders', 'wonders'), '.'],
    ])));

  page('naval', 'War', '⚓', 'Naval warfare', () => art(
    H2('Naval warfare'),
    lead('Build a Port on shallow water in your territory (Fishing). Any land unit that steps onto it embarks as a Skiff, and lands again by moving onto a land tile.'),
    table(['Boat', ...STAT_HEAD.slice(1), 'Needs', 'Abilities'], Object.entries(SL.BOATS).map(([k, b]) => Object.assign([B(b.name), num(b.atk), num(b.def), b.mv, b.rng, b.cost ? star(b.cost) : 'Free', techLink(b.tech), h('div', null, abChips(b.ab), b.hpBonus ? chip('+' + b.hpBonus + ' HP') : null)], { _id: 'boat-' + k }))),
    UL([
      'A boat keeps the health of the unit inside it, plus any HP bonus, and uses the boat\'s attack, defence, move and range.',
      'Upgrade a boat while it sits in one of your Ports. A Shipyard in a city next to that port makes upgrades 2★ cheaper.',
      'Boats need Sailing to enter deep ocean. Some units carry useful abilities aboard: Persist, Scout, Lifesteal, Poison, Freeze, Pierce, Regen and Heal.',
      ['Storms at sea slow boats by 1 move and stop them on entry. See ', link('Seasons', 'seasons', null, 'storms'), '.'],
      'Swimmers (Swim ability or the Amphibious trait) wade into shallow water without a boat; fliers cross anything.',
      ['In the Other-Verse every faction sails its own craft in their place, from Quinjets and Star Destroyers to bathtub battleships, each with its own numbers and abilities: see each world\'s page (', join((SL.VERSE_ORDER || []).map(v => link(SL.VERSES[v].name, 'verse-' + v))), ').'],
    ])));

  // ================= pages: research =================
  page('techs', 'Research', '🔬', 'Technology', () => {
    const shared = Object.keys(SL.TECHS).filter(k => !SL.TECHS[k].faction);
    const out = art(
      H2('Technology'),
      lead('There are ' + shared.length + ' shared technologies in ' + SL.BRANCHES.length + ' branches of ' + (shared.length / SL.BRANCHES.length) + ' tiers. Each one needs the tech before it. Every faction also has 3 exclusive techs of its own, and some shared techs are locked or renamed for it.'),
      P('Cost: ', B('tier × (cities + 3)'), ' stars. See ', link('Stars', 'stars', null, 'technology-cost'), ' for the full cost table and discounts.'),
      h('div', { class: 'wk-branchnav' }, SL.BRANCHES.map((b, i) => h('a', { href: '#', style: 'border-color:' + b.color, onclick: e => { e.preventDefault(); jump('br-' + i); } }, b.icon + ' ' + b.name))));
    SL.BRANCHES.forEach((b, i) => {
      const ts = shared.filter(k => SL.TECHS[k].branch === i).sort((x, y) => SL.TECHS[x].tier - SL.TECHS[y].tier);
      out.append(H3(b.icon + ' ' + b.name, 'br-' + i),
        table(['Tier', 'Technology', 'Requires', 'Effect', 'Unlocks'], ts.map(k => { const t = SL.TECHS[k]; const un = unlocksOf(k); return Object.assign([{ v: t.tier, c: tier(t.tier) }, B(t.name), t.req ? techLink(t.req) : h('span', { class: 'dim' }, '—'), t.desc || '', un.length ? h('div', null, join(un)) : h('span', { class: 'dim' }, '—')], { _id: 't-' + k }); })));
    });
    out.append(H3('Starting techs'), P('Each faction begins with one technology already known: ', join(Object.entries(SL.FACTION_LIST.reduce((m, f) => { (m[f.tech] = m[f.tech] || []).push(f); return m; }, {})).map(([t, fs]) => [techLink(t), ' (' + fs.length + ')'])), '.'),
      note('Every faction\'s page lists its exclusive techs, its locked techs and its own names for each branch. See ', link('Faction trees', 'trees'), ' for how trees differ.'));
    return out;
  });

  page('trees', 'Research', '🌳', 'Faction trees', () => art(
    H2('How faction trees differ'),
    lead('No two factions research alike. Each one has favoured and weak branches, techs it can never learn, and three exclusive technologies.'),
    UL([
      [B('Favoured branches: '), 'the branch of the starting tech and the one that suits the faction\'s trait cost ×0.8. Seafaring factions also favour the Tide branch.'],
      [B('Weak branch: '), 'one branch costs ×1.25. Landlocked factions are usually weak at sea; aggressive ones may be weak at farming.'],
      [B('Locked techs: '), 'a few late techs that clash with the faction\'s nature can never be researched.'],
      [B('Exclusive techs: '), 'one replaces a shared tech of the same tier; two more hang off shared techs. Each has its own effect that changes how the faction plays.'],
      [B('Names: '), 'each family names techs and branches its own way, and the favoured branch takes the faction\'s name.'],
    ]),
    H3('Every exclusive tech'),
    table(['Faction', 'Technology', 'Tier', 'Branch', 'Effect'], SL.FACTION_LIST.flatMap(f => (SL.treeFor(f.id).exclusives || []).map(id => { const t = SL.TECHS[id]; return [{ v: f.name, c: flink(f.id) }, { v: t.name, c: link(t.name, 'faction', f.id, 'ex-' + id) }, { v: t.tier, c: tier(t.tier) }, SL.BRANCHES[t.branch].icon + ' ' + SL.BRANCHES[t.branch].name, t.desc.replace(/^.*✦\s*/, '')]; })), { sort: true })));

  // ================= pages: factions =================
  page('factions', 'Factions', '🏳', 'All factions', () => {
    let filt = 'all', q = '';
    const grid = h('div', { class: 'wk-fgrid' });
    const fill = () => {
      grid.innerHTML = '';
      for (const f of SL.FACTION_LIST) {
        if (filt !== 'all' && f.cat !== filt) continue;
        const tr = SL.TRAITS[f.trait];
        if (q && !(f.name + ' ' + (tr ? tr.name : '') + ' ' + famName(f.cat)).toLowerCase().includes(q)) continue;
        grid.append(h('button', { class: 'wk-fcard', onclick: () => go('faction', f.id) }, badge(f.id, 64), h('b', null, f.name), h('span', null, famName(f.cat)), h('span', { class: 'dim' }, tr ? tr.name : '')));
      }
      if (!grid.children.length) grid.append(h('div', { class: 'dim' }, 'No faction matches.'));
    };
    const seg = W.seg([['all', 'All']].concat(Object.entries(SL.CATEGORIES).map(([k, n]) => [k, n])), filt, v => { filt = v; fill(); });
    fill();
    return art(H2('All factions'),
      lead(SL.FACTION_LIST.length + ' factions in four families. Each has a trait that bends the rules, a starting tech, a home biome, three unique units, three exclusive techs, a wonder and 10 skins.'),
      h('div', { class: 'row' }, seg, h('input', { class: 'wk-filter', placeholder: 'Filter by name or trait…', oninput: e => { q = e.target.value.toLowerCase(); fill(); } })),
      grid);
  });

  page('families', 'Factions', '👪', 'Families', () => art(
    H2('Faction families'),
    ...Object.entries(SL.CATEGORIES).flatMap(([k, n]) => {
      const fs = SL.FACTION_LIST.filter(f => f.cat === k);
      // a family's own branch names: the most common name among its factions (the favoured branch carries a faction prefix)
      const names = SL.BRANCHES.map((b, i) => { const c = {}; for (const f of fs) { const nm = SL.treeFor(f.id).branchNames[i] || b.name; c[nm] = (c[nm] || 0) + 1; } return Object.entries(c).sort((x, y) => y[1] - x[1])[0][0]; });
      return [H3(n + ' (' + fs.length + ')', 'fam-' + k), P(CAT_DESC[k] || ''), P(h('span', { class: 'dim' }, 'Branch names: '), names.map((nm, i) => SL.BRANCHES[i].icon + ' ' + nm).join(' · ')), h('div', { class: 'wk-inline' }, join(fs.map(f => flink(f.id)), ' · '))];
    })));

  page('faction', 'Factions', '🏳', 'Faction', fid => factionPage(fid), { hidden: true });
  function factionPage(fid) {
    const f = SL.FACTIONS[fid];
    if (!f) return art(H2('Unknown faction'));
    const T = SL.treeFor(fid), tr = SL.TRAITS[f.trait], wd = SL.WONDERS[fid], wb = wd && SL.WONDER_BONUS[wd.bonus];
    const FL = f.verse ? SL.verseFactions(f.verse) : SL.FACTION_LIST;
    const idx = FL.indexOf(f), prev = FL[(idx + FL.length - 1) % FL.length], next = FL[(idx + 1) % FL.length];
    const style = [];
    style.push(f.ai.agg >= 0.7 ? 'aggressive' : f.ai.agg <= 0.3 ? 'peaceful' : 'measured');
    if (f.ai.naval >= 0.7) style.push('seafaring'); else if (f.ai.naval <= 0.25) style.push('land-bound');
    style.push(f.ai.exp >= 0.7 ? 'fast-expanding' : f.ai.exp <= 0.3 ? 'builds a few strong cities' : 'steady expansion');
    const roster = SL.rosterFor(fid);
    const uA = f.uniqueA, uB = f.uniqueB, uS = f.superUnit;
    const uniqueCard = (u, label, extra) => h('div', { class: 'wk-ucard' }, portrait(u.id, fid, 0, 96, true),
      h('div', null, h('div', { class: 'dim wk-small' }, label), h('b', null, unitLink(u.id)), statBox(u), h('div', null, abChips(u.ab)), extra ? h('div', { class: 'wk-small' }, extra) : null));
    const renamed = Object.keys(T.names).filter(id => SL.TECHS[id] && !SL.TECHS[id].faction && T.names[id] !== SL.TECHS[id].name);
    const branchRow = SL.BRANCHES.map((b, i) => [b.icon + ' ' + b.name, T.branchNames[i] || b.name, T.fav.has(i) ? h('span', { class: 'good' }, '×0.8 favoured') : T.weak === i ? h('span', { class: 'bad' }, '×1.25 weak') : h('span', { class: 'dim' }, '×1')]);
    const P0 = prof();
    const out = art(
      h('div', { class: 'wk-fhead', style: 'background:linear-gradient(120deg,' + SL.U.rgba(f.primary, 0.35) + ',rgba(0,0,0,0) 70%)' },
        badge(fid, 110),
        h('div', { class: 'grow' }, H2(f.name, 'top'), h('div', { class: 'row' }, link(famName(f.cat), 'families', null, 'fam-' + f.cat), tr ? chip(tr.name, 'gold') : null, chip('Starts with ' + SL.techName(fid, f.tech))), P(h('i', null, f.lore))),
        h('div', { class: 'wk-city' }, lazy(150, 120, () => W.cityPreview(fid, 0, 150, 120, 3)))),
      h('div', { class: 'wk-fnav' }, link('‹ ' + prev.name, 'faction', prev.id), f.verse ? link(SL.VERSES[f.verse].name, 'verse-' + f.verse) : link('All factions', 'factions'), link(next.name + ' ›', 'faction', next.id)),
      f.verse ? [H3('Other-Verse'), table(['', ''], [['World', link(SL.VERSES[f.verse].icon + ' ' + SL.VERSES[f.verse].name, 'verse-' + f.verse)], ['Leader', [B(f.champion.name), ' — ', (SL.CH_ROWS[fid] || [])[5] || '']], ['Variant (first win)', [B(f.variant.n), ', led by ' + f.variant.leader + ': ' + f.variant.lore]], ['Doomsday weapon', SL.DOOM_NAME[fid] || '—']], { cls: 'wk-facts' })] : null,
      H3('At a glance'),
      table(['', ''], [
        ['Family', link(famName(f.cat), 'families', null, 'fam-' + f.cat)],
        ['Trait', tr ? [link(tr.name, 'traits', null, 'tr-' + f.trait), ': ' + tr.desc] : '—'],
        ['Personality', (pz => pz ? [link(pz.icon + ' ' + pz.name, 'ai', null, 'pz-' + SL.personaOf(fid)), ': ' + pz.desc] : '—')(SL.PERSONAS[SL.personaOf(fid)])],
        ['Starting tech', techLink(f.tech, fid)],
        ['Home climate', SL.climateOf(fid)[0].toUpperCase() + SL.climateOf(fid).slice(1) + (SL.climateOf(fid) === 'cold' ? ' (not slowed by winter snow)' : '')],
        ['Playstyle', style.join(', ')],
        ['Wonder', wd ? [B(wd.name), ' — ', wb ? wb.name + ': ' + wb.desc : ''] : '—'],
        ['Leader\'s oath', SL.oathOf ? [SL.oathOf(fid).icon + ' ', SL.oathOf(fid).text, h('span', { class: 'dim' }, ' (calls the leader ' + (f.champion ? f.champion.name : '') + ')')] : '—'],
      ], { cls: 'wk-facts' }),
      h('div', { class: 'wk-bars' }, bar(f.ai.agg, 'Aggression'), bar(f.ai.naval, 'Seafaring'), bar(f.ai.exp, 'Expansion')),
      H3('Unique units'),
      h('div', { class: 'wk-ucards' },
        uniqueCard(uA, 'Unique unit', ['Replaces the ', unitLink(uA.replaces)]),
        uB ? uniqueCard(uB, 'Signature unit', ['Unlocked by ', techLink(uB.tech, fid)]) : null,
        uS && !f.heroLine ? uniqueCard(uS, 'Super unit', 'Summoned with the level 5 Super Unit reward') : null),
      f.heroLine ? [H3('Champions', 'champions'), P('The level 5 Super Unit reward calls these champions in order. A named champion answers only once a game: if it falls it is gone for good, and nothing can bring it back. After all three have been called, the generic champion answers every time.'),
        h('div', { class: 'wk-ucards' }, f.heroLine.map((id, i) => uniqueCard(SL.UNITS[id], i < 3 ? 'Champion ' + (i + 1) + ' of 3' : 'Generic champion', SL.UNITS[id].desc || null)))] : null,
      SL.VERSE_CITY && SL.VERSE_CITY[fid] ? [H3('Capital landmark — ' + SL.VERSE_CITY[fid].name, 'landmark'), P(SL.VERSE_CITY[fid].d + ' It rises over your own capital once that city reaches level 3, and works for as long as you hold it.'),
        lazy(220, 150, () => W.cityPreview(fid, 0, 220, 150, 5), 'wk-por')] : null,
      H3('Full roster'),
      P('Stats that differ from the standard class are marked.'),
      table(['', 'Class', 'Unit', ...STAT_HEAD, 'Needs', 'Abilities'], roster.map(id => {
        const u = SL.UNITS[id], sig = uB && id === uB.id, bc = u.replaces || baseClassOf(u) || id, base = SL.UNITS[bc];
        return [portrait(id, fid, 0, 48), sig ? { v: '~', c: h('span', { class: 'gold' }, 'Signature') } : { v: base.name, c: unitLink(bc) }, { v: u.name, c: [unitLink(id), u.unique ? ' ★' : ''] }, ...statCells(u, sig || base === u ? null : base), { v: u.tech || '', c: techLink(u.tech, fid) }, h('div', null, abChips(u.ab))];
      }), { sort: true }),
      f.verse && SL.VARIANT_MAP[fid] ? [H3('Variant army — ' + f.variant.n, 'variant'), P(h('i', null, f.variant.lore), ' Led by ', B(f.variant.leader), '. Every troop is recast as the other side of the story: its own look, moves and abilities.'),
        table(['', 'Class', 'Unit', ...STAT_HEAD, 'Abilities'], [...new Set([...roster, ...(f.heroLine || [uS && uS.id]), f.fbUnit && f.fbUnit.id, f.champion && f.champion.id].filter(Boolean))].filter(id => SL.VARIANT_MAP[fid][id]).map(id => {
          const v = SL.UNITS[SL.VARIANT_MAP[fid][id]], u = SL.UNITS[id], bc = u.replaces || baseClassOf(u) || id;
          return [portrait(v.id, fid, 1, 48), u.champion ? { v: 'Leader', c: h('span', { class: 'gold' }, 'Leader') } : u.heroSlot ? { v: 'Champion', c: u.named ? 'Champion ' + u.heroSlot : 'Generic champion' } : u.super ? { v: 'Super', c: 'Super unit' } : u.fbUnit ? { v: 'Building', c: 'Building unit' } : { v: SL.UNITS[bc].name, c: unitLink(bc) },
            { v: v.name, c: [B(v.name), v.desc ? h('div', { class: 'dim wk-small' }, v.desc) : null] }, ...statCells(v, null), h('div', null, abChips(v.ab))];
        }), { sort: true })] : null,
      H3('Research'),
      table(['Branch', fname(fid) + ' name', 'Cost'], branchRow),
      H3('Exclusive technologies', 'exclusive'),
      ...(T.exclusives || []).map(id => { const t = SL.TECHS[id]; return h('div', { class: 'wk-ex', id: 'wk-ex-' + id }, h('div', { class: 'row' }, B(t.name), tier(t.tier), chip(SL.BRANCHES[t.branch].icon + ' ' + (T.branchNames[t.branch] || SL.BRANCHES[t.branch].name)), t.replaces ? chip('replaces ' + SL.TECHS[t.replaces].name) : null),
        h('div', null, '✦ ' + (t.desc.includes('✦') ? t.desc.slice(t.desc.indexOf('✦') + 1).trim() : t.desc)),
        t.replaces ? h('div', { class: 'dim wk-small' }, 'Takes the place of ', techLink(t.replaces), ' and counts as it too' + (SL.TECHS[t.replaces].desc ? ': ' + SL.TECHS[t.replaces].desc : '.')) : null,
        h('div', { class: 'dim wk-small' }, 'Requires ', t.req ? techLink(t.req, fid) : 'nothing')); }),
      T.locked.size ? [H3('Locked technologies'), P(fname(fid) + ' can never research: ', join([...T.locked].map(id => techLink(id, fid))), '.')] : [H3('Locked technologies'), P(h('span', { class: 'dim' }, 'None: every shared tech is open to ' + f.name + '.'))],
      renamed.length ? [H3('Tech names'), h('div', { class: 'wk-inline' }, join(renamed.map(id => [h('span', { class: 'dim' }, SL.TECHS[id].name), ' → ', B(T.names[id])]), ' · '))] : null,
      wd ? [H3('Wonder', 'wonder'), h('div', { class: 'wk-ucard' }, lazy(120, 100, () => W.canvas(120, 100, ctx => { const s = 100 / 50; SL.Art.drawLandBlock(ctx, 60, 62, s, f.biome.ground, 2, SL.VERSE_TERRAIN && SL.VERSE_TERRAIN[f.id]); SL.Art.drawWonder(ctx, 60, 62, s, wd.shape, f.primary, f.secondary, 0); })),
        h('div', null, B(wd.name), P(wb ? B(wb.name + ': ') : null, wb ? wb.desc : ''), h('div', { class: 'dim wk-small' }, 'Build it once, in any level ' + SL.WONDER_LEVEL + '+ city, for ' + star(SL.WONDER_COST) + '. +' + SL.WONDER_SCORE + ' score. See ', link('Wonders', 'wonders'), '.')))] : null,
      H3('Skins', 'skins'),
      h('div', { class: 'wk-skins' }, SL.skinIdxFor(fid).map(i => {
        const sk = SL.getSkin(fid, i), have = P0 && P0.isUnlocked(fid, i);
        return h('div', { class: 'wk-skin r-' + sk.rarity + (have ? ' have' : '') }, portrait(uA.id, fid, i, 84), h('b', null, sk.name), h('span', { class: 'wk-rar' }, sk.rarity), h('span', { class: 'wk-small' }, SL.skinBlurb(fid, i)), h('span', { class: 'dim wk-small' }, P0 ? P0.skinRule(i) : ''), have ? h('span', { class: 'good wk-small' }, '✓ Unlocked') : null);
      })));
    return out;
  }

  page('traits', 'Factions', '🧬', 'Traits', () => art(
    H2('Traits'),
    lead('Every faction has one trait: a rule only it follows. Traits are the biggest single difference between factions.'),
    table(['Trait', 'Effect', 'Factions'], Object.entries(SL.TRAITS).map(([k, t]) => Object.assign([B(t.name), t.desc, h('div', null, join(traitsOf(k).map(f => flink(f.id))))], { _id: 'tr-' + k })), { sort: true })));

  // ================= pages: the world =================
  page('vision', 'World', '🌫', 'Vision & exploring', () => art(
    H2('Vision & exploring'),
    lead('The map starts hidden under clouds. Units and cities reveal the land around them, and with live fog on you see only what they can see right now.'),
    H3('Vision range'),
    table(['Source', 'Vision'], [
      ['Every unit', '1 tile'], ['Scout ability', '+1'], ['Standing on a mountain', '+1'], ['Cartography tech', '+1 for every unit'],
      ['Explorers trait', '+1'], ['Vigil wonder', '+1'], ['Skyborn fliers', '+1'], ['Keen promotion', '+1'], ['Watchtower (city)', 'The city sees 3 tiles'],
    ]),
    H3('Fog of war'),
    UL([
      'Explored land outside your sight is dimmed. Enemy units there are hidden.',
      'Faded markers show where enemies were last seen, with how many turns ago.',
      'Units with Stealth stay hidden unless one of your units is right next to them.',
      'Allies share their maps with each other.',
    ]),
    H3('Ruins'),
    P('Ruins come in many kinds: on land, colonnades, arches, broken towers, toppled statues, obelisks, temple mounds, stone circles, giant bones and fallen stars; at sea, shipwrecks, sunken pillars, atolls, stone heads and coral-grown arches. Move a unit onto a ruin and Examine it (this ends the unit\'s turn). Each ruin gives one of:'),
    UL(['A treasure chest: +10★.', 'Ancient scrolls: a free technology (the cheapest one you can learn).', 'A lost warrior joins you: a free Swordsman-class unit.', 'A lookout: reveals a large area around the ruin.', 'Refugees: +3 population in your capital.']),
    note('Marauder camps are often built next to ruins to guard them. See ', link('The Wilds', 'wilds'), '.')));

  page('wonders', 'World', '✦', 'Wonders', () => art(
    H2('Wonders'),
    lead('Every faction has one wonder of its own. Build it once, in any city of level ' + SL.WONDER_LEVEL + ' or higher, for ' + star(SL.WONDER_COST) + '. It adds ' + SL.WONDER_SCORE + ' score and a lasting bonus.'),
    UL(['Whoever holds the city holds the wonder\'s bonus and score, so wonders are worth capturing.', 'A city can hold only one wonder.', 'Building your wonder earns the Marvel of the Age achievement.']),
    H3('Wonder bonuses'),
    table(['Bonus', 'Effect', 'Wonders'], Object.entries(SL.WONDER_BONUS).map(([k, b]) => [B(b.name), b.desc, String(SL.FACTION_LIST.filter(f => SL.WONDERS[f.id] && SL.WONDERS[f.id].bonus === k).length)])),
    H3('Every wonder'),
    table(['Faction', 'Wonder', 'Bonus'], SL.FACTION_LIST.filter(f => SL.WONDERS[f.id]).map(f => { const w = SL.WONDERS[f.id], b = SL.WONDER_BONUS[w.bonus]; return [{ v: f.name, c: link(f.name, 'faction', f.id, 'wonder') }, B(w.name), { v: b.name, c: [B(b.name), h('span', { class: 'dim' }, ' — ' + b.desc)] }]; }), { sort: true })));

  page('wilds', 'World', '☠', 'The Wilds', () => {
    const mons = SL.WILD_TYPES.filter(k => SL.UNITS[k]);
    return art(
      H2('The Wilds'),
      lead('Monsters and marauders who answer to no banner. They attack anything near them, guard treasure and pay a bounty when slain. Turn them off with the Monsters & camps option.'),
      H3('How the Wilds behave'),
      UL([
        'The Wilds move once per round, right after the first player\'s turn begins. They fight every faction.',
        'Marauder camps sit next to ruins. From turn 4, every 4 turns each camp sends out a raider while it has fewer than 2 out.',
        'Camps grow every ' + SL.CAMP_TIER_TURNS + ' turns, up to tier 5 (' + SL.CAMP_TIERS.join(', ') + '). Each tier sends tougher, more frequent raiders. At tier 5 the camp is maxed out and its Warlord rides out to lead them.',
        'Sea monsters roam all waters, shallow and deep, wandering from place to place instead of waiting in one spot.',
        'Later raiders appear as the game goes on: tougher monsters join each camp after a certain turn (see below).',
        'Raiders pillage buildings in your territory, so keep an army near camps.',
        'Sea monsters prowl the deep ocean: serpents, giant jellyfish and giant crabs from the start, then sirens, krakens, ghost ships and finally the Leviathan as the game goes on. Every 5 rounds a new one may rise from the deep, far from any city, while the sea has room.',
      ]),
      H3('Marauder looks'),
      P('At the start of every game the marauders take one of ' + SL.WILD_SKINS.length + ' looks, with their own colours, headgear, shots and names: ' + SL.WILD_SKINS.map(w => w.name).join(', ') + '.'),
      H3('Razing camps'),
      P('Move a unit onto a camp and choose Raze. You get the camp\'s bounty, the unit gets +1 experience, and some camps hold extra loot. Razing 3 camps in a match earns the Camp Breaker achievement.'),
      table(['Camp', 'Found in', 'Guards', 'Sends raiders', 'Bounty', 'Loot'], Object.entries(SL.CAMPS).map(([k, c]) => Object.assign([B(c.name), WHERE[c.where] || c.where, h('div', null, join(c.guard.map(unitLink))), h('div', null, join(c.raid.map(([t, n]) => [unitLink(t), n ? h('span', { class: 'dim' }, ' (turn ' + n + '+)') : null]))), { v: c.bounty, c: star(c.bounty) }, c.loot ? LOOT[c.loot] || c.loot : h('span', { class: 'dim' }, '—')], { _id: 'camp-' + k })), { sort: true }),
      H3('Monsters'),
      P('Slaying 8 monsters in one match earns the Monster Hunter achievement.'),
      table(['', 'Monster', ...STAT_HEAD.slice(0, 5), 'Bounty', 'Abilities'], mons.map(k => { const u = SL.UNITS[k]; return [portrait(k, 'wilds', 0, 52), { v: u.name, c: unitLink(k) }, ...statCells(u).slice(0, 5), { v: u.bounty || 2, c: star(u.bounty || 2) }, h('div', null, abChips(u.ab), u.water ? chip('Sea') : null)]; }), { sort: true }));
  });

  // ================= endgame =================
  page('invasions', 'Endgame', '⚓', 'Invasions', () => art(
    H2('Invasions'),
    lead('Late in a match a fleet of raiders lands at one edge of the map and plunders everything it can. Choose 0 to 3 invasions per game in Game setup (they are always off in Other-Verse).'),
    UL([
      'You are warned 2 turns before a fleet lands. It comes from the side of the map with the most sea.',
      'The invaders fight every faction. Their raids burn buildings, steal stars and shrink cities.',
      'Slay their leader and the rest lose heart and sail home the next turn. Otherwise they stay 12 turns.',
      'Bigger, later waves bring more ships. Every invader slain pays a bounty.',
    ]),
    H3('The four hordes'),
    table(['', 'Horde', 'Ship', 'How they raid', 'Leader'], SL.INVASION_KINDS.map(k => { const D = SL.INVADERS[k]; return [portrait(D.leader, 'wilds', 0, 52), B(D.icon + ' ' + D.name), SL.BOATS[D.ship].name, D.way, unitLink(D.leader)]; })),
    H3('Invader units'),
    table(['', 'Unit', ...STAT_HEAD.slice(0, 5), 'Abilities'], [...new Set(SL.INVASION_KINDS.flatMap(k => [...SL.INVADERS[k].units, SL.INVADERS[k].leader]))].map(k => { const u = SL.UNITS[k]; return [portrait(k, 'wilds', 0, 52), { v: u.name, c: unitLink(k) }, ...statCells(u).slice(0, 5), h('div', null, W.abChips(new Set(u.ab)))]; }))));

  page('ascension', 'Endgame', '✨', 'Ascension research', () => art(
    H2('Ascension'),
    lead('When you have learned every technology in your faction\'s tree, four Ascension technologies open beyond it. Each costs ' + star(SL.ASC_COST) + ' plus 3★ for every city you hold.'),
    table(['Research', 'What it does'], SL.ASCENSION.map(a => [B(a.icon + ' ' + a.name), a.desc])),
    H3('The doomsday weapon'),
    UL([
      'Fire it from an enemy city\'s panel: it costs ' + star(SL.DOOM_COST) + ' and destroys the city, the units in it, and wounds units next to it.',
      'It needs ' + SL.DOOM_RECHARGE + ' turns to recharge, and only works on factions you are at war with when Diplomacy is on.',
      'Every faction has its own: a meteor, an orbital beam, a lightning storm, a void rift or a giant\'s foot.',
    ]),
    H3('Ascended Leaders'),
    P('Ascending your Champion gives them wings, a halo and a golden glow, +8 health, +1 attack, +1 move and a new power that fits their kind:'),
    table(['Leader kind', 'New power'], Object.entries(SL.ASC_POWER).map(([c, ab]) => [c, B(SL.ABILITIES[ab] ? SL.ABILITIES[ab].name : ab)]))));

  page('deeds', 'Endgame', '🏛', 'Wonders of Deeds', () => art(
    H2('Wonders of Deeds'),
    lead('Besides its own wonder, every faction can raise a Wonder of Deeds for each great task it completes. The tasks are the same for everyone, but each faction builds its wonders in its own style.'),
    UL(['Complete a task and the wonder unlocks. Build it on a free field or forest tile inside your borders for ' + star(SL.MONUMENT_COST) + '.', 'Each gives +' + SL.MONUMENT_POP + ' population to the city that owns the land, and +' + SL.MONUMENT_SCORE + ' score.', 'The research panel shows how far along every task is.']),
    table(['Wonder', 'Task'], SL.MONUMENTS.map(m => [B(m.icon + ' ' + m.name), m.deed]))));

  page('quirks', 'Endgame', '✧', 'Faction quirks', () => art(
    H2('Faction quirks'),
    lead('Every faction has two quirks of its own: one for a group of its units and one for its Leader.'),
    table(['Faction', 'Unit quirk', 'Who', 'Effect', 'Leader quirk', 'Effect'], SL.FACTION_LIST.filter(f => SL.QUIRKS[f.id]).map(f => { const q = SL.QUIRKS[f.id]; return [{ v: f.name, c: link(f.name, 'faction', f.id) }, B(q[0]), SL.quirkWho(f.id, q[1]), SL.quirkText(q[2]), B(q[3]), SL.quirkText(q[4])]; }))));

  page('legarmies', 'Endgame', '🎭', 'Legendary armies', () => art(
    H2('Legendary armies'),
    lead('The two Legendary skins of every faction (skins 6 and 10) do more than change its look: each swaps three of its units for new ones that fit the skin, and renames one branch of its research, which costs 15% less.'),
    table(['Faction', 'Skin', 'New units', 'Favoured research'], SL.FACTION_LIST.flatMap(f => SL.LEGENDARY_IDX.map(i => { const k = SL.skinKit(f.id, i), tr = SL.skinTree(f.id, i); return [{ v: f.name, c: link(f.name, 'faction', f.id) }, SL.getSkin(f.id, i).name, h('div', null, join(Object.values(k).map(unitLink))), SL.BRANCHES[tr.fav].name]; })))));

  // ---------------- Other-Verse ----------------
  page('otherverse', 'Other-Verse', '🌌', 'The Other-Verse', () => art(
    H2('The Other-Verse'),
    lead('A separate game mode of themed worlds from favourite stories. Each world has its own factions, Leaders, heroes, research names, cities and maps, and only its own factions meet there.'),
    UL([
      'Pick 🌌 Other-Verse on the main menu, then a world, then one of its factions. Your opponents come from the same world.',
      'Every Leader is a famous figure of the story, with its own health, attack, defence and abilities. Each faction also has its own signature unit, building unit and super unit, played by other heroes of the story.',
      'Endgame invasions are always off in the Other-Verse. Everything else works as in a normal game: Wonders of Deeds, Ascension research, doomsday weapons, marauder camps and the Wilds.',
      'Skins: win once with a faction to earn its Variant, a reskin into a rival power of the same story (for example Gondor becomes Númenor and Rohan becomes the Dunlendings). Win again to earn its Legendary skin, which brings three troops of its own and renames part of its research.',
      'Each world has its own seas: deep space in the Star Wars galaxy, toxic green in the 41st millennium and paddling-pool blue in the backyard.',
    ]),
    table(['World', 'Factions', 'Default map'], SL.VERSE_ORDER.map(v => [link(SL.VERSES[v].icon + ' ' + SL.VERSES[v].name, 'verse-' + v), join(SL.verseFactions(v).map(f => flink(f.id))), SL.MAP_TYPES[SL.VERSES[v].mapType].name]))));
  for (const vid of (SL.VERSE_ORDER || [])) {
    const V = SL.VERSES[vid];
    page('verse-' + vid, 'Other-Verse', V.icon, V.name, () => art(
      H2(V.icon + ' ' + V.name), lead(V.blurb),
      table(['', 'Faction', 'Leader', 'Signature', 'Building unit', 'Champions', 'Variant', 'Personality'], SL.verseFactions(vid).map(f => [portrait(f.champion.id, f.id, 0, 52), flink(f.id), unitLink(f.champion.id), unitLink(f.uniqueB.id), f.fbUnit ? unitLink(f.fbUnit.id) : '—', f.heroLine ? join(f.heroLine.slice(0, 3).map(id => unitLink(id))) : unitLink(f.superUnit.id), f.variant.n + ' (' + f.variant.leader + ')', (SL.PERSONAS[SL.personaOf(f.id)] || {}).name || ''])),
      H3('Cities and landmarks'), lead('Every faction here builds its own kind of town, and its capital raises a landmark at level 3 that works for as long as it holds the city.'),
      table(['', 'Faction', 'Landmark', 'What it does'], SL.verseFactions(vid).map(f => [lazy(96, 72, () => W.cityPreview(f.id, 0, 96, 72, 4), 'wk-por'), flink(f.id), B(SL.VERSE_CITY[f.id].name), SL.VERSE_CITY[f.id].d])),
      SL.VERSE_IMP && SL.VERSE_IMP[vid] ? [H3('Improvements'), P('What this world calls the improvements built on its tiles. They work as in a normal game.'),
        table(['Improvement', 'Here it is'], Object.keys(SL.VERSE_IMP[vid]).map(k => [link(SL.BUILDINGS[k].name, 'tiles', null, 'b-' + k), B(SL.VERSE_IMP[vid][k])]))] : null,
      H3('Fleets'), lead('Every faction here sails its own four craft in place of the Skiff, Corsair, Ironclad and Mortar Barge: the same research and Port upgrades, but its own numbers, abilities and job.'),
      table(['', 'Faction', 'Stands in for', 'Craft', 'ATK', 'DEF', 'MOVE', 'RNG', 'Abilities', 'What it is for'], SL.verseFactions(vid).flatMap(f => ['skiff', 'corsair', 'ironclad', 'mortar'].map(k => { const b = SL.boatFor(f.id, k);
        return Object.assign([lazy(52, 52, () => W.unitPreview(f.kit.warrior, f.id, 0, 52, 52, { boat: k, scale: 1.1 }), 'wk-por'), flink(f.id), link(SL.BOATS[k].name, 'naval', null, 'boat-' + k), B(b.name), num(b.atk), num(b.def), b.mv, b.rng,
          h('div', null, abChips(b.ab), b.hpBonus ? chip('+' + b.hpBonus + ' HP') : null), b.role || ''], { _id: 'boat-' + f.id + '-' + k }); })))));
  }

  page('seasons', 'World', '❄', 'Seasons & weather', () => art(
    H2('Seasons & weather'),
    lead('With Seasons & storms on, the year turns every ' + SL.SEASON_LEN + ' turns. The season is shown at the top of the screen.'),
    table(['Season', 'Turns', 'Storm chance each round', 'Effect'], SL.SEASONS.map((s, i) => [B(s.icon + ' ' + s.name), (i * SL.SEASON_LEN + 1) + '–' + ((i + 1) * SL.SEASON_LEN) + ', then every ' + (SL.SEASON_LEN * 4), Math.round(s.storm * 100) + '%', s.desc])),
    H3('Winter snow'),
    UL([
      'In winter, snow covers mountains, all land in cold biomes and forests in temperate biomes. Cities and villages stay clear.',
      'A unit stepping onto snow ends its move, unless it walks a road or has Creep.',
      'Factions from cold climates and Mountaineers are used to snow and are never slowed.',
    ]),
    H3('Storms'),
    UL([
      'Storms form over deep ocean, away from cities. They drift each round and blow out after 3 to 5 rounds.',
      'A storm covers its tile and every tile next to it.',
      'Boats inside a storm lose 1 move (to a minimum of 1), and sailing or swimming into a storm ends the move.',
      'Bigger maps can hold more storms at once.',
    ])));

  page('diplomacy', 'World', '🤝', 'Diplomacy', () => art(
    H2('Diplomacy'),
    lead('Open 🤝 Diplomacy (or press D) to see every faction you have met and your relation with each. Pick one to meet its leader face to face, standing before their capital. Leaders greet you according to their mood and personality, and answer everything you say.'),
    H3('Leaders come to you'),
    UL(['On first contact, the other leader introduces themself.', 'Peace and alliance offers, and demands for tribute, are made in person: accept, refuse, pay or stand firm.', 'A leader who declares war on you tells you so to your face.']),
    table(['Relation', 'Meaning'], [
      [chip('War', 'rel-war'), 'Units fight on sight. Every relation starts here.'],
      [chip('Truce', 'rel-cease'), 'Meeting a faction for the first time starts a ' + SL.DIPLO.CEASE + '-turn truce. When it runs out it settles into peace, unless someone declares war first.'],
      [chip('Peace', 'rel-peace'), 'Neither side can attack the other.'],
      [chip('Alliance', 'rel-ally'), 'Allies share their maps and defend each other. If every faction left is allied, the allies win together.'],
    ]),
    H3('Treaties'),
    UL([
      'Propose peace during war or a truce. You can add a gift of stars to sweeten the deal, or ask for stars in return.',
      'An alliance can be proposed once peace has held for ' + SL.DIPLO.ALLY_AFTER + ' turns.',
      'AI factions judge offers by their attitude toward you, their personality and the balance of power.',
      'An unanswered offer lapses when its sender\'s next turn begins.',
    ]),
    H3('Deals', 'deals'),
    P('Beyond peace and alliances, leaders trade:'),
    UL([
      'Knowledge: ask a leader to teach you a tech they know, swap one of yours for one of theirs, or teach them one for stars or as a favour.',
      'Maps: both sides see everything the other has explored.',
      'Open borders: units of both factions may enter each other\'s land at peace without giving offence, and each treaty adds +1★ of border trade (up to +2★ in all).',
      'Joining a war: pay (or persuade) a faction to declare war on a common enemy.',
      'Gifts and tribute in stars, both ways.',
    ]),
    P('If a leader will not take your offer as it stands, they often name their price: a counter-offer you can accept or turn down on the spot.'),
    H3('The relationship meter', 'relationship'),
    P('Every leader keeps a meter of how they feel about you, from −100 to +100, shown on their screen and in the diplomacy list. Press ', B('Why?'), ' to see every reason behind it.'),
    table(['Mood', 'How they treat you'], (SL.REL_TIERS || []).map(t => [h('b', { style: 'color:' + t.color }, t.icon + ' ' + t.name + (t.min > -100 ? ' (' + (t.min > 0 ? '+' : '') + t.min + ' or more)' : '')), t.desc])),
    UL([
      'Leaders remember: cities you took, leaders you struck down, broken treaties, wars, demands, trespassing, attacks on their allies and alliances with their enemies. Grave wrongs fade slowly; lesser ones are forgotten in time.',
      'They also remember the good: gifts, tribute, trades, wars fought side by side and peace made.',
      'Where things stand counts too: war, peace, alliance, open borders, a shared enemy, troops on their land right now, and whether you are known to break your word.',
      'Personality colours it all: Hermits distrust everyone, Zealots and Oathkeepers hold grudges longest, Conquerors respect strength, Merchants forgive quickly.',
      'A cold leader will not discuss alliances, open borders or joint wars; a hostile or furious one talks only of peace and tribute, and a furious one asks three times the usual price for peace. Devoted leaders give better terms and sometimes send gifts and maps of their own.',
    ]),
    H3('Trespassing', 'trespass'),
    P('Anyone may march into another faction\'s land, but without an open-borders treaty the owner may take it as an act of war. Move dots turn orange over land where that would happen, and you are asked to confirm the first step in. Repeated trespass wears out a leader\'s patience, and a faction may declare war on trespassers without being called treacherous.'),
    H3('Relations map'),
    P('The 🕸 Relations map tab of the diplomacy window shows every faction you know and how they stand with each other: wars, truces, peace, alliances and open borders. Hover a faction to see only its ties; click it to meet its leader. On a touch screen, tap a faction to see its ties and tap it again to talk.'),
    H3('Tribute and attitude'),
    P('Send a gift of stars to any faction you have met. Each faction remembers how you treat it: gifts raise its attitude toward you, refused offers and wars lower it.'),
    P('In peace or a truce you can also demand tribute (★5 or ★10). A weaker, more timid faction may pay; a proud one refuses and resents you for it. Strong, warlike AI factions make such demands of their neighbours too.'),
    P('A truce that settled into peace on its own is an informal peace: breaking it marks you treacherous for 3 turns instead of ' + SL.DIPLO.TREACHERY + '. Breaking a signed peace or an alliance costs the full ' + SL.DIPLO.TREACHERY + ' turns.'),
    H3('Breaking treaties'),
    UL([
      'Declaring war on a faction you have peace or an alliance with marks you as treacherous for ' + SL.DIPLO.TREACHERY + ' turns (5 turns for breaking a truce). Nobody will sign with you meanwhile.',
      'Your victim\'s attitude drops sharply, and everyone else\'s drops a little.',
      'Allies of your victim join the war against you.',
    ]),
    note('Turn diplomacy off on the game settings screen for a match where everyone is at war.')));

  page('ai', 'World', '🤖', 'AI opponents', () => art(
    H2('AI opponents'),
    lead('Every faction has one fixed personality, the same in every game, and its AI follows it closely on top of the difficulty level: what it builds, when it goes to war, how it treats treaties, what it trades, and how its leader speaks to you.'),
    table(['Personality', 'How it plays', 'Factions'], Object.entries(SL.PERSONAS).filter(([, p]) => !p.legacy).map(([k, p]) => Object.assign([B(p.icon + ' ' + p.name), p.desc,
      h('div', null, join(SL.FACTION_LIST.filter(f => SL.personaOf(f.id) === k).map(f => flink(f.id))))], { _id: 'pz-' + k }))),
    H3('How personalities show'),
    UL([
      'Conquerors and Raiders pick fights with weaker neighbours, demand tribute and march on cities; Guardians and Hermits wall their borders and punish trespassers.',
      'Builders, Merchants and Scholars prefer peace: they trade knowledge, maps and open borders, and choose markets and temples for their cities.',
      'Pathfinders spread and scout; Sea Powers build ports and fleets and land armies from the sea.',
      'Schemers sign anything and break it when strong; Oathkeepers never break their word and never forgive a betrayal; Zealots raise shrines and hold grudges.',
      'Each leader\'s relationship meter toward you is coloured by its personality: what it admires and what it cannot forgive.',
    ]),
    P('The diplomacy screen and every faction page show each faction\'s personality.'),
    H3('How AI armies fight', 'ai-armies'),
    UL([
      'Sieges: on Normal and above, an AI picks one enemy city at a time, gathers its army at a staging point out of reach, brings siege engines against walls, and attacks once it is strong enough.',
      'Sea invasions: when the target is across the water, the AI builds a port, musters boats there, sails together and lands next to the target.',
      'Wounded units fall back to their cities or to healers and rest before returning.',
      'AI leaders are guarded by one or two sturdy units, avoid fights that could kill them and pull back when threatened. Your own leader goes wherever you send it.',
      'AI units judge danger before moving: they weigh the damage every enemy within reach could do to them on the tile they are about to stand on.',
    ]),
    H3('War doctrines', 'doctrines'),
    P('Every personality makes war its own way, drawn from real commanders, real wars and real strategy games:'),
    table(['Personality', 'Doctrine', 'Inspired by', 'How it fights'], Object.entries(SL.AI.DOCTRINE).filter(([k]) => !['rusher', 'turtle', 'balanced'].includes(k)).map(([k, d]) => [k[0].toUpperCase() + k.slice(1), B(d.name), d.from, d.desc])),
    H3('Plots and false friends', 'plots'),
    P('Schemers, and now and then a dark faction without honour, may plot against a neighbour: they make peace, send gifts, offer open borders or even an alliance, while their army quietly gathers on their side of the border. When it is strong enough they break faith and strike. It is rare, so do not distrust every friend, but watch for troops massing on your border.'),
    H3('Difficulty'),
    table(['Level', 'How the AI plays'], Object.values(G.DIFFICULTY).map(d => [B(d.name), d.desc])),
    P('AI opponents never get extra stars. Winning on Crazy earns the Against All Odds achievement and a Legendary skin.')));

  // ================= pages: collection and modes =================
  page('skins', 'Collection', '🎨', 'Skins', () => {
    const P0 = prof(), total = SL.FACTION_LIST.length * SL.SKIN_COUNT;
    const owned = P0 ? SL.FACTION_LIST.reduce((a, f) => a + P0.unlockCount(f.id), 0) : null;
    return art(
      H2('Skins'),
      lead('Every faction has ' + SL.SKIN_COUNT + ' looks: the default, 7 themed skins and 2 Legendary skins. A skin rebuilds the faction\'s cities in its own style, re-dresses its troops (helmets, outfits, mounts), renames its units, changes the look of its shots and blows, and recolours its home land. Skins never change balance. Pick a skin when you choose your faction.'),
      owned != null ? note('Your collection: ', B(owned + ' / ' + total), ' skins. Browse them all in ', B('🎨 Skin Collection'), ' on the main menu.') : null,
      table(['Slot', 'Rarity', 'How to unlock'], [...Array(SL.SKIN_COUNT).keys()].map(i => [String(i), h('span', { class: 'wk-rar r-' + SL.RARITY[i] }, SL.RARITY[i]), P0 ? P0.skinRule(i) : ''])),
      H3('Unlocking'),
      UL([
        'Winning a match unlocks the next themed skin (slots 1–4) of the faction you played, in order.',
        'Each achievement, the first time you earn it with a faction, unlocks the next achievement skin (slots 6–8) of that faction.',
        'The first Legendary (slot 5): win on Hard or Crazy with 2 of the faction\'s win skins, or win at all once you have all 4.',
        'The Legendary homage (slot 9): earn all 3 achievement skins of the faction, or win a Crazy match with it.',
        'Winning on Hard or Crazy (or when nothing is left for your faction) also gives a bonus skin from a random faction.',
        'The 🎡 Daily Spin on the main menu gives one free skin a day from any faction. Every slot on the wheel is a skin you do not own yet; it lands on Common 46%, Rare 32%, Epic 16% or Legendary 6% of the time. The next spin is ready at midnight, your local time.',
      ]),
      H3('Legendary skins'),
      P('Legendary skins add a glowing aura, special effects and their own decorations to units and cities. The second Legendary of every faction is a homage: a nod to a famous story, film or game that suits the faction, with its own original unit names (a dragon-taming isle for the Valdren, knights of a coconut grail for Bellacor, a riverbank motoring club for Burrowmere...). See each ', link('faction page', 'factions'), '.'),
      H3('Themes'),
      P('Each themed skin is one of ' + SL.SKIN_THEMES.length + ' themes. A theme sets the city style, the troops\' headgear, outfits and mounts, the unit names, and the shots (arrows become lightning bolts, fire, harpoons, cannonballs...):'),
      h('div', { class: 'wk-themes' }, SL.SKIN_THEMES.map(t => h('span', { class: 'wk-theme', title: t.names.slice(0, 8).join(', ') + '…' }, h('i', { style: 'background:' + t.p }), h('i', { style: 'background:' + t.s }), t.n.replace('{F}', '').replace(/\s+/g, ' ').trim()))));
  });

  page('achievements', 'Collection', '🏅', 'Achievements', () => {
    const P0 = prof(), list = (SL.Feats && SL.Feats.list) || [];
    return art(
      H2('Achievements'),
      lead('Achievements are checked when a match ends (single-player only). Each one counts once per faction, and the first time per faction it unlocks one of that faction\'s achievement skins.'),
      table(['', 'Achievement', 'How to earn it', 'Earned'], list.map(f => { const r = P0 && P0.feats && P0.feats[f.id]; return [f.icon, B(f.name), f.desc, r ? h('span', { class: 'good' }, '✓ ' + r.n + '×') : h('span', { class: 'dim' }, '—')]; })),
      note('Graduate is earned by finishing the ', link('Tutorial', 'modes', null, 'tutorial'), '.'));
  });

  page('daily', 'Collection', '📅', 'Daily Challenge', () => {
    const d = SL.Daily && SL.Daily.today ? SL.Daily.today() : null;
    return art(
      H2('Daily Challenge'),
      lead('A new challenge every day, the same for every player: a set faction, set opponents, a set map seed and a twist. Play it as often as you like; your best score counts.'),
      UL(['Small map, Score Rush (30 turns), Hard AI.', 'Your faction and 3 opponents are picked from all ' + SL.FACTION_LIST.length + ' factions.', 'The map type is one of Continents, Pangea, Lakes, Archipelago or Drylands.', 'Finishing a Daily Challenge earns the Daily Grind achievement.']),
      H3('Twists'),
      table(['Twist', 'Effect'], [['Standard rules', 'No changes.'], ['Stormy seas', 'No diplomacy: everyone is at war.'], ['Untamed lands', 'Extra troll camps in the forests on top of the usual ones.'], ['Calm skies', 'No seasons or storms.']]),
      d ? [H3('Today\'s challenge'), table(['', ''], [['Date', d.date], ['You play', flink(d.faction)], ['Against', join(d.opponents.map(flink))], ['Map', (SL.MAP_TYPES[d.mapType] || {}).name || d.mapType], ['Twist', d.twist.name]], { cls: 'wk-facts' })] : null);
  });

  page('modes', 'Collection', '🧭', 'Other modes & tools', () => art(
    H2('Other modes & tools'),
    H3('Tutorial'),
    P('A guided first match as the Hollenvar against the Marovia. Ten short steps teach selecting, moving, ending turns, capturing villages, harvesting, research, training, the Wilds and diplomacy. Finishing it earns the Graduate achievement.'),
    H3('Hotseat'),
    P('2 to 6 people share one device and take turns, with optional AI opponents. See ', link('Game setup', 'setup', null, 'hotseat'), '.'),
    H3('Saving and loading'),
    UL(['The game autosaves after each of your turns: press Continue on the main menu to resume.', 'Save to a named slot from the in-game menu and load it later from Load Game.']),
    H3('Replays'),
    P('Your last 5 finished matches are saved automatically. Watch any of them from 🎬 Replays: every move is rebuilt exactly, with play, pause and speed controls.'),
    H3('World Editor'),
    UL([
      'Paint terrain (field, forest, mountain, shallow water, ocean), resources, villages, ruins, camps and roads.',
      'Place faction start points, extra cities and units, and paint each area\'s biome.',
      'Start from a blank map or a generated one, at any map size.',
      'Play your map, or share it as a short map code that anyone can paste into their own editor.',
    ]),
    H3('Hall of Records'),
    P('Your wins, best scores per mode and difficulty, and recent match history.')));

  page('settings', 'Collection', '⚙', 'Settings & accessibility', () => art(
    H2('Settings & accessibility'),
    table(['Setting', 'What it does'], [
      ['Sound effects, Music, Volume', 'Sound for every action, and music that cycles through many upbeat variations.'],
      ['Animation speed', 'Slow, Normal, Fast or Turbo.'], ['Skip AI animations', 'AI turns resolve instantly.'],
      ['Confirm end turn', 'Ask before ending a turn.'], ['Tile grid', 'Outline every tile.'],
      ['Skin particle effects', 'Sparkles, embers and other effects from Legendary skins.'], ['Glow on ready units & cities', 'Highlights what can still act this turn.'],
      ['3D pop-out pieces', 'Turn off for a flat, drawn look.'],
      ['Performance mode', 'Auto turns it on for Chromebooks and smaller computers: the map redraws 30 times a second while nothing moves, and mist and weather are lighter. Turn it on if the game feels slow, off for the full 60 frames a second.'],
      ['Realistic Army', 'Draws units as formations of soldiers sized to the troops they stand for (also the ⚔ button or R in a game).'],
      ['Colour-blind palette', 'Red–green safe, blue–yellow safe, or symbols only: each player also gets a symbol.'],
      ['Text size', 'Small to Huge, for every menu and panel.'], ['Reduce motion', 'Removes interface animations.'],
      ['Reset progress', 'Clears unlocked skins and records.'],
    ]),
    note('The game lowers its drawing resolution by itself when frames come too slowly, and raises it again when there is room.')));

  // ================= search =================
  function buildIndex() {
    const ix = [];
    const add = (title, kind, id, arg, anchor, text, w) => { const raw = title + ' ' + (text || ''); ix.push({ title, kind, id, arg, anchor, t: title.toLowerCase(), raw, x: raw.toLowerCase(), w: w || 0 }); };
    // readable text of a block: every piece of text separated by a space, as it reads on the page
    const textOf = el => { const out = []; const walk = n => { if (n.nodeType === 3) { const t = n.nodeValue.trim(); if (t) out.push(t); } else for (const c of n.childNodes) walk(c); }; walk(el); return out.join(' ').replace(/\s+([,.;:)!?])/g, '$1').replace(/\(\s+/g, '('); };
    indexing = true;
    try {
      for (const p of PAGES) {
        if (p.hidden) continue;
        add(p.title, 'Page', p.id, null, null, '', 5);
        let el = null;
        try { el = p.render(); } catch (e) { continue; }
        let sec = null;
        const flush = () => { if (sec && sec.h !== p.title) add(sec.h, p.title, p.id, null, sec.a, sec.x, 2); };
        for (const c of el.children) {
          if (c.tagName === 'H2' || c.tagName === 'H3') { flush(); sec = { h: c.textContent, a: c.id.replace(/^wk-/, ''), x: '' }; }
          else if (sec) sec.x += ' · ' + textOf(c);
          else sec = { h: p.title, a: null, x: textOf(c) };
        }
        flush();
      }
    } finally { indexing = false; }
    for (const f of SL.FACTION_LIST) { const tr = SL.TRAITS[f.trait]; add(f.name, 'Faction · ' + famName(f.cat), 'faction', f.id, null, f.lore + ' ' + (tr ? tr.name : ''), 4); }
    for (const f of SL.VERSE_LIST || []) { add(f.name, 'Other-Verse · ' + SL.VERSES[f.verse].name, 'faction', f.id, null, f.lore + ' ' + f.champion.name + ' ' + f.variant.n, 4); add(f.champion.name, 'Leader · ' + f.name, 'faction', f.id, null, '', 3); }
    for (const id in SL.UNITS) {
      const u = SL.UNITS[id], f = u.faction && SL.FACTIONS[u.faction], bc = baseClassOf(u);
      if (u.retired) continue;
      add(u.name, u.wild ? 'Monster' : u.heroSlot ? (u.named ? 'Champion' : 'Generic champion') + (f ? ' · ' + f.name : '') : u.super ? 'Super unit' + (f ? ' · ' + f.name : '') : f ? (u.unique ? 'Unique unit' : 'Unit') + ' · ' + f.name : 'Unit class', 'unit', id, null, bc && !u.super ? SL.UNITS[bc].name : '', u.faction ? (u.unique || u.super ? 3 : 0) : 3);
    }
    for (const k in SL.ABILITIES) if (k !== 'carry') add(SL.ABILITIES[k].name, 'Ability', 'abilities', null, 'ab-' + k, SL.ABILITIES[k].desc, 3);
    for (const k in SL.TECHS) {
      const t = SL.TECHS[k];
      if (t.faction) add(t.name, 'Exclusive tech · ' + fname(t.faction), 'faction', t.faction, 'ex-' + k, t.desc, 2);
      else if (SL.BRANCHES[t.branch]) add(t.name, 'Technology · ' + SL.BRANCHES[t.branch].name, 'techs', null, 't-' + k, t.desc, 3);
      else add(t.name, 'Ascension research', 'ascension', null, null, t.desc, 3); // the four beyond the tree have no branch
    }
    const seen = new Set();
    for (const f of SL.FACTION_LIST) { const T = SL.treeFor(f.id); for (const k in T.names) { const t = SL.TECHS[k]; if (!t || t.faction || T.names[k] === t.name || seen.has(T.names[k])) continue; seen.add(T.names[k]); add(T.names[k], famName(f.cat) + ' name for ' + t.name, 'techs', null, 't-' + k, '', 1); } }
    for (const k in SL.TRAITS) add(SL.TRAITS[k].name, 'Trait', 'traits', null, 'tr-' + k, SL.TRAITS[k].desc, 3);
    for (const k in SL.PERSONAS) if (!SL.PERSONAS[k].legacy) add(SL.PERSONAS[k].name, 'Personality', 'ai', null, 'pz-' + k, SL.PERSONAS[k].desc, 3);
    for (const f of SL.FACTION_LIST) { const w = SL.WONDERS[f.id]; if (w) add(w.name, 'Wonder · ' + f.name, 'faction', f.id, 'wonder', (SL.WONDER_BONUS[w.bonus] || {}).desc, 2); }
    for (const k in SL.CAMPS) add(SL.CAMPS[k].name, 'Camp', 'wilds', null, 'camp-' + k, '', 2);
    for (const k in SL.BUILDINGS) add(SL.BUILDINGS[k].name, 'Building', 'tiles', null, 'b-' + k, '', 3);
    for (const k in SL.HARVEST) add(SL.HARVEST[k].name, 'Harvest', 'tiles', null, 'hv-' + k, '', 2);
    for (const k in SL.REWARDS) add(SL.REWARDS[k].name, 'City reward', 'cities', null, 'level-rewards', SL.REWARDS[k].desc, 2);
    for (const k in SL.CITY_UPGRADES) add(SL.CITY_UPGRADES[k].name, 'City upgrade', 'cities', null, 'up-' + k, SL.CITY_UPGRADES[k].desc, 2);
    for (const k in SL.PROMOTIONS) add(SL.PROMOTIONS[k].name, 'Promotion', 'promotions', null, 'pr-' + k, SL.PROMOTIONS[k].desc, 2);
    for (const k in SL.BOATS) add(SL.BOATS[k].name, 'Boat', 'naval', null, 'boat-' + k, '', 2);
    for (const fid in SL.VERSE_BOATS || {}) for (const k in SL.VERSE_BOATS[fid]) { const b = SL.VERSE_BOATS[fid][k]; add(b.name, 'Craft · ' + fname(fid), 'verse-' + SL.FACTIONS[fid].verse, null, 'boat-' + fid + '-' + k, b.role, 3); }
    for (const f of ((SL.Feats && SL.Feats.list) || [])) add(f.name, 'Achievement', 'achievements', null, null, f.desc, 2);
    for (const f of SL.FACTION_LIST) for (const i of SL.LEGENDARY_IDX) { const s = SL.getSkin(f.id, i); add(s.name, 'Legendary skin · ' + f.name, 'faction', f.id, 'skins', '', 1); }
    return ix;
  }
  function find(q, loose) {
    index = index || buildIndex();
    let words = q.toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    // nothing found: match word stems instead ("treachery" finds "treacherous")
    if (loose) words = words.map(w => w.length > 5 ? w.slice(0, Math.max(5, w.length - 3)) : w);
    const res = [];
    for (const e of index) {
      if (!words.every(w => e.x.includes(w))) continue;
      const q0 = words.join(' ');
      let s = e.w;
      if (e.t === q0) s += 100; else if (e.t.startsWith(q0)) s += 60; else if (e.t.split(/[\s-]+/).some(w => w.startsWith(words[0]))) s += 40; else if (e.t.includes(q0)) s += 30;
      res.push([s, e]);
    }
    res.sort((a, b) => b[0] - a[0] || a[1].title.length - b[1].title.length);
    if (!res.length && !loose) return find(q, true);
    return res.slice(0, 80).map(r => r[1]);
  }
  function snippet(e, q) {
    const i = e.x.indexOf(q.toLowerCase().split(/\s+/)[0], e.title.length);
    if (i < 0 || e.x.length <= e.title.length + 1) return '';
    let s = Math.max(e.title.length + 1, i - 50);
    const sp = e.raw.lastIndexOf(' ', s); if (sp > e.title.length && i - sp < 70) s = sp + 1; // start on a word
    const end = s + 150, cut = end < e.raw.length;
    return (s > e.title.length + 1 ? '…' : '') + e.raw.slice(s, end).replace(/^[\s·]+/, '').trim() + (cut ? '…' : '');
  }
  function showResults(q) {
    const r = find(q);
    body.innerHTML = '';
    const a0 = art(H2('Search: “' + q + '”'),
      r.length ? h('div', { class: 'wk-results' }, r.map(e => h('button', { class: 'wk-res', onclick: () => { search.value = ''; go(e.id, e.arg, e.anchor); } },
        h('div', null, h('b', null, e.title), h('span', { class: 'wk-kind' }, e.kind)), h('div', { class: 'dim wk-small' }, snippet(e, q)))))
        : P(h('span', { class: 'dim' }, 'Nothing found. Try a unit, faction, tech, trait or rule name.')));
    body.append(a0); body.scrollTop = 0;
    return r;
  }

  // ================= navigation =================
  function jump(anchor) {
    const el = anchor && body.querySelector('#wk-' + CSS.escape(anchor));
    if (!el) { body.scrollTop = 0; return; }
    el.scrollIntoView({ block: 'start' });
    el.classList.remove('wk-flash'); void el.offsetWidth; el.classList.add('wk-flash');
  }
  function go(id, arg, anchor, opt) {
    opt = opt || {};
    if (!PAGE[id]) id = 'home';
    if (cur && !opt.back && !(cur.id === id && cur.arg === arg)) hist.push(cur);
    if (hist.length > 60) hist.shift();
    cur = { id, arg: arg || null };
    if (search && search.value && !opt.keepSearch) search.value = '';
    body.innerHTML = '';
    let el;
    try { el = PAGE[id].render(arg); } catch (e) { console.error(e); el = art(H2('This page could not be shown'), P(String(e && e.message))); }
    body.append(el);
    body.scrollTop = 0;
    if (anchor) requestAnimationFrame(() => jump(anchor));
    for (const b of side.querySelectorAll('button[data-p]')) b.classList.toggle('on', b.dataset.p === id || (id === 'faction' && b.dataset.p === 'factions') || (id === 'unit' && b.dataset.p === 'units'));
    backBtn.disabled = !hist.length;
    root.classList.remove('side-open');
    if (standalone && !opt.fromHash) { const hs = hashOf(cur) + (anchor ? '/' + anchor : ''); if (location.hash !== hs) history.replaceState(null, '', hs); }
  }
  Wk.go = go;
  const hashOf = c => c ? '#' + c.id + (c.arg ? '/' + c.arg : '') : '';
  const isApp = () => typeof navigator !== 'undefined' && /Electron/i.test(navigator.userAgent);
  // its own tab works wherever wiki.html sits next to the game: the browser zip, a web host, the desktop app
  const canTab = () => typeof location !== 'undefined' && /^(https?|file):$/.test(location.protocol) && !/srcdoc/.test(location.href);
  let backBtn = null;
  function back() { const p = hist.pop(); if (p) go(p.id, p.arg, null, { back: true }); }

  function build() {
    root = h('div', { id: 'wiki', class: 'hidden' });
    backBtn = h('button', { class: 'wk-ib', title: 'Back', onclick: back }, '←');
    let timer = 0;
    search = h('input', { class: 'wk-search', type: 'search', placeholder: 'Search units, factions, techs, rules…', 'aria-label': 'Search the wiki',
      oninput: () => { clearTimeout(timer); timer = setTimeout(() => { const q = search.value.trim(); if (q.length >= 2) showResults(q); else if (!q && cur) go(cur.id, cur.arg, null, { back: true }); }, 140); },
      onkeydown: e => { if (e.key === 'Enter') { clearTimeout(timer); const r = find(search.value.trim()); if (r[0]) { search.value = ''; go(r[0].id, r[0].arg, r[0].anchor); } } } });
    side = h('nav', { class: 'wk-side' });
    let grp = null;
    for (const p of PAGES) {
      if (p.hidden) continue;
      if (p.group !== grp) { grp = p.group; side.append(h('div', { class: 'grp' }, grp)); }
      side.append(h('button', { 'data-p': p.id, onclick: () => go(p.id) }, h('span', { class: 'ic' }, p.icon), p.title));
    }
    body = h('main', { class: 'wk-body' });
    root.append(
      h('header', { class: 'wk-top' },
        h('button', { class: 'wk-ib wk-menu', title: 'Contents', onclick: () => root.classList.toggle('side-open') }, '☰'),
        backBtn,
        h('div', { class: 'wk-logo', onclick: () => go('home') }, '📖 ', h('span', null, 'Shardlands Wiki')),
        search,
        standalone ? h('a', { class: 'btn small', href: 'index.html', title: 'Play Shardlands' }, '▶ Play') : null,
        !standalone && canTab() ? h('a', { class: 'wk-ib wk-ext', href: 'wiki.html', target: '_blank', rel: 'noopener', title: isApp() ? 'Open the wiki in your web browser' : 'Open the wiki in its own tab', onclick: e => { e.currentTarget.href = 'wiki.html' + hashOf(cur); } }, '↗') : null,
        standalone ? null : h('button', { class: 'btn small wk-close', title: 'Close (Esc)', onclick: Wk.close }, '✕ Close')),
      h('div', { class: 'wk-main' }, side, body));
    document.body.append(root);
    // keys typed while the wiki is open never reach the game underneath: the wiki's own fields see
    // them first, then this stops them on the document, before the game's window listener
    document.addEventListener('keydown', e => {
      if (!Wk.isOpen()) return;
      if (e.key === 'Escape') {
        e.preventDefault(); e.stopPropagation();
        if (search.value) { search.value = ''; if (cur) go(cur.id, cur.arg, null, { back: true }); }
        else if (!standalone) Wk.close();
        return;
      }
      if (e.key === 'F1') e.preventDefault();
      if ((e.key === '/' || (e.key === 'f' && (e.ctrlKey || e.metaKey))) && document.activeElement !== search) { e.preventDefault(); search.focus(); }
      e.stopPropagation();
    });
  }

  Wk.isOpen = () => !!root && !root.classList.contains('hidden');
  Wk.open = function (id, arg, anchor) {
    if (!root) build();
    const was = Wk.isOpen();
    root.classList.remove('hidden');
    document.body.classList.add('wiki-open');
    if (id || !cur) go(id || 'home', arg, anchor);
    if (!was && SL.sfx) SL.sfx('click');
  };
  Wk.close = function () {
    if (!root) return;
    root.classList.add('hidden');
    document.body.classList.remove('wiki-open');
    if (SL.main && SL.main.view) SL.main.view._bl = null;
  };
  // the wiki as a page of its own (wiki.html)
  Wk.page = function () {
    standalone = true;
    build();
    root.classList.add('standalone');
    const fromHash = () => { const [id, arg, anchor] = decodeURIComponent(location.hash.slice(1)).split('/'); go(id || 'home', arg || null, anchor || null, { fromHash: true }); };
    root.classList.remove('hidden');
    document.body.classList.add('wiki-open');
    fromHash();
    window.addEventListener('hashchange', fromHash);
  };
  Wk.pages = () => PAGES.map(p => p.id);
  Wk.search = q => find(q).map(e => ({ title: e.title, kind: e.kind, id: e.id, arg: e.arg, anchor: e.anchor }));
})(globalThis.SL = globalThis.SL || {});
