# Claude Code Audit: 5 Arenas + Camera + Intro (Sandbox, Gate 7A)

**तारीख़:** 2026-12-12 · **Auditor:** Claude Code · **Branch:** `feat/arenas-camera-intro` @ `e8093e7`
**किसका audit:** `handoff/change_notes/2026-12-12_arenas-camera-intro-sandbox.md` (Antigravity, steps 1–7)
**नतीजा:** 1 bug (ठीक करना ज़रूरी, Step 8 से पहले), 2 छोटी बातें। बाकी सब पास।

---

## ✅ जो पास हुआ
| जाँच | नतीजा |
|---|---|
| Game files (`js/`, `index.html`, `android/`) | `git diff main...HEAD` में कोई बदलाव नहीं। Locked files और physics numbers जैसे थे वैसे। |
| Git में keystore / apk / .env | कोई नहीं। |
| Offline | `sandbox/*.js|*.html` में कोई external URL नहीं (सिर्फ़ `arena.html:10` के comment में localhost)। |
| Syntax | पाँचों sandbox JS files पर `node --check` पास। |
| Classic camera | `desk_adapter.js getCameraPose('classic')` के तीनों aspect वाले numbers `main.js updateCameraView()` से बिल्कुल मिलते हैं। |
| Stage → arena + desk size | Stages 3→11→4→10→1→7→3→1: arena A/E/B/D/A/C/A/A सही; छोटा desk (0.85) stage 3 और 11 पर, बाकी पर 1; scene में हर समय सिर्फ़ 1 arena। |
| Memory | Arena A पर लौटने पर `renderer.info.memory` हर बार `65/33` पर वापस (8 बार बदलने के बाद भी)। Leak नहीं। |
| Arcade rotation | 6 बार Arcade: `C A D E A B`, लगातार दोहराव 0। Arcade quit के बाद `arcadeLevel = null`, फिर Story stage 5 → B (सही)। |
| Intro (सामान्य flow) | Setup screen से match: intro चलता है, flick बंद (`isInteractionAllowed` false), timer 02:45 पर रुका। पहली बार का How-to-Play खुला हो तो intro रुका रहता है (design के हिसाब से ठीक)। |
| Bot को रोकना | Intro के दौरान `executeBotFlick()` → `deferredBot: true`, कोई flick नहीं। Skip के बाद bot ने अपनी बारी खेली। |
| HUD camera बटन | 430×860 पर 111×48 px, नीचे दाईं ओर; pause बटन (ऊपर दाईं ओर) और power meter (बाईं ओर) से अलग। |
| Console | पूरे test में 0 error। |

---

## ✅ BUG 1 → FIXED (2026-12-12, Claude; `2026-12-12_fix-sandbox-intro-restart-timer.md`): intro के दौरान "Restart Match" दबाने पर match का timer रुका रह जाता है
**Reproduce (`sandbox/game.html?q=low`, 430×860):**
1. Story setup से match शुरू करें (intro चल रहा हो)।
2. Pause → RESTART MATCH।
3. Timer `02:45` पर अटका रहता है (6 सेकंड बाद भी `02:45`)। Stage 7 (60 s) पर भी `01:00` पर अटका मिला।

**कारण (`sandbox/desk_adapter.js`):**
- `hud.js:636` restart बटन पहले `hudController.startTimer()` चलाता है। उस समय intro अभी active है, तो hooked `startTimer` (`desk_adapter.js:553-562`) सिर्फ़ text लिखकर लौट जाता है।
- फिर `emit('restart')` → `desk_adapter.js:588` में `finishIntro({ canceled: true })`। `canceled` होने से timer कभी शुरू नहीं होता (`desk_adapter.js:484`)।
- पूरे match में timer बंद रहता है: `timeUp` कभी नहीं आता, और stage 7 का Speed Round twist टूट जाता है।

**सुझाया हुआ fix:** restart पर intro को cancel नहीं, सामान्य रूप से ख़त्म करें: `hud.on('restart', () => finishIntro({ canceled: false }))`। या `canceled` होने पर भी अगर HUD दिख रहा है तो `origStartTimer` चलाएँ। Fix के बाद ऊपर वाला reproduce दोबारा चलाकर timer चलता दिखाएँ।
**Step 8 के लिए:** main.js में intro लगाते समय यही ध्यान रखें: restart पर timer ज़रूर शुरू हो।

---

## ⚠️ छोटी बातें (ज़रूरी नहीं, पर Step 8 में ध्यान रखें)
1. **धीमे फ़ोन पर intro लंबा हो जाएगा।** `stepIntroFrame()` हर frame का dt 0.05 s पर रोकता है (`desk_adapter.js:507`)। 20 fps से कम पर intro 3.5 s से ज़्यादा चलेगा (10 fps पर ~7 s)। Clamp को ~0.1–0.25 s करें, या wall-clock से नापें और सिर्फ़ pause/hidden का समय घटाएँ।
2. **Real view के landscape numbers plan से अलग हैं।** Plan: fov 52, pos (0, 0.6, 1.0), lookAt (0, 0.02, -0.7)। Code: fov 54, pos (0, 0.68, 1.18), lookAt (0, 0.02, -0.42)। Gate 4 में यूज़र ने मंज़ूर किया था, इसलिए bug नहीं; plan का table update कर दें।

---

## जो मैं नहीं जाँच सका
- फ़ोन का fps और arena बनने का समय (browser pane का fps भरोसेमंद नहीं; यूज़र के फ़ोन पर)।
- Android का back बटन और app background में जाना (सिर्फ़ code पढ़ा: back → pause → intro रुकता है; `visibilitychange` पर elapsed नहीं बढ़ता)।
- Physics A/B मैंने दोबारा नहीं चलाया: game files नहीं बदले, तो Antigravity का नतीजा मान्य है। Step 8 के बाद दोबारा चलेगा।

**Save:** test से पहले की localhost save (`penfight_save_v2`, `penfight_migrations_v1`) test के बाद वापस रख दी गई।
