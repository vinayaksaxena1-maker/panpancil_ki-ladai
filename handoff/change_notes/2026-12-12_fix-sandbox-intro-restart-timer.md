# 📝 CHANGE NOTE: Sandbox intro: "Restart Match" के बाद timer न चलने का fix

**तारीख़:** 2026-12-12
**लिखा:** Claude Code
**Branch / Commit:** `feat/arenas-camera-intro` @ `e8093e7` (+ यह बदलाव, अभी commit नहीं)
**किस डिज़ाइन/डेटा से:** Claude audit, `handoff/change_notes/2026-12-12_claude-audit-arenas-camera-intro-sandbox.md` (BUG 1)

## क्या बदला
- Intro के दौरान Pause → RESTART MATCH दबाने पर अब intro सामान्य रूप से ख़त्म होता है (`finishIntro({ canceled: false })`), cancel नहीं होता। इससे restart बटन का रोका हुआ timer शुरू हो जाता है।
- Restart पर intro के दौरान रोकी गई bot की बारी (`deferredBot`) हटा दी जाती है, क्योंकि `main.js resetSandbox()` bot की पहली बारी पहले ही दोबारा schedule कर देता है। इससे bot दो बार flick नहीं करता।
- Game files (`js/`, `index.html`, `android/`) नहीं बदलीं। यह सिर्फ़ sandbox का बदलाव है।

## कौन-सी फ़ाइलें बदलीं
- `sandbox/desk_adapter.js` (`installIntroControls()` में `hud.on('restart', ...)`)

## Claude ने क्या test किया (`sandbox/game.html?q=low`, 430×860)
- Stage 7: intro के दौरान Pause → Restart के बाद timer `00:59 → 00:56` चला (पहले `01:00` पर अटका था)।
- Stage 1: वही test, timer `02:44 → 02:41` चला (पहले `02:45` पर अटका था)।
- Regression: सामान्य intro में timer अब भी `02:45` पर रुका रहता है और flick बंद रहता है; intro के दौरान Quit से intro बंद हो जाता है और HUD छिप जाता है। Console में 0 error।

## Antigravity क्या टेस्ट करे
- [ ] Hard reload (cache साफ़) के बाद: intro के दौरान Pause → RESTART MATCH → timer चले (stage 1, 7)।
- [ ] वही test ऐसे match में जहाँ bot पहले खेलता है: bot सिर्फ़ **एक** बार flick करे।
- [ ] Intro के बाद (intro ख़त्म होने पर) Restart: पहले जैसा ही काम करे।
- [ ] Step 8 में `main.js` में intro लगाते समय भी यही नियम रहे: restart पर timer ज़रूर शुरू हो।

## पता है पर अभी बाकी
- धीमे फ़ोन पर intro लंबा चलता है (frame dt 0.05 s पर रुका है)। Audit की छोटी बात 1, ठीक नहीं की।
- Plan में Real camera के landscape numbers update करने हैं। Audit की छोटी बात 2।

## ठीक किए बग
- Audit BUG 1 (`2026-12-12_claude-audit-arenas-camera-intro-sandbox.md`) → FIXED
