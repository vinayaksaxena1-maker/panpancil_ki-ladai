# 📝 CHANGE NOTE: Android back बटन (हर स्क्रीन पर सही काम)

**तारीख़:** 2026-12-12
**लिखा:** Claude Code
**Branch / Commit:** `feat/story-arcade-modes` (Story/Arcade वाले काम के ऊपर) — अभी commit नहीं
**किस डिज़ाइन/डेटा से:** यूज़र की रिक्वेस्ट (सुझाव: back बटन)

## समस्या
गेम एक ही पेज है, इसलिए WebView में back की कोई history नहीं होती। Android का back बटन (या gesture) **किसी भी स्क्रीन पर ऐप सीधे बंद कर देता था**, मैच के बीच में भी।

## क्या बदला
- `MainActivity.onBackPressed()` अब पेज से पूछता है (`window.pfHandleBack()`)।
  - पेज `"handled"` लौटाए तो ऐप खुला रहता है।
  - ऐप तभी बंद होता है जब जवाब `"exit"` हो, या पेज/handler तैयार न हो (fallback)।
- नई फ़ाइल `js/back_nav.js`: एक बार back दबाने पर सबसे ऊपर वाली चीज़ बंद होती है:

| स्क्रीन | Back दबाने पर |
|---|---|
| Avatar picker, How to Play, Rival/Player dossier, Rank ladder | popup बंद |
| मैच चल रहा है | **Pause मेन्यू खुलता है** (गलती से मैच नहीं छूटता) |
| Pause मेन्यू खुला है | Pause बंद, मैच फिर शुरू |
| Arcade result card | Arcade Levels |
| Story result card | HQ |
| Sign-up (Home से या HQ एडिट से खुला) | ✕ जैसा: Home या HQ, बिना सेव किए |
| Tournament map, Pens, Match setup, Honors/Settings | HQ |
| HQ, Arcade Levels | Home |
| Home | नीचे संदेश आता है "Press back again to exit"; 2 सेकंड के अंदर फिर back दबाने पर ऐप बंद |

- Arcade के Pause मेन्यू में:
  - Quit बटन पर अब **"QUIT TO LEVELS"** लिखा है।
  - Bot difficulty बदलने वाली line छिपा दी है, क्योंकि Arcade में difficulty level से तय होती है।
  - Story में दोनों चीज़ें पहले जैसी हैं।
- अगर back संभालते वक्त कोई JS error आए, तो खिलाड़ी फँसे नहीं: Home पर ले जाता है, और Home पर हो तो ऐप बंद कर देता है।

## कौन-सी फ़ाइलें बदलीं
- `js/back_nav.js` (नई)
- `android/app/src/main/java/com/deskduel/penfight/MainActivity.java`: `onBackPressed` → `evaluateJavascript`। Compile check पास हुआ (`javac` + `android-35/android.jar`, androidx.webkit के लिए stub)। पूरा Gradle build नहीं चलाया।
- `js/hud.js`: Arcade में Pause का label और difficulty line।
- `js/i18n.js`: `arcade.quit_levels` और `arcade.exit_hint` (English / Hinglish / हिंदी)।
- `css/arcade.css`: `.pf-back-toast`
- `index.html`: `back_nav.js` लोड होता है; version tags `bk1`।
- Android assets में कॉपी किया और hash मिलते हैं: index `8afa3ad5e1f2`, back_nav `26def31d7b3e`, hud `32f517bbb28a`, i18n `f27f2283b1ba`, arcade.css `446b0cc50db2`।

## मैंने क्या चेक किया (ब्राउज़र में `pfHandleBack()` बुलाकर)
- Home पर पहला back दबाने पर `handled` लौटा और संदेश दिखा। 0.3 सेकंड बाद दूसरा back → `exit`। 2 सेकंड बाद एक back → फिर `handled`।
- Sign-up + avatar picker: पहले back से picker बंद हुआ, दूसरे back से Home।
- Tournament map, Pens और Settings: हर एक से back → HQ। Rank ladder: back → popup बंद।
- HQ → Home।
- Arcade मैच:
  - पहले back से Pause खुला: "QUIT TO LEVELS" दिखा, difficulty line छिपी थी।
  - दूसरे back से Pause बंद हुआ और मैच चालू रहा।
  - Result card → Levels → Home।
- Story मैच: Pause में difficulty line और "QUIT TO HQ" दिखे। Result card → HQ।

## Antigravity क्या टेस्ट करे (असली फ़ोन / APK — ज़रूरी, ब्राउज़र में hardware back नहीं होता)
- [ ] ऊपर की table की हर line को बटन वाले back और gesture back (swipe) दोनों से जाँचें।
- [ ] मैच के बीच back → Pause खुले, ऐप बंद न हो। Bot के turn के दौरान भी जाँचें।
- [ ] Home पर एक बार back → संदेश दिखे। फिर back → ऐप बंद हो।
- [ ] ऐप शुरू होते ही (loading के दौरान) back दबाएँ → ऐप ठीक से बंद हो, अटके नहीं।
- [ ] Android 13/14+ पर predictive back gesture का animation अजीब तो नहीं लगता।

## पता है पर अभी बाकी
- Android 13+ का नया predictive back API (`OnBackInvokedCallback`) नहीं जोड़ा। `onBackPressed` अभी भी चलता है क्योंकि manifest में `enableOnBackInvokedCallback` नहीं है। आगे target SDK बढ़ाने पर इसे बदलना पड़ सकता है।
- Story मैच के test से preview ब्राउज़र के save में XP जुड़ा। यह सिर्फ़ test ब्राउज़र का data है, फ़ोन का नहीं।

## ठीक किए बग
- Back बटन ऐप बंद कर देता था → FIXED (कोई bug report फ़ाइल नहीं थी)।
- Arcade Pause में "QUIT TO HQ" लिखा होना (पिछले नोट में "बाकी" में था) → FIXED।
