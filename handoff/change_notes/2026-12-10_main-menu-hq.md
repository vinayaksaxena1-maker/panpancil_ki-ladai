# 📝 CHANGE NOTE: Main Menu → Stitch "HQ" (Gully Manga Gauntlet)

**तारीख़:** 2026-12-10
**लिखा:** Claude Code
**Branch / Commit:** `ui/arcade-redesign` @ uncommitted (working copy)
**किस डिज़ाइन/डेटा से:** `stitch-pen-fight/screens/05-classroom-hq.html` + `stitch-pen-fight/DESIGN.md`

## क्या बदला
- `#main-menu-overlay` पूरी तरह नया: dark comic look (#131313, mustard #ffb703, red #ad0224), टेढ़े (tilted) cards, नीचे 5-tab nav bar।
- School/notebook theme हटाई: ruled paper, red margin lines, "Classmate notebook", Period/Recess/Roll No/Class, chalk coins, staff radar, Maths period वाले हिस्से नहीं हैं।
- Sections: Header (language + settings) → Player card (avatar, team, name, rank/XP, equipped pen, pen pouch) → Current Mission (FIGHT NOW) → Arena Modes 2x2 → Quests → Bottom nav।
- Quests असली save data से बनते हैं: 3 stage clear, 3 pen unlock, 5 badge; नीचे "next rank" के लिए बचे XP।
- नई i18n keys `hq.*` (English, Hinglish, हिंदी)।
- Styling सिर्फ़ `css/menu.css` में `.hq-*` classes से की गई है। पुराने Tailwind colours नहीं बदले, इसलिए बाकी screens पर असर नहीं।
- Stitch HTML की base64 images और CDN links नहीं लिए गए। सिर्फ़ local `./assets/` की images इस्तेमाल हुई हैं।

## कौन-सी फ़ाइलें बदलीं
- `index.html` (main menu markup + `syncMenuProfile` में stage/pouch/quest binding)
- `css/menu.css` (पूरी नई)
- `js/i18n.js` (`hq` keys)
- Android copy: ऊपर की फ़ाइलें + पहले की attendance फ़ाइलें (`css/tokens.css`, `css/attendance.css`, `js/attendance_ui.js`, `js/trophy_cabinet.js`) → `android/app/src/main/assets/`

## Antigravity क्या टेस्ट करे
Viewport: 412×915 और 360×800। English, Hinglish, हिंदी तीनों में।
- [ ] Header: language बटन (ENG ↔ HINGLISH, Hindi medium में हिंदी ↔ HINGLISH) सारे text बदलता है, quest status भी।
- [ ] Header: Settings (⚙) → Trophy Cabinet का Settings tab खुलता है।
- [ ] Avatar टैप → Career Dossier। Rank/XP पट्टी टैप → Level Ladder।
- [ ] Equipped Pen (SWAP) → Pen Pouch (Compass Box)।
- [ ] FIGHT NOW! → Match Setup (single)।
- [ ] Friend Duel → Match Setup (Pass & Play)। Tournament → Campaign Map। Honors → Trophy Cabinet। Instant Battle → Match Setup (single)।
- [ ] Bottom nav: HQ (ऊपर scroll), PENS, GAUNTLET, HONORS, ARENA, पाँचों सही screen खोलें।
- [ ] Data सही दिखे: नाम, team, level, XP bar, pen, X/6 pens + segments, STAGE 0X, rival का नाम और pen, STG 0X/11, X/16 CUPS, quests X/3।
- [ ] नया user (कोई save नहीं) पर भी screen ठीक दिखे।
- [ ] कुछ भी कटा या overlap न हो। Scroll smooth हो। हर बटन ≥ 48px।
- [ ] Internet बंद करके: icons और fonts ठीक दिखें।
- [ ] APK (WebView) में back से menu पर लौटने पर screen ठीक हो।

## पता है पर अभी बाकी
- **Fonts:** `Anybody` और `Space Grotesk` की .woff2 files `assets/fonts/` में नहीं हैं। अभी उनकी जगह Titan One और Nunito Sans दिखते हैं। Antigravity दोनों fonts (OFL license) `handoff/fetched_data/fonts/` में रख दे, तो Claude Code उन्हें local कर देगा।
- **School theme अभी भी बची है:** level के नाम ("Middle Row Rival", "School Legend"…), team/house के नाम ("Nehru Red"…), avatar image (school uniform sketch), और Attendance/Campaign/बाकी screens। Level names `js/progression.js` (locked) से भी जुड़े हो सकते हैं, इसलिए user की approval चाहिए।
- Mission card पर tournament का अगला rival दिखता है, पर FIGHT NOW (user के कहे अनुसार) Quick Duel / Match Setup खोलता है।
- FRIEND DUEL अभी Pass & Play है। Private Match modal (Stitch 14) अभी नहीं बना।

## ठीक किए बग
- कोई नहीं (bug_reports खाली)
