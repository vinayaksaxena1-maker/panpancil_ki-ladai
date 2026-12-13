/**
 * js/extras.js — small game-feel features that live outside the locked files.
 *
 *   1. Preferences (own save key penfight_extras_v1, never the Story save):
 *        vibe   : true/false   phone vibration
 *        aim    : 'auto' | 'on' | 'off'   aim guide line (main.js draws it, pfAimGuideOn decides)
 *        slowmo : true/false   KO slow motion (main.js)
 *        lowfx  : true/false   fewer effects: half the sparks/confetti, no screen shake (arena_game.js)
 *      UI: a "GAMEPLAY" block added to Honors -> Settings.
 *   2. window.pfHaptic(kind, strength)  — navigator.vibrate patterns (Android WebView needs the VIBRATE permission).
 *   3. Achievements for Arcade + Daily (Story badges stay in progression.js, which is locked).
 *   4. Rewards: total Arcade + Daily stars unlock a title and an avatar frame (cosmetic only).
 *      Shown on the Home profile button and on the player avatar in the match HUD.
 */
(function () {
  'use strict';

  const KEY = 'penfight_extras_v1';
  const T = function (k, fb, vars) {
    if (typeof window.t !== 'function') return fb;
    const v = window.t(k, vars || {});
    return (v && v !== k) ? v : fb;
  };

  function read() {
    let s = {};
    try { s = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { s = {}; }
    s.prefs = Object.assign({ vibe: true, aim: 'auto', slowmo: true, lowfx: false }, s.prefs || {});
    s.ach = s.ach || {};
    s.reward = Object.assign({ frame: 'auto', title: 'auto', skin: 'none' }, s.reward || {});
    // Reward plan feature 8: skins / frames won as a surprise gift or from the daily tiffin (no money, ever)
    s.reward.bonusSkins = Array.isArray(s.reward.bonusSkins) ? s.reward.bonusSkins : [];
    s.reward.bonusFrames = Array.isArray(s.reward.bonusFrames) ? s.reward.bonusFrames : [];
    return s;
  }
  function write(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }

  // ---------- 1. Preferences ----------
  window.pfPref = function (name) { return read().prefs[name]; };
  function setPref(name, val) {
    const s = read();
    s.prefs[name] = val;
    write(s);
    syncSettingsUI();
  }

  // ---------- 1b. Revenge (reward plan feature 6) ----------
  // The last Story stage the player lost; its FIGHT buttons read "REVENGE!" until that stage is won.
  window.pfRevengeStage = function () { const r = read().revenge; return (r && r.stage) ? Number(r.stage) : 0; };
  window.pfSetRevenge = function (stage) {
    const n = parseInt(stage, 10);
    if (!(n >= 1 && n <= 11)) return;
    const s = read(); s.revenge = { stage: n }; write(s);
  };
  window.pfClearRevenge = function () { const s = read(); delete s.revenge; write(s); };

  // ---------- 2. Haptics ----------
  const PATTERNS = { ko: [45, 35, 70], win: [30, 50, 30, 50, 90], lose: [140], tap: 12 };
  window.pfHaptic = function (kind, strength) {
    if (!navigator.vibrate || read().prefs.vibe === false) return;
    try {
      if (kind === 'clack') navigator.vibrate(Math.round(10 + 22 * Math.min(1.5, strength || 0.5) / 1.5));
      else if (PATTERNS[kind]) navigator.vibrate(PATTERNS[kind]);
    } catch (e) {}
  };

  // ---------- Aim guide policy ----------
  // AUTO = new-player places only: Arcade EASY track, levels 1-3 of any Arcade track, Story stage 1
  window.pfAimGuideOn = function () {
    const mode = read().prefs.aim;
    if (mode === 'on') return true;
    if (mode === 'off') return false;
    const ge = window.gameEngine;
    if (!ge || !ge.rules || ge.rules.mode !== 'bot') return false;
    if (ge.arcadeTrack === 'daily') return false;
    if (ge.arcadeLevel) return ge.arcadeTrack === 'easy' || ge.arcadeLevel <= 3;
    return (ge.currentStageId || 1) === 1 && (ge.difficulty === 'easy' || ge.difficulty === 'normal');
  };

  // ---------- 3. Achievements ----------
  // check(ctx): ctx = { arcade: readArcade(), daily: readDaily() }
  function arcadeSave() {
    try { return JSON.parse(localStorage.getItem('penfight_arcade_v1') || '{}') || {}; } catch (e) { return {}; }
  }
  function dailySave() {
    try { return JSON.parse(localStorage.getItem('penfight_daily_v1') || '{}') || {}; } catch (e) { return {}; }
  }
  function trackStars(a, d) {
    const st = (((a.tracks || {})[d] || {}).stars) || {};
    return Object.keys(st).reduce(function (x, k) { return x + (st[k] || 0); }, 0);
  }
  function trackCleared(a, d) { return ((((a.tracks || {})[d] || {}).cleared) || []).length; }
  function totalStars() {
    const a = arcadeSave(), dl = dailySave();
    return trackStars(a, 'easy') + trackStars(a, 'normal') + trackStars(a, 'hard') + (dl.wins || 0) * 3;
  }
  function anyThree(a) {
    return ['easy', 'normal', 'hard'].some(function (d) {
      const st = (((a.tracks || {})[d] || {}).stars) || {};
      return Object.keys(st).some(function (k) { return st[k] >= 3; });
    });
  }
  function bossBeaten(a) {
    return ['easy', 'normal', 'hard'].some(function (d) {
      const c = (((a.tracks || {})[d] || {}).cleared) || [];
      return c.some(function (n) { return n % 5 === 0; });
    });
  }
  const ACHIEVEMENTS = [
    { id: 'arc_first',  icon: 'flag',            name: 'FIRST STEP',     desc: 'Clear your first Arcade level',          check: function (a) { return trackCleared(a, 'easy') + trackCleared(a, 'normal') + trackCleared(a, 'hard') >= 1; } },
    { id: 'arc_3star',  icon: 'star',            name: 'CLEAN SWEEP',    desc: 'Win a level 3-0 (3 stars)',               check: function (a) { return anyThree(a); } },
    { id: 'arc_boss',   icon: 'crown',           name: 'BOSS BREAKER',   desc: 'Beat an Arcade BOSS',                      check: function (a) { return bossBeaten(a); } },
    { id: 'arc_easy',   icon: 'school',          name: 'EASY STREET',    desc: 'Clear all 20 EASY levels',                 check: function (a) { return trackCleared(a, 'easy') >= 20; } },
    { id: 'arc_normal', icon: 'sports_martial_arts', name: 'DESK FIGHTER', desc: 'Clear all 20 NORMAL levels',           check: function (a) { return trackCleared(a, 'normal') >= 20; } },
    { id: 'arc_hard',   icon: 'local_fire_department', name: 'TOOFAN TAMER', desc: 'Clear all 20 HARD levels',           check: function (a) { return trackCleared(a, 'hard') >= 20; } },
    { id: 'arc_60',     icon: 'auto_awesome',    name: 'STAR COLLECTOR', desc: 'Get all 60 stars in one difficulty',      check: function (a) { return ['easy', 'normal', 'hard'].some(function (d) { return trackStars(a, d) >= 60; }); } },
    { id: 'daily_1',    icon: 'today',           name: 'DAILY DUTY',     desc: 'Win a Daily Challenge',                    check: function (a, d) { return (d.wins || 0) >= 1; } },
    { id: 'daily_3',    icon: 'whatshot',        name: 'ON FIRE',        desc: 'Daily streak of 3 days',                   check: function (a, d) { return (d.best || 0) >= 3; } },
    { id: 'daily_7',    icon: 'emoji_events',    name: 'WEEK WARRIOR',   desc: 'Daily streak of 7 days',                   check: function (a, d) { return (d.best || 0) >= 7; } }
  ];

  // ---------- 4. Rewards (cosmetic) ----------
  const FRAMES = [
    { id: 'none',   at: 0,   color: '' },
    { id: 'bronze', at: 10,  color: '#cd7f32' },
    { id: 'silver', at: 40,  color: '#c9d1d9' },
    { id: 'gold',   at: 90,  color: '#ffcf33' },
    { id: 'neon',   at: 150, color: '#1efbda' }
  ];
  const TITLES = [
    { id: 'none',     at: 0,   name: '' },
    { id: 'rookie',   at: 15,  name: 'DESK ROOKIE' },
    { id: 'flicker',  at: 30,  name: 'FLICK MASTER' },
    { id: 'king',     at: 60,  name: 'DESK KING' },
    { id: 'legend',   at: 120, name: 'ARCADE LEGEND' },
    { id: 'toofan',   at: 180, name: 'TOOFAN' }
  ];
  // Pen skins (colours only, js/pens.js PEN_SKINS). Not auto-equipped: the player picks one.
  const SKINS = [
    { id: 'none',  at: 0,   color: '' },
    { id: 'fire',  at: 20,  color: '#e85d04' },
    { id: 'ocean', at: 50,  color: '#0a9396' },
    { id: 'gold',  at: 100, color: '#ffd700' },
    { id: 'neon',  at: 160, color: '#1efbda' }
  ];
  // open = enough stars, or won as a gift (feature 8)
  function skinOpen(x, stars, s) { return stars >= x.at || (s || read()).reward.bonusSkins.indexOf(x.id) >= 0; }
  function frameOpen(x, stars, s) { return stars >= x.at || (s || read()).reward.bonusFrames.indexOf(x.id) >= 0; }
  window.pfPenSkin = function () {
    const s = read();
    const sk = SKINS.find(function (x) { return x.id === s.reward.skin; });
    return (sk && sk.id !== 'none' && skinOpen(sk, totalStars(), s)) ? sk.id : null;
  };

  // ---------- 4b. Surprise gift + daily tiffin (reward plan feature 8) ----------
  // Counted, not random: every 4th Story win gives the next locked skin (then frame). The daily tiffin
  // (first Daily win of the day) gives the next locked frame (then skin). Returns { kind, id, color } or null.
  const SURPRISE_EVERY = 4;
  function nextLocked(list, kind, s, stars) {
    const open = kind === 'skin' ? skinOpen : frameOpen;
    const x = list.find(function (r) { return r.id !== 'none' && !open(r, stars, s); });
    return x ? { kind: kind, id: x.id, color: x.color } : null;
  }
  function giveGift(order) {
    const s = read(), stars = totalStars();
    let g = null;
    for (let i = 0; i < order.length && !g; i++) g = nextLocked(order[i] === 'skin' ? SKINS : FRAMES, order[i], s, stars);
    if (!g) return null;
    (g.kind === 'skin' ? s.reward.bonusSkins : s.reward.bonusFrames).push(g.id);
    write(s);
    return g;
  }
  window.pfRollSurprise = function () {
    const s = read();
    s.surpriseWins = (s.surpriseWins || 0) + 1;
    write(s);
    if (s.surpriseWins % SURPRISE_EVERY !== 0) return null;
    return giveGift(['skin', 'frame']);
  };
  window.pfDailyTiffin = function () { return giveGift(['frame', 'skin']); };
  // equip a gift: a skin goes on the player's pen, a frame around the avatar
  window.pfEquipGift = function (g) {
    if (!g) return;
    const s = read();
    s.reward[g.kind] = g.id;
    write(s);
    applyRewards();
    if (g.kind === 'skin' && window.gameEngine && typeof window.gameEngine.applyPlayerSkin === 'function') window.gameEngine.applyPlayerSkin();
  };
  function bestUnlocked(list, stars) {
    let best = list[0];
    list.forEach(function (x) { if (stars >= x.at) best = x; });
    return best;
  }
  function currentFrame() {
    const s = read(), stars = totalStars();
    const pick = FRAMES.find(function (f) { return f.id === s.reward.frame; });
    if (pick && pick.id !== 'auto' && frameOpen(pick, stars, s)) return pick;
    return bestUnlocked(FRAMES, stars);
  }
  function currentTitle() {
    const s = read(), stars = totalStars();
    const pick = TITLES.find(function (f) { return f.id === s.reward.title; });
    if (pick && stars >= pick.at) return pick;
    return bestUnlocked(TITLES, stars);
  }
  function applyRewards() {
    const f = currentFrame(), tt = currentTitle();
    ['home-profile-img', 'hud-p1-avatar'].forEach(function (id) {
      const img = document.getElementById(id);
      const box = img && (id === 'home-profile-img' ? img.parentElement : img);
      if (!box) return;
      box.style.boxShadow = f.color ? ('0 0 0 3px ' + f.color) : '';
      if (id === 'hud-p1-avatar') box.style.borderRadius = f.color ? '9999px' : '';
    });
    const tEl = document.getElementById('home-profile-title');
    if (tEl) { tEl.textContent = tt.name; tEl.style.display = tt.name ? '' : 'none'; }
  }
  window.pfApplyRewards = applyRewards;

  // ---------- Toast ----------
  let toastEl = null, toastTimer = null;
  function toast(icon, title, sub) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'pf-ach-toast';
      toastEl.setAttribute('role', 'status');
      toastEl.setAttribute('aria-live', 'polite');
      document.body.appendChild(toastEl);
    }
    toastEl.innerHTML = '<span class="pf-icon" aria-hidden="true">' + icon + '</span><span><b></b><em></em></span>';
    toastEl.querySelector('b').textContent = title;
    toastEl.querySelector('em').textContent = sub;
    toastEl.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('is-on'); }, 3200);
  }

  // Called by arcade.js / daily.js after a save changes
  window.pfCheckAchievements = function () {
    const s = read(), a = arcadeSave(), d = dailySave();
    const before = totalStars();
    let newOnes = [];
    ACHIEVEMENTS.forEach(function (x) {
      if (!s.ach[x.id] && x.check(a, d)) { s.ach[x.id] = Date.now(); newOnes.push(x); }
    });
    // reward unlocks are derived from stars; remember which were announced
    s.seenStars = s.seenStars || 0;
    const newRewards = FRAMES.concat(TITLES, SKINS).filter(function (r) { return r.at > s.seenStars && r.at <= before && r.at > 0; });
    s.seenStars = Math.max(s.seenStars, before);
    write(s);
    let delay = 900;
    newOnes.forEach(function (x) {
      setTimeout(function () { toast(x.icon, T('extras.ach_unlocked', 'ACHIEVEMENT!') + ' ' + x.name, x.desc); }, delay);
      delay += 3400;
    });
    if (newRewards.length) {
      setTimeout(function () { toast('redeem', T('extras.reward_unlocked', 'NEW REWARD!'), T('extras.reward_sub', 'Open Arcade → Rewards to equip it')); }, delay);
    }
    applyRewards();
    if (window.pfHaptic && (newOnes.length || newRewards.length)) window.pfHaptic('tap');
  };

  // ---------- Achievements & rewards sheet (opened from the Arcade screen) ----------
  let sheet = null;
  function buildSheet() {
    if (sheet) return;
    sheet = document.createElement('div');
    sheet.id = 'extras-sheet';
    sheet.className = 'hq-screen ex-sheet';
    sheet.style.display = 'none';
    sheet.setAttribute('role', 'dialog');
    sheet.setAttribute('aria-modal', 'true');
    sheet.innerHTML =
      '<div class="ex-card">' +
        '<div class="ex-head"><h2 class="hq-display" data-i18n="extras.title">REWARDS &amp; ACHIEVEMENTS</h2>' +
        '<button type="button" class="ex-close hq-press" id="ex-close" aria-label="Close"><span class="pf-icon" aria-hidden="true">close</span></button></div>' +
        '<div class="ex-stars hq-label" id="ex-stars"></div>' +
        '<div class="ex-scroll">' +
          '<h3 class="hq-label ex-sub" data-i18n="extras.titles">TITLE</h3><div class="ex-chips" id="ex-titles"></div>' +
          '<h3 class="hq-label ex-sub" data-i18n="extras.frames">AVATAR FRAME</h3><div class="ex-chips" id="ex-frames"></div>' +
          '<h3 class="hq-label ex-sub" data-i18n="extras.skins">PEN SKIN</h3><div class="ex-chips" id="ex-skins"></div>' +
          '<h3 class="hq-label ex-sub" data-i18n="extras.achievements">ACHIEVEMENTS</h3><div class="ex-list" id="ex-ach"></div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(sheet);
    sheet.addEventListener('click', function (e) {
      if (e.target === sheet || e.target.closest('#ex-close')) { hideSheet(); return; }
      const chip = e.target.closest('[data-reward]');
      if (!chip || chip.disabled) return;
      const s = read();
      s.reward[chip.getAttribute('data-kind')] = chip.getAttribute('data-reward');
      write(s);
      renderSheet();
      applyRewards();
      if (window.gameEngine && typeof window.gameEngine.applyPlayerSkin === 'function') window.gameEngine.applyPlayerSkin();
    });
  }
  // "More coming soon" chip at the end of the frame / skin rows (not a button: nothing to pick)
  function soonChip() {
    return '<span class="ex-chip ex-chip--soon"><span class="pf-icon" aria-hidden="true">hourglass_top</span>' + T('extras.more_soon', 'MORE COMING SOON') + '</span>';
  }
  function renderSheet() {
    const stars = totalStars(), s = read();
    sheet.querySelector('#ex-stars').textContent = '★ ' + stars + ' ' + T('extras.total_stars', 'TOTAL STARS (Arcade + Daily)');
    const f = currentFrame(), tt = currentTitle();
    sheet.querySelector('#ex-titles').innerHTML = TITLES.map(function (x) {
      const locked = stars < x.at;
      return '<button type="button" class="ex-chip hq-press' + (x.id === tt.id ? ' is-on' : '') + '" data-kind="title" data-reward="' + x.id + '"' + (locked ? ' disabled' : '') + '>' +
        (x.name || T('extras.none', 'NONE')) + (locked ? ' <small>★' + x.at + '</small>' : '') + '</button>';
    }).join('');
    sheet.querySelector('#ex-frames').innerHTML = FRAMES.map(function (x) {
      const locked = !frameOpen(x, stars, s);
      return '<button type="button" class="ex-chip ex-chip--frame hq-press' + (x.id === f.id ? ' is-on' : '') + '" data-kind="frame" data-reward="' + x.id + '"' + (locked ? ' disabled' : '') + '>' +
        '<i style="' + (x.color ? 'background:' + x.color : '') + '"></i>' + x.id.toUpperCase() + (locked ? ' <small>★' + x.at + '</small>' : '') + '</button>';
    }).join('') + soonChip();
    const skinOn = window.pfPenSkin() || 'none';
    sheet.querySelector('#ex-skins').innerHTML = SKINS.map(function (x) {
      const locked = !skinOpen(x, stars, s);
      return '<button type="button" class="ex-chip ex-chip--frame hq-press' + (x.id === skinOn ? ' is-on' : '') + '" data-kind="skin" data-reward="' + x.id + '"' + (locked ? ' disabled' : '') + '>' +
        '<i style="' + (x.color ? 'background:' + x.color : '') + '"></i>' + T('extras.skin_' + x.id, x.id.toUpperCase()) + (locked ? ' <small>★' + x.at + '</small>' : '') + '</button>';
    }).join('') + soonChip();
    sheet.querySelector('#ex-ach').innerHTML = ACHIEVEMENTS.map(function (x) {
      const on = !!s.ach[x.id];
      return '<div class="ex-ach' + (on ? ' is-on' : '') + '"><span class="pf-icon" aria-hidden="true">' + (on ? x.icon : 'lock') + '</span>' +
        '<span><b>' + x.name + '</b><em>' + x.desc + '</em></span></div>';
    }).join('');
    if (typeof window.translateDOM === 'function') window.translateDOM();
  }
  function showSheet() { buildSheet(); renderSheet(); sheet.style.display = 'flex'; }
  function hideSheet() { if (sheet) sheet.style.display = 'none'; }
  window.pfShowRewards = showSheet;
  window.pfHideRewards = hideSheet;
  window.pfRewardsOpen = function () { return !!(sheet && sheet.style.display !== 'none'); };

  // ---------- Settings UI (Honors -> Settings) ----------
  function buildSettingsUI() {
    const view = document.getElementById('cabinet-view-settings');
    if (!view || document.getElementById('ex-settings')) return;
    const sec = document.createElement('section');
    sec.className = 'hb-set';
    sec.id = 'ex-settings';
    sec.innerHTML =
      '<div class="hb-set__head"><span class="pf-icon" aria-hidden="true">tune</span><span class="hq-display" data-i18n="extras.gameplay">GAMEPLAY</span></div>' +
      '<div class="ex-row"><span class="hq-label"><span class="pf-icon" aria-hidden="true">vibration</span><span data-i18n="extras.vibe">VIBRATION</span></span>' +
        '<button type="button" id="ex-vibe" class="hb-toggle" aria-pressed="true" aria-label="Vibration on/off"><span></span></button></div>' +
      '<div class="ex-row"><span class="hq-label"><span class="pf-icon" aria-hidden="true">slow_motion_video</span><span data-i18n="extras.slowmo">KO SLOW-MO</span></span>' +
        '<button type="button" id="ex-slowmo" class="hb-toggle" aria-pressed="true" aria-label="Slow motion on/off"><span></span></button></div>' +
      '<div class="ex-row"><span class="hq-label"><span class="pf-icon" aria-hidden="true">blur_off</span><span data-i18n="extras.lowfx">LESS EFFECTS</span></span>' +
        '<button type="button" id="ex-lowfx" class="hb-toggle" aria-pressed="false" aria-label="Less effects on/off"><span></span></button></div>' +
      '<p class="ex-note" data-i18n="extras.lowfx_note">Fewer sparks, no screen shake</p>' +
      // Reward plan feature 3: change team (colour only; window.selectHouse saves profile.house)
      '<span class="hb-set__label hq-label" data-i18n="extras.team">YOUR TEAM</span>' +
      '<div class="hb-seg ex-team" id="ex-team">' +
        '<button type="button" class="hb-seg__btn hq-label" data-house="Nehru Red" data-team="blaze"><i style="background:#ef4444"></i><span data-i18n="attendance.team_blaze">BLAZE</span></button>' +
        '<button type="button" class="hb-seg__btn hq-label" data-house="Gandhi Green" data-team="venom"><i style="background:#22c55e"></i><span data-i18n="attendance.team_venom">VENOM</span></button>' +
        '<button type="button" class="hb-seg__btn hq-label" data-house="Tagore Blue" data-team="storm"><i style="background:#3b82f6"></i><span data-i18n="attendance.team_storm">STORM</span></button>' +
        '<button type="button" class="hb-seg__btn hq-label" data-house="Shastri Yellow" data-team="thunder"><i style="background:#eab308"></i><span data-i18n="attendance.team_thunder">THUNDER</span></button>' +
      '</div>' +
      '<p class="ex-note" data-i18n="extras.team_note">Only your colour changes. The game stays the same.</p>' +
      '<span class="hb-set__label hq-label" data-i18n="extras.aim">AIM GUIDE LINE</span>' +
      '<div class="hb-seg" id="ex-aim">' +
        '<button type="button" class="hb-seg__btn hq-label" data-aim="auto" data-i18n="extras.aim_auto">AUTO</button>' +
        '<button type="button" class="hb-seg__btn hq-label" data-aim="on" data-i18n="extras.on">ON</button>' +
        '<button type="button" class="hb-seg__btn hq-label" data-aim="off" data-i18n="extras.off">OFF</button>' +
      '</div>' +
      '<p class="ex-note" data-i18n="extras.aim_note">AUTO: shown in Arcade EASY, Arcade levels 1-3 and Tournament stage 1.</p>';
    const rules = view.querySelector('.hb-rules');
    const before = rules ? rules.closest('section') : null;
    if (before) view.insertBefore(sec, before); else view.appendChild(sec);
    sec.querySelector('#ex-vibe').addEventListener('click', function () {
      const on = read().prefs.vibe === false;
      setPref('vibe', on);
      if (on && window.pfHaptic) window.pfHaptic('ko');
    });
    sec.querySelector('#ex-slowmo').addEventListener('click', function () { setPref('slowmo', read().prefs.slowmo === false); });
    sec.querySelector('#ex-lowfx').addEventListener('click', function () { setPref('lowfx', read().prefs.lowfx !== true); });
    sec.querySelector('#ex-team').addEventListener('click', function (e) {
      const b = e.target.closest('[data-house]');
      if (!b || typeof window.selectHouse !== 'function') return;
      window.selectHouse(b.getAttribute('data-house'));
      if (window.pfHaptic) window.pfHaptic('tap');
      syncSettingsUI();
    });
    sec.querySelector('#ex-aim').addEventListener('click', function (e) {
      const b = e.target.closest('[data-aim]');
      if (b) setPref('aim', b.getAttribute('data-aim'));
    });
    syncSettingsUI();
  }
  function syncSettingsUI() {
    const p = read().prefs;
    const v = document.getElementById('ex-vibe'), sm = document.getElementById('ex-slowmo');
    if (v) v.setAttribute('aria-pressed', String(p.vibe !== false));
    if (sm) sm.setAttribute('aria-pressed', String(p.slowmo !== false));
    const lf = document.getElementById('ex-lowfx');
    if (lf) lf.setAttribute('aria-pressed', String(p.lowfx === true));
    const team = (typeof window.pfTeam === 'function') ? window.pfTeam().id : '';
    document.querySelectorAll('#ex-team [data-team]').forEach(function (b) {
      const on = b.getAttribute('data-team') === team;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', String(on));
    });
    document.querySelectorAll('#ex-aim [data-aim]').forEach(function (b) {
      b.classList.toggle('is-on', b.getAttribute('data-aim') === p.aim);
    });
  }

  function init() {
    buildSettingsUI();
    applyRewards();
    if (window.hudController && typeof window.hudController.on === 'function') {
      window.hudController.on('show', function () { setTimeout(applyRewards, 50); });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();

  window.extrasController = { achievements: ACHIEVEMENTS, frames: FRAMES, titles: TITLES, skins: SKINS, totalStars: totalStars, toast: toast };
})();
