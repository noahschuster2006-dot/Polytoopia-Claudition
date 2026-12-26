/* Procedural low-poly unit art. drawUnit(ctx, gx, gy, s, spec) — (gx,gy) = feet; s=1 at tile width 64. */
(function (SL) {
  'use strict';
  const U = SL.U;
  const A = SL.Art = SL.Art || {};
  const D = (c, a) => U.shade(c, a);

  // ---------------- solid mode ----------------
  // Inside a pop-out piece every flat shape becomes a chunky solid: it is extruded back and up-right
  // (into the screen), and each visible side face is shaded by which way it faces, lit tops and
  // shaded right sides, so the whole piece reads as a low-poly 3D model rather than a cut-out.
  // EXT is the extrusion depth in art units (0 = flat); KX mirrors it for units facing left.
  let EXT = 0, KX = 1;
  const SHC = new Map();
  const shd = (c, a) => { const k = c + '|' + a; let v = SHC.get(k); if (v === undefined) { v = U.shade(c, a); if (SHC.size > 4000) SHC.clear(); SHC.set(k, v); } return v; };
  A.solid = function (d, flip) { const o = [EXT, KX]; EXT = d || 0; if (flip != null) KX = flip ? -1 : 1; return o; };
  A.solidRestore = o => { EXT = o[0]; KX = o[1]; };
  A.solidDepth = () => EXT;
  const SOX = 0.62, SOY = 0.5; // how far one unit of depth moves on screen
  function extrude(ctx, pts, fill, dMax) {
    const n = pts.length >> 1;
    if (n < 3) return;
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity, area = 0;
    for (let i = 0; i < n; i++) {
      const x = pts[i * 2], y = pts[i * 2 + 1], j = (i + 1) % n;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      area += x * pts[j * 2 + 1] - pts[j * 2] * y;
    }
    const m = Math.min(x1 - x0, y1 - y0);
    if (!(m >= 1.8)) return; // thin details stay as painted decals
    const d = Math.min(dMax, m * 1.05); // blocks are about as deep as they are wide
    if (d < 0.45) return;
    const ox = KX * SOX * d, oy = -SOY * d, sg = area > 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const ax = pts[i * 2], ay = pts[i * 2 + 1], j = (i + 1) % n, bx = pts[j * 2], by = pts[j * 2 + 1];
      const ex = bx - ax, ey = by - ay, len = Math.hypot(ex, ey);
      if (len < 0.05) continue;
      const nx = sg * ey / len, ny = -sg * ex / len;
      if (nx * ox + ny * oy <= 0.02 * d) continue; // faces away from the camera
      const sx = nx * KX; // which way it faces on screen
      const a = Math.round((-ny * 0.3 - Math.max(0, sx) * 0.42 + Math.max(0, -sx) * 0.08) * 20) / 20 - 0.03;
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.lineTo(bx + ox, by + oy); ctx.lineTo(ax + ox, ay + oy); ctx.closePath();
      ctx.fillStyle = shd(fill, a); ctx.fill();
    }
  }
  A.extrude = extrude;
  // the edges where the front meets the lit top catch a bright highlight; the bottom gets a soft shade
  function frontEdges(ctx, pts, fill) {
    const n = pts.length >> 1; let area = 0, y0 = Infinity, y1 = -Infinity, x0 = Infinity, x1 = -Infinity;
    for (let i = 0; i < n; i++) { const j = (i + 1) % n, x = pts[i * 2], y = pts[i * 2 + 1]; area += x * pts[j * 2 + 1] - pts[j * 2] * y; if (y < y0) y0 = y; if (y > y1) y1 = y; if (x < x0) x0 = x; if (x > x1) x1 = x; }
    if (Math.min(x1 - x0, y1 - y0) < 3) return;
    const sg = area > 0 ? 1 : -1, hl = shd(fill, 0.3);
    ctx.lineWidth = 0.55; ctx.lineCap = 'round'; ctx.strokeStyle = hl; ctx.beginPath();
    for (let i = 0; i < n; i++) { const j = (i + 1) % n, ax = pts[i * 2], ay = pts[i * 2 + 1], bx = pts[j * 2], by = pts[j * 2 + 1], len = Math.hypot(bx - ax, by - ay); if (len < 1) continue; const ny = -sg * (bx - ax) / len, nx = sg * (by - ay) / len; if (ny < -0.6 || nx * KX < -0.7) { ctx.moveTo(ax, ay); ctx.lineTo(bx, by); } }
    ctx.stroke();
    if (ctx.createLinearGradient && y1 - y0 > 6) { const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0.45, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,8,24,0.16)'); ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]); ctx.closePath(); ctx.fillStyle = g; ctx.fill(); }
  }
  A.poly = function (ctx, pts, fill, stroke) {
    const solid = EXT > 0 && typeof fill === 'string' && fill.charCodeAt(0) === 35;
    if (solid) extrude(ctx, pts, fill, EXT);
    ctx.beginPath(); ctx.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.stroke(); }
    if (solid) frontEdges(ctx, pts, fill);
  };
  const P = A.poly;
  A.circ = function (ctx, x, y, r, fill, n) {
    n = n || 8; const pts = [];
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + Math.PI / n; pts.push(x + Math.cos(a) * r, y + Math.sin(a) * r); }
    P(ctx, pts, fill);
  };
  const C = A.circ;
  A.ell = function (ctx, x, y, rx, ry, fill) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill(); };
  const R = (ctx, x, y, w, h, f) => {
    if (EXT > 0 && typeof f === 'string' && f.charCodeAt(0) === 35) { if (w < 0) { x += w; w = -w; } if (h < 0) { y += h; h = -h; } const q = [x, y, x + w, y, x + w, y + h, x, y + h]; extrude(ctx, q, f, EXT); ctx.fillStyle = f; ctx.fillRect(x, y, w, h); frontEdges(ctx, q, f); return; }
    ctx.fillStyle = f; ctx.fillRect(x, y, w, h);
  };
  A.rect = R;
  const line = (ctx, pts, col, w) => {
    if (EXT > 0 && w >= 0.9 && typeof col === 'string' && col.charCodeAt(0) === 35) { // a rod: a shaded copy pushed back gives it thickness
      const d = Math.min(EXT, w * 1.6), dk = shd(col, -0.36);
      for (const k of [1, 0.5]) { ctx.beginPath(); ctx.moveTo(pts[0] + KX * SOX * d * k, pts[1] - SOY * d * k); for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i] + KX * SOX * d * k, pts[i + 1] - SOY * d * k); ctx.strokeStyle = k === 1 ? dk : shd(col, -0.12); ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.stroke(); }
    }
    ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.stroke(); };
  A.line = line;

  const HEAD_DECO = new Set(['crown', 'halo', 'witch', 'skull', 'visor', 'goggles', 'wideHat', 'bandana', 'tricorn', 'helmetDive', 'masquerade', 'headband', 'feathercap', 'tiara', 'icecrown', 'dragonhat', 'dragonhelm', 'nemes', 'laurelGold', 'mask', 'foxmask', 'circlet', 'hood', 'leafy', 'beard', 'eyes', 'tentacles', 'pumpkin', 'pixel', 'flower', 'wraps']);

  // Resolve how a unit of a faction+skin looks
  // ---------------- outfits ----------------
  // Every class dresses differently (helmet, torso, legs, arms, what it carries on its back, hair),
  // and every faction dresses its classes in its own culture's metal, cloth and helmet shapes.
  const FAM = {
    north: ['valdren', 'seluun', 'tsurai', 'ilvak', 'skaldheim', 'rimehold', 'durgrim'],
    east: ['tenmori', 'pandrel', 'yunari', 'longwei', 'kitsuneya'],
    classic: ['marovia', 'aetherion', 'titanforge', 'atlantar'],
    desert: ['ashkari', 'haldune', 'khemetra', 'oruvan'],
    jungle: ['quilloa', 'zambaru', 'ixtaca', 'koralai', 'ombasi', 'kethari', 'teokan', 'tamberu', 'xochital', 'garudan', 'kaskara'],
    celt: ['lumeri', 'brakka', 'rhunvale', 'tuathan', 'mossgarde'],
    dark: ['necrovar', 'infernus', 'vorgoth', 'sanguine', 'blightspawn', 'hexmire', 'gloomreach', 'dreadforge', 'abyssal', 'voidborn'],
    fey: ['sylvanari', 'faelight', 'merrowyn', 'oakenkin', 'prismari', 'burrowmere'],
  };
  const FAM_OF = {}; for (const k in FAM) for (const f of FAM[k]) FAM_OF[f] = k; // anyone else: west (or the family its row names)
  const METAL = { north: '#9aa3ad', east: null, classic: '#c9a43a', desert: '#c8a860', jungle: '#8a5a3a', celt: '#b08a40', dark: '#4a4a54', fey: '#dce4ec', west: '#b8c0ca',
    hero: '#b8c0ca', cosmic: '#6a5a7a', trooper: '#f0f0f0', rebel: '#8a8a7a', outlaw: '#8a7a5a', mando: '#a8b0b8', marine: null, ork: '#6a5a4a', toy: null };
  const HAIR = { valdren: '#e0b050', skaldheim: '#d8a040', rimehold: '#eef4ff', lumeri: '#f0e0a0', rhunvale: '#c0602a', tuathan: '#d06a2a', mossgarde: '#8a5a2a', sylvanari: '#f0e8c0', faelight: '#ff9ad8', hollenvar: '#c89040', bellacor: '#8a5a2a', durgrim: '#c86a2a', burrowmere: '#8a5a2a', merrowyn: '#3ac0b0', sanguine: '#1a1a1a', velloran: '#4a2a1a' };
  const HAIR_FAM = { north: '#c8903a', east: '#1a1a1a', classic: '#4a2a1a', desert: '#1a1410', jungle: '#1a1410', celt: '#a0502a', dark: '#2a2a2a', fey: '#e8e0b0', west: '#6a4a2a' };
  // class: [helmet role, torso, legs, arms, back]
  const KIT = {
    warrior: [null, 'tunic', null, 'bare', null], archer: ['hoodr', 'jerkin', null, 'sleeve', 'quiver'], skirmisher: ['band', 'vest', 'kilt', 'bare', 'javelins'],
    spearman: ['kettle', 'quilted', null, 'sleeve', null], defender: ['closed', 'plate', 'greaves', 'steel', null], swordsman: ['crest', 'mail', null, 'steel', null],
    berserker: ['wild', 'bare', 'fur', 'bare', null], crossbowman: ['sallet', 'jack', null, 'sleeve', 'bolts'], mystic: ['cowl', null, null, 'sleeve', null],
    herald: ['plumed', 'tabard', null, 'sleeve', null], assassin: ['masked', 'dark', null, 'dark', null], sapper: ['gogcap', 'apron', null, 'bare', 'satchel'],
    scout: ['featcap', 'leather', null, 'sleeve', 'cloak'], rider: ['open', 'leather', null, 'sleeve', null], knight: ['great', 'plate', 'greaves', 'steel', 'cloak'],
  };
  // a culture's helmet for each role
  const HELMS = {
    west: { hoodr: 'hood2', band: 'band', kettle: 'kettle', closed: 'closed', crest: 'crest', wild: 'wild', cowl: 'hood', plumed: 'plumed', masked: 'masked', gogcap: 'gogcap', featcap: 'feathercap', open: 'open', great: 'greathelm', sallet: 'sallet' },
    north: { kettle: 'fur', sallet: 'open', closed: 'spectacle', crest: 'open', plumed: 'horned', great: 'spectacle' },
    east: { kettle: 'brim', sallet: 'brim', closed: 'kabuto', crest: 'kabuto', open: 'kabuto', great: 'kabuto', plumed: 'kabuto', featcap: 'brim' },
    classic: { kettle: 'open', sallet: 'open', closed: 'corinth', crest: 'crest', open: 'crest', great: 'corinth', plumed: 'crest' },
    desert: { kettle: 'turban', sallet: 'turbanhelm', closed: 'turbanhelm', crest: 'turbanhelm', open: 'turbanhelm', great: 'turbanhelm', featcap: 'turban', hoodr: 'turban' },
    jungle: { hoodr: 'band', kettle: 'band', sallet: 'band', closed: 'jaguar', crest: 'feather', open: 'band', great: 'eagle', plumed: 'feather', featcap: 'feather', gogcap: 'band' },
    celt: { kettle: 'cap', sallet: 'cap', closed: 'open', crest: 'open', great: 'open', featcap: 'cap' },
    dark: { kettle: 'spikehelm', sallet: 'spikehelm', closed: 'darkhelm', crest: 'spikehelm', open: 'spikehelm', great: 'darkhelm', plumed: 'spikehelm' },
    fey: { kettle: 'cap', sallet: 'cap', closed: 'elfhelm', crest: 'elfhelm', open: 'elfhelm', great: 'elfhelm', plumed: 'elfhelm' },
    // Other-Verse families
    hero: { kettle: 'beret', sallet: 'helm', closed: 'visor', crest: 'helm', open: 'helm', great: 'visor', plumed: 'beret', featcap: 'beret', gogcap: 'goggles' },
    cosmic: { kettle: 'visor', sallet: 'visor', closed: 'visor', crest: 'visor', open: 'visor', great: 'visor', plumed: 'visor', featcap: 'goggles', gogcap: 'goggles' },
    trooper: { hoodr: 'trooper', band: 'trooper', kettle: 'trooper', closed: 'trooper', crest: 'trooper', wild: 'trooper', plumed: 'officercap', masked: 'trooper', gogcap: 'trooper', featcap: 'trooper', open: 'trooper', great: 'trooper', sallet: 'trooper' },
    rebel: { kettle: 'rebelhelm', sallet: 'rebelhelm', closed: 'rebelhelm', crest: 'rebelhelm', open: 'rebelhelm', great: 'pilothelm', plumed: 'rebelhelm', featcap: 'bandana' },
    outlaw: { kettle: 'wrap', sallet: 'wrap', closed: 'helm', crest: 'wrap', open: 'wrap', great: 'visor', plumed: 'wideHat', featcap: 'wideHat', band: 'bandana' },
    mando: { hoodr: 'mando', band: 'mando', kettle: 'mando', closed: 'mando', crest: 'mando', wild: 'mando', plumed: 'mando', masked: 'mando', gogcap: 'mando', featcap: 'mando', open: 'mando', great: 'mando', sallet: 'mando' },
    marine: { hoodr: 'armyhelm', band: 'armyhelm', kettle: 'armyhelm', closed: 'marine', crest: 'marine', wild: 'marine', plumed: 'marine', gogcap: 'marine', featcap: 'armyhelm', open: 'marine', great: 'marine', sallet: 'armyhelm' },
    ork: { kettle: 'spikehelm', sallet: 'spikehelm', closed: 'spikehelm', crest: 'spikehelm', open: 'spikehelm', great: 'spikehelm', plumed: 'spikehelm', gogcap: 'goggles' },
    toy: { hoodr: 'armyhelm', band: 'armyhelm', kettle: 'armyhelm', closed: 'armyhelm', crest: 'armyhelm', wild: 'armyhelm', cowl: 'armyhelm', plumed: 'armyhelm', masked: 'armyhelm', gogcap: 'armyhelm', featcap: 'armyhelm', open: 'armyhelm', great: 'armyhelm', sallet: 'armyhelm' },
  };
  // torsos a culture swaps
  const TORSO_FAM = { east: { plate: 'lamellar', mail: 'lamellar', quilted: 'quilted' }, classic: { plate: 'cuirass', mail: 'linen' }, jungle: { plate: 'quilted', mail: 'quilted', jack: 'vest', leather: 'vest' }, dark: { quilted: 'jack' }, desert: { quilted: 'robecoat', leather: 'robecoat' } };
  // heads that are the people themselves (ears, beaks, skulls...): kept on every class, with a cap or helmet on top
  const SPECIES = new Set(['ears', 'beak', 'fins', 'antennae', 'tentacles', 'tusks', 'devil', 'skull', 'ratears', 'eyes', 'crystal', 'leafy', 'curly', 'halo', 'spikes', 'jackal', 'bullhorns', 'pumpkin', 'pixel']);
  const TOPPER = { kettle: 'tophelm', sallet: 'tophelm', crest: 'topcrest', closed: 'tophelm', open: 'tophelm', great: 'topcrest', plumed: 'topcrest', band: 'topband', masked: 'topband', hoodr: 'topcap', featcap: 'topcap', gogcap: 'topcap', cap: 'topcap' };
  // heads hair shows under (the rest cover it)
  const HAIR_SHOWS = new Set(['band', 'headband', 'bandana', 'cap', 'feathercap', 'gogcap', 'goggles', 'circlet', 'laurel', 'laurelGold', 'flower', 'feather', 'beret', 'sunburst', 'quetzal', 'wild', 'open', 'crest', 'horned', 'wingedhelm', 'antlers', 'tiara', 'brim', 'conical', 'mane', 'veil', 'masked']);
  const TOPWEAR = new Set(['crown', 'circlet', 'tiara', 'laurel', 'laurelGold', 'flower', 'halo', 'feather', 'beret', 'band', 'headband', 'bandana', 'goggles']);
  const COVERS = new Set(['hood', 'hood2', 'masked', 'gasmask', 'veil', 'closed', 'corinth', 'greathelm', 'darkhelm', 'bearhead', 'jaguar', 'eagle']);
  const HELM_ALIAS = { winged: 'wingedhelm', great: 'greathelm', cowl: 'hood', crown: 'crown', wrap: 'wrap', fur: 'fur' };
  const TORSO_ALIAS = { deel: 'robecoat', wrapper: 'sash', gown: 'silk', woad: 'bare', bearskin: 'furs', pelt: 'furs', waistcoat: 'vest', gems: 'gems', coral: 'scale', void: 'void' };
  const HEAVY_ROLE = new Set(['closed', 'great', 'crest', 'kettle']);
  function outfitOf(def, f, look, head, type, skin) {
    if (look.body && look.body !== 'humanoid') return null;
    const cls = def.baseType || type, fam = (skin && skin.fam) || FAM_OF[f.id] || f.fam || 'west';
    const kit = KIT[cls] || (def.wild ? null : KIT.warrior);
    const o = { fam, metal: METAL[fam], hair: HAIR[f.id] || HAIR_FAM[fam], torso: null, legs: null, arms: null, back: null, head, helm2: null };
    if (kit) {
      const [role, torso, legs, arms, back] = kit;
      o.torso = torso && ((TORSO_FAM[fam] || {})[torso] || torso); o.legs = legs; o.arms = arms; o.back = back;
      if (role && head === f.head && !look.head && !look.jackal && !look.horns && !look.hooded && !look.gills && !look.tusks) {
        const key = (HELMS[fam] || {})[role] || HELMS.west[role];
        if (SPECIES.has(head)) o.helm2 = TOPPER[role] || null;
        else if (skin && skin.head && !HEAVY_ROLE.has(role)) o.head = skin.head; // a theme's headgear on all but the heavy troops
        else o.head = key;
      }
    }
    if (look.helm && head === f.head) {
      const k = HELM_ALIAS[look.helm] || look.helm;
      if (k === head) { o.head = head; o.helm2 = null; }
      else if (SPECIES.has(head) && !SPECIES.has(k)) { o.head = head; o.helm2 = TOPWEAR.has(k) ? k : TOPPER[look.helm] || TOPPER[k] || null; if (!o.helm2) o.head = k; }
      else o.head = k;
    }
    if (look.torso) o.torso = TORSO_ALIAS[look.torso] || look.torso;
    if (look.back) o.back = look.back;
    if (look.legs) o.legs = look.legs;
    if (look.arms) o.arms = look.arms;
    if (look.robe) o.torso = null;
    if (o.metal == null) o.metal = null; // east: lacquer in the faction colour (worked out in resolve)
    if (fam === 'jungle' && o.arms === 'steel') o.arms = 'bare';
    if (fam === 'east' && o.arms === 'steel') o.arms = 'lacquer';
    return o;
  }
  A.resolve = function (type, fid, skin) {
    const def = SL.UNITS[type]; let f = SL.FACTIONS[fid];
    skin = skin || SL.getSkin(fid, 0);
    const ul = skin.unitLook && skin.unitLook[type]; // a skin may redress a unit: a Variant's leader, or (with _r) the Variant's whole army
    const look = ul && ul._r ? Object.assign({}, ul) : Object.assign({}, def.look || {}, ul || null);
    const deco = new Set(skin.deco || []);
    // a themed skin dresses everyone in its own headgear, unless the people's heads are their own (beaks, ears, skulls...)
    if (skin.head && !SPECIES.has(f.head) && f.head !== skin.head) f = Object.assign(Object.create(f), { head: skin.head });
    let head = f.head;
    for (const d of skin.deco || []) if (HEAD_DECO.has(d) && d !== 'flower' || (d === 'flower' && !skin.legendary)) { head = d; break; }
    if (look.jackal) head = 'jackal';
    if (look.horns) head = 'bullhorns';
    if (look.hooded) head = skin.wild && skin.head ? skin.head : 'hood';
    if (look.gills) head = 'fins';
    if (look.tusks) head = 'tusks';
    if (look.head) head = look.head;
    const out = outfitOf(def, f, look, head, type, skin);
    if (out) head = out.head;
    let mount = look.mount;
    if (mount === 'horse' && skin.mount) mount = skin.mount;
    else if (mount === 'horse') mount = f.mount && !['turtle', 'broom', 'mech', 'dolphin', 'seahorse', 'eel', 'moth', 'bird'].includes(f.mount) ? f.mount : 'horse';
    if (look.light && mount) mount = mount;
    const L = {
      primary: look.tint && !look.body ? look.tint : skin.primary, secondary: skin.secondary, skin: look.skinCol || (look.bone ? '#e8e4d0' : (skin.ghost ? '#cfe8f0' : skin.skinTone)), saber: look.saber,
      tint: look.tint ? (skin.idx ? U.mix(look.tint, skin.primary, 0.45) : look.tint) : null,
      head, weapon: look.weapon, shield: look.shield, armor: look.armor, robe: look.robe, mount, body: look.body || 'humanoid', kind: look.kind,
      cape: look.cape || deco.has('cape'), wings: look.wings || deco.has('wings'), batWings: f.cat === 'evil' && !skin.legendary, bone: look.bone, glowEyes: deco.has('glowEyes'), gold: look.gold || deco.has('gold'),
      aura: skin.aura, legendary: skin.legendary, ghost: skin.ghost || look.ghost, small: look.small, big: look.big, deco, fx: skin.fx,
      pet: look.pet, tail: look.tail, drum: look.drum, paint: look.paint, pelt: look.pelt, lava: look.lava || deco.has('lava'), glow: look.glow,
      super: !!def.super, long: look.long, runes: look.runes || deco.has('runes'), gem: look.gem, flowers: look.flowers, cauldron: look.cauldron,
      plumes: look.plumes, banner: look.banner, rocket: look.rocket, horn: look.horn, beard: look.beard || (f.head === 'beard' && head !== 'beard'), visor: look.visor,
      // the outfit
      torso: out && out.torso, legs: out && out.legs, arms: out && out.arms, back: out && out.back, helm2: out && out.helm2, hair: out ? out.hair : '#4a3020', fam: out && out.fam,
      metal: out && out.metal ? out.metal : U.mix(skin.primary, '#2a1a1a', 0.45), hero: look.hero, howdah: look.howdah, swarm: look.swarm, pilot: look.pilot, roots: look.roots, tentacled: look.tentacled,
      // Other-Verse looks (art_verse.js): add-on parts, own colours, trims
      parts: look.parts && A.vparts ? A.vparts(look.parts) : null, partsB: look.partsB && A.vparts ? A.vparts(look.partsB) : null, partsN: look.partsN && A.vparts ? A.vparts(look.partsN) : null,
      c1: look.c1, c2: look.c2, c3: look.c3, c4: look.c4, eye: look.eye, noBelt: look.noBelt, noSash: look.noSash, noCape: look.noCape,
      legC: look.legC, bootC: look.bootC, bootH: look.bootH, armC: look.armC, handC: look.handC,
      duo: look.duo, // a Legendary's two-tone scheme (art_verse.js)
    };
    if (look.pc || look.sc || look.hc || look.mc) { // a unit dressed in its own colours (a Legendary skin still tints them, unless the look is the Legendary's own)
      const lg = skin.legendary && !look._own ? 0.35 : 0;
      if (look.pc) L.primary = lg ? U.mix(look.pc, skin.primary, lg) : look.pc;
      if (look.sc) L.secondary = lg ? U.mix(look.sc, skin.secondary, lg) : look.sc;
      if (look.hc) L.hair = look.hc;
      if (look.mc) L.metal = look.mc;
    }
    if (f.toy) toyLook(L, skin, look);
    return L;
  };
  // a little plastic army man: every part in the army's colour, a shade darker for the gear
  // (a Legendary army is moulded in the Legendary's plastic and keeps its glow; a look's pc sets its own plastic)
  function toyLook(L, skin, look) {
    const c = (look && look.pc) || skin.primary, dk = D(c, -0.14), lt = D(c, 0.08);
    L.toy = true; L.primary = c; L.skin = lt; L.secondary = dk; L.metal = c; L.hair = c;
    if (L.tint) L.tint = c;
    if (!skin.legendary) L.aura = null;
    L.cape = false;
    // a hand-painted figure (a Legendary toy army): flesh faces, dark boots and gear, every part in its own paint
    if (look && look.painted) { L.paint = true; L.skin = look.skinCol || '#e0b090'; L.hair = look.hc || '#4a3020'; L.secondary = look.sc || D(c, -0.3); L.metal = look.mc || '#6a6a6a'; }
  }

  // ---------------- headgear ----------------
  function headgear(ctx, k, L, hx, hy) {
    const p = L.primary, s = L.secondary, gold = '#f2c230', r = 5;
    switch (k) {
      case 'horned': P(ctx, [hx - 5.5, hy, hx - 5, hy - 4, hx, hy - 6.5, hx + 5, hy - 4, hx + 5.5, hy], '#9aa3ad'); P(ctx, [hx - 5, hy - 3, hx - 10, hy - 9, hx - 8, hy - 2], '#efe6cf'); P(ctx, [hx + 5, hy - 3, hx + 10, hy - 9, hx + 8, hy - 2], '#d8ceb5'); break;
      case 'hood': P(ctx, [hx - 6.5, hy + 4, hx - 6, hy - 4, hx, hy - 8, hx + 6, hy - 4, hx + 6.5, hy + 4, hx + 4, hy + 1, hx + 4, hy - 3, hx - 4, hy - 3, hx - 4, hy + 1], D(p, -0.25)); break;
      case 'crown': P(ctx, [hx - 5, hy - 3, hx - 5, hy - 9, hx - 2.5, hy - 6, hx, hy - 10, hx + 2.5, hy - 6, hx + 5, hy - 9, hx + 5, hy - 3], gold); C(ctx, hx, hy - 5, 1, '#e0304a', 4); break;
      case 'feather': R(ctx, hx - 5, hy - 4, 10, 2, s); P(ctx, [hx - 3, hy - 4, hx - 5, hy - 13, hx - 1, hy - 4], '#e8483a'); P(ctx, [hx - 1, hy - 4, hx, hy - 15, hx + 1, hy - 4], '#f2c230'); P(ctx, [hx + 1, hy - 4, hx + 5, hy - 13, hx + 3, hy - 4], '#2aa0d0'); break;
      case 'turban': case 'wrap': case 'wraps': P(ctx, [hx - 6, hy - 1, hx - 5, hy - 7, hx, hy - 9, hx + 5, hy - 7, hx + 6, hy - 1], k === 'wraps' ? '#e8dcc0' : s); P(ctx, [hx - 5, hy - 4, hx + 5, hy - 6, hx + 5, hy - 4, hx - 5, hy - 2], D(s, -0.15)); if (k === 'turban') C(ctx, hx, hy - 5, 1.3, '#d0304a', 4); break;
      case 'conical': P(ctx, [hx - 10, hy - 2, hx, hy - 10, hx + 10, hy - 2], '#d8c07a'); P(ctx, [hx, hy - 10, hx + 10, hy - 2, hx, hy - 3], '#bfa660'); break;
      case 'helm': P(ctx, [hx - 5.5, hy, hx - 5, hy - 5, hx, hy - 7, hx + 5, hy - 5, hx + 5.5, hy], '#a8b0ba'); R(ctx, hx - 0.6, hy - 3, 1.2, 5, '#8a929c'); break;
      case 'greathelm': P(ctx, [hx - 5.5, hy + 5, hx - 5.5, hy - 5, hx, hy - 7, hx + 5.5, hy - 5, hx + 5.5, hy + 5], '#b8c0ca'); R(ctx, hx - 4, hy - 1, 8, 1.4, '#30343a'); P(ctx, [hx - 1, hy - 7, hx + 1, hy - 7, hx + 2, hy - 12, hx - 2, hy - 12], s); break;
      case 'wingedhelm': P(ctx, [hx - 5.5, hy, hx - 5, hy - 5, hx, hy - 7, hx + 5, hy - 5, hx + 5.5, hy], '#c9a43a'); P(ctx, [hx - 5, hy - 4, hx - 11, hy - 10, hx - 9, hy - 5, hx - 11, hy - 6, hx - 6, hy - 2], '#f0f0f0'); P(ctx, [hx + 5, hy - 4, hx + 11, hy - 10, hx + 9, hy - 5, hx + 11, hy - 6, hx + 6, hy - 2], '#dcdcdc'); break;
      case 'topknot': P(ctx, [hx - 5, hy - 1, hx - 4, hy - 5, hx, hy - 6, hx + 4, hy - 5, hx + 5, hy - 1], '#2a2a2a'); C(ctx, hx, hy - 8, 2.2, '#2a2a2a', 6); break;
      case 'fur': case 'furTrim': P(ctx, [hx - 6.5, hy - 1, hx - 6, hy - 6, hx - 2, hy - 9, hx + 2, hy - 9, hx + 6, hy - 6, hx + 6.5, hy - 1], '#8a5a3a'); P(ctx, [hx - 7, hy - 1, hx + 7, hy - 1, hx + 6, hy - 3, hx - 6, hy - 3], '#f0ece0'); break;
      case 'laurel': case 'laurelGold': { const c = k === 'laurelGold' ? gold : '#5aa040'; for (let i = -4; i <= 4; i += 2) P(ctx, [hx + i - 1.5, hy - 4, hx + i, hy - 6.5, hx + i + 1.5, hy - 4], c); break; }
      case 'nemes': P(ctx, [hx - 6, hy + 6, hx - 6, hy - 4, hx, hy - 7, hx + 6, hy - 4, hx + 6, hy + 6, hx + 4, hy + 6, hx + 4, hy - 2, hx - 4, hy - 2, hx - 4, hy + 6], '#2a50b0'); for (let i = 0; i < 4; i++) R(ctx, hx - 6, hy - 2 + i * 2.2, 2, 1, gold), R(ctx, hx + 4, hy - 2 + i * 2.2, 2, 1, gold); C(ctx, hx, hy - 5, 1.2, gold, 4); break;
      case 'mask': case 'masquerade': P(ctx, [hx - 5, hy - 3, hx + 5, hy - 3, hx + 4, hy + 4, hx, hy + 6, hx - 4, hy + 4], k === 'mask' ? s : gold); R(ctx, hx - 3, hy - 1, 2, 1.5, '#111'); R(ctx, hx + 1, hy - 1, 2, 1.5, '#111'); if (k === 'mask') { R(ctx, hx - 4, hy + 1, 8, 1, p); P(ctx, [hx - 3, hy - 3, hx - 6, hy - 10, hx - 1, hy - 3], p); P(ctx, [hx + 3, hy - 3, hx + 6, hy - 10, hx + 1, hy - 3], p); } break;
      case 'beanie': P(ctx, [hx - 5.5, hy + 3, hx - 5.5, hy - 3, hx, hy - 7, hx + 5.5, hy - 3, hx + 5.5, hy + 3, hx + 4, hy - 1, hx - 4, hy - 1], p); R(ctx, hx - 5, hy - 3, 10, 1.3, s); C(ctx, hx, hy - 8, 1.5, s, 6); break;
      case 'antlers': line(ctx, [hx - 3, hy - 4, hx - 7, hy - 12, hx - 10, hy - 13], '#8a6a3a', 1.4); line(ctx, [hx - 6, hy - 9, hx - 4, hy - 13], '#8a6a3a', 1.2); line(ctx, [hx + 3, hy - 4, hx + 7, hy - 12, hx + 10, hy - 13], '#8a6a3a', 1.4); line(ctx, [hx + 6, hy - 9, hx + 4, hy - 13], '#8a6a3a', 1.2); break;
      case 'skull': C(ctx, hx, hy - 1, 6, '#ece6d2', 8); R(ctx, hx - 3.5, hy - 1, 2.5, 2.5, '#222'); R(ctx, hx + 1, hy - 1, 2.5, 2.5, '#222'); R(ctx, hx - 2, hy + 3, 4, 1, '#888'); break;
      case 'spikes': for (let i = -4; i <= 4; i += 2) P(ctx, [hx + i - 1.4, hy - 4, hx + i, hy - 11 + Math.abs(i) * 0.6, hx + i + 1.4, hy - 4], '#2a2228'); break;
      case 'witch': P(ctx, [hx - 10, hy - 3, hx + 10, hy - 3, hx + 6, hy - 5, hx - 6, hy - 5], '#2a1a3a'); P(ctx, [hx - 5, hy - 5, hx + 5, hy - 5, hx + 3, hy - 12, hx + 7, hy - 17], '#2a1a3a'); R(ctx, hx - 5, hy - 6, 10, 1.4, s); break;
      case 'circlet': R(ctx, hx - 5, hy - 4, 10, 1.4, gold); C(ctx, hx, hy - 4, 1.5, L.secondary, 4); break;
      case 'halo': ctx.save(); ctx.strokeStyle = L.aura || '#ffe680'; ctx.lineWidth = 1.5; ctx.shadowColor = ctx.strokeStyle; ctx.shadowBlur = 6; ctx.beginPath(); ctx.ellipse(hx, hy - 9, 5, 1.8, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); break;
      case 'gnomecap': P(ctx, [hx - 6, hy - 2, hx + 6, hy - 2, hx + 1, hy - 18], '#d8302a'); P(ctx, [hx + 6, hy - 2, hx + 1, hy - 18, hx + 1, hy - 2], '#a82020'); break;
      case 'bandana': case 'headband': R(ctx, hx - 5.5, hy - 4, 11, 2.2, k === 'headband' ? '#e02a2a' : s); P(ctx, [hx + 5, hy - 3, hx + 9, hy - 1, hx + 8, hy + 1], k === 'headband' ? '#e02a2a' : s); break;
      case 'fins': P(ctx, [hx - 5, hy, hx - 10, hy - 5, hx - 5, hy - 3], '#3ac0c0'); P(ctx, [hx + 5, hy, hx + 10, hy - 5, hx + 5, hy - 3], '#2aa0a0'); P(ctx, [hx - 2, hy - 5, hx, hy - 11, hx + 2, hy - 5], '#3ac0c0'); break;
      case 'leafy': for (const [dx, dy, c] of [[-4, -6, '#5ab040'], [0, -9, '#4a9a30'], [4, -6, '#6ac050']]) P(ctx, [hx + dx - 2, hy - 3, hx + dx, hy + dy - 2, hx + dx + 2, hy - 3], c); break;
      case 'crystal': for (const [dx, h, c] of [[-3, 8, '#9af0ff'], [0, 12, '#c8a0ff'], [3, 8, '#9af0ff']]) P(ctx, [hx + dx - 1.6, hy - 3, hx + dx, hy - 3 - h, hx + dx + 1.6, hy - 3], c); break;
      case 'ears': P(ctx, [hx - 5, hy - 1, hx - 9, hy - 5, hx - 5, hy - 3], L.skin); P(ctx, [hx + 5, hy - 1, hx + 9, hy - 5, hx + 5, hy - 3], D(L.skin, -0.1)); P(ctx, [hx - 5, hy - 1, hx - 4, hy - 5, hx, hy - 6, hx + 4, hy - 5, hx + 5, hy - 1, hx + 3, hy - 3, hx - 3, hy - 3], '#f0e0a0'); break;
      case 'tusks': P(ctx, [hx - 1, hy - 5, hx + 1, hy - 5, hx + 1, hy - 10, hx - 1, hy - 10], '#2a2a2a'); P(ctx, [hx - 3, hy + 2, hx - 2, hy - 1, hx - 1, hy + 2], '#f0ead8'); P(ctx, [hx + 3, hy + 2, hx + 2, hy - 1, hx + 1, hy + 2], '#f0ead8'); break;
      case 'goggles': R(ctx, hx - 5.5, hy - 4, 11, 1.6, '#5a3a2a'); C(ctx, hx - 2.3, hy - 3.3, 1.8, '#9ad8f0', 6); C(ctx, hx + 2.3, hy - 3.3, 1.8, '#9ad8f0', 6); break;
      case 'tricorn': P(ctx, [hx - 9, hy - 3, hx, hy - 6, hx + 9, hy - 3, hx + 5, hy - 9, hx, hy - 8, hx - 5, hy - 9], '#1a1a1a'); R(ctx, hx - 6, hy - 4, 12, 0.9, '#d4af37'); break;
      case 'wideHat': P(ctx, [hx - 10, hy - 3, hx + 10, hy - 3, hx + 7, hy - 5, hx - 7, hy - 5], '#6a4a2a'); P(ctx, [hx - 5, hy - 5, hx + 5, hy - 5, hx + 4, hy - 10, hx - 4, hy - 10], '#7a5a3a'); break;
      case 'sunburst': for (let i = 0; i < 7; i++) { const a = Math.PI + i / 6 * Math.PI; P(ctx, [hx + Math.cos(a - 0.15) * 5, hy - 2 + Math.sin(a - 0.15) * 5, hx + Math.cos(a) * 11, hy - 2 + Math.sin(a) * 11, hx + Math.cos(a + 0.15) * 5, hy - 2 + Math.sin(a + 0.15) * 5], gold); } break;
      case 'dragonhat': case 'dragonhelm': P(ctx, [hx - 5.5, hy, hx - 5, hy - 5, hx, hy - 7, hx + 5, hy - 5, hx + 5.5, hy], k === 'dragonhat' ? '#d42a2a' : '#5a2020'); P(ctx, [hx - 4, hy - 5, hx - 8, hy - 12, hx - 2, hy - 6], gold); P(ctx, [hx + 4, hy - 5, hx + 8, hy - 12, hx + 2, hy - 6], gold); break;
      case 'quetzal': for (let i = -3; i <= 3; i++) P(ctx, [hx + i * 1.6 - 1.4, hy - 4, hx + i * 3.4, hy - 16 + Math.abs(i), hx + i * 1.6 + 1.4, hy - 4], i % 2 ? '#1fbf8f' : '#e83f6f'); R(ctx, hx - 5, hy - 4, 10, 2, gold); break;
      case 'beak': P(ctx, [hx + 3, hy - 1, hx + 9, hy + 1, hx + 3, hy + 2], '#f2c230'); P(ctx, [hx - 5, hy - 2, hx - 3, hy - 9, hx, hy - 6, hx + 3, hy - 9, hx + 5, hy - 2], '#f5f0e0'); break;
      case 'shellcrown': P(ctx, [hx - 6, hy - 3, hx - 4, hy - 10, hx, hy - 12, hx + 4, hy - 10, hx + 6, hy - 3], '#f0c8b0'); for (let i = -3; i <= 3; i += 2) line(ctx, [hx, hy - 3, hx + i * 1.4, hy - 11], '#d0a890', 0.8); break;
      case 'foxmask': P(ctx, [hx - 5, hy + 1, hx - 5, hy - 4, hx + 5, hy - 4, hx + 5, hy + 1, hx, hy + 6], '#ffffff'); P(ctx, [hx - 5, hy - 3, hx - 6, hy - 11, hx - 1, hy - 4], '#ffffff'); P(ctx, [hx + 5, hy - 3, hx + 6, hy - 11, hx + 1, hy - 4], '#f0f0f0'); R(ctx, hx - 4, hy - 1, 3, 1, '#d02a2a'); R(ctx, hx + 1, hy - 1, 3, 1, '#d02a2a'); break;
      case 'devil': P(ctx, [hx - 4, hy - 4, hx - 7, hy - 11, hx - 2, hy - 5], '#2a0a0a'); P(ctx, [hx + 4, hy - 4, hx + 7, hy - 11, hx + 2, hy - 5], '#2a0a0a'); break;
      case 'highcollar': P(ctx, [hx - 9, hy + 6, hx - 7, hy - 6, hx - 4, hy + 4], s); P(ctx, [hx + 9, hy + 6, hx + 7, hy - 6, hx + 4, hy + 4], D(s, -0.2)); P(ctx, [hx - 5, hy - 2, hx - 4, hy - 5, hx, hy - 6, hx + 4, hy - 5, hx + 5, hy - 2, hx, hy - 4], '#1a1a1a'); break;
      case 'ratears': C(ctx, hx - 5, hy - 5, 2.6, '#8a7a6a'); C(ctx, hx + 5, hy - 5, 2.6, '#7a6a5a'); C(ctx, hx - 5, hy - 5, 1.3, '#e0a0a0'); C(ctx, hx + 5, hy - 5, 1.3, '#e0a0a0'); P(ctx, [hx + 3, hy, hx + 8, hy + 2, hx + 3, hy + 3], '#8a7a6a'); break;
      case 'eyes': P(ctx, [hx - 6, hy + 4, hx - 6, hy - 4, hx, hy - 8, hx + 6, hy - 4, hx + 6, hy + 4, hx + 4, hy + 1, hx + 4, hy - 3, hx - 4, hy - 3, hx - 4, hy + 1], '#1a1a2a'); for (const [dx, dy] of [[-2, -5], [2, -5], [0, -6.5], [-3.5, -3.5], [3.5, -3.5]]) C(ctx, hx + dx, hy + dy, 0.9, '#e02a8a', 4); break;
      case 'tentacles': for (let i = -3; i <= 3; i += 1.5) line(ctx, [hx + i, hy + 2, hx + i * 1.3, hy + 7, hx + i * 0.8 + 1, hy + 9], '#4a8a7a', 1.3); break;
      case 'beard': P(ctx, [hx - 5, hy, hx + 5, hy, hx + 4, hy + 8, hx, hy + 10, hx - 4, hy + 8], '#c86a2a'); P(ctx, [hx - 5.5, hy - 1, hx - 5, hy - 5, hx, hy - 7, hx + 5, hy - 5, hx + 5.5, hy - 1], '#8a929c'); break;
      case 'antennae': line(ctx, [hx - 2, hy - 4, hx - 5, hy - 11], '#3a3a3a', 0.8); line(ctx, [hx + 2, hy - 4, hx + 5, hy - 11], '#3a3a3a', 0.8); C(ctx, hx - 5, hy - 11, 1.3, '#ff9ad8', 4); C(ctx, hx + 5, hy - 11, 1.3, '#9affd8', 4); break;
      case 'icecrown': for (let i = -4; i <= 4; i += 2) P(ctx, [hx + i - 1.3, hy - 4, hx + i, hy - 12 + Math.abs(i) * 0.5, hx + i + 1.3, hy - 4], i % 4 ? '#c0f0ff' : '#8ad0f0'); break;
      case 'curly': for (const [dx, dy] of [[-4, -3], [-2, -6], [1, -6], [4, -4], [-5, 0], [5, 0]]) C(ctx, hx + dx, hy + dy, 2, '#8a5a2a', 6); break;
      case 'beret': P(ctx, [hx - 6, hy - 3, hx - 4, hy - 7, hx + 3, hy - 8, hx + 7, hy - 5, hx + 5, hy - 3], s); break;
      case 'flower': R(ctx, hx - 5, hy - 4, 10, 1.4, '#3a9a3a'); for (const [dx, c] of [[-3, '#ff6a9a'], [0, '#ffd04a'], [3, '#ff8a4a']]) C(ctx, hx + dx, hy - 4.5, 1.8, c, 5); break;
      case 'jackal': P(ctx, [hx - 5, hy + 1, hx - 5, hy - 4, hx - 3, hy - 13, hx - 1, hy - 5, hx + 1, hy - 5, hx + 3, hy - 13, hx + 5, hy - 4, hx + 5, hy + 1], '#1a1a1a'); P(ctx, [hx + 3, hy - 1, hx + 9, hy + 2, hx + 3, hy + 3], '#1a1a1a'); R(ctx, hx - 5, hy + 1, 10, 1.2, '#e6c35c'); break;
      case 'bullhorns': P(ctx, [hx - 5, hy - 3, hx - 11, hy - 6, hx - 10, hy - 11, hx - 8, hy - 6], '#efe6cf'); P(ctx, [hx + 5, hy - 3, hx + 11, hy - 6, hx + 10, hy - 11, hx + 8, hy - 6], '#d8ceb5'); break;
      case 'visor': P(ctx, [hx - 5.5, hy + 1, hx - 5, hy - 5, hx, hy - 7, hx + 5, hy - 5, hx + 5.5, hy + 1], '#3a3a44'); ctx.save(); ctx.shadowColor = L.aura || '#3cf2ff'; ctx.shadowBlur = 5; R(ctx, hx - 4.5, hy - 2, 9, 2, L.aura || '#3cf2ff'); ctx.restore(); break;
      case 'helmetDive': C(ctx, hx, hy, 7, '#c8893a', 10); C(ctx, hx, hy, 4.5, '#9af0ff', 10); break;
      case 'feathercap': P(ctx, [hx - 6, hy - 3, hx - 3, hy - 8, hx + 4, hy - 8, hx + 7, hy - 3], '#2a6a2a'); P(ctx, [hx + 3, hy - 8, hx + 10, hy - 15, hx + 5, hy - 7], '#c02020'); break;
      case 'tiara': P(ctx, [hx - 5, hy - 3, hx - 3, hy - 6, hx, hy - 9, hx + 3, hy - 6, hx + 5, hy - 3], '#ffd0f0'); C(ctx, hx, hy - 6.5, 1.5, '#ff5ab8', 5); break;
      case 'pumpkin': C(ctx, hx, hy, 6.5, '#ff7518', 10); P(ctx, [hx - 3, hy - 2, hx - 1, hy - 2, hx - 2, hy], '#ffe04a'); P(ctx, [hx + 1, hy - 2, hx + 3, hy - 2, hx + 2, hy], '#ffe04a'); R(ctx, hx - 0.8, hy - 9, 1.6, 3, '#3a6a2a'); return true;
      // ---- Other-Verse headgear ----
      case 'trooper': { // white helmet, black lenses, a frowning grille
        P(ctx, [hx - 6, hy + 5, hx - 6, hy - 4, hx - 3, hy - 8, hx + 3, hy - 8, hx + 6, hy - 4, hx + 6, hy + 5, hx + 3, hy + 6, hx - 3, hy + 6], '#f4f4f4');
        P(ctx, [hx - 5, hy - 2, hx - 1, hy - 1.4, hx - 1.4, hy + 1, hx - 4.6, hy + 0.4], '#14141a'); P(ctx, [hx + 5, hy - 2, hx + 1, hy - 1.4, hx + 1.4, hy + 1, hx + 4.6, hy + 0.4], '#14141a');
        line(ctx, [hx - 2.4, hy + 3.6, hx, hy + 2.6, hx + 2.4, hy + 3.6], '#5a5a66', 0.9); R(ctx, hx - 6, hy - 3.6, 12, 0.8, '#b8b8c4'); break; }
      case 'officercap': P(ctx, [hx - 6, hy - 2, hx - 5.5, hy - 6, hx + 5.5, hy - 6, hx + 6, hy - 2], '#4a5048'); R(ctx, hx - 6.5, hy - 2.4, 13, 1.4, '#2a2e28'); R(ctx, hx - 2, hy - 5, 4, 1.2, '#c02020'); break;
      case 'rebelhelm': C(ctx, hx, hy - 2, 6.2, '#d0ccb8', 10); R(ctx, hx - 6.4, hy - 1.4, 12.8, 1.6, '#8a8670'); R(ctx, hx - 4, hy - 0.2, 8, 1.4, '#3a3a2a'); break;
      case 'pilothelm': C(ctx, hx, hy - 1, 6.4, '#e86a1a', 10); R(ctx, hx - 4.6, hy - 2, 9.2, 3.6, '#1a1a22'); R(ctx, hx - 0.6, hy - 7.4, 1.2, 4, '#f0f0f0'); C(ctx, hx - 5, hy + 1, 1.2, '#f0f0f0', 4); break;
      case 'mando': { // the T-visor
        P(ctx, [hx - 6, hy + 5, hx - 6, hy - 4, hx - 3, hy - 8, hx + 3, hy - 8, hx + 6, hy - 4, hx + 6, hy + 5], L.metal || '#a8b0b8');
        P(ctx, [hx - 5.4, hy - 2.6, hx + 5.4, hy - 2.6, hx + 5.4, hy - 0.8, hx + 1.1, hy - 0.8, hx + 1.1, hy + 4.6, hx - 1.1, hy + 4.6, hx - 1.1, hy - 0.8, hx - 5.4, hy - 0.8], '#101014');
        R(ctx, hx + 5.2, hy - 6, 1, 4, '#5a5a62'); line(ctx, [hx - 4, hy - 6, hx + 3, hy - 7], 'rgba(255,255,255,0.45)', 0.8); break; }
      case 'marine': { // power-armour helm: a grille mouth and glowing lenses
        P(ctx, [hx - 6.4, hy + 5, hx - 6.4, hy - 3, hx - 3, hy - 7.6, hx + 3, hy - 7.6, hx + 6.4, hy - 3, hx + 6.4, hy + 5, hx + 2, hy + 7, hx - 2, hy + 7], L.primary);
        ctx.save(); ctx.shadowColor = '#ff3a2a'; ctx.shadowBlur = 5; C(ctx, hx - 2.6, hy - 1.4, 1.5, '#ff4a2a', 5); C(ctx, hx + 2.6, hy - 1.4, 1.5, '#ff4a2a', 5); ctx.restore();
        P(ctx, [hx - 2.4, hy + 2, hx + 2.4, hy + 2, hx + 1.6, hy + 6.4, hx - 1.6, hy + 6.4], '#3a3a40'); for (let i = -1; i <= 1; i++) line(ctx, [hx + i * 0.9, hy + 2.6, hx + i * 0.9, hy + 5.8], '#7a7a84', 0.5);
        R(ctx, hx - 0.8, hy - 7.6, 1.6, 4, L.secondary); break; }
      case 'armyhelm': P(ctx, [hx - 6.6, hy - 0.4, hx - 6, hy - 5, hx - 2.6, hy - 7.6, hx + 2.6, hy - 7.6, hx + 6, hy - 5, hx + 6.6, hy - 0.4], D(L.primary, -0.08)); R(ctx, hx - 7, hy - 1.2, 14, 1.2, D(L.primary, -0.2)); break;
      case 'capcowl': P(ctx, [hx - 5.6, hy + 1, hx - 5.4, hy - 5, hx, hy - 7.6, hx + 5.4, hy - 5, hx + 5.6, hy + 1, hx + 4, hy - 1, hx - 4, hy - 1], '#2a4ab0'); P(ctx, [hx - 1.4, hy - 2.6, hx, hy - 6.4, hx + 1.4, hy - 2.6], '#f0f0f0');
        P(ctx, [hx - 5.4, hy - 3, hx - 8.6, hy - 6, hx - 5.6, hy - 1], '#f0f0f0'); P(ctx, [hx + 5.4, hy - 3, hx + 8.6, hy - 6, hx + 5.6, hy - 1], '#e0e0e0'); break;
      case 'starlord': { // a masked helmet with glowing red eyes
        P(ctx, [hx - 6, hy + 5, hx - 6, hy - 4, hx - 2, hy - 8, hx + 2, hy - 8, hx + 6, hy - 4, hx + 6, hy + 5, hx, hy + 7], '#5a5a62');
        for (let i = -4; i <= 4; i += 2) line(ctx, [hx + i, hy - 7, hx + i * 1.2, hy - 4], '#8a8a94', 0.6);
        ctx.save(); ctx.shadowColor = '#ff2a1a'; ctx.shadowBlur = 6; P(ctx, [hx - 5, hy - 2, hx - 0.8, hy - 1, hx - 1.4, hy + 1.4, hx - 4.6, hy + 0.6], '#ff3a2a'); P(ctx, [hx + 5, hy - 2, hx + 0.8, hy - 1, hx + 1.4, hy + 1.4, hx + 4.6, hy + 0.6], '#ff3a2a'); ctx.restore(); break; }
      case 'doommask': { // a riveted steel mask under a green hood
        P(ctx, [hx - 7, hy + 6, hx - 6.6, hy - 4, hx, hy - 9, hx + 6.6, hy - 4, hx + 7, hy + 6, hx + 4.6, hy + 2, hx + 4.6, hy - 3, hx - 4.6, hy - 3, hx - 4.6, hy + 2], '#2a5a2a');
        P(ctx, [hx - 4.6, hy - 3, hx + 4.6, hy - 3, hx + 4, hy + 5, hx, hy + 6.4, hx - 4, hy + 5], '#9aa0a8'); R(ctx, hx - 3.4, hy - 1, 2.4, 1.2, '#14141a'); R(ctx, hx + 1, hy - 1, 2.4, 1.2, '#14141a');
        for (const [dx, dy] of [[-3.6, -2.4], [3.6, -2.4], [-3.4, 3.6], [3.4, 3.6]]) C(ctx, hx + dx, hy + dy, 0.5, '#6a6a74', 3); R(ctx, hx - 1.6, hy + 3, 3.2, 0.7, '#3a3a40'); break; }
      case 'spikehelm': P(ctx, [hx - 5.8, hy, hx - 5.4, hy - 5, hx, hy - 7, hx + 5.4, hy - 5, hx + 5.8, hy], '#4a4a54'); for (let i = -3; i <= 3; i += 3) P(ctx, [hx + i - 1, hy - 5.6, hx + i, hy - 11, hx + i + 1, hy - 5.6], '#2a2a30'); break;
      case 'pixel': R(ctx, hx - 5, hy - 5, 10, 10, L.primary); R(ctx, hx - 3, hy - 2, 2, 2, L.aura || '#0ff'); R(ctx, hx + 1, hy - 2, 2, 2, L.aura || '#0ff'); return true;
    }
    return false;
  }

  // ---------------- weapons ----------------
  function weapon(ctx, k, L, x, y) {
    const wood = '#8a5a2a', steel = '#d0d8e0', p = L.primary;
    if (A.VWEAP && A.VWEAP[k]) { A.vdraw(ctx, L, A.VWEAP[k], 'all'); return; } // Other-Verse weapons (art_verse.js)
    switch (k) {
      case 'club': line(ctx, [x, y + 3, x + 3, y - 8], wood, 2.4); C(ctx, x + 3, y - 8, 2.2, D(wood, -0.1), 6); break;
      case 'bow': ctx.beginPath(); ctx.arc(x - 2, y - 3, 8, -1.2, 1.2); ctx.strokeStyle = wood; ctx.lineWidth = 1.6; ctx.stroke(); line(ctx, [x + 0.9, y - 10.5, x + 0.9, y + 4.5], '#eee', 0.5); break;
      case 'spear': case 'javelin': case 'harpoon': line(ctx, [x, y + 6, x + 2, y - 16], wood, 1.4); P(ctx, [x + 0.6, y - 15, x + 2.4, y - 21, x + 3.6, y - 15], steel); if (k === 'harpoon') line(ctx, [x + 1, y - 16, x - 1, y - 14], steel, 0.8); break;
      case 'pike': line(ctx, [x, y + 6, x + 3, y - 22], wood, 1.4); P(ctx, [x + 1.8, y - 21, x + 3.4, y - 27, x + 4.6, y - 21], steel); break;
      case 'lance': P(ctx, [x - 1, y, x + 1, y, x + 12, y - 14], '#e8e0c0'); P(ctx, [x - 2, y + 1, x + 2, y + 1, x + 1, y - 2, x - 1, y - 2], p); break;
      case 'dagger': line(ctx, [x, y, x + 2, y - 6], steel, 1.4); break;
      case 'sword': case 'katana': case 'sabre': case 'rapier': case 'khopesh':
        if (k === 'khopesh') { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 1, y - 7); ctx.quadraticCurveTo(x + 6, y - 12, x + 3, y - 15); ctx.strokeStyle = steel; ctx.lineWidth = 1.6; ctx.stroke(); }
        else { line(ctx, [x, y, x + (k === 'katana' || k === 'sabre' ? 4 : 2), y - (k === 'rapier' ? 15 : 13)], steel, k === 'rapier' ? 0.9 : 1.7); line(ctx, [x - 2, y - 1, x + 2, y - 1.5], '#c9a43a', 1.4); }
        break;
      case 'axe': case 'cleaver': line(ctx, [x, y + 3, x + 2, y - 11], wood, 1.6); P(ctx, k === 'axe' ? [x + 1.5, y - 11, x + 7, y - 13, x + 7, y - 6, x + 2, y - 7] : [x + 1, y - 12, x + 8, y - 12, x + 8, y - 5, x + 1, y - 6], steel); break;
      case 'hammer': line(ctx, [x, y + 3, x + 2, y - 11], wood, 1.6); P(ctx, [x - 2, y - 15, x + 6, y - 15, x + 6, y - 9, x - 2, y - 9], '#8a929c'); break;
      case 'pick': line(ctx, [x, y + 3, x + 2, y - 10], wood, 1.4); ctx.beginPath(); ctx.moveTo(x - 4, y - 8); ctx.quadraticCurveTo(x + 2, y - 13, x + 8, y - 8); ctx.strokeStyle = '#8a929c'; ctx.lineWidth = 1.6; ctx.stroke(); break;
      case 'scythe': line(ctx, [x, y + 5, x + 2, y - 17], '#3a2a2a', 1.4); ctx.beginPath(); ctx.moveTo(x + 2, y - 17); ctx.quadraticCurveTo(x - 6, y - 19, x - 9, y - 12); ctx.strokeStyle = steel; ctx.lineWidth = 1.8; ctx.stroke(); break;
      case 'trident': line(ctx, [x, y + 6, x + 1, y - 16], '#c9a43a', 1.3); line(ctx, [x - 2.5, y - 14, x - 2, y - 19], '#c9a43a', 1); line(ctx, [x + 1, y - 16, x + 1, y - 21], '#c9a43a', 1); line(ctx, [x + 4, y - 14, x + 4, y - 19], '#c9a43a', 1); line(ctx, [x - 2.5, y - 14, x + 4, y - 14], '#c9a43a', 1); break;
      case 'staff': line(ctx, [x, y + 6, x + 1, y - 18], wood, 1.5); C(ctx, x + 1, y - 19, 2.2, L.aura || L.secondary, 6); break;
      case 'orb': ctx.save(); ctx.shadowColor = L.glow || L.aura || L.secondary; ctx.shadowBlur = 8; C(ctx, x + 1, y - 5, 3, L.glow || L.aura || L.secondary, 8); ctx.restore(); break;
      case 'sling': line(ctx, [x, y, x + 4, y - 8, x + 1, y - 10], '#6a4a2a', 0.8); C(ctx, x + 1, y - 10, 1.2, '#888', 4); break;
      case 'blowgun': line(ctx, [x - 4, y - 4, x + 9, y - 6], '#8a6a3a', 1.5); break;
      case 'paddle': line(ctx, [x, y + 5, x + 2, y - 12], wood, 1.3); P(ctx, [x + 0.5, y - 12, x + 3.5, y - 12, x + 3, y - 18, x + 1, y - 18], D(wood, 0.15)); break;
      case 'crossbow': case 'musket': line(ctx, [x - 3, y - 3, x + 9, y - 6], k === 'musket' ? '#5a3a1a' : wood, 1.8); if (k === 'crossbow') line(ctx, [x + 6, y - 9, x + 7, y - 2], wood, 1.2); else line(ctx, [x + 4, y - 5, x + 12, y - 7], '#555', 1); break;
      case 'lantern': line(ctx, [x, y + 2, x + 2, y - 8], wood, 1.2); ctx.save(); ctx.shadowColor = '#ffd76a'; ctx.shadowBlur = 8; R(ctx, x, y - 8, 4, 5, '#ffd76a'); ctx.restore(); break;
      case 'bomb': C(ctx, x + 2, y - 3, 3.5, '#2a2a2a', 8); line(ctx, [x + 3, y - 6, x + 5, y - 9], '#ffa030', 1); break;
      case 'web': ctx.strokeStyle = '#f0f0f0'; ctx.lineWidth = 0.6; for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; line(ctx, [x + 2, y - 5, x + 2 + Math.cos(a) * 4, y - 5 + Math.sin(a) * 4], '#f0f0f0', 0.5); } break;
      case 'thorn': P(ctx, [x, y - 2, x + 8, y - 6, x + 1, y - 5], '#5a8a3a'); break;
      case 'horn': { // a curved war horn raised to the lips, with a bell flare
        ctx.beginPath(); ctx.moveTo(x - 1, y - 9); ctx.quadraticCurveTo(x + 7, y - 6, x + 8, y - 14); ctx.strokeStyle = '#e8d8a8'; ctx.lineWidth = 2.2; ctx.stroke();
        P(ctx, [x + 6, y - 14, x + 10, y - 14, x + 11, y - 18, x + 5, y - 18], '#d8b860'); line(ctx, [x + 2, y - 8.5, x + 4, y - 9.5], '#a08040', 1.2); break; }
      case 'halberd': line(ctx, [x, y + 6, x + 3, y - 22], wood, 1.4); P(ctx, [x + 2.4, y - 21, x + 3.6, y - 27, x + 4.4, y - 21], steel); P(ctx, [x + 2.6, y - 19, x + 8, y - 21, x + 8, y - 15, x + 2.4, y - 16], steel); P(ctx, [x + 2.2, y - 18, x - 1.6, y - 19, x + 2.1, y - 16.6], '#9aa3ad'); break;
      case 'guandao': line(ctx, [x, y + 6, x + 3, y - 18], '#8a2020', 1.5); ctx.beginPath(); ctx.moveTo(x + 2.6, y - 17); ctx.quadraticCurveTo(x + 10, y - 20, x + 6, y - 28); ctx.lineTo(x + 3.6, y - 19); ctx.closePath(); ctx.fillStyle = steel; ctx.fill(); C(ctx, x + 2.9, y - 17.5, 1.2, '#f2c230', 4); line(ctx, [x + 3, y - 17, x + 0.4, y - 14], '#d02a2a', 1); break;
      case 'firelance': { line(ctx, [x, y + 6, x + 2, y - 16], wood, 1.4); P(ctx, [x + 0.6, y - 15, x + 2.4, y - 21, x + 3.6, y - 15], steel); R(ctx, x + 1.4, y - 14, 2.6, 4.4, '#c03a2a'); const fl = (Math.sin(POSE.t * 9) + 1) * 0.5; ctx.save(); ctx.shadowColor = '#ffa030'; ctx.shadowBlur = 6; P(ctx, [x + 4, y - 13, x + 9 + fl * 3, y - 14 - fl, x + 4, y - 11], '#ffb040'); ctx.restore(); break; }
      case 'macana': line(ctx, [x, y + 3, x + 2, y - 12], wood, 2.4); for (let i = 0; i < 5; i++) { const yy = y - 3 - i * 2; P(ctx, [x - 0.6, yy, x - 2.6, yy - 0.8, x - 0.4, yy - 1.4], '#1a1a22'); P(ctx, [x + 3, yy - 0.4, x + 5, yy - 1.2, x + 3.2, yy - 1.8], '#1a1a22'); } break;
      case 'sharkclub': line(ctx, [x, y + 3, x + 2.4, y - 12], wood, 2.6); for (let i = 0; i < 6; i++) { const yy = y - 1 - i * 2; P(ctx, [x + 2.6, yy, x + 4.6, yy - 0.8, x + 2.8, yy - 1.5], '#f4f0e0'); } break;
      case 'mace': line(ctx, [x, y + 3, x + 2, y - 9], wood, 1.6); C(ctx, x + 2.2, y - 10.5, 2.8, '#8a929c', 8); for (const [dx, dy] of [[-3, 0], [3, 0], [0, -3], [-2, -2.2], [2, -2.2]]) C(ctx, x + 2.2 + dx, y - 10.5 + dy, 0.9, '#c0c8d0', 4); break;
      case 'pole': line(ctx, [x - 1, y + 6, x + 3, y - 22], '#a08050', 1.6); line(ctx, [x + 3, y - 22, x + 6, y - 20], '#a08050', 1.2); break;
      case 'lasso': line(ctx, [x, y, x + 2, y - 6], '#a07a40', 1); ctx.beginPath(); ctx.ellipse(x + 4, y - 14 + Math.sin(POSE.t * 6) * 0.6, 6, 2.4, Math.sin(POSE.t * 6) * 0.3, 0, Math.PI * 2); ctx.strokeStyle = '#c09a50'; ctx.lineWidth = 1; ctx.stroke(); break;
      case 'net': ctx.save(); ctx.strokeStyle = '#d8c8a0'; ctx.lineWidth = 0.6; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x - 1 + i * 2.4, y + 1); ctx.lineTo(x + 3 + i * 1.6, y - 10); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x - 1, y - 2 - i * 2.6); ctx.lineTo(x + 8, y - 3 - i * 2.4); ctx.stroke(); } ctx.restore(); C(ctx, x + 8, y + 1, 1, '#8a929c', 4); break;
      case 'kantele': P(ctx, [x - 1, y - 2, x + 8, y - 4, x + 8, y - 9, x - 1, y - 7], '#b07a3a'); P(ctx, [x - 1, y - 7, x + 8, y - 9, x + 7, y - 10, x - 1, y - 8], '#d8a060'); for (let i = 0; i < 4; i++) line(ctx, [x, y - 3 - i, x + 7.5, y - 5 - i], '#f4f0e0', 0.35); break;
      case 'mirror': line(ctx, [x, y + 2, x + 1, y - 6], '#c9a43a', 1.4); ctx.save(); ctx.shadowColor = '#fff4a0'; ctx.shadowBlur = 8; C(ctx, x + 1.5, y - 10, 4.2, '#f2c230', 10); C(ctx, x + 1.5, y - 10, 3, '#fffbe0', 10); ctx.restore(); break;
      case 'torch': line(ctx, [x, y + 3, x + 2, y - 9], wood, 1.6); ctx.save(); ctx.shadowColor = '#ff8a1a'; ctx.shadowBlur = 8; { const fl = Math.sin(POSE.t * 11) * 0.8; P(ctx, [x + 0.2, y - 9, x + 2.2 + fl, y - 16, x + 4, y - 9], '#ff8a1a'); P(ctx, [x + 1, y - 9, x + 2.2 + fl * 0.6, y - 13, x + 3.2, y - 9], '#ffe04a'); } ctx.restore(); break;
      case 'flamer': { R(ctx, x - 3, y - 6, 11, 2.4, '#4a4a50'); R(ctx, x + 7, y - 6.4, 2, 3.2, '#2a2a2a'); line(ctx, [x - 3, y - 4, x - 6, y + 2], '#3a3a3a', 1); const fl = (Math.sin(POSE.t * 10) + 1) * 0.5; ctx.save(); ctx.shadowColor = '#ff6a1a'; ctx.shadowBlur = 6; ctx.globalAlpha *= 0.7 + fl * 0.3; P(ctx, [x + 9, y - 6.4, x + 13 + fl * 2, y - 7.4, x + 14 + fl * 2, y - 4.4, x + 9, y - 3.6], '#ff8a1a'); ctx.restore(); break; }
      case 'boulder': C(ctx, x + 2, y - 12, 6, '#8a8278', 10); C(ctx, x + 0.5, y - 13.5, 2.4, '#a8a094', 6); C(ctx, x + 4, y - 10, 1.4, '#6a6258', 4); break;
      case 'censer': line(ctx, [x, y, x + 3, y - 7], '#8a7a5a', 0.6); C(ctx, x + 3, y - 4, 2.4, '#8a6a2a', 6); ctx.save(); ctx.globalAlpha *= 0.55; const pf = (POSE.t * 4) % 6; C(ctx, x + 4, y - 7 - pf, 1.6 + pf * 0.3, '#9ac850', 6); C(ctx, x + 2, y - 9 - pf * 0.7, 1.2 + pf * 0.2, '#7aa840', 6); ctx.restore(); break;
      case 'cauldron': { C(ctx, x + 3, y - 3, 4.6, '#2a2a2a', 10); R(ctx, x - 1.6, y - 7.6, 9.2, 1.4, '#3a3a3a'); ctx.save(); ctx.shadowColor = '#7aff6a'; ctx.shadowBlur = 6; R(ctx, x - 1, y - 7.4, 8, 1, '#7aff6a'); const b = (POSE.t * 3) % 4; C(ctx, x + 2 + b * 0.4, y - 8 - b * 1.5, 0.9, '#9aff8a', 4); ctx.restore(); break; }
      case 'ladle': line(ctx, [x, y + 2, x + 2, y - 12], '#a08050', 1.2); C(ctx, x + 2.6, y - 13, 2.4, '#c0c8d0', 6); C(ctx, x + 2.6, y - 13.4, 1.4, '#e0a040', 4); break;
      case 'wand': line(ctx, [x, y, x + 2, y - 10], '#f0e0ff', 1); ctx.save(); ctx.shadowColor = '#ff9ad8'; ctx.shadowBlur = 8; { const tw = (Math.sin(POSE.t * 5) + 1) * 0.5; P(ctx, [x + 2, y - 14 - tw, x + 3, y - 11, x + 5.4, y - 10.6, x + 3.2, y - 9.6, x + 3.6, y - 7, x + 2, y - 8.8, x + 0.4, y - 7, x + 0.8, y - 9.6, x - 1.4, y - 10.6, x + 1, y - 11], '#fff0a0'); } ctx.restore(); break;
      case 'fist': ctx.save(); ctx.shadowColor = '#ffd76a'; ctx.shadowBlur = 6; R(ctx, x - 0.6, y - 3.6, 3.6, 3.6, '#f0e0c0'); ctx.restore(); line(ctx, [x - 0.6, y - 1.6, x + 3, y - 1.6], '#c84a2a', 1.1); break;
      // ---- Other-Verse arms ----
      case 'blaster': R(ctx, x - 2, y - 6.4, 9, 2.6, '#2a2a30'); R(ctx, x + 6.6, y - 6, 2.6, 1.6, '#4a4a54'); R(ctx, x - 0.6, y - 4, 2, 4, '#3a3a40'); R(ctx, x + 1, y - 7.4, 3, 1, '#5a5a64'); break;
      case 'rifle': line(ctx, [x - 4, y - 2, x + 12, y - 6.4], L.toy ? D(p, -0.15) : '#4a3a24', 1.8); line(ctx, [x + 6, y - 5, x + 15, y - 7.4], L.toy ? D(p, -0.2) : '#3a3a40', 1); R(ctx, x + 1, y - 4.6, 1.6, 3, L.toy ? D(p, -0.15) : '#3a3a40'); break;
      case 'bolter': R(ctx, x - 3, y - 7, 10, 4, '#3a3a44'); R(ctx, x + 7, y - 6.4, 3, 2.6, '#2a2a30'); R(ctx, x - 1, y - 3, 2.6, 3.4, '#2a2a30'); R(ctx, x + 1, y - 8.4, 4, 1.4, '#c9a227'); break;
      case 'saber': { // a glowing blade in the faction's light
        const bc = L.saber || (L.fam === 'trooper' || L.fam === 'dark' ? '#ff2a2a' : L.fam === 'mando' ? '#e8f0ff' : L.fam === 'rebel' ? '#4ab8ff' : L.aura || '#4ab8ff');
        R(ctx, x - 0.8, y - 2, 1.8, 4, '#b8bcc4'); ctx.save(); ctx.shadowColor = bc; ctx.shadowBlur = 8;
        line(ctx, [x + 0.2, y - 2, x + 2.6, y - 18], bc === '#e8f0ff' ? '#14141a' : bc, 2.6); line(ctx, [x + 0.2, y - 2, x + 2.6, y - 18], '#ffffff', 0.9); ctx.restore(); break; }
      case 'chainsword': line(ctx, [x, y + 2, x + 2, y - 3], '#3a3a40', 1.6); P(ctx, [x + 0.4, y - 3, x + 3.4, y - 3.4, x + 5, y - 15, x + 2, y - 14.6], '#9aa0a8');
        for (let i = 0; i < 5; i++) { const yy = y - 4.6 - i * 2.2; P(ctx, [x + 3.4 + i * 0.3, yy, x + 5 + i * 0.3, yy - 0.8, x + 3.6 + i * 0.3, yy - 1.6], '#e0e4ea'); } R(ctx, x - 1.4, y - 3.6, 4, 1.2, '#c9a227'); break;
      case 'gauntlet': { ctx.save(); ctx.shadowColor = '#ffd76a'; ctx.shadowBlur = 8; R(ctx, x - 1.6, y - 5, 5.4, 5, '#e0b030'); ctx.restore();
        for (const [dx, c] of [[-1, '#ff3a3a'], [0.4, '#3a6aff'], [1.8, '#ffd03a'], [3.2, '#9a3aff']]) C(ctx, x + dx, y - 4.4, 0.7, c, 3); C(ctx, x + 1, y - 1.6, 0.9, '#3aff6a', 3); break; }
      case 'shieldstar': break; // the shield is drawn as the round star shield (look.shield)
      case 'claws': for (let i = 0; i < 3; i++) P(ctx, [x + i * 1.6 - 1, y - 2, x + i * 1.6 + 2, y - 11 + i, x + i * 1.6 + 0.6, y - 2], '#e8e0c8'); break;
      case 'spit': ctx.save(); ctx.shadowColor = '#9aff4a'; ctx.shadowBlur = 6; C(ctx, x + 3, y - 4, 2, '#7ad83a', 6); ctx.restore(); break;
      case 'bolt': ctx.save(); ctx.shadowColor = '#9fd0ff'; ctx.shadowBlur = 10; P(ctx, [x, y + 2, x + 4, y - 6, x + 1, y - 6, x + 5, y - 16, x - 1, y - 6, x + 2, y - 6], '#fff8a0'); ctx.restore(); break;
    }
  }

  // ---------------- animation pose (set per draw by A.drawUnit) ----------------
  // walkPh: stride phase, walkAmp: 0..1, arm: weapon-arm rotation (rad), bob: upper-body bob,
  // gaitPh/gaitAmp: quadruped legs, t: idle clock
  const POSE = { walkPh: 0, walkAmp: 0, arm: 0, bob: 0, gaitPh: 0, gaitAmp: 0, t: 0 };
  A.POSE = POSE;
  A.POSE = POSE;

  // ---------------- beasts ----------------
  // kind table: [len, height, legH, neckLen, headR, color, features...]
  const BEASTS = {
    horse: [12, 6, 6, 6, 3, '#8a5a3a', 'mane'], pony: [9, 5, 4, 4, 2.6, '#b08050', 'mane'], zebra: [12, 6, 6, 6, 3, '#f0f0f0', 'mane', 'stripes'],
    nightmare: [12, 6, 6, 6, 3, '#1a1a1a', 'flame'], pegasus: [12, 6, 6, 6, 3, '#f5f5ff', 'mane', 'wings'], unicorn: [12, 6, 6, 6, 3, '#ffffff', 'horn', 'mane'],
    camel: [12, 6, 8, 7, 2.8, '#d8a860', 'hump'], llama: [9, 5, 6, 8, 2.4, '#f0e8d8', 'fluffy'], elk: [11, 6, 6, 5, 3, '#9a6a3a', 'antler'], stag: [11, 6, 6, 5, 3, '#c8a070', 'antler'],
    lion: [12, 6, 5, 2, 4, '#d8a040', 'lionmane'], jaguar: [12, 5, 4, 2, 3.2, '#e0a030', 'spots'], fox: [10, 5, 4, 2, 3, '#f07a2a', 'ears', 'tail'],
    wolf: [11, 5, 5, 3, 3, '#7a7a80', 'ears', 'tail'], warg: [12, 6, 5, 3, 3.4, '#4a3a30', 'ears', 'tail'], hellhound: [12, 6, 5, 3, 3.4, '#2a0a0a', 'ears', 'flame'],
    boar: [11, 6, 4, 1, 3.4, '#6a4a3a', 'tusk'], bull: [12, 7, 5, 1, 3.6, '#5a3a2a', 'bullhorn'], ram: [10, 6, 5, 2, 3, '#e8e0d0', 'curl', 'fluffy'],
    bear: [12, 7, 4, 1, 4, '#6a4a2a', 'roundears'], elephant: [15, 9, 6, 1, 5, '#8a8a94', 'trunk', 'bigears'], mammoth: [15, 10, 6, 1, 5, '#7a4a2a', 'trunk', 'tusks2', 'fluffy'],
    hippo: [14, 7, 3, 1, 5, '#8a7a8a', 'roundears'], lizard: [13, 4, 3, 2, 2.6, '#5a8a3a', 'tail'], drake: [13, 6, 4, 4, 3, '#8a2a1a', 'tail', 'spikes'],
    wyvern: [13, 6, 4, 5, 3, '#5a2a3a', 'wings', 'tail'], qilin: [12, 6, 6, 5, 3, '#e8b040', 'horn', 'flame'], rat: [10, 5, 3, 1, 3, '#7a6a5a', 'tail', 'roundears'],
    ape: [10, 9, 5, 0, 4.4, '#3a3a3a', 'roundears'], walrus: [14, 7, 2, 1, 4.4, '#8a6a5a', 'tusks2'], crystalbeast: [12, 6, 5, 3, 3, '#9af0ff', 'crystal'],
    voidbeast: [12, 6, 5, 3, 3, '#3a1a5a', 'flame', 'ears'], camelBig: [14, 7, 8, 7, 3, '#d8a860', 'hump'],
  };
  A.drawBeast = function (ctx, kind, col, L, big) {
    // coordinates: feet at y=0, facing right, origin at center
    if (kind === 'spider') return spider(ctx, col || '#2a2a2a', L, big);
    if (kind === 'kraken') return kraken(ctx, col || '#8a3a5a');
    if (kind === 'scarab') return scarab(ctx, col || '#2a5a8a');
    if (kind === 'scorpion') return scorpion(ctx, col || '#b07a3a');
    if (['turtle', 'dolphin', 'seahorse', 'eel', 'broom', 'moth', 'bird', 'skimmer', 'mech', 'bat'].includes(kind)) return special(ctx, kind, col, L);
    const b = BEASTS[kind] || BEASTS.horse;
    if (A.popEnabled !== false && EXT > 0) return isoBeast(ctx, kind, b, col, L, big);
    let [len, ht, leg, neck, hr, c0] = b;
    const f = new Set(b.slice(6));
    const c = col || c0, dk = D(c, -0.25), lt = D(c, 0.15);
    const by = -leg - ht / 2; // body center y
    // tail
    const tw = Math.sin(POSE.t * 3.1) * 1.6 + Math.sin(POSE.gaitPh) * 2 * POSE.gaitAmp;
    if (f.has('tail')) P(ctx, [-len / 2, by - 1, -len / 2 - 6, by - 4 + tw, -len / 2 - 5, by + 1 + tw * 0.5], dk);
    const legR = (x, i, c) => { const sw = Math.sin(POSE.gaitPh + i * Math.PI * 0.5 + (i > 1 ? Math.PI : 0)) * POSE.gaitAmp; R(ctx, x + sw * 2, -leg + Math.max(0, -sw) * 0.4, 2, leg - Math.max(0, sw) * 1.6, c); };
    // far legs
    legR(-len / 2 + 2, 0, dk); legR(len / 2 - 4, 2, dk);
    // body
    P(ctx, [-len / 2, by, -len / 2 + 2, by - ht / 2, len / 2 - 2, by - ht / 2, len / 2, by, len / 2 - 2, by + ht / 2, -len / 2 + 2, by + ht / 2], c);
    P(ctx, [-len / 2, by, len / 2, by, len / 2 - 2, by + ht / 2, -len / 2 + 2, by + ht / 2], dk);
    if (f.has('stripes')) for (let i = -len / 2 + 3; i < len / 2 - 2; i += 3) R(ctx, i, by - ht / 2, 1, ht, '#1a1a1a');
    if (f.has('spots')) for (let i = -len / 2 + 3; i < len / 2 - 2; i += 3) C(ctx, i, by - 1 + (i % 2), 0.8, '#3a2a1a', 4);
    if (f.has('hump')) P(ctx, [-3, by - ht / 2, 0, by - ht / 2 - 4, 3, by - ht / 2], c);
    if (f.has('fluffy')) for (let i = -len / 2 + 2; i < len / 2; i += 3) C(ctx, i, by - ht / 2 + 1, 2, lt, 6);
    if (f.has('crystal')) for (let i = -3; i <= 3; i += 3) P(ctx, [i - 1.5, by - ht / 2, i, by - ht / 2 - 5, i + 1.5, by - ht / 2], '#c8a0ff');
    if (f.has('spikes')) for (let i = -len / 2 + 2; i < len / 2 - 2; i += 3) P(ctx, [i, by - ht / 2, i + 1.5, by - ht / 2 - 3, i + 3, by - ht / 2], '#e0a040');
    // near legs
    legR(-len / 2 + 3.5, 1, c); legR(len / 2 - 2.5, 3, c);
    // neck + head (idle grazing nod / gallop bob)
    const nod = Math.sin(POSE.t * 1.7) * 0.6 + Math.sin(POSE.gaitPh * 2) * POSE.gaitAmp * 1.2;
    const nx = len / 2 - 1, ny = by - ht / 2 + 1, hx = nx + neck * 0.5 + hr * 0.6, hy = ny - neck + nod;
    if (neck > 0) P(ctx, [nx - 2, ny + 2, nx + 1, ny + 2, hx + 1, hy + 1, hx - 2, hy], c);
    if (f.has('lionmane')) C(ctx, hx - 1, hy, hr + 2.6, '#8a4a1a', 9);
    if (f.has('mane')) P(ctx, [nx - 2, ny + 1, hx - 2, hy - 1, hx - 3, hy + 2, nx - 3, ny + 3], f.has('flame') ? '#ff6a1a' : dk);
    if (f.has('bigears')) P(ctx, [hx - 3, hy - 3, hx - 7, hy, hx - 5, hy + 5, hx - 1, hy + 3], dk);
    P(ctx, [hx - hr, hy - hr * 0.7, hx + hr * 0.6, hy - hr * 0.8, hx + hr * 1.5, hy, hx + hr * 1.3, hy + hr * 0.7, hx - hr * 0.8, hy + hr * 0.8], c);
    C(ctx, hx + hr * 0.4, hy - hr * 0.2, 0.7, L && L.glowEyes ? (L.aura || '#ff0') : '#111', 4);
    if (f.has('ears')) { P(ctx, [hx - 1, hy - hr * 0.7, hx, hy - hr * 0.7 - 3, hx + 1.5, hy - hr * 0.7], dk); }
    if (f.has('roundears')) C(ctx, hx - 1, hy - hr * 0.8, 1.4, dk, 6);
    if (f.has('antler')) { line(ctx, [hx - 1, hy - hr, hx - 3, hy - hr - 7, hx - 6, hy - hr - 8], '#d8c8a0', 1); line(ctx, [hx - 2.3, hy - hr - 4, hx + 1, hy - hr - 7], '#d8c8a0', 1); }
    if (f.has('horn')) P(ctx, [hx + 0.5, hy - hr * 0.7, hx + 3, hy - hr - 5, hx + 2, hy - hr * 0.6], '#f2d060');
    if (f.has('bullhorn')) { P(ctx, [hx - 1, hy - hr * 0.6, hx - 4, hy - hr - 3, hx, hy - hr * 0.8], '#efe6cf'); }
    if (f.has('curl')) { ctx.beginPath(); ctx.arc(hx - 1, hy - 1, 2.6, 0, Math.PI * 1.6); ctx.strokeStyle = '#c8b890'; ctx.lineWidth = 1.4; ctx.stroke(); }
    if (f.has('tusk') || f.has('tusks2')) P(ctx, [hx + hr, hy + 1, hx + hr + 3, hy - 2, hx + hr + 0.5, hy + 2], '#f5f0e0');
    if (f.has('trunk')) line(ctx, [hx + hr, hy + 1, hx + hr + 2, hy + 5, hx + hr + 1, hy + 8], c, 2.2);
    if (f.has('flame')) { ctx.save(); ctx.globalAlpha = 0.9; P(ctx, [hx - 2, hy - 2, hx - 1, hy - 7, hx + 1, hy - 3], '#ff8a1a'); P(ctx, [-len / 2, by - 1, -len / 2 - 4, by - 6, -len / 2 + 1, by - 3], '#ff6a1a'); ctx.restore(); }
    if (f.has('wings')) { const fl = Math.sin(POSE.t * 5) * 3; P(ctx, [-2, by - ht / 2, -10, by - ht / 2 - 10 + fl, 2, by - ht / 2 - 6 + fl * 0.5, 4, by - ht / 2], '#f0f0f0'); P(ctx, [-2, by - ht / 2, -6, by - ht / 2 - 7, 4, by - ht / 2], '#d8d8e8'); }
    return { saddleY: by - ht / 2 - 1, saddleX: -1 };
  };
  // a four-legged animal built from boxes, facing the same way as the figures (toward the lower right)
  function isoBeast(ctx, kind, b, col, L, big) {
    const [len0, ht, leg, neck, hr, c0] = b, f = new Set(b.slice(6)), len = len0 * 1.3;
    const c = col || c0, dk = D(c, -0.22), lt = D(c, 0.15), lg = Math.max(2.2, ht * 0.36);
    const so = A.solid(0);
    const w = Math.max(4.5, ht * 0.95), zb = leg, zt = leg + ht;
    const ph = POSE.gaitPh, amp = POSE.gaitAmp;
    const legAt = (lf, ll, i, cc) => { const sw = Math.sin(ph + i * Math.PI * 0.5 + (i > 1 ? Math.PI : 0)) * amp; box(ctx, lf + sw * 1.6, ll, Math.max(0, -sw) * 0.8, lg, lg, leg - Math.max(0, -sw) * 0.8 + 0.6, cc); box(ctx, lf + sw * 1.6, ll, 0, lg + 0.3, lg + 0.3, 1.2, D(cc, -0.35)); };
    const fl = len / 2 - 1.6, ll = w / 2 - 1.2;
    // wings and tail behind
    const flap = Math.sin(POSE.t * 5) * 3;
    const tw = Math.sin(POSE.t * 3.1) * 1.4 + Math.sin(ph) * 2 * amp;
    if (f.has('wings')) for (let i = 0; i < 4; i++) box(ctx, -0.5 - i * 0.6, -w / 2 - 1 - i * 2, zt - 1 + i * 1.6 + flap * 0.25 * i, 4.6 - i * 0.7, 2.2, 3.2, i % 2 ? '#d4d4e0' : '#e4e4ee');
    if (f.has('tail') && !(big && kind === 'fox')) { box(ctx, -len / 2 - 2.5, 0, zt - 3 + tw * 0.3, 5, 1.6, 1.6, dk); }
    if (big && kind === 'fox') for (let i = -4; i <= 4; i++) { const a = i * 0.34, sw = Math.sin(POSE.t * 2.6 + i) * 0.5; box(ctx, -len / 2 - 2 - Math.cos(a) * 2, Math.sin(a) * 2.6, zt - 2 + Math.cos(a) * 2, 2.4, 1.8, 1.8, D(c, -0.05)); box(ctx, -len / 2 - 3.4 - Math.cos(a) * 3.6, Math.sin(a) * 4.6 + sw, zt - 0.6 + Math.cos(a) * 4, 2.2, 1.8, 2, c); box(ctx, -len / 2 - 4.4 - Math.cos(a) * 4.6, Math.sin(a) * 6 + sw * 1.4, zt + 1 + Math.cos(a) * 5.4, 1.6, 1.6, 1.6, '#ffffff'); }
    if (f.has('flame')) glowF(ctx, '#ff6a1a', () => { box(ctx, -len / 2 - 1.2, 0, zt - 2.4, 2.4, 2, 2.4, '#ff6a1a'); box(ctx, -len / 2 - 2.8, tw * 0.2, zt - 1 + tw * 0.2, 2, 1.6, 2.2, '#ff9a2a'); box(ctx, -len / 2 - 4, tw * 0.4, zt + 0.6 + tw * 0.3, 1.4, 1.2, 1.8, '#ffd04a'); });
    // far legs, body, near legs
    legAt(-fl, -ll, 0, dk); legAt(fl, -ll, 2, dk);
    box(ctx, 0, 0, zb, len, w, ht, c);
    if (f.has('stripes')) for (let i = -len / 2 + 2; i < len / 2 - 1; i += 2.6) onSide(ctx, w / 2 + 0.02, i, i + 1, zb + 0.5, zt - 0.3, '#1a1a1a');
    if (f.has('spots')) for (let i = -len / 2 + 2; i < len / 2 - 1; i += 2.6) onSide(ctx, w / 2 + 0.02, i, i + 1, zb + ht * 0.4 + (i % 2 ? 1 : 0), zb + ht * 0.4 + 1.1 + (i % 2 ? 1 : 0), '#3a2a1a');
    if (f.has('hump')) box(ctx, -0.5, 0, zt, 4, w * 0.7, 3, c);
    if (f.has('fluffy')) box(ctx, 0, 0, zt - 0.5, len - 1, w + 0.8, 1.8, lt);
    if (f.has('crystal')) for (let i = -3; i <= 3; i += 3) pyr(ctx, i, 0, zt, 2.2, 2.2, 4.5 + (i === 0 ? 1.5 : 0), i ? '#c8a0ff' : '#9af0ff');
    if (f.has('spikes')) for (let i = -len / 2 + 2; i < len / 2 - 2; i += 3) box(ctx, i, 0, zt, 1.2, 1.2, 2.4, '#e0a040');
    legAt(-fl, ll, 1, c); legAt(fl, ll, 3, c);
    // saddle for riders
    if (!big && L) box(ctx, -1.5, 0, zt, 5, w + 0.6, 1, L.secondary || '#8a3a2a');
    // neck and head (grazing nod / gallop bob)
    const nod = Math.sin(POSE.t * 1.7) * 0.5 + Math.sin(ph * 2) * amp * 1;
    const hs = hr * 1.6;
    let hf, hz;
    if (neck >= 3) { box(ctx, len / 2 - 0.5, 0, zt - 2, 3, Math.min(w * 0.6, 3.6), neck + 1.5 + nod, c); if (f.has('mane')) box(ctx, len / 2 - 1.8, 0, zt - 1, 1, 1.8, neck + 1.5 + nod, f.has('flame') ? '#ff6a1a' : dk); hf = len / 2 + hs * 0.45; hz = zt + neck - 1.5 + nod; }
    else { hf = len / 2 + hs * 0.4; hz = zb + ht * 0.35 + nod; }
    if (f.has('lionmane')) box(ctx, hf - hs * 0.4, 0, hz - 1.5, hs * 0.6, hs * 1.35, hs * 1.3, '#8a4a1a');
    if (f.has('bigears')) { box(ctx, hf - hs * 0.55, -hs * 0.7, hz - hs * 0.1, 1, 1.6, hs * 1.1, dk); }
    box(ctx, hf, 0, hz, hs * 1.15, hs * 0.85, hs * 0.85, c);
    if (f.has('bigears')) box(ctx, hf - hs * 0.45, hs * 0.75, hz - hs * 0.1, 1, 1.6, hs * 1.1, D(c, -0.08));
    const nf = hf + hs * 0.575 + 0.02; // the muzzle's front
    onFront(ctx, nf, -hs * 0.2, hs * 0.2, hz + 0.3, hz + 1.2, D(c, -0.4));
    const ec = L && L.glowEyes ? (L.aura || '#ff0') : '#111';
    onSide(ctx, hs * 0.425 + 0.02, hf + hs * 0.05, hf + hs * 0.3, hz + hs * 0.45, hz + hs * 0.7, ec);
    if (f.has('ears')) { box(ctx, hf - hs * 0.3, -hs * 0.25, hz + hs * 0.85, 1, 1, 2.6, dk); box(ctx, hf - hs * 0.3, hs * 0.25, hz + hs * 0.85, 1, 1, 2.6, dk); }
    if (f.has('roundears')) { box(ctx, hf - hs * 0.3, -hs * 0.35, hz + hs * 0.8, 1.2, 1.5, 1.6, dk); box(ctx, hf - hs * 0.3, hs * 0.35, hz + hs * 0.8, 1.2, 1.5, 1.6, dk); }
    if (f.has('horn')) box(ctx, hf + hs * 0.2, 0, hz + hs * 0.85, 1, 1, 4.5, '#f2d060');
    if (f.has('bullhorn')) { box(ctx, hf - hs * 0.1, -hs * 0.6, hz + hs * 0.6, 1.2, 2.6, 1.2, '#efe6cf'); box(ctx, hf - hs * 0.1, hs * 0.6, hz + hs * 0.6, 1.2, 2.6, 1.2, '#efe6cf'); box(ctx, hf - hs * 0.1, hs * 0.95, hz + hs * 0.6, 1.1, 1.1, 2.6, '#efe6cf'); }
    if (f.has('antler')) for (const sg of [-1, 1]) { const ac = '#d8c8a0', l0 = sg * hs * 0.25, z0 = hz + hs * 0.85; box(ctx, hf - hs * 0.3, l0, z0, 0.9, 0.9, 2.6, ac); box(ctx, hf - hs * 0.4, l0 + sg * 1, z0 + 2.4, 0.9, 0.9, 2.2, ac); box(ctx, hf - hs * 0.5, l0 + sg * 2.1, z0 + 4.4, 0.8, 0.8, 1.8, ac); box(ctx, hf - hs * 0.05, l0 + sg * 1.2, z0 + 3.4, 1.6, 0.8, 0.8, ac); box(ctx, hf + hs * 0.05, l0 + sg * 1.2, z0 + 4, 0.8, 0.8, 1.6, ac); }
    if (f.has('curl')) { box(ctx, hf - hs * 0.2, hs * 0.5, hz + hs * 0.3, 2.2, 1, 2.2, '#c8b890'); }
    if (f.has('tusk') || f.has('tusks2')) { box(ctx, nf + 0.8, hs * 0.3, hz - 0.5, 2.4, 0.8, 0.8, '#f5f0e0'); if (f.has('tusks2')) box(ctx, nf + 0.8, -hs * 0.3, hz - 0.5, 2.4, 0.8, 0.8, '#f5f0e0'); }
    if (f.has('trunk')) { box(ctx, nf + 0.4, 0, hz - 4, 1.6, 1.6, 4.5, c); box(ctx, nf + 0.8, 0, hz - 5, 1.8, 1.6, 1.4, c); }
    if (f.has('flame')) { const z0 = hz + hs * 0.85; glowF(ctx, '#ff8a1a', () => { box(ctx, hf - hs * 0.2, 0, z0, 2.2, 2.2, 1.8, '#ff8a1a'); box(ctx, hf - hs * 0.3, 0, z0 + 1.8, 1.4, 1.4, 1.6, '#ffc24a'); box(ctx, hf - hs * 0.4, 0, z0 + 3.4, 0.8, 0.8, 1.2, '#fff0a0'); }); }
    if (f.has('wings')) for (let i = 0; i < 4; i++) box(ctx, -0.5 - i * 0.6, w / 2 + 1 + i * 2, zt - 1 + i * 1.6 + flap * 0.25 * i, 4.6 - i * 0.7, 2.2, 3.2, i % 2 ? '#e8e8f4' : '#f6f6ff');
    A.solidRestore(so);
    return { saddleY: PY(-1.5, 0, zt) - 3.5, saddleX: PX(-1.5, 0) };
  }
  function spider(ctx, c, L, big) {
    for (let i = 0; i < 4; i++) line(ctx, [PX(-1 + i * 2, -2), PY(-1 + i * 2, -2, 5), PX(-4 + i * 3.5, -8), PY(-4 + i * 3.5, -8, 7), PX(-6 + i * 4, -10), PY(-6 + i * 4, -10, 0)], '#1a1a1a', 1);
    Q(() => { box(ctx, -3.5, 0, 2.5, 7, 7, 6, c); box(ctx, 3, 0, 2.5, 4.4, 4.4, 4, D(c, 0.1)); for (const l of [-1.2, 0, 1.2]) onFront(ctx, 5.22, l - 0.4, l + 0.4, 5, 5.8, '#e02a8a'); });
    for (let i = 0; i < 4; i++) line(ctx, [PX(-1 + i * 2, 2), PY(-1 + i * 2, 2, 5), PX(-4 + i * 3.5, 8), PY(-4 + i * 3.5, 8, 7), PX(-6 + i * 4, 10), PY(-6 + i * 4, 10, 0)], '#2a2a2a', 1);
    return { saddleY: PY(-3.5, 0, 8.5) - 2, saddleX: PX(-3.5, 0) };
  }
  function kraken(ctx, c) {
    const t = POSE.t || 0, tent = (a, r, col) => { const f = Math.cos(a) * r, l = Math.sin(a) * r, w = Math.sin(t * 2 + a * 3) * 0.8; box(ctx, f, l, 0, 2.2, 2.2, 2, col); box(ctx, f * 1.35 + w, l * 1.35, 0, 1.8, 1.8, 1.6, col); box(ctx, f * 1.65 + w * 1.6, l * 1.65, 0.8 + Math.abs(w), 1.4, 1.4, 1.4, D(col, 0.08)); };
    Q(() => {
      const ang = [0.4, 1.2, 2, 2.8, 3.6, 4.4, 5.2, 6].sort((a, b) => (Math.cos(a) + Math.sin(a)) - (Math.cos(b) + Math.sin(b)));
      for (const a of ang) if (Math.cos(a) + Math.sin(a) < 0) tent(a, 5, D(c, -0.1));
      box(ctx, 0, 0, 1, 8, 8, 9, c); box(ctx, -0.6, 0, 10, 6.4, 6.4, 3.4, D(c, 0.06)); box(ctx, -1, 0, 13.4, 4, 4, 2, D(c, 0.1));
      onFront(ctx, 4.02, -2.8, -1, 5.6, 7.4, '#ffe04a'); onFront(ctx, 4.02, 1, 2.8, 5.6, 7.4, '#ffe04a'); onFront(ctx, 4.03, -2.2, -1.6, 5.8, 7, '#111'); onFront(ctx, 4.03, 1.6, 2.2, 5.8, 7, '#111');
      for (const a of ang) if (Math.cos(a) + Math.sin(a) >= 0) tent(a, 5, c);
    });
    return { saddleY: PY(-1, 0, 15.4) - 3, saddleX: PX(-1, 0) };
  }
  function scorpion(ctx, c) {
    const t = POSE.t || 0, sw = Math.sin(t * 2.4) * 0.8;
    Q(() => {
      for (let i = 0; i < 4; i++) box(ctx, -4 + i * 2.6, -4, 0, 0.9, 3, 1.4, D(c, -0.35));
      box(ctx, 0, 0, 1, 11, 6.4, 3.4, c);
      for (let i = 0; i < 4; i++) box(ctx, -7 - i * 1.4, 0, 3 + i * 2.4 + sw * (i / 3), 2.6, 2.4, 2.6, i % 2 ? c : D(c, -0.12));
      box(ctx, -10, 0, 12.6 + sw, 2.6, 1.6, 1.6, '#e8d040');
      box(ctx, 7.4, -2.8, 1, 4, 1.6, 1.6, c); box(ctx, 7.4, 2.8, 1, 4, 1.6, 1.6, c);
      for (let i = 0; i < 4; i++) box(ctx, -4 + i * 2.6, 4, 0, 0.9, 3, 1.4, D(c, -0.25));
    });
    return { saddleY: PY(0, 0, 4.4) - 3, saddleX: PX(0, 0) };
  }
  function scarab(ctx, c) {
    Q(() => {
      box(ctx, 0, 0, 0.5, 12, 8, 3, '#1a1a1a'); box(ctx, -0.5, 0, 3.5, 11, 8.4, 4, c); onSide(ctx, 4.22, -6, 5, 5.2, 5.8, D(c, -0.3));
      box(ctx, 7, 0, 1.5, 3, 4, 3, '#1a1a1a'); pyr(ctx, 8.6, 0, 4.5, 1.4, 1.4, 4, '#e6c35c');
      glowF(ctx, '#e6c35c', () => onSide(ctx, 4.23, -1, 1, 5.8, 7, '#e6c35c'));
    });
    return { saddleY: PY(-0.5, 0, 7.5) - 3, saddleX: PX(-0.5, 0) };
  }
  function special(ctx, k, col, L) {
    switch (k) {
      case 'turtle': Q(() => { box(ctx, 0, 0, 0, 12, 9, 2.6, '#8ac080'); box(ctx, -0.5, 0, 2.6, 10, 8, 3.6, col || '#3a8a5a'); box(ctx, -0.5, 0, 6.2, 6, 5, 1.4, D(col || '#3a8a5a', 0.1)); box(ctx, 7.5, 0, 1.4, 3.4, 3, 2.6, '#8ac080'); }); return { saddleY: PY(-0.5, 0, 7.6) - 3, saddleX: PX(-0.5, 0) };
      case 'dolphin': { const c = col || '#6a9ac8'; Q(() => { box(ctx, -9, 0, 3, 3, 7, 1.2, D(c, -0.1)); box(ctx, -5.5, 0, 2.2, 5, 3.4, 3, c); box(ctx, 0.5, 0, 1.6, 9, 5, 5, c); onSide(ctx, 2.52, -3.5, 4.5, 1.8, 3.2, '#e8f0f8'); box(ctx, -0.5, 0, 6.6, 3, 1, 3, D(c, -0.12)); box(ctx, 6.2, 0, 2.2, 3, 4, 4, c); box(ctx, 8.6, 0, 2.6, 2.4, 2, 1.6, D(c, 0.08)); onSide(ctx, 2.02, 6.4, 7.2, 4.4, 5.2, '#111'); }); return { saddleY: PY(-1, 0, 6.6) - 3, saddleX: PX(-1, 0) }; }
      case 'seahorse': { const c = col || '#f0a040'; Q(() => { box(ctx, -2.2, 0, 0, 2.4, 2.4, 3, D(c, -0.12)); box(ctx, -0.6, 0, 1.5, 3.6, 3.4, 4, D(c, -0.06)); box(ctx, 0, 0, 5, 4.4, 4, 6, c); for (let z = 6; z < 11; z += 2) box(ctx, -2.6, 0, z, 1, 1.4, 1.2, D(c, -0.2)); box(ctx, 1.4, 0, 11, 4.6, 3.6, 3.6, c); box(ctx, 4.8, 0, 11.6, 2.6, 1.6, 1.6, D(c, -0.08)); onSide(ctx, 1.82, 2, 3, 12.6, 13.6, '#111'); }); return { saddleY: PY(-0.5, 0, 9) - 3, saddleX: PX(-0.5, 0) }; }
      case 'eel': { const c = col || '#2a4a6a', t = POSE.t || 0; Q(() => { for (let i = 0; i < 7; i++) box(ctx, -10 + i * 3, Math.sin(i * 1.1 + t * 3) * 1.6, 1 + (i > 4 ? (i - 4) * 0.8 : 0), 3.4, 3.2 - (i < 2 ? (2 - i) * 0.6 : 0), 3.2 - (i < 2 ? (2 - i) * 0.6 : 0), i % 2 ? D(c, -0.08) : c); box(ctx, 9.6, Math.sin(7.7 + t * 3) * 1.6, 3.2, 3.2, 3.4, 3, D(c, 0.08)); for (let i = 1; i < 6; i++) box(ctx, -10 + i * 3, Math.sin(i * 1.1 + t * 3) * 1.6, 4.2 + (i > 4 ? (i - 4) * 0.8 : 0), 1.6, 0.6, 1.2, '#4ac0c0'); }); return { saddleY: PY(-1, 0, 4.6) - 3, saddleX: PX(-1, 0) }; }
      case 'broom': Q(() => { box(ctx, 1, 0, 6, 22, 1.2, 1.2, '#8a5a2a'); box(ctx, -11.5, 0, 4.4, 6, 4, 4, '#d8b060'); box(ctx, -8.6, 0, 5.2, 1, 4.2, 2.4, '#a0602a'); box(ctx, -14.2, 0, 4.6, 1.2, 3.4, 3.6, '#c8a050'); }); return { saddleY: PY(-1, 0, 7.4) - 3, saddleX: PX(-1, 0) };
      case 'moth': { const fl = Math.sin((POSE.t || 0) * 5) * 1.4; Q(() => { box(ctx, -1, -6, 7.5 + fl, 6, 8, 0.7, '#c8a8f0'); box(ctx, 0, 0, 5, 9, 3.2, 3.4, '#8a6aa8'); box(ctx, 5.2, 0, 5.6, 2.6, 2.8, 2.8, '#7a5a98'); box(ctx, 5.4, -0.8, 8.4, 0.5, 0.5, 2.6, '#3a2a4a'); box(ctx, 5.4, 0.8, 8.4, 0.5, 0.5, 2.6, '#3a2a4a'); box(ctx, -1, 6, 7.5 + fl, 6, 8, 0.7, '#d8b8ff'); onSide(ctx, 6.02, -2.6, 0.6, 7.6 + fl, 8.1 + fl, '#a88ad8'); }); return { saddleY: PY(-1, 0, 8.4) - 3, saddleX: PX(-1, 0) }; }
      case 'bat': { const fl = Math.sin((POSE.t || 0) * 4.4) * 1.6, w = (sg, c) => { for (let i = 0; i < 4; i++) box(ctx, -0.5 - i * 0.3, sg * (3.6 + i * 2.3), 7 + fl * (i / 3) + (i % 2 ? 0.8 : 0), 4.6 - i * 0.6, 2.4, 0.9, c); box(ctx, -0.6, sg * 7.5, 8.2 + fl * 0.5, 1, 9, 0.7, '#1a0e1a'); };
        Q(() => { w(-1, '#3a2a3a'); box(ctx, 0, 0, 5.4, 6, 4.2, 4, '#2a1a2a'); box(ctx, 4.2, 0, 6, 3.2, 3.2, 3, '#2a1a2a'); box(ctx, 3.8, -1, 9, 1, 1, 1.6, '#2a1a2a'); box(ctx, 3.8, 1, 9, 1, 1, 1.6, '#2a1a2a'); onFront(ctx, 5.82, -1.1, -0.3, 7.4, 8.1, '#ff3a3a'); onFront(ctx, 5.82, 0.3, 1.1, 7.4, 8.1, '#ff3a3a'); w(1, '#3a2a3a'); }); return { saddleY: PY(-1, 0, 9.4) - 3, saddleX: PX(-1, 0) }; }
      case 'bird': { const c = col || '#e8a030', fl = Math.sin((POSE.t || 0) * 4) * 1.2; Q(() => { box(ctx, -2, -4.6, 9.5 + fl, 9, 2, 3.6, D(c, -0.12)); box(ctx, 0, -1.4, 0, 1, 1, 7.5, '#c8a040'); box(ctx, 0, 1.4, 0, 1, 1, 7.5, '#c8a040'); box(ctx, -1, 0, 7, 11, 7, 6, c); box(ctx, -7.8, 0, 9.6, 4, 6, 1.4, D(c, -0.15)); box(ctx, 6, 0, 11, 4.4, 4.4, 4.4, D(c, 0.06)); box(ctx, 9.2, 0, 12.2, 2.4, 1.6, 1.4, '#f2c230'); onSide(ctx, 2.22, 6.6, 7.6, 13.2, 14.2, '#111'); box(ctx, -2, 4.6, 9.5 + fl, 9, 2, 3.6, c); }); return { saddleY: PY(-1.5, 0, 13) - 3, saddleX: PX(-1.5, 0) }; }
      case 'skimmer': Q(() => { box(ctx, 0, 0, 0, 22, 7, 1.6, '#a07a4a'); box(ctx, 11.5, 0, 0.4, 2, 4, 1.2, '#8a6a3a'); onSide(ctx, 3.52, -10, 10, 0.4, 1, '#7a5a2a'); box(ctx, 2.5, 0, 1.6, 0.9, 0.9, 19, '#6a4a2a'); box(ctx, 4.6, -0.3, 8.6, 4.4, 0.4, 11, (L && L.secondary) || '#f0e0c0'); }); return { saddleY: PY(-4, 0, 1.6) - 3, saddleX: PX(-4, 0) };
      case 'mech': Q(() => { box(ctx, 0, -2.6, 0, 2.2, 2.2, 7, '#555'); box(ctx, 0, 0, 7, 9, 8, 4, '#6a6a72'); glowF(ctx, '#ff6a1a', () => onFront(ctx, 4.52, -1, 1, 8.4, 10, '#ff6a1a')); box(ctx, 0, 2.6, 0, 2.2, 2.2, 7, '#666'); }); return { saddleY: PY(0, 0, 11) - 3, saddleX: PX(0, 0) };
    }
  }

  // ---------------- humanoid ----------------
  // Built from real boxes in a small 3D space seen from the corner: f runs toward the viewer's
  // lower right (the way the figure faces), l toward the lower left, z up. Every box shows its lit
  // top, its front and its shaded side, like a little wooden toy.
  const PA = 0.8, PB = 0.34;
  const PX = (f, l) => (f - l) * PA, PY = (f, l, z) => (f + l) * PB - z;
  function quad(ctx, a, col) { ctx.beginPath(); ctx.moveTo(a[0], a[1]); for (let i = 2; i < a.length; i += 2) ctx.lineTo(a[i], a[i + 1]); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); }
  function box(ctx, f, l, z, sf, sl, sz, col, o) {
    const f0 = f - sf / 2, f1 = f + sf / 2, l0 = l - sl / 2, l1 = l + sl / 2, z1 = z + sz;
    const top = [PX(f0, l0), PY(f0, l0, z1), PX(f1, l0), PY(f1, l0, z1), PX(f1, l1), PY(f1, l1, z1), PX(f0, l1), PY(f0, l1, z1)];
    const side = [PX(f0, l1), PY(f0, l1, z), PX(f1, l1), PY(f1, l1, z), PX(f1, l1), PY(f1, l1, z1), PX(f0, l1), PY(f0, l1, z1)];
    const front = [PX(f1, l0), PY(f1, l0, z), PX(f1, l1), PY(f1, l1, z), PX(f1, l1), PY(f1, l1, z1), PX(f1, l0), PY(f1, l0, z1)];
    const lit = KX > 0; // the +l face is on the left of the screen (lit) unless the piece is mirrored
    quad(ctx, side, lit ? col : shd(col, -0.26)); quad(ctx, front, lit ? shd(col, -0.26) : col);
    if (!(o && o.noTop)) quad(ctx, top, shd(col, 0.24));
    if (sz > 2.5 && ctx.createLinearGradient) { // a soft shade toward the bottom of the walls
      const g = ctx.createLinearGradient(0, PY(f1, l1, z1), 0, PY(f1, l1, z)); g.addColorStop(0.4, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,8,24,0.18)');
      quad(ctx, side, g); quad(ctx, front, g);
    }
    // crisp light on the top edges, darker crease down the near corner
    ctx.lineWidth = 0.5; ctx.lineCap = 'round'; ctx.strokeStyle = shd(col, 0.42);
    ctx.beginPath(); ctx.moveTo(front[6], front[7]); ctx.lineTo(front[4], front[5]); ctx.lineTo(side[6], side[7]); ctx.stroke();
    ctx.strokeStyle = shd(col, -0.45); ctx.globalAlpha *= 0.5; ctx.beginPath(); ctx.moveTo(front[2], front[3]); ctx.lineTo(front[4], front[5]); ctx.stroke(); ctx.globalAlpha *= 2;
  }
  // a flat patch painted on the front face (f plane) or on the side face (l plane)
  function onFront(ctx, f, l0, l1, z0, z1, col) { quad(ctx, [PX(f, l0), PY(f, l0, z0), PX(f, l1), PY(f, l1, z0), PX(f, l1), PY(f, l1, z1), PX(f, l0), PY(f, l0, z1)], col); }
  function onSide(ctx, l, f0, f1, z0, z1, col) { quad(ctx, [PX(f0, l), PY(f0, l, z0), PX(f1, l), PY(f1, l, z0), PX(f1, l), PY(f1, l, z1), PX(f0, l), PY(f0, l, z1)], col); }
  // a four-sided pyramid standing on a box footprint (tents, roofs, pine tiers, crystals)
  function pyr(ctx, f, l, z, sf, sl, h, col) {
    const f0 = f - sf / 2, f1 = f + sf / 2, l0 = l - sl / 2, l1 = l + sl / 2, ax = PX(f, l), ay = PY(f, l, z + h);
    const lit = KX > 0;
    quad(ctx, [PX(f1, l0), PY(f1, l0, z), PX(f1, l1), PY(f1, l1, z), ax, ay], lit ? shd(col, -0.24) : shd(col, 0.06));
    quad(ctx, [PX(f0, l1), PY(f0, l1, z), PX(f1, l1), PY(f1, l1, z), ax, ay], lit ? shd(col, 0.06) : shd(col, -0.24));
    ctx.lineWidth = 0.5; ctx.lineCap = 'round'; ctx.strokeStyle = shd(col, 0.4); ctx.beginPath(); ctx.moveTo(PX(f1, l1), PY(f1, l1, z)); ctx.lineTo(ax, ay); ctx.stroke();
  }
  // a gabled roof: the ridge runs along f; the long slope faces the lit side, the gable end the front
  function gable(ctx, f, l, z, sf, sl, h, col, end) {
    const o = 0.7, f0 = f - sf / 2 - o, f1 = f + sf / 2 + o, l0 = l - sl / 2 - o, l1 = l + sl / 2 + o, zr = z + h, ze = z - 0.4;
    quad(ctx, [PX(f0, l0), PY(f0, l0, ze), PX(f1, l0), PY(f1, l0, ze), PX(f1, l), PY(f1, l, zr), PX(f0, l), PY(f0, l, zr)], shd(col, 0.12));
    if (end) quad(ctx, [PX(f1 - o, l0 + o), PY(f1 - o, l0 + o, z), PX(f1 - o, l1 - o), PY(f1 - o, l1 - o, z), PX(f1 - o, l), PY(f1 - o, l, zr - 0.3)], shd(end, -0.26));
    quad(ctx, [PX(f1, l0), PY(f1, l0, ze), PX(f1, l), PY(f1, l, zr), PX(f1, l1), PY(f1, l1, ze), PX(f1, l1), PY(f1, l1, ze - 0.9), PX(f1, l), PY(f1, l, zr - 0.9), PX(f1, l0), PY(f1, l0, ze - 0.9)], shd(col, -0.38));
    quad(ctx, [PX(f0, l1), PY(f0, l1, ze), PX(f1, l1), PY(f1, l1, ze), PX(f1, l), PY(f1, l, zr), PX(f0, l), PY(f0, l, zr)], col);
    quad(ctx, [PX(f0, l1), PY(f0, l1, ze), PX(f1, l1), PY(f1, l1, ze), PX(f1, l1), PY(f1, l1, ze - 0.9), PX(f0, l1), PY(f0, l1, ze - 0.9)], shd(col, -0.2));
    ctx.lineWidth = 0.55; ctx.lineCap = 'round'; ctx.strokeStyle = shd(col, 0.38); ctx.beginPath(); ctx.moveTo(PX(f0, l), PY(f0, l, zr)); ctx.lineTo(PX(f1, l), PY(f1, l, zr)); ctx.stroke();
  }
  A.isoBox = box; A.isoPyr = pyr; A.isoGable = gable; A.isoFront = onFront; A.isoSide = onSide; A.isoPX = PX; A.isoPY = PY;
  // run fn in a little iso space placed at (x, y) on screen at size s; the solid extrusion is paused
  A.isoAt = function (ctx, x, y, s, fn) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); const so = A.solid(0); try { fn((...a) => box(ctx, ...a), (...a) => pyr(ctx, ...a), (...a) => gable(ctx, ...a), (...a) => onSide(ctx, ...a), (...a) => onFront(ctx, ...a)); } finally { A.solidRestore(so); ctx.restore(); } };
  // the block head with its face, mane and beard (hats go on top at (0, -21))
  // ---------------- headgear in 3D ----------------
  // Fitted to the cube head (8.4 across, from z 17 to 25.4, face on its front at f = +4.2).
  // 'back' draws what sits behind the head (far horn, far ear, collars), 'front' the rest.
  // Returns false for a style it does not know (the flat fallback then draws it).
  function headgear3d(ctx, k, L, phase) {
    const HF = 4.2, HS = 8.4, T = 25.4, p = L.primary, s = L.secondary, gold = '#f2c230', back = phase === 'back';
    const B = (f, l, z, sf, sl, sz, c) => box(ctx, f, l, z, sf, sl, sz, c);
    const Y = (f, l, z, sf, sl, h, c) => pyr(ctx, f, l, z, sf, sl, h, c);
    const OF = (f, l0, l1, z0, z1, c) => onFront(ctx, f, l0, l1, z0, z1, c);
    const OS = (l, f0, f1, z0, z1, c) => onSide(ctx, l, f0, f1, z0, z1, c);
    const band = (z0, z1, c, o) => { o = o == null ? 0.06 : o; OF(HF + o, -HF - o, HF + o, z0, z1, c); OS(HF + o, -HF - o, HF + o, z0, z1, c); };
    const helm = (c, z0) => { B(0, 0, z0, HS + 0.6, HS + 0.6, T + 1 - z0, c); };
    const horn = (sg, c1, c2) => { B(0, sg * 5.3, 23.2, 2.6, 2.4, 2.2, c1); B(-0.2, sg * 7.1, 24.4, 2.2, 2.2, 2.2, c1); B(-0.4, sg * 8.6, 26.2, 1.8, 1.8, 2.4, c2); B(-0.5, sg * 9.4, 28.4, 1.5, 1.5, 2.2, c2); Y(-0.5, sg * 9.6, 30.6, 1.3, 1.3, 2.6, c2); };
    const both = (fn) => { if (back) fn(-1); else fn(1); };
    const m = L.metal || '#a8b0ba', mD = D(m, -0.18), slit = '#20242a', hairC = L.hair || '#4a3020', leather = '#7a5230';
    const dome = (c, z0) => { B(0, 0, z0, HS + 0.6, HS + 0.6, T + 0.8 - z0, c); B(0, 0, T + 0.8, HS - 1.6, HS - 1.6, 0.9, D(c, 0.08)); };
    switch (k) {
      // ---- class helmets (coloured by the faction's metal) ----
      case 'kettle': if (!back) { dome(m, 22.8); B(0, 0, 22.6, HS + 3.8, HS + 3.8, 0.7, mD); } return true;
      case 'sallet': if (back) B(-HF - 0.9, 0, 19.6, 2.2, HS + 0.4, 3.6, mD); else { dome(m, 21.6); OF(HF + 0.32, -3.6, 3.6, 21.6, 22.5, slit); B(0, 0, 26.6, HS - 2.4, 0.9, 0.7, mD); } return true;
      case 'open': if (!back) { dome(m, 22.4); B(0, 0, 22.2, HS + 1, HS + 1, 0.8, mD); OF(HF + 0.52, -0.45, 0.45, 19.2, 22.2, mD); OS(HF + 0.32, 0.8, HF + 0.3, 19.4, 22.2, D(m, -0.08)); } return true;
      case 'crest': if (back) B(-HF - 0.8, 0, 22.2, 1.6, 1.4, 4.4, s); else { dome(m, 22.4); B(0, 0, 22.2, HS + 1, HS + 1, 0.8, mD); OS(HF + 0.32, 0.8, HF + 0.3, 19.4, 22.2, D(m, -0.08)); B(-0.4, 0, T + 1.6, HS - 0.6, 1.4, 2.8, s); B(-1, 0, T + 4.4, HS - 2.6, 1.2, 1, D(s, 0.1)); } return true;
      case 'closed': if (!back) { B(0, 0, 16.8, HS + 0.8, HS + 0.8, HS + 1.4, m); OF(HF + 0.42, -3.3, 3.3, 21.4, 22.2, slit); for (let l = 0.6; l < 3.2; l += 0.9) OF(HF + 0.42, l, l + 0.4, 18.4, 20.2, slit); B(0, 0, 26.6, HS - 0.6, 1, 0.9, D(m, 0.12)); OS(HF + 0.42, -HF, HF, 16.8, 17.6, mD); } return true;
      case 'spectacle': if (!back) { dome(m, 22.4); B(0, 0, 22.2, HS + 1, HS + 1, 0.8, mD); OF(HF + 0.52, -3.6, -0.6, 21, 22.2, mD); OF(HF + 0.52, 0.6, 3.6, 21, 22.2, mD); OF(HF + 0.52, -0.45, 0.45, 19.4, 22.2, mD); B(HF - 1, 0, 16.4, 2, HS + 0.6, 2.2, '#9aa3ad'); } return true;
      case 'corinth': if (back) B(-HF - 0.8, 0, 21.4, 1.6, 1.6, 7.6, s); else { B(0, 0, 16.6, HS + 0.8, HS + 0.8, HS + 1.6, m); OF(HF + 0.42, -3.2, -0.4, 21, 22.4, slit); OF(HF + 0.42, 0.4, 3.2, 21, 22.4, slit); OF(HF + 0.42, -0.4, 0.4, 16.6, 21, slit); B(-0.3, 0, T + 1.8, HS - 0.4, 1.6, 3.4, s); } return true;
      case 'kabuto': { const lc = L.metal || D(p, -0.35); if (back) B(-HF - 0.6, 0, 19.4, 1.4, HS + 3, 3, lc); else { dome(lc, 22.6); B(-0.6, 0, 21.8, HS + 1.2, HS + 3.4, 1, D(lc, -0.12)); B(HF + 0.2, -1.6, T + 1, 0.7, 0.8, 3.4, gold); B(HF + 0.2, 1.6, T + 1, 0.7, 0.8, 3.4, gold); B(HF + 0.2, 0, T + 1, 0.7, 3.4, 0.8, gold); } return true; }
      case 'brim': if (!back) { Y(0, 0, 24.4, 13.5, 13.5, 3.4, L.fam === 'east' ? D(p, -0.3) : '#d8c07a'); B(0, 0, 24.2, 12.6, 12.6, 0.5, D(p, -0.4)); } return true;
      case 'turbanhelm': if (!back) { B(0, 0, 22.2, HS + 1, HS + 1, 2.4, s); OF(HF + 0.52, -HF - 0.5, HF + 0.5, 23, 23.6, D(s, -0.15)); Y(0, 0, 24.6, HS - 0.4, HS - 0.4, 4.2, m); B(0, 0, 28.6, 0.8, 0.8, 2, m); } return true;
      case 'jaguar': { const jc = '#e0a030'; if (back) B(-0.8, 0, 12.6, 2, HS + 2, 12, jc); else { B(-0.3, 0, 23, HS + 1.2, HS + 1.2, 3.6, jc); B(HF + 1.4, 0, 23.4, 2.6, HS - 1, 2.2, jc); for (const [f, l] of [[-1, -3], [1.2, 2], [-2.4, 1.4], [0.6, -0.8]]) B(f, l, 26.65, 1, 1, 0.1, '#3a2a1a'); B(-1, -HF + 0.4, 26.6, 1.6, 1.6, 1.6, jc); B(-1, HF - 0.4, 26.6, 1.6, 1.6, 1.6, jc); B(HF + 2.8, -2.2, 22.6, 0.6, 0.6, 1, '#fff'); B(HF + 2.8, 2.2, 22.6, 0.6, 0.6, 1, '#fff'); } return true; }
      case 'eagle': { const ec = '#6a4a2a'; if (!back) { B(-0.3, 0, 23, HS + 1.2, HS + 1.2, 3.8, ec); B(-0.5, 0, 26.8, HS - 1, HS - 1, 1.6, '#f4f0e0'); B(HF + 1.6, 0, 23.2, 3, 2.4, 1.8, '#f2c230'); B(HF + 2.8, 0, 22.6, 1, 1.6, 1.2, '#f2c230'); for (const l of [-3, -1, 1, 3]) B(-3, l, 27.6, 1, 1, 4 + (Math.abs(l) < 2 ? 2 : 0), l % 2 ? '#1fbf8f' : '#e83f6f'); } return true; }
      case 'cap': if (!back) { B(0, 0, 23.6, HS + 0.5, HS + 0.5, 2.2, leather); B(HF + 0.8, 0, 23.6, 1.6, HS + 0.5, 0.5, D(leather, -0.12)); B(0, 0, 25.8, 2, 2, 0.8, D(leather, 0.1)); } return true;
      case 'hood2': if (!back) { const c = U.mix(D(s, -0.4), '#3a5a2a', 0.5); B(-0.6, HF + 0.55, 16.6, HS + 1.2, 1.1, HS + 0.6, c); B(-0.4, 0, 25.4, HS + 1.6, HS + 2.2, 1.4, c); B(HF + 0.05, 0, 23.8, 1.1, HS + 2.2, 1.6, c); B(-2.6, 0, 26.8, HS - 3.6, HS - 2, 1.4, D(c, 0.05)); B(-HF - 1.2, 0, 22.6, 1.4, 2.4, 3.2, D(c, -0.05)); } return true;
      case 'band': if (!back) { band(23.1, 24.4, s, 0.08); B(-3.6, HF + 0.45, 22, 1.2, 0.8, 1.4, s); B(-4.6, HF + 0.45, 20.2, 0.9, 0.6, 1.8, s); } return true;
      case 'masked': if (!back) { const c = '#26262e'; B(-0.4, 0, 22.4, HS + 1, HS + 1, 4, c); B(-0.6, HF + 0.55, 16.6, HS + 1, 1, 6, c); OF(HF + 0.52, -HF - 0.5, HF + 0.5, 16.8, 20.6, c); OF(HF + 0.52, -HF - 0.5, HF + 0.5, 20.6, 21.3, D(s, -0.1)); B(-HF - 0.6, -1, 23, 1.2, 0.8, 1.2, D(s, -0.1)); B(-HF - 1.6, -1.6, 21.6, 1, 0.7, 2, D(s, -0.1)); } return true;
      case 'gogcap': if (!back) { B(0, 0, 23.8, HS + 0.5, HS + 0.5, 2.2, leather); B(0, 0, 26, HS - 2.4, HS - 2.4, 0.8, D(leather, 0.08)); band(24.2, 25, '#3a2a1a'); OF(HF + 0.82, -3, -1.2, 24, 25.6, '#e8c050'); OF(HF + 0.82, 0.6, 2.4, 24, 25.6, '#e8c050'); OF(HF + 0.9, -2.6, -1.6, 24.4, 25.2, '#9ad8f0'); OF(HF + 0.9, 1, 2, 24.4, 25.2, '#9ad8f0'); } return true;
      case 'plumed': if (back) { B(-HF - 1, 0, 24, 1.6, 2.4, 6, s); B(-HF - 2.2, 0, 22.4, 1.4, 2, 4, s); } else { dome(m, 22.4); B(0, 0, 22.2, HS + 1, HS + 1, 0.8, mD); OF(HF + 0.52, -0.45, 0.45, 19.4, 22.2, mD); B(-0.6, 0, T + 1.4, 3, 2.4, 4.6, s); B(-2, 0, T + 5, 3, 2, 2, D(s, 0.12)); } return true;
      case 'wild': { const hc = hairC; if (back) { B(-HF - 1.2, 0, 16, 2.4, HS + 2, 10, hc); } else { B(-0.4, 0, 24.6, HS + 1.6, HS + 1.6, 2.2, hc); for (const [f, l, h] of [[-2, -3.4, 3.4], [0.4, -1.2, 4], [-1, 1.4, 3.6], [1.6, 3.2, 2.6], [-3, 3.6, 3]]) B(f, l, 26.6, 1.6, 1.6, h, D(hc, (f + l) * 0.01)); B(HF + 0.3, 0, 23.4, 0.8, HS + 1, 1.4, hc); OF(HF + 0.82, -3.6, -1.2, 21.8, 22.4, '#2a4ab0'); OF(HF + 0.82, 0.8, 3.2, 21.8, 22.4, '#2a4ab0'); } return true; }
      case 'spikehelm': if (!back) { dome(m, 22.2); B(0, 0, 22, HS + 1, HS + 1, 0.8, D(m, -0.25)); OF(HF + 0.52, -0.45, 0.45, 19, 22, D(m, -0.3)); for (const [f, l] of [[0, 0], [-2.4, -2.4], [-2.4, 2.4], [2, -2.6], [2, 2.6]]) Y(f, l, T + 1.7, 1.4, 1.4, f || l ? 2.4 : 3.6, D(m, 0.12)); } return true;
      case 'darkhelm': if (!back) { B(0, 0, 16.8, HS + 0.8, HS + 0.8, HS + 1.4, m); ctx.save(); ctx.shadowColor = L.aura || '#ff4a2a'; ctx.shadowBlur = 4; OF(HF + 0.42, -3.2, -0.8, 21.4, 22.2, L.aura || '#ff4a2a'); OF(HF + 0.42, 0.8, 3.2, 21.4, 22.2, L.aura || '#ff4a2a'); ctx.restore(); both(sg => { B(0, sg * 4.6, 24.4, 1.6, 2, 1.6, D(m, 0.1)); B(-0.6, sg * 6, 25.6, 1.3, 1.6, 2.4, D(m, 0.12)); Y(-1, sg * 6.6, 28, 1.1, 1.1, 2.4, D(m, 0.15)); }); } else both(sg => B(-0.6, sg * 6, 25.6, 1.3, 1.6, 2.4, D(m, 0.06))); return true;
      case 'elfhelm': if (!back) { dome(m, 22.6); B(0, 0, 22.4, HS + 1, HS + 1, 0.7, D(m, -0.1)); OF(HF + 0.52, -2.6, 2.6, 22.4, 23.1, '#7ac0a0'); Y(-0.6, 0, T + 1.7, 1.6, 6, 3.4, '#7ac0a0'); B(HF + 0.5, -0.4, 20.2, 0.7, 0.8, 2.2, D(m, -0.1)); } return true;
      // ---- caps and helmets for peoples whose head is their own (ears, beaks, skulls...) ----
      case 'tophelm': if (!back) { B(0, 0, T - 0.4, HS + 0.8, HS + 0.8, 2.2, m); B(0, 0, T + 1.8, HS - 2, HS - 2, 1, D(m, 0.1)); B(0, 0, T - 0.6, HS + 1.4, HS + 1.4, 0.6, mD); } return true;
      case 'topcrest': if (!back) { B(0, 0, T - 0.4, HS + 0.8, HS + 0.8, 2.2, m); B(0, 0, T - 0.6, HS + 1.4, HS + 1.4, 0.6, mD); B(-0.4, 0, T + 1.8, HS - 0.8, 1.3, 2.6, s); } return true;
      case 'topband': if (!back) band(23.4, 24.6, s, 0.12); return true;
      case 'topcap': if (!back) { B(0, 0, T - 0.2, HS + 0.6, HS + 0.6, 1.8, leather); B(HF + 0.9, 0, T - 0.2, 1.6, HS + 0.6, 0.5, D(leather, -0.12)); } return true;
      // ---- champions' and faction units' heads ----
      case 'bald': if (!back) { B(0, 0, T, HS - 1, HS - 1, 0.3, D(L.skin, 0.06)); OF(HF + 0.03, -0.5, 0.5, 23.6, 24.6, '#e0a030'); } return true;
      case 'mitre': if (!back) { B(0, 0, 22.6, HS + 0.6, HS + 0.6, 3, p); Y(0, 0, 25.6, HS + 0.2, HS - 1.6, 5.6, p); OF(HF + 0.35, -1.6, 1.6, 23, 27, gold); B(HF + 0.5, 0, 22.8, 0.6, HS, 0.8, gold); } return true;
      case 'gasmask': if (!back) { B(0, 0, 22.6, HS + 0.8, HS + 0.8, 3.6, '#3a3a40'); OF(HF + 0.42, -HF - 0.4, HF + 0.4, 18, 22.6, '#4a4a50'); B(HF + 0.9, -1.8, 20.6, 0.9, 1.8, 1.8, '#c03a2a'); B(HF + 0.9, 1.2, 20.6, 0.9, 1.8, 1.8, '#c03a2a'); B(HF + 1.2, 0, 17.6, 1.8, 1.8, 2, '#2a2a30'); B(HF + 2.2, 0, 17.8, 1, 1.4, 1.6, '#6a6a70'); } return true;
      case 'veil': if (!back) { B(-0.4, 0, 22.8, HS + 1, HS + 1, 3.4, s); OF(HF + 0.52, -HF - 0.5, HF + 0.5, 17, 20.6, U.mix(s, '#ffffff', 0.4)); B(-0.4, HF + 0.55, 16.4, HS, 1, 6.6, s); B(HF + 0.5, 0, 25, 0.6, 1.2, 1.2, gold); } return true;
      case 'bearhead': { const bc = '#5a3a22'; if (back) B(-1, 0, 10.6, 2.2, HS + 3, 14, bc); else { B(-0.4, 0, 23.6, HS + 1.6, HS + 1.6, 3.4, bc); B(HF + 1.6, 0, 23.8, 3, HS - 2.6, 2.2, bc); B(HF + 3, 0, 23.6, 0.8, 1.4, 1, '#1a1a1a'); B(-1.4, -HF + 0.2, 27, 1.6, 1.4, 1.4, bc); B(-1.4, HF - 0.2, 27, 1.6, 1.4, 1.4, bc); B(HF + 2.6, -1.8, 24.6, 0.4, 0.6, 0.6, '#ffe04a'); B(HF + 2.6, 1.8, 24.6, 0.4, 0.6, 0.6, '#ffe04a'); } return true; }
      case 'mane': { const mc = '#b07020'; if (back) B(-1.2, 0, 15.6, 2.4, HS + 4, 12, mc); else { B(-0.6, 0, 24.6, HS + 2, HS + 2, 2.4, mc); B(-0.6, HF + 1.4, 16.4, HS + 1, 1.6, 10, D(mc, -0.06)); for (const l of [-3.6, 0, 3.6]) B(-1.6, l, 27, 1.6, 1.8, 2.2, D(mc, 0.08)); } return true; }
      case 'horned': both(sg => horn(sg, '#efe6cf', '#ddd2b8')); if (!back) { helm('#9aa3ad', 22.4); B(0, 0, 26.4, 6, 6, 0.9, '#b0b8c2'); OF(HF + 0.32, -0.45, 0.45, 19.4, 22.4, '#7a828c'); } return true;
      case 'bullhorns': { const hh = sg => { B(0, sg * 5.3, 23.4, 2.4, 2.4, 2.2, '#efe6cf'); B(0.3, sg * 7.3, 24, 2.1, 2.2, 2, '#e8dec5'); B(0.6, sg * 9, 25.2, 1.7, 1.7, 2.2, '#d8ceb5'); Y(0.7, sg * 9.6, 27.4, 1.4, 1.4, 2.2, '#d8ceb5'); }; both(hh); return true; }
      case 'helm': if (!back) { helm('#a8b0ba', 22.6); B(0, 0, 26.4, HS - 0.6, 1.2, 0.8, '#8a929c'); OF(HF + 0.32, -0.4, 0.4, 19.6, 22.6, '#8a929c'); } return true;
      case 'greathelm': if (!back) { B(0, 0, 16.7, HS + 0.8, HS + 0.8, HS + 1.3, '#b8c0ca'); OF(HF + 0.42, -3.4, 3.4, 21, 21.9, '#30343a'); OF(HF + 0.42, -0.35, 0.35, 18.2, 21, '#30343a'); B(-1.5, 0, 26.4, 1.3, 1.3, 3.2, s); B(-2.5, 0, 29.2, 2.4, 1.3, 1.2, s); } return true;
      case 'wingedhelm': { const wing = sg => { B(-0.4, sg * 5.3, 23, 3.4, 1.4, 2, '#f4f4f4'); B(-1, sg * 6.6, 24.6, 3.2, 1.3, 2.2, '#f4f4f4'); B(-1.8, sg * 7.7, 26.6, 2.8, 1.2, 2.4, '#ececec'); B(-2.6, sg * 8.5, 28.8, 2.2, 1.1, 2.2, '#e2e2e2'); B(-3.2, sg * 9, 30.8, 1.4, 1, 1.6, '#d8d8d8'); };
        if (back) wing(-1); else { helm('#c9a43a', 22.4); OF(HF + 0.32, -0.4, 0.4, 19.6, 22.4, '#a8862a'); wing(1); } return true; }
      case 'dragonhat': case 'dragonhelm': if (!back) { const c = k === 'dragonhat' ? '#d42a2a' : '#5a2020'; helm(c, 22.6); B(0, 0, 26.4, 5, 5, 0.9, D(c, 0.08)); OF(HF + 0.32, -0.6, 0.6, 22.6, 26, gold);
        for (const sg of [-1, 1]) { B(-1, sg * 2.8, 26.4, 1.8, 1.8, 2.6, gold); B(-1.8, sg * 3.4, 29, 1.5, 1.5, 2.4, gold); Y(-2.4, sg * 3.8, 31.4, 1.3, 1.3, 3, gold); } } return true;
      case 'visor': if (!back) { B(0, 0, 16.7, HS + 0.8, HS + 0.8, HS + 1.1, '#3a3a44'); ctx.save(); ctx.shadowColor = L.aura || '#3cf2ff'; ctx.shadowBlur = 5; OF(HF + 0.42, -3.6, 3.6, 20.6, 22, L.aura || '#3cf2ff'); ctx.restore(); } return true;
      case 'helmetDive': if (!back) { B(0, 0, 16.4, HS + 1.6, HS + 1.6, HS + 1.8, '#c8893a'); OF(HF + 0.82, -2.8, 2.8, 18.8, 23.6, '#9af0ff'); OF(HF + 0.82, -2.2, -1, 22.2, 23.2, 'rgba(255,255,255,0.6)'); B(0, 0, 26.6, 3, 3, 1, '#a86a2a'); } return true;
      case 'topknot': if (!back) { B(0, 0, 23, HS + 0.4, HS + 0.4, 2.8, '#2a2a2a'); OF(HF + 0.22, -HF - 0.2, 1.4, 22.2, 23, '#2a2a2a'); B(-1.2, 0, 25.8, 3, 3, 2.6, '#2a2a2a'); B(-1.2, 0, 25.4, 3.4, 3.4, 0.6, '#c0302a'); } return true;
      case 'fur': case 'furTrim': if (!back) { B(0, 0, 23.2, HS + 1.2, HS + 1.2, 2.1, '#f0ece0'); B(0, 0, 25.3, HS + 0.4, HS + 0.4, 2.4, '#8a5a3a'); B(0, 0, 27.7, HS - 2.4, HS - 2.4, 0.9, '#9a6a4a'); } return true;
      case 'laurel': case 'laurelGold': if (!back) { const c = k === 'laurelGold' ? gold : '#5aa040'; for (let i = -3.6; i <= 3.7; i += 1.8) B(i, HF + 0.25, 23.6, 1.2, 0.7, 1.2, i > 0 ? D(c, 0.1) : c); for (let i = -3.6; i <= 3.7; i += 1.8) B(HF + 0.25, i, 23.6, 0.7, 1.2, 1.2, c); } return true;
      case 'turban': case 'wrap': case 'wraps': if (!back) { const c = k === 'wraps' ? '#e8dcc0' : s; B(0, 0, 22.6, HS + 0.9, HS + 0.9, 3.2, c); B(-0.2, 0, 25.8, HS - 1.4, HS - 1.4, 1.8, D(c, 0.06));
        OF(HF + 0.47, -HF, HF, 24.1, 24.7, D(c, -0.15)); OS(HF + 0.47, -HF, HF, 23.3, 23.9, D(c, -0.15)); if (k === 'turban') { OF(HF + 0.48, -0.7, 0.7, 23.4, 24.8, '#d0304a'); B(-0.2, 0, 27.6, 1.2, 1.2, 1.6, '#f4f0e8'); } } return true;
      case 'conical': if (!back) { Y(0, 0, 24.6, 15.5, 15.5, 6.5, '#d8c07a'); OF(HF + 0.04, -3.8, -3.2, 18, 24.4, '#6a4a2a'); } return true;
      case 'wideHat': if (!back) { B(0, 0, 24.8, 14, 14, 0.8, '#6a4a2a'); B(0, 0, 25.6, 7, 7, 3.4, '#7a5a3a'); OF(3.52, -3.5, 3.5, 25.6, 26.4, '#3a2a1a'); OS(3.52, -3.5, 3.5, 25.6, 26.4, '#3a2a1a'); } return true;
      case 'hood': case 'eyes': if (!back) { const c = k === 'eyes' ? '#1a1a2a' : D(p, -0.25);
        if (k === 'eyes') { OF(HF + 0.03, -HF + 0.3, HF - 0.3, 17.4, 24.6, '#0e0e18'); ctx.save(); ctx.shadowColor = '#e02a8a'; ctx.shadowBlur = 3; for (const [l, z] of [[-2.2, 22], [-0.4, 22.7], [1.4, 22], [-1.3, 20.5], [0.5, 20.5]]) OF(HF + 0.05, l - 0.45, l + 0.45, z - 0.45, z + 0.45, '#ff3aa0'); ctx.restore(); }
        B(-0.6, HF + 0.55, 16.6, HS + 1.2, 1.1, HS + 0.6, c); B(-0.4, 0, 25.4, HS + 1.6, HS + 2.2, 1.4, c); B(HF + 0.05, 0, 23.8, 1.1, HS + 2.2, 1.6, c); B(-1.6, 0, 26.8, HS - 2.6, HS - 1, 1.3, D(c, 0.05)); B(-3, 0, 28.1, 2.6, 3, 1.2, D(c, 0.08)); } return true;
      case 'nemes': { const c = '#2a50b0', flap = sg => { B(0.6, sg * (HF + 0.5), 12.4, 3.4, 1, 11.2, c); if (sg > 0) for (let z = 13.4; z < 23; z += 2) OS(HF + 1.02, -1.1, 2.3, z, z + 0.6, gold); };
        if (back) flap(-1); else { B(-0.3, 0, 22.8, HS + 0.9, HS + 0.9, 3.2, c); for (const z of [23.3, 24.3, 25.3]) { OF(HF + 0.17, -HF - 0.45, HF + 0.45, z, z + 0.45, gold); OS(HF + 0.47, -HF - 0.75, HF + 0.15, z, z + 0.45, gold); } flap(1); B(HF + 0.6, 0, 25.4, 0.7, 0.8, 1.8, gold); } return true; }
      case 'mask': if (!back) { B(HF + 0.35, 0, 17.4, 0.7, HS - 0.2, 7.6, s); OF(HF + 0.72, -2.8, -1.2, 21, 22.2, '#111'); OF(HF + 0.72, 0.4, 2, 21, 22.2, '#111'); OF(HF + 0.72, -2.4, 1.8, 18.6, 19.2, p);
        for (const sg of [-1, 1]) { B(0, sg * 2.8, 25.4, 1.8, 1.8, 3.4, s); B(-0.4, sg * 3.6, 28.8, 1.5, 1.5, 2.6, s); Y(-0.6, sg * 4.2, 31.4, 1.3, 1.3, 2.6, s); } } return true;
      case 'masquerade': if (!back) { B(HF + 0.25, 0, 20.2, 0.5, HS + 0.4, 2.8, gold); OF(HF + 0.52, -2.9, -1.3, 20.8, 22, '#111'); OF(HF + 0.52, 0.3, 1.9, 20.8, 22, '#111'); B(-0.5, 2.6, 25.4, 0.8, 0.8, 4, '#e83f6f'); } return true;
      case 'beanie': if (!back) { B(0, 0, 22.8, HS + 0.5, HS + 0.5, 3, p); band(22.8, 23.9, s, 0.3); B(0, 0, 25.8, HS - 1.6, HS - 1.6, 1.2, p); B(0, 0, 27, 2.2, 2.2, 2, s); } return true;
      case 'antlers': if (!back) { const c = '#8a6a3a', ant = sg => { B(-0.3, sg * 2.9, 25.4, 1.3, 1.3, 2.6, c); B(-0.6, sg * 4, 27.6, 1.3, 1.3, 2.2, c); B(-0.9, sg * 5.3, 29.4, 1.2, 1.2, 2.2, c); B(-1.2, sg * 6.4, 31.2, 1.1, 1.1, 2.2, c); B(-1.4, sg * 7.2, 33, 1, 1, 1.6, c); B(0.6, sg * 4.4, 29.4, 1.5, 1, 1, c); B(0.9, sg * 4.6, 30.4, 1, 1, 2, c); B(0.1, sg * 6, 31.6, 1.4, 1, 1, c); B(0.3, sg * 6.2, 32.6, 1, 1, 1.8, c); }; ant(-1); ant(1); } return true;
      case 'skull': if (!back) { B(0, 0, 16.9, HS + 0.2, HS + 0.2, HS + 0.2, '#ece6d2'); OF(HF + 0.12, -3.2, -0.9, 20.4, 22.6, '#222'); OF(HF + 0.12, 0.2, 2.5, 20.4, 22.6, '#222'); OF(HF + 0.12, -0.7, 0.1, 19.2, 20.2, '#555'); OF(HF + 0.12, -2.4, 1.6, 17.6, 18.4, '#888'); for (let l = -2; l <= 1.6; l += 0.9) OF(HF + 0.13, l, l + 0.15, 17.6, 18.4, '#ece6d2'); } return true;
      case 'spikes': if (!back) { const c = '#2a2228'; B(0, 0, 23.6, HS + 0.3, HS + 0.3, 2.2, c); OF(HF + 0.17, -HF - 0.15, HF + 0.15, 22.8, 23.6, c); const pts = []; for (const f of [-2.4, 0, 2.4]) for (const l of [-2.4, 0, 2.4]) pts.push([f, l]); pts.sort((a, b) => (a[0] + a[1]) - (b[0] + b[1])).forEach(([f, l], i) => Y(f, l, 25.8, 2.2, 2.2, 3 + ((i * 7) % 3), c)); } return true;
      case 'witch': if (!back) { B(0, 0, 24.6, 13, 13, 0.8, '#2a1a3a'); B(0, 0, 25.4, 6.8, 6.8, 1.3, s); Y(0, 0, 26.7, 6.6, 6.6, 9.5, '#2a1a3a'); B(-1.4, 0.5, 34.6, 1.5, 1.5, 1.5, '#2a1a3a'); } return true;
      case 'circlet': if (!back) { band(23.6, 24.4, gold); OF(HF + 0.1, -0.6, 0.6, 23.3, 24.7, s); } return true;
      case 'tiara': if (!back) { band(23.8, 24.4, '#ffd0f0'); Y(HF - 0.6, 0, 25.4, 1.6, 2.2, 2.4, '#ffd0f0'); OF(HF + 0.1, -0.5, 0.5, 24.4, 25.2, '#ff5ab8'); } return true;
      case 'crown': if (!back) { const r = (f, l, sf, sl) => B(f, l, 25.2, sf, sl, 1.4, gold); r(-HF + 0.4, 0, 0.9, HS + 0.3); r(0, -HF + 0.4, HS + 0.3, 0.9); r(HF - 0.4, 0, 0.9, HS + 0.3); r(0, HF - 0.4, HS + 0.3, 0.9);
        for (const [f, l] of [[-3.6, -3.6], [-3.6, 0], [0, -3.6], [-3.6, 3.6], [3.6, -3.6], [0, 3.6], [3.6, 0], [3.6, 3.6]]) B(f, l, 26.6, 1.1, 1.1, 1.5, gold); OF(HF + 0.07, -0.6, 0.6, 25.5, 26.3, '#e0304a'); } return true;
      case 'halo': if (!back) { ctx.save(); ctx.strokeStyle = L.aura || '#ffe680'; ctx.lineWidth = 1.5; ctx.shadowColor = ctx.strokeStyle; ctx.shadowBlur = 6; ctx.beginPath(); ctx.ellipse(PX(0, 0), PY(0, 0, T + 3.6), 5.4, 2.3, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); } return true;
      case 'gnomecap': if (!back) { B(0, 0, 23.4, HS + 1.2, HS + 1.2, 1, '#a82020'); Y(0, 0, 24.4, HS + 1, HS + 1, 12, '#d8302a'); } return true;
      case 'bandana': case 'headband': if (!back) { const c = k === 'headband' ? '#e02a2a' : s; if (k === 'bandana') B(0, 0, 24.2, HS + 0.14, HS + 0.14, 1.3, c); band(23, 24.4, c); B(-3.6, HF + 0.45, 22.2, 1.2, 0.8, 1.4, c); B(-4.4, HF + 0.45, 20.6, 0.9, 0.6, 1.6, c); } return true;
      case 'fins': { const fin = sg => { B(-0.8, sg * (HF + 0.6), 19.6, 3.8, 0.7, 2.6, '#3ac0c0'); B(-1.6, sg * (HF + 1.4), 21.8, 3.2, 0.6, 2.4, '#2aa0a0'); B(-2.4, sg * (HF + 2.1), 23.8, 2.4, 0.6, 2, '#3ac0c0'); B(-3, sg * (HF + 2.6), 25.4, 1.4, 0.6, 1.4, '#2aa0a0'); };
        if (back) fin(-1); else { B(-0.5, 0, 25.4, 5, 0.7, 2.6, '#3ac0c0'); B(-1.4, 0, 27.8, 3.4, 0.6, 2, '#2aa0a0'); fin(1); } return true; }
      case 'leafy': if (!back) { B(-1, -1.6, 25.4, 3, 3, 1.8, '#5ab040'); Y(-1, -1.6, 27.2, 3, 3, 3, '#4a9a30'); B(1, 1.6, 25.4, 2.8, 2.8, 1.6, '#6ac050'); Y(1, 1.6, 27, 2.8, 2.8, 2.6, '#5ab040'); B(-2.4, 2.4, 25.4, 2.2, 2.2, 1.4, '#4a9a30'); Y(-2.4, 2.4, 26.8, 2.2, 2.2, 2.2, '#3a8a2a'); } return true;
      case 'crystal': if (!back) { Y(-1, -2.2, 25.4, 2, 2, 6, '#9af0ff'); Y(-0.5, 0.2, 25.4, 2.4, 2.4, 9, '#c8a0ff'); Y(0.5, 2.4, 25.4, 2, 2, 6, '#9af0ff'); } return true;
      case 'icecrown': if (!back) { band(24.4, 25.3, '#c0f0ff'); for (const [l, h, c] of [[-3, 4, '#8ad0f0'], [-1.5, 6, '#c0f0ff'], [0, 7.5, '#8ad0f0'], [1.5, 6, '#c0f0ff'], [3, 4, '#8ad0f0']]) Y(-0.4, l, 25.4, 1.6, 1.6, h, c); } return true;
      case 'ears': { const hair = '#f0e0a0', ear = sg => { B(0.2, sg * (HF + 0.6), 20.4, 1.8, 1.2, 2, L.skin); B(-0.4, sg * (HF + 1.6), 21.8, 1.6, 1.2, 1.8, L.skin); B(-1, sg * (HF + 2.6), 23.2, 1.3, 1.1, 1.8, D(L.skin, -0.04)); B(-1.6, sg * (HF + 3.4), 24.6, 1, 1, 1.8, D(L.skin, -0.08)); };
        if (back) ear(-1); else { B(-0.3, 0, 23.2, HS + 0.6, HS + 0.6, 2.6, hair); OF(HF + 0.27, -HF - 0.3, -0.8, 22.4, 23.2, hair); B(-2.2, HF + 0.32, 18.8, 4.2, 0.6, 4.4, hair); ear(1); } return true; }
      case 'tusks': if (!back) { for (let f = -3; f <= 2; f += 1.25) B(f, 0, 25.4, 1.1, 1.6, 2.4 + (f > -1 && f < 1.6 ? 1.2 : 0), '#2a2a2a'); B(HF + 0.5, -2.6, 18, 1, 1, 2.8, '#f0ead8'); B(HF + 0.5, 1.8, 18, 1, 1, 2.8, '#f0ead8'); } return true;
      case 'goggles': if (!back) { band(23.4, 24.4, '#5a3a2a'); B(HF + 0.4, -2.2, 23, 0.8, 2.2, 2, '#8a6a3a'); B(HF + 0.4, 1, 23, 0.8, 2.2, 2, '#8a6a3a'); OF(HF + 0.82, -2.9, -1.5, 23.4, 24.6, '#9ad8f0'); OF(HF + 0.82, 0.3, 1.7, 23.4, 24.6, '#9ad8f0'); } return true;
      case 'tricorn': if (!back) { B(0, 0, 24.6, HS + 2, HS + 2, 1, '#1a1a1a'); B(0, 0, 25.6, HS - 1, HS - 1, 2.4, '#1a1a1a'); B(HF + 0.6, 0, 25.6, 0.8, HS + 2, 1.4, '#222'); B(0, HF + 0.6, 25.6, HS + 2, 0.8, 1.4, '#222'); OF(HF + 1.02, -HF - 1, HF + 1, 26.5, 27, '#d4af37'); OS(HF + 1.02, -HF - 1, HF + 1, 26.5, 27, '#d4af37'); } return true;
      case 'sunburst': if (!back) { band(23.4, 24.6, gold); for (const [l, h] of [[-3.4, 4.5], [-1.7, 6.5], [0, 8], [1.7, 6.5], [3.4, 4.5]]) Y(-1.6, l, 25.4, 1.6, 1.6, h, Math.abs(l) > 2 ? '#ffd84a' : gold); } return true;
      case 'quetzal': if (!back) { band(23.4, 24.8, gold); for (let i = -3; i <= 3; i++) B(-2.6, i * 1.45, 25.4, 1, 1.35, 6.5 + (3 - Math.abs(i)) * 1.8, i % 2 ? '#1fbf8f' : '#e83f6f'); } return true;
      case 'feather': if (!back) { band(23.4, 24.6, s); B(-2.4, -2.6, 25.4, 1.1, 1.6, 7.5, '#e8483a'); B(-2.4, 0, 25.4, 1.1, 1.6, 9.8, '#f2c230'); B(-2.4, 2.6, 25.4, 1.1, 1.6, 7.5, '#2aa0d0'); } return true;
      case 'feathercap': if (!back) { B(0, 0, 23.6, HS + 0.6, HS + 0.6, 2.4, '#2a6a2a'); B(HF + 0.9, 0, 23.6, 1.6, HS + 0.6, 0.5, '#2a6a2a'); B(-1.6, HF + 0.2, 25.4, 0.8, 0.6, 3.2, '#c02020'); B(-2.6, HF + 0.2, 28, 0.8, 0.6, 2.6, '#c02020'); } return true;
      case 'beak': if (!back) { B(-1, 0, 25.4, 3.6, 1.6, 2.4, '#f5f0e0'); B(-2.4, 0, 27.4, 2.8, 1.4, 2.6, '#f5f0e0'); B(-3.6, 0, 29.6, 1.8, 1.2, 2, '#ece4d0'); B(HF + 1.3, -0.9, 18.8, 2.6, 2.4, 2, '#f2c230'); B(HF + 3, -0.9, 19.1, 1, 1.6, 1.2, '#e0b020'); } return true;
      case 'shellcrown': if (!back) { band(23.6, 24.4, '#e0b8a0'); for (let i = -2; i <= 2; i++) B(-1.4, i * 1.7, 25.4, 1.2, 1.6, 3.6 + (2 - Math.abs(i)) * 1.8, i % 2 ? '#f0c8b0' : '#f8d8c4'); } return true;
      case 'foxmask': if (!back) { B(HF + 0.3, 0, 18, 0.6, HS - 0.2, 6.8, '#ffffff'); B(HF + 1.1, 0, 18.4, 1.2, 2.6, 1.8, '#ffffff'); OF(HF + 0.62, -3, -1.2, 21.6, 22.2, '#d02a2a'); OF(HF + 0.62, 0.4, 2.2, 21.6, 22.2, '#d02a2a'); OF(HF + 0.62, -0.4, 0.4, 23, 24.2, '#d02a2a');
        for (const sg of [-1, 1]) { B(-0.6, sg * 2.6, 25.4, 2.4, 2.6, 2, '#ffffff'); Y(-0.6, sg * 2.6, 27.4, 2.4, 2.6, 3.6, '#f4f4f4'); OF(0.62, sg * 2.6 - 0.6, sg * 2.6 + 0.6, 25.6, 27.2, '#e08080'); } } return true;
      case 'devil': if (!back) { for (const sg of [-1, 1]) { B(0.4, sg * 2.8, 25.4, 2, 2, 2, '#2a0a0a'); B(0.1, sg * 3.5, 27.4, 1.6, 1.6, 1.8, '#2a0a0a'); Y(-0.2, sg * 4, 29.2, 1.4, 1.4, 2.6, '#2a0a0a'); } } return true;
      case 'highcollar': { const out = D(p, -0.1), inn = '#a01028';
        if (back) { B(-HF - 0.9, 0, 14.6, 1, HS + 3.6, 10, out); OF(-HF - 0.38, -HF - 1.7, HF + 1.7, 15.2, 24.4, inn); }
        else { B(-0.3, 0, 23.3, HS + 0.5, HS + 0.5, 2.4, '#1a1a1a'); OF(HF + 0.27, -0.9, 0.9, 22.5, 23.3, '#1a1a1a'); OF(2.52, 2.2, 4.4, 14, 16.8, inn); OF(2.52, -4.4, -2.2, 14, 16.8, inn); } return true; }
      case 'ratears': if (!back) { for (const sg of [-1, 1]) { B(-0.6, sg * 3, 25.4, 1.2, 3.2, 3.4, '#8a7a6a'); OF(0.02, sg * 3 - 1.1, sg * 3 + 1.1, 25.9, 28.3, '#e0a0a0'); } B(HF + 0.9, 0, 18, 1.8, 3.2, 2.2, '#8a7a6a'); B(HF + 1.9, 0, 19, 0.6, 1, 0.9, '#e08080'); } return true;
      case 'tentacles': if (!back) { for (const i of [-3, -1.5, 0, 1.5, 3]) B(HF + 0.45, i * 0.95, 13.6 - (Math.abs(i) % 2) * 0.8, 0.8, 0.9, 5.4, Math.abs(i) % 3 === 0 ? '#4a8a7a' : '#3a7a6a'); } return true;
      case 'beard': if (!back) { helm('#8a929c', 22.8); OF(HF + 0.32, -0.4, 0.4, 19.6, 22.8, '#7a828c'); B(HF + 0.4, 0, 13.6, 1.6, HS + 0.6, 6.2, '#c86a2a'); B(1.6, HF + 0.4, 15, 3, 0.8, 4.6, '#c86a2a'); } return true;
      case 'antennae': if (!back) { B(-0.8, -1.6, 25.4, 0.7, 0.7, 5.5, '#3a3a3a'); B(-0.8, 1.6, 25.4, 0.7, 0.7, 5.5, '#3a3a3a'); B(-0.8, -1.9, 30.9, 1.8, 1.8, 1.8, '#ff9ad8'); B(-0.8, 1.9, 30.9, 1.8, 1.8, 1.8, '#9affd8'); } return true;
      case 'curly': if (!back) { const hc = '#8a5a2a'; B(0, 0, 23.4, HS + 0.6, HS + 0.6, 2.4, hc); OF(HF + 0.32, -HF - 0.3, HF + 0.3, 22.6, 23.4, hc); B(-1.4, HF + 0.6, 19.8, 2.4, 1.2, 3.6, hc);
        for (const [f, l] of [[-2.4, -2.4], [-2.4, 0.6], [0.4, -1.6], [-0.6, 2.4], [2.2, 0.4], [2.4, 2.8], [2.6, -2.6]]) B(f, l, 25.6, 2.3, 2.3, 1.5, D(hc, ((f * 7 + l * 3) % 2) * 0.06)); } return true;
      case 'beret': if (!back) { B(0.4, 0.4, 25.2, HS + 0.8, HS + 0.4, 1.4, s); B(0.4, 0.4, 26.6, 1, 1, 0.8, D(s, -0.2)); } return true;
      case 'flower': if (!back) { band(23.4, 24, '#3a9a3a'); B(-1.6, HF + 0.4, 23.6, 1.5, 0.9, 1.5, '#ffd04a'); B(1.4, HF + 0.4, 23.4, 1.5, 0.9, 1.5, '#ff6a9a'); B(HF + 0.4, -2.6, 23.4, 0.9, 1.5, 1.5, '#ff6a9a'); B(HF + 0.4, 0, 23.6, 0.9, 1.5, 1.5, '#ffd04a'); B(HF + 0.4, 2.6, 23.4, 0.9, 1.5, 1.5, '#ff8a4a'); } return true;
      case 'jackal': if (!back) { const c = '#1a1a1a'; helm(c, 22); B(HF + 1.2, 0, 19.6, 2.6, 3, 2.4, c); band(22, 22.6, '#e6c35c', 0.32); for (const sg of [-1, 1]) { B(-1, sg * 2.4, 26.4, 1.2, 1.4, 3, c); Y(-1, sg * 2.4, 29.4, 1.2, 1.4, 2.4, c); } } return true;
      case 'pumpkin': if (!back) { B(0, 0, 16.8, HS + 1, HS + 1, HS + 0.4, '#ff7518'); for (const f of [-2.4, 0, 2.4]) OS(HF + 0.52, f - 0.2, f + 0.2, 17, 25.6, '#e0650f'); OF(HF + 0.52, -3, -1.2, 20.6, 22.4, '#ffe04a'); OF(HF + 0.52, 0.4, 2.2, 20.6, 22.4, '#ffe04a'); OF(HF + 0.52, -2.4, 1.6, 18, 18.8, '#ffe04a'); B(0, 0, 25.6, 1.2, 1.2, 2, '#3a6a2a'); } return true;
      case 'pixel': if (!back) { B(0, 0, 17, HS, HS, HS, L.primary); OF(HF + 0.02, -3, -1.2, 20.6, 22.4, L.aura || '#0ff'); OF(HF + 0.02, 0.4, 2.2, 20.6, 22.4, L.aura || '#0ff'); } return true;
    }
    if (A.VHEAD && A.VHEAD[k]) { A.vdraw(ctx, L, A.VHEAD[k], back ? 'back' : 'front'); return true; } // the Other-Verse heads (art_verse.js)
    return false;
  }
  function headBlock(ctx, L) {
    const sk = L.skin;
    // head: a chunky block with a face on its front
    const hz = 17, HS = 8.4, hf = HS / 2 + 0.02;
    if (!['pumpkin', 'pixel', 'helmetDive'].includes(L.head) && !(A.VNOCUBE && A.VNOCUBE.has(L.head))) { // a few Other-Verse heads take the cube's place
      box(ctx, 0, 0, hz - 0.5, 4.2, 4.2, 1.2, D(sk, -0.15)); // neck
      box(ctx, 0, 0, hz, HS, HS, HS, sk);
      if (L.head !== 'greathelm' && L.head !== 'skull' && L.head !== 'visor' && !(A.VNOEYES && A.VNOEYES.has(L.head))) { // and some paint their own eyes
        const ec = L.glowEyes ? (L.aura || '#ffe680') : '#1a1a1a';
        if (L.glowEyes) { ctx.save(); ctx.shadowColor = ec; ctx.shadowBlur = 5; }
        onFront(ctx, hf, -3.3, -1.7, hz + 3.6, hz + 5.6, '#fff'); onFront(ctx, hf, 0.2, 1.8, hz + 3.6, hz + 5.6, '#fff');
        onFront(ctx, hf, -3.3, -2.3, hz + 3.6, hz + 5.2, ec); onFront(ctx, hf, 0.2, 1.2, hz + 3.6, hz + 5.2, ec);
        if (L.glowEyes) ctx.restore();
        onFront(ctx, hf, -3.9, -2.9, hz + 2, hz + 2.8, 'rgba(255,120,110,0.35)'); onFront(ctx, hf, 1.6, 2.6, hz + 2, hz + 2.8, 'rgba(255,120,110,0.35)');
      }
    }
    if (L.deco.has('mane') && L.head !== 'lionmane') { box(ctx, -1, 0, hz - 1, HS + 1, HS + 2, HS + 2, '#a0601a'); box(ctx, 0.6, 0, hz, HS - 1, HS, HS, sk); onFront(ctx, HS / 2 + 0.62, -3, -1.6, hz + 3.6, hz + 5.2, '#1a1a1a'); onFront(ctx, HS / 2 + 0.62, 0.3, 1.7, hz + 3.6, hz + 5.2, '#1a1a1a'); }
    if (L.beard && L.head !== 'beard') box(ctx, hf - 0.6, 0, hz - 3.5, 1.6, HS - 1.5, 5.5, '#a0602a');
  }
  // a faction's head on its own, as a badge portrait: (x, y) is the middle of the head
  A.drawHead = function (ctx, x, y, s, fid, skinIdx, scale) {
    const L = A.resolve('warrior', fid, SL.getSkin(fid, skinIdx || 0));
    POSE.t = 0; POSE.walkAmp = 0; POSE.arm = 0; POSE.bob = 0;
    A.pop(ctx, x, y + 22 * s, s, scale || 1, { OX: 26, OY: 48, W: 52, H: 50 }, (b, ox, oy) => { b.save(); b.translate(ox, oy); const so = A.solid(0); headgear3d(b, L.head, L, 'back'); headBlock(b, L); const hg3 = headgear3d(b, L.head, L, 'front'); A.solidRestore(so); if (!hg3) headgear(b, L.head, L, 0, -21); b.restore(); }, { thick: 1, rim: 0.6 });
  };
  // the body's clothes: drawn as the torso block plus panels painted on its faces
  function torso(ctx, L, tb, th, mounted) {
    const p = L.primary, s = L.secondary, sk = L.skin, m = L.metal, F = 2.52, SD = 4.52, top = tb + th;
    const OFp = (l0, l1, z0, z1, c) => onFront(ctx, F, l0, l1, z0, z1, c), OSp = (f0, f1, z0, z1, c) => onSide(ctx, SD, f0, f1, z0, z1, c);
    const rows = (c, step) => { for (let z = tb + 1; z < top - 0.4; z += step) { OFp(-4.5, 4.5, z, z + 0.35, c); OSp(-2.5, 2.5, z, z + 0.35, c); } };
    switch (L.torso) {
      case 'tunic': box(ctx, 0, 0, tb, 5, 9, th, p); OFp(-4.5, 4.5, top - 1, top, D(p, -0.2)); break;
      case 'bare': box(ctx, 0, 0, tb, 5, 9, th, sk); OFp(-0.6, 0.6, tb + 2, top - 1, D(sk, -0.12)); onFront(ctx, F, -4.5, 4.5, tb + 5.4, tb + 6, D(sk, -0.1));
        if (L.fam === 'celt' || L.fam === 'north') { OFp(-4, -2, tb + 4, tb + 8, '#2a4ab0'); OSp(-1, 1.6, tb + 5, tb + 8, '#2a4ab0'); }
        box(ctx, 0, -1.4, tb + 1, 5.2, 1.4, th - 1, D(p, -0.15), { noTop: true }); break; // a strap across the chest
      case 'jerkin': case 'leather': { const lc = L.torso === 'jerkin' ? '#7a5230' : '#8a6038'; box(ctx, 0, 0, tb, 5, 9, th, lc); OFp(-0.8, 0.8, tb + 3, top, p); for (let z = tb + 4; z < top - 0.5; z += 1.6) OFp(-1.2, 1.2, z, z + 0.3, '#3a2a1a'); OSp(-2.5, 2.5, top - 1.4, top, p); break; }
      case 'vest': box(ctx, 0, 0, tb, 5, 9, th, sk); OFp(-4.5, -1.6, tb, top, p); OFp(1.6, 4.5, tb, top, p); OSp(-2.5, 2.5, tb, top, p); OFp(-4.5, -1.6, top - 0.7, top, s); OFp(1.6, 4.5, top - 0.7, top, s); break;
      case 'quilted': { const qc = L.fam === 'jungle' ? '#f0e8d0' : '#e2d4b0'; box(ctx, 0, 0, tb, 5.2, 9.2, th, qc); rows(D(qc, -0.14), 1.4); for (const l of [-2.4, 0, 2.4]) OFp(l - 0.15, l + 0.15, tb, top, D(qc, -0.1)); OFp(-4.6, 4.6, tb, tb + 0.8, p); OFp(-4.6, 4.6, top - 0.8, top, p); break; }
      case 'plate': { box(ctx, 0, 0, tb, 5, 9, th, p); box(ctx, 0.25, 0, tb + 2.6, 5.4, 9.4, th - 2.6, m); OFp(-0.4, 0.4, tb + 3, top - 0.4, D(m, -0.22)); OFp(-4.6, 4.6, tb + 2.6, tb + 3.2, D(m, -0.25)); OFp(-1.6, 1.6, tb, tb + 2.6, s); break; }
      case 'cuirass': { box(ctx, 0, 0, tb, 5, 9, th, '#f0ece0'); box(ctx, 0.25, 0, tb + 2.4, 5.4, 9.4, th - 2.4, m); OFp(-3, -1.4, tb + 5.6, tb + 6.6, D(m, -0.2)); OFp(1.4, 3, tb + 5.6, tb + 6.6, D(m, -0.2)); OFp(-0.3, 0.3, tb + 3, tb + 5, D(m, -0.2)); for (let l = -4; l < 4.5; l += 1.6) OFp(l, l + 1.2, tb, tb + 2.4, p); break; }
      case 'mail': { const mc = '#8a929c'; box(ctx, 0, 0, tb, 5.1, 9.1, th, mc); for (let z = tb + 0.6; z < top; z += 0.9) for (let l = -4.2 + (Math.round(z * 2) % 2) * 0.5; l < 4.3; l += 1) OFp(l, l + 0.35, z, z + 0.3, '#6a727c'); OFp(-2, 2, tb, top - 0.6, p); OFp(-0.6, 0.6, tb + 4, tb + 7, s); OSp(-2.6, 2.6, top - 0.9, top, '#6a727c'); break; }
      case 'lamellar': { const lc = p; box(ctx, 0, 0, tb, 5.2, 9.2, th, lc); rows(D(lc, -0.35), 1.3); OFp(-4.6, 4.6, top - 1, top, '#f2c230'); for (const l of [-2.6, 0, 2.6]) OFp(l - 0.1, l + 0.1, tb, top - 1, D(lc, 0.15)); break; }
      case 'jack': { const jc = '#3a3036'; box(ctx, 0, 0, tb, 5.1, 9.1, th, jc); for (let z = tb + 1; z < top - 0.5; z += 1.5) for (let l = -3.6; l < 4; l += 1.8) OFp(l, l + 0.5, z, z + 0.5, '#c9a43a'); OFp(-4.5, 4.5, top - 0.8, top, p); OSp(-2.5, 2.5, top - 0.8, top, p); break; }
      case 'tabard': { box(ctx, 0, 0, tb, 5, 9, th, '#8a929c'); OFp(-4.5, 0, tb, top - 1, p); OFp(0, 4.5, tb, top - 1, s); OSp(-2.5, 2.5, tb, top - 1, p); OFp(-1.2, 1.2, tb + 4, tb + 6.4, '#f2c230'); break; }
      case 'dark': { box(ctx, 0, 0, tb, 5, 9, th, '#2a2a32'); for (let i = 0; i < 6; i++) OFp(-4 + i * 1.4, -2.6 + i * 1.4, top - 1.4 - i * 1.3, top - 0.6 - i * 1.3, D(s, -0.15)); break; }
      case 'apron': { box(ctx, 0, 0, tb, 5, 9, th, U.mix(p, '#e8dcc0', 0.4)); box(ctx, 0.3, 0, mounted ? tb : 3.6, 5, 7, (mounted ? th : top - 3.6) - 1, '#6a4a2a', { noTop: true }); OFp(-3.6, -2.8, top - 1.4, top, '#6a4a2a'); OFp(2.8, 3.6, top - 1.4, top, '#6a4a2a'); OFp(-1.4, 1.4, tb + 3, tb + 5, '#5a3a1a'); break; }
      case 'linen': { box(ctx, 0, 0, tb, 5, 9, th, '#f0ece0'); OFp(-4.5, 4.5, tb + 1.6, tb + 2.4, p); OFp(-4.5, 4.5, top - 2, top - 1.2, p); OSp(-2.5, 2.5, tb + 1.6, tb + 2.4, p); for (let l = -4; l < 4.5; l += 1.6) OFp(l, l + 1.2, tb - 2.4, tb, p); break; }
      case 'robecoat': case 'coat': { box(ctx, 0, 0, mounted ? tb : 2.4, 5.4, 9.4, (mounted ? th : top - 2.4), p); OFp(-0.5, 0.5, mounted ? tb : 2.4, top, s); for (let z = tb + 1.2; z < top - 0.6; z += 2) OFp(-1.6, -1, z, z + 0.6, '#f2c230'); OFp(-4.6, 4.6, top - 1.2, top, s); OSp(-2.7, 2.7, top - 1.2, top, s); break; }
      case 'sash': box(ctx, 0, 0, tb, 5, 9, th, sk); for (let i = 0; i < 7; i++) OFp(-4.4 + i * 1.3, -2.4 + i * 1.3, top - 1.8 - i * 1.4, top - 0.2 - i * 1.4, p); OSp(-2.5, 2.5, tb, tb + 4, p); break;
      case 'parka': { const pc = '#b08a5a'; box(ctx, 0, 0, tb, 5.6, 9.6, th, pc); OFp(-4.8, 4.8, tb, tb + 1, '#f4f0e8'); OFp(-0.4, 0.4, tb, top, D(pc, -0.2)); for (let l = -3; l <= 3; l += 3) OFp(l - 0.5, l + 0.5, tb + 3, tb + 4, p); break; }
      case 'gi': { box(ctx, 0, 0, tb, 5, 9, th, '#f4f0e8'); for (let i = 0; i < 4; i++) OFp(-2.4 + i * 0.6, -1.8 + i * 0.6, top - 1 - i * 1.2, top - i * 1.2, sk); OSp(-2.5, 2.5, top - 0.8, top, D(p, -0.1)); break; }
      case 'poncho': { box(ctx, 0, 0, tb, 5, 9, th, p); box(ctx, 0, 0, top - 4.6, 6.4, 11, 4.6, p); for (const [z, c] of [[top - 4.4, s], [top - 3.2, '#f2c230'], [top - 2, s]]) { OFp(-5.5, 5.5, z, z + 0.6, c); onSide(ctx, 5.52, -3.2, 3.2, z, z + 0.6, c); } break; }
      case 'silk': case 'doublet': { box(ctx, 0, 0, tb, 5, 9, th, p); for (let i = 0; i < 6; i++) OFp(-4.4 + i * 1.5, -3.6 + i * 1.5, tb + 0.6 + i * 1.5, top - 0.6, D(p, 0.12)); OFp(-4.5, 4.5, top - 1, top, '#f2c230'); if (L.torso === 'doublet') { box(ctx, 0, -5, top - 3, 3, 1.8, 3, s); box(ctx, 0, 5, top - 3, 3, 1.8, 3, s); } break; }
      case 'scale': { box(ctx, 0, 0, tb, 5.1, 9.1, th, p); for (let z = tb + 0.5; z < top; z += 1.1) for (let l = -4.2 + (Math.round(z) % 2) * 0.6; l < 4.3; l += 1.2) OFp(l, l + 0.7, z, z + 0.5, D(p, 0.15)); break; }
      case 'furs': { box(ctx, 0, 0, tb, 5, 9, th, D(p, -0.1)); box(ctx, 0, 0, top - 3.4, 6, 10.4, 3.4, '#6a4a2a'); OFp(-5.2, 5.2, top - 3.6, top - 3, '#f0ece0'); break; }
      case 'feathers': { box(ctx, 0, 0, tb, 5, 9, th, p); for (let z = tb + 1; z < top; z += 1.8) for (let l = -4; l < 4.5; l += 1.6) OFp(l, l + 1.1, z, z + 1.4, (l + z) % 3 < 1.5 ? s : D(p, 0.15)); break; }
      case 'leaves': { box(ctx, 0, 0, tb, 5, 9, th, '#3a7a2a'); for (let z = tb + 0.6; z < top; z += 1.6) for (let l = -4.2 + (Math.round(z) % 2) * 0.8; l < 4.3; l += 1.7) OFp(l, l + 1.2, z, z + 1.1, (l * 3 + z) % 2 < 1 ? '#5aa040' : '#4a8a30'); break; }
      case 'bones': { box(ctx, 0, 0, tb, 5, 9, th, '#2a2a30'); for (let z = tb + 1.2; z < top - 1; z += 1.6) OFp(-3.8, 3.8, z, z + 0.7, '#ece6d2'); OFp(-0.5, 0.5, tb, top, '#ece6d2'); break; }
      case 'wraps': { box(ctx, 0, 0, tb, 5, 9, th, '#e8dcc0'); for (let z = tb; z < top; z += 1.2) { OFp(-4.5, 4.5, z, z + 0.25, '#b8a888'); OSp(-2.5, 2.5, z + 0.4, z + 0.65, '#b8a888'); } break; }
      case 'reeds': { box(ctx, 0, 0, tb, 5, 9, th, '#8a9a4a'); for (let l = -4.2; l < 4.3; l += 0.9) OFp(l, l + 0.4, tb, top, l % 1.8 < 0.9 ? '#b0b860' : '#6a7a3a'); break; }
      case 'gems': { box(ctx, 0, 0, tb, 5, 9, th, p); box(ctx, 0.25, 0, tb + 2, 5.4, 9.4, th - 2, '#b890e8'); for (const [l, z] of [[-2.4, tb + 6], [2.4, tb + 6], [0, tb + 3.6]]) OFp(l - 1, l + 1, z - 1, z + 1, '#f0d0ff'); break; }
      case 'coral': box(ctx, 0, 0, tb, 5, 9, th, '#f08a6a'); for (let z = tb + 1; z < top; z += 2) OFp(-4, 4, z, z + 0.7, '#ffc0a0'); break;
      case 'void': { box(ctx, 0, 0, mounted ? tb : 1, 5.4, 9.4, mounted ? th : top - 1, '#1a1030'); ctx.save(); ctx.shadowColor = '#b08aff'; ctx.shadowBlur = 5; for (const [l, z] of [[-2.6, 10], [1.4, 13.6], [3.2, 8.4], [-1, 5.6]]) OFp(l - 0.4, l + 0.4, z - 0.4, z + 0.4, '#d0b0ff'); ctx.restore(); break; }
      default: if (!(A.VTORSO && A.VTORSO[L.torso] && A.vtorso(ctx, L, tb, th, mounted))) box(ctx, 0, 0, tb, 5, 9, th, p);
    }
  }
  // what a unit carries on its back
  function backItem(ctx, L, mounted) {
    const leather = '#6a4a2a', z = mounted ? 10 : 9.5;
    switch (L.back) {
      case 'quiver': case 'bolts': box(ctx, -3.4, -1.8, z, 1.8, 2.4, L.back === 'bolts' ? 5 : 7.4, leather); for (const l of [-2.4, -1.8, -1.2]) box(ctx, -3.4, l, z + (L.back === 'bolts' ? 5 : 7.4), 0.5, 0.5, 1.6, l === -1.8 ? '#e8483a' : '#f4f0e0'); break;
      case 'javelins': for (const l of [-2.6, -1.6, -0.6]) { box(ctx, -3.3, l, z - 2, 0.5, 0.5, 15, '#8a5a2a'); box(ctx, -3.3, l, z + 13, 0.7, 0.7, 1.6, '#d0d8e0'); } break;
      case 'satchel': box(ctx, -3, 3.4, z - 2, 2, 3, 3.6, leather); box(ctx, -3.2, 3.4, z + 1.6, 2.2, 3.2, 0.6, D(leather, 0.1)); box(ctx, -3, -2, z - 1, 1.8, 2.4, 3, '#2a2a2a'); break;
      case 'pack': box(ctx, -3.8, 0, z - 0.6, 2.6, 6, 6.4, leather); box(ctx, -3.8, 0, z + 5.8, 2.4, 6.6, 1.8, '#c8b080'); break;
      case 'cloak': box(ctx, -3.3, 0, mounted ? 4 : 1.4, 1, 9.6, mounted ? 13 : 15.2, D(L.primary === L.secondary ? L.primary : L.secondary, -0.35)); break;
      case 'tank': box(ctx, -3.8, -1.6, z - 1, 2.6, 2.6, 7.4, '#5a5a62'); box(ctx, -3.8, 1.6, z - 1, 2.6, 2.6, 7.4, '#6a6a72'); box(ctx, -3.8, 0, z + 6.4, 1, 1, 1.4, '#c03a2a'); break;
      case 'net': box(ctx, -3.6, 0, z, 2, 6, 5, '#c8b890'); for (let l = -2.6; l < 3; l += 1.3) onSide(ctx, 3.02, -4.6, -2.6, z, z + 5, '#9a8a60'); break;
      case 'sash': box(ctx, -3.2, -3, z + 2, 0.8, 1.6, 6, L.secondary); box(ctx, -3.8, -3.4, z - 1, 0.8, 1.4, 4, D(L.secondary, -0.1)); break;
      case 'quiver2': break;
    }
  }
  // hair under a band, a cap or an open helmet
  function hair(ctx, L) {
    const hc = L.hair || '#4a3020', HF = 4.2, HS = 8.4;
    box(ctx, -HF - 0.3, 0, 18.4, 0.9, HS + 0.4, 6.6, D(hc, -0.06));
    box(ctx, -0.4, 0, 25.2, HS + 0.3, HS + 0.3, 0.9, hc);
    onSide(ctx, HF + 0.22, -HF - 0.3, -1.4, 20.4, 25.2, hc);
    onFront(ctx, HF + 0.03, -HF, -1.6, 24.2, 25.2, hc);
  }
  function humanoid(ctx, L, mounted) {
    const p = L.primary, s = L.secondary, sk = L.skin;
    const so = A.solid(EXT); // boxes shade themselves; the 2D extras keep the solid look
    const st = Math.sin(POSE.walkPh) * POSE.walkAmp;
    // things behind the body, built from blocks
    A.solid(0);
    if (L.wings) {
      const bat = L.batWings, wc = L.legendary ? (L.aura || '#fff') : bat ? D(p, -0.35) : '#f4f4f4', fl = Math.sin(POSE.t * 3) * 0.8;
      const wing = sg => { for (let i = 0; i < 5; i++) { const z0 = 12.5 + i * 1.9 + fl * i * 0.3 + (bat && i % 2 ? 1.6 : 0); box(ctx, -3.6 - i * 0.2, sg * (4.6 + i * 2.1), z0, 1.1, 2.6, 21.5 + i * 2.2 - z0 + fl * i * 0.3 - (i === 4 ? 1.5 : 0), i % 2 ? D(wc, -0.07) : wc); }
        box(ctx, -4.2, sg * 6.8, 22.6 + fl * 0.6, 1.3, 9, 1.2, D(wc, bat ? -0.2 : -0.12)); };
      wing(-1); wing(1);
    }
    if (L.cape) box(ctx, -3.3, 0, mounted ? 4 : 1, 1, 9.5, mounted ? 13 : 16, D(L.legendary ? L.secondary : p, -0.3));
    else if (L.hero && L.back !== 'cloak' && !L.wings && !L.noCape) { const cc = U.mix(L.secondary, '#a01a2a', 0.45); box(ctx, -3.4, 0, mounted ? 4 : 0.6, 1, 10, mounted ? 13 : 16.4, cc); box(ctx, -3.45, 0, mounted ? 4 : 0.6, 1.05, 10.1, 0.8, '#f2c230'); }
    if (L.tail) { const tc = L.head === 'ratears' ? '#c09090' : D(p, -0.2), sw = Math.sin(POSE.t * 2.4) * 0.8; box(ctx, -3.2, 0, 7.4, 2, 1.8, 1.8, tc); box(ctx, -5, sw * 0.5, 6.6, 2, 1.6, 1.6, tc); box(ctx, -6.7, sw, 6.2, 1.8, 1.4, 1.4, D(tc, -0.05)); box(ctx, -8.1, sw * 1.4, 6.6, 1.4, 1.2, 1.6, D(tc, -0.1)); }
    if (L.banner || L.deco.has('banner')) { // a tall banner pole carried on the back
      const wv = Math.sin(POSE.t * 3) * 0.6, big = !!L.banner;
      box(ctx, -3.2, -3, 7, 0.9, 0.9, big ? 28 : 26, '#5a3a1a');
      box(ctx, -3.2, -7.4 - wv * 0.3, big ? 27 : 27, 0.5, 8, big ? 8 : 6, big ? L.primary : L.secondary);
      if (big) { onFront(ctx, -2.94, -11.2, -3.6, 29.6, 31, L.secondary); box(ctx, -3.2, -3, 35, 1.6, 1.6, 1.6, '#e6c35c'); }
    }
    if (L.plumes) for (const [l, h, c] of [[-2.4, 11, '#1fbf8f'], [0, 14, '#e83f6f'], [2.4, 11, '#1fbf8f']]) box(ctx, -3.4, l, 15, 0.9, 1.6, h, c);
    if (L.back) backItem(ctx, L, mounted);
    if (L.partsB) A.vdraw(ctx, L, L.partsB, 'all'); // Other-Verse add-ons behind the body (jetpacks, capes, wings)
    if ((L.fam === 'north' || L.fam === 'celt' || L.fam === 'fey') && L.torso !== null && !['hood', 'hood2', 'masked', 'closed', 'corinth', 'greathelm', 'darkhelm', 'skull', 'nemes', 'veil'].includes(L.head)) box(ctx, -4.6, 0, 13.2, 0.9, 5.6, 8.6, D(L.hair, -0.08)); // long hair down the back
    A.solid(EXT);
    A.solid(0);
    ctx.save(); ctx.translate(0, POSE.bob);
    // legs and chunky boots
    const zt = L.robe ? 0 : 7; // where the torso starts
    if (!mounted && !L.robe) {
      const lg = L.legs, legC = L.legC ? A.vcol(L, L.legC) : lg === 'greaves' ? L.metal : lg === 'bare' ? sk : L.torso === 'gi' ? '#f0ece0' : L.torso === 'dark' ? '#26262e' : D(s, -0.45);
      const boot = L.bootC ? A.vcol(L, L.bootC) : lg === 'greaves' ? D(L.metal, -0.25) : lg === 'fur' ? '#7a5a3a' : L.fam === 'jungle' || lg === 'bare' ? '#8a5a2a' : '#2e2018', bh = L.bootH != null ? L.bootH : lg === 'fur' ? 3.4 : L.fam === 'jungle' ? 1 : 2.2;
      box(ctx, -st * 1.6, -2.1, 0, 3, 3, 7, D(legC, -0.06)); box(ctx, -st * 1.6 + 0.3, -2.1, 0, 3.6, 3.4, bh, D(boot, -0.05));
      box(ctx, st * 1.6, 2.1, 0, 3, 3, 7, legC); box(ctx, st * 1.6 + 0.3, 2.1, 0, 3.6, 3.4, bh, boot);
      if (lg === 'fur') { box(ctx, st * 1.6 + 0.3, 2.1, bh, 3.9, 3.7, 0.8, '#f0ece0'); }
      if (lg === 'greaves') onFront(ctx, st * 1.6 + 1.52, 1.4, 2.8, 3, 6.4, D(L.metal, 0.15));
      if (lg === 'kilt' || L.fam === 'classic' && !lg) box(ctx, 0, 0, 4.6, 5.4, 9.4, 3, lg === 'kilt' ? D(p, -0.1) : D(s, -0.2), { noTop: true });
    }
    // the far arm swings behind the body
    const armC = L.armC ? A.vcol(L, L.armC) : L.arms === 'bare' ? sk : L.arms === 'steel' ? L.metal : L.arms === 'dark' ? '#26262e' : L.arms === 'lacquer' ? D(p, -0.3) : L.torso === 'jerkin' || L.torso === 'leather' ? U.mix(p, '#7a5230', 0.35) : p;
    box(ctx, st * 0.8, -5.6, 9.5, 2.4, 2.2, 7, D(armC, -0.25));
    // torso
    const tb = mounted ? 7 : zt, th = 17 - tb;
    if (L.robe) { box(ctx, 0, 0, mounted ? 6 : 0, 6.5, 10.5, mounted ? 4 : 9, D(p, -0.08), { noTop: true }); box(ctx, 0, 0, mounted ? 10 : 9, 5.5, 9, mounted ? 7 : 8, p); }
    else if (L.torso) torso(ctx, L, tb, th, mounted);
    else box(ctx, 0, 0, tb, 5, 9, th, p);
    // chest emblem, trims and markings, painted on the faces
    const F = 2.52;
    if (!L.armor && !L.robe && (!L.torso || L.torso === 'tunic')) { onFront(ctx, F, -1, 1, 12.6, 15.4, s); onFront(ctx, F, -0.4, 1, 13, 14.2, D(s, 0.25)); }
    if (L.pelt) for (const [l, z] of [[-3, 14], [2, 11.5], [-0.5, 10], [3, 15.5]]) onFront(ctx, F, l - 0.6, l + 0.6, z - 0.6, z + 0.6, '#3a2a1a');
    if (L.paint) { onFront(ctx, F, -4.5, 4.5, 14.5, 15.6, '#2a4ab0'); onSide(ctx, 4.52, -2.5, 2.5, 14.5, 15.6, '#2a4ab0'); }
    if (L.armor && !L.torso) { const ac = U.mix(p, '#c8d0d8', 0.6); box(ctx, 0.2, 0, 11.5, 5.4, 9.4, 5.6, ac); onFront(ctx, 2.92, -0.5, 0.5, 12, 16.5, D(ac, -0.18)); }
    // belt with a buckle
    if (!L.noBelt && !['robecoat', 'coat', 'apron', 'void', 'wraps'].includes(L.torso)) { box(ctx, 0, 0, 9.2, 5.3, 9.3, 1.5, L.torso === 'gi' ? '#1a1a1a' : L.gold ? '#f2c230' : L.torso === 'dark' ? D(s, -0.2) : L.torso === 'plate' || L.torso === 'mail' ? '#5a3a20' : s, { noTop: true }); onFront(ctx, 2.67, -0.8, 0.8, 9.1, 10.9, '#e6c35c'); }
    if (L.gold || L.hero && !L.noSash) box(ctx, 0, 0, 16.2, 5.4, 9.4, 1, '#f2c230');
    if (L.hero && !L.robe && !L.noSash) { onFront(ctx, F + 0.02, -4.6, -3.2, 9.2, 16.2, '#f2c230'); onFront(ctx, F + 0.03, -3.4, -2.4, 9.2, 16.2, D(L.secondary, -0.1)); } // a sash of office
    if (L.runes) { ctx.save(); ctx.shadowColor = L.aura || '#8af'; ctx.shadowBlur = 5; onFront(ctx, F, -0.5, 0.5, 11.5, 15.5, L.aura || '#8af'); ctx.restore(); }
    if (L.deco.has('gears')) { onFront(ctx, F, 1.5, 3.5, 12, 14, '#c9a227'); onFront(ctx, F, 2.2, 2.8, 12.7, 13.3, D(p, -0.2)); }
    if (L.deco.has('spikes') && L.head !== 'spikes') { box(ctx, 0, -4.6, 17, 1.4, 1.4, 3, '#3a3a3a'); box(ctx, 0, 4.6, 17, 1.4, 1.4, 3, '#3a3a3a'); }
    if (L.lava) { ctx.save(); ctx.shadowColor = '#ff6a00'; ctx.shadowBlur = 4; onFront(ctx, F, -2, -1.2, 10.5, 15, '#ff7a1a'); onFront(ctx, F, 1, 1.8, 12, 16, '#ff7a1a'); ctx.restore(); }
    if (L.drum) { box(ctx, 1.5, 4.5, 8, 4.5, 3, 4, '#a0602a'); onSide(ctx, 6.02, -0.5, 3.5, 11.4, 12, '#f0e0c0'); }
    if (L.parts) A.vdraw(ctx, L, L.parts, 'all'); // Other-Verse add-ons on the body (chest plates, emblems, belts)
    const hx = 0, hy = -21; // where hats sit (the old round head's centre)
    if (L.ghost) ctx.globalAlpha *= 0.85;
    headgear3d(ctx, L.head, L, 'back');
    headBlock(ctx, L);
    if (L.torso !== undefined && L.torso !== null && HAIR_SHOWS.has(L.head)) hair(ctx, L);
    const hg3 = headgear3d(ctx, L.head, L, 'front');
    A.solid(so[0]);
    if (!hg3) headgear(ctx, L.head, L, hx, hy);
    A.solid(0);
    if (L.helm2) headgear3d(ctx, L.helm2, L, 'front');
    if (L.horn) { box(ctx, -0.6, 5.4, 9.2, 3.4, 1.4, 1.6, '#e0d0a0'); box(ctx, 1.6, 5.4, 9, 1.2, 2.2, 2.4, '#c8b888'); box(ctx, -2.6, 5.4, 9.8, 1, 1, 1, '#8a6a3a'); }
    if (L.rocket) { box(ctx, 0.4, -4.4, 17.4, 9.5, 2.4, 2.4, '#d03a2a'); onFront(ctx, 5.17, -5.4, -3.4, 17.6, 19.6, '#2a1a1a'); box(ctx, -3.4, -4.4, 17.2, 1.4, 2.8, 2.8, '#8a929c'); }
    if (L.pet === 'hawk' || L.pet === 'raven') { const pc = L.pet === 'raven' ? '#1a1a1a' : '#8a5a3a'; box(ctx, -0.2, 6.6, 17, 2.8, 1.8, 2.2, pc); box(ctx, -1.8, 6.6, 17.6, 1.4, 1.2, 1, D(pc, -0.1)); box(ctx, 1.2, 6.6, 19.2, 1.8, 1.6, 1.6, pc); box(ctx, 2.4, 6.6, 19.5, 0.8, 0.6, 0.6, '#f2c230'); onSide(ctx, 7.42, 1.3, 1.8, 20.2, 20.7, '#fff'); }
    A.solid(so[0]);
    // the near arm, with the shield on it
    A.solid(0);
    box(ctx, -st * 0.8, 5.6, 9.5, 2.4, 2.2, 7, D(armC, -0.12)); box(ctx, -st * 0.8 + 0.2, 5.6, 8.4, 2.2, 2.2, 1.8, L.handC ? A.vcol(L, L.handC) : L.arms === 'steel' ? D(L.metal, -0.2) : sk);
    if (L.torso === 'plate' || L.torso === 'cuirass' || L.torso === 'lamellar' || L.torso === 'gems' || L.torso === 'scale') box(ctx, 0, 5.4, 14.6, 4, 3, 2.6, L.torso === 'lamellar' ? D(p, -0.3) : L.torso === 'gems' ? '#c8a0ff' : L.torso === 'scale' ? D(p, 0.1) : L.metal); // pauldron
    if (L.torso === 'furs' || L.torso === 'parka') box(ctx, 0, 0, 15.4, 6.4, 11, 2.2, '#7a5a3a');
    if (L.partsN) A.vdraw(ctx, L, L.partsN, 'all'); // near-side add-ons (pauldrons, shields on the arm)
    A.solid(so[0]);
    if (L.shield) { const sc = L.secondary; A.solid(0); box(ctx, 0.6 - st * 0.8, 7.5, 6, 6.4, 1, 8.6, sc); onSide(ctx, 8.02, -2.2 - st * 0.8, 3.4 - st * 0.8, 6.5, 14.1, D(sc, -0.12)); onSide(ctx, 8.03, -1.6 - st * 0.8, 2.8 - st * 0.8, 7.1, 13.5, sc); box(ctx, 0.6 - st * 0.8, 8.3, 9.4, 1.8, 0.6, 1.8, L.gold ? '#f2c230' : p); A.solid(so[0]); }
    // weapon arm: the far hand holds the weapon out to the side; it sways, swings and draws
    ctx.save(); ctx.translate(4.5, -16); ctx.rotate(POSE.arm + st * 0.3 + Math.sin(POSE.t * 1.9) * 0.05); ctx.translate(-4.5, 16);
    A.solid(0); box(ctx, 0.6, -6.4, 8.6, 2.2, 2.2, 1.8, L.handC ? A.vcol(L, L.handC) : sk); A.solid(so[0]);
    weapon(ctx, L.weapon, L, 6, -10);
    ctx.restore();
    ctx.restore();
    A.solidRestore(so);
  }

  // ---------------- special bodies ----------------
  // all built from boxes in the same corner view, facing toward the lower right
  const Q = (fn) => { const so = A.solid(0); try { fn(); } finally { A.solidRestore(so); } };
  function glowF(ctx, col, fn) { ctx.save(); ctx.shadowColor = col; ctx.shadowBlur = 6; fn(); ctx.restore(); }
  function golem(ctx, L) {
    const c = L.tint || '#8a8a8a', eye = L.aura || (L.lava ? '#ff8a1a' : '#bff');
    Q(() => {
      box(ctx, 0, -3, 0, 4, 4, 9, D(c, -0.1)); box(ctx, 0, 3, 0, 4, 4, 9, c);
      box(ctx, 0, -8.5, 10, 4, 4, 12, D(c, -0.12));
      box(ctx, 0, 0, 9, 8, 12, 14, c);
      if (L.lava) { glowF(ctx, '#ff6a00', () => { onSide(ctx, 6.02, -2, -1, 12, 20, '#ff7a1a'); onFront(ctx, 4.02, -3, -2, 11, 18, '#ff7a1a'); }); }
      if (L.runes) glowF(ctx, '#8af', () => { onSide(ctx, 6.02, -0.6, 0.6, 13, 19, '#8af'); onSide(ctx, 6.02, -2, 2, 15.4, 16.4, '#8af'); });
      box(ctx, 1, 0, 23, 6, 6, 5.5, D(c, 0.08));
      glowF(ctx, eye, () => { onFront(ctx, 4.02, -2.2, -0.8, 25, 26.4, eye); onFront(ctx, 4.02, 0.8, 2.2, 25, 26.4, eye); });
      box(ctx, 0.5, 8.5, 10, 4, 4, 12, c);
      if (L.gem || L.head === 'crystal') { pyr(ctx, -1, -3, 23, 2, 2, 5, '#c8a0ff'); pyr(ctx, 0, 4, 22, 2, 2, 4, '#c8a0ff'); }
    });
    if (L.weapon === 'orb') weapon(ctx, 'orb', L, 10, -14);
  }
  function spirit(ctx, L, t) {
    const c = L.tint || L.primary, bob = Math.sin(t * 3) * 1.2;
    if (L.kind === 'bats') {
      ctx.save(); ctx.scale(1.3, 1.3);
      Q(() => { for (const [f, l, z] of [[-4, 4, 12], [3, -3, 17], [0, 1, 8], [5, 4, 11], [-3, -4, 20]]) { const zz = z + Math.sin(t * 6 + f) * 1.6, fl = Math.sin(t * 14 + f * 2) * 0.9;
        box(ctx, f, l - 2.2, zz + fl, 2, 2.4, 0.6, '#3a2a3a'); box(ctx, f, l, zz - 0.4, 2.2, 1.8, 1.8, '#2a1a2a'); box(ctx, f + 0.2, l - 0.5, zz + 1.4, 0.6, 0.5, 0.8, '#2a1a2a'); box(ctx, f + 0.2, l + 0.5, zz + 1.4, 0.6, 0.5, 0.8, '#2a1a2a');
        onFront(ctx, f + 1.12, -0.7 + l, -0.2 + l, zz + 0.4, zz + 0.9, '#ff3a5a'); onFront(ctx, f + 1.12, 0.2 + l, 0.7 + l, zz + 0.4, zz + 0.9, '#ff3a5a'); box(ctx, f, l + 2.2, zz + fl, 2, 2.4, 0.6, '#3a2a3a'); } });
      ctx.restore(); return;
    }
    const sz = L.big ? 1.4 : 1;
    ctx.save(); ctx.globalAlpha *= 0.86; ctx.scale(sz, sz);
    Q(() => {
      const z0 = 3 + bob, lt = D(c, 0.12);
      for (const [f, l, h] of [[-2, -2.4, 3.4], [1.4, 2, 2.6], [2.2, -1.6, 2], [-2.4, 2.2, 2.4]]) box(ctx, f, l, z0 - h + 2, 1.6, 1.6, h, D(c, -0.1));
      box(ctx, 0, 0, z0 + 1, 6.4, 7.4, 4, D(c, -0.06)); box(ctx, 0.2, 0, z0 + 5, 7, 8.2, 5, c); box(ctx, 0.4, 0, z0 + 10, 7.6, 8.4, 7.2, lt); box(ctx, 0, 0, z0 + 17.2, 5.4, 6, 1.4, D(lt, 0.06));
      box(ctx, 0.6, 5.2, z0 + 7, 2.4, 2, 5, c); box(ctx, 1.6, 6, z0 + 6.4, 2, 1.8, 1.6, lt);
      glowF(ctx, L.aura || '#fff', () => { onFront(ctx, 4.22, -2.8, -1, z0 + 13, z0 + 15, L.aura || '#fff'); onFront(ctx, 4.22, 1, 2.8, z0 + 13, z0 + 15, L.aura || '#fff'); onFront(ctx, 4.22, -1, 1, z0 + 10.6, z0 + 11.6, 'rgba(0,0,0,0.5)'); });
      if (L.weapon === 'club' || L.weapon === 'orb') glowF(ctx, L.aura || L.secondary, () => box(ctx, 3, -5.6, z0 + 8, 2.6, 2.6, 2.6, L.aura || L.secondary));
    });
    ctx.restore();
  }
  // ---- sea monsters ----
  function ripple(ctx, r, t) { ctx.save(); ctx.globalAlpha *= 0.55; ctx.strokeStyle = '#e8fbff'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.ellipse(0, 0, r * (1 + Math.sin(t * 2) * 0.05), r * 0.38, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
  function whale(ctx, L, t) {
    const c = L.tint || '#3a5a7a', belly = '#d8dce0', bob = Math.sin(t * 1.2) * 0.8;
    ripple(ctx, 18, t);
    Q(() => {
      const fl = Math.sin(t * 1.6) * 1.5; // the fluke beats
      box(ctx, -15, 0, 3 + fl, 3, 9, 1.2, D(c, -0.15)); box(ctx, -12, 0, 1 + bob, 5, 4, 4, D(c, -0.08));
      for (let i = 0; i < 4; i++) { const f = -8 + i * 4.6, w = 7 + i * 0.9, h = 6 + i * 0.8; box(ctx, f, 0, bob, 4.8, w, h, i % 2 ? c : D(c, 0.05)); onSide(ctx, w / 2 + 0.02, f - 2.3, f + 2.3, bob, bob + 2.2, belly); }
      box(ctx, 10, 0, bob, 6, 9, 8.5, D(c, 0.04)); onSide(ctx, 4.52, 7, 13, bob, bob + 2.4, belly); onFront(ctx, 13.02, -4.4, 4.4, bob + 1.6, bob + 2.2, '#1a2a3a');
      onSide(ctx, 4.53, 10.5, 11.6, bob + 5, bob + 6.1, '#111'); box(ctx, 2, 5.5, bob + 1.4, 4, 2.4, 0.8, D(c, -0.1));
    });
    // the spout
    const ph = (t * 0.6) % 1; if (ph < 0.5) { ctx.save(); ctx.globalAlpha *= 1 - ph * 2; for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.arc(PX(9, 0) + k * 1.6 * ph * 4, PY(9, 0, 13 + ph * 12) + Math.abs(k) * 1.5, 1.2, 0, Math.PI * 2); ctx.fillStyle = '#e8fbff'; ctx.fill(); } ctx.restore(); }
  }
  function crab(ctx, L, t) {
    const c = L.tint || '#d0502a', sn = Math.max(0, Math.sin(t * 3)) * 1.4;
    ripple(ctx, 12, t);
    Q(() => {
      for (const sg of [-1, 1]) for (let i = 0; i < 3; i++) { const f = -3 + i * 2.6; box(ctx, f, sg * 5.5, 0, 0.9, 3.4, 0.9, D(c, -0.25)); box(ctx, f, sg * 7, 0, 0.8, 0.8, 2.4, D(c, -0.3)); }
      box(ctx, 0, 0, 2, 10, 10, 4, c); box(ctx, 0, 0, 6, 7.6, 7.6, 1.4, D(c, 0.08));
      for (const sg of [-1, 1]) { box(ctx, 5.5, sg * 3.6, 3, 3, 1.6, 1.6, D(c, -0.1)); box(ctx, 8, sg * 4.2, 3.4, 3.6, 3, 3, c); box(ctx, 10.4, sg * 4.6, 3.2 + sn * (sg > 0 ? 1 : 0.6), 2.4, 1.2, 1.2, D(c, 0.1)); box(ctx, 10.4, sg * 3.6, 4.8, 2.4, 1.2, 1.2, D(c, 0.1)); }
      for (const sg of [-1, 1]) { box(ctx, 4.4, sg * 1.6, 7, 0.6, 0.6, 2.4, D(c, -0.2)); box(ctx, 4.4, sg * 1.6, 9.4, 1.2, 1.2, 1.2, '#111'); }
    });
  }
  function jelly(ctx, L, t) {
    const c = L.tint || '#d08aff', z = 6 + Math.sin(t * 1.4) * 1.4, x = PX(0, 0), y = PY(0, 0, z);
    ripple(ctx, 9, t);
    ctx.save(); ctx.strokeStyle = U.rgba(c, 0.75); ctx.lineWidth = 0.9;
    for (let k = -3; k <= 3; k++) { ctx.beginPath(); ctx.moveTo(x + k * 1.6, y); for (let j = 1; j <= 5; j++) ctx.lineTo(x + k * 1.6 + Math.sin(t * 3 + j + k) * 1.2, y + j * 1.8); ctx.stroke(); }
    ctx.shadowColor = c; ctx.shadowBlur = 8; ctx.globalAlpha *= 0.85;
    ctx.beginPath(); ctx.ellipse(x, y, 8, 7, 0, Math.PI, Math.PI * 2); ctx.ellipse(x, y, 8, 2.4, 0, 0, Math.PI); ctx.closePath();
    const gr = ctx.createLinearGradient(x - 8, y - 7, x + 8, y); gr.addColorStop(0, U.shade(c, 0.3)); gr.addColorStop(1, U.shade(c, -0.2)); ctx.fillStyle = gr; ctx.fill();
    ctx.shadowBlur = 0; ctx.globalAlpha = 0.9; ctx.beginPath(); ctx.ellipse(x - 2.4, y - 4.2, 2, 1.2, -0.4, 0, Math.PI * 2); ctx.fillStyle = '#ffffff'; ctx.fill();
    ctx.beginPath(); ctx.arc(x + 1.6, y - 2.6, 0.9, 0, Math.PI * 2); ctx.arc(x + 4.4, y - 2.6, 0.9, 0, Math.PI * 2); ctx.fillStyle = '#2a1040'; ctx.fill();
    ctx.restore();
  }
  function ghostship(ctx, L, t) {
    const c = L.tint || '#9ad0c0', hull = '#3a4a48', roll = Math.sin(t * 1.3) * 0.6;
    ripple(ctx, 17, t);
    ctx.save(); ctx.globalAlpha *= 0.88;
    Q(() => {
      box(ctx, 0, 0, 0, 20, 8, 4, hull); pyr(ctx, 11.5, 0, 0, 3.5, 8, 4, D(hull, 0.05)); box(ctx, -8.5, 0, 4, 4, 8, 3.2, D(hull, 0.06));
      onSide(ctx, 4.02, -9, 9, 2.2, 2.9, D(c, -0.2)); for (let i = -7; i <= 7; i += 3.5) onSide(ctx, 4.03, i, i + 1, 1, 2, '#0a1414');
      for (const [f, h] of [[-2, 16], [5, 13]]) {
        box(ctx, f, 0, 4, 0.9, 0.9, h, '#2a2a28');
        const sw = Math.sin(t * 2 + f) * 0.8 + roll;
        ctx.save(); ctx.globalAlpha *= 0.75; quadP(ctx, [PX(f + 0.5, -4.4), PY(f + 0.5, -4.4, 4 + h - 1), PX(f + 0.5, 4.4), PY(f + 0.5, 4.4, 4 + h - 1), PX(f + 1.4 + sw, 3.8), PY(f + 1.4 + sw, 3.8, 7), PX(f + 0.8 + sw, -1), PY(f + 0.8 + sw, -1, 8.6), PX(f + 1.4 + sw, -3.8), PY(f + 1.4 + sw, -3.8, 7)], c); ctx.restore();
      }
    });
    ctx.save(); ctx.shadowColor = '#7affc0'; ctx.shadowBlur = 8; ctx.beginPath(); ctx.arc(PX(-10, 0), PY(-10, 0, 9 + Math.sin(t * 3)), 1.3, 0, Math.PI * 2); ctx.fillStyle = '#b0ffd8'; ctx.fill(); ctx.restore();
    ctx.restore();
  }
  function quadP(ctx, a, col) { ctx.beginPath(); ctx.moveTo(a[0], a[1]); for (let i = 2; i < a.length; i += 2) ctx.lineTo(a[i], a[i + 1]); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); }
  function serpent(ctx, L, t) {
    const c = L.tint || L.primary, dk = D(c, -0.2);
    const fw = sg => { const fl = Math.sin(t * 4) * 0.8; for (let i = 0; i < 4; i++) box(ctx, 2 - i * 0.4, sg * (2.6 + i * 2.2), 7 + i * 1.8 + fl * i * 0.3, 3.4 - i * 0.4, 2.2, 4.6 - i * 0.5, i % 2 ? (sg > 0 ? '#e83f6f' : '#c8305a') : (sg > 0 ? '#1fbf8f' : '#18a078')); };
    if (L.wings) Q(() => fw(-1));
    Q(() => {
      for (let i = 0; i < 7; i++) { const f = -9 + i * 3, l = Math.sin(i * 1.1 + t * 2) * 2.2, z = Math.max(0, i - 3) * 2.6 + Math.sin(i * 0.9 + t * 2) * 0.6; box(ctx, f, l, z, 3.6, 3.6, 3.6, i % 2 ? c : dk); if (i % 2) pyr(ctx, f, l, z + 3.6, 1.6, 1.6, 1.8, D(c, 0.25)); }
      const hz = 11 + Math.sin(t * 2) * 0.8;
      box(ctx, 12, 0, hz, 6, 4.4, 3.6, c); box(ctx, 15.2, 0, hz, 1.6, 3.6, 1.4, '#e02a2a');
      onSide(ctx, 2.22, 12, 13.6, hz + 2, hz + 3.2, L.glowEyes ? (L.aura || '#ff0') : '#ffe04a');
    });
    if (L.wings) Q(() => fw(1));
  }
  function dragon(ctx, L, t) {
    const c = L.tint || L.primary, flap = Math.sin(t * 4) * 1.2;
    const wing = (sg, col) => Q(() => { for (let i = 0; i < 5; i++) { const z0 = 9.5 + i * 2 + flap * i * 0.4 + (i % 2 ? 1.4 : 0); box(ctx, 0.5 - i * 0.7, sg * (3.6 + i * 2.4), z0, 4.4 - i * 0.5, 2.8, 17 + i * 2 - z0 + flap * i * 0.4 - (i === 4 ? 2 : 0), i % 2 ? D(col, -0.08) : col); }
      box(ctx, 0, sg * 7.6, 18.6 + flap * 1.2, 1.6, 10, 1.3, D(col, -0.3)); });
    if (!L.long) wing(-1, D(c, -0.12));
    const r = A.drawBeast(ctx, 'drake', c, L);
    if (!L.long) wing(1, D(c, 0.06));
    else Q(() => { for (const sg of [-1, 1]) { box(ctx, 9.6, sg * 1.6, 9.6, 3, 0.6, 0.6, '#f5c242'); box(ctx, 11.4, sg * 2.2, 9, 0.6, 0.6, 1.4, '#f5c242'); } });
    if (L.long) Q(() => { for (let i = 0; i < 4; i++) box(ctx, -6 + i * 3, 0, 10.4, 1.2, 1.2, 1.4, '#f5c242'); });
    return r;
  }
  function treant(ctx, L, t) {
    const c = L.tint || '#6a4a2a', leaf = L.secondary && L.head === 'leafy' ? L.secondary : '#4a9a30';
    const sz = L.small ? 0.7 : 1, sway = Math.sin(t * 1.4) * 0.5;
    ctx.save(); ctx.scale(sz, sz);
    Q(() => {
      box(ctx, 0, -3, 0, 3.6, 3.6, 8, D(c, -0.15)); box(ctx, 0, 3, 0, 3.6, 3.6, 8, c);
      box(ctx, -0.5, -7, 14, 2.6, 2.6, 9, D(c, -0.1));
      box(ctx, 0, 0, 7, 7, 10, 18, c);
      onSide(ctx, 5.02, -1.5, 1.5, 15, 16, D(c, -0.45));
      glowF(ctx, L.aura || '#ffe04a', () => { onFront(ctx, 3.52, -2.8, -1.2, 19, 20.6, L.aura || '#ffe04a'); onFront(ctx, 3.52, 1, 2.6, 19, 20.6, L.aura || '#ffe04a'); });
      box(ctx, 0.5, 7, 14, 2.6, 2.6, 9, c);
      box(ctx, sway, 0, 24, 13, 13, 7, leaf); box(ctx, sway - 2, -3, 31, 7, 7, 4, D(leaf, 0.08)); box(ctx, sway + 2, 3, 30, 6, 6, 4, D(leaf, -0.06));
      if (L.flowers) for (const [f, l] of [[-3, 6], [3, 2], [0, -4]]) onSide(ctx, 6.52, f - 0.8, f + 0.8, 27 + l * 0.2, 28.4 + l * 0.2, '#ff8ac8');
      if (L.cauldron) { box(ctx, 6, 0, 0, 5, 5, 4, '#2a2a2a'); glowF(ctx, '#7aff7a', () => box(ctx, 6, 0, 4, 4, 4, 0.6, '#7aff7a')); }
    });
    if (L.weapon === 'thorn') weapon(ctx, 'thorn', L, 8, -14);
    ctx.restore();
  }
  function construct(ctx, L, t) {
    const c = L.tint || L.primary, dk = D(c, -0.3), k = L.kind;
    if (k === 'lion') { A.drawBeast(ctx, 'lion', c, L); return; }
    Q(() => {
      if (k === 'tank') {
        box(ctx, 0, -4.6, 0, 18, 3, 3.6, '#2a2a2a'); box(ctx, 0, 0, 2, 17, 7, 4, c); box(ctx, 0, 4.6, 0, 18, 3, 3.6, '#333');
        for (let i = -7; i <= 7; i += 3.5) onSide(ctx, 6.12, i - 0.9, i + 0.9, 0.8, 2.6, '#555');
        box(ctx, -1, 0, 6, 8, 7, 4, dk); box(ctx, 7, 0, 7.4, 9, 1.8, 1.8, '#3a3a3a');
        return;
      }
      if (k === 'gyro') {
        box(ctx, 0, 0, 10, 8, 7, 7, c); onFront(ctx, 4.02, -2.6, 2.6, 13, 16, '#9ad8f0'); box(ctx, 0, 0, 17, 1, 1, 4, '#555');
        box(ctx, 0, 0, 7, 10, 1, 1, '#555'); box(ctx, -3, 0, 6, 1, 7, 1, '#555');
        const sp = t * 20; line(ctx, [PX(0, 0) - 12 * Math.cos(sp), PY(0, 0, 21), PX(0, 0) + 12 * Math.cos(sp), PY(0, 0, 21)], '#ccc', 1.4);
        return;
      }
      if (k === 'strider') {
        for (const [f, l] of [[-3, -3], [3, -3]]) box(ctx, f, l, 0, 1.4, 1.4, 13, '#6a4a2a');
        box(ctx, 0, 0, 13, 12, 8, 3, c);
        for (const [f, l] of [[-3, 3], [3, 3]]) box(ctx, f, l, 0, 1.4, 1.4, 13, '#7a5a3a');
        box(ctx, 0, 0, 16, 1, 1, 14, '#6a4a2a'); for (let i = 0; i < 4; i++) box(ctx, 1.6 + i * 1.6, 0, 18.5 + i * 0.4, 1.6, 0.4, 10.5 - i * 2.4, i % 2 ? '#e8d8b8' : '#f0e0c0');
        return;
      }
      // walker / generic mech
      box(ctx, 0, -3.5, 0, 4, 4, 12, '#4a4a4a'); box(ctx, 1, -3.5, 0, 6, 5, 1.6, '#2a2a2a');
      box(ctx, 0, -9, 14, 4, 4, 10, dk);
      box(ctx, 0, 0, 12, 9, 13, 18, c);
      glowF(ctx, L.aura || '#ff3a1a', () => onFront(ctx, 4.52, -4.5, 4.5, 25, 27, L.aura || '#ff3a1a'));
      onSide(ctx, 6.52, -2, 0, 17, 19, '#c9a227'); onSide(ctx, 6.52, 1.5, 3, 20, 21.5, '#c9a227');
      box(ctx, 0, 3.5, 0, 4, 4, 12, '#5a5a5a'); box(ctx, 1, 3.5, 0, 6, 5, 1.6, '#333');
      box(ctx, 0.5, 9, 14, 4, 4, 10, c); box(ctx, 6, 9, 18, 9, 2.4, 2.4, '#3a3a3a');
    });
    if ((t * 2 | 0) % 2) { ctx.save(); ctx.globalAlpha = 0.5; C(ctx, -2, -40, 3, '#aaa'); ctx.restore(); }
  }
  function machine(ctx, L, t) {
    const wood = '#8a5a2a', c = L.primary, w = L.weapon;
    const wheel = (f, l) => { const x = PX(f, l), y = PY(f, l, 1.8); A.ell(ctx, x, y, 2.6, 3, '#3a2a14'); A.ell(ctx, x - 0.4, y, 2.1, 2.6, '#5a3a1a'); A.ell(ctx, x - 0.4, y, 0.7, 0.8, '#8a6a3a'); };
    Q(() => {
      if (w === 'ram') { wheel(-4, -4.4); wheel(4, -4.4); box(ctx, 0, 0, 2, 16, 8, 5, wood); gable(ctx, 0, 0, 7, 14, 7, 5, c, wood); box(ctx, 9.5, 0, 3.5, 5, 2.6, 2.6, '#555'); wheel(-4, 4.4); wheel(4, 4.4); return; }
      wheel(-4, -4); wheel(4, -4);
      box(ctx, 0, 0, 2, 14, 7, 2.6, c);
      if (w === 'cannon') { box(ctx, 0, 0, 4.6, 6, 4, 2.4, '#5a3a1a'); box(ctx, 4, 0, 6, 12, 3, 3, '#3a3a3a'); box(ctx, 10.4, 0, 5.6, 1.4, 3.8, 3.8, '#2a2a2a'); }
      else if (w === 'mortar') { box(ctx, 0, 0, 4.6, 6, 6, 3, '#4a4a4a'); box(ctx, 0, 0, 7.6, 4.4, 4.4, 5, '#3a3a3a'); onFront(ctx, 2.22, -1.6, 1.6, 11.2, 12.6, '#111'); ctx.save(); ctx.globalAlpha = 0.5; C(ctx, PX(0, 0) + 2, PY(0, 0, 16) - (t * 6 % 6), 2.5, '#ccc'); ctx.restore(); }
      else if (w === 'ballista') {
        box(ctx, 0, 0, 4.6, 8, 3, 3, wood);
        const bx = PX(3, 0), by = PY(3, 0, 8);
        ctx.beginPath(); ctx.moveTo(bx - 5, by - 6); ctx.quadraticCurveTo(bx + 2, by, bx + 6, by + 5); ctx.strokeStyle = '#6a4a2a'; ctx.lineWidth = 1.8; ctx.stroke();
        line(ctx, [bx - 5, by - 6, PX(-3, 0), PY(-3, 0, 8), bx + 6, by + 5], '#eee', 0.5);
        box(ctx, 3, 0, 7.6, 14, 0.9, 0.9, '#d0d8e0'); pyr(ctx, 10.6, 0, 7.6, 1.6, 1.6, 1.2, '#d0d8e0');
      } else if (w === 'trebuchet') {
        box(ctx, 0, -3, 4.6, 1.6, 1.6, 14, wood); box(ctx, 0, 3, 4.6, 1.6, 1.6, 14, wood); box(ctx, 0, 0, 18, 2, 8, 1.4, wood);
        line(ctx, [PX(-8, 0), PY(-8, 0, 10), PX(8, 0), PY(8, 0, 26)], wood, 1.6); box(ctx, -8, 0, 6, 3.6, 3.6, 3.6, '#555');
      } else {
        box(ctx, 0, -2.6, 4.6, 1.8, 1.8, 7, wood); box(ctx, 0, 2.6, 4.6, 1.8, 1.8, 7, wood); box(ctx, 0, 0, 11, 2, 6.4, 1.4, wood);
        line(ctx, [PX(-6, 0), PY(-6, 0, 5), PX(5, 0), PY(5, 0, 17)], wood, 1.8);
        box(ctx, 5.6, 0, 16, 3, 3, 1.8, '#6a4a2a'); C(ctx, PX(5.6, 0), PY(5.6, 0, 18.4), 1.6, L.lava ? '#ff6a1a' : '#888', 6);
      }
      wheel(-4, 4); wheel(4, 4);
    });
  }
  function giantBird(ctx, L, t) {
    const c = L.tint || L.primary, flap = Math.sin(t * 4) * 1.6;
    if (L.kind === 'moth') {
      const mw = (sg, col) => Q(() => { for (let i = 0; i < 4; i++) { const z = 10 + i * 2.6 + flap * i * 0.4; box(ctx, 1.2 - i * 0.3, sg * (3.6 + i * 2.2), z, 6.4 - i * 0.6, 2.4, 3.6 - i * 0.3, i % 2 ? D(col, -0.07) : col); } box(ctx, -3.4, sg * 4.4, 7.4 + flap * 0.3, 3.6, 4, 2.6, D(col, -0.12)); });
      mw(-1, D(c, -0.1)); Q(() => { box(ctx, 0, 0, 8, 9, 3.4, 3.6, '#6a4a8a'); box(ctx, 5.4, 0, 9, 3, 3, 3, '#5a3a7a'); box(ctx, 5.4, -0.9, 12, 0.6, 0.6, 3, '#3a2a4a'); box(ctx, 5.4, 0.9, 12, 0.6, 0.6, 3, '#3a2a4a'); onFront(ctx, 6.92, -1.2, -0.3, 10.2, 11.1, '#ffe04a'); onFront(ctx, 6.92, 0.3, 1.2, 10.2, 11.1, '#ffe04a'); }); mw(1, c);
      return;
    }
    const wing = (sg, col) => Q(() => { for (let i = 0; i < 5; i++) { const z = 14 + i * 2.7 + flap * i * 0.45; box(ctx, -1 - i * 0.6, sg * (4.2 + i * 2.1), z, 7 - i * 0.9, 2.6, 2.2, i % 2 ? D(col, -0.06) : col); if (i) box(ctx, -4.4 - i * 0.6, sg * (4.2 + i * 2.1), z - 1.6, 1.6, 2.2, 1.8, D(col, -0.22)); } });
    wing(-1, D(c, -0.15));
    Q(() => {
      box(ctx, 0, -1.5, 0, 1, 1, 9, '#c8a040'); box(ctx, 0, 1.5, 0, 1, 1, 9, '#c8a040');
      box(ctx, -1, 0, 9, 12, 7, 7, c); box(ctx, -8, 0, 12, 4, 6, 1.6, D(c, -0.15));
      box(ctx, 6.5, 0, 14, 5, 5, 5, D(c, 0.1)); box(ctx, 10, 0, 15.4, 3, 1.8, 1.6, '#f2c230');
      onSide(ctx, 2.52, 6.8, 7.8, 17, 18.2, '#111');
    });
    wing(1, c);
  }
  function boat(ctx, kind, L, t) {
    const p = L.primary, s = L.secondary, bob = Math.sin(t * 2.4) * 0.8;
    ctx.translate(0, bob);
    const HULL = { ironclad: '#3a3a44', galleon: '#2e241c', longship: '#7a5228', birdship: '#9a6a3a', junk: '#8a4a2a' };
    const hull = HULL[kind] || '#8a5a2a', len = kind === 'skiff' ? 16 : kind === 'longship' || kind === 'galleon' ? 24 : 22;
    Q(() => {
      // the hull: a long block with a pointed bow, a darker waterline and a coloured stripe
      box(ctx, -1.5, 0, -1, len - 3, 9, 5, hull);
      const f1 = len / 2 - 3, bz = 4;
      quad(ctx, [PX(f1, -4.5), PY(f1, -4.5, -1), PX(f1 + 5, 0), PY(f1 + 5, 0, -1), PX(f1 + 5, 0), PY(f1 + 5, 0, bz), PX(f1, -4.5), PY(f1, -4.5, bz)], shd(hull, -0.3));
      quad(ctx, [PX(f1, 4.5), PY(f1, 4.5, -1), PX(f1 + 5, 0), PY(f1 + 5, 0, -1), PX(f1 + 5, 0), PY(f1 + 5, 0, bz), PX(f1, 4.5), PY(f1, 4.5, bz)], shd(hull, -0.05));
      quad(ctx, [PX(f1, -4.5), PY(f1, -4.5, bz), PX(f1 + 5, 0), PY(f1 + 5, 0, bz), PX(f1, 4.5), PY(f1, 4.5, bz)], shd(hull, 0.24));
      onSide(ctx, 4.52, -len / 2 + 1.5, f1, 2, 3, p);
      box(ctx, -1.5, 0, 4, len - 5, 7, 0.6, D(hull, 0.2));
      if (kind === 'ironclad') { box(ctx, -1, 0, 4.6, 9, 6, 4, D(p, -0.2)); box(ctx, 5, 0, 6.4, 8, 1.8, 1.8, '#222'); box(ctx, -3, 0, 8.6, 2, 2, 5, '#333'); }
      else if (kind === 'mortar') { box(ctx, 0, 0, 4.6, 5, 5, 3, '#3a3a3a'); box(ctx, 0, 0, 7.6, 3.6, 3.6, 3, '#222'); }
      if (kind === 'galleon') { box(ctx, -len / 2 + 3, 0, 4.6, 6, 8, 4, D(hull, 0.12)); for (const f of [-4, 0, 4]) onSide(ctx, 4.53, f - 0.8, f + 0.8, 2.4, 3.6, '#111'); }
      else if (kind === 'longship') { for (const f of [-7, -3.5, 0, 3.5, 7]) { box(ctx, f, 4.3, 4.2, 2.6, 0.5, 2.6, (f / 3.5) % 2 ? p : s); } box(ctx, len / 2 - 1, 0, 4, 1.4, 1.4, 6, hull); box(ctx, len / 2 + 0.4, 0, 10, 2.4, 1.6, 2, D(hull, 0.15)); box(ctx, -len / 2 + 1, 0, 4, 1.4, 1.4, 5, hull); }
      else if (kind === 'birdship') { box(ctx, len / 2 - 1.5, 0, 4, 1.6, 1.6, 7, hull); box(ctx, len / 2 - 0.4, 0, 11, 2.6, 1.8, 2, '#c8a050'); box(ctx, -len / 2 + 1.5, 0, 4, 1.6, 1.6, 7, hull); box(ctx, -len / 2 + 0.4, 0, 11, 2.6, 1.8, 2, '#c8a050'); for (const f of [-6, -2, 2, 6]) box(ctx, f, 5.4, 2, 0.6, 3.4, 0.6, '#5a3a1a'); }
      else if (kind === 'junk') { box(ctx, -len / 2 + 3, 0, 4.6, 6, 8, 3.4, D(hull, 0.1)); }
      box(ctx, -len / 2 + 2, 0, 4.6, 3, 3, 3, D(hull, 0.1)); box(ctx, -len / 2 + 2, 0, 7.6, 2.4, 2.4, 2.4, L.skin);
    });
    if (kind === 'longship') { // one great striped square sail
      const mx = PX(0, 0), my = PY(0, 0, 5); line(ctx, [mx, my, mx, my - 22], '#5a3a1a', 1.3);
      for (let i = 0; i < 4; i++) P(ctx, [mx - 9 + i * 4.5, my - 21, mx - 4.5 + i * 4.5, my - 21, mx - 4.5 + i * 4.5 + Math.sin(t * 2) * 0.5, my - 7, mx - 9 + i * 4.5 + Math.sin(t * 2) * 0.5, my - 7], i % 2 ? '#f0e8d8' : '#b02a1a');
    }
    if (kind === 'galleon') { // two masts of black sail and a skull flag
      for (const [f, hgt] of [[3, 24], [-5, 19]]) { const mx = PX(f, 0), my = PY(f, 0, 5); line(ctx, [mx, my, mx, my - hgt], '#3a2a1a', 1.2); P(ctx, [mx - 7, my - hgt + 2, mx + 7, my - hgt + 2, mx + 8, my - 6, mx - 8, my - 6], '#1a1a1e'); P(ctx, [mx - 5, my - hgt * 0.5, mx + 5, my - hgt * 0.5, mx + 6, my - 5, mx - 6, my - 5], '#24242a'); }
      const fx = PX(3, 0), fy = PY(3, 0, 5) - 24; P(ctx, [fx, fy, fx + 6, fy + 1.5, fx, fy + 4], '#111'); C(ctx, fx + 2.4, fy + 2, 0.9, '#eee', 3);
    }
    if (kind === 'birdship') { const mx = PX(0, 0), my = PY(0, 0, 5); line(ctx, [mx, my, mx, my - 18], '#5a3a1a', 1.1); P(ctx, [mx - 8, my - 17, mx + 8, my - 17, mx + 7, my - 6, mx - 7, my - 6], '#e8d8b0'); line(ctx, [mx - 8, my - 13, mx + 8, my - 13], '#8a3a1a', 0.8); }
    if (kind === 'junk') { for (const [f, hgt] of [[2, 20], [-6, 15]]) { const mx = PX(f, 0), my = PY(f, 0, 5); line(ctx, [mx, my, mx, my - hgt], '#4a2a1a', 1.1); P(ctx, [mx, my - hgt, mx + 9, my - hgt + 3, mx + 8, my - 5, mx, my - 5], '#c8402a'); for (let k = 1; k < 4; k++) line(ctx, [mx, my - 5 - (hgt - 5) * k / 4, mx + 8.5, my - 4.5 - (hgt - 7) * k / 4], '#5a1a10', 0.7); } }
    if (kind === 'skiff' || kind === 'corsair' || !kind) {
      const mx = PX(0, 0), my = PY(0, 0, 5);
      line(ctx, [mx, my, mx, my - 20], '#5a3a1a', 1.2);
      P(ctx, [mx + 1, my - 20, mx + 1, my - 4, mx + 12, my - 6], s); P(ctx, [mx - 1, my - 18, mx - 1, my - 4, mx - 10, my - 6], p);
      if (kind === 'corsair') { const x2 = PX(-6, 0), y2 = PY(-6, 0, 5); line(ctx, [x2, y2, x2, y2 - 13], '#5a3a1a', 1); P(ctx, [x2, y2 - 13, x2, y2 - 3, x2 + 7, y2 - 5], D(p, 0.1)); }
    }
    if (kind === 'ironclad' && (t * 2 | 0) % 2) { ctx.save(); ctx.globalAlpha = 0.4; C(ctx, PX(-3, 0), PY(-3, 0, 16), 2.5, '#bbb'); ctx.restore(); }
  }
  // ---------------- main entry ----------------
  const NOPOSE = {};
  const FILTER = typeof CanvasRenderingContext2D !== 'undefined' && 'filter' in CanvasRenderingContext2D.prototype;
  // what a unit shoots, for projectile animations
  const PERSONAL = new Set(['arrow', 'dart', 'bullet', 'stone', 'javelin', 'magic', 'zap', 'thorn']), SIEGE = new Set(['rock', 'ball', 'shell', 'bombshell']);
  A.projectileFor = function (type, fid, skin, boat) {
    const ul = skin && skin.unitLook && skin.unitLook[type]; if (ul && ul.proj && !boat) return ul.proj; // a redressed unit shoots its own way
    const d0 = SL.UNITS[type]; if (d0 && d0.proj && !boat && !ul) return d0.proj;
    const k = baseProjectile(type, fid, skin, boat);
    if (!skin || boat) return k;
    if (skin.proj && PERSONAL.has(k)) return skin.proj;
    if (skin.siege && SIEGE.has(k)) return skin.siege;
    return k;
  };
  function baseProjectile(type, fid, skin, boat) {
    if (boat) { const vb = SL.boatFor && SL.boatFor(fid, boat); if (vb && vb.proj) return vb.proj; return boat === 'mortar' ? 'shell' : boat === 'skiff' ? 'arrow' : 'ball'; } // an Other-Verse craft shoots its own way
    const L = A.resolve(type, fid, skin);
    if (L.body === 'machine' && L.weapon === 'ballista') return 'arrow';
    if (L.body === 'machine') return L.kind === 'cannon' || L.weapon === 'cannon' ? 'ball' : L.kind === 'mortar' || L.weapon === 'mortar' ? 'shell' : 'rock';
    if (L.body === 'dragon') return 'fire';
    if (L.body === 'spirit' || L.body === 'golem' || L.body === 'serpent') return 'magic';
    const w = L.weapon;
    if (w === 'catapult') return L.kind === 'tank' ? 'shell' : 'rock'; // siege beasts and engines lob rocks
    if (L.body === 'construct') return 'zap'; // clockwork walkers crackle
    if (w === 'flamer') return 'fire';
    if (w === 'boulder' || w === 'pole') return w === 'boulder' ? 'rock' : 'stone';
    if (w === 'net' || w === 'lasso') return 'web';
    if (w === 'mirror' || w === 'hammer' || w === 'saber') return 'zap'; // sunlight, thunder, the Force
    if (w === 'censer' || w === 'cauldron' || w === 'sword') return 'magic';
    if (w === 'bow' || w === 'crossbow') return 'arrow';
    if (w === 'blowgun') return 'dart';
    if (w === 'musket' || w === 'rifle') return 'bullet';
    if (w === 'blaster' || w === 'bolter') return 'laser';
    if (w === 'gauntlet' || w === 'wand') return 'zap';
    if (w === 'spit') return 'magic';
    if (w === 'sling') return 'stone';
    if (w === 'spear' || w === 'javelin' || w === 'harpoon' || w === 'trident') return 'javelin';
    if (w === 'bomb') return 'bombshell';
    if (w === 'web') return 'web';
    if (w === 'staff' || w === 'orb' || w === 'lantern' || w === 'bolt' || w === 'thorn') return w === 'bolt' ? 'zap' : w === 'thorn' ? 'thorn' : 'magic';
    return 'arrow';
  };
  A.drawUnit = function (ctx, gx, gy, s, o) {
    // o: {type, faction, skin, boat, t, flip, alpha, owner}
    const L = o.L || A.resolve(o.type, o.faction, o.skin);
    const t = o.t || 0, ps = o.pose || NOPOSE;
    const sold = A.solid(EXT, !!o.flip);
    try { drawUnitBody(ctx, gx, gy, s, o, L, t, ps); } finally { A.solidRestore(sold); }
  };
  function drawUnitBody(ctx, gx, gy, s, o, L, t, ps) {
    ctx.save();
    ctx.translate(gx, gy);
    // shadow stays on the ground and shrinks while hopping
    if (!o.boat && !o.noShadow) { const sh = 1 - Math.min(0.5, (ps.hop || 0) / 16), al = o.alpha == null ? 1 : o.alpha, sz = s * sh * (L.super ? 1.35 : 1) * (L.big || L.body === 'giant' || L.body === 'dragon' ? 1.25 : 1); A.ell(ctx, 0.8, 0.4, 12 * sz, 4.2 * sz, 'rgba(0,0,0,' + (0.09 * al).toFixed(3) + ')'); A.ell(ctx, 0.4, 0.2, 8.5 * sz, 2.9 * sz, 'rgba(0,0,0,' + (0.2 * al).toFixed(3) + ')'); }
    if (L.toy && !o.boat && L.body === 'humanoid' && !L.mount) { const b = s * (L.small ? 0.8 : 1); A.ell(ctx, 0, 0.9 * b, 7.4 * b, 2.8 * b, D(L.primary, -0.22)); A.ell(ctx, 0, 0, 7.4 * b, 2.8 * b, D(L.primary, -0.05)); }
    if (ps.spawn != null && ps.spawn < 1) { const k = ps.spawn, e = k < 0.6 ? (k / 0.6) * 1.18 : 1.18 - (k - 0.6) / 0.4 * 0.18; ctx.scale(e, e); }
    ctx.translate(ps.dx || 0, -(ps.hop || 0) + (ps.dy || 0));
    if (ps.rot) ctx.rotate(ps.rot);
    { // breathing squash & stretch (+ explicit squash from impacts/landings)
      const br = (L.body === 'machine' || o.boat ? 0.006 : 0.022) * Math.sin(t * 2.3) + (ps.squash || 0);
      ctx.scale(1 - br * 0.6, 1 + br);
    }
    if (ps.lean) ctx.rotate(ps.lean * (o.flip ? -1 : 1));
    if (ps.flash && FILTER) ctx.filter = 'brightness(' + (1 + ps.flash * 2.2).toFixed(2) + ') saturate(' + (1 - ps.flash * 0.6).toFixed(2) + ')';
    POSE.t = t; POSE.walkPh = ps.walkPh || 0; POSE.walkAmp = ps.walkAmp || 0; POSE.arm = (ps.arm || 0) + (ps.walkAmp ? 0 : 0);
    POSE.bob = Math.sin(t * 2.3) * 0.35 + (ps.walkAmp ? Math.abs(Math.sin(ps.walkPh)) * -0.8 : 0);
    POSE.gaitPh = ps.walkPh != null ? ps.walkPh * 1.0 : 0; POSE.gaitAmp = ps.walkAmp || 0;
    let sc = s * (L.super ? 1.35 : 1) * (L.small ? 0.8 : 1) * (L.big && L.body === 'humanoid' ? 1.2 : 1);
    if (L.body === 'giant') sc *= 1.25;
    ctx.scale(sc, sc);
    if (o.flip) ctx.scale(-1, 1);
    if (o.alpha != null) ctx.globalAlpha = o.alpha;
    if (L.ghost) ctx.globalAlpha *= 0.82;
    // aura for legendary
    if (L.legendary && L.aura) {
      ctx.save(); const pulse = 0.35 + Math.sin(t * 3) * 0.15; ctx.globalAlpha *= pulse;
      const gr = ctx.createRadialGradient(0, -14, 2, 0, -14, 22); gr.addColorStop(0, L.aura); gr.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = gr; ctx.fillRect(-24, -40, 48, 44); ctx.restore();
    }
    if (o.boat) { if (!o.noShadow) A.ell(ctx, 0, 0, 15, 3, 'rgba(0,0,0,0.22)'); ctx.rotate(Math.sin(t * 1.6) * 0.05); const vb = SL.boatFor && SL.boatFor(o.faction, o.boat); if (!(vb && vb.look && A.vship && A.vship(ctx, L, vb.look, t))) boat(ctx, o.boat, L, t); ctx.restore(); return; }
    const b = L.body;
    if (b === 'golem') golem(ctx, L);
    else if (b === 'spirit') spirit(ctx, L, t);
    else if (b === 'serpent') serpent(ctx, L, t);
    else if (b === 'whale') whale(ctx, L, t);
    else if (b === 'crab') crab(ctx, L, t);
    else if (b === 'jelly') jelly(ctx, L, t);
    else if (b === 'ghostship') ghostship(ctx, L, t);
    else if (b === 'dragon') dragon(ctx, L, t);
    else if (b === 'treant') { treant(ctx, L, t); }
    else if (b === 'construct') construct(ctx, L, t);
    else if (b === 'machine') machine(ctx, L, t);
    else if (b === 'bird') giantBird(ctx, L, t);
    else if (b === 'vmodel') { if (A.vmodel) A.vmodel(ctx, L, t); }
    else if (b === 'beast') {
      ctx.save(); const bs = L.big ? 1.5 : 1.25; ctx.scale(bs, bs);
      A.drawBeast(ctx, L.kind, L.tint, L, true);
      if (L.gold) { R(ctx, -5, -14, 10, 3, '#f2c230'); P(ctx, [-4, -14, 4, -14, 0, -20], '#d02a4a'); }
      ctx.restore();
    } else {
      if (L.mount) {
        const mc = L.legendary ? U.mix(BEASTS[L.mount] ? BEASTS[L.mount][5] : '#8a5a3a', L.secondary, 0.3) : null;
        const vm = A.VMOUNT && A.VMOUNT[L.mount], seat = (vm ? A.vmount(ctx, L) : A.drawBeast(ctx, L.mount, mc, L)) || { saddleY: -12, saddleX: 0 };
        if (BEASTS[L.mount] && !(EXT > 0)) P(ctx, [-4, seat.saddleY - 1, 4, seat.saddleY - 1, 3, seat.saddleY + 2, -3, seat.saddleY + 2], L.secondary);
        ctx.save(); ctx.translate(seat.saddleX, seat.saddleY + 9 + Math.sin(POSE.gaitPh * 2) * POSE.gaitAmp * 1.2); ctx.scale(0.85, 0.85);
        const wa = POSE.walkAmp; POSE.walkAmp = 0;
        humanoid(ctx, L, true); POSE.walkAmp = wa; ctx.restore();
        if (vm && vm.front) { const k = vm.sc || 1; ctx.save(); if (k !== 1) ctx.scale(k, k); A.vdraw(ctx, L, vm.front, 'all'); ctx.restore(); } // the mount's parts in front of the rider (handlebars, cockpit glass), at the mount's scale
      } else {
        if (L.body === 'giant') { /* giant uses humanoid scaled */ }
        humanoid(ctx, L, false);
      }
    }
    ctx.restore();
  }

  // ---------------- pop-out compositor ----------------
  // Draws a piece as a chunky toy: it is rendered once into a small buffer, then stamped as
  // (1) a darkened copy offset down-right a few times, giving it real thickness, (2) a dark outline
  // around the silhouette, (3) a pale rim on the upper-left edge where the light catches it, and
  // (4) the piece itself. An optional soft halo marks pieces that can still act.
  // All the layering happens in small CPU-side canvases; the finished piece reaches the screen in a
  // single drawImage, which keeps it cheap even with dozens of pieces in view.
  let bufA = null, bufS = null, bufD = null, bufL = null, bufF = null;
  const CTXOPT = { willReadFrequently: true };
  function mk(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; c._x = c.getContext('2d', CTXOPT); return c; }
  function fit(c, w, h) { if (!c || c.width < w || c.height < h) return mk(Math.max(w, c ? c.width : 0, 8), Math.max(h, c ? c.height : 0, 8)); return c; }
  A.popEnabled = true;
  const PADU = 4; // padding around the box, in art units, for the outline, thickness and halo
  // box: {OX, OY, W, H} the area the drawing covers, in art units at size 1, with the anchor at (OX, OY)
  // draw(bctx, ox, oy): draws the piece at (ox, oy) at size 1
  A.pop = function (ctx, gx, gy, s, scale, box, draw, opt) {
    opt = opt || {};
    const sc = Math.max(0.75, Math.min(10, scale * s)), pad = Math.ceil(PADU * sc);
    const W = Math.ceil(box.W * sc) + pad * 2, H = Math.ceil(box.H * sc) + pad * 2;
    bufA = fit(bufA, W, H); bufS = fit(bufS, W, H); bufD = fit(bufD, W, H); bufL = fit(bufL, W, H); bufF = fit(bufF, W, H);
    const a = bufA._x, sh = bufS._x, dk = bufD._x, lt = bufL._x, f = bufF._x;
    // the scratch buffers only grow, so every step is kept to this piece's W x H corner:
    // a clip bounds the composite fills, and copies name their source rectangle
    for (const c of [a, sh, dk, lt, f]) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.clearRect(0, 0, W + 2, H + 2); c.beginPath(); c.rect(0, 0, W, H); c.clip(); }
    const cp = (dst, src, dx, dy) => dst.drawImage(src, 0, 0, W, H, dx, dy, W, H);
    try {
      a.setTransform(sc, 0, 0, sc, pad, pad);
      { const so = A.solid(opt.solid == null ? 9 : opt.solid, false); try { draw(a, box.OX, box.OY); } finally { A.solidRestore(so); } }
      a.setTransform(1, 0, 0, 1, 0, 0); a.globalAlpha = 1; if (a.filter && a.filter !== 'none') a.filter = 'none';
      cp(sh, bufA, 0, 0); sh.globalCompositeOperation = 'source-in'; sh.fillStyle = opt.ink || 'rgba(10,16,28,0.9)'; sh.fillRect(0, 0, W, H);
      cp(dk, bufA, 0, 0); dk.globalCompositeOperation = 'source-atop'; dk.fillStyle = 'rgba(8,14,26,0.5)'; dk.fillRect(0, 0, W, H);
      cp(lt, bufA, 0, 0); lt.globalCompositeOperation = 'source-in'; lt.fillStyle = 'rgba(255,250,230,0.9)'; lt.fillRect(0, 0, W, H);
      // compose the finished piece (offsets in buffer pixels)
      const px = sc;
      if (opt.glow) {
        const k = 0.55 + 0.45 * Math.sin((opt.t || 0) * 3.2);
        f.globalAlpha = 0.3 + 0.25 * k;
        for (const [hx, hy] of [[-2.2, -2.2], [2.2, -2.2], [-2.2, 1.6], [2.2, 1.6]]) cp(f, bufL, hx * px, hy * px);
      }
      f.globalAlpha = 1;
      const T = opt.thick == null ? 1 : Math.min(1, opt.thick);
      for (let k = T; k >= 1; k--) cp(f, bufD, k * 0.55 * px, k * 0.75 * px);
      const ow = (opt.outline == null ? 0.9 : opt.outline) * px;
      if (ow > 0) for (const [ax, ay] of [[-ow, 0], [ow, 0], [0, -ow], [0, ow]]) cp(f, bufS, ax, ay);
      f.globalAlpha = opt.rim == null ? 0.75 : opt.rim; cp(f, bufL, -0.6 * px, -0.7 * px);
      f.globalAlpha = opt.top == null ? 1 : opt.top; cp(f, bufA, 0, 0);
    } finally { for (const c of [a, sh, dk, lt, f]) c.restore(); }
    const alpha = opt.alpha == null ? 1 : opt.alpha, u = s;
    ctx.save();
    if (opt.glow) {
      const k = 0.55 + 0.45 * Math.sin((opt.t || 0) * 3.2), r = opt.glowR || 16;
      ctx.globalAlpha = alpha * (0.25 + 0.2 * k);
      const gr = ctx.createRadialGradient(gx, gy, 2 * u, gx, gy, r * u); gr.addColorStop(0, opt.glow); gr.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.ellipse(gx, gy, (r + 1) * u, (r + 1) * 0.47 * u, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = alpha;
    ctx.drawImage(bufF, 0, 0, W, H, gx - box.OX * s - pad / sc * s, gy - box.OY * s - pad / sc * s, W / sc * s, H / sc * s);
    ctx.restore();
  };
  // bake a piece once into a sprite with its pop-out look; with halo, also a soft lit silhouette
  // used for the "ready to act" glow
  A.bakes = 0; A.bakeMs = 0; // counters, for profiling
  A.popBake = function (scale, box, draw, opt) {
    opt = opt || {}; A.bakes++;
    const sc = Math.max(0.75, Math.min(7.5, scale)), pad = PADU + 1;
    const mkC = () => { const c = document.createElement('canvas'); c.width = Math.ceil((box.W + pad * 2) * sc); c.height = Math.ceil((box.H + pad * 2) * sc); c._ox = box.OX + pad; c._oy = box.OY + pad; c._w = box.W + pad * 2; c._h = box.H + pad * 2; return c; };
    const c = mkC(), x = c.getContext('2d'); x.scale(sc, sc);
    A.pop(x, box.OX + pad, box.OY + pad, 1, sc, box, draw, Object.assign({}, opt, { glow: null }));
    if (opt.halo) {
      const h = mkC(), hx = h.getContext('2d'); hx.scale(sc, sc);
      // the light silhouette from the last pop, spread a little in every direction
      const W = Math.ceil(box.W * sc) + Math.ceil(PADU * sc) * 2, H = Math.ceil(box.H * sc) + Math.ceil(PADU * sc) * 2, pp = Math.ceil(PADU * sc) / sc;
      for (const [ax, ay] of [[-2.2, -2.2], [2.2, -2.2], [-2.2, 1.8], [2.2, 1.8], [0, -2.8], [0, 2.2], [-2.8, 0], [2.8, 0]])
        hx.drawImage(bufL, 0, 0, W, H, pad - pp + ax, pad - pp + ay, W / sc, H / sc);
      c._halo = h;
    }
    return c;
  };
  A.popSprite = (scale, box, draw, opt) => A.popBake(scale, box, draw, opt);
  // the same sprite without the pop-out edge, rim and thickness (3D pieces turned off): still baked
  // once and stamped, so the flat look costs no more to draw than the 3D one
  A.flatBake = function (scale, box, draw) {
    A.bakes++;
    const sc = Math.max(0.75, Math.min(7.5, scale)), pad = PADU + 1, c = document.createElement('canvas');
    c.width = Math.ceil((box.W + pad * 2) * sc); c.height = Math.ceil((box.H + pad * 2) * sc); c._ox = box.OX + pad; c._oy = box.OY + pad; c._w = box.W + pad * 2; c._h = box.H + pad * 2;
    const x = c.getContext('2d'); x.scale(sc, sc);
    const so = A.solid(0, false); try { draw(x, box.OX + pad, box.OY + pad); } finally { A.solidRestore(so); }
    return c;
  };
  // draw a baked sprite at (gx, gy) at size s
  A.stampPop = function (ctx, c, gx, gy, s, alpha, glow, t, glowR) {
    s = s || 1;
    if (A._rec) A._rec(ctx, c, gx, gy, s); // the map notes what it stamps while a press is down, to pick what is drawn
    if (glow && c._halo) {
      const k = 0.55 + 0.45 * Math.sin((t || 0) * 3.2), r = (glowR || 16) * s;
      ctx.save(); ctx.globalAlpha = (alpha == null ? 1 : alpha) * (0.25 + 0.2 * k);
      const gr = ctx.createRadialGradient(gx, gy, 2 * s, gx, gy, r); gr.addColorStop(0, glow); gr.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.ellipse(gx, gy, r + s, (r + s) * 0.47, 0, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = (alpha == null ? 1 : alpha) * (0.16 + 0.2 * k);
      ctx.drawImage(c._halo, gx - c._ox * s, gy - c._oy * s, c._w * s, c._h * s); ctx.restore();
    }
    if (alpha != null && alpha !== 1) { const a0 = ctx.globalAlpha; ctx.globalAlpha = a0 * alpha; ctx.drawImage(c, gx - c._ox * s, gy - c._oy * s, c._w * s, c._h * s); ctx.globalAlpha = a0; }
    else ctx.drawImage(c, gx - c._ox * s, gy - c._oy * s, c._w * s, c._h * s);
  };
  // ---------------- Realistic Army ----------------
  // How many soldiers a unit stands for, how many figures draw it, in what formation and at what size.
  // Figures stay inside their tile's diamond. Counts follow the class (a company of foot, a troop of
  // horse, a handful of engines), then the body (beasts, giants, spirits) and the faction (hordes and
  // small folk field more, giants fewer). Wounds thin the ranks: figures shown follow health.
  const TROOPS = {
    warrior: [120, 9, 'block', 0.4], spearman: [160, 9, 'block', 0.4], swordsman: [100, 8, 'block', 0.4], defender: [120, 8, 'ranks', 0.4],
    archer: [80, 8, 'ranks', 0.4], crossbowman: [80, 8, 'ranks', 0.4], skirmisher: [60, 6, 'loose', 0.4], berserker: [40, 6, 'loose', 0.42],
    mystic: [5, 3, 'tri', 0.46], herald: [12, 4, 'tri', 0.46], assassin: [3, 2, 'pair', 0.46], sapper: [10, 3, 'tri', 0.46], scout: [10, 3, 'loose', 0.42],
    rider: [50, 5, 'wedge', 0.38], knight: [30, 4, 'wedge', 0.4], glider: [6, 3, 'tri', 0.44],
    catapult: [3, 2, 'pair', 0.5, 'engines', 24], ballista: [4, 2, 'pair', 0.5, 'engines', 20], warbeast: [4, 2, 'pair', 0.5, 'beasts', 12], colossus: [1, 1, 'one', 0.72], thrall: [40, 5, 'loose', 0.4],
  };
  A.troops = function (type, L) {
    const d = SL.UNITS[type], cls = d.baseType || type;
    let [men, n, shape, sc, what, crew] = TROOPS[cls] || [60, 5, 'loose', 0.42];
    const fid = d.faction, f = fid && SL.FACTIONS[fid];
    if (d.champion) return { men: 1, n: 5, shape: 'hero', sc: 0.6, guard: 24, what: 'champion' };
    if (L.super || L.body === 'giant' || L.body === 'dragon' && !L.small || d.super) return { men: 1, n: 1, shape: 'one', sc: 0.72 };
    if (['serpent', 'kraken', 'whale', 'crab', 'jelly', 'ghostship'].includes(L.body) || (L.kind === 'kraken')) { men = 1; n = 1; shape = 'one'; sc = 0.62; }
    else if (L.body === 'beast' && !L.mount) { if (L.swarm) { men = 400; n = 9; shape = 'loose'; sc = 0.42; what = 'rats'; } else { men = cls === 'warbeast' ? 4 : 3; n = Math.min(n, 3); shape = n === 2 ? 'pair' : 'tri'; sc = 0.5; what = 'beasts'; } }
    else if (L.body === 'golem') { men = 6; n = 3; shape = 'tri'; sc = 0.5; }
    else if (L.body === 'treant') { men = 4; n = 2; shape = 'pair'; sc = 0.56; }
    else if (L.body === 'spirit') { men = 30; n = 6; shape = 'loose'; sc = 0.42; }
    else if (L.body === 'construct' || L.body === 'machine') { men = 2; n = 2; shape = 'pair'; sc = 0.52; what = 'engines'; }
    else if (L.body === 'vmodel') { const m = A.VMODEL && A.VMODEL[L.kind]; if (L.big || (m && m.big)) { men = 1; n = 1; shape = 'one'; sc = 0.62; } else { men = 2; n = 2; shape = 'pair'; sc = 0.52; what = 'engines'; } }
    else if (L.body === 'bird') { men = 8; n = 3; shape = 'tri'; sc = 0.48; }
    else if (L.body === 'dragon') { men = 2; n = 2; shape = 'pair'; sc = 0.52; what = 'drakes'; }
    if (!L.body || L.body === 'humanoid') {
      if (L.big) { men = Math.max(2, Math.round(men / 12)); n = Math.min(n, 3); shape = n >= 3 ? 'tri' : n === 2 ? 'pair' : 'one'; sc = Math.max(sc, 0.5); }
      else if (L.small) { men = Math.round(men * 1.4); n = Math.min(12, n + 2); sc *= 0.9; }
    }
    if (f && f.trait === 'horde') { men = Math.round(men * 1.5); n = Math.min(12, n + 2); }
    return { men, n, shape, sc, what, crew };
  };
  // formation spots as [u, v]: u across the screen, v into it, in half-tiles (a spot is drawn at
  // cx + u * TW/2, cy + v * TH/2, so |u| + |v| <= 1 stays on the tile)
  const FORMS = {};
  A.formation = function (shape, n) {
    const k = shape + n; if (FORMS[k]) return FORMS[k];
    let pts = [];
    if (shape === 'one') pts = [[0, 0.05]];
    else if (shape === 'pair') pts = [[-0.3, -0.06], [0.3, 0.12]].slice(0, n);
    else if (shape === 'tri') pts = [[0, -0.3], [-0.36, 0.1], [0.36, 0.1], [0, 0.38]].slice(0, n);
    else if (shape === 'hero') pts = [[-0.22, -0.34], [0.22, -0.34], [-0.5, -0.02], [0.5, -0.02], [0, 0.22]]; // the hero is last, in front
    else if (shape === 'wedge') pts = [[0, 0.38], [-0.28, 0.12], [0.28, 0.12], [-0.5, -0.14], [0.5, -0.14], [0, -0.12], [-0.24, -0.38]].slice(0, n);
    else if (shape === 'ranks') { const per = Math.ceil(n / 2); for (let i = 0; i < n; i++) { const back = i < per, c = back ? i : i - per, m = back ? per : n - per; pts.push([(c - (m - 1) / 2) * 0.27 + (back ? 0 : 0.1), back ? -0.2 : 0.22]); } }
    else if (shape === 'block') { const cols = Math.ceil(Math.sqrt(n)), rows = Math.ceil(n / cols); for (let i = 0; i < n; i++) { const r = Math.floor(i / cols), c = i % cols, m = r === rows - 1 ? n - r * cols : cols; pts.push([(c - (m - 1) / 2) * 0.3 + (r % 2 ? 0.07 : -0.03), (r - (rows - 1) / 2) * 0.28]); } }
    else { // loose: a scatter that is the same every frame
      let seed = 7 + n * 13; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + rnd() * 0.7, r = i === 0 ? 0 : 0.3 + rnd() * 0.25; pts.push([Math.cos(a) * r * 1.15, Math.sin(a) * r * 0.9]); }
    }
    pts.sort((p, q) => p[1] - q[1]); // back to front
    return (FORMS[k] = pts);
  };
  // idle units breathe on this period; baked frames step through it
  A.BREATH = Math.PI * 2 / 2.3;
  A.ZOOM_MAX = 7; // how close the camera can get (Realistic Army figures and city hubs read best up close)
  const UBOX = { OX: 52, OY: 84, W: 104, H: 112 }, UBIG = { OX: 76, OY: 122, W: 152, H: 162 };
  A.unitBox = L => (L.super || L.big || L.body === 'giant' || L.body === 'dragon') ? UBIG : UBOX;
  A.unitShadow = function (ctx, gx, gy, s, L, o) {
    const big = A.unitBox(L) === UBIG, ps = o.pose || NOPOSE, alpha = o.alpha == null ? 1 : o.alpha;
    const hs = 1 - Math.min(0.5, (ps.hop || 0) / 16), z = s * hs * (big ? 1.35 : 1) * (o.boat ? 1.3 : 1);
    const a0 = ctx.globalAlpha; ctx.globalAlpha = a0 * alpha; A.ell(ctx, gx + 2.4 * s, gy + 1.4 * s, 13 * z, 4.8 * z, 'rgba(0,10,25,0.16)'); A.ell(ctx, gx + 1.2 * s, gy + 0.8 * s, 9 * z, 3.2 * z, 'rgba(0,10,25,0.24)'); ctx.globalAlpha = a0;
  };
  // animated previews (showcase, unit panels, skin cards): each step of the loop is baked once and
  // stamped afterwards; baking is spread out (a few ms per frame) and falls back to the last frame
  // sprite caches held to a memory budget. iOS Safari blanks every canvas on the page once too many
  // megabytes of them are alive, so phones keep far less than computers, and a computer with little
  // memory (most Chromebooks have 4 GB) sits in between; the oldest go first. A canvas stored under
  // two keys (a frame and its '#last' alias) is counted once.
  const lowMem = () => !!(SL.Mobile && SL.Mobile.phone && SL.Mobile.phone());
  const smallMem = () => !lowMem() && typeof navigator !== 'undefined' && navigator.deviceMemory > 0 && navigator.deviceMemory <= 4;
  class SpriteCache extends Map {
    constructor(phoneMB, deskMB, maxN) { super(); this.bytes = 0; this.refs = new Map(); this.phoneMB = phoneMB; this.deskMB = deskMB; this.maxN = maxN; }
    static cost(c) { return c && c.width ? (c.width * c.height + (c._halo ? c._halo.width * c._halo.height : 0)) * 4 : 0; }
    hold(c, d) { if (!c || typeof c !== 'object') return; const n = (this.refs.get(c) || 0) + d; if (n > 0) this.refs.set(c, n); else this.refs.delete(c); if ((d > 0 && n === 1) || (d < 0 && n <= 0)) this.bytes += d * SpriteCache.cost(c); }
    set(k, c) {
      const old = super.get(k);
      if (old === c) return this;
      if (old !== undefined) this.hold(old, -1);
      super.delete(k); super.set(k, c); this.hold(c, 1);
      const budget = (lowMem() ? this.phoneMB : smallMem() ? Math.round((this.phoneMB + this.deskMB) * 0.4) : this.deskMB) * 1048576;
      if (this.bytes > budget || this.size > this.maxN) { // drop the oldest until a fifth of the room is free again
        for (const key of super.keys()) { if (this.bytes <= budget * 0.8 && this.size <= this.maxN * 0.8) break; if (key !== k) this.delete(key); }
      }
      return this;
    }
    delete(k) { const old = super.get(k); if (old !== undefined) this.hold(old, -1); return super.delete(k); }
    clear() { super.clear(); this.refs.clear(); this.bytes = 0; }
  }
  A.SpriteCache = SpriteCache;
  A.lowMem = lowMem;
  A.memTier = () => lowMem() ? 0 : smallMem() ? 1 : 2; // phone, small computer, computer
  const LOOP = new SpriteCache(40, 220, 900);
  let loopWin = 0, loopSpent = 0;
  A.unitLoop = function (ctx, gx, gy, s, o, t, opt) {
    opt = opt || {};
    if (!A.popEnabled || typeof document === 'undefined') { A.drawUnit(ctx, gx, gy, s, Object.assign({}, o, { t, pose: opt.poseFn ? opt.poseFn(t) : o.pose })); return; }
    const period = opt.period || 4, nF = opt.frames || 16, d = opt.dpr || 1;
    const f = Math.floor((((t % period) + period) % period) / period * nF) % nF;
    const sk = o.skin || {}, base = o.type + '|' + o.faction + '|' + (sk.name || '') + '|' + (o.boat || '') + '|' + (o.flip ? 1 : 0) + '|' + s.toFixed(2) + '|' + d + '|' + period + '|' + nF;
    const k = base + '#' + f;
    let c = LOOP.get(k);
    if (!c) {
      const now = performance.now();
      if (now - loopWin > 14) { loopWin = now; loopSpent = 0; }
      const last = LOOP.get(base + '#last');
      if (last && loopSpent > 5) c = last;
      else {
        const L = o.L || A.resolve(o.type, o.faction, o.skin), bx = A.unitBox(L), pad = 10;
        const W = (bx.W + pad * 2) * s, H = (bx.H + pad * 2) * s, ox = (bx.OX + pad) * s, oy = (bx.OY + pad) * s;
        c = document.createElement('canvas'); c.width = Math.ceil(W * d); c.height = Math.ceil(H * d);
        const cx = c.getContext('2d'); cx.setTransform(d, 0, 0, d, 0, 0);
        const ft = f / nF * period;
        A.drawUnitPop(cx, ox, oy, s, Object.assign({}, o, { L, t: ft, pose: opt.poseFn ? opt.poseFn(ft) : undefined, noShadow: true }), d);
        c._ox = ox; c._oy = oy; c._w = W; c._h = H;
        LOOP.set(k, c); LOOP.set(base + '#last', c);
        loopSpent += performance.now() - now;
      }
    }
    if (o.alpha != null && o.alpha !== 1) { const a0 = ctx.globalAlpha; ctx.globalAlpha = a0 * o.alpha; ctx.drawImage(c, gx - c._ox, gy - c._oy, c._w, c._h); ctx.globalAlpha = a0; }
    else ctx.drawImage(c, gx - c._ox, gy - c._oy, c._w, c._h);
  };
  A.drawUnitPop = function (ctx, gx, gy, s, o, scale, glow) {
    if (!A.popEnabled || typeof document === 'undefined') { A.drawUnit(ctx, gx, gy, s, o); return; }
    const L = o.L || A.resolve(o.type, o.faction, o.skin);
    const big = L.super || L.big || L.body === 'giant' || L.body === 'dragon';
    const ps = o.pose || NOPOSE, alpha = o.alpha == null ? 1 : o.alpha;
    if (!o.noShadow) { // ground shadow, offset lower-right like the extrusion
      const hs = 1 - Math.min(0.5, (ps.hop || 0) / 16), z = s * hs * (big ? 1.35 : 1) * (o.boat ? 1.3 : 1);
      ctx.save(); ctx.globalAlpha = alpha; A.ell(ctx, gx + 2.4 * s, gy + 1.4 * s, 13 * z, 4.8 * z, 'rgba(0,10,25,0.16)'); A.ell(ctx, gx + 1.2 * s, gy + 0.8 * s, 9 * z, 3.2 * z, 'rgba(0,10,25,0.24)'); ctx.restore();
    }
    const oo = Object.assign({}, o, { alpha: 1, noShadow: true, L });
    A.pop(ctx, gx, gy, s, scale, big ? UBIG : UBOX, (b, x, y) => A.drawUnit(b, x, y, 1, oo),
      { alpha, glow, glowR: big ? 22 : 16, t: o.t, thick: o.boat ? 2 : 3, ink: L.ghost ? 'rgba(20,40,60,0.5)' : null, top: L.ghost ? 0.85 : 1 });
  };
})(globalThis.SL = globalThis.SL || {});
