# 📝 CHANGE NOTE: Free Duel और Pass & Play में टेबल (arena) चुनो + Story से नई टेबल खुलती है

**तारीख़:** 2026-12-13
**लिखा:** Claude Code
**Branch / Commit:** balance/story-early-easy (uncommitted, user commits at the end)
**किस डिज़ाइन/डेटा से:** user का फ़ैसला (chat): "Haan, bana do"। Pass & Play में भी वही खुली/बंद नियम ("agreed")।

## क्या बदला
- **नई फ़ाइल `js/tables.js` (`window.pfTables`):**
  - 5 टेबल हैं, यानी game के 5 arena (A–E)। हर टेबल Story से खुलती है:

    | टेबल | कब खुलती है |
    |---|---|
    | A CLASS 7 | शुरू से |
    | B LUNCH BREAK | stage 3 जीतो |
    | C CLASS 8 | stage 6 जीतो |
    | D STAFF ROOM | stage 9 जीतो |
    | E SCHOOL HALL | stage 10 जीतो |

  - खुली टेबल `progression.highestStageUnlocked` से तय होती है।
  - चुनाव `pfTableChoice` में याद रहता है ('random' या A–E)।
  - RANDOM सिर्फ़ खुली टेबलों में से चुनता है, और एक ही टेबल लगातार दो बार नहीं देता।
  - `pfTablesSeen` याद रखता है कि किस टेबल की ख़बर दी जा चुकी है। पुराने save पर पहली बार सिर्फ़ याद किया जाता है, ख़बर नहीं दिखती।
- **Match Setup (`index.html`):**
  - नया panel "PICK YOUR TABLE": RANDOM, फिर 5 टेबल की फ़ोटो, फिर "MORE TABLES • COMING SOON"।
  - यह Free Duel और Pass & Play दोनों tab में दिखता है।
  - बंद टेबल धुंधली दिखती है, उस पर 🔒 और "WIN STAGE 06" लिखा होता है।
  - बंद टेबल पर tap करने से panel में लाल hint आता है: "Win Story stage 6 to open this table!"।
  - panel के head पर चुनी टेबल का नाम दिखता है।
- **`launchSingleDuelMatch` और `launchPassPlayMatch`:** दोनों `gameEngine.tableChoice = pfTables.resolve()` लगाते हैं। Rematch में वही टेबल रहती है।
- **`js/arena/arena_game.js` (`switchArenaForMode`):** चुनी टेबल सिर्फ़ Free Duel / Pass & Play में लगती है। Story में stage वाला arena और Arcade/Daily में rotation पहले जैसे हैं।
- **`js/arcade.js`:** `exitMatchState` और Arcade `startMatch` `tableChoice` को null करते हैं।
- **Result card (`js/match_result.js`, `index.html`, `css/match_result.css`):** Story जीत से नई टेबल खुले तो card पर दिखता है: "NEW TABLE UNLOCKED! • CLASS 8", टेबल की फ़ोटो के साथ, और "Pick it in Free Duel and Pass & Play."। यह card एक ही बार आता है।
- **फ़ोटो:** `assets/tables/table_A..E.jpg` (240×300, हर फ़ोटो ~13 KB)।
  - असली game के arena से screenshot लिए गए; पूरी तरह offline हैं।
- **i18n:** नया `tables.*` section 3 भाषाओं में।
- **CSS (`css/match_setup.css`):** `.vs-tables`, `.vs-table*`।
  - हर card 92×139 px का है, यानी touch target ≥ 48px।
- **Locked files:** `desk.js`, physics, `pens.js`, `rules.js`, `bot.js`, `progression.js`, `storage.js` में कोई बदलाव नहीं। हर टेबल का size, collider और camera वही है।
- **versions:**
  - `tables.js?v=tb1`, `main.js?v=tb1` (`arena_game.js?v=tb1`), `arcade.js?v=tb1`, `match_result.js?v=tb1`
  - `i18n.js?v=r18`, `match_setup.css?v=tb1`, `match_result.css?v=tb1`
- सब Android assets में copy किया (`cmp` से जाँचा), 5 फ़ोटो भी।

