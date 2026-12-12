# 📝 CHANGE NOTE: Taaliyan (cheer) aur boo ki awaaz rukti nahi thi

**तारीख़:** 2026-12-12
**लिखा:** Claude Code
**Branch / Commit:** `feat/arenas-camera-intro` @ `e8093e7` (+ यह बदलाव, अभी commit नहीं)
**किस डिज़ाइन/डेटा से:** यूज़र का mobile test (sandbox/game.html, Android phone browser)

## क्या बदला
- **समस्या:** round या match जीतने पर `assets/audio/cheer.mp3` (20 s) और हारने पर `boo.mp3` (5 s) बजती थीं। Code इन्हें कभी नहीं रोकता था, तो ये अगले round, pause, quit और app के background में जाने पर भी बजती रहती थीं।
- **Fix (`js/audio_manager.js`):**
  - Cheer/boo अब सिर्फ़ ~2.5 s बजती हैं, फिर 0.6 s में धीरे से बंद होती हैं।
  - नया `stopResultSounds(fadeMs)`। एक नई cheer/boo से पहले पुरानी बंद होती है (दोनों साथ नहीं बजतीं)।
  - App background में जाने पर (`visibilitychange` / `pagehide`) तुरंत बंद।
- **Fix (`js/main.js`):**
  - `resetRound()` (अगला round) और HUD `pause` पर cheer/boo बंद; `quit` पर तुरंत बंद।
  - Pass & Play में P2 जीते तो boo की जगह cheer (दोनों खिलाड़ी असली इंसान हैं)।
- Physics, bot, rules, locked files: कुछ नहीं बदला।
- Cache-bust: `index.html` में `audio_manager.js?v=s1`, `main.js?v=c4`; `js/sound.js` में `audio_manager.js?v=s1`; `js/main.js` में `sound.js?v=s1`। (सब जगह एक ही `?v`, नहीं तो AudioManager के दो instance बन जाते।)

## कौन-सी फ़ाइलें बदलीं
- `js/audio_manager.js`, `js/main.js`, `js/sound.js`, `index.html`
- `android/app/src/main/assets/` में इन चारों की बिल्कुल एक जैसी copy (`cmp` से जाँचा)
- `sandbox/game.html` (`node sandbox/make_game_page.mjs` से दोबारा बनाया)

## Claude ने क्या test किया (browser, `index.html`)
- Cheer: 1 s पर बज रही थी, ~3.4 s पर बंद (volume वापस 1 पर)।
- Cheer बजते समय `resetRound()` → 0.4 s में बंद।
- Boo बजते समय Pause → बंद।
- Cheer के तुरंत बाद boo → सिर्फ़ boo बजी।
- `pagehide` (background) → cheer तुरंत बंद।
- सिर्फ़ एक AudioManager instance (`window.AudioManager === gameSynth.manager`)। Console में 0 error।

## Antigravity क्या टेस्ट करे
- [ ] Android phone पर (browser + APK): round जीतकर taaliyan ~3 s में बंद हों; अगले round में न बजें।
- [ ] Round हारने पर boo ~3 s में बंद।
- [ ] Taaliyan बजते समय: Pause, Quit to HQ, home बटन (app background) → तुरंत चुप।
- [ ] Pass & Play: P2 के जीतने पर taaliyan, boo नहीं।
- [ ] Match जीतने पर result screen की bell/level-up आवाज़ पहले जैसी।

## पता है पर अभी बाकी
- Bot का pen सिर्फ़ सरकता है (spin कम): `js/bot.js` (locked) में है, यूज़र की मंज़ूरी नहीं, नहीं छुआ।
- Vibration: code ठीक है; यूज़र के phone पर Settings → VIBRATION OFF/ON से जाँच बाकी।
- Flick की आवाज़ हमेशा पूरी volume पर (power से नहीं बदलती); level up और badge unlock एक ही file। अभी नहीं बदला।
- यूज़र से पूछना है कि और कौन-सी आवाज़ें ठीक नहीं लगीं।

## ठीक किए बग
- यूज़र report (mobile test): "taaliyon ki awaaz bajti rehti hai" → FIXED
