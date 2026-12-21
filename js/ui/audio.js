/* Tiny WebAudio sound effects and an original generative ambient music loop. */
(function (SL) {
  'use strict';
  let ac = null, master = null, musicGain = null, musicTimer = null;
  function ctx() {
    if (!ac) {
      try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; }
      master = ac.createGain(); master.gain.value = SL.settings.volume; master.connect(ac.destination);
      musicGain = ac.createGain(); musicGain.gain.value = 0.18; musicGain.connect(master);
    }
    if (ac.state === 'suspended') ac.resume();
    return ac;
  }
  function tone(freq, dur, type, vol, when, dest, slide) {
    const a = ctx(); if (!a) return;
    const t = a.currentTime + (when || 0);
    const o = a.createOscillator(), g = a.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.2, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest || master); o.start(t); o.stop(t + dur + 0.05);
  }
  function noise(dur, vol, when, freq, type, slide) {
    const a = ctx(); if (!a) return;
    const b = a.createBuffer(1, Math.max(1, a.sampleRate * dur | 0), a.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const s = a.createBufferSource(), g = a.createGain(), f = a.createBiquadFilter();
    const t = a.currentTime + (when || 0);
    f.type = type || 'lowpass'; f.frequency.setValueAtTime(freq || 1400, t); if (slide) f.frequency.exponentialRampToValueAtTime(slide, t + dur);
    s.buffer = b; g.gain.value = vol;
    s.connect(f); f.connect(g); g.connect(master); s.start(t);
  }
  const SFX = {
    click: () => tone(660, 0.06, 'triangle', 0.12),
    select: () => tone(520, 0.08, 'triangle', 0.14, 0, null, 780),
    move: () => { tone(220, 0.08, 'sine', 0.12); tone(300, 0.08, 'sine', 0.1, 0.06); },
    attack: () => { noise(0.18, 0.35); tone(140, 0.15, 'sawtooth', 0.12, 0, null, 70); },
    windup: () => noise(0.12, 0.12, 0, 900, 'bandpass', 2400),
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
    war: () => { tone(110, 0.5, 'sawtooth', 0.12, 0, null, 82); tone(98, 0.5, 'sawtooth', 0.1, 0.18, null, 73); noise(0.4, 0.2, 0, 300); },
    season: () => [880, 1175, 1319, 1760].forEach((f, i) => tone(f, 0.5, 'sine', 0.07, i * 0.11)),
    thunder: () => { noise(1.4, 0.16, 0, 500, 'lowpass', 90); noise(0.15, 0.1, 0, 3000, 'highpass'); },
    feat: () => [659, 784, 988, 1319].forEach((f, i) => tone(f, 0.28, 'square', 0.06, i * 0.07)),
    step: () => tone(380, 0.05, 'triangle', 0.08),
  };
  SL.sfx = k => { if (SL.settings.sound && SFX[k]) try { SFX[k](); } catch (e) { } };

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
  SL.sfxShot = (kind, phase) => { if (!SL.settings.sound) return; const p = SHOT[kind] || SHOT.arrow; try { p[phase === 'hit' ? 1 : 0](); } catch (e) { } };
  // melee impacts by weapon family: blades ring, clubs thud, claws rasp
  SL.sfxMelee = (type, fid, dmg) => {
    if (!SL.settings.sound) return;
    try {
      const L = SL.Art && SL.Art.resolve ? SL.Art.resolve(type, fid, SL.getSkin(fid === 'wilds' ? 'wilds' : fid, 0)) : {};
      const w = L.weapon || '', big = dmg >= 5;
      if (L.body === 'beast' || L.body === 'dragon' || L.body === 'giant' && !w) { noise(0.16, 0.35, 0, 700, 'lowpass', 200); tone(90, 0.16, 'sawtooth', 0.1, 0, null, 55); }
      else if (/club|hammer|mace|maul|staff/.test(w)) { noise(0.12, 0.4, 0, 500); tone(85, 0.14, 'sine', 0.22, 0, null, 50); }
      else if (/axe/.test(w)) { noise(0.1, 0.35, 0, 1200, 'bandpass'); tone(160, 0.1, 'square', 0.08, 0, null, 90); }
      else { noise(0.07, 0.3, 0, 3000, 'bandpass'); tone(1800 + Math.random() * 500, 0.18, 'triangle', 0.05, 0.01, null, 1500); tone(140, 0.08, 'square', 0.06); }
      if (big) tone(60, 0.25, 'sine', 0.18, 0.02, null, 35);
    } catch (e) { }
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
  SL.music = {
    start() { if (musicTimer || !SL.settings.music) return; ctx(); musicTimer = setInterval(musicTick, theme.ms); },
    stop() { clearInterval(musicTimer); musicTimer = null; },
    refresh() { if (SL.settings.music) SL.music.start(); else SL.music.stop(); if (master) master.gain.value = SL.settings.volume; },
    // switch to a faction family's theme (null = menu); restarts the loop at the new tempo
    setTheme(cat, fanfare) {
      const id = THEMES[cat] ? cat : 'menu';
      if (id === themeId) return;
      themeId = id; theme = THEMES[id]; step = 0; chord = 0;
      if (musicTimer) { SL.music.stop(); SL.music.start(); }
      if (fanfare && SL.settings.music && theme.motif && ctx()) theme.motif.forEach((n, i) => tone(theme.root * Math.pow(2, n / 12), 0.3, theme.lead === 'sawtooth' ? 'triangle' : theme.lead, 0.1, i * 0.12, musicGain));
    },
    theme: () => themeId,
  };
})(globalThis.SL = globalThis.SL || {});
