# 📝 CHANGE NOTE: School cleanup — Phase 2 (locked files: storage.js, desk.js)

**तारीख़:** 2026-12-10
**लिखा:** Claude Code
**मंज़ूरी:** User ने chat में "Haan, Phase 2 karo" कहकर इन दोनों locked files को बदलने की मंज़ूरी दी।
**Branch / Commit:** ui/arcade-redesign (commit नहीं हुआ)

## क्या बदला
सिर्फ़ text बदला गया है। Physics, rules और 3D geometry में कोई बदलाव नहीं हुआ।

### `js/storage.js`
- नए खिलाड़ी का default नाम "Student Fighter" से बदलकर **"GULLY FIGHTER"** किया।
- पुराने save में नाम अगर अब भी "Student Fighter" है (यानी खिलाड़ी ने कभी बदला नहीं), तो load होते समय वह अपने-आप "GULLY FIGHTER" बन जाता है।
- `index.html` की शुरुआत में भी यही एक बार वाला rename जोड़ा गया, ताकि HQ पर नया नाम तुरंत दिखे।
- `index.html` में दो fallback नाम भी बदले गए।

### `js/desk.js`
- 3D blackboard का text बदला:

  | पहले | अब |
  |---|---|
  | "DATE: 18-08-1998 • CLASS: 7TH-B" | "DESK WARS • SEASON 01" |
  | "SARASWATI VIDYALAYA" | "PEN FIGHT: DESK WARS" (बीच में) |
  | "THOUGHT: Work is Worship • PERIOD: RECESS" | "RULE: Knock the rival pen off the desk" |
  | "~ BENCH #4 CHAMPIONSHIP • DRAG PEN TO FLICK ~" | "~ DRAG YOUR PEN BACK & RELEASE TO FLICK ~" |

- Desk पर खुदे शब्द बदले: '7B' → 'K.O.', 'ROHIT' → 'BLAZE', 'PRIYA' → 'VENOM', '1998' → 'S01'।
- Cache versions: `main.js` के imports में `desk.js` / `storage.js` अब `?v=gmg_p2` हैं, और `index.html` में `main.js` अब `?v=gmg_p2` है।

## Antigravity क्या टेस्ट करे
- [ ] Save मिटाकर नया खिलाड़ी बनाएँ: नाम का default "GULLY FIGHTER" आए।
- [ ] पुराना save जिसमें नाम "Student Fighter" है: app खोलते ही HQ पर "GULLY FIGHTER" दिखे।
- [ ] कोई अपना नाम रखा हो (जैसे "Vinayak") तो वह न बदले।
- [ ] Match शुरू करें:
  - Blackboard पर नया text दिखे।
  - Match के बीच में round/score वाले messages blackboard पर आएँ।
  - Desk पर BLAZE / VENOM / K.O. / S01 खुदे दिखें।
- [ ] Physics और gameplay पहले जैसा ही रहे। Android WebView पर भी जाँचें।

## पता है पर अभी बाकी
- पूरा 3D scene अब भी classroom वाला है: teacher की desk, benches, हरा blackboard, classroom की दीवारें, पंखा और tube light। इसे बदलना geometry का बड़ा काम है। इसे `handoff/plans/2026-12-10_stage-variety-plan.md` के साथ अलग से करना ठीक रहेगा।
- HUD में "GULLY FIGHTER" थोड़ा कटकर "GULLY FIGHT…" दिखता है। पहले "STUDENT FIGHTER" भी इसी तरह कटता था।
