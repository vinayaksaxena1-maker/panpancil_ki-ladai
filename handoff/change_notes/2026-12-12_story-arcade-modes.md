# 📝 CHANGE NOTE: Home पेज (Story / Arcade) + Arcade में Easy/Normal/Hard और 20 बढ़ते लेवल

**तारीख़:** 2026-12-12
**लिखा:** Claude Code
**Branch / Commit:** `feat/story-arcade-modes` (बेस: `feat/physics-p6-timers` @ 02a0a4e) — अभी commit नहीं
**किस डिज़ाइन/डेटा से:** यूज़र की रिक्वेस्ट (कोई Stitch डिज़ाइन नहीं); HQ के comic स्टाइल tokens (`css/menu.css`) इस्तेमाल किए

यह नोट इसी दिन के पहले वर्ज़न की जगह है। पहले वर्ज़न में मोड बटन रजिस्ट्रेशन फ़ॉर्म के नीचे थे; यूज़र के कहने पर अब अलग Home पेज बना है।

## क्या बदला
- **Home पेज (ऐप खुलते ही पहली स्क्रीन):**
  - बीच में दो बड़े बटन हैं: **STORY** (लाल) और **ARCADE** (पीला)।
  - ऊपर दाईं तरफ़ **SIGN UP** बटन है। प्रोफ़ाइल होने पर यहाँ अवतार और नाम दिखते हैं (✏️ के साथ)।
  - पीछे desk वाली फ़ोटो और "PEN FIGHT / DESK WARS" लोगो है।
- **Sign-up फ़ॉर्म अब अलग पेज है:**
  - Home के SIGN UP बटन से खुलता है। बटन "SAVE PROFILE" है, सेव करने पर Home पर लौटते हैं, और ✕ से बिना सेव किए वापस जा सकते हैं।
  - नया यूज़र (बिना नाम) STORY दबाए तो पहले Sign-up खुलता है ("JOIN THE FIGHT") और सेव करने पर HQ खुलता है।
  - HQ से प्रोफ़ाइल एडिट पहले जैसा है: "SAVE & BACK TO HQ"।
- **STORY** = अभी का पूरा गेम, कोई बदलाव नहीं। HQ के ऊपर की पट्टी "📖 STORY MODE ⇄ CHANGE" अब Home पर ले जाती है।
- **ARCADE:**
  - ऊपर **EASY / NORMAL / HARD** चुनने के बटन हैं। हर difficulty का अपना 20 लेवल का track और अलग unlock है, और हर बटन पर progress (x/20) दिखता है।
  - **जैसे-जैसे लेवल बढ़ता है, bot मुश्किल होता जाता है:**
    - EASY track: 1–20 तक easy bot रहता है। उसका निशाना और गलतियाँ धीरे-धीरे सुधरती हैं (`setStageScale` 1→11, यानी 1.12→0.88)।
    - NORMAL track: लेवल 1–5 easy bot (warm-up) के साथ, 6–20 normal bot के साथ। दोनों हिस्सों में निशाना धीरे-धीरे तेज़ होता है।
    - HARD track: लेवल 1–5 normal bot (warm-up) के साथ, 6–20 hard bot के साथ। ऐसे ही धीरे-धीरे तेज़।
    - Rival का पेन भी भारी होता जाता है: शुरू में Nataraj/Reynolds, बीच में Butterflow/Pilot, आख़िर में Trimax/Apsara।
  - **Arcade bots के अपने नाम** (Story के rivals से अलग): CHINTU, GOLU, MONU, TINKU, BABLOO, LUCKY, PAPPU, JUGNU, RINKU, CHIKU, SONU, TITU, GUDDU, BITTU, PINTU, DABBU, MUNNA, SHERU, RAJU, TOOFAN (लेवल 20 का boss)।
    - नाम level tile पर, HUD में और result card पर दिखता है ("HARD • VS CHINTU")।
    - फ़ोटो अभी Story rivals की 11 फ़ोटो में बारी-बारी से आती हैं।
  - Result card में NEXT LEVEL / RETRY / LEVELS बटन हैं। लेवल 20 जीतने पर "ARCADE CHAMPION!" आता है।
  - Pause → Quit दबाने पर Levels स्क्रीन आती है, और Levels का ← Home पर ले जाता है।
  - **Story पर कोई असर नहीं:**
    - XP, badges, pen unlock और Tournament stage नहीं बदलते।
    - सेव अलग key में होता है: `penfight_arcade_v1` = `{diff, tracks:{easy,normal,hard}}`।
    - Bot की difficulty Story settings में सेव नहीं होती, और Arcade छोड़ते ही Story वाली difficulty और scale वापस आ जाते हैं।
