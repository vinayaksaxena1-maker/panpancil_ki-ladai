# 📝 CHANGE NOTE: Physics P1–P6 का Claude review + bot self-fall fix + live checks

**तारीख़:** 2026-12-11
**लिखा:** Claude Code
**Branch / Commit:** `feat/physics-p6-timers` @ `0f20d82` + uncommitted बदलाव (commit नहीं किया)
**किस डिज़ाइन/डेटा से:** `handoff/plans/2026-12-11_FINAL_physics-bot-upgrade-plan.md`, `handoff/tools/physics_bench.js`

## Review नतीजा (Antigravity के P1–P6)
| चेक | नतीजा |
|---|---|
| Diff / locked files | PASS: सिर्फ़ `main.js`, `bot.js`, `index.html` (+ Android copy) बदले। `pens.js`, `rules.js`, `desk.js`, `progression.js`, `storage.js` को किसी ने नहीं छुआ |
| CRLF / cache tags / Android hash | PASS: `main.js` और `index.html` CRLF हैं, `bot.js` LF (पहले से ऐसा था)। Tags मेल खाते हैं, Android SHA-256 बराबर |
| P1 reach | PASS: Reynolds 87.9 cm / 0.72 s, Trimax 71.6 cm। हल्के pens 100% पर दूर वाली edge से गिर जाते हैं (plan में यही तय था)। 75% पर: Apsara 60.2, Nataraj 59.4, Pilot 50.5, Butterflow 48.7, Reynolds 46.5, Trimax 37.8 cm |
| P2 collide | PASS: जितनी power उतनी दूरी। 80% पर 10 बार में ±4% फ़र्क। Victim का mass असर करता है, attacker का असर लगभग सपाट। Turn-1 grip में ज़्यादा से ज़्यादा 5.0 cm (< 8 cm) |
| P3 edge | PASS: z = 0.49 पर 0.04–0.05 s में गिर जाता है, अटकता नहीं |
| P6 code | 1 bug मिला और ठीक किया (नीचे blackboard timer देखें) |

## Root causes जो मिले (audit पूरा रहे, इसलिए सब यहाँ)
1. **Bot अपने आप गिरने की वजह knockout shots थे।** Shot-type table (fixed placements, नीचे) में plain और spin shots पर bot ~0% गिरता था, लेकिन KO shots पर 29–63%। KO plan ideal 1D टक्कर मानकर बनता था (player को bot की 74% speed मिलेगी)। Engine में मापा तो असली median **0.32** (75th pct 0.44) निकला, और bot अपनी ~63% speed खुद रख लेता है। इसलिए bot आगे फिसल कर desk से गिर जाता था और player सिर्फ़ 3–11% बार गिरता था।
2. **Pen का orientation।** Pen एक लंबी पतली stick है (axis = local Z)। End-on यह ~1 cm चौड़ी दिखती है, broadside ~14.6 cm। पुराना "perp < 1.2 cm, centre से" वाला check angle नहीं देखता था। End-on और बगल-बगल पड़े pens पर shot सिर्फ़ छूकर निकल जाता था।
3. **Test में overlapping placements।** मेरे पहले single-shot test में random जगह रखने पर दोनों pens एक-दूसरे के अंदर घुस जाते थे, जो game में हो ही नहीं सकता। इससे falls बढ़े हुए दिखे (KO पर bot 38–63%)। Segment distance ≥ 2 cm वाले सही test में यह 10–14% रहा। नीचे की final table सही test से है।
4. **Power noise power पर लगती थी।** दूरी ≈ power^2.5, तो ±16% power का मतलब ~±45% दूरी। अब noise दूरी पर लगती है।
5. **Edge-aim।** यह metres में तय offset था। पास से मारने पर इसका कोण बहुत बड़ा हो जाता था और bot player को पूरा miss कर देता था।
6. **Blackboard timer bug (P6)।** `setGameMode()` और `resetSandbox()` पहले `_later(clear blackboard)` लगाते थे और फिर `resetRound()` बुलाते थे, जिसका `clearTimers()` उसी timer को cancel कर देता था। इसलिए "VS BOT DUEL" / "MATCH RESET" blackboard पर अटका रहता था।
7. **Quick Duel ReferenceError** (Phase B commit `3329914` से, physics से नहीं): `launchSingleDuelMatch` में `showRivalTaunt(stageId)` था, पर उस function में `stageId` नाम का variable है ही नहीं।
8. **Design finding:** असली टक्कर (median give 0.32) में बीच desk से full power पर भी knockout लगभग नामुमकिन है, इसलिए rounds खिंचते हैं। Clean square hit अब भी काम करता है (broadside 100% → victim 41–47 cm)।

