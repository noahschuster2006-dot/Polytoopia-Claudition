/* Other-Verse designs: Toy Soldiers (see js/data/otherverse.js, applyDesign; the format is described in verse/starwars.js).
   The four plastic nations of the Army Men stories, each with the splinter army of its story as its Variant:
     the Green Nation of Sarge and Bravo Company        / Colonel Blintz's Rebels, Greens gone Tan inside a human house
     General Plastro's Tan Republic                      / Operation Vengeance under the masked Lord Malice
     the Blue Nation's spies, smugglers and mercenaries  / the Space Aliens, black-eyed insect soldiers
     the Grey Nation's swamp guerrillas                  / Dr. Madd's Greys, zombies stitched from every army
   Every look is moulded in the army's own plastic; c1..c4 on a look keep their own colour (art_verse.js col). */
(function (SL) {
  'use strict';
  const VD = SL.VERSE_DESIGN = SL.VERSE_DESIGN || {};
  const VP = SL.VERSE_PROJ = SL.VERSE_PROJ || {};
  Object.assign(VP, { ty_aagun: 'bullet' }); // ranged vehicles and throwers by model or weapon
  Object.assign(VP, { ty_m16: 'bullet', ty_bayonet: 'bullet', ty_sniper: 'bullet', ty_m60: 'bullet', ty_thompson: 'bullet', ty_pistol: 'bullet', ty_silencer: 'bullet',
    ty_bazooka: 'shell', ty_m79: 'bombshell', ty_flamer: 'fire', ty_pulse: 'laser', ty_raygun: 'laser', ty_freezeray: 'zap',
    ty_firecracker: 'fire', ty_lighter: 'fire', ty_bottlerocket: 'fire', ty_hypnoray: 'magic', ty_shotgun: 'bullet', ty_napalm: 'fire', ty_rocketpod: 'shell', ty_suppressed: 'bullet',
    ty_disint: 'laser', ty_disint_long: 'laser', ty_raylance: 'laser', ty_spit: 'magic', ty_plasma: 'fire', ty_syringe: 'magic', ty_goolob: 'magic', ty_rocketarm: 'shell', ty_crossbow: 'arrow', ty_blowgun: 'dart' });
  // a plastic soldier: arms, legs and boots all in the moulding, no class gear (the design is the whole look)
  const T = (head, torso, weapon, o) => Object.assign({ head, torso, weapon, noBelt: 1, noSash: 1, legs: 'plain', back: 'none', noCape: 1, legC: 'p', armC: 'p', handC: 'k', bootC: 's', bootH: 1.8 }, o || null);
  const model = (kind, o) => Object.assign({ body: 'vmodel', kind }, o || null);

  // the standard kit of every plastic army: E names the army, H is its home turf
  const kit = (E, H) => ({
    warrior: { look: T('ty_helm', 'ty_fat', 'ty_m16', { partsB: 'ty_pack', small: true }), d: `A ${E} rifleman moulded mid-stride with his M16 levelled: the backbone of every plastic army fighting over ${H}.` },
    archer: { look: T('ty_boonie', 'ty_fat', 'ty_sniper'), ab: ['ambush'], d: `A ${E} sniper in a floppy bush hat with a scoped rifle: one shot from across ${H} and the target tips over.` },
    rider: { look: T('ty_helm', 'ty_fat', 'ty_m16', { mount: 'ty_jeep' }), ab: ['dash'], d: `A ${E} jeep with a machine gun on the back post, bouncing over the lawn at full speed.` },
    spearman: { look: T('ty_helm', 'ty_fat', 'ty_bayonet', { partsB: 'ty_pack', small: true }), ab: ['brace'], d: `A ${E} trooper with his bayonet fixed, the classic charging pose from the bottom of the bucket.` },
    skirmisher: { look: T('ty_helm', 'ty_fat', 'ty_m79', { partsB: 'ty_grenades' }), ab: ['splash'], d: `A ${E} grenadier with a stubby grenade launcher and a belt of spare rounds, lobbing bombs over the flower pots.` },
    scout: { look: T('ty_boonie', 'ty_fat', 'ty_thompson', { partsB: 'ty_pack' }), ab: ['farsight'], d: `A ${E} recon trooper who slips ahead through the long grass and radios back what he sees.` },
    defender: { look: T('ty_helm', 'ty_flak', 'ty_m60', { partsN: 'ty_sandbags' }), ab: ['pin'], d: `A ${E} machine-gunner dug in behind a wall of sandbags, his belt-fed gun pinning anything that moves.` },
    swordsman: { look: T('ty_net', 'ty_fat', 'ty_knife'), ab: ['ambush', 'duelist'], d: `A ${E} commando with face paint and a netted helmet, creeping in close with a fighting knife.` },
    berserker: { look: T('ty_goggles', 'ty_fat', 'ty_flamer', { partsB: 'ty_tanks' }), ab: ['burn'], d: `A ${E} flamethrower with twin tanks on his back: the one plastic soldier everyone else keeps away from.` },
    catapult: { look: model('ty_mortar'), ab: ['splash'], proj: 'bombshell', d: `A ${E} mortar team: one man drops the bombs down the tube while his buddy hands up the next.` },
    knight: { look: model('ty_ltank'), ab: ['trample'], proj: 'shell', d: `A ${E} light tank, small and quick, its short gun and tracks made for racing across ${H}.` },
    mystic: { look: T('ty_medic', 'ty_medic', 'ty_medkit', { partsB: 'ty_bag' }), ab: ['mend'], abx: ['convert'], d: `A ${E} medic with a cross on his helmet and a satchel of bandages, patching up melted and bent soldiers.` },
    herald: { look: T('ty_helm', 'ty_fat', 'ty_m16', { partsB: 'ty_radio' }), ab: ['farsight'], d: `A ${E} radio operator with a backpack set and a whip aerial taller than he is, calling in the next move.` },
    warbeast: { look: model('ty_halftrack'), ab: ['carry'], proj: 'bullet', d: `A ${E} half-track: wheels in front, tracks behind and a machine gunner standing in the back.` },
    crossbowman: { look: T('ty_helm', 'ty_fat', 'ty_bazooka'), ab: ['siege'], d: `A ${E} bazooka man with the tube on his shoulder, the tank-buster of the plastic infantry.` },
    ballista: { n: `${E} Flak Gun`, look: model('ty_aagun'), d: `A ${E} flak gun: twin barrels pointed at the sky behind a ring of sandbags, waiting for the enemy's planes.` },
    sapper: { look: T('ty_headset', 'ty_flak', 'ty_sweeper', { partsB: 'ty_shovel' }), d: `A ${E} minesweeper with headphones on, sweeping the ground for mines and planting a few of his own.` },
    assassin: { look: T('ty_para', 'ty_fat', 'ty_thompson', { partsB: 'ty_chute' }), ab: ['ambush'], d: `A ${E} paratrooper still hanging under his plastic canopy, dropping in behind the enemy lines.` },
    glider: { look: model('ty_huey'), ab: ['carry'], proj: 'bullet', d: `A ${E} Huey helicopter with a door gunner, flying troops over ${H} and strafing as it goes.` },
  });
  // swap a few looks in a kit at once (e.g. every infantryman's head)
  const reHead = (k, head, keys) => { for (const c of keys) if (k[c] && k[c].look && k[c].look.head) k[c].look = Object.assign({}, k[c].look, { head }); return k; };
  const INF = ['warrior', 'archer', 'rider', 'spearman', 'skirmisher', 'scout', 'defender', 'swordsman', 'berserker', 'mystic', 'herald', 'crossbowman', 'sapper', 'assassin'];

  // a look with its own second colours: TP(pal) and MP(pal) make soldier and vehicle looks that carry c1..c4
  const TP = pal => (h, t, w, o) => T(h, t, w, Object.assign({}, pal, o || null));
  const MP = pal => (k, o) => model(k, Object.assign({}, pal, o || null));

  // ============ THE GREEN NATION / COLONEL BLINTZ'S REBELS ============
  {
    const b = kit('Green', 'the backyard'), v = {};
    delete b.warrior;
    Object.assign(b, {
      A: { look: T('ty_helm', 'ty_fat', 'ty_m16', { partsB: 'ty_pack', small: true }), d: 'The plucky Green rifleman, moulded mid-stride with his M16 up: tough, stubborn, and he never leaves a buddy behind in the backyard.' },
      B: { look: model('ty_tank'), proj: 'shell', d: 'A Green tank with a long gun and a tall whip aerial, its commander standing up in the hatch.' },
      S: { look: model('ty_bravo'), proj: 'bullet', d: 'Sarge\'s heroes on one tile: Thick on the machine gun, Riff with the bazooka, Scorch\'s flamethrower, Hoover on the mine detector and Shrap with the grenade launcher.' },
      FB: { look: T('ty_thick', 'ty_thick', 'ty_m60', { big: true }), d: 'Thick of Bravo Company: the biggest plastic soldier in the bucket, crossed ammo belts over his chest and a machine gun he fires from the hip.' },
      CH: { look: T('ty_sarge', 'ty_sarge', 'ty_m16', { partsB: 'ty_pack', hero: true }), d: 'Sergeant Hawk, "Sarge", the toughest plastic soldier ever moulded: square jaw, a bandolier and an M16. He leads Bravo Company from the front for Colonel Grimm and the Green President, and he never melts under fire.' },
    });
    b.archer = { look: T('ty_vikki', 'ty_vikki', 'ty_sniper', { bootH: 2.6 }), ab: ['ambush'], d: 'A graduate of Vikki\'s Sniper School, hair tied back like Vikki Grimm herself, who came over from the Tan to teach the Green how to shoot.' };
    b.herald = { look: T('ty_headset', 'ty_fat', 'ty_m16', { partsB: 'ty_radio' }), ab: ['farsight'], d: 'A Green radio operator patched through to Colonel Grimm\'s headquarters, calling in Bravo Company where it is needed.' };
    b.berserker.d = 'A Green flamethrower in the mould of Scorch: goggles on the helmet, twin tanks on the back, and nobody stands near him.';
    b.sapper.d = 'A Green minesweeper in the mould of Hoover: headphones on, detector out, sweeping a safe path for Bravo Company.';
    b.crossbowman.d = 'A Green bazooka man in the mould of Riff, the bazooka resting on his shoulder: the tank-buster of the backyard.';
    b.catapult.d = 'A Green mortar team in the mould of Shrap, dropping bombs over the flower pots.';
    // Colonel Blintz's Rebels: Greens brainwashed or bought over to the Tan, fighting inside a human house with what they scavenge there
    const B = { c1: '#c8a870', c2: '#d8dce4', c3: '#f0c040', c4: '#d83a2a' }, TB = TP(B), MB = MP(B), arm = { partsN: 'ty_armband' };
    Object.assign(v, {
      A: { look: TB('ty_turncoat', 'ty_turncoat', 'ty_m16', { partsN: 'ty_armband', partsB: 'ty_pack', small: true }), ab: ['sneak'], d: 'A Green rifleman who has gone over to the Tan: still in Green fatigues with the star torn off, a Tan armband and a band of Tan paint round his helmet. He walks straight through the Green lines.' },
      B: { look: MB('ty_cantank'), proj: 'shell', ab: ['fortify'], d: 'A tank built from an upturned soup can on a pair of toy tracks, a drinking straw for a gun. The tin turns most bullets.' },
      S: { look: MB('ty_rctruck'), proj: 'bullet', ab: ['trample', 'dash'], abx: ['guard', 'command'], d: 'A radio-controlled monster truck the rebels found under the sofa: four giant tyres, a whip aerial and a squad of turncoats riding in the back, crushing everything in its path.' },
      FB: { look: TB('ty_hypno', 'ty_thick', 'ty_m60', { big: true, partsN: 'ty_armband' }), ab: ['berserk'], abx: ['guard'], d: 'Bravo Company\'s heavy gunner, captured and brainwashed: spinning eyes, a Tan headband and a machine gun he fires at anyone Blintz points to, without a flicker of fear.' },
      CH: { look: TB('ty_blintz', 'ty_officer', 'ty_hypnoray', { hero: true, partsN: 'ty_armband', partsB: 'ty_loudspeaker' }), ab: ['convert'], abx: ['duelist'], proj: 'magic', d: 'Colonel Blintz, a Green colonel who went Tan after a disfiguring head wound: bandaged, half his face painted Tan, a hypno-ray in his hand and a loudspeaker on his back. Every Green soldier he reaches turns.' },
      archer: { look: TB('ty_turncoat', 'ty_turncoat', 'ty_sniper', arm), ab: ['ambush'], d: 'A turncoat sniper perched on the kitchen counter, picking off his old comrades below.' },
      rider: { look: TB('ty_turncoat', 'ty_turncoat', 'ty_m16', { mount: 'ty_windmouse', partsN: 'ty_armband' }), ab: ['dash', 'trample'], d: 'A rebel riding a wind-up tin mouse, its brass key turning in its back as it skitters across the floorboards.' },
      spearman: { look: TB('ty_turncoat', 'ty_turncoat', 'ty_fork', { partsN: 'ty_armband', small: true }), ab: ['brace', 'pierce'], d: 'A rebel with a kitchen fork for a lance: far longer than any bayonet, and the prongs go straight through.' },
      skirmisher: { look: TB('ty_turncoat', 'ty_turncoat', 'ty_firecracker', { partsB: 'ty_grenades', partsN: 'ty_armband' }), ab: ['splash', 'burn'], d: 'A rebel lobbing lit firecrackers from the drawer of party things: a bang, a flash and a scorched patch of plastic.' },
      scout: { look: TB('ty_turncoat', 'ty_turncoat', 'ty_pistol', { mount: 'ty_racecar', partsN: 'ty_armband' }), ab: ['dash', 'escape'], d: 'A rebel scout at the wheel of a die-cast racing car, zooming across the lino and gone before anyone can aim.' },
      defender: { look: TB('ty_turncoat', 'ty_flak', 'ty_m60', { partsN: 'ty_sponge ty_armband' }), ab: ['pin', 'fortify'], d: 'A rebel gunner dug in behind a kitchen sponge: soft, but it soaks up bullets like water.' },
      swordsman: { look: TB('ty_turncoat', 'ty_turncoat', 'ty_pencil', arm), ab: ['ambush', 'duelist'], d: 'A rebel commando with a sharpened pencil as long as he is: one jab and the target is skewered.' },
      berserker: { look: TB('ty_hypno', 'ty_turncoat', 'ty_lighter', arm), ab: ['burn', 'berserk'], d: 'A brainwashed rebel with a disposable lighter flicked on, walking into the fire without blinking. Plastic melts.' },
      catapult: { look: MB('ty_mousetrap'), ab: ['splash'], proj: 'bombshell', d: 'A sprung wooden mousetrap with a bottle cap on its bar, flinging marbles over the furniture.' },
      knight: { look: MB('ty_tintank'), ab: ['trample'], proj: 'shell', d: 'A tin wind-up tank from the toy shelf, its key turning as it rattles forward with sparks in its gun.' },
      mystic: { look: TB('ty_hypno', 'ty_labcoat', 'ty_hypnoray', arm), ab: ['convert'], abx: ['mend'], proj: 'magic', d: 'One of Blintz\'s brainwashers with a hypno-ray: the spinning spiral turns a Green soldier into a rebel.' },
      herald: { look: TB('ty_turncoat', 'ty_turncoat', 'ty_megaphone', { partsB: 'ty_loudspeaker', partsN: 'ty_armband' }), ab: ['command', 'terror'], d: 'Blintz\'s propagandist with a megaphone and a loudspeaker on his back, shouting the Colonel\'s lies across the living room.' },
      warbeast: { look: MB('ty_skate'), ab: ['carry', 'dash'], proj: 'bullet', d: 'A roller skate with a squad of rebels riding inside the boot, rolling at speed down the hallway.' },
      crossbowman: { look: TB('ty_turncoat', 'ty_turncoat', 'ty_bottlerocket', arm), ab: ['siege', 'burn'], d: 'A rebel with a bottle rocket on its stick: light the fuse, point it at the bunker and stand well back.' },
      ballista: { look: MB('ty_stapler'), ab: ['pierce'], proj: 'bullet', d: 'A desk stapler propped on sandbags, firing staples that punch through any armour.' },
      sapper: { look: MB('ty_dozer'), ab: ['fortify'], abx: ['explode'], d: 'A toy bulldozer with its blade down, pushing up walls of crumbs and dust for the rebels to hide behind.' },
      assassin: { look: TB('ty_turncoat', 'ty_turncoat', 'ty_thompson', { partsB: 'ty_umbrella', partsN: 'ty_armband' }), ab: ['ambush'], d: 'A rebel paratrooper floating down under a cocktail umbrella from the top of the fridge.' },
      glider: { look: MB('ty_paperplane'), ab: ['sneak'], proj: 'bullet', d: 'A rebel lying flat on a folded paper plane, gliding silently over the Green lines.' },
    });
    VD.greenarmy = { base: b, variant: v };
  }

  // ============ THE TAN REPUBLIC / OPERATION VENGEANCE ============
  {
    const b = kit('Tan', 'the sandbox'), v = {};
    delete b.warrior;
    Object.assign(b, {
      A: { look: T('ty_helm', 'ty_fat', 'ty_m16', { small: true }), d: 'A Tan grunt, one of thousands poured from General Plastro\'s moulds: not much alone, unstoppable in a swarm across the sandbox.' },
      B: { look: model('ty_howitzer'), proj: 'shell', d: 'A Tan howitzer with a split trail and an armour shield, its crew shelling the enemy from behind the sand dunes.' },
      S: { look: model('ty_giant'), proj: 'shell', d: 'Plastro\'s Giant Tank: a double-turreted monster with twin long guns, the general\'s flag flying from its aerial.' },
      FB: { look: model('ty_heavy'), proj: 'shell', d: 'A big Tan heavy tank from the Sandbox Depot, shelling cities two tiles away.' },
      CH: { look: T('ty_plastro', 'ty_plastro', 'ty_baton', { hero: true, big: true }), d: 'General Plastro, dictator of the Tan Republic: peaked cap, dark glasses, a moustache, a cigar and a chest full of medals he mostly gave himself. He will not stop at the Plastic World; the Real World is next.' },
    });
    b.herald = { n: 'Tan Officer', look: T('ty_cap', 'ty_officer', 'ty_pistol'), ab: ['command'], d: 'A Tan officer in a peaked cap, pistol in hand, driving the grunts forward on Plastro\'s orders.' };
    b.sapper = { n: 'Tan Gas Trooper', look: T('ty_gasmask', 'ty_flak', 'ty_m79', { partsB: 'ty_grenades' }), ab: ['poison'], abx: ['explode'], proj: 'bombshell', d: 'A Tan gas trooper: a gas mask, a canister launcher and a cloud that leaves the enemy choking.' };
    b.warbeast.d = 'A Tan half-track grinding through the sand, a gunner in the back and more grunts packed in behind him.';
    b.assassin.d = 'A Tan paratrooper dropped from one of Plastro\'s planes, landing behind the enemy lines under a plastic canopy.';
    // Operation Vengeance: the Tan who fight on under the masked Lord Malice (black armour, red V, skull masks)
    const P = { c1: '#4a8a2a', c2: '#d82a1a', c3: '#2a2a2e', c4: '#2a2a2e' }, TV = TP(P), MV = MP(P);
    Object.assign(v, {
      A: { look: TV('ty_vmask', 'ty_vengeance', 'ty_m16', { small: true }), ab: ['berserk'], d: 'A Vengeance trooper: Tan plastic under black armour, a skull balaclava with red lenses and a red V on his chest. He fights for revenge, not for Plastro.' },
      B: { look: MV('ty_vrocket'), proj: 'shell', ab: ['splash'], d: 'A Vengeance rocket battery: a wheeled box of rockets with a red stripe, ripple-firing into the Green lines.' },
      S: { look: MV('ty_spider'), proj: 'shell', ab: ['terror', 'creep'], abx: ['trample'], d: 'Malice\'s Iron Spider: an armoured body on eight jointed legs that climbs over anything, red eyes glowing and a cannon on its back.' },
      FB: { look: MV('ty_flametank'), proj: 'fire', ab: ['burn'], abx: ['siege'], d: 'A Vengeance flame tank, black-skirted and spiked, a flamethrower in place of a gun and two fuel tanks on its back.' },
      CH: { look: TV('ty_malice', 'ty_malice', 'ty_shotgun', { hero: true, big: true, partsN: 'ty_mclaw', partsB: 'ty_cape' }), ab: ['terror', 'rebirth'], abx: ['tribute', 'guard'], d: 'Lord Malice, behind an iron mask with red eye-slits: secretly Major Gooding, Sarge\'s old squad leader, left for dead by the sink and rebuilt in Tan plastic. A seam of the old Green still shows at his neck. Strike him down and he rises again.' },
      archer: { look: TV('ty_vhood', 'ty_vengeance', 'ty_suppressed'), ab: ['ambush', 'pierce'], d: 'A Vengeance marksman in a hood and night-vision goggles with a silenced rifle.' },
      rider: { look: TV('ty_vmask', 'ty_vengeance', 'ty_m16', { mount: 'ty_vbike' }), ab: ['dash', 'escape'], d: 'A Vengeance attack bike with a gun on its sidecar, roaring in for a hit and away again.' },
      spearman: { look: TV('ty_vgas', 'ty_vengeance', 'ty_baton', { partsN: 'ty_riot' }), ab: ['brace', 'guard'], d: 'A Vengeance riot trooper behind a black shield painted with a red V, a baton in hand.' },
      skirmisher: { look: TV('ty_vgas', 'ty_vengeance', 'ty_napalm', { partsB: 'ty_grenades' }), ab: ['splash', 'burn'], d: 'A Vengeance grenadier firing napalm rounds that leave the target burning.' },
      scout: { look: TV('ty_vhood', 'ty_vengeance', 'ty_silencer'), ab: ['stealth', 'sneak'], d: 'A Vengeance stalker in a black hood and night-vision goggles, slipping unseen through the Green lines.' },
      defender: { look: TV('ty_vmask', 'ty_vengeance', 'ty_shotgun', { partsN: 'ty_riot' }), ab: ['guard', 'fortify'], d: 'A Vengeance shield wall: black riot shields locked together, shotguns poking through the gaps.' },
      swordsman: { look: TV('ty_vmask', 'ty_vengeance', 'ty_machete', { big: true }), ab: ['berserk', 'duelist'], d: 'A hulking Vengeance executioner with a machete, sent wherever Malice wants a Green soldier gone.' },
      berserker: { look: TV('ty_vgas', 'ty_vengeance', 'ty_flamer', { partsB: 'ty_tanks' }), ab: ['burn', 'martyr'], d: 'A Vengeance torch trooper with a gas mask and twin fuel tanks. When he falls, the tanks go up with him.' },
      catapult: { look: MV('ty_vmortar'), ab: ['splash'], proj: 'bombshell', d: 'A Vengeance mortar team in skull masks, dropping shells from behind the drainpipes.' },
      knight: { look: MV('ty_vtank'), ab: ['trample'], proj: 'shell', d: 'A Vengeance assault tank with a spiked dozer skirt and a red V on its turret.' },
      mystic: { look: TV('ty_vgas', 'ty_labcoat', 'ty_wrench', { partsB: 'ty_bag' }), ab: ['mend', 'raise'], abx: ['convert'], d: 'A Vengeance rebuilder with a wrench: he patches up the wounded, and the soldiers his side defeats are melted down and rebuilt as Vengeance troops.' },
      herald: { look: TV('ty_vmask', 'ty_vengeance', 'ty_m16', { partsB: 'ty_vbanner' }), ab: ['command', 'terror'], d: 'A Vengeance zealot carrying Malice\'s black banner with its red V, driving the troops on in his name.' },
      warbeast: { look: MV('ty_apc'), ab: ['carry'], proj: 'bullet', d: 'An eight-wheeled Vengeance armoured car with a gun turret, carrying a squad in its belly.' },
      crossbowman: { look: TV('ty_vmask', 'ty_vengeance', 'ty_rocketpod'), ab: ['siege', 'splash'], d: 'A Vengeance rocket trooper with a four-tube launcher on his shoulder.' },
      ballista: { look: MV('ty_missile'), ab: ['pierce', 'siege'], proj: 'shell', d: 'A Vengeance missile battery with two big missiles on a launch rail.' },
      sapper: { look: TV('ty_vgas', 'ty_vengeance', 'ty_detonator', { partsB: 'ty_charges' }), ab: ['explode'], d: 'A Vengeance demolitionist with a pack of charges and a plunger detonator. When he goes, he takes the bunker with him.' },
      assassin: { look: TV('ty_vhood', 'ty_vengeance', 'ty_knife', { partsB: 'ty_chute' }), ab: ['stealth', 'ambush'], d: 'A Vengeance hunter dropped behind the lines at night, sent to find Sarge.' },
      glider: { look: MV('ty_vgunship'), ab: ['skyshot'], proj: 'bullet', d: 'A black Vengeance attack gunship with stub wings and rocket pods, a red V on its nose.' },
    });
    VD.tanarmy = { base: b, variant: v };
  }

  // ============ THE BLUE NATION / THE SPACE ALIENS ============
  {
    const b = kit('Blue', 'the bathtub'), v = {};
    delete b.scout; // the Blue Spy is the scout
    const U = { c1: '#c8a870', c4: '#c83a2a' }, TU = TP(U), MU = MP(U);
    Object.assign(b, {
      A: { look: TU('ty_fedora', 'ty_spy', 'ty_silencer'), d: 'A Blue spy in a hat and dark glasses with a silenced pistol: unseen until he strikes, and every hit lines his pockets.' },
      B: { look: TU('ty_bala', 'ty_spy', 'ty_detonator', { partsB: 'ty_charges' }), d: 'A Blue saboteur in a balaclava with a pack of charges: he slips into a city, wires it, and goes up with it if he must.' },
      S: { look: MU('ty_spytruck'), proj: 'bullet', d: 'Brigitte\'s Mobile Command: a box truck with a radar dish turning on its roof, a listening post on wheels that sees the whole board and directs every Blue agent near it.' },
      FB: { look: MU('ty_mercheli'), proj: 'bullet', d: 'A Blue mercenary gunship: it flies for whoever pays, and every kill fills the war chest.' },
      CH: { look: TU('ty_brigitte', 'ty_brigitte', 'ty_pistol', { hero: true }), d: 'Brigitte Bleu, the Blue Nation\'s spymaster: a bobbed haircut under a tilted cap, a pistol, and a plan three moves ahead. She has worked for Plastro, and she will work for anyone else who pays more.' },
      warrior: { n: 'Blue Mercenary', look: TU('ty_merc', 'ty_merc', 'ty_m16'), ab: ['plunder'], d: 'A Blue mercenary in a beret and shades with a vest full of pouches: he fights for pay, and loots every soldier he beats.' },
      archer: { n: 'Blue Hired Gun', look: TU('ty_shades', 'ty_merc', 'ty_suppressed'), ab: ['ambush'], d: 'A Blue hired gun with a silenced rifle and an earpiece, paid by the target.' },
      rider: { n: 'Blue Smuggler Jeep', look: TU('ty_shades', 'ty_suit', 'ty_thompson', { mount: 'ty_smugjeep' }), ab: ['dash', 'escape'], d: 'A Blue smuggler in a suit at the wheel of a jeep loaded with crates, racing contraband across the board.' },
      spearman: { look: TU('ty_merc', 'ty_merc', 'ty_bayonet'), ab: ['brace'], d: 'A Blue bayonet mercenary, contracted to hold the line until the money runs out.' },
      skirmisher: { look: TU('ty_merc', 'ty_merc', 'ty_m79', { partsB: 'ty_grenades' }), ab: ['splash'], d: 'A Blue mercenary grenadier lobbing bombs over the bathtub rim.' },
      defender: { n: 'Blue Bodyguard', look: TU('ty_shades', 'ty_suit', 'ty_m60', { partsN: 'ty_briefcase' }), ab: ['guard'], d: 'A Blue bodyguard in a suit and sunglasses, a machine gun in one hand and the boss\'s briefcase in the other.' },
      swordsman: { n: 'Blue Knife Agent', look: TU('ty_bala', 'ty_spy', 'ty_knife'), ab: ['ambush', 'duelist', 'stealth'], d: 'A Blue agent in a balaclava with a knife, sent to settle a contract quietly.' },
      berserker: { look: TU('ty_merc', 'ty_merc', 'ty_flamer', { partsB: 'ty_tanks' }), ab: ['burn'], d: 'A Blue mercenary flamethrower, hired to burn out whatever the client wants gone.' },
      mystic: { n: 'Blue Double Agent', look: TU('ty_fedora', 'ty_double', 'ty_pistol'), ab: ['convert'], abx: ['mend'], d: 'A Blue double agent: Blue on one side of his coat, Tan on the other. He turns enemy soldiers with promises and payment.' },
      herald: { n: 'Blue Codebreaker', look: TU('ty_headset', 'ty_suit', 'ty_pistol', { partsB: 'ty_radio' }), ab: ['farsight'], d: 'A Blue codebreaker with headphones on, listening to every army\'s radio at once.' },
      warbeast: { n: 'Blue Smugglers\' Truck', look: MU('ty_smugtruck'), ab: ['carry', 'plunder'], proj: 'bullet', d: 'A canvas-topped smugglers\' lorry packed with crates: it carries troops, and contraband, wherever the money is.' },
      sapper: { n: 'Blue Safecracker', look: TU('ty_bala', 'ty_spy', 'ty_drill', { partsB: 'ty_crates' }), ab: ['sneak', 'drain'], d: 'A Blue safecracker with a drill and a stack of stolen crates: he breaks into the enemy\'s strongroom and leaves with their stars.' },
      assassin: { look: T('ty_beret', 'ty_fat', 'ty_thompson', { partsB: 'ty_chute' }), ab: ['ambush'], d: 'A Blue paratrooper dropped behind the lines on a contract.' },
      glider: { n: 'Blue Spy Plane', look: MU('ty_spyplane'), ab: ['farsight'], abx: ['carry'], proj: 'bullet', d: 'A long-winged Blue spy plane with a camera in its nose, photographing every army from high above.' },
    });
    // the Space Aliens: giant orange insect soldiers with black eyes and disintegrators (1: eye black, 2: the glow, 3: a glint)
    const AL = { c1: '#0c0c10', c2: '#7aff4a', c3: '#f4f4f4' }, TA = TP(AL), MA = MP(AL);
    Object.assign(v, {
      A: { look: TA('ty_bug_ant', 'ty_chitin', 'ty_disint'), ab: ['stealth', 'farsight'], abx: ['drain'], d: 'An alien spy with antennae as long as its body, feeling out every plastic soldier for miles. It is never seen until its disintegrator fires.' },
      B: { look: TA('ty_mantis', 'ty_chitin', 'ty_scythe', { partsB: 'ty_bugwings' }), ab: ['stealth', 'poison'], abx: ['explode', 'siege'], d: 'An alien mantis stalker with a triangular head and a poisoned claw, folding its wings to creep up unseen.' },
      S: { look: MA('ty_bugwalker'), proj: 'laser', ab: ['terror', 'splash'], abx: ['farsight', 'command'], d: 'The Overlord\'s Walker: a giant insect head on three long legs, its huge black eyes sweeping the board and a disintegrator beam burning everything in a ring.' },
      FB: { look: MA('ty_bugsaucer'), proj: 'laser', ab: ['swarm'], abx: ['plunder'], d: 'An alien swarm-saucer, a ribbed organic disc ringed with glowing lights: it fights hardest alongside its own kind.' },
      CH: { look: TA('ty_overlord', 'ty_chitin_big', 'ty_disint_long', { hero: true, big: true, partsB: 'ty_pheromone' }), ab: ['terror', 'regen'], abx: ['convert', 'escape'], proj: 'laser', d: 'The Alien Overlord: a crested insect giant with a third glowing eye, four arms and a long disintegrator. It heals by the turn, and plastic soldiers freeze at the sight of it.' },
      warrior: { look: TA('ty_bug', 'ty_chitin', 'ty_disint', { small: true }), ab: ['swarm'], d: 'An alien drone with big black eyes, extra arms and a bulbous disintegrator, one of hundreds pouring out of the crashed saucer.' },
      archer: { look: TA('ty_bug', 'ty_chitin', 'ty_disint_long'), ab: ['pierce'], d: 'An alien with a long-barrelled disintegrator whose beam cuts through cover.' },
      rider: { look: TA('ty_bug', 'ty_chitin', 'ty_disint', { mount: 'ty_hopper' }), ab: ['dash', 'creep'], d: 'An alien riding a giant grasshopper that leaps over walls and water alike.' },
      spearman: { look: TA('ty_bug', 'ty_chitin', 'ty_stinger'), ab: ['brace', 'poison'], d: 'An alien with a barbed stinger-lance dripping with poison.' },
      skirmisher: { look: TA('ty_bug_spit', 'ty_chitin', 'ty_spit'), ab: ['poison', 'splash'], d: 'An alien spitter with heavy mandibles, spraying acid over everyone nearby.' },
      defender: { look: TA('ty_bug', 'ty_chitin_big', 'ty_claw', { partsN: 'ty_carapace' }), ab: ['guard', 'fortify'], d: 'An alien carapace guard holding up a shield grown from a shed shell.' },
      swordsman: { look: TA('ty_mantis', 'ty_chitin', 'ty_scythe'), ab: ['duelist'], d: 'An alien blade-arm, a mantis with a scythe of a claw that never misses up close.' },
      berserker: { look: TA('ty_bug', 'ty_chitin', 'ty_plasma', { partsB: 'ty_pheromone' }), ab: ['burn', 'berserk'], d: 'An alien plasma burner with a glowing tank on its back, setting the plastic alight.' },
      catapult: { look: MA('ty_sporemortar'), ab: ['splash', 'poison'], proj: 'magic', d: 'A living alien mortar that coughs up poison spores over the enemy.' },
      knight: { look: MA('ty_beetle'), ab: ['trample'], proj: 'laser', d: 'An alien beetle tank: a great armoured beetle with a disintegrator for a horn.' },
      mystic: { look: TA('ty_bug_ant', 'ty_chitin', 'ty_spit', { partsB: 'ty_pheromone' }), ab: ['regen', 'mend'], d: 'An alien brood tender with glowing pheromone sacs that knit its kin\'s wounds back together.' },
      herald: { look: TA('ty_bug_ant', 'ty_chitin', 'ty_claw', { partsB: 'ty_pheromone' }), ab: ['command', 'swarm'], d: 'An alien hive caller, its antennae twitching as it calls the swarm in.' },
      warbeast: { look: MA('ty_crawler'), ab: ['carry', 'creep'], d: 'An alien crawler, a centipede of plates carrying a brood of drones over any ground.' },
      crossbowman: { look: TA('ty_bug', 'ty_chitin', 'ty_raylance'), ab: ['siege', 'pierce'], d: 'An alien ray lancer with a long lance of a gun built for cracking bunkers.' },
      ballista: { look: MA('ty_sporecannon'), ab: ['splash'], proj: 'magic', d: 'An alien spore cannon, a ribbed living barrel that lobs glowing pods.' },
      sapper: { look: TA('ty_bug_spit', 'ty_chitin', 'ty_digclaw'), ab: ['sneak', 'creep'], abx: ['explode'], d: 'An alien burrower with digging claws, tunnelling under the lines.' },
      assassin: { look: TA('ty_bug', 'ty_chitin', 'ty_disint', { partsB: 'ty_bugwings' }), ab: ['ambush'], d: 'An alien pod-dropper on gauzy wings, dropping behind the lines out of the night sky.' },
      glider: { look: MA('ty_alsaucer'), ab: ['skyshot'], proj: 'laser', d: 'A small alien bug-saucer with dangling feelers, firing down from above.' },
    });
    VD.bluearmy = { base: b, variant: v };
  }

  // ============ THE GREY NATION / DR. MADD'S GREYS ============
  {
    const b = kit('Grey', 'the swamp'), v = {};
    delete b.warrior;
    const G = { c4: '#c83a2a' }, TG = TP(G), MG = MP(G);
    Object.assign(b, {
      A: { look: TG('ty_bandana', 'ty_swamp', 'ty_m16', { partsB: 'ty_reeds' }), d: 'A Grey swamp guerrilla with a headband and mud on his face, reeds stuck in his pack: he waits in the water and strikes from the reeds.' },
      B: { look: TG('ty_ghillie', 'ty_ghillie', 'ty_bazooka'), proj: 'shell', d: 'A Grey tank-hunter under a ghillie cloak of reeds with a bazooka, invisible until the tank is already burning.' },
      S: { look: MG('ty_monitor'), proj: 'shell', d: 'The Grey River Monitor: a low armoured gunboat with a turret and a rail full of reeds, as happy on the water as it is grinding through the mud.' },
      FB: { look: MG('ty_airboat'), proj: 'bullet', d: 'A Grey airboat with a great caged fan behind the driver, skimming over the swamp water and mud alike.' },
      CH: { look: TG('ty_slate', 'ty_slate', 'ty_m16', { hero: true }), d: 'Marshal Slate, the last marshal of the Grey Nation, in an old greatcoat gone soft in the swamp, an eyepatch and a great moustache. Too proud to take anyone\'s help, too stubborn to lose.' },
      archer: { n: 'Grey Reed Sniper', look: TG('ty_ghillie', 'ty_ghillie', 'ty_sniper'), ab: ['ambush', 'stealth'], d: 'A Grey sniper under a ghillie of reeds, hidden in the swamp grass.' },
      rider: { n: 'Grey Marsh Buggy', look: TG('ty_bandana', 'ty_swamp', 'ty_m16', { mount: 'ty_marshbuggy' }), ab: ['dash', 'swim'], d: 'A Grey marsh buggy on balloon tyres that floats across the swamp as easily as it rolls.' },
      spearman: { n: 'Grey Bamboo Spearman', look: TG('ty_bandana', 'ty_swamp', 'ty_bamboo'), ab: ['brace', 'ambush'], d: 'A Grey guerrilla with a sharpened bamboo spear, waiting in the reeds for the enemy to come to him.' },
      skirmisher: { look: TG('ty_reedhat', 'ty_swamp', 'ty_m79', { partsB: 'ty_grenades' }), ab: ['splash'], d: 'A Grey grenadier in a reed-stuck bush hat, lobbing bombs out of the mangroves.' },
      scout: { n: 'Grey Frogman', look: TG('ty_snorkel', 'ty_swamp', 'ty_knife'), ab: ['swim', 'sneak'], d: 'A Grey frogman in a diving mask and snorkel who slips through the water under the enemy\'s nose.' },
      defender: { n: 'Grey Log-Bunker Gunner', look: TG('ty_reedhat', 'ty_flak', 'ty_m60', { partsN: 'ty_logs' }), ab: ['pin', 'fortify'], d: 'A Grey gunner behind a breastwork of cut logs, his machine gun pinning anyone who tries the causeway.' },
      swordsman: { n: 'Grey Machete Raider', look: TG('ty_bandana', 'ty_swamp', 'ty_machete'), ab: ['ambush', 'duelist'], d: 'A Grey raider with a machete who cuts his way through the reeds and anything standing in them.' },
      berserker: { look: TG('ty_ghillie', 'ty_swamp', 'ty_flamer', { partsB: 'ty_tanks' }), ab: ['burn'], d: 'A Grey flamethrower who burns the enemy out of the swamp grass.' },
      catapult: { n: 'Grey Bamboo Mortar', look: MG('ty_bmortar'), ab: ['splash'], proj: 'bombshell', d: 'A mortar made from a length of bamboo, its crew in bush hats firing from under the trees.' },
      knight: { n: 'Grey Swamp Tank', look: MG('ty_swamptank'), ab: ['trample'], proj: 'shell', d: 'A Grey light tank plastered with mud and reeds, hidden in the swamp until it fires.' },
      herald: { look: T('ty_reedhat', 'ty_swamp', 'ty_m16', { partsB: 'ty_radio' }), ab: ['farsight'], d: 'A Grey radio man in a reed-stuck hat, passing the word from swamp to swamp.' },
      warbeast: { n: 'Grey Swamp Tractor', look: MG('ty_lvt'), ab: ['carry', 'swim'], proj: 'bullet', d: 'A boat-shaped Grey swamp tractor on tracks, carrying a squad across water and mud alike.' },
      crossbowman: { n: 'Grey Silent Crossbowman', look: TG('ty_reedhat', 'ty_swamp', 'ty_crossbow'), ab: ['ambush'], d: 'A Grey guerrilla with a crossbow: no flash, no bang, and the enemy never knows where the bolt came from.' },
      ballista: { n: 'Grey Hidden Gun', look: MG('ty_hiddengun'), ab: ['ambush', 'pierce'], proj: 'shell', d: 'A Grey field gun under a camouflage net stuck with reeds, its crew watching through binoculars.' },
      sapper: { n: 'Grey Trap-Setter', look: TG('ty_bandana', 'ty_swamp', 'ty_shovel', { partsB: 'ty_net' }), ab: ['pin'], d: 'A Grey trap-setter with a shovel, a coiled net and a spring trap, turning every path into a snare.' },
      assassin: { n: 'Grey Reed Stalker', look: TG('ty_ghillie', 'ty_ghillie', 'ty_blowgun'), ab: ['stealth', 'poison'], d: 'A Grey stalker in a ghillie of reeds with a blowgun of poisoned darts.' },
      glider: { n: 'Grey Autogyro', look: MG('ty_gyro'), ab: ['farsight'], abx: ['carry'], proj: 'bullet', d: 'A Grey autogyro with a free-spinning rotor and a pusher propeller, spotting over the swamp.' },
    });
    // Dr. Madd's Greys: zombies stitched from four armies' plastic (1 green, 2 tan, 3 blue, 4 red), with tan legs
    const Z = { c1: '#4a8a2a', c2: '#c8a870', c3: '#2a5ab0', c4: '#c83a2a', legC: '2' }, TZ = TP(Z), MZ = MP(Z);
    Object.assign(v, {
      A: { look: TZ('ty_zombie1', 'ty_stitched', 'ty_m16'), ab: ['rebirth'], abx: ['swim', 'ambush'], d: 'A patchwork zombie: half a Green helmet stitched to half a Tan one, a Blue cheek, a Red patch and bolts in its neck. Knock it down and it gets back up in a city.' },
      B: { look: TZ('ty_zombie3', 'ty_stitched', 'ty_rocketarm'), ab: ['siege'], abx: ['ambush', 'stealth'], proj: 'shell', d: 'A zombie with a bazooka stitched on where its arm used to be.' },
      S: { look: MZ('ty_frankentank'), ab: ['regen', 'terror'], abx: ['swim'], proj: 'shell', d: 'The Frankentank: a monster tank sewn together from a Green hull, a Tan deck and a Blue turret, a lightning rod crackling on top. It mends itself every turn.' },
      FB: { look: MZ('ty_stitchwagon'), ab: ['raise'], abx: ['swim'], proj: 'bullet', d: 'Madd\'s Stitch-Wagon: an ambulance sewn from three vans with its cross crossed out. It collects the fallen, and the soldiers it kills come back as Madd\'s zombies.' },
      CH: { look: TZ('ty_madd', 'ty_madd', 'ty_syringe', { hero: true, partsB: 'ty_vials' }), ab: ['raise', 'mend'], abx: ['ambush', 'swim'], proj: 'magic', d: 'Dr. Madd, the mad Grey scientist: wild hair, goggles, a stained lab coat and a giant syringe of glowing serum. The soldiers he defeats rise again as his zombies, and his own he stitches back together.' },
      archer: { look: TZ('ty_cyclops', 'ty_stitched', 'ty_sniper'), ab: ['pierce'], d: 'A cyclops zombie sniper with one great lens sewn into the middle of its face.' },
      rider: { look: TZ('ty_zombie2', 'ty_stitched', 'ty_hook', { mount: 'ty_hound' }), ab: ['dash', 'poison'], d: 'A zombie riding a hound stitched together from four plastic dogs.' },
      spearman: { look: TZ('ty_zombie3', 'ty_stitched', 'ty_bamboo'), ab: ['brace', 'unyielding'], d: 'A stitched zombie with a spear, too dead to feel the hits.' },
      skirmisher: { look: TZ('ty_zombie2', 'ty_stitched', 'ty_goolob', { partsB: 'ty_vials' }), ab: ['poison', 'splash'], d: 'A zombie lobbing flasks of glowing coloured serum.' },
      scout: { look: TZ('ty_hunch', 'ty_stitched', 'ty_syringe'), ab: ['sneak', 'poison'], d: 'A hunched serum runner, scuttling between the lines with a syringe.' },
      defender: { look: TZ('ty_zombie1', 'ty_stitched', 'ty_m60', { partsN: 'ty_door' }), ab: ['guard', 'unyielding'], d: 'A zombie holding up a door torn off its hinges as a shield.' },
      swordsman: { look: TZ('ty_zombie2', 'ty_stitched', 'ty_hook'), ab: ['berserk'], d: 'A zombie with a hook for a hand, swinging wildly at anything in reach.' },
      berserker: { look: TZ('ty_zombie3', 'ty_bomber', 'ty_detonator'), ab: ['explode'], abx: ['burn'], d: 'A zombie bomber with a vest of dynamite, shambling into the enemy before it goes off.' },
      catapult: { look: MZ('ty_goomortar'), ab: ['poison', 'splash'], proj: 'magic', d: 'A mortar that lobs bubbling shells of coloured serum.' },
      knight: { look: MZ('ty_ftankjr'), ab: ['regen'], proj: 'shell', d: 'A little Frankentank sewn from two broken tanks, its lightning rod crackling.' },
      mystic: { look: TZ('ty_hunch', 'ty_stitched', 'ty_syringe', { partsB: 'ty_hump' }), ab: ['raise'], abx: ['convert'], d: 'Madd\'s hunchbacked lab assistant with a syringe: the soldiers his side defeats rise as zombies.' },
      herald: { look: TZ('ty_zombie1', 'ty_stitched', 'ty_megaphone', { partsB: 'ty_loudspeaker' }), ab: ['command', 'terror'], d: 'A cult preacher shouting Madd\'s gospel through a megaphone.' },
      warbeast: { look: MZ('ty_behemoth'), ab: ['trample', 'regen'], d: 'A patchwork behemoth stitched from four armies\' plastic, twice the height of any soldier.' },
      crossbowman: { look: TZ('ty_zombie1', 'ty_stitched', 'ty_bazooka'), ab: ['siege'], d: 'A zombie with a bazooka on its shoulder.' },
      ballista: { look: MZ('ty_tesla'), ab: ['splash'], proj: 'zap', d: 'A Tesla coil of copper rings on a lab bench, throwing lightning across the board.' },
      sapper: { look: TZ('ty_hunch', 'ty_stitched', 'ty_shovel'), ab: ['sneak'], abx: ['explode'], d: 'A grave digger with a shovel, looking for spare parts.' },
      assassin: { look: TZ('ty_zombie3', 'ty_stitched', 'ty_knife', { partsB: 'ty_chute' }), ab: ['ambush', 'stealth'], d: 'A stitched stalker dropping in by parachute.' },
      glider: { look: MZ('ty_batglider'), ab: ['terror'], proj: 'magic', d: 'A zombie hanging under bat-wings of patchwork plastic.' },
    });
    VD.greyarmy = { base: b, variant: v };
  }
})(globalThis.SL = globalThis.SL || {});
