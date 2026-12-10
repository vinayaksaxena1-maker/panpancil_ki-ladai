# 📝 CHANGE NOTE: Battle HUD + Pause menu (dark comic redesign)

**तारीख़:** 2026-12-10
**लिखा:** Claude Code
**Branch / Commit:** ui/arcade-redesign (commit नहीं हुआ)
**किस डिज़ाइन/डेटा से:** `stitch-pen-fight/screens/` (Battle HUD screens, Gully Manga Gauntlet dark comic)

## क्या बदला
- Match के दौरान दिखने वाला HUD (`#game-hud-overlay`) नए dark comic look में बदला।
  - ऊपर: mode chip ("STAGE 01 • VS BOT" या "PASS & PLAY"), round, timer और 48px का pause बटन।
  - P1 कार्ड teal रंग में और P2 कार्ड लाल रंग में। हर कार्ड में नाम, pen और 3 diamond score pips हैं। जिसकी बारी हो उसका कार्ड चमकता है।
  - "YOUR TURN" / "RIVAL TURN" / "PLAYER 2 TURN" pill।
  - बीच में comic sticker banner आता है (KNOCKOUT, DOUBLE FALL, TIME'S UP, VICTORY, DEFEATED)। हार या गिरने पर लाल, टाई पर teal रंग।
  - बाईं तरफ़ power meter (teal→mustard→red)। 80% से ऊपर जाने पर इसमें लाल glow आता है।
- Pause menu नया dark card बना।
  - Score summary, भाषा बटन, sound switch, bot difficulty, और RESUME / RESTART MATCH / QUIT TO HQ बटन।
  - Pass & Play में bot difficulty की row छिपा दी गई है।
- School थीम हटाई: "RECESS PERIOD 4 • BENCH #", roll number (R#14), PT Tiwari Sir वाला box, "Teacher Whistle" toggle (यह किसी काम का नहीं था), code of conduct note, notebook lines और ruler।
- Bug fix: Pass & Play में P2 का नाम "Player 2 (Rival)" आता था और stage_02 की photo दिखती थी। अब नाम "PLAYER 2" आता है और P2 का icon दिखता है।
- HUD का root `pointer-events: none` है, इसलिए desk पर flick कहीं भी नहीं रुकता। सिर्फ़ pause बटन और दोनों avatar बटन touch लेते हैं।
- नए i18n keys (english / hinglish / hindi): `hud.mode_*`, `hud.power_label`, `hud.victory_*`, `hud.defeat_*`, `hud.timeup_*` और `hud.stamp_*`। `pause.*` के text भी छोटे और school-free किए गए।

## कौन-सी फ़ाइलें बदलीं
- `index.html`: HUD और pause का markup, `setPauseDifficulty`, `launchPassPlayMatch` का P2 नाम, और cache versions `gmg_bh1`।
- `css/hud.css` पूरी नई लिखी गई।
- `js/hud.js`: सिर्फ़ styling वाली lines और text बदले। Events, timer और score logic वैसे ही हैं।
- `js/i18n.js`
- ऊपर की सभी फ़ाइलें `android/app/src/main/assets/` में copy की गईं।

## Antigravity क्या टेस्ट करे
- [ ] VS BOT match: pen को पीछे खींचें। Power meter भरना चाहिए और flick चलना चाहिए।
- [ ] Desk पर कहीं भी drag करें (power meter और ऊपर के कार्ड के आस-पास भी)। कुछ भी touch नहीं रोकना चाहिए।
- [ ] Turn बदलने पर सही कार्ड चमके और सही pill दिखे।
- [ ] Point मिलने पर KNOCKOUT banner आए और pips भरें। Match ख़त्म होने पर VICTORY / DEFEATED आए।
- [ ] Pause: timer रुके; भाषा बदलें तो HUD का text बदले; sound on/off हो; difficulty बदले और save हो।
- [ ] RESUME, RESTART MATCH और QUIT TO HQ तीनों बटन चलें।
- [ ] Pass & Play: chip में "PASS & PLAY" हो, P2 का नाम "PLAYER 2" हो, P2 icon दिखे और pause में difficulty की row न दिखे।
- [ ] Timer 00:00 होने पर TIME'S UP banner आए।
- [ ] 360×800 और 412×915 पर कुछ भी कटे नहीं। Notch / safe-area सही रहे।
- [ ] Android WebView पर भी यही सब जाँचें।

## पता है पर अभी बाकी
- 3D scene में blackboard पर अब भी school text है ("THOUGHT: Work is Worship", "BENCH #4 CHAMPIONSHIP", "7B")। यह 3D texture है (`main.js` / `desk.js`; `desk.js` locked है), HUD का हिस्सा नहीं।
- `main.js` banner को English sub-text भेजता है ("Bench belongs to you!")। HUD उसे translated text से बदल देता है, पर `main.js` में यह text अब भी मौजूद है।
- Pass & Play में P2 avatar दबाने पर अब भी rival dossier खुलता है।
- Fonts Anybody और Space Grotesk अभी local नहीं हैं, इसलिए fallback fonts दिख रहे हैं।

## ठीक किए बग
- Pass & Play में P2 का नाम और photo ग़लत आना (report file नहीं थी)।
