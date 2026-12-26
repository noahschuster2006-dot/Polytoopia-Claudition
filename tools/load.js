// Loads the browser scripts into Node for headless testing/simulation.
globalThis.SL = {};
const path = require('path');
for (const f of ['util', 'data/techs', 'data/units', 'data/traits', 'data/factions', 'data/trees', 'data/heroes', 'data/oaths', 'data/skins', 'data/world_data', 'data/endgame', 'data/verse/marvel', 'data/verse/starwars', 'data/verse/lotr', 'data/verse/wh40k', 'data/verse/toys', 'data/otherverse', 'data/verse/worlds', 'data/verse/fleets', 'data/verse/cities', 'data/verse/champions', 'data/verse/legendary', 'data/names', 'engine/map', 'engine/game', 'engine/endgame', 'engine/world', 'engine/ai'])
  require(path.join(__dirname, '..', 'js', f + '.js'));
module.exports = globalThis.SL;
