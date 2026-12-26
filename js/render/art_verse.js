/* Other-Verse art: helmets, heads, outfits, vehicles and creatures for the five themed worlds, all built
   from little lists of blocks in the same corner view as every other unit (see art_units.js).
   An item is an array: [op, ...numbers, colour]. Coordinates: f forward (to the lower right), l across
   (+l is the near side, toward the viewer), z up. The cube head spans z 17..25.4, 8.4 across, face at f = +4.2.
     'b' box [f, l, z, sf, sl, sz, col, noTop]      'B' the same box at +l and -l
     'y' pyramid [f, l, z, sf, sl, h, col]          'Y' mirrored
     'F' paint on a front face [f, l0, l1, z0, z1, col]   'FF' mirrored (l0..l1 and -l1..-l0)
     'S' paint on a side face [l, f0, f1, z0, z1, col]
     'P' polygon on a front face [f, [l, z, l, z, ...], col]   'Q' on a side face [l, [f, z, ...], col]
     'o' ellipse on a front face [f, l, z, rl, rz, col]    'O' on a side face [l, f, z, rf, rz, col]
     'l' line [f0, l0, z0, f1, l1, z1, col, width]   'c' circle on screen [f, l, z, r, col]
     'r' a spinning rotor [f, l, z, radius, col]      'T' a flat ellipse on the ground plane [f, l, z, rf, rl, col]
     'C' a round upright cylinder [f, l, z, r, h, col]   'U' a ball [f, l, z, r, col]   'H' a dome [f, l, z, r, col]
     'K' a round cone [f, l, z, r, h, col]   'G' a gabled roof, ridge along f [f, l, z, sf, sl, h, col, endCol]
     '@' a group moved by [df, dl, dz, items]; '@s' moved and scaled [df, dl, dz, scale, items]; '@L' / '@R' swing with the walk, '@bob' bobs, '@hover' floats
   A leading '<' puts an item behind the head (heads draw a back pass and a front pass); a leading '*' makes it glow.
   Colours are tokens: p s (the faction's colours) k (skin) m (metal) h (hair) g (gold) w (white) x (black)
   e (eye glow) v (a blade's glow: look.saber) 1 2 3 4 (the look's own c1..c4), each with an optional shade such as 'p-2' or 'w+1';
   or a literal '#rrggbb' (also with a shade, '#3a3a3a+2'). Plastic army men turn every colour into their plastic. */
