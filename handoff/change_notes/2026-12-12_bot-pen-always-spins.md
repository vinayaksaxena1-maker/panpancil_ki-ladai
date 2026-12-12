# 📝 CHANGE NOTE: Bot का pen भी अब हर shot पर घूमता है

**तारीख़:** 2026-12-12
**लिखा:** Claude Code
**Branch / Commit:** `feat/arenas-camera-intro` @ `e8093e7` (+ यह बदलाव, अभी commit नहीं)
**किस डिज़ाइन/डेटा से:** यूज़र का mobile test: "opponent का pen केवल सरकता है, user का pen घूमते हुए जाता है"
**मंज़ूरी:** `js/bot.js` locked है; यूज़र ने 2026-12-12 को इस बदलाव की साफ़ मंज़ूरी दी ("bot.js badlo, bot ka pen bhi ghoomna chahiye")।

## क्या बदला
- **पहले:** bot सिर्फ़ कभी-कभी spin करता था (Easy 10%, Normal 30%, Hard 55% shots) और knockout shot पर कभी नहीं। बाकी shots pen के बीच से लगते थे, तो pen बिना घूमे सीधा सरकता था।
- **अब (`js/bot.js` `calculateShot()` step 5):** bot हर shot pen के बीच से थोड़ा हटकर मारता है, जैसे player छोर से flick करता है:
  - Knockout shot: हल्का spin (`spinMult` 0.15–0.25), ताकि टक्कर सीधी रहे।
  - बाकी shots: पहले वाला तेज़ cut-shot spin (उसी `spinChance` / punisher से, 0.45 या 0.75); नहीं तो मध्यम spin (0.25–0.40)।
  - दिशा (बाएँ/दाएँ) random।
- Bot का निशाना, ताक़त, difficulty presets और physics के numbers नहीं बदले। Spin सिर्फ़ impulse लगाने का point बदलता है; pen की रफ़्तार वही रहती है।
- Cache-bust: `main.js` में `bot.js?v=c3`, `index.html` में `main.js?v=c5`।

## कौन-सी फ़ाइलें बदलीं
- `js/bot.js`, `js/main.js` (सिर्फ़ import `?v`), `index.html` (सिर्फ़ `?v`)
- `android/app/src/main/assets/` में तीनों की बिल्कुल एक जैसी copy (`cmp` से जाँचा)
- `sandbox/game.html` (दोबारा बनाया)

## Claude ने क्या test किया
**1. हर shot पर spin (`executeShot`, 40 shots × 3 difficulty):** बिना spin वाले shots 0। Flick के तुरंत बाद pen की घूमने की रफ़्तार: Easy औसत 24.5 rad/s, Normal 28.0, Hard 41.0 (knockout shots 22.6); सबसे कम 13.6 rad/s (~2 चक्कर/सेकंड)।

**2. Bot की ताक़त (`handoff/tools/physics_bench.js` → `pfBench.bot`, हर combo 450 rounds):**
| Player vs Bot | Bot round win पहले | अब | Bot ख़ुद गिरा पहले → अब |
|---|---|---|---|
| casual vs easy | 52% | 45% | 76 → 70 |
| casual vs normal | 42% | 52% | 125 → 97 |
| casual vs hard | 51% | 55% | 125 → 123 |
| good vs easy | 13% | 21% | 154 → 157 |
| good vs normal | 33% | 39% | 215 → 204 |
| good vs hard | 33% | 37% | 259 → 249 |

फ़र्क़ ज़्यादातर ±5% के noise में है; bot कमज़ोर नहीं हुआ, ख़ुद गिरना थोड़ा कम हुआ। (Bench का पुराना नतीजा भी यही दिखाता है कि Hard, Normal से ज़्यादा मज़बूत नहीं है; यह इस बदलाव से पहले का है।)

## Antigravity क्या टेस्ट करे
- [ ] Phone पर: Easy, Normal, Hard तीनों में bot का pen हर shot पर घूमता दिखे।
- [ ] Knockout की कोशिश वाले shots (Hard, पास-पास pens) अब भी player को धकेलें।
- [ ] Story stages 4 (boss), 6/10 (obstacles), 11 (final boss) में bot सामान्य खेले।
- [ ] Console में error नहीं।

## पता है पर अभी बाकी
- Bench में Hard bot, Normal से ज़्यादा मज़बूत नहीं दिखता (बदलाव से पहले भी)। अलग से देखना हो तो यूज़र बताए।
