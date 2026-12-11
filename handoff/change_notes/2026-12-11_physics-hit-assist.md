# 📝 CHANGE NOTE: Hit assist (knockout आसान) + attacker के वज़न का असर

**तारीख़:** 2026-12-11
**लिखा:** Claude Code
**Branch / Commit:** `feat/physics-p6-timers` @ `0f20d82` + uncommitted बदलाव (commit नहीं किया)
**किस डिज़ाइन/डेटा से:** `handoff/change_notes/2026-12-11_physics-claude-review.md` (design finding 8), user approval "1 और 2 साथ करो"

## क्या बदला
- **`js/main.js`: नया `applyHitAssist()`** (हर fixed step में `applyCustomPhysics` की शुरुआत में चलता है)।
  - Rapier pen-pen contact को टक्कर से **एक step पहले** दिखाता है (speculative contact) और टक्कर के बाद आम तौर पर नहीं। इसलिए दो चरण हैं: पहले closing contact पर normal याद रखा जाता है ("arm"), फिर अगले step में, Rapier के टक्कर resolve करने के बाद, victim की speed बढ़ाई जाती है।
  - **Target:** ideal head-on 1D टक्कर, यानी `mA(1+e)/(mA+mV) × closing speed × cos(कोण)`। Rapier ने जो दिया और ideal के बीच के फ़र्क का `HIT_ASSIST = 0.6` हिस्सा भरा जाता है।
  - **"Rocket" नहीं बनता:** victim को कभी भी असली physics के ideal hit से ज़्यादा नहीं मिलता। Momentum attacker से कटता है (attacker पीछे नहीं धकेला जाता)। तिरछे hit पर boost कम लगता है (cos कोण से)।
  - **Attacker का वज़न:** formula में `mA` है, तो भारी pen ज़्यादा धक्का देता है, और momentum बचाने के लिए हल्का attacker ज़्यादा धीमा होता है।
  - `HIT_MIN_APPROACH = 0.15 m/s`: इससे धीमी छुअन को सिर्फ़ Rapier संभालता है।
  - Attacker वो pen है जो दूसरे की तरफ़ ज़्यादा तेज़ी से जा रहा है।
  - `spawnPen()` अब `collider` लौटाता है। `resetRound()` में `_hitArm = null`।
- **`index.html`:** `main.js?v=phys_hit3`।

## मापे गए नतीजे (Reynolds vs Reynolds, 80% power, random कोण, 120 hits)
| | पहले | अब |
|---|---|---|
| Victim को मिली speed (attacker की speed का हिस्सा), median | 0.32 | **0.47** |
| 25th–75th pct | 0.21–0.44 | 0.37–0.55 |
| Max (ideal 0.74 से कम होना चाहिए) | – | 0.67 |
| Attacker की बची speed, median | 0.57 | **0.43** (attacker कम फिसलता है, खुद कम गिरता है) |

- **Broadside 100%, 15 cm से (victim Reynolds):** Trimax 42.5 / Reynolds 41.5 / Nataraj 35.4 cm। यह असली physics का अनुपात है (1.10 : 1 : 0.84 के करीब)। सीधे square hits पहले से ideal के पास थे, इसलिए यहाँ बदलाव कम है।
- **Collide bench:** हर बार लगभग एक जैसा नतीजा (80%: 18.6–19.0 cm)। Power बढ़ाने पर दूरी भी बढ़ती है।
- **Turn-1 grip:** अधिकतम 5.6 cm (Apsara → Apsara), limit < 8 cm, PASS।
- **Console errors:** कोई नहीं।

`pfBench.bot(200)` (phys_hit3, bot.js में कोई बदलाव नहीं):
| मुकाबला | bot जीता | player जीता | bot खुद गिरा | player खुद गिरा | draws | पहले bot जीता / draws |
|---|---|---|---|---|---|---|
| casual vs easy | 37% | 34% | 37 | 66 | 58 | 56% / 34 |
| casual vs normal | 48% | 20% | 3 | 95 | 66 | 69% / 48 |
| casual vs hard | 56% | 14% | 2 | 105 | 61 | 68% / 44 |
| good vs easy | 8% | 21% | 40 | 1 | 143 | 6% / 120 |
| good vs normal | 0% | 2% | 2 | 0 | 196 | 0% / 194 |
| good vs hard | 4% | 4% | 0 | 0 | 185 | 2% / 196 |

Casual player के ख़िलाफ़ curve अब Easy < Normal < Hard (37 / 48 / 56%) है, target 25–35 / 45–55 / 60–70% के करीब। "Good" bench player और bot दोनों बहुत सावधान हैं, इसलिए उनके मुकाबले में अब भी लगभग सब draw होता है। यह bench model की सीमा है।

## कौन-सी फ़ाइलें बदलीं
- `js/main.js`, `index.html`
- `android/app/src/main/assets/js/main.js` (SHA-256 `63a6d20e068f`) और `index.html` (`dbfc423cba9e`), दोनों बराबर

## Antigravity क्या टेस्ट करे
- [ ] Phone पर सीधा, ज़ोरदार hit: victim साफ़ दूर जाए, "rocket" न लगे (ideal physics से ज़्यादा नहीं)।
- [ ] तिरछे/छूते hits पहले जैसे ही नरम लगें।
- [ ] Trimax से मारने पर Nataraj से मारने के मुकाबले ज़्यादा धक्का लगे।
- [ ] Round 1 का पहला shot (opening grip): victim 8 cm से ज़्यादा न खिसके।
- [ ] 3–4 match (Easy/Normal/Hard): knockouts पहले से ज़्यादा हों, rounds कम खिंचें, कोई console error न हो।
- [ ] Clack sound अब भी बजे।

## पता है पर अभी बाकी
- Bot presets अभी पुराने physics के हिसाब से हैं (`bot.js` में `HIT_EFF 0.75`)। असली hit अब 0.47 median है। User की approval मिले तो step 3: bot presets को नए physics पर दोबारा calibrate करना।
- Draws अब भी ज़्यादा हैं, खासकर सावधान खिलाड़ियों में। ज़रूरत हो तो `HIT_ASSIST` को 0.6 से 0.8 तक बढ़ाया जा सकता है (फिर भी ideal से ऊपर नहीं जाएगा)।
- असली हाथ से feel check बाकी है (browser pane छुपा था)।
