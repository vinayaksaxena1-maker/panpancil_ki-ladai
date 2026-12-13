/**
 * js/daily.js — DAILY CHALLENGE (offline): one match a day, picked from today's date.
 *
 * - Same date -> same challenge on every phone (seeded from the date string, no internet).
 * - Today's challenge fixes YOUR pen, the rival pen, the bot level and its aim sharpness.
 * - Win once per day: streak +1 if you also won yesterday, else the streak restarts at 1.
 *   Each daily win counts as 3 stars for the Arcade rewards (js/extras.js).
 * - Plays through arcadeController.startMatch (track 'daily'), so no XP / Story progress is touched.
 * - Own save key: penfight_daily_v1 = { lastWin, streak, best, wins, plays }.
 * - Home gets a DAILY CHALLENGE card under STORY / ARCADE.
 */
(function () {
  'use strict';

  const KEY = 'penfight_daily_v1';
  const PENS = ['nataraj621', 'reynolds045', 'butterflow', 'pilotV5', 'trimax', 'apsaraPlatinum'];
  const PEN_NAMES = {
    nataraj621: 'NATARAJ 621', reynolds045: 'REYNOLDS 045', butterflow: 'BUTTERFLOW',
    pilotV5: 'PILOT V5', trimax: 'TRIMAX GOLD', apsaraPlatinum: 'APSARA PLATINUM'
  };
  const RIVALS = ['DAILY DON', 'MASTERJI', 'PRINCIPAL', 'HEAD BOY', 'MONITOR', 'CANTEEN KING', 'BELL BOY'];
  const T = function (k, fb, vars) {
    if (typeof window.t !== 'function') return fb;
    const v = window.t(k, vars || {});
    return (v && v !== k) ? v : fb;
  };

  function dateKey(d) {
    d = d || new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function yesterdayKey() { const d = new Date(); d.setDate(d.getDate() - 1); return dateKey(d); }

  // Small seeded random (mulberry32) from the date string
  function rngFor(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    let a = h >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function todayChallenge() {
    const key = dateKey();
    const r = rngFor('penfight-daily-' + key);
    const roll = r();
    const preset = roll < 0.2 ? 'easy' : (roll < 0.65 ? 'normal' : 'hard');
    const playerPen = PENS[Math.floor(r() * PENS.length)];
    const pen = PENS[Math.floor(r() * PENS.length)];
    return {
      key: key,
      preset: preset,
      scale: 3 + Math.floor(r() * 9),       // 3..11
      playerPen: playerPen,
      pen: pen,
      name: RIVALS[Math.floor(r() * RIVALS.length)],
      photo: 1 + Math.floor(r() * 11)
    };
  }

  function read() {
    let s = {};
    try { s = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { s = {}; }
    return { lastWin: s.lastWin || '', streak: s.streak || 0, best: s.best || 0, wins: s.wins || 0, plays: s.plays || {} };
  }
  function write(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  // Streak still alive = last win was today or yesterday
  function liveStreak(s) { return (s.lastWin === dateKey() || s.lastWin === yesterdayKey()) ? s.streak : 0; }
  function wonToday(s) { return s.lastWin === dateKey(); }

  function diffLabel(d) { return T('arcade.' + d, d.toUpperCase()); }

  // ---------- Home card ----------
  function buildCard() {
    const modes = document.querySelector('#home-overlay .home-modes');
    if (!modes || document.getElementById('home-daily-btn')) return;
    const b = document.createElement('button');
    b.type = 'button';
    b.id = 'home-daily-btn';
    b.className = 'home-daily hq-press';
    b.innerHTML =
      '<span class="pf-icon home-daily__icon" aria-hidden="true">today</span>' +
      '<span class="home-daily__txt"><span class="home-daily__title hq-display" data-i18n="daily.title">DAILY CHALLENGE</span>' +
      '<span class="home-daily__sub" id="home-daily-sub"></span></span>' +
      '<span class="home-daily__streak hq-display" id="home-daily-streak"></span>';
    b.addEventListener('click', play);
    modes.appendChild(b);
    syncCard();
  }
  function syncCard() {
    const sub = document.getElementById('home-daily-sub');
    const st = document.getElementById('home-daily-streak');
    const btn = document.getElementById('home-daily-btn');
    if (!sub || !st || !btn) return;
    const c = todayChallenge(), s = read();
    const done = wonToday(s);
    btn.classList.toggle('is-done', done);
    sub.textContent = done
      ? T('daily.done', 'Done for today! Come back tomorrow.')
      : (PEN_NAMES[c.playerPen] + ' vs ' + PEN_NAMES[c.pen] + ' • ' + diffLabel(c.preset));
    st.textContent = '🔥' + liveStreak(s);
    btn.setAttribute('aria-label', 'Daily challenge, streak ' + liveStreak(s) + (done ? ', done today' : ''));
  }

  // ---------- Play ----------
  function play() {
    const c = todayChallenge();
    if (!window.arcadeController) return;
    const s = read();
    s.plays[c.key] = (s.plays[c.key] || 0) + 1;
    // keep only the last 14 days of play counts
    Object.keys(s.plays).sort().slice(0, -14).forEach(function (k) { delete s.plays[k]; });
    write(s);
    window.arcadeController.startMatch({
      track: 'daily',
      level: 'daily',
      preset: c.preset,
      scale: c.scale,
      pen: c.pen,
      playerPen: c.playerPen,
      name: c.name,
      photo: c.photo,
      roll: diffLabel(c.preset),
      label: function () { return T('daily.hud', 'DAILY • ' + c.key, { d: c.key }); }
    });
  }

  function onMatchEnd(data) {
    const s = read();
    const today = dateKey();
    const firstWinToday = data.isWin && s.lastWin !== today;
    if (firstWinToday) {
      s.streak = (s.lastWin === yesterdayKey()) ? s.streak + 1 : 1;
      s.best = Math.max(s.best, s.streak);
      s.wins += 1;
      s.lastWin = today;
      write(s);
    }
    if (window.pfCheckAchievements) window.pfCheckAchievements();
    syncCard();
    // Reward plan feature 8: the first Daily win of the day opens a tiffin box with a frame or skin
    const gift = firstWinToday && typeof window.pfDailyTiffin === 'function' ? window.pfDailyTiffin() : null;
    if (gift && window.pfGiftReveal) {
      if (window.hudController) window.hudController.hide();
      window.pfGiftReveal(gift, 'tiffin').then(function () { showDailyResult(data, s, firstWinToday); });
      return;
    }
    showDailyResult(data, s, firstWinToday);
  }

  function showDailyResult(data, s, firstWinToday) {
    const c = todayChallenge();
    window.arcadeController.showResult({
      isWin: data.isWin,
      stars: data.isWin ? 3 : 0,
      best: false,
      hint: false,
      meta: T('daily.title', 'DAILY CHALLENGE') + ' • VS ' + c.name,
      title: data.isWin
        ? (firstWinToday ? T('daily.win_streak', 'STREAK 🔥' + s.streak, { n: s.streak }) : T('daily.win', 'DAILY CHALLENGE WON!'))
        : T('daily.lose', 'TRY AGAIN TODAY!'),
      score: data.score,
      next: null,
      retry: play,
      back: function () {
        window.arcadeController.hideResult();
        window.arcadeController.exitMatchState();
        if (window.showHome) window.showHome();
      },
      backLabelKey: 'daily.home'
    });
  }

  function init() {
    buildCard();
    // Refresh the card whenever Home is shown (date may have changed)
    const origShowHome = window.showHome;
    if (typeof origShowHome === 'function') {
      window.showHome = function () { const r = origShowHome.apply(this, arguments); syncCard(); if (window.pfApplyRewards) window.pfApplyRewards(); return r; };
      window.showModeSelect = window.showHome;
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();

  window.dailyController = { today: todayChallenge, onMatchEnd: onMatchEnd, play: play, sync: syncCard, onLanguageChange: syncCard };
})();
