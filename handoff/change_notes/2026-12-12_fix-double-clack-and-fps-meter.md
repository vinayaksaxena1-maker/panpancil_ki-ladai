# 📝 CHANGE NOTE: Pen टकराने पर दो बार आवाज़ + sandbox FPS meter ठीक किया

**तारीख़:** 2026-12-12
**लिखा:** Claude Code
**Branch / Commit:** `main` @ `ed59492` (+ यह बदलाव, अभी commit नहीं)
**कारण:** यूज़र की phone report (Redmi Note 6 Pro, Galaxy A30): "Pen के एक बार टकराने में दो बार आवाज़ आती है"; और FPS screenshots में HIGH पर हमेशा ठीक 20 fps और "draw calls 1" दिख रहा था।

## 1. एक टक्कर = एक आवाज़ (`js/main.js`, `checkPenClack`)
- **समस्या:** clack होने के बाद 75 ms का timer चलता था। टक्कर के बाद pens कुछ देर पास रहते हैं और अलग होते हुए चलते रहते हैं, इसलिए timer ख़त्म होते ही दूसरा clack (और दूसरा vibration) बज जाता था। धीमे phone पर यह और ज़्यादा होता था।
- **बदलाव:** clack के बाद आवाज़ दोबारा तभी बजेगी जब pens फिर से अलग हो जाएँ (केंद्रों की दूरी > 10 cm) या 400 ms बीत जाएँ।
- **जाँच:** browser में नकली pens से test किया। टक्कर के बाद pens 160 ms तक पास रहे, फिर भी 1 ही clack बजा। अलग होकर दोबारा टकराए तो दूसरा clack बजा, यानी कुल 2।

## 2. Sandbox FPS meter (`sandbox/arena_sandbox.js`)
- fps अब असली समय से गिना जाता है। पहले यह 50 ms पर cap किया गया dt जोड़ता था, इसलिए 20 fps से कम कभी दिख ही नहीं सकता था।
- `renderer.info.autoReset = false` कर दिया है और हर frame की शुरुआत में reset होता है। अब HIGH पर post-pass समेत पूरे frame के draw calls/tris गिने जाते हैं (पहले "1" दिखता था)। Desktop पर A HIGH: draw calls 115, tris 84k।

## 3. Phone speed test के URL options (`sandbox/arena_sandbox.js?v=f2`, सिर्फ़ sandbox)
- `?pr=1`: PURANA और NAYA दोनों के लिए pixel ratio की सीमा (0.5–2)। Default पहले जैसा है: HIGH पर 2, LOW पर 1.25।
- `&aa=0`: antialias बंद। `&sh=0`: shadows बंद।
- Info box में एक नई line दिखती है: `pr 1.00  aa off  shadow off  502x867`। आख़िरी हिस्सा canvas का असली pixel size है।
- Game (`js/main.js`) में कुछ नहीं बदला। यह सिर्फ़ नापने के लिए है।
- **जाँच:** localhost पर `?pr=1&aa=0&sh=0` से खोला। NAYA HIGH, PURANA और NAYA LOW तीनों में नई line सही आई। Console में कोई error नहीं।

## Files
- `js/main.js`, `index.html` (`main.js?v=c7`), `sandbox/arena.html` (`arena_sandbox.js?v=f1`)
- `sandbox/game.html` दोबारा बनाया (`node sandbox/make_game_page.mjs`)
- `android/app/src/main/assets/`: `index.html`, `js/main.js` copy किए और `cmp` से जाँचा कि वे एक जैसे हैं।
- `node --check` से syntax जाँचा: पास।

## Antigravity क्या test करे
- [ ] Phone पर 10–15 टक्करें मारें। हर टक्कर पर एक ही "tak" बजे और एक ही vibration हो।
- [ ] तेज़ टक्कर के बाद pens दूर जाकर फिर टकराएँ, तो दूसरी आवाज़ भी आए।
- [ ] `arena.html` पर HIGH में draw calls अब 1 नहीं, सही संख्या दिखे।
- [ ] धीमे phone पर fps 20 से नीचे भी दिख सकता है। यही असली नाप है।
