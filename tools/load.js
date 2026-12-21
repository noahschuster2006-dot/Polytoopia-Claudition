// Loads the browser scripts into Node for headless testing/simulation.
globalThis.SL = {};
const path = require('path');
for (const f of ['util', 'data/techs', 'data/units', 'data/traits', 'data/factions', 'data/skins', 'data/names', 'engine/map', 'engine/game', 'engine/ai'])
  require(path.join(__dirname, '..', 'js', f + '.js'));
module.exports = globalThis.SL;
