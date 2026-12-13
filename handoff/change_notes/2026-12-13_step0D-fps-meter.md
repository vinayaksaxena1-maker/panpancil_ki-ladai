# 📝 CHANGE NOTE: Step 0-D — phone par naapne ke liye chhupa FPS meter

**Tarikh:** 2026-12-13
**Likha:** Claude Code
**Branch / Commit:** `balance/story-early-easy` (user ne approve kiya; commit plan ke aakhir mein)
**Plan:** `REWARD_EXCITEMENT_PLAN.md` → Step 0-D

## Kya badla (`js/main.js`, `main.js?v=c24`, Android copy bhi)
- Naya chhupa FPS meter. Normal khiladi ko yeh **kabhi nahi dikhta**.
- **Chalu karne ke 3 tareeke:**
  1. Browser mein URL ke saath `?fps=1`.
  2. `localStorage.pfFps = '1'`.
  3. **Phone app mein:** Home screen par neeche "OFFLINE READY" line ko 3 second ke andar **5 baar tap** karo. Phone halka vibrate karega aur meter chalu ho jaayega. Yeh setting yaad rehti hai. Dobara 5 tap karne par band ho jaata hai.
- **Dikhne ki jagah:** screen ke daayein kinaare, beech mein. Yeh touch ko nahi rokta (`pointer-events: none`).
- **Har 0.5 second par dikhata hai:**
  - `FPS 60  worst 17ms`: frame prati second, aur pichhle aadhe second ka sabse dheema frame.
  - `draws 63  tris 42k`: GPU ko diye gaye draw call aur triangle.
  - `375x812 @1.00`: render size aur pixel ratio.
  - Menu khula ho to: `3D PAUSED (menu)`. Yeh Step 0-A ka saboot bhi hai.
- Locked files mein koi badlav nahi.

## Browser mein jaancha (375×812)
- Bina param ke meter bana hi nahi.
- 5 tap karne par chalu hua. Home par "3D PAUSED (menu)" dikha, aur match mein `FPS 60  worst 17ms  draws 63–65  tris 42–43k`.
- Dobara 5 tap karne par band hua (`pfFps = '0'`).
- `?fps=1` se seedha chalu hua.
- Meter HUD, power bar ya hint ko nahi dhakta (screenshot liya).
- Koi console error nahi aayi.

## Antigravity: phone par naapna (yahi Step 0-D ka asli kaam hai)
Har phone ke liye yeh table bharo. Har jagah 30 second rukkar FPS aur "worst" likho.

| Phone | Graphics | Arena A | B | C | D | E | Draws | Note |
|---|---|---|---|---|---|---|---|---|
| Redmi 6 Pro | LOW | | | | | | | |
| Redmi 6 Pro | HIGH | | | | | | | |
| Samsung A30 | LOW | | | | | | | |
| Samsung A30 | HIGH | | | | | | | |

- [ ] Arena kaise badle: Story stage group A (1–2), B (3–4), C (5–6), D (7–8), E (9–11). Ya doosre mode mein match ek-ek karke khelo.
- [ ] Shot ke dauraan (pen ud raha ho) aur KO slow-mo ke dauraan "worst" ms alag se likho.
- [ ] 10 minute lagaatar khelne ke baad phone kitna garam hua (haath se: thanda / garam / bahut garam). Notification shade normal speed se aaye?
- [ ] HQ ya menu par 5 minute: meter "3D PAUSED" dikhaye, aur phone thanda rahe.
- [ ] 3–4 bachche Story stage 1–3 aur Arcade NORMAL level 1–6 khelein. Har level par kitni baar jeete, kitni baar haare, aur kahan game chhoda, yeh note karo. Isse Step 0-B aur 0-C ki mushkil pakki hogi.
- [ ] Natija `handoff/bug_reports/` ya `handoff/fetched_data/` mein `2026-12-xx_phone-measure.md` naam se likho.

## Agar FPS kam aaye
- 30 se neeche aaye to arena ka naam, graphics level aur draws Claude ko batao. Wahan alag fix karenge.
