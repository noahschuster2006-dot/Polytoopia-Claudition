/* Other-Verse designs: the Star Wars world (see js/data/otherverse.js, applyDesign).
   Each faction: base (its own army) and variant (the other side of its story), keyed by unit class or A/B/S/FB/CH.
   A design: { n name, look (the whole look), ab abilities to add, abx to remove, m stat changes, d description }. */
(function (SL) {
  'use strict';
  const VD = SL.VERSE_DESIGN = SL.VERSE_DESIGN || {};
  // what each Other-Verse weapon fires, when the unit shoots
  const VP = SL.VERSE_PROJ = SL.VERSE_PROJ || {};
  for (const k of ['e11', 'e11s', 'f11d', 'f11dl', 'dlt19', 'rotary', 'dl44', 'se14', 'a280', 'bowcaster', 'ee3', 'megablaster', 'droidarm', 'whistlingbirds', 'dc15', 'dc17']) VP[k] = 'laser';
  Object.assign(VP, { amban: 'zap', cycler: 'bullet', flamer_sw: 'fire', forcelightning: 'zap', thermal: 'bombshell', ionblaster: 'zap', ls: 'zap', dsaber: 'zap', csaber: 'zap', electrostaff: 'zap' });
  // a humanoid look: head, torso, weapon and extras (no belt or sash of office unless asked)
  const lk = (head, torso, weapon, o) => Object.assign({ head, torso, weapon, noBelt: 1, noSash: 1, legs: 'plain', back: 'none' }, o || null); // no class gear: the design is the whole look
  const model = (kind, o) => Object.assign({ body: 'vmodel', kind }, o || null);
  const ARMOUR = { legC: 'w', bootC: 'w', armC: 'w', handC: 'x', bootH: 2.6 };            // white plastoid plates
  const BLACK = { legC: '#1a1b1f', bootC: '#111214', armC: '#1a1b1f', handC: '#111214' };
  const ROBE = c => ({ robe: true, pc: c, noCape: 1 });

  // ===================== GALACTIC EMPIRE / THE FIRST ORDER =====================
  VD.empire = {
    base: {
      A: { look: lk('sw_storm', 'sw_storm', 'e11', ARMOUR), ab: ['swarm'], abx: ['dash'], d: 'The Emperor\'s faceless legions in white plastoid armour. Weak alone, deadly in ranks: +0.5 attack for every ally beside the target.' },
      archer: { look: lk('sw_scout', 'sw_scout', 'e11s', Object.assign({}, ARMOUR, { legC: '#1a1a1e', armC: '#1a1a1e' })), ab: ['farsight'], abx: ['fortify'], d: 'A scout trooper with a long-barrelled blaster rifle, picking off rebels from the treeline.' },
      rider: { look: lk('sw_scout', 'sw_scout', 'se14', Object.assign({ mount: 'speederbike' }, ARMOUR, { armC: '#1a1a1e' })), ab: ['scout'], abx: ['fortify'], d: 'A 74-Z speeder bike tearing through the forest at full throttle.' },
      spearman: { n: 'Royal Guard', look: lk('sw_royal', null, 'forcepike', ROBE('#c41e1e')), ab: ['guard', 'brace'], abx: ['fortify'], d: 'The Emperor\'s crimson-robed guardians, silent behind their slit helms, force pikes ready.' },
      skirmisher: { look: lk('sw_shore', 'sw_shore', 'e11', Object.assign({}, ARMOUR, { legC: '#d8ccb0', bootC: '#d8ccb0', armC: '#2a2a2e' })), ab: ['swim'], d: 'Coastal garrison troops of Scarif, at home wading through the shallows.' },
      scout: { look: model('probe'), ab: ['farsight', 'fly'], abx: ['dash'], d: 'A Viper probe droid, dropped from orbit to hunt for hidden bases.' },
      defender: { n: 'Snowtrooper', look: lk('sw_snow', 'sw_snow', 'e11', Object.assign({ parts: 'sw_kama_w' }, ARMOUR)), ab: ['guard'], d: 'Cold-assault stormtroopers in heated suits, digging in against any assault.' },
      swordsman: { look: lk('sw_purge', 'sw_purge', 'electrostaff', Object.assign({}, BLACK)), ab: ['shove', 'duelist'], abx: ['dash'], d: 'Jedi hunters in black armour; their electrostaffs can turn a lightsaber blade.' },
      berserker: { look: lk('sw_death', 'sw_death', 'e11', BLACK), ab: ['ambush', 'terror'], abx: ['berserk'], d: 'Elite black-armoured commandos of Imperial Intelligence, as feared by their own side as by the enemy.' },
      catapult: { n: 'TX-225 Assault Tank', look: model('occupier'), ab: ['siege'], d: 'An Occupier hover tank, crushing resistance in the streets of Jedha.' },
      knight: { look: model('atst'), ab: ['trample'], abx: ['fortify'], d: 'A two-legged scout walker that stalks the battlefield and stamps out infantry.' },
      mystic: { n: 'Grand Inquisitor', look: lk('sw_inquisitor', 'sw_inq', 'dsaber', Object.assign({ saber: '#ff2a2a', partsB: 'sw_cape', skinCol: '#9a9a9e' }, BLACK)), ab: ['terror'], abx: ['heal'], d: 'The Empire\'s Jedi hunter, whose spinning double-bladed lightsaber breaks wills as well as bodies.' },
      herald: { look: lk('sw_officer', 'sw_officer', 'se14', { legC: '#5a6056', bootC: '#111214', armC: '#5a6056' }), ab: ['command'], abx: ['rally'], d: 'An Imperial officer in olive grey, directing fire from behind the lines.' },
      warbeast: { n: 'Sandtrooper Dewback Patrol', look: lk('sw_storm', 'sw_storm', 'e11', Object.assign({ mount: 'dewback', partsN: 'sw_pauldron_orange', partsB: 'sw_radio' }, ARMOUR)), d: 'Sandtroopers riding heavy dewback lizards across the dunes of Tatooine.' },
      crossbowman: { n: 'E-Web Heavy Gunner', look: lk('sw_storm', 'sw_storm', 'dlt19', Object.assign({ partsB: 'sw_radio' }, ARMOUR)), ab: ['pin'], d: 'A heavy repeating blaster that pins enemy squads in place.' },
      ballista: { look: model('turbolaser'), d: 'A turbolaser emplacement that tracks starfighters out of the sky.' },
      sapper: { n: 'Imperial Combat Engineer', look: lk('sw_navy', 'sw_navy', 'thermal', BLACK), d: 'Black-helmeted naval engineers carrying thermal detonators to breach walls.' },
      assassin: { n: 'ISB Agent', look: lk('sw_isb', 'sw_isb', 'se14', { legC: '#e8e8e4', bootC: '#111214', armC: '#e8e8e4', hc: '#3a2a1e' }), ab: ['drain'], d: 'An agent of the Imperial Security Bureau: hidden, patient, and it bleeds the enemy treasury dry.' },
      glider: { look: model('tieint'), ab: ['swarm'], d: 'The fastest TIE in the fleet, with dagger-shaped wings.' },
      B: { look: model('tie'), ab: ['swarm'], d: 'The scream of twin ion engines: TIE fighters come in swarms.' },
      S: { look: lk('sw_vader', 'sw_vader', 'ls', Object.assign({ saber: '#ff2020', partsB: 'sw_cape' }, BLACK)), d: 'The Dark Lord of the Sith. His crimson blade and the Force choke drain the life from his foes.' },
      FB: { look: model('atat', { big: true }), ab: ['unyielding'], d: 'A towering All Terrain Armoured Transport: it carries troops, shells cities and shrugs off blaster fire.' },
      CH: { look: lk('sw_sidious', null, 'forcelightning', Object.assign({ hero: true, skinCol: '#c8b8a0' }, ROBE('#1a1a1e'))), d: 'The Emperor himself. Unlimited power: Force lightning arcs through every foe around his target.' },
    },
    variant: {
      A: { look: lk('sw_fostorm', 'sw_fostorm', 'f11d', ARMOUR), ab: ['swarm'], abx: ['dash'] },
      archer: { n: 'First Order Sniper', look: lk('sw_fostorm', 'sw_fostorm', 'f11dl', ARMOUR), ab: ['farsight'], abx: ['fortify'] },
      rider: { n: 'First Order Snowspeeder', look: model('snowspeeder_fo'), ab: ['scout'], abx: ['fortify'] },
      spearman: { n: 'Praetorian Guard', look: lk('sw_praetorian', 'sw_praetorian', 'voulge', { legC: '#a81818', bootC: '#8a1212', armC: '#c01c1c', handC: '#8a1212' }), ab: ['guard', 'brace'], abx: ['fortify'] },
      skirmisher: { n: 'Flametrooper', look: lk('sw_flame', 'sw_fostorm', 'flamer_sw', Object.assign({ partsB: 'sw_flamepack' }, ARMOUR)), ab: ['burn'] },
      scout: { n: 'Treadspeeder Scout', look: lk('sw_fostorm', 'sw_fostorm', 'f11d', Object.assign({ mount: 'speederbike_fo' }, ARMOUR)) },
      defender: { n: 'Riot Trooper', look: lk('sw_fostorm', 'sw_fostorm', 'zbaton', Object.assign({ partsN: 'sw_shield' }, ARMOUR)), ab: ['guard'] },
      swordsman: { n: 'Executioner Trooper', look: lk('sw_exec', 'sw_exec', 'vibroaxe', ARMOUR), ab: ['persist'], abx: ['dash'] },
      berserker: { n: 'Sith Trooper', look: lk('sw_sithtrooper', 'sw_sith', 'f11d', Object.assign({}, ARMOUR, { legC: '#b01818', bootC: '#b01818', armC: '#b01818' })), ab: ['terror'] },
      catapult: { n: 'Heavy Siege Cannon', look: model('siegecannon', { big: true }), ab: ['siege'] },
      knight: { look: lk('sw_ren', 'sw_ren', 'renblade', { legC: '#24221f', bootC: '#1a1816', armC: '#34302b', handC: '#1a1816', big: true }), ab: ['terror'], abx: ['fortify'] },
      mystic: { look: lk('sw_sithhood', null, 'forcelightning', ROBE('#141416')), ab: ['terror'], abx: ['heal'] },
      herald: { n: 'First Order General', look: lk('sw_fo_officer', 'sw_fo_officer', 'se14', { legC: '#1c1d21', bootC: '#111214', armC: '#1c1d21', hc: '#c86a3a', partsB: 'sw_cape' }), ab: ['command'], abx: ['rally'] },
      warbeast: { n: 'First Order AT-ST', look: model('atst_fo'), ab: ['trample'] },
      crossbowman: { n: 'Megablaster Heavy Trooper', look: lk('sw_fostorm', 'sw_fostorm', 'megablaster', ARMOUR), ab: ['pin'] },
      ballista: { n: 'First Order Laser Turret', look: model('turbolaser_fo') },
      sapper: { n: 'First Order Engineer', look: lk('sw_navy', 'sw_navy', 'thermal', BLACK) },
      assassin: { n: 'Jet Trooper', look: lk('sw_fostorm', 'sw_fostorm', 'f11d', Object.assign({ partsB: 'sw_jetpack' }, ARMOUR, { c1: '#e8eaec' })), ab: ['ambush'], abx: ['stealth'] },
      glider: { n: 'Special Forces TIE', look: model('tiefo'), ab: ['swarm'] },
      B: { look: model('tiesilencer'), ab: ['swarm'] },
      S: { look: model('superlaser', { big: true }), m: { rng: 2 }, ab: ['splash', 'siege'], abx: ['duelist', 'lifesteal'], d: 'A mobile emplacement of the planet-killer cannon: it fires from three tiles away and levels whatever it hits.' },
      FB: { look: model('atm6', { big: true }), ab: ['unyielding'] },
      CH: { look: lk('sw_kylo', 'sw_kylo', 'csaber', Object.assign({ saber: '#ff2020', hero: true, partsB: 'sw_cape' }, BLACK)), d: 'Supreme Leader of the First Order, with his unstable crossguard lightsaber.' },
    },
  };
  // ===================== REBEL ALLIANCE / THE JEDI ORDER =====================
  const REB = { legC: '#5a5a4e', bootC: '#2a2018', armC: '#d8c8a0', handC: 'k' };
  const HOTH = { legC: '#a8aca8', bootC: '#3a3a3a', armC: '#c8ccd0', handC: '#3a3a3a' };
  const JEDI = { legC: '#d8c8a8', bootC: '#4a3420', armC: '#b8a888', handC: 'k' };
  const CLONE = { legC: 'w', bootC: 'w', armC: 'w', handC: '#2a2c30', bootH: 2.6 };
  const FUR = c => ({ legC: c, bootC: c, armC: c, handC: c, skinCol: c });
  VD.rebels = {
    base: {
      A: { look: lk('sw_rebel', 'sw_rebel', 'dl44', REB), d: 'Rebel fleet troopers: blue vests, white helmets and blaster pistols. They strike from cover and slip away.' },
      archer: { look: lk('sw_rebel', 'sw_rebel', 'a280', REB), ab: ['farsight'], d: 'A rebel marksman with an A280 rifle, holding the high ground.' },
      rider: { look: model('snowspeeder'), ab: ['hook'], abx: ['fortify'], d: 'A T-47 snowspeeder. Its harpoon and tow cable drag the enemy off balance, as on Hoth.' },
      spearman: { look: lk('sw_ewok', 'sw_ewok', 'spear_ewok', Object.assign({ small: true }, FUR('#6a4a2a'))), ab: ['ambush'], d: 'Small, fierce and at home in the forest: Ewoks topple walkers with logs and spears.' },
      skirmisher: { look: lk('sw_endor', 'sw_endor', 'a280', { legC: '#4a5a2a', bootC: '#2a2018', armC: '#4a5a2a', handC: 'k' }), ab: ['ambush'], d: 'Pathfinder commandos in camouflage ponchos, who ambush from the woods of Endor.' },
      scout: { n: 'Tauntaun Scout', look: lk('sw_hoth', 'sw_hoth', 'dl44', Object.assign({ mount: 'tauntaun' }, HOTH)), d: 'A Hoth scout riding a tauntaun across the snowfields.' },
      defender: { look: lk('sw_hoth', 'sw_hoth', 'a280', HOTH), ab: ['guard'], d: 'Echo Base troopers in snow gear, holding the trenches against walkers.' },
      swordsman: { n: 'Guardian of the Whills', look: lk('sw_chirrut', 'sw_jedidark', 'chirrut', { legC: '#3a2a1e', bootC: '#2a1a10', armC: '#4a3a2a', handC: 'k', skinCol: '#c8a070' }), ab: ['duelist'], abx: ['dash'], d: '"I am one with the Force, and the Force is with me." A blind warrior monk with a staff.' },
      berserker: { n: 'Wookiee Berserker', look: lk('sw_wookiee', 'sw_wookiee', 'vibroaxe', FUR('#7a5432')), d: 'Wookiees rip arms out of sockets when they lose. Wounded, they fight even harder.' },
      catapult: { n: '1.4 FD P-Tower', look: model('ptower'), ab: ['skyshot'], d: 'A dish-shaped laser turret, as at the Battle of Hoth.' },
      knight: { n: 'Y-wing Bomber', look: model('ywing'), ab: ['fly', 'siege'], abx: ['fortify'], d: 'A rugged bomber that dives on targets and drops proton bombs.' },
      mystic: { n: 'Jedi Hermit', look: lk('sw_jedihood', null, 'staff', Object.assign({ beard: true }, ROBE('#8a6a4a'))), d: '"These aren\'t the droids you\'re looking for." An old Jedi who heals allies and sways the weak-minded.' },
      herald: { n: 'Mon Calamari Admiral', look: lk('sw_ackbar', 'sw_ackbar', 'dl44', { legC: '#e8e8e0', bootC: '#3a3a3a', armC: '#e8e8e0', handC: '#c87a5a' }), ab: ['command'], abx: ['rally'], d: '"It\'s a trap!" Admiral of the Rebel fleet, directing every ship around him.' },
      warbeast: { n: 'Captured AT-ST', look: model('atst_cap'), ab: ['trample'], d: 'A scout walker hijacked on Endor, now fighting for the Rebellion.' },
      crossbowman: { n: 'Bowcaster Gunner', look: lk('sw_wookiee', 'sw_wookiee', 'bowcaster', FUR('#8a6040')), d: 'A Wookiee with a bowcaster, whose quarrels punch through armour.' },
      ballista: { look: model('ioncannon'), d: 'A v-150 Planet Defender ion cannon that knocks out starships in orbit.' },
      sapper: { n: 'Pathfinder Demolitionist', look: lk('sw_endor', 'sw_endor', 'thermal', { legC: '#4a5a2a', bootC: '#2a2018', armC: '#4a5a2a', handC: 'k' }), d: 'Commandos who plant charges, like the strike team that blew the shield generator.' },
      assassin: { n: 'Rebel Spy', look: lk('sw_spy', 'sw_spy', 'dl44', { legC: '#3a3a30', bootC: '#1a1410', armC: '#3a2e26', handC: 'k' }), d: 'A Rebel intelligence agent, unseen until it strikes.' },
      glider: { look: model('awing'), d: 'The fastest starfighter in the Rebel fleet.' },
      B: { look: model('xwing'), d: 'The T-65 X-wing, with its S-foils locked in attack position.' },
      S: { look: lk('sw_luke', 'sw_luke', 'ls', Object.assign({ saber: '#3aff5a', legC: '#1a1a1e', bootC: '#111214', armC: '#1a1a1e', handC: '#111214' })), d: 'Luke Skywalker, Jedi Knight, with his green lightsaber. Fights alone and never gives up.' },
      FB: { look: lk('sw_wookiee', 'sw_wookiee', 'bowcaster', Object.assign({ big: true, parts: 'sw_bandolier' }, FUR('#7a5432'))), d: 'A Wookiee warrior with bandolier and bowcaster: strong, loyal and quick to heal.' },
      CH: { look: lk('sw_leia', 'sw_leia', 'dl44', { hero: true, noCape: 1, legC: '#f0f0ec', bootC: '#e0e0d8', armC: '#f0f0ec', hc: '#3a2416' }), d: 'Princess Leia Organa: leader of the Rebellion, a crack shot who lifts every ally around her.' },
    },
    variant: {
      A: { look: lk('sw_padawan', 'sw_jedi', 'ls', Object.assign({ saber: '#3a8aff' }, JEDI)), ab: ['duelist'], abx: ['sneak'] },
      archer: { n: 'Clone Trooper', look: lk('sw_clone', 'sw_clone', 'dc15', CLONE), ab: ['swarm'] },
      rider: { n: 'Speeder Jedi', look: lk('sw_obiwan', 'sw_jedi', 'ls', Object.assign({ mount: 'speederbike', saber: '#3a8aff' }, JEDI)) },
      spearman: { n: 'Jedi Temple Guard', look: lk('sw_templeguard', null, 'saberpike', ROBE('#8a6a44')), ab: ['guard'], abx: ['fortify'] },
      skirmisher: { n: 'ARC Trooper', look: lk('sw_clone', 'sw_clone', 'dc17', Object.assign({ parts: 'sw_kama_clone', partsN: 'sw_pauldron_clone' }, CLONE)) },
      scout: { n: 'Youngling Scout', look: lk('sw_youngling', 'sw_jedi', 'ls_short', Object.assign({ small: true, saber: '#3aff5a' }, JEDI)) },
      defender: { n: 'Jedi Guardian', look: lk('sw_jedihood', 'sw_jedi', 'ls', Object.assign({ saber: '#3a8aff' }, JEDI)), ab: ['guard'] },
      swordsman: { n: 'Ahsoka Tano', look: lk('sw_ahsoka', 'sw_jedidark', 'dual_ls', Object.assign({ saber: '#3aff5a', skinCol: '#e0703a' }, JEDI, { legC: '#3a2a20', armC: '#e0703a' })), ab: ['duelist'] },
      berserker: { n: 'Clone Commando', look: lk('sw_commando', 'sw_commando', 'dc17', Object.assign({}, CLONE, { legC: '#d8d8d0', armC: '#d8d8d0' })), ab: ['ambush'], abx: ['berserk'] },
      catapult: { n: 'AT-TE Walker', look: model('atte'), ab: ['siege'] },
      knight: { n: 'Jedi Master', look: lk('sw_obiwan', 'sw_jedi', 'ls', Object.assign({ saber: '#3a8aff', partsB: 'sw_cape_brown' }, JEDI)) },
      mystic: { n: 'Jedi Consular', look: lk('sw_jedihood', null, 'staff', ROBE('#c8b088')) },
      herald: { n: 'Clone Captain', look: lk('sw_clone', 'sw_clone', 'dc17', Object.assign({ partsN: 'sw_pauldron_clone', parts: 'sw_kama_clone' }, CLONE)), ab: ['command'], abx: ['rally'] },
      warbeast: { n: 'AT-RT Walker', look: lk('sw_clone', 'sw_clone', 'dc15', Object.assign({ mount: 'atrt' }, CLONE)), ab: ['trample'] },
      crossbowman: { n: 'Clone Heavy Gunner', look: lk('sw_clone', 'sw_clone', 'rotary', CLONE), ab: ['pin'] },
      ballista: { n: 'AV-7 Cannon', look: model('turbolaser_rep') },
      sapper: { n: 'Clone Engineer', look: lk('sw_clone', 'sw_clone', 'thermal', CLONE) },
      assassin: { n: 'Jedi Shadow', look: lk('sw_jedihood', 'sw_jedidark', 'ls', Object.assign({ saber: '#ffd23a' }, JEDI, { legC: '#3a2a1e', armC: '#3a2a1e' })) },
      glider: { n: 'Republic Gunship', look: model('laat'), ab: ['carry'] },
      B: { look: model('delta7') },
      S: { look: lk('sw_mace', 'sw_jedi', 'ls', Object.assign({ saber: '#b03aff', skinCol: '#6a4a3a' }, JEDI, { handC: '#6a4a3a' })), d: 'Master Mace Windu and his violet blade, the only one of its kind.' },
      FB: { n: 'Clone Commander', look: lk('sw_clonecmd', 'sw_clonecmd', 'dc15', Object.assign({ partsN: 'sw_pauldron_clone', parts: 'sw_kama_clone', big: true }, CLONE)), ab: ['command', 'swarm'], abx: ['berserk', 'shove'] },
      CH: { look: lk('sw_yoda', null, 'ls_short', Object.assign({ small: true, saber: '#3aff5a', hero: true, skinCol: '#8aa060' }, ROBE('#8a6a4a'))), d: 'Grand Master Yoda. "Do or do not. There is no try."' },
    },
  };

  // ===================== THE HUTT CLANS / CRIMSON DAWN =====================
  const SCUM = { legC: '#4a3a2a', bootC: '#2a2018', armC: 'k', handC: 'k' };
  const CRIM = { legC: '#1a1a1e', bootC: '#111214', armC: '#2a2a2e', handC: '#1a1a1e' };
  VD.hutts = {
    base: {
      A: { look: lk('sw_gamorrean', 'sw_gamorrean', 'vibroaxe', { skinCol: '#7a8a3a', legC: '#5a4a2a', bootC: '#3a2a1a', armC: '#7a8a3a', handC: '#7a8a3a', big: true }), d: 'Jabba\'s pig-faced palace guards, swinging heavy vibro-axes. They shove intruders back out of the door.' },
      archer: { look: lk('sw_weequay', 'sw_bounty', 'cycler', Object.assign({ skinCol: '#8a6a4a' }, SCUM)), d: 'A Weequay pirate with a cycler rifle.' },
      rider: { look: lk('sw_nikto', 'sw_bounty', 'dl44', Object.assign({ mount: 'swoop', skinCol: '#9a7a3a' }, SCUM)), d: 'A Nikto racing a souped-up swoop bike through the dunes.' },
      spearman: { look: lk('sw_weequay', 'sw_bounty', 'vibrolance', Object.assign({ skinCol: '#8a6a4a' }, SCUM)), d: 'A Weequay skiff guard with a vibro-lance, as at the Great Pit of Carkoon.' },
      skirmisher: { look: lk('sw_jawa', 'sw_jawa', 'ionblaster', { small: true, legC: '#5a3a22', bootC: '#3a2a1a', armC: '#6a4628', handC: '#3a2a1a' }), ab: ['plunder'], d: '"Utinni!" Jawas stun their prey with ion blasters and strip everything they can sell.' },
      scout: { n: 'Tusken Bantha Rider', look: lk('sw_tusken', 'sw_tusken', 'gaffi', { mount: 'bantha', legC: '#c8aa7a', bootC: '#5a3a22', armC: '#c8aa7a', handC: '#5a3a22' }), d: 'A Sand Person riding a shaggy bantha, single file to hide their numbers.' },
      defender: { n: 'Trandoshan Guard', look: lk('sw_bossk', 'sw_trando', 'vibroaxe', { partsN: 'sw_shield', skinCol: '#8a8a4a', legC: '#d8b030', bootC: '#5a4a2a', armC: '#8a8a4a', handC: '#8a8a4a', big: true }), ab: ['guard'], d: 'A hulking lizard hired to hold the palace gates.' },
      swordsman: { look: lk('sw_nikto', 'sw_tusken', 'vibroaxe', Object.assign({ skinCol: '#9a7a3a' }, SCUM)), ab: ['persist'], abx: ['dash'], d: 'A Nikto enforcer who keeps swinging until the room is empty.' },
      berserker: { look: lk('sw_tusken', 'sw_tusken', 'gaffi', { legC: '#c8aa7a', bootC: '#5a3a22', armC: '#c8aa7a', handC: '#5a3a22' }), ab: ['ambush'], d: 'Tusken Raiders howl down from the canyon rocks, gaffi sticks raised.' },
      catapult: { n: 'Sail Barge Cannon', look: model('sailbarge', { big: true }), ab: ['siege'], d: 'Jabba\'s sail barge, the Khetanna, its deck cannon raining fire on the dunes.' },
      knight: { look: lk('sw_weequay', 'sw_bounty', 'vibrolance', Object.assign({ mount: 'dewback', skinCol: '#8a6a4a' }, SCUM)), d: 'A Weequay lancer charging on a dewback.' },
      mystic: { look: lk('sw_twilek', 'sw_twilek', 'staff', { skinCol: '#5ab05a', legC: '#5ab05a', bootC: '#3a2a1a', armC: '#5ab05a', handC: '#5ab05a' }), d: 'A Twi\'lek dancer from Jabba\'s court, who charms enemies into switching sides.' },
      herald: { n: 'Majordomo', look: lk('sw_twilek', null, 'dl44', Object.assign({ skinCol: '#d8c8b8' }, ROBE('#3a2a2a'))), ab: ['tribute'], abx: ['guard'], d: 'Jabba\'s Twi\'lek majordomo, collecting the Hutt\'s dues.' },
      warbeast: { look: model('krayt', { big: true }), ab: ['terror'], d: 'A krayt dragon, terror of the Jundland Wastes.' },
      crossbowman: { look: lk('sw_rodian', 'sw_bounty', 'ee3', Object.assign({ skinCol: '#4a8a5a' }, SCUM, { armC: '#4a8a5a', handC: '#4a8a5a' })), d: 'A Rodian bounty hunter with a long-barrelled sniper blaster.' },
      ballista: { look: model('deckgun'), d: 'A barge deck gun that tracks skiffs and speeders.' },
      sapper: { look: lk('sw_ugnaught', 'sw_ugnaught', 'thermal', { small: true, skinCol: '#d0a090', legC: '#3a5a8a', bootC: '#2a2018', armC: '#3a5a8a', handC: '#d0a090' }), d: 'An Ugnaught tinker with a satchel of improvised explosives.' },
      assassin: { n: 'Assassin Droid', look: lk('sw_ig88', 'sw_droid', 'droidarm', { legC: '#4a4e54', bootC: '#3a3e44', armC: '#4a4e54', handC: '#3a3e44' }), d: 'An IG-series assassin droid: no fear, no mercy, no off switch.' },
      glider: { n: 'Cloud Car Smuggler', look: model('cloudcar'), d: 'A twin-pod cloud car running contraband from Bespin.' },
      B: { look: lk('sw_swoop', 'sw_bounty', 'dl44', Object.assign({ mount: 'swoop' }, SCUM)), d: 'A swoop gang that hits caravans and grabs the loot.' },
      S: { look: lk('sw_boba', 'sw_boba', 'ee3', { partsB: 'sw_jetpack_boba', parts: 'sw_kama', legC: '#6a6a52', bootC: '#3a3a2a', armC: '#6a6a52', handC: '#3a3a2a' }), d: 'Boba Fett, the galaxy\'s most feared bounty hunter, flying in on his jetpack.' },
      FB: { look: model('rancor', { big: true }), d: 'The rancor from the pit beneath Jabba\'s throne room.' },
      CH: { look: model('jabba', { big: true, hero: true }), d: 'Jabba the Hutt, crime lord of Tatooine. Every ally near him is paid, protected and terrified.' },
    },
    variant: {
      A: { look: lk('sw_cdguard', 'sw_crimson', 'vibroaxe', CRIM) },
      archer: { look: lk('sw_han', 'sw_crimson', 'dlt19', CRIM) },
      rider: { look: lk('sw_cdguard', 'sw_crimson', 'dl44', Object.assign({ mount: 'swoop' }, CRIM)) },
      spearman: { n: 'Electro-Pike Guard', look: lk('sw_cdguard', 'sw_crimson', 'electrostaff', CRIM) },
      skirmisher: { n: 'Cloud-Rider', look: lk('sw_cloudrider', 'sw_bounty', 'ionblaster', SCUM), ab: ['plunder'] },
      scout: { n: 'Syndicate Informant', look: lk('sw_spy', 'sw_spy', 'se14', CRIM) },
      defender: { look: lk('sw_cdguard', 'sw_crimson', 'vibroaxe', Object.assign({ partsN: 'sw_shield', big: true }, CRIM)), ab: ['guard'] },
      swordsman: { n: 'Petar Duellist', look: lk('sw_vos', 'sw_vos', 'petars', CRIM), ab: ['persist'], abx: ['dash'] },
      berserker: { n: 'Pyke Enforcer', look: lk('sw_pyke', 'sw_pyke', 'vibroaxe', { legC: '#4a5a3a', bootC: '#2a2a22', armC: '#6a6a5a', handC: '#6a6a5a' }), ab: ['ambush'] },
      catapult: { n: 'First Light Broadside', look: model('firstlight', { big: true }), ab: ['siege'] },
      knight: { n: 'Qi\'ra, Crimson Lieutenant', look: lk('sw_qira', 'sw_qira', 'petars', Object.assign({ mount: 'swoop' }, CRIM)) },
      mystic: { look: lk('sw_sithhood', null, 'staff', ROBE('#3a1a1e')) },
      herald: { n: 'Syndicate Envoy', look: lk('sw_twilek', 'sw_crimson', 'se14', Object.assign({ skinCol: '#c83a3a' }, CRIM)), ab: ['tribute'], abx: ['guard'] },
      warbeast: { n: 'Shadow Collective Rancor', look: model('rancor_dark', { big: true }), ab: ['terror'] },
      crossbowman: { n: 'Crimson Dawn Heavy', look: lk('sw_cdguard', 'sw_crimson', 'rotary', CRIM) },
      ballista: { n: 'First Light Battery', look: model('turbolaser_cd') },
      sapper: { n: 'Coaxium Saboteur', look: lk('sw_swoop', 'sw_bounty', 'thermal', SCUM) },
      assassin: { look: lk('sw_cdguard', 'sw_crimson', 'petars', CRIM) },
      glider: { n: 'YT-1300 Freighter', look: model('falcon_small'), ab: ['carry'] },
      B: { look: lk('sw_cloudrider', 'sw_bounty', 'ionblaster', Object.assign({ mount: 'swoop' }, SCUM)) },
      S: { look: lk('sw_maul', 'sw_maul', 'dsaber', Object.assign({ saber: '#ff2020', skinCol: '#b02a1a' }, CRIM, { legC: '#8a8a8e', bootC: '#5a5a5e', handC: '#b02a1a' })), d: 'Maul, once a Sith, now master of Crimson Dawn: a double-bladed saber and cybernetic legs.' },
      FB: { n: 'Vos\' Bodyguard', look: lk('sw_cdguard', 'sw_crimson', 'electrostaff', Object.assign({ big: true }, CRIM)) },
      CH: { look: lk('sw_vos', 'sw_vos', 'petars', Object.assign({ hero: true, noCape: 1 }, CRIM)), d: 'Dryden Vos: charming, refined and utterly lethal with his kyuzo petars.' },
    },
  };

  // ===================== MANDALORIANS / DEATH WATCH =====================
  const MANDO = (c1, c2, c3) => ({ c1, c2, c3: c3 || '#4a4a3e', legC: c3 || '#4a4a3e', bootC: '#3a2a1a', armC: c3 || '#4a4a3e', handC: '#2a2018', partsB: 'sw_jetpack' });
  const BESKAR = MANDO('#aab2bc', '#5a6a8a'), DW = MANDO('#4a5a78', '#2e384c', '#2a2c30');
  const ml = (head, weapon, o, base) => lk(head, 'sw_mando', weapon, Object.assign({}, base || BESKAR, o || null));
  VD.mandalore = {
    base: {
      A: { look: ml('sw_mando', 'dl44'), d: 'Beskar-armoured warriors with jetpacks. This is the Way.' },
      archer: { look: ml('sw_mando_rf', 'amban', MANDO('#6a7a5a', '#3a4a2a')), ab: ['pierce'], d: 'A Mandalorian sniper with a rangefinder and an Amban phase-pulse rifle.' },
      rider: { look: ml('sw_mando', 'dl44', Object.assign({ mount: 'speederbike' }, MANDO('#8a7a6a', '#5a3a2a'))), d: 'A Mandalorian hunter on a speeder bike, tracking a bounty.' },
      spearman: { look: ml('sw_mando', 'spear_beskar', MANDO('#c8ccd0', '#8a2a2a')), d: 'A lancer with a beskar spear that can block a lightsaber.' },
      skirmisher: { look: ml('sw_mando', 'whistlingbirds', MANDO('#8a6a4a', '#c8a030')), ab: ['splash'], d: 'Whistling birds: tiny wrist-launched missiles that strike every enemy around the target.' },
      scout: { look: ml('sw_foundling', 'dl44', Object.assign({ small: true }, MANDO('#8a9aa8', '#3a5a8a'))), d: 'A foundling in training, swift and keen-eyed.' },
      defender: { look: ml('sw_mando', 'dl44', Object.assign({ partsN: 'sw_shield' }, MANDO('#aab2bc', '#3a3a3e'))), ab: ['guard'], d: 'A beskar shieldbearer, rock-steady in the line.' },
      swordsman: { look: ml('sw_mando', 'beskad', MANDO('#5a7a9a', '#c8a030')), ab: ['duelist'], abx: ['dash'], d: 'A duellist with a curved beskad sabre, an old Mandalorian blade.' },
      berserker: { look: ml('sw_mando', 'vibroaxe', MANDO('#a02a1a', '#3a1a10')), d: 'A red-armoured berserker who fights harder the more it bleeds.' },
      catapult: { n: 'Mandalorian Rocket Battery', look: model('rocketbattery'), ab: ['splash'], d: 'A battery of rocket tubes behind a beskar shield.' },
      knight: { look: ml('sw_mando', 'dl44', MANDO('#3a5a8a', '#aab2bc')), ab: ['fly'], d: 'A jetpack commando who drops from the sky and keeps on fighting.' },
      mystic: { look: lk('sw_armorer', 'sw_armorer', 'hammer_armorer', { c1: '#c8a040', c2: '#8a6a24', c3: '#5a3a2a', legC: '#5a3a2a', bootC: '#3a2a1a', armC: '#8a6a4a', handC: '#3a2a1a' }), d: 'The Armorer forges beskar, mends the wounded and brings foundlings into the creed.' },
      herald: { n: 'Clan Herald', look: ml('sw_mando', 'dl44', Object.assign({ banner: true, parts: 'sw_mythosaur' }, MANDO('#3a5a8a', '#c8ccd0'))), ab: ['command'], abx: ['rally'], d: 'Carries the Mythosaur sigil of the clan into battle.' },
      warbeast: { look: model('mythcub'), d: 'A young mythosaur, the great beast of Mandalorian legend.' },
      crossbowman: { n: 'Flame Projector', look: ml('sw_mando', 'flamer_sw', MANDO('#c8a020', '#5a3a1a')), ab: ['burn'], abx: ['pierce'], d: 'A gauntlet flamethrower that sets enemies alight.' },
      ballista: { n: 'Beskar Flak Cannon', look: model('turbolaser_mando'), d: 'A flak battery that swats fighters out of the sky.' },
      sapper: { look: ml('sw_mando', 'thermal', MANDO('#5a5a4a', '#c86a1a')), d: 'A demolitions expert with thermal detonators and a jetpack to get clear.' },
      assassin: { look: ml('sw_nightowl', 'dl44', MANDO('#4a5a78', '#2e384c', '#2a2c30')), d: 'One of the Nite Owls, Clan Kryze\'s elite: silent and deadly.' },
      glider: { look: model('gauntlet'), d: 'A Kom\'rk-class Gauntlet fighter with swinging wings.' },
      B: { look: ml('sw_mando', 'e11', MANDO('#6a7a8a', '#c03020')), d: 'Jetpack troopers who fire from above and fly clear.' },
      S: { look: model('mythosaur', { big: true }), d: 'The Mythosaur itself, risen from the Living Waters of Mandalore.' },
      FB: { look: lk('sw_mando', 'sw_mando_heavy', 'rotary', Object.assign({ big: true }, MANDO('#3a5aa0', '#2a3a6a'))), d: 'A towering heavy infantryman with a rotary cannon and beskar plate.' },
      CH: { look: ml('sw_mando', 'darksaber', { hero: true, noCape: 1, noSash: 1, partsB: 'sw_cape_brown sw_jetpack', c1: '#c8ced6', c2: '#8a9098', c3: '#5a4a3a', legC: '#5a4a3a', armC: '#5a4a3a' }), d: 'Din Djarin, the Mandalorian, wielding the Darksaber with a foundling at his side.' },
    },
    variant: {
      A: { look: ml('sw_deathwatch', 'dl44', null, DW) },
      archer: { look: ml('sw_deathwatch', 'amban', null, DW), ab: ['pierce'] },
      rider: { look: ml('sw_deathwatch', 'dl44', { mount: 'speederbike' }, DW) },
      spearman: { n: 'Death Watch Lancer', look: ml('sw_deathwatch', 'spear_beskar', null, DW) },
      skirmisher: { n: 'Death Watch Rocketeer', look: ml('sw_deathwatch', 'whistlingbirds', null, DW), ab: ['splash'] },
      scout: { n: 'Death Watch Scout', look: ml('sw_deathwatch', 'dl44', { small: true }, DW) },
      defender: { look: ml('sw_deathwatch', 'dl44', { partsN: 'sw_shield' }, DW), ab: ['guard'] },
      swordsman: { n: 'Death Watch Swordsman', look: ml('sw_deathwatch', 'beskad', null, DW), ab: ['duelist'], abx: ['dash'] },
      berserker: { n: 'Super Commando', look: ml('sw_supercommando', 'vibroaxe', null, MANDO('#1c1c1e', '#b02020', '#2a2a2e')), ab: ['terror'] },
      catapult: { n: 'Death Watch Rocket Battery', look: model('rocketbattery'), ab: ['splash'] },
      knight: { look: ml('sw_deathwatch', 'dl44', null, DW), ab: ['fly'] },
      mystic: { n: 'Clan Vizsla Elder', look: lk('sw_deathwatch', null, 'staff', Object.assign({ c1: '#4a5a78', c2: '#2e384c' }, ROBE('#2a2c30'))) },
      herald: { n: 'Death Watch Banner-Bearer', look: ml('sw_deathwatch', 'dl44', { banner: true }, DW), ab: ['command'], abx: ['rally'] },
      warbeast: { n: 'Concordia Mythosaur Cub', look: model('mythcub_dark') },
      crossbowman: { n: 'Death Watch Flame Trooper', look: ml('sw_deathwatch', 'flamer_sw', null, DW), ab: ['burn'], abx: ['pierce'] },
      ballista: { n: 'Death Watch Flak Cannon', look: model('turbolaser_mando') },
      sapper: { n: 'Death Watch Bomber', look: ml('sw_deathwatch', 'thermal', null, DW) },
      assassin: { look: ml('sw_nightowl', 'dl44', null, DW) },
      glider: { n: 'Death Watch Gauntlet', look: model('gauntlet') },
      B: { look: ml('sw_deathwatch', 'e11', { partsB: 'sw_jetpack_dw' }, DW) },
      S: { look: model('gauntlet_big', { big: true }), m: { rng: 2 }, ab: ['fly', 'splash'], abx: ['trample'], d: 'Bo-Katan\'s Gauntlet gunship, strafing from three tiles away.' },
      FB: { look: lk('sw_deathwatch', 'sw_mando_heavy', 'rotary', Object.assign({ big: true }, DW)) },
      CH: { look: ml('sw_deathwatch', 'darksaber', { hero: true, noCape: 1, partsB: 'sw_cape sw_jetpack_dw' }, DW), d: 'Pre Vizsla, leader of Death Watch, holder of the ancient Darksaber.' },
    },
  };
})(globalThis.SL = globalThis.SL || {});
