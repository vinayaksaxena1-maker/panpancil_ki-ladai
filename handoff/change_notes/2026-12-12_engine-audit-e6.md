# 📝 CHANGE NOTE: Engine audit verify (E6, audit `2026-12-11_ui-engine-sound-audit.md` भाग 2)

**तारीख़:** 2026-12-12
**लिखा:** Claude Code
**Branch / Commit:** `feat/story-arcade-modes` (uncommitted)
**Locked फ़ाइलें:** `rules.js` बदली (यूज़र की permission, 2026-12-12)। `progression.js` और `storage.js` नहीं छुईं।

## Audit के 10 बिंदु: आज के code में हालत
| # | बिंदु | हालत |
|---|---|---|
| 1 | हर substep पर pen-pen impulse | ✅ पहले ठीक (P3/Review): पुराना impulse हटाया; अब `applyHitAssist()` Rapier के contact normal से एक hit में एक बार चलता है। `checkPenClack` में सिर्फ़ आवाज़ और haptic। |
| 2 | Edge-hang और out-of-bounds का फ़र्क | ✅ पहले ठीक (P3): दोनों एक ही `isPenOffDesk()` इस्तेमाल करते हैं; desk friction `y >= -0.003` पर। |
| 3 | हर pen का restitution एक जैसा, mass का असर ख़त्म | ✅ पहले ठीक: अब `config.restitution ?? PEN_RESTITUTION`; hit-assist दोनों pens का mass इस्तेमाल करता है। Collider का आकार (cuboid) अभी भी सब pens के लिए एक जैसा है, लेकिन यह design का फ़ैसला है, bug नहीं। |
| 4 | Pause के बाद timeout, settle का हर tick | ✅ पहले ठीक (P6): `simElapsed` (pause में नहीं बढ़ता), 5 s की सीमा; `onSettlingStarted()` अब एक बार (`_settlingStarted`)। |
| 5 | बिना रद्द हुए `setTimeout` | ✅ पहले ठीक (P6): `_later()` और `clearTimers()`; `botAI.cancelTurn()`। |
| 6 | KeyR, HUD flick, time-up race | ✅ पहले ठीक: KeyR में `!isSimulating && !matchOver`; HUD flick में `isInteractionAllowed('player')`; `handleTimeUp` चलती simulation रोकता है। |
| 7 | Badges और state leak | 🔧 **आज ठीक किया।** `difficulty` init, `playerUsedSpin` reset और `currentStageId` (हर launch पर set होता है) पहले से ठीक थे। लेकिन `processMatchEnd` को `totalFlicks`, `clutchEdgeSurvived`, `playerFellAnyRound` नहीं मिलते थे। इस वजह से **SWIFT_FINISH और EDGE_SURVIVOR कभी नहीं मिलते थे, और IRON_DEFENSE हर जीत पर मिल जाता था।** |
| 8 | `awardFoulPoint()` अधूरा | 🔧 **ठीक किया (permission मिलने के बाद)** — नीचे "भाग 2" देखें। पुराना नोट: `rules.js` locked था। यह function `matchOver` और `roundHistory` set करता है, और `main.js` का `handleTimeUp` score, HUD और match end ख़ुद संभालता है। आज के warmup test में time-foul से 3-0 match ठीक ख़त्म हुआ। बचे हुए काम (`MATCH_OVER` state, `totalRoundsPlayed`) के लिए `rules.js` की permission चाहिए। |
| 9 | Bot की flanking, self-preservation, decel | ✅ पहले ठीक (P4): flank अंदर की तरफ़, चारों edges की जाँच, `engine.penDecel()` और mass वाला power model। |
| 10 | Pen बदलने पर memory leak | ✅ पहले ठीक (P6): `disposePenMesh()` geometry, material और texture dispose करता है। |

## आज का बदलाव (`js/main.js`)
- नया `matchStats = { flicks, playerFell, clutchEdge }`। हर match की शुरुआत (`startMatch`: constructor, `setGameMode`, `resetSandbox`) पर reset होता है।
- हर flick (player और rival दोनों) गिना जाता है।
- Player का pen desk से गिरे तो `playerFell = true` (double-fall वाला round भी गिना जाता है)।
- **Edge clutch:** player round जीते और उसका pen desk के किसी किनारे से 2.5 cm के अंदर रुका हो।
- दोनों `processMatchEnd` calls (knockout और time-foul) को अब `totalFlicks`, `clutchEdgeSurvived`, `playerFellAnyRound` मिलते हैं।
- `index.html`: `main.js?v=e6`। Android में कॉपी करके मिलान किया।

