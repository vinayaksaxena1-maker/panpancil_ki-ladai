# 📝 CHANGE NOTE: Match Setup → Stitch "Versus" (Arena)

**तारीख़:** 2026-12-10
**लिखा:** Claude Code
**Branch / Commit:** `ui/arcade-redesign` @ uncommitted (working copy)
**किस डिज़ाइन/डेटा से:** `stitch-pen-fight/screens/08-versus-duel-last-bench-showdown.html` + `stitch-pen-fight/DESIGN.md`

## क्या बदला
- `#match-setup-overlay` अब पूरी तरह नया है। यह HQ जैसा dark comic shell है, और नीचे के nav में ARENA active है।
- **Stitch 08 का layout रखा:**
  - टेढ़ा banner "DESK SHOWDOWN", जिसमें mode का chip भी है।
  - VS BOT / PASS & PLAY का switch।
  - दो versus cards: P1 teal, P2 लाल।
  - बीच में VS का धमाका, साथ में FATAAK! और DHISHUM! वाले stickers।
  - Rules की पट्टी और बड़ा "CLASH ON DESK!" बटन।
- **VS BOT mode:**
  - **P1 card:** save से नाम, LVL, equipped pen, उसकी photo और 3 meters (Mass, Flick speed, Desk grip)। "CHANGE PEN" बटन Pen Pouch खोलता है।
  - **P2 card:** अभी वाले Gauntlet stage का rival: photo, नाम, stage नंबर, उसका pen और pen के stats। यह वही rival है जिससे match असल में शुरू होता है।
  - **Difficulty:** Easy / Normal / Hard। साथ में असली XP bonus दिखता है (Base / +15 / +30), जो `progression.js` से लिया है।
- **PASS & PLAY mode:** दोनों players के cards पर ◀ और "NEXT PEN" बटन हैं, और phone आगे देने का note भी है।
- **School theme हटाई:** notebook page, Page/Date, Roll No, "Class 7-B Rival", "Recess", "teak bench", "Rule #2 haath table" जैसा text हटाया। Stitch में लिखे "Last Bench", "Period 4" और "Classroom HQ" भी नहीं लिए।
- **Stitch के ये हिस्से नहीं लिए, क्योंकि game में इनका system नहीं है:**
  - "TUNE PEN" और "Equipped mod" (कोई mod system नहीं)।
  - "Haptic toggle" (game में vibration नहीं है)।
- **बग ठीक:** पहले rival का नाम हमेशा "Vikram 'Backbencher'" दिखता था, चाहे match किसी से भी हो। अब असली rival दिखता है।
- **JS (`index.html`):**
  - `switchMatchSetupTab`, `selectSetupDifficulty`, `cyclePassPlayPen` (अब ◀ के लिए direction भी लेता है) और `syncMatchSetup` नए लिखे।
  - नए functions: `renderSetupCards`, `launchMatchFromSetup`, `refreshMatchSetup`।
  - `launchSingleDuelMatch` और `launchPassPlayMatch` के अंदर कोई बदलाव नहीं, बस rival के pen का map अब shared `SETUP_PEN_KEY_MAP` से आता है।
  - `pfNavigate`: Arena से किसी और screen पर जाते समय setup screen बंद होती है।
- **`i18n.js`:** नई `vs.*` keys (English, Hinglish, हिंदी)। Language बदलने पर cards फिर से render होते हैं।

## कौन-सी फ़ाइलें बदलीं
- `index.html`
- `css/match_setup.css` (पूरी नई। पुरानी `.hatched-*` और `.diff-btn-*` classes हटाईं, कहीं और इस्तेमाल नहीं होती थीं)
- `js/i18n.js`
- Android copy: ऊपर की तीनों फ़ाइलें → `android/app/src/main/assets/`
- Locked files नहीं छुए।

## Antigravity क्या टेस्ट करे
Viewport: 412×915 और 360×800। English और हिंदी दोनों में।
- [ ] इन चारों रास्तों से Arena खुले: HQ का "Instant Battle", HQ nav का ARENA, बाकी screens का ARENA tab, और HQ mission card का "FIGHT NOW"।
- [ ] HQ के "Friend Duel" से screen सीधे PASS & PLAY पर खुले।
- [ ] VS BOT: P1 पर सही नाम, LVL और equipped pen हो। P2 पर अभी के stage का rival हो (stage 4 = SAMEER, REYNOLDS 045)।
- [ ] CHANGE PEN → Pen Pouch। वहाँ pen बदलो और ARENA पर लौटो: नया pen दिखे।
- [ ] Easy / Normal / Hard: highlight और XP note बदले। Hard पर match खेलने पर bot सच में hard हो।
- [ ] CLASH ON DESK! (bot): match शुरू हो और HUD पर rival का नाम सही हो।
- [ ] PASS & PLAY: दोनों तरफ़ ◀ और NEXT PEN चलें। CLASH से 2-player match शुरू हो और दोनों pens वही हों जो चुने थे।
- [ ] Back (←), BACK TO HQ, ⚙ और nav के सारे tabs सही screen खोलें।
- [ ] VS sticker किसी नाम को न ढके। Horizontal scroll न आए। सारे बटन ≥ 44px हों।

## पता है पर अभी बाकी
- Rival की photo `assets/opponents/stage_NN.jpg` से आती है। वह school uniform वाले पुराने चित्र हैं।
- **P1 का LVL:** यह `getMenuLevel` से आता है, जिसके level नाम अब भी school वाले हैं (यहाँ सिर्फ़ नंबर दिखता है)।
- **HUD में P2 का नाम:** Pass & Play में यह "Player 2 (Rival)" आता है और avatar stage 2 की photo है। यह HUD का पुराना logic है, बाद में HUD screen के साथ ठीक होगा।
- **"Butterflow" की photo:** pen की photo `COMPASS_PENS` से आती है, इसलिए Butterflow पर TRIMAX की photo दिखती है। यह पहले से known है।
- **Fonts:** `Anybody` और `Space Grotesk` अब भी नहीं आए हैं।

## ठीक किए बग
- Match setup में rival का नाम और pen हमेशा "Vikram 'Backbencher'" और "Trimax Gold" रहते थे। अब असली rival दिखता है।
