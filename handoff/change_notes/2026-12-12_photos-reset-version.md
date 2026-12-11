# 📝 CHANGE NOTE: Arcade rival photos, पूरा reset, click sound हटाया, Android version (C1, E8)

**तारीख़:** 2026-12-12
**लिखा:** Claude Code
**Branch / Commit:** `feat/story-arcade-modes` (uncommitted)
**Locked फ़ाइलें:** नहीं छुईं।

## क्या बदला
1. **C1 — Arcade rivals की 20 photos:**
   - `handoff/stitch_designs/arcade_rivals/rival_01.jpg … rival_20.jpg` को `assets/arcade_rivals/` और Android assets में कॉपी किया।
   - सब 256×256 JPG, 18–28 KB, कोई duplicate नहीं।
   - Request में दिए विवरण से मिलान किया: जैसे 11 के चश्मा, 15 के monitor badge, 16 के हाथ में tiffin, 05 बड़ा दादा।
   - Code पहले से तैयार था (`arcade.js` का photo slot), इसलिए code नहीं बदला।
   - अब `rival_01.jpg` वाला 404 भी नहीं आता।
2. **RESET ALL PROGRESS (यूज़र का फ़ैसला: सब मिटे):**
   - `js/trophy_cabinet.js` अब ये saves मिटाता है:
     - `penfight_save_v2` (Story)
     - `penfight_arcade_v1`
     - `penfight_daily_v1`
     - `penfight_extras_v1` (इनाम, achievements, game prefs)
     - `penfight_career_v1`
   - **ज़रूरी:** `penfight_career_v1` बहुत पुरानी v1 save है। Story save ख़ाली मिलने पर `storage.js` उसी से XP और badges फिर भर देता था, इसलिए reset के बाद भी पुराना XP लौट सकता था। अब वह भी मिटती है।
   - "How to play देखा" और migration के flags रहते हैं; ये progress नहीं हैं।
   - Reset की चेतावनी का text तीनों भाषाओं में बदला, अब उसमें Arcade, Daily और इनाम भी लिखे हैं।
3. **`sfx_ui_click.mp3` हटाई (यूज़र का फ़ैसला):**
   - `assets/audio/` और Android assets, दोनों से।
   - Click की आवाज़ पहले से synth (`audioSynth.playClick()`) से बजती है, इसलिए आवाज़ में कोई फ़र्क नहीं।
   - सिर्फ़ पुराने `android/app/build/` intermediates में इसका नाम है, जो अगले build पर अपने आप नए बनते हैं।
4. **E8 — Android version:** `android/app/build.gradle`: `versionCode 5 → 6`, `versionName "1.0.7" → "1.1.0"`। Story/Arcade modes जैसा बड़ा feature आया है, इसलिए minor version बढ़ाया।
- Versions: `trophy_cabinet.js?v=r1`, `i18n.js?v=r1`। Android में कॉपी करके मिलान किया।

## Claude ने ब्राउज़र में जाँचा
- 20 में से 20 photos load हुईं (256 px)। `pfArcadeRivalAvatar(7)` → `rival_07.jpg`। कोई 404 नहीं।
- Reset test:
  - हर save में नकली progress डाला, जिसमें v1 save में XP 999 था।
  - Reset के बाद सिर्फ़ `howto_seen`, `migrations` और एक नया ख़ाली profile बचे। XP या badges वापस **नहीं** आए। Daily card पर streak 0।
  - उसके बाद सारी असली saves वापस रख दीं।

## Antigravity क्या टेस्ट करे (फ़ोन)
- [ ] Arcade के levels 1–20: HUD और result में हर rival की अपनी photo दिखे।
- [ ] Settings → RESET ALL PROGRESS: Story, Arcade levels/stars, Daily streak, इनाम/achievements सब शुरू से हों।
- [ ] Buttons पर click की आवाज़ पहले जैसी आए।
- [ ] नया APK version 1.1.0 (code 6) दिखाए, और पुराने APK के ऊपर install हो जाए।