## Claude ने ब्राउज़र में जाँचा
- Match 1 (9 flicks, player एक बार गिरा): सिर्फ़ FIRST_BLOOD और CLEAN_SWEEP मिले; IRON_DEFENSE **नहीं** मिला (पहले मिल जाता)।
- Match 2 (5 flicks, कभी नहीं गिरा, edge clutch): EDGE_SURVIVOR, IRON_DEFENSE और SWIFT_FINISH मिले।
- हर नए match पर stats `{flicks:0, playerFell:false, clutchEdge:false}` से शुरू होते हैं। एक असली flick → `flicks = 1`; pen desk से बाहर → `playerFell = true`।
- Test के बाद Story save पहले जैसा किया।
- Console में सिर्फ़ `rival_01.jpg` का 404 आता है। यह अपेक्षित है: photo folder अभी ख़ाली है और Stitch से photos आने बाकी हैं।

## Antigravity क्या टेस्ट करे (फ़ोन)
- [ ] Story match में player का pen एक बार भी गिरे और फिर भी जीते: "Iron Wall" badge नहीं मिलना चाहिए।
- [ ] बिना गिरे जीतने पर "Iron Wall" मिले।
- [ ] कुल 6 या कम flicks में जीत (जैसे 3-0 तेज़ knockout): "Speed Duel" मिले।
- [ ] Pen desk के किनारे पर रुका हो और round जीते: "Edge Walker" मिले।
- [ ] Engine बिंदु 1–6, 9, 10 पहले के physics playtest में चल चुके हैं; बस एक smoke test कर लें (टक्कर, गिरना, pause के बाद resume, pen बदलना)।

## भाग 2 (उसी दिन, यूज़र की permission के बाद)
- **`js/rules.js` → `awardFoulPoint()`:** अब time-foul को knockout जैसा पूरा हिसाब मिलता है:
  - `ROUND_OUTCOME` और जीत पर `MATCH_OVER` state set होती है।
  - `totalRoundsPlayed++` होता है।
  - `onScoreUpdate`, `onRoundComplete` और `onMatchComplete` callbacks चलते हैं।
  - Result में `currentRound`, `reFlick` और `reason: 'TIME_OUT'` आते हैं।
  - Match ख़त्म होने के बाद दोबारा call होने पर score नहीं बढ़ता (`MATCH_ALREADY_OVER`)।
  - Return का बाकी आकार वही है, इसलिए `main.js` को बदलना नहीं पड़ा।
- **ग़लत "Iron Wall" वापस लिया (`js/main.js`, एक बार चलने वाला migration):**
  - पुराने saves में यह पता नहीं चल सकता कि badge सही मिला था या ग़लत, इसलिए हर save से `IRON_DEFENSE` **एक बार** हटाया जाता है।
  - एक साफ़ जीत (pen कभी न गिरे) से badge फिर मिल जाता है।
  - Badge कोई XP नहीं देता था, इसलिए XP नहीं बदलता।
  - Flag अलग key `penfight_migrations_v1` में रखा है, ताकि `storage.js` न छूनी पड़े।
- Versions: `rules.js?v=e6b`, `main.js?v=e6b`। Android में कॉपी करके मिलान किया।

### भाग 2 की जाँच (browser)
- Save में `[FIRST_BLOOD, IRON_DEFENSE, CLEAN_SWEEP]` → reload के बाद `[FIRST_BLOOD, CLEAN_SWEEP]`, flag बना। दूसरे reload पर दोबारा पाया हुआ IRON_DEFENSE **बना रहा**।
- Rules अलग से (BOT, P1, BOT, BOT fouls): state `MATCH_OVER`, winner player, 3-1, `totalRoundsPlayed` 4, callbacks `round → score → round → match`। Match के बाद 5वाँ foul → `MATCH_ALREADY_OVER`, score 3-1 ही रहा।
- असली Story match: P1 time-out के बाद round 2, बारी rival की। फिर 3 BOT fouls → `MATCH_OVER`, result screen खुला, XP +80।
- Test के बाद Story save पहले जैसा किया।

### Antigravity (फ़ोन) — भाग 2
- [ ] App update के बाद पहली बार खोलें: "Iron Wall" हट जाता है। एक बिना गिरे जीत से वापस मिलता है, और अगली बार app खोलने पर हटता नहीं।
- [ ] Timer ख़त्म होने (time-foul) से round और match ठीक बदलते हैं; score, result screen और XP सही आते हैं।

## पता है पर अभी बाकी
- बिंदु 3 का collider आकार (गोल या hex pen अलग shape) एक gameplay फ़ैसला है; बदलने से हर pen का feel बदलेगा।
- जिन players ने पहले जीत पर IRON_DEFENSE ग़लत तरीक़े से पाया था, उनका badge बना रहेगा (save नहीं छेड़ा)।
