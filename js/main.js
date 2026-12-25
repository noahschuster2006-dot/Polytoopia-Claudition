/* Bootstrap: render loop, input (pan/zoom/tap), mode switching, menu diorama. */
(function (SL) {
  'use strict';
  const G = SL.G, U = SL.U;
  const main = SL.main = { mode: 'splash', view: null };
  if (SL.Art) SL.Art.popEnabled = SL.settings.pop !== false;
  if (SL.Mobile && SL.Mobile.lite) document.body.classList.toggle('lite', SL.Mobile.lite());
  const cv = document.getElementById('map');
  const view = main.view = new SL.View(cv);
  let demo = null, demoIt = null, demoTimer = 0;

  main.setMode = function (m) {
    main.mode = m;
    document.body.classList.toggle('menumode', m === 'menu' || m === 'splash');
    document.getElementById('hud').classList.toggle('hidden', m !== 'game' && m !== 'editor');
    if (m === 'menu' || m === 'splash') { if (!demo) startDemo(); }
    else { demo = null; prep = null; }
  };
  // the menu backdrop is a live AI game; a new one is prepared a few milliseconds per frame while the
  // old one keeps playing, so restarting it never freezes the menu
  let prep = null;
  function newDemo() {
    const r = Math.random;
    const facs = U.shuffle(r, SL.FACTION_LIST.map(f => f.id)).slice(0, 5);
    return G.newGame({ mode: 'domination', size: 14, mapType: U.pick(r, ['continents', 'pangea', 'lakes', 'archipelago']), difficulty: 'hard', players: facs.map((f, i) => ({ faction: f, skin: i < 2 ? 5 : U.randInt(r, 0, 4) })) });
  }
  function showDemo(d) {
    demo = d; prep = null;
    view.setGame(demo, null); view.sound = false; view.fit(); view.cam.z *= 1.35;
    demoIt = null;
  }
  function startDemo() {
    if (demo && main.mode !== 'game') { if (!prep) prep = { g: newDemo(), left: 6 * 5 }; return; }
    const d = newDemo();
    for (let k = 0; k < 2 * 5; k++) { SL.AI.runTurn(d, d.current); G.endTurn(d); }
    showDemo(d);
  }
  function demoStep(dt) {
    if (!demo) return;
    // the next demo map plays its opening turns a few milliseconds at a time, so the menu never stalls
    if (prep) {
      const until = performance.now() + (view.lite ? 3 : 6);
      let steps = 0;
      while (prep && performance.now() < until && steps++ < 4000) {
        if (!prep.it) prep.it = SL.AI.turn(prep.g, prep.g.current);
        if (prep.it.next().done) { G.endTurn(prep.g); prep.it = null; if (--prep.left <= 0) showDemo(prep.g); }
      }
    }
    demoTimer += dt;
    view.cam.x += Math.sin(performance.now() / 9000) * 15 * dt;
    if (demoTimer < 0.45) return;
    demoTimer = 0;
    if ((demo.over || demo.turn > 70) && !prep) return startDemo();
    if (prep) return;
    if (!demoIt) demoIt = SL.AI.turn(demo, demo.current);
    for (let k = 0; k < 3; k++) {
      const r = demoIt.next();
      if (r.done) { G.endTurn(demo); demoIt = null; break; }
      const ev = r.value;
      if (ev.type === 'move') { view.play({ type: 'move', uid: ev.uid, path: ev.path }); break; }
      if (ev.type === 'attack') { if (ev.res.killed) view.addGhost(ev.res.dSnap, 0.7); view.play({ type: 'attack', res: ev.res }); break; }
    }
  }

  // automatic resolution: when frames keep coming too slowly, the map is drawn at a lower pixel
  // density; it steps back up when there is headroom, and stops trying if that keeps failing
  const res = { ema: 16, slow: 0, fast: 0, lastDown: -1e9, fails: 0 };
  function autoRes(dt, now) {
    if (SL.settings.autoRes === false || document.hidden || dt > 0.25 || main.mode === 'splash') return;
    res.ema += (dt * 1000 - res.ema) * 0.05;
    if (res.ema > 25) { res.slow += dt; res.fast = 0; }
    else if (res.ema < 18.5) { res.fast += dt; res.slow = Math.max(0, res.slow - dt); }
    else { res.slow = Math.max(0, res.slow - dt * 0.5); res.fast = 0; }
    const cur = view.resScale || 1;
    if (res.slow > 2 && cur > view.minResScale() + 1e-3) {
      if (now - res.lastUp < 12000) res.fails++;
      view.resScale = Math.max(view.minResScale(), cur * 0.85); view.resize(); res.slow = 0; res.ema = 18; res.lastDown = now;
    } else if (res.fast > 8 && cur < 1 && res.fails < 2 && now - res.lastDown > 20000) {
      view.resScale = Math.min(1, cur / 0.85); view.resize(); res.fast = 0; res.lastUp = now;
    }
  }
  main.res = res;

  // performance mode (on by itself on Chromebooks and other small computers): while nothing is being
  // moved, animated or touched the map is redrawn 30 times a second instead of 60, which halves the
  // work and keeps a fanless laptop cool enough not to slow itself down; input brings back full speed
  main.lastInput = 0;
  const busy = now => now - main.lastInput < 700 || view.anims.length || view.zoomGoal || view.camTarget || (main.panKeys && main.panKeys.size) || view.shake > 0.05;
  for (const ev of ['pointerdown', 'pointermove', 'wheel', 'keydown']) window.addEventListener(ev, () => { main.lastInput = performance.now(); }, { capture: true, passive: true });
  let lastT = performance.now(), drawT = lastT;
  function frame(now) {
    const dt = (now - lastT) / 1000; lastT = now;
    // the wiki covers the whole screen: the map underneath waits until it closes
    if (!(SL.Wiki && SL.Wiki.isOpen())) {
      autoRes(dt, now);
      if (view.lite && main.mode !== 'splash' && now - drawT < 30 && !busy(now)) { requestAnimationFrame(frame); return; }
      const ddt = Math.min(0.25, (now - drawT) / 1000); drawT = now;
      if (main.mode === 'menu') demoStep(ddt);
      else if (main.panKeys && main.panKeys.size && ddt < 0.25) { const P = main.panKeys, s = 620 * ddt; view.pan((P.has('ArrowLeft') - P.has('ArrowRight')) * s, (P.has('ArrowUp') - P.has('ArrowDown')) * s); }
      view.render(now); // also under the splash screen, so the menu's sprites are baked before it shows
    } else drawT = now;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  window.addEventListener('resize', () => view.resize());
  // phone browsers show and hide their bars without always sending a resize
  if (window.ResizeObserver) new ResizeObserver(() => { const r = cv.getBoundingClientRect(); if (Math.round(r.width) !== Math.round(view.W) || Math.round(r.height) !== Math.round(view.H)) view.resize(); }).observe(cv);

  // ---- input ----
  const pts = new Map();
  let downPos = null, moved = false, pinch0 = null, editorPaint = false, panBtn = false, downBtn = 0;
  cv.addEventListener('contextmenu', e => e.preventDefault());
  cv.addEventListener('pointerdown', e => {
    cv.setPointerCapture(e.pointerId);
    pts.set(e.pointerId, [e.clientX, e.clientY]);
    downPos = [e.clientX, e.clientY]; moved = false; panBtn = e.button !== 0; downBtn = e.button;
    if (main.mode === 'game') { view.recHits = true; view.pressAt = performance.now(); } // note what is drawn, so the tap picks it
    if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch0 = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), z: view.cam.z }; editorPaint = false; }
    else if (main.mode === 'editor') editorPaint = SL.Editor.pointerDown(e.clientX, e.clientY, e.button);
  });
  cv.addEventListener('pointermove', e => {
    if (!pts.has(e.pointerId)) return;
    const prev = pts.get(e.pointerId);
    pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pts.size === 2 && pinch0) {
      const [a, b] = [...pts.values()];
      const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      const f = (pinch0.z * d / pinch0.d) / view.cam.z;
      view.zoomAt(f, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
      moved = true; return;
    }
    if (Math.hypot(e.clientX - downPos[0], e.clientY - downPos[1]) > (e.pointerType === 'touch' ? 11 : 8)) moved = true; // a fingertip wobbles more than a mouse, and a touchpad click nudges the pointer
    if (editorPaint) { SL.Editor.pointerMove(e.clientX, e.clientY); return; }
    if (moved && main.mode !== 'splash') view.pan(e.clientX - prev[0], e.clientY - prev[1]);
  });
  const up = e => {
    if (!pts.has(e.pointerId)) return;
    pts.delete(e.pointerId);
    if (pts.size < 2) pinch0 = null;
    if (editorPaint) { SL.Editor.pointerUp(); editorPaint = false; return; }
    if (pts.size === 0) view.recHits = false;
    if (!moved && pts.size === 0 && !panBtn && main.mode === 'game') SL.GameUI.onTap(e.clientX, e.clientY);
    else if (!moved && pts.size === 0 && downBtn === 2 && main.mode === 'game') SL.GameUI.cancel(); // right-click, or a two-finger tap on a touchpad
  };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  // ---- scrolling: a touchpad's two-finger swipe moves the map and its pinch zooms; a mouse wheel zooms ----
  // A touchpad sends many small, often fractional steps and sideways ones; a mouse wheel sends whole
  // notches straight up or down. One gesture stays one thing, even when a fast swipe sends big steps.
  const wheel = { t: 0, pan: false };
  function wheelPans(e) {
    const mode = SL.settings.scroll || 'auto';
    if (mode !== 'auto') return mode === 'pan';
    const now = performance.now(), fresh = now - wheel.t > 220;
    wheel.t = now;
    const pad = e.deltaMode === 0 && (e.deltaX !== 0 || !Number.isInteger(e.deltaY) || Math.abs(e.deltaY) < 50);
    if (pad && SL.Mobile) SL.Mobile.touchpad = true;
    if (fresh) wheel.pan = pad; else if (pad) wheel.pan = true;
    return wheel.pan;
  }
  function onWheel(e) {
    e.preventDefault(); // also keeps a sideways swipe from going Back a page
    if (main.mode === 'splash') return;
    const k = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? view.H : 1, dx = e.deltaX * k, dy = e.deltaY * k;
    if (e.ctrlKey && !(Number.isInteger(e.deltaY) && Math.abs(dy) >= 50 && !e.deltaX)) { // a touchpad pinch arrives as a ctrl-wheel of small steps
      view.zoomGoal = null; view.zoomAt(Math.exp(-U.clamp(dy, -60, 60) * 0.01), e.clientX, e.clientY); return;
    }
    if (!e.ctrlKey && wheelPans(e)) { view.pan(-dx, -dy); return; }
    view.zoomSmooth(Math.exp(-U.clamp(dy || dx, -240, 240) * 0.0022), e.clientX, e.clientY);
  }
  cv.addEventListener('wheel', onWheel, { passive: false });
  const scrolls = el => { for (; el && el !== document.body; el = el.parentElement) { const o = getComputedStyle(el).overflowY; if ((o === 'auto' || o === 'scroll') && el.scrollHeight > el.clientHeight + 1) return true; } return false; };
  document.addEventListener('wheel', e => {
    if (e.target === cv) return;
    const t = e.target.nodeType === 1 ? e.target : e.target.parentElement;
    if (!t || t.closest('#wiki')) return; // the wiki scrolls and zooms like any page
    const overMap = main.mode === 'game' && t.closest('#hud') && !scrolls(t); // the stat bar and tool buttons float over the map
    if (overMap) return onWheel(e);
    if (e.ctrlKey && main.mode !== 'splash') e.preventDefault(); // a pinch on a pop-up does not zoom the whole page
  }, { passive: false, capture: true });

  // ---- keyboard: arrow keys move the map (Chromebook keyboards have no F-keys, so W opens the wiki too) ----
  const held = new Set(), ARROWS = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'];
  const modalOpen = () => { const m = document.getElementById('modal'); return !!(m && !m.classList.contains('hidden')); };
  main.panKeys = held;
  window.addEventListener('keydown', e => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') return;
    if (ARROWS.includes(e.key) && (main.mode === 'game' || main.mode === 'editor') && !modalOpen() && !e.altKey && !e.ctrlKey && !e.metaKey) { e.preventDefault(); held.add(e.key); return; }
    if (main.mode === 'game') SL.GameUI.key(e);
    else if ((e.key === 'F1' || ((e.key === 'w' || e.key === 'W') && !e.ctrlKey && !e.metaKey && !e.altKey)) && SL.Wiki && main.mode !== 'splash' && !modalOpen()) { e.preventDefault(); SL.Wiki.open(); }
  });
  window.addEventListener('keyup', e => held.delete(e.key));
  window.addEventListener('blur', () => held.clear());
  document.addEventListener('pointerdown', () => { if (SL.settings.music && main.mode !== 'splash') SL.music.start(); }, { once: false });

  SL.Menus.splash();
})(globalThis.SL = globalThis.SL || {});
