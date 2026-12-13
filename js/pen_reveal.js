/**
 * js/pen_reveal.js - "NEW PEN!" reveal before the result card (Reward plan, feature 2).
 *
 * Which pens are new: a pen counts as unlocked like the Pen Pouch says (index.html handleCompassEquipAction):
 * unlockedDefault, or in save.unlockedPens, or highestStageUnlocked >= reqStage. Pens already shown are
 * kept in localStorage 'pfRevealedPens'. On the first run that list is filled with every pen already
 * unlocked, so an old save does not get reveals for pens it had before this update.
 *
 *   window.penReveal.pendingPens()  -> [keys] unlocked but never revealed
 *   window.penReveal.show(key)      -> Promise<'use' | 'later'>
 *   window.penReveal.showAll(keys)  -> Promise (one after another)
 *
 * Steps: box shakes (0.8 s) -> lid opens + light -> pen spins out -> name + stats -> buttons.
 * A tap anywhere (not on a button) jumps to the end. "USE NOW" equips the pen (window.pfEquipPen).
 */
(function () {
  'use strict';

  const KEY = 'pfRevealedPens';
  const T = (k, fb, vars) => {
    if (typeof window.t !== 'function') return fb;
    const v = window.t(k, vars || {});
    return v && v !== k ? v : fb;
  };

  function readSave() {
    try { return JSON.parse(localStorage.getItem('penfight_save_v2') || '{}') || {}; } catch (e) { return {}; }
  }
  function pens() { return Array.isArray(window.pfCompassPens) ? window.pfCompassPens : []; }
  function unlockedNow() {
    const s = readSave();
    const highest = (s.progression && s.progression.highestStageUnlocked) || 1;
    const owned = Array.isArray(s.unlockedPens) ? s.unlockedPens : [];
    return pens().filter(p => p.unlockedDefault || owned.includes(p.key) || highest >= p.reqStage).map(p => p.key);
  }
  function readRevealed() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) return JSON.parse(raw) || [];
    } catch (e) {}
    return null;
  }
  function writeRevealed(list) {
    try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) {}
  }
  // First run: everything already unlocked counts as seen
  function seed() {
    if (readRevealed() === null && pens().length) writeRevealed(unlockedNow());
  }

  function pendingPens() {
    seed();
    const seen = readRevealed() || [];
    const defaults = pens().filter(p => p.unlockedDefault).map(p => p.key);
    return unlockedNow().filter(k => !seen.includes(k) && !defaults.includes(k));
  }
  function markRevealed(key) {
    const seen = readRevealed() || [];
    if (!seen.includes(key)) { seen.push(key); writeRevealed(seen); }
  }

  // ---------- DOM ----------
  let root = null, timers = [], resolver = null, current = null;

  function build() {
    if (root) return root;
    root = document.createElement('div');
    root.id = 'pen-reveal';
    root.className = 'pr-root';
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.hidden = true;
    root.innerHTML =
      '<div class="pr-rays" aria-hidden="true"></div>' +
      '<div class="pr-top"><span class="pr-kicker hq-label" id="pr-kicker"></span>' +
        '<h2 class="pr-title" id="pr-title"></h2></div>' +
      '<div class="pr-stage" aria-hidden="true">' +
        '<div class="pr-glow"></div>' +
        '<div class="pr-pen"><img id="pr-pen-img" alt=""></div>' +
        '<div class="pr-box">' +
          '<div class="pr-box__lid"><span class="pr-box__label" id="pr-box-label"></span></div>' +
          '<div class="pr-box__body"><i></i><i></i><i></i></div>' +
        '</div>' +
      '</div>' +
      '<div class="pr-info">' +
        '<div class="pr-name" id="pr-name"></div>' +
        '<div class="pr-stats" id="pr-stats"></div>' +
      '</div>' +
      '<div class="pr-actions">' +
        '<button type="button" class="pr-btn pr-btn--use hq-press" id="pr-use"></button>' +
        '<button type="button" class="pr-btn pr-btn--later hq-press" id="pr-later"></button>' +
      '</div>' +
      '<div class="pr-skip hq-label" id="pr-skip"></div>';
    document.body.appendChild(root);
    root.addEventListener('click', function (e) {
      if (e.target.closest('.pr-btn')) return;
      skip();
    });
    root.querySelector('#pr-use').addEventListener('click', function () { finish('use'); });
    root.querySelector('#pr-later').addEventListener('click', function () { finish('later'); });
    return root;
  }

  function statRow(label, pct) {
    const v = Math.max(4, Math.min(100, Math.round(pct || 0)));
    return '<div class="pr-stat"><span class="hq-label">' + label + '</span>' +
      '<div class="pr-stat__bar"><i style="--w:' + v + '%"></i></div><b>' + v + '</b></div>';
  }

  function at(ms, fn) { timers.push(setTimeout(fn, ms)); }
  function clearTimers() { timers.forEach(clearTimeout); timers = []; }

  function phase(name) { if (root) root.classList.add(name); }

  function onOpen() {
    if (window.AudioManager && typeof window.AudioManager.play === 'function') window.AudioManager.play('level_up');
  }
  function onPen() {
    if (window.pfHaptic) window.pfHaptic('win');
    if (window.AudioManager && typeof window.AudioManager.playRoundWin === 'function') window.AudioManager.playRoundWin();
    if (window.celebrate) window.celebrate.burst('stationery', { team: true });
  }

  function skip() {
    if (!root || root.classList.contains('is-done')) return;
    clearTimers();
    const hadPen = root.classList.contains('is-pen');
    root.classList.add('is-skip', 'is-shake', 'is-open', 'is-pen', 'is-info', 'is-done');
    if (!hadPen) onPen();
    const use = root.querySelector('#pr-use');
    if (use) use.focus({ preventScroll: true });
  }

  function finish(choice) {
    if (!root || !current) return;
    const key = current;
    if (choice === 'use' && typeof window.pfEquipPen === 'function') window.pfEquipPen(key);
    clearTimers();
    root.classList.add('is-leaving');
    const r = resolver;
    resolver = null;
    current = null;
    setTimeout(function () {
      if (!root) return;
      root.hidden = true;
      root.className = 'pr-root';
      if (r) r(choice);
    }, 220);
  }

  function show(key) {
    build();
    seed();
    const data = (typeof window.pfPenData === 'function' && window.pfPenData(key)) || { name: key, img: '', mass: 50, agility: 50, grip: 50 };
    const meta = pens().find(p => p.key === key) || {};
    markRevealed(key);
    current = key;

    root.querySelector('#pr-kicker').textContent = meta.reqStage
      ? T('reveal.kicker', 'STAGE ' + (meta.reqStage - 1) + ' CLEARED', { n: meta.reqStage - 1 })
      : '';
    root.querySelector('#pr-title').textContent = T('reveal.new_pen', 'NEW PEN!');
    root.querySelector('#pr-box-label').textContent = T('reveal.box', 'PENCIL BOX');
    root.querySelector('#pr-name').textContent = data.name || key;
    const img = root.querySelector('#pr-pen-img');
    img.src = data.img || '';
    img.alt = data.name || '';
    root.querySelector('#pr-stats').innerHTML =
      statRow(T('reveal.speed', 'SPEED'), data.agility) +
      statRow(T('reveal.weight', 'WEIGHT'), data.mass) +
      statRow(T('reveal.grip', 'GRIP'), data.grip);
    root.querySelector('#pr-use').textContent = T('reveal.use_now', 'USE NOW');
    root.querySelector('#pr-later').textContent = T('reveal.later', 'LATER');
    root.querySelector('#pr-skip').textContent = T('reveal.tap_skip', 'TAP TO SKIP');

    clearTimers();
    root.className = 'pr-root';
    root.hidden = false;
    void root.offsetWidth;
    phase('is-in');
    at(60, () => phase('is-shake'));
    at(900, () => { phase('is-open'); onOpen(); });
    at(1350, () => { phase('is-pen'); onPen(); });
    at(2300, () => phase('is-info'));
    at(2800, () => { phase('is-done'); const u = root.querySelector('#pr-use'); if (u) u.focus({ preventScroll: true }); });

    return new Promise(function (resolve) { resolver = resolve; });
  }

  function showAll(keys) {
    let chain = Promise.resolve();
    (keys || []).forEach(function (k) { chain = chain.then(function () { return show(k); }); });
    return chain;
  }

  // Android back / Escape: same as LATER
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && root && !root.hidden) finish('later');
  });

  // Seed once the page (and index.html's pen list) is ready
  if (document.readyState === 'complete') setTimeout(seed, 0);
  else window.addEventListener('load', function () { setTimeout(seed, 0); });

  window.penReveal = { pendingPens, show, showAll, isOpen: () => !!(root && !root.hidden && current), skip, later: () => finish('later') };
})();
