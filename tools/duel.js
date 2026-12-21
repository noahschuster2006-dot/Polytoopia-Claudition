// Unit value audit: every unit duels every base unit on open ground (both strike orders),
// then combat value is compared with star cost to flag over- and under-priced units.
// usage: node tools/duel.js [top=15]
const SL = require('./load');
const G = SL.G, U = SL.U;
const top = +(process.argv[2] || 15);
const g = G.newGame({ mode: 'domination', size: 11, mapType: 'pangea', difficulty: 'normal', seed: 5, players: [{ faction: 'valdren' }, { faction: 'ashkari' }] });
for (const t of g.map.tiles) { t.t = 'field'; t.res = null; t.imp = null; t.city = -1; t.village = false; t.ruin = false; t.terr = -1; }
g.cities = []; g.units = [];
const BASE = ['warrior', 'archer', 'rider', 'defender', 'swordsman', 'catapult', 'knight', 'mystic'];
function duel(ta, tb, aFirst) {
  g.units = [];
  const a = G.spawn(g, ta, 0, 4, 5), b = G.spawn(g, tb, 1, 5, 5);
  const ra = G.stats(g, a).rng, rb = G.stats(g, b).rng;
  // ranged units open from range 2 (melee foe must close in first)
  let order = aFirst ? [a, b] : [b, a];
  for (let r = 0; r < 12; r++) {
    for (const [x, y] of [[order[0], order[1]]]) {
      if (x.hp <= 0 || y.hp <= 0) break;
      x.attacked = false; x.moved = false; x.frozen = 0;
      const f = G.forces(g, x, y);
      y.hp -= f.dmg;
      if (y.hp > 0 && f.ret) x.hp -= f.ret;
    }
    if (a.hp <= 0 || b.hp <= 0) break;
    order = [order[1], order[0]];
  }
  const fa = Math.max(0, a.hp) / G.stats(g, a).maxHp, fb = Math.max(0, b.hp) / G.stats(g, b).maxHp;
  return 0.5 + (fa - fb) / 2; // 1 = a won untouched, 0 = b won untouched
}
const ids = Object.keys(SL.UNITS).filter(id => !['thrall', 'scout', 'colossus'].includes(id) && SL.UNITS[id].cost > 0 && !SL.UNITS[id].super && !id.endsWith('_s'));
const rows = [];
for (const id of ids) {
  let s = 0, n = 0;
  for (const b of BASE) { s += duel(id, b, true) + duel(id, b, false); n += 2; }
  const u = SL.UNITS[id];
  rows.push({ id, name: u.name, cost: u.cost, score: s / n, base: BASE.includes(id) });
}
// fit score ~ a + b*log(cost) on base units
const bs = rows.filter(r => r.base), xs = bs.map(r => Math.log(r.cost)), ys = bs.map(r => r.score);
const mx = xs.reduce((a, b) => a + b) / xs.length, my = ys.reduce((a, b) => a + b) / ys.length;
const sl = xs.reduce((a, x, i) => a + (x - mx) * (ys[i] - my), 0) / xs.reduce((a, x) => a + (x - mx) ** 2, 0);
for (const r of rows) r.res = r.score - (my + sl * (Math.log(r.cost) - mx));
rows.sort((a, b) => b.res - a.res);
const fmt = r => `${r.id.padEnd(16)} ${r.name.padEnd(20)} cost ${String(r.cost).padStart(2)}  duel ${r.score.toFixed(2)}  vs-curve ${(r.res >= 0 ? '+' : '') + r.res.toFixed(2)}`;
console.log('base units:'); bs.sort((a, b) => a.cost - b.cost).forEach(r => console.log('  ' + fmt(r)));
console.log(`\nmost over-performing for their cost (top ${top}):`); rows.filter(r => !r.base).slice(0, top).forEach(r => console.log('  ' + fmt(r)));
console.log(`\nmost under-performing for their cost (top ${top}):`); rows.filter(r => !r.base).slice(-top).forEach(r => console.log('  ' + fmt(r)));
// fairer view: each faction unique against the base unit it is built from (same role, same blind spots)
const byId = Object.fromEntries(rows.map(r => [r.id, r]));
const rel = rows.filter(r => !r.base && SL.UNITS[r.id].baseType && byId[SL.UNITS[r.id].baseType]).map(r => {
  const b = byId[SL.UNITS[r.id].baseType];
  // value per star relative to the base unit; >1 means better value
  return { ...r, vs: SL.UNITS[r.id].baseType, ratio: ((r.score + 0.05) / r.cost) / ((b.score + 0.05) / b.cost) };
}).sort((a, b) => b.ratio - a.ratio);
console.log(`\nvalue-per-star vs own base type — best ${top}:`); rel.slice(0, top).forEach(r => console.log(`  ${r.id.padEnd(16)} ${r.name.padEnd(20)} (${r.vs}) cost ${r.cost} duel ${r.score.toFixed(2)} ratio ${r.ratio.toFixed(2)}`));
console.log(`value-per-star vs own base type — worst ${top}:`); rel.slice(-top).forEach(r => console.log(`  ${r.id.padEnd(16)} ${r.name.padEnd(20)} (${r.vs}) cost ${r.cost} duel ${r.score.toFixed(2)} ratio ${r.ratio.toFixed(2)}`));
const sd = Math.sqrt(rows.reduce((a, r) => a + r.res ** 2, 0) / rows.length);
console.log(`\n${rows.length} units, residual stdev ${sd.toFixed(3)}`);
