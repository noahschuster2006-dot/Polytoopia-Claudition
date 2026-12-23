/* Player profile: settings, unlocked skins, stats, saves (localStorage). */
(function (SL) {
  'use strict';
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { } },
  };
  SL.store = store;
  SL.settings = Object.assign({ animSpeed: 1, sound: true, music: true, confirmEnd: false, grid: false, fx: true, fastAI: false, volume: 0.6, cb: 'off', textScale: 1, reduceMotion: false, idleGlow: true, pop: true, realArmy: false }, store.get('sl_settings', {}));
  SL.saveSettings = () => store.set('sl_settings', SL.settings);

  const P = SL.profile = Object.assign({ unlocked: {}, wins: {}, plays: {}, games: 0, totalWins: 0, best: {}, history: [], feats: {}, daily: {}, tutorial: false }, store.get('sl_profile', {}));
  P.save = () => { const { save, ...rest } = P; store.set('sl_profile', rest); };
  // skins went from 11 to 10 per faction: the old achievement skin 9 is folded away and the second Legendary moves to 9
  if ((P.skinVer || 1) < 2) {
    for (const fid in P.unlocked) { const a = P.unlocked[fid] || []; const had10 = a.includes(10); P.unlocked[fid] = a.filter(i => i < 9).concat(had10 ? [9] : []); }
    P.skinVer = 2; P.save();
  }
  P.isUnlocked = (fid, idx) => idx === 0 || (P.unlocked[fid] || []).includes(idx);
  P.unlockCount = fid => 1 + (P.unlocked[fid] || []).length;
  P.unlock = (fid, idx) => { const a = P.unlocked[fid] = P.unlocked[fid] || []; if (!a.includes(idx)) { a.push(idx); return true; } return false; };
  P.legendaryRule = 'Win a Hard or Crazy match with this faction after unlocking 2 of its skins, or any win once all 4 regular skins are unlocked.';
  P.legendary2Rule = 'Earn all three achievement skins of this faction, or win a Crazy match with it.';
  P.skinRule = idx => idx === 0 ? 'Always available.' : idx === 5 ? P.legendaryRule : idx === 9 ? P.legendary2Rule
    : idx >= 6 ? 'Earn an achievement while playing this faction (each achievement counts once per faction), or win it on the Daily Spin.' : 'Win a match with this faction (unlocks skins in order), or win it on the Daily Spin.';
  // the second Legendary follows from the achievement set, or a Crazy win
  P.checkLegendary2 = function (fid, crazyWin) {
    const owned = P.unlocked[fid] || [];
    if (owned.includes(9)) return null;
    if (crazyWin || SL.ACHIEVE_SKINS.every(i => owned.includes(i))) { P.unlock(fid, 9); return { fid, idx: 9 }; }
    return null;
  };
  // an achievement unlocks the next achievement skin of the faction played (or a win skin once those run out)
  P.featReward = function (fid) {
    const owned = P.unlocked[fid] || [];
    const next = SL.ACHIEVE_SKINS.find(i => !owned.includes(i)) || SL.WIN_SKINS.find(i => !owned.includes(i));
    if (!next) return null;
    P.unlock(fid, next);
    return { fid, idx: next, feat: true };
  };

  // Grant cosmetic rewards for a finished match. Returns [{fid, idx}]
  P.recordGame = function (fid, won, difficulty, score, mode) {
    P.games++; P.plays[fid] = (P.plays[fid] || 0) + 1;
    const out = [];
    const key = mode + ':' + difficulty;
    if (!P.best[key] || score > P.best[key]) P.best[key] = score;
    P.history.unshift({ fid, won, difficulty, score, mode, date: Date.now() });
    P.history = P.history.slice(0, 30);
    if (won) {
      P.totalWins++; P.wins[fid] = (P.wins[fid] || 0) + 1;
      const owned = P.unlocked[fid] || [];
      const hard = difficulty === 'hard' || difficulty === 'crazy';
      const regs = SL.WIN_SKINS.filter(i => owned.includes(i)).length;
      const next = SL.WIN_SKINS.find(i => !owned.includes(i)) || SL.ACHIEVE_SKINS.find(i => !owned.includes(i));
      if (!owned.includes(5) && ((hard && regs >= 2) || regs === 4)) { P.unlock(fid, 5); out.push({ fid, idx: 5 }); }
      else if (next) { P.unlock(fid, next); out.push({ fid, idx: next }); }
      const l2 = P.checkLegendary2(fid, difficulty === 'crazy');
      if (l2) out.push(l2);
      // bonus crate on hard+ or when nothing left to unlock
      if (hard || !out.length) {
        const pool = [];
        for (const f of SL.FACTION_LIST) for (const i of SL.WIN_SKINS.concat(SL.ACHIEVE_SKINS)) if (!P.isUnlocked(f.id, i)) pool.push([f.id, i]);
        if (pool.length) { const [bf, bi] = pool[Math.floor(Math.random() * pool.length)]; P.unlock(bf, bi); out.push({ fid: bf, idx: bi, bonus: true }); }
      }
    }
    P.save();
    return out;
  };
  P.reset = () => { for (const k of ['unlocked', 'wins', 'plays', 'best', 'feats', 'daily']) P[k] = {}; P.wheel = { last: null, won: [] }; P.games = 0; P.totalWins = 0; P.history = []; P.tutorial = false; P.save(); };

  // ---- saves ----
  SL.saves = {
    list: () => store.get('sl_saves', []),
    put(name, g) {
      const list = SL.saves.list().filter(s => s.name !== name);
      const human = g.players.find(p => p.human) || g.players[0];
      list.unshift({ name, date: Date.now(), faction: human.faction, turn: g.turn, mode: g.mode });
      store.set('sl_saves', list.slice(0, 12));
      return store.set('sl_save_' + name, g);
    },
    load: name => store.get('sl_save_' + name, null),
    del(name) { store.set('sl_saves', SL.saves.list().filter(s => s.name !== name)); store.del('sl_save_' + name); },
  };
  SL.maps = {
    list: () => store.get('sl_maps', []),
    put(name, m) { const l = SL.maps.list().filter(s => s !== name); l.unshift(name); store.set('sl_maps', l.slice(0, 20)); return store.set('sl_map_' + name, m); },
    load: name => store.get('sl_map_' + name, null),
    del(name) { store.set('sl_maps', SL.maps.list().filter(s => s !== name)); store.del('sl_map_' + name); },
  };
})(globalThis.SL = globalThis.SL || {});
