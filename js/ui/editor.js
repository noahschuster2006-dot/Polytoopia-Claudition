/* World editor: paint terrain/resources/features/biomes, place starts, cities and units; save/load/export; play the map. */
(function (SL) {
  'use strict';
  const W = SL.W, h = W.h, G = SL.G, U = SL.U;
  const E = SL.Editor = {};
  let m = null, eg = null, tool = 'field', slot = 0, brush = 0, unitType = 'warrior', biomeF = null, slots = [];
  const SLOT_N = 16;

  E.active = () => SL.main.mode === 'editor';
  function blank(size, type) {
    const fac = U.shuffle(Math.random, SL.FACTION_LIST.map(f => f.id)).slice(0, 4);
    if (type === 'blank') {
      const tiles = []; for (let i = 0; i < size * size; i++) tiles.push(SL.newTile(fac[0]));
      return { name: 'Untitled', w: size, h: size, tiles, starts: [], extraCities: [], extraUnits: [] };
    }
    const gm = SL.genMap({ size, type, factions: fac, seed: (Math.random() * 1e9) | 0 });
    return { name: 'Untitled', w: size, h: size, tiles: gm.tiles, starts: gm.starts, extraCities: [], extraUnits: [] };
  }
  function ensureSlots() { for (let i = 0; i < SLOT_N; i++) if (!slots[i]) slots[i] = { faction: SL.FACTION_LIST[(i * 7) % 60].id }; }
  function rebuild() {
    ensureSlots();
    for (const [i, [x, y]] of m.starts.entries()) { const t = m.tiles[y * m.w + x]; if (t && !slots[i].fixed) slots[i].faction = t.biome; }
    eg = { map: { w: m.w, h: m.h, tiles: m.tiles }, players: slots.map((s, i) => ({ id: i, faction: s.faction, skin: 0, human: false, alive: true, team: i, techs: {}, explored: new Array(m.w * m.h).fill(1), stars: 0, academy: 0, name: 'Slot ' + (i + 1) })),
      cities: [], units: [], current: -1, nextId: 1, events: [], log: [], rs: 1, turn: 1 };
    for (const t of m.tiles) { t.city = -1; t.terr = -1; }
    const mk = (x, y, owner, cap, lvl) => { const c = { id: eg.nextId++, x, y, owner, founder: owner, capital: cap, name: cap ? 'Start ' + (owner + 1) : 'City', level: lvl || 1, pop: 0, border: 1, walls: false, workshop: 0, park: 0, pending: [], upgrades: {} }; eg.cities.push(c); m.tiles[y * m.w + x].city = c.id; G.claim(eg, c); };
    m.starts.forEach(([x, y], i) => mk(x, y, i, true));
    for (const c of m.extraCities) mk(c.x, c.y, c.owner, false, c.level);
    for (const u of m.extraUnits) { if (!SL.UNITS[u.type]) continue; const o = { id: eg.nextId++, type: u.type, owner: u.owner, x: u.x, y: u.y, hp: 1, promos: [], boat: null, xp: 0, frozen: 0, poison: 0 }; if (G.isWater(m.tiles[u.y * m.w + u.x])) o.boat = 'skiff'; o.hp = G.stats(eg, o).maxHp; eg.units.push(o); }
    SL.main.view.setGame(eg, null); SL.main.view.sound = false;
    SL.main.view._bl = null;
  }

  E.open = function (map) {
    SL.main.setMode('editor');
    W.show(null); W.closeModal();
    m = map ? U.deepCopy(map) : blank(16, 'continents');
    slots = map && map.slots ? map.slots.map(s => ({ ...s })) : [];
    rebuild();
    SL.main.view.fit();
    buildUI();
  };
  function setTool(t) { tool = t; buildUI(); }
  const TOOLS = [
    ['pan', '✋ Pan'], ['field', 'Field'], ['forest', 'Forest'], ['mountain', 'Mountain'], ['water', 'Shallow'], ['ocean', 'Ocean'],
    ['fruit', 'Fruit'], ['crop', 'Crop'], ['game', 'Game'], ['ore', 'Ore'], ['fish', 'Fish'], ['leviathan', 'Leviathan'],
    ['village', 'Village'], ['ruin', 'Ruin'], ['camp', '⛺ Camp'], ['road', 'Road'], ['start', '♛ Start'], ['city', 'City'], ['unit', 'Unit'], ['biome', 'Biome'], ['erase', 'Erase'],
  ];
  function buildUI() {
    const hud = document.getElementById('hud'); hud.classList.remove('hidden'); hud.innerHTML = '';
    const nameIn = h('input', { type: 'text', value: m.name, style: 'width:160px' }); nameIn.oninput = () => m.name = nameIn.value;
    hud.append(h('div', { class: 'edtop' },
      h('button', { class: 'btn small', onclick: () => W.confirm('Leave the editor? Unsaved changes are lost.', () => { hud.classList.add('hidden'); SL.Menus.main(); }) }, '← Menu'),
      nameIn,
      h('button', { class: 'btn small', onclick: newDialog }, 'New'),
      h('button', { class: 'btn small', onclick: () => { m.slots = slots; if (SL.maps.put(m.name, m)) W.toast('Map saved: ' + m.name); } }, 'Save'),
      h('button', { class: 'btn small', onclick: loadDialog }, 'Load'),
      h('button', { class: 'btn small', onclick: exportDialog }, 'Export'),
      h('button', { class: 'btn small', onclick: importDialog }, 'Import'),
      SL.MapCode ? h('button', { class: 'btn small gold', onclick: shareDialog }, '🔗 Share code') : null,
      SL.MapCode ? h('button', { class: 'btn small', onclick: codeDialog }, 'Enter code') : null,
      h('span', { class: 'grow' }),
      h('span', { class: 'chip' }, m.w + '×' + m.h + ' · ' + m.starts.length + ' starts'),
      h('button', { class: 'btn gold small', onclick: playDialog }, '▶ Play Map')));
    const pane = h('div', { class: 'edpanel panel' });
    pane.append(h('b', null, 'Tools'), h('div', { class: 'tools' }, TOOLS.map(([k, n]) => h('button', { class: tool === k ? 'on' : '', onclick: () => setTool(k) }, n))));
    pane.append(h('b', null, 'Brush'), W.seg([[0, '1 tile'], [1, '3×3']], brush, v => brush = v));
    if (['start', 'city', 'unit'].includes(tool)) {
      pane.append(h('b', null, 'Player slot'), W.seg([...Array(SLOT_N).keys()].map(i => [i, String(i + 1)]), slot, v => { slot = v; buildUI(); }));
      pane.append(h('div', { class: 'dim', style: 'font-size:12px' }, 'Slot ' + (slot + 1) + ': ' + SL.FACTIONS[slots[slot].faction].name));
    }
    if (tool === 'unit') {
      const sel = h('select', null, SL.rosterFor(slots[slot].faction).concat([SL.FACTIONS[slots[slot].faction].superUnit.id]).map(t => h('option', { value: t, selected: t === unitType }, SL.UNITS[t].name)));
      sel.onchange = () => unitType = sel.value;
      if (!SL.rosterFor(slots[slot].faction).includes(unitType)) unitType = 'warrior';
      pane.append(h('b', null, 'Unit type'), sel);
    }
    if (tool === 'biome') {
      const sel = h('select', null, SL.FACTION_LIST.map(f => h('option', { value: f.id, selected: f.id === biomeF }, f.name)));
      if (!biomeF) biomeF = SL.FACTION_LIST[0].id;
      sel.onchange = () => biomeF = sel.value;
      pane.append(h('b', null, 'Paint environment of'), sel, h('div', { class: 'dim', style: 'font-size:12px' }, 'Each faction has its own ground colours, trees and mountains.'));
    }
    pane.append(h('div', { class: 'dim', style: 'font-size:12px' }, 'Tap or drag to paint. Use ✋ Pan (or right-drag) to move the camera, scroll/pinch to zoom. Starts become each player\'s capital; their faction follows the biome under them unless set in Play Map.'));
    hud.append(pane);
  }
  function paintAt(x, y) {
    if (!m || x < 0 || y < 0 || x >= m.w || y >= m.h) return;
    const cells = brush ? U.area(x, y, 1, m.w, m.h) : [[x, y]];
    let changed = false;
    for (const [a, b] of cells) changed = paintOne(a, b) || changed;
    if (changed) rebuild();
  }
  function paintOne(x, y) {
    const t = m.tiles[y * m.w + x];
    const isStart = m.starts.some(([a, b]) => a === x && b === y);
    const fixRes = () => {
      const ok = { fruit: 'field', crop: 'field', game: 'forest', ore: 'mountain', fish: 'water', leviathan: 'ocean' };
      if (t.res && ok[t.res] !== t.t) t.res = null;
      if (t.t !== 'field') { t.village = false; }
      if (G.isWater(t)) { t.road = false; if (t.imp && t.imp !== 'port') t.imp = null; } else if (t.imp === 'port') t.imp = null;
    };
    switch (tool) {
      case 'field': case 'forest': case 'mountain': case 'water': case 'ocean':
        if (isStart && tool !== 'field') return false;
        t.t = tool; fixRes(); return true;
      case 'fruit': case 'crop': case 'game': case 'ore': case 'fish': case 'leviathan':
        if (isStart) return false;
        t.t = { fruit: 'field', crop: 'field', game: 'forest', ore: 'mountain', fish: 'water', leviathan: 'ocean' }[tool]; t.res = tool; t.village = false; t.imp = null; return true;
      case 'village': if (isStart) return false; t.t = 'field'; t.res = null; t.imp = null; t.village = true; t.ruin = false; t.camp = false; return true;
      case 'ruin': if (isStart || t.village) return false; t.ruin = !t.ruin; return true;
      case 'camp': if (isStart || t.village || !(t.t === 'field' || t.t === 'forest')) return false; t.camp = !t.camp; t.res = null; return true;
      case 'road': if (!G.isLand(t)) return false; t.road = !t.road; return true;
      case 'biome': t.biome = biomeF || t.biome; return true;
      case 'erase':
        m.starts = m.starts.filter(([a, b]) => !(a === x && b === y));
        m.extraCities = m.extraCities.filter(c => !(c.x === x && c.y === y));
        m.extraUnits = m.extraUnits.filter(u => !(u.x === x && u.y === y));
        t.res = null; t.imp = null; t.village = false; t.ruin = false; t.road = false; t.camp = false; return true;
      case 'start': {
        if (slot > m.starts.length) { W.toast('Place start ' + (m.starts.length + 1) + ' first'); return false; }
        m.extraCities = m.extraCities.filter(c => !(c.x === x && c.y === y));
        m.starts = m.starts.filter(([a, b]) => !(a === x && b === y));
        if (slot < m.starts.length) m.starts[slot] = [x, y]; else m.starts.push([x, y]);
        t.t = 'field'; t.res = null; t.village = false; t.ruin = false; t.imp = null;
        slot = Math.min(SLOT_N - 1, m.starts.length); buildUI(); return true;
      }
      case 'city': {
        if (isStart || !G.isLand(t)) return false;
        if (slot >= m.starts.length) { W.toast('Slot ' + (slot + 1) + ' has no start yet'); return false; }
        const ex = m.extraCities.find(c => c.x === x && c.y === y);
        if (ex) ex.level = ex.level % 5 + 1; else m.extraCities.push({ x, y, owner: slot, level: 1 });
        t.t = 'field'; t.res = null; t.village = false; t.imp = null; return true;
      }
      case 'unit': {
        if (slot >= m.starts.length) { W.toast('Slot ' + (slot + 1) + ' has no start yet'); return false; }
        m.extraUnits = m.extraUnits.filter(u => !(u.x === x && u.y === y));
        if (t.t === 'mountain' || t.t === 'ocean') return false;
        m.extraUnits.push({ x, y, owner: slot, type: unitType }); return true;
      }
    }
    return false;
  }
  let painting = false;
  E.pointerDown = (sx, sy, btn) => { if (tool === 'pan' || btn !== 0) return false; painting = true; const [x, y] = SL.main.view.pickTile(sx, sy); paintAt(x, y); return true; };
  E.pointerMove = (sx, sy) => { if (!painting) return false; if (['start', 'city', 'unit', 'ruin', 'road', 'camp'].includes(tool)) return true; const [x, y] = SL.main.view.pickTile(sx, sy); paintAt(x, y); return true; };
  E.pointerUp = () => { painting = false; };

  function newDialog() {
    let size = 16, type = 'continents';
    W.modal(h('div', { class: 'mbox panel' }, h('h2', null, 'New map'),
      h('div', { class: 'form' }, h('b', null, 'Size'), W.seg(Object.entries(SL.MAP_SIZES).map(([k, n]) => [n, n + '²']), size, v => size = v),
        h('b', null, 'Start from'), W.seg([['blank', 'Blank land'], ...Object.entries(SL.MAP_TYPES).map(([k, t]) => [k, t.name])], type, v => type = v)),
      h('div', { class: 'row', style: 'justify-content:center' }, h('button', { class: 'btn', onclick: W.closeModal }, 'Cancel'), h('button', { class: 'btn primary', onclick: () => { W.closeModal(); m = blank(size, type); slots = []; rebuild(); SL.main.view.fit(); buildUI(); } }, 'Create'))));
  }
  function loadDialog() {
    const list = SL.maps.list();
    W.modal(h('div', { class: 'mbox panel' }, h('h2', null, 'Load map'),
      list.length ? h('div', { class: 'col scroll', style: 'max-height:50vh' }, list.map(n => h('div', { class: 'row' }, h('b', { class: 'grow' }, n), h('button', { class: 'btn small primary', onclick: () => { const mm = SL.maps.load(n); if (mm) { W.closeModal(); E.open(mm); } } }, 'Open'), h('button', { class: 'btn small danger', onclick: () => { SL.maps.del(n); loadDialog(); } }, '✕')))) : h('div', { class: 'dim' }, 'No saved maps yet.'),
      h('button', { class: 'btn', onclick: W.closeModal }, 'Close')));
  }
  function serial() {
    const tiles = m.tiles.map(t => [t.t[0] + (t.t === 'ocean' ? 'c' : ''), t.res || '', t.imp || '', t.road ? 1 : 0, t.village ? 1 : 0, t.ruin ? 1 : 0, t.biome, t.camp ? 1 : 0]);
    return JSON.stringify({ shardlandsMap: 1, name: m.name, w: m.w, h: m.h, tiles, starts: m.starts, extraCities: m.extraCities, extraUnits: m.extraUnits, slots });
  }
  function deserial(txt) {
    const o = JSON.parse(txt);
    if (!o.shardlandsMap) throw new Error('Not a Shardlands map');
    const T = { f: 'field', o: 'forest', m: 'mountain', w: 'water', oc: 'ocean' };
    const code = c => c === 'oc' ? 'ocean' : c === 'f' ? 'field' : c === 'm' ? 'mountain' : c === 'w' ? 'water' : 'forest';
    const tiles = o.tiles.map(a => Object.assign(SL.newTile(SL.FACTIONS[a[6]] ? a[6] : SL.FACTION_LIST[0].id), { t: code(a[0]), res: a[1] || null, imp: a[2] || null, road: !!a[3], village: !!a[4], ruin: !!a[5], camp: !!a[7] }));
    return { name: o.name, w: o.w, h: o.h, tiles, starts: o.starts, extraCities: o.extraCities || [], extraUnits: o.extraUnits || [], slots: o.slots };
  }
  function exportDialog() {
    const ta = h('textarea', { readonly: true }); ta.value = serial();
    W.modal(h('div', { class: 'mbox panel' }, h('h2', null, 'Export map'), h('div', { class: 'dim' }, 'Copy this text to share your map, or download it as a file.'), ta,
      h('div', { class: 'row', style: 'justify-content:center' }, h('button', { class: 'btn', onclick: () => { ta.select(); try { navigator.clipboard.writeText(ta.value); W.toast('Copied'); } catch (e) { document.execCommand('copy'); } } }, 'Copy'),
        h('button', { class: 'btn', onclick: () => { const a = h('a', { href: URL.createObjectURL(new Blob([ta.value], { type: 'application/json' })), download: (m.name || 'map') + '.shardmap.json' }); a.click(); } }, 'Download'), h('button', { class: 'btn primary', onclick: W.closeModal }, 'Done'))));
  }
  function shareDialog() {
    const ta = h('textarea', { readonly: true, style: 'height:110px;font-family:monospace;font-size:12px;word-break:break-all' }); ta.value = 'Packing…';
    const info = h('div', { class: 'dim' }, '');
    W.modal(h('div', { class: 'mbox panel' }, h('h2', null, '🔗 Map share code'), h('div', { class: 'dim' }, 'Send this code to a friend. They paste it in World Editor → Enter code.'), ta, info,
      h('div', { class: 'row', style: 'justify-content:center' }, h('button', { class: 'btn', onclick: () => { ta.select(); try { navigator.clipboard.writeText(ta.value); W.toast('Code copied'); } catch (e) { document.execCommand('copy'); } } }, 'Copy'), h('button', { class: 'btn primary', onclick: W.closeModal }, 'Done'))));
    m.slots = slots;
    SL.MapCode.encode(m, slots).then(code => { ta.value = code; info.textContent = code.length + ' characters · ' + m.w + '×' + m.h + ' · ' + m.starts.length + ' starts'; }).catch(e => { ta.value = 'Could not pack the map: ' + e.message; });
  }
  function codeDialog() {
    const ta = h('textarea', { placeholder: 'Paste a map code (SL1…)', style: 'height:110px;font-family:monospace;font-size:12px' });
    W.modal(h('div', { class: 'mbox panel' }, h('h2', null, 'Enter map code'), ta,
      h('div', { class: 'row', style: 'justify-content:center' }, h('button', { class: 'btn', onclick: W.closeModal }, 'Cancel'), h('button', { class: 'btn primary', onclick: () => {
        SL.MapCode.decode(ta.value).then(mm => { W.closeModal(); E.open(mm); W.toast('Loaded ' + mm.name); }).catch(e => W.toast('Code failed: ' + e.message));
      } }, 'Open'))));
  }
  E.share = shareDialog;
  function importDialog() {
    const ta = h('textarea', { placeholder: 'Paste map text here…' });
    const file = h('input', { type: 'file', accept: '.json,application/json' });
    file.onchange = async () => { ta.value = await file.files[0].text(); };
    W.modal(h('div', { class: 'mbox panel' }, h('h2', null, 'Import map'), ta, file,
      h('div', { class: 'row', style: 'justify-content:center' }, h('button', { class: 'btn', onclick: W.closeModal }, 'Cancel'), h('button', { class: 'btn primary', onclick: () => { try { const mm = deserial(ta.value); W.closeModal(); E.open(mm); W.toast('Imported ' + mm.name); } catch (e) { W.toast('Import failed: ' + e.message); } } }, 'Import'))));
  }
  function playDialog() {
    if (m.starts.length < 2) { W.toast('Place at least 2 ♛ Start tiles'); return; }
    let me = 0, difficulty = 'normal', mode = 'domination';
    const n = m.starts.length;
    const list = h('div', { class: 'col' });
    const render = () => {
      list.innerHTML = '';
      for (let i = 0; i < n; i++) {
        const sel = h('select', null, SL.FACTION_LIST.map(f => h('option', { value: f.id, selected: f.id === slots[i].faction }, f.name)));
        sel.onchange = () => { slots[i].faction = sel.value; slots[i].fixed = true; render(); };
        list.append(h('div', { class: 'row' }, h('button', { class: 'act', onclick: () => { me = i; render(); } }, i === me ? '👤 You' : '🤖 AI'), h('b', null, 'Start ' + (i + 1)), sel));
      }
    };
    render();
    W.modal(h('div', { class: 'mbox panel' }, h('h2', null, 'Play this map'), list,
      h('div', { class: 'form' }, h('b', null, 'Mode'), W.seg(Object.entries(G.MODES).filter(([k]) => k !== 'creative').map(([k, v]) => [k, v.name]), mode, v => mode = v),
        h('b', null, 'Difficulty'), W.seg(Object.entries(G.DIFFICULTY).map(([k, d]) => [k, d.name]), difficulty, v => difficulty = v)),
      h('div', { class: 'row', style: 'justify-content:center' }, h('button', { class: 'btn', onclick: W.closeModal }, 'Cancel'), h('button', { class: 'btn gold', onclick: () => {
        const facs = []; const players = [];
        for (let i = 0; i < n; i++) { let f = slots[i].faction; if (facs.includes(f)) f = SL.FACTION_LIST.find(x => !facs.includes(x.id)).id; facs.push(f); players.push({ faction: f, human: i === me, skin: i === me ? Math.max(0, ...(SL.profile.unlocked[f] || [0])) : 0 }); }
        const map = { w: m.w, h: m.h, tiles: U.deepCopy(m.tiles).map(t => Object.assign(t, { city: -1, terr: -1 })), starts: m.starts, extraCities: m.extraCities, extraUnits: m.extraUnits };
        W.closeModal(); document.getElementById('hud').innerHTML = '';
        SL.GameUI.start(G.newGame({ mode, difficulty, players, map, mapType: 'custom' }));
      } }, 'Start ▶'))));
  }
})(globalThis.SL = globalThis.SL || {});
