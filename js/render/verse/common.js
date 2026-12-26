/* Other-Verse art: shared builders for heads, weapons and bodies (see js/render/art_verse.js for the item format). */
(function (SL) {
  'use strict';
  const A = SL.Art;
  const H = A.VH = {};
  // recolour a list of items (deep): { '#from': '#to' }
  const recolor = A.vrecolor = (x, map) => Array.isArray(x) ? x.map(v => recolor(v, map)) : (typeof x === 'string' && map[x]) || x;
  const HF = 4.2;
  // a full helmet shell over the cube head
  H.shell = (c, z0, top, w) => { z0 = z0 == null ? 16.5 : z0; top = top || 26; w = w || 9.2; return [['b', 0, 0, z0, w, w, top - z0, c]]; };
  // hair: a cap of hair, sides and a fringe ('h'), optionally long down the back
  H.hair = (c, long, fringe) => { c = c || 'h'; const o = [['<b', -HF - 0.35, 0, long ? 13.6 : 18.4, 1, 9, long ? 12 : 7.2, c], ['b', -0.4, 0, 25.2, 8.9, 8.9, 1.1, c], ['S', HF + 0.03, -HF - 0.3, -1.6, 20.4, 25.3, c], ['F', HF + 0.03, -HF, fringe ? 0.6 : -1.8, 24, 25.3, c]]; return o; };
  // a beard on the face
  H.beard = (c, long) => [['b', HF + 0.3, 0, long ? 14.2 : 16.6, 1.2, 7.6, long ? 6.6 : 4.2, c], ['S', HF + 0.03, 0.6, HF + 0.6, 17, 20.6, c]];
  H.moustache = c => [['F', HF + 0.04, -2.2, 2.2, 19.3, 20, c]];
  // eyes painted on a mask or helmet
  H.eyes = (c, z0, z1, w) => [['F', HF + 0.5, -3.2, -3.2 + (w || 2), z0, z1, c], ['F', HF + 0.5, 3.2 - (w || 2), 3.2, z0, z1, c]];
  // a hand weapon built along the forward axis from the weapon hand (f 0.6, l -6.4, z 9.5)
  H.gun = (len, c, o) => { o = o || {}; const z = 9.3, l = -6.4, out = [['b', 0.8 + len / 2, l, z, len, o.w || 1, o.h || 1.4, c]];
    if (o.scope) out.push(['b', 0.8 + len * 0.4, l, z + (o.h || 1.4), len * 0.4, 0.7, 0.7, o.scope]);
    if (o.mag) out.push(['b', 0.8 + len * 0.3, l, z - 1.3, 0.9, 0.6, 1.4, o.mag]);
    if (o.tip) out.push(['b', 0.8 + len + 0.3, l, z + 0.1, 0.7, (o.w || 1) + 0.3, (o.h || 1.4) - 0.2, o.tip]);
    if (o.stock) out.push(['b', 0.1, l, z - 0.6, 1.6, 0.8, 1.4, o.stock]);
    return out; };
  // an energy blade rising from the hand: blade colour token, length
  H.blade = (c, len, hilt) => { len = len || 13; return [['b', 0.6, -6.4, 9.6, 0.9, 0.9, 2.6, hilt || '#b8bcc2'], ['*l', 0.8, -6.4, 12.4, 2.2, -6.4, 12.4 + len, c, 2.6], ['l', 0.8, -6.4, 12.4, 2.2, -6.4, 12.4 + len, '#ffffff', 1]]; };
  // a pole weapon: shaft colour, length, head items appended by the caller
  H.pole = (c, len, w) => [['b', 1.2, -6.4, 4, w || 0.7, w || 0.7, len || 22, c]];
  // a cape hanging down the back
  H.cape = (c, low) => [['b', -3.3, 0, low == null ? 1.2 : low, 1, 10.2, 16.6 - (low == null ? 1.2 : low), c]];
  // shoulder plates: far one in parts, near one in partsN
  H.pauldron = (c, sz, sg) => [['b', 0, (sg || 1) * 5.6, 14.6, (sz || 1) * 4.2, 3.2, (sz || 1) * 2.8, c]];
  // a generic torso: a box in a colour with a belt colour
  H.torso = (c, belt) => { const o = [['b', 0, 0, 7, 5, 9, 10, c]]; if (belt) o.push(['b', 0, 0, 9.2, 5.3, 9.3, 1.4, belt, 1]); return o; };
})(globalThis.SL = globalThis.SL || {});
