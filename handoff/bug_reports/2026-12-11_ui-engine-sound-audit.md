# 🐞 AUDIT REPORT: UI, Game Engine & Sound System (Claude Handoff)

**Status:** FIXED (2026-12-12, Claude) — UI, Sound, Engine (#8 भी, `rules.js` permission के बाद)   <!-- OPEN → FIXED (Claude) → VERIFIED (Antigravity) -->
**मिला:** 2026-12-11, Antigravity (`run_workflow` parallel audit: UI, Engine, Sound)
**Branch:** `fix/gauntlet-stats-hud-name` (`846cc31` + local `v1.0.7` bump in `android/app/build.gradle`)
**Note on LOCKED FILES:** `pens.js`, `desk.js`, `rules.js`, `bot.js`, `progression.js`, `storage.js` are marked as locked/core engine files in the workflow — coordinate before editing them, and remember to sync all changes to `android/app/src/main/assets/`.

---

## 1. 🎨 UI & Android Assets Sync

### Critical / High-Impact Bugs
1. **Invisible Avatar Picker from Fighter Card (HIGH)**
   - `index.html:564` nests `#avatar-picker-modal` inside `#splash-screen-overlay` (`index.html:417-588`).
   - Opening it from HQ's Fighter Card via `changePhotoFromDossier()` (`index.html:1466, 2200-2205 -> openAvatarPicker()` at `2498`) fails visually because `#splash-screen-overlay` is `display:none` + `.splash-dismissed` (`index.html:3634, 3678`; `js/attendance_ui.js:105`).
   - **Fix idea:** Move `#avatar-picker-modal` outside `#splash-screen-overlay` (top-level overlay).

2. **Default Name Input Hardcoded Value (MEDIUM)**
   - `index.html:475` sets `value="Enter Name"` instead of `placeholder`, and `index.html:3585` falls back to `"Enter Name"`, saving literal `"Enter Name"` if untouched.

3. **Unused Warmup Flag & Dead Selectors (LOW–MEDIUM)**
   - `index.html:2912` calls `launchStageMatch(id, true)`, but `launchStageMatch(stageId, isWarmup = false)` (`index.html:2258-2315`) ignores `isWarmup` and runs a normal ranked stage match.
   - `index.html:3615-3618` and `3656-3659` query `enterBtn.querySelector('span.relative')`, which is always `null` (`#enter-classroom-btn` uses `#enter-classroom-label` at `index.html:544-547`).
   - Pre-i18n boot order: `index.html:3680` calls `showMainMenu() -> syncMenuProfile()` before `js/i18n.js` (`3697`), `js/match_result.js` (`3699`), and `js/attendance_ui.js` (`3701`) load (relies on `attendance_ui.js:83` `refreshSignup()` to re-sync).
   - Legacy null-guarded DOM IDs still queried: `#map-school-footer`, `#menu-school-name`, `#student-house-*`, `#chip-*-lock`, `#tooltip-*`, `#house-picker-modal`, `#badge-check-*` (`index.html:1593-2398`), `#hud-p1-roll`, `#hud-p2-roll`, `#hud-stake-badge`, `#hud-power-zone-label`, `#hud-aim-btn`, `#hud-flick-cta`, `#hud-spin-btn`, `#pause-haptic-toggle` (`js/hud.js:80-122`), `#menu-medium-badge` (`js/i18n.js:1625`).

### Leftover School-Theme Strings
- `index.html:3029` (`"middle school exam halls!"`), `3050` (`"Champion of Saraswati Vidyalaya"`), `3071` (`"Top of the class"`) — visible live in Pen Pouch lore.
- `index.html:2406-2429` & `2686-2693`: `"KHILADI ★/♀/♂"` live on avatar labels.
- `js/i18n.js:1627, 1633` overwrites `#dossier-medium-tag` (`index.html:1442`) with `"📖 ENG MED."` / `"🇮🇳 HINDI MED."`, overriding `index.html:1821`'s clean `"ENGLISH"` / `"हिन्दी"`.
- `index.html:429-556` has pre-i18n HTML fallbacks (`"DISCIPLINE COMM."`, `"ACADEMIC YR 1998-99"`, `"PERIOD 1 // BELL HAS RUNG"`, `"MUSTER ROLL"`, `"BENCH NAME:"`, `"CHOOSE HOUSE:"`, `"SCHOOL MEDIUM:"`, etc.).
- `index.html:1885-2124` (`CAMPAIGN_RIVAL_DOSSIERS`) still has `"Bench #1..11"`, `"Class 7-A/8-C"`, `"Saraswati Vidyalaya Grand Arena"`, `"School Pen Fight Legend"` (hidden from current UI).

### CSS & Fonts
- `css/base.css:41-43` references `'Caveat Brush'`, `'Fredoka'`, `'Comic Neue'`, `'Chalkboard SE'` which are not in `assets/fonts/fonts.css`.
- `assets/fonts/fonts.css:1-122`: `font_0.woff2`–`font_16.woff2` have TTF headers (`00 01 00 00`) and declare `format('truetype')` despite `.woff2` extension (works in WebView, misleading extension).
- Duplicate `@import ../assets/fonts/fonts.css?v=gmg_f1` in `css/tokens.css:8` and `css/splash.css:2`.

### Android Assets Sync (UI)
- `index.html`, `css/*.css`, `js/*.js`: **100% SHA-256 match** between root and `android/app/src/main/assets/`.
- `assets/icons/app_icon.png`: **HASH_MISMATCH** between `d:\FInal\assets\icons\app_icon.png` and `d:\FInal\android\app\src\main\assets\assets\icons\app_icon.png`.
- `assets/NEw_user .mp4` and `assets/NEw_user .png`: present in root `assets/`, missing in `android/app/src/main/assets/assets/` (unused/large files).

---

## 2. ⚙️ Game Engine (`js/main.js`, `js/desk.js`, `js/rules.js`, `js/bot.js`, `js/pens.js`, `js/progression.js`)

### Physics & Collisions
1. **Unthrottled Pen-to-Pen Collision Impulse (`js/main.js:923-955`)**
   - Checks center-to-center XZ distance (`penDist < 0.09`, ignoring pen length `0.128–0.176m` and rotation).
   - Debounces audio (`collisionSoundCooldown`, line `933`) but **not** the physics impulse (`applyImpulse(0.0118)` + `setLinvel(* 0.35)` at lines `949-951`), firing every 120Hz substep while within `0.09m` at `>0.22 m/s`.
2. **Edge-Hang vs Out-of-Bounds Gap (`js/main.js:564-568` vs `1015-1041`)**
   - Edge-hang applies `linvel.x *= 0.90; linvel.z *= 0.90` at 120Hz as soon as CoM crosses `halfW` (`0.35m`) or `halfL` (`0.50m`), while `isOutOfBounds` requires `|x| > 0.37`, `|z| > 0.52`, or `y < -0.02`. Pens can stall/hang between `0.35–0.37m` / `0.50–0.52m` without falling.
   - `isOverDesk` (`pos.y >= -0.01`, line `967`) keeps applying desk friction slightly below `y = 0`.
3. **Uniform Colliders & Mass Cancellation (`js/main.js:282-285, 497-498`, `js/pens.js:8,23,68`)**
   - `spawnPen()` uses a uniform `cuboid` collider and hardcoded `PEN_RESTITUTION = 0.48`, ignoring `config.type` (`triangular`/`hexagonal`/`cylinder`) and `config.restitution`.
   - `massScale = penMass / 0.0122` cancels `penMass` in `impulseMag`, giving all pens identical initial flick velocity.

### Timers, Pause & Input Races
4. **Pause Timeout & Settle Tick (`js/main.js:591-602`, `js/rules.js:79-81`)**
   - `isTimedOut` checks `performance.now() - this.simStartTime > 3500` (line `591`); pausing for `>3.5s` during a shot triggers immediate timeout upon unpausing.
   - `checkPhysicsSettled()` calls `rules.onSettlingStarted()` on every 120Hz tick during the 250ms settle window (line `594`).
5. **Uncancelled `setTimeout`s (`js/main.js:522-535, 653-656, 701-703, 720-728, 882-888`, `js/bot.js:240-255`)**
   - Round-reset timers (`1600ms`/`2200ms`) and bot turn timers (`750ms`/`900ms` + `800ms` `thinkTimeMs`) are not stored or cleared on `resetRound()`, `resetSandbox()`, `setGameMode()`, `changePen()`, pause, or `handleTimeUp()`.
   - `botAI.scheduleTurn` (`bot.js:250`) doesn't verify `mode === 'bot'`, `activeTurn === 'opponent'`, `!isSimulating`, or pause state, and `botAI.isThinking` isn't cleared on reset.
6. **Input / Time-Up Races (`js/main.js:206-210, 437-441, 707-717`)**
   - `KeyR` calls `resetRound()` even during `isSimulating` or `matchOver`.
   - HUD `'flick'` button (`main.js:438`) skips `rules.isInteractionAllowed('player')` and uses stale `this.flickAnchorPoint`.
   - `handleTimeUp()` (`main.js:707`) doesn't abort `this.isSimulating`, allowing a shot in progress to also call `resolveTurnOutcome()`.

### Progression, Rules & Bot AI
7. **State Leaks & Unreachable Badges (`js/main.js:83-86, 102-103, 661-670, 732-741`, `js/progression.js:319-323, 359-365, 379-393, 415-417`)**
   - `this.difficulty` is uninitialized in `GameEngine` constructor (`main.js:83`), defaulting to `'normal'` in `processMatchEnd()`.
   - `main.js` never updates `this.currentStageId` after `progression` advances it, never resets `this.playerUsedSpin` in `setGameMode()`/`changePen()`, and omits `totalFlicks`, `clutchEdgeSurvived`, `playerFellAnyRound` in `processMatchEnd()` — making `SWIFT_FINISH` and `EDGE_SURVIVOR` unreachable while awarding `IRON_DEFENSE` on every win.
   - `progression.js:359-365` increments `currentStageId` even on non-campaign / Pass & Play wins.
8. **Time-Foul Inconsistency (`js/rules.js:213-262`)**
   - `awardFoulPoint()` does not set `MatchState.MATCH_OVER`, increment `totalRoundsPlayed`, or fire `onScoreUpdate` / `onRoundComplete` / `onMatchComplete`.
9. **Bot AI Edge Cases (`js/bot.js:145-149, 156, 189-197`)**
   - Flanking logic (`bot.js:146-148`) rotates `dir` outward (`+15°` when `oPos.x > 0.02`, `-15°` when `oPos.x < -0.02`) toward the nearer side edge instead of inward.
   - `selfPreservation` (`bot.js:189-194`) only checks `Math.abs(halfL - targetPos.z)` (South edge), ignoring North/East/West edges and bot's own position.
   - `effectiveDecel` (`bot.js:156`) assumes constant Coulomb friction instead of `main.js` exponential drag + `linearDamping`, and `[0.006, 0.042]` impulse clamp (`bot.js:197`) is unscaled by `botConfig.mass`.
10. **Memory Leak on Pen Swap (`js/main.js:799-810`)**
    - `changePen()` removes pen meshes without disposing geometries, materials, or `CanvasTexture`s.
    - **Android Sync:** All 6 engine files are 100% SHA-256 identical to `android/app/src/main/assets/js/`.

---

## 3. 🔊 Sound System (`js/audio_manager.js`, `js/audio_synth.js`, `js/sound.js`)

1. **Audio Assets Status**
   - Zero broken/missing audio references. All 8 active MP3s exist in `assets/audio/`. `school-bell.mp3` and `school-hubbub.mp3` only appear in comments.
   - `assets/audio/sfx_ui_click.mp3` is unused on disk (in both root and `android/`) because `ui_click` routes to `audioSynth.playClick()`.

2. **Mobile WebView `AudioContext` Unlock Race (`js/audio_synth.js:33-36, 56-58`, `js/audio_manager.js:44-83`)**
   - `AudioSynth.init()` calls `this.ctx.resume()` without awaiting and returns `ctx` while still `'suspended'`.
   - `AudioManager.unlockAudio()` checks `ctx.state === 'running'` synchronously right after `init()`, leaving `this.unlocked = false` on initial resume.
   - `initMobileUnlock()` registers 4 global `window` listeners (`pointerdown`, `touchstart`, `touchend`, `click`) that are never removed after unlock.
   - `js/audio_manager.js:65-83` only listens to `visibilitychange` (missing `pagehide`/`focus`/`pageshow`), and returning from background resumes `arenaAmbienceAudio` even if the pause modal is open (`js/hud.js:480-482` pauses audio without clearing `isAmbienceActive`).
   - `trophyCabinetController.testSound()` (`js/trophy_cabinet.js:345-357`) creates an unclosed fallback `AudioContext` if `AudioManager` is absent (`window.gameEngine.synth` at line `342` is also `undefined`).

3. **Mute & Volume Persistence Bugs (`js/hud.js:623-645`, `js/trophy_cabinet.js:361-440`, `js/audio_manager.js:119-136, 306-310`)**
   - **Pause vs Settings split:** Pause menu toggles `soundEnabled`, while Settings tab only edits `sfxVolume` / `ambianceVolume` and never exposes `soundEnabled`. Muting in Pause disables all audio (including Settings' Test Sound) with no way to unmute from Settings.
   - **Muted match start:** `startArenaAmbience()` returns early on `if (!this.soundEnabled) return;` before setting `isAmbienceActive = true` or creating `arenaAmbienceAudio` — unmuting mid-match never starts ambience.
   - **Unmuting while paused:** Toggling Sound ON in Pause modal (`js/hud.js:632`) immediately starts `arenaAmbienceAudio` behind the pause drawer.
   - **0% volume & reset:** Setting ambiance to 0% sets `volume = 0` instead of pausing the looping audio; `toggleSwitch` (`js/trophy_cabinet.js:434`) hardcodes `70` when restoring from `0` instead of default `45`; `gameEngine.clearAllData()` (`js/main.js:818-821`) clears `localStorage` without re-syncing `AudioManager` in-memory settings.
   - **Android Sync:** All 9 files in `assets/audio/` and all audio JS files are 100% SHA-256 synced with `android/app/src/main/assets/`.

---
## Claude Code का जवाब
**क्या बदला (2026-12-12, branch `feat/story-arcade-modes`):** भाग 1 (UI) — avatar picker top level पर (#1 FIXED), "Enter Name" placeholder + ख़ाली नाम की जाँच (#2 FIXED), warmup flag अब असली practice match और `span.relative` dead code हटाया (#3 FIXED; null-guarded पुराने ids छोड़े), school strings (Pen Pouch lore, KHILADI ★/♀/♂, ENG MED.) साफ़, font stacks और double import ठीक। Details: `change_notes/2026-12-12_ui-cleanup-e1-e4.md`।
भाग 3 (Sound): सारे बिंदु FIXED — unlock race, listeners, pagehide/pageshow/focus, pause में ambience, muted start, 0% volume, 70→45 default, Settings में ALL SOUND, test sound fallback। Details: `change_notes/2026-12-12_sound-fixes-e5.md`। (`sfx_ui_click.mp3` यूज़र के कहने पर 2026-12-12 को हटाई।)
भाग 2 (Engine): code से verify किया (E6)। #1–6, #9 और #10 Physics P1–P6 में पहले ही ठीक हो चुके थे। #7 आज ठीक किया: badges को flicks, गिरना और edge clutch अब मिलते हैं; पहले SWIFT_FINISH और EDGE_SURVIVOR कभी नहीं मिलते थे और IRON_DEFENSE हर जीत पर मिल जाता था। #8 भी ठीक: `awardFoulPoint()` अब knockout जैसा पूरा हिसाब रखता है (state, round count, callbacks)। पहले ग़लत मिला Iron Wall एक बार वापस लिया। Details: `change_notes/2026-12-12_engine-audit-e6.md`।
**Commit:** अभी नहीं (Antigravity यूज़र की मंज़ूरी से करेगा)
