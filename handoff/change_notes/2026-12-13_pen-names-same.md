# 📝 CHANGE NOTE: हर screen पर pen का एक ही नाम

**तारीख़:** 2026-12-13
**लिखा:** Claude Code
**Branch / Commit:** balance/story-early-easy (uncommitted)
**किस डिज़ाइन/डेटा से:** user ने कहा "isko bhi thek karo" (पूरे browser test में मिली बात)

## पहले क्या दिक्कत थी
एक ही pen के दो नाम अलग-अलग screen पर दिखते थे:

| Pen | Pen Pouch, Story, setup card, HUD पर | Pass & Play match, Arcade, Daily, Story launch पर |
|---|---|---|
| trimax | "TRIMAX GOLD" | "REYNOLDS TRIMAX" |
| butterflow | "BUTTERFLOW" | "CELLO BUTTERFLOW" |

## क्या बदला
- सब जगह Pen Pouch वाले नाम (`PEN_DISPLAY_NAMES`) अपनाए: TRIMAX GOLD, BUTTERFLOW।
- **`index.html`:**
  - `PASSPLAY_PENS` के नाम बदले।
  - Story launch का `penNameMap` बदला।
  - `launchSingleDuelMatch` और `launchPassPlayMatch` अब HUD का pen नाम `setupPenData(key).name` से लेते हैं।
- **`js/arcade.js`, `js/daily.js`:** `PEN_NAMES` बदले।
- **versions:** `arcade.js?v=pn1`, `daily.js?v=pn1`। Android में copy किया (cmp)।
- **नहीं बदला:** pen के 3D body पर छपा "REYNOLDS TRIMAX" (locked `pens.js`) और Pen Pouch का पूरा नाम ("Reynolds Trimax Gold Heavy Tank")। ये brand की छपाई हैं।

## Claude ने browser में जाँचा
- [x] Pass & Play: 6 pen बारी-बारी से P2 के लिए चुने। हर बार setup card और match HUD पर एक ही नाम दिखा (TRIMAX GOLD, BUTTERFLOW, NATARAJ 621, PILOT V5, APSARA PLATINUM, REYNOLDS 045)।
- [x] पूरे page में अब "CELLO BUTTERFLOW" / "REYNOLDS TRIMAX" text कहीं नहीं दिखता।

## Antigravity क्या टेस्ट करे
- [ ] Phone पर Arcade और Daily के cards में trimax / butterflow वाले level देखो: "TRIMAX GOLD" / "BUTTERFLOW" दिखे।
