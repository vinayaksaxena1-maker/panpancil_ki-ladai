/**
 * js/trophy_cabinet.js — Redesign Screen 5: Honors (badges) + Settings controller
 * Stitch 04 "Stealth Badges" layout, Gully Manga Gauntlet dark comic. School wording removed.
 *
 * - 16 badge cards. Badge IDs match js/progression.js (locked file), which is what unlocks them.
 * - Unlocked / locked filter, mastery meter, tier, player card (real stats from the save).
 * - Settings: language pack, SFX / ambience volume, fight rules, reset progress.
 * Reads penfight_save_v2 directly. 100% offline.
 */
(function initTrophyCabinetController() {
  // tone: mustard | teal | red. rarity: common | rare | epic | legend.
  // progress(save) → [current, target] for locked badges where the save can show it.
  const stageProg = target => s => [Math.max(0, ((s.progression && s.progression.highestStageUnlocked) || 1) - 1), target];
  const BADGES_METADATA = [
    { id: "FIRST_BLOOD", icon: "🩸", tone: "mustard", rarity: "common",
      title: "First Blood", sub: "The opening win",
      desc: "Knocked your first rival pen off the desk and took the match.",
      how: "Win any match" },
    { id: "CLEAN_SWEEP", icon: "🧹", tone: "teal", rarity: "rare",
      title: "Whitewash", sub: "3–0, no mercy",
      desc: "Took every single round. The rival never got on the board.",
      how: "Win a match 3–0" },
    { id: "COMEBACK_HERO", icon: "🔄", tone: "red", rarity: "epic",
      title: "The Palatwar", sub: "0–2 down, 3–2 up",
      desc: "Lost the first two rounds, then won the next three in a row.",
      how: "Win 3–2 after losing the first 2 rounds" },
    { id: "EDGE_SURVIVOR", icon: "🧗", tone: "teal", rarity: "rare",
      title: "Edge Walker", sub: "Saved on the cliff",
      desc: "Your pen hung on at the very edge of the desk and still won the round.",
      how: "Survive on the desk edge and win" },
    { id: "HARD_CHAMPION", icon: "🥇", tone: "mustard", rarity: "epic",
      title: "Bot Breaker", sub: "Beat the Hard bot",
      desc: "Out-flicked the toughest bot setting in the game.",
      how: "Win a match on Hard" },
    { id: "HEAVY_KNOCKOUT", icon: "💥", tone: "red", rarity: "common",
      title: "Heavy Hitter", sub: "Big pen, big blast",
      desc: "Smashed a rival off the desk with a heavyweight pen.",
      how: "Win using Trimax or Nataraj 621" },
    { id: "IRON_DEFENSE", icon: "🛡️", tone: "teal", rarity: "rare",
      title: "Iron Wall", sub: "Never fell once",
      desc: "Your pen did not leave the desk in any round of the match.",
      how: "Win without your pen ever falling off" },
    { id: "MONITOR_DETHRONED", icon: "🎯", tone: "mustard", rarity: "common",
      title: "Rising Rival", sub: "Gauntlet stage 3 cleared",
      desc: "Beat Aditya and broke into the Gauntlet for real.",
      how: "Win Gauntlet stage 3", progress: stageProg(3) },
    { id: "INTERSECTION_HERO", icon: "⚔️", tone: "teal", rarity: "rare",
      title: "Halfway Hero", sub: "Gauntlet stage 6 cleared",
      desc: "Six rivals down. The Gauntlet is starting to fear your flick.",
      how: "Win Gauntlet stage 6", progress: stageProg(6) },
    { id: "SENIOR_SLAYER", icon: "⚡", tone: "red", rarity: "epic",
      title: "Giant Slayer", sub: "Gauntlet stage 9 cleared",
      desc: "Took down one of the heaviest hitters on the path.",
      how: "Win Gauntlet stage 9", progress: stageProg(9) },
    { id: "SCHOOL_LEGEND", icon: "👑", tone: "mustard", rarity: "legend",
      title: "Desk Legend", sub: "Final boss defeated",
      desc: "Cleared all 11 Gauntlet stages and beat Dev in the final.",
      how: "Win Gauntlet stage 11", progress: stageProg(11) },
    { id: "SPIN_MASTER", icon: "🌪️", tone: "teal", rarity: "rare",
      title: "Cut-Shot Master", sub: "Curved the flick",
      desc: "Won a match with a spinning flick that bent around the desk.",
      how: "Win with a spin flick" },
    { id: "SWIFT_FINISH", icon: "⏱️", tone: "red", rarity: "epic",
      title: "Speed Duel", sub: "Done in 6 flicks",
      desc: "Finished the whole match before the rival could settle in.",
      how: "Win a match in 6 flicks or fewer" },
    { id: "PERFECT_STREAK", icon: "🔥", tone: "red", rarity: "epic",
      title: "On Fire", sub: "5 wins in a row",
      desc: "Five straight wins without a single loss in between.",
      how: "Win 5 matches in a row",
      progress: s => [Math.min(5, (s.progression && (s.progression.highestWinStreak || s.progression.winStreak)) || 0), 5] },
    { id: "DUAL_WARRIOR", icon: "👥", tone: "teal", rarity: "common",
      title: "Dost Duel", sub: "Friends on one phone",
      desc: "Passed the phone around and fought your friends face to face.",
      how: "Play 3 Friend Duel matches",
      progress: s => [Math.min(3, (s.progression && s.progression.passAndPlayCount) || 0), 3] },
    { id: "COLLECTOR", icon: "🧰", tone: "mustard", rarity: "legend",
      title: "Full Pouch", sub: "Fought with all 6 pens",
      desc: "Took every pen in the pouch into a real fight.",
      how: "Play a match with each of the 6 pens",
      progress: s => [Math.min(6, ((s.progression && s.progression.pensUsed) || []).length), 6] }
  ];

  // Tier by badge count: [min badges, key, English fallback]
  const TIERS = [
    [0, 'rookie', 'ROOKIE'],
    [3, 'contender', 'CONTENDER'],
    [7, 'gully_don', 'GULLY DON'],
    [11, 'desk_boss', 'DESK BOSS'],
    [16, 'legend', 'LEGEND']
  ];

  const state = { visible: false, currentTab: 'trophies', filter: 'all' };
  const DOM = {};

  const T = (k, fb) => (typeof window.t === 'function' && window.t(k) && window.t(k) !== k) ? window.t(k) : fb;
  const fmt = (s, vars) => String(s).replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function cacheDOM() {
    DOM.overlay = document.getElementById('trophy-cabinet-overlay');
    if (!DOM.overlay) return false;
    const $ = id => document.getElementById(id);
    DOM.scroll = $('hb-scroll');
    DOM.tabTrophiesBtn = $('cabinet-tab-trophies-btn');
    DOM.tabSettingsBtn = $('cabinet-tab-settings-btn');
    DOM.viewTrophies = $('cabinet-view-trophies');
    DOM.viewSettings = $('cabinet-view-settings');
    DOM.pinGrid = $('cabinet-pin-grid');
    DOM.pinsCountHeader = $('cabinet-pins-count-header');
    DOM.pinsCountTab = $('cabinet-pins-count-tab');
    DOM.currentRank = $('cabinet-current-rank');
    DOM.studentName = $('cabinet-student-name');
    DOM.sfxSlider = $('setting-sfx-slider');
    DOM.sfxVal = $('setting-sfx-val');
    DOM.ambianceSlider = $('setting-ambiance-slider');
    DOM.ambianceVal = $('setting-ambiance-val');
    DOM.ambianceToggle = $('setting-ambiance-toggle');
    DOM.toast = $('hb-toast');
    DOM.toastText = $('hb-toast-text');
    return true;
  }

  function readSave() {
    try { return JSON.parse(localStorage.getItem('penfight_save_v2') || '{}') || {}; } catch (e) { return {}; }
  }

  function getUnlockedBadgeIds(save) {
    const s = save || readSave();
    const unlocked = new Set();
    const saved = (s.progression && (s.progression.unlockedBadges || s.progression.badges)) || [];
    if (Array.isArray(saved)) saved.forEach(id => unlocked.add(id));
    return unlocked;
  }

  function tierFor(count) {
    let cur = TIERS[0], next = null;
    for (let i = 0; i < TIERS.length; i++) {
      if (count >= TIERS[i][0]) { cur = TIERS[i]; next = TIERS[i + 1] || null; }
    }
    return { cur, next };
  }

  function badgeText(b) {
    const k = 'hb.b.' + b.id + '.';
    return {
      title: T(k + 't', b.title), sub: T(k + 's', b.sub),
      desc: T(k + 'd', b.desc), how: T(k + 'h', b.how)
    };
  }

  const trophyCabinetController = {
    show: function(initialTab = 'trophies') {
      if (!cacheDOM()) return;
      state.visible = true;
      if (window.hudController) window.hudController.hide();
      if (window.matchResultController) window.matchResultController.hide();

      this.render();
      this.hydrateAudioSettings();
      this.switchTab(initialTab);

      DOM.overlay.style.display = 'flex';
      if (typeof window.translateDOM === 'function') window.translateDOM(DOM.overlay);
      requestAnimationFrame(() => DOM.overlay.classList.remove('cabinet-dismissed'));
    },

    // skipMenu: true when pfNavigate is moving to another screen (it opens the target itself)
    hide: function(skipMenu) {
      if (!cacheDOM()) return;
      if (!skipMenu && typeof window.showMainMenu === 'function') window.showMainMenu();
      DOM.overlay.classList.add('cabinet-dismissed');
      setTimeout(() => {
        DOM.overlay.style.display = 'none';
        state.visible = false;
      }, 250);
    },

    switchTab: function(tab) {
      if (!cacheDOM()) return;
      state.currentTab = tab === 'settings' ? 'settings' : 'trophies';
      const isSet = state.currentTab === 'settings';
      if (DOM.tabTrophiesBtn) { DOM.tabTrophiesBtn.classList.toggle('is-active', !isSet); DOM.tabTrophiesBtn.setAttribute('aria-selected', String(!isSet)); }
      if (DOM.tabSettingsBtn) { DOM.tabSettingsBtn.classList.toggle('is-active', isSet); DOM.tabSettingsBtn.setAttribute('aria-selected', String(isSet)); }
      if (DOM.viewTrophies) DOM.viewTrophies.style.display = isSet ? 'none' : '';
      if (DOM.viewSettings) DOM.viewSettings.style.display = isSet ? '' : 'none';
      if (DOM.scroll) DOM.scroll.scrollTop = 0;
    },

    setFilter: function(f) {
      state.filter = ['all', 'unlocked', 'locked'].includes(f) ? f : 'all';
      this.renderPinGrid();
    },

    render: function() {
      this.hydrateProfile();
      this.renderPinGrid();
    },

    hydrateProfile: function() {
      const save = readSave();
      const prog = save.progression || {};
      const profile = save.profile || {};
      const unlocked = getUnlockedBadgeIds(save);
      const n = unlocked.size, total = BADGES_METADATA.length;
      const $ = id => document.getElementById(id);
      const set = (id, v) => { const el = $(id); if (el) el.textContent = v; };

      set('hb-mastery-pct', Math.round((n / total) * 100) + '%');
      set('hb-title-sticker', `${n}/${total}`);
      if (DOM.pinsCountHeader) DOM.pinsCountHeader.textContent = `${n} / ${total}`;
      if (DOM.pinsCountTab) DOM.pinsCountTab.textContent = `${T('hb.tab_badges', 'BADGES')} (${n}/${total})`;

      const { cur, next } = tierFor(n);
      const tierName = T('hb.tiers.' + cur[1], cur[2]);
      if (DOM.currentRank) DOM.currentRank.textContent = tierName;
      set('hb-pass-stamp', tierName);
      set('hb-next-tier', next
        ? fmt(T('hb.next_tier', '{n} MORE → {tier}'), { n: next[0] - n, tier: T('hb.tiers.' + next[1], next[2]) })
        : T('hb.maxed', 'ALL BADGES EARNED'));

      // 16-segment meter, coloured by each unlocked badge's tone
      const meter = $('hb-meter');
      if (meter) {
        meter.innerHTML = BADGES_METADATA.map((b, i) => {
          const on = i < n;
          const tone = on ? BADGES_METADATA.filter(x => unlocked.has(x.id))[i] : null;
          return `<span class="${on ? 'is-on' : ''}${tone && tone.tone !== 'mustard' ? ' is-' + tone.tone : ''}"></span>`;
        }).join('');
      }

      if (DOM.studentName) DOM.studentName.textContent = String(profile.name || T('hb.player', 'PLAYER')).toUpperCase();
      set('hb-stat-duels', prog.matchesPlayed || 0);
      set('hb-stat-wins', prog.matchesWon || 0);
      set('hb-stat-streak', prog.highestWinStreak || 0);

      set('hb-count-all', total);
      set('hb-count-unlocked', n);
      set('hb-count-locked', total - n);
      document.querySelectorAll('[data-hb-filter]').forEach(btn => {
        const on = btn.getAttribute('data-hb-filter') === state.filter;
        btn.classList.toggle('is-active', on);
        btn.setAttribute('aria-selected', String(on));
      });
    },

    renderPinGrid: function() {
      if (!DOM.pinGrid && !cacheDOM()) return;
      if (!DOM.pinGrid) return;
      const save = readSave();
      const unlocked = getUnlockedBadgeIds(save);
      this.hydrateProfile();

      const list = BADGES_METADATA.filter(b => {
        const on = unlocked.has(b.id);
        return state.filter === 'all' || (state.filter === 'unlocked' ? on : !on);
      });

      if (!list.length) {
        DOM.pinGrid.innerHTML = `<div class="hb-empty">${esc(state.filter === 'unlocked'
          ? T('hb.empty_unlocked', 'No badges yet. Win a match to earn your first one!')
          : T('hb.empty_locked', 'Every badge unlocked. Legend!'))}</div>`;
        return;
      }

      const rarityLabel = r => T('hb.rarity.' + r, r.toUpperCase());
      DOM.pinGrid.innerHTML = list.map(b => {
        const on = unlocked.has(b.id);
        const tx = badgeText(b);
        const toneCls = on && b.tone !== 'mustard' ? ' is-' + b.tone : '';
        let lower;
        if (on) {
          lower = `<div class="hb-perk"><span class="pf-icon" aria-hidden="true">military_tech</span><span style="min-width:0">
              <span class="hb-perk__k hq-label">${esc(T('hb.earned_by', 'EARNED BY'))}</span>
              <span class="hb-perk__v">${esc(tx.how)}</span></span></div>`;
        } else {
          const p = b.progress ? b.progress(save) : null;
          const pct = p ? Math.max(0, Math.min(100, Math.round((p[0] / p[1]) * 100))) : 0;
          lower = `<div class="hb-prog"><div class="hb-prog__row hq-label">
              <span>${esc(T('hb.how', 'HOW TO EARN'))}: ${esc(tx.how)}</span>
              ${p ? `<span>${p[0]} / ${p[1]}</span>` : ''}</div>
              ${p ? `<div class="hb-prog__bar"><i style="width:${pct}%"></i></div>` : ''}</div>`;
        }
        return `
          <article class="hb-card${toneCls}${on ? '' : ' is-locked'}" data-status="${on ? 'unlocked' : 'locked'}" data-badge="${b.id}">
            ${on ? '' : `<span class="hb-lock hq-label"><span class="pf-icon" aria-hidden="true">lock</span>${esc(T('hb.locked', 'LOCKED'))}</span>`}
            <div class="hb-card__top">
              <div class="hb-emblem" aria-hidden="true">${b.icon}${on ? '<span class="hb-emblem__check"><span class="pf-icon">check</span></span>' : ''}</div>
              <div class="hb-card__info">
                <div class="hb-card__titlerow">
                  <span class="hb-card__title">${esc(tx.title)}</span>
                  ${on ? `<span class="hb-rarity hq-label">${esc(rarityLabel(b.rarity))}</span>` : ''}
                </div>
                <span class="hb-card__sub hq-label">${esc(tx.sub)}</span>
                <p class="hb-card__desc">${esc(tx.desc)}</p>
              </div>
            </div>
            ${lower}
          </article>`;
      }).join('');
    },

    copyStats: function() {
      const save = readSave();
      const prog = save.progression || {};
      const n = getUnlockedBadgeIds(save).size;
      const name = (save.profile && save.profile.name) || 'Player';
      const tier = tierFor(n).cur;
      const text = `PEN FIGHT: DESK WARS\n${name} • ${T('hb.tiers.' + tier[1], tier[2])}\n` +
        `${T('hb.duels', 'DUELS')}: ${prog.matchesPlayed || 0} | ${T('hb.wins', 'WINS')}: ${prog.matchesWon || 0} | ` +
        `${T('hb.streak', 'BEST STREAK')}: ${prog.highestWinStreak || 0}\n${T('hb.badges_word', 'Badges')}: ${n}/${BADGES_METADATA.length}`;
      const done = ok => this.toast(ok ? T('hb.copied', 'Stats copied! Paste them anywhere.') : T('hb.copy_fail', 'Could not copy on this device.'));
      const fallback = () => {
        try {
          const ta = document.createElement('textarea');
          ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
          document.body.appendChild(ta); ta.select();
          const ok = document.execCommand('copy');
          document.body.removeChild(ta);
          done(ok);
        } catch (e) { done(false); }
      };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(() => done(true), fallback);
      } else {
        fallback();
      }
    },

    toast: function(msg) {
      if (!cacheDOM() || !DOM.toast) return;
      if (DOM.toastText) DOM.toastText.textContent = msg;
      DOM.toast.classList.add('is-show');
      clearTimeout(state.toastTimer);
      state.toastTimer = setTimeout(() => DOM.toast.classList.remove('is-show'), 2200);
    },

    testSound: function() {
      if (window.AudioManager) {
        if (!window.AudioManager.soundEnabled) {
          // Muted (Pause menu or the ALL SOUND switch): say so instead of playing nothing
          this.toast(T('hb.s_muted', 'Sound is OFF - turn on ALL SOUND first'));
          return;
        }
        window.AudioManager.playImpact(1.2);
      } else {
        try {
          const ctx = new (window.AudioContext || window.webkitAudioContext)();
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(320, ctx.currentTime);
          osc.frequency.exponentialRampToValueAtTime(80, ctx.currentTime + 0.08);
          gain.gain.setValueAtTime(0.5, ctx.currentTime);
          gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.08);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.onended = () => { if (ctx.close) ctx.close().catch(() => {}); };
          osc.start();
          osc.stop(ctx.currentTime + 0.09);
        } catch (e) {}
      }
    },

    hydrateAudioSettings: function() {
      const sfx = window.AudioManager ? Math.round(window.AudioManager.sfxVolume * 100) : 100;
      const amb = window.AudioManager ? Math.round(window.AudioManager.ambianceVolume * 100) : 45;
      if (DOM.sfxSlider) DOM.sfxSlider.value = sfx;
      if (DOM.sfxVal) DOM.sfxVal.textContent = `${sfx}%`;
      if (DOM.ambianceSlider) DOM.ambianceSlider.value = amb;
      if (DOM.ambianceVal) DOM.ambianceVal.textContent = `${amb}%`;
      if (DOM.ambianceToggle) DOM.ambianceToggle.setAttribute('aria-pressed', String(amb > 0));
      const master = document.getElementById('setting-sound-toggle');
      if (master) master.setAttribute('aria-pressed', String(!window.AudioManager || window.AudioManager.soundEnabled));
    },

    updateAudioSetting: function(type, val) {
      if (type === 'sfx') {
        if (DOM.sfxVal) DOM.sfxVal.textContent = `${val}%`;
        if (window.AudioManager) window.AudioManager.setSFXVolume(val);
      }
      if (type === 'ambiance') {
        if (DOM.ambianceVal) DOM.ambianceVal.textContent = `${val}%`;
        if (DOM.ambianceToggle) DOM.ambianceToggle.setAttribute('aria-pressed', String(Number(val) > 0));
        if (window.AudioManager) window.AudioManager.setAmbianceVolume(val);
      }
      try {
        const raw = localStorage.getItem('penfight_save_v2');
        const save = raw ? JSON.parse(raw) : {};
        if (!save.settings) save.settings = {};
        if (type === 'sfx') save.settings.sfxVolume = Number(val);
        if (type === 'ambiance') save.settings.ambianceVolume = Number(val);
        localStorage.setItem('penfight_save_v2', JSON.stringify(save));
      } catch (e) {}
    },

    resetCareerData: function() {
      const confirmed = confirm(T('hb.reset_confirm', '⚠️ RESET ALL PROGRESS?\n\nYour XP, badges, unlocked pens, Gauntlet progress, Arcade levels and stars, Daily streak and rewards will be deleted. This cannot be undone.'));
      if (!confirmed) return;
      // Everything the player has earned: Story, Arcade, Daily streak, rewards/achievements/game prefs,
      // and the old v1 Story save (storage.js would otherwise rebuild XP and badges from it on the next load).
      // Kept: the "how to play seen" flag and one-time migration flags (not progress).
      ['penfight_save_v2', 'penfight_arcade_v1', 'penfight_daily_v1', 'penfight_extras_v1', 'penfight_career_v1'].forEach((k) => {
        try { localStorage.removeItem(k); } catch (e) {}
      });
      if (window.gameEngine && typeof window.gameEngine.clearAllData === 'function') {
        window.gameEngine.clearAllData();
      }
      alert(T('hb.reset_done', '✅ Progress reset. The game will restart now.'));
      window.location.reload();
    },

    onLanguageChange: function() {
      if (!cacheDOM()) return;
      if (DOM.overlay.style.display !== 'none') this.render();
    }
  };

  window.trophyCabinetController = trophyCabinetController;
  // Shared with the Match Result screen: school-free, translated badge info by progression.js badge id
  window.pfBadgeInfo = function(id) {
    const b = BADGES_METADATA.find(x => x.id === id);
    if (!b) return null;
    const tx = badgeText(b);
    return { icon: b.icon, tone: b.tone, title: tx.title, sub: tx.sub };
  };

  // Global helpers for inline onclick/oninput
  window.showTrophyCabinet = tab => trophyCabinetController.show(tab);
  window.hideTrophyCabinet = skipMenu => trophyCabinetController.hide(skipMenu);
  window.switchDeskTab = tab => trophyCabinetController.switchTab(tab);
  window.setHonorFilter = f => trophyCabinetController.setFilter(f);
  window.copyHonorCard = () => trophyCabinetController.copyStats();
  window.playClashSample = () => trophyCabinetController.testSound();
  window.updateSFX = v => trophyCabinetController.updateAudioSetting('sfx', v);
  window.updateAmbiance = v => trophyCabinetController.updateAudioSetting('ambiance', v);
  window.confirmResetProgress = () => trophyCabinetController.resetCareerData();
  // ALL SOUND master switch: the same setting as the Pause menu sound toggle (settings.soundEnabled)
  window.toggleMasterSound = function(btn) {
    const on = !(window.AudioManager ? window.AudioManager.soundEnabled : true);
    if (window.AudioManager) window.AudioManager.setSoundEnabled(on);
    try {
      const raw = localStorage.getItem('penfight_save_v2');
      const save = raw ? JSON.parse(raw) : {};
      if (!save.settings) save.settings = {};
      save.settings.soundEnabled = on;
      localStorage.setItem('penfight_save_v2', JSON.stringify(save));
    } catch (e) {}
    if (btn) btn.setAttribute('aria-pressed', String(on));
    const pauseToggle = document.getElementById('pause-sfx-toggle');
    if (pauseToggle) pauseToggle.setAttribute('data-state', on ? 'on' : 'off');
  };
  // Ambience on/off: off sets volume 0, on restores the slider value (default 45 if the slider is at 0)
  window.toggleSwitch = function(btn) {
    if (!btn) return;
    const turnOn = btn.getAttribute('aria-pressed') !== 'true';
    const slider = document.getElementById('setting-ambiance-slider');
    let vol = 0;
    if (turnOn) {
      vol = Number(slider && slider.value) || 45;
      if (slider) slider.value = vol;
    }
    trophyCabinetController.updateAudioSetting('ambiance', vol);
    if (!turnOn && slider) slider.value = 0;
    btn.setAttribute('aria-pressed', String(turnOn));
  };
})();