## क्या बदला
- **`js/bot.js`** (locked file। Physics plan में user ने final review/fix Claude को सौंपा था):
  - हर preset में नए settings: `koChance` (easy 0.20 / normal 0.70 / hard 0.95) और `contactKeep` (0.25 / 0.45 / 0.60 = कितना risk ले)। Easy: aim 16°, powerNoise 0.30, mistake 0.28, `selfPreserve: 0.6`।
  - Knockout power engine के formula से (`penDecel`, `flickSpeed`, restitution) निकलती है, `HIT_EFF 0.75` के साथ। अगर full power का धक्का player को edge तक की कम से कम 60% दूरी ले जाए, तो full-power shove लेता है।
  - `solidHit`: pen के angle के हिसाब से चौड़ाई, साथ में bot की अपनी aim गलती, और "बगल-बगल" वाला check।
  - Self-preservation planned line पर चलता है और टक्कर के बाद कहाँ रुकेगा, यह भी गिनता है (`contactKeep`)।
  - Noise दूरी पर लगती है। Edge-aim max 8°, और 10 cm से पास 0। KO shot पर spin नहीं। `lastShotData.isKnockout` जोड़ा।
- **`js/main.js`:** blackboard clear अब `resetRound()` के **बाद** schedule होता है (setGameMode और resetSandbox दोनों में)। `bot.js` import tag `phys_p6m`।
- **`index.html`:**
  - `main.js?v=phys_p6m`।
  - Quick Duel taunt में `currentStageId`।
  - COMPASS_PENS stats physics से sync किए: massPct = असली mass (Trimax = 98), agilityPct = मापी गई 75% reach (Apsara = 98), friction पहले से `pens.js` जैसा था।
  - पहले → अब (mass / agility): Reynolds 64/92 → 77/76, Nataraj 45/96 → 55/97, Butterflow 72/85 → 84/79, Pilot 58/95 → 71/82, Trimax 98/68 → 98/62, Apsara 50/98 → 55/98।
- **`handoff/tools/physics_bench.js`:**
  - Game का `isPenOffDesk` rule इस्तेमाल करता है।
  - Player edge देखकर खेलता है, KO के साथ risk-check करता है (casual: ko 0.5 / keep 0.25, good: 0.8 / 0.60)।
  - `noiseMode` option जोड़ा, और self-falls `player_self_falls` / `bot_self_falls` में अलग गिने जाते हैं।

## Final bench (phys_p6m, यह run "as-is" है, इस पर कोई tuning नहीं की)
`pfBench.bot(200)`:
| मुकाबला | bot जीता | player जीता | bot खुद गिरा | player खुद गिरा | draws (30 turns) | औसत turns |
|---|---|---|---|---|---|---|
| casual vs easy | 56% | 28% | 48 | 106 | 34 | 15.1 |
| casual vs normal | 69% | 7% | 6 | 138 | 48 | 17.5 |
| casual vs hard | 68% | 10% | 0 | 131 | 44 | 17.3 |
| good vs easy | 6% | 35% | 68 | 5 | 120 | 24.0 |
| good vs normal | 0% | 3% | 6 | 0 | 194 | 29.7 |
| good vs hard | 2% | 1% | 0 | 2 | 196 | 29.7 |

