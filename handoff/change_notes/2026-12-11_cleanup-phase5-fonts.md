# 📝 CHANGE NOTE: Phase 5 — Anybody + Space Grotesk fonts offline

**तारीख़:** 2026-12-11
**लिखा:** Claude Code
**किस डेटा से:** `handoff/fetched_data/fonts/` (Antigravity ने fetch किया; Google Fonts: Anybody v13, Space Grotesk v22, SIL OFL 1.1)
**Branch / Commit:** ui/arcade-redesign (commit नहीं हुआ)

## क्या बदला
- 3 variable `.woff2` files (latin) `assets/fonts/` में copy कीं। तीनों मिलाकर लगभग 72 KB हैं:
  - `anybody-variable.woff2`
  - `anybody-variable-italic.woff2`
  - `space-grotesk-variable.woff2`
- License `assets/fonts/OFL-anybody-space-grotesk.txt` में रखा।
- `assets/fonts/fonts.css` में 3 नए `@font-face` जोड़े:
  - Anybody: normal और italic, weight 100–900।
  - Space Grotesk: weight 300–700।
  - सबमें `font-display: swap` है।
- अब पूरे redesign में design वाले असली fonts दिखते हैं: headings और बटन Anybody में, बाकी text Space Grotesk में। पहले इनकी जगह Titan One / Nunito Sans दिखते थे। वे अब सिर्फ़ fallback हैं।
- `css/tokens.css` की टिप्पणी अपडेट की।
- Cache versions: `tokens.css` अब `?v=gmg_f1` है, और `tokens.css` व `splash.css` में `fonts.css` का import भी `?v=gmg_f1` है।
- Hindi text पहले की तरह phone के Devanagari font में दिखता है।

## जाँच (Claude ने की)
- Browser में तीनों font faces की status `loaded` आई। Files `/assets/fonts/` से आईं, और बाहर कोई network request नहीं गई (100% offline)।
- 360px पर HQ, Gauntlet, Pen Pouch, Match Setup और Honors में कोई horizontal overflow नहीं मिला।

## Antigravity क्या टेस्ट करे
- [ ] Android APK (airplane mode में): headings में Anybody (मोटा, तिरछा) और body में Space Grotesk दिखे।
- [ ] सभी screens पर लंबे नाम या बटन का text कटे नहीं या बाहर न निकले। ख़ास तौर पर HUD में नाम, Match Result का title, और Rank Ladder के नाम देखें।
- [ ] Hindi भाषा में text ठीक दिखे।
