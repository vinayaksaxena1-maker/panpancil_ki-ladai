# 📝 CHANGE NOTE: Step 8 हिस्सा 2 — कैमरा व्यू (Classic / Real / Top) + मैच इंट्रो

**तारीख़:** 2026-12-13
**लिखा:** Claude Code
**Branch / Commit:** `feat/arenas-camera-intro-2` (अभी commit नहीं हुआ)
**किस डिज़ाइन/डेटा से:** `handoff/plans/2026-12-12_FINAL_arena-5-camera-intro-plan.md` (हिस्से 4–6) + `sandbox/desk_adapter.js` (sandbox में पहले से मंज़ूर logic)

## क्या बदला
- **3 कैमरा व्यू:**
  - **Classic** (default) पहले वाला कैमरा ही है, नंबर बिलकुल वही हैं।
  - **Real** नीचा, बेंच पर बैठे बच्चे जैसा व्यू है।
  - **Top** ऊपर से देखने वाला व्यू है।
  - Portrait, landscape और tablet के लिए अलग-अलग नंबर हैं।
- **HUD कैमरा बटन:**
  - नीचे दाईं तरफ़ पीला बटन है (104×48 px)।
  - एक टैप करने पर अगला व्यू आता है: CLASSIC → REAL → TOP।
  - बटन से flick शुरू नहीं होता।
  - Power meter बाईं ओर है और pause बटन ऊपर, इसलिए बटन इनसे नहीं टकराता।
- **मैच इंट्रो (3.5 सेकंड):**
  - मैच शुरू होते ही कैमरा arena के ऊपर उड़कर आता है। Arena D और E का रास्ता अलग है।
  - नीचे एक बैनर दिखता है: "STAGE • ARENA का नाम", "VS विरोधी", और rival की फोटो।
  - **कहीं भी टैप करने पर इंट्रो छूट जाता है।** वह टैप flick नहीं बनता। Pause बटन चलता रहता है।
  - इंट्रो के दौरान flick बंद रहता है, turn timer रुका रहता है, और bot की पहली चाल इंट्रो के बाद (0.45s पर) चलती है।
  - Pause करने पर या ऐप background में जाने पर इंट्रो भी रुक जाता है।
  - Quit करने पर इंट्रो रद्द हो जाता है। Restart करने पर इंट्रो दोबारा नहीं चलता।
  - इंट्रो सिर्फ़ मैच की शुरुआत में चलता है, हर राउंड पर नहीं।
- **Settings (Honors → Settings → CAMERA):**
  - "MATCH VIEW" में CLASSIC / REAL / TOP बटन हैं।
  - "MATCH INTRO" का ON/OFF toggle है।
- **storage.js:**
  - `settings.cameraView` (default `'classic'`) और `settings.introEnabled` (default `true`) जोड़े गए।
  - गलत value आने पर default लग जाता है।
  - **पुरानी save नहीं मिटती।** जाँचा गया: profile और XP वही रहे।
- **i18n:** CAMERA सेक्शन, व्यू के नाम, skip वाला टेक्स्ट और arena के नाम English, Hinglish और हिंदी तीनों में हैं।

## कौन-सी फ़ाइलें बदलीं
- `js/arena/arena_game.js`: कैमरा व्यू, HUD बटन, इंट्रो और Settings के handlers (`window.pfSetCameraView`, `window.pfToggleIntro`)।
- `js/main.js`:
  - `updateCameraView()` अब `applyCameraView()` से चलता है।
  - `setGameMode()` के आख़िर में `startMatchIntro()` जोड़ा।
  - `storage.js?v=cam1` और `arena_game.js?v=g4` पर version bump किए।
