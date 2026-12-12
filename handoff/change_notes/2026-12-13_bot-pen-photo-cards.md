# 📝 CHANGE NOTE: HQ और Gauntlet cards पर rival (bot) पेन की फोटो

**तारीख़:** 2026-12-13
**लिखा:** Claude Code
**Branch / Commit:** `ui/bot-pen-photo-cards` (अभी commit नहीं हुआ)
**किस डिज़ाइन/डेटा से:** यूज़र के फ़ोन टेस्ट की शिकायत: "Story में घुसते समय bot pen की image नहीं दिखती"। HQ पर "RIVAL PEN NATARAJ 621" के साथ सिर्फ़ icon था।

## क्या बदला
- **HQ (Story home):**
  - "RIVAL PEN" ribbon में तलवार वाले icon की जगह अब अगले rival के पेन की फोटो (44px) है।
  - फोटो हर बार HQ खुलने पर अपडेट होती है, जैसे पेन का नाम होता है।
- **Gauntlet:**
  - Active stage card: "RIVAL PEN" वाली पट्टी में पेन icon की जगह फोटो (48px)।
  - "UP NEXT" card और FINAL STAGE card: पेन के नाम के आगे छोटी फोटो (32px)।
- फोटो वही है जो rival dossier और match setup में दिखती है, यानी `pfPenData(...).img`।
- अगर फोटो लोड न हो, तो HQ पर फोटो छिप जाती है और Gauntlet पर पुराना पेन icon दिखता है।

## कौन-सी फ़ाइलें बदलीं
- `index.html`:
  - HQ ribbon में `<img id="menu-opp-pen-img">`।
  - HQ sync code फोटो भरता है।
  - Gauntlet में नया helper `penThumb()`।
  - CSS version `menu.css?v=pen1` और `campaign.css?v=pen1`।
- `css/menu.css`: `.hq-ribbon__pen`।
- `css/campaign.css`: `.gt-weapon__img`, `.gt-pen-thumb`, `.gt-muted--pen`, `.gt-final__pen`।
- Android copy भी अपडेट की गई।
- Locked फ़ाइलों (`pens.js`, `rules.js`, `bot.js`, `progression.js`, `desk.js`, `storage.js`) में कोई बदलाव **नहीं** किया।

## ब्राउज़र में जाँचा (375×812)
- HQ, stage 2 (ROHAN): ribbon में REYNOLDS 045 की फोटो लोड हुई।
- Gauntlet: तीनों फोटो लोड हुईं:

  | card | पेन |
  |---|---|
  | active | Reynolds |
  | up next | Butterflow (gripper) |
  | final | Trimax |

- कोई नई console error नहीं आई।

## Antigravity क्या टेस्ट करे (फ़ोन पर)
- [ ] Story खोलें। HQ पर "RIVAL PEN" के साथ पेन की फोटो दिखे, और नाम से मेल खाए।
- [ ] एक stage जीतकर HQ पर लौटें। फोटो अगले rival के पेन में बदल जाए।
- [ ] Gauntlet tab: active, UP NEXT और FINAL STAGE cards पर पेन की फोटो साफ़ दिखे। Text कटे नहीं और layout न टूटे।
- [ ] भाषा बदलें (English / Hinglish / Hindi): फोटो बनी रहे।
- [ ] Redmi 6 Pro और A30 दोनों पर छोटी screen में देखें कि कुछ overflow न हो।

## पता है पर अभी बाकी
- Arena music: Antigravity की फ़ाइलों का इंतज़ार है।

## ठीक किए बग
- यूज़र की शिकायत: "Story में bot pen की image नहीं दिखती" → FIXED (फ़ोन पर पक्का होना बाकी है)।
