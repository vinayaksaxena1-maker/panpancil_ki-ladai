# 📝 CHANGE NOTE: Rank Ladder (Level Ladder) — dark comic + school-free ranks

**तारीख़:** 2026-12-10
**लिखा:** Claude Code
**Branch / Commit:** ui/arcade-redesign (commit नहीं हुआ)
**किस डिज़ाइन/डेटा से:** Gully Manga Gauntlet tokens (Stitch में अलग ladder screen नहीं है)

## क्या बदला
- HQ पर rank दबाने से खुलने वाला popup अब dark comic "RANK LADDER" है।
- पुराने popup में ये था: Saraswati Vidyalaya / Class 7th-B, "Annual Merit List", notebook lines, teachers के quotes (Sharma Sir, PT Tiwari Sir, Principal …) और school rank नाम। यह सब हटा दिया गया।
- नए popup में:
  - ऊपर "YOUR RANK" card: level नंबर, rank का नाम, XP bar, और "180 XP TO LVL 5"।
  - 11 ranks की list: icon, LVL और ज़रूरी XP, नाम, और एक छोटी gully tagline।
  - हर rank की हालत दिखती है: CLEARED (teal), YOU ARE HERE (mustard border, लाल sticker) या LOCKED।
  - खुलते ही list अपने-आप मौजूदा rank तक scroll हो जाती है।
  - Footer में TOTAL XP और BACK TO HQ बटन है।
  - बंद करने के तरीके: पीछे के background पर दबाना, X बटन, या BACK TO HQ।
- **झूठे perks हटाए:** पुरानी list कहती थी कि हर level पर "+5% Flick Force" या कोई pen मिलता है, पर game में ऐसा कुछ नहीं होता। Pens stage जीतने से खुलते हैं। इसलिए अब सिर्फ़ सच्ची जानकारी दिखती है।
- Rank के नाम हर जगह एक जैसे हैं (match result वाले `pfRankTitle`):
  - HQ card (`getMenuLevel`), जैसे "LVL 4: GULLY CONTENDER"।
  - Sign-in screen।
  - Match के बाद 3D blackboard का message (`main.js`)।
  - `window.pfRankName(level)` नया helper है, जो fallback के साथ चलता है।
- भाषा बदलने पर HQ और खुला ladder दोनों refresh होते हैं (`refreshSignup` → `syncMenuProfile` / `syncLevelLadder`)।
- नए i18n keys: `ld.*`, जिसमें 11 taglines तीनों भाषाओं में हैं।
- XP की सीमाएँ `progression.js` (locked) जैसी ही हैं। वह file नहीं बदली।

## कौन-सी फ़ाइलें बदलीं
- `index.html`: ladder का markup, `LADDER_DATA`, `syncLevelLadder`, `getMenuLevel`, `pfRankName`, और cache versions `gmg_ld1`।
- `css/menu.css`: `.ld-*` styles।
- `js/i18n.js`, `js/attendance_ui.js`, `js/main.js`: blackboard message में rank का नाम।
- ऊपर की सभी फ़ाइलें `android/app/src/main/assets/` में copy की गईं।

## Antigravity क्या टेस्ट करे
- [ ] HQ पर rank वाली पट्टी दबाएँ: ladder खुले, सही level दिखे और list उसी rank पर scroll हो।
- [ ] अलग-अलग XP वाले save (0, 120, 520, 4300+) से जाँचें। 4300+ पर "MAX RANK" दिखना चाहिए।
- [ ] X बटन, background पर दबाना और BACK TO HQ, तीनों से popup बंद हो।
- [ ] Hindi / Hinglish: ladder और HQ का rank नाम बदल जाए।
- [ ] Match जीतने के बाद 3D blackboard पर नया rank नाम आए।
- [ ] 360×800 पर पूरी list scroll हो और कुछ न कटे। Android WebView पर भी जाँचें।

## पता है पर अभी बाकी
- Player Dossier ("Current Rank: …") और Rival Dossier अगले काम (#4) में हैं।
- `progression.js` (locked) में `LEVELS` के title अभी भी school वाले हैं, पर अब वे कहीं screen पर नहीं दिखते।