## Claude ने browser में जाँचा (375×812)
- [x] Stage 4 वाला save: RANDOM चुना हुआ, A और B खुली, C/D/E बंद ("WIN STAGE 06/09/10"), आख़िर में COMING SOON card।
- [x] बंद D पर tap: hint आया, चुनाव 'random' ही रहा।
- [x] B चुनकर Free Duel: arena B लगा, rematch में भी B रहा।
- [x] Pass & Play में A चुना: arena A लगा।
- [x] Free Duel A के बाद Story stage 4 खेला: arena B लगा, यानी Story का नियम पहले जैसा। `tableChoice` null हुआ।
- [x] RANDOM सिर्फ़ खुली टेबलें (A/B) देता है, लगातार दोहराता नहीं।
- [x] Story stage 6 जीता: pen reveal के बाद result card पर "NEW TABLE UNLOCKED! CLASS 8" फ़ोटो के साथ दिखा।
- [x] Hinglish: "APNI TABLE CHUNO", "KOI BHI KHULI TABLE", "STAGE 09 JEETO"।
- [x] कोई नया console error नहीं। सिर्फ़ पुराना `rival_21.jpg` 404 है; टेबल फ़ोटो सब 200।
- [x] Browser save वापस original किया।

## Antigravity क्या टेस्ट करे
- [ ] Phone पर टेबल की row उंगली से आसानी से scroll हो और tap ठीक लगे।
- [ ] हर टेबल (A–E) पर Free Duel खेलो: pen साफ़ दिखें, flick और गिरना पहले जैसा लगे।
- [ ] Pass & Play में टेबल चुनो: rematch में वही टेबल रहे।
- [ ] Story stage 3 जीतो: result पर "NEW TABLE UNLOCKED! LUNCH BREAK" आए, और setup में B खुल जाए।
- [ ] कम ताक़त वाले phone पर (LOW graphics) टेबल बदलते समय loading label दिखे और game न अटके।

## पता है पर अभी बाकी
- "MORE TABLES • COMING SOON" card सिर्फ़ दिखावे के लिए है। नई टेबलें Season 2 में आएँगी।

---

## पूरा browser test (असली taps के साथ) + मिला एक पुराना bug, ठीक किया

**User ने कहा:** "browser me chala ke pura test". Claude ने 375×812 पर HQ → Instant Battle → EASY → बंद टेबल → Class 7 → CLASH, सब असली taps से किया।
- **Free Duel:**
  - असली drag-flick से पूरा match खेला; physics और score सही रहे।
  - नतीजा: 1-3 हार।
  - Result पर "FREE DUEL • PRACTICE • EASY" दिखा, साथ में 15 XP।
  - Stage 3 ही रहा, revenge नहीं लगा, Story difficulty normal रही।
- **Gauntlet:** "DIFFICULTY: NORMAL" दिखा।
- **Story stage 3:**
  - FIGHT से शुरू किया: stage वाली टेबल A लगी और NORMAL bot मिला।
  - जीत का आख़िरी हिस्सा time-foul रास्ते से किया।
  - Result पर "NEW TABLE UNLOCKED! LUNCH BREAK" और stars card दिखा।
- **Pass & Play:**
  - HQ → Friend Duel खोला: Lunch Break अब खुली थी, उसे चुना।
  - Arena B लगा।
  - P1 और P2 दोनों ने असली drag-flick किया और turn बदली।
  - Result "PASS & PLAY" आया; उस पर नई टेबल / stars card नहीं, Story progress नहीं बदला।
  - Rematch में भी B रहा।

### Bug FIXED: app दोबारा खुलने पर Story stars मिट जाते थे (`main` पर भी है)
- **कारण:** `js/storage.js` `_sanitizeAndMigrate` में `Object.assign({}, parsed.progression, state.progression)` होता है।
  - Default `stageStars: {}` और `claimedStarMilestones: []` बाद में आते हैं, इसलिए save वाले values पर लिख जाते थे।
  - फिर `progression.js` हर cleared stage को 1★ दे देता था। इसलिए 3★ वाले stage 1★ हो जाते थे, और star milestones दोबारा claim हो सकते थे।
- **Fix (locked `storage.js`, user की अनुमति से):** दोनों को save से साफ़ करके copy किया जाता है: stage 1–11, stars 0–3।
- **versions:** `storage.js?v=st3`, `main.js?v=st3`। Android में copy किया।
- **जाँच:** save में {1:3★, 2:2★} और milestone [5] रखा, फिर reload किया। दोनों बचे रहे, और Gauntlet ने ★★★ / ★★ दिखाया।

### पुराना, छोटा (नहीं बदला)
- Pass & Play setup card पर P2 pen का नाम "TRIMAX GOLD" दिखता है, पर HUD पर "REYNOLDS TRIMAX"। यह सिर्फ़ नाम का फ़र्क है, पहले से था।

### Antigravity और जाँचे
- [ ] Phone पर: Story में 3★ लो → app बंद करो → फिर खोलो। Gauntlet में 3★ ही दिखें।
