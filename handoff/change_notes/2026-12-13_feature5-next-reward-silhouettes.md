# 📝 CHANGE NOTE: Feature 5 — "Agla inaam" bar + locked pens ke saaye (plan 6, 7)

**Tarikh:** 2026-12-13
**Likha:** Claude Code
**Branch / Commit:** `balance/story-early-easy` (Claude ne browser mein test karke final kiya; commit plan ke aakhir mein user karega)
**Plan:** `REWARD_EXCITEMENT_PLAN.md` → 6. "Agla inaam" bar, 7. Locked pens kaale saaye jaise

## Khiladi ko kya dikhega
- **HQ** mein "RIVAL PEN" patti ke neeche nayi patti **"NEXT REWARD"** aati hai.
  - Agle pen ki dhundhli photo hoti hai, uspar taala bana hota hai.
  - Text jaise "BUTTERFLOW: 2 STAGES TO GO!" (Hinglish: "BUTTERFLOW: 2 STAGE AUR!", Hindi: "… 2 स्टेज और!").
  - Ek stage bacha ho to "BAS 1 STAGE AUR!".
  - Patti tap karne par Pen Pouch usi pen par khulta hai.
  - Sab pen khul jaayein to patti chhup jaati hai.
- **Result card** mein XP bar ke neeche ek line aati hai:
  - XP agle rank ke 80% se upar ho to "ONLY 15 XP TO THE NEXT RANK!";
  - warna agle pen ki line, dhundhli photo ke saath.
  - Pass & Play mein yeh line nahi aati.
- **Pen Pouch:** band pen ab kaale, dhundhle saaye jaise dikhte hain, bade "?" aur chhote taale ke saath. Neeche likha hota hai **"WIN STAGE 4"** (Hinglish "STAGE 4 JEETO", Hindi "स्टेज 4 जीतो").

## Khud se liye faisle
- **Stage number ki purani galti theek ki.**
  - Pen tab khulta hai jab `highestStageUnlocked >= reqStage` ho, yaani stage (reqStage − 1) jeetne par. Pilot V5 (reqStage 5) stage 4 jeetne par khulta hai.
  - Pehle Pen Pouch par "STAGE 5" likha tha, aur "LOCKED • CLEAR STAGE 5" aur lock alert mein bhi galat number tha.
  - Ab teeno jagah jeetne wali stage dikhti hai.
  - "UNLOCKS AT STAGE 5" sahi tha (stage 5 khulti hai), use nahi badla.
- **Saaya poora kaala nahi rakha.**
  - Plan mein `brightness(0)` tha. Par pen ki photos mein background hai, isliye poora kaala karne par sirf kaala dabba bachta.
  - Uski jagah bahut andhera, dhundhla roop (`grayscale` + `brightness .22` + `blur`) aur bada "?" lagaya. Yeh "mystery pen" jaisa lagta hai.
- **HQ patti button hai** (tap karne par Pen Pouch khulta hai), 61px oonchi. English text lamba ho to 2 line tak aata hai.

## Files
| File | Badlav |
|---|---|
| `index.html` | Naye helper: `window.pfNextReward(save?)` (`{key, name, img, reqStage, winStage, stagesLeft}` ya `null`), `window.pfNextRewardText(nr)` aur `window.pfSyncNextReward()`. HQ par `#hq-next-reward` button; HQ sync mein call. Result card par `#rs-next`. Pen Pouch mein `pp-silhouette`, "?" aur `pp.win_stage`. "CLEAR STAGE" aur lock alert ka number theek kiya. Versions: `menu.css nr2`, `compass.css nr1`, `match_result.css nr1`, `match_result.js nr1`, `i18n r10`. |
| `js/match_result.js` | `#rs-next` bharna: XP 80% ya agla pen. Pass & Play mein chhupa. |
| `css/menu.css` | `.hq-next` patti. |
| `css/match_result.css` | `.rs-next` line (48px+, photo 36px). |
| `css/compass.css` | `.pp-silhouette` aur "?" (`.pp-card__q`). |
| `js/i18n.js` | `hq.next_reward`, `hq.next_pen`, `hq.next_pen_1`, `rs.xp_to_rank`, `pp.win_stage`: teeno bhasha mein. |

- Android copy ki aur `cmp` se jaanchi.
- Locked files mein koi badlav nahi.

## Browser mein jaancha (375×812)
- **HQ patti, har stage par** (highestStage):
  - 1 → "BUTTERFLOW: 2 STAGES TO GO!"
  - 2 → "BUTTERFLOW: 1 STAGE TO GO!"
  - 3 → "PILOT V5: 2 …"
  - 4 → "PILOT V5: 1 …"
  - 9 → "APSARA PLATINUM: 1 …"
  - 10 aur 11 → patti chhupi
- **Pen Pouch** (stage 4 tak khula): Pilot V5 "WIN STAGE 4", Trimax "WIN STAGE 7", Apsara "WIN STAGE 9". Teeno saaye jaise dikhe. Screenshot liya.
- **Result card:**
  - XP 85% → "[xp] ONLY 15 XP TO THE NEXT RANK!"
  - XP 20% → "[pen] PILOT V5: 1 STAGE TO GO!"
  - Pass & Play → chhupi
  - Hindi → "अगले रैंक तक सिर्फ़ 15 XP!" aur "PILOT V5: बस 1 स्टेज और!"
  - Screenshot liya.
- **Pen Reveal:** test mein save ko stage 4 tak le gaya, to agla result card khulne se pehle Butterflow ka reveal apne aap aaya. Feature 2 sahi kaam kar raha hai.
- **Console:** koi error nahi.
- Test ke baad save pehle jaisa kar diya.

## Antigravity / User phone par kya check kare (aakhir mein)
- [ ] Naye save par HQ mein "BUTTERFLOW: 2 STAGE AUR!". Stage 1 jeetne par "BAS 1 STAGE AUR!".
- [ ] Patti tap karo: Pen Pouch Butterflow par khule.
- [ ] Pen Pouch mein band pen saaye jaise dikhen, aur "STAGE n JEETO" ka number sahi ho (jeetne par wahi pen khule).
- [ ] Result card par XP ya pen wali line dikhe. Hindi mein text kate nahi.