Shot-type table (Reynolds vs Reynolds, 500 shots, pens के angle random, overlap नहीं):
| | KO shots (bot गिरा) | plain (bot गिरा) | spin (bot गिरा) |
|---|---|---|---|
| easy | 17 shots, 29% | 437 shots, 0.5% | 46 shots, 0% |
| normal | 1 shot, 1 गिरा | 357 shots, 0% | 142 shots, 0% |
| hard | 0 shots | 169 shots, 0% | 331 shots, 0.3% |

**तुलना:** P4 वाले bot.js पर Normal/Hard bot 200 rounds में 75–122 बार खुद गिरता था। अब 0–6 बार।
**ध्यान दें:** win% ज़्यादातर bench player के risk settings तय करते हैं (casual अपने KO tries में खुद गिरता है, good लगभग हर बार draw खेलता है)। इसलिए इस bench से difficulty curve (target 25–35 / 45–55 / 60–70%) अभी सही से साबित नहीं हो सकता। Tuning loop user के कहने पर बंद किया।

## P6 live checks (360×800)
Browser pane छुपा था, इसलिए game loop `animate()` को fake 60 fps timestamps से चलाया। Code path वही है, pause check भी।
- [x] **Shot के बीच 10 s pause:** pen 0 mm हिला, sim time +0.000। Resume के बाद shot normal तरह रुका और turn bot को मिला। कोई गलत timeout नहीं।
- [x] **Bot की बारी पर Quit, फिर नया match:** quit के बाद 4 s तक bot ने shot नहीं लिया (0 mm)। नया match 0-0 पर, player की बारी से शुरू हुआ, और उसमें bot ने normal तरह shot लिया।
- [x] **20× changePen:** geometries 60–66 के बीच (pen type के हिसाब से), textures 11, bodies 3, scene children 7। कोई बढ़त नहीं, यानी leak नहीं।
- [x] **Simulation के बीच time-up:** sim तुरंत रुका (speed 0), सिर्फ़ 1 foul point मिला (0-1), 2.2 s बाद reset हुआ और अगले round का पहला shot bot का।
- [~] **Live feel:** shots 0.25–0.85 s में रुकते हैं, एक असली knockout हुआ (0-1 → 1-1), कोई state नहीं अटकी। **आँख से देखकर feel check नहीं हुआ** (pane छुपा था)।

## कौन-सी फ़ाइलें बदलीं
- `js/bot.js`, `js/main.js`, `index.html`
- `android/app/src/main/assets/` में वही तीनों (SHA-256 बराबर: bot `ea6564999c81`, main `9415bb0037bc`, index `e5ff73e9190e`)
- `handoff/tools/physics_bench.js`

## Antigravity क्या टेस्ट करे
- [ ] Phone/360×800 पर Quick Duel खुले और console में कोई ReferenceError न हो।
- [ ] Mode बदलने और Match Reset के 1.5 s बाद blackboard साफ़ हो जाए।
- [ ] Easy/Normal/Hard में 2–3 match खेलकर देखें: bot खुद कम गिरे, Easy सच में आसान लगे।
- [ ] Pen Pouch और Setup में mass/agility bars नए नंबर दिखाएँ (Trimax सबसे भारी और धीमा, Apsara/Nataraj सबसे तेज़)।
- [ ] असली हाथ से feel check करें: rounds कितने लंबे चलते हैं, timer से कितने ख़त्म होते हैं।

## पता है पर अभी बाकी
- **Knockout बहुत मुश्किल / rounds खिंचते हैं** (design faisla user का है)। Claude का सुझाव: `main.js` P2 collision में एक मापा हुआ "hit boost", फिर bot presets को दोबारा calibrate करना।
- HUD power meter `pullFrac^1.25` दिखाता है (speed का हिस्सा), जबकि flick को `pullFrac` भेजा जाता है। 100% दोनों में बराबर है, सिर्फ़ label का मतलब अलग है। Bug नहीं, minor।
- HUD flick button हमेशा full power (dragPx 140) मारता है। यह पहले से ऐसा था।
- Live matches ने localStorage में `settings.difficulty/mode` save किए। Bench वाली save restore हो चुकी है।

## ठीक किए बग
- Blackboard timer (P6 review में मिला) → FIXED
- Quick Duel `showRivalTaunt(stageId)` ReferenceError → FIXED
