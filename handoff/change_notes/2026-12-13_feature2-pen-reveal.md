# 📝 CHANGE NOTE: Feature 2 — Pen Reveal screen + confetti

**Tarikh:** 2026-12-13
**Likha:** Claude Code
**Branch / Commit:** `balance/story-early-easy` (Claude ne browser mein test karke final kiya; commit plan ke aakhir mein user karega)
**Plan:** `REWARD_EXCITEMENT_PLAN.md` → 2. Pen Reveal screen + confetti

## Khiladi ko kya dikhega
Story mein woh stage jeeto jisse naya pen khulta hai. Pen khulne ki stage: Gripper/Butterflow 3, Pilot V5 5, Trimax 8, Apsara 10. Matlab stage 2, 4, 7 ya 9 jeetna hai.

Result card se pehle poori screen ka reveal aata hai:
1. **"PENCIL BOX"** 0.8 second hilta hai.
2. Dhakkan khulta hai aur peeche roshni ki kirne ghoomti hain.
3. Pen ki photo do chakkar ghoomti hui bahar aati hai.
4. **"NEW PEN!"** likha aata hai, saath mein "STAGE n CLEARED", pen ka naam, aur 3 bar: speed, weight, grip.
5. Saath mein taaliyan bajti hain, level-up ki awaaz aati hai, vibration hota hai, aur stationery ki baarish hoti hai (kaagaz, pencil, rubber, taare).

**Do button:**
- **USE NOW:** naya pen save ho jaata hai aur agla match usi se hota hai. REMATCH dabane par bhi naya pen desk par aata hai.
- **LATER:** seedha result card khulta hai.

**Aur:**
- Kahin bhi tap karne se animation seedha end par pahunch jaata hai.
- Android back button LATER jaisa kaam karta hai.
- Ek pen ka reveal sirf ek baar hota hai. Purane save mein jo pen pehle se khule the, unka reveal nahi aata.

## Khud se liye faisle
- **Pencil box:** Stitch design abhi `handoff/` mein nahi hai, isliye box game ki comic style mein CSS se banaya (neela body, peela dhakkan). Koi bahar ki image nahi hai. Stitch design aaye to badal denge.
- **Awaaz:** naya `sfx_reveal.mp3` nahi joda. Maujooda `sfx_level_up.mp3` aur `cheer.mp3` use kiye.
- **"Naya pen" kaise pata chalta hai:**
  - Plan mein `prevHighestStage` main.js se bhejne ki baat thi.
  - Uski jagah ek list `localStorage.pfRevealedPens` rakhi hai: kaun se pen dikha diye gaye.
  - Isse `main.js` ki dono match-end jagah (normal aur time-foul) badalni nahi padi.
  - Agar reveal beech mein band ho jaaye (app band, phone call), to agli jeet par dikh jaayega.
  - Pass & Play aur haar mein reveal nahi aata.
- **"USE NOW" par 3D pen turant nahi badalta.** Match khatam hai, isliye sirf save hota hai. Agle match ya REMATCH par naya pen aata hai.
- **Pen kab khula maana jaata hai:** Pen Pouch wala hi niyam (`reqStage`, `unlockedDefault`, `unlockedPens`). `progression.js` nahi chhua.

## Files
| File | Badlav |
|---|---|
| **Naya** `js/celebrate.js` | Confetti engine. `window.celebrate.burst('paper' \| 'stationery' \| 'chalk' \| 'final', {x, y, count})`, aur `stop()`. Ek canvas jo touch nahi rokta. Loop sirf tukde girne tak chalta hai (zyada se zyada 3.5s). LESS EFFECTS ON hone par tukde aadhe. Aage ke features mein bhi yahi kaam aayega. |
| **Naya** `js/pen_reveal.js` | `window.penReveal`: `pendingPens()`, `show(key)`, `showAll(keys)`, `isOpen()`, `skip()`, `later()`. |
| **Naya** `css/pen_reveal.css` | Reveal ka style aur animation. 360×640 jaisi chhoti screen ke liye media query. |
| `index.html` | `window.pfCompassPens` (pen list). Naya `window.pfEquipPen(key)` jo pen save karta hai, HQ label update karta hai aur Pen Pouch sync karta hai. Naye CSS/JS tag. Versions: `i18n r7`, `match_result pr1`, `back_nav pr1`, `pen_reveal pr2`, `celebrate pr1`, `pen_reveal.css pr2`. |
| `js/match_result.js` | `show()`: jeet ke baad bache hue reveal pehle chalte hain, phir card. `rematch()`: saved pen engine ke pen se alag ho to badal deta hai (sirf bot mode, Arcade nahi). |
| `js/back_nav.js` | Reveal khula ho to back dabane par LATER. |
| `js/i18n.js` | Naya section `reveal.*`, teeno bhasha mein (Hindi: "नया पेन!", "अभी इस्तेमाल करो"). |

- Android copy ki aur `cmp` se jaanchi.
- Locked files mein koi badlav nahi.

## Browser mein jaancha
- **Asli Story stage 2 jeeta (3-0):**
  - match khatam hone ke 4.4s baad reveal aaya;
  - kram sahi chala: shake → open → pen → info → buttons;
  - confetti chala.
- **USE NOW dabaya:**
  - result card aaya, aur usme match wala pen (REYNOLDS 045) hi dikha;
  - save mein `selectedPlayerPen` butterflow ho gaya, aur pen `unlockedPens` mein jud gaya;
  - HQ label "BUTTERFLOW" ho gaya;
  - REMATCH par engine aur HUD dono mein BUTTERFLOW aaya;
  - us pen ka reveal dobara pending nahi raha.
- **Purana save** (reveal list nahi, stage 6 tak khula): koi reveal pending nahi aaya. Butterflow aur Pilot V5 seedha "dikha diye" list mein gaye.
- **Tap skip** par seedha end aaya. **LATER** par save nahi badla.
- **Android back** (`pfHandleBack`): reveal band hua aur LATER chuna gaya.
- **Hindi:** "नया पेन!", "स्टेज 7 जीत लिया", "अभी इस्तेमाल करो". Buttons 52px aur 48px ke. Screenshot liya.
- **360×640:** title, photo, naam, stats aur buttons ek doosre par nahi chadhe. Sab screen ke andar rahe.
- **Console:** sirf scripted click wali "navigator.vibrate" warning aayi. Koi asli error nahi.
- Test ke baad browser ka save waapas pehle jaisa kar diya.

## Antigravity / User phone par kya check kare (aakhir mein)
- [ ] Naya save, stage 1 aur 2 jeeto. Stage 2 ke baad reveal aaye. Taaliyan, vibration aur confetti chalen.
- [ ] USE NOW, phir NEXT STAGE: naya pen desk par ho.
- [ ] USE NOW, phir REMATCH: naya pen desk par ho.
- [ ] Wahi stage dobara jeeto: reveal na aaye.
- [ ] Reveal ke beech phone ka back button dabao: result card aaye aur app band na ho.
- [ ] LESS EFFECTS ON: confetti kam ho, aur FPS meter mein FPS na gire.
- [ ] Hindi medium mein text kate nahi.
