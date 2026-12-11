# 📝 CHANGE NOTE: Story stage twists — Phase C पूरा (E7)

**तारीख़:** 2026-12-12
**लिखा:** Claude Code
**Branch / Commit:** `feat/story-arcade-modes` (uncommitted)
**Plan:** `plans/2026-12-10_stage-variety-plan.md` Phase C। यूज़र ने "halka C" चुना: 6 आसान twist। छोटा desk और double flick बाद में।
**Locked फ़ाइलें (भाग 1):** `desk.js`, `bot.js`, `rules.js`, `pens.js`, `progression.js` और `storage.js` में से कोई नहीं छुई। सारे twist `main.js` में हैं, और bot पहले से `engine.penDecel()`, `flickSpeed()` और `deskObstacles` पढ़ता है, इसलिए वह अपने आप twist के हिसाब से चलता है।

## भाग 2 (उसी दिन): Phase C पूरा — यूज़र ने `rules.js` की permission दी
अब plan की पूरी table बन गई है:

| Stage | Twist (भाग 2 के बाद) |
|---|---|
| 3 | 📏 **छोटा desk**: हर तरफ़ 15% छोटा (70×100 → 59.5×85 cm); pens ±0.34 पर शुरू होते हैं |
| 8 | ⚡ **Double flick boss**: rival हर round में एक बार लगातार दो flick करता है (पहले यहाँ भारी pen था, अब plan के हिसाब से double flick) |
| 11 | 👑 **Final boss**: भारी pen + छोटा desk + **Hard AI** (player ने जो भी difficulty चुनी हो) |

### कैसे बना
- **`js/desk.js`:** desk का top, पैर, frame और उसकी परछाईं अब एक अलग group (`userData.duelDesk`) में हैं, जिससे सिर्फ़ desk छोटा होता है और class का कमरा वैसा ही रहता है। Desk की safed boundary line texture के साथ ही छोटी हो जाती है।
- **`js/main.js`:**
  - `setDeskScale()`: desk mesh का scale, collider का `setHalfExtents`, और pens की शुरुआती जगह बदलता है।
  - Edge की जाँच, clutch का हिसाब और physics अब `this.deskW` / `this.deskL` पढ़ते हैं।
  - `setStageTwist()` अब desk का size, double flick और forced Hard भी संभालता है।
  - Forced Hard save **नहीं** होता: twist हटते ही player की अपनी difficulty वापस आ जाती है।
  - Double flick पर "DOUBLE FLICK! ⚡" banner आता है।
- **`js/rules.js`:**
  - नया `setBonusFlick(side)`। Bonus हर round (re-flick भी) में एक बार मिलता है और `prepareNextRound()` / `startMatch()` पर वापस आ जाता है।
  - Case 4a: दोनों pens desk पर रहें और bonus बचा हो, तो बारी **नहीं** बदलती (`type: 'BONUS_FLICK'`, `nextTurn` वही side)। उसके बाद पहले जैसा `TURN_PASS`।
  - Knockout और time-foul पर कोई असर नहीं।
- **`js/bot.js`:** desk का size अब engine से आता है (`engine.deskW/deskL`)। पहले 0.70×1.00 पक्का लिखा था, इसलिए छोटे desk पर bot ग़लत किनारे मानता।
- **`js/arcade.js`:** twist सबसे पहले हटता है, उसके बाद Story की difficulty याद की जाती है। **Test में यह bug पकड़ा:** stage 11 के बाद Arcade खेलने पर Arcade से निकलते ही Story पर Hard अटक जाता था। अब वापस अपनी difficulty आती है।
- `i18n.js`: `twist.small`, `twist.double_flick` और banner के 3 text, तीनों भाषाओं में। Final boss की tip भी बदली।
- Versions: `main.js?v=c3`, `hud.js?v=c4`, `i18n.js?v=c2`, `arcade.js?v=c3`; `main.js` के अंदर `rules/desk/bot.js?v=c2`।
- सब Android में कॉपी करके मिलान किया।

