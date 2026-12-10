# 📝 CHANGE NOTE: FIX — match के बाद profile (avatar, team, crew, भाषा) मिट जाती थी

**तारीख़:** 2026-12-10
**लिखा:** Claude Code
**मंज़ूरी:** User ने chat में locked file `js/storage.js` बदलने की मंज़ूरी दी ("Haan, bug theek karo")।
**Branch / Commit:** ui/arcade-redesign (commit नहीं हुआ)

## Bug
Match शुरू होते ही game `storage.save()` करता था। इसकी दो वजहें थीं:
1. `_sanitizeAndMigrate()` profile की सिर्फ़ 3 चीज़ें रखता था: `name`, `selectedPlayerPen` और `selectedOpponentPen`।
2. `save()` पुराने cached data (`cachedState`) पर लिखता था। उसमें वे बदलाव नहीं होते थे जो sign-up, avatar picker और settings ने बाद में सीधे localStorage में लिखे थे।

इस वजह से save से ये चीज़ें मिट जाती थीं:
- avatar और upload की गई photo
- team (`house`)
- crew का नाम
- `schoolMedium`, यानी भाषा। इसके मिटने से हर बार app खोलने पर sign-up screen फिर से आता था।

## Fix (`js/storage.js`)
- `_sanitizeAndMigrate()` अब profile, progression और settings की बाकी सभी चीज़ें भी रखता है, और top-level का बाकी data भी।
  - जिन fields की पहले से जाँच होती थी, उनकी जाँच वैसे ही होती है।
- `save()` अब हर बार localStorage से ताज़ा data पढ़कर उस पर लिखता है।
  - Legacy v1 migration में `load()` ↔ `save()` का loop न बने, इसलिए `save()` सीधे localStorage पढ़ता है, `load()` को नहीं बुलाता।
- Cache version: `main.js` में `storage.js` का import अब `?v=gmg_fix1` है।

## Antigravity क्या टेस्ट करे
- [ ] Sign-up करें: नाम, crew, team (जैसे VENOM) और कोई fighter avatar चुनें। फिर match खेलें।
  - Match के बाद HQ पर वही team, crew और avatar दिखें।
- [ ] App बंद करके फिर खोलें: सीधा HQ खुले, sign-up screen नहीं।
- [ ] अपनी photo upload करें, match खेलें: photo बनी रहे।
- [ ] XP, wins, badges और pens पहले की तरह save हों।
- [ ] Settings में Reset Progress पहले की तरह काम करे।
- [ ] Android WebView पर भी जाँचें।

## ध्यान दें
जिन खिलाड़ियों का data इस fix से पहले मिट चुका है, उसे वापस नहीं लाया जा सकता। User के अपने save में भी team, crew और भाषा मिट चुके हैं। इसलिए उन्हें एक बार फिर sign-up करना होगा। उसके बाद data नहीं मिटेगा।
