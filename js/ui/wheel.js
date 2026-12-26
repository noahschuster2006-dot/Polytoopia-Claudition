/* Daily Spin: once a day, a wheel of twelve skins from any faction; it lands on one and unlocks it. */
(function (SL) {
  'use strict';
  const W = SL.W, h = W.h, P = SL.profile;
  const TIERS = ['Common', 'Rare', 'Epic', 'Legendary'];
  const WEIGHT = { Common: 46, Rare: 32, Epic: 16, Legendary: 6 }; // chance of landing on each rarity, in %
  const COL = { Common: ['#5aa05a', '#468a48'], Rare: ['#2f86c8', '#2470ae'], Epic: ['#9a4ad0', '#8038b8'], Legendary: ['#f0a020', '#d88410'] };
  const LAYOUT = ['Common', 'Rare', 'Common', 'Epic', 'Common', 'Rare', 'Legendary', 'Rare', 'Common', 'Epic', 'Common', 'Rare'];
  const N = LAYOUT.length, SEG = Math.PI * 2 / N;
  P.wheel = P.wheel || { last: null, won: [] };

  const pad = n => (n < 10 ? '0' : '') + n;
  const dayKey = (d) => { d = d || new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  const Wh = SL.Wheel = {};
  Wh.ready = () => P.wheel.last !== dayKey() && pool().length > 0;
  // time until the next spin (local midnight)
  Wh.nextIn = function () {
    const n = new Date(), m = new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1), s = Math.max(0, Math.round((m - n) / 1000));
    return Math.floor(s / 3600) + 'h ' + pad(Math.floor(s % 3600 / 60)) + 'm ' + pad(s % 60) + 's';
  };
  // every skin still locked, from every faction
  function pool(tier) {
    const out = [];
    for (const f of SL.FACTION_LIST) for (let i = 1; i < SL.SKIN_COUNT; i++) if (!P.isUnlocked(f.id, i) && (!tier || SL.RARITY[i] === tier)) out.push([f.id, i]);
    return out;
  }
  const pickFrom = (a, rnd) => a[Math.floor(rnd() * a.length)];
  // the twelve prizes on the wheel: each slot shows a real skin you could win; a rarity you own
  // everything of is filled from the rest
  function makeSlots(rnd) {
    const taken = new Set(), slots = [];
    for (const tier of LAYOUT) {
      let a = pool(tier).filter(([f, i]) => !taken.has(f + i));
      if (!a.length) a = pool().filter(([f, i]) => !taken.has(f + i));
      if (!a.length) a = pool();
      if (!a.length) break;
      const [fid, idx] = pickFrom(a, rnd); taken.add(fid + idx);
      slots.push({ fid, idx, tier: SL.RARITY[idx] });
    }
    return slots;
  }
  // the result: a rarity by its weight (among the rarities on the wheel), then one slot of it
  function chooseSlot(slots, rnd) {
    const tiers = TIERS.filter(t => slots.some(s => s.tier === t));
    let r = rnd() * tiers.reduce((a, t) => a + WEIGHT[t], 0), tier = tiers[0];
    for (const t of tiers) { r -= WEIGHT[t]; if (r <= 0) { tier = t; break; } }
    const idxs = slots.map((s, i) => i).filter(i => slots[i].tier === tier);
    return pickFrom(idxs, rnd);
  }

  // the wheel's face is drawn once into a canvas and turned each frame
  function bakeFace(slots, R, dpr) {
    const c = document.createElement('canvas'), S = Math.ceil(R * 2 * dpr);
    c.width = c.height = S; const x = c.getContext('2d'); x.scale(dpr, dpr); x.translate(R, R);
    slots.forEach((sl, i) => {
      const a0 = -Math.PI / 2 - SEG / 2 + i * SEG, a1 = a0 + SEG, [c0, c1] = COL[sl.tier];
      const g = x.createRadialGradient(0, 0, R * 0.2, 0, 0, R); g.addColorStop(0, c0); g.addColorStop(1, c1);
      x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, R - 10, a0, a1); x.closePath(); x.fillStyle = g; x.fill();
      x.strokeStyle = 'rgba(255,255,255,0.35)'; x.lineWidth = 2; x.stroke();
      // the slot's face: the faction's head in that skin, and the rarity
      const am = (a0 + a1) / 2, hr = R * 0.6;
      x.save(); x.translate(Math.cos(am) * hr, Math.sin(am) * hr); x.rotate(am + Math.PI / 2);
      try { SL.Art.drawHead(x, 0, 6, R / 80, sl.fid, sl.idx, dpr); } catch (e) { /* a head that fails to draw leaves the slot plain */ }
      x.fillStyle = sl.tier === 'Legendary' ? '#fff6d0' : 'rgba(255,255,255,0.95)'; x.font = '800 ' + Math.round(R * (sl.tier === 'Legendary' ? 0.05 : 0.056)) + 'px system-ui, sans-serif'; x.textAlign = 'center';
      x.shadowColor = 'rgba(0,0,0,0.35)'; x.shadowBlur = 3;
      x.fillText(sl.tier.toUpperCase(), 0, -R * 0.24);
      x.restore();
    });
    // the rim and the hub
    x.beginPath(); x.arc(0, 0, R - 5, 0, Math.PI * 2); x.lineWidth = 10; x.strokeStyle = '#3a2a5a'; x.stroke();
    x.beginPath(); x.arc(0, 0, R - 5, 0, Math.PI * 2); x.lineWidth = 2; x.strokeStyle = '#f2c230'; x.stroke();
    const hub = x.createRadialGradient(-6, -6, 2, 0, 0, R * 0.16); hub.addColorStop(0, '#fff2b0'); hub.addColorStop(1, '#c88a10');
    x.beginPath(); x.arc(0, 0, R * 0.14, 0, Math.PI * 2); x.fillStyle = hub; x.fill(); x.lineWidth = 3; x.strokeStyle = '#7a4a08'; x.stroke();
    x.fillStyle = '#5a3408'; x.font = '900 ' + Math.round(R * 0.1) + 'px system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('✦', 0, 1);
    return c;
  }

  Wh.screen = function (back) {
    back = back || SL.Menus.main;
    const seed = Math.random;
    let slots = makeSlots(seed);
    const R = 210, size = R * 2 + 40, dpr = Math.min(2, window.devicePixelRatio || 1);
    let face = slots.length ? bakeFace(slots, R, dpr) : null;
    const st = { ang: 0, from: 0, to: 0, t0: 0, dur: 5.2, spinning: false, done: false, lastSeg: -1, win: null, flash: 0 };
    const easeOut = k => 1 - Math.pow(1 - k, 4);
    const wheel = W.liveCanvas(size, size, (ctx, cw, ch, t) => {
      const cx = cw / 2, cy = ch / 2;
      if (st.spinning) {
        if (!st.t0) st.t0 = t;
        const k = Math.min(1, (t - st.t0) / st.dur);
        st.ang = st.from + (st.to - st.from) * easeOut(k);
        const seg = Math.floor(((st.ang + SEG / 2) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) / SEG);
        if (seg !== st.lastSeg) { st.lastSeg = seg; SL.sfx('click', 0, 0.35); st.tick = t; }
        if (k >= 1) { st.spinning = false; st.done = true; st.flash = t; finish(); }
      }
      // glow under the wheel
      const gl = ctx.createRadialGradient(cx, cy, R * 0.6, cx, cy, R + 18); gl.addColorStop(0, 'rgba(255,210,90,0)'); gl.addColorStop(1, st.done ? 'rgba(255,210,90,0.35)' : 'rgba(140,110,255,0.25)');
      ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(cx, cy, R + 18, 0, Math.PI * 2); ctx.fill();
      if (face) { ctx.save(); ctx.translate(cx, cy); ctx.rotate(-st.ang); ctx.drawImage(face, -R, -R, R * 2, R * 2); ctx.restore(); }
      // the prize slot lights up under the pointer
      if (st.done) { const k = 0.5 + 0.5 * Math.sin(t * 6); ctx.save(); ctx.translate(cx, cy); ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, R - 10, -Math.PI / 2 - SEG / 2, -Math.PI / 2 + SEG / 2); ctx.closePath(); ctx.fillStyle = 'rgba(255,250,210,' + (0.12 + 0.16 * k) + ')'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(255,230,120,' + (0.6 + 0.4 * k) + ')'; ctx.stroke(); ctx.restore(); }
      // rim lights chase while it spins, and blink on the prize
      for (let i = 0; i < 24; i++) {
        const a = i / 24 * Math.PI * 2, on = st.spinning ? (i + Math.floor(t * 14)) % 3 === 0 : st.done ? Math.floor(t * 4) % 2 === i % 2 : (i + Math.floor(t * 3)) % 4 === 0;
        ctx.beginPath(); ctx.arc(cx + Math.cos(a) * (R - 5), cy + Math.sin(a) * (R - 5), 3.4, 0, Math.PI * 2); ctx.fillStyle = on ? '#fff6c0' : '#8a6a30'; ctx.fill();
      }
      // the pointer at the top, nudged by each slot it passes
      const kick = st.tick != null ? Math.max(0, 1 - (t - st.tick) * 9) : 0;
      ctx.save(); ctx.translate(cx, cy - R + 2); ctx.rotate(-kick * 0.35);
      ctx.beginPath(); ctx.moveTo(-15, -22); ctx.lineTo(15, -22); ctx.lineTo(0, 16); ctx.closePath();
      ctx.fillStyle = '#f2c230'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#6a4008'; ctx.stroke();
      ctx.beginPath(); ctx.arc(0, -14, 4, 0, Math.PI * 2); ctx.fillStyle = '#fff6c0'; ctx.fill(); ctx.restore();
      // confetti for the prize
      if (st.bits) { const dt = st.lt ? Math.min(0.05, t - st.lt) : 0; st.lt = t;
        st.bits = st.bits.filter(b => (b.life -= dt) > 0);
        for (const b of st.bits) { b.vy += 260 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.r += b.vr * dt; ctx.save(); ctx.globalAlpha = Math.min(1, b.life * 2); ctx.translate(b.x, b.y); ctx.rotate(b.r); ctx.fillStyle = b.c; ctx.fillRect(-3, -1.6, 6, 3.2); ctx.restore(); }
        if (!st.bits.length) st.bits = null; }
    });
    wheel.classList.add('wheelcv');
    const odds = h('div', { class: 'wheelodds' }, ...TIERS.map(t => h('span', { class: 'chip r-' + t }, t + ' ' + WEIGHT[t] + '%')));
    const info = h('div', { class: 'wheelinfo' });
    const spinBtn = h('button', { class: 'btn primary wide wheelbtn', onclick: () => spin() }, '🎡 SPIN');
    const timer = h('div', { class: 'dim wheeltimer' });
    const side = h('div', { class: 'wheelside col' },
      h('div', { class: 'dim' }, 'Spin once a day for a free skin from any of the sixty factions. Every slot on the wheel is a skin you do not own yet, so whatever it lands on is new to your collection.'),
      odds, spinBtn, timer, info);
    const refresh = () => {
      if (!slots.length) { spinBtn.disabled = true; spinBtn.textContent = 'Collection complete!'; timer.textContent = 'You own every skin in the game.'; return; }
      const ok = P.wheel.last !== dayKey();
      if (!st.spinning) { spinBtn.disabled = !ok; spinBtn.textContent = ok ? '🎡 SPIN' : '✓ Spun today'; }
      timer.textContent = ok ? (st.spinning ? 'Spinning…' : 'Your free spin is ready!') : 'Next free spin in ' + Wh.nextIn();
    };
    const iv = setInterval(() => { if (!timer.isConnected) { clearInterval(iv); return; } refresh(); }, 1000);
    function spin() {
      if (st.spinning || P.wheel.last === dayKey() || !slots.length) return;
      const target = chooseSlot(slots, seed);
      st.win = slots[target];
      // land on the slot's middle, a little off centre so it feels alive, after five or six turns
      const off = (seed() - 0.5) * SEG * 0.6, cur = ((st.ang % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
      let delta = target * SEG + off - cur; while (delta < 0) delta += Math.PI * 2;
      st.from = st.ang; st.to = st.ang + delta + Math.PI * 2 * (5 + Math.floor(seed() * 2)); st.t0 = 0; st.spinning = true; st.done = false;
      // the spin is used the moment it starts (no re-rolling by leaving the page)
      P.wheel.last = dayKey(); P.unlock(st.win.fid, st.win.idx); P.wheel.won = [{ fid: st.win.fid, idx: st.win.idx, date: P.wheel.last }].concat(P.wheel.won || []).slice(0, 30); P.save();
      spinBtn.disabled = true; spinBtn.textContent = 'Spinning…'; info.innerHTML = ''; refresh();
    }
    function finish() {
      const w = st.win, f = SL.FACTIONS[w.fid], skin = SL.getSkin(w.fid, w.idx);
      SL.sfx(w.tier === 'Legendary' || w.tier === 'Epic' ? 'victory' : 'unlock', 0, 0.8);
      info.innerHTML = '';
      info.append(h('div', { class: 'wheelwin r-' + w.tier },
        h('div', { class: 'wheelwinhd' }, '🎉 You won a ', h('b', { class: 'r-' + w.tier }, w.tier), ' skin!'),
        h('div', { class: 'row', style: 'gap:12px;align-items:center' },
          W.unitPreview(f.uniqueA.id, w.fid, w.idx, 150, 120, { live: true }),
          h('div', { class: 'col', style: 'gap:4px' },
            h('b', { class: 'r-' + w.tier, style: 'font-size:1.15em' }, skin.name),
            h('span', { class: 'dim' }, f.name + ' · ' + w.tier),
            h('div', { class: 'row', style: 'gap:6px;margin-top:6px' },
              h('button', { class: 'btn small', onclick: () => SL.Menus.faction(w.fid, () => Wh.screen(back)) }, 'View faction'),
              h('button', { class: 'btn small', onclick: () => SL.Menus.collection() }, 'Collection'))))));
      const cols = w.tier === 'Legendary' ? ['#ffd23f', '#fff6c0', '#ffb02e', '#ffffff'] : ['#ffd23f', '#7ee06a', '#6ac8ff', '#d08aff', '#ff6a8a'];
      st.bits = []; st.lt = 0;
      for (let i = 0; i < (w.tier === 'Legendary' ? 140 : 80); i++) { const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.4, v = 160 + Math.random() * 260; st.bits.push({ x: size / 2, y: size / 2 - R * 0.55, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: Math.random() * 6, vr: (Math.random() - 0.5) * 14, life: 1.4 + Math.random() * 1.2, c: cols[i % cols.length] }); }
      refresh();
    }
    refresh();
    W.show(h('div', { class: 'screen dimbg' }, h('div', { class: 'page panel wheelpage' },
      h('div', { class: 'page-head' }, h('button', { class: 'btn small', onclick: () => { if (!st.spinning) back(); } }, '← Back'), h('h2', null, '🎡 Daily Spin')),
      h('div', { class: 'wheelbody' }, h('div', { class: 'wheelwrap' }, wheel), side))));
    // spin with Space or Enter
    const key = (e) => { if (!wheel.isConnected) { window.removeEventListener('keydown', key); return; } if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); spin(); } };
    window.addEventListener('keydown', key);
  };
})(window.SL);
