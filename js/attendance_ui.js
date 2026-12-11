/**
 * js/attendance_ui.js — wiring for Screen 1 (Fighter Sign-Up, inside #splash-screen-overlay).
 *
 * The profile logic (save, avatar, house, medium, enter -> main menu) still lives in the
 * existing UI orchestrator in index.html. This file only adds what the new layout needs:
 *   - keep the 4 inline house chips' active state in sync with window.selectHouse
 *   - edit mode (opened from the hub via window.editAdmissionId): "Save & return" label + close button
 */
(function () {
  'use strict';

  const STORAGE_KEY = 'penfight_save_v2';
  const overlay = document.getElementById('splash-screen-overlay');
  const enterBtn = document.getElementById('enter-classroom-btn');
  const enterLabel = document.getElementById('enter-classroom-label');
  const closeBtn = document.getElementById('att-close-btn');
  const houseGrid = document.getElementById('att-house-grid');
  if (!overlay || !enterBtn) return;

  function readProfile() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return (raw && raw.profile) || {};
    } catch (e) {
      return {};
    }
  }

  function syncHouseChips(houseName) {
    if (!houseGrid) return;
    const target = String(houseName || 'Nehru Red').toLowerCase();
    houseGrid.querySelectorAll('.att-house-chip').forEach(function (chip) {
      const on = (chip.getAttribute('data-house') || '').toLowerCase() === target;
      chip.classList.toggle('is-active', on);
      chip.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  function setEnterLabel(key, fallback) {
    if (!enterLabel) return;
    enterLabel.setAttribute('data-i18n', key);
    const translated = (typeof window.t === 'function') ? window.t(key) : null;
    enterLabel.textContent = (translated && translated !== key) ? translated : fallback;
  }

  function setEditing(on) {
    overlay.classList.toggle('is-editing', !!on);
    enterBtn.style.transform = '';
    if (on) setEnterLabel('attendance.cta_save', 'SAVE & BACK TO HQ');
    else setEnterLabel('attendance.cta_enter', 'JOIN THE FIGHT');
  }
  window.pfSetSignupEditing = setEditing;
  window.pfSetSignupLabel = setEnterLabel;

  // 1. House chips follow every house change (chip tap, editAdmissionId, etc.)
  const originalSelectHouse = window.selectHouse;
  if (typeof originalSelectHouse === 'function') {
    window.selectHouse = function (houseName) {
      originalSelectHouse(houseName);
      syncHouseChips(houseName);
    };
  }
  syncHouseChips(readProfile().house);

  // 1b. Rank strip + crew name + team badge: refresh once i18n / pfRankTitle are loaded, and on language change
  function refreshSignup() {
    let xp = 0;
    try { xp = ((JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}').progression) || {}).xp || 0; } catch (e) {}
    const mins = [0, 100, 250, 450, 700, 1050, 1500, 2050, 2700, 3450, 4300];
    let lvl = 1;
    mins.forEach(function (m, i) { if (xp >= m) lvl = i + 1; });
    const num = document.getElementById('att-level-num');
    const txt = document.getElementById('student-rank-text');
    const lv = (typeof window.t === 'function' && window.t('rs.lvl') !== 'rs.lvl') ? window.t('rs.lvl') : 'LVL';
    if (num) num.textContent = String(lvl);
    if (txt) txt.textContent = lv + ' ' + lvl + ' • ' + (typeof window.pfRankTitle === 'function' ? window.pfRankTitle(lvl) : 'ROOKIE');
    if (typeof window.applySchoolName === 'function') window.applySchoolName(readProfile().schoolName);
    const badge = document.getElementById('menu-house-badge');
    if (badge && typeof window.pfTeamLabel === 'function') badge.textContent = window.pfTeamLabel(readProfile().house);
    if (typeof window.syncMenuProfile === 'function') window.syncMenuProfile();
    const ladder = document.getElementById('level-ladder-modal');
    if (ladder && ladder.style.display !== 'none' && typeof window.syncLevelLadder === 'function') window.syncLevelLadder();
  }
  window.refreshSignup = refreshSignup;
  refreshSignup();

  // 2. Edit mode from the hub's ID card
  const originalEdit = window.editAdmissionId;
  if (typeof originalEdit === 'function') {
    window.editAdmissionId = function () {
      originalEdit.apply(this, arguments);
      setEditing(true);
    };
  }

  // The orchestrator's own click handler saves and moves to the main menu; we only reset our UI state.
  enterBtn.addEventListener('click', function () {
    setTimeout(function () { setEditing(false); }, 450);
  });

  // 3. Close (edit mode, or opened from Home): back without saving the typed name/school
  if (closeBtn) {
    closeBtn.addEventListener('click', function () {
      if (overlay.classList.contains('is-from-home') && typeof window.pfCloseSignupToHome === 'function') {
        window.pfCloseSignupToHome();
        return;
      }
      if (typeof window.showMainMenu === 'function') window.showMainMenu();
      overlay.classList.add('splash-dismissed');
      setTimeout(function () {
        overlay.style.display = 'none';
        setEditing(false);
      }, 380);
    });
  }
})();
