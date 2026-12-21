/* Map generation: land/sea shapes, faction biomes, resources, villages, ruins. */
(function (SL) {
  'use strict';
  const U = SL.U;
  SL.MAP_TYPES = {
    drylands:    { name: 'Drylands', land: 0.92 },
    lakes:       { name: 'Lakes', land: 0.72 },
    pangea:      { name: 'Pangea', land: 0.6, center: true },
    continents:  { name: 'Continents', land: 0.52, blobs: true },
    archipelago: { name: 'Archipelago', land: 0.4, blobs: true, small: true },
    waterworld:  { name: 'Water World', land: 0.2, blobs: true, small: true },
  };
  SL.MAP_SIZES = { tiny: 11, small: 14, normal: 16, large: 20, huge: 24, massive: 30 };

  SL.newTile = (biome) => ({ t: 'field', res: null, imp: null, road: false, biome, city: -1, village: false, ruin: false, camp: false, terr: -1 });

  function placeStarts(n, w, h, r) {
    const margin = w >= 14 ? 2 : 1;
    let best = null, bestScore = -1;
    for (let attempt = 0; attempt < 400; attempt++) {
      const pts = [];
      for (let i = 0; i < n; i++) pts.push([U.randInt(r, margin, w - 1 - margin), U.randInt(r, margin, h - 1 - margin)]);
      let minD = 1e9;
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) minD = Math.min(minD, U.dist(pts[i][0], pts[i][1], pts[j][0], pts[j][1]));
      if (n === 1) minD = 99;
      if (minD > bestScore) { bestScore = minD; best = pts; }
    }
    return best;
  }

  SL.genMap = function (opt) {
    // opt: {size, type, factions:[fid...], seed}
    const w = opt.size, h = opt.size, n = opt.factions.length;
    const r = U.makeRng(opt.seed);
    const mt = SL.MAP_TYPES[opt.type] || SL.MAP_TYPES.continents;
    const starts = placeStarts(n, w, h, r);
    const noise = U.noise2(opt.seed), noise2 = U.noise2(opt.seed + 99);
    const tiles = [];
    // biome (jittered voronoi on capitals)
    const biomeOf = (x, y) => {
      let bi = 0, bd = 1e9;
      for (let i = 0; i < n; i++) {
        const d = Math.hypot(x - starts[i][0], y - starts[i][1]) + (noise2(x * 0.5 + i * 13, y * 0.5) - 0.5) * 3;
        if (d < bd) { bd = d; bi = i; }
      }
      return opt.factions[bi];
    };
    // land value
    const val = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let v = noise(x / 3.2, y / 3.2) * 0.6 + noise(x / 1.6 + 50, y / 1.6) * 0.4;
      if (mt.center) v += 0.9 * (1 - Math.hypot(x - w / 2, y - h / 2) / (w * 0.6));
      if (mt.blobs) {
        let best = 0;
        for (const [sx, sy] of starts) best = Math.max(best, 1 - Math.hypot(x - sx, y - sy) / (mt.small ? 3.2 : 4.6));
        v += best * 0.9;
      }
      // edge falloff for watery maps
      if (mt.land < 0.8) { const e = Math.min(x, y, w - 1 - x, h - 1 - y); if (e === 0) v -= 0.25; }
      const fid = biomeOf(x, y);
      v += (SL.FACTIONS[fid].biome.water || 0) * -0.6;
      val.push(v);
      tiles.push(SL.newTile(fid));
    }
    const sorted = val.slice().sort((a, b) => b - a);
    const thr = sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * mt.land))];
    for (let i = 0; i < tiles.length; i++) tiles[i].t = val[i] >= thr ? 'field' : 'ocean';
    // capitals and their surroundings are always land
    for (const [sx, sy] of starts) for (const [x, y] of U.area(sx, sy, 1, w, h)) tiles[y * w + x].t = 'field';
    // shallow water next to land
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const t = tiles[y * w + x];
      if (t.t !== 'ocean') continue;
      if (U.neighbors(x, y, w, h).some(([a, b]) => tiles[b * w + a].t === 'field')) t.t = 'water';
    }
    // terrain + resources per biome
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const t = tiles[y * w + x], b = SL.FACTIONS[t.biome].biome, trait = SL.FACTIONS[t.biome].trait;
      if (t.t === 'field') {
        const q = r();
        if (q < b.mtn) t.t = 'mountain'; else if (q < b.mtn + b.forest) t.t = 'forest';
        const s = r();
        if (t.t === 'field') { if (s < 0.18) t.res = 'fruit'; else if (s < 0.3) t.res = 'crop'; }
        else if (t.t === 'forest') { if (s < 0.22) t.res = 'game'; }
        else if (t.t === 'mountain') { if (s < (trait === 'gemrich' ? 0.25 : 0.22)) t.res = 'ore'; }
      } else if (t.t === 'water') { if (r() < 0.22) t.res = 'fish'; }
      else if (r() < 0.05) t.res = 'leviathan';
    }
    // fair start: capital tile is field, standard resource package nearby
    starts.forEach(([sx, sy], i) => {
      const cap = tiles[sy * w + sx]; cap.t = 'field'; cap.res = null;
      const fid = opt.factions[i], f = SL.FACTIONS[fid];
      const ring = U.area(sx, sy, 1, w, h).filter(([x, y]) => !(x === sx && y === sy)).map(([x, y]) => tiles[y * w + x]);
      for (const t of ring) { t.res = null; if (t.t === 'mountain' && f.trait !== 'mountaineer' && f.tech !== 'climbing') t.t = 'field'; }
      U.shuffle(r, ring);
      const pkg = { hunting: ['game', 'game', 'fruit'], gathering: ['fruit', 'fruit', 'crop'], fishing: ['fruit', 'fish', 'fish'], riding: ['fruit', 'fruit', 'game'], climbing: ['ore', 'fruit', 'game'] }[f.tech];
      for (const res of pkg) {
        let t = ring.find(t => !t.res && ((res === 'fish' && t.t === 'water') || (res === 'game' && t.t === 'forest') || (res === 'ore' && t.t === 'mountain') || ((res === 'fruit' || res === 'crop') && t.t === 'field')));
        if (!t) { // convert a land tile to fit
          t = ring.find(t => !t.res && t.t !== 'water' && t.t !== 'ocean');
          if (!t && res === 'fish') t = ring.find(t => !t.res);
          if (!t) continue;
          t.t = res === 'fish' ? 'water' : res === 'game' ? 'forest' : res === 'ore' ? 'mountain' : 'field';
        }
        t.res = res;
      }
      // aquatic starters always get some water nearby
      if (f.tech === 'fishing' && !ring.some(t => t.t === 'water')) { const t = ring.find(t => !t.res); if (t) { t.t = 'water'; t.res = 'fish'; } }
    });
    // villages
    const taken = (x, y, d) => starts.some(([a, b]) => U.dist(a, b, x, y) < d) || villages.some(([a, b]) => U.dist(a, b, x, y) < d);
    const villages = [];
    const cands = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (tiles[y * w + x].t !== 'water' && tiles[y * w + x].t !== 'ocean') cands.push([x, y]);
    U.shuffle(r, cands);
    for (const [x, y] of cands) {
      if (x === 0 || y === 0 || x === w - 1 || y === h - 1) continue;
      if (taken(x, y, 3)) continue;
      villages.push([x, y]);
      const t = tiles[y * w + x]; t.village = true; t.t = 'field'; t.res = null;
    }
    // ruins
    const ruinCount = Math.max(2, Math.round(w * h / 40));
    const allIdx = U.shuffle(r, tiles.map((_, i) => i));
    let placed = 0;
    for (const i of allIdx) {
      if (placed >= ruinCount) break;
      const x = i % w, y = Math.floor(i / w), t = tiles[i];
      if (t.village || t.res || starts.some(([a, b]) => U.dist(a, b, x, y) < 3)) continue;
      if (villages.some(([a, b]) => U.dist(a, b, x, y) < 2)) continue;
      t.ruin = true; placed++;
    }
    return { w, h, tiles, starts };
  };
})(globalThis.SL = globalThis.SL || {});
