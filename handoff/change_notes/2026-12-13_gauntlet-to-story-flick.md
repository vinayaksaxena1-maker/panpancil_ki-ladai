# 📝 CHANGE NOTE: "Gauntlet" का नाम "Story", और section cards पर flick effect

**तारीख़:** 2026-12-13
**लिखा:** Claude Code
**Branch / Commit:** balance/story-early-easy (uncommitted)
**किस डिज़ाइन/डेटा से:** user ने पूछा "gauntlet ka matlab kya hai… easy karo… flick effect", sketch देखकर कहा "Haan, dono karo"

## 1. नाम आसान किया
"Gauntlet" आम player को समझ नहीं आता था, और HQ पर उसी चीज़ का नाम "STORY" / "TOURNAMENT" था। अब हर जगह एक ही नाम **STORY** है (Hindi में "स्टोरी")।

| जगह | पहले | अब (English / Hinglish / Hindi) |
|---|---|---|
| Bottom tab | GAUNTLET | STORY / STORY / स्टोरी |
| HQ card का title | TOURNAMENT | STORY / STORY / स्टोरी |
| HQ card का नीचे वाला button | GAUNTLET | SEE STAGES / STAGE DEKHO / स्टेज देखो |
| Story screen का title | THE GAUNTLET | STORY / STORY / स्टोरी |
| Header की छोटी line | GAUNTLET | STORY MODE / STORY MODE / स्टोरी मोड |
| Mode chip | SOLO // 11 RIVALS | 11 RIVALS • ONE BY ONE / 11 RIVAL • EK-EK KARKE / 11 प्रतिद्वंदी • एक-एक करके |
| **नई line** (title के नीचे) | — | Win a stage to unlock the next rival. / Stage jeeto, agla rival khulega. / स्टेज जीतो, अगला प्रतिद्वंदी खुलेगा। |
| Active card | ACTIVE STAGE // FIGHT NOW | YOUR NEXT FIGHT / TUMHARI AGLI FIGHT / तुम्हारी अगली लड़ाई |
| जीते हुए card | CLEARED | WON / JEETE / जीते |
| बंद stages | UNCHARTED | LOCKED / BAND / बंद |

इनमें भी "Gauntlet" की जगह "Story" लिखा गया है:
- setup का "BOT • STORY RIVAL"
- Rival dossier
- Fighter card का "STORY STAGES WON"
- Result का "STORY" button और "STORY CHAMPION"
- Reset वाला text
- Badges के text (English + Hindi)
- Pen lock alert
- एक taunt

**Files:** `js/i18n.js` (r19), `index.html`, `js/match_result.js` (fl1), `js/trophy_cabinet.js` (fl1), `css/campaign.css` (fl1, `.gt-how`)।

**नहीं बदला:**
- code के अंदर के नाम (`pfNavigate('gauntlet')`, `nav_gauntlet` key)
- code comments
- save data

## 2. Flick effect (`css/menu.css` fl2)
- **Screen खुलने पर:** cards एक-एक करके दाईं तरफ़ से flick होकर आते हैं, थोड़ा tilt और हल्का bounce।
  - हर card 0.34 सेकंड लेता है; कुल 0.55 सेकंड से कम।
  - Screens: Home, HQ, Story, Pens, Honors, Arcade levels, match setup।
- **Card दबाने पर:** हल्का सा घूमकर छोटा होता है (`rotate -1deg`, `scale 0.98`), पुराने press effect के साथ।
- **Scroll पर कोई animation नहीं।**
- **Phone की "कम animation" setting** (prefers-reduced-motion) on हो तो सब बंद।
- अलग `translate` / `rotate` properties इस्तेमाल कीं, ताकि cards का अपना tilt नहीं टूटता।
- Opacity सिर्फ़ शुरू में 0 होती है, इसलिए locked (धुंधले) cards अपनी धुंधली हालत में ही रुकते हैं।
- Physics, desk या game code को हाथ नहीं लगाया।

## Claude ने browser में जाँचा (375×812)
- [x] HQ bottom tab "STORY"। Story tab दबाने पर banner flick होकर आया (बीच का screenshot लिया)।
- [x] नई line दिखी। English और Hinglish text सही।
- [x] Pens, Honors, HQ, Story, Arcade: 1 सेकंड के अंदर कोई animation चलता नहीं रहा। सारे cards अपनी सही जगह और सही opacity पर रुके (locked 0.35 / 0.45 / 0.85 वैसे ही)।
- [x] Revenge वाली चमक (`.hq-cta`, `.gt-fight`) पर कोई असर नहीं, क्योंकि वे flick वाले containers के सीधे बच्चे नहीं हैं।
- [x] Story screen पर बाएँ-दाएँ scroll नहीं आता (`overflow-x: hidden`)।
- [x] Android में copy किया, `cmp` से मिलाया।

## Antigravity क्या टेस्ट करे
- [ ] Phone पर Hindi language में Story screen देखो: "स्टोरी", नई line और "तुम्हारी अगली लड़ाई" दिखें (browser में Hindi switch नहीं हुआ, school medium के कारण)।
- [ ] सस्ते phone पर screens बदलते वक़्त अटकना तो नहीं।
- [ ] Phone की "Remove animations" setting on करके देखो कि flick बंद हो जाए।

## 3. Honors और Arena: हर section अलग-अलग flick (user: "honour or arena ne section alag alag flick karo")
**पहले की दिक़्क़त:** Honors के सारे sections एक ही `.hb-view` box के अंदर हैं, इसलिए पूरा box एक साथ flick होता था।

