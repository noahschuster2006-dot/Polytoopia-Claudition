/* DOM + preview helpers shared by menus, HUD and editor. */
(function (SL) {
  'use strict';
  const W = SL.W = {};
  W.h = function (tag, attrs, ...kids) {
    const e = document.createElement(tag);
    if (attrs) for (const k in attrs) {
      const v = attrs[k];
      if (v == null || v === false) continue;
      if (k === 'class') e.className = v; else if (k === 'style') e.style.cssText = v;
      else if (k.startsWith('on')) e.addEventListener(k.slice(2), ev => { if (k === 'onclick') SL.sfx('click'); v(ev); });
      else if (k === 'html') e.innerHTML = v; else e.setAttribute(k, v === true ? '' : v);
    }
    for (const c of kids.flat()) if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(String(c)));
    return e;
  };
  const h = W.h;
  W.screen = () => document.getElementById('screen');
  W.show = function (el) { const s = W.screen(); s.innerHTML = ''; if (el) s.append(el); };
  W.modal = function (el, onClose) {
    const m = document.getElementById('modal');
    m.innerHTML = ''; m.classList.remove('hidden');
    m.append(el);
    m.onclick = e => { if (e.target === m && onClose !== false) { W.closeModal(); onClose && onClose(); } };
  };
  W.closeModal = () => { const m = document.getElementById('modal'); m.classList.add('hidden'); m.innerHTML = ''; };
  // pop-up news: repeats merge into a count, at most three show at once, and the rest fold into the log
  W.feed = null; W.onMore = null; // the game sets these: where news is recorded, and how to open the log
  const NOLOG = /^(Not |All units|Could not|Save|💾|Game loaded|Code|Copied|Import|Loaded|Map saved|Place |Slot |Add at least|Click a|Progress reset|🔒|⚔ Realistic Army|Demand sent|⏳)/;
  W.toast = function (text, opt) {
    text = SL.U.tidy(text);
    const box = document.getElementById('toasts'); if (!box) return;
    if (W.feed && !(opt && opt.nolog) && !NOLOG.test(String(text))) W.feed(String(text));
    const live = () => [...box.querySelectorAll('.toast:not(.more)')];
    const expire = (t, ms) => { clearTimeout(t._tm); t._tm = setTimeout(() => t.remove(), ms); };
    const same = live().find(t => t.dataset.txt === String(text));
    if (same) { // the same news again: count it, and keep it up a little longer
      const n = (+same.dataset.n || 1) + 1; same.dataset.n = n; same.querySelector('.tn').textContent = '×' + n;
      same.style.animation = 'none'; void same.offsetWidth; same.style.animation = ''; expire(same, 3300); return;
    }
    const t = h('div', { class: 'toast', 'data-txt': String(text) }, h('span', null, text), h('b', { class: 'tn' }));
    box.append(t); expire(t, 3300);
    const now = live();
    if (now.length > 3) {
      const gone = now.slice(0, now.length - 3); gone.forEach(x => x.remove());
      let more = box.querySelector('.toast.more');
      if (!more) { more = h('div', { class: 'toast more', onclick: () => { more.remove(); W.onMore && W.onMore(); } }); box.prepend(more); }
      more.dataset.n = (+more.dataset.n || 0) + gone.length;
      more.textContent = '📜 ' + more.dataset.n + ' more ' + (W.onMore ? '· open the log' : '');
      expire(more, 4200);
    }
  };
  W.confirm = function (text, yes) {
    text = SL.U.tidy(text);
    W.modal(h('div', { class: 'mbox panel' }, h('h2', null, text), h('div', { class: 'row', style: 'justify-content:center' },
      h('button', { class: 'btn', onclick: () => W.closeModal() }, 'Cancel'),
      h('button', { class: 'btn primary', onclick: () => { W.closeModal(); yes(); } }, 'Confirm'))));
  };
  W.seg = function (opts, value, onChange) {
    const box = h('div', { class: 'seg' });
    const render = () => { box.innerHTML = ''; for (const [v, label] of opts) box.append(h('button', { class: v === value ? 'on' : '', onclick: () => { value = v; render(); onChange(v); } }, label)); };
    render(); return box;
  };

  // preview canvases
  W.canvas = function (w, h2, draw) {
    const c = document.createElement('canvas');
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    c.width = w * dpr; c.height = h2 * dpr; c.style.width = w + 'px'; c.style.height = h2 + 'px';
    const ctx = c.getContext('2d'); ctx.scale(dpr, dpr);
    draw(ctx, w, h2);
    return c;
  };
  // animated canvases registry (legendary previews shimmer)
  const live = new Set();
  W.liveCanvas = function (w, h2, draw) {
    const c = W.canvas(w, h2, (ctx) => draw(ctx, w, h2, 0));
    c._draw = draw; c._w = w; c._h = h2; live.add(c);
    return c;
  };
  let lastTick = 0;
  function tick(now) {
    // performance mode: animated previews (the city hub, legendary skins) redraw 12 times a second
    if (SL.Mobile && SL.Mobile.lite && SL.Mobile.lite() && now - lastTick < 80) { requestAnimationFrame(tick); return; }
    lastTick = now;
    for (const c of live) {
      if (!c.isConnected) { if (c._seen) live.delete(c); continue; }
      c._seen = true;
      const ctx = c.getContext('2d'); const dpr = c.width / c._w;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, c._w, c._h);
      c._draw(ctx, c._w, c._h, now / 1000);
    }
    requestAnimationFrame(tick);
  }
  if (typeof requestAnimationFrame !== 'undefined') requestAnimationFrame(tick);

  const A_BREATH = () => SL.Art.BREATH || 2.73;
  W.unitPreview = function (type, fid, skinIdx, w, h2, opts) {
    opts = opts || {};
    const skin = SL.getSkin(fid, skinIdx || 0);
    const draw = (ctx, cw, ch, t) => {
      if (opts.bg !== false) { const g = ctx.createRadialGradient(cw / 2, ch * 0.75, 2, cw / 2, ch * 0.75, cw * 0.6); g.addColorStop(0, SL.U.rgba(skin.ground, 0.9)); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch); }
      const def = SL.UNITS[type];
      const sc = (opts.scale || 1) * ch / 52 / (def.super ? 1.4 : 1);
      // showcase loop: every few seconds the unit hops and swings its weapon (frames baked once)
      const off = fid.length * 0.37;
      const poseAt = (tt) => { const cyc = (tt + off) % 3.6, pose = {}; if (cyc < 0.55 && !opts.boat) { const k = cyc / 0.55; pose.arm = k < 0.4 ? -1.8 * (k / 0.4) : -1.8 + 3 * Math.min(1, (k - 0.4) / 0.25) * (1 - Math.max(0, (k - 0.65) / 0.35)); pose.hop = Math.sin(k * Math.PI) * 4; pose.lean = k < 0.4 ? -0.15 * k / 0.4 : 0.15 * (1 - k); } return pose; };
      SL.Art.unitLoop(ctx, cw / 2, ch * 0.88, sc, { type, faction: fid, skin, boat: opts.boat }, t, { period: 3.6, frames: 36, poseFn: poseAt, dpr: window.devicePixelRatio || 1 });
    };
    return skin.legendary || opts.live ? W.liveCanvas(w, h2, draw) : W.canvas(w, h2, (c, a, b) => draw(c, a, b, 0));
  };
  W.cityPreview = function (fid, skinIdx, w, h2, level) {
    const skin = SL.getSkin(fid, skinIdx || 0), f = SL.FACTIONS[fid];
    const draw = (ctx, cw, ch, t) => {
      const s = ch / 50;
      SL.Art.drawLandBlock(ctx, cw / 2, ch * 0.6, s, skin.ground, 3, SL.VERSE_TERRAIN && SL.VERSE_TERRAIN[fid]);
      SL.Art.drawCity(ctx, cw / 2, ch * 0.6, s, { style: skin.city || f.city, seed: fid + skinIdx, tree: skin.tree, treeColor: skin.treeColor, level: level || 3, primary: skin.primary, secondary: skin.secondary, capital: true, walls: (level || 3) >= 4, legendary: skin.legendary, aura: skin.aura, deco: skin.deco, t, ground: skin.ground });
    };
    return skin.legendary ? W.liveCanvas(w, h2, draw) : W.canvas(w, h2, (c, a, b) => draw(c, a, b, 0));
  };
  W.skinScene = function (fid, idx, w, h2) {
    const skin = SL.getSkin(fid, idx), f = SL.FACTIONS[fid];
    const parts = [];
    const draw = (ctx, cw, ch, t) => {
      const s = ch / 80;
      const bg = ctx.createLinearGradient(0, 0, 0, ch); bg.addColorStop(0, skin.legendary ? SL.U.rgba(skin.aura, 0.25) : 'rgba(255,255,255,0.04)'); bg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, cw, ch);
      SL.Art.drawLandBlock(ctx, cw * 0.5, ch * 0.62, s * 1.2, skin.ground, 1, SL.VERSE_TERRAIN && SL.VERSE_TERRAIN[fid]);
      SL.Art.drawTree(ctx, cw * 0.14, ch * 0.62, s * 0.9, skin.tree, skin.treeColor);
      SL.Art.drawCity(ctx, cw * 0.62, ch * 0.6, s, { style: skin.city || f.city, seed: fid + ':' + idx, tree: skin.tree, treeColor: skin.treeColor, level: 4, primary: skin.primary, secondary: skin.secondary, capital: true, legendary: skin.legendary, aura: skin.aura, deco: skin.deco, t, ground: skin.ground });
      SL.Art.unitLoop(ctx, cw * 0.33, ch * 0.86, s * 1.25, { type: f.uniqueA.id, faction: fid, skin }, t, { period: A_BREATH(), frames: 12, dpr: window.devicePixelRatio || 1 });
      if (skin.legendary && skin.fx) {
        if (Math.random() < 0.25) parts.push(SL.Art.fxSpawn(skin.fx, cw * 0.45, ch * 0.75, s, skin.aura));
        for (const p of parts) { p.age += 0.016; p.x += (p.vx || 0) * 0.016; p.y += (p.vy || 0) * 0.016; SL.Art.drawParticle(ctx, p, s); }
        while (parts.length && parts[0].age > parts[0].life) parts.shift();
      }
    };
    return skin.legendary ? W.liveCanvas(w, h2, draw) : W.canvas(w, h2, (c, a, b) => draw(c, a, b, 0));
  };
  // any building of a city, civic or production, with an icon
  const CIVIC_ICON = { barracks: '⚔', bastion: '🧱', shipyard: '⚓', sanctum: '✨' };
  W.bDef = k => SL.CITY_UPGRADES[k] ? Object.assign({ icon: CIVIC_ICON[k] || '🏛' }, SL.CITY_UPGRADES[k]) : (SL.buildingDef(k) || { name: k, icon: '🏛' });
  W.abChips = ab => [...ab].filter(a => a !== 'carry').map(a => h('span', { class: 'chip ab', title: SL.ABILITIES[a].desc }, SL.ABILITIES[a].name));
  W.unitStatLine = d => h('div', { class: 'stats' }, 'HP ', h('b', null, d.hp), ' · ATK ', h('b', null, d.atk), ' · DEF ', h('b', null, d.def), ' · MOVE ', h('b', null, d.mv), ' · RANGE ', h('b', null, d.rng), d.cost ? [' · ', h('span', { class: 'star' }), h('b', null, d.cost)] : ' · Super');
})(globalThis.SL = globalThis.SL || {});