(function (SL) {
  'use strict';
  const U = SL.U, A = SL.Art;
  const box = A.isoBox, pyr = A.isoPyr, onF = A.isoFront, onS = A.isoSide, PX = A.isoPX, PY = A.isoPY;
  const PA = 0.8, PB = 0.34;
  const D = (c, a) => U.shade(c, a);
  const NAMED = { g: '#f2c230', w: '#e8eaec', x: '#1e1f24' };
  const CC = new Map();
  function base(L, k) {
    switch (k) {
      case 'p': return L.primary; case 's': return L.secondary; case 'k': return L.skin; case 'm': return L.metal || '#a8b0ba';
      case 'h': return L.hair || '#4a3020'; case 'e': return L.eye || L.aura || '#ff3a2a'; case 'v': return L.saber || '#ff3030';
      case '1': return L.c1 || L.primary; case '2': return L.c2 || L.secondary; case '3': return L.c3 || L.metal || '#a8b0ba'; case '4': return L.c4 || '#1e1f24';
      default: return NAMED[k] || '#ff00ff';
    }
  }
  // a Legendary's two-tone scheme (look.duo = [dark, light, amount]): every colour keeps how light it was but moves
  // toward the scheme, except skin, hair, glows and bright accents (eyes, gems, gold trim) that keep their own colour
  const DUO = new Map();
  function duo(c, d) {
    const key = c + d[0] + d[1] + d[2] + (d[3] || ''); let v = DUO.get(key); if (v !== undefined) return v;
    const rgb = U.hex2rgb(c), mx = Math.max(rgb[0], rgb[1], rgb[2]), mn = Math.min(rgb[0], rgb[1], rgb[2]), lum = (rgb[0] * 0.3 + rgb[1] * 0.55 + rgb[2] * 0.15) / 255;
    v = mx - mn > 150 && lum > 0.42 ? c : U.mix(c, U.mix(d[0], d[1], d[3] ? Math.max(0, Math.min(1, (lum * 1.15 - 0.5) * d[3] + 0.5)) : Math.min(1, lum * 1.15)), d[2]); // d[3]: contrast, pushing mid tones to one side
    if (DUO.size > 4000) DUO.clear(); DUO.set(key, v); return v;
  }
  // a colour token to a colour
  function col(L, t) {
    if (t == null) return L.primary;
    let c, sh = 0;
    if (t[0] === '#') { c = t.slice(0, 7); if (t.length > 7) sh = +t.slice(7) / 10; }
    else { c = base(L, t[0]); if (t.length > 1) sh = +t.slice(1) / 10; }
    if (L.duo && t[0] !== 'k' && t[0] !== 'h' && t[0] !== 'e' && t[0] !== 'v') c = duo(c, L.duo);
    if (L.toy && !L.paint && !(t[0] === 'p' || t[0] === 's' || t[0] === 'k' || t[0] === 'm' || t[0] === 'h') && !(t[0] >= '1' && t[0] <= '4' && L['c' + t[0]])) { // plastic: keep only how light it was (a look's own c1..c4 stay: a second plastic or a household item's paint)
      const rgb = U.hex2rgb(c), lum = (rgb[0] * 0.3 + rgb[1] * 0.55 + rgb[2] * 0.15) / 255; c = D(L.primary, (lum - 0.5) * 0.35);
    }
    if (!sh) return c;
    const k = c + sh; let v = CC.get(k); if (v === undefined) { v = D(c, sh); if (CC.size > 3000) CC.clear(); CC.set(k, v); } return v;
  }
  A.vcol = col;
  function quad(ctx, pts, c) { ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]); ctx.closePath(); ctx.fillStyle = c; ctx.fill(); }
  function frontPoly(ctx, f, a, c) { const p = []; for (let i = 0; i < a.length; i += 2) p.push(PX(f, a[i]), PY(f, a[i], a[i + 1])); quad(ctx, p, c); }
  function sidePoly(ctx, l, a, c) { const p = []; for (let i = 0; i < a.length; i += 2) p.push(PX(a[i], l), PY(a[i], l, a[i + 1])); quad(ctx, p, c); }
  function ellF(ctx, f, l, z, rl, rz, c) { ctx.save(); ctx.transform(-PA * rl, PB * rl, 0, -rz, PX(f, l), PY(f, l, z)); ctx.beginPath(); ctx.arc(0, 0, 1, 0, Math.PI * 2); ctx.restore(); ctx.fillStyle = c; ctx.fill(); }
  function ellS(ctx, l, f, z, rf, rz, c) { ctx.save(); ctx.transform(PA * rf, PB * rf, 0, -rz, PX(f, l), PY(f, l, z)); ctx.beginPath(); ctx.arc(0, 0, 1, 0, Math.PI * 2); ctx.restore(); ctx.fillStyle = c; ctx.fill(); }
  const RX = Math.SQRT2 * PA, RY = Math.SQRT2 * PB; // a ground circle of radius 1 seen in this view
  function ellT(ctx, f, l, z, rf, rl, c) { ctx.save(); ctx.transform(PA * rf, PB * rf, -PA * rl, PB * rl, PX(f, l), PY(f, l, z)); ctx.beginPath(); ctx.arc(0, 0, 1, 0, Math.PI * 2); ctx.restore(); ctx.fillStyle = c; ctx.fill(); }
  function shadeGrad(ctx, x0, x1, y, c) { const g = ctx.createLinearGradient(x0, y, x1, y); g.addColorStop(0, D(c, 0.12)); g.addColorStop(0.45, c); g.addColorStop(1, D(c, -0.3)); return g; }
  function cyl(ctx, f, l, z, r, h, c) {
    const x = PX(f, l), y0 = PY(f, l, z), y1 = PY(f, l, z + h), rx = r * RX, ry = r * RY;
    ctx.beginPath(); ctx.ellipse(x, y0, rx, ry, 0, 0, Math.PI); ctx.lineTo(x - rx, y1); ctx.lineTo(x + rx, y1); ctx.closePath();
    ctx.fillStyle = ctx.createLinearGradient ? shadeGrad(ctx, x - rx, x + rx, y0, c) : c; ctx.fill();
    ctx.beginPath(); ctx.ellipse(x, y1, rx, ry, 0, 0, Math.PI * 2); ctx.fillStyle = D(c, 0.2); ctx.fill();
  }
  function coneR(ctx, f, l, z, r, h, c) {
    const x = PX(f, l), y0 = PY(f, l, z), ya = PY(f, l, z + h), rx = r * RX, ry = r * RY;
    ctx.beginPath(); ctx.ellipse(x, y0, rx, ry, 0, 0, Math.PI); ctx.lineTo(x, ya); ctx.closePath();
    ctx.fillStyle = ctx.createLinearGradient ? shadeGrad(ctx, x - rx, x + rx, y0, c) : c; ctx.fill();
  }
  function ball(ctx, f, l, z, r, c, dome) {
    const x = PX(f, l), y = PY(f, l, z), rx = r * 1.13, ry = r * 1.1;
    const g = ctx.createRadialGradient ? ctx.createRadialGradient(x - rx * 0.35, y - ry * 0.4, r * 0.15, x, y, rx * 1.05) : null;
    if (g) { g.addColorStop(0, D(c, 0.3)); g.addColorStop(0.55, c); g.addColorStop(1, D(c, -0.32)); }
    ctx.beginPath();
    if (dome) { ctx.ellipse(x, y, rx, r * RY, 0, 0, Math.PI); ctx.ellipse(x, y, rx, ry, 0, Math.PI, Math.PI * 2); }
    else ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = g || c; ctx.fill();
  }
  function iline(ctx, f0, l0, z0, f1, l1, z1, c, w) { ctx.beginPath(); ctx.moveTo(PX(f0, l0), PY(f0, l0, z0)); ctx.lineTo(PX(f1, l1), PY(f1, l1, z1)); ctx.strokeStyle = c; ctx.lineWidth = w || 0.8; ctx.lineCap = 'round'; ctx.stroke(); }
  const pose = () => A.POSE || { t: 0, walkPh: 0, walkAmp: 0 };
  // draw a list of items; phase is 'back' or 'front' for heads, 'all' for everything else
  function run(ctx, L, items, phase) {
    for (let i = 0; i < items.length; i++) {
      const it = items[i]; if (!it) continue;
      let op = it[0], back = false, glow = false;
      if (op[0] === '*') { glow = true; op = op.slice(1); }
      if (op[0] === '<') { back = true; op = op.slice(1); }
      if (op[0] === '@') { group(ctx, L, op, it, phase); continue; }
      const mirror = op === 'B' || op === 'Y' || op === 'FF';
      if (!mirror && phase !== 'all' && (phase === 'back') !== back) continue;
      const cIdx = { b: 7, B: 7, y: 7, Y: 7, F: 6, FF: 6, S: 6, P: 3, Q: 3, o: 6, O: 6, l: 7, c: 5, r: 5, T: 6, C: 6, U: 5, H: 5, K: 6, G: 7 }[op];
      const c = col(L, it[cIdx]);
      if (glow) { ctx.save(); ctx.shadowColor = c; ctx.shadowBlur = 5; }
      switch (op) {
        case 'b': box(ctx, it[1], it[2], it[3], it[4], it[5], it[6], c, it[8] ? NOTOP : undefined); break;
        case 'B': if (phase !== 'front') box(ctx, it[1], -it[2], it[3], it[4], it[5], it[6], c, it[8] ? NOTOP : undefined); if (phase !== 'back') box(ctx, it[1], it[2], it[3], it[4], it[5], it[6], c, it[8] ? NOTOP : undefined); break;
        case 'y': pyr(ctx, it[1], it[2], it[3], it[4], it[5], it[6], c); break;
        case 'Y': if (phase !== 'front') pyr(ctx, it[1], -it[2], it[3], it[4], it[5], it[6], c); if (phase !== 'back') pyr(ctx, it[1], it[2], it[3], it[4], it[5], it[6], c); break;
        case 'F': onF(ctx, it[1], it[2], it[3], it[4], it[5], c); break;
        case 'FF': if (phase !== 'back') { onF(ctx, it[1], it[2], it[3], it[4], it[5], c); onF(ctx, it[1], -it[3], -it[2], it[4], it[5], c); } break;
        case 'S': onS(ctx, it[1], it[2], it[3], it[4], it[5], c); break;
        case 'P': frontPoly(ctx, it[1], it[2], c); break;
        case 'Q': sidePoly(ctx, it[1], it[2], c); break;
        case 'o': ellF(ctx, it[1], it[2], it[3], it[4], it[5], c); break;
        case 'O': ellS(ctx, it[1], it[2], it[3], it[4], it[5], c); break;
        case 'l': iline(ctx, it[1], it[2], it[3], it[4], it[5], it[6], c, it[8]); break;
        case 'T': ellT(ctx, it[1], it[2], it[3], it[4], it[5], c); break;
        case 'C': cyl(ctx, it[1], it[2], it[3], it[4], it[5], c); break;
        case 'U': ball(ctx, it[1], it[2], it[3], it[4], c, false); break;
        case 'H': ball(ctx, it[1], it[2], it[3], it[4], c, true); break;
        case 'K': coneR(ctx, it[1], it[2], it[3], it[4], it[5], c); break;
        case 'G': A.isoGable(ctx, it[1], it[2], it[3], it[4], it[5], it[6], c, it[8] ? col(L, it[8]) : undefined); break;
        case 'c': ctx.beginPath(); ctx.arc(PX(it[1], it[2]), PY(it[1], it[2], it[3]), it[4], 0, Math.PI * 2); ctx.fillStyle = c; ctx.fill(); break;
        case 'r': { const a = pose().t * 18, r = it[4], f = it[1], l = it[2], z = it[3];
          iline(ctx, f + Math.cos(a) * r, l + Math.sin(a) * r, z, f - Math.cos(a) * r, l - Math.sin(a) * r, z, c, 1.3);
          iline(ctx, f + Math.cos(a + 1.57) * r, l + Math.sin(a + 1.57) * r, z, f - Math.cos(a + 1.57) * r, l - Math.sin(a + 1.57) * r, z, c, 1.3);
          ctx.save(); ctx.globalAlpha *= 0.18; ellF(ctx, f, l, z, r, r * 0.42, c); ctx.restore(); break; }
      }
      if (glow) ctx.restore();
    }
  }
  const NOTOP = { noTop: true };
  function group(ctx, L, op, it, phase) {
    const P = pose(), st = Math.sin(P.walkPh || 0) * (P.walkAmp || 0);
    let df = 0, dl = 0, dz = 0, items, k = 0;
    if (op === '@') { df = it[1]; dl = it[2]; dz = it[3]; items = it[4]; }
    else if (op === '@s') { df = it[1]; dl = it[2]; dz = it[3]; k = it[4]; items = it[5]; } // moved and scaled (a flight of small craft)
    else {
      items = it[1];
      if (op === '@L') df = st * 1.8; else if (op === '@R') df = -st * 1.8;
      else if (op === '@L2') { df = st * 1.4; dz = Math.max(0, st) * 1.2; } else if (op === '@R2') { df = -st * 1.4; dz = Math.max(0, -st) * 1.2; }
      else if (op === '@bob') dz = Math.sin((P.t || 0) * 3) * 0.6;
      else if (op === '@hover') dz = 1.2 + Math.sin((P.t || 0) * 2.2) * 1.1;
      else if (op === '@sway') dl = Math.sin((P.t || 0) * 2) * 0.8;
    }
    ctx.save(); ctx.translate(PX(df, dl), PY(df, dl, dz)); if (k) ctx.scale(k, k); try { run(ctx, L, items, phase); } finally { ctx.restore(); }
  }
  A.vdraw = function (ctx, L, items, phase) {
    if (!items || !items.length) return;
    const so = A.solid(0); try { run(ctx, L, items, phase || 'all'); } finally { A.solidRestore(so); }
  };

  // ---------------- registries (filled by the parts below) ----------------
  A.VHEAD = A.VHEAD || {};   // head key -> items (back and front passes)
  A.VTORSO = A.VTORSO || {}; // torso key -> fn(ctx, L, tb, th, mounted) or items list in body space
  A.VMODEL = A.VMODEL || {}; // model name -> { items, big, sc (scale) }
  A.VMOUNT = A.VMOUNT || {}; // mount name -> { items, seat: [x, y], sc (scale), front (items drawn over the rider) }
  A.VWEAP = A.VWEAP || {};   // weapon key -> items around the weapon hand (f 0.6, l -6.4, z 9.5)
  A.VPART = A.VPART || {};   // named add-on lists a look can call by name in parts / partsB / partsN

  // a look's parts may be inline items or names of shared add-ons
  const PCACHE = new Map(), PWEAK = new WeakMap();
  A.vparts = function (list) {
    if (!list) return null;
    const c = typeof list === 'string' ? PCACHE.get(list) : PWEAK.get(list); if (c) return c;
    const src = typeof list === 'string' ? list.split(' ') : list, out = [];
    for (const e of src) { if (typeof e === 'string') { const p = A.VPART[e]; if (p) for (const x of p) out.push(x); } else out.push(e); }
    if (typeof list === 'string') PCACHE.set(list, out); else PWEAK.set(list, out);
    return out;
  };
  // a torso from the registry
  A.vtorso = function (ctx, L, tb, th, mounted) {
    const t = A.VTORSO[L.torso]; if (!t) return false;
    if (typeof t === 'function') t(ctx, L, tb, th, mounted);
    else A.vdraw(ctx, L, t, 'all');
    return true;
  };
  // a whole-body model (vehicles, beasts, giants)
  A.vmodel = function (ctx, L, t) {
    const m = A.VMODEL[L.kind]; if (!m) return false;
    if (m.sc) { ctx.save(); ctx.scale(m.sc, m.sc); }
    A.vdraw(ctx, L, m.items, 'all');
    if (m.sc) ctx.restore();
    return true;
  };
  // a mount: draws it and returns where the rider sits
  A.vmount = function (ctx, L) {
    const m = A.VMOUNT[L.mount]; if (!m) return null;
    const k = m.sc || 1;
    if (k !== 1) { ctx.save(); ctx.scale(k, k); }
    A.vdraw(ctx, L, m.items, 'all');
    if (k !== 1) ctx.restore();
    return { saddleX: m.seat[0] * k, saddleY: m.seat[1] * k };
  };
  // a four-legged hunting beast for the worlds' wolves, wargs and hounds (shared so every world can kennel its own):
  // o.s scale, o.c fur, o.c2 belly and muzzle, o.hunch (chest higher than the rump), o.leg height, o.snout length,
  // o.ears 'point' | 'flop' | 'none', o.mane, o.tail 'bush' | 'thin', o.collar, o.spines, o.horns, o.eye, o.fang,
  // o.coat (items worn over the body, drawn before the head), o.extra (items drawn last)
  A.vhound = function (o) {
    o = o || {}; const s = o.s || 1, c = o.c || '#6a6a70', c2 = o.c2 || c + '+1', S = v => v * s, sn = o.snout || 2.6;
    const rh = S(o.leg || 5), fh = rh + S(o.hunch || 0), hf = 6.2 + (o.hunch || 0) * 0.2, nose = hf + 1.6 + sn;
    const leg = (f, l, cc, h) => [['b', S(f), S(l), 0, S(1.6), S(1.5), h, cc], ['b', S(f + 0.3), S(l), 0, S(2), S(1.7), S(0.8), cc + '-1']];
    const out = [['@L', [...leg(3.6, -1.7, c + '-1', fh), ...leg(-3.6, 1.7, c, rh)]], ['@R', [...leg(3.6, 1.7, c, fh), ...leg(-3.6, -1.7, c + '-1', rh)]]];
    if (o.tail === 'bush') out.push(['l', S(-4.6), 0, rh + S(2.8), S(-8.4), 0, rh + S(1.2), c, S(1.8)], ['l', S(-7.4), 0, rh + S(1.5), S(-8.8), 0, rh + S(0.8), c2, S(1.2)]);
    else if (o.tail !== 'none') out.push(['l', S(-4.6), 0, rh + S(3), S(-7.4), 0, rh + S(4.4), c, S(0.7)], ['l', S(-7.4), 0, rh + S(4.4), S(-8.6), 0, rh + S(3.4), c, S(0.6)]);
    out.push(['b', S(-2.2), 0, rh, S(5.6), S(4.2), S(3.6), c], ['b', S(2.4), 0, fh - S(0.4), S(5), S(4.8), S(4.4), c], ['b', S(0.4), 0, rh - S(0.2), S(7), S(3.4), S(1), c2]);
    if (o.coat) out.push(...o.coat);
    out.push(['b', S(4.8), 0, fh + S(2.4), S(2.6), S(3.4), S(3.4), c], ['b', S(hf), 0, fh + S(4), S(3.2), S(3.6), S(3), c],
      ['b', S(hf + 1.6 + sn / 2), 0, fh + S(4.1), S(sn), S(2.2), S(1.8), c2], ['F', S(nose), S(-0.6), S(0.6), fh + S(5.1), fh + S(5.9), '#1a1414'],
      ['F', S(nose), S(-0.9), S(0.9), fh + S(4.1), fh + S(4.5), '#2a1414'],
      ['*c', S(hf + 1.62), S(-1.1), fh + S(6.3), S(0.35), o.eye || '#e8c040'], ['*c', S(hf + 1.62), S(1.1), fh + S(6.3), S(0.35), o.eye || '#e8c040']);
    if (o.fang) out.push(['l', S(nose - 0.4), S(-0.6), fh + S(4.2), S(nose - 0.4), S(-0.6), fh + S(3.4), '#efe6cf', S(0.4)], ['l', S(nose - 0.4), S(0.6), fh + S(4.2), S(nose - 0.4), S(0.6), fh + S(3.4), '#efe6cf', S(0.4)]);
    if (o.mane) out.push(['b', S(3.8), 0, fh + S(1.6), S(3.6), S(5.2), S(4.6), o.mane], ['b', S(1.4), 0, fh + S(3.6), S(3), S(4), S(1.2), o.mane]);
    if (o.collar) out.push(['b', S(4.9), 0, fh + S(3.4), S(2.8), S(3.6), S(0.9), o.collar], ['y', S(5.4), S(1.9), fh + S(3.6), S(0.5), S(0.5), S(0.7), o.collar + '+2']);
    if (o.spines) for (const f of [-3.4, -1.8, -0.2, 1.4, 3]) out.push(['y', S(f), 0, (f > 0 ? fh + S(4) : rh + S(3.6)), S(1), S(1), S(1.8), o.spines]);
    if (o.horns) out.push(...[-1, 1].flatMap(sg => [['l', S(hf), S(sg * 1.2), fh + S(7), S(hf - 1.6), S(sg * 2.4), fh + S(9.4), o.horns, S(0.9)], ['l', S(hf - 1.6), S(sg * 2.4), fh + S(9.4), S(hf - 0.6), S(sg * 2.8), fh + S(10.6), o.horns, S(0.6)]]));
    if (o.ears === 'flop') out.push(['B', S(hf - 0.6), S(1.95), fh + S(5), S(1.3), S(0.4), S(2), c + '-1']);
    else if (o.ears !== 'none') out.push(['Y', S(hf - 0.6), S(1.1), fh + S(7), S(1.1), S(0.9), S(1.8), c]);
    if (o.extra) out.push(...o.extra);
    return out;
  };
  // a pack of the same beast spread over the tile, the far one first: offs [[f, l], ...]
  A.vpack = (items, offs) => offs.slice().sort((a, b) => a[1] - b[1]).map(([f, l]) => ['@', f, l, 0, items]);
})(globalThis.SL = globalThis.SL || {});
