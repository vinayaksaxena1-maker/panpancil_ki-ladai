# 📝 CHANGE NOTE: Free Duel (Instant Battle) = practice match, Story से अलग

**तारीख़:** 2026-12-13
**लिखा:** Claude Code
**Branch / Commit:** balance/story-early-easy (uncommitted, user commits at the end)
**किस डिज़ाइन/डेटा से:** user का फ़ैसला (chat): "Haan, alag karo"

## पहले क्या दिक्कत थी
- Free Duel में जीतने पर Story का stage भी clear हो जाता था: अगला stage, stars, नया pen, gift और revenge सब मिल जाते थे।
- इसलिए EASY चुनकर पूरी Story आसानी से ख़त्म की जा सकती थी।
- Free Duel में चुनी difficulty Story की setting में भी save हो जाती थी।

## क्या बदला
- `launchSingleDuelMatch` अब `gameEngine.freeDuel = true` लगाता है।
  - `arcade.js` का `exitMatchState` (जो Story/Pass&Play/Free Duel हर launch से पहले चलता है) और Arcade `startMatch` इसे `false` करते हैं।
  - Rematch में flag बना रहता है।
- Match के अंत में `js/main.js` progression और result card को `mode: 'free_duel'` भेजता है।
- `js/progression.js` (locked; user की अनुमति से):
  - stage bonus XP, stage stars, star milestones और stage unlock पहले से सिर्फ़ `mode === 'bot'` पर थे।
  - अब stage वाले medal भी सिर्फ़ Story में मिलते हैं: MONITOR_DETHRONED, INTERSECTION_HERO, SENIOR_SLAYER, SCHOOL_LEGEND।
- Free Duel में **क्या मिलता है:** XP (जीत 50 + 3-0 पर 75 + difficulty bonus, हार 15), आम medals (FIRST BLOOD, CLEAN SWEEP, IRON DEFENSE वग़ैरह), streak।
- Free Duel में **क्या नहीं मिलता:** Story stage, stars, नया pen, surprise gift, revenge mark।
- Difficulty अब अलग key `pfFreeDuelDiff` में याद रहती है। Story की `settings.difficulty` नहीं बदलती।
- HUD पर "FREE DUEL • PRACTICE" दिखता है।
- Result card:
  - context पर "FREE DUEL • PRACTICE • EASY" दिखता है;
  - stars card, NEXT RIVAL और champion card नहीं दिखते;
  - REMATCH मुख्य बटन है।
- HQ पर Instant Battle का subtitle अब कहता है: "Practice match… XP & medals only" (3 भाषाएँ)।
- i18n में `setup.free_label` जोड़ा।
- versions: `main.js?v=fd1` (`progression.js?v=fd1`), `match_result.js?v=fd1`, `arcade.js?v=fd1`, `i18n.js?v=r17`।
- सब Android assets में copy किया (cmp से जाँचा)।

## Claude ने browser में जाँचा
- [x] Story difficulty normal, Free Duel में EASY: Story setting normal ही रही, `pfFreeDuelDiff` = easy।
- [x] Free Duel जीत 3-0 (highest stage 2):
  - highest stage 2 ही रहा, stageStars नहीं बदले;
  - XP 125 और 3 medals मिले;
  - context "FREE DUEL • PRACTICE • EASY" दिखा;
  - NEXT और stars card छिपे रहे;
  - gift और revenge नहीं लगे।
- [x] Rematch में flag बना रहा। हार पर revenge नहीं लगा।
- [x] उसके बाद `launchStageMatch(2)` चलाया: flag false हुआ और label "STAGE 02 • VS BOT" दिखा।
- [x] Browser save वापस original किया।

## Antigravity क्या टेस्ट करे
- [ ] Phone: HQ → INSTANT BATTLE → EASY → जीतो। Gauntlet में stage आगे न बढ़े, नया pen न खुले।
- [ ] फिर Story खेलो: bot पहले वाली Story difficulty पर हो, EASY पर नहीं।
- [ ] Free Duel → Pause → Quit, फिर Story शुरू करो: Story में stage और XP सही मिलें।

## पता है पर अभी बाकी
- Free Duel का rival अब भी आपके मौजूदा Story stage वाला है (इसमें बदलाव नहीं किया)।

## ठीक किए बग
- Free Duel से Story progress का loophole (कोई bug report फ़ाइल नहीं थी)।
