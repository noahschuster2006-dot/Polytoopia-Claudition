/* Shardlands — shared helpers. Works in browser and Node (globalThis.SL). */
(function (SL) {
  'use strict';
  const U = SL.U = {};

  // mulberry32 step on a state holder {rs}
  U.next = function (h) {
    h.rs = (h.rs + 0x6D2B79F5) >>> 0;
    let t = h.rs;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  // faction names that begin with "The" inside a sentence: "the The Avengers" -> "the Avengers",
  // "little The Avengers" -> "little Avengers", "peace with The Avengers" -> "peace with the Avengers"
  U.tidy = s => typeof s !== 'string' ? s : s.replace(/\b(the|The) The (?=\S)/g, '$1 ').replace(/\blittle The /g, 'little ').replace(/([a-z,] )The (?=[A-Z])/g, '$1the ');
  U.makeRng = function (seed) { const h = { rs: seed >>> 0 || 1 }; return () => U.next(h); };
  U.randInt = (r, a, b) => a + Math.floor(r() * (b - a + 1));
  U.pick = (r, arr) => arr[Math.floor(r() * arr.length)];
  U.shuffle = function (r, arr) {
    for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; }
    return arr;
  };
  U.hash = function (s) { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  U.clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  U.dist = (ax, ay, bx, by) => Math.max(Math.abs(ax - bx), Math.abs(ay - by));
  U.DIRS8 = [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]];
  U.neighbors = function (x, y, w, h) {
    const out = [];
    for (const [dx, dy] of U.DIRS8) { const nx = x + dx, ny = y + dy; if (nx >= 0 && ny >= 0 && nx < w && ny < h) out.push([nx, ny]); }
    return out;
  };
  U.area = function (x, y, r, w, h) {
    const out = [];
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      const nx = x + dx, ny = y + dy; if (nx >= 0 && ny >= 0 && nx < w && ny < h) out.push([nx, ny]);
    }
    return out;
  };
  U.deepCopy = o => JSON.parse(JSON.stringify(o));

  // ---- colour helpers ----
  U.hex2rgb = function (h) { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); const n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  U.rgb2hex = (r, g, b) => '#' + [r, g, b].map(v => U.clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');
  U.shade = function (hex, amt) { // amt -1..1
    const [r, g, b] = U.hex2rgb(hex);
    if (amt >= 0) return U.rgb2hex(r + (255 - r) * amt, g + (255 - g) * amt, b + (255 - b) * amt);
    return U.rgb2hex(r * (1 + amt), g * (1 + amt), b * (1 + amt));
  };
  U.mix = function (a, b, t) { const A = U.hex2rgb(a), B = U.hex2rgb(b); return U.rgb2hex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t); };
  U.rgba = function (hex, a) { const [r, g, b] = U.hex2rgb(hex); return `rgba(${r},${g},${b},${a})`; };

  // value noise for map generation
  U.noise2 = function (seed) {
    const r = U.makeRng(seed), P = [];
    for (let i = 0; i < 256; i++) P.push(r());
    const g = (x, y) => P[(U.hash(x * 7919 + y * 104729 + seed) & 255)];
    const s = t => t * t * (3 - 2 * t);
    return function (x, y) {
      const x0 = Math.floor(x), y0 = Math.floor(y), fx = s(x - x0), fy = s(y - y0);
      const a = g(x0, y0), b = g(x0 + 1, y0), c = g(x0, y0 + 1), d = g(x0 + 1, y0 + 1);
      return (a + (b - a) * fx) * (1 - fy) + (c + (d - c) * fx) * fy;
    };
  };
})(globalThis.SL = globalThis.SL || {});
