// js/audio_manager.js - Central Sound & Ambience Manager for Pen Fight: Desk Wars
// Manages 100% offline audio pooling, dynamic velocity scaling, arena ambience, and synth fallbacks

import { audioSynth } from './audio_synth.js?v=e5';

// Gapless looping on WebAudio, with the few <audio> members the manager and hud.js use
// (volume, paused, play(), pause(), currentTime). An <audio loop> element leaves a gap at every loop
// on Android Chrome: on the Redmi Note 6 Pro video the hum cut out for 0.15-0.5 s every 8.2 s.
class WebAudioLoop {
  constructor(getSamples) {
    this._getSamples = getSamples;
    this._buffer = null;
    this._source = null;
    this._gain = null;
    this._volume = 1;
    this.paused = true;
    this.src = 'generated:arena-hum';
  }

  get volume() { return this._volume; }
  set volume(v) {
    this._volume = v;
    const ctx = audioSynth.ctx;
    // short glide, so ducking does not click
    if (this._gain && ctx) this._gain.gain.setTargetAtTime(v, ctx.currentTime, 0.04);
  }

  get currentTime() { return 0; }
  set currentTime(_) {}

  play() {
    const ctx = audioSynth.init();
    if (!ctx) return Promise.reject(new Error('WebAudio unavailable'));
    if (!this.paused) return Promise.resolve();
    if (!this._buffer) {
      const { rate, data } = this._getSamples();
      this._buffer = ctx.createBuffer(1, data.length, rate);
      this._buffer.copyToChannel(data, 0);
    }
    if (!this._gain) {
      this._gain = ctx.createGain();
      this._gain.connect(ctx.destination);   // not through the SFX master: it has its own volume
    }
    const g = this._gain.gain;
    g.cancelScheduledValues(ctx.currentTime);
    g.setValueAtTime(0, ctx.currentTime);
    g.linearRampToValueAtTime(this._volume, ctx.currentTime + 0.3);
    const s = ctx.createBufferSource();
    s.buffer = this._buffer;
    s.loop = true;
    s.connect(this._gain);
    s.start();
    this._source = s;
    this.paused = false;
    return Promise.resolve();
  }

  pause() {
    if (this._source) {
      try { this._source.stop(); } catch (e) {}
      this._source.disconnect();
      this._source = null;
    }
    this.paused = true;
  }
}

class AudioManager {
  constructor() {
    this.soundEnabled = true;
    this.masterVolume = 1.0;
    this.sfxVolume = 1.0;
    this.ambianceVolume = 0.45;

    this.unlocked = false;
    this.channelPools = {};
    // cheer.mp3 is 20 s and boo.mp3 5 s long: play only a short burst, then fade out
    this.resultSoundMs = 2500;
    this.resultFadeMs = 600;
    this._resultTimers = [];
    this.arenaAmbienceAudio = null;
    this.isDucked = false;
    this.isAmbienceActive = false;
    this._duckTimeout = null;
    this._lastClickTime = 0;

    // Standardized 11-Event Sound Mapping
    this.soundRegistry = {
      flick: { src: 'assets/audio/sfx_flick.mp3', poolSize: 2, fallback: (opts) => audioSynth.playFlick(opts?.power) },
      impact: { src: 'assets/audio/sfx_impact.mp3', poolSize: 4, fallback: (opts) => audioSynth.playImpact(opts?.impulse) },
      slide: { src: 'assets/audio/sfx_wood_slide.mp3', poolSize: 2, fallback: (opts) => audioSynth.playThud(opts?.velocity || 0.5) },
      fall: { src: 'assets/audio/sfx_desk_fall.mp3', poolSize: 2, fallback: (opts) => audioSynth.playThud(opts?.velocity || 1.8) },
      ui_click: { fallback: () => audioSynth.playClick() },
      round_win: { src: 'assets/audio/cheer.mp3', poolSize: 1, fallback: () => audioSynth.playBell() },
      round_loss: { src: 'assets/audio/boo.mp3', poolSize: 1, fallback: () => audioSynth.playThud(2.0) },
      // Result chime: synthesized arcade ding (the old school-bell.mp3 recording is no longer used)
      match_bell: { fallback: () => audioSynth.playBell() },
      level_up: { src: 'assets/audio/sfx_level_up.mp3', poolSize: 1, fallback: () => audioSynth.playBell() },
      badge_unlock: { src: 'assets/audio/sfx_badge_unlock.mp3', poolSize: 1, fallback: () => audioSynth.playClick() },
      // Arena ambience: generated offline at runtime (the old classroom school-hubbub.mp3 is no longer used)
      arena_ambience: { src: null, loop: true }
    };

    this.initMobileUnlock();
    this.initLifecycleListeners();
    this.syncFromStorage();
  }

