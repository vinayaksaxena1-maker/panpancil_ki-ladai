# 📝 CHANGE NOTE: Step 0-C (raasta B) — bot ki mushkil ek seedhi line mein (Arcade + Story)

**Tarikh:** 2026-12-13
**Likha:** Claude Code
**Branch / Commit:** `balance/story-early-easy` (user ne approve kiya; commit plan ke aakhir mein)
**Plan:** `REWARD_EXCITEMENT_PLAN.md` → Step 0-C
**Locked file:** `js/bot.js` badla, **user ki ijaazat se** ("b karo", 2026-12-13).

## Kyun
- Pehle sirf level 1–5 theek kiye the, lekin poore game mein teen jhatke baaki the:
  1. Arcade level 5→6 par bot ka poora type badal jaata tha. EASY se NORMAL hone par nishane ki galti 20° se 6° ho jaati thi, aur knockout ki koshish 20% se 70%.
  2. Har boss (10, 15, 20) par sakhti seedhe sabse upar chali jaati thi.
  3. EASY track ke har boss par bhi yahi uchhaal tha.
- Nishane ki sakhti ka knob sirf ±12% badalta hai, isliye woh bot type ka itna bada fark nahi bhar sakta. Iske liye bot mein beech ka level chahiye tha.

## Kya badla
### `js/bot.js` (locked, ijaazat se)
- Naya `setSkill(value)`: 0 = EASY, 1 = NORMAL, 2 = HARD. Beech ki value (jaise 0.4) do preset ko mila deti hai.
  - Nishana, galti, knockout ki koshish, spin, power ka noise, khud ko bachana, sochne ka samay: sab us anupaat mein milte hain.
  - Punisher (on/soft/off) paas wale preset se aata hai.
- `setDifficulty(...)` beech wala level hata deta hai. Isliye purana har rasta (Quick Duel, Daily, pause menu) bilkul pehle jaisa hai.
- `DIFFICULTY_PRESETS` ke EASY, NORMAL aur HARD mein koi badlav nahi.

### `js/arcade.js` `levelInfo()`
- **EASY track:** EASY bot hi rehta hai. Nishane ki sakhti level 1→20 tak barabar badhti hai.
- **NORMAL track:** bot level 1 par EASY se shuru hota hai aur level 20 tak dheere-dheere NORMAL ban jaata hai.
- **HARD track:** bot NORMAL se shuru hota hai aur level 20 tak HARD ban jaata hai.
- **Boss:** apne aas-paas ke level se thoda upar hota hai (skill +0.1, sakhti +3, max 11). Uska bhaari pen aur desk ki cheezein pehle jaisi hain.
- Tile ka rang aur label paas wale preset ka naam dikhate hain.
- Daily par koi asar nahi.

### Story (`index.html`)
- Bot ka level har stage par 0.25 badhta hai:

  | Stage | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9+ | 11 boss |
  |---|---|---|---|---|---|---|---|---|---|---|
  | Bot (0 = E, 1 = N, 2 = H) | 0 | 0.25 | 0.5 | 0.75 | 1 | 1.25 | 1.5 | 1.75 | 2 | 2 |

- Player ki chuni hui difficulty se zyada nahi jaata:
  - NORMAL chuna ho to stage 5 se aage NORMAL hi rehta hai.
  - EASY chuna ho to har stage EASY (boss HARD).
- **0-B se farak:** HARD chunne par pehle stage 6 se seedha HARD mil jaata tha. Ab bot stage 6 par 1.25 hai aur stage 9 se poora HARD.
- XP, star aur card ka label paas wale preset ke naam se aate hain:
  - stage 1–2 = EASY;
  - stage 3–6 = NORMAL;
  - HARD chuna ho to stage 7 se HARD.

### Versions
- `main.js?v=c23`, `bot.js?v=c5` (main.js ka import), `arcade.js?v=c6`.
- Android copy bhi update ki.

## Browser mein jaancha (asli bot ke numbers: nishane ki galti / knockout ki koshish / galti ka chance)
- **NORMAL track:**

  | Level | Nishane ki galti | Knockout ki koshish | Galti ka chance |
  |---|---|---|---|
  | L1 | 22.4° | 0.20 | 0.44 |
  | L2 | 21.1° | 0.23 | 0.40 |
  | L5 boss | 15.6° | 0.36 | 0.27 |
  | L6 | 17.1° | 0.33 | 0.31 |
  | L10 boss | 11.1° | 0.49 | 0.17 |
  | L15 boss | 7.3° | 0.62 | 0.10 |
  | L20 boss | 5.3° | 0.70 | 0.06 |

  Har level par thoda-thoda badhta hai, koi chhalaang nahi.
- **HARD track:** L1 par 6.7° aur 0.70 se shuru, L20 boss par 2.6° aur 0.95 tak. Yeh bhi seedhi line hai.
- Naam se chuna gaya NORMAL preset bilkul original raha (6°), aur skill khali (null).
- Arcade NORMAL level 7 ke asli match mein bot ne 3 shot sahi maare (skill 0.316). Koi error nahi aayi.
- Arcade band karne par skill khali ho gaya aur NORMAL wapas aa gaya.
- Story stage 3: skill 0.5, label NORMAL, save NORMAL hi raha. Stage 11: skill 2 (HARD).

## Antigravity / User phone par kya check kare
- [ ] Arcade NORMAL track level 1→10 khelo: har level thoda mushkil lage. Level 5→6 par jhatka na ho, aur boss thoda hi mushkil lage.
- [ ] Arcade HARD track level 1→6 khelo: pehle jaisa tez, par seedhi line mein.
- [ ] EASY track ka boss (level 5) pehle se kam tez ho.
- [ ] Story: stage 1–2 aasaan, 3–5 dheere badhe. Settings mein HARD chuno to stage 9 se poora HARD.
- [ ] Quick Duel aur Daily mein chuna hua EASY, NORMAL ya HARD bilkul pehle jaisa ho.
- [ ] Bot ka shot kabhi atke nahi aur turn chalta rahe.

## Pata hai
- Yeh numbers code se nikale hain. Bachche asal mein kitna jeet rahe hain, yeh phone par khel kar hi pata chalega (Step 0-D).
