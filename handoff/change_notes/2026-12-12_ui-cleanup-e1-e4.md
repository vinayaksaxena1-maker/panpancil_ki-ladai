# 📝 CHANGE NOTE: UI सफ़ाई E1–E4 (audit `2026-12-11_ui-engine-sound-audit.md` का UI हिस्सा)

**तारीख़:** 2026-12-12
**लिखा:** Claude Code
**Branch / Commit:** `feat/story-arcade-modes` (uncommitted)
**Locked फ़ाइलें:** नहीं छुईं (`rules/progression/storage.js`)।

## क्या बदला
- **E1 Avatar picker:** `#avatar-picker-modal` अब sign-up (splash) screen के **बाहर**, page के top level पर है।
  - पहले HQ → Fighter Card → AVATAR दबाने पर कुछ नहीं दिखता था, क्योंकि splash `display:none` रहता है। अब picker HQ के ऊपर खुलता है।
  - बंद picker अब `visibility: hidden` रहता है, इसलिए screen reader उसे नहीं पढ़ता।
- **E2 School के बचे शब्द:**
  - Avatar के नीचे का label: पहले "KHILADI ★/♀/♂" (9 जगह hardcoded) था, अब भाषा के हिसाब से FIGHTER / KHILADI / खिलाड़ी (`window.pfAvatarLabel()`, `admission.avatar_khiladi`; English में अब "FIGHTER")।
  - "📖 ENG MED." / "🇮🇳 HINDI MED." की जगह अब "ENGLISH" / "हिन्दी"।
  - Pen Pouch की 3 lore lines से "middle school exam halls", "Saraswati Vidyalaya", "Top of the class" हटाए।
  - Sign-up screen के पुराने fallback text (DISCIPLINE COMM., ACADEMIC YR 1998-99, BELL HAS RUNG, MUSTER ROLL, BENCH NAME, CHOOSE HOUSE, SCHOOL MEDIUM) को English pack जैसा कर दिया।
  - `CAMPAIGN_RIVAL_DOSSIERS` के "Bench #", "Class 7-A" और `progression.js` के tier नाम screen पर कहीं नहीं दिखते (सिर्फ़ rival का नाम पढ़ा जाता है), इसलिए उन्हें नहीं छुआ।
- **Audit #2 "Enter Name":**
  - नाम का box अब ख़ाली रहता है और "Enter Name" सिर्फ़ placeholder में दिखता है।
  - ख़ाली नाम पर sign-up submit नहीं होता: box लाल होकर हिलता है और cursor उसमें चला जाता है।
  - पुराना save जिसमें नाम "Enter Name" है, अब ख़ाली box दिखाता है; HQ पर नाम की जगह "GULLY FIGHTER" आता है।
- **E3 सफ़ाई:**
  - Gauntlet का **WARMUP** अब असली practice match है: कोई XP, star या stage progress नहीं मिलता। HUD में "WARMUP • STAGE 01" दिखता है, और मैच ख़त्म होने पर ("WARMUP DONE!") Gauntlet map पर वापस आते हैं।
  - `enterBtn.querySelector('span.relative')` वाले 2 dead code हिस्से (जिनमें "ENTER CLASSROOM" / "RETURN TO HUB" लिखा था) हटाए।
- **E4 Fonts:**
  - `css/base.css` के font stacks में सिर्फ़ bundled fonts रखे (Fredoka, Caveat Brush, Comic Neue, Chalkboard SE हटाए; Kalam, Anybody, Patrick Hand जोड़े)। जो font पहले असल में दिखता था वही अब भी दिखता है, इसलिए रूप नहीं बदला।
  - `fonts.css` अब एक ही बार import होता है (`tokens.css`)। `splash.css` वाला import हटाया।

## कौन-सी फ़ाइलें बदलीं
`index.html`, `js/i18n.js` (`pfAvatarLabel`, `gt.warmup_label/warmup_done`, English avatar label), `js/main.js` (warmup का अंत), `js/arcade.js` (exit पर warmup flag साफ़), `css/attendance.css` (picker visibility), `css/base.css`, `css/splash.css`, `css/arcade.css` (`.pf-input.is-error`)। सब Android assets में कॉपी किया; हर js/css/index का मिलान किया।

## Claude ने ब्राउज़र (360×800) में जाँचा
- HQ → dossier → AVATAR: picker HQ के ऊपर दिखा (screenshot)। Back दबाने पर बंद हुआ।
- HQ label "FIGHTER", dossier tag "ENGLISH"।
- ख़ाली नाम: sign-up खुला रहा, box लाल हुआ और focus में आया, save नहीं बदला। "Enter Name" वाला save → box ख़ाली, Home chip "SIGN UP"।
- Warmup stage 1 (3-0 जीत): XP 15 → 15, stars `{}` → `{}`, Gauntlet map खुला, flag साफ़। Ranked stage 1 का label पहले जैसा "STAGE 01 • VS BOT"।
- Fonts: 20 font faces लोड, Caveat और Permanent Marker चलते हैं। Console में कोई error नहीं।
- Test के बाद Story save पहले जैसा कर दिया।

## Antigravity क्या टेस्ट करे (फ़ोन)
- [ ] HQ → प्रोफ़ाइल कार्ड → AVATAR: picker खुलता है, फ़ोटो/fighter चुनने पर HQ avatar बदलता है, Android back से picker बंद होता है।
- [ ] Sign-up में ख़ाली नाम पर लाल चेतावनी आती है और कीबोर्ड खुलता है।
- [ ] Gauntlet → किसी stage का WARMUP: मैच के बाद XP/stars नहीं बढ़ते और Gauntlet map पर लौटते हैं। FIGHT! वाला मैच पहले की तरह XP देता है।
- [ ] English, Hinglish और हिंदी में avatar label (FIGHTER / KHILADI / खिलाड़ी) ठीक दिखता है।
- [ ] Splash, HQ, HUD के fonts पहले जैसे दिखते हैं।

## पता है पर अभी बाकी
- `.woff2` नाम वाली font files असल में TTF हैं (audit)। `format('truetype')` सही लिखा है और WebView में चलती हैं; नाम बदलना सिर्फ़ cosmetic है, इसलिए नहीं किया।
- `hud.js` में कुछ पुराने DOM ids की null-guarded खोज अभी भी है। ये नुक़सान नहीं करतीं, इसलिए नहीं छुईं।
- Audit का Sound भाग (E5) और Engine भाग (E6) अलग से देखने हैं।
