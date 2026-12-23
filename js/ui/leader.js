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
      friendly: ['Our friends the {me}! What brings you to {leader}\'s hall?', 'Always good to see the {me}. Speak, and we listen.', 'Ah, the {me}. You are welcome here.'],
      wary: ['The {me}. What do you want?', '{leader} is listening. Be brief.', 'Speak your piece, {me}.'],
      hostile: ['You dare show your face here, {me}?', 'Say what you came to say, and go.', 'The {them} have long memories, {me}. Choose your words with care.'],
      war: ['Have you come to beg, {me}?', 'Our blades are still wet. Speak quickly.', 'If you want peace, it will cost you.'],
      ally: ['Ally! Together none can stand against us.', 'Our banners fly side by side, {me}. What do you need?', 'Welcome, friend. The {them} stand with you.'],
    },
    persona: {
      rusher: ['Our warriors grow restless.', 'Steel settles more than words.'],
      turtle: ['Our walls are high, and we like them that way.', 'We want only to be left in peace.'],
      builder: ['Our markets are open, if your purse is.', 'Trade makes better neighbours than war.'],
      balanced: ['We weigh every word.', 'Strength and patience, both.'],
    },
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
    later: ['Until we meet again.', 'Farewell, {me}.', 'Go well.'],
  };
  const pickLine = (a, seed) => a[U.hash(String(seed)) % a.length];
  const fill = (s, v) => s.replace(/\{(\w+)\}/g, (_, k) => v[k] != null ? v[k] : k);

  LD.leaderName = fid => { const f = SL.FACTIONS[fid]; return f.champion ? SL.UNITS[f.champion.id].name : f.name + ' Chief'; };
  LD.mood = (g, pid, me) => {
    const st = G.relState(g, me, pid), att = G.attitude(g, pid, me);
    if (st === 'war') return 'war';
    if (st === 'ally') return 'ally';
    return att >= 6 ? 'friendly' : att <= -6 ? 'hostile' : 'wary';
  };
  const MOOD_ICON = { friendly: '😊 Friendly', wary: '😐 Wary', hostile: '😠 Hostile', war: '⚔ At war', ally: '🤝 Allied' };
  const MOOD_COL = { friendly: '#7ad87a', wary: '#ffd84a', hostile: '#ff7a5a', war: '#ff4a3a', ally: '#7ac8ff' };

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
      A.drawLandBlock(ctx, cw * 0.68, ch * 0.5, 2.4, sk.ground, 2);
      A.drawCity(ctx, cw * 0.68, ch * 0.5, 2.3, { style: sk.city || f.city, level: Math.max(3, lvl), primary: sk.primary, secondary: sk.secondary, capital: true, walls: lvl >= 4, legendary: sk.legendary, aura: sk.aura, deco: sk.deco, t, ground: sk.ground, seed: cap ? cap.id + ':' + cap.name : q.faction, tree: sk.tree, treeColor: sk.treeColor });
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
    const bubble = h('div', { class: 'lead-bubble' }), opts = h('div', { class: 'lead-opts' }), chips = h('div', { class: 'lead-chips' });
    const speak = txt => { bubble.textContent = '“' + txt + '”'; bubble.classList.remove('pop'); void bubble.offsetWidth; bubble.classList.add('pop'); if (SL.sfx) SL.sfx('diplo'); };
    const close = () => { if (done) return; done = true; W.closeModal(); api.onClose && api.onClose(); };
    const persona = q.persona ? SL.PERSONAS[q.persona] : null;
    const paintChips = () => {
      mood = LD.mood(g, pid, me);
      const st = G.relState(g, me, pid);
      chips.innerHTML = '';
      chips.append(...[api.relChip(st, pid), (mood === 'war' && st === 'war') || (mood === 'ally' && st === 'ally') ? null : h('span', { class: 'chip', style: 'color:' + MOOD_COL[mood] }, MOOD_ICON[mood]), persona ? h('span', { class: 'chip', title: persona.desc }, persona.icon + ' ' + persona.name) : null, G.treacherous(g, pid) ? h('span', { class: 'chip bad' }, 'Treacherous') : null].filter(Boolean));
    };
    const btn = (label, fn, cls, dis, title) => h('button', { class: 'lead-opt' + (cls ? ' ' + cls : ''), disabled: !!dis, title: title || '', onclick: fn }, label);
    const farewell = () => btn('“' + fill(pickLine(L.later, seed()), vars) + '”', close, 'bye');

    // the things you can say, Civ style
    const talkOptions = () => {
      opts.innerHTML = ''; paintChips();
      const mine = api.mine(), st = G.relState(g, me, pid), my = g.players[me];
      if (!q.alive) { opts.append(farewell()); return; }
      if (mine) {
        const can = k => G.canPropose(g, me, pid, k);
        if (st === 'war' || st === 'cease') {
          const c = can('peace');
          for (const give of [0, 5, 10]) opts.append(btn(give ? '☮ “Let us make peace. Take ★' + give + ' as a token.”' : '☮ “Let us make peace.”', () => answer(G.propose(g, me, pid, 'peace', give, 0), 'peaceYes', 'peaceNo'), null, !c.ok || my.stars < give, c.why));
        }
        if (st === 'peace') { const c = can('ally'); opts.append(btn('🤝 “Stand with us as allies.”' + (c.ok ? '' : '  (' + c.why + ')'), () => answer(G.propose(g, me, pid, 'ally', 0, 0), 'allyYes', 'allyNo'), null, !c.ok, c.why)); }
        for (const amt of SL.DIPLO.TRIBUTE) opts.append(btn('💰 “Accept this gift of ★' + amt + '.”', () => { if (G.tribute(g, me, pid, amt)) { SL.sfx('coin'); speak(say('gift')); api.after(); talkOptions(); } }, null, my.stars < amt));
        { const c = G.canPropose(g, me, pid, 'demand'); if (c.ok) for (const amt of SL.DIPLO.TRIBUTE) opts.append(btn('👑 “Pay us ★' + amt + ', or else.”', () => { const r = G.demand(g, me, pid, amt); if (!r) return; if (r.pending) { speak('…'); W.toast('Demand sent: ' + q.name + ' will answer on their turn.'); } else speak(say(r.accepted ? 'paid' : 'unpaid', { amt })); if (r.accepted) SL.sfx('coin'); api.after(); talkOptions(); })); }
        if (st !== 'war') opts.append(btn('⚔ “Your days are numbered.” (declare war)', confirmWar, 'danger'));
      } else opts.append(h('div', { class: 'dim', style: 'font-size:12px' }, 'You can only negotiate on your own turn.'));
      opts.append(farewell());
    };
    const confirmWar = () => {
      const st = G.relState(g, me, pid);
      opts.innerHTML = '';
      opts.append(h('div', { class: 'bad', style: 'font-size:13px' }, (st === 'peace' || st === 'ally' ? 'Break your treaty with ' : 'End the truce with ') + q.name + '? Other factions will distrust you for a while.'),
        btn('⚔ Declare war', () => { G.declareWar(g, me, pid); SL.sfx('war'); speak(say('warOnThem')); api.after(); talkOptions(); }, 'danger'),
        btn('Not yet', talkOptions));
    };
    const answer = (res, yesKey, noKey) => {
      if (!res) { W.toast('Not possible right now'); return; }
      if (res.pending) { speak('We will think on it, and answer on our turn.'); }
      else { speak(say(res.accepted ? yesKey : noKey)); if (res.accepted) SL.sfx('diplo'); }
      api.after(); talkOptions();
    };

    // what opens the screen
    if (o.mode === 'meet') bubble.textContent = '“' + fill(pickLine(L.meet[f.cat] || L.meet.tribe, seed()), vars) + '”';
    else if (o.mode === 'war') { const betray = o.was === 'peace' || o.was === 'ally'; bubble.textContent = '“' + say(betray ? 'theyWarBetray' : 'theyWar') + '”'; }
    else if (o.mode === 'offer') {
      const of = o.offer, key = of.kind === 'ally' ? 'offerAlly' : of.kind === 'demand' ? 'offerDemand' : 'offerPeace';
      bubble.textContent = '“' + say(key, { amt: of.ask }) + '”';
    } else {
      const p = persona && L.persona[q.persona];
      const g1 = fill(pickLine(L.greet[mood], seed()), vars), g2 = p && mood !== 'war' ? ' ' + pickLine(p, seed()) : '';
      bubble.textContent = '“' + g1 + g2 + '”';
    }
    // offers and wars get their own answers first
    if (o.mode === 'offer') {
      const of = o.offer, my = g.players[me];
      const terms = of.kind === 'demand' ? null : [of.give ? 'They add ★' + of.give + '.' : null, of.ask ? 'They ask for ★' + of.ask + '.' : null].filter(Boolean).join(' ');
      const reply = yes => {
        const r = G.respond(g, of.id, yes);
        if (of.kind === 'demand') speak(say(yes && r && r.accepted ? 'youPaid' : 'youRefused'));
        else if (yes && r && r.accepted) { speak(say('youAccept')); W.toast(of.kind === 'ally' ? '🤝 Allied with ' + q.name : '☮ Peace with ' + q.name); }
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
        h('div', { class: 'lead-title' }, 'Leader of the ', h('b', null, q.name), ' · ', f.lore ? h('span', { class: 'dim' }, f.lore.split('.')[0] + '.') : null),
        chips, bubble, opts)), () => { api.onClose && api.onClose(); });
  };
})(globalThis.SL = globalThis.SL || {});
