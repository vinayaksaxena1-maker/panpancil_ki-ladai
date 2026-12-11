# 📝 CHANGE NOTE: Vibration, Aim guide, Daily Challenge, इनाम, Achievements, KO slow-mo, Boss levels (Roadmap B1–B5)

**तारीख़:** 2026-12-12
**लिखा:** Claude Code
**Branch / Commit:** `feat/story-arcade-modes` (uncommitted, बेस 02a0a4e)
**किस डिज़ाइन/डेटा से:** कोई नया Stitch डिज़ाइन नहीं; मौजूदा HQ स्टाइल (`hq-*`, `hb-*`) दोबारा इस्तेमाल किया

## क्या बदला
- **B1 Vibration:** KO पर `[45,35,70]`, पेन टकराने पर छोटा (10–32ms, ज़ोर के हिसाब से), जीत पर पैटर्न, हार पर 140ms, achievement पर 12ms।
  - Settings → GAMEPLAY → VIBRATION ON/OFF।
  - Android manifest में `VIBRATE` permission जोड़ी। यह normal permission है, इसलिए यूज़र से पूछा नहीं जाता।
- **B2 Aim guide:** पेन खींचते समय flick की दिशा में dotted line, और उसके अंत में ring। line की लंबाई power के हिसाब से अंदाज़न दूरी बताती है, ज़्यादा से ज़्यादा 1.2।
  - Settings में AUTO / ON / OFF।
  - AUTO में line इन जगहों पर दिखती है: Arcade EASY track, हर track के लेवल 1–3, Story stage 1 (easy/normal)।
  - Daily Challenge और Pass & Play में AUTO के साथ line नहीं दिखती।
- **B3 Daily Challenge:** Home पर तीसरा कार्ड "DAILY CHALLENGE 🔥n"।
  - तारीख़ से seed होता है, इसलिए हर फ़ोन पर उस दिन एक ही challenge आता है। Challenge में तय होते हैं: आपका पेन, rival का पेन, bot level और bot के निशाने की तेज़ी (scale 3–11)।
  - दिन की पहली जीत पर: अगर कल भी जीते थे तो streak +1, वरना streak 1 से दोबारा शुरू।
  - जीत जाने के बाद कार्ड पर "Done for today" दिखता है, पर दोबारा खेल सकते हैं।
  - Result कार्ड पर RETRY और HOME बटन हैं।
  - Pause → QUIT और Android back दबाने पर Home खुलता है।
  - Save key `penfight_daily_v1` है। Story XP और Arcade save पर कोई असर नहीं पड़ता।
- **B4 इनाम (cosmetic):** कुल स्टार = तीनों Arcade tracks के स्टार + हर Daily जीत के 3 स्टार।
  - Title: ★15 DESK ROOKIE, ★30 FLICK MASTER, ★60 DESK KING, ★120 ARCADE LEGEND, ★180 TOOFAN।
  - Avatar frame: ★10 bronze, ★40 silver, ★90 gold, ★150 neon।
  - इनाम Arcade स्क्रीन के ऊपर दाएँ 🎁 बटन से चुनते हैं।
  - Frame Home के प्रोफ़ाइल बटन और मैच HUD के आपके avatar पर दिखता है। Title Home के प्रोफ़ाइल बटन में नाम के नीचे दिखता है।
- **B5a Achievements:** कुल 10:
  - FIRST STEP, CLEAN SWEEP (3-0), BOSS BREAKER
  - EASY STREET, DESK FIGHTER, TOOFAN TAMER (किसी track के सभी 20 लेवल)
  - STAR COLLECTOR (किसी एक track के 60 स्टार)
  - DAILY DUTY, ON FIRE (streak 3), WEEK WARRIOR (streak 7)
  - नया achievement या इनाम खुलने पर ऊपर toast आता है। Save key `penfight_extras_v1` है।
- **B5b KO slow-mo:** पेन गिरते ही 1.1 सेकंड के लिए physics 0.3x रफ़्तार से चलती है। Fixed step 120Hz वही रहता है, सिर्फ़ ज़्यादा frames में बँटता है, इसलिए नतीजा नहीं बदलता।
  - Settings में KO SLOW-MO ON/OFF।
- **B5c Boss levels:** हर track के लेवल 5/10/15/20 boss हैं।
  - निशाना उस हिस्से का सबसे तेज़ (scale 11), भारी पेन (TRIMAX / APSARA PLATINUM)।
  - Tile पर लाल "BOSS" badge, HUD में "BOSS • LEVEL 05", जीत पर "BOSS DEFEATED!"।
  - Desk पर रुकावट **नहीं** जोड़ी, क्योंकि `desk.js`/`rules.js` locked हैं।
