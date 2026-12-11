# 📝 CHANGE NOTE: Gauntlet के असली stats + HUD में पूरा नाम

**तारीख़:** 2026-12-11
**लिखा:** Claude Code
**मंज़ूरी:** User ने chat में कहा ("2 aur 3 karo, pahale")।
**Branch / Commit:** fix/gauntlet-stats-hud-name (commit नहीं हुआ)

## क्या बदला
1. **Gauntlet card (index.html):** पहले "FLICK FORCE +55" और "GRIP 90%" जैसे बनावटी number दिखते थे, जो पुराने dossier data से आते थे।
   - अब हर stage पर वही pen दिखता है जो match में सच में आता है (`CAMPAIGN_OPPONENTS`)।
   - Stats Pen Pouch के असली data से आते हैं: FLICK SPEED, DESK GRIP, MASS और वज़न (g)।
   - Difficulty अब वही दिखती है जो player ने set की है। पहले "Class Boss" जैसे पुराने school label थे।
   - Final card पर "FINAL BOSS" लिखा आता है।
2. **HUD नाम (css/hud.css, js/hud.js):** लंबा नाम अब काटा नहीं जाता। नाम एक line में fit हो जाए, इसके लिए font 10px तक छोटा होता है। "…" सिर्फ़ तब लगता है जब नाम बहुत ही लंबा हो। HUD card की ऊँचाई नहीं बदली।
- Cache tags: hud.css और hud.js दोनों `gmg_fx3`।

## जाँच (Claude ने की, 360×800 पर)
- Stage 5 (FARHAN, PILOT V5): FLICK SPEED 95/100, DESK GRIP 32/100, 11.2 g, MASS 58 दिखा। Difficulty HARD (setting के हिसाब से)।
- Cleared cards पर असली pen नाम दिखे: NATARAJ 621, REYNOLDS 045, BUTTERFLOW।
- HUD: "GULLY FIGHTER" 11px पर पूरा दिखा, "VINAYAK" 12.5px पर। Card की ऊँचाई तीनों नामों के साथ 60px रही।

## Antigravity क्या टेस्ट करे
- [ ] Gauntlet: अलग-अलग stages पर rival pen का नाम match में आने वाले pen से मेल खाए।
- [ ] Settings में difficulty बदलें, तो Gauntlet पर भी वही difficulty दिखे।
- [ ] Hindi और Hinglish भाषा में Gauntlet card न टूटे।
- [ ] Match HUD में लंबे और छोटे नाम (P1 और Pass & Play का P2) पूरे दिखें, और HUD न हिले।