- Locked फ़ाइलें (`bot.js`, `progression.js`, `storage.js`, `pens.js`, `desk.js`, `rules.js`) **नहीं बदलीं**।

## कौन-सी फ़ाइलें बदलीं
- `js/arcade.js` (नई): 3 tracks × 20 लेवल (`levelInfo(track, n)`), बोट के नाम, unlock/save, difficulty picker, मैच launch, result card, Story launchers पर wrapper।
- `css/arcade.css` (नई): Home पेज, Arcade स्क्रीन, difficulty picker, result card, HQ की मोड पट्टी, और Home से खुले Sign-up का ✕ बटन।
- `index.html`:
  - Home पेज का markup। Sign-up शुरू में छिपा रहता है और उसका बटन अब एक ही है।
  - नए functions: `showHome`, `openSignup('home'|'story')`, `pfHomeStory`, `pfHomeArcade`, `pfCloseSignupToHome`।
  - `showModeSelect` अब `showHome` की तरफ़ जाता है।
  - Version tags `arc4`।
- `js/main.js`: `_arcadeMatchEnd()` (knockout और time-foul दोनों रास्ते) अब `track` भी भेजता है। Arcade में Quit करने पर Levels स्क्रीन खुलती है।
- `js/hud.js`: `setStageLabel(fn)`, जिससे HUD पर "LEVEL 05 • ARCADE" दिखता है।
- `js/i18n.js`: `arcade.*` के text (English / Hinglish / हिंदी), जिनमें Home के text भी हैं।
- `js/attendance_ui.js`:
  - `pfSetSignupEditing` और `pfSetSignupLabel` जोड़े।
  - ✕ बटन: Home से खुले पेज पर Home पर लौटता है, HQ एडिट में HQ पर।
- Android: ऊपर की सभी 7 फ़ाइलें कॉपी कीं और hash मिलते हैं:

  | फ़ाइल | hash |
  |---|---|
  | `index.html` | `3083eb27688b` |
  | `js/arcade.js` | `12c3ab4cd2ec` |
  | `css/arcade.css` | `21292a554e50` |
  | `js/main.js` | `eae792ab4e05` |
  | `js/hud.js` | `0d4c02376f60` |
  | `js/i18n.js` | `f593ff803ff4` |
  | `js/attendance_ui.js` | `35d34f288822` |

## मैंने क्या चेक किया (ब्राउज़र, 360×800)
- ऐप खुलने पर Home आता है और Sign-up छिपा रहता है। पुराने यूज़र के बटन पर नाम दिखता है, नए यूज़र के बटन पर "SIGN UP" + person_add आइकन।
- नया यूज़र (save मिटाकर): STORY → Sign-up ("JOIN THE FIGHT", ✕ दिखता है) → नाम सेव → HQ खुला।
- Home → SIGN UP → "SAVE PROFILE" → नाम बदलकर सेव → Home खुला और बटन पर नया नाम आया। ✕ दबाने पर Home।
- STORY → HQ → CHANGE → Home। HQ से एडिट → "SAVE & BACK TO HQ" → HQ।
- ARCADE → Levels (NORMAL, 0/20): लेवल 1–5 के tile warm-up रंग में, 6–20 normal रंग में दिखे, नाम सही।
- HARD चुना तो save में `diff: hard` गया। Level 1 पर bot normal, scale 1.12, Nataraj, नाम CHINTU।
- जीतने पर "LEVEL 1 CLEAR!" और "HARD • VS CHINTU" आया, और सिर्फ़ hard track में Level 2 खुला।
- NEXT → Level 2: scale 1.048 (और तेज़), Reynolds।
- Track table:

  | Track | L1 | L5 | L6 | L10 | L15 | L20 |
  |---|---|---|---|---|---|---|
  | EASY | e1 | e3 | e4 | e6 | e8 | e11 |
  | NORMAL | e1 | e11 | n1 | n4 | n7 | n11 |
  | HARD | n1 | n11 | h1 | h4 | h7 | h11 |

- Pause → Quit → Levels → ← → Home।
- हिंदी में Home के text सही दिखे।
- कोई नया console error नहीं।