### भाग 2 की जाँच (browser)
- Stage 3: desk 0.595 × 0.85 (mesh scale 0.85, collider भी), pens ±0.34, difficulty वही जो player ने चुनी।
- Stage 11: छोटा desk, boss pen, difficulty `hard`। Stage 2 पर लौटने पर desk पूरा और difficulty वापस `normal`।
- Stage 11 → Arcade → बाहर: अंदर `easy` (Arcade का), बाहर निकलकर `normal` (fix के बाद)।
- छोटे desk पर x = 0.32 पर रखा pen (बड़े desk पर होता, छोटे से बाहर) **सच में गिरा** (y −0.84)।
- Double flick (stage 8): bot का shot → `BONUS_FLICK → opponent`, फिर bot का दूसरा shot → `TURN_PASS → player`। अगले round में bonus फिर मिला।
- Pass & Play: कोई bonus नहीं, desk पूरा।
- Bot (5-5 शॉट): छोटा desk (stage 3) desk से गिरा 0/5, player को लगा 4/5; final boss (11) गिरा 0/5, लगा 5/5।
- Console में JS का कोई error नहीं। Story save पहले जैसा किया।

### Antigravity (फ़ोन) — भाग 2
- [ ] Stage 3 और 11: desk साफ़ छोटा दिखे, boundary line किनारे के साथ हो, किनारे से pen सही जगह गिरे, camera में पूरा desk दिखे।
- [ ] Stage 8: rival की पहली flick के बाद "DOUBLE FLICK! ⚡" आए और rival दोबारा flick करे; उसके बाद आपकी बारी। हर round में सिर्फ़ एक बार।
- [ ] Stage 11 Easy चुनकर खेलें: bot Hard जैसा खेले। फिर stage 1–10 या Arcade खेलें: वापस Easy।
- [ ] **Balance पर राय:** stage 11 (भारी pen + छोटा desk + Hard) कहीं बहुत मुश्किल तो नहीं? Stage 8 का double flick ठीक लगता है?

## Stage → twist (भाग 1, stage 3/8/11 के लिए ऊपर भाग 2 देखें)
| Stage | Twist | असल मान |
|---|---|---|
| 1–3 | सामान्य | — |
| 4 | 👑 BOSS PEN | rival pen का mass ×1.30, flick की रफ़्तार अपने सामान्य से +8% |
| 5 | ⚠ फिसलता desk | sliding friction ×0.6 |
| 6 | 🧽 एक रबर | eraser (0.20, 0) — Arcade boss level 5 वाला layout |
| 7 | ⏱ Speed round | घड़ी 60 s (सामान्य 165 s) |
| 8 | 👑 BOSS PEN | stage 4 जैसा |
| 9 | ⚠ चिपका desk | friction ×1.25 (1.5 पर पूरी ताक़त भी 72–79 cm तक जाती थी, जबकि दोनों pens 80 cm दूर शुरू होते हैं, इसलिए घटाया) |
| 10 | 🧽 दो रबर | Arcade boss level 10 वाला layout |
| 11 | 👑 FINAL BOSS | boss pen (पहले से सबसे कठिन AI scale) |

