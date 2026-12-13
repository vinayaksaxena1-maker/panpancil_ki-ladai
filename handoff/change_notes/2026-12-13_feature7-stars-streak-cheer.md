# 📝 CHANGE NOTE: Feature 7 — Star goals, streak, ONE SHOT, haar ka hausla (plan 9, 10, 11)

**Tarikh:** 2026-12-13
**Likha:** Claude Code
**Branch / Commit:** `balance/story-early-easy` (Claude ne browser mein test karke final kiya; commit plan ke aakhir mein user karega)
**Plan:** `REWARD_EXCITEMENT_PLAN.md` → 9, 10, 11 (sirf 🟢 hisse)

## Khiladi ko kya dikhega
- **Gauntlet active card par 3 star goals.** Har goal ke saath poora hone par hara tick aata hai:
  - ★ JEETO
  - ★★ 3-0 SE JEETO
  - ★★★ HARD PAR 3-0 SE JEETO
- **Jeete hue cards par agla goal:** jahan 3 star nahi mile, wahan chhoti line, jaise "★★ WIN 3-0".
- **Result card par lagaatar jeet:** 2 ya zyada jeet par orange patti "LAGAATAR 3 JEET 🔥".
- **Result card par haar ke baad hausla:**
  - Player ne 2 round jeete the to "BAS 1 ROUND SE REH GAYE! PHIR TRY KARO";
  - warna "AGLI BAAR PAKKA!".
  - Bada button ab "PHIR SE!" hai (English "TRY AGAIN!", Hindi "फिर से!").
- **Match ke beech "ONE SHOT!":** round ke pehle hi flick mein rival gire to "DHADAAM!" ki jagah "ONE SHOT!" aata hai (Hinglish "EK HI VAAR!", Hindi "एक ही वार!"). Sirf bot match mein.

## Khud se liye faisle
- **🔒 hisse nahi kiye:** naye star niyam, ONE SHOT ka asli badge, aur haar par XP. `progression.js` nahi chhua, sirf dikhana kiya. Wajah: XP aur badge ka balance badalta, aur Honors ki "16" ginti bhi.
- **Button ka naam badla:** Hinglish mein haar ka button pehle "BADLA LO" tha. Ab feature 6 ka "BADLA LO" HQ/Gauntlet par alag cheez hai, isliye ise "PHIR SE!" kar diya (jaisa plan 11 mein hai).
- **Purane save ka dhyan:** active card ke goals sirf asli `stageStars` se tick hote hain. Jeete hue cards purane save ke liye pehle jaisa default 1 star rakhte hain.

## Files
| File | Badlav |
|---|---|
| `index.html` | `STAR_GOALS`, `starGoals()` (active card), `nextGoal()` (cleared cards), result card `#rs-cheer`. Versions: `campaign.css sg1`, `match_result.css sg1`, `match_result.js sg1`, `i18n r12`, `main.js sg1`. |
| `js/match_result.js` | `#rs-cheer`: streak ≥ 2 (jeet) / so close / next time (haar). Pass & Play mein nahi. |
| `js/main.js` | `_lastFlickSide`, `roundPlayerFlicks` (round reset par 0), `onPenFell` mein "ONE SHOT!". |
| `css/campaign.css` | `.gt-goals`, `.gt-nextgoal` |
| `css/match_result.css` | `.rs-cheer` |
| `js/i18n.js` | `gt.star1-3`, `rs.streak_line`, `rs.so_close`, `rs.next_time`, `hud.impact_oneshot`; `rs.rematch_lost` text badla |

- Android copy ki aur `cmp` se jaanchi.
- Locked files mein koi badlav nahi.

## Browser mein jaancha (375×812)
- **Gauntlet:** stage 4 active (stars 1:3, 2:2, 3:1) par goals bina tick ke dikhe. Jeete cards par agla goal sahi aaya: stage 2 "★★★ …", stage 3 "★★ WIN 3-0". Hindi text sahi; screenshots liye.
  - Pehle active card par galat tick aa raha tha (default 1 star ki wajah se). Theek kiya aur dobara test kiya.
- **Result card:**
  - streak 3 → "3 WIN STREAK 🔥"; streak 1 → patti nahi;
  - haar 2-3 → "JUST 1 ROUND SHORT!" / "BAS 1 ROUND SE REH GAYE!";
  - haar 0-3 → "AGLI BAAR PAKKA!";
  - button "TRY AGAIN!" / "PHIR SE!";
  - Pass & Play → patti nahi.
  - Screenshot liya.
- **ONE SHOT:**
  - pehla player flick → "ONE SHOT!";
  - doosra flick → "DHADAAM!";
  - bot ka flick → "DHADAAM!";
  - apna pen gira → "OH NO!";
  - `resetSandbox` ke baad counter 0.
- **Console:** koi error nahi.
- Save aur extras test ke baad waapas kar diye.

## Antigravity / User phone par kya check kare (aakhir mein)
- [ ] Gauntlet active card ke 3 goals padhne mein saaf hon aur 48px buttons ke beech jagah theek ho.
- [ ] Ek flick mein rival girao → "ONE SHOT!".
- [ ] 2 match lagaatar jeeto → "LAGAATAR 2 JEET 🔥".
- [ ] 2-3 se haaro → "BAS 1 ROUND SE REH GAYE!" aur "PHIR SE!" button.
