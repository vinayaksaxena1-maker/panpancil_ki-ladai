/**
 * js/arcade.js — ARCADE mode: pick EASY / NORMAL / HARD, then 40 levels that get harder one by one.
 *
 * - Each difficulty is its own track of 40 levels with its own unlocks (win level N -> N+1 opens).
 * - Levels 1-20 are the original climb (unchanged). Levels 21-40 = "PRO DESK" (Dec 2026): the bot keeps
 *   its top level and sharpens a little more, and every level has desk obstacles (more of them later).
 *   After 40 a "COMING SOON" tile (level 41) says more levels are on the way.
 * - Inside a track the bot gets harder as the level goes up:
 *     EASY   : easy bot all the way, aim/mistakes tighten from level 1 to 20
 *     NORMAL : levels 1-5 easy bot (warm-up), 6-20 normal bot, tightening inside each part
 *     HARD   : levels 1-5 normal bot (warm-up), 6-20 hard bot, tightening inside each part
 *   and the rival pens get heavier (Nataraj/Reynolds early, Trimax/Apsara late).
 * - No XP, badges, pen unlocks or Story progress: js/main.js skips progression when
 *   gameEngine.arcadeLevel is set and calls arcadeController.onMatchEnd instead.
 * - Own save key (penfight_arcade_v1), so the Story save (penfight_save_v2) is never touched.
 * - Bot strength uses the existing public bot API only (setDifficulty / setStageScale); bot.js is unchanged.
 */