- Match शुरू होते ही 4.5 s के लिए पीला sticker दिखता है, जिसमें twist और एक counter-tip होता है (Antigravity का suggestion #2)। तीनों भाषाओं में (`twist.*` keys)।
- Warmup में भी वही twist आता है, ताकि practice असली stage जैसी हो।
- Gauntlet से और match-setup वाले Story रास्ते, दोनों में twist लगता है। Arcade, Daily और Pass & Play में `setStageTwist(null)`, जिससे boss pen का बढ़ा mass भी वापस सामान्य हो जाता है।

## कौन-सी फ़ाइलें बदलीं
- `js/main.js`:
  - `STAGE_TWISTS` table, `stageTwistFor()`, `setStageTwist()`, `applyBossBoost()`।
  - `penDecel()` में `deskFrictionScale`, `flickSpeed()` में `speedMul`।
  - Boss का mass collider पर भी set होता है, जिससे physics, hit-assist और bot का हिसाब एक जैसा रहता है।
  - Time-foul के बाद घड़ी `turnTimeSec` से शुरू होती है।
- `js/hud.js`:
  - `showStageTwist()`।
  - HUD खुलते ही घड़ी `turnTimeSec` से शुरू होती है, और पुराना sticker छिप जाता है।
  - **छोटा पुराना bug:** घड़ी का text पहले tick तक पुराना ही रहता था (60 s round पर 1 सेकंड "02:45" दिखता था)। अब तुरंत सही समय दिखता है।
- `css/hud.css`: `.bh-twist` sticker।
- `js/i18n.js`: `twist.*` (EN / Hinglish / हिंदी)।
- `js/arcade.js`: match शुरू होने से पहले twist साफ़।
- `index.html`: sticker का markup, दोनों Story launch रास्ते, Pass & Play; versions `main.js?v=c2`, `hud.js?v=c3`, `hud.css?v=c1`, `i18n.js?v=c1`, `arcade.js?v=c1`।
- सब Android assets में कॉपी किया और मिलान किया।

## Claude ने ब्राउज़र में जाँचा
- हर stage का twist सही: friction, घड़ी, obstacles की गिनती, boss का mass (config और collider दोनों: 0.0122 → 0.0159), sticker का text।
- Stage 7 पर घड़ी शुरू से "01:00" दिखी, time-foul के बाद भी 60 s; stage 3 पर "02:45"।
- एक जैसी flick पर pen कितना चला: सामान्य 22 cm, फिसलता 41 cm, चिपका 15 cm।
- Boss पूरी ताक़त पर 2.68 m/s, वही pen सामान्य रूप में 2.48 m/s।
- Bot (5-5 शॉट, हर stage पर):

  | Stage | Bot desk से गिरा | Player को लगा |
  |---|---|---|
  | सामान्य | 0/5 | 3/5 |
  | फिसलता | 0/5 | 3/5 |
  | रबर | 0/5 | 2/5 |
  | चिपका (1.25) | 0/5 | 2/5 |

- Story boss (stage 4) के बाद Arcade शुरू किया: mass वापस 0.0122, friction 1, घड़ी 165, sticker छिपा।
- Pass & Play: कोई twist नहीं, पुराना sticker छिपा।
- Console में JS का कोई error नहीं। सिर्फ़ `rival_01.jpg` का 404 (photos आने बाकी हैं) और browser test में vibrate block होना (script से चलाया, इसलिए user tap नहीं था)।
- Test के बाद Story save पहले जैसा किया।

## Antigravity क्या टेस्ट करे (फ़ोन)
- [ ] Gauntlet stage 4–11 खोलें: हर stage पर सही sticker और tip आए, 4.5 s बाद छिपे।
- [ ] Stage 5: pen काफ़ी दूर तक फिसले, पर खेल बेकाबू न लगे। Stage 9: pen जल्दी रुके, पर पूरी ताक़त से rival तक पहुँचे।
- [ ] Stage 6 / 10: रबर दिखे, pen उससे टकराकर रुके या मुड़े, bot उसके आसपास से मारे।
- [ ] Stage 7: घड़ी 01:00 से शुरू हो।
- [ ] Stage 4 / 8 / 11: rival का pen गिराना मुश्किल लगे, लेकिन नामुमकिन नहीं। **Balance पर राय दें** (mass ×1.30, speed +8%)।
- [ ] Boss stage के बाद Arcade, Daily या Pass & Play खेलें: वहाँ कोई twist नहीं होना चाहिए।

## बाकी
- Phase C का सारा code पूरा है (भाग 2)।
- Balance के मान (छोटा desk 0.85, double flick, stage 11 की कठिनाई भी) (friction 0.6 / 1.25, boss ×1.30 / +8%) फ़ोन पर खेलकर ठीक करने होंगे।
