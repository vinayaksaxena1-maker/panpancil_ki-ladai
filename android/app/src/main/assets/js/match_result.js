/**
 * js/match_result.js — Match Result controller
 * Redesign Screen 8 (Stitch 12 Match Result, Gully Manga Gauntlet dark comic). Markup in index.html,
 * styles in css/match_result.css. School wording removed.
 *
 * Public API (unchanged): show(matchData), hide(), switchView(), rematch(), nextOpponent(),
 * returnToHub(), onLanguageChange(). New: openHonors().
 * Invariant: no physics mutation; data comes from main.js matchData + the save + the live HUD.
 */
(function initMatchResultController() {
  // Same XP thresholds as LEVELS in js/progression.js (locked file) — used to detect a level-up.
  const LEVEL_MIN_XP = [0, 100, 250, 450, 700, 1050, 1500, 2050, 2700, 3450, 4300];
  // School-free rank names shown in the redesigned UI (progression.js titles stay as data only).
  const RANK_TITLES = ['ROOKIE', 'CORNER FLICKER', 'STREET SCRAPPER', 'GULLY CONTENDER', 'DESK BRAWLER',
    'INK SLINGER', 'EDGE SPECIALIST', 'HEAVY CHALLENGER', 'TRIMAX VETERAN', 'ARENA MASTER', 'DESK WARS LEGEND'];

  const T = (k, fb, vars) => {
    if (typeof window.t !== 'function') return fb;
    const v = window.t(k, vars || {});
    return (v && v !== k) ? v : fb;
  };
  const fill = (s, vars) => String(s).replace(/\{(\w+)\}/g, (m, k) => (vars && vars[k] != null) ? vars[k] : m);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function levelFromXp(xp) {
    let lvl = 1;
    LEVEL_MIN_XP.forEach((min, i) => { if (xp >= min) lvl = i + 1; });
    return lvl;
  }
  function rankTitle(level) {
    const n = Math.max(1, Math.min(RANK_TITLES.length, parseInt(level, 10) || 1));
    return T('rs.rank.' + n, RANK_TITLES[n - 1]);
  }
  window.pfRankTitle = rankTitle;

  const state = { visible: false, currentView: 'victory', matchData: null, snapshot: null };
  const DOM = {};
  const $ = id => document.getElementById(id);

  function cacheDOM() {
    DOM.overlay = $('match-result-overlay');
    if (!DOM.overlay) return false;
    ['rs-context-text', 'rs-title', 'rs-sub-text', 'rs-sub-icon', 'rs-p1', 'rs-p2', 'rs-p1-avatar', 'rs-p2-avatar',
      'rs-p1-name', 'rs-p2-name', 'rs-p1-pen', 'rs-p2-pen', 'rs-score', 'rs-rounds', 'rs-xp', 'rs-levelup',
      'rs-levelup-name', 'rs-rank', 'rs-xp-text', 'rs-xp-fill', 'rs-streak', 'rs-record', 'rs-badges', 'rs-badges-list',
      'rs-sfx-a', 'rs-sfx-b', 'result-btn-next', 'result-btn-next-text', 'result-btn-rematch', 'result-btn-rematch-text',
      'result-btn-honors', 'result-btn-hub',
      'rs-stars-card', 'rs-stars-icons', 'rs-stars-hint', 'rs-stars-total', 'rs-stars-milestone',
      'rs-rival-bubble', 'rs-rival-bubble-ava', 'rs-rival-bubble-name', 'rs-rival-bubble-line', 'rs-champion-card'].forEach(id => { DOM[id] = $(id); });
    return true;
  }

  function readSave() {
    try { return JSON.parse(localStorage.getItem('penfight_save_v2') || '{}'); } catch (e) { return {}; }
  }

  // Names, pens and avatars as the HUD showed them during the match (it is set by every launch path).
  function snapshotFighters(data) {
    const txt = id => { const el = $(id); return el ? el.textContent.trim() : ''; };
    const src = id => { const el = $(id); return el && el.getAttribute('src') ? el.src : ''; };
    const p2Btn = $('hud-p2-profile-btn');
    const is2P = data.mode === 'pass_and_play';
    const save = readSave();
    const profile = save.profile || {};
    return {
      p1Name: txt('hud-p1-name') || profile.name || T('vs.p1', 'PLAYER 1'),
      p1Pen: txt('hud-p1-pen') || 'REYNOLDS 045',
      p1Avatar: src('hud-p1-avatar') || profile.avatarCustom || ((window.pfDefaultAvatar && window.pfDefaultAvatar()) || ''),
      p2Name: is2P ? T('vs.p2', 'PLAYER 2') : (txt('hud-p2-name') || T('rs.rival', 'RIVAL')),
      p2Pen: txt('hud-p2-pen') || 'NATARAJ 621',
      p2Avatar: is2P ? '' : src('hud-p2-avatar'),
      p2Icon: is2P || !!(p2Btn && p2Btn.classList.contains('is-icon')),
      stage: (window.gameEngine && window.gameEngine.currentStageId) || (save.progression && save.progression.currentStageId) || 1,
      difficulty: (window.gameEngine && window.gameEngine.difficulty) || (save.settings && save.settings.difficulty) || 'normal'
    };
  }

  const matchResultController = {
    show: function (matchData = {}) {
      if (!cacheDOM()) return;
      state.matchData = matchData;
      // Snapshot before the HUD is hidden/reset
      state.snapshot = snapshotFighters(matchData);
      state.visible = true;

      if (window.hudController) window.hudController.hide();

      this.render();

      if (window.AudioManager) {
        window.AudioManager.stopArenaAmbience();
        window.AudioManager.playBell();
      }

      // Progression reward audio (tracked so it never leaks into later matches)
      this.clearPendingAudioTimers();
      const prog = matchData.progResult || {};
      if (this._isLevelUp(prog) || matchData.forcePromotion) {
        this._levelUpTimer = setTimeout(() => { if (window.AudioManager) window.AudioManager.play('level_up'); }, 1200);
      }
      if (prog.newBadges && prog.newBadges.length > 0) {
        this._badgeTimer = setTimeout(() => { if (window.AudioManager) window.AudioManager.play('badge_unlock'); }, 2200);
      }

      const scroller = DOM.overlay.querySelector('.rs-scroll');
      if (scroller) scroller.scrollTop = 0;
      DOM.overlay.style.display = 'flex';
      requestAnimationFrame(() => DOM.overlay.classList.remove('result-dismissed'));
    },

    _isLevelUp: function (prog) {
      if (!prog || typeof prog.totalXp !== 'number') return !!(prog && prog.isLevelUp);
      return prog.isLevelUp || levelFromXp(prog.totalXp) > levelFromXp(prog.totalXp - (prog.earnedXp || 0));
    },

    // Kept for compatibility: older code asked for 'victory' | 'defeat' | 'promotion'. One screen now covers all.
    switchView: function (viewName) {
      state.currentView = viewName || state.currentView;
      if (state.visible) this.render();
    },

    render: function () {
      if (!cacheDOM() || !state.matchData) return;
      const data = state.matchData;
      const f = state.snapshot || snapshotFighters(data);
      const prog = data.progResult || {};
      const is2P = data.mode === 'pass_and_play';
      const isWin = !!data.isWin;
      const p1Score = (data.score && data.score.player) || 0;
      const p2Score = (data.score && data.score.opponent) || 0;
      const loser = isWin ? f.p2Name : f.p1Name;

      DOM.overlay.classList.toggle('is-loss', !is2P && !isWin);

      // Context chip
      if (DOM['rs-context-text']) {
        DOM['rs-context-text'].textContent = is2P
          ? T('hud.mode_pass', 'PASS & PLAY')
          : `${T('gt.stage', 'STAGE')} ${String(f.stage).padStart(2, '0')} • ${T('vs.' + f.difficulty, String(f.difficulty).toUpperCase())}`;
      }

      // Headline + sub sticker
      let title, sub, icon = 'near_me_disabled';
      if (is2P) {
        title = isWin ? T('rs.p1_wins', 'P1 WINS!') : T('rs.p2_wins', 'P2 WINS!');
        sub = fill(T('rs.sub_off', '{name} FLICKED OFF THE DESK!'), { name: loser });
      } else if (isWin) {
        title = p2Score === 0 ? T('rs.win_sweep', 'FATAAK! CLEAN SWEEP!') : T('rs.win_title', 'FATAAK! YOU WIN!');
        sub = fill(T('rs.sub_off', '{name} FLICKED OFF THE DESK!'), { name: f.p2Name });
      } else {
        title = T('rs.lose_title', 'DEFEATED!');
        sub = fill(T('rs.sub_lost', '{name} KNOCKED YOU OFF THE DESK!'), { name: f.p2Name });
        icon = 'heart_broken';
      }
      const hist = Array.isArray(data.roundHistory) ? data.roundHistory : [];
      const last = hist[hist.length - 1];
      if (last && last.reason === 'TIME_OUT') {
        sub = fill(T('rs.sub_time', '{name} ran out of time!'), { name: loser });
        icon = 'timer_off';
      }
      if (DOM['rs-title']) DOM['rs-title'].textContent = title;
      if (DOM['rs-sub-text']) DOM['rs-sub-text'].textContent = sub.toUpperCase();
      if (DOM['rs-sub-icon']) DOM['rs-sub-icon'].textContent = icon;
      if (DOM['rs-sfx-a']) DOM['rs-sfx-a'].textContent = (isWin || is2P) ? 'DHISHUM!' : 'OUCH!';
      if (DOM['rs-sfx-b']) DOM['rs-sfx-b'].textContent = (isWin || is2P) ? 'KABOOM!' : 'THUD!';

      // Scoreboard
      const setImg = (img, srcUrl) => { if (img && srcUrl) { img.src = srcUrl; img.style.visibility = ''; } };
      setImg(DOM['rs-p1-avatar'], f.p1Avatar);
      setImg(DOM['rs-p2-avatar'], f.p2Avatar);
      if (DOM['rs-p1-name']) DOM['rs-p1-name'].textContent = f.p1Name;
      if (DOM['rs-p2-name']) DOM['rs-p2-name'].textContent = f.p2Name;
      if (DOM['rs-p1-pen']) DOM['rs-p1-pen'].textContent = f.p1Pen;
      if (DOM['rs-p2-pen']) DOM['rs-p2-pen'].textContent = f.p2Pen;
      if (DOM['rs-p1']) DOM['rs-p1'].classList.toggle('is-winner', isWin);
      if (DOM['rs-p2']) {
        DOM['rs-p2'].classList.toggle('is-winner', !isWin);
        DOM['rs-p2'].classList.toggle('is-icon', f.p2Icon || !f.p2Avatar);
      }
      if (DOM['rs-score']) DOM['rs-score'].textContent = `${p1Score} - ${p2Score}`;

      // Phase A: Stage Stars + Hint + Milestone XP
      if (DOM['rs-stars-card']) {
        if (is2P) {
          DOM['rs-stars-card'].hidden = true;
        } else {
          DOM['rs-stars-card'].hidden = false;
          const starsEarned = Number(prog.stageStarsEarned != null ? prog.stageStarsEarned : 0);
          const bestStars = Number(prog.stageBestStars != null ? prog.stageBestStars : starsEarned);
          const displayStars = Math.max(starsEarned, bestStars);
          const totalStars = Number(prog.totalStars != null ? prog.totalStars : 0);

          if (DOM['rs-stars-icons']) {
            let sHtml = '';
            for (let k = 1; k <= 3; k++) {
              sHtml += `<span class="pf-icon ${k <= displayStars ? '' : 'is-off'}" aria-hidden="true">star</span>`;
            }
            DOM['rs-stars-icons'].innerHTML = sHtml;
          }
          if (DOM['rs-stars-total']) {
            DOM['rs-stars-total'].textContent = `${totalStars} / 33 ★`;
          }
          if (DOM['rs-stars-hint']) {
            const lang = (typeof window.getGameLanguage === 'function' && window.getGameLanguage()) || 'english';
            const hints = {
              english: [
                'Win = 1★ • 3-0 = 2★ • Hard 3-0 = 3★',
                'Win 3-0 (no rounds lost) for 2nd star!',
                'Win 3-0 on HARD difficulty for 3rd star!',
                'PERFECT 3/3 ★ — STAGE MASTERED!'
              ],
              hinglish: [
                'Jeet = 1★ • 3-0 = 2★ • Hard 3-0 = 3★',
                '2nd star ke liye ek bhi round mat haaro (3-0)!',
                '3rd star ke liye HARD par 3-0 karo!',
                'PERFECT 3/3 ★ — STAGE MASTERED!'
              ],
              hindi: [
                'जीत = 1★ • 3-0 = 2★ • हार्ड 3-0 = 3★',
                'दूसरे स्टार के लिए बिना राउंड हारे 3-0 से जीतें!',
                'तीसरे स्टार के लिए HARD पर 3-0 से जीतें!',
                'शानदार 3/3 ★ — स्टेज मास्टर!'
              ]
            };
            const pack = hints[lang] || hints.english;
            DOM['rs-stars-hint'].textContent = pack[Math.min(3, Math.max(0, displayStars))];
          }
          if (DOM['rs-stars-milestone']) {
            const msList = Array.isArray(prog.newStarMilestones) ? prog.newStarMilestones : [];
            if (msList.length > 0) {
              const latest = msList[msList.length - 1];
              DOM['rs-stars-milestone'].hidden = false;
              DOM['rs-stars-milestone'].textContent = `★ ${latest.stars} STARS MILESTONE: +${latest.xp} BONUS XP!`;
            } else {
              DOM['rs-stars-milestone'].hidden = true;
            }
          }
        }
      }

      // Phase B: Rival Reaction Speech Bubble
      if (DOM['rs-rival-bubble']) {
        const line = (!is2P && typeof window.pfRivalDialogue === 'function')
          ? window.pfRivalDialogue(f.stage, isWin ? 'win' : 'lose')
          : '';
        if (!is2P && line) {
          DOM['rs-rival-bubble'].hidden = false;
          if (DOM['rs-rival-bubble-name']) DOM['rs-rival-bubble-name'].textContent = f.p2Name;
          if (DOM['rs-rival-bubble-line']) DOM['rs-rival-bubble-line'].textContent = `"${line}"`;
          if (DOM['rs-rival-bubble-ava']) {
            const avaSrc = f.p2Avatar || (typeof window.pfRivalAvatar === 'function' ? window.pfRivalAvatar(f.stage) : '');
            if (avaSrc) DOM['rs-rival-bubble-ava'].src = avaSrc;
          }
        } else {
          DOM['rs-rival-bubble'].hidden = true;
        }
      }

      // Phase B: Stage 11 Champion Ending Card
      if (DOM['rs-champion-card']) {
        DOM['rs-champion-card'].hidden = !(!is2P && isWin && Number(f.stage) >= 11);
      }

      // Round log
      if (DOM['rs-rounds']) {
        const rounds = Array.isArray(data.roundHistory) ? data.roundHistory : [];
        DOM['rs-rounds'].innerHTML = rounds.length ? rounds.map((r, i) => {
          const winner = (r && r.winner) || r;
          const p1Won = winner === 'player';
          const timed = r && r.reason === 'TIME_OUT';
          let line;
          if (timed) {
            line = fill(T('rs.r_time', '{name} ran out of time'), { name: p1Won ? f.p2Name : f.p1Name });
          } else {
            line = fill(T('rs.r_ko', '{winner} knocked {loser} off'), { winner: p1Won ? f.p1Name : f.p2Name, loser: p1Won ? f.p2Name : f.p1Name });
          }
          const tag = is2P ? (p1Won ? 'P1' : 'P2') : (p1Won ? T('rs.won', 'WON') : T('rs.lost', 'LOST'));
          return `<li class="rs-round"><span class="rs-round__no">R${(r && r.round) || i + 1}</span>` +
            `<span class="rs-round__txt">${esc(line)}</span>` +
            (timed ? '<span class="rs-round__time pf-icon" aria-hidden="true">timer_off</span>' : '') +
            `<span class="rs-round__tag rs-label ${p1Won ? 'is-p1' : 'is-p2'}">${esc(tag)}</span></li>`;
        }).join('') : `<li class="rs-rounds__empty">${esc(T('rs.no_rounds', 'No rounds recorded.'))}</li>`;
      }

      // Loot / progress
      const earned = prog.earnedXp || 0;
      if (DOM['rs-xp']) DOM['rs-xp'].textContent = `+${earned} XP`;
      const li = prog.levelInfo || {};
      const level = li.level || levelFromXp(prog.totalXp || 0);
      const rankLine = `${T('rs.lvl', 'LVL')} ${level} • ${rankTitle(level)}`;
      if (DOM['rs-rank']) DOM['rs-rank'].textContent = rankLine;
      const isMax = !li.nextLevelMinXp || li.nextLevelMinXp <= li.levelMinXp;
      if (DOM['rs-xp-text']) {
        DOM['rs-xp-text'].textContent = isMax
          ? T('rs.max', 'MAX RANK')
          : `${(li.currentXp || 0) - (li.levelMinXp || 0)} / ${li.nextLevelMinXp - (li.levelMinXp || 0)} XP`;
      }
      if (DOM['rs-xp-fill']) {
        const pct = Math.round(Math.max(0, Math.min(1, li.progress != null ? li.progress : 1)) * 100);
        DOM['rs-xp-fill'].style.width = '0%';
        requestAnimationFrame(() => requestAnimationFrame(() => { if (DOM['rs-xp-fill']) DOM['rs-xp-fill'].style.width = pct + '%'; }));
      }
      const levelUp = this._isLevelUp(prog) || !!data.forcePromotion;
      if (DOM['rs-levelup']) DOM['rs-levelup'].hidden = !levelUp;
      if (DOM['rs-levelup-name']) DOM['rs-levelup-name'].textContent = rankLine;
      if (DOM['rs-streak']) DOM['rs-streak'].textContent = String(prog.winStreak != null ? prog.winStreak : 0);
      if (DOM['rs-record']) DOM['rs-record'].textContent = `${prog.matchesWon || 0} / ${prog.matchesPlayed || 0}`;

      const badges = Array.isArray(prog.newBadges) ? prog.newBadges : [];
      if (DOM['rs-badges']) DOM['rs-badges'].hidden = badges.length === 0;
      if (DOM['rs-badges-list']) {
        DOM['rs-badges-list'].innerHTML = badges.map(b => {
          const info = (typeof window.pfBadgeInfo === 'function' && window.pfBadgeInfo(b.id)) || { icon: b.icon, title: b.title, sub: '', tone: 'mustard' };
          return `<div class="rs-badge"><span class="rs-badge__icon is-${esc(info.tone || 'mustard')}" aria-hidden="true">${esc(info.icon || '🏅')}</span>` +
            `<div class="rs-badge__txt"><strong>${esc(info.title || b.id)}</strong><span>${esc(info.sub || '')}</span></div></div>`;
        }).join('');
      }

      // Buttons
      const next = DOM['result-btn-next'];
      const nextText = DOM['result-btn-next-text'];
      const canNext = !is2P && isWin;
      if (next) {
        next.style.display = canNext ? 'flex' : 'none';
        if (canNext && nextText) {
          if (f.stage >= 11) {
            nextText.textContent = T('rs.to_gauntlet', 'GAUNTLET');
          } else {
            const opp = typeof window.pfCampaignOpponent === 'function' ? window.pfCampaignOpponent(f.stage + 1) : null;
            nextText.textContent = opp && opp.name
              ? fill(T('rs.next_named', 'NEXT: {name}'), { name: opp.name })
              : T('rs.next', 'NEXT RIVAL');
          }
        }
      }
      if (DOM['result-btn-rematch']) DOM['result-btn-rematch'].classList.toggle('rs-btn--go', !canNext);
      if (DOM['result-btn-rematch-text']) {
        DOM['result-btn-rematch-text'].textContent = (!is2P && !isWin) ? T('rs.rematch_lost', 'RUN IT BACK') : T('rs.rematch', 'REMATCH');
      }
    },

    clearPendingAudioTimers: function () {
      if (this._levelUpTimer) { clearTimeout(this._levelUpTimer); this._levelUpTimer = null; }
      if (this._badgeTimer) { clearTimeout(this._badgeTimer); this._badgeTimer = null; }
    },

    hide: function () {
      this.clearPendingAudioTimers();
      if (!DOM.overlay) cacheDOM();
      if (!DOM.overlay) return;
      DOM.overlay.classList.add('result-dismissed');
      state.visible = false;
      setTimeout(() => {
        if (!state.visible && DOM.overlay) DOM.overlay.style.display = 'none';
      }, 300);
    },

    rematch: function () {
      this.hide();
      setTimeout(() => {
        if (window.gameEngine) window.gameEngine.resetSandbox();
        if (window.AudioManager) window.AudioManager.startArenaAmbience();
        if (window.hudController) {
          window.hudController.show();
          window.hudController.updateScore(0, 0, 3);
          window.hudController.setTurn('P1');
        }
      }, 150);
    },

    nextOpponent: function () {
      this.hide();
      setTimeout(() => {
        const save = readSave();
        const progression = save.progression || {};
        const currentStage = (window.gameEngine && window.gameEngine.currentStageId) || progression.currentStageId || 1;
        if (currentStage >= 11) {
          if (window.pfNavigate) window.pfNavigate('gauntlet');
          else if (window.showCampaignMap) window.showCampaignMap();
          else if (window.showMainMenu) window.showMainMenu();
          return;
        }
        if (typeof window.launchStageMatch === 'function') window.launchStageMatch(currentStage + 1);
        else if (window.showCampaignMap) window.showCampaignMap();
      }, 150);
    },

    openHonors: function () {
      this.hide();
      setTimeout(() => {
        if (window.pfNavigate) window.pfNavigate('honors');
        else if (window.showTrophyCabinet) window.showTrophyCabinet('trophies');
      }, 150);
    },

    returnToHub: function () {
      this.hide();
      setTimeout(() => {
        if (window.showMainMenu) window.showMainMenu();
      }, 150);
    },

    onLanguageChange: function () {
      if (!cacheDOM()) return;
      if (state.visible && state.matchData) this.render();
    }
  };

  window.matchResultController = matchResultController;
})();