## जोड़ा गया (उसी दिन, सुझाव 1): Arcade में स्टार ⭐⭐⭐
- जीत के स्कोर से स्टार मिलते हैं: **3-0 = ⭐⭐⭐, 3-1 = ⭐⭐, 3-2 = ⭐**। हारने पर कोई स्टार नहीं।
- हर लेवल का **best** स्टार सेव होता है। बाद में कम स्टार से जीतने पर best कम नहीं होता।
- Level tile पर ✓ की जगह अब स्टार दिखते हैं, और difficulty बटन पर कुल स्टार दिखते हैं ("★ 5/60")।
- Result card पर बड़े स्टार दिखते हैं, best सुधरने पर "NEW BEST!" आता है, और 3 स्टार से कम हों तो "Win 3-0 for ★★★" की हिंट दिखती है।
- Save में हर track के अंदर `stars: {level: 1-3}` जुड़ा है। पुराने save में cleared लेवल को अपने आप 1 स्टार मिल जाता है।
- चेक किया:
  - 3-2 पर 1 स्टार; RETRY करके 3-0 पर 3 स्टार और NEW BEST; फिर 3-1 पर 2 स्टार दिखे, लेकिन best 3 ही रहा।
  - Level 2 पर 3-1 → ⭐⭐, और Normal बटन पर "★ 5/60" दिखा।
  - कोई नया console error नहीं।
- स्टार के लिए Antigravity टेस्ट करे:
  - [ ] असली मैच में 3-0, 3-1 और 3-2 से जीतकर स्टार की गिनती देखें।
  - [ ] ऐप बंद करके खोलें तो best स्टार बने रहें।
  - [ ] फ़ोन पर ★ का निशान सही दिखे (font में ★ न हो तो डिब्बा तो नहीं दिखता?)।

## Antigravity क्या टेस्ट करे (फ़ोन / APK)
- [ ] नया इंस्टॉल: Home → SIGN UP बटन (ऊपर दाएँ) → नाम सेव → Home पर नाम दिखे।
- [ ] नया इंस्टॉल: सीधे STORY दबाएँ → पहले Sign-up आए → सेव → HQ।
- [ ] पुराना यूज़र (अपडेट के बाद): Home आए, ऊपर नाम/अवतार दिखे। STORY में XP/पेन पहले जैसे हों।
- [ ] Arcade: EASY / NORMAL / HARD बदलने पर हर एक का progress अलग रहे। ऐप बंद करके खोलें तो चुनी हुई difficulty और unlock बने रहें।
- [ ] Arcade को असली में खेलें: क्या Level 1 आसान और Level 10/20 साफ़ तौर पर मुश्किल लगता है? हर track के लेवल 1, 6, 15 और 20 पर नोट करें।
- [ ] Result card: NEXT / RETRY / LEVELS। Pause → Quit → Levels।
- [ ] Arcade खेलने के बाद Story के XP, badges, Tournament stage और Instant Battle की difficulty न बदले हों।
- [ ] हिंदी / Hinglish में Home, Arcade और result card पढ़ें।
- [ ] Android back बटन: Home, Levels, Sign-up और result card पर क्या होता है, नोट करें।
- [ ] छोटी (≤360px) और लंबी स्क्रीन पर Home के बटन और लोगो ठीक दिखें।

## पता है पर अभी बाकी
- ~~Pause मेन्यू में Arcade में भी "QUIT TO HQ" लिखा था~~ → FIXED, देखें `2026-12-12_android-back-button.md`।
- Arcade bots की फ़ोटो Story rivals वाली हैं। इनके लिए अलग फ़ोटो चाहिए हों तो Stitch/Antigravity से assets लाने होंगे।
- Difficulty ramp अंदाज़े से रखा है। Phone playtest के data से tune करना है (`handoff/plans/2026-12-11_phone-playtest-request.md`)।
- `bot.js` locked है, इसलिए level के हिसाब से सिर्फ़ preset, निशाना/गलती का scale और पेन बदलते हैं। bot की power/स्पीड पर अलग से कोई ramp नहीं है।
- ~~Android hardware back बटन की handling~~ → FIXED, देखें `2026-12-12_android-back-button.md`।

## ठीक किए बग
- कोई bug report नहीं था (नया फ़ीचर)।
- टेस्ट के दौरान पकड़े और ठीक किए:
  - HQ के header में 4 बटन होने से "PEN FIGHT" कट रहा था → मोड बटन को पट्टी बना दिया।
  - HQ खुले रहते हुए Arcade खुले तो मैच के ऊपर HQ दिखता था → Arcade खुलते ही HQ बंद हो जाता है।
  - i18n में comma छूटने से syntax error आ रहा था → ठीक किया।
