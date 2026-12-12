# 📝 CHANGE NOTE: Step 8 हिस्सा 3 — Settings में GRAPHICS (LOW / HIGH)

**तारीख़:** 2026-12-13
**लिखा:** Claude Code
**Branch / Commit:** `feat/arenas-quality-3` (अभी commit नहीं हुआ)
**किस डिज़ाइन/डेटा से:** `handoff/plans/2026-12-12_FINAL_arena-5-camera-intro-plan.md` (quality वाला हिस्सा)

## क्या बदला
- Settings → **CAMERA & GRAPHICS** सेक्शन में नई **GRAPHICS** row जोड़ी गई। इसमें दो बटन हैं:
  - **LOW • SMOOTH** (default): जो अभी चल रहा है वही है। धूप और env map बंद रहते हैं, pens के नीचे blob परछाईं आती है (फ़ोन पर 60 FPS)।
  - **HIGH • REALISTIC**: खिड़की की धूप और असली परछाईं, environment map और photo pass मिलते हैं। यह तगड़े फ़ोन या PC के लिए है।
  - बटनों के नीचे यह note दिखता है: "HIGH needs a strong phone. Slow game? Pick LOW."
- बटन दबाते ही setting save होती है और मौजूदा arena नई quality से दोबारा बनता है। इसमें ~1.5s लगते हैं, उस दौरान स्क्रीन थोड़ी रुकती है।
- ऐप खोलते समय सेव की हुई quality से ही arena बनता है।
- `?q=high` / `?q=low` टेस्ट के लिए अब भी चलते हैं और save की हुई setting से ऊपर माने जाते हैं।
- `storage.js` में `settings.graphicsQuality` जोड़ा गया (default `'low'`, कोई और value आए तो `'low'` माना जाता है)। पुरानी save नहीं मिटती।
- सेक्शन का नाम "CAMERA" से बदलकर "CAMERA & GRAPHICS" किया गया। यह तीनों भाषाओं में बदला गया है।

## कौन-सी फ़ाइलें बदलीं
- `js/arena/arena_game.js`:
  - quality अब save से पढ़ी जाती है।
  - नए functions: `setGraphicsQuality()` / `window.pfSetGraphicsQuality`, और `getGraphicsQuality()`।
  - photo pass का wrapper हर समय लगा रहता है, पर चलता सिर्फ़ HIGH में है।
  - `switchArena(..., {force})` से arena दोबारा बनता है।
- `js/storage.js`: `graphicsQuality` का default और उसकी जाँच।
- `js/main.js`: version bump किया (`arena_game.js?v=g5`, `storage.js?v=gfx1`)।
- `js/i18n.js`: नई keys `s_gfx`, `gfx_low`, `gfx_high`, `s_gfx_note`, और `s_cam` का नाम बदला।
- `index.html`: GRAPHICS बटन जोड़े। Version bump: `main.js?v=c18`, `i18n.js?v=r4`।
- Android copy भी अपडेट की गई।
- `pens.js`, `rules.js`, `bot.js`, `progression.js` और `desk.js` में कोई बदलाव **नहीं** किया।

## ब्राउज़र में जाँचा (375×812)
- नई save पर default LOW रहा। env map बंद था और XP वही रहा।
- HIGH दबाने पर:
  - arena B दोबारा बना (1.36s)।
  - env map चालू हुआ और धूप की परछाईं वाली light (shadow-casting) 1 दिखी।
  - setting save हुई।
- LOW पर वापस आने पर env map बंद हुआ, धूप बंद हुई और pens की 2 blob परछाइयाँ लौट आईं।
- 6 बार LOW↔HIGH बदलने के बाद भी memory 56/29 पर ही रही, यानी कोई leak नहीं।
- HIGH में reload किया तो arena HIGH में ही बना और कमरे में खिड़की की धूप दिखी।
- बटन असली click से भी चला। बटन 154×48 px हैं। कोई game error नहीं आई।

## Antigravity क्या टेस्ट करे (फ़ोन पर)
- [ ] Settings → GRAPHICS → HIGH चुनें, फिर Story मैच खेलें। BENCH से FPS देखें और पाँचों arena (A–E) में धूप और परछाईं दिखे।
- [ ] वापस LOW चुनें। FPS फिर से ~60 हो और pens के नीचे blob परछाईं हो।
- [ ] ऐप बंद करके खोलें। चुनी हुई quality याद रहे।
- [ ] LOW↔HIGH कई बार बदलें, फिर मैच खेलें। crash न हो और ऐप भारी न हो।
- [ ] हिंदी और Hinglish में सेक्शन का नाम, बटन और note सही दिखें।
- [ ] पुरानी save (XP, pens, streak) बनी रहे।

## पता है पर अभी बाकी
- HIGH/LOW बदलते समय ~1.5s (फ़ोन पर शायद 2–3s) स्क्रीन रुकती है, अभी loading label नहीं है।
- Redmi Note 6 Pro पर HIGH में पहले 15–21 FPS आए थे (Test 4 BENCH)। इसीलिए LOW default है।
- Arena music: Antigravity की फ़ाइलों का इंतज़ार है।

## ठीक किए बग
- कोई नहीं (नया feature)।
