# 📝 CHANGE NOTE: Match Result screen (dark comic redesign)

**तारीख़:** 2026-12-10
**लिखा:** Claude Code
**Branch / Commit:** ui/arcade-redesign (commit नहीं हुआ)
**किस डिज़ाइन/डेटा से:** `stitch-pen-fight/screens/12-match-result-period-cleared.html`

## क्या बदला
- पुराने तीन school "report card" views (Victory certificate, Defeat slip, Promotion chit) की जगह अब एक dark comic result screen है।
  - ऊपर context chip है: "STAGE 02 • NORMAL" या "PASS & PLAY"।
  - Headline तिरछे sticker में आती है: "FATAAK! YOU WIN!", "FATAAK! CLEAN SWEEP!" (3-0 पर), "DEFEATED!" (लाल), या "P1 WINS!" / "P2 WINS!"।
  - Sub-line में बताया जाता है कि कौन desk से गिरा। अगर आख़िरी round time ख़त्म होने से गया, तो लिखा आता है कि किसका time ख़त्म हुआ।
  - Scoreboard में P1 (teal) और P2 (red) हैं। जीतने वाले पर trophy दिखती है और हारने वाला फीका दिखता है।
  - Round-by-round list है, जिसमें time-out वाले rounds पर timer icon लगता है।
  - Loot card में ये हैं: +XP, level-up banner, LVL / rank और XP bar, win streak, wins/duels, और नए badges (Honors वाले school-free नामों के साथ)।
  - बटन: NEXT: <अगले rival का नाम> (bot में जीतने पर; stage 11 पर GAUNTLET), REMATCH / RUN IT BACK, HONORS, BACK TO HQ।
- School wording हटाई गई: Saraswati Vidyalaya, Class VII-B, date / page / roll, teacher notes, PT Tiwari Sir, "Murga bano", samosa rule, notebook lines।
- Bug fixes:
  - Result screen पर rival का नाम हमेशा "Bunty 'Backbencher'" आता था, क्योंकि `window.currentStageOpponent` कभी set नहीं होता। अब नाम, pen और photo HUD से लिए जाते हैं, इसलिए हर stage का सही rival दिखता है।
  - Pass & Play में P2 का नाम "Player 2 (Rival)" आता था। अब "PLAYER 2" आता है और P2 का icon दिखता है।
  - Level-up कभी नहीं दिखता था, क्योंकि `progression.js` `isLevelUp` नहीं भेजता। अब match से पहले और बाद के XP की तुलना करके level-up दिखाया जाता है।
  - Round list में पहले नकली rounds भरे थे। अब असली `roundHistory` दिखती है।
- Rank के नाम school-free रखे गए (ROOKIE … DESK WARS LEGEND, तीनों भाषाओं में)। इन्हें `window.pfRankTitle(level)` से दूसरी screens भी इस्तेमाल कर सकती हैं। `progression.js` (locked) नहीं बदला गया।
- `window.pfCampaignOpponent(stage)` (index.html) और `window.pfBadgeInfo(id)` (trophy_cabinet.js) नए helpers हैं।
- नए i18n keys: `rs.*` (english / hinglish / hindi)।

## कौन-सी फ़ाइलें बदलीं
- `index.html`: result का markup, `pfCampaignOpponent`, पुरानी school-name lines हटाईं, और cache versions `gmg_rs1`।
- `css/match_result.css` पूरी नई लिखी गई।
- `js/match_result.js` पूरी नई लिखी गई। Public API वही है: `show`, `hide`, `switchView`, `rematch`, `nextOpponent`, `returnToHub`, `onLanguageChange`। नया function: `openHonors`।
- `js/trophy_cabinet.js`: `pfBadgeInfo` जोड़ा गया।
- `js/i18n.js`
- ऊपर की सभी फ़ाइलें `android/app/src/main/assets/` में copy की गईं।

## Antigravity क्या टेस्ट करे
- [ ] Bot match जीतें: headline, सही rival का नाम और photo, score, round list, XP, और "NEXT: <नाम>" बटन। उसे दबाने पर अगला stage उसी rival के साथ खुलना चाहिए।
- [ ] 3-0 से जीतने पर "CLEAN SWEEP" आना चाहिए।
- [ ] Bot match हारें: लाल headline आए, NEXT बटन न दिखे, और "RUN IT BACK" ऊपर (mustard) दिखे।
- [ ] Level बढ़ने वाले match में LEVEL UP banner आए और level_up sound बजे।
- [ ] नया badge मिलने पर badge list दिखे और badge sound बजे।
- [ ] Pass & Play: "P1 WINS!" / "P2 WINS!" आए, P2 का icon दिखे, NEXT बटन न हो, और tags P1/P2 हों।
- [ ] REMATCH, HONORS और BACK TO HQ बटन चलें।
- [ ] Stage 11 जीतने पर बटन "GAUNTLET" दिखाए और Gauntlet screen खोले।
- [ ] Result screen खुली रहते हुए भाषा बदलें: text तुरंत बदल जाना चाहिए।
- [ ] 360×800 और 412×915 पर scroll ठीक चले और कुछ न कटे। Android WebView पर भी जाँचें।

## पता है पर अभी बाकी
- Rival photos अभी भी school uniform में हैं।
- Result खुलने पर `AudioManager.playBell()` (school bell) अभी भी बजता है। Audio logic जानबूझकर नहीं छुआ गया।
- HQ और rank ladder (`getMenuLevel`, `LADDER_DATA`) अभी पुराने school rank नाम दिखाते हैं। उन्हें `pfRankTitle` पर लाना अगला कदम हो सकता है।
- `main.js` में `opponentName: 'Player 2 (Rival)'` और 3D blackboard का school text अभी बाकी है।

## ठीक किए बग
- Rival का नाम हमेशा "Bunty" आना, Pass & Play में P2 का नाम ग़लत आना, level-up का कभी न दिखना, और नकली round list (इनकी कोई report file नहीं थी)।
