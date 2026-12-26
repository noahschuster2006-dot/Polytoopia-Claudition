// Difficulty ladder: AIs of different skill levels share each map, with identical
// factions rotated through every seat, so only skill differs. No bonus stars anywhere.
// usage: node tools/ladder.js [games=80] [turns=30] [size=14]
const SL = require('./load');
const [games = 80, turns = 30, size = 14] = process.argv.slice(2).map(Number);
const levels = ['easy', 'normal', 'hard', 'crazy'];
const st = {}; for (const l of levels) st[l] = { g: 0, w: 0, rel: 0, alive: 0 };
const types = Object.keys(SL.MAP_TYPES), t0 = Date.now();
for (let gi = 0; gi < games; gi++) {
  const r = SL.U.makeRng(gi * 104729 + 3);
  const fs = SL.U.shuffle(r, SL.FACTION_LIST.map(f => f.id)).slice(0, 4);
  const rot = gi % 4; // every faction plays every level across the rotation
  const players = fs.map((f, i) => ({ faction: f, difficulty: levels[(i + rot) % 4] }));
  const g = SL.G.newGame({ mode: 'perfection', size, mapType: types[gi % types.length], difficulty: 'normal', seed: gi * 977 + 1, turnLimit: turns, players });
  let guard = 0;
  while (!g.over && guard++ < turns * 4 + 50) { SL.AI.runTurn(g, g.current); SL.G.endTurn(g); }
  const sc = g.players.map(p => SL.G.score(g, p.id)), mean = sc.reduce((a, b) => a + b, 0) / sc.length;
  g.players.forEach((p, i) => { const s = st[p.skill]; s.g++; s.rel += sc[i] / mean; if (p.alive) s.alive++; if (g.winner === i) s.w++; });
}
for (const l of levels) { const s = st[l]; console.log(l.padEnd(7), 'win', (s.w / s.g * 100).toFixed(0).padStart(3) + '%', 'relScore', (s.rel / s.g).toFixed(2), 'alive', (s.alive / s.g * 100).toFixed(0) + '%'); }
console.log('games', games, 'time', ((Date.now() - t0) / 1000).toFixed(1) + 's');
