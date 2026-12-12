// js/audio_manager.js - Central Sound & Ambience Manager for Pen Fight: Desk Wars
// Manages 100% offline audio pooling, dynamic velocity scaling, arena ambience, and synth fallbacks

import { audioSynth } from './audio_synth.js?v=e5';

// Gapless looping on WebAudio, with the few <audio> members the manager and hud.js use
// (volume, paused, play(), pause(), currentTime). An <audio loop> element leaves a gap at every loop
// on Android Chrome: on the Redmi Note 6 Pro video the hum cut out for 0.15-0.5 s every 8.2 s.
// Generated ambience off: see startArenaAmbience()
const GENERATED_AMBIENCE = false;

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
    // Cheer / boo decoded once into WebAudio buffers (see _playResultClip)
    this._clips = {};
    this._activeClips = [];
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
      this._preloadResultClips();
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
    // 0.6: the murmur sits under the SFX at the default 45% slider (0.45 * 0.6 = 0.27 gain)
    return Math.min(Math.max(this.masterVolume * this.ambianceVolume * 0.6, 0), 1.0);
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
    if (this._playResultClip('round_win')) return;
    this.play('round_win');
    this._scheduleResultFade('round_win');
  }

  playRoundLoss() {
    this.stopResultSounds(0);
    this.duckAmbience(1500);
    if (this._playResultClip('round_loss')) return;
    this.play('round_loss');
    this._scheduleResultFade('round_loss');
  }

  // Story stage clear clap was hit-and-miss on phones ("clapping after a stage clear is inconsistent"):
  // cheer.mp3 is a 20 s file played through an <audio> element that is rewound (currentTime = 0) every time,
  // and on a phone that seek/buffer can take ~0.5-1 s while the 2.5 s fade-out timer is already running,
  // so the clap was full, clipped or missing. Decoded once into a WebAudio buffer it starts at once and the
  // fade runs on the audio clock. The <audio> path stays as the fallback until the decode is done.
  _preloadResultClips() {
    ['round_win', 'round_loss'].forEach((key) => this._loadClip(key));
  }

  _loadClip(key) {
    const reg = this.soundRegistry[key];
    const ctx = audioSynth.ctx;
    if (!reg || !reg.src || !ctx || this._clips[key] || typeof fetch !== 'function') return;
    this._clips[key] = { buffer: null };
    fetch(reg.src)
      .then((r) => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); })
      .then((ab) => new Promise((resolve, reject) => {
        // the callback form also works on older Android WebViews
        const p = ctx.decodeAudioData(ab, resolve, reject);
        if (p && typeof p.then === 'function') p.then(resolve, reject);
      }))
      .then((buf) => { this._clips[key].buffer = buf; })
      .catch(() => { delete this._clips[key]; });   // keep the <audio> fallback
  }

  // true = handled here (played from the decoded buffer, or muted): full volume for resultSoundMs, then fade
  _playResultClip(key) {
    if (!this.soundEnabled || this.sfxVolume <= 0) return true;
    const clip = this._clips[key];
    const ctx = audioSynth.ctx;
    if (!clip || !clip.buffer || !ctx || ctx.state !== 'running') { this._loadClip(key); return false; }
    const vol = Math.min(Math.max(this.masterVolume * this.sfxVolume, 0), 1);
    const now = ctx.currentTime;
    const hold = this.resultSoundMs / 1000;
    const fade = this.resultFadeMs / 1000;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vol, now);
    gain.gain.setValueAtTime(vol, now + hold);
    gain.gain.linearRampToValueAtTime(0, now + hold + fade);
    gain.connect(ctx.destination);   // same level as the <audio> path (not through the synth compressor)
    const src = ctx.createBufferSource();
    src.buffer = clip.buffer;
    src.connect(gain);
    src.start(now);
    src.stop(now + hold + fade + 0.05);
    const entry = { src, gain };
    src.onended = () => {
      this._activeClips = this._activeClips.filter((c) => c !== entry);
      try { src.disconnect(); gain.disconnect(); } catch (e) {}
    };
    this._activeClips.push(entry);
    return true;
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
    const ctx = audioSynth.ctx;
    this._activeClips.forEach(({ src, gain }) => {
      try {
        if (!ctx || !fadeMs || fadeMs <= 0) { src.stop(); return; }
        const now = ctx.currentTime;
        gain.gain.cancelScheduledValues(now);
        gain.gain.setValueAtTime(gain.gain.value, now);
        gain.gain.linearRampToValueAtTime(0, now + fadeMs / 1000);
        src.stop(now + fadeMs / 1000 + 0.02);
      } catch (e) {}
    });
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

  // A seamless 8-second "classroom murmur" loop: many kids talking quietly at once, made offline in code.
  // (The old loop was a low brown-noise hum: 99% of it sat below 300 Hz, which phone speakers cannot play,
  // so on phones the ambience was silent.) Each voice is a child-pitched buzz (210-330 Hz) shaped by two
  // vowel formants that change every syllable; 14 voices plus a little room hiss blur into a murmur in the
  // 300-3500 Hz speech band. Peak 0.5; the first/last second are cross-faded so the loop has no seam.
  getAmbienceSamples() {
    if (this._ambienceSamples) return this._ambienceSamples;
    const rate = 22050, secs = 8, n = rate * secs, fade = rate; // 1 s crossfade for a seamless loop
    const len = n + fade;
    const raw = new Float32Array(len);
    const TWO_PI = Math.PI * 2;
    // kid-ish vowels (Hz): a, e, i, o, u, schwa
    const VOWELS = [[1000, 1700], [600, 2400], [420, 2900], [650, 1100], [470, 1200], [620, 1650]];
    const bp = (f, q) => {                      // constant 0 dB peak band-pass biquad coefficients
      const w = TWO_PI * f / rate, al = Math.sin(w) / (2 * q), a0 = 1 + al;
      return { b0: al / a0, b2: -al / a0, a1: -2 * Math.cos(w) / a0, a2: (1 - al) / a0 };
    };
    const VOICES = 14;
    for (let v = 0; v < VOICES; v++) {
      const f0 = 210 + Math.random() * 120;
      const gain = 0.5 + Math.random() * 0.5;
      let phase = Math.random(), vib = Math.random() * TWO_PI;
      let i = Math.floor(Math.random() * rate * 0.6);   // voices start at different moments
      const s1 = [0, 0, 0, 0], s2 = [0, 0, 0, 0];      // filter state x1,x2,y1,y2 per formant
      while (i < len) {
        const syl = Math.floor(rate * (0.11 + Math.random() * 0.17));
        const vw = VOWELS[Math.floor(Math.random() * VOWELS.length)];
        const c1 = bp(vw[0] * (0.92 + Math.random() * 0.16), 6), c2 = bp(vw[1] * (0.92 + Math.random() * 0.16), 9);
        const pitch = f0 * (0.9 + Math.random() * 0.25);
        const end = Math.min(len, i + syl);
        for (let k = i; k < end; k++) {
          const t = (k - i) / syl;
          const env = Math.sin(Math.PI * t);
          vib += TWO_PI * 5.5 / rate;
          phase += pitch * (1 + 0.02 * Math.sin(vib)) / rate;
          if (phase >= 1) phase -= 1;
          const src = (phase - 0.5) + (Math.random() - 0.5) * 0.15;   // buzz + a little breath
          const y1 = c1.b0 * src + c1.b2 * s1[1] - c1.a1 * s1[2] - c1.a2 * s1[3];
          s1[1] = s1[0]; s1[0] = src; s1[3] = s1[2]; s1[2] = y1;
          const y2 = c2.b0 * src + c2.b2 * s2[1] - c2.a1 * s2[2] - c2.a2 * s2[3];
          s2[1] = s2[0]; s2[0] = src; s2[3] = s2[2]; s2[2] = y2;
          raw[k] += (y1 + 0.6 * y2) * env * gain;
        }
        // short gap between words, sometimes a longer pause
        i = end + Math.floor(rate * (Math.random() < 0.25 ? 0.25 + Math.random() * 0.6 : Math.random() * 0.08));
      }
    }
    // room hiss in the speech band, and a high-pass at ~250 Hz (nothing a phone speaker would drop)
    const hiss = bp(1400, 0.7);
    const hs = [0, 0, 0, 0];
    const hpA = Math.exp(-TWO_PI * 250 / rate);
    let hpX = 0, hpY = 0;
    for (let k = 0; k < len; k++) {
      const w = Math.random() * 2 - 1;
      const h = hiss.b0 * w + hiss.b2 * hs[1] - hiss.a1 * hs[2] - hiss.a2 * hs[3];
      hs[1] = hs[0]; hs[0] = w; hs[3] = hs[2]; hs[2] = h;
      const x = raw[k] + h * 0.04;
      hpY = hpA * (hpY + x - hpX); hpX = x;
      raw[k] = hpY;
    }
    const out = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      if (i < fade) { const k = i / fade; out[i] = raw[i] * k + raw[n + i] * (1 - k); }
      else out[i] = raw[i];
    }
    let peak = 0;
    for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(out[i]));
    const g = peak > 0 ? 0.5 / peak : 0;
    for (let i = 0; i < n; i++) out[i] *= g;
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
    // 2026-12-13: the generated murmur sounded bad on phones (Test 5), so the match is silent until the
    // arena music files arrive (handoff/plans/2026-12-13_arena-music-request.md). Set GENERATED_AMBIENCE
    // to true to bring the generated loop back.
    if (!fileSrc && !GENERATED_AMBIENCE) {
      if (this.arenaAmbienceAudio) this.arenaAmbienceAudio.pause();
      return;
    }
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
