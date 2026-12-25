/* Other-Verse designs: Toy Soldiers (see js/data/otherverse.js, applyDesign; the format is described in verse/starwars.js).
   The armies come from the bucket of plastic army men and the games made about them: the Green Army of Sarge and
   Bravo Company, General Plastro's Tan legions, the Grey Army dug into the garage and the Red raiders of the patio,
   with Brigitte Bleu's Blue spies, Major Malfunction's White Tempest troopers, the Orange speedsters and General
   Onyx's Black night commandos as their variants. Every look is moulded in the army's own plastic. */
(function (SL) {
  'use strict';
  const VD = SL.VERSE_DESIGN = SL.VERSE_DESIGN || {};
  const VP = SL.VERSE_PROJ = SL.VERSE_PROJ || {};
  Object.assign(VP, { ty_aagun: 'bullet' }); // ranged vehicles and throwers by model or weapon
  Object.assign(VP, { ty_m16: 'bullet', ty_bayonet: 'bullet', ty_sniper: 'bullet', ty_m60: 'bullet', ty_thompson: 'bullet', ty_pistol: 'bullet', ty_silencer: 'bullet',
    ty_bazooka: 'shell', ty_m79: 'bombshell', ty_flamer: 'fire', ty_pulse: 'laser', ty_raygun: 'laser', ty_freezeray: 'zap' });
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

  // ============ THE GREEN ARMY / THE BLUE ARMY ============
  {
    const b = kit('Green', 'the backyard'), v = kit('Blue', 'the bathtub');
    delete b.warrior; delete v.warrior;
    Object.assign(b, {
      A: { look: T('ty_helm', 'ty_fat', 'ty_m16', { partsB: 'ty_pack', small: true }), d: 'The plucky Green rifleman, moulded mid-stride with his M16 up: tough, stubborn, and he never leaves a buddy behind in the backyard.' },
      B: { look: model('ty_tank'), proj: 'shell', d: 'A Green Army tank with a long gun and a tall whip aerial, its commander standing up in the hatch.' },
      S: { look: model('ty_bravo'), proj: 'bullet', d: 'Sarge\'s heroes on one tile: Thick on the machine gun, Riff with the bazooka, Scorch\'s flamethrower, Hoover on the mine detector and Shrap with the grenade launcher.' },
      FB: { look: T('ty_thick', 'ty_thick', 'ty_m60', { big: true }), d: 'Thick of Bravo Company: the biggest plastic soldier in the bucket, crossed ammo belts over his chest and a machine gun he fires from the hip.' },
      CH: { look: T('ty_sarge', 'ty_sarge', 'ty_m16', { partsB: 'ty_pack', hero: true }), d: 'Sarge, the toughest plastic soldier ever moulded: square jaw, a bandolier and an M16. He leads Bravo Company from the front and never melts under fire.' },
    });
    b.archer = { look: T('ty_vikki', 'ty_vikki', 'ty_sniper', { bootH: 2.6 }), ab: ['ambush'], d: 'A graduate of Vikki\'s Sniper School, hair tied back in a ponytail like Vikki Grimm herself, who came over from the Tan to teach the Green how to shoot.' };
    b.berserker.d = 'A Green flamethrower in the mould of Scorch: goggles on the helmet, twin tanks on the back, and nobody stands near him.';
    b.sapper.d = 'A Green minesweeper in the mould of Hoover: headphones on, detector out, sweeping a safe path for Bravo Company.';
    b.crossbowman.d = 'A Green bazooka man in the mould of Riff, the bazooka resting on his shoulder: the tank-buster of the backyard.';
    // Brigitte Bleu's Blue Army: the same bucket of soldiers, but run by spies and saboteurs
    Object.assign(v, {
      A: { look: T('ty_helm', 'ty_fat', 'ty_m16', { partsB: 'ty_pack', small: true }), d: 'A Blue rifleman from the bottom of a different toy bucket, as stubborn as any Green.' },
      B: { look: model('ty_tank'), proj: 'shell', d: 'A Blue Army tank, its commander up in the hatch with a map from one of Brigitte\'s spies.' },
      S: { look: model('ty_strike'), proj: 'bullet', d: 'Brigitte Bleu\'s strike team on one tile: beret-wearing commandos with a sniper, a radio man and a spymaster who knows where the enemy sleeps.' },
      FB: { look: T('ty_thick', 'ty_thick', 'ty_m60', { big: true }), d: 'The Blue Army\'s heavy gunner, a slab of blue plastic with crossed ammo belts and a belt-fed gun.' },
      CH: { n: 'Brigitte Bleu', look: T('ty_brigitte', 'ty_brigitte', 'ty_pistol', { hero: true }), ab: ['stealth'], d: 'Brigitte Bleu, general of the Blue Army and its finest spy: a bobbed haircut under a tilted cap, a pistol, and a plan three moves ahead of everyone else.' },
    });
    v.rider = { n: 'Blue Spy Jeep', look: T('ty_beret', 'ty_spy', 'ty_silencer', { mount: 'ty_jeep' }), ab: ['dash', 'escape'], d: 'A Blue spy at the wheel of a jeep, racing back with stolen plans before anyone notices they are gone.' };
    v.scout = { n: 'Blue Spy', look: T('ty_beret', 'ty_spy', 'ty_silencer'), ab: ['stealth', 'farsight'], d: 'One of Brigitte Bleu\'s spies: a belted trench coat, a beret and a silenced pistol. Nobody sees him until it is too late.' };
    v.swordsman = { n: 'Blue Commando', look: T('ty_beret', 'ty_fat', 'ty_knife'), ab: ['ambush', 'duelist'], d: 'A Blue commando in a beret with a fighting knife, trained by Brigitte\'s own instructors.' };
    v.sapper = { n: 'Blue Saboteur', look: T('ty_bala', 'ty_spy', 'ty_pistol', { partsB: 'ty_pack' }), ab: ['sneak'], d: 'A Blue saboteur in a balaclava with a pack full of charges, slipping into enemy bases to blow them from the inside.' };
    v.archer = { look: T('ty_beret', 'ty_fat', 'ty_sniper'), ab: ['ambush'], d: 'A Blue sniper in a beret, picking off officers from the far side of the bathtub.' };
    VD.greenarmy = { base: b, variant: v };
  }

  // ============ THE TAN ARMY / THE WHITE ARMY ============
  {
    const b = kit('Tan', 'the sandbox'), v = kit('White', 'the space play set');
    delete b.warrior; delete v.warrior;
    Object.assign(b, {
      A: { look: T('ty_helm', 'ty_fat', 'ty_m16', { small: true }), d: 'A Tan grunt, one of thousands poured from General Plastro\'s moulds: not much alone, unstoppable in a swarm across the sandbox.' },
      B: { look: model('ty_howitzer'), proj: 'shell', d: 'A Tan howitzer with a split trail and an armour shield, its crew shelling the enemy from behind the sand dunes.' },
      S: { look: model('ty_giant'), proj: 'shell', d: 'Plastro\'s Giant Tank: a double-turreted monster with twin long guns, the general\'s flag flying from its aerial.' },
      FB: { look: model('ty_heavy'), proj: 'shell', d: 'A big Tan heavy tank from the Sandbox Depot, shelling cities two tiles away.' },
      CH: { look: T('ty_plastro', 'ty_plastro', 'ty_baton', { hero: true, big: true }), d: 'General Plastro, scheming lord of the Tan: peaked cap, dark glasses, a moustache, a cigar and a chest full of medals he mostly gave himself.' },
    });
    b.herald = { n: 'Tan Officer', look: T('ty_cap', 'ty_officer', 'ty_pistol'), ab: ['command'], d: 'A Tan officer in a peaked cap, pistol in hand, driving the grunts forward on Plastro\'s orders.' };
    b.sapper = { n: 'Tan Gas Trooper', look: T('ty_gasmask', 'ty_flak', 'ty_m79', { partsB: 'ty_grenades' }), ab: ['poison'], abx: ['explode'], proj: 'bombshell', d: 'One of Baron Von Beige\'s gas troops: a gas mask, a canister launcher and a cloud that leaves the enemy choking.' };
    b.warbeast.d = 'A Tan half-track grinding through the sand, a gunner in the back and more grunts packed in behind him.';
    b.assassin.d = 'A Tan paratrooper dropped from one of Plastro\'s planes, landing behind the enemy lines under a plastic canopy.';
    // Major Malfunction's White Army: robot-helmeted Tempest troopers from the space play set
    Object.assign(v, {
      A: { n: 'White Tempest Trooper', look: T('ty_robot', 'ty_tempest', 'ty_pulse', { small: true }), d: 'A White Tempest trooper: a robot-like plastic soldier with a glowing visor and a lightweight pulse rifle, marching in endless ranks.' },
      B: { n: 'White Pulse Howitzer', look: model('ty_phowitzer'), proj: 'laser', d: 'A field gun refitted to fire pulse charges, crewed by Tempest troopers.' },
      S: { look: model('ty_hsuper'), proj: 'laser', d: 'The White Super Tank: a hovering double-turreted giant that skims over sand, grass and puddles alike.' },
      FB: { look: model('ty_hheavy'), proj: 'laser', d: 'A White heavy hover tank, its pulse cannon reaching two tiles.' },
      CH: { look: T('ty_malfunction', 'ty_tempest', 'ty_pulse', { hero: true, big: true, partsB: 'ty_cape' }), ab: ['terror'], d: 'Major Malfunction, commander of the White Army: a robot helmet with an aerial, a cape, a pulse rifle and a mind full of mad plans.' },
    });
    Object.assign(v, {
      archer: { n: 'Tempest Marksman', look: T('ty_robot', 'ty_tempest', 'ty_pulse'), ab: ['pierce'], d: 'A Tempest marksman whose pulse rifle punches straight through cover.' },
      rider: { n: 'White Hover Bike', look: T('ty_robot', 'ty_tempest', 'ty_pulse', { mount: 'ty_hoverbike' }), ab: ['dash'], d: 'A Tempest trooper on a hover bike, gliding over the lawn on a cushion of light.' },
      spearman: { n: 'Tempest Shock Trooper', look: T('ty_robot', 'ty_tempest', 'ty_lance', { small: true }), ab: ['brace'], d: 'A Tempest shock trooper with a crackling shock lance, holding the line against any charge.' },
      skirmisher: { n: 'Tempest Grenadier', look: T('ty_robot', 'ty_tempest', 'ty_m79', { partsB: 'ty_grenades' }), ab: ['splash'], d: 'A Tempest grenadier lobbing pulse grenades over the enemy\'s heads.' },
      scout: { n: 'White Probe Droid', look: model('ty_probe'), ab: ['farsight'], proj: 'laser', d: 'A floating probe droid that drifts ahead of the White Army, beaming back everything it sees.' },
      defender: { n: 'Tempest Shield Trooper', look: T('ty_robot', 'ty_tempest', 'ty_pulse', { partsN: 'ty_shieldfield' }), ab: ['guard'], d: 'A Tempest trooper behind a shimmering energy screen, guarding the troopers beside him.' },
      swordsman: { n: 'Tempest Ray Trooper', look: T('ty_robot', 'ty_tempest', 'ty_raygun'), ab: ['duelist'], d: 'A Tempest trooper with a ray gun, fighting up close where the beam never misses.' },
      berserker: { n: 'White Freeze Trooper', look: T('ty_robot', 'ty_tempest', 'ty_freezeray', { partsB: 'ty_tanks' }), ab: ['freeze'], abx: ['berserk'], d: 'A White freeze trooper with a cryo-ray and coolant tanks, leaving enemy soldiers frozen to the spot.' },
      catapult: { n: 'Tempest Pulse Mortar', look: model('ty_pmortar'), ab: ['splash'], proj: 'magic', d: 'A Tempest mortar team arcing glowing pulse charges over the battlefield.' },
      knight: { n: 'White Hover Tank', look: model('ty_hovertank'), ab: ['trample'], proj: 'laser', d: 'A small White hover tank that skims over puddles as easily as grass.' },
      mystic: { n: 'White Army Scientist', look: T('ty_scientist', 'ty_labcoat', 'ty_raygun'), ab: ['mend'], proj: 'laser', d: 'A White Army scientist in a lab coat and round spectacles: repairs troopers, and his ray can brainwash an enemy into the White ranks.' },
      herald: { n: 'Tempest Commander', look: T('ty_robot', 'ty_tempest', 'ty_pulse', { partsB: 'ty_radio' }), ab: ['command'], d: 'A Tempest commander with a long-range transmitter, relaying Major Malfunction\'s orders.' },
      warbeast: { n: 'Tempest Walker', look: model('ty_walker'), ab: ['trample'], proj: 'laser', d: 'A two-legged Tempest walker with twin pulse guns, stomping through the enemy\'s lines.' },
      crossbowman: { n: 'Tempest Rocket Trooper', look: T('ty_robot', 'ty_tempest', 'ty_bazooka'), ab: ['siege'], d: 'A Tempest trooper with a rocket tube on his shoulder, built for cracking tanks and bunkers.' },
      ballista: { n: 'White Pulse Cannon', look: model('ty_pcannon'), proj: 'laser', d: 'A White pulse cannon on a turntable, swatting planes out of the sky and punching through armour.' },
      sapper: { n: 'Tempest Engineer', look: T('ty_robot', 'ty_tempest', 'ty_sweeper', { partsB: 'ty_shovel' }), d: 'A Tempest engineer scanning for mines and planting energy charges.' },
      assassin: { n: 'Tempest Cloaker', look: T('ty_robot', 'ty_tempest', 'ty_silencer'), ab: ['stealth'], d: 'A Tempest trooper with a cloaking field, invisible until the shot is fired.' },
      glider: { n: 'White Saucer', look: model('ty_saucer'), ab: ['skyshot'], proj: 'laser', d: 'A White flying saucer from the space play set, ringed with lights and firing pulse beams from above.' },
    });
    VD.tanarmy = { base: b, variant: v };
  }

  // ============ THE RED ARMY / THE ORANGE ARMY ============
  {
    const b = kit('Red', 'the patio'), v = kit('Orange', 'the bargain bin');
    delete b.rider; delete v.rider;
    Object.assign(b, {
      A: { look: T('ty_helm', 'ty_fat', 'ty_m16', { mount: 'ty_jeep' }), d: 'A Red jeep raider: a machine gun on the back post and a driver with his foot to the floor, first into every fight on the patio.' },
      B: { look: model('ty_biplane'), proj: 'bullet', d: 'A Red biplane with stacked wings and a spinning propeller, swooping low to strafe and climbing away again.' },
      S: { look: model('ty_rockettruck'), proj: 'shell', d: 'The Red rocket launcher: a truck with a rack of eight rockets tilted to the sky, ripple-firing over the patio walls.' },
      FB: { look: model('ty_bomber'), proj: 'bombshell', d: 'A twin-engined Red bomber from the Patio Airstrip, dropping toy bombs that splash everything nearby.' },
      CH: { look: T('ty_cap', 'ty_officer', 'ty_pistol', { hero: true, mount: 'ty_cjeep' }), d: 'Colonel Crimson in his command jeep, pennant flying: charges in, keeps going after a kill and races out again.' },
    });
    b.scout = { n: 'Red Dispatch Rider', look: T('ty_racer', 'ty_fat', 'ty_pistol', { mount: 'ty_moto' }), ab: ['dash', 'farsight'], d: 'A Red dispatch rider on a motorcycle, racing orders between the jeeps faster than any radio.' };
    b.glider.d = 'A Red Huey helicopter, door gunner leaning out, racing ahead of the jeeps to clear the way.';
    // the Orange Army: bright bargain-bin speedsters on buggies and dirt bikes
    Object.assign(v, {
      A: { n: 'Orange Dune Buggy', look: T('ty_racer', 'ty_fat', 'ty_m16', { mount: 'ty_buggy' }), d: 'An Orange dune buggy with a roll cage and fat tyres, its driver in racing goggles bouncing over everything.' },
      B: { n: 'Orange Stunt Plane', look: model('ty_biplane'), proj: 'bullet', d: 'A bright Orange stunt biplane, looping and diving over the enemy before strafing them.' },
      S: { look: model('ty_rockettruck'), proj: 'shell', d: 'The Orange rocket truck: a rack of rockets on a flatbed, launched from the far end of the basketball court.' },
      FB: { look: model('ty_bomber'), proj: 'bombshell', d: 'An Orange bomber with twin engines, dropping bombs from the bargain bin.' },
      CH: { n: 'Major Blaze', look: T('ty_racer', 'ty_officer', 'ty_pistol', { hero: true, mount: 'ty_buggy' }), d: 'Major Blaze, the Orange Army\'s daredevil commander, leading every raid from the driving seat of his dune buggy.' },
    });
    v.scout = { n: 'Orange Dirt Biker', look: T('ty_racer', 'ty_fat', 'ty_pistol', { mount: 'ty_moto' }), ab: ['dash', 'farsight'], d: 'An Orange dirt biker jumping kerbs and flower beds to scout ahead of the buggies.' };
    reHead(v, 'ty_racer', ['warrior', 'spearman', 'skirmisher', 'crossbowman']);
    VD.redarmy = { base: b, variant: v };
  }

  // ============ THE GREY ARMY / THE BLACK ARMY ============
  {
    const b = kit('Grey', 'the garage'), v = kit('Black', 'the dark under the bed');
    delete b.defender; delete v.defender;
    Object.assign(b, {
      A: { look: T('ty_helm', 'ty_flak', 'ty_m60', { partsN: 'ty_sandbags' }), d: 'A Grey bunker gunner behind a sandbag wall: he braces against any charge and guards the men beside him. Not one inch of concrete given up.' },
      B: { look: model('ty_artillery'), proj: 'shell', d: 'A heavy Grey artillery piece with a long barrel, its crew hammering targets three tiles away from the garage.' },
      S: { n: 'Grey Battleship', look: model('ty_battleship'), proj: 'shell', d: 'The Grey Battleship: a toy battleship on push-along wheels with three twin-gun turrets, rolled out of the garage to flatten anything in range.' },
      FB: { look: model('ty_railgun'), proj: 'laser', d: 'A heavy rail gun built on the workbench: two long rails on a tracked base that fire three tiles, piercing any defence.' },
      CH: { look: T('ty_cap', 'ty_officer', 'ty_pistol', { hero: true, partsB: 'ty_cape' }), d: 'General Blintz, the stern Grey commander in his greatcoat: every soldier beside him holds the line, and no single blow moves him.' },
    });
    b.sapper = { n: 'Grey Engineer', look: T('ty_helm', 'ty_flak', 'ty_sweeper', { partsB: 'ty_shovel' }), ab: ['fortify'], d: 'A Grey engineer with a mine detector and an entrenching tool, digging in wherever he stops.' };
    b.ballista.d = 'A Grey flak gun behind its sandbags, the garage\'s answer to anything that flies.';
    // General Onyx's Black Army: night commandos from the forgotten box under the bed
    Object.assign(v, {
      A: { look: T('ty_bala', 'ty_flak', 'ty_m60', { partsN: 'ty_sandbags' }), d: 'A Black bunker gunner in a balaclava, his sandbag nest hidden in the shadows.' },
      B: { look: model('ty_artillery'), proj: 'shell', d: 'Black artillery firing from the dark, so nobody sees where the shells come from.' },
      S: { look: model('ty_battleship'), proj: 'shell', d: 'The Black Battleship, rolled silently out from under the bed with every turret loaded.' },
      FB: { look: model('ty_railgun'), proj: 'laser', d: 'A Black rail gun that fires a silent bolt three tiles through any armour.' },
      CH: { look: T('ty_cap', 'ty_officer', 'ty_silencer', { hero: true, partsB: 'ty_cape' }), ab: ['stealth'], d: 'General Onyx of the Black Army, a cold commander in a black greatcoat who strikes only at night.' },
    });
    reHead(v, 'ty_bala', INF);
    v.scout = { n: 'Black Night Scout', look: T('ty_bala', 'ty_spy', 'ty_silencer'), ab: ['stealth', 'farsight'], d: 'A Black night scout in a dark coat and balaclava, invisible against the bedroom floor.' };
    v.swordsman = { n: 'Black Commando', look: T('ty_bala', 'ty_fat', 'ty_knife'), ab: ['ambush', 'duelist', 'stealth'], d: 'A Black commando with a blackened knife who strikes from the shadows and is gone before the alarm.' };
    v.assassin = { n: 'Black Night Commando', look: T('ty_bala', 'ty_fat', 'ty_silencer', { partsB: 'ty_chute' }), ab: ['ambush'], d: 'A Black night commando dropping by parachute in the dark, a silenced pistol ready.' };
    v.sapper = { n: 'Black Saboteur', look: T('ty_bala', 'ty_flak', 'ty_pistol', { partsB: 'ty_shovel' }), d: 'A Black saboteur who sneaks into bunkers at night with a bag of charges.' };
    VD.greyarmy = { base: b, variant: v };
  }
})(globalThis.SL = globalThis.SL || {});
