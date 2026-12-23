/* Faction picker: round badges with each faction's block head on a sunset sky, grouped by family,
   and a showcase pop-up per faction with its hero, floating gems and glowing name. */
(function (SL) {
  'use strict';
  const W = SL.W, h = W.h, U = SL.U;
  const T = SL.Tribes = {};
  const GROUPS = [
    ['tribe', 'Tribes', 'Peoples of the open lands, each with its own customs'],
    ['myth', 'Mythic Peoples', 'Folk who walk with old gods and legends'],
    ['evil', 'Dark Powers', 'Factions that bargain with shadow, rot and flame'],
    ['fantasy', 'Fantasy Realms', 'Elves, dwarves, fae and stranger things'],
  ];
  const dpr = () => Math.min(2, window.devicePixelRatio || 1);

  // ---------- the sunset sky and a low-poly coast, drawn on a fixed canvas behind the picker ----------
  T.landscape = function (cv) {
    const d = dpr(), w = cv.clientWidth || innerWidth, ht = cv.clientHeight || innerHeight;
    cv.width = w * d; cv.height = ht * d;
    const x = cv.getContext('2d'); x.scale(d, d);
    const P = (pts, c) => { x.beginPath(); x.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) x.lineTo(pts[i], pts[i + 1]); x.closePath(); x.fillStyle = c; x.fill(); };
    const sky = x.createLinearGradient(0, 0, 0, ht);
    sky.addColorStop(0, '#f2569c'); sky.addColorStop(0.32, '#f6709c'); sky.addColorStop(0.56, '#f9a58e'); sky.addColorStop(0.68, '#fbc48c'); sky.addColorStop(1, '#fbd08e');
    x.fillStyle = sky; x.fillRect(0, 0, w, ht);
    const r = U.makeRng(7);
    for (let i = 0; i < 70; i++) { x.globalAlpha = 0.25 + r() * 0.6; x.fillStyle = '#fff'; x.beginPath(); x.arc(r() * w, r() * ht * 0.75, 0.6 + r() * 1.2, 0, 7); x.fill(); }
    x.globalAlpha = 1;
    // sea
    const sy = ht * 0.68, sea = x.createLinearGradient(0, sy, 0, ht);
    sea.addColorStop(0, '#5fc6d8'); sea.addColorStop(0.35, '#2ea3c4'); sea.addColorStop(1, '#0a3e5e');
    x.fillStyle = sea; x.fillRect(0, sy, w, ht - sy);
    x.globalAlpha = 0.25; for (let i = 0; i < 9; i++) { const yy = sy + 10 + i * i * 6; P([w * 0.1 + i * 31, yy, w * 0.55 + i * 9, yy - 3, w * 0.62 + i * 20, yy + 3], '#bff4ff'); } x.globalAlpha = 1;
    // mountains on the left, each peak split into a lit and a shaded facet
    const mx = Math.min(w * 0.5, 420), base = sy + 10;
    for (const [px, ph, pw] of [[0.05, 0.36, 0.3], [0.22, 0.3, 0.26], [0.36, 0.22, 0.22]]) {
      const cx = px * mx * 2, top = base - ph * ht, hw = pw * mx * 1.6;
      P([cx - hw, base, cx, top, cx + hw * 0.15, base], '#d8dce2'); P([cx, top, cx + hw, base, cx + hw * 0.15, base], '#9ea4b0');
      P([cx - hw * 0.4, top + (base - top) * 0.4, cx, top, cx + hw * 0.4, top + (base - top) * 0.42, cx + hw * 0.05, top + (base - top) * 0.3], '#f6f8fb');
      P([cx - hw * 0.55, base, cx - hw * 0.2, top + (base - top) * 0.55, cx + hw * 0.1, base], '#b8bec8');
    }
    P([0, base - 30, mx * 0.5, base - 14, mx * 1.1, base + 6, mx * 1.3, base + 30, 0, base + 40], '#5cb84a');
    P([0, base + 10, mx * 0.8, base + 8, mx * 1.3, base + 30, 0, base + 40], '#3f9a3a');
    P([0, base + 34, mx * 1.3, base + 30, mx * 1.2, base + 36, 0, base + 44], '#e8e2c8');
    // a small island on the right with pines
    const ix = w * 0.9, iy = sy + 12;
    P([ix - 70, iy + 4, ix - 40, iy - 10, ix + 40, iy - 12, ix + 80, iy + 4], '#4aa83c'); P([ix - 70, iy + 4, ix + 80, iy + 4, ix + 70, iy + 9, ix - 60, iy + 9], '#2e7a30');
    P([ix - 20, iy - 10, ix - 12, iy - 18, ix - 2, iy - 10], '#8a96a6');
    for (let i = 0; i < 9; i++) { const tx = ix - 40 + i * 12, ty = iy - 10 - (i % 3) * 2; P([tx - 4, ty, tx, ty - 14, tx + 4, ty], i % 2 ? '#1e6a34' : '#2a7e3e'); }
  };

  // ---------- one round badge ----------
  function badge(fid, onTap) {
    const f = SL.FACTIONS[fid], S = 92;
    const c = W.canvas(S, S, (ctx) => { SL.Art.drawHead(ctx, S / 2 - 1, S * 0.6, 2.9, fid, 0, 2.9 * dpr()); });
    return h('div', { class: 'tbadge', onclick: () => { SL.sfx && SL.sfx('click'); onTap(fid); } },
      h('div', { class: 'disc' }, c), h('div', { class: 'nm' }, f.name));
  }

  // ---------- the picker screen ----------
  // opts: {title, back, onPick(fid), action: label for the showcase button, random: allow random}
  T.screen = function (opts) {
    SL.main.setMode && SL.main.setMode('menu');
    const bg = h('canvas', { class: 'tbg' });
    const body = h('div', { class: 'tscroll' });
    const el = h('div', { class: 'screen tribes' }, bg, body);
    body.append(h('div', { class: 'tback' }, h('button', { class: 'btn small', onclick: opts.back }, '← Back')),
      h('div', { class: 'ttitle' }, '-' + (opts.title || 'Pick your faction') + '-'));
    for (const [cat, name, sub] of GROUPS) {
      const list = SL.FACTION_LIST.filter(f => f.cat === cat);
      if (!list.length) continue;
      body.append(h('div', { class: 'tgroup' }, h('h3', null, '-' + name + '-'), h('div', { class: 'tsub' }, sub),
        h('div', { class: 'tgrid' }, list.map(f => badge(f.id, fid => T.showcase(fid, opts))))));
    }
    body.append(h('div', { class: 'tfate' }, h('div', { class: 'fate' }, 'Let fate decide!'),
      h('button', { class: 'randbtn', onclick: () => { const f = U.pick(Math.random, SL.FACTION_LIST); T.showcase(f.id, opts); } }, 'RANDOM FACTION')));
    W.show(el);
    requestAnimationFrame(() => T.landscape(bg));
    const onR = () => { if (!bg.isConnected) { removeEventListener('resize', onR); return; } T.landscape(bg); };
    addEventListener('resize', onR);
  };

  // ---------- the showcase pop-up ----------
  const mounted = u => u && u.look && u.look.mount;
  function heroOf(f) {
    const kit = SL.UNITS[SL.kitUnit(f.id, 'rider')], kn = SL.UNITS[SL.kitUnit(f.id, 'knight')];
    return [f.uniqueB, f.uniqueA, kn, kit].find(mounted) || f.uniqueA;
  }
  function gem(x, cx, cy, r, c1, c2, t, ph) {
    const bob = Math.sin(t * 1.4 + ph) * r * 0.18, y = cy + bob, w = r * 0.62;
    x.save(); x.shadowColor = c1; x.shadowBlur = r * 0.9;
    const P = (pts, c) => { x.beginPath(); x.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) x.lineTo(pts[i], pts[i + 1]); x.closePath(); x.fillStyle = c; x.fill(); };
    const top = y - r, bot = y + r * 1.15;
    P([cx, top, cx - w, y, cx, y + r * 0.1], U.mix(c1, '#ffffff', 0.55));
    x.shadowBlur = 0;
    P([cx, top, cx + w, y, cx, y + r * 0.1], U.mix(c1, c2, 0.4));
    P([cx - w, y, cx, bot, cx, y + r * 0.1], U.mix(c2, '#ffffff', 0.3));
    P([cx + w, y, cx, bot, cx, y + r * 0.1], U.shade(c2, -0.12));
    x.globalAlpha = 0.6; P([cx - w * 0.5, y - r * 0.45, cx - w * 0.15, y - r * 0.8, cx - w * 0.2, y - r * 0.2], '#ffffff');
    x.restore();
  }
  T.showcase = function (fid, opts) {
    const f = SL.FACTIONS[fid], idx = SL.FACTION_LIST.indexOf(f);
    const skin = SL.getSkin(fid, 0), hero = heroOf(f);
    const sideA = SL.kitUnit(fid, 'archer'), sideB = hero.id === f.uniqueA.id ? f.uniqueB.id : f.uniqueA.id;
    const c1 = skin.primary, c2 = skin.secondary, glow = U.mix(c1, '#ffffff', 0.35);
    const cv = h('canvas', { class: 'scfx' });
    const close = () => { el.remove(); };
    const go = k => { close(); T.showcase(SL.FACTION_LIST[(idx + k + SL.FACTION_LIST.length) % SL.FACTION_LIST.length].id, opts); };
    const tr = SL.treeFor(fid), ex = (tr.exclusives || []).map(id => SL.TECHS[id].name);
    const el = h('div', { class: 'showcase', style: '--glow:' + glow },
      cv,
      h('button', { class: 'scx', onclick: close }, '✕'),
      h('button', { class: 'scnav l', onclick: () => go(-1) }, '‹'), h('button', { class: 'scnav r', onclick: () => go(1) }, '›'),
      h('div', { class: 'sctext' },
        h('div', { class: 'scname' }, '-' + f.name + '-'),
        h('div', { class: 'scsub' }, 'SHARDLANDS · ' + SL.CATEGORIES[f.cat].toUpperCase()),
        h('div', { class: 'scinfo' },
          h('div', { class: 'lore' }, f.lore),
          h('div', { class: 'pills' },
            h('span', { class: 'pill' }, '★ ', SL.TRAITS[f.trait].name),
            h('span', { class: 'pill' }, '⚔ ', f.uniqueA.name),
            h('span', { class: 'pill' }, '⚔ ', f.uniqueB.name),
            h('span', { class: 'pill' }, '♛ ', f.superUnit.name)),
          h('div', { class: 'trait' }, SL.TRAITS[f.trait].desc),
          ex.length ? h('div', { class: 'pills' }, h('b', null, 'Exclusive techs: '), ex.map(n => h('span', { class: 'pill excl' }, '✦ ', n))) : null),
        h('div', { class: 'scbtns' },
          opts.onPick ? h('button', { class: 'randbtn', onclick: () => { close(); opts.onPick(fid); } }, (opts.action || 'PLAY AS') + ' ' + f.name.toUpperCase()) : null,
          SL.Menus && SL.Menus.faction && !opts.codex ? h('button', { class: 'btn small', onclick: () => { close(); SL.Menus.faction(fid, () => T.screen(opts)); } }, '📜 Details') : null)));
    document.body.append(el);
    // stars, gems, the hero and two companions, all animated while the pop-up is open
    const stars = []; const r = U.makeRng(idx * 13 + 5);
    for (let i = 0; i < 40; i++) stars.push([r(), r() * 0.8, 0.6 + r() * 1.6, r() * 6]);
    const t0 = performance.now();
    const baked = new Map();
    let bakesLeft = 0;
    const stampUnit = (x, gx, gy, s, o, tt, nF, poseFn, d) => {
      const period = 4, f = Math.floor(((tt % period) + period) % period / period * nF);
      const base = o.type + '|' + (o.flip ? 1 : 0) + '|' + s.toFixed(2) + '|' + d, k = base + '#' + f;
      let c = baked.get(k);
      if (!c && bakesLeft <= 0) c = baked.get(base + '#last');
      if (!c) {
        bakesLeft--;
        const A = SL.Art, L = A.resolve(o.type, o.faction, o.skin), bx = A.unitBox(L), pad = 10;
        const W = (bx.W + pad * 2) * s, H = (bx.H + pad * 2) * s, ox = (bx.OX + pad) * s, oy = (bx.OY + pad) * s;
        c = document.createElement('canvas'); c.width = Math.ceil(W * d); c.height = Math.ceil(H * d);
        const cx = c.getContext('2d'); cx.setTransform(d, 0, 0, d, 0, 0);
        const ft = f / nF * period;
        A.drawUnitPop(cx, ox, oy, s, Object.assign({}, o, { t: ft, pose: poseFn ? poseFn(ft) : undefined }), d);
        c._ox = ox; c._oy = oy; c._w = W; c._h = H;
        baked.set(k, c); baked.set(base + '#last', c);
      }
      x.drawImage(c, gx - c._ox, gy - c._oy, c._w, c._h);
    };
    const loop = now => {
      bakesLeft = 2;
      if (!cv.isConnected) return;
      const d = dpr(), w = cv.clientWidth, ht = cv.clientHeight;
      if (cv.width !== Math.round(w * d) || cv.height !== Math.round(ht * d)) { cv.width = w * d; cv.height = ht * d; }
      const x = cv.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0);
      const t = (now - t0) / 1000;
      const bg = x.createLinearGradient(0, 0, 0, ht);
      bg.addColorStop(0, U.mix(c2, '#8ad0ff', 0.55)); bg.addColorStop(0.55, U.mix(c1, '#ffb0e8', 0.45)); bg.addColorStop(1, U.mix(c1, '#6a5ad0', 0.5));
      x.fillStyle = bg; x.fillRect(0, 0, w, ht);
      for (const [sx, sy, sr, ph] of stars) { x.globalAlpha = 0.35 + 0.35 * Math.sin(t * 1.5 + ph); x.fillStyle = '#fff'; x.beginPath(); x.arc(sx * w, sy * ht, sr, 0, 7); x.fill(); }
      x.globalAlpha = 1;
      const S = Math.min(w, ht) / 100, cx = w / 2, cy = ht * 0.36;
      // a soft glow behind the hero
      const g = x.createRadialGradient(cx, cy - 10 * S, 4 * S, cx, cy - 10 * S, 34 * S); g.addColorStop(0, 'rgba(255,255,255,0.55)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = g; x.fillRect(0, 0, w, ht);
      const G = [[-24, -18, 5], [24, -18, 5], [-30, 6, 6], [30, 6, 6], [-12, 16, 3], [12, 16, 3]];
      G.forEach(([gx, gy, gr], i) => gem(x, cx + gx * S, cy + gy * S, gr * S, i % 2 ? c2 : c1, i % 2 ? c1 : c2, t, i * 1.3));
      // the three figures are baked once per animation frame and stamped (they are big, solid 3D models)
      const heroPose = (tt) => { const pose = {}, cyc = tt % 4; if (cyc < 0.6) { const k = cyc / 0.6; pose.arm = k < 0.4 ? -1.8 * (k / 0.4) : -1.8 + 3 * Math.min(1, (k - 0.4) / 0.25) * (1 - Math.max(0, (k - 0.65) / 0.35)); pose.hop = Math.sin(k * Math.PI) * 3; } return pose; };
      stampUnit(x, cx, cy + 16 * S + Math.sin(t * 1.4) * S * 0.8, S * 1.05, { type: hero.id, faction: fid, skin, noShadow: true }, t, 32, heroPose, d);
      stampUnit(x, w * 0.1 + 4 * S, ht * 0.97, S * 0.62, { type: sideA, faction: fid, skin, noShadow: true }, t + 1.1, 16, null, d);
      stampUnit(x, w * 0.9 - 4 * S, ht * 0.97, S * 0.62, { type: sideB, faction: fid, skin, flip: true, noShadow: true }, t + 2.3, 16, null, d);
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  };
})(globalThis.SL = globalThis.SL || {});
