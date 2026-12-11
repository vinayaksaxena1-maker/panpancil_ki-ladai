# 🗺️ Pen Fight — सुझाव Roadmap और काम की स्थिति

**बनाया:** 2026-12-12 (Claude Code)
**Branch:** `feat/story-arcade-modes` (बेस `feat/physics-p6-timers` @ 02a0a4e)
**किसके लिए:** यूज़र, Antigravity (टेस्ट/ऑडिट) और Claude। कोई भी पढ़कर जान सके कि क्या हो गया, क्या बाकी है, और किस फ़ाइल में है।

**आख़िरी अपडेट:** 2026-12-12 — B1–B5, C4, C5, C1 का code slot, E1–E7 (UI, sound, engine audit, Story stage twists Phase C पूरा) सब code पूरा; सब Android assets में कॉपी। `desk.js`/`pens.js`/`bot.js`/`rules.js` यूज़र की permission से बदले; `progression.js`/`storage.js` नहीं छुए।

> स्थिति के निशान: ✅ पूरा (कोड + ब्राउज़र टेस्ट) · 🟡 कोड हो गया, फ़ोन टेस्ट बाकी · ⏳ बाकी · ⛔ रुका है (permission/data चाहिए)

---

## A. इस branch पर पूरे हुए काम

| # | काम | स्थिति | मुख्य फ़ाइलें | Change note |
|---|---|---|---|---|
| A1 | Home पेज: बीच में STORY/ARCADE, ऊपर दाएँ SIGN UP / प्रोफ़ाइल | 🟡 | `index.html`, `css/arcade.css`, `js/attendance_ui.js` | `change_notes/2026-12-12_story-arcade-modes.md` |
| A2 | Arcade: Easy/Normal/Hard के अलग 20-लेवल track, हर लेवल पर bot मुश्किल | 🟡 | `js/arcade.js`, `js/main.js`, `js/hud.js` | वही |
| A3 | Arcade bots के अपने नाम (CHINTU … TOOFAN) | 🟡 | `js/arcade.js` | वही |
| A4 | Arcade स्टार ⭐⭐⭐ (3-0 / 3-1 / 3-2) | 🟡 | `js/arcade.js`, `css/arcade.css` | वही |
| A5 | Android back बटन (हर स्क्रीन पर एक कदम पीछे, मैच में Pause, Home पर 2 बार = exit) | 🟡 | `js/back_nav.js`, `MainActivity.java` | `change_notes/2026-12-12_android-back-button.md` |
| A6 | Arcade Pause: "QUIT TO LEVELS", difficulty line छिपी | 🟡 | `js/hud.js` | वही |

## B. सुझाव — B1–B5 कोड पूरा (2026-12-12), फ़ोन टेस्ट बाकी

Change note: `change_notes/2026-12-12_extras-daily-boss.md`। Save keys: `penfight_daily_v1`, `penfight_extras_v1` (Story save नहीं छुआ)।

| # | सुझाव | स्थिति | क्या होगा | फ़ाइलें | Locked फ़ाइल? |
|---|---|---|---|---|---|
| B1 | **Vibration (haptic)** | 🟡 | KO, पेन टकराने, जीत/हार पर फ़ोन vibrate; Settings में ON/OFF | नई `js/extras.js`, `js/main.js`, `index.html` (Settings), Android manifest `VIBRATE` | नहीं |
| B2 | **Aim guide line** | 🟡 | flick की दिशा + अंदाज़न दूरी की dotted line; Settings: AUTO / ON / OFF (AUTO = Arcade Easy track, हर track के लेवल 1–3, Story stage 1) | `js/main.js`, `js/extras.js`, `index.html` | नहीं |
| B3 | **Daily Challenge + streak 🔥** | 🟡 | रोज़ तारीख़ से अपने-आप एक challenge (offline), जीतने पर streak बढ़े | नई `js/daily.js`, Home पर बटन, `js/main.js` match-end | नहीं |
| B4 | **Arcade इनाम** (+ पेन skin) | 🟡 | स्टार जमा करके cosmetic इनाम: avatar frame, title, पेन skin (FIRE/OCEAN/GOLD/NEON) | `js/extras.js`, `js/pens.js`, `css/arcade.css` | `pens.js` — permission मिली, किया |
| B5a | **Achievements (Arcade)** | 🟡 | Arcade/Daily के अपने achievements (Story badges अलग रहेंगे, `progression.js` locked) | `js/extras.js` | नहीं |
| B5b | **KO slow-motion** | 🟡 | पेन गिरते ही ~1 सेकंड धीमा replay; physics के fixed step नहीं बदलते, सिर्फ़ समय धीरे चलता है (नतीजा वही) | `js/main.js` (animate), Settings toggle | नहीं |
| B5c | **Boss levels** (+ desk रुकावट) | 🟡 | Arcade लेवल 5/10/15/20 पर BOSS: सबसे तेज़ निशाना, भारी पेन, BOSS UI, desk पर eraser/sharpener; bot रुकावट से बचता है | `js/arcade.js`, `js/desk.js`, `js/bot.js`, `js/main.js` | `desk.js`/`bot.js` — permission मिली, किया |

## C. पहले से बाकी (सुझाव नहीं, अधूरे काम)

