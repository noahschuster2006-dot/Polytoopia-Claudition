/* Other-Verse Legendary skins: each Legendary redresses its whole army as the moment of the story it is named for
   (the Avengers in Quantum Realm suits, the Empire's Death Star crews, Gondor's Citadel Guard, the Imperium's
   Custodes...), gives the Leader the look of that moment, and repaints vehicles and creatures in its scheme.
   Loaded after js/data/verse/champions.js. The new outfit pieces are in js/render/verse/legendary.js.
   LEG[fid] = { d: what changes, troop: patch or (look, def) => patch|null for each trooper, skip: heads left as they are,
                lead: the Leader's patch, veh: patch or [dark, light, amount] for vehicles and creatures,
                kit: { class: [name, look patch|null, description] } for the Legendary's own three troops } */
(function (SL) {
  'use strict';
  const duo = (dark, light, k, ct) => ({ duo: ct ? [dark, light, k, ct] : [dark, light, k] });
  const LEG = {
    avengers: { d: 'The final battle: every Avenger in a white-and-red Quantum Realm suit, and Captain America wielding Mjölnir.',
      troop: { torso: 'lg_quantum', legC: '#eceef2', armC: '#c8202a', bootC: '#c8202a', handC: '#1a1a1e', partsB: null }, skip: /^mv_iron|^mv_hulk/,
      lead: { weapon: 'mjolnir', proj: 'zap', partsN: 'lg_capshield' }, veh: ['#1a2a6a', '#f2e2a0', 0.35],
      kit: { archer: ['Quantum Archer', null, 'A sharpshooter in a Quantum Realm suit, firing trick arrows from five years in the future.'],
        mystic: ['Chaos-Magic Adept', null, 'A sorcerer of raw chaos magic who tears war machines apart in mid-air.'] } },
    thanosrealm: { d: 'The Snap: Thanos\'s whole war host in the navy and gold of the Mad Titan\'s own armour, and Thanos with the finished Gauntlet.',
      troop: duo('#141a48', '#f0c850', 0.8, 2.4), lead: { head: 'mv_thanoshelm', weapon: 'infinity' }, veh: duo('#141a48', '#f0c850', 0.7, 2.4), aura: '#ffd860',
      kit: { assassin: ['Black Order Spear-Witch', null, 'A swift Black Order killer with a three-bladed spear.'], mystic: ['Black Order Glaive-Priest', null, 'A gaunt Black Order zealot with a long glaive.'],
        knight: ['Black Order Juggernaut', null, 'A hulking Black Order brute with a hammer-chain.'] } },
    asgard: { d: 'The Contest of Champions on Sakaar: every Asgardian stripped to a gladiator\'s harness, and Thor fighting with sword and shield.',
      troop: { torso: 'lg_gladiator', armC: 'k', legC: '#6a4428', bootC: '#3a2414', handC: '#6a4428', partsB: null },
      lead: { torso: 'lg_gladiator', armC: 'k', legC: '#6a4428', weapon: 'asgsword', shield: true, partsB: null }, veh: ['#3a2a3a', '#ffa060', 0.35],
      kit: { knight: ['Sakaaran Scrapper', null, 'A scavenger of Sakaar who flies a winged steed into the arena.'], warbeast: ['Arena Wolf', null, 'A monstrous wolf bred for the Grandmaster\'s games.'] } },
    guardians: { d: 'The Kyln breakout: every Guardian in a yellow prison jumpsuit with headphones on, and Star-Lord with his cassette player.',
      troop: L => /^mv_nova/.test(L.head) ? Object.assign({ partsN: 'lg_headphones' }, duo('#4a3008', '#f8e090', 0.55)) : { torso: 'lg_kyln', legC: '#e8b828', armC: '#e8b828', bootC: '#1a1a1e', handC: 'k', partsN: 'lg_headphones' },
      lead: { torso: 'lg_kyln', legC: '#e8b828', armC: '#e8b828', bootC: '#1a1a1e', partsN: 'lg_headphones' }, veh: ['#1a1a2a', '#ffa0e0', 0.3],
      kit: { warrior: ['Kylosian Destroyer', { head: 'mv_rav_bald', skinCol: '#6a7a7a' }, 'A grey-skinned Kylosian warrior with red tattoos, who takes every metaphor literally.'],
        defender: ['Flora Colossus', null, 'A towering tree-being who shields its friends with its own branches.'], assassin: ['Zehoberei Blade', null, 'A green-skinned Zehoberei swordswoman, the deadliest of her kind.'] } },
    latveria: { d: 'Battleworld: every soldier is a Doombot, and the God Emperor sits in white and gold.',
      troop: { head: 'mv_doombot', torso: 'mv_doom', legC: '#8a9098', armC: '#8a9098', bootC: '#5a6068', handC: '#8a9098' },
      lead: Object.assign({ partsB: 'mv_cape_white', weapon: 'doombolt' }, duo('#6a5020', '#f8f2e0', 0.6)), veh: ['#0a2a0a', '#d8c060', 0.4] },
    empire: { d: 'The Death Star\'s own crews: gunners and navy troopers in black helmets, officers in black, and every machine in battle-station grey.',
      troop: L => /^sw_(storm|scout|shore|snow|death|purge)/.test(L.head) ? { head: 'sw_navy', torso: 'sw_navy', legC: '#1a1b1f', armC: '#1a1b1f', bootC: '#111214', handC: '#111214', parts: null, partsN: null }
        : /^sw_officer/.test(L.head) ? Object.assign({ legC: '#1a1b1f', armC: '#1a1b1f' }, duo('#0e0e10', '#3a3c40', 0.8)) : null,
      lead: { partsB: 'lg_throne' }, veh: ['#141416', '#7a7e86', 0.55] },
    rebels: { d: 'The battle of Endor: the strike team in camouflage ponchos and helmets, and Leia in hers.',
      troop: { head: 'sw_endor', torso: 'sw_endor', legC: '#4a5a3a', armC: '#4a5a3a', bootC: '#2a2018', handC: 'k' }, skip: /^sw_(wookiee|ewok|ackbar|yoda|jawa|twilek|rodian|chirrut|jedihood|padawan|luke|obiwan|anakin|mace)/,
      lead: { torso: 'sw_endor', legC: '#4a5a3a', armC: '#4a5a3a' }, veh: ['#1a3a1a', '#d0d8b8', 0.25],
      kit: { glider: ['YT-1300 Light Freighter', null, 'A battered YT-1300 freighter with smuggler\'s compartments and a gun turret on top.'] } },
    hutts: { d: 'A night at Jabba\'s palace: Gamorrean guards with axes in the front rank and Weequay skiff guards with blasters behind.',
      troop: (L, d) => d.rng >= 2 ? { head: 'sw_weequay', torso: 'sw_bounty', legC: '#6a5a4a', armC: '#8a6a4a', bootC: '#3a2a1a', handC: 'k' }
        : { head: 'sw_gamorrean', torso: 'sw_gamorrean', legC: '#4a3a2a', armC: '#6a8a4a', handC: '#6a8a4a', bootC: '#2a2018' },
      lead: { kind: 'lg_jabba' }, veh: ['#3a2a1a', '#e8c070', 0.35],
      kit: { assassin: ['Trandoshan Hunter', { head: 'sw_bossk', torso: 'sw_trando' }, 'A reptilian Trandoshan bounty hunter who tracks by scent.'],
        crossbowman: ['IG-Series Assassin Droid', { head: 'sw_ig88', torso: 'sw_droid' }, 'A rogue assassin droid bristling with weapons.'] } },
    mandalore: { d: 'Under the Darksaber: every warrior in the blue-grey beskar and owl helm of the Nite Owls, and Din Djarin with the black blade, a ruler\'s crimson cape and the gilded Mythosaur on his shoulder.',
      troop: Object.assign({ head: 'sw_nightowl' }, duo('#1e2a44', '#b0c0d8', 0.55)),
      lead: { weapon: 'darksaber', partsB: 'lg_mandocape', partsN: 'lg_mythosaur' }, veh: ['#1a1e2a', '#b0c0d8', 0.35] },
    gondor: { d: 'The Paths of the Dead: every soldier is a pale green oathbreaker of the Dead Men of Dunharrow, sworn to Isildur\'s heir, and Aragorn leads them with Andúril reforged.',
      troop: Object.assign({ ghost: 1, skinCol: '#a8f0c8', partsB: null }, duo('#0a3424', '#c8ffe4', 0.85)), lead: { head: 'lo_elendil', torso: 'lo_tower', legC: '#141418', armC: '#8a8e96', bootC: '#141418', partsB: 'lo_cape_black' },
      veh: Object.assign({ ghost: 1 }, duo('#0a3424', '#c8ffe4', 0.8)), aura: '#7affc0',
      kit: { archer: ['Spectral Archers of the Dead', null, 'The ghosts of Dunharrow\'s archers, whose shafts pass through shields.'] } },
    mordor: { d: 'Before the Black Gate: every orc a Black Uruk of the Morannon in black plate, with the lidless Eye on its shield.',
      troop: (L, d) => Object.assign({ head: 'lo_blackuruk', torso: 'lo_uruk_m', legC: '#1a1616', armC: '#2a2424', bootC: '#141010', handC: '#2a2424' }, d.rng >= 2 ? {} : { partsN: 'lg_eyeshield' }),
      skip: /^lo_(morgul|nazgul|mouth|witchking|troll|ologhai|harad|sauron|gothmog)/, lead: { partsB: 'lg_saureye' }, veh: ['#1a0a0a', '#b06030', 0.4],
      kit: { berserker: ['Morgul Host', null, 'Orcs of Minas Morgul pouring over the walls, mad for blood.'] } },
    erebor: { d: 'The hoard of Thrór: every dwarf in gilded armour, and Thorin cast in gold.',
      troop: duo('#5a3a08', '#ffe27a', 0.6), lead: Object.assign({ head: 'lo_durin' }, duo('#5a3a08', '#ffe27a', 0.7)), veh: ['#5a3a08', '#ffe27a', 0.45] },
    lothlorien: { d: 'The light of Eärendil: every elf in star-silver mail under a white cloak, shining like the star-glass, and Galadriel holding it high.',
      troop: Object.assign({ partsB: 'mv_cape_white' }, duo('#22325a', '#f4f8ff', 0.7, 1.6)), skip: /^lo_(galadriel|elrond|thranduil)/,
      lead: { weapon: 'lo_phial', proj: 'magic', partsN: 'lg_circlet', partsB: 'mv_cape_white' }, veh: duo('#22325a', '#f4f8ff', 0.5, 1.6), aura: '#d8ecff',
      kit: { crossbowman: ['Marchwardens of Helm\'s Deep', null, 'Elven archers who came to the Hornburg to honour an old alliance.'],
        knight: ['Riders of Imladris', null, 'Elf-lords of Rivendell on white horses, shining with an inner light.'], mystic: ['Healers of Imladris', null, 'Elven healers of Rivendell, skilled in the oldest arts.'] } },
    rohan: { d: 'Ride now to ruin: every Rohirrim goes to war on horseback in the helm and mail of the king\'s guard under a green cloak, and Théoden in gold.',
      troop: (L, d) => Object.assign({ head: L.head === 'lo_rohan_hair' ? 'lo_rohan' : L.head === 'lo_rohan' ? 'lo_rohanguard' : L.head, partsB: 'lo_cape_green', legC: '#2a3a20', armC: '#8a8e96', handC: '#4a3220' },
        L.mount || d.id === 'rohan_mystic' || d.id === 'rohan_sapper' ? {} : { mount: d.rng >= 2 ? 'steed_rohan2' : 'steed_rohan' }), skip: /^lo_(eowyn|eomer|theoden)/,
      lead: Object.assign({ weapon: 'lo_herugrim', partsB: 'lo_cape_green' }, duo('#3a2a08', '#f2d060', 0.65, 1.4)), veh: ['#1a3a1a', '#e8c860', 0.3],
      kit: { knight: ['Éored of the East-mark', null, 'A full éored of the East-mark, a hundred spears riding knee to knee.'] } },
    imperium: { d: 'The Emperor\'s own: every warrior a gilded Custodian under a red-crested helm and crimson cloak, and Guilliman in gold.',
      troop: Object.assign({ head: 'lg_custodes', partsB: 'lg_cloak_red' }, duo('#6a4a10', '#f2d070', 0.65)), skip: /^w4_(techpriest|enginseer|cawl|electro|sicarian|skitarii|vanguard)/,
      lead: Object.assign({ weapon: 'w4_emperorsword', partsB: 'lg_cloak_red' }, duo('#6a4a10', '#f2d070', 0.75, 1.4)), veh: ['#6a4a10', '#f2d070', 0.45] },
    orks: { d: 'Red ones go faster: every boy painted Evil Sunz red with a rokkit pack on his back.',
      troop: Object.assign({ partsB: 'lg_exhaust' }, duo('#5a0a08', '#ff6a3a', 0.5)), skip: /^w4_(grot|kroot|shaper|prok)/,
      lead: duo('#5a0a08', '#ff6a3a', 0.35), veh: ['#5a0a08', '#ff6a3a', 0.55] },
    chaos: { d: 'The Black Legion out of the Eye: every traitor in black armour trimmed in gold, the Eye of Horus on the chest.',
      troop: Object.assign({ parts: 'lg_eyehorus' }, duo('#08080c', '#34343c', 0.88)), skip: /^w4_(bloodletter)/, lead: { parts: 'lg_eyehorus', partsB: 'lg_chaosstar' }, veh: ['#08080c', '#34343c', 0.7], aura: '#ffb040',
      kit: { berserker: ['Black Legion Chosen', null, 'Abaddon\'s Chosen, veterans of ten thousand years of the Long War.'] } },
    aeldari: { d: 'The Path of the Warrior: every Aspect Warrior has become an Exarch, lost to the path, with a towering crest and a long war-cloak, and Eldrad casting his runes.',
      troop: { partsB: 'lg_exarch' }, lead: { partsN: 'lg_runes' }, veh: ['#1a1a3a', '#ffa0c0', 0.3] },
    tyranids: { d: 'Hive Fleet Behemoth, the first to come: every organism in deep blue carapace over red flesh.',
      troop: duo('#8a1414', '#3a62c8', 0.8), lead: duo('#8a1414', '#3a62c8', 0.8), veh: ['#8a1414', '#3a62c8', 0.8] },
    greenarmy: { d: 'Hand-painted heroes: every Green soldier painted like a collector\'s figure, with real faces, black boots and gear picked out.',
      troop: { painted: 1, skinCol: '#e0b090', bootC: '#1e1e1a' }, lead: { painted: 1, skinCol: '#e0b090', bootC: '#1e1e1a' }, veh: { painted: 1 },
      kit: { crossbowman: ['Bravo Rocket Squad', null, 'Bravo Company\'s bazooka team: tank-busters of the backyard.'], berserker: ['Bravo Flame Team', null, 'Bravo Company\'s flamethrowers, goggles down and tanks full.'],
        sapper: ['Bravo Sweep Team', null, 'Bravo Company\'s minesweepers, clearing a path through the flower beds.'] } },
    tanarmy: { d: 'Desert storm: every Tan soldier painted for the sandbox, in a boonie hat with a pack on his back.',
      troop: L => Object.assign({ painted: 1, skinCol: '#e8b080', sc: '#6a5030', bootC: '#4a3020' }, L.head === 'ty_helm' ? { head: 'ty_boonie', partsB: 'ty_pack' } : {}), lead: { painted: 1, skinCol: '#e8b080', sc: '#6a5030', bootC: '#4a3020', partsB: 'ty_pack' }, veh: { painted: 1 } },
    bluearmy: { d: 'The Galactic Army: every Blue soldier in a bubble space helmet with a jetpack.',
      troop: { head: 'lg_space', partsB: 'lg_jetpack', c1: '#f0faff' }, lead: { head: 'lg_space', c1: '#f0faff', partsB: 'lg_jetpack' } },
    greyarmy: { d: 'The Old Grey Guard: every Grey soldier in a doughboy\'s flat helmet with a haversack, as in the toy box\'s oldest war.',
      troop: { head: 'lg_brodie', partsB: 'ty_bag' }, lead: { head: 'lg_brodie', partsB: 'ty_bag' } },
  };
  SL.VERSE_LEGEND = LEG;

  // the Legendary's own three troops: generic names (the named characters are champions now) and looks to match
  for (const fid in LEG) {
    const kit = SL.skinKit && SL.skinKit(fid, 5); if (!kit || !LEG[fid].kit) continue;
    for (const cls in LEG[fid].kit) {
      const id = kit[cls], u = id && SL.UNITS[id]; if (!u) continue;
      const [n, patch, desc] = LEG[fid].kit[cls];
      u.name = n; if (desc) u.desc = desc;
      if (patch) { u.look = Object.assign({}, u.look); for (const k in patch) { if (patch[k] === null) delete u.look[k]; else u.look[k] = patch[k]; } }
    }
  }

  // the look of every unit of a faction under its Legendary
  const humanoid = L => !!L.head && L.body !== 'vmodel' && L.body !== 'beast';
  function dress(fid) {
    const D = LEG[fid], f = SL.FACTIONS[fid], out = {};
    const apply = (look, patch) => { const o = Object.assign({}, look, { _r: 1, _own: 1 }); for (const k in patch) { if (patch[k] == null) delete o[k]; else o[k] = patch[k]; } return o; };
    const vehP = D.veh ? (Array.isArray(D.veh) ? duo(D.veh[0], D.veh[1], D.veh[2]) : D.veh) : null;
    const ids = new Set([...Object.values(f.kit), ...Object.values(SL.skinKit(fid, 5) || {}), f.uniqueA && f.uniqueA.id, f.uniqueB && f.uniqueB.id, f.fbUnit && f.fbUnit.id].filter(Boolean));
    for (const id of ids) {
      const def = SL.UNITS[id], L = def && def.look; if (!L || def.champion || def.heroSlot) continue;
      if (humanoid(L) && !(D.skip && D.skip.test(L.head))) { const p = typeof D.troop === 'function' ? D.troop(L, def) : D.troop; if (p) out[id] = apply(L, p); else if (vehP && vehP.duo) out[id] = apply(L, vehP); }
      else if (vehP) out[id] = apply(L, vehP);
    }
    if (D.lead && f.champion && f.champion.look) out[f.champion.id] = apply(f.champion.look, D.lead);
    else if (vehP && f.champion && f.champion.look && f.champion.look.body === 'vmodel') out[f.champion.id] = apply(f.champion.look, vehP);
    return out;
  }
  const prevSkin = SL.getSkin;
  SL.getSkin = function (fid, idx) {
    const sk = prevSkin(fid, idx);
    if ((idx | 0) === 5 && sk && sk.legendary && LEG[fid] && !sk._dressed) { sk.unitLook = Object.assign({}, sk.unitLook || {}, dress(fid)); sk.deco = LEG[fid].deco || []; if (LEG[fid].aura) sk.aura = LEG[fid].aura; if (LEG[fid].name) sk.name = LEG[fid].name; sk._dressed = true; }
    return sk;
  };
  const prevBlurb = SL.skinBlurb;
  SL.skinBlurb = function (fid, idx) {
    if ((idx | 0) === 5 && LEG[fid]) { const k = SL.skinKit(fid, 5); return LEG[fid].d + ' ' + Object.values(k || {}).map(id => SL.UNITS[id].name).join(', ') + ' join the army.'; }
    return prevBlurb(fid, idx);
  };
  if (SL.clearVerseSkins) SL.clearVerseSkins();
})(globalThis.SL = globalThis.SL || {});