**`css/menu.css` (fl3):**
- **Honors:**
  - box अब नहीं हिलता।
  - header, filter और badge list एक-एक करके flick होते हैं।
  - फिर हर badge card नीचे से एक-एक करके pop होता है (`pf-pop-in`)।
  - Settings view के sections भी अलग-अलग आते हैं।
- **Arena (match setup):**
  - sections पहले से अलग-अलग आते थे।
  - अब VS card के अंदर P1 card बाईं तरफ़ से, P2 card दाईं तरफ़ से flick होता है, और बीच में "VS" pop होता है।
- "कम animation" setting में ये सब भी बंद।

**`index.html` `showMatchSetup`:** screen 350ms के अंदर दोबारा खुले (display कभी none नहीं हुआ) तो flick फिर से चलाया जाता है।

**Claude ने जाँचा (375×812):**
- [x] Honors: `hb-view` पर कोई animation नहीं। Sections 0/60/120ms पर और badge cards 200–360ms पर आए।
- [x] Arena: P1 160ms (बाएँ से), P2 240ms (दाएँ से), VS 320ms (pop)।
- [x] 1.2 सेकंड बाद सब अपनी जगह पर, opacity 1, कोई animation चलता नहीं रहा।
- [x] जल्दी बंद करके दोबारा खोलने पर flick फिर चला।
- [x] बीच-animation के screenshots लिए।
- [x] Android copy, `cmp` से मिलाया।

## 4. Overdose जाँच (user: "flick over dose to nahi hai ya kahi bhi khuch overdose")
**Claude ने naapa (375×812):**

| Screen | flick वाले हिस्से | flick कब ख़त्म | हमेशा चलने वाली animation (दिखने वाली) |
|---|---|---|---|
| HQ | 9 | 0.46s | 3 (bounce, ping, pulse) |
| Story | 12 | 0.54s | 3 |
| Pens | 10 | 0.54s | 1 |
| Honors | 21 | 0.66s | 1 |
| Arena | 12 | 0.60s | 3 |
| Home | — | — | 1 |

**मिली दिक़्क़तें और fix:**
1. **Pens:** हर pen tap पर पूरा grid दोबारा बनता था, तो सारे 7 cards फिर flick होते थे।
   - अब `window.pfFlickOnce` (index.html) + `.pf-settled` (css/menu.css): flick सिर्फ़ screen खुलने और filter बदलने पर।
   - जाँच: pen tap पर 0 animation। Filter पर 5, दोबारा खोलने पर 10।
2. **Arcade:** Easy/Normal/Hard बदलने पर 42 tiles एक साथ बगल से उड़ती थीं।
   - अब tiles सिर्फ़ हल्का नीचे से pop (`pf-pop-in`, 0.26s) होती हैं।
   - जाँच: 42 tiles, सब 0.46s में ख़त्म।

**ठीक पाया, नहीं बदला:**
- Arena: tab/table/pen/difficulty tap पर कोई दोबारा flick नहीं।
- Honors: tab बदलने पर sections का flick (view बदलता है, इसलिए ठीक है)।

**versions:** `menu.css?v=fl5`। Android copy, `cmp` से मिलाया।

**नहीं जाँचा:**
- Match जीतने के बाद result screen पर celebrations की लाइन (KO, stars, नई table, level up, gift वगैरह) एक के बाद एक ज़्यादा तो नहीं।
- Match के अंदर के effects।

## 5. जीत के बाद के celebrations की जाँच (user: "Haan, check karo")
**Claude ने browser में जीत करवाकर नापा (375×812, 3-0 जीत):**

**A. नया player, stage 1 की पहली जीत:**
- Result card 2.2 सेकंड बाद आता है।
- Card पर 7 हिस्से हैं, लंबाई लगभग 2 screen (1542px)।
- Level-up की आवाज़ 1 बार।
- 3 medals एक-एक करके, 0.6 सेकंड के फ़ासले पर (हर एक पर आवाज़ + vibration + chalk)।
- **ठीक है।**

**B. सबसे भारी हालत, stage 9 जीत:** नया pen (Apsara) + 4th जीत का gift + नई table + level-up + 10 stars milestone + 3 medals।
- **पहले:** 3 पूरी screens लगातार: नया pen → surprise gift → result card।
  - बीच में 2 tap।
  - "level_up" आवाज़ 16 सेकंड में 3 बार।
  - win vibration 3 बार।
  - **यह overdose था।**
- **Fix (`js/match_result.js` fl2):** जिस जीत में New Pen screen आई, उस पर gift नहीं।
  - `pfRollSurprise` उस बार चलता ही नहीं, यानी गिनती नहीं बढ़ती, तो gift अगली जीत पर आता है।
- **अब:** नया pen → result card, 1 tap। Level-up आवाज़ 2 बार (pen screen + असली level-up)। `surpriseWins` 3 पर रुका रहा।

**नहीं बदला, ठीक लगा:**
- Pen screen के बाद result card पर paper confetti नहीं आता (पहले से यही नियम था)।
- Medals 0.6 सेकंड के फ़ासले पर एक-एक करके आते हैं।
- Result card पर हमेशा चलने वाली कोई animation नहीं।

**ध्यान देने लायक, नहीं बदला:**
- सबसे भारी जीत पर result card में 8 हिस्से हैं, लगभग 2 screen लंबा।
- Pen screen और gift screen भी "level_up" वाली आवाज़ बजाते हैं।

Browser का save `__bk_all2` से वापस रखा गया। Android copy, `cmp` से मिलाया।

## Antigravity क्या टेस्ट करे
- [ ] Phone पर: stage 2, 4, 7 या 9 जीतो (नया pen मिलता है)। Pen screen के बाद सीधे result card आए, gift नहीं।
- [ ] अगली Story जीत पर gift आए, अगर 4th जीत की गिनती पूरी हो।
