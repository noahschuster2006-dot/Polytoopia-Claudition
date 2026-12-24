/* Phones, touch screens and Chromebooks: body classes the stylesheet keys on, no accidental page zoom,
   press-and-hold tips in place of mouse-over tooltips, and full screen. */
(function (SL) {
  'use strict';
  const M = SL.Mobile = {};
  const mq = q => !!(window.matchMedia && window.matchMedia(q).matches);
  M.touch = mq('(pointer: coarse)') || (navigator.maxTouchPoints > 0 && !mq('(pointer: fine)'));
  // a phone is a touch screen whose short side is small; tablets keep the full layout
  M.phone = () => M.touch && Math.min(window.innerWidth, window.innerHeight) <= 540;
  M.ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  M.standalone = mq('(display-mode: standalone)') || mq('(display-mode: fullscreen)') || navigator.standalone === true;
  M.chromeos = /\bCrOS\b/.test(navigator.userAgent) || !!(navigator.userAgentData && navigator.userAgentData.platform === 'Chrome OS');
  M.touchpad = M.chromeos; // a Chromebook steers with its touchpad; anywhere else a two-finger swipe gives one away
  // a low-end computer: most Chromebooks, and other laptops with four cores or 4 GB of memory or less.
  // Performance mode follows this unless the player turns it on or off in Settings.
  const nav = navigator, cores = nav.hardwareConcurrency || 8, mem = nav.deviceMemory || 8;
  M.lowEnd = M.chromeos || (!M.phone() && (cores <= 4 || mem <= 4));
  M.lite = () => { const m = (SL.settings && SL.settings.perf) || 'auto'; return m === 'on' || (m === 'auto' && M.lowEnd); };
  // full screen: a Chromebook's own full-screen key does the same; iPhones have no such thing
  const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement;
  M.canFullscreen = !!(document.fullscreenEnabled || document.webkitFullscreenEnabled) && !M.ios;
  M.isFullscreen = () => !!fsEl();
  M.toggleFullscreen = () => {
    const d = document.documentElement;
    try {
      const p = fsEl() ? (document.exitFullscreen || document.webkitExitFullscreen).call(document) : (d.requestFullscreen || d.webkitRequestFullscreen).call(d, { navigationUI: 'hide' });
      if (p && p.catch) p.catch(() => {});
    } catch (_) { /* refused: not from a click or key press */ }
  };
  const tag = () => {
    const b = document.body.classList;
    b.toggle('touch', M.touch); b.toggle('phone', M.phone()); b.toggle('ios', M.ios); b.toggle('standalone', M.standalone); b.toggle('chromeos', M.chromeos); b.toggle('lite', M.lite());
    b.toggle('fullscreen', M.isFullscreen());
  };
  tag();
  window.addEventListener('resize', tag);
  document.addEventListener('fullscreenchange', tag);
  window.addEventListener('orientationchange', () => setTimeout(tag, 120));

  // iOS Safari ignores user-scalable=no: stop pinches from zooming the page (the map handles its own
  // pinch zoom; double-tap zoom is already off through touch-action: manipulation)
  for (const ev of ['gesturestart', 'gesturechange']) document.addEventListener(ev, e => e.preventDefault(), { passive: false });

  // ---- tips: hold anything that has a tooltip; tap a chip or label that has one ----
  // keyboard shortcuts mean nothing on a touch screen, so they are left out of the text
  M.tipText = t => String(t || '').replace(/\s*\((Esc|F1|Space|Enter|Tab|[A-Z])\)/g, '').trim();
  let tip = null, tipTimer = 0;
  M.hideTip = () => { if (tip) { tip.remove(); tip = null; } clearTimeout(tipTimer); };
  M.showTip = (text, x, y) => {
    M.hideTip();
    text = M.tipText(text);
    if (!text) return;
    tip = document.createElement('div'); tip.className = 'ttip'; tip.textContent = text;
    document.body.append(tip);
    const r = tip.getBoundingClientRect(), W = window.innerWidth, H = window.innerHeight;
    let left = Math.max(8, Math.min(W - r.width - 8, x - r.width / 2)), top = y - r.height - 26;
    if (top < 8) top = Math.min(H - r.height - 8, y + 30);
    tip.style.left = left + 'px'; tip.style.top = top + 'px';
    tipTimer = setTimeout(M.hideTip, 2600 + text.length * 25);
  };
  const ACTIVE = 'button, a, input, select, textarea, label, .act, .choice, .tech, .tbadge, .fcard, .skin, .relnode, .diprow, .wk-l, .wk-card, .wk-res';
  let hold = null;
  const cancelHold = () => { if (hold) clearTimeout(hold.timer); hold = null; };
  document.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'touch') return;
    M.hideTip();
    const el = e.target.closest && e.target.closest('[title]');
    if (!el || !el.getAttribute('title') || el.id === 'map') return cancelHold();
    hold = { el, x: e.clientX, y: e.clientY, fired: false };
    hold.timer = setTimeout(() => { if (!hold) return; hold.fired = true; M.showTip(el.getAttribute('title'), hold.x, hold.y); if (navigator.vibrate) try { navigator.vibrate(8); } catch (_) { /* not allowed */ } }, 450);
  }, true);
  document.addEventListener('pointermove', e => { if (hold && Math.hypot(e.clientX - hold.x, e.clientY - hold.y) > 12) cancelHold(); }, true);
  document.addEventListener('pointercancel', cancelHold, true);
  document.addEventListener('click', e => {
    if (!hold) return;
    const h = hold; cancelHold();
    if (h.fired) { e.preventDefault(); e.stopPropagation(); return; } // the hold showed the tip: this is not a press
    // a quick tap on something that does nothing else (a chip, a stat, a label) shows its tip
    if (!h.el.closest(ACTIVE) && !(e.target.closest && e.target.closest(ACTIVE))) M.showTip(h.el.getAttribute('title'), h.x, h.y);
  }, true);
  document.addEventListener('contextmenu', e => { if (M.touch && !(e.target.closest && e.target.closest('input, textarea'))) e.preventDefault(); });
})(globalThis.SL = globalThis.SL || {});