  // 1. Mobile First-Touch Gesture Unlock Gate
  initMobileUnlock() {
    this._unlockEvents = ['pointerdown', 'touchstart', 'touchend', 'click'];
    this._unlockHandler = () => this.unlockAudio();
    this._unlockEvents.forEach((ev) => window.addEventListener(ev, this._unlockHandler, { passive: true }));
  }

  // resume() is async: mark unlocked (and drop the 4 global listeners) only once the context really runs
  unlockAudio() {
    if (this.unlocked) return;
    const ctx = audioSynth.init();
    if (!ctx) return;
    const done = () => {
      if (ctx.state !== 'running' || this.unlocked) return;
      this.unlocked = true;
      if (this._unlockHandler) {
        this._unlockEvents.forEach((ev) => window.removeEventListener(ev, this._unlockHandler, { passive: true }));
        this._unlockHandler = null;
      }
    };
    if (ctx.state === 'running') done();
    else if (ctx.resume) ctx.resume().then(done).catch(() => {});
  }

  // Match pause drawer is open (hud.js): ambience must stay silent until it closes
  isMatchPaused() {
    const m = typeof document !== 'undefined' && document.getElementById('pause-menu-modal');
    return !!(m && m.classList.contains('pause-modal-open'));
  }

  // Play the ambience loop only when every condition says so
  resumeAmbienceIfAllowed() {
    if (!this.soundEnabled || !this.isAmbienceActive || this.ambianceVolume <= 0) return;
    if (this.isMatchPaused() || (typeof document !== 'undefined' && document.hidden)) return;
    if (!this.arenaAmbienceAudio) { this.startArenaAmbience(); return; }
    this.arenaAmbienceAudio.volume = this.effectiveAmbianceVolume() * (this.isDucked ? 0.3 : 1.0);
    if (this.arenaAmbienceAudio.paused) this.arenaAmbienceAudio.play().catch(() => {});
  }

  // App Lifecycle / Background Tab Audio Management
  initLifecycleListeners() {
    if (typeof document === 'undefined') return;
    const goBackground = () => {
      // App minimized, screen locked or page hidden: pause background audio
      if (this.arenaAmbienceAudio) this.arenaAmbienceAudio.pause();
      this.stopResultSounds(0);
      if (audioSynth.ctx && audioSynth.ctx.state === 'running') audioSynth.ctx.suspend().catch(() => {});
    };
    const comeBack = () => {
      if (document.hidden) return;
      if (audioSynth.ctx && audioSynth.ctx.state === 'suspended') audioSynth.ctx.resume().catch(() => {});
      // Not while the match pause drawer is open (it restarts ambience itself when closed)
      this.resumeAmbienceIfAllowed();
    };
    document.addEventListener('visibilitychange', () => (document.hidden ? goBackground() : comeBack()));
    window.addEventListener('pagehide', goBackground);
    window.addEventListener('pageshow', comeBack);
    window.addEventListener('focus', comeBack);
  }

