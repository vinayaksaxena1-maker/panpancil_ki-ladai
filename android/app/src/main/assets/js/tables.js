// js/tables.js: the table (arena) a player picks for Free Duel and Pass & Play.
// The 5 arenas of js/arena/arena_game.js (A-E) open with Story progress, the way pens do:
//   A Class 7 from the start; B after winning stage 3; C after stage 6; D after stage 9; E after stage 10.
// Only the look changes: every table has the same size, collider and physics.
// Story keeps its stage arena and Arcade / Daily keep the rotation (arena_game.js switchArenaForMode).
// Saves: localStorage 'pfTableChoice' ('random' or 'A'..'E') and 'pfTablesSeen' (tables already announced).
(function () {
  'use strict';
  const TABLES = [
    { id: 'A', key: 'tables.a', name: 'CLASS 7', img: './assets/tables/table_A.jpg', winStage: 0 },
    { id: 'B', key: 'tables.b', name: 'LUNCH BREAK', img: './assets/tables/table_B.jpg', winStage: 3 },
    { id: 'C', key: 'tables.c', name: 'CLASS 8', img: './assets/tables/table_C.jpg', winStage: 6 },
    { id: 'D', key: 'tables.d', name: 'STAFF ROOM', img: './assets/tables/table_D.jpg', winStage: 9 },
    { id: 'E', key: 'tables.e', name: 'SCHOOL HALL', img: './assets/tables/table_E.jpg', winStage: 10 }
  ];
  const CHOICE_KEY = 'pfTableChoice';
  const SEEN_KEY = 'pfTablesSeen';
  let lastRandom = null;

  function tr(key, fb) {
    const v = typeof window.t === 'function' ? window.t(key) : null;
    return v && v !== key ? v : fb;
  }

  // The highest Story stage the player may play: winning stage N makes it N + 1
  function highestStage() {
    const ge = window.gameEngine;
    if (ge && ge.progression && ge.progression.highestStageUnlocked) return ge.progression.highestStageUnlocked;
    try {
      const p = (JSON.parse(localStorage.getItem('penfight_save_v2') || '{}') || {}).progression || {};
      return p.highestStageUnlocked || 1;
    } catch (e) { return 1; }
  }

  function isUnlocked(id) {
    const tb = TABLES.find(x => x.id === id);
    return !!tb && highestStage() > tb.winStage;
  }

  function unlockedIds() { return TABLES.filter(x => isUnlocked(x.id)).map(x => x.id); }

  function getChoice() {
    let c = null;
    try { c = localStorage.getItem(CHOICE_KEY); } catch (e) {}
    return c && (c === 'random' || TABLES.some(x => x.id === c)) ? c : 'random';
  }

  function setChoice(c) {
    if (c !== 'random' && !isUnlocked(c)) return false;
    try { localStorage.setItem(CHOICE_KEY, c); } catch (e) {}
    return true;
  }

  // The arena id for the next Free Duel / Pass & Play match. RANDOM (or a table that is no longer open)
  // picks among the open tables, never the same one twice in a row when there is a choice.
  function resolve() {
    const c = getChoice();
    if (c !== 'random' && isUnlocked(c)) return c;
    const open = unlockedIds();
    const pool = open.length > 1 ? open.filter(id => id !== lastRandom) : open;
    lastRandom = pool[Math.floor(Math.random() * pool.length)] || 'A';
    return lastRandom;
  }

  function readSeen() {
    try {
      const v = JSON.parse(localStorage.getItem(SEEN_KEY) || 'null');
      return Array.isArray(v) ? v : null;
    } catch (e) { return null; }
  }

  // Tables opened since the last call (for the result card). The first call ever only records what is
  // already open, so an old save does not get a burst of announcements.
  function claimNew() {
    const open = unlockedIds();
    const seen = readSeen();
    try { localStorage.setItem(SEEN_KEY, JSON.stringify(open)); } catch (e) {}
    if (!seen) return [];
    return TABLES.filter(x => open.includes(x.id) && !seen.includes(x.id));
  }

  function name(tb) { return tr(tb.key, tb.name); }

  function lockText(tb) {
    return tr('tables.lock', 'WIN STAGE {n}').replace('{n}', String(tb.winStage).padStart(2, '0'));
  }

  window.pfTables = { list: TABLES, isUnlocked, unlockedIds, getChoice, setChoice, resolve, claimNew, name, lockText };
})();
