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
  function noise(dur, vol, when) {
    const a = ctx(); if (!a) return;
    const b = a.createBuffer(1, a.sampleRate * dur, a.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const s = a.createBufferSource(), g = a.createGain(), f = a.createBiquadFilter();
    f.type = 'lowpass'; f.frequency.value = 1400; s.buffer = b; g.gain.value = vol;
    s.connect(f); f.connect(g); g.connect(master); s.start(a.currentTime + (when || 0));
  }
  const SFX = {
    click: () => tone(660, 0.06, 'triangle', 0.12),
    select: () => tone(520, 0.08, 'triangle', 0.14, 0, null, 780),
    move: () => { tone(220, 0.08, 'sine', 0.12); tone(300, 0.08, 'sine', 0.1, 0.06); },
    attack: () => { noise(0.18, 0.35); tone(140, 0.15, 'sawtooth', 0.12, 0, null, 70); },
    death: () => { tone(300, 0.3, 'square', 0.08, 0, null, 60); noise(0.3, 0.2); },
    coin: () => { tone(988, 0.07, 'square', 0.08); tone(1319, 0.12, 'square', 0.08, 0.06); },
    levelup: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.18, 'triangle', 0.15, i * 0.08)),
    capture: () => [392, 523, 659].forEach((f, i) => tone(f, 0.25, 'triangle', 0.16, i * 0.1)),
    research: () => [660, 880, 990].forEach((f, i) => tone(f, 0.14, 'sine', 0.13, i * 0.07)),
    victory: () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, 0.32, 'triangle', 0.16, i * 0.14)),
    defeat: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.4, 'sine', 0.15, i * 0.22)),
    turn: () => tone(440, 0.2, 'sine', 0.12, 0, null, 660),
    unlock: () => [784, 988, 1175, 1568, 1976].forEach((f, i) => tone(f, 0.3, 'triangle', 0.14, i * 0.09)),
  };
  SL.sfx = k => { if (SL.settings.sound && SFX[k]) try { SFX[k](); } catch (e) { } };
  // original generative music: pentatonic arpeggio over a soft drone
  const SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19];
  let step = 0, chord = 0;
  const CHORDS = [0, -3, 5, -5];
  function musicTick() {
    const a = ctx(); if (!a || !SL.settings.music) return;
    const root = 220 * Math.pow(2, CHORDS[chord] / 12);
    if (step % 16 === 0) { tone(root / 2, 3.6, 'sine', 0.22, 0, musicGain); tone(root * 0.75, 3.6, 'sine', 0.1, 0, musicGain); }
    if (step % 2 === 0 || Math.random() < 0.3) {
      const n = SCALE[(step * 3 + chord * 2 + (Math.random() < 0.3 ? 2 : 0)) % SCALE.length];
      tone(root * Math.pow(2, n / 12), 0.5, 'triangle', 0.09, 0, musicGain);
    }
    step++; if (step % 16 === 0) chord = (chord + 1) % CHORDS.length;
  }
  SL.music = {
    start() { if (musicTimer || !SL.settings.music) return; ctx(); musicTimer = setInterval(musicTick, 250); },
    stop() { clearInterval(musicTimer); musicTimer = null; },
    refresh() { if (SL.settings.music) SL.music.start(); else SL.music.stop(); if (master) master.gain.value = SL.settings.volume; },
  };
})(globalThis.SL = globalThis.SL || {});
