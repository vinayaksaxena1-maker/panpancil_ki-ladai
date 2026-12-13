/**
 * js/back_nav.js — Android hardware / gesture BACK button.
 *
 * MainActivity.onBackPressed() calls window.pfHandleBack() and closes the app only when it returns 'exit'.
 * One back press = close the top-most thing on screen:
 *   popups (rewards sheet, avatar picker, how-to-play, dossiers, rank ladder, pause menu)
 *   -> in a match: open the Pause menu (never quit a match by accident)
 *   -> result cards -> Arcade levels / HQ
 *   -> sign-up page -> Home or HQ (whichever opened it)
 *   -> Story sub-screens (Tournament map, Pens, Match setup, Honors/Settings) -> HQ
 *   -> HQ / Arcade levels -> Home
 *   -> Home: "Press back again to exit" (2 s), second press -> 'exit'.
 */
(function () {
  'use strict';

  const $ = function (id) { return document.getElementById(id); };
  function shown(id) {
    const e = $(id);
    if (!e) return false;
    if (e.style.display === 'none') return false;
    return getComputedStyle(e).display !== 'none';
  }
  const T = function (k, fb) {
    if (typeof window.t !== 'function') return fb;
    const v = window.t(k);
    return (v && v !== k) ? v : fb;
  };

  // ---------- "Press back again to exit" toast on Home ----------
  let exitArmedUntil = 0;
  let toastEl = null, toastTimer = null;
  function exitToast() {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'pf-back-toast';
      toastEl.setAttribute('role', 'status');
      toastEl.setAttribute('aria-live', 'polite');
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = T('arcade.exit_hint', 'Press back again to exit');
    toastEl.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('is-on'); }, 2000);
  }

  function goHQ() {
    if (typeof window.pfNavigate === 'function') window.pfNavigate('hq');
    else if (typeof window.showMainMenu === 'function') window.showMainMenu();
  }

  // Returns 'handled' or 'exit'
  function handleBack() {
    const hud = window.hudController;

    // 1. Popups / modals (top-most first)
    if (window.penReveal && window.penReveal.isOpen()) { window.penReveal.later(); return 'handled'; }
    if (window.pfGiftRevealOpen && window.pfGiftRevealOpen()) { window.pfGiftRevealLater(); return 'handled'; }
    if (window.pfRewardsOpen && window.pfRewardsOpen()) { window.pfHideRewards(); return 'handled'; }
    const av = $('avatar-picker-modal');
    if (av && av.classList.contains('modal-open')) { window.closeAvatarPicker(); return 'handled'; }
    if (shown('howto-modal')) { window.hideHowToPlay(); return 'handled'; }
    if (shown('rival-dossier-modal')) { window.hideRivalDossier(); return 'handled'; }
    if (shown('career-dossier-modal')) { window.hideCareerDossier(); return 'handled'; }
    if (shown('level-ladder-modal')) { window.hideLevelLadder(); return 'handled'; }

    // 2. Result cards (they sit above the match)
    if (shown('arcade-result-overlay')) {
      // Same as its LEVELS / HOME button (Arcade -> Levels, Daily -> Home)
      const back = $('arc-res-levels');
      if (back) back.click();
      return 'handled';
    }
    if (shown('match-result-overlay') && window.matchResultController) {
      window.matchResultController.returnToHub();
      return 'handled';
    }

    // 3. In a match: back toggles the Pause menu
    if (shown('pause-menu-modal') && hud) { hud.closePauseModal(); return 'handled'; }
    if (hud && typeof hud.isVisible === 'function' && hud.isVisible()) {
      hud.openPauseModal();
      return 'handled';
    }

    // 4. Sign-up page
    const sp = $('splash-screen-overlay');
    if (sp && shown('splash-screen-overlay') && !sp.classList.contains('splash-dismissed')) {
      const closeBtn = $('att-close-btn');
      if ((sp.classList.contains('is-editing') || sp.classList.contains('is-from-home')) && closeBtn) closeBtn.click();
      else if (typeof window.showHome === 'function') window.showHome();
      return 'handled';
    }

    // 5. Story sub-screens -> HQ
    if (shown('trophy-cabinet-overlay') && window.trophyCabinetController) { window.trophyCabinetController.hide(); return 'handled'; }
    if (shown('compass-box-overlay') || shown('match-setup-overlay') || shown('campaign-map-overlay')) { goHQ(); return 'handled'; }

    // 6. HQ / Arcade levels -> Home
    if (shown('arcade-overlay') || shown('main-menu-overlay')) {
      if (typeof window.showHome === 'function') window.showHome();
      return 'handled';
    }

    // 7. Home: double press to exit
    const now = Date.now();
    if (now < exitArmedUntil) return 'exit';
    exitArmedUntil = now + 2000;
    exitToast();
    return 'handled';
  }

  window.pfHandleBack = function () {
    try {
      return handleBack();
    } catch (e) {
      console.warn('Back handling failed:', e);
      // Never trap the player: on an error just go Home, or exit if already there
      if (typeof window.showHome === 'function' && !shown('home-overlay')) { window.showHome(); return 'handled'; }
      return 'exit';
    }
  };
})();
