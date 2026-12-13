# 📝 CHANGE NOTE: Feature 8 — Surprise gift + Daily tiffin (plan 12, 13)

**Tarikh:** 2026-12-13
**Likha:** Claude Code
**Branch / Commit:** `balance/story-early-easy` (Claude ne browser mein test karke final kiya; commit plan ke aakhir mein user karega)
**Plan:** `REWARD_EXCITEMENT_PLAN.md` → 12, 13 (sirf 🟢 hisse; XP nahi badla)

## Khiladi ko kya dikhega
- **Har 4th Story jeet par:** result card se pehle laal gift box khulta hai, title "SURPRISE! 🎁". Andar agla band pen skin hota hai (Fire → Ocean → Gold → Neon). Sab skin khule hon to agla avatar frame milta hai.
- **Din ki pehli Daily jeet par:** steel ka 3-dabbe wala tiffin khulta hai, title "TIFFIN KHULA! 🍱". Andar agla band avatar frame hota hai (Bronze → Silver → Gold → Neon). Sab frame khule hon to skin milta hai.
- **Reveal ka flow:** pen reveal jaisa hi hai (hilna → dhakkan udna → item upar aana → confetti).
  - "ABHI LAGAO!" se turant pehen lete ho; "BAAD MEIN" se sirf khulta hai, pehna nahi jaata.
  - Tap karke skip kar sakte ho; Android back = "Baad mein".
- **Rewards sheet:** milne wala skin/frame Arcade → Rewards mein khula dikhta hai, chahe stars kam hon.

## Niyam (bachchon ki policy ke liye)
- **Random nahi, gina hua:** har 4th jeet par hi milta hai. Daily mein din ki pehli jeet par, din mein ek hi baar.
- **Paise se kabhi nahi:** koi khareed ya loot box nahi, sirf khel kar milta hai.
- **Sab khul chuka ho to kuch nahi:** jab saare skin aur frame khule hon, tab reveal nahi aata.
- **Kya ginta hai:** sirf Story ki jeet ginti hoti hai, Pass & Play aur Arcade nahi. Agar usi jeet par naya pen bhi khula, to pehle pen reveal aata hai, phir gift, phir result card.

## Files
| File | Badlav |
|---|---|
| `js/gift_reveal.js` (naya) | `window.pfGiftReveal(gift, 'gift' or 'tiffin')` → Promise; `pfGiftRevealOpen`, `pfGiftRevealLater` |
| `css/gift_reveal.css` (naya) | Gift box, tiffin, skin wala pen, frame ka gola. `pen_reveal.css` ke `.pr-*` base use karta hai. |
| `js/extras.js` | `reward.bonusSkins` / `bonusFrames`, `surpriseWins`. Naye functions `pfRollSurprise()`, `pfDailyTiffin()`, `pfEquipGift(g)`. `pfPenSkin`, frame aur Rewards sheet mein bonus ko bhi khula maana. |
| `js/match_result.js` | Story jeet par `_giftDone` ke saath gift reveal, phir card |
| `js/daily.js` | Pehli jeet par tiffin, phir `showDailyResult` |
| `js/back_nav.js` | Back = Baad mein |
| `index.html` | Tags `gift_reveal.css gf2`, `gift_reveal.js gf1`. Versions: `extras gf1`, `daily gf1`, `back_nav gf1`, `match_result gf1`, `i18n r13`. |
| `js/i18n.js` | `gift.*` teeno bhasha mein |

- Android copy ki aur `cmp` se jaanchi.
- Locked files mein koi badlav nahi.

## Browser mein jaancha (375×812)
- **Story:** 4 Story jeet di. Pehli 3 par gift nahi aaya, 4th par "SURPRISE! 🎁" aur "FIRE PEN SKIN" aaya; screenshot liya.
  - "PUT IT ON!" ke baad: `pfPenSkin()` = fire, result card khula, Rewards sheet mein Fire khula aur Ocean band.
- **Daily:** `dailyController.onMatchEnd` (jeet) par "TIFFIN KHULA! 🍱" aur "BRONZE AVATAR FRAME" aaya; screenshot liya. Daily save mein streak 1 hua.
  - Frame ka gola pehle dabbe ke upar chadh raha tha. Use upar kiya (`.is-tiffin .gr-item`) aur dobara dekha.
- **Back aur skip:** back → "later", frame pehna nahi gaya. Tap → seedha end. "Use" → frame = gold.
- **Sab khula ho to:** `pfDailyTiffin()` = `null`.
- **Console:** koi error nahi.
- **Test ke baad:** browser ka save, extras, daily aur arcade pehle jaise kar diye.
  - Ek test script ne galti se Arcade ka result bula diya tha. Usse sirf test browser ka arcade save badla tha, use bhi hata diya.

## Dhyan dene wali chhoti baat
- Daily ki pehli jeet par "DAILY DUTY" achievement ka toast tiffin ke title ke upar thodi der dikhta hai, kyunki dono ek saath aate hain. Phone par dekh lena; zarurat ho to toast ko reveal ke baad dikha sakte hain.

## Antigravity / User phone par kya check kare (aakhir mein)
- [ ] 4 Story jeet par gift box khule, skin pen par lage.
- [ ] Daily jeeto → tiffin khule, frame avatar par dikhe.
- [ ] Back button se reveal band ho aur result card aaye.
- [ ] Animation phone par smooth ho.