- Settings में "GAMEPLAY" हिस्सा जोड़ा (Honors → Settings, FIGHT RULES से पहले)।
- Back बटन: Rewards sheet बंद होती है। Daily के result पर back दबाने से Home खुलता है, Arcade के result पर Levels।
- सारे नए text तीनों भाषाओं (English / Hinglish / हिंदी) में हैं।

## कौन-सी फ़ाइलें बदलीं
- नई: `js/extras.js`, `js/daily.js`
- बदलीं: `js/main.js` (aim guide, haptic hooks, slow-mo), `js/arcade.js` (boss, साझा `startMatch`/`showResult`, `onQuit`, 🎁 बटन), `js/back_nav.js`, `js/i18n.js` (`arcade.hud_boss/boss_win`, `daily.*`, `extras.*`), `css/arcade.css`, `index.html` (scripts `?v=ex1`, Home title span), `android/app/src/main/AndroidManifest.xml` (`VIBRATE`)
- सब `android/app/src/main/assets/` में कॉपी किए; हैश मिलाए, सब एक जैसे।
- Locked फ़ाइलें (`pens/desk/rules/bot/progression/storage.js`) **नहीं** छुईं।

## Antigravity क्या टेस्ट करे (असली फ़ोन पर)
- [ ] KO, पेन टकराने, जीत और हार पर vibrate होता है। Settings में VIBRATION OFF करने पर कुछ भी vibrate नहीं होता।
- [ ] Arcade EASY लेवल 1 पर पेन खींचते समय dotted line और ring दिखते हैं, और छोड़ते ही गायब हो जाते हैं। Normal लेवल 4+ पर AUTO में line नहीं दिखती। Settings में ON चुनने पर हर जगह दिखती है, OFF पर कहीं नहीं।
- [ ] Aim line की दिशा असली flick की दिशा से मिलती है, और लंबाई असली दूरी के क़रीब है (बताएँ कितना फ़र्क़ है)।
- [ ] KO पर लगभग 1 सेकंड slow-motion होता है और मैच का नतीजा सही रहता है। KO SLOW-MO OFF करने पर slow-mo नहीं होता।
- [ ] Home → DAILY CHALLENGE में कार्ड पर लिखे पेन ही मैच में आते हैं। जीतने पर 🔥 बढ़ता है और कार्ड पर "Done for today" आता है। फ़ोन की तारीख़ अगले दिन करने पर नया challenge आता है, और कल जीता हो तो streak बना रहता है।
- [ ] Daily में Pause → QUIT, result पर HOME, और Android back तीनों से Home खुलता है।
- [ ] Arcade लेवल 5 पर BOSS badge, HUD में "BOSS • LEVEL 05", rival का पेन TRIMAX, और जीत पर "BOSS DEFEATED!" दिखता है।
- [ ] Achievement toast ठीक से पढ़ने में आता है और notch के नीचे नहीं छिपता।
- [ ] 🎁 Rewards sheet में locked chip नहीं दबते। Unlocked title/frame चुनने पर Home के प्रोफ़ाइल बटन और HUD avatar पर फ़्रेम/title दिखता है।
- [ ] Hindi और Hinglish में नए texts कहीं से कटते नहीं।
- [ ] Story की XP, rank और settings पहले जैसी रहती हैं।

## Claude ने ब्राउज़र (360×800) में जाँचा
- Daily: launch (pilotV5 vs apsaraPlatinum, bot hard, "DAILY • 2026-12-12"), कल जीत वाली save से streak 2→3, result "STREAK 🔥3", HOME बटन, back → Home, कार्ड "Done for today"।
- Boss: normal L5 पर badge, scale 11 (0.88), trimax, "BOSS DEFEATED!"।
- Achievements unlock हुए: arc_first, arc_3star, arc_boss, daily_1, daily_3। 21 स्टार पर bronze frame और DESK ROOKIE title, HUD avatar पर bronze frame।
- Settings toggles की save जाँची। Aim line drag के दौरान दिखी और छोड़ने पर छिप गई। Slow-mo में 1 सेकंड में 120 की जगह 36 physics steps हुए (0.3x)।
- Vibrate: अपेक्षित पैटर्न बुलाए गए। Chrome बिना असली tap के vibrate block करता है, इसलिए असली अनुभव सिर्फ़ फ़ोन पर दिखेगा।
- Test के बाद arcade, daily और extras की test save हटा दी।

## पता है पर अभी बाकी
- Boss level पर desk रुकावट (`desk.js` permission चाहिए)।
- इनाम में पेन skin (`pens.js` permission चाहिए)।
- Arcade/Daily rivals की अपनी फ़ोटो (assets चाहिए)।

## ठीक किए बग
- कोई bug report नहीं था।
