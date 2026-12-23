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
    if (m === 'menu' || m === 'splash') startDemo();
    else demo = null;
  };
  function startDemo() {
    const r = Math.random;
    const facs = U.shuffle(r, SL.FACTION_LIST.map(f => f.id)).slice(0, 5);
    demo = G.newGame({ mode: 'domination', size: 14, mapType: U.pick(r, ['continents', 'pangea', 'lakes', 'archipelago']), difficulty: 'hard', players: facs.map((f, i) => ({ faction: f, skin: i < 2 ? 5 : U.randInt(r, 0, 4) })) });
    for (let k = 0; k < 6 * 5; k++) { SL.AI.runTurn(demo, demo.current); G.endTurn(demo); }
    view.setGame(demo, null); view.sound = false; view.fit(); view.cam.z *= 1.35;
    demoIt = null;
  }
  function demoStep(dt) {
    if (!demo) return;
    demoTimer += dt;
    view.cam.x += Math.sin(performance.now() / 9000) * 0.25;
    if (demoTimer < 0.45) return;
    demoTimer = 0;
    if (demo.over || demo.turn > 70) return startDemo();
    if (!demoIt) demoIt = SL.AI.turn(demo, demo.current);
    for (let k = 0; k < 3; k++) {
      const r = demoIt.next();
      if (r.done) { G.endTurn(demo); demoIt = null; break; }
      const ev = r.value;
      if (ev.type === 'move') { view.play({ type: 'move', uid: ev.uid, path: ev.path }); break; }
      if (ev.type === 'attack') { if (ev.res.killed) view.addGhost(ev.res.dSnap, 0.7); view.play({ type: 'attack', res: ev.res }); break; }
    }
  }

  let lastT = performance.now();
  function frame(now) {
    const dt = (now - lastT) / 1000; lastT = now;
    if (main.mode === 'menu') demoStep(dt);
    if (main.mode !== 'splash') view.render(now);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  window.addEventListener('resize', () => view.resize());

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
    if (Math.hypot(e.clientX - downPos[0], e.clientY - downPos[1]) > 6) moved = true;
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
  cv.addEventListener('wheel', e => { e.preventDefault(); if (main.mode === 'splash') return; view.zoomAt(Math.exp(-e.deltaY * 0.0015), e.clientX, e.clientY); }, { passive: false });
  window.addEventListener('keydown', e => { if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return; if (main.mode === 'game') SL.GameUI.key(e); });
  document.addEventListener('pointerdown', () => { if (SL.settings.music && main.mode !== 'splash') SL.music.start(); }, { once: false });

  SL.Menus.splash();
})(globalThis.SL = globalThis.SL || {});
