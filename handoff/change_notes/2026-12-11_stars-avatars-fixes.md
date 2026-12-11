# 📝 CHANGE NOTE: Stars bugs, Pass & Play error, stage_04 photo, avatars.js cleanup

**तारीख़:** 2026-12-11
**लिखा:** Claude Code
**मंज़ूरी:** User ने chat में ये सारे fix करने को कहा ("ye sab hi tum theek karo")। Locked `js/progression.js` भी इसी मंज़ूरी में शामिल है।
**Branch / Commit:** fix/stars-avatars-cleanup (commit नहीं हुआ)

## क्या बदला
1. **3 star न मिलना (`js/main.js`):** app दोबारा खुलने पर engine की difficulty ख़ाली रहती थी, जबकि bot Hard पर खेलता था। इसलिए जीत "normal" गिनी जाती थी। अब engine save से difficulty लेता है (`this.difficulty = initialDiff`)। इससे Hard वाला XP bonus भी सही मिलता है।
2. **Pass & Play error (`index.html`):** `launchPassPlayMatch` में `showRivalTaunt(stageId)` था, पर वहाँ `stageId` था ही नहीं। वह line हटा दी, क्योंकि Pass & Play में rival का taunt होना भी नहीं चाहिए।
3. **Pass & Play में stage bonus XP (`js/progression.js`, locked):** stage completion bonus अब सिर्फ़ bot/Gauntlet मैच में मिलता है।
4. **पुरानी save के stars (`js/progression.js`, locked):** stars system से पहले जीते गए stages (highest unlocked से नीचे वाले) को अब 1 star गिना जाता है। Gauntlet map भी यही दिखाता है, और 10/20/30 milestone का हिसाब भी अब इन्हें गिनता है।
5. **`assets/opponents/stage_04.jpg` (SAMEER):** नीचे बना दूसरा चेहरा हटाने के लिए ऊपर का 222px square काटकर फिर से 320×320 बनाया। Antigravity चाहे तो Stitch से नई photo बनाकर इसे बदल सकता है।
6. **`js/avatars.js`:** पुराना canvas badge code (`RIVAL_LOOKS`, `drawBadge`, `window.pfDrawBadge`, cache) हटाया, जो अब कहीं इस्तेमाल नहीं होता था। Header comment भी नया लिखा।
- Cache tags: `avatars.js` और `main.js` → `gmg_st2`, `progression.js` import → `gmg_st2`।

## जाँच (Claude ने की)
- पुरानी save (stage 5 unlocked, stars नहीं, Hard): reload के बाद engine और bot दोनों की difficulty `hard` रही। Stage 1–4 को 1-1 star मिला, map पर 4/33 दिखा।
- Stage 4 Hard पर 3-0 जीत → 3 stars ("PERFECT 3/3"), कुल 6/33।
- Pass & Play: कोई error नहीं। 3-0 जीत पर +155 XP मिला (50+75+30, stage bonus नहीं)। Stage आगे नहीं बढ़ा।
- `stage_04.jpg` लोड हुई (200)। कोई 404 नहीं, console में कोई error नहीं।

## Antigravity क्या टेस्ट करे
- [ ] APK में app बंद करके फिर खोलें, Hard पर Gauntlet stage 3-0 जीतें, तो 3 stars मिलें।
- [ ] Pass & Play शुरू करें, तो कोई rival bubble या error न आए, और जीतने पर Gauntlet stage न बदले।
- [ ] पुरानी save (stars से पहले की) वाले phone पर Gauntlet के stars और result card का total आपस में मेल खाएँ।
- [ ] Gauntlet, Rival Intel और Result screen पर SAMEER की photo साफ़ दिखे (कोई दूसरा चेहरा न हो)।
