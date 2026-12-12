# 📝 CHANGE NOTE: Hard bot अब गलत angle पर knockout नहीं करता

**तारीख़:** 2026-12-12
**लिखा:** Claude Code
**Branch / Commit:** `feat/arenas-camera-intro` @ `e8093e7` (+ यह बदलाव, अभी commit नहीं)
**मंज़ूरी:** `js/bot.js` locked है। Claude ने जाँच के बाद दो विकल्प दिए थे, और यूज़र ने 2026-12-12 को "Sirf Hard par" चुना।

## समस्या
Bench में Hard bot, Normal से ज़्यादा मज़बूत नहीं था। Player की लगभग हर जीत bot के **ख़ुद desk से गिरने** से आती थी:
- Knockout shot ज़्यादातर तब होते थे जब दोनों pen 4–10 cm दूर हों, और bot हमेशा ~100% power से मारता था।
- Player का pen shot line के आड़े (broadside, cross ≥ 0.85) पड़ा हो तो: player गिरा 66–72%, bot गिरा 0–4%।
- Pen shot line की सीध में पड़े हों (cross < 0.3) तो: bot का pen बगल से फिसलकर बाहर चला जाता था और bot 86–89% बार ख़ुद गिरता था।
- Hard 95% मौकों पर knockout की कोशिश करता है, इसलिए यही उसकी कमज़ोरी थी।

## क्या बदला (`js/bot.js`)
- नया preset field `koMinCross`, सिर्फ़ Hard में `0.6`। Easy और Normal में यह field नहीं है, यानी उनका व्यवहार पहले जैसा है।
- `calculateShot()`: knockout से पहले देखा जाता है कि player का pen knockout line के कितना आड़े पड़ा है (`playerCross`, 0 = सीध में, 1 = आड़ा)। यह `koMinCross` से कम हो तो bot knockout नहीं करता और सामान्य positional shot खेलता है।
- Cache-bust: `main.js` → `bot.js?v=c4`, `index.html` → `main.js?v=c6`।
- `android/app/src/main/assets/` में `index.html`, `js/main.js`, `js/bot.js` की copy की गई और `cmp` से जाँचा कि वे एक जैसी हैं। `sandbox/game.html` दोबारा बनाया।

## Claude ने क्या test किया (`physics_bench.js`, round loop)
| Combo | पहले | अब |
|---|---|---|
| good vs Hard: player जीता | 53% | **21%** |
| good vs Hard: bot ख़ुद गिरा (knockout पर) | 155 (138) / 300 | 64 (17) / 400 |
| casual vs Hard: bot जीता | 54% | **63%** |
| good vs Normal: player जीता | 43–49% | 49% (नहीं बदला) |
| casual vs Normal: bot जीता | 42–54% | 46% (नहीं बदला) |
| casual vs Easy: bot जीता | 45–52% | 51% (नहीं बदला) |

- Syntax check (bash `node --check`): pass।
- Browser ने नए versions लोड किए: `main.js?v=c6`, `bot.js?v=c4`।
- Console में एक पुराना Rapier error दिखा। वह पिछले page load से है (`main.js?v=c4`, timeout के बाद एक साथ चले दो bench runs), इस बदलाव से नहीं।
- Save localStorage में वापस रखा गया।

## Antigravity क्या टेस्ट करे
- [ ] Phone पर Hard: bot पास वाले, सीध में पड़े pens पर full power से मारकर ख़ुद नहीं गिरना चाहिए।
- [ ] जब player का pen आड़ा पड़ा हो, तब Hard अब भी knockout करे।
- [ ] Hard में rounds अटकें नहीं: timer ख़त्म होने पर क्या होता है, यह देखें। (Bench में good player के ख़िलाफ़ draws बढ़े, 128/400, क्योंकि bench का player कभी ख़ुद नहीं गिरता और bench 30 turn पर round रोक देता है।)
- [ ] Normal और Easy पहले जैसे लगें।
- [ ] Console में error न हो।

## पता है पर अभी बाकी
- Normal में यही कमज़ोरी अभी भी है। यूज़र ने इसे जानबूझकर नहीं बदलवाया।
- Hard में draws/stalemate असली game में ज़्यादा लगें, तो सीध में पड़े pen के लिए bot पहले angle बनाने वाला shot खेल सकता है। यह अलग काम है।
