# 📝 CHANGE NOTE: Step 0-A — menu khula ho to 3D game rokna (garmi aur battery)

**Tarikh:** 2026-12-13
**Likha:** Claude Code
**Branch / Commit:** `perf/menu-pause` (abhi commit nahi hua)
**Plan:** `REWARD_EXCITEMENT_PLAN.md` → Step 0-A
**Kyun:** Phone report: "game bahut slow", "phone garam", "notification shade slow-motion mein aata hai".

## Wajah
- `js/main.js` ka `animate()` loop har frame physics (`world.step`) aur 3D render chalata tha.
- Yeh HQ, Gauntlet, Pen Pouch, Honors/Settings, Arcade aur match setup khule hone par bhi chalta tha, jabki desk un menus ke peeche poori tarah chhupa hota hai.

## Kya badla
- Naya `isSceneHidden()` (`js/main.js`). Yeh har 250ms par dekhta hai ki in poori screen wale (opaque) menus mein se koi khula hai ya nahi:
  - `splash-screen-overlay`, `home-overlay`, `main-menu-overlay`;
  - `campaign-map-overlay`, `compass-box-overlay`, `trophy-cabinet-overlay`;
  - `match-setup-overlay`, `arcade-overlay`.
- Agar koi khula ho, to us frame mein physics aur render dono chhoot jaate hain.
- `lastTime` aur `accumulator` reset hote hain, taaki wapas aane par pen jhatka na khaayein.
- **Yeh nahi rukta:** result card, HUD, pause menu aur Arcade result, kyunki inke peeche desk dikhta hai.
- Menu fade-in ya fade-out ke dauraan desk banta rehta hai: opacity 1 se kam ho, ya class `...-dismissed` lagi ho, to woh "dhaka hua" nahi maana jaata.
- Test hook: `window.__sceneHidden`.
- `main.js?v=c21`. Android copy bhi update ki.
- Locked files mein koi badlav nahi.

## Browser mein jaancha (375×812)
| Jagah | Physics step / sec | Render |
|---|---|---|
| Home | 0 | 0 |
| HQ (Story) | 0 | 0 |
| Arcade screen | — | 0 (`__sceneHidden = true`) |
| Match | 120 | Har frame (6/6) |
| Result card | — | Har frame (desk dikhta hai) |
| Menu par wapas | — | 0 |

- Menu → match → 3 knockout → result → menu → naya match: intro chala (3.9s), score 0-0 se shuru hua, desk theek dikha.
- Koi console error nahi aayi.

## Antigravity / User phone par kya check kare
- [ ] App kholo aur HQ par 5 minute chhod do: phone pehle se kam garam ho.
- [ ] Notification shade normal speed se neeche aaye (menu par).
- [ ] Story → stage → FIGHT: intro aur arena pehle jaisa. Pen pehle shot par jhatka na khaaye.
- [ ] Match jeeto ya haaro: result card ke peeche desk dikhe (kaala na ho).
- [ ] Result → HOME → dobara match, 5 baar: kabhi kaali screen ya atka hua desk na dikhe.
- [ ] Arcade aur Daily match bhi theek chalein.
- [ ] Match ke beech pause → resume: sab pehle jaisa.

## Pata hai par baaki
- Match ke andar FPS abhi naapna baaki hai. FPS meter Step 0-D mein jodna hai.
