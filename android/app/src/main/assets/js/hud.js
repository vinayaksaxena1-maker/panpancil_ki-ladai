/**
 * js/hud.js — In-game Battle HUD & Pause Modal Controller
 * Redesign Screen 7 (Stitch 09/02 Battle HUD, dark comic). Markup in index.html, styles in css/hud.css.
 * 
 * Standalone controller for in-game overlay, power meter, turn notifications,
 * round scoreboard, and pause drawer dialog.
 * 
 * Invariant: Zero direct mutation of 3D physics or index.html. Decoupled and event-driven.
 */

(function initHUDController() {
  // Internal State
  const state = {
    visible: false,
    isPaused: false,
    currentTurn: 'P1', // 'P1' | 'P2' | 'BOT'
    powerPercent: 0,
    aimLocked: false,
    spinGrip: false,
    p1Score: 0,
    p2Score: 0,
    maxRounds: 3,
    timerSeconds: 165, // 02:45 default
    timerInterval: null,
    sfxEnabled: true,
    hapticsEnabled: true,
    listeners: {}
  };

  // Cached DOM elements
  const DOM = {
    hudOverlay: null,
    pauseModal: null,
    p1Name: null,
    p1Pen: null,
    p1Roll: null,
    p1Avatar: null,
    p1Pips: null,
    p2Name: null,
    p2Pen: null,
    p2Roll: null,
    p2Avatar: null,
    p2Pips: null,
    roundLabel: null,
    matchTimer: null,
    recessPill: null,
    stakeBadge: null,
    turnBanner: null,
    turnTitle: null,
    turnSub: null,
    turnStamp: null,
    powerCard: null,
    powerBarFill: null,
    powerBadge: null,
    powerZoneLabel: null,
    aimBtn: null,
    flickCta: null,
    spinBtn: null,
    pauseBtn: null,
    pauseResumeBtn: null,
    pauseRestartBtn: null,
    pauseQuitBtn: null,
    pauseSfxToggle: null,
    pauseHapticToggle: null,
    pauseScoreSummary: null,
    pauseRoundSummary: null,
    pauseP1Summary: null,
    pauseP2Summary: null,
    pauseP1PenSummary: null,
    pauseP2PenSummary: null
  };

  function cacheDOMElements() {
    DOM.hudOverlay = document.getElementById('game-hud-overlay');
    DOM.pauseModal = document.getElementById('pause-menu-modal');
    if (!DOM.hudOverlay) return false;

    DOM.p1Name = document.getElementById('hud-p1-name');
    DOM.p1Pen = document.getElementById('hud-p1-pen');
    DOM.p1Roll = document.getElementById('hud-p1-roll');
    DOM.p1Avatar = document.getElementById('hud-p1-avatar');
    DOM.p1Pips = document.getElementById('hud-p1-pips');

    DOM.p2Name = document.getElementById('hud-p2-name');
    DOM.p2Pen = document.getElementById('hud-p2-pen');
    DOM.p2Roll = document.getElementById('hud-p2-roll');
    DOM.p2Avatar = document.getElementById('hud-p2-avatar');
    DOM.p2AvatarBtn = document.getElementById('hud-p2-profile-btn');
    DOM.p2Tag = document.getElementById('hud-p2-tag');
    DOM.p1Card = document.getElementById('hud-p1-card');
    DOM.p2Card = document.getElementById('hud-p2-card');
    DOM.p2Pips = document.getElementById('hud-p2-pips');

    DOM.roundLabel = document.getElementById('hud-round-label');
    DOM.matchTimer = document.getElementById('hud-match-timer');
    DOM.recessPill = document.getElementById('hud-recess-pill');
    DOM.stakeBadge = document.getElementById('hud-stake-badge');

    DOM.turnBanner = document.getElementById('hud-turn-banner');
    DOM.turnTitle = document.getElementById('hud-turn-title');
    DOM.turnSub = document.getElementById('hud-turn-sub');
    DOM.turnStamp = document.getElementById('hud-turn-stamp');
    DOM.p1TurnPill = document.getElementById('hud-p1-turn-pill');
    DOM.p2TurnPill = document.getElementById('hud-p2-turn-pill');
    DOM.p2TurnText = document.getElementById('hud-p2-turn-text');

    DOM.powerCard = document.getElementById('hud-power-card');
    DOM.powerBarFill = document.getElementById('hud-power-bar-fill');
    DOM.powerBadge = document.getElementById('hud-power-badge');
    DOM.powerZoneLabel = document.getElementById('hud-power-zone-label');

    DOM.aimBtn = document.getElementById('hud-aim-btn');
    DOM.flickCta = document.getElementById('hud-flick-cta');
    DOM.spinBtn = document.getElementById('hud-spin-btn');
    DOM.pauseBtn = document.getElementById('hud-pause-btn');

    if (DOM.pauseModal) {
      DOM.pauseResumeBtn = document.getElementById('pause-resume-btn');
      DOM.pauseRestartBtn = document.getElementById('pause-restart-btn');
      DOM.pauseQuitBtn = document.getElementById('pause-quit-btn');
      DOM.pauseSfxToggle = document.getElementById('pause-sfx-toggle');
      DOM.pauseHapticToggle = document.getElementById('pause-haptic-toggle');
      DOM.pauseScoreSummary = document.getElementById('pause-score-summary');
      DOM.pauseRoundSummary = document.getElementById('pause-round-summary');
      DOM.pauseP1Summary = document.getElementById('pause-p1-summary');
      DOM.pauseP2Summary = document.getElementById('pause-p2-summary');
      DOM.pauseP1PenSummary = document.getElementById('pause-p1-pen-summary');
      DOM.pauseP2PenSummary = document.getElementById('pause-p2-pen-summary');
    }

    return true;
  }

  const T = (k, fb, vars) => {
    if (typeof window.t !== 'function') return fb;
    const v = window.t(k, vars || {});
    return (v && v !== k) ? v : fb;
  };
  function isPassPlay() {
    const ge = window.gameEngine;
    return !!(ge && ge.rules && ge.rules.mode === 'pass_and_play');
  }

  function emit(eventName, data) {
    if (state.listeners[eventName]) {
      state.listeners[eventName].forEach(fn => {
        try { fn(data); } catch (e) { console.error(`Error in HUD event [${eventName}]:`, e); }
      });
    }
  }

  // Controller Implementation
  const hudController = {
    /**
     * Show the in-game HUD overlay
     */
    show: function() {
      cacheDOMElements();
      if (!DOM.hudOverlay) return;
      DOM.hudOverlay.style.display = 'flex';
      // Pass & Play: P1 is not the profile's player, so no team stripe (css/hud.css)
      DOM.hudOverlay.classList.toggle('is-2p', isPassPlay());
      const shield = document.getElementById('menu-backdrop-shield');
      if (shield) shield.style.opacity = '0';
      state.visible = true;
      hudController.hydrateFromSave();
      hudController.setTurn(state.currentTurn);
      // A new match starts without the last stage's twist sticker (launchStageMatch shows its own after show())
      if (typeof hudController.showStageTwist === 'function') hudController.showStageTwist(null);
      hudController.startTimer((window.gameEngine && window.gameEngine.turnTimeSec) || 165);
      emit('show');
    },

    /**
     * Hide the in-game HUD overlay
     */
    hide: function() {
      if (!DOM.hudOverlay) cacheDOMElements();
      // The HUD is the match screen: once it hides (result card, Quit, HQ, map, setup, warmup done...)
      // the classroom ambience must stop too. Every match start calls startArenaAmbience() again.
      if (window.AudioManager && typeof window.AudioManager.stopArenaAmbience === 'function') window.AudioManager.stopArenaAmbience();
      if (DOM.hudOverlay) {
        DOM.hudOverlay.style.display = 'none';
      }
      const shield = document.getElementById('menu-backdrop-shield');
      if (shield) shield.style.opacity = '1';
      if (DOM.pauseModal) {
        DOM.pauseModal.classList.remove('pause-modal-open');
        DOM.pauseModal.style.display = 'none';
      }
      state.visible = false;
      hudController.stopTimer();
      if (hudController.hideRivalTaunt) hudController.hideRivalTaunt();
      emit('hide');
    },

    /**
     * Feature 1 (KO moment): a big comic word over the desk for ~0.6 s ("DHADAAM!", "OH NO!", "THAK!").
     * size: 'big' (a pen fell) or 'small' (hard hit). One word at a time: a new one replaces the old.
     * A small word never replaces a big one that is still showing.
     */
    showImpactWord: function(text, size) {
      if (!text) return;
      cacheDOMElements();
      const host = DOM.hudOverlay || document.body;
      let el = document.getElementById('hud-impact');
      if (!el) {
        el = document.createElement('div');
        el.id = 'hud-impact';
        el.className = 'hud-impact';
        el.setAttribute('aria-hidden', 'true');
        el.addEventListener('animationend', function() { el.classList.remove('is-on', 'is-big', 'is-small'); });
        host.appendChild(el);
      }
      const big = size !== 'small';
      if (!big && el.classList.contains('is-on') && el.classList.contains('is-big')) return;
      el.textContent = text;
      el.classList.remove('is-on', 'is-big', 'is-small');
      void el.offsetWidth; // restart the animation
      el.classList.add('is-on', big ? 'is-big' : 'is-small');
    },

    /**
     * Check if match is currently paused
     */
    isPaused: function() {
      return state.isPaused;
    },

    /**
     * Explicitly set pause state (e.g. for modal drawers like Career Dossier)
     */
    setPaused: function(paused) {
      state.isPaused = !!paused;
    },

    /**
     * Check if HUD is currently visible
     */
    isVisible: function() {
      return state.visible;
    },

    /**
     * Set Current Stage and School Period Heading
     */
    setStage: function(stageId) {
      const stage = parseInt(stageId, 10) || 1;
      state.stageId = stage;
      if (!DOM.recessPill) cacheDOMElements();
      const pp = isPassPlay();
      if (DOM.recessPill) {
        // Arcade (js/arcade.js) sets its own label through setStageLabel; null = normal stage text
        const custom = (!pp && typeof state.stageLabelFn === 'function') ? state.stageLabelFn() : null;
        DOM.recessPill.textContent = pp
          ? T('hud.mode_pass', 'PASS & PLAY')
          : (custom || `${T('gt.stage', 'STAGE')} ${String(stage).padStart(2, '0')} • ${T('hud.mode_bot', 'VS BOT')}`);
      }
      if (DOM.p2Tag) DOM.p2Tag.textContent = pp ? T('hud.p2_tag', 'P2') : T('hud.bot_tag', 'BOT');
    },

    /**
     * Arcade: label function for the stage pill (re-run on language change). Pass null to go back to "STAGE xx".
     */
    setStageLabel: function(fn) {
      state.stageLabelFn = (typeof fn === 'function') ? fn : null;
      hudController.setStage(state.stageId || 1);
    },

    /**
     * Get Current Active Stage ID
     */
    getStage: function() {
      return state.stageId || 1;
    },

    /**
     * Update Slingshot Tension Power (0 to 100%)
     * Dynamically shifts color gradient, updates labels and glow effects
     */
    updatePower: function(percent) {
      if (!DOM.powerBarFill) cacheDOMElements();
      const clamped = Math.max(0, Math.min(100, Math.round(percent)));
      state.powerPercent = clamped;

      if (DOM.powerBarFill) {
        DOM.powerBarFill.style.height = `${clamped}%`;
        DOM.powerBarFill.style.width = '100%';
      }

      if (DOM.powerBadge) {
        DOM.powerBadge.textContent = `${clamped}%`;
      }

      if (DOM.powerCard) {
        DOM.powerCard.classList.toggle('is-active', clamped > 0);
        if (clamped >= 80) {
          DOM.powerCard.classList.add('power-overdrive');
        } else {
          DOM.powerCard.classList.remove('power-overdrive');
        }
      }

      emit('powerChange', clamped);
    },

    /**
     * Update Active Turn Notification
     * @param {'P1'|'P2'|'BOT'} turn
     */
    setTurn: function(turn) {
      state.currentTurn = turn;
      if (!DOM.turnBanner) cacheDOMElements();

      // Keep center desk area clean during normal play, but do not cut off an active referee popup
      if (DOM.turnBanner && !state.isBannerActive) {
        DOM.turnBanner.style.display = 'none';
      }

      const isP1 = turn === 'P1';
      const isBot = turn === 'BOT';
      if (DOM.p1TurnPill) {
        DOM.p1TurnPill.classList.toggle('is-hidden', !isP1);
        const turnSpan = DOM.p1TurnPill.querySelector('span:last-child');
        if (turnSpan && isP1) turnSpan.textContent = T('hud.your_turn', 'YOUR TURN');
      }
      if (DOM.p2TurnPill) DOM.p2TurnPill.classList.toggle('is-hidden', isP1);
      if (DOM.p2TurnText && !isP1) {
        DOM.p2TurnText.textContent = isBot ? T('hud.rival_turn', 'RIVAL TURN') : T('hud.p2_turn', 'PLAYER 2 TURN');
      }
      if (DOM.p1Card) DOM.p1Card.classList.toggle('is-turn', isP1);
      if (DOM.p2Card) DOM.p2Card.classList.toggle('is-turn', !isP1);
      if (DOM.flickCta) DOM.flickCta.disabled = isBot;

      emit('turnChange', turn);
    },

    /**
     * Update Scores and Best-of-3/5 round pips
     */
    updateScore: function(p1Score, p2Score, maxRounds = 3) {
      state.p1Score = p1Score;
      state.p2Score = p2Score;
      state.maxRounds = maxRounds;
      if (!DOM.roundLabel) cacheDOMElements();

      const currentRoundNum = Math.min(maxRounds, p1Score + p2Score + 1);
      if (DOM.roundLabel) {
        const curStr = String(currentRoundNum).padStart(2, '0');
        const maxStr = String(maxRounds).padStart(2, '0');
        DOM.roundLabel.textContent = window.t
          ? window.t('hud.round_label', { cur: curStr, max: maxStr })
          : `ROUND ${curStr} / ${maxStr}`;
      }

      // Update P1 Pips
      if (DOM.p1Pips) {
        const pips = DOM.p1Pips.querySelectorAll('[data-pip]');
        pips.forEach((pip, idx) => {
          pip.className = 'bh-pip' + (idx < p1Score ? ' is-won' : '');
        });
      }

      // Update P2 Pips
      if (DOM.p2Pips) {
        const pips = DOM.p2Pips.querySelectorAll('[data-pip]');
        pips.forEach((pip, idx) => {
          pip.className = 'bh-pip' + (idx < p2Score ? ' is-won' : '');
        });
      }

      // Sync Pause Modal summary
      if (DOM.pauseScoreSummary) {
        DOM.pauseScoreSummary.textContent = `${p1Score} - ${p2Score}`;
      }
      if (DOM.pauseRoundSummary) {
        DOM.pauseRoundSummary.textContent = T('hud.pause_round_summary', `ROUND ${currentRoundNum}/${maxRounds}`, { cur: currentRoundNum, max: maxRounds });
      }

      emit('scoreChange', { p1Score, p2Score, currentRound: currentRoundNum, maxRounds });
    },

    /**
     * Configure Match Participants
     */
    setPlayers: function(p1, p2) {
      cacheDOMElements();
      if (p1) {
        if (p1.name && DOM.p1Name) DOM.p1Name.textContent = p1.name;
        if (p1.pen && DOM.p1Pen) DOM.p1Pen.textContent = p1.pen.toUpperCase();
        if (p1.roll && DOM.p1Roll) DOM.p1Roll.textContent = `R#${p1.roll}`;
        if (p1.avatar && DOM.p1Avatar) { DOM.p1Avatar.src = p1.avatar; DOM.p1Avatar.style.visibility = ''; }
        if (p1.name && DOM.pauseP1Summary) DOM.pauseP1Summary.textContent = p1.name;
        if (p1.pen && DOM.pauseP1PenSummary) DOM.pauseP1PenSummary.textContent = p1.pen;
      }
      if (p2) {
        if (p2.name && DOM.p2Name) DOM.p2Name.textContent = p2.name;
        if (p2.pen && DOM.p2Pen) DOM.p2Pen.textContent = p2.pen.toUpperCase();
        if (p2.roll && DOM.p2Roll) DOM.p2Roll.textContent = `R#${p2.roll}`;
        if (p2.avatar && DOM.p2Avatar) { DOM.p2Avatar.src = p2.avatar; DOM.p2Avatar.style.visibility = ''; }
        if (DOM.p2AvatarBtn) DOM.p2AvatarBtn.classList.toggle('is-icon', p2.avatar === false);
        if (p2.name && DOM.pauseP2Summary) DOM.pauseP2Summary.textContent = p2.name;
        if (p2.pen && DOM.pauseP2PenSummary) DOM.pauseP2PenSummary.textContent = p2.pen;
      }
    },

    /**
     * Show custom animated referee banner (e.g. KNOCKOUT, TABLE FOUL)
     */
    setBanner: function(title, sub, stamp, durationMs = 2400) {
      if (!DOM.turnBanner) cacheDOMElements();
      if (!DOM.turnBanner) return;

      let displayTitle = title;
      let displaySub = sub;
      if (window.t) {
        if (title && title.includes('KNOCKOUT')) {
          displayTitle = window.t('hud.knockout_title');
          // main.js passes an already-translated "who scored" line; fall back to the generic one
          displaySub = sub || window.t('hud.knockout_sub');
        } else if (title && title.includes('DOUBLE')) {
          displayTitle = window.t('hud.double_fall_title');
          displaySub = window.t('hud.double_fall_sub');
        } else if (title && title.includes('TABLE FALL')) {
          displayTitle = window.t('hud.table_fall_title');
          displaySub = window.t('hud.table_fall_sub');
        } else if (title && title.includes('TIMEOUT')) {
          displayTitle = window.t('hud.timeout_title');
          displaySub = window.t('hud.timeout_sub');
        } else if (title && title.includes('VICTORY')) {
          displayTitle = T('hud.victory_title', 'VICTORY!');
          displaySub = T('hud.victory_sub', 'Great match! The desk is yours!');
        } else if (title && title.includes('DEFEATED')) {
          displayTitle = T('hud.defeat_title', 'DEFEATED!');
          displaySub = T('hud.defeat_sub', 'The rival took this one. Run it back!');
        }
      }
      const tone = /DEFEAT|FALL|TIME/i.test(title || '') ? 'is-bad' : (/DOUBLE|TIE/i.test(title || '') ? 'is-tie' : '');
      DOM.turnBanner.classList.remove('is-bad', 'is-tie');
      if (/DOUBLE/i.test(title || '')) DOM.turnBanner.classList.add('is-tie');
      else if (tone) DOM.turnBanner.classList.add(tone);

      if (displayTitle && DOM.turnTitle) DOM.turnTitle.textContent = displayTitle;
      if (displaySub && DOM.turnSub) DOM.turnSub.textContent = displaySub;
      if (DOM.turnStamp) {
        const stampMap = { POINT: T('hud.stamp_point', 'POINT!'), TIE: T('hud.stamp_tie', 'TIE'), WINNER: T('hud.stamp_win', 'WINNER'), FALLEN: T('hud.stamp_lose', 'K.O.') };
        DOM.turnStamp.textContent = stamp ? (stampMap[stamp] || String(stamp).replace(/[^\w!.\s-]/g, '').trim()) : '';
      }

      // Show center referee banner on demand
      DOM.turnBanner.style.display = 'block';
      DOM.turnBanner.style.transform = '';
      state.isBannerActive = true;
      DOM.turnBanner.style.animation = 'none';
      void DOM.turnBanner.offsetWidth;
      DOM.turnBanner.style.animation = 'hudBannerPop 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)';

      if (durationMs > 0) {
        if (state._bannerTimer) clearTimeout(state._bannerTimer);
        state._bannerTimer = setTimeout(() => {
          state.isBannerActive = false;
          if (DOM.turnBanner) {
            DOM.turnBanner.style.display = 'none';
          }
          hudController.setTurn(state.currentTurn);
        }, durationMs);
      }
    },

    /**
     * React to language change
     */
    onLanguageChange: function(lang) {
      cacheDOMElements();
      const currentRoundNum = Math.min(state.maxRounds, state.p1Score + state.p2Score + 1);
      if (DOM.roundLabel) {
        const curStr = String(currentRoundNum).padStart(2, '0');
        const maxStr = String(state.maxRounds).padStart(2, '0');
        DOM.roundLabel.textContent = window.t
          ? window.t('hud.round_label', { cur: curStr, max: maxStr })
          : `ROUND ${curStr} / ${maxStr}`;
      }
      if (DOM.pauseRoundSummary) {
        DOM.pauseRoundSummary.textContent = window.t
          ? window.t('hud.pause_round_summary', { cur: currentRoundNum, max: state.maxRounds })
          : `ROUND ${currentRoundNum}/${state.maxRounds}`;
      }
      if (state.visible) {
        hudController.setTurn(state.currentTurn);
        hudController.setStage(state.stageId || 1);
      }
      const hint = document.getElementById('hud-first-shot-hint');
      if (hint && window.t) {
        hint.textContent = window.t('hud.first_shot_hint');
      }
    },

    /**
     * Open Pause Drawer Dialog
     */
    openPauseModal: function() {
      cacheDOMElements();
      if (!DOM.pauseModal) return;
      state.isPaused = true;
      DOM.pauseModal.style.display = 'flex';
      const curDiff = (window.gameEngine && window.gameEngine.difficulty) || 'normal';
      const statusEl = document.getElementById('pause-diff-status');
      if (statusEl) statusEl.textContent = T('vs.' + curDiff, curDiff.toUpperCase());
      ['easy', 'normal', 'hard'].forEach(d => {
        const btn = document.getElementById(`pause-diff-${d}-btn`);
        if (btn) btn.classList.toggle('is-on', d === curDiff);
      });
      // Bot difficulty means nothing in a 2-player match
      // Arcade (js/arcade.js) fixes the bot level per level, so no difficulty switch there either
      const inArcade = !!(window.gameEngine && window.gameEngine.arcadeLevel);
      const diffRow = document.getElementById('pause-diff-row');
      if (diffRow) diffRow.style.display = (isPassPlay() || inArcade) ? 'none' : '';
      const quitLabel = DOM.pauseQuitBtn && DOM.pauseQuitBtn.querySelector('[data-i18n]');
      if (quitLabel) {
        const key = inArcade ? 'arcade.quit_levels' : 'pause.quit_btn';
        quitLabel.setAttribute('data-i18n', key);
        quitLabel.textContent = inArcade ? T(key, 'QUIT TO LEVELS') : T(key, 'QUIT TO HQ');
      }

      // Hydrate Pause SFX Toggle state from AudioManager
      if (DOM.pauseSfxToggle) {
        const isSoundOn = window.AudioManager ? window.AudioManager.soundEnabled : true;
        DOM.pauseSfxToggle.setAttribute('data-state', isSoundOn ? 'on' : 'off');
      }

      // Pause classroom ambience during match pause
      if (window.AudioManager && window.AudioManager.arenaAmbienceAudio) {
        window.AudioManager.arenaAmbienceAudio.pause();
      }

      requestAnimationFrame(() => {
        DOM.pauseModal.classList.add('pause-modal-open');
      });
      emit('pause');
    },

    /**
     * Close Pause Drawer Dialog
     */
    closePauseModal: function() {
      if (!DOM.pauseModal) cacheDOMElements();
      if (!DOM.pauseModal) return;
      DOM.pauseModal.classList.remove('pause-modal-open');
      setTimeout(() => {
        if (!DOM.pauseModal.classList.contains('pause-modal-open')) {
          DOM.pauseModal.style.display = 'none';
        }
      }, 260);
      state.isPaused = false;

      // Resume ambience only if sound is on, a match wants it and its volume is above 0
      if (window.AudioManager && typeof window.AudioManager.resumeAmbienceIfAllowed === 'function') {
        window.AudioManager.resumeAmbienceIfAllowed();
      }

      emit('resume');
    },

    /**
     * Match Timer Countdown Management
     */
    startTimer: function(totalSeconds = 165) {
      state.timerSeconds = totalSeconds;
      hudController.stopTimer();
      // Show the new clock at once (it used to keep the old text until the first tick, e.g. 02:45 on a 60 s Speed Round)
      if (!DOM.matchTimer) cacheDOMElements();
      if (DOM.matchTimer) {
        DOM.matchTimer.textContent = `${Math.floor(totalSeconds / 60).toString().padStart(2, '0')}:${(totalSeconds % 60).toString().padStart(2, '0')}`;
      }

      state.timerInterval = setInterval(() => {
        if (state.isPaused) return;
        if (state.timerSeconds > 0) {
          state.timerSeconds--;
          const mins = Math.floor(state.timerSeconds / 60);
          const secs = state.timerSeconds % 60;
          if (DOM.matchTimer) {
            DOM.matchTimer.textContent = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
          }
        } else {
          // Timer reached 00:00 - Stop interval immediately to prevent repeating loops
          hudController.stopTimer();
          const timedOutTurn = state.currentTurn; // 'P1' | 'BOT' | 'P2'
          const isPlayerTurn = (timedOutTurn === 'P1');
          hudController.setBanner(
            T('hud.timeup_title', "TIME'S UP!"),
            isPlayerTurn ? T('hud.timeup_p1', 'You ran out of time. Point to the rival!') : T('hud.timeup_p2', 'Rival ran out of time. Point to you!'),
            'TIME',
            2400
          );
          emit('timeUp', { timedOutTurn });
        }
      }, 1000);
    },

    stopTimer: function() {
      if (state.timerInterval) {
        clearInterval(state.timerInterval);
        state.timerInterval = null;
      }
    },

    /**
     * Hydrate values from localStorage (penfight_save_v2)
     */
    hydrateFromSave: function() {
      try {
        const raw = localStorage.getItem('penfight_save_v2');
        if (!raw) return;
        const save = JSON.parse(raw);
        const profile = save.profile || {};
        const stage = (window.gameEngine && window.gameEngine.currentStageId) || (save.progression && save.progression.currentStageId) || state.stageId || 1;
        hudController.setStage(stage);

        const penNames = {
          reynolds045: 'REYNOLDS 045',
          nataraj621: 'NATARAJ 621',
          butterflow: 'BUTTERFLOW',
          pilotV5: 'PILOT V5',
          trimax: 'TRIMAX GOLD',
          apsaraPlatinum: 'APSARA PLATINUM'
        };

        const avatarPath = profile.avatarCustom || ((window.pfDefaultAvatar && window.pfDefaultAvatar()) || '');

        hudController.setPlayers({
          name: profile.name || T('vs.p1', 'PLAYER 1'),
          pen: penNames[profile.selectedPlayerPen] || 'REYNOLDS 045',
          roll: profile.rollNo || '14',
          avatar: avatarPath
        });
      } catch (e) {
        console.warn('HUD failed to hydrate from save:', e);
      }
    },

    /**
     * Subscribe to HUD events
     * @param {'pause'|'resume'|'restart'|'quit'|'flick'|'aimLock'|'spinGrip'|'soundToggle'} event
     * @param {Function} callback
     */
    on: function(event, callback) {
      if (!state.listeners[event]) state.listeners[event] = [];
      state.listeners[event].push(callback);
    }
  };

  // Wire UI Listeners once DOM is ready
  function bindEventListeners() {
    if (!cacheDOMElements()) return;

    if (DOM.pauseBtn) {
      DOM.pauseBtn.addEventListener('click', () => hudController.openPauseModal());
    }
    if (DOM.pauseResumeBtn) {
      DOM.pauseResumeBtn.addEventListener('click', () => hudController.closePauseModal());
    }
    if (DOM.pauseRestartBtn) {
      DOM.pauseRestartBtn.addEventListener('click', () => {
        hudController.closePauseModal();
        hudController.updateScore(0, 0, state.maxRounds);
        hudController.startTimer((window.gameEngine && window.gameEngine.turnTimeSec) || 165);
        emit('restart');
      });
    }
    if (DOM.pauseQuitBtn) {
      DOM.pauseQuitBtn.addEventListener('click', () => {
        hudController.closePauseModal();
        hudController.hide();
        emit('quit');
      });
    }

    // Sound Toggle
    if (DOM.pauseSfxToggle) {
      DOM.pauseSfxToggle.addEventListener('click', function() {
        const isCurrentlyOn = this.getAttribute('data-state') === 'on';
        const newState = isCurrentlyOn ? 'off' : 'on';
        this.setAttribute('data-state', newState);
        state.sfxEnabled = !isCurrentlyOn;

        // Propagate directly to AudioManager
        if (window.AudioManager) {
          window.AudioManager.setSoundEnabled(state.sfxEnabled);
        }

        // Persist to localStorage
        try {
          const raw = localStorage.getItem('penfight_save_v2');
          const save = raw ? JSON.parse(raw) : {};
          if (!save.settings) save.settings = {};
          save.settings.soundEnabled = state.sfxEnabled;
          localStorage.setItem('penfight_save_v2', JSON.stringify(save));
        } catch (e) {}

        emit('soundToggle', state.sfxEnabled);
      });
    }

    // Aim Lock Button
    if (DOM.aimBtn) {
      DOM.aimBtn.addEventListener('click', function() {
        state.aimLocked = !state.aimLocked;
        this.classList.toggle('aim-locked', state.aimLocked);
        emit('aimLock', state.aimLocked);
      });
    }

    // Spin Grip Button
    if (DOM.spinBtn) {
      DOM.spinBtn.addEventListener('click', function() {
        state.spinGrip = !state.spinGrip;
        this.classList.toggle('spin-active', state.spinGrip);
        emit('spinGrip', state.spinGrip);
      });
    }

    // Hero Flick CTA (Manual fire trigger fallback)
    if (DOM.flickCta) {
      DOM.flickCta.addEventListener('click', function() {
        if (state.currentTurn === 'P1') {
          emit('flick', { power: state.powerPercent });
        }
      });
    }
  }

  // Long fighter names: shrink the font (down to 10px) until the name fits on one line; "…" only after that.
  // Names are set from several places (hud.js and index.html), so a MutationObserver re-fits on every change.
  function fitName(el) {
    if (!el || !el.isConnected) return;
    el.style.fontSize = '';
    if (!el.clientWidth) return;
    let size = parseFloat(getComputedStyle(el).fontSize) || 14;
    while (el.scrollWidth > el.clientWidth + 1 && size > 10) {
      size -= 0.5;
      el.style.fontSize = size + 'px';
    }
  }
  function fitAllNames() {
    ['hud-p1-name', 'hud-p2-name'].forEach(id => fitName(document.getElementById(id)));
  }
  hudController.fitNames = fitAllNames;

  // Phase B: Pre-match rival taunt toast (non-blocking, auto-hides in 3.2s)
  let tauntTimer = null;
  hudController.hideRivalTaunt = function() {
    if (tauntTimer) { clearTimeout(tauntTimer); tauntTimer = null; }
    const box = document.getElementById('hud-rival-taunt');
    if (box) {
      box.classList.remove('is-hiding');
      box.style.display = 'none';
    }
  };
  hudController.showRivalTaunt = function(stageId) {
    const box = document.getElementById('hud-rival-taunt');
    if (!box || typeof window.pfRivalDialogue !== 'function') return;
    const line = window.pfRivalDialogue(stageId, 'taunt');
    if (!line) return;
    if (tauntTimer) { clearTimeout(tauntTimer); tauntTimer = null; }
    const opp = (typeof window.pfCampaignOpponent === 'function' && window.pfCampaignOpponent(stageId)) || {};
    const nameEl = document.getElementById('hud-taunt-name');
    const lineEl = document.getElementById('hud-taunt-line');
    const avaEl = document.getElementById('hud-taunt-avatar');
    if (nameEl) nameEl.textContent = (opp.name || `STAGE ${stageId}`).toUpperCase();
    if (lineEl) lineEl.textContent = `"${line}"`;
    if (avaEl && typeof window.pfRivalAvatar === 'function') {
      avaEl.src = window.pfRivalAvatar(stageId);
    }
    box.classList.remove('is-hiding');
    box.style.display = 'flex';
    tauntTimer = setTimeout(() => {
      box.classList.add('is-hiding');
      setTimeout(() => {
        if (box.classList.contains('is-hiding')) {
          box.style.display = 'none';
          box.classList.remove('is-hiding');
        }
      }, 260);
    }, 3200);
  };
  // Stage twist sticker (Story stages 4-11): "⚠ SLIPPERY DESK!" + a counter tip, shown for 4.5 s at match start
  let twistTimer = null;
  hudController.showStageTwist = function(twist) {
    const box = document.getElementById('hud-twist-chip');
    if (!box) return;
    if (twistTimer) { clearTimeout(twistTimer); twistTimer = null; }
    if (!twist) { box.style.display = 'none'; return; }
    const T = (k, fb) => (typeof window.t === 'function' && window.t(k) !== k) ? window.t(k) : fb;
    const FB = {
      boss: ['👑 BOSS PEN!', 'Heavier and faster. Hit it head-on.'],
      final_boss: ['👑 FINAL BOSS!', 'Heaviest pen, small desk, Hard AI. Stay away from the edges.'],
      small: ['📏 SMALL DESK!', 'Edges are close. Control your power.'],
      double_flick: ['⚡ DOUBLE FLICK BOSS!', 'Once a round the rival flicks twice. Stay central.'],
      slippery: ['⚠ SLIPPERY DESK!', 'Pens slide far. Use less power.'],
      sticky: ['⚠ STICKY DESK!', 'Pens stop early. Flick harder.'],
      obstacle: ['🧽 ERASER ON THE DESK!', 'Hide behind it or bank around it.'],
      obstacles2: ['🧽 TWO ERASERS!', 'Find the open lane first.'],
      speed: ['⏱ SPEED ROUND!', 'Only 60 seconds. No time to think.']
    };
    const fb = FB[twist.id] || ['⚠ TWIST!', ''];
    const tEl = document.getElementById('hud-twist-title');
    const dEl = document.getElementById('hud-twist-tip');
    if (tEl) tEl.textContent = T('twist.' + twist.id, fb[0]);
    if (dEl) dEl.textContent = T('twist.' + twist.id + '_tip', fb[1]);
    box.classList.remove('is-hiding');
    box.style.display = 'flex';
    twistTimer = setTimeout(() => {
      box.classList.add('is-hiding');
      setTimeout(() => {
        if (box.classList.contains('is-hiding')) { box.style.display = 'none'; box.classList.remove('is-hiding'); }
      }, 260);
    }, 4500);
  };
  function watchNames() {
    if (typeof MutationObserver !== 'function') return;
    const mo = new MutationObserver(() => requestAnimationFrame(fitAllNames));
    ['hud-p1-name', 'hud-p2-name'].forEach(id => {
      const el = document.getElementById(id);
      if (el) mo.observe(el, { childList: true, characterData: true, subtree: true });
    });
    hudController.on('show', () => requestAnimationFrame(fitAllNames));
    window.addEventListener('resize', () => requestAnimationFrame(fitAllNames));
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitAllNames);
  }

  // Auto-init on DOMContentLoaded or immediate if already loaded
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => { bindEventListeners(); watchNames(); });
  } else {
    bindEventListeners();
    watchNames();
  }

  // Expose global controller
  window.hudController = hudController;
})();