  // 2. Sync with existing game storage settings
  syncFromStorage() {
    try {
      const saved = localStorage.getItem('penfight_save_v2');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed?.settings) {
          if (typeof parsed.settings.soundEnabled === 'boolean') {
            this.setSoundEnabled(parsed.settings.soundEnabled);
          }
          if (typeof parsed.settings.sfxVolume === 'number') {
            this.setSFXVolume(parsed.settings.sfxVolume);
          }
          if (typeof parsed.settings.ambianceVolume === 'number') {
            this.setAmbianceVolume(parsed.settings.ambianceVolume);
          }
        }
      }
    } catch (e) {}
  }

  // Volume & Settings Setters
  setSoundEnabled(enabled) {
    this.soundEnabled = !!enabled;
    audioSynth.setMuted(!this.soundEnabled);

    if (!this.soundEnabled) {
      if (this.arenaAmbienceAudio) {
        this.arenaAmbienceAudio.pause();
      }
      clearTimeout(this._duckTimeout);
      this.isDucked = false;
    } else {
      // Unmuted: start/resume ambience only if a match wants it and the pause drawer is closed
      this.resumeAmbienceIfAllowed();
    }
  }

  setSFXVolume(percent) {
    this.sfxVolume = Math.min(Math.max(percent / 100, 0), 1.0);
    // Propagate volume to WebAudio synth so procedural clicks & fallbacks scale accurately
    audioSynth.setVolume(this.masterVolume * this.sfxVolume);
  }

  setAmbianceVolume(percent) {
    this.ambianceVolume = Math.min(Math.max(percent / 100, 0), 1.0);
    if (this.ambianceVolume <= 0) {
      // 0% = really stop the loop (no silent audio element playing in the background)
      if (this.arenaAmbienceAudio) this.arenaAmbienceAudio.pause();
      return;
    }
    if (this.arenaAmbienceAudio) {
      this.arenaAmbienceAudio.volume = this.effectiveAmbianceVolume() * (this.isDucked ? 0.3 : 1.0);
    }
    this.resumeAmbienceIfAllowed();
  }

  effectiveAmbianceVolume() {
    return Math.min(Math.max(this.masterVolume * this.ambianceVolume * 0.4, 0), 1.0);
  }

  // 3. Audio Channel Pool Factory
  getChannel(key) {
    const reg = this.soundRegistry[key];
    if (!reg || !reg.src) return null;

    if (!this.channelPools[key]) {
      this.channelPools[key] = {
        index: 0,
        channels: []
      };
      const size = reg.poolSize || 1;
      for (let i = 0; i < size; i++) {
        const audio = new Audio();
        audio.preload = 'auto';
        audio.src = reg.src;
        this.channelPools[key].channels.push(audio);
      }
    }

    const pool = this.channelPools[key];
    // Find an idle channel first, or steal the oldest
    let channel = pool.channels.find(ch => ch.paused || ch.ended);
    if (!channel) {
      channel = pool.channels[pool.index];
      pool.index = (pool.index + 1) % pool.channels.length;
    }
    return channel;
  }

  // 4. Main Play Method (With Automatic Fallback to Web Audio Synth)
  play(key, options = {}) {
    if (!this.soundEnabled || this.sfxVolume <= 0) return;
    this.unlockAudio();

    if (key === 'ui_click') {
      this.playClick();
      return;
    }

    const reg = this.soundRegistry[key];
    if (!reg) return;

    const channel = this.getChannel(key);
    if (!channel) {
      if (reg.fallback) reg.fallback(options);
      return;
    }

    // Dynamic volume calculation
    let vol = this.masterVolume * this.sfxVolume;
    if (key === 'impact' && typeof options.impulse === 'number') {
      const scale = Math.min(Math.max(options.impulse / 1.5, 0.25), 1.0);
      vol *= scale;
    } else if (key === 'flick' && typeof options.power === 'number') {
      const scale = Math.min(Math.max(options.power, 0.4), 1.0);
      vol *= scale;
    } else if ((key === 'fall' || key === 'slide') && typeof options.velocity === 'number') {
      const scale = Math.min(Math.max(options.velocity / 1.5, 0.3), 1.0);
      vol *= scale;
    }
    vol = Math.min(Math.max(vol, 0), 1.0);

    if (channel.src !== reg.src && !channel.src.endsWith(reg.src)) {
      channel.src = reg.src;
    }

    channel.volume = vol;
    try {
      channel.currentTime = 0;
    } catch (e) {}

    const playPromise = channel.play();
    if (playPromise !== undefined) {
      playPromise.catch((err) => {
        if (err && err.name === 'AbortError') return;
        if (reg.fallback) {
          reg.fallback(options);
        }
      });
    }
  }

  // 5. Convenience Event Methods
  playFlick(power = 1.0) {
    this.play('flick', { power });
  }

  playImpact(impulse = 1.0) {
    this.play('impact', { impulse });
  }

  playClack(impulse = 1.0) {
    this.playImpact(impulse);
  }

  playThud(velocity = 1.0) {
    this.play('fall', { velocity });
  }

  playClick() {
    if (!this.soundEnabled || this.sfxVolume <= 0) return;
    const now = performance.now();
    // Strict 110ms debounce: eliminates duplicate pointerdown/touchstart/click echoes on same tap
    if (this._lastClickTime && (now - this._lastClickTime) < 110) {
      return;
    }
    this._lastClickTime = now;
    this.unlockAudio();
    // Directly use procedural audioSynth: instant 0ms response, zero channel conflict
    audioSynth.playClick();
  }

  playRoundWin() {
    this.stopResultSounds(0);
    this.duckAmbience(1800);
    this.play('round_win');
    this._scheduleResultFade('round_win');
  }

  playRoundLoss() {
    this.stopResultSounds(0);
    this.duckAmbience(1500);
    this.play('round_loss');
    this._scheduleResultFade('round_loss');
  }

  // Fade the cheer / boo out after a short burst (the recordings are much longer than a round break)
  _scheduleResultFade(key) {
    const t = setTimeout(() => {
      this._resultTimers = this._resultTimers.filter((x) => x !== t);
      this._fadeOutPool(key, this.resultFadeMs);
    }, this.resultSoundMs);
    this._resultTimers.push(t);
  }

  // Stop the cheer / boo: next round, pause, quit, background. fadeMs 0 = at once.
  stopResultSounds(fadeMs = 250) {
    this._resultTimers.forEach((t) => clearTimeout(t));
    this._resultTimers = [];
    this._fadeOutPool('round_win', fadeMs);
    this._fadeOutPool('round_loss', fadeMs);
  }

  _fadeOutPool(key, fadeMs) {
    const pool = this.channelPools[key];
    if (!pool) return;
    pool.channels.forEach((ch) => {
      if (ch._pfFade) { clearInterval(ch._pfFade); ch._pfFade = null; }
      if (ch.paused) return;
      if (!fadeMs || fadeMs <= 0) { ch.pause(); return; }
      const startVol = ch.volume;
      const steps = Math.max(1, Math.round(fadeMs / 40));
      let i = 0;
      ch._pfFade = setInterval(() => {
        i++;
        if (i >= steps || ch.paused) {
          clearInterval(ch._pfFade);
          ch._pfFade = null;
          ch.pause();
          ch.volume = startVol;
          return;
        }
        ch.volume = Math.max(0, startVol * (1 - i / steps));
      }, 40);
    });
  }

  playBell() {
    this.duckAmbience(2500);
    this.play('match_bell');
  }

  // A soft, seamless 8-second "arena hum" loop (filtered brown noise with a slow swell), peak 0.35.
  getAmbienceSamples() {
    if (this._ambienceSamples) return this._ambienceSamples;
    const rate = 22050, secs = 8, n = rate * secs, fade = rate; // 1 s crossfade for a seamless loop
    const raw = new Float32Array(n + fade);
    let brown = 0, lp = 0;
    for (let i = 0; i < raw.length; i++) {
      brown = (brown + (Math.random() * 2 - 1) * 0.02) * 0.998;
      lp += (brown - lp) * 0.08;
      const swell = 0.75 + 0.25 * Math.sin((i / rate) * Math.PI * 2 / secs * 2);
      raw[i] = lp * swell;
    }
    const out = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      if (i < fade) { const k = i / fade; out[i] = raw[i] * k + raw[n + i] * (1 - k); }
      else out[i] = raw[i];
    }
    let peak = 0;
    for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(out[i]));
    const gain = peak > 0 ? 0.35 / peak : 0;
    for (let i = 0; i < n; i++) out[i] *= gain;
    this._ambienceSamples = { rate, data: out };
    return this._ambienceSamples;
  }

  // The same loop as a WAV blob URL, for an <audio> element (only used when WebAudio is unavailable).
  getGeneratedAmbienceUrl() {
    if (this._ambienceUrl) return this._ambienceUrl;
    try {
      const { rate, data: out } = this.getAmbienceSamples();
      const n = out.length, gain = 1;
      const buf = new ArrayBuffer(44 + n * 2);
      const v = new DataView(buf);
      const str = (o, t) => { for (let i = 0; i < t.length; i++) v.setUint8(o + i, t.charCodeAt(i)); };
      str(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); str(8, 'WAVE'); str(12, 'fmt ');
      v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
      v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
      str(36, 'data'); v.setUint32(40, n * 2, true);
      for (let i = 0; i < n; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, out[i] * gain)) * 0x7fff, true);
      this._ambienceUrl = URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
    } catch (e) {
      this._ambienceUrl = '';
    }
    return this._ambienceUrl;
  }

  // 6. Arena Ambience Controller
  startArenaAmbience(customSrc = null) {
    // Remember that a match wants ambience even when muted, so unmuting later starts it
    this.isAmbienceActive = true;
    if (!this.soundEnabled || this.ambianceVolume <= 0) return;
    this.unlockAudio();

    const fileSrc = customSrc || this.soundRegistry.arena_ambience.src;
    if (!fileSrc && audioSynth.init()) {
      // generated hum: gapless WebAudio loop
      if (!(this.arenaAmbienceAudio instanceof WebAudioLoop)) {
        if (this.arenaAmbienceAudio) this.arenaAmbienceAudio.pause();
        this.arenaAmbienceAudio = new WebAudioLoop(() => this.getAmbienceSamples());
      }
    } else {
      const src = fileSrc || this.getGeneratedAmbienceUrl();
      if (!src) return;
      if (!this.arenaAmbienceAudio || this.arenaAmbienceAudio instanceof WebAudioLoop) {
        if (this.arenaAmbienceAudio) this.arenaAmbienceAudio.pause();
        this.arenaAmbienceAudio = new Audio();
        this.arenaAmbienceAudio.loop = true;
      }
      if (this.arenaAmbienceAudio.src !== src && !this.arenaAmbienceAudio.src.endsWith(src)) {
        this.arenaAmbienceAudio.src = src;
      }
    }

    this.arenaAmbienceAudio.volume = this.effectiveAmbianceVolume();
    if (this.isMatchPaused()) return;
    this.arenaAmbienceAudio.play().catch(() => {});
  }

  stopArenaAmbience() {
    this.isAmbienceActive = false;
    clearTimeout(this._duckTimeout);
    this.isDucked = false;
    if (this.arenaAmbienceAudio) {
      this.arenaAmbienceAudio.pause();
      this.arenaAmbienceAudio.currentTime = 0;
    }
  }

  duckAmbience(durationMs = 1500, duckLevel = 0.3) {
    if (!this.arenaAmbienceAudio || !this.isAmbienceActive) return;
    this.isDucked = true;
    const originalVol = this.effectiveAmbianceVolume();
    this.arenaAmbienceAudio.volume = originalVol * duckLevel;

    clearTimeout(this._duckTimeout);
    this._duckTimeout = setTimeout(() => {
      if (this.arenaAmbienceAudio && this.isAmbienceActive) {
        this.arenaAmbienceAudio.volume = this.effectiveAmbianceVolume();
      }
      this.isDucked = false;
    }, durationMs);
  }
}

export const audioManager = new AudioManager();
if (typeof window !== 'undefined') {
  window.AudioManager = audioManager;
}
