/* Bootstrap: render loop, input (pan/zoom/tap), mode switching, menu diorama. */
(function (SL) {
  'use strict';
  const G = SL.G, U = SL.U;
  const main = SL.main = { mode: 'splash', view: null };
  if (SL.Art) SL.Art.popEnabled = SL.settings.pop !== false;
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
  // the menu backdrop is a live AI game; a new one is prepared a turn per frame while the old one
  // keeps playing, so restarting it never freezes the menu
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
    if (prep) { SL.AI.runTurn(prep.g, prep.g.current); G.endTurn(prep.g); if (--prep.left <= 0) showDemo(prep.g); }
    demoTimer += dt;
    view.cam.x += Math.sin(performance.now() / 9000) * 0.25;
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

  let lastT = performance.now();
  function frame(now) {
    const dt = (now - lastT) / 1000; lastT = now;
    // the wiki covers the whole screen: the map underneath waits until it closes
    if (!(SL.Wiki && SL.Wiki.isOpen())) {
      autoRes(dt, now);
      if (main.mode === 'menu') demoStep(dt);
      view.render(now); // also under the splash screen, so the menu's sprites are baked before it shows
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  window.addEventListener('resize', () => view.resize());
  // phone browsers show and hide their bars without always sending a resize
  if (window.ResizeObserver) new ResizeObserver(() => { const r = cv.getBoundingClientRect(); if (Math.round(r.width) !== Math.round(view.W) || Math.round(r.height) !== Math.round(view.H)) view.resize(); }).observe(cv);

  // ---- input ----
  const pts = new Map();
  let downPos = null, moved = false, pinch0 = null, editorPaint = false, panBtn = false;
  cv.addEventListener('contextmenu', e => e.preventDefault());
  cv.addEventListener('pointerdown', e => {
    cv.setPointerCapture(e.pointerId);
    pts.set(e.pointerId, [e.clientX, e.clientY]);
    downPos = [e.clientX, e.clientY]; moved = false; panBtn = e.button !== 0;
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
    if (Math.hypot(e.clientX - downPos[0], e.clientY - downPos[1]) > (e.pointerType === 'touch' ? 11 : 6)) moved = true; // a fingertip wobbles more than a mouse
    if (editorPaint) { SL.Editor.pointerMove(e.clientX, e.clientY); return; }
    if (moved && main.mode !== 'splash') view.pan(e.clientX - prev[0], e.clientY - prev[1]);
  });
  const up = e => {
    if (!pts.has(e.pointerId)) return;
    pts.delete(e.pointerId);
    if (pts.size < 2) pinch0 = null;
    if (editorPaint) { SL.Editor.pointerUp(); editorPaint = false; return; }
    if (!moved && pts.size === 0 && !panBtn && main.mode === 'game') SL.GameUI.onTap(e.clientX, e.clientY);
  };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('wheel', e => { e.preventDefault(); if (main.mode === 'splash') return; view.zoomSmooth(Math.exp(-U.clamp(e.deltaY, -240, 240) * 0.0022), e.clientX, e.clientY); }, { passive: false });
  window.addEventListener('keydown', e => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
    if (main.mode === 'game') SL.GameUI.key(e);
    else if (e.key === 'F1' && SL.Wiki && main.mode !== 'splash') { e.preventDefault(); SL.Wiki.open(); }
  });
  document.addEventListener('pointerdown', () => { if (SL.settings.music && main.mode !== 'splash') SL.music.start(); }, { once: false });

  SL.Menus.splash();
})(globalThis.SL = globalThis.SL || {});
