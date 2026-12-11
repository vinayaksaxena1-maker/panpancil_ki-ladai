# 📝 CHANGE NOTE: Boss desk रुकावट, Pen skins, Arcade rival photo slot

**तारीख़:** 2026-12-12
**लिखा:** Claude Code
**Branch / Commit:** `feat/story-arcade-modes` (uncommitted)
**Permission:** यूज़र ने इस काम के लिए `js/desk.js` और `js/pens.js` बदलने की अनुमति दी (2026-12-12)। बाकी locked फ़ाइलें (`bot/rules/progression/storage.js`) नहीं छुईं।

## क्या बदला
- **Boss desk रुकावट (C4):** Arcade boss levels पर desk पर रुकावट रखी गई है:
  - L5: 1 eraser
  - L10: 2 eraser
  - L15: 2 eraser + 1 sharpener
  - L20: 2 eraser + 2 sharpener

  ये fixed physics boxes हैं: eraser पर friction 0.6 और bounce 0.25, sharpener पर friction 0.25 और bounce 0.45। ये बीच की सीधी line से हटकर रखी हैं (|x| ≥ 0.13), इसलिए सीधा निशाना अब भी लगता है, पर टकराकर उछलना और फिसलना बदल जाता है।

  Level छोड़ने या Story/Daily में जाने पर रुकावट हट जाती है। Bot (`bot.js`, locked) को रुकावट की जानकारी नहीं है, इसलिए वह कभी-कभी eraser में मार सकता है।
- **Pen skins (C5):** ये सिर्फ़ रंग हैं, physics नहीं बदलती। Skin तभी लगती है जब खिलाड़ी Arcade → 🎁 → PEN SKIN से चुनता है, अपने-आप नहीं लगती।
  - FIRE ★20, OCEAN ★50, GOLD ★100, NEON ★160
  - Skin खिलाड़ी के पेन पर हर mode में लगती है: Story, Arcade, Daily, और Pass & Play में P1 का पेन। Bot के पेन पर नहीं।
  - `pens.js`: पेन के हिस्सों पर tag (`barrel/cap/clip`), और `PEN_SKINS` व `applyPenSkin()` जोड़े। Skin न चुनी हो तो सब कुछ पहले जैसा रहता है।
- **Arcade rival photo slot (C1):** `assets/arcade_rivals/rival_01.jpg … rival_20.jpg` हों तो वही फ़ोटो दिखती है, न हों तो Story वाली फ़ोटो।
  - Antigravity के लिए request: `handoff/plans/2026-12-12_arcade-rival-photos-request.md`।
  - फ़ोटो आने पर Claude उन्हें सिर्फ़ कॉपी करेगा, code बदलने की ज़रूरत नहीं।
- **पुराना बग ठीक:** Arcade/Daily खेलने से Story profile में चुना पेन बदल जाता था, क्योंकि `changePen()` उसे save कर देता है। अब Story के पेन वैसे ही रहते हैं।

## कौन-सी फ़ाइलें बदलीं
- `js/desk.js`: `DESK_OBSTACLE_SIZES`, `createDeskObstacleMesh()` (सिर्फ़ जोड़ा, पुराना कोड वही)
- `js/pens.js`: part tags, `PEN_SKINS`, `applyPenSkin()`
- `js/main.js`: imports `?v=boss1` / `?v=skin1`; `setDeskObstacles()`, `applyPlayerSkin()`
- `js/arcade.js`: `BOSS_DESKS`, photo probe/fallback, Story pen save की सुरक्षा, quit पर रुकावट हटाना
- `js/extras.js`: `SKINS`, `pfPenSkin()`, Rewards sheet में PEN SKIN
- `js/i18n.js`: `extras.skins`, `extras.skin_*`
- `index.html`: script versions `?v=ex2`
- नया: `assets/arcade_rivals/README.md`
- सब Android assets में कॉपी किया और मिलान किया।

## Antigravity क्या टेस्ट करे (फ़ोन)
- [ ] Arcade L5/L10/L15/L20 पर eraser/sharpener दिखते हैं, पेन उनसे टकराकर रुकता या उछलता है, और कोई पेन उनके अंदर नहीं घुसता।
- [ ] Eraser के ऊपर चढ़ा पेन ग़लती से "गिरा" (KO) नहीं गिना जाता।
- [ ] Boss level छोड़कर Story मैच खेलें: desk पर कोई रुकावट नहीं होनी चाहिए।
- [ ] Bot boss levels पर कितना अटकता है, यह नोट करें (tuning के लिए)।
- [ ] 🎁 → PEN SKIN: locked skin नहीं दबती; FIRE/OCEAN चुनने पर पेन का रंग तुरंत बदलता है; ORIGINAL चुनने पर पेन पहले जैसा हो जाता है।
- [ ] Skin लगाने पर पेन की रफ़्तार या उछाल में कोई फ़र्क़ नहीं आता।
- [ ] Story में पेन चुनें → Arcade/Daily खेलें → Story पर लौटें: Story में वही पेन चुना हुआ मिलना चाहिए।

## Claude ने ब्राउज़र (360×800) में जाँचा
- L10 पर 2 eraser (-0.20, 0.06) और (0.20, -0.06), HUD में "BOSS • LEVEL 10"। पेन को eraser की ओर चलाया, वह z = 0.082 पर रुक गया (eraser का किनारा 0.07 पर है)। Quit करने पर रुकावट हट गई (0 बची)।
- OCEAN skin: barrel `8fe3f0`, cap `0a6e8a`; bot के पेन का रंग वही रहा। GOLD (★100) 87 stars पर locked रहा।
- Story पेन `trimax` रखकर Daily (`pilotV5`) खेला; save में `trimax` ही रहा।
- Test photo `rival_01.jpg` रखी तो HUD में दिखी, `rival_03` पर Story वाली फ़ोटो दिखी। Test photos बाद में हटा दीं।
- सारा test data साफ़ किया और Story save पहले जैसा कर दिया।

## पता है पर अभी बाकी
- 20 rival फ़ोटो: Antigravity / Stitch से आनी हैं।
- अगर फ़ोन पर bot boss levels पर बहुत ज़्यादा अटके, तो रुकावट की जगह बदलनी होगी या bot को रुकावट की जानकारी देनी होगी (`bot.js` की permission चाहिए)।
