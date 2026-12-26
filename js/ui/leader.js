/* Leader screen: talking to another faction face to face. Their leader (the faction's champion) stands
   before their capital, greets you in their own manner and answers what you say. */
(function (SL) {
  'use strict';
  const W = SL.W, h = W.h, G = SL.G, U = SL.U;
  const LD = SL.Leader = {};

  // ---- what leaders say ----
  // {me} your faction, {them} theirs, {leader} the speaker, {amt} stars
  const L = {
    meet: {
      tribe: ['Strangers! The {them} greet the {me}. Walk softly on our land and we will do the same.', 'So the {me} are real after all. I am {leader}. Let our first days be quiet ones.', '{leader} of the {them} bids you welcome. A truce, then, and we shall see what you are made of.'],
      myth: ['Mortals of the {me}... I am {leader}. The {them} have watched your fires for a long time.', 'The old songs spoke of a people like you. I am {leader}. Let there be a truce, for now.', 'You stand before {leader} of the {them}. Few are given that honour. Do not waste it.'],
      evil: ['Fresh faces. I am {leader}. Enjoy the truce, {me}: it will not last forever.', 'The {them} see you, little {me}. For three days, we smile.', 'Ah, neighbours. {leader} greets you. How... delightful.'],
      fantasy: ['Well met, {me}! {leader} of the {them}, at your service. For now.', 'Oh! Visitors! The {them} have not had visitors in ages. I am {leader}.', 'Hail, {me}. {leader} speaks for the {them}. Let us keep the peace while we learn your ways.'],
    },
    greet: {
      devoted: ['Our dearest friends, the {me}! {leader}\'s hall is yours.', 'The {me}! There is no one we would rather see.', 'Come in, come in. Whatever you need, {me}, ask it.'],
      cold: ['The {me}. We have not forgotten what you are.', 'Speak, {me}, though we doubt we will like it.', 'Our trust in you is thin, {me}. Do not waste our time.'],
      furious: ['YOU. You have the gall to come here?', 'Every word you speak makes us angrier, {me}. Choose them carefully.', 'The {them} remember everything you have done. Everything.'],
      friendly: ['Our friends the {me}! What brings you to {leader}\'s hall?', 'Always good to see the {me}. Speak, and we listen.', 'Ah, the {me}. You are welcome here.'],
      wary: ['The {me}. What do you want?', '{leader} is listening. Be brief.', 'Speak your piece, {me}.'],
      hostile: ['You dare show your face here, {me}?', 'Say what you came to say, and go.', 'The {them} have long memories, {me}. Choose your words with care.'],
      war: ['Have you come to beg, {me}?', 'Our blades are still wet. Speak quickly.', 'If you want peace, it will cost you.'],
      ally: ['Ally! Together none can stand against us.', 'Our banners fly side by side, {me}. What do you need?', 'Welcome, friend. The {them} stand with you.'],
    },
    persona: {
      conqueror: ['Our warriors grow restless.', 'Steel settles more than words.', 'The weak serve the strong. Remember which you are.'],
      raider: ['The wind is good for raiding this season.', 'We take what we need, and we need a great deal.', 'Fast in, fast out. That is our way.'],
      guardian: ['Our walls are high, and we like them that way.', 'Cross our border with an army, and you will not cross back.', 'We strike no one first. We forget no one either.'],
      builder: ['Our cities grow. Yours could too, in peace.', 'We would rather lay stones than break them.', 'Come and see what we have built.'],
      merchant: ['Everything has a price. Shall we find yours?', 'Our markets are open, if your purse is.', 'Trade makes better neighbours than war.'],
      scholar: ['Knowledge shared is knowledge doubled.', 'Our libraries are open to friends.', 'We study war so that we need not wage it.'],
      explorer: ['Have you seen what lies beyond the mountains? We have.', 'Our scouts have mapped half the world. Shall we compare?', 'There is always another horizon.'],
      zealot: ['The faithful prosper. The faithless... less so.', 'Our gods are watching you, {me}.', 'Raise a shrine, and we may yet be friends.'],
      schemer: ['Friends, surely! We are always friends, until we are not.', 'A pleasure, truly. What can I do for you?', 'Everyone has their uses. Even you.'],
      oathkeeper: ['Our word is iron. Is yours?', 'We keep every oath we swear.', 'Stand by us, and we will stand by you to the last.'],
      seafarer: ['The sea is wide, and our ships are many.', 'Our harbours are full and our sails are set.', 'Whoever holds the coasts holds the world.'],
      hermit: ['We ask only to be left alone.', 'Keep to your lands, and we will keep to ours.', 'Few are welcome here. Be brief.'],
      rusher: ['Our warriors grow restless.', 'Steel settles more than words.'],
      turtle: ['Our walls are high, and we like them that way.', 'We want only to be left in peace.'],
      balanced: ['We weigh every word.', 'Strength and patience, both.'],
    },
    // what they remember about you
    mem: {
      took: ['You took {a} from us. We have not forgotten.', '{a} was ours. One day it will be again.'],
      slew: ['You struck down {a}. Our people still mourn.', 'The blood of {a} is on your hands.'],
      walled: ['Your walls along our border do not go unnoticed.', 'Why build walls against us, {me}?'],
      betrayed: ['You broke your word to us once. Once.', 'We trusted you, and you betrayed us.'],
      attacked: ['You made war on us. We remember.', 'Our wounds from your war are not yet healed.'],
      demanded: ['You once demanded tribute of us. Insolent.', 'We have not forgotten your demands.'],
      refused: ['You turned down our offer before.', 'Last time you would not deal with us.'],
      gift: ['We remember your generosity.', 'Your gifts were well received.'],
      paid: ['You paid us tribute once. Wise.', 'You know how to keep a neighbour happy.'],
      joined: ['You fought beside us against the {a}. We are grateful.', 'You answered our call to arms. That counts for much.'],
      traded: ['Our trade has served us both well.', 'A good partner in trade, you are.'],
      helped: ['You came to our aid when we needed it.', 'We have not forgotten your help.'],
      trespass: ['Your soldiers walk our land without leave. Take them home.', 'Keep your troops off our land, {me}.'],
      allyfoe: ['You call the {a} your allies. The {a} are our enemies.', 'You chose the {a} over us. We noticed.'],
      hitally: ['You attacked the {a}, our friends. That was an attack on us.', 'The {a} are our allies, and you made war on them.'],
      peace: ['We ended a war together once. Let us not start another.', 'The peace we made still holds. Good.'],
    },
    counter: ['Not for that. Make it ★{amt} and we have a deal.', 'You will have to do better. ★{amt}, and it is done.', 'Hmm. ★{amt}, and you have yourself a bargain.'],
    counterAsk: ['We would want less in return: ask only ★{amt}.', 'Take ★{amt} off your price, and we agree.'],
    techYes: ['A fair exchange of learning.', 'Knowledge for knowledge. Done.', 'Our scholars will be pleased.'],
    techNo: ['Our secrets stay ours.', 'That knowledge is not for sale.', 'No. Find it yourselves.'],
    mapYes: ['Let our mapmakers compare their work.', 'Done. The world just got smaller.', 'Here are our charts. Guard them well.'],
    mapNo: ['Our maps are our own.', 'We would rather you did not know where we have been.', 'No.'],
    bordersYes: ['Very well. Let our peoples pass freely.', 'Our roads are open to you.', 'Agreed. Walk freely among us.'],
    bordersNo: ['Our borders stay closed.', 'We do not want your soldiers on our roads.', 'Not yet. Perhaps when we trust you more.'],
    joinYes: ['Then the {a} will face us both!', 'We march against the {a}. Together!', 'Done. The {a} will regret their choices.'],
    joinNo: ['That is your war, not ours.', 'We have no quarrel with the {a}.', 'We will not shed blood for your feud.'],
    offerTech: ['Shall we trade what our scholars know?', 'We have learning to share, and learning we want.', 'A trade of knowledge, {me}?'],
    offerMap: ['Our mapmakers want to see your charts. A trade?', 'Let us swap maps, and both see the world better.'],
    offerBorders: ['Let our peoples pass freely through each other\'s lands.', 'Open your borders to us, and ours are open to you.'],
    offerJoin: ['The {a} threaten us both. Join us against them!', 'March with us against the {a}, {me}.', 'Help us crush the {a}, and you will not regret it.'],
    theyWarProvoked: ['Your soldiers stand on our land uninvited. We will drive them out!', 'You were warned to keep off our land. Now it is war.'],
    peaceYes: ['Very well. Let the fighting end.', 'Peace, then. The {them} will hold to it.', 'Enough blood. We accept.'],
    peaceNo: ['Peace? Not while we are winning.', 'Not today, {me}.', 'You will have to do better than that.'],
    allyYes: ['Together, then! The {them} stand with the {me}.', 'An alliance. Our foes should worry.', 'Gladly. Our banners fly as one.'],
    allyNo: ['We do not know you well enough yet.', 'An alliance? Perhaps one day.', 'The {them} walk alone. For now.'],
    gift: ['A generous gift. The {them} will remember it.', 'Stars! You are kinder than we thought, {me}.', 'We accept this token gladly.'],
    paid: ['Take your {amt} stars, and leave us be.', 'Fine. {amt} stars. Do not get used to it.', 'Here. Now stay away from our borders.'],
    unpaid: ['Pay you? Come and take it, if you can.', 'The {them} pay no one. Try that again and see.', 'Ha! You will get nothing from us.'],
    warOnThem: ['So be it. The {them} will not forget this betrayal.', 'You have chosen war. You will regret it.', 'Then we meet on the battlefield, {me}.'],
    theyWar: ['The {them} have had enough of you, {me}. Prepare yourselves.', 'Our patience is at an end. This means war.', 'Your lands look better under our banners. To arms!'],
    theyWarBetray: ['Treaties are made to be broken, {me}. War!', 'I am sorry, old friend. The {them} march.', 'Peace was pleasant while it lasted. No longer.'],
    offerPeace: ['This war bleeds us both. Shall we end it?', 'Let us lay down our weapons, {me}.', 'The {them} offer peace. Will you take it?'],
    offerAlly: ['We have been good neighbours. Let us be allies.', 'Stand with the {them}, {me}, and we will stand with you.', 'Together we would be unstoppable. An alliance?'],
    offerDemand: ['Your little realm sits in our shadow, {me}. {amt} stars, and it stays that way.', 'Pay us {amt} stars, and we will look elsewhere.', 'The {them} require {amt} stars. Refuse, and we will remember.'],
    youPaid: ['Wise. Very wise.', 'You understand how things are. Good.', 'A sensible choice, {me}.'],
    youRefused: ['You will regret that.', 'Brave. Foolish, but brave.', 'Then we shall settle this another way.'],
    youAccept: ['Good. Our people will rejoice.', 'Then it is done.', 'A fine day for the {them} and the {me}.'],
    youDecline: ['A pity. The offer will not stay open forever.', 'As you wish.', 'Remember that you refused us.'],
    refuse: {
      cold: ['{why}. Until that is mended, we will not discuss such things.', 'Trust is earned, {me}, and you have not earned it. {why}.', 'No. {why}, and we have not forgotten.'],
      hostile: ['{why}. And now you ask us for favours? Peace or tribute: those are the only words we will hear.', 'After this? {why}. No.', 'Do not mistake our patience for friendship. {why}.'],
      furious: ['{why}! Get out of our sight!', 'You ask this of us? {why}! We would sooner burn our own fields.', 'Not while {leader} draws breath. {why}.'],
    },
    later: ['Until we meet again.', 'Farewell, {me}.', 'Go well.'],
  };
  const pickLine = (a, seed) => a[U.hash(String(seed)) % a.length];
  const fill = (s, v) => U.tidy(s.replace(/\{(\w+)\}/g, (_, k) => v[k] != null ? v[k] : k));

  LD.leaderName = fid => {
    const f = SL.FACTIONS[fid];
    // a faction playing as its Other-Verse Variant is led by the Variant's leader
    const g = SL.GameUI && SL.GameUI.game ? SL.GameUI.game() : null, pl = g && g.players.find(p => p.faction === fid);
    if (pl && f.verse) { const sk = SL.getSkin(fid, pl.skin); if (sk && sk.leader) return sk.leader; }
    return f.champion ? SL.UNITS[f.champion.id].name : f.name + ' Chief';
  };
  // how a leader greets you follows its relationship meter; war and alliance colour it
  LD.mood = (g, pid, me) => {
    const st = G.relState(g, me, pid);
    if (st === 'war') return 'war';
    if (st === 'ally' || st === 'team') return 'ally';
    return G.relation(g, pid, me).tier.id;
  };
  const MOOD_ICON = { war: '⚔ At war', ally: '🤝 Allied' }, MOOD_COL = { war: '#ff4a3a', ally: '#7ac8ff' };
  for (const t of SL.REL_TIERS || []) { MOOD_ICON[t.id] = t.icon + ' ' + t.name; MOOD_COL[t.id] = t.color; }
  // the relationship meter: a bar from furious to devoted, and every reason behind it
  LD.meter = function (g, pid, me, opt) {
    const r = G.relation(g, pid, me), pct = (r.score + 100) / 2, small = opt && opt.small;
    const bar = h('div', { class: 'relbar' }, h('div', { class: 'relmark', style: 'left:' + pct + '%;background:' + r.tier.color }));
    for (const t of SL.REL_TIERS) if (t.min > -100) bar.append(h('i', { style: 'left:' + (t.min + 100) / 2 + '%' }));
    if (small) return h('div', { class: 'relmeter small', title: r.tier.name + ' (' + (r.score > 0 ? '+' : '') + r.score + '): ' + r.tier.desc }, bar);
    const why = h('div', { class: 'relwhy hidden' }, r.reasons.length ? r.reasons.slice(0, 9).map(x => h('div', { class: x.v > 0 ? 'good' : 'bad' }, h('b', null, (x.v > 0 ? '+' : '') + x.v), ' ' + x.text)) : h('div', { class: 'dim' }, 'They hardly know you yet.'));
    return h('div', { class: 'relmeter' },
      h('div', { class: 'relhead2' }, h('span', { style: 'color:' + r.tier.color }, r.tier.icon + ' ' + r.tier.name), h('span', { class: 'dim' }, (r.score > 0 ? '+' : '') + r.score),
        h('button', { class: 'relwhybtn', onclick: e => { why.classList.toggle('hidden'); e.target.textContent = why.classList.contains('hidden') ? 'Why?' : 'Hide'; } }, 'Why?')),
      bar, h('div', { class: 'reldesc dim' }, r.tier.desc), why);
  };

  // the stage: their land and capital behind, their leader in front
  function stage(g, q, mood, w, hh) {
    const f = SL.FACTIONS[q.faction], sk = SL.getSkin(q.faction, q.skin), A = SL.Art;
    const cap = g.cities.find(c => c.owner === q.id && c.capital) || g.cities.find(c => c.owner === q.id);
    const champ = f.champion ? f.champion.id : f.uniqueA.id, lvl = cap ? cap.level : 3;
    return W.liveCanvas(w, hh, (ctx, cw, ch, t) => {
      const sky = ctx.createLinearGradient(0, 0, 0, ch);
      sky.addColorStop(0, U.shade(sk.primary, -0.55)); sky.addColorStop(0.6, U.shade(sk.secondary, -0.35)); sky.addColorStop(1, U.shade(sk.primary, -0.7));
      ctx.fillStyle = sky; ctx.fillRect(0, 0, cw, ch);
      // a mood glow
      const gl = ctx.createRadialGradient(cw * 0.36, ch * 0.7, 10, cw * 0.36, ch * 0.7, cw * 0.55);
      gl.addColorStop(0, U.rgba(MOOD_COL[mood] || '#ffffff', 0.28 + Math.sin(t * 2) * 0.05)); gl.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = gl; ctx.fillRect(0, 0, cw, ch);
      // their capital behind
      A.drawLandBlock(ctx, cw * 0.68, ch * 0.5, 2.4, sk.ground, 2, SL.VERSE_TERRAIN && SL.VERSE_TERRAIN[q.faction]);
      A.drawCity(ctx, cw * 0.68, ch * 0.5, 2.3, { style: sk.city || f.city, level: Math.max(3, lvl), primary: sk.primary, secondary: sk.secondary, capital: true, walls: lvl >= 4 || (cap && cap.walls), spec: cap ? cap.spec || null : null, legendary: sk.legendary, aura: sk.aura, deco: sk.deco, t, ground: sk.ground, seed: cap ? cap.id + ':' + cap.name : q.faction, tree: sk.tree, treeColor: sk.treeColor });
      // the leader
      A.unitLoop(ctx, cw * 0.36, ch * 0.9, 5.2, { type: champ, faction: q.faction, skin: sk }, t, { period: 2.6, frames: 14, dpr: window.devicePixelRatio || 1 });
      const vg = ctx.createRadialGradient(cw / 2, ch / 2, ch * 0.3, cw / 2, ch / 2, cw * 0.75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.45)');
      ctx.fillStyle = vg; ctx.fillRect(0, 0, cw, ch);
    });
  }

  // o: { g, me, pid, mode: 'talk'|'meet'|'offer'|'war', offer, api: {mine(), refresh(), after(), relChip(st, pid), onClose()} }
  LD.open = function (o) {
    const { g, me, pid, api } = o, q = g.players[pid], f = SL.FACTIONS[q.faction], mf = SL.FACTIONS[g.players[me].faction];
    const vars = { me: g.players[me].name, them: q.name, leader: LD.leaderName(q.faction) };
    const seed = () => g.turn + ':' + pid + ':' + (LD.n = (LD.n || 0) + 1);
    const say = (key, extra) => fill(pickLine(L[key], seed()), Object.assign({}, vars, extra || {}));
    let mood = LD.mood(g, pid, me), done = false;
    const bubble = h('div', { class: 'lead-bubble' }), opts = h('div', { class: 'lead-opts' }), chips = h('div', { class: 'lead-chips' }), meterBox = h('div', { class: 'lead-meter' });
    const speak = txt => { bubble.textContent = '“' + txt + '”'; bubble.classList.remove('pop'); void bubble.offsetWidth; bubble.classList.add('pop'); if (SL.sfx) SL.sfx('diplo'); };
    const close = () => { if (done) return; done = true; W.closeModal(); api.onClose && api.onClose(); };
    const persona = q.persona ? SL.PERSONAS[q.persona] : null;
    const paintChips = () => {
      mood = LD.mood(g, pid, me);
      const st = G.relState(g, me, pid);
      chips.innerHTML = '';
      meterBox.innerHTML = ''; meterBox.append(LD.meter(g, pid, me));
      chips.append(...[api.relChip(st, pid), persona ? h('span', { class: 'chip', title: persona.desc }, persona.icon + ' ' + persona.name) : null, G.bordersOpen && G.bordersOpen(g, me, pid) ? h('span', { class: 'chip', title: 'Your units may pass through each other\'s land.' }, '🚪 Open borders') : null, G.treacherous(g, pid) ? h('span', { class: 'chip bad' }, 'Treacherous') : null].filter(Boolean));
    };
    const btn = (label, fn, cls, dis, title) => h('button', { class: 'lead-opt' + (cls ? ' ' + cls : ''), disabled: !!dis, title: title || '', onclick: fn }, U.tidy(label));
    const farewell = () => btn('“' + fill(pickLine(L.later, seed()), vars) + '”', close, 'bye');

    // the things you can say, Civ style: a main menu and a few sub-menus
    const back = () => btn('‹ Back', talkOptions);
    const techName = (pid2, t) => SL.techName ? SL.techName(g.players[pid2].faction, t) : SL.TECHS[t].name;
    const sub = (title, items) => { opts.innerHTML = ''; paintChips(); opts.append(h('div', { class: 'lead-sub' }, title), ...items, back()); };
    const talkOptions = () => {
      opts.innerHTML = ''; paintChips();
      const mine = api.mine(), st = G.relState(g, me, pid), my = g.players[me];
      if (!q.alive) { opts.append(farewell()); return; }
      if (mine) {
        const can = k => G.canPropose(g, me, pid, k);
        if (st === 'war' || st === 'cease') {
          const c = can('peace');
          opts.append(btn('☮ Peace…', () => sub('Offer peace', [0, 5, 10].map(give => btn(give ? '☮ “Let us make peace. Take ★' + give + ' as a token.”' : '☮ “Let us make peace.”', () => propose('peace', give, 0, null, 'peaceYes', 'peaceNo'), null, my.stars < give))), null, !c.ok, c.why));
        }
        if (st === 'peace') { const c = can('ally'); opts.append(btn('🤝 “Stand with us as allies.”' + (c.ok ? '' : '  (' + c.why + ')'), () => propose('ally', 0, 0, null, 'allyYes', 'allyNo'), null, !c.ok, c.why)); }
        if (st === 'peace' && !G.bordersOpen(g, me, pid)) { const c = can('borders'); opts.append(btn('🚪 “Let our peoples pass freely.” (open borders)', () => propose('borders', 0, 0, null, 'bordersYes', 'bordersNo'), null, !c.ok, c.why)); }
        if (st !== 'war') {
          opts.append(btn('📜 Trade knowledge…', techMenu, null, !G.tradeTechs(g, me, pid).length && !G.tradeTechs(g, pid, me).length, 'Neither side has a technology the other can learn'));
          opts.append(btn('🗺 “Let us share our maps.”', () => propose('map', 0, 0, null, 'mapYes', 'mapNo')));
        }
        const foes = g.players.filter(t => t.alive && t.id !== me && t.id !== pid && G.offerOk(g, { kind: 'joinwar', from: me, to: pid, target: t.id, give: 0 }));
        if (foes.length && st !== 'war') opts.append(btn('⚔ Join us against…', () => sub('Ask them to join your war', foes.flatMap(t => [0, 5, 10].map(give => btn('⚔ “March with us against the ' + t.name + '.”' + (give ? ' (★' + give + ')' : ''), () => propose('joinwar', give, 0, { target: t.id }, 'joinYes', 'joinNo', { a: t.name }), null, my.stars < give))))));
        opts.append(btn('💰 Gifts and tribute…', () => {
          const items = SL.DIPLO.TRIBUTE.map(amt => btn('💰 “Accept this gift of ★' + amt + '.”', () => { if (G.tribute(g, me, pid, amt)) { SL.sfx('coin'); speak(say('gift')); api.after(); talkOptions(); } }, null, my.stars < amt));
          const c = G.canPropose(g, me, pid, 'demand');
          if (c.ok) for (const amt of SL.DIPLO.TRIBUTE) items.push(btn('👑 “Pay us ★' + amt + ', or else.”', () => { const r = G.demand(g, me, pid, amt); if (!r) return; if (r.pending) { speak('…'); W.toast('Demand sent: ' + q.name + ' will answer on their turn.'); } else speak(say(r.accepted ? 'paid' : 'unpaid', { amt })); if (r.accepted) SL.sfx('coin'); api.after(); talkOptions(); }));
          sub('Gifts and tribute', items);
        }));
        if (st !== 'war') opts.append(btn('⚔ “Your days are numbered.” (declare war)', confirmWar, 'danger'));
      } else opts.append(h('div', { class: 'dim', style: 'font-size:12px' }, 'You can only negotiate on your own turn.'));
      opts.append(farewell());
    };
    const confirmWar = () => {
      const st = G.relState(g, me, pid), tres = G.trespassers ? G.trespassers(g, me, pid).length : 0;
      opts.innerHTML = '';
      opts.append(h('div', { class: tres ? 'dim' : 'bad', style: 'font-size:13px' }, tres ? 'Their troops are on your land without leave: declaring war now is justified, and will not mark you as treacherous.' : (st === 'peace' || st === 'ally' ? 'Break your treaty with ' : 'End the truce with ') + q.name + '? Other factions will distrust you for a while.'),
        btn('⚔ Declare war', () => { G.declareWar(g, me, pid); SL.sfx('war'); speak(say('warOnThem')); api.after(); talkOptions(); }, 'danger'),
        btn('Not yet', talkOptions));
    };
    // knowledge: pick what you want from them, then what you give for it
    const techMenu = () => {
      const theirs = G.tradeTechs(g, pid, me).slice(0, 8), ours = G.tradeTechs(g, me, pid).slice(0, 8), my = g.players[me];
      const items = theirs.map(t => btn('📜 “Teach us ' + techName(me, t) + '…”', () => {
        const price = Math.max(2, Math.round(G.techCost(g, me, t) * 0.8));
        sub('What do you offer for ' + techName(me, t) + '?', [
          ...ours.slice(0, 5).map(o => btn('🔁 “…and we will teach you ' + techName(pid, o) + '.”', () => propose('tech', 0, 0, { gt: o, at: t }, 'techYes', 'techNo'))),
          btn('💰 “…for ★' + price + '.”', () => propose('tech', price, 0, { at: t }, 'techYes', 'techNo'), null, my.stars < price),
          btn('🙏 “…as a favour between friends.”', () => propose('tech', 0, 0, { at: t }, 'techYes', 'techNo')),
        ]);
      }));
      for (const o of ours.slice(0, 5)) { const price = Math.max(2, Math.round(G.techCost(g, pid, o) * 0.7)); items.push(btn('📖 “We will teach you ' + techName(pid, o) + ' for ★' + price + '.”', () => propose('tech', 0, price, { gt: o }, 'techYes', 'techNo')), btn('🎁 “Learn ' + techName(pid, o) + ' from us, as a gift.”', () => propose('tech', 0, 0, { gt: o }, 'techYes', 'techNo'))); }
      sub('Trade knowledge', items);
    };
    // send a proposal; a counter-offer gets its own little exchange
    const propose = (kind, give, ask, ex, yesKey, noKey, extra) => {
      const res = G.propose(g, me, pid, kind, give, ask, ex);
      if (!res) { W.toast('Not possible right now'); return; }
      if (res.pending) { speak('We will think on it, and answer on our turn.'); api.after(); talkOptions(); return; }
      if (res.accepted) { speak(say(yesKey, extra)); SL.sfx('diplo'); api.after(); talkOptions(); return; }
      const ct = res.counter;
      if (ct) {
        const more = ct.give - give, less = ask - ct.ask;
        speak(more > 0 ? say('counter', { amt: ct.give }) : say('counterAsk', { amt: ct.ask }));
        opts.innerHTML = ''; paintChips();
        opts.append(btn('✅ “Agreed.” (' + (more > 0 ? 'you pay ★' + ct.give : 'you ask only ★' + ct.ask) + ')', () => propose(kind, ct.give, ct.ask, ex, yesKey, noKey, extra), 'gold', g.players[me].stars < ct.give),
          btn('❌ “No deal.”', () => { speak(say('later')); talkOptions(); }));
        api.after(); return;
      }
      if (res.refuse && L.refuse[res.refuse]) {
        const top = G.relation(g, pid, me).reasons.find(x => x.v < 0);
        speak(fill(pickLine(L.refuse[res.refuse], seed()), Object.assign({}, vars, extra || {}, { why: top ? top.text : 'You know what you did' })));
        api.after(); talkOptions(); return;
      }
      speak(say(noKey, extra)); api.after(); talkOptions();
    };
    // what opens the screen
    if (o.mode === 'meet') bubble.textContent = '“' + fill(pickLine(L.meet[f.cat] || L.meet.tribe, seed()), vars) + '”';
    else if (o.mode === 'war') { const betray = o.was === 'peace' || o.was === 'ally'; bubble.textContent = '“' + say(o.provoked ? 'theyWarProvoked' : betray ? 'theyWarBetray' : 'theyWar') + '”'; }
    else if (o.mode === 'offer') {
      const of = o.offer, key = { ally: 'offerAlly', demand: 'offerDemand', tech: 'offerTech', map: 'offerMap', borders: 'offerBorders', joinwar: 'offerJoin' }[of.kind] || 'offerPeace';
      bubble.textContent = '“' + say(key, { amt: of.ask, a: of.target != null && g.players[of.target] ? g.players[of.target].name : '' }) + '”';
    } else {
      const p = persona && L.persona[q.persona];
      const g1 = fill(pickLine(L.greet[mood] || L.greet[{ cordial: 'friendly' }[mood]] || L.greet.wary, seed()), vars), g2 = p && mood !== 'war' ? ' ' + fill(pickLine(p, seed()), vars) : '';
      // the strongest thing they remember about you
      const m = G.memories ? G.memories(g, pid, me).find(x => x.w >= 1.2 && L.mem[x.k]) : null;
      const g3 = m ? ' ' + fill(pickLine(L.mem[m.k], seed()), Object.assign({}, vars, { a: m.a || '' })) : '';
      bubble.textContent = '“' + g1 + g3 + g2 + '”';
    }
    // offers and wars get their own answers first
    if (o.mode === 'offer') {
      const of = o.offer, my = g.players[me];
      const tn = (pid2, t) => SL.techName ? SL.techName(g.players[pid2].faction, t) : SL.TECHS[t].name;
      const terms = of.kind === 'demand' ? null : [
        of.kind === 'tech' && of.gt ? 'They teach you ' + tn(me, of.gt) + '.' : null,
        of.kind === 'tech' && of.at ? 'They want to learn ' + tn(pid, of.at) + '.' : null,
        of.kind === 'map' ? 'You both see everything the other has explored.' : null,
        of.kind === 'borders' ? 'Your units may enter each other\'s land at peace without giving offence.' : null,
        of.kind === 'joinwar' && g.players[of.target] ? U.tidy('You declare war on the ' + g.players[of.target].name + '.') : null,
        of.give ? 'They add ★' + of.give + '.' : null, of.ask ? 'They ask for ★' + of.ask + '.' : null].filter(Boolean).join(' ');
      const reply = yes => {
        const r = G.respond(g, of.id, yes);
        if (of.kind === 'demand') speak(say(yes && r && r.accepted ? 'youPaid' : 'youRefused'));
        else if (yes && r && r.accepted) { speak(say('youAccept')); W.toast({ ally: '🤝 Allied with ' + q.name, tech: '📜 Knowledge traded with ' + q.name, map: '🗺 Maps shared with ' + q.name, borders: '🚪 Borders opened with ' + q.name, joinwar: '⚔ You joined ' + q.name + '\'s war' }[of.kind] || '☮ Peace with ' + q.name); }
        else if (yes) speak('The terms can no longer be met. Another time.');
        else speak(say('youDecline'));
        api.after(); opts.innerHTML = ''; paintChips(); opts.append(farewell());
      };
      paintChips();
      if (terms) opts.append(h('div', { class: 'dim', style: 'font-size:12px' }, terms));
      if (of.kind === 'demand') opts.append(btn('💰 Pay ★' + of.ask, () => reply(true), 'gold', my.stars < of.ask), btn('✋ “We pay nothing.”', () => reply(false), 'danger'));
      else opts.append(btn('✅ “We accept.”', () => reply(true), 'gold', of.ask > my.stars), btn('❌ “We decline.”', () => reply(false)));
    } else if (o.mode === 'war') { paintChips(); opts.append(btn('“So be it.”', close, 'danger'), btn('“You will regret this.”', close)); }
    else talkOptions();

    const sk = SL.getSkin(q.faction, q.skin);
    W.modal(h('div', { class: 'mbox panel leader', style: '--lc:' + sk.primary + ';--ls:' + sk.secondary },
      h('div', { class: 'lead-stage' }, stage(g, q, mood, 420, 480)),
      h('div', { class: 'lead-side' },
        h('div', { class: 'lead-name' }, vars.leader),
        h('div', { class: 'lead-title' }, 'Leader of the ', h('b', null, q.name.replace(/^The /, '')), ' · ', f.lore ? h('span', { class: 'dim' }, f.lore.split('.')[0] + '.') : null),
        chips, meterBox, bubble, opts)), () => { api.onClose && api.onClose(); });
  };
})(globalThis.SL = globalThis.SL || {});
