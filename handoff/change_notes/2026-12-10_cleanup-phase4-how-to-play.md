# 📝 CHANGE NOTE: Phase 4 — "HOW TO PLAY" popup

**तारीख़:** 2026-12-10
**लिखा:** Claude Code
**Branch / Commit:** ui/arcade-redesign (commit नहीं हुआ)

## क्या बदला
- नया popup `#howto-modal` (dark comic, `.ds-*` card + `.ht-*`) जोड़ा गया।
- इसमें 7 छोटे steps हैं। सब game के असली rules और controls से लिखे गए हैं (`js/rules.js`, `js/main.js`):
  1. **PULL & FLICK:** पेन को cap या nib के पास छुएँ, पीछे खींचें और छोड़ दें। पेन उल्टी दिशा में जाता है।
  2. **POWER:** जितना ज़्यादा खींचेंगे, उतना तेज़ shot। Full power से अपना पेन भी गिर सकता है।
  3. **SPIN:** Flick हमेशा सिरे से होता है, इसलिए पेन घूमता है।
  4. **KNOCKOUT:** विरोधी का पेन गिराएँ तो +1 point। अपना पेन गिरा तो point विरोधी का। दोनों गिरे तो round दोबारा होता है।
  5. **WIN:** जो पहले 3 point बनाए, वह जीतता है (`targetWins` = 3)।
  6. **CLOCK:** आपकी बारी में घड़ी 00:00 हो जाए तो point विरोधी को मिलता है।
  7. **PASS & PLAY:** दो खिलाड़ी, एक फ़ोन।
- तीनों भाषाओं में text है (`ht.*`)।
- Popup यहाँ से खुलता है:
  - **HQ header:** नया "?" बटन (50px), settings के बग़ल में।
  - **Pause menu:** नया "HOW TO PLAY" बटन।
    - Pause वाली खिड़की के ऊपर खुलता है।
    - बंद करने पर pause menu वहीं रहता है और match paused ही रहता है।
  - **पहला match:** match शुरू होते ही एक बार अपने-आप खुलता है।
    - इस दौरान घड़ी रुकी रहती है। बंद करने पर match चलने लगता है।
    - यह एक बार ही खुलता है (`localStorage` key `penfight_howto_seen`)।
- बंद करने के तरीके: X, पीछे के background पर दबाना, या "GOT IT, LET'S FIGHT!"।
- Cache versions: `menu.css` / `i18n.js` अब `?v=gmg_ht1`।

## Antigravity क्या टेस्ट करे
- [ ] नया install (या `penfight_howto_seen` हटाकर): पहले match पर popup खुले और घड़ी रुकी रहे। बंद करने पर घड़ी चले।
- [ ] दूसरा match: popup अपने-आप न खुले।
- [ ] HQ का "?" बटन और Pause menu का "HOW TO PLAY" बटन, दोनों से popup खुले।
- [ ] Pause से खोलकर बंद करने पर match paused ही रहे।
- [ ] English / Hinglish / Hindi तीनों में text सही हो। 360×800 पर list scroll हो।
- [ ] Android back button से popup का व्यवहार भी जाँचें।
