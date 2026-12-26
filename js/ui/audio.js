/* Tiny WebAudio sound effects and an original generative ambient music loop. */
(function (SL) {
  'use strict';
  let ac = null, master = null, musicGain = null, musicTimer = null, noiseBuf = null;
  function ctx() {
    if (!ac) {
      try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; }
      master = ac.createGain(); master.gain.value = SL.settings.volume; master.connect(ac.destination);
      musicGain = ac.createGain(); musicGain.gain.value = 0.18; musicGain.connect(master);
      // one shared second of white noise: every noisy sound plays a slice of it instead of building a buffer
      noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
      const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ac.state === 'suspended') ac.resume();
    return ac;
  }
  // positional output: sounds from the left of the screen come from the left speaker, distant ones are quieter
  let bus = null, voices = 0;
  const out = () => bus || master;
  function withBus(pan, vol, fn) {
    const a = ctx(); if (!a) return;
    if ((pan && Math.abs(pan) > 0.02) || (vol != null && vol !== 1)) {
      const g = a.createGain(); g.gain.value = vol == null ? 1 : vol;
      if (a.createStereoPanner) { const p = a.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan || 0)); g.connect(p); p.connect(master); } else g.connect(master);
      bus = g; setTimeout(() => { try { g.disconnect(); } catch (e) { } }, 4000);
    }
    try { fn(); } finally { bus = null; }
  }
  function track(node, end) { voices++; node.onended = () => voices--; }
  function tone(freq, dur, type, vol, when, dest, slide, vib) {
    const a = ctx(); if (!a) return;
    const t = a.currentTime + (when || 0);
    const o = a.createOscillator(), g = a.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
    if (vib) { const l = a.createOscillator(), lg = a.createGain(); l.frequency.value = vib[0]; lg.gain.value = vib[1]; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + dur + 0.05); }
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.2, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest || out()); o.start(t); o.stop(t + dur + 0.05); track(o);
  }
  function noise(dur, vol, when, freq, type, slide, q) {
    const a = ctx(); if (!a) return;
    const s = a.createBufferSource(), g = a.createGain(), f = a.createBiquadFilter();
    const t = a.currentTime + (when || 0);
    f.type = type || 'lowpass'; f.frequency.setValueAtTime(freq || 1400, t); if (slide) f.frequency.exponentialRampToValueAtTime(slide, t + dur); if (q) f.Q.value = q;
    s.buffer = noiseBuf;
    g.gain.setValueAtTime(vol, t); g.gain.linearRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(out()); s.start(t, Math.random() * 1.5, dur + 0.05); track(s);
  }
  const SFX = {
    click: () => tone(660, 0.06, 'triangle', 0.12),
    select: () => tone(520, 0.08, 'triangle', 0.14, 0, null, 780),
    move: () => { tone(220, 0.08, 'sine', 0.12); tone(300, 0.08, 'sine', 0.1, 0.06); },
    attack: () => { noise(0.18, 0.35); tone(140, 0.15, 'sawtooth', 0.12, 0, null, 70); },
    windup: () => noise(0.12, 0.12, 0, 900, 'bandpass', 2400),
    cast: () => { tone(330, 0.45, 'sine', 0.07, 0, null, 990); tone(495, 0.4, 'triangle', 0.05, 0.05, null, 1320); noise(0.4, 0.05, 0, 3000, 'bandpass', 6000, 4); },
    doom: () => { tone(90, 1.4, 'sawtooth', 0.14, 0, null, 30); noise(1.6, 0.4, 0.05, 900, 'lowpass', 80); tone(55, 1.6, 'sine', 0.2, 0.1, null, 25); },
    horn: () => { tone(147, 0.7, 'sawtooth', 0.09, 0, null, 140); tone(220, 0.7, 'sawtooth', 0.06, 0.02, null, 210); tone(147, 0.9, 'sawtooth', 0.08, 0.75, null, 130); },
    death: () => { tone(300, 0.3, 'square', 0.08, 0, null, 60); noise(0.3, 0.2); },
    coin: () => { tone(988, 0.07, 'square', 0.08); tone(1319, 0.12, 'square', 0.08, 0.06); },
    levelup: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.18, 'triangle', 0.15, i * 0.08)),
    capture: () => [392, 523, 659].forEach((f, i) => tone(f, 0.25, 'triangle', 0.16, i * 0.1)),
    research: () => [660, 880, 990].forEach((f, i) => tone(f, 0.14, 'sine', 0.13, i * 0.07)),
    victory: () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, 0.32, 'triangle', 0.16, i * 0.14)),
    defeat: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.4, 'sine', 0.15, i * 0.22)),
    turn: () => tone(440, 0.2, 'sine', 0.12, 0, null, 660),
    unlock: () => [784, 988, 1175, 1568, 1976].forEach((f, i) => tone(f, 0.3, 'triangle', 0.14, i * 0.09)),
    wonder: () => { [262, 330, 392, 523, 659, 784].forEach((f, i) => tone(f, 0.9, 'triangle', 0.12, i * 0.09)); tone(131, 1.6, 'sine', 0.2, 0.1); },
    diplo: () => [587, 740, 880].forEach((f, i) => tone(f, 0.35, 'sine', 0.12, i * 0.12)),
    alarm: () => { tone(880, 0.12, 'square', 0.07); tone(660, 0.14, 'square', 0.07, 0.15); tone(880, 0.12, 'square', 0.07, 0.3); },
    deal: () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 'triangle', 0.1, i * 0.08)); },
    war: () => { tone(110, 0.5, 'sawtooth', 0.12, 0, null, 82); tone(98, 0.5, 'sawtooth', 0.1, 0.18, null, 73); noise(0.4, 0.2, 0, 300); },
    season: () => [880, 1175, 1319, 1760].forEach((f, i) => tone(f, 0.5, 'sine', 0.07, i * 0.11)),
    thunder: () => { noise(1.4, 0.16, 0, 500, 'lowpass', 90); noise(0.15, 0.1, 0, 3000, 'highpass'); },
    feat: () => [659, 784, 988, 1319].forEach((f, i) => tone(f, 0.28, 'square', 0.06, i * 0.07)),
    step: () => tone(380, 0.05, 'triangle', 0.08),
    build: () => { for (let i = 0; i < 3; i++) { noise(0.05, 0.3, i * 0.13, 1600, 'bandpass', null, 3); tone(r2(380, 460), 0.06, 'triangle', 0.06, i * 0.13); } tone(523, 0.2, 'triangle', 0.06, 0.42); tone(784, 0.3, 'triangle', 0.06, 0.5); },
    harvest: () => { noise(0.18, 0.14, 0, 2600, 'bandpass', 1200, 1.5); tone(660, 0.08, 'sine', 0.07, 0.12, null, 990); tone(990, 0.12, 'sine', 0.06, 0.2, null, 1320); },
    road: () => { for (let i = 0; i < 4; i++) noise(0.06, 0.15, i * 0.07, 900, 'bandpass'); },
    ruin: () => { noise(0.4, 0.2, 0, 400, 'lowpass', 120); [659, 880, 1175].forEach((f, i) => tone(f, 0.5, 'sine', 0.05, 0.3 + i * 0.09)); },
    raze: () => { noise(0.9, 0.3, 0, 600, 'lowpass', 2500); for (let i = 0; i < 6; i++) noise(0.02, 0.2, 0.1 + i * 0.11, 3000, 'bandpass', null, 5); tone(80, 0.5, 'sawtooth', 0.06, 0, null, 50); },
    found: () => { tone(110, 0.6, 'sine', 0.2, 0, null, 70); noise(0.3, 0.2, 0, 300); [392, 494, 587, 784].forEach((f, i) => tone(f, 0.5, 'triangle', 0.07, 0.15 + i * 0.08)); },
    grow: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.35, 'triangle', 0.07, i * 0.06)),
    seize: () => { tone(196, 0.45, 'sawtooth', 0.06, 0, null, 262); tone(262, 0.6, 'sawtooth', 0.06, 0.25, null, 392); noise(0.4, 0.2, 0, 500); },
    reveal: () => noise(0.5, 0.035, 0, 900, 'bandpass', 2600, 0.8),
    pop: () => { for (let i = 0; i < 5; i++) { noise(0.03, 0.15, i * 0.08 + Math.random() * 0.05, 3000, 'bandpass', null, 4); tone(r2(900, 1600), 0.08, 'sine', 0.03, i * 0.08); } },
    pillage: () => { noise(0.5, 0.3, 0, 800, 'lowpass', 2500); tone(140, 0.4, 'sawtooth', 0.07, 0, null, 70); },
    embark: () => { noise(0.35, 0.25, 0, 1200, 'lowpass', 300); tone(300, 0.2, 'sine', 0.06, 0.05, null, 150); },
    land: () => { noise(0.2, 0.2, 0, 900, 'lowpass', 300); noise(0.06, 0.18, 0.18, 500); },
    storm: () => noise(0.8, 0.05, 0, 1800, 'bandpass', 700),
    boom: () => { noise(0.9, 0.5, 0, 900, 'lowpass', 80); tone(70, 0.8, 'sine', 0.35, 0, null, 28); noise(0.2, 0.25, 0, 3000, 'bandpass'); },
  };
  function r2(a, b) { return a + Math.random() * (b - a); }
  // the same sound at most every 40ms, and never more than ~40 voices at once
  const last = {};
  function play(k, fn, pan, vol, gap) {
    if (!SL.settings.sound || !fn) return;
    const now = performance.now();
    if (now - (last[k] || 0) < (gap || 40) || voices > 40) return;
    last[k] = now;
    try { withBus(pan, vol, fn); } catch (e) { }
  }
  SL.sfx = (k, pan, vol) => play(k, SFX[k], pan, vol);

  // one launch and one impact sound for every projectile type
  const SHOT = {
    arrow: [() => { noise(0.09, 0.18, 0, 3500, 'highpass'); tone(820, 0.06, 'triangle', 0.05, 0, null, 400); }, () => { noise(0.05, 0.25, 0, 2200, 'bandpass'); tone(190, 0.06, 'square', 0.06); }],
    dart: [() => noise(0.06, 0.16, 0, 5000, 'highpass'), () => { tone(1500, 0.04, 'sine', 0.06); noise(0.04, 0.12, 0, 4000, 'bandpass'); }],
    bullet: [() => { noise(0.16, 0.45, 0, 1800); tone(110, 0.12, 'square', 0.12, 0, null, 50); }, () => { tone(2400, 0.05, 'square', 0.04, 0, null, 900); noise(0.05, 0.18, 0, 2500, 'bandpass'); }],
    stone: [() => tone(300, 0.1, 'triangle', 0.08, 0, null, 600), () => { noise(0.07, 0.3, 0, 900); tone(140, 0.07, 'square', 0.08); }],
    rock: [() => { tone(90, 0.25, 'sawtooth', 0.1, 0, null, 60); noise(0.2, 0.2, 0, 400); }, () => { noise(0.35, 0.45, 0, 500, 'lowpass', 120); tone(70, 0.3, 'sine', 0.2, 0, null, 40); }],
    ball: [() => { noise(0.3, 0.55, 0, 900, 'lowpass', 200); tone(70, 0.3, 'sine', 0.25, 0, null, 35); }, () => { noise(0.45, 0.5, 0, 1100, 'lowpass', 150); tone(60, 0.4, 'sine', 0.22, 0, null, 30); }],
    shell: [() => { tone(220, 0.18, 'sine', 0.12, 0, null, 120); noise(0.18, 0.3, 0, 700); }, () => { noise(0.6, 0.55, 0, 1300, 'lowpass', 120); tone(55, 0.5, 'sine', 0.25, 0, null, 28); }],
    bombshell: [() => tone(500, 0.2, 'triangle', 0.08, 0, null, 900), () => { noise(0.55, 0.55, 0, 1600, 'lowpass', 160); tone(80, 0.4, 'square', 0.12, 0, null, 30); }],
    javelin: [() => { noise(0.15, 0.2, 0, 1200, 'bandpass', 600); }, () => { noise(0.06, 0.3, 0, 1600, 'bandpass'); tone(160, 0.08, 'square', 0.08, 0, null, 90); }],
    magic: [() => { tone(660, 0.3, 'sine', 0.08, 0, null, 1320); tone(990, 0.3, 'sine', 0.05, 0.03, null, 1980); }, () => { [1320, 1760, 2093].forEach((f, i) => tone(f, 0.25, 'sine', 0.06, i * 0.03)); noise(0.2, 0.1, 0, 4000, 'highpass'); }],
    zap: [() => { tone(1200, 0.12, 'sawtooth', 0.06, 0, null, 300); }, () => { noise(0.12, 0.25, 0, 3000, 'highpass'); tone(80, 0.12, 'square', 0.1); }],
    fire: [() => { noise(0.45, 0.35, 0, 600, 'lowpass', 2500); tone(140, 0.35, 'sawtooth', 0.06, 0, null, 70); }, () => { noise(0.4, 0.45, 0, 2000, 'lowpass', 300); }],
    thorn: [() => noise(0.08, 0.16, 0, 2500, 'bandpass'), () => { tone(400, 0.06, 'triangle', 0.08, 0, null, 200); noise(0.05, 0.14, 0, 1800, 'bandpass'); }],
    web: [() => tone(300, 0.2, 'sine', 0.06, 0, null, 900), () => { noise(0.18, 0.12, 0, 700, 'bandpass'); tone(220, 0.15, 'sine', 0.06, 0, null, 160); }],
  };
  SL.sfxShot = (kind, phase, pan, vol) => { const p = SHOT[kind] || SHOT.arrow; play('shot:' + kind + phase, p[phase === 'hit' ? 1 : 0], pan, vol, 25); };
  // melee impacts by weapon family: blades ring, clubs thud, claws rasp
  SL.sfxMelee = (type, fid, dmg, pan, vol) => {
    let L = {};
    try { L = SL.Art && SL.Art.resolve ? SL.Art.resolve(type, fid, SL.getSkin(fid, 0)) : {}; } catch (e) { }
    const w = L.weapon || '', big = dmg >= 5;
    play('melee', () => {
      if (!w && (L.body === 'beast' || L.body === 'dragon' || L.body === 'giant' || L.body === 'serpent')) { noise(0.16, 0.35, 0, 700, 'lowpass', 200); tone(90, 0.16, 'sawtooth', 0.1, 0, null, 55); }
      else if (L.body === 'golem' || L.body === 'construct') { noise(0.18, 0.45, 0, 400); tone(55, 0.2, 'sine', 0.25, 0, null, 35); }
      else if (L.body === 'treant') { noise(0.14, 0.35, 0, 600, 'bandpass'); tone(110, 0.15, 'triangle', 0.12, 0, null, 70); }
      else if (L.body === 'spirit') { tone(880, 0.25, 'sine', 0.08, 0, null, 440); noise(0.12, 0.12, 0, 3500, 'highpass'); }
      else if (/club|hammer|mace|maul|staff/.test(w)) { noise(0.12, 0.4, 0, 500); tone(85, 0.14, 'sine', 0.22, 0, null, 50); }
      else if (/axe/.test(w)) { noise(0.1, 0.35, 0, 1200, 'bandpass'); tone(160, 0.1, 'square', 0.08, 0, null, 90); }
      else if (/spear|lance|trident|pike/.test(w)) { noise(0.08, 0.3, 0, 1800, 'bandpass'); tone(320, 0.08, 'triangle', 0.06, 0, null, 180); }
      else { noise(0.07, 0.3, 0, 3000, 'bandpass'); tone(1800 + Math.random() * 500, 0.18, 'triangle', 0.05, 0.01, null, 1500); tone(140, 0.08, 'square', 0.06); }
      if (big) tone(60, 0.25, 'sine', 0.18, 0.02, null, 35);
    }, pan, vol, 25);
  };

  // ---- units: every body and mount moves, answers, gets hurt, heals and dies with its own voice ----
  const HOOF = new Set(['horse', 'pony', 'camel', 'elk', 'llama', 'qilin', 'nightmare', 'unicorn', 'zebra', 'deer']);
  const PAW = new Set(['wolf', 'jaguar', 'lion', 'fox', 'hellhound', 'bear', 'rat', 'tiger', 'warg', 'panther', 'cat']);
  const HEAVY = new Set(['elephant', 'hippo', 'bull', 'boar', 'ram', 'crystalbeast', 'rhino', 'mammoth', 'turtle']);
  const WING = new Set(['bat', 'bird', 'moth', 'drake', 'pegasus', 'broom', 'griffin', 'wyvern']);
  const SWIM = new Set(['dolphin', 'seahorse', 'eel', 'shark']);
  // which sound family a unit belongs to
  SL.soundFamily = function (L, boat) {
    if (boat) return 'boat';
    const m = L.mount;
    if (m === 'mech') return 'machine';
    if (m && WING.has(m)) return 'wing';
    if (m && SWIM.has(m)) return 'swim';
    if (m && HOOF.has(m)) return 'hoof';
    if (m && PAW.has(m)) return 'paw';
    if (m && (HEAVY.has(m) || m === 'lizard')) return 'heavy';
    switch (L.body) {
      case 'beast': return L.kind === 'warg' || !L.big ? 'paw' : 'heavy';
      case 'bird': return 'wing';
      case 'dragon': return 'dragon';
      case 'giant': return 'giant';
      case 'golem': case 'construct': return 'stone';
      case 'machine': return 'machine';
      case 'serpent': return 'serpent';
      case 'spirit': return 'spirit';
      case 'treant': return 'wood';
    }
    if (L.wings) return 'wing';
    return L.armor ? 'armor' : 'foot';
  };
  const r = (a, b) => a + Math.random() * (b - a);
  const UNIT = {
    foot: {
      step: () => noise(0.05, 0.16, 0, r(500, 800), 'lowpass'),
      voice: () => { tone(r(180, 230), 0.16, 'sawtooth', 0.05, 0, null, r(260, 320)); noise(0.08, 0.05, 0, 900, 'bandpass', null, 3); },
      hurt: () => tone(r(260, 320), 0.14, 'sawtooth', 0.06, 0, null, 160),
      death: () => { tone(r(280, 340), 0.4, 'sawtooth', 0.06, 0, null, 90); noise(0.12, 0.25, 0.32, 400); },
    },
    armor: {
      step: () => { noise(0.05, 0.16, 0, 700, 'lowpass'); tone(r(2400, 3200), 0.05, 'triangle', 0.02); },
      voice: () => { tone(r(150, 190), 0.18, 'sawtooth', 0.05, 0, null, 240); noise(0.06, 0.08, 0, 4000, 'bandpass', null, 6); tone(2600, 0.12, 'triangle', 0.025, 0.04); },
      hurt: () => { tone(220, 0.12, 'sawtooth', 0.06, 0, null, 140); tone(2200, 0.1, 'triangle', 0.03); },
      death: () => { tone(240, 0.4, 'sawtooth', 0.06, 0, null, 80); noise(0.2, 0.3, 0.3, 2500, 'bandpass'); tone(1900, 0.3, 'triangle', 0.04, 0.32, null, 1700); },
    },
    hoof: {
      step: () => { noise(0.04, 0.22, 0, 1400, 'bandpass', null, 4); noise(0.04, 0.18, 0.09, 1200, 'bandpass', null, 4); },
      voice: () => tone(r(520, 600), 0.45, 'sawtooth', 0.05, 0, null, r(380, 440), [11, 40]),
      hurt: () => tone(700, 0.25, 'sawtooth', 0.05, 0, null, 420, [14, 50]),
      death: () => { tone(650, 0.6, 'sawtooth', 0.05, 0, null, 200, [9, 60]); noise(0.25, 0.3, 0.5, 300); },
    },
    paw: {
      step: () => noise(0.05, 0.12, 0, 420, 'lowpass'),
      voice: () => { tone(r(85, 110), 0.4, 'sawtooth', 0.07, 0, null, r(70, 90), [18, 12]); noise(0.3, 0.06, 0, 500, 'lowpass'); },
      hurt: () => tone(r(700, 900), 0.12, 'triangle', 0.07, 0, null, 500),
      death: () => { tone(800, 0.3, 'triangle', 0.07, 0, null, 300); tone(90, 0.4, 'sawtooth', 0.05, 0.15, null, 50); },
    },
    heavy: {
      step: () => { tone(r(50, 62), 0.16, 'sine', 0.2, 0, null, 38); noise(0.1, 0.18, 0, 220, 'lowpass'); },
      voice: () => { tone(r(140, 180), 0.6, 'sawtooth', 0.06, 0, null, r(300, 380), [6, 20]); noise(0.4, 0.06, 0, 700, 'bandpass'); },
      hurt: () => tone(160, 0.3, 'sawtooth', 0.07, 0, null, 100),
      death: () => { tone(200, 0.7, 'sawtooth', 0.07, 0, null, 60); tone(45, 0.5, 'sine', 0.3, 0.4, null, 30); noise(0.4, 0.3, 0.45, 250); },
    },
    wing: {
      step: () => noise(0.18, 0.12, 0, 500, 'bandpass', 1600, 2),
      voice: () => { tone(r(1800, 2200), 0.08, 'sine', 0.06, 0, null, 3000); tone(r(2000, 2400), 0.1, 'sine', 0.05, 0.1, null, 2800); },
      hurt: () => tone(2400, 0.12, 'square', 0.035, 0, null, 1500),
      death: () => { tone(2200, 0.35, 'square', 0.03, 0, null, 600); noise(0.3, 0.12, 0, 1200, 'bandpass', 300); },
    },
    swim: {
      step: () => { noise(0.14, 0.14, 0, 900, 'bandpass', 400, 2); },
      voice: () => { tone(r(1200, 1500), 0.1, 'sine', 0.05, 0, null, 1900); tone(1700, 0.08, 'sine', 0.04, 0.12, null, 1300); },
      hurt: () => noise(0.15, 0.2, 0, 1200, 'bandpass'),
      death: () => { noise(0.5, 0.25, 0, 1500, 'lowpass', 200); tone(600, 0.4, 'sine', 0.05, 0, null, 150); },
    },
    boat: {
      step: () => { noise(0.22, 0.12, 0, 700, 'bandpass', 350, 1.5); if (Math.random() < 0.4) tone(r(140, 180), 0.12, 'triangle', 0.03, 0.05, null, 120); },
      voice: () => { tone(1320, 0.5, 'sine', 0.06); tone(1980, 0.4, 'sine', 0.025, 0.01); },
      hurt: () => { noise(0.12, 0.3, 0, 600); tone(120, 0.2, 'triangle', 0.08, 0, null, 70); },
      death: () => { noise(0.6, 0.3, 0, 1200, 'lowpass', 150); tone(130, 0.7, 'triangle', 0.06, 0.1, null, 60); },
    },
    dragon: {
      step: () => { noise(0.25, 0.16, 0, 300, 'bandpass', 900, 2); tone(55, 0.2, 'sine', 0.12, 0.05, null, 40); },
      voice: () => { noise(0.7, 0.2, 0, 400, 'lowpass', 1500); tone(r(70, 85), 0.7, 'sawtooth', 0.09, 0, null, 55, [7, 8]); },
      hurt: () => { noise(0.3, 0.2, 0, 600); tone(110, 0.3, 'sawtooth', 0.08, 0, null, 70); },
      death: () => { noise(1.2, 0.25, 0, 900, 'lowpass', 120); tone(90, 1.2, 'sawtooth', 0.08, 0, null, 30, [5, 10]); },
    },
    giant: {
      step: () => { tone(r(42, 52), 0.25, 'sine', 0.25, 0, null, 30); noise(0.12, 0.2, 0, 200, 'lowpass'); },
      voice: () => tone(r(70, 90), 0.5, 'sawtooth', 0.08, 0, null, 60, [4, 6]),
      hurt: () => tone(100, 0.25, 'sawtooth', 0.08, 0, null, 65),
      death: () => { tone(90, 0.8, 'sawtooth', 0.08, 0, null, 35); tone(38, 0.6, 'sine', 0.35, 0.5, null, 25); noise(0.5, 0.35, 0.55, 220); },
    },
    stone: {
      step: () => { noise(0.12, 0.22, 0, 300, 'lowpass'); tone(48, 0.18, 'sine', 0.18, 0, null, 36); },
      voice: () => { noise(0.5, 0.18, 0, 250, 'lowpass', 120); tone(60, 0.5, 'triangle', 0.1, 0, null, 45, [3, 4]); },
      hurt: () => noise(0.18, 0.3, 0, 900, 'bandpass'),
      death: () => { for (let i = 0; i < 5; i++) noise(0.12, 0.25, i * 0.07, r(300, 900)); tone(45, 0.6, 'sine', 0.25, 0, null, 30); },
    },
    machine: {
      step: () => { for (let i = 0; i < 3; i++) noise(0.02, 0.18, i * 0.035, 3000, 'bandpass', null, 6); },
      voice: () => { tone(880, 0.07, 'square', 0.04); tone(660, 0.07, 'square', 0.04, 0.08); tone(990, 0.1, 'square', 0.04, 0.16); },
      hurt: () => { noise(0.1, 0.25, 0, 2500, 'bandpass'); tone(400, 0.12, 'square', 0.04, 0, null, 200); },
      death: () => { noise(0.5, 0.4, 0, 1500, 'lowpass', 120); tone(300, 0.5, 'square', 0.04, 0, null, 50); for (let i = 0; i < 4; i++) tone(r(1500, 3000), 0.05, 'triangle', 0.03, 0.2 + i * 0.08); },
    },
    serpent: {
      step: () => noise(0.25, 0.08, 0, 4500, 'highpass'),
      voice: () => { noise(0.5, 0.12, 0, 5000, 'highpass'); tone(r(110, 130), 0.4, 'triangle', 0.04, 0, null, 90); },
      hurt: () => noise(0.2, 0.15, 0, 4000, 'highpass'),
      death: () => { noise(0.8, 0.15, 0, 5000, 'highpass', 1500); tone(150, 0.6, 'triangle', 0.05, 0, null, 50); },
    },
    spirit: {
      step: () => tone(r(1300, 1700), 0.2, 'sine', 0.025, 0, null, r(1800, 2200)),
      voice: () => [0, 4, 7].forEach((n, i) => tone(660 * Math.pow(2, n / 12), 0.6, 'sine', 0.04, i * 0.05)),
      hurt: () => tone(990, 0.25, 'sine', 0.05, 0, null, 500),
      death: () => { [12, 7, 4, 0].forEach((n, i) => tone(880 * Math.pow(2, n / 12), 0.5, 'sine', 0.04, i * 0.09)); noise(0.8, 0.06, 0, 6000, 'highpass'); },
    },
    wood: {
      step: () => { noise(0.08, 0.16, 0, 500, 'lowpass'); tone(r(90, 120), 0.12, 'triangle', 0.08, 0, null, 70); },
      voice: () => { tone(r(100, 130), 0.7, 'sawtooth', 0.04, 0, null, 160, [3, 15]); noise(0.3, 0.06, 0.1, 1500, 'bandpass'); },
      hurt: () => { noise(0.1, 0.25, 0, 1300, 'bandpass'); tone(180, 0.12, 'triangle', 0.07, 0, null, 110); },
      death: () => { noise(0.15, 0.4, 0, 2000, 'bandpass'); tone(140, 0.8, 'sawtooth', 0.05, 0.05, null, 50); noise(0.4, 0.3, 0.6, 300); },
    },
  };
  // a unit sound: ev is step, voice, hurt, death, spawn, heal or promote
  SL.unitSound = function (ev, fam, pan, vol) {
    const F = UNIT[fam] || UNIT.foot;
    let fn = F[ev];
    if (ev === 'spawn') fn = () => { tone(420, 0.1, 'triangle', 0.08, 0, null, 840); noise(0.12, 0.1, 0, 2000, 'bandpass'); setTimeout(() => withBus(pan, (vol || 1) * 0.7, F.voice), 120); };
    else if (ev === 'heal') fn = () => [784, 988, 1319].forEach((f, i) => tone(f, 0.25, 'sine', 0.05, i * 0.06));
    else if (ev === 'promote') fn = () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.3, 'triangle', 0.08, i * 0.07)); setTimeout(() => withBus(pan, vol, F.voice), 300); };
    play('u:' + fam + ':' + ev, fn, pan, vol, ev === 'step' ? 60 : 50);
  };

  // ---- ambience: a bed of wind, rain, waves and wildlife that follows what the camera looks at ----
  const AMB = { wind: 0, rain: 0, waves: 0, birds: 0, crickets: 0, fire: 0 };
  let ambNodes = null, ambTimer = null;
  function ambStart() {
    const a = ctx(); if (!a || ambNodes) return;
    const mk = (type, freq, q) => { const s = a.createBufferSource(); s.buffer = noiseBuf; s.loop = true; const f = a.createBiquadFilter(); f.type = type; f.frequency.value = freq; if (q) f.Q.value = q; const g = a.createGain(); g.gain.value = 0; s.connect(f); f.connect(g); g.connect(master); s.start(0, Math.random()); return { s, f, g }; };
    ambNodes = { wind: mk('bandpass', 500, 0.7), rain: mk('highpass', 2500), waves: mk('lowpass', 420), fire: mk('bandpass', 1800, 1.2) };
    // gusts and swells: the wind filter and the wave level breathe slowly
    ambTimer = setInterval(() => {
      if (!ambNodes) return;
      const t = a.currentTime, on = SL.settings.sound ? 1 : 0;
      const gust = 0.6 + Math.sin(t * 0.37) * 0.3 + Math.sin(t * 1.1) * 0.1, swell = 0.55 + Math.sin(t * 0.8) * 0.45;
      ambNodes.wind.g.gain.setTargetAtTime(AMB.wind * 0.09 * gust * on, t, 0.4); ambNodes.wind.f.frequency.setTargetAtTime(350 + gust * 500, t, 0.5);
      ambNodes.rain.g.gain.setTargetAtTime(AMB.rain * 0.07 * on, t, 0.6);
      ambNodes.waves.g.gain.setTargetAtTime(AMB.waves * 0.12 * swell * on, t, 0.3);
      ambNodes.fire.g.gain.setTargetAtTime(AMB.fire * 0.03 * (0.7 + Math.random() * 0.6) * on, t, 0.05);
      if (on && AMB.birds > 0 && Math.random() < AMB.birds * 0.12) { const f0 = r(2200, 3400); for (let i = 0; i < 2 + (Math.random() * 3 | 0); i++) tone(f0 * r(0.9, 1.1), 0.07, 'sine', 0.018, i * 0.11, null, f0 * 1.3); }
      if (on && AMB.crickets > 0 && Math.random() < AMB.crickets * 0.3) for (let i = 0; i < 4; i++) tone(4400, 0.025, 'square', 0.006, i * 0.05);
      if (on && AMB.rain > 0.3 && Math.random() < AMB.rain * 0.08) tone(r(2500, 4000), 0.03, 'sine', 0.012);
    }, 250);
  }
  SL.ambience = {
    set(levels) { Object.assign(AMB, levels); if (SL.settings.sound && Object.values(AMB).some(v => v > 0)) ambStart(); },
    stop() { for (const k in AMB) AMB[k] = 0; },
    levels: () => Object.assign({}, AMB),
  };

  // ---- music: one original theme per faction family, plus the ambient menu theme ----
  // each theme: scale (semitones), tempo (ms per step), chord roots, lead/bass waveforms and a short motif played every phrase
  const THEMES = {
    menu: { scale: [0, 2, 4, 7, 9, 12, 14, 16, 19], ms: 250, chords: [0, -3, 5, -5], root: 220, lead: 'triangle', pad: 'sine', motif: null, drum: 0 },
    tribe: { scale: [0, 2, 4, 7, 9, 12, 14, 16], ms: 210, chords: [0, 5, -2, 0], root: 196, lead: 'triangle', pad: 'sine', motif: [0, 2, 4, 2, 7, 4], drum: 1 },
    myth: { scale: [0, 2, 3, 5, 7, 9, 10, 12, 14], ms: 280, chords: [0, -2, 3, -4], root: 233, lead: 'sine', pad: 'triangle', motif: [7, 9, 10, 9, 7, 3, 5], drum: 0 },
    evil: { scale: [0, 1, 3, 5, 6, 8, 10, 12, 13], ms: 300, chords: [0, 1, -2, -5], root: 146, lead: 'sawtooth', pad: 'square', motif: [0, 1, 0, 6, 5, 1], drum: 2 },
    fantasy: { scale: [0, 2, 4, 6, 7, 9, 11, 12, 14, 16], ms: 230, chords: [0, 7, 9, 5], root: 262, lead: 'triangle', pad: 'sine', motif: [4, 6, 7, 11, 9, 7, 14], drum: 0 },
  };
  let step = 0, chord = 0, theme = THEMES.menu, themeId = 'menu';
  function musicTick() {
    const a = ctx(); if (!a || !SL.settings.music) return;
    const T = theme, root = T.root * Math.pow(2, T.chords[chord] / 12), sc = T.scale;
    if (step % 16 === 0) { tone(root / 2, T.ms * 15 / 1000, T.pad, 0.2, 0, musicGain); tone(root * Math.pow(2, sc[2] / 12) / 2, T.ms * 15 / 1000, 'sine', 0.08, 0, musicGain); }
    const phrase = Math.floor(step / 16) % 4;
    if (T.motif && phrase === 0 && step % 16 < T.motif.length * 2) {
      if (step % 2 === 0) tone(root * Math.pow(2, T.motif[(step % 16) / 2] / 12), T.ms * 1.8 / 1000, T.lead, 0.08, 0, musicGain);
    } else if (step % 2 === 0 || Math.random() < 0.3) {
      const n = sc[(step * 3 + chord * 2 + (Math.random() < 0.3 ? 2 : 0)) % sc.length];
      tone(root * Math.pow(2, n / 12), 0.5, T.lead === 'sawtooth' ? 'triangle' : T.lead, T.lead === 'sawtooth' ? 0.06 : 0.08, 0, musicGain);
    }
    // percussion: tribes drum on the beat, evil has a slow heavy pulse
    if (T.drum === 1 && step % 4 === 0) tone(step % 8 === 0 ? 80 : 120, 0.12, 'sine', 0.22, 0, musicGain, 45);
    if (T.drum === 1 && step % 4 === 3 && Math.random() < 0.5) tone(160, 0.06, 'sine', 0.1, 0, musicGain, 90);
    if (T.drum === 2 && step % 8 === 0) tone(55, 0.6, 'sine', 0.28, 0, musicGain, 35);
    step++; if (step % 16 === 0) chord = (chord + 1) % T.chords.length;
  }
  SL.MUSIC_THEMES = THEMES;

  // ================= in-game soundtrack =================
  // One original upbeat theme, "Shardlands", arranged 40 ways. Each arrangement changes the key, tempo,
  // mode, groove, lead and bass instruments, chord progression and extras (arpeggios, pads, counter-
  // melody, ornaments), so the same tune keeps returning in a new coat. A cur plays its form twice
  // (about a minute), then crossfades into the next arrangement.
  // melody: [scale degree or null for a rest, length in eighth notes]; four bars of eight eighths each
  const MEL = {
    A:  [[0, 2], [2, 1], [4, 1], [4, 2], [3, 1], [2, 1], [1, 2], [2, 1], [3, 1], [4, 3], [null, 1], [5, 2], [4, 1], [3, 1], [2, 2], [4, 1], [2, 1], [1, 2], [0, 1], [1, 1], [2, 3], [null, 1]],
    A2: [[0, 2], [2, 1], [4, 1], [4, 2], [3, 1], [2, 1], [1, 2], [2, 1], [3, 1], [4, 3], [null, 1], [5, 2], [4, 1], [3, 1], [2, 2], [4, 1], [2, 1], [1, 1], [2, 1], [1, 1], [-1, 1], [0, 4]],
    B:  [[4, 1], [5, 1], [7, 2], [6, 1], [5, 1], [4, 2], [3, 1], [4, 1], [5, 2], [4, 1], [3, 1], [2, 2], [4, 1], [5, 1], [7, 2], [8, 1], [7, 1], [5, 2], [6, 2], [5, 1], [4, 1], [3, 2], [1, 2]],
  };
  const FORM = ['A', 'A2', 'B', 'A2'];
  const MODES = { major: [0, 2, 4, 5, 7, 9, 11], mixolydian: [0, 2, 4, 5, 7, 9, 10], dorian: [0, 2, 3, 5, 7, 9, 10], lydian: [0, 2, 4, 6, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10], pent: [0, 2, 4, 4, 7, 9, 9] };
  // chord roots (scale degrees) for the A bars and the B bars
  const PROGS = [[[0, 4, 5, 3], [3, 4, 5, 4]], [[0, 3, 4, 3], [5, 3, 0, 4]], [[0, 5, 3, 4], [3, 0, 3, 4]], [[0, 2, 3, 4], [5, 4, 3, 4]], [[0, 3, 0, 4], [3, 4, 2, 5]]];
  const GROOVES = {
    march:    { k: 'x...x...x...x...', s: '....x.......x..x', h: 'x.x.x.x.x.x.x.x.', swing: 0 },
    bounce:   { k: 'x.....x...x.....', s: '....x.......x...', h: '..x...x...x...x.', swing: 0 },
    gallop:   { k: 'x..x..x.x..x..x.', s: '....x.......x...', h: 'xx.xxx.xxx.xxx.x', swing: 0 },
    swing:    { k: 'x.......x.......', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.', swing: 0.33 },
    tribal:   { k: 'x.......x..x....', s: '............x...', h: 'xxxxxxxxxxxxxxxx', t: 'x..x..x...x.x...', swing: 0 },
    halftime: { k: 'x.........x.....', s: '........x.......', h: 'x.x.x.x.x.x.x.x.', swing: 0.12 },
  };
  const LEADS = ['pluck', 'chip', 'flute', 'brass', 'marimba', 'bell', 'strings', 'ocarina'];
  const BASSES = ['bounce', 'fifths', 'walk', 'octave'];
  const KEYS = [0, 5, 7, 2, 9, 4, 11, 3, 8, 1, 10, 6];
  const PLACES = ['Harbor', 'Highland', 'Meadow', 'Ember', 'Frost', 'Jungle', 'Dune', 'River', 'Crystal', 'Forest'];
  const KINDS = { march: 'March', bounce: 'Romp', gallop: 'Gallop', swing: 'Jig', tribal: 'Drums', halftime: 'Stroll' };
  const MODE_LIST = ['major', 'mixolydian', 'major', 'dorian', 'lydian', 'major', 'minor', 'pent'];
  const GROOVE_LIST = Object.keys(GROOVES);
  SL.SOUNDTRACK = [];
  for (let i = 0; i < 40; i++) {
    const groove = GROOVE_LIST[(i * 5 + (i >> 3)) % GROOVE_LIST.length];
    SL.SOUNDTRACK.push({
      id: i, name: PLACES[i % PLACES.length] + ' ' + KINDS[groove] + ['', ' II', ' III', ' IV'][i / 10 | 0],
      key: KEYS[(i * 7) % 12], bpm: 104 + ((i * 11) % 9) * 4, mode: MODE_LIST[(i * 3 + (i >> 2)) % MODE_LIST.length], groove,
      lead: LEADS[i % LEADS.length], lead2: LEADS[(i + 3) % LEADS.length], bass: BASSES[(i * 3 + (i >> 4)) % BASSES.length], prog: PROGS[(i + (i >> 3)) % PROGS.length],
      arp: i % 3 === 0, pad: i % 2 === 1, counter: i % 4 === 2 || i >= 30, orn: i % 5 === 3, octUp: i % 7 === 4, stacc: i % 6 === 5,
    });
  }
  // the instrument voices, scheduled at absolute audio time `at`
  function voice(kind, freq, dur, at, vol, dest) {
    const a = ac, o = a.createOscillator(), g = a.createGain();
    let node = o, atk = 0.008, rel = dur, type = 'triangle', extra = null;
    switch (kind) {
      case 'pluck': type = 'triangle'; rel = Math.min(dur, 0.35); extra = [2, 0.25, 'sine']; break;
      case 'chip': type = 'square'; vol *= 0.45; rel = dur * 0.9; break;
      case 'flute': type = 'sine'; atk = 0.04; vol *= 1.1; break;
      case 'brass': type = 'sawtooth'; atk = 0.03; vol *= 0.6; break;
      case 'marimba': type = 'sine'; rel = Math.min(dur, 0.3); extra = [4, 0.3, 'sine']; vol *= 1.2; break;
      case 'bell': type = 'sine'; rel = Math.max(dur, 0.6); extra = [2.76, 0.35, 'sine']; break;
      case 'strings': type = 'sawtooth'; atk = 0.09; vol *= 0.45; break;
      case 'ocarina': type = 'triangle'; atk = 0.02; break;
      case 'bass': type = 'triangle'; vol *= 1.5; rel = dur * 0.9; break;
      case 'tuba': type = 'sawtooth'; vol *= 0.7; atk = 0.02; break;
      case 'pad': type = 'sine'; atk = Math.min(0.4, dur * 0.3); vol *= 0.6; break;
    }
    o.type = type; o.frequency.setValueAtTime(freq, at);
    if (kind === 'brass' || kind === 'strings' || kind === 'tuba') { const f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(kind === 'tuba' ? 600 : 1800, at); f.Q.value = 0.8; o.connect(f); node = f; }
    if (kind === 'flute' || kind === 'ocarina' || kind === 'strings') { const l = a.createOscillator(), lg = a.createGain(); l.frequency.value = 5.2; lg.gain.setValueAtTime(0, at); lg.gain.linearRampToValueAtTime(freq * 0.006, at + 0.25); l.connect(lg); lg.connect(o.frequency); l.start(at); l.stop(at + rel + 0.1); }
    g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(vol, at + atk); g.gain.exponentialRampToValueAtTime(0.0001, at + Math.max(atk + 0.02, rel));
    node.connect(g); g.connect(dest); o.start(at); o.stop(at + rel + 0.1);
    if (extra) { const o2 = a.createOscillator(), g2 = a.createGain(); o2.type = extra[2]; o2.frequency.setValueAtTime(freq * extra[0], at); g2.gain.setValueAtTime(vol * extra[1], at); g2.gain.exponentialRampToValueAtTime(0.0001, at + rel * 0.5 + 0.03); o2.connect(g2); g2.connect(dest); o2.start(at); o2.stop(at + rel); }
  }
  function drum(kind, at, vol, dest) {
    const a = ac;
    if (kind === 'k' || kind === 't') {
      const o = a.createOscillator(), g = a.createGain(), f0 = kind === 'k' ? 130 : 200, f1 = kind === 'k' ? 42 : 110;
      o.type = 'sine'; o.frequency.setValueAtTime(f0, at); o.frequency.exponentialRampToValueAtTime(f1, at + 0.12);
      g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(0.0001, at + (kind === 'k' ? 0.22 : 0.18));
      o.connect(g); g.connect(dest); o.start(at); o.stop(at + 0.25); return;
    }
    const s = a.createBufferSource(), g = a.createGain(), f = a.createBiquadFilter();
    s.buffer = noiseBuf; f.type = kind === 'h' ? 'highpass' : 'bandpass'; f.frequency.value = kind === 'h' ? 7000 : 1800; f.Q.value = kind === 'h' ? 0.7 : 0.9;
    const d = kind === 'h' ? 0.04 : 0.14;
    g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(0.0001, at + d);
    s.connect(f); f.connect(g); g.connect(dest); s.start(at, Math.random() * 1.5, d + 0.02);
    if (kind === 's') { const o = a.createOscillator(), g2 = a.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(220, at); o.frequency.exponentialRampToValueAtTime(140, at + 0.08); g2.gain.setValueAtTime(vol * 0.5, at); g2.gain.exponentialRampToValueAtTime(0.0001, at + 0.1); o.connect(g2); g2.connect(dest); o.start(at); o.stop(at + 0.12); }
  }
  // melody events on the sixteenth grid: {pos, len, deg}
  const EV = {};
  for (const k in MEL) { let p = 0; EV[k] = []; for (const [d, l] of MEL[k]) { if (d != null) EV[k].push({ pos: p, len: l * 2, deg: d }); p += l * 2; } }
  const STEPS = 16 * 4 * FORM.length; // sixteenths in one pass of the form
  let cur = null, playlist = 0, schedTimer = null, inGame = false;
  function semis(deg, mode) { const m = MODES[mode], o = Math.floor(deg / 7), i = ((deg % 7) + 7) % 7; return m[i] + 12 * o; }
  function startTrack(idx, fade) {
    const a = ctx(); if (!a) return;
    const v = SL.SOUNDTRACK[((idx % 40) + 40) % 40];
    const g = a.createGain(); g.connect(musicGain);
    const now = a.currentTime;
    g.gain.setValueAtTime(fade ? 0.0001 : 1, now); if (fade) g.gain.exponentialRampToValueAtTime(1, now + 2.5);
    if (cur) { const old = cur.gain; old.gain.cancelScheduledValues(now); old.gain.setValueAtTime(old.gain.value || 1, now); old.gain.exponentialRampToValueAtTime(0.0001, now + 2.5); setTimeout(() => { try { old.disconnect(); } catch (e) { } }, 3200); }
    cur = { v, gain: g, step: 0, next: now + 0.12, root: 261.63 * Math.pow(2, v.key / 12) };
    if (cur.root > 360) cur.root /= 2;
    SL.music.nowPlaying = v;
    if (SL.music.onTrack) SL.music.onTrack(v);
  }
  function playStep(T, s, at) {
    const v = T.v, d = T.gain, sx = 60 / v.bpm / 4, s0 = s % STEPS, rep = Math.floor(s / STEPS);
    const bar = Math.floor(s0 / 16), pos = s0 % 16, sec = FORM[Math.floor(bar / 4)], bi = bar % 4;
    const chordDeg = (sec === 'B' ? v.prog[1] : v.prog[0])[bi];
    const f = st => T.root * Math.pow(2, st / 12);
    // melody (the second pass lifts an octave or adds a counter line, depending on the arrangement)
    for (const e of EV[sec]) if (e.pos === pos + bi * 16) {
      const up = (v.octUp && rep === 1) ? 12 : 0, dur = e.len * sx * (v.stacc ? 0.55 : 0.92);
      voice(v.lead, f(semis(e.deg, v.mode) + up), dur, at, 0.11, d);
      if ((v.counter && (sec === 'B' || rep === 1)) && e.len >= 2) voice(v.lead2, f(semis(e.deg - 2, v.mode) - 12 + up), dur, at, 0.06, d);
      if (v.orn && e.len >= 4 && rep === 1) voice(v.lead, f(semis(e.deg + 1, v.mode) + up), sx * 0.9, at + sx * (e.len - 1), 0.07, d);
    }
    // bass
    const br = semis(chordDeg, v.mode) - 24, b5 = semis(chordDeg + 4, v.mode) - 24, b3 = semis(chordDeg + 2, v.mode) - 24;
    const bk = v.bass === 'walk' ? 'tuba' : 'bass';
    if (v.bass === 'bounce' && pos % 4 === 0) voice(bk, f(pos % 8 ? b5 : br), sx * 1.8, at, 0.14, d);
    if (v.bass === 'fifths' && (pos === 0 || pos === 6 || pos === 8 || pos === 14)) voice(bk, f(pos === 8 || pos === 14 ? b5 : br), sx * (pos % 8 ? 1.5 : 3.5), at, 0.15, d);
    if (v.bass === 'walk' && pos % 4 === 0) voice(bk, f([br, b3, b5, b3 + 1][pos / 4]), sx * 3.4, at, 0.13, d);
    if (v.bass === 'octave' && pos % 2 === 0) voice(bk, f(br + (pos % 4 ? 12 : 0)), sx * 1.6, at, 0.11, d);
    // arpeggio and pad
    if (v.arp && pos % 2 === 1 && rep === 1 || v.arp && sec === 'B' && pos % 2 === 1) voice('pluck', f(semis(chordDeg + [0, 2, 4, 7][(pos >> 1) % 4], v.mode) + 12), sx * 1.4, at, 0.04, d);
    if (v.pad && pos === 0) for (const k of [0, 2, 4]) voice('pad', f(semis(chordDeg + k, v.mode) - 12), sx * 15.5, at, 0.05, d);
    // drums: the first four bars build up, then the full groove
    const G = GROOVES[v.groove], intro = rep === 0 && bar < 2;
    if (G.k[pos] === 'x') drum('k', at, 0.34, d);
    if (!intro && G.s[pos] === 'x') drum('s', at, 0.16, d);
    if (!intro && G.h[pos] === 'x') drum('h', at, pos % 4 ? 0.05 : 0.08, d);
    if (G.t && G.t[pos] === 'x') drum('t', at, 0.2, d);
    if (pos === 0 && bar % 8 === 7) drum('t', at + sx * 12, 0.18, d), drum('t', at + sx * 14, 0.22, d); // a fill into the next phrase
  }
  function schedule() {
    const a = ac; if (!a || !cur || !SL.settings.music) return;
    if (a.state === 'suspended') return;
    if (cur.next < a.currentTime - 1) cur.next = a.currentTime + 0.05; // after a stall, do not try to catch up
    while (cur.next < a.currentTime + 0.3) {
      const v = cur.v, sx = 60 / v.bpm / 4, sw = GROOVES[v.groove].swing;
      const at = cur.next + (cur.step % 2 === 1 ? sx * sw : 0);
      playStep(cur, cur.step, at);
      cur.next += sx; cur.step++;
      if (cur.step >= STEPS * 2) { playlist++; startTrack(playlist, true); return; }
    }
  }
  const FAMILY_START = { tribe: 0, myth: 4, evil: 6, fantasy: 2 };
  function gameMusic(on, cat) {
    if (on) {
      inGame = true;
      if (!SL.settings.music || !ctx()) return;
      if (!cur) { playlist = (FAMILY_START[cat] || 0) + ((Math.random() * 5) | 0) * 8; startTrack(playlist, true); }
      if (!schedTimer) schedTimer = setInterval(schedule, 60);
    } else {
      inGame = false;
      clearInterval(schedTimer); schedTimer = null;
      if (cur && ac) { const g = cur.gain; g.gain.cancelScheduledValues(ac.currentTime); g.gain.setValueAtTime(g.gain.value || 1, ac.currentTime); g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + 1); setTimeout(() => { try { g.disconnect(); } catch (e) { } }, 1500); }
      cur = null; SL.music.nowPlaying = null;
    }
  }

  SL.music = {
    // the menu keeps the calm generative theme; a match plays the 40-arrangement soundtrack
    start() {
      if (!SL.settings.music) return;
      if (inGame) { gameMusic(true, themeId); return; }
      if (musicTimer) return; ctx(); musicTimer = setInterval(musicTick, theme.ms);
    },
    stop() { clearInterval(musicTimer); musicTimer = null; if (inGame) { const keep = true; clearInterval(schedTimer); schedTimer = null; if (cur && ac) { try { cur.gain.disconnect(); } catch (e) { } } cur = null; inGame = keep; } },
    refresh() { if (SL.settings.music) SL.music.start(); else SL.music.stop(); if (master) master.gain.value = SL.settings.volume; },
    // a faction family's game (cat) starts the soundtrack; null returns to the menu theme
    setTheme(cat, fanfare) {
      const id = THEMES[cat] ? cat : 'menu';
      if (id === themeId && (id === 'menu') === !inGame) return;
      themeId = id; theme = THEMES[id]; step = 0; chord = 0;
      if (id === 'menu') { gameMusic(false); if (SL.settings.music) { clearInterval(musicTimer); musicTimer = null; SL.music.start(); } return; }
      clearInterval(musicTimer); musicTimer = null;
      if (fanfare && SL.settings.music && theme.motif && ctx()) theme.motif.forEach((n, i) => tone(theme.root * Math.pow(2, n / 12), 0.3, theme.lead === 'sawtooth' ? 'triangle' : theme.lead, 0.1, i * 0.12, musicGain));
      gameMusic(true, id);
    },
    next() { if (inGame && cur) { playlist++; startTrack(playlist, true); } },
    prev() { if (inGame && cur) { playlist--; startTrack(playlist, true); } },
    play(i) { if (inGame && ctx()) { playlist = i; startTrack(i, true); if (!schedTimer) schedTimer = setInterval(schedule, 60); } },
    theme: () => themeId,
    nowPlaying: null,
  };
})(globalThis.SL = globalThis.SL || {});
