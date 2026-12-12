# 📝 CHANGE NOTE: Arena loading label ("ARENA TAIYAAR HO RAHA HAI…")

**तारीख़:** 2026-12-13
**लिखा:** Claude Code
**Branch / Commit:** `feat/arena-loading-label` (अभी commit नहीं हुआ)
**किस डिज़ाइन/डेटा से:** Test 6 वीडियो — मैच शुरू होने पर ~2s स्क्रीन बिना किसी संकेत के रुकी रहती थी

## क्या बदला
- जब भी नया arena बनता है, स्क्रीन के बीच में एक label दिखता है। उसमें तीन नीले बिंदु और यह text होता है:
  - English: "GETTING THE ARENA READY…"
  - Hinglish: "ARENA TAIYAAR HO RAHA HAI…"
  - हिंदी: "मैदान तैयार हो रहा है…"
- Label दो जगह आता है:
  - **मैच शुरू होने पर**, जब पिछले मैच से अलग arena चाहिए। अगर arena वही है तो label नहीं आता।
  - **Settings → GRAPHICS** में LOW↔HIGH बदलने पर।
- पहले arena तुरंत बन जाता था और ब्राउज़र स्क्रीन अपडेट ही नहीं कर पाता था। अब पहले label स्क्रीन पर आता है, फिर अगले frame में arena बनता है, और बनते ही label हट जाता है।
- Arena बनने तक flick बंद रहता है, turn timer रुका रहता है, और bot की पहली चाल रुकी रहती है। इसके बाद इंट्रो चलता है। अगर इंट्रो OFF है तो सीधे खेल शुरू होता है।
- Blackboard का announcement नए arena के board पर दोबारा लिखा जाता है।
- Small-desk वाला stage: desk का साइज़ अब arena बनने के समय ही लग जाता है।

## कौन-सी फ़ाइलें बदलीं
- `js/arena/arena_game.js`: loading label, `afterPaint()`, मैच का hold (`isHeld()` = loading या इंट्रो), और `releaseHeld()`। `setGraphicsQuality` भी अब label दिखाता है।
- `css/hud.css`: `.arena-loading` की styling।
- `js/i18n.js`: `hb.arena_loading` तीनों भाषाओं में।
- `js/main.js`: version bump (`arena_game.js?v=g6`)।
- `index.html`: version bump (`main.js?v=c19`, `i18n.js?v=r5`, `hud.css?v=c6`)।
- Android copy भी अपडेट की गई।
- `pens.js`, `rules.js`, `bot.js`, `progression.js`, `desk.js` और `storage.js` में कोई बदलाव **नहीं** किया।

## ब्राउज़र में जाँचा (375×812)
- Stage 10 शुरू किया (arena C से D):
  - label 115ms पर स्क्रीन पर आया, यानी build से पहले।
  - arena D ~1.25s में बना और label 1.6s पर हटा।
  - उसके बाद इंट्रो चला।
  - Loading के दौरान flick बंद रहा और timer 02:45 पर रुका रहा।
- इंट्रो OFF करके bot को पहली चाल दी: चाल loading तक रुकी, फिर चली, और timer चलने लगा।
- GRAPHICS LOW↔HIGH बदलने पर label आया, arena बना, फिर label हटा।
- Hinglish text सही दिखा। कोई game error नहीं आई।

## Antigravity क्या टेस्ट करे (फ़ोन पर)
- [ ] Story stage 1 → 4 → 7 → 10 → 11 खेलें। हर नए arena से पहले label दिखे, और arena बनते ही हटे।
- [ ] वही stage दोबारा खेलें (वही arena)। label न आए।
- [ ] Arcade और Daily में भी label आए।
- [ ] जिस मैच में bot पहले खेलता है, उसमें bot सिर्फ़ arena बनने और इंट्रो के बाद चले, दो बार न चले।
- [ ] Settings में इंट्रो OFF करके मैच खेलें। label के बाद तुरंत खेल शुरू हो और timer चले।
- [ ] Settings → GRAPHICS बदलें। label दिखे और ऐप crash न हो।
- [ ] हिंदी और Hinglish में label का text सही हो।
- [ ] Label दिखते वक़्त बिंदु शायद न हिलें, क्योंकि फ़ोन arena बनाने में व्यस्त रहता है। Label का दिखना ज़रूरी है, बिंदुओं का हिलना नहीं।

## पता है पर अभी बाकी
- Arena बनने का समय (~1–2s) कम नहीं हुआ है। बस अब इंतज़ार के दौरान label दिखता है।
- Arena music: Antigravity की फ़ाइलों का इंतज़ार है।

## ठीक किए बग
- कोई bug report नहीं था। Test 6 में दिखी "frozen screen" वाली दिक्कत ठीक की गई।