| # | काम | स्थिति | किसके पास |
|---|---|---|---|
| C1 | Arcade bots की अपनी फ़ोटो | 🟡 20 फ़ोटो लगा दीं (`change_notes/2026-12-12_photos-reset-version.md`) | फ़ोन टेस्ट |
| C2 | Bot difficulty tuning (Story + Arcade) phone playtest के data से | ⛔ data चाहिए | Antigravity playtest → Claude tune |
| C3 | Android 13+ predictive back (`OnBackInvokedCallback`) | ⏳ (अभी ज़रूरी नहीं) | Claude, target SDK बढ़ाते समय |
| C4 | Boss level पर desk रुकावट + bot को रुकावट का पता | 🟡 (permission मिली: `desk.js`, `bot.js`; notes `boss-desk-pen-skins.md`, `bot-obstacle-aware.md`) | फ़ोन टेस्ट |
| C5 | Arcade इनाम में पेन skin/रंग | 🟡 (permission मिली, वही note) | फ़ोन टेस्ट |

## E. पुराने handoff में अभी खुले काम (2026-12-12 को जाँचा)

`bug_reports/2026-12-11_ui-engine-sound-audit.md`: UI (E1–E4), Sound (E5) और Engine (E6) FIXED (2026-12-12), सब बिंदु।

**यूज़र के फ़ैसले (2026-12-12, हो गए):** RESET ALL PROGRESS अब Arcade/Daily/इनाम भी मिटाता है; `sfx_ui_click.mp3` हटाई। E1–E8 का code पूरा है; सिर्फ़ फ़ोन टेस्ट बाकी:

| # | काम | स्थिति | कहाँ |
|---|---|---|---|
| E1 | Avatar picker sign-up screen से बाहर (HQ से खुलता है) + "Enter Name" bug | 🟡 (`change_notes/2026-12-12_ui-cleanup-e1-e4.md`) | `index.html` (`#avatar-picker-modal`) |
| E2 | School वाले बचे शब्द (Pen Pouch lore, KHILADI ★/♀/♂, ENG MED.) | 🟡 (वही note) | `index.html`, `js/i18n.js` |
| E3 | WARMUP अब असली practice match; dead `span.relative` code हटाया (null-guarded पुराने ids छोड़े) | 🟡 (वही note) | `index.html`, `js/hud.js` |
| E4 | Font stacks सिर्फ़ bundled fonts; `fonts.css` एक बार import | 🟡 (वही note) | `css/base.css`, `css/tokens.css`, `css/splash.css` |
| E5 | Sound bugs (audit भाग 3): unlock race, pause/background में ambience, mute/0%/default, Settings में ALL SOUND | 🟡 (`change_notes/2026-12-12_sound-fixes-e5.md`) | `js/audio_*.js`, `js/hud.js`, `js/trophy_cabinet.js` |
| E6 | Engine audit verify: 8 बिंदु पहले से ठीक; badges (#7) और time-foul (#8, `rules.js` permission) आज ठीक; ग़लत Iron Wall वापस | 🟡 (`change_notes/2026-12-12_engine-audit-e6.md`) |
| E7 | Stage variety **Phase C पूरा**: 3 छोटा desk, 4 boss, 5 फिसलता, 6 रबर, 7 speed, 8 double flick, 9 चिपका, 10 दो रबर, 11 boss + छोटा desk + Hard. बाकी: फ़ोन पर balance; Phase D (Chapter 2) बाद में | 🟡 (`change_notes/2026-12-12_stage-twists-phase-c-lite.md`) | Claude / Antigravity |
| E8 | Android version: code 6, name 1.1.0 | 🟡 (`change_notes/2026-12-12_photos-reset-version.md`) | APK build: Antigravity |


---

## D. आख़िर में — यूज़र / Antigravity के करने के काम (Claude नहीं करेगा)

1. **Phone test (Antigravity):**
   - `handoff/plans/2026-12-11_phone-playtest-request.md` — physics/bot playtest (9 मैच)
   - `change_notes/2026-12-12_story-arcade-modes.md` — Home, Arcade, स्टार की checklist
   - `change_notes/2026-12-12_android-back-button.md` — back बटन की checklist (असली फ़ोन ज़रूरी)
   - `change_notes/2026-12-12_photos-reset-version.md` — rival photos, पूरा reset, click sound, version 1.1.0
   - `change_notes/2026-12-12_stage-twists-phase-c-lite.md` — Story stage twists, sticker, balance राय
   - `change_notes/2026-12-12_engine-audit-e6.md` — badges (Iron Wall / Speed Duel / Edge Walker)
   - `change_notes/2026-12-12_sound-fixes-e5.md` — unlock, background, pause, mute, ALL SOUND
   - `change_notes/2026-12-12_ui-cleanup-e1-e4.md` — avatar picker, ख़ाली नाम, warmup, labels, fonts
   - `change_notes/2026-12-12_bot-obstacle-aware.md` — bot रुकावट से बचता है या नहीं, boss match का समय
   - `change_notes/2026-12-12_boss-desk-pen-skins.md` — boss रुकावट, पेन skin, Story पेन fix की checklist
   - `change_notes/2026-12-12_extras-daily-boss.md` — B1–B5 (vibration, aim line, daily, इनाम, achievements, slow-mo, boss) की checklist
   - नतीजे `handoff/fetched_data/` में लिखें।
2. **Commit + push (Antigravity, यूज़र की मंज़ूरी से):** branch `feat/story-arcade-modes`। Commit में `android/debug.keystore`, `.env`, keys, `*.apk` **न** जाएँ।
3. **Merge to `main`:** सिर्फ़ यूज़र करेगा, phone test पास होने के बाद।
