/* Shardlands — Other-Verse champions.
   The Super Unit reward (city level 5+) calls a faction's champions in turn: three named heroes of its story,
   each with its own look, stats and moveset. A named champion answers only once in a game, and once fallen it
   is gone for good: it can never be called again or brought back. After all three, the reward calls a generic
   champion (an unnamed veteran of the same kind), which can be called again and again.
   Named characters no longer stand in the trainable rosters: those troops are renamed (and re-dressed) here
   as the faction's ordinary soldiers. Leaders are unchanged.
   Loaded after js/data/verse/*.js and js/data/otherverse.js. */
(function (SL) {
  'use strict';
  // a champion: name, look ({ from: roster key } copies that troop's look before it is renamed), [hp, atk, def, mv, rng], abilities, line
  const C = (n, look, st, ab, d) => ({ n, look, st, ab, d });
  const S = 'S'; // the faction's existing super unit fills this place

  SL.VERSE_HEROES = {
    // ================================================================ MARVEL
    avengers: {
      base: [
        C('Iron Man', { from: 'FB' }, [40, 5, 3, 2, 3], ['fly', 'pierce', 'escape'], 'Tony Stark in his latest Mark armour: flies over anything and fires his repulsors from three tiles, then jets away.'),
        C('Doctor Strange', { from: 'mystic' }, [38, 4, 3, 1, 2], ['freeze', 'heal', 'shove', 'farsight'], 'The Sorcerer Supreme: binds foes in the Crimson Bands of Cyttorak, heals his allies and sees far with the Eye of Agamotto.'),
        S,
        C('Hulkbuster Armour', { head: 'mv_ironlegion', torso: 'mv_ironlegion', weapon: 'ironfist', big: true }, [36, 4.5, 4, 1, 1], ['trample', 'unyielding'], 'A Stark Hulkbuster flown by remote: no pilot and no name, only a great deal of armour.'),
      ],
      variant: [
        C('Storm', { from: 'ballista' }, [38, 4.5, 3, 2, 3], ['fly', 'splash', 'shove'], 'Ororo Munroe rides the winds and calls lightning down on whole squads, blowing back whoever survives.'),
        C('Wolverine', { from: 'berserker' }, [46, 5, 3, 2, 1], ['regen', 'berserk', 'pounce'], 'Logan: adamantium claws and a healing factor. He mends every turn and gets deadlier the more he bleeds.'),
        S,
        C('Omega-Level Mutant', { head: 'mv_xsuit', torso: 'mv_xsuit', weapon: 'tkorb', big: true }, [34, 4.5, 3.5, 1, 2], ['splash', 'escape'], 'An unnamed mutant of terrifying power, newly trained at the Xavier Institute.'),
      ],
      ren: {
        swordsman: ['Jabari Warrior', { head: 'mv_jabari', torso: 'mv_jabari', weapon: 'club' }, 'A warrior of the Jabari mountain tribe with a heavy wooden club.'],
        knight: ['Stark Patriot Armour', null, 'A S.H.I.E.L.D. pilot in a patriot-painted Stark battle suit.'],
        mystic: ['Kamar-Taj Sorcerer', { head: 'mv_monk', partsB: null, partsN: null }, 'A Master of the Mystic Arts, trained at Kamar-Taj to mend allies with sling-ring sorcery.'],
        herald: ['S.H.I.E.L.D. Commander', { head: 'mv_agent', skinCol: null }, 'A field commander of S.H.I.E.L.D., calling the plays over the comms.'],
        crossbowman: ['S.H.I.E.L.D. Bowman', { head: 'mv_agent' }, 'A S.H.I.E.L.D. archer with a compound bow and trick arrows.'],
        sapper: ['Pym-Tech Sapper', { head: 'mv_agent', weapon: 'bomb' }, 'A Pym-Tech engineer who shrinks explosive charges into enemy works.'],
        assassin: ['Red Room Operative', null, 'A graduate of the Red Room, working for S.H.I.E.L.D. now.'],
        glider: ['EXO-7 Wingman', { head: 'mv_agent', skinCol: null }, 'A pararescue airman flying an EXO-7 wing suit.'],
        FB: ['Iron Legion Sentry', { head: 'mv_ironlegion', torso: 'mv_ironlegion', big: true }, 'A heavy Iron Legion suit standing guard over Avengers Tower.'],
      },
      vren: {
        archer: ['Optic-Blast Mutant', { head: 'mv_xsuit' }, 'A young mutant who fires beams of force from the eyes.'],
        spearman: ['Cryokinetic Mutant', { head: 'mv_xsuit', torso: 'mv_xsuit' }, 'A mutant who freezes the air into lances of ice.'],
        skirmisher: ['Pyrotechnic Mutant', null, 'A mutant who throws bursts of dazzling plasma fireworks.'],
        scout: ['Teleporter Mutant', null, 'A blue-furred mutant who vanishes in a puff of brimstone and reappears far away.'],
        defender: ['Steel-Skin Mutant', null, 'A mutant whose skin turns to organic steel.'],
        swordsman: ['Psi-Blade Mutant', null, 'A telepath who forms a blade of pure psychic energy.'],
        berserker: ['Feral Mutant', { head: 'mv_xsuit', torso: 'mv_xsuit' }, 'A mutant with bone claws and a feral temper.'],
        catapult: ['Plasma-Blast Mutant', null, 'A mutant who soaks up cosmic energy and lets it go in blasts of plasma.'],
        knight: ['Power-Absorber Mutant', { head: 'mv_xsuit' }, 'A flying mutant who borrows the strength of whoever she touches.'],
        mystic: ['Telepath Mutant', { head: 'mv_xsuit' }, 'A telepath who soothes and steadies the team\'s minds.'],
        herald: ['X-Men Squad Leader', { head: 'mv_xsuit', torso: 'mv_xsuit', weapon: 'tkorb', big: null, skinCol: null, partsB: 'sw_cape' }, 'A senior X-Man who leads a squad in the field.'],
        crossbowman: ['Kinetic-Charge Mutant', null, 'A mutant who charges playing cards with kinetic energy and throws them.'],
        ballista: ['Weather-Witch Mutant', { head: 'mv_xsuit', skinCol: null, partsB: null }, 'A mutant who calls lightning on a small scale.'],
        sapper: ['Time-Bomb Mutant', null, 'A mutant who makes glowing time bombs out of thin air.'],
        assassin: ['Phasing Mutant', null, 'A mutant who walks through walls and into enemy lines.'],
        glider: ['Winged Mutant', { head: 'mv_xsuit' }, 'A mutant born with great feathered wings.'],
        B: ['Askani Gunner', null, 'A soldier from a ruined future, back in time with a very big gun.'],
        FB: ['X-Men Elite', { head: 'mv_xsuit', torso: 'mv_xsuit', weapon: 'optic', big: true, skinCol: null, partsB: null }, 'A veteran X-Man of the Blue Team, trained in the Danger Room.'],
      },
    },
    thanosrealm: {
      base: [
        C('Corvus Glaive', { from: 'knight' }, [40, 5.5, 2.5, 2, 1], ['escape', 'persist', 'lifesteal'], 'The Black Order\'s blade in the dark: his glaive drinks the strength of every foe it cuts.'),
        C('Proxima Midnight', { from: 'herald' }, [42, 5, 3, 2, 2], ['pierce', 'dash', 'pin'], 'Thanos\'s fiercest daughter, hurling a trident of starlight that pins her prey in place.'),
        C('Ebony Maw', { from: 'FB' }, [38, 4.5, 2.5, 1, 3], ['hook', 'shove', 'terror'], 'The silver-tongued telekinetic of the Black Order, flinging and dragging foes about the field.'),
        S,
      ],
      variant: [
        C('Minn-Erva', { head: 'mv_kree', torso: 'mv_kree', weapon: 'bigrifle', skinCol: '#3a5a9a' }, [36, 5, 2.5, 1, 3], ['pierce', 'skyshot', 'farsight'], 'The Starforce sniper: a long rifle and a longer grudge.'),
        C('Korath the Pursuer', { from: 'FB' }, [40, 5, 3, 2, 1], ['dash', 'pounce', 'persist'], 'A cybernetic Kree hunter who runs his quarry down with twin blades.'),
        C('Yon-Rogg', { head: 'mv_kree', torso: 'mv_kree', weapon: 'kreegun', partsB: 'mv_cape_green' }, [44, 4.5, 3.5, 2, 2], ['command', 'rally', 'escape'], 'Commander of Starforce, who drives his team on in the name of the Supreme Intelligence.'),
        S,
      ],
      ren: {
        knight: ['Black Order Lancer', { head: 'mv_chitauri', skinCol: '#7a7a7e' }, 'A Black Order outrider with a long war-glaive.'],
        herald: ['Black Order Herald', { head: 'mv_chitauri', skinCol: '#7a7a7e' }, 'A herald of the Mad Titan, carrying his word and his trident.'],
        warbeast: ['Black Order Brute', { head: 'mv_gorilla', skinCol: '#4a4a4a' }, 'A hulking Black Order brute swinging a hammer on a chain.'],
        assassin: ['Black Order Psychic', null, 'A pale psychic of the Black Order who strikes at the mind.'],
        FB: ['Black Order Telekinetic', { head: 'mv_supergiant', skinCol: '#9a9aa0', partsB: 'sw_cape' }, 'A telekinetic adept of the Black Order.'],
      },
      vren: {
        FB: ['Kree Pursuer', { head: 'mv_kree', skinCol: null }, 'A cybernetic Kree hunter who runs his quarry down with twin blades.'],
      },
    },
    asgard: {
      base: [
        C('Brunnhilde, Valkyrie 142', { from: 'knight' }, [40, 5, 3, 3, 1], ['fly', 'charge', 'pounce'], 'The last of the Valkyrior, diving from the sky on her winged horse.'),
        C('Heimdall', { from: 'herald' }, [42, 4.5, 4, 1, 1], ['farsight', 'scout', 'guard', 'duelist'], 'The all-seeing guardian of the Bifrost: nothing moves in the realm without his knowing.'),
        C('Loki', { from: 'assassin' }, [36, 5, 2.5, 2, 1], ['stealth', 'convert', 'escape'], 'The God of Mischief: hidden by illusion, turning foes with the Mind Stone sceptre, gone before the blow lands.'),
        S,
      ],
      variant: [
        C('Grundroth', { head: 'mv_jotun', torso: 'mv_jotun', weapon: 'iceblade', big: true, skinCol: '#4a7ab8' }, [42, 5, 3, 1, 1], ['terror', 'berserk', 'duelist'], 'The frost giant who taunted Thor into war: a brawler with an ice blade for an arm.'),
        C('Utgard-Loki', { head: 'mv_jotun', torso: 'mv_jotun', weapon: 'icefist', skinCol: '#6a9ad8', partsB: 'mv_cape_green' }, [38, 4.5, 3, 2, 2], ['stealth', 'freeze', 'escape'], 'The giant-king of illusions, who hides in the snow and freezes foes solid.'),
        C('Ymir, the First Giant', { head: 'mv_jotun', torso: 'mv_jotun', weapon: 'iceblade', big: true, skinCol: '#d8ecf8', partsB: 'mv_cape_white' }, [55, 5.5, 4, 1, 1], ['freeze', 'trample', 'unyielding'], 'The primordial giant of ice, from whose body the frost giants came.'),
        S,
      ],
      ren: {
        herald: ['Bifrost Gatekeeper', { head: 'mv_asgard', torso: 'mv_einherjar', weapon: 'asgsword', skinCol: null, partsB: 'mv_cape_red' }, 'A watchman of the Bifrost, sounding the horn when the realm is threatened.'],
        assassin: ['Seidr Illusionist', { head: 'mv_asgard', weapon: 'dagger' }, 'A shadow-sorcerer who fights from behind a mirror-image of herself.'],
        knight: ['Valkyrie Shieldmaiden', null, 'A shieldmaiden of the Valkyrior on a winged horse.'],
        B: ['Valkyrie Wing', null, 'A flight of Valkyries diving on the enemy.'],
        warbeast: ['Great War-Wolf', null, 'A monstrous wolf of Asgard\'s kennels, bred from the blood of Fenris.'],
      },
      vren: {},
    },
    guardians: {
      base: [
        C('Gamora', { from: 'swordsman' }, [42, 5.5, 3, 2, 1], ['duelist', 'dash', 'persist'], 'The deadliest woman in the galaxy, cutting through one foe after another.'),
        C('Drax the Destroyer', { from: 'berserker' }, [50, 5, 3.5, 1, 1], ['berserk', 'unyielding', 'trample'], 'A warrior who takes everything literally, including the job of destroying you.'),
        C('Rocket', { from: 'FB' }, [36, 5, 2.5, 1, 3], ['splash', 'siege', 'pierce'], 'Not a raccoon. A genius with the biggest gun on Knowhere, and Groot on his back.'),
        S,
      ],
      variant: [
        C('Kraglin', { head: 'mv_kraglin', torso: 'mv_ravager', weapon: 'yaka' }, [38, 4.5, 3, 2, 2], ['pierce', 'escape', 'plunder'], 'Yondu\'s first mate, who learned to whistle the yaka arrow at last.'),
        C('Charlie-27', { from: 'warbeast' }, [52, 5, 4, 1, 1], ['trample', 'unyielding', 'guard'], 'A Jovian soldier of Stakar\'s crew, built for the crushing gravity of Jupiter.'),
        C('Stakar Ogord', { from: 'FB' }, [44, 5, 3.5, 2, 2], ['command', 'rally', 'plunder'], 'Starhawk, founder of the Ravagers, back to lead the old crew.'),
        S,
      ],
      ren: {
        swordsman: ['Kyln Blade-Fighter', { head: 'mv_ravager', torso: 'mv_kyln', skinCol: null }, 'A Kyln inmate who has made a sword out of a cell bar.'],
        berserker: ['Kylosian Brawler', { head: 'mv_ravager', big: null }, 'A tattooed Kylosian brawler with a knife in each hand.'],
        mystic: ['Insectoid Empath', null, 'An empath who calms allies and sends enemies to sleep.'],
        herald: ['Knowhere Broker', { head: 'mv_ravager' }, 'A Knowhere dealer in rare goods and rarer information.'],
        warbeast: ['Knowhere Security Dog', null, 'A telepathic security dog of Knowhere: a very good dog.'],
        sapper: ['Flora Colossus Sapling', null, 'A young tree-being of Planet X who roots into enemy works.'],
        assassin: ['Cyborg Assassin', { head: 'mv_rav_bald', skinCol: '#6a8ab0' }, 'A cyborg killer, rebuilt with more machine than flesh.'],
        B: ['Starhawk Fighter', null, 'A sleek M-class fighter flown by a Knowhere freelancer.'],
        FB: ['Hadron Gunner', { head: 'mv_ravager', torso: 'mv_kyln', skinCol: null, partsB: null }, 'A mercenary with a Hadron Enforcer cannon on his shoulder.'],
        S: ['Celestial Seed of Ego', null, 'One of the seeds Ego planted on a thousand worlds, grown into a living, world-eating mass.'],
      },
      vren: {
        mystic: ['Ravager Sorcerer', null, 'A mystic of the Ravagers who can see the future through his rings.'],
        warbeast: ['Jovian Brute', { head: 'mv_rav_plate' }, 'A huge Jovian Ravager, used to heavy gravity and heavier blows.'],
        B: ['Ravager Gunslinger', { head: 'mv_rav_goggles' }, 'A crystal-skinned Ravager who fires a pistol in each hand.'],
        FB: ['Ravager Captain', { head: 'mv_rav_mohawk', torso: 'mv_ravager', skinCol: '#e0b898' }, 'The captain of a Ravager ship, out for loot.'],
        S: ['Ravager Mothership', null, 'A Ravager mothership, heavy with guns and stolen cargo.'],
      },
    },
    latveria: {
      base: [
        C('Boris, the Loyal Retainer', { head: 'mv_latv', torso: 'mv_coat', weapon: 'sabre' }, [36, 4, 4, 1, 1], ['guard', 'mend', 'unyielding'], 'Doom\'s old servant and only friend, who guards his master\'s men to the last.'),
        C('Lucia von Bardas', { head: 'mv_frigga', torso: 'mv_hussar', weapon: 'doombolt', partsB: 'mv_pelisse' }, [38, 5, 3, 2, 2], ['siege', 'pierce', 'escape'], 'The Prime Minister of Latveria, a cold strategist in an armoured suit.'),
        C('Kristoff Vernard, Heir of Doom', { head: 'mv_doombot', torso: 'mv_doom', weapon: 'doombolt', big: true, partsB: 'mv_cape_green' }, [48, 5, 4, 1, 2], ['command', 'splash', 'unyielding'], 'Doom\'s chosen heir, raised in his armour and his image.'),
        S,
      ],
      variant: [
        C('Arnim Zola', { head: 'mv_hydraofficer', torso: 'mv_coat_lab', weapon: 'tkorb' }, [34, 4, 3, 1, 2], ['convert', 'mend', 'farsight'], 'HYDRA\'s mad genius: he brainwashes enemies into new recruits.'),
        C('Baron Zemo', { head: 'mv_hydra', torso: 'mv_hydra', weapon: 'sabre', partsB: 'sw_cape' }, [40, 5, 3, 2, 1], ['duelist', 'terror', 'escape'], 'A masked HYDRA baron and a master swordsman.'),
        C('The Winter Soldier', { from: 'assassin' }, [42, 5.5, 3, 2, 2], ['stealth', 'pierce', 'pounce'], 'HYDRA\'s ghost assassin with a metal arm, who strikes unseen.'),
        S,
      ],
      ren: {},
      vren: {
        assassin: ['HYDRA Asset', { head: 'mv_hydra' }, 'A conditioned HYDRA killer with no name, only a number.'],
      },
    },
    // ================================================================ STAR WARS
    empire: {
      base: [
        C('The Grand Inquisitor', { from: 'mystic' }, [40, 5, 3, 2, 1], ['dash', 'escape', 'persist'], 'The Pau\'an hunter of the Jedi, with a spinning double-bladed saber.'),
        C('Grand Admiral Thrawn', { head: 'sw_officer', torso: 'sw_navy', weapon: 'se14', skinCol: '#4a7ac8' }, [38, 4.5, 3.5, 2, 2], ['farsight', 'pierce', 'rally'], 'The blue-skinned Chiss tactician who studies the enemy\'s art and finds every weakness.'),
        S,
        C('Dark Trooper', { head: 'sw_death', torso: 'sw_death', weapon: 'rotary', big: true }, [36, 4.5, 4, 1, 1], ['unyielding', 'trample'], 'A black battle droid of the Dark Trooper project: no fear, no mercy and no name.'),
      ],
      variant: [
        C('General Hux', { from: 'herald' }, [34, 4, 3, 1, 2], ['command', 'terror', 'siege'], 'The ambitious general of the First Order, father of Starkiller Base.'),
        C('Captain Phasma', { from: 'defender' }, [42, 4.5, 4.5, 1, 2], ['guard', 'pierce', 'unyielding'], 'The chrome-armoured captain of the stormtroopers.'),
        C('Supreme Leader Snoke', { head: 'sw_sithhood', torso: 'sw_sith', weapon: 'forcelightning', skinCol: '#c8b8a0', partsB: 'sw_cape', big: true }, [46, 5, 3, 1, 2], ['hook', 'terror', 'lifesteal'], 'The scarred master of the First Order, who drags foes to him with the Force.'),
        S,
      ],
      ren: {
        mystic: ['Imperial Inquisitor', { head: 'sw_sithhood', skinCol: null }, 'One of the Inquisitorius, trained to hunt down surviving Jedi.'],
      },
      vren: {
        defender: ['Stormtrooper Captain', { head: 'sw_fostorm', torso: 'sw_fostorm', weapon: 'f11d', partsB: null, partsN: 'sw_pauldron_red' }, 'A First Order stormtrooper captain with a red pauldron.'],
      },
    },
    rebels: {
      base: [
        C('Han Solo', { head: 'sw_han', torso: 'sw_han', weapon: 'dl44' }, [38, 5, 3, 2, 2], ['dash', 'escape', 'persist'], 'Smuggler and scoundrel, who always shoots first and is gone before the smoke clears.'),
        C('Chewbacca', { head: 'sw_wookiee', torso: 'sw_wookiee', weapon: 'bowcaster', big: true, skinCol: '#7a5432', partsN: 'sw_bandolier' }, [48, 5, 3.5, 1, 2], ['berserk', 'guard', 'shove'], 'Han\'s Wookiee co-pilot, who can pull a stormtrooper\'s arms out of their sockets.'),
        S,
        C('Jedi Knight', { head: 'sw_jedihood', torso: 'sw_jedi', weapon: 'ls', saber: '#3aff5a', legC: '#d8c8a8', bootC: '#4a3420', armC: '#b8a888', handC: 'k' }, [36, 4.5, 3.5, 2, 1], ['duelist', 'escape'], 'A Jedi Knight of the new Order, trained in secret.'),
      ],
      variant: [
        C('Obi-Wan Kenobi', { head: 'sw_obiwan', torso: 'sw_jedi', weapon: 'ls', saber: '#3a8aff', legC: '#d8c8a8', bootC: '#4a3420', armC: '#b8a888', handC: 'k' }, [46, 4.5, 4.5, 1, 1], ['guard', 'unyielding', 'shove'], 'A master of Soresu, the defensive form: very hard to beat, and he has the high ground.'),
        C('Anakin Skywalker', { from: 'knight' }, [46, 5.5, 3, 2, 1], ['charge', 'persist', 'berserk'], 'The Chosen One: reckless, brilliant and dangerous when angered.'),
        S,
        C('Jedi Master', { head: 'sw_jedihood', torso: 'sw_jedi', weapon: 'ls', saber: '#3a8aff', partsB: 'sw_cape_brown', legC: '#d8c8a8', bootC: '#4a3420', armC: '#b8a888', handC: 'k' }, [36, 4.5, 3.5, 2, 1], ['duelist', 'escape'], 'A Jedi Master of the Republic, a general in the Clone Wars.'),
      ],
      ren: {},
      vren: {
        swordsman: ['Jedi Padawan', { head: 'sw_padawan', skinCol: null, weapon: 'ls', saber: '#3a8aff' }, 'A Padawan learner with a single blue lightsaber.'],
        knight: ['Jedi Knight', { head: 'sw_jedihood' }, 'A Jedi Knight who leads clone cavalry from the front.'],
        rider: ['Speeder Jedi', { head: 'sw_jedihood' }, 'A Jedi on a speeder bike, racing to wherever the fighting is hottest.'],
      },
    },
    hutts: {
      base: [
        C('Bossk', { head: 'sw_bossk', torso: 'sw_trando', weapon: 'rotary', skinCol: '#8a8a4a' }, [42, 5, 3.5, 1, 2], ['regen', 'plunder', 'pierce'], 'The Trandoshan hunter who regrows his wounds and collects pelts for the Scorekeeper.'),
        C('IG-88', { head: 'sw_ig88', torso: 'sw_droid', weapon: 'dlt19' }, [36, 5.5, 3, 2, 2], ['persist', 'escape', 'pierce'], 'An assassin droid with no fear and a long list of targets.'),
        S,
        C('Bounty Hunter Elite', { head: 'sw_weequay', torso: 'sw_bounty', weapon: 'ee3', partsB: 'sw_jetpack', skinCol: '#8a6a4a' }, [34, 4.5, 3, 2, 2], ['plunder', 'escape'], 'One of the Guild\'s best, with a jetpack and a full bounty board.'),
      ],
      variant: [
        C('Qi\'ra', { head: 'sw_qira', torso: 'sw_qira', weapon: 'petars' }, [38, 5, 3, 2, 1], ['duelist', 'stealth', 'escape'], 'Dryden Vos\'s lieutenant, quick with the Teräs Käsi and quicker with a plan.'),
        C('Enfys Nest', { head: 'sw_cloudrider', torso: 'sw_bounty', weapon: 'electrostaff' }, [40, 5, 3, 2, 1], ['dash', 'pounce', 'shove'], 'The masked leader of the Cloud-Riders, bought over to raid for the syndicate.'),
        S,
        C('Crimson Dawn Warlord', { head: 'sw_cdguard', torso: 'sw_crimson', weapon: 'electrostaff', big: true }, [34, 4.5, 3.5, 2, 1], ['duelist', 'tribute'], 'One of Crimson Dawn\'s faceless warlords, ruling a sector in the syndicate\'s name.'),
      ],
      ren: {},
      vren: {
        knight: ['Crimson Dawn Lieutenant', { head: 'sw_cdguard', torso: 'sw_crimson' }, 'A Crimson Dawn lieutenant on a swoop bike.'],
      },
    },
    mandalore: {
      base: [
        C('The Armorer', { from: 'mystic' }, [40, 4.5, 4, 1, 1], ['mend', 'guard', 'unyielding'], 'Keeper of the forge of the covert: she mends beskar and the warriors in it.'),
        C('Bo-Katan Kryze', { head: 'sw_nightowl', torso: 'sw_mando', weapon: 'dl44', partsB: 'sw_jetpack' }, [44, 5, 3.5, 2, 2], ['dash', 'escape', 'command'], 'The rightful ruler of Mandalore, leading her Nite Owls from the front.'),
        S,
        C('Beskar Juggernaut', { head: 'sw_mando', torso: 'sw_mando_heavy', weapon: 'flamer_sw', partsB: 'sw_jetpack', big: true }, [36, 4.5, 4, 1, 1], ['unyielding', 'burn'], 'A veteran Mandalorian in full heavy beskar, with a flame projector.'),
      ],
      variant: [
        C('Rook Kast', { head: 'sw_deathwatch', torso: 'sw_mando', weapon: 'amban', partsB: 'sw_jetpack_dw' }, [36, 5, 3, 2, 3], ['pierce', 'farsight', 'escape'], 'A Death Watch lieutenant and marksman.'),
        C('Gar Saxon', { head: 'sw_saxon', torso: 'sw_mando', weapon: 'dc17', partsB: 'sw_jetpack' }, [42, 5, 3.5, 2, 1], ['command', 'charge', 'escape'], 'The Imperial Viceroy of Mandalore, leading his super commandos.'),
        C('Tor Vizsla', { head: 'sw_vizsla', torso: 'sw_mando', weapon: 'darksaber', partsB: 'sw_cape', big: true }, [50, 5.5, 4, 2, 1], ['duelist', 'terror', 'persist'], 'Founder of Death Watch, the ancient warrior who first took the Darksaber.'),
        S,
      ],
      ren: {
        mystic: ['Covert Forgemaster', { head: 'sw_mando', torso: 'sw_mando' }, 'A smith of the covert who mends beskar and the warriors in it.'],
        glider: ['ST-70 Patrol Gunship', null, 'A battered ST-70 gunship, the kind of old pre-Empire patrol craft a bounty hunter flies, with twin engines and a carbonite freezer in the hold.'],
      },
      vren: {
        S: ['Kom\'rk Gauntlet Fighter', null, 'A heavy Mandalorian Gauntlet fighter, its wings folding as it lands its commandos.'],
      },
    },
    // ================================================================ MIDDLE-EARTH
    gondor: {
      base: [
        C('Faramir', { head: 'lo_faramir', torso: 'lo_ranger', weapon: 'lo_bow', partsB: 'lo_cape_ranger' }, [38, 4.5, 3, 2, 2], ['ambush', 'escape', 'farsight'], 'Captain of the Rangers of Ithilien, who strikes from the woods and is gone.'),
        C('Boromir', { from: 'B' }, [46, 5, 4, 1, 1], ['guard', 'rally', 'martyr'], 'The Steward\'s heir: he sounds the Horn of Gondor and makes his last stand for his friends.'),
        S,
        C('Captain of the Citadel', { head: 'lo_citadel', torso: 'lo_tower', weapon: 'lo_sword', partsB: 'lo_cape_black', partsN: 'lo_shield_gondor' }, [34, 4.5, 4, 1, 1], ['guard', 'command'], 'A captain of the White Tower\'s guard.'),
      ],
      variant: [
        C('Tar-Míriel', { from: 'B' }, [36, 4, 3, 2, 2], ['heal', 'mend', 'inspire'], 'The rightful queen of Númenor, beloved of the Faithful.'),
        C('Isildur', { from: 'FB' }, [44, 5, 3.5, 1, 1], ['duelist', 'pierce', 'persist'], 'Elendil\'s son, who will one day cut the Ring from Sauron\'s hand.'),
        S,
        C('Lord of Westernesse', { head: 'lo_numenor', torso: 'lo_pharazon', weapon: 'lo_sword', partsB: 'lo_cape_teal', partsN: 'lo_shield_numenor' }, [34, 4.5, 4, 1, 1], ['command', 'guard'], 'A great lord of Númenor in the days of its pride.'),
      ],
      ren: {
        B: ['Captain of Gondor', { head: 'lo_gondor' }, 'A captain of Gondor on horseback, with the White Tree on his shield.'],
        mystic: ['Healer of the Houses', { head: 'lo_gondor_open' }, 'A healer of the Houses of Healing, with athelas in hand.'],
      },
      vren: {
        B: ['Captain of Armenelos', { head: 'lo_numenor' }, 'A mounted captain of the royal city of Númenor.'],
        mystic: ['Faithful Seer', { head: 'lo_numenor' }, 'A seer of the Faithful who still speaks with the Elves.'],
        FB: ['Royal Guard of Elendil', { head: 'lo_numenor', torso: 'lo_numenor' }, 'A royal guard sworn to the house of Elendil.'],
      },
    },
    mordor: {
      base: [
        C('Gothmog', { from: 'herald' }, [40, 4.5, 3, 1, 1], ['command', 'terror', 'rally'], 'The deformed lieutenant of Morgul who drives the orc host against Minas Tirith.'),
        C('The Mouth of Sauron', { from: 'mystic' }, [36, 4, 3, 2, 1], ['terror', 'drain', 'farsight'], 'The Dark Lord\'s herald, whose words take the heart out of his foes.'),
        S,
        C('Nazgûl on a Fell Beast', { from: 'S', head: 'lo_nazgul' }, [36, 4.5, 3.5, 2, 1], ['fly', 'terror'], 'One of the Nine, riding a fell beast over the battle.'),
      ],
      variant: [
        C('Gríma Wormtongue', { from: 'mystic' }, [30, 3.5, 2.5, 1, 2], ['convert', 'stealth', 'drain'], 'Saruman\'s creature, whose whispers turn the king\'s own men against him.'),
        C('Uglúk', { from: 'herald' }, [42, 5, 3.5, 1, 1], ['command', 'berserk', 'persist'], 'The Uruk-hai captain who drives his hunters on through the night.'),
        C('Lurtz', { from: 'B' }, [46, 5.5, 3.5, 2, 2], ['charge', 'pierce', 'berserk'], 'The first of the Uruk-hai, the bowman who brought down Boromir.'),
        S,
      ],
      ren: {
        mystic: ['Black Númenórean Envoy', { head: 'lo_numenor', skinCol: '#c8b8a8' }, 'A Black Númenórean envoy who speaks for the Tower.'],
        herald: ['Orc Captain', { head: 'lo_blackuruk', weapon: 'lo_mace' }, 'An orc captain driving his company on with a mace.'],
      },
      vren: {
        mystic: ['Isengard Spy', { head: 'lo_dunland' }, 'A spy of Saruman, whispering at the courts of Men.'],
        herald: ['Uruk-hai Captain', null, 'A captain of the Uruk-hai, driving his hunters on.'],
        B: ['Uruk-hai Bowman', { head: 'lo_uruk' }, 'A great Uruk-hai with a heavy bow.'],
      },
    },
    erebor: {
      base: [
        C('Balin, Lord of Moria', { head: 'lo_dwarf_g', torso: 'lo_dwarf', weapon: 'lo_axe', partsN: 'lo_shield_dwarf' }, [40, 4.5, 4, 1, 1], ['guard', 'mend', 'command'], 'Thorin\'s wise old friend, who will one day try to retake Moria.'),
        C('Dwalin', { head: 'lo_dwarf_r', torso: 'lo_durin', weapon: 'lo_dwarfaxe' }, [46, 5, 3.5, 1, 1], ['berserk', 'persist', 'duelist'], 'The fiercest of Thorin\'s company, with an axe in each hand.'),
        S,
        C('Longbeard Champion', { head: 'lo_dwarf', torso: 'lo_iron', weapon: 'lo_warhammer', partsN: 'lo_shield_iron' }, [34, 4.5, 4, 1, 1], ['unyielding', 'guard'], 'A veteran champion of the Longbeards.'),
      ],
      variant: [
        C('Grór, Founder of the Iron Hills', { head: 'lo_dwarf_g', torso: 'lo_iron', weapon: 'lo_warhammer', partsB: 'lo_cape_red' }, [38, 4.5, 4.5, 1, 1], ['mend', 'guard', 'command'], 'Thrór\'s brother, who led his folk to the Iron Hills and made them a home.'),
        C('Náin, Son of Grór', { head: 'lo_ironhills', torso: 'lo_iron', weapon: 'lo_mattock', partsN: 'lo_shield_iron' }, [44, 5, 3.5, 1, 1], ['berserk', 'martyr', 'charge'], 'Dáin\'s father, who fell to Azog before the gates of Moria.'),
        C('Thorin Stonehelm', { head: 'lo_ironhills_b', torso: 'lo_durin', weapon: 'lo_dwarfaxe', partsN: 'lo_shield_iron' }, [46, 5, 4, 1, 1], ['charge', 'guard', 'rally'], 'Dáin\'s son, who will be King under the Mountain after him.'),
        S,
      ],
      ren: {
        berserker: ['Longbeard Berserker', { head: 'lo_dwarf_r' }, 'A Longbeard berserker who fights with no thought of defence.'],
        assassin: ['Tunnel Fighter', { head: 'lo_dwarf' }, 'A dwarf who fights in the dark of the tunnels.'],
      },
      vren: {
        berserker: ['Iron Hills Berserker', { head: 'lo_ironhills_b' }, 'An Iron Hills berserker, hard as the hills.'],
      },
    },
    lothlorien: {
      base: [
        C('Haldir of Lórien', { from: 'FB' }, [38, 5, 3, 1, 3], ['pierce', 'skyshot', 'ambush'], 'The Marchwarden of Lórien, whose arrows never miss.'),
        C('Arwen Undómiel', { head: 'lo_elf_dark', torso: 'lo_elf', weapon: 'lo_elfblade', mount: 'steed_elf' }, [38, 4.5, 3, 3, 1], ['escape', 'shove', 'swim'], 'Elrond\'s daughter, who calls up the river in flood against her pursuers.'),
        C('Elrond Half-elven', { from: 'herald' }, [42, 4.5, 4, 1, 1], ['heal', 'mend', 'command'], 'The Lord of Rivendell, bearer of Vilya, the mightiest of the Three.'),
        S,
      ],
      variant: [
        C('Tauriel', { from: 'B' }, [40, 5, 3, 2, 2], ['dash', 'escape', 'ambush'], 'Captain of the Elvenking\'s guard, swift with bow and knives.'),
        C('Oropher, First King of the Greenwood', { head: 'lo_mirkguard', torso: 'lo_thranduil', weapon: 'lo_glaive', partsB: 'lo_cape_green' }, [44, 5, 4, 1, 1], ['charge', 'berserk', 'martyr'], 'Thranduil\'s father, who led the Silvan elves into the Last Alliance and fell there.'),
        S,
        C('Silvan Warden', { head: 'lo_mirkwood', torso: 'lo_mirkwood', weapon: 'lo_twinknives', partsB: 'lo_cape_green' }, [34, 4.5, 3.5, 2, 1], ['ambush', 'escape'], 'A veteran warden of the Woodland Realm.'),
      ],
      ren: {
        herald: ['Rivendell Herald', { head: 'lo_noldor' }, 'A herald of Rivendell carrying word between the Elven-realms.'],
        crossbowman: ['Galadhrim Longbow', { head: 'lo_galadhrim' }, 'A Galadhrim archer with a great longbow.'],
        FB: ['Galadhrim Marchwarden', { head: 'lo_galadhrim' }, 'A marchwarden of the Golden Wood.'],
        assassin: ['Silent Warden', { head: 'lo_galadhrim' }, 'A warden who watches the borders of Lórien unseen.'],
        S: ['Eagle of the Misty Mountains', null, null],
      },
      vren: {
        B: ['Silvan Captain', { head: 'lo_mirkwood' }, 'A captain of the Woodland Realm, swift with bow and knives.'],
        berserker: ['Silvan Avenger', { head: 'lo_mirkwood' }, 'A Silvan elf who has sworn revenge on the spiders.'],
      },
    },
    rohan: {
      base: [
        C('Éowyn, Shieldmaiden of Rohan', { head: 'lo_eowyn', torso: 'lo_eowyn', weapon: 'lo_rohansword', partsN: 'lo_shield_rohan' }, [40, 5, 3, 2, 1], ['duelist', 'pierce', 'charge'], 'No man is she: the White Lady who slew the Witch-king.'),
        C('Éomer, Third Marshal', { from: 'FB' }, [46, 5, 3.5, 3, 1], ['charge', 'trample', 'rally'], 'Théoden\'s nephew, who leads the éored at the gallop.'),
        C('Helm Hammerhand', { head: 'lo_rohanguard', torso: 'lo_theoden', weapon: 'lo_warhammer', partsB: 'lo_cape_green' }, [52, 5.5, 4, 1, 1], ['terror', 'unyielding', 'berserk'], 'The legendary king who stalked the Dunlendings through the snow and slew them with his bare hands.'),
        S,
      ],
      variant: [
        C('Targg', { head: 'lo_dunland_fur', torso: 'lo_dunchief', weapon: 'lo_axe' }, [42, 5, 3, 2, 1], ['berserk', 'persist'], 'Wulf\'s brutal lieutenant.'),
        C('Freca, Lord of the West-march', { from: 'B' }, [44, 4.5, 3.5, 1, 2], ['tribute', 'command', 'guard'], 'Wulf\'s father, a rich and proud lord with Dunlending blood.'),
        S,
        C('Dunland Warlord', { head: 'lo_dunland', torso: 'lo_dunchief', weapon: 'lo_axe', partsB: 'lo_cape_fur' }, [34, 4.5, 3.5, 2, 1], ['charge', 'terror'], 'A warlord of the hill-tribes of Dunland.'),
      ],
      ren: {
        FB: ['Marshal of the Mark', { head: 'lo_rohan' }, 'A marshal of Rohan leading an éored at the gallop.'],
        berserker: ['Shieldmaiden of Rohan', { head: 'lo_rohan_hair' }, 'A shieldmaiden of the Mark, fierce as any rider.'],
        mystic: ['Healer of Edoras', { head: 'lo_rohan_hair' }, 'A healer from the hall of Meduseld.'],
      },
      vren: {
        B: ['Dunland Thane', { head: 'lo_dunland' }, 'A thane of the West-march with a bow.'],
        knight: ['Dunlending Chieftain', { head: 'lo_dunland_fur' }, 'A chieftain of the hill-men on a shaggy horse.'],
      },
    },
    // ================================================================ WARHAMMER 40,000
    imperium: {
      base: [
        C('Commissar Yarrick', { head: 'w4_cadian_off', torso: 'w4_cadian', weapon: 'w4_boltpistol', partsB: 'w4_cape_sister' }, [40, 4.5, 4, 1, 2], ['command', 'unyielding', 'rally'], 'The Old Man of Hades Hive, who simply refuses to die.'),
        C('Saint Celestine', { head: 'w4_sister', torso: 'w4_sister', weapon: 'w4_emperorsword', partsB: 'w4_halo_gm' }, [44, 5.5, 3, 2, 1], ['fly', 'zealous', 'inspire'], 'The Living Saint of the Adepta Sororitas, on wings of fire.'),
        C('Marneus Calgar', { head: 'w4_term_um', torso: 'w4_term_um', weapon: 'w4_powerhammer' }, [50, 5, 4.5, 1, 1], ['unyielding', 'command', 'guard'], 'Chapter Master of the Ultramarines, in Terminator armour with the Gauntlets of Ultramar.'),
        S,
      ],
      variant: [
        C('Tech-Priest Videx', { head: 'w4_techpriest', torso: 'w4_robe_mars', weapon: 'w4_electrostave', partsB: 'w4_servoarm' }, [36, 5, 3, 1, 1], ['zealous', 'terror', 'burn'], 'A fanatic of the Omnissiah who burns the unbeliever with crackling electro-staves.'),
        C('Magos Scaevola', { head: 'w4_enginseer', torso: 'w4_tech', weapon: 'w4_radium', partsB: 'w4_servoarm' }, [38, 4.5, 3.5, 1, 2], ['farsight', 'mend', 'poison'], 'An Explorator who cares only for the data, and how much of it there is.'),
        C('Magos Dominus Faustinius', { head: 'w4_techpriest', torso: 'w4_robe_mars', weapon: 'w4_omnistaff', partsB: 'w4_mechad', big: true }, [46, 5, 4, 1, 2], ['command', 'guard', 'unyielding'], 'The Magos Dominus who leads the Ark Mechanicus to the Necron tomb world of Silva Tenebris.'),
        S,
      ],
      ren: {},
      vren: {},
    },
    orks: {
      base: [
        C('Snikrot', { head: 'w4_ork_kommando', torso: 'w4_kommando', weapon: 'w4_kommknife' }, [40, 5.5, 3, 2, 1], ['stealth', 'ambush', 'pounce'], 'The Kommando boss known as Red Gobbo, who leaps out of the dark with two big knives.'),
        C('Boss Zagstruk', { head: 'w4_ork_goff', torso: 'w4_boy', weapon: 'w4_choppa', partsB: 'w4_ghazpack' }, [42, 5, 3, 3, 1], ['fly', 'charge', 'dash'], 'The Stormboy drill-boss, who drops out of the sky on his rokkit pack.'),
        C('Mad Dok Grotsnik', { head: 'w4_ork_mek', torso: 'w4_mega', weapon: 'w4_klaw', big: true }, [48, 5, 3.5, 1, 1], ['regen', 'berserk', 'lifesteal'], 'The mad painboy who rebuilt Ghazghkull\'s head, and is rather too keen on surgery.'),
        S,
      ],
      variant: [
        C('Lone-spear of Pech', { body: 'vmodel', kind: 'w4_kalamandra' }, [36, 5, 3, 2, 3], ['pierce', 'ambush', 'escape'], 'A lone hunter of the Kroot homeworld on a Kalamandra, hunting the greatest prey with a long rifle.'),
        C('Elder Flesh Shaper of Pech', { head: 'w4_shaper', torso: 'w4_shaper', weapon: 'w4_krootblade' }, [40, 4.5, 3.5, 1, 1], ['zealous', 'lifesteal', 'mend'], 'The eldest shaper of the kindred, who guides what the Kroot become by what they eat.'),
        S,
        C('Kroot War Shaper Veteran', { head: 'w4_shaper', torso: 'w4_kroot', weapon: 'w4_krootrifle', big: true }, [34, 4.5, 3.5, 2, 1], ['ambush', 'command'], 'A veteran war shaper of the kindred.'),
      ],
      ren: {},
      vren: {},
    },
    chaos: {
      base: [
        C('Kharn the Betrayer', { head: 'w4_khorne', torso: 'w4_khorne', weapon: 'w4_chainaxe' }, [44, 6, 3, 1, 1], ['berserk', 'persist', 'zealous'], 'The bloodiest of Khorne\'s champions, whose axe Gorechild never stops roaring.'),
        C('Ahriman', { head: 'w4_sorcerer', torso: 'w4_rubric', weapon: 'w4_sorcstaff', partsB: 'w4_cape_sorc' }, [38, 4.5, 3, 1, 3], ['splash', 'freeze', 'terror'], 'The greatest sorcerer of the Thousand Sons, burning the warp into his foes.'),
        C('Typhus, Herald of Nurgle', { head: 'w4_plague', torso: 'w4_plague', weapon: 'w4_warscythe' }, [50, 5, 4, 1, 1], ['poison', 'regen', 'unyielding'], 'The Traveller, wrapped in a cloud of plague flies, swinging the Manreaper.'),
        S,
      ],
      variant: [
        C('Trazyn the Infinite', { head: 'w4_nlord', torso: 'w4_nlord', weapon: 'w4_stafflight' }, [42, 4.5, 4, 1, 2], ['command', 'farsight', 'escape'], 'The collector of the Solemnace Galleries, who escapes death by jumping into a spare body.'),
        C('Orikan the Diviner', { head: 'w4_cryptek', torso: 'w4_necron', weapon: 'w4_stafflight' }, [36, 4.5, 3, 1, 3], ['freeze', 'farsight', 'splash'], 'The Cryptek astromancer who reads the stars and stops time.'),
        C('Vargard Obyron', { head: 'w4_lychguard', torso: 'w4_lychguard', weapon: 'w4_warscythe' }, [50, 5.5, 4.5, 1, 1], ['guard', 'unyielding', 'duelist'], 'Zahndrekh\'s loyal bodyguard, the finest warrior of the Sautekh.'),
        S,
      ],
      ren: {},
      vren: {},
    },
    aeldari: {
      base: [
        C('Jain Zar, the Storm of Silence', { head: 'w4_banshee', torso: 'w4_banshee', weapon: 'w4_witchblade' }, [40, 5.5, 3, 2, 1], ['terror', 'dash', 'pounce'], 'The Phoenix Lord of the Howling Banshees, whose scream stops the heart.'),
        C('Maugan Ra, the Harvester of Souls', { head: 'w4_reaper', torso: 'w4_reaper', weapon: 'w4_reaperlauncher' }, [40, 5.5, 3, 1, 3], ['splash', 'skyshot', 'pierce'], 'The Phoenix Lord of the Dark Reapers.'),
        C('Prince Yriel', { head: 'w4_guardian', torso: 'w4_avenger', weapon: 'w4_espear', partsB: 'w4_ecloak' }, [44, 5, 3.5, 2, 1], ['charge', 'command', 'pierce'], 'The Autarch of Iyanden, wielding the cursed Spear of Twilight.'),
        S,
      ],
      variant: [
        C('Lelith Hesperax', { head: 'w4_wych', torso: 'w4_wych', weapon: 'w4_hydra' }, [40, 5.5, 3, 2, 1], ['dash', 'escape', 'duelist'], 'The queen of the arena, the greatest gladiator of Commorragh.'),
        C('Drazhar, Master of Blades', { head: 'w4_incubi', torso: 'w4_incubi', weapon: 'w4_klaive' }, [46, 6, 3.5, 1, 1], ['persist', 'duelist', 'pierce'], 'The silent master of the Incubi.'),
        C('Urien Rakarth', { head: 'w4_haemon', torso: 'w4_haemon', weapon: 'w4_scalpel' }, [44, 4.5, 4, 1, 1], ['poison', 'regen', 'lifesteal'], 'The eldest Haemonculus, who has died and been regrown more times than he can count.'),
        S,
      ],
      ren: {},
      vren: {},
    },
    tyranids: {
      base: [
        C('The Red Terror', { body: 'vmodel', kind: 'w4_ravener', big: true }, [40, 5.5, 3, 2, 1], ['creep', 'pounce', 'lifesteal'], 'A monstrous Ravener that burrows under the lines and swallows its prey whole.'),
        C('The Deathleaper', { from: 'assassin' }, [36, 6, 2.5, 2, 1], ['stealth', 'pounce', 'terror'], 'The Lictor that hunts commanders, and seems to enjoy the fear.'),
        C('Old One Eye', { body: 'vmodel', kind: 'w4_carnifex', big: true }, [52, 5.5, 4, 1, 1], ['regen', 'trample', 'berserk'], 'The ancient Carnifex of Calth, whose wounds close as fast as they are cut.'),
        S,
      ],
      variant: [
        C('Primus of the Bladed Cog', { head: 'w4_primus', torso: 'w4_neophyte', weapon: 'w4_autostub', partsB: 'w4_thirdarm' }, [38, 5, 3, 2, 1], ['command', 'ambush', 'pounce'], 'The war-leader of the Bladed Cog cult, who planned the uprising for generations.'),
        C('Magus of the Hivecult', { head: 'w4_magus', torso: 'w4_magus', weapon: 'w4_gscstaff' }, [36, 4.5, 3, 1, 2], ['convert', 'terror', 'stealth'], 'The psychic prophet of the Hivecult, who bends minds to the Star Children.'),
        C('Abominant of the Pauper Princes', { head: 'w4_aberrant', torso: 'w4_aberrant', weapon: 'w4_powerhammer', big: true }, [50, 5.5, 3.5, 1, 1], ['regen', 'berserk', 'unyielding'], 'The great mutant sledgehammer of the Pauper Princes cult, worshipped as a saint.'),
        S,
      ],
      ren: {
        assassin: ['Ravener Stalker', { body: 'vmodel', kind: 'w4_ravener' }, 'A serpentine Ravener that bursts out of the ground beneath its prey.'],
      },
      vren: {},
    },
    // ================================================================ TOY SOLDIERS
    greenarmy: {
      base: [
        C('Vikki Grimm', { head: 'ty_vikki', torso: 'ty_vikki', weapon: 'ty_pistol' }, [34, 4, 3, 2, 2], ['farsight', 'stealth', 'escape'], 'Colonel Grimm\'s daughter, a reporter who goes where the story is and sees everything.'),
        C('Thick', { from: 'FB' }, [48, 5, 4, 1, 2], ['splash', 'unyielding', 'guard'], 'Bravo Company\'s heavy gunner: not the brightest, but the toughest soldier in the Green Army.'),
        S,
        C('Green Commando Veteran', { head: 'ty_helm', torso: 'ty_sarge', weapon: 'ty_thompson' }, [34, 4.5, 3.5, 1, 1], ['command', 'dash'], 'A veteran commando of the Green Army, trained by Sarge himself.'),
      ],
      variant: [
        C('The AWOL Green Colonel', { head: 'ty_cap', torso: 'ty_officer', weapon: 'ty_pistol' }, [36, 4, 3.5, 1, 1], ['command', 'terror', 'ambush'], 'The Green colonel who went dark on a jungle island, and came back fighting for himself.'),
        C('Hypnotized Scorch', { head: 'ty_goggles', torso: 'ty_turncoat', weapon: 'ty_flamer' }, [40, 5, 3, 1, 1], ['burn', 'berserk', 'splash'], 'Bravo Company\'s flamethrower specialist, brainwashed by Blintz\'s hypno-ray.'),
        C('Hypnotized Riff', { head: 'ty_headset', torso: 'ty_turncoat', weapon: 'ty_bazooka' }, [42, 5.5, 3, 1, 2], ['siege', 'pierce', 'skyshot'], 'Bravo Company\'s anti-tank man, brainwashed and turned on his old squad.'),
        S,
      ],
      ren: {
        FB: ['Green Heavy Gunner', { head: 'ty_helm' }, 'A big Green soldier with a heavy machine gun.'],
      },
      vren: {
        FB: ['Brainwashed Heavy Gunner', null, 'A big Green heavy gunner, captured and brainwashed: spinning eyes, a Tan headband and a machine gun he turns on his old friends.'],
      },
    },
    tanarmy: {
      base: [
        C('Major Mylar', { head: 'ty_beret', torso: 'ty_officer', weapon: 'ty_pistol' }, [36, 4.5, 3, 2, 1], ['stealth', 'convert', 'escape'], 'The scheming Tan major who once plotted a coup against Plastro himself.'),
        C('Field Marshal Tannenburg', { head: 'ty_cap', torso: 'ty_plastro', weapon: 'ty_pistol' }, [42, 4.5, 4, 1, 2], ['command', 'rally', 'guard'], 'Plastro\'s second-in-command, who runs the Tan Republic while the general is away.'),
        C('Baron Von Beige', { body: 'vmodel', kind: 'ty_huey', big: true }, [40, 5, 3, 3, 2], ['fly', 'splash', 'terror'], 'The Tan Baron, a masked ace of the air with a machine voice.'),
        S,
      ],
      variant: [
        C('The Mold Master', { head: 'ty_vgas', torso: 'ty_vengeance', weapon: 'ty_wrench' }, [36, 4, 3.5, 1, 1], ['raise', 'mend', 'guard'], 'Keeper of the stolen infantry molds, who melts the fallen down and pours out new Vengeance troopers.'),
        C('The Masked Executioner', { head: 'ty_vmask', torso: 'ty_vengeance', weapon: 'ty_machete', partsB: 'ty_vbanner' }, [42, 5.5, 3, 2, 1], ['terror', 'persist', 'duelist'], 'Lord Malice\'s headsman in the Tan POW camps.'),
        S,
        C('Vengeance Super-Trooper', { head: 'ty_vmask', torso: 'ty_vengeance', weapon: 'ty_m60', big: true }, [34, 4.5, 3.5, 1, 2], ['splash', 'unyielding'], 'A Vengeance trooper fresh from the stolen molds, poured twice as thick.'),
      ],
      ren: {
        S: ['Tan Super-Heavy Tank', null, null],
      },
      vren: {},
    },
    bluearmy: {
      base: [
        C('Agent Cobra Blue', { head: 'ty_fedora', torso: 'ty_spy', weapon: 'ty_silencer' }, [34, 5, 3, 2, 1], ['stealth', 'drain', 'pounce'], 'A Blue spy working for the Tan, who sells secrets and steals stars.'),
        C('Agent Powers', { head: 'ty_shades', torso: 'ty_suit', weapon: 'ty_pistol' }, [38, 4.5, 3.5, 2, 2], ['command', 'convert', 'escape'], 'A Blue agent who leads Green squads into battle, for the right price.'),
        C('The Blue Spy', { head: 'ty_cap', torso: 'ty_double', weapon: 'ty_suppressed' }, [40, 5, 3, 2, 2], ['sneak', 'farsight', 'escape'], 'The Blue Spy who fought beside Sarge in the Turf Wars, and slipped every trap.'),
        S,
      ],
      variant: [
        C('Saucer Captain', { body: 'vmodel', kind: 'ty_alsaucer', big: true }, [38, 5, 3, 3, 2], ['fly', 'splash', 'escape'], 'The captain of the saucer that crashed on the Tan bunker.'),
        C('Brood Queen', { head: 'ty_bug_ant', torso: 'ty_chitin_big', weapon: 'ty_stinger', big: true, partsB: 'ty_bugwings' }, [46, 5, 3.5, 1, 1], ['poison', 'regen', 'swarm'], 'The swollen queen of the alien hive, guarded by her swarm.'),
        S,
        C('Alien Warrior Drone', { head: 'ty_bug', torso: 'ty_chitin_big', weapon: 'ty_disint', big: true }, [34, 4.5, 3.5, 1, 2], ['pierce', 'terror'], 'A big orange warrior-drone of the alien hive with a disintegrator.'),
      ],
      ren: {
        S: ['Blue Mobile Command', null, null],
      },
      vren: {},
    },
    greyarmy: {
      base: [
        C('The Swamp Fox', { head: 'ty_ghillie', torso: 'ty_ghillie', weapon: 'ty_sniper', partsB: 'ty_reeds' }, [36, 5, 3, 2, 3], ['stealth', 'ambush', 'pierce'], 'The guerrilla legend of the Grey swamps, who strikes from the reeds and is never caught.'),
        C('The Grey Bogeyman', { head: 'ty_bandana', torso: 'ty_swamp', weapon: 'ty_machete' }, [42, 5.5, 3, 2, 1], ['terror', 'sneak', 'pounce'], 'The Grey that Sarge\'s dad told stories about at night: you only see him once.'),
        S,
        C('Grey Guerrilla Captain', { head: 'ty_reedhat', torso: 'ty_swamp', weapon: 'ty_thompson' }, [34, 4.5, 3.5, 1, 1], ['ambush', 'command'], 'A captain of the Grey guerrillas.'),
      ],
      variant: [
        C('The Patchwork Sergeant', { head: 'ty_zombie2', torso: 'ty_stitched', weapon: 'ty_shotgun' }, [42, 5, 3.5, 1, 1], ['regen', 'zealous', 'unyielding'], 'Dr. Madd\'s first masterpiece: a sergeant stitched together from three different armies.'),
        C('Madd\'s Behemoth', { body: 'vmodel', kind: 'ty_behemoth', big: true }, [50, 5.5, 4, 1, 1], ['trample', 'regen', 'terror'], 'A giant zombie of Dr. Madd\'s, sewn together from a whole platoon.'),
        S,
        C('Serum-Dosed Zombie Brute', { head: 'ty_zombie3', torso: 'ty_stitched', weapon: 'ty_hook', big: true }, [34, 4.5, 3.5, 1, 1], ['regen', 'berserk'], 'A zombie soldier dosed with Dr. Madd\'s glowing serum.'),
      ],
      ren: {},
      vren: {},
    },
  };

  // ---------------------------------------------------------------- building the champions
  SL.HERO_SLOTS = ['_s1', '_s2', '_s3', '_sg'];
  const VPJ = SL.VERSE_PROJ || {};
  const projOf = L => L && (L.proj || VPJ[L.weapon] || (L.body === 'vmodel' && VPJ[L.kind])) || null;
  const patchLook = (L, p) => { const o = Object.assign({}, L); for (const k in p) { if (p[k] == null) delete o[k]; else o[k] = p[k]; } return o; };
  for (const f of SL.VERSE_LIST || []) {
    const H = SL.VERSE_HEROES[f.id]; if (!H) continue;
    const keys = Object.assign({}, f.kit, { A: f.uniqueA && f.uniqueA.id, B: f.uniqueB && f.uniqueB.id, S: f.superUnit && f.superUnit.id, FB: f.fbUnit && f.fbUnit.id });
    const vm = SL.VARIANT_MAP[f.id] || (SL.VARIANT_MAP[f.id] = {});
    const oldS = f.superUnit, oldSV = SL.UNITS[vm[oldS.id]] || oldS;
    // the looks of the troops before any are renamed, so a champion can take its old look
    const snap = side => { const o = {}; for (const k in keys) { const id = side ? vm[keys[k]] : keys[k], u = id && SL.UNITS[id]; if (u) o[k] = { look: u.look, proj: u.proj }; } return o; };
    const was = [snap(false), snap(true)];
    const build = (d, side, slot) => {
      const sup = side ? oldSV : oldS, id = f.id + SL.HERO_SLOTS[slot] + (side ? '_V' : '');
      let u;
      if (d === S) u = Object.assign({}, sup, { id, look: Object.assign({}, sup.look), ab: (sup.ab || []).slice() });
      else {
        let look = d.look;
        if (!look.from && look.head) look = Object.assign({ noBelt: 1, noSash: 1, legs: 'plain', back: 'none' }, f.verse === 'toys' ? { noCape: 1, legC: 'p', armC: 'p', handC: 'k', bootC: 's', bootH: 1.8 } : null, look);
        if (look.from) { const src = was[side][look.from] || { look: sup.look }; look = patchLook(src.look || {}, Object.assign({}, look, { from: null })); if (!look.proj && src.proj) look.proj = src.proj; }
        const [hp, atk, def, mv, rng] = d.st;
        u = Object.assign({}, sup, { id, name: d.n, look: Object.assign({}, look), hp, atk, def, mv, rng, ab: d.ab.slice(), desc: d.d });
        const pj = projOf(look); if (pj) { u.proj = pj; u.look.proj = pj; } else delete u.proj;
      }
      u.ab = u.ab.filter(a => a !== 'rebirth' && a !== 'hero');
      u.super = true; u.faction = f.id; u.baseType = 'colossus'; u.cost = 0; u.heroSlot = slot + 1; u.named = slot < 3; u.superOf = f.id;
      if (side) u.vvar = f.id; else delete u.vvar;
      SL.UNITS[id] = u; return u;
    };
    f.heroLine = [];
    for (let i = 0; i < 4; i++) {
      const b = build(H.base[i], 0, i), v = build(H.variant[i], 1, i);
      vm[b.id] = v.id; f.heroLine.push(b.id);
    }
    // the troops who were named heroes become ordinary soldiers of their side
    const rename = (map, side) => { for (const k in map || {}) {
      const id = side ? vm[keys[k]] : keys[k], u = id && SL.UNITS[id]; if (!u) continue;
      const [n, p, d] = map[k];
      if (n) u.name = n; if (p) u.look = patchLook(u.look, p); if (d) u.desc = d;
      // a renamed super unit renames the champion place that copies it
      if (k === 'S') (side ? H.variant : H.base).forEach((x, i) => { if (x !== S) return; const h = SL.UNITS[side ? vm[f.heroLine[i]] : f.heroLine[i]]; if (n) h.name = n; if (d) h.desc = d; });
    } };
    rename(H.ren, 0); rename(H.vren, 1);
    oldS.retired = true; if (oldSV !== oldS) oldSV.retired = true; // kept only so older saves still load
    f.superUnit = SL.UNITS[f.heroLine[0]];
    if (f.variant) { f.variant.s = SL.UNITS[vm[f.heroLine[0]]].name; }
  }
  if (SL.clearVerseSkins) SL.clearVerseSkins();
})(globalThis.SL = globalThis.SL || {});