- `js/storage.js`: 2 नई settings और उनकी जाँच (यूज़र की मंज़ूरी से)।
- `js/i18n.js`: नई keys, और भाषा बदलने पर कैमरा बटन का label भी बदलता है।
- `index.html`: Settings में CAMERA सेक्शन जोड़ा। Version bump: `main.js?v=c17`, `hud.css?v=c4`, `i18n.js?v=r2`, `trophy_cabinet.css?v=cam1`।
- `css/hud.css`: कैमरा बटन और इंट्रो बैनर की styling।
- `css/trophy_cabinet.css`: 3 बटन वाली row (`.hb-seg--3`)।
- सब फ़ाइलें `android/app/src/main/assets/` में भी copy कर दी गईं।
- `pens.js`, `rules.js`, `bot.js`, `progression.js` और `desk.js` में कोई बदलाव **नहीं** किया।

## ब्राउज़र में जाँचा (375×812 और 844×390)
- बूट पर Classic कैमरा पहले जैसा है: fov 66, (0, 1.05, 0.94)।
- इंट्रो के दौरान flick बंद था और timer 02:45 पर रुका रहा। इंट्रो ~3.5s बाद ख़त्म हुआ, कैमरा Classic पर लौटा और timer फिर चलने लगा।
- टैप से skip हुआ। Pause में इंट्रो रुका रहा: 1.2s तक elapsed 0.1 से आगे नहीं बढ़ा।
- Bot की पहली चाल इंट्रो के दौरान रुकी रही और इंट्रो के बाद चली।
- HUD बटन से CLASSIC → REAL → TOP बदला और setting save हुई। Real व्यू में असली pointer से flick किया और pen सही दिशा में गया।
- Stage 3 (छोटी desk): Classic और Top में पूरी desk दिखी। Real में chalk वाला पूरा खेल का area दिखा, सिर्फ़ desk की लकड़ी का पास वाला किनारा कटता है।
- Landscape: तीनों व्यू के landscape नंबर लगे और बटन सही जगह पर रहा।
- Settings में intro OFF करने पर अगले मैच में इंट्रो नहीं चला। Toggle और बटन 48px ऊँचे हैं।
- कोई game error नहीं आई।

## Antigravity क्या टेस्ट करे (फ़ोन पर)
- [ ] Story मैच शुरू करें: इंट्रो उड़ता दिखे, बैनर में stage, arena का नाम और rival दिखें। ~3.5s बाद खेल शुरू हो।
- [ ] इंट्रो के बीच स्क्रीन पर टैप करें: इंट्रो तुरंत ख़त्म हो और pen न हिले।
- [ ] जिस मैच में bot पहले खेलता है, उसमें bot इंट्रो ख़त्म होने के बाद ही चले।
- [ ] इंट्रो के बीच pause दबाएँ, फिर resume करें: इंट्रो वहीं से आगे चले। Home button से ऐप background में ले जाकर वापस आएँ, तब भी यही हो।
- [ ] इंट्रो के बीच pause → Quit करें, फिर नया मैच शुरू करें: सब सामान्य रहे।
- [ ] इंट्रो के बीच pause → Restart करें: इंट्रो दोबारा न चले और bot की चाल दो बार न हो।
- [ ] HUD कैमरा बटन से तीनों व्यू में खेलें: aim सही रहे और बटन power meter या flick से न टकराए।
- [ ] Stage 3 और Stage 11 (छोटी desk) में तीनों व्यू जाँचें।
- [ ] Settings → CAMERA: व्यू बदलें और intro OFF करें। ऐप बंद करके खोलें तो setting याद रहे।
- [ ] भाषा को हिंदी या Hinglish करें: CAMERA सेक्शन, बटन का label और बैनर उसी भाषा में दिखें।
- [ ] FPS पहले जैसा रहे। इंट्रो में कोई अटकन हो तो वीडियो भेजें।
- [ ] पुराने यूज़र की save (XP, pens, streak) बनी रहे।

## पता है पर अभी बाकी
- Arena बनने में ~2s लगते हैं (Test 6)। यह इंट्रो से पहले होता है, और loading label अभी नहीं है।
- हिस्सा 3: Settings में HIGH quality का विकल्प।
- Arena music: Antigravity की फ़ाइलों का इंतज़ार है।

## ठीक किए बग
- कोई नहीं (नया feature)।
