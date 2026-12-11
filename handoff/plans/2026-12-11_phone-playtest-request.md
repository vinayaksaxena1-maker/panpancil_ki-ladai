# 📱 Phone Playtest Request: Hit assist + Bot difficulty

**तारीख़:** 2026-12-11
**किसने माँगा:** Claude Code (user approval: "Phone par test karao")
**Branch:** `feat/physics-p6-timers` (uncommitted बदलाव, cache tags `main.js?v=bot_hit4`, `bot.js?v=bot_hit4`)
**नतीजे यहाँ लिखें:** `handoff/fetched_data/2026-12-11_phone-playtest-results.md` (नीचे वाली sheet copy करके)

## क्यों
Bench simulation से difficulty curve साबित नहीं हो पाया। उसका नतीजा bench player का risk model तय करता है, इसलिए Easy (53%) casual player के ख़िलाफ़ Hard (45%) से ज़्यादा जीत रहा था। Bot presets आगे सिर्फ़ असली खेल के data से tune होंगे।

## Setup
1. Build/APK या `android/app/src/main/assets/` वाला web build, असली Android phone पर, portrait।
2. Fresh install हो या cache clear करें, ताकि `bot_hit4` files लोड हों। Console में check करें कि `main.js?v=bot_hit4` लोड हुआ।
3. Mode: **Quick Duel (VS BOT)**। Pen: खिलाड़ी Reynolds 045, rival जो stage दे।
4. Sound चालू रखें (clack sound भी check होगा)।

## क्या खेलना है
- Difficulty **Easy, Normal, Hard**: हर एक के **3 पूरे match** (कुल 9)।
- आम खिलाड़ी की तरह खेलें: न बहुत सावधान, न जानबूझकर गलत।
- एक ही tester सारे 9 match खेले, ताकि तुलना बराबर रहे।

## हर match में नोट करें
| कॉलम | मतलब |
|---|---|
| Difficulty | Easy / Normal / Hard |
| Match जीता | Player / Bot |
| Score | जैसे 3-1 |
| Bot ने player को गिराया | कितने round में |
| Bot खुद गिरा | कितनी बार |
| Player खुद गिरा | कितनी बार |
| Time-up से round | कितने |
| औसत turns per round | अंदाज़ा ठीक है |
| Match का समय | मिनट |
| Feel (1–5) | 1 = बहुत आसान, 3 = ठीक, 5 = बहुत मुश्किल |

## साथ में देखें (हाँ/नहीं + एक लाइन)
- [ ] सीधा, ज़ोरदार hit: victim साफ़ दूर जाए, "rocket" जैसा न लगे।
- [ ] तिरछा/छूता hit नरम लगे।
- [ ] भारी pen (Trimax) से धक्का हल्के pen (Nataraj) से ज़्यादा लगे (Pass & Play या pen बदलकर)।
- [ ] Round 1 का पहला shot (opening grip): victim बहुत दूर न जाए।
- [ ] Bot का knockout shot सीधा player पर जाए, edge की तरफ़ तिरछा नहीं।
- [ ] Hard सच में Easy से मुश्किल लगे।
- [ ] Clack sound बजे।
- [ ] Console में कोई error नहीं (`chrome://inspect` से)।
- [ ] Pen Pouch में mass/agility bars नए नंबर दिखाएँ (Trimax सबसे भारी और धीमा)।

## Result sheet (copy करके भरें)
```
| # | Difficulty | जीता | Score | Bot ने KO किया | Bot खुद गिरा | Player खुद गिरा | Time-up | Turns/round | Min | Feel 1-5 |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | Easy   |  |  |  |  |  |  |  |  |  |
| 2 | Easy   |  |  |  |  |  |  |  |  |  |
| 3 | Easy   |  |  |  |  |  |  |  |  |  |
| 4 | Normal |  |  |  |  |  |  |  |  |  |
| 5 | Normal |  |  |  |  |  |  |  |  |  |
| 6 | Normal |  |  |  |  |  |  |  |  |  |
| 7 | Hard   |  |  |  |  |  |  |  |  |  |
| 8 | Hard   |  |  |  |  |  |  |  |  |  |
| 9 | Hard   |  |  |  |  |  |  |  |  |  |

Checks: (हर एक के लिए हाँ/नहीं + एक लाइन)
Bugs: (screenshot/console log के साथ handoff/bug_reports/ में, status OPEN)
```

## नियम (याद रखें)
- Antigravity game code नहीं बदलेगा। सिर्फ़ खेले, नोट करे और रिपोर्ट करे।
- Bug मिले तो `handoff/bug_reports/` में नई file बनाएँ (status OPEN)।
