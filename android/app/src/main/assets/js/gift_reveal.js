/*
 * Gift reveal - reward plan feature 8.
 * window.pfGiftReveal(gift, box) -> Promise, resolved when the player closes it.
 *   gift = { kind: 'skin' | 'frame', id, color } from window.pfRollSurprise() / window.pfDailyTiffin() (js/extras.js)
 *   box  = 'gift' (every 4th Story win) | 'tiffin' (first Daily win of the day)
 * Same look and phases as the Pen Reveal (css/pen_reveal.css .pr-*): box shakes, opens, the item rises,
 * then USE NOW / LATER. A tap skips to the end. Earned by playing only - never sold.
 */
(function () {
  'use strict';

  const T = function (k, fb) {
    if (typeof window.t !== 'function') return fb;
    const v = window.t(k);
    return (v && v !== k) ? v : fb;
  };
  let root = null, timers = [], resolver = null, current = null;

  function clearTimers() { timers.forEach(clearTimeout); timers = []; }
  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }

  function build() {
    if (root) return root;
    root = document.createElement('div');
    root.id = 'gift-reveal';
    root.className = 'pr-root gr-root';
    root.hidden = true;
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.innerHTML =
      '<div class="pr-rays" aria-hidden="true"></div>' +
      '<div class="pr-top"><span class="pr-kicker" id="gr-kicker"></span><h2 class="pr-title" id="gr-title"></h2></div>' +
      '<div class="pr-stage gr-stage">' +
        '<div class="pr-glow" aria-hidden="true"></div>' +
        '<div class="gr-item" id="gr-item" aria-hidden="true"><span class="gr-item__pen"><i></i></span><span class="gr-item__ring"></span></div>' +
        '<div class="gr-box gr-box--gift" id="gr-box" aria-hidden="true">' +
          '<span class="gr-box__body"></span><span class="gr-box__lid"></span><span class="gr-box__ribbon"></span>' +
          '<span class="gr-tiffin__tier"></span><span class="gr-tiffin__tier"></span><span class="gr-tiffin__lid"></span><span class="gr-tiffin__handle"></span>' +
        '</div>' +
      '</div>' +
      '<div class="gr-info"><span class="gr-name" id="gr-name"></span><span class="gr-sub" id="gr-sub"></span></div>' +
      '<div class="pr-actions">' +
        '<button type="button" class="pr-btn pr-btn--use hq-press" id="gr-use"></button>' +
        '<button type="button" class="pr-btn pr-btn--later hq-press" id="gr-later"></button>' +
      '</div>' +
      '<span class="pr-skip" id="gr-skip"></span>';
    document.body.appendChild(root);
    root.addEventListener('click', function (e) {
      if (e.target.closest('#gr-use')) { close(true); return; }
      if (e.target.closest('#gr-later')) { close(false); return; }
      if (!root.classList.contains('is-done')) skip();
    });
    return root;
  }

  function setPhase(cls) { root.classList.add(cls); }

  function skip() {
    clearTimers();
    ['is-in', 'is-open', 'is-pen', 'is-info', 'is-done'].forEach(setPhase);
  }

  function close(use) {
    if (!root || root.hidden) return;
    clearTimers();
    if (use && current && window.pfEquipGift) window.pfEquipGift(current);
    if (window.celebrate && window.celebrate.stop) window.celebrate.stop();
    root.classList.add('is-leaving');
    const done = resolver;
    resolver = null;
    setTimeout(function () {
      root.hidden = true;
      root.className = 'pr-root gr-root';
      if (done) done(use ? 'use' : 'later');
    }, 250);
  }

  window.pfGiftReveal = function (gift, box) {
    if (!gift) return Promise.resolve('none');
    build();
    clearTimers();
    current = gift;
    const isTiffin = box === 'tiffin';
    const isSkin = gift.kind === 'skin';
    const name = isSkin ? T('extras.skin_' + gift.id, gift.id.toUpperCase()) : gift.id.toUpperCase();
    root.className = 'pr-root gr-root ' + (isTiffin ? 'is-tiffin' : 'is-gift') + ' ' + (isSkin ? 'is-skin' : 'is-frame');
    root.style.setProperty('--gr-color', gift.color || '#ffd23f');
    root.querySelector('#gr-box').className = 'gr-box ' + (isTiffin ? 'gr-box--tiffin' : 'gr-box--gift');
    root.querySelector('#gr-kicker').textContent = isTiffin ? T('gift.tiffin_kicker', 'DAILY TIFFIN') : T('gift.kicker', 'EVERY 4TH WIN');
    root.querySelector('#gr-title').textContent = isTiffin ? T('gift.tiffin_title', 'TIFFIN TIME! 🍱') : T('gift.title', 'SURPRISE! 🎁');
    root.querySelector('#gr-name').textContent = name + ' ' + (isSkin ? T('gift.skin', 'PEN SKIN') : T('gift.frame', 'AVATAR FRAME'));
    root.querySelector('#gr-sub').textContent = T('gift.sub', 'Yours to keep. Change it any time in Arcade → Rewards.');
    root.querySelector('#gr-use').textContent = isSkin ? T('gift.use_skin', 'PUT IT ON!') : T('gift.use_frame', 'USE IT!');
    root.querySelector('#gr-later').textContent = T('reveal.later', 'LATER');
    root.querySelector('#gr-skip').textContent = T('reveal.skip', 'TAP TO SKIP');
    root.hidden = false;
    // force a reflow so the fade-in runs
    void root.offsetWidth;
    setPhase('is-in');
    later(function () { setPhase('is-shake'); }, 60);
    later(function () {
      setPhase('is-open');
      if (window.AudioManager && window.AudioManager.play) window.AudioManager.play('level_up');
    }, 900);
    later(function () {
      setPhase('is-pen');
      if (window.pfHaptic) window.pfHaptic('win');
      if (window.celebrate && window.celebrate.burst) window.celebrate.burst('stationery', { team: true });
    }, 1350);
    later(function () { setPhase('is-info'); }, 2000);
    later(function () { setPhase('is-done'); }, 2400);
    return new Promise(function (res) { resolver = res; });
  };
  window.pfGiftRevealOpen = function () { return !!(root && !root.hidden); };
  window.pfGiftRevealLater = function () { close(false); };
})();
