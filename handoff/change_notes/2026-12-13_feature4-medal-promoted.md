# 📝 CHANGE NOTE: Feature 4 — Medal ka thappa + PROMOTED! + jeet ka confetti (plan 3, 4, 5)

**Tarikh:** 2026-12-13
**Likha:** Claude Code
**Branch / Commit:** `balance/story-early-easy` (Claude ne browser mein test karke final kiya; commit plan ke aakhir mein user karega)
**Plan:** `REWARD_EXCITEMENT_PLAN.md` → 3. Medal ka thappa, 4. Rank up: "PROMOTED!", 5. Celebration kitna bada, kab

## Khiladi ko kya dikhega
**Medal (naya badge):**
- Ab saare medal ek saath list mein nahi aate. Har medal upar se rubber stamp ki tarah thappa maar kar chipakta hai: bada se chhota, thoda tircha.
- Do medal ke beech 0.6s ka gap hai.
- Har thappe par:
  - badge wali awaaz;
  - halka vibration;
  - medal ki jagah chalk ki dhool;
  - inaam wala dabba halka hilta hai.

**Rank badhna:** "LEVEL UP!" ki jagah ab kaale board wali patti par chalk se **"PROMOTED!"** likha jaata hai (baayen se daayen). Uske baad:
1. purane rank par laal line khichti hai, jaise "~~LVL 2 • CORNER FLICKER~~";
2. neeche naya rank aata hai, "LVL 3 • STREET SCRAPPER";
3. chalk ki dhool udti hai.

Ghanti (result card ki bell) aur `level_up` ki awaaz pehle jaisi bajti hain.

**Kab chalta hai:** medal aur PROMOTED card mein neeche hote hain, isliye unka animation tab chalta hai jab khiladi scroll karke unhe dekhta hai. Pehle yeh sab bina dekhe nikal jaata.

**Jeet ka confetti (plan 5):**
| Pal | Confetti |
|---|---|
| Match ya stage jeetna | Kaagaz ki baarish, aadhe kaagaz team ke rang mein |
| Final (stage 11) jeetna | Bada `final` mix: kaagaz, pencil, rubber, sunehre taare |
| Haar | Kuch nahi |
| Pen Reveal ke baad wala card | Kaagaz nahi (reveal ka confetti pehle hi chal chuka) |
| Pass & Play mein jeet | Saada kaagaz, team rang ke bina |

Card band karte hi confetti turant rukta hai.

## Khud se liye faisle
- Plan ka section 5 (jeet ka confetti) kram mein feature 2 ka hissa tha, par tab chhoot gaya tha. Ab isi ke saath bana diya.
- Medal aur PROMOTED ka animation scroll karke dekhne par chalta hai (`IntersectionObserver`), timer par nahi. Jis browser mein yeh nahi hota, wahan 0.9s baad chal jaata hai.
- Pehle saare medal ki ek awaaz 2.2s par bajti thi. Woh hata di. Ab har thappe ki apni awaaz hai, isliye do baar nahi bajti.
- Chalk ka koi offline font nahi hai, isliye game ka display font hi use kiya, safed chamak ke saath.
- Card beech mein band ho jaaye to baaki thappe, awaaz aur timer sab ruk jaate hain.

## Files
| File | Badlav |
|---|---|
| `js/match_result.js` | Naya `_startRewardFx(data)`: jeet/final ka confetti, PROMOTED patti, medal thappe aur IntersectionObserver. `render()` mein purana rank kata hua aur naya rank, aur medal pehle `is-waiting`. `clearPendingAudioTimers()` fx timers aur observer bhi saaf karta hai. `hide()` par `celebrate.stop()`. Purana ek-baar wala badge sound hataya. |
| `index.html` | Level-up patti mein label `rs.promoted` ("PROMOTED!", class `rs-promo`). Versions: `match_result.css md1`, `match_result.js md2`, `i18n r9`. |
| `css/match_result.css` | Board jaisi patti, chalk se likhna (`clip-path`), purane rank par line, `rs-stamp` thappa, `rs-thud` jhatka. `prefers-reduced-motion` mein animation band. |
| `js/i18n.js` | `rs.promoted`: "PROMOTED!" (English/Hinglish), "प्रमोशन!" (Hindi). |

- Android copy ki aur `cmp` se jaanchi.
- Locked files mein koi badlav nahi.

## Browser mein jaancha (375×812)
- **Level up + 2 medal:**
  - card khulte hi team confetti chala, aur bell + `level_up` baje;
  - medal tab tak chhupe rahe jab tak scroll karke dikhe nahi;
  - scroll karne par PROMOTED! likha gaya, purane rank par line khichi aur naya rank aaya;
  - 3 chalk burst hue, aur `badge_unlock` do baar baja, 616ms ke gap par;
  - screenshot aur zoom liya.
- **Stage 11 jeet:** `final` confetti chala.
- **Haar:** koi confetti nahi. **Pen Reveal ke baad:** koi confetti nahi. **Pass & Play:** saada kaagaz.
- **Beech mein band kiya:** pehle thappe ke baad card band kiya, doosri awaaz nahi baji.
- **Card band:** confetti turant ruka.
- **Hindi:** "प्रमोशन!".
- **Console:** koi error nahi.

## Antigravity / User phone par kya check kare (aakhir mein)
- [ ] Naye save mein pehli jeet: card par neeche scroll karo. "FIRST BLOOD" ka thappa lage, awaaz aaye aur phone vibrate ho.
- [ ] 3-0 jeet par 2–3 medal ek-ek karke aayein, har ek par ek hi awaaz.
- [ ] Level badhne par PROMOTED! likha jaaye, aur purana rank kata hua dikhe.
- [ ] Jeet par confetti aaye. Haar par na aaye.
- [ ] Card se jaldi REMATCH dabao: confetti aur awaaz turant band hon.
- [ ] FPS meter ON rakh kar confetti ke time FPS dekho.