(function () {
  'use strict';

  const SAVE_KEY = 'penfight_arcade_v1';
  const PLAYER_PEN = 'reynolds045';
  const MAX = 40;
  const PART1 = 20; // last level of the original climb; 21-40 = PRO DESK
  const DIFFS = ['easy', 'normal', 'hard'];
  const PEN_NAMES = {
    nataraj621: 'NATARAJ 621', reynolds045: 'REYNOLDS 045', butterflow: 'BUTTERFLOW',
    pilotV5: 'PILOT V5', trimax: 'TRIMAX GOLD', apsaraPlatinum: 'APSARA PLATINUM'
  };
  // Rival pen per level: light pens first, heavy pens at the end
  const LEVEL_PENS = [
    'nataraj621', 'reynolds045', 'nataraj621', 'reynolds045', 'butterflow',
    'pilotV5', 'nataraj621', 'butterflow', 'pilotV5', 'reynolds045',
    'butterflow', 'trimax', 'pilotV5', 'apsaraPlatinum', 'trimax',
    'butterflow', 'apsaraPlatinum', 'trimax', 'apsaraPlatinum', 'trimax',
    // 21-40 PRO DESK: mostly heavy pens, a fast light one now and then
    'pilotV5', 'trimax', 'butterflow', 'apsaraPlatinum', 'trimax',
    'apsaraPlatinum', 'pilotV5', 'trimax', 'butterflow', 'trimax',
    'trimax', 'apsaraPlatinum', 'pilotV5', 'trimax', 'trimax',
    'apsaraPlatinum', 'trimax', 'butterflow', 'apsaraPlatinum', 'trimax'
  ];
  const BOSS_PENS = ['trimax', 'apsaraPlatinum', 'trimax', 'trimax', 'apsaraPlatinum', 'trimax', 'apsaraPlatinum', 'trimax'];
  const BOSS_DESKS = [
    [{ kind: 'eraser', x: 0.20, z: 0.0, rot: 0.35 }],
    [{ kind: 'eraser', x: -0.20, z: 0.06, rot: -0.3 }, { kind: 'eraser', x: 0.20, z: -0.06, rot: 0.3 }],
    [{ kind: 'eraser', x: -0.21, z: 0.0, rot: 0.2 }, { kind: 'eraser', x: 0.21, z: 0.0, rot: -0.2 }, { kind: 'sharpener', x: 0.13, z: 0.12, rot: 0.5 }],
    [{ kind: 'eraser', x: -0.21, z: 0.05, rot: 0.25 }, { kind: 'eraser', x: 0.21, z: -0.05, rot: -0.25 },
     { kind: 'sharpener', x: -0.13, z: -0.12, rot: 0.4 }, { kind: 'sharpener', x: 0.13, z: 0.12, rot: -0.4 }],
    // PRO DESK bosses (25, 30, 35, 40)
    [{ kind: 'eraser', x: -0.21, z: -0.05, rot: -0.25 }, { kind: 'sharpener', x: 0.14, z: 0.12, rot: 0.5 }, { kind: 'sharpener', x: -0.14, z: 0.12, rot: -0.5 }],
    [{ kind: 'eraser', x: -0.21, z: 0.04, rot: 0.3 }, { kind: 'eraser', x: 0.21, z: -0.04, rot: -0.3 },
     { kind: 'sharpener', x: 0.13, z: -0.13, rot: 0.6 }],
    [{ kind: 'eraser', x: -0.21, z: -0.05, rot: -0.2 }, { kind: 'eraser', x: 0.21, z: 0.05, rot: 0.2 },
     { kind: 'sharpener', x: -0.13, z: 0.12, rot: -0.4 }, { kind: 'sharpener', x: 0.13, z: -0.12, rot: 0.4 }],
    [{ kind: 'eraser', x: -0.21, z: 0.05, rot: 0.25 }, { kind: 'eraser', x: 0.21, z: -0.05, rot: -0.25 },
     { kind: 'sharpener', x: -0.13, z: -0.12, rot: 0.4 }, { kind: 'sharpener', x: 0.13, z: 0.12, rot: -0.4 }]
  ];
  // PRO DESK (21-40) normal levels: one obstacle at 21-29, two at 31-39 (beside the line between the spawns)
  const PRO_ONE = [
    { kind: 'eraser', x: 0.20, z: 0.0, rot: 0.35 }, { kind: 'eraser', x: -0.20, z: 0.04, rot: -0.3 },
    { kind: 'sharpener', x: 0.14, z: 0.12, rot: 0.5 }, { kind: 'sharpener', x: -0.14, z: -0.12, rot: -0.4 }
  ];
  function proObstacles(n) {
    const a = PRO_ONE[(n - 21) % 4];
    if (n < 31) return [a];
    return [a, PRO_ONE[(n - 21 + 3) % 4]];
  }

  // Own Arcade rival photos: assets/arcade_rivals/rival_01.jpg … rival_40.jpg (optional).
  // Until they exist the Story rival photos are used. Probed once; one 404 at most if the folder is empty.
  const ARCADE_PHOTO_DIR = './assets/arcade_rivals/';
  const arcadePhotoOk = {};
  function arcadePhotoUrl(n) { return ARCADE_PHOTO_DIR + 'rival_' + String(n).padStart(2, '0') + '.jpg'; }
  function probeArcadePhotos() {
    const probe = function (n, then) {
      const img = new Image();
      img.onload = function () { arcadePhotoOk[n] = true; if (then) then(); };
      img.onerror = function () { arcadePhotoOk[n] = false; };
      img.src = arcadePhotoUrl(n);
    };
    // one probe per block of 20 (1-20, PRO DESK 21-40): the rest are tried only when the first exists
    probe(1, function () { for (let n = 2; n <= PART1; n++) probe(n); });
    probe(PART1 + 1, function () { for (let n = PART1 + 2; n <= MAX; n++) probe(n); });
  }
  function rivalAvatar(n, photo) {
    if (n && arcadePhotoOk[n]) return arcadePhotoUrl(n);
    return window.pfRivalAvatar ? window.pfRivalAvatar(photo) : false;
  }
  window.pfArcadeRivalAvatar = rivalAvatar;
  probeArcadePhotos();
  // Arcade rivals (own names, not the Story tournament rivals)
  const RIVAL_NAMES = [
    'CHINTU', 'GOLU', 'MONU', 'TINKU', 'BABLOO',
    'LUCKY', 'PAPPU', 'JUGNU', 'RINKU', 'CHIKU',
    'SONU', 'TITU', 'GUDDU', 'BITTU', 'PINTU',
    'DABBU', 'MUNNA', 'SHERU', 'RAJU', 'TOOFAN',
    'LALLU', 'BHOLA', 'KAKKU', 'NANDU', 'DHAMAKA',
    'CHAMPU', 'GOGI', 'PUTTU', 'LADDOO', 'BIJLI',
    'SANDY', 'CHOTU', 'BUNNY', 'MINTU', 'BAWANDAR',
    'KAALU', 'JHATKA', 'HEERO', 'BADAL', 'SIKANDAR'
  ];

  // Bot level for level n of a track (Step 0-C B: one smooth climb, no jumps):
  //  skill  0 = Easy bot, 1 = Normal, 2 = Hard; in-between values mix two presets (bot.js setSkill).
  //         EASY track stays on the Easy bot; NORMAL climbs Easy -> Normal over levels 1-20;
  //         HARD climbs Normal -> Hard over levels 1-20 (level 20 = the full preset).
  //  scale  aim step 1 (loosest) .. 11 (sharpest), climbing evenly over levels 1-20.
  //  A BOSS (every 5th level) is one notch above the levels around it: skill +0.1, aim +3 (max 11),
  //  plus its heavy pen and desk obstacles.
  //  PRO DESK (21-40): skill climbs a little past the track top (Easy 0 -> 0.4, Normal 1 -> 1.4, Hard stays 2),
  //  aim step 11 -> 14 (bot.js allows up to 14 for Arcade), and desk obstacles on every level.
  function levelInfo(track, n) {
    if (n > PART1) return proLevelInfo(track, n);
    const d = (n - 1) / (PART1 - 1);
    const base = track === 'hard' ? 1 : 0;
    const top = track === 'easy' ? 0 : base + 1;
    let skill = Math.min(top, base + (top - base) * d);
    let scale = 1 + Math.round(d * 10);
    const boss = n % 5 === 0;
    if (boss) {
      skill = Math.min(top, skill + 0.1);
      scale = Math.min(11, scale + 3);
    }
    skill = Math.round(skill * 1000) / 1000;
    // the named level shown and used for XP / labels: the nearest preset
    const preset = ['easy', 'normal', 'hard'][Math.round(skill)];
    // Boss desks get obstacles (eraser / sharpener). They sit beside the straight line between
    // the two spawn spots (|x| > 0.11), so aim is still possible; they change rebounds and slides.
    const obstacles = boss ? BOSS_DESKS[n / 5 - 1] : [];
    return {
      n: n,
      track: track,
      preset: preset,
      skill: skill,
      scale: scale,
      boss: boss,
      obstacles: obstacles,
      pen: boss ? BOSS_PENS[n / 5 - 1] : LEVEL_PENS[n - 1],
      name: RIVAL_NAMES[n - 1],
      photo: ((n - 1) % 11) + 1
    };
  }
  function proLevelInfo(track, n) {
    const d = (n - PART1 - 1) / (MAX - PART1 - 1);
    const base = track === 'hard' ? 2 : (track === 'normal' ? 1 : 0);
    const top = Math.min(2, base + 0.4);
    let skill = base + (top - base) * d;
    let scale = 11 + Math.round(d * 3);
    const boss = n % 5 === 0;
    if (boss) {
      skill = Math.min(top, skill + 0.1);
      scale = Math.min(14, scale + 1);
    }
    skill = Math.round(skill * 1000) / 1000;
    return {
      n: n,
      track: track,
      preset: ['easy', 'normal', 'hard'][Math.round(skill)],
      skill: skill,
      scale: scale,
      boss: boss,
      pro: true,
      obstacles: boss ? BOSS_DESKS[n / 5 - 1] : proObstacles(n),
      pen: boss ? BOSS_PENS[n / 5 - 1] : LEVEL_PENS[n - 1],
      name: RIVAL_NAMES[n - 1],
      photo: ((n - 1) % 11) + 1
    };
  }

  const T = function (k, fb, vars) {
    if (typeof window.t !== 'function') return fb;
    const v = window.t(k, vars || {});
    return (v && v !== k) ? v : fb;
  };
  function pad(n) { return String(n).padStart(2, '0'); }
  function diffLabel(d) { return T('arcade.' + d, d.toUpperCase()); }

  // ---------- Save ----------
  function cleanTrack(t) {
    t = t || {};
    const unlocked = Math.max(1, Math.min(MAX, parseInt(t.unlocked, 10) || 1));
    const cleared = Array.isArray(t.cleared) ? t.cleared.filter(function (x) { return x >= 1 && x <= MAX; }) : [];
    // Best stars per level (1-3). A cleared level always has at least 1 star.
    const stars = {};
    cleared.forEach(function (n) {
      const v = parseInt((t.stars || {})[n], 10);
      stars[n] = Math.max(1, Math.min(3, v || 1));
    });
    // Old saves (20-level Arcade): level 20 cleared means PRO DESK level 21 is open
    const open = cleared.indexOf(PART1) !== -1 ? Math.max(unlocked, PART1 + 1) : unlocked;
    return { unlocked: open, cleared: cleared, stars: stars };
  }
  function readSave() {
    let s = {};
    try { s = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}') || {}; } catch (e) { s = {}; }
    const tracks = s.tracks || {};
    const out = { diff: DIFFS.indexOf(s.diff) !== -1 ? s.diff : 'normal', tracks: {} };
    DIFFS.forEach(function (d) { out.tracks[d] = cleanTrack(tracks[d]); });
    return out;
  }
  function writeSave(s) {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(s)); } catch (e) {}
  }
  // Stars for a win: 3-0 = 3 stars, 3-1 = 2 stars, 3-2 = 1 star
  function starsForScore(sc) {
    const opp = (sc && sc.opponent) || 0;
    return opp <= 0 ? 3 : (opp === 1 ? 2 : 1);
  }
  function starTotal(t) {
    return Object.keys(t.stars).reduce(function (a, k) { return a + t.stars[k]; }, 0);
  }
  function starRow(n) {
    let h = '';
    for (let i = 1; i <= 3; i++) h += '<span class="arc-star' + (i <= n ? ' is-on' : '') + '">★</span>';
    return h;
  }

  function readProfile() {
    try { return (JSON.parse(localStorage.getItem('penfight_save_v2') || '{}') || {}).profile || {}; } catch (e) { return {}; }
  }

  // ---------- DOM ----------
  let root = null, grid = null, countEl = null, playLabel = null, toastEl = null, diffRow = null;
  let result = null;
  let resultActions = {};
  let toastTimer = null;

  function el(tag, cls, html) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }

  function buildScreen() {
    if (root) return;
    root = el('div', 'hq-screen arc-screen');
    root.id = 'arcade-overlay';
    root.style.display = 'none';
    root.innerHTML =
      '<header class="hq-header safe-top"><div class="hq-header__row">' +
        '<button type="button" class="hq-icon-btn hq-press arc-back" id="arc-back-btn" aria-label="Back to home"><span class="pf-icon" aria-hidden="true">arrow_back</span></button>' +
        '<div class="arc-head"><h1 class="hq-display arc-title" data-i18n="arcade.title">ARCADE</h1>' +
        '<span class="hq-label arc-count" id="arc-count"></span></div>' +
        '<button type="button" class="hq-icon-btn hq-press arc-rewards" id="arc-rewards-btn" aria-label="Rewards and achievements"><span class="pf-icon" aria-hidden="true">redeem</span></button>' +
      '</div></header>' +
      '<main class="hq-main arc-main"><div class="hq-stack">' +
        '<div class="arc-diff" id="arc-diff" role="radiogroup" aria-label="Difficulty">' +
          DIFFS.map(function (d) {
            return '<button type="button" class="arc-diff__btn arc-diff__btn--' + d + ' hq-press" role="radio" data-diff="' + d + '">' +
              '<span class="hq-display arc-diff__name" data-i18n="arcade.' + d + '">' + d.toUpperCase() + '</span>' +
              '<span class="hq-label arc-diff__prog" data-prog="' + d + '"></span></button>';
          }).join('') +
        '</div>' +
        '<p class="arc-sub" data-i18n="arcade.sub">Every level is a little harder. Win to unlock the next one.</p>' +
        '<div class="arc-grid" id="arc-grid"></div>' +
      '</div></main>' +
      '<div class="arc-foot safe-bottom">' +
        '<button type="button" class="hq-cta hq-display hq-press arc-play" id="arc-play-btn">' +
          '<span class="pf-icon" aria-hidden="true">sports_esports</span><span id="arc-play-label">PLAY</span>' +
        '</button>' +
      '</div>' +
      '<div class="arc-toast hq-label" id="arc-toast" role="status" aria-live="polite"></div>';
    document.body.appendChild(root);

    grid = root.querySelector('#arc-grid');
    countEl = root.querySelector('#arc-count');
    playLabel = root.querySelector('#arc-play-label');
    toastEl = root.querySelector('#arc-toast');
    diffRow = root.querySelector('#arc-diff');

    root.querySelector('#arc-back-btn').addEventListener('click', function () {
      hide();
      if (typeof window.showHome === 'function') window.showHome();
    });
    root.querySelector('#arc-rewards-btn').addEventListener('click', function () {
      if (window.pfShowRewards) window.pfShowRewards();
    });
    root.querySelector('#arc-play-btn').addEventListener('click', function () {
      const s = readSave();
      launch(s.diff, nextLevel(s.tracks[s.diff]));
    });
    diffRow.addEventListener('click', function (e) {
      const b = e.target.closest('.arc-diff__btn');
      if (!b) return;
      const s = readSave();
      s.diff = b.getAttribute('data-diff');
      writeSave(s);
      render();
    });
    grid.addEventListener('click', function (e) {
      const tile = e.target.closest('.arc-tile');
      if (!tile) return;
      if (tile.hasAttribute('data-soon')) { toast(T('arcade.soon_toast', 'More levels coming soon!')); return; }
      const n = parseInt(tile.getAttribute('data-level'), 10);
      const s = readSave();
      if (n > s.tracks[s.diff].unlocked) {
        toast(T('arcade.locked', 'Clear level ' + (n - 1) + ' first!', { n: n - 1 }));
        return;
      }
      launch(s.diff, n);
    });
  }

  function buildResult() {
    if (result) return;
    result = el('div', 'hq-screen arc-result');
    result.id = 'arcade-result-overlay';
    result.style.display = 'none';
    result.innerHTML =
      '<div class="arc-card">' +
        '<div class="hq-halftone" aria-hidden="true"></div>' +
        '<span class="pf-icon arc-card__icon" id="arc-res-icon" aria-hidden="true">emoji_events</span>' +
        '<span class="hq-label arc-card__meta" id="arc-res-meta"></span>' +
        '<h2 class="hq-display arc-card__title" id="arc-res-title"></h2>' +
        '<div class="arc-card__stars" id="arc-res-stars" role="img"></div>' +
        '<span class="hq-label arc-card__best" id="arc-res-best" data-i18n="arcade.best">NEW BEST!</span>' +
        '<div class="hq-display arc-card__score" id="arc-res-score"></div>' +
        '<span class="arc-card__hint" id="arc-res-hint" data-i18n="arcade.star_hint">Win 3-0 for ★★★</span>' +
        '<div class="arc-card__btns">' +
          '<button type="button" class="hq-cta hq-display hq-press arc-btn arc-btn--next" id="arc-res-next"><span class="pf-icon" aria-hidden="true">skip_next</span><span data-i18n="arcade.next">NEXT LEVEL</span></button>' +
          '<button type="button" class="hq-press arc-btn arc-btn--alt hq-display" id="arc-res-retry"><span class="pf-icon" aria-hidden="true">replay</span><span data-i18n="arcade.retry">RETRY</span></button>' +
          '<button type="button" class="hq-press arc-btn arc-btn--alt hq-display" id="arc-res-levels"><span class="pf-icon" aria-hidden="true">grid_view</span><span data-i18n="arcade.levels">LEVELS</span></button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(result);
    ['next', 'retry', 'levels'].forEach(function (k) {
      result.querySelector('#arc-res-' + k).addEventListener('click', function () {
        const fn = resultActions[k];
        if (typeof fn === 'function') fn();
      });
    });
  }

  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('is-on'); }, 1800);
  }

  function nextLevel(t) {
    for (let n = 1; n <= t.unlocked; n++) if (t.cleared.indexOf(n) === -1) return n;
    return t.unlocked;
  }

  function render() {
    if (!root) return;
    const s = readSave();
    const t = s.tracks[s.diff];
    const next = nextLevel(t);
    countEl.textContent = diffLabel(s.diff) + ' • ' + T('arcade.cleared', t.cleared.length + '/' + MAX + ' CLEARED', { n: t.cleared.length, max: MAX });
    playLabel.textContent = T('arcade.play_level', 'PLAY LEVEL ' + next, { n: next });
    diffRow.querySelectorAll('.arc-diff__btn').forEach(function (b) {
      const d = b.getAttribute('data-diff');
      const on = d === s.diff;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-checked', on ? 'true' : 'false');
      b.querySelector('[data-prog]').textContent = '★ ' + starTotal(s.tracks[d]) + '/' + (MAX * 3);
    });
    let html = '';
    for (let n = 1; n <= MAX; n++) {
      const L = levelInfo(s.diff, n);
      if (n === PART1 + 1) {
        html += '<div class="arc-part" role="heading" aria-level="2"><span class="pf-icon" aria-hidden="true">bolt</span>' +
          '<span class="hq-display">' + T('arcade.pro_title', 'PRO DESK') + '</span>' +
          '<span class="hq-label">' + T('arcade.pro_sub', 'LEVELS 21-40 • OBSTACLES ON EVERY DESK') + '</span></div>';
      }
      const locked = n > t.unlocked;
      const done = t.cleared.indexOf(n) !== -1;
      const cls = 'arc-tile hq-press arc-tile--' + L.preset + (L.boss ? ' is-boss' : '') + (L.pro ? ' is-pro' : '') + (locked ? ' is-locked' : '') + (done ? ' is-done' : '') + (n === next && !locked ? ' is-next' : '');
      const icon = locked ? 'lock' : (n === next ? 'play_arrow' : 'radio_button_unchecked');
      const st = done ? t.stars[n] : 0;
      const label = T('arcade.level', 'LEVEL') + ' ' + n + ', ' + L.name + (locked ? ' (locked)' : (done ? ' (' + st + '/3 stars)' : ''));
      html += '<button type="button" class="' + cls + '" data-level="' + n + '" aria-label="' + (L.boss ? 'BOSS ' : '') + label + '">' +
        (L.boss ? '<span class="arc-tile__boss hq-label" aria-hidden="true">BOSS</span>' : '') +
        '<span class="arc-tile__num hq-display">' + pad(n) + '</span>' +
        '<span class="arc-tile__name">' + L.name + '</span>' +
        (done ? '<span class="arc-tile__stars" aria-hidden="true">' + starRow(st) + '</span>'
              : '<span class="pf-icon arc-tile__icon" aria-hidden="true">' + icon + '</span>') +
        '</button>';
    }
    // Level 41: more levels are on the way
    html += '<button type="button" class="arc-tile arc-tile--soon hq-press" data-soon="1" aria-label="' + T('arcade.level', 'LEVEL') + ' ' + (MAX + 1) + ', ' + T('arcade.coming_soon', 'COMING SOON') + '">' +
      '<span class="arc-tile__num hq-display">' + pad(MAX + 1) + '</span>' +
      '<span class="arc-tile__name">' + T('arcade.coming_soon', 'COMING SOON') + '</span>' +
      '<span class="pf-icon arc-tile__icon" aria-hidden="true">hourglass_top</span></button>';
    grid.innerHTML = html;
    if (typeof window.translateDOM === 'function') window.translateDOM();
  }

  // ---------- Show / hide ----------
  function show() {
    buildScreen();
    exitMatchState();
    if (window.AudioManager && window.AudioManager.stopArenaAmbience) window.AudioManager.stopArenaAmbience();
    if (window.hudController) window.hudController.hide();
    if (window.matchResultController) window.matchResultController.hide();
    hideResult();
    // Arcade replaces the Story screens: never leave HQ / Tournament map open underneath
    const hq = document.getElementById('main-menu-overlay');
    if (hq && hq.style.display !== 'none' && typeof window.hideMainMenu === 'function') window.hideMainMenu();
    const map = document.getElementById('campaign-map-overlay');
    if (map && map.style.display !== 'none' && typeof window.hideCampaignMap === 'function') window.hideCampaignMap();
    render();
    root.style.display = 'flex';
  }
  function hide() {
    if (root) root.style.display = 'none';
  }
  function hideResult() {
    if (result) result.style.display = 'none';
  }

  // ---------- Match ----------
  let storyDifficulty = null; // restored when the player leaves Arcade

  function launch(track, n) {
    if (DIFFS.indexOf(track) === -1) track = 'normal';
    n = Math.max(1, Math.min(MAX, n));
    if (n > readSave().tracks[track].unlocked) return;
    const L = levelInfo(track, n);
    startMatch({
      track: track,
      level: n,
      preset: L.preset,
      skill: L.skill,
      scale: L.scale,
      pen: L.pen,
      playerPen: PLAYER_PEN,
      name: L.name,
      photo: L.photo,
      avatar: rivalAvatar(n, L.photo),
      obstacles: L.obstacles,
      roll: L.boss ? 'BOSS' : diffLabel(track),
      label: function () {
        return L.boss
          ? T('arcade.hud_boss', 'BOSS • LEVEL ' + pad(n), { n: pad(n) })
          : T('arcade.hud_label', 'LEVEL ' + pad(n) + ' • ARCADE', { n: pad(n) });
      }
    });
  }

  // Shared by Arcade levels and the Daily Challenge (js/daily.js)
  function startMatch(cfg) {
    const ge = window.gameEngine;
    if (!ge) return;
    const profile = readProfile();

    // Story stage twists never carry into Arcade / Daily (boss pen, small desk, forced Hard, double flick).
    // Cleared FIRST: clearing gives back the player's own Story difficulty (stage 11 forces Hard), which is
    // what must be remembered here and restored when the Arcade match ends.
    if (typeof ge.setStageTwist === 'function') ge.setStageTwist(null);
    if (!ge.arcadeLevel) storyDifficulty = ge.difficulty || null;
    // changePen() saves the pen to the Story profile; keep the Story choice as it was
    let storyPens = null;
    try {
      const sv = JSON.parse(localStorage.getItem('penfight_save_v2') || 'null');
      if (sv && sv.profile) storyPens = { selectedPlayerPen: sv.profile.selectedPlayerPen, selectedOpponentPen: sv.profile.selectedOpponentPen };
    } catch (e) {}
    ge.freeDuel = false;
    ge.tableChoice = null;
    ge.arcadeLevel = cfg.level;
    ge.arcadeTrack = cfg.track;
    ge.currentStageId = cfg.photo;
    // Set the bot level without saving it to the Story settings
    ge.difficulty = cfg.preset;
    if (ge.botAI && typeof ge.botAI.setDifficulty === 'function') ge.botAI.setDifficulty(cfg.preset);
    ge.changePen('player', cfg.playerPen || PLAYER_PEN);
    ge.changePen('opponent', cfg.pen);
    if (storyPens && ge.storage) ge.storage.save({ profile: storyPens });
    if (typeof ge.setDeskObstacles === 'function') ge.setDeskObstacles(cfg.obstacles || []);
    ge.setGameMode('bot');
    if (ge.botAI && typeof ge.botAI.setStageScale === 'function') ge.botAI.setStageScale(cfg.scale);
    // in-between bot level (Arcade levels); Daily passes none and keeps the named preset
    if (ge.botAI && typeof ge.botAI.setSkill === 'function' && cfg.skill != null) ge.botAI.setSkill(cfg.skill);
    ge.resetSandbox();

    hide();
    hideResult();
    const home = document.getElementById('home-overlay');
    if (home) home.style.display = 'none';
    if (window.AudioManager) window.AudioManager.startArenaAmbience();
    const hud = window.hudController;
    if (hud) {
      hud.show();
      hud.setStage(cfg.photo);
      if (hud.setStageLabel) hud.setStageLabel(cfg.label);
      const pp = cfg.playerPen || PLAYER_PEN;
      hud.setPlayers(
        { name: profile.name && profile.name !== 'Enter Name' ? profile.name : 'GULLY FIGHTER', pen: PEN_NAMES[pp] || pp.toUpperCase(), roll: T('arcade.title', 'ARCADE'), avatar: profile.avatarCustom || (window.pfDefaultAvatar && window.pfDefaultAvatar()) },
        { name: cfg.name, pen: PEN_NAMES[cfg.pen] || cfg.pen.toUpperCase(), roll: cfg.roll, avatar: cfg.avatar || (window.pfRivalAvatar ? window.pfRivalAvatar(cfg.photo) : false) }
      );
      hud.updateScore(0, 0, 3);
      hud.setTurn('P1');
    }
  }

  // Leave Arcade match state so Story / Instant Battle / Friend Duel play exactly as before
  function exitMatchState() {
    const ge = window.gameEngine;
    if (ge && typeof ge.setDeskObstacles === 'function' && ge.deskObstacles && ge.deskObstacles.length) ge.setDeskObstacles([]);
    if (ge) { ge.warmupMatch = false; ge.freeDuel = false; ge.tableChoice = null; }
    if (ge && ge.arcadeLevel) {
      ge.arcadeLevel = null;
      ge.arcadeTrack = null;
      if (storyDifficulty) {
        ge.difficulty = storyDifficulty;
        if (ge.botAI && typeof ge.botAI.setDifficulty === 'function') ge.botAI.setDifficulty(storyDifficulty);
      }
      if (ge.botAI && typeof ge.botAI.setStageScale === 'function') ge.botAI.setStageScale(null);
    }
    if (window.hudController && window.hudController.setStageLabel) window.hudController.setStageLabel(null);
  }

  // Generic result card (Arcade + Daily). opts: {isWin, stars, best, hint, meta, title, score, next, retry, back, backLabel}
  function showResult(opts) {
    if (window.hudController) window.hudController.hide();
    buildResult();
    result.classList.toggle('is-win', !!opts.isWin);
    result.querySelector('#arc-res-icon').textContent = opts.isWin ? 'emoji_events' : 'sentiment_dissatisfied';
    result.querySelector('#arc-res-meta').textContent = opts.meta || '';
    result.querySelector('#arc-res-title').textContent = opts.title || '';
    const sc = opts.score || { player: 0, opponent: 0 };
    result.querySelector('#arc-res-score').textContent = sc.player + ' - ' + sc.opponent;
    const starsEl = result.querySelector('#arc-res-stars');
    starsEl.innerHTML = starRow(opts.stars || 0);
    starsEl.setAttribute('aria-label', (opts.stars || 0) + '/3 stars');
    result.querySelector('#arc-res-best').style.display = opts.best ? '' : 'none';
    result.querySelector('#arc-res-hint').style.display = opts.hint ? '' : 'none';
    // `hidden`, not style.display: .arc-btn has display:flex !important, which beat the inline style,
    // so NEXT LEVEL showed (and did nothing) on the Daily card and after an Arcade loss
    result.querySelector('#arc-res-next').hidden = !opts.next;
    const backLbl = result.querySelector('#arc-res-levels [data-i18n]');
    if (backLbl) { backLbl.setAttribute('data-i18n', opts.backLabelKey || 'arcade.levels'); }
    resultActions = { next: opts.next, retry: opts.retry, levels: opts.back };
    if (typeof window.translateDOM === 'function') window.translateDOM();
    result.style.display = 'flex';
  }

  function onMatchEnd(data) {
    if (data.track === 'daily') {
      if (window.dailyController) window.dailyController.onMatchEnd(data);
      return;
    }
    const n = data.level;
    const track = DIFFS.indexOf(data.track) !== -1 ? data.track : 'normal';
    const s = readSave();
    const t = s.tracks[track];
    const earned = data.isWin ? starsForScore(data.score) : 0;
    const prevBest = t.stars[n] || 0;
    if (data.isWin) {
      if (t.cleared.indexOf(n) === -1) t.cleared.push(n);
      t.stars[n] = Math.max(prevBest, earned);
      t.unlocked = Math.max(t.unlocked, Math.min(MAX, n + 1));
      writeSave(s);
    }
    if (window.pfCheckAchievements) window.pfCheckAchievements();
    const L = levelInfo(track, n);
    const champ = data.isWin && n >= MAX;
    showResult({
      isWin: data.isWin,
      stars: earned,
      best: data.isWin && earned > prevBest && prevBest > 0,
      hint: data.isWin && earned < 3,
      meta: diffLabel(track) + ' • VS ' + L.name,
      title: champ ? T('arcade.champ_title', 'ARCADE CHAMPION!')
        : (data.isWin && n === PART1) ? T('arcade.pro_open', 'PRO DESK UNLOCKED!')
        : (data.isWin
          ? (L.boss ? T('arcade.boss_win', 'BOSS DEFEATED!') : T('arcade.win_title', 'LEVEL ' + n + ' CLEAR!', { n: n }))
          : T('arcade.lose_title', 'LEVEL ' + n + ' LOST', { n: n })),
      score: data.score,
      next: (data.isWin && n < MAX) ? function () { launch(track, n + 1); } : null,
      retry: function () { launch(track, n); },
      back: function () { hideResult(); show(); },
      backLabelKey: 'arcade.levels'
    });
  }

  // Story launchers leave Arcade state first (wrap the existing global functions)
  ['showMainMenu', 'launchStageMatch', 'launchSingleDuelMatch', 'launchPassPlayMatch'].forEach(function (name) {
    const orig = window[name];
    if (typeof orig !== 'function') return;
    window[name] = function () {
      exitMatchState();
      hide();
      hideResult();
      return orig.apply(this, arguments);
    };
  });

  window.arcadeController = {
    show: show,
    hide: function () { hide(); hideResult(); exitMatchState(); },
    launch: launch,
    startMatch: startMatch,
    showResult: showResult,
    hideResult: hideResult,
    exitMatchState: exitMatchState,
    onMatchEnd: onMatchEnd,
    // Pause -> Quit: Arcade goes to Levels, Daily goes Home
    onQuit: function () {
      const ge = window.gameEngine;
      if (ge && ge.arcadeTrack === 'daily') {
        exitMatchState();
        if (window.showHome) window.showHome();
      } else {
        show();
      }
    },
    levelInfo: levelInfo,
    onLanguageChange: function () { if (root && root.style.display !== 'none') render(); }
  };
  window.showArcade = show;
})();
