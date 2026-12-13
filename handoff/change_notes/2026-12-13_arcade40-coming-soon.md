# 📝 CHANGE NOTE: Arcade 40 levels (PRO DESK) + Coming Soon (Arcade 41, Season 2, Pens, Items)

**तारीख़:** 2026-12-13
**लिखा:** Claude Code
**Branch / Commit:** balance/story-early-easy (uncommitted, user commits at the end)
**किस डिज़ाइन/डेटा से:** user का सीधा अनुरोध (chat)

## क्या बदला
- **Arcade 20 → 40 levels:** level 1-20 बिल्कुल पहले जैसे हैं। 21-40 नया हिस्सा "PRO DESK" है, grid में लाल header के साथ।
  - Bot ताक़त:
    - EASY track का bot 0 → 0.4 तक जाता है।
    - NORMAL track का bot 1 → 1.4 तक जाता है।
    - HARD track पहले से top पर है, इसलिए 2 ही रहता है।
    - Aim step 11 → 14 तक तेज़ होता है। `js/bot.js` `setStageScale` की सीमा 11 से 14 की गई; Story 1-11 ही भेजता है, इसलिए Story पर कोई असर नहीं।
  - हर PRO level पर desk पर रुकावटें हैं:
    - level 21-29 पर 1 रुकावट;
    - level 31-39 पर 2 रुकावटें;
    - BOSS levels (25/30/35/40) पर 3-4 रुकावटें।
  - रुकावटें spawn के बीच की सीधी लाइन से बाहर रखी गई हैं।
  - नए rival नाम (LALLU … SIKANDAR) और भारी pens।
  - पुराने save: level 20 clear हो तो level 21 अपने आप खुल जाता है।
  - Stars अब /120 में गिने जाते हैं।
  - Level 20 जीतने पर title "PRO DESK UNLOCKED!" आता है। "ARCADE CHAMPION!" अब level 40 पर आता है।
  - Home का subtitle अब "40 levels" कहता है।
  - Photo probe: `assets/arcade_rivals/rival_21.jpg` न हो तो 22-40 नहीं खोजे जाते (पहले 20 बार 404 आता था)। तब तक Story की photos दिखती हैं।
- **Level 41 "COMING SOON"** tile grid के आख़िर में है। दबाने पर toast आता है: "More levels coming soon!"
- **Story:** Gauntlet path के आख़िर में (FINAL STAGE के बाद) "SEASON 02 • COMING SOON" card जोड़ा।
- **Home screen (user ने कहा: Season 2 सबको दिखे):**
  - Story / Arcade / Daily के नीचे "SEASON 02 • COMING SOON" card है, जिसमें लिखा है: New rivals • new arenas • new pens।
  - Card पर लाल "UPDATE" tag है और rocket icon हल्का हिलता है (reduced-motion में नहीं)।
  - ऊपर के badge में अब "SEASON 01 • S2 SOON" दिखता है।
  - Card button नहीं है, क्योंकि अभी खोलने को कुछ नहीं है।
  - Versions: `arcade.css?v=s2c`, `i18n.js?v=r16`।
- **Pen Pouch:** grid के आख़िर में "MORE PENS • COMING SOON" card जोड़ा। यह ALL और LOCKED filter में दिखता है।
- **Items (Rewards sheet):** Avatar Frame और Pen Skin की कतार के आख़िर में "MORE COMING SOON" chip जोड़ा।
- i18n: English और Hinglish के साथ Hindi भी जोड़ी।

## कौन-सी फ़ाइलें बदलीं
- `js/arcade.js`, `js/bot.js` (locked; user ने अनुमति दी है, सिर्फ़ clamp 11→14), `js/main.js` (bot import version)
- `js/extras.js`, `js/i18n.js`, `index.html`
- `css/arcade.css`, `css/campaign.css`, `css/compass.css`
- versions: `arcade.js?v=a41`, `main.js?v=a40` (bot `a40`), `extras.js?v=s2a`, `i18n.js?v=r15`, `arcade/campaign/compass.css?v=s2a`
- सब `android/app/src/main/assets/` में copy किया (cmp से जाँचा)।

## Claude ने browser में जाँचा (375×812)
- [x] पुराना save (NORMAL 1-20 clear): "20/40 CLEARED", "PLAY LEVEL 21", ★ 40/120। 41 tiles, PRO DESK header और 41 COMING SOON tile दिखे।
- [x] Level 21 match शुरू हुआ: 1 रुकावट, skill 1, aim scale 0.88।
- [x] Level 25 पर लॉक toast आया। COMING SOON tile दबाने पर toast आया।
- [x] Level 20 जीत पर "PRO DESK UNLOCKED!" और NEXT दिखा। Level 40 जीत पर "ARCADE CHAMPION!" आया और NEXT नहीं दिखा।
- [x] Gauntlet में Season 02 card, Pen Pouch में More Pens card, Rewards sheet में 2 soon chips दिखे।
- [x] Hinglish text सही आए। Hindi pack में data है।
- [x] Test के बाद browser save वापस original किया।

## Antigravity क्या टेस्ट करे
- [ ] Phone पर Home screen: Season 2 card Daily के नीचे पूरा दिखे; छोटे फ़ोन (360×640) पर scroll से दिखे।
- [ ] Phone पर Arcade grid scroll करें; PRO DESK header और 41 tile ठीक दिखें।
- [ ] Level 21-40 खेलें: रुकावटें होने पर भी जीतना मुमकिन हो (ख़ासकर EASY track, बच्चों के लिए)। Level 31+ पर 2 रुकावटें ज़्यादा मुश्किल तो नहीं?
- [ ] Hindi medium में सभी "जल्द आ रहा" texts देखें।
- [ ] Achievements (EASY STREET वग़ैरह) पहले की तरह 20 clear पर ही मिलें।

## पता है पर अभी बाकी
- Level 21-40 की अपनी rival photos (`assets/arcade_rivals/rival_21.jpg … rival_40.jpg`) नहीं हैं; Story की photos दोहराई जा रही हैं।
- 40 levels पूरे करने का अलग achievement नहीं जोड़ा (चाहें तो अगला क़दम)।

## ठीक किए बग
- कोई नहीं
