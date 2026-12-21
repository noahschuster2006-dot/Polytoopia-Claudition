// Balance tournament: AI-vs-AI free-for-alls, reports win/score rates per faction.
// usage: node tools/sim.js [games=120] [players=4] [turns=30] [size=14]
const SL = require('./load');
const [games = 120, np = 4, turns = 30, size = 14] = process.argv.slice(2).map(Number);
const stats = {};
for (const f of SL.FACTION_LIST) stats[f.id] = { games: 0, wins: 0, score: 0, alive: 0 };
const types = Object.keys(SL.MAP_TYPES);
const t0 = Date.now();
for (let gi = 0; gi < games; gi++) {
  const r = SL.U.makeRng(gi * 7919 + 13);
  const fs = SL.U.shuffle(r, SL.FACTION_LIST.map(f => f.id)).slice(0, np);
  const g = SL.G.newGame({ mode: 'perfection', size, mapType: types[gi % types.length], difficulty: 'normal', seed: gi * 31 + 7, turnLimit: turns,
    players: fs.map(f => ({ faction: f, human: false })) });
  let guard = 0;
  while (!g.over && guard++ < turns * np + 50) { SL.AI.runTurn(g, g.current); SL.G.endTurn(g); }
  const scores = g.players.map(p => SL.G.score(g, p.id));
  const mean = scores.reduce((a, b) => a + b, 0) / scores.length;
  g.players.forEach((p, i) => { const s = stats[p.faction]; s.games++; s.score += scores[i] / mean; if (p.alive) s.alive++; if (g.winner === i) s.wins++; });
}
const rows = Object.entries(stats).filter(([, s]) => s.games).map(([id, s]) => ({ id, cat: SL.FACTIONS[id].cat, g: s.games, win: s.wins / s.games, rel: s.score / s.games, alive: s.alive / s.games }));
rows.sort((a, b) => b.rel - a.rel);
for (const r of rows) console.log(r.id.padEnd(12), r.cat.padEnd(8), String(r.g).padStart(3), 'win', (r.win * 100).toFixed(0).padStart(3) + '%', 'relScore', r.rel.toFixed(2), 'alive', (r.alive * 100).toFixed(0) + '%');
const exp = 1 / np;
console.log('expected win rate', (exp * 100).toFixed(0) + '%', 'time', ((Date.now() - t0) / 1000).toFixed(1) + 's');
