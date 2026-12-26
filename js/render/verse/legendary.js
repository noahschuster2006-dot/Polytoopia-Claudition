/* Other-Verse art: the pieces the Legendary skins dress their armies in (see js/data/verse/legendary.js for who wears
   what, and js/render/art_verse.js for the item format). Torsos sit in body space (the chest box spans f -2.5..2.5,
   l -4.5..4.5, z 7..17); heads in head space (the cube spans z 17..25.4, face at f = 4.22). */
(function (SL) {
  'use strict';
  const A = SL.Art, HD = A.VHEAD, TO = A.VTORSO, PT = A.VPART;
  const F = 4.62, FK = 4.22;

  // ---- torsos ----
  // the Quantum Realm suit: white, red panels down the sides, the A on the chest
  TO.lg_quantum = [['b', 0, 0, 7, 5, 9, 10, '#eceef2'], ['F', 2.52, -4.5, -3.1, 7, 17, '#c8202a'], ['F', 2.52, 3.1, 4.5, 7, 17, '#c8202a'], ['S', 4.52, -2.5, 2.5, 12.4, 17, '#c8202a'],
    ['b', 0, 0, 9.2, 5.3, 9.3, 1.1, '#2a2a30'], ['b', 0, 0, 16.2, 5.3, 9.3, 0.8, '#c8202a'], ['o', 2.54, 0, 14.2, 1.5, 1.5, '#c8202a'], ['P', 2.55, [-1, 13.2, 0, 15.4, 1, 13.2, 0.55, 13.2, 0, 14.5, -0.55, 13.2], '#eceef2']];
  // a gladiator of the Sakaar arena: bare chest, leather harness, one steel pauldron, a war-skirt
  TO.lg_gladiator = [['b', 0, 0, 7, 5, 9, 10, 'k'], ['b', 0, 0, 7, 5.4, 9.4, 3, '#6a4428'], ['F', 2.72, -4.6, 4.6, 7, 7.8, '#3a2414'],
    ['l', 2.56, -3.8, 16.6, 2.56, 3.4, 10, '#4a2c16', 1.1], ['o', 2.58, -0.2, 13.4, 0.9, 0.9, '#c8a040'], ['b', 0, 0, 9.6, 5.3, 9.3, 1, '#8a5a2a'], ['b', 0.2, 4.4, 14.2, 4.8, 2.2, 3.2, '#9aa0a8'], ['S', 5.52, -1.6, 1.6, 15, 16.6, '#c8402a']];
  // a Kyln prisoner's jumpsuit, in the gaol's yellow, number stencilled on the chest
  TO.lg_kyln = [['b', 0, 0, 7, 5, 9, 10, '#e8b828'], ['F', 2.52, -4.5, 4.5, 15.4, 17, '#c89818'], ['F', 2.53, 0.6, 3.6, 12.6, 14, '#1a1a1e'], ['F', 2.54, 1, 1.6, 12.8, 13.8, '#e8b828'], ['F', 2.54, 2.4, 3, 12.8, 13.8, '#e8b828'],
    ['b', 0, 0, 9.2, 5.3, 9.3, 1, '#9a7a18']];

  // ---- heads ----
  // an Adeptus Custodes helm: tall, gilded, a green visor slit and a red horse-hair crest
  const G = '#d8a838', GD = '#a87a20';
  HD.lg_custodes = [['<b', -3.9, 0, 16, 2.4, 9.8, 4, GD], ['b', 0, 0, 16.4, 9.2, 9.4, 9.6, G], ['b', -0.2, 0, 26, 8.4, 8.4, 1.6, G], ['b', -0.3, 0, 27.6, 6, 6.2, 0.8, GD],
    ['P', F + 0.02, [-3.6, 22.4, 3.6, 22.4, 2.4, 21, -2.4, 21], '#2a5a3a'], ['F', F + 0.02, -0.3, 0.3, 17, 21, GD], ['F', F + 0.03, -4.4, 4.4, 25.2, 25.8, GD],
    ['b', -1.4, 0, 28.4, 9, 1.4, 1.6, '#b81c1c'], ['b', -2.6, 0, 30, 6.4, 1.4, 1.6, '#c82424'], ['b', 3.4, 0, 28.4, 1.8, 1.4, 2.4, '#b81c1c']];
  // a doughboy's Brodie helmet: a shallow dish with a wide flat brim and a chin strap (moulded in the army's plastic)
  HD.lg_brodie = [['<b', -4.6, 0, 20.4, 1.2, 9.6, 2.4, 'p-1'], ['b', -0.2, 0, 22.8, 12.6, 12.6, 0.5, 'p-1'], ['b', -0.3, 0, 23.3, 8.4, 8.4, 2, 'p'], ['b', -0.4, 0, 25.3, 5.6, 5.6, 0.6, 'p+1'],
    ['S', 4.24, -0.8, -0.1, 17.6, 22.8, 's'], ['b', FK + 0.3, 0, 19.3, 0.7, 1.1, 1.6, 'k'], ['F', FK + 0.03, -1.3, 1.3, 18.2, 18.6, 'k-2']];
  // a space trooper's bubble helmet with an antenna (moulded in the army's plastic, the dome left clear)
  HD.lg_space = [['<b', -4.4, 0, 17, 1.6, 10, 8.4, 'p-1'], ['b', 0, 0, 16.2, 10.4, 10.4, 1.2, 'p'], ['b', 0, 0, 25.4, 10.4, 10.4, 1, 'p'],
    ['b', 4.8, -4.8, 17.4, 0.8, 0.8, 8, 'p'], ['b', 4.8, 4.8, 17.4, 0.8, 0.8, 8, 'p'], ['b', -4.4, 4.8, 17.4, 0.8, 0.8, 8, 'p'],
    ['F', F + 0.6, 1.6, 2.4, 21.4, 24.6, '1'], ['F', F + 0.6, 2.9, 3.3, 22.6, 24.6, '1'], ['S', 5.22, -3.2, -2.2, 21.4, 24.6, '1'],
    ['b', FK + 0.3, 0, 19.3, 0.7, 1.1, 1.6, 'k'], ['l', -2, 3, 26.4, -2, 3, 30, 'p-1', 0.4], ['*c', -2, 3, 30.2, 0.5, '#ff3a3a']];

  // ---- add-ons ----
  // headphones and a cassette player on the belt (near side, after the head)
  PT.lg_headphones = [['b', 0, 0, 26.2, 1.4, 10.6, 0.6, '#2a2a2e'], ['b', 0, 4.9, 19.6, 2.8, 1, 3.2, '#3a3a3e'], ['O', 5.42, 0, 21.2, 1, 1, '#c8402a'], ['b', 1.4, 4.9, 8.6, 1.8, 1, 2.4, '#b8b8bc'], ['S', 5.42, 0.8, 2.1, 9.4, 10.6, '#2a2a2e']];
  // a black shield with the lidless red Eye (near arm)
  PT.lg_eyeshield = [['b', 0.6, 7.6, 6, 6.4, 1, 8.6, '#1a1616'], ['O', 8.12, 0.6, 10.3, 2.4, 3.2, '#c82a1a'], ['*O', 8.13, 0.6, 10.3, 1.4, 2.2, '#ff8a2a'], ['O', 8.14, 0.6, 10.3, 0.3, 1.8, '#1a0a00']];
  // the Eye of Horus of the Black Legion, picked out in gold on the chest
  PT.lg_eyehorus = [['o', 2.56, 0, 13.6, 1.6, 1, '#d8b040'], ['o', 2.57, 0, 13.6, 0.7, 0.7, '#c82a1a'], ['l', 2.57, 0, 12.6, 2.57, 0.6, 11, '#d8b040', 0.4]];
  // twin smoking exhausts of a Speed Freek's rokkit pack (behind)
  PT.lg_exhaust = [['b', -3.6, 0, 10, 2.2, 5, 5, '#5a4a3a'], ['C', -4.2, -1.6, 14.6, 0.7, 6, '#8a8a8a'], ['C', -4.2, 1.6, 14.6, 0.7, 5, '#8a8a8a'], ['*c', -4.2, -1.6, 21, 0.7, '#ffb03a'], ['c', -4.6, -2, 23, 1.3, '#8a8a8a']];
  // an Exarch's tall crest and long cloak (behind)
  PT.lg_exarch = [['b', -3.3, 0, 3, 1, 10.4, 14.4, '#2a1a3a'], ['b', -3.3, 0, 3, 1.1, 10.6, 0.9, '#d8b040'], ['b', -3, 0, 16.4, 1.8, 10.8, 1.2, '#d8b040'],
    ['b', -0.4, 0, 26.4, 6.4, 1.4, 1.6, '#d8b040'], ['b', -0.8, 0, 28, 5.2, 1.2, 2.4, '#c82a2a'], ['b', -1.8, 0, 30.4, 3.6, 1.2, 1.8, '#e83a3a'], ['b', -4.6, 0, 22, 1.8, 1.2, 8.4, '#c82a2a'], ['b', -5.6, 0, 18, 1.4, 1, 6, '#a81818']];
  // a little toy jetpack with fins (behind)
  PT.lg_jetpack = [['b', -3.8, 0, 10.6, 2.4, 6, 6, 'p-1'], ['C', -4, -1.8, 8.4, 1, 8, 'p'], ['C', -4, 1.8, 8.4, 1, 8, 'p'], ['K', -4, -1.8, 16.4, 1, 1.6, 'p+1'], ['K', -4, 1.8, 16.4, 1, 1.6, 'p+1'], ['*c', -4, 1.8, 7.8, 0.8, '#ffb03a']];
  // a crimson cloak (behind), for Custodes and Exarchs
  PT.lg_cloak_red = [['b', -3.1, 0, 4, 0.9, 9.6, 13.6, '#a81818'], ['b', -2.9, 0, 16.6, 1.6, 10, 1.2, '#8a1010']];

  // ---- the Leaders' signature pieces ----
  // Captain America's round shield on the near arm (he holds Mjölnir in the other hand)
  const star5 = (a, z, r) => { const q = []; for (let i = 0; i < 10; i++) { const t = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.42 : r; q.push(a + Math.cos(t) * rr, z - Math.sin(t) * rr); } return q; };
  PT.lg_capshield = [['O', 7.6, 0.4, 10.2, 3.4, 3.4, '#b81c1c'], ['O', 7.62, 0.4, 10.2, 2.7, 2.7, '#e8e8ec'], ['O', 7.64, 0.4, 10.2, 2, 2, '#b81c1c'], ['O', 7.66, 0.4, 10.2, 1.35, 1.35, '#2a4ab0'], ['Q', 7.68, star5(0.4, 10.2, 1.2), '#f4f4f8']];
  // the Emperor's throne on the Death Star, high-backed and black (behind)
  PT.lg_throne = [['b', -5, 0, 0, 2.6, 15, 30, '#1a1a1e'], ['b', -5, 0, 30, 2.6, 11, 1.6, '#26262a'], ['b', -5, 0, 31.6, 2.6, 6, 1.2, '#1a1a1e'], ['B', -1.6, 7.4, 0, 7, 1.8, 8.4, '#1a1a1e'], ['B', 1.8, 7.4, 8.4, 1.4, 2, 0.8, '#3a3a40'],
    ['*F', -3.68, -6.6, -5.6, 26, 27.4, '#c82a2a'], ['*F', -3.68, 5.6, 6.6, 26, 27.4, '#3a8aff'], ['F', -3.69, -7.4, 7.4, 28.4, 29, '#5a6068']];
  // Grogu floating beside the Mandalorian in his pram (near side)
  PT.lg_grogu = [['@hover', [['U', 1.6, 10, 11.4, 2.6, '#c8ccd2'], ['b', 1.6, 10, 12.6, 4.6, 4.6, 0.8, '#9aa0a8'], ['b', 1.6, 10, 13.4, 2.4, 2.4, 2.2, '#8aa86a'], ['b', 1.6, 10, 14.6, 1, 6.2, 0.9, '#8aa86a'],
    ['F', 2.82, 9.3, 9.8, 14.4, 15, '#1a1a1a'], ['F', 2.82, 10.2, 10.7, 14.4, 15, '#1a1a1a'], ['b', 1.4, 10, 12.6, 2.8, 2.8, 1, '#b8a888']]]];
  // the lidless Eye, wreathed in flame, hanging above the Dark Lord (behind)
  PT.lg_saureye = [['@bob', [['*o', -3, 0, 31.5, 3.2, 1.8, '#ff5a10'], ['o', -2.98, 0, 31.5, 2.3, 1.3, '#ffb040'], ['o', -2.96, 0, 31.5, 0.45, 1.5, '#1a0800'], ['*c', -3, -3.4, 31.5, 0.7, '#ff7a1a'], ['*c', -3, 3.4, 31.5, 0.7, '#ff7a1a']]]];
  // a circlet of silver with a star on the brow (near, over the head)
  PT.lg_circlet = [['*F', 4.3, -4.3, 4.3, 23.4, 23.9, '#dff0ff'], ['*S', 4.72, -4.3, 4.3, 23.4, 23.9, '#dff0ff'], ['*c', 4.32, 0, 23.9, 1.1, '#ffffff']];
  // the ruler of Mandalore: a wide crimson cape (behind) and a gilded Mythosaur pauldron (near)
  PT.lg_mandocape = [['b', -3.2, 0, 2, 1, 12.8, 15.4, '#8a1414'], ['b', -2.8, 0, 16.2, 1.8, 12.4, 1.4, '#6a0e0e']];
  PT.lg_mythosaur = [['b', 0, 5.6, 14.8, 4.6, 2.4, 2.8, '#d8b040'], ['S', 6.82, -1, 1, 15.3, 17, '#6a4a10'], ['S', 6.83, -0.4, 0.4, 16.4, 17.4, '#6a4a10']];
  // the eight-pointed star of Chaos, glowing behind the Warmaster (behind)
  const chaosStar = []; for (let i = 0; i < 8; i++) { const t = i * Math.PI / 4, c = Math.cos(t), sn = Math.sin(t); chaosStar.push(['*l', -4.6, 0, 22, -4.6, c * 8.4, 22 + sn * 8.4, '#e8a030', 0.9], ['*c', -4.6, c * 8.8, 22 + sn * 8.8, 0.7, '#ffc050']); }
  PT.lg_chaosstar = chaosStar.concat([['*c', -4.6, 0, 22, 1.6, '#e8a030']]);
  // three rune-stones circling a seer (near)
  PT.lg_runes = [['@hover', [['*b', 3, 8.4, 21, 1.2, 1.2, 1.6, '#7ad8ff'], ['*b', -1.4, 8.8, 26, 1.2, 1.2, 1.6, '#b07aff'], ['*b', 3.6, -7.6, 27, 1.2, 1.2, 1.6, '#7aff9a']]]];
  // Jabba at home: his dais, a hookah and a pot of klatooine paddy frogs
  if (A.VMODEL.jabba) A.VMODEL.lg_jabba = Object.assign({}, A.VMODEL.jabba, { items: [['b', 0, 0, -1.6, 17, 15, 1.6, '#4a3424'], ['F', 8.52, -7.5, 7.5, -1.2, -0.6, '#c8a040']].concat(A.VMODEL.jabba.items,
    [['C', 4, 8, 0, 1.6, 3.4, '#c8a040'], ['C', 4, 8, 3.4, 0.5, 3.6, '#a88030'], ['U', 4, 8, 7.6, 1.1, '#e8c060'], ['l', 4, 8, 5.6, 3.4, 3.4, 12.6, '#5a3a2a', 0.5], ['C', 5, -7, 0, 1.6, 2.4, '#6a8aa8'], ['U', 5, -7, 2.6, 0.7, '#6a9a4a']]) });
})(globalThis.SL = globalThis.SL || {});
