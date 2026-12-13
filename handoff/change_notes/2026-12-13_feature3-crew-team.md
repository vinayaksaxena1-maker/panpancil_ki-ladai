# 📝 CHANGE NOTE: Feature 3 — Crew name hatana + Team rang (plan 15, 16)

**Tarikh:** 2026-12-13
**Likha:** Claude Code
**Branch / Commit:** `balance/story-early-easy` (Claude ne browser mein test karke final kiya; commit plan ke aakhir mein user karega)
**Plan:** `REWARD_EXCITEMENT_PLAN.md` → 15. Sign-up: Crew name hatana, 16. Team ko kaam ka banana

## Khiladi ko kya dikhega
- **Sign-up:** "CREW NAME (OPTIONAL)" ka box ab nahi hai. Sirf naam, team, bhasha aur rank dikhte hain.
- **Fighter pass aur Career Dossier:** pehle "GULLY CREW" ya khiladi ka crew naam likha hota tha. Ab wahan team ka naam aata hai, jaise "★ TEAM VENOM ★" (Hindi: "टीम वेनम").
- **Team ka rang dikhta hai** (BLAZE laal, VENOM hara, STORM neela, THUNDER peela):
  - match HUD mein khiladi ke card ki upar wali patti par. Turn ki teal chamak pehle jaisi hai;
  - result card par khiladi ke pen ke neeche ek "TEAM …" tag;
  - Pen Reveal ke confetti mein aadhe kaagaz team rang ke.
- **Settings (Honors → Settings → GAMEPLAY):** naya "YOUR TEAM" hissa, 4 chips ke saath (rang ka gola + naam). Tap karte hi team badal jaati hai aur sab jagah naam aur rang badal jaate hain. Note: "Only your colour changes. The game stays the same."
- **Team ka khel par koi asar nahi:** physics, bot aur XP pehle jaise.

## Khud se liye faisle
- **Pass & Play** mein P1 profile wala khiladi nahi hota, isliye wahan team patti aur team tag nahi dikhte.
- **Turn ki chamak** P1 ke liye teal hi rakhi. Team BLAZE (laal) ho to bhi P1 aur rival (laal/gulabi) ka fark saaf rahe.
- **Purana `schoolName` save mein waisa hi rehta hai,** bas ab kahin dikhta nahi. Sign-up ab `schoolName` save nahi karta, aur storage merge karta hai, isliye purana value bacha rehta hai.
- **`index.html` ka purana code jo `student-school-input` dhoondhta hai,** sab pehle se null-safe tha (`if (schoolInput)`), isliye use nahi chhua.

## Files
| File | Badlav |
|---|---|
| `index.html` | Crew box hataya. Default text "TEAM BLAZE". Naye `window.pfTeam(house?)` (`{id, name, color, label}`) aur `window.pfApplyTeam()` (CSS `--team` aur `data-team` lagata hai). `applySchoolName()` ab team naam dikhata hai. `selectHouse` aur sign-up save ke baad dono refresh hote hain. Result card mein `#rs-p1-team`. Versions: `hud.css c8`, `match_result.css tm1`, `arcade.css tm1`, `i18n r8`, `hud.js c7`, `match_result tm1`, `extras tm1`, `celebrate tm1`, `pen_reveal tm1`, `pen_reveal.css tm1`. |
| `js/match_result.js` | Team tag bharna (Pass & Play mein chhupa). |
| `js/hud.js` | Pass & Play mein HUD par `is-2p` class. |
| `css/hud.css` | P1 card ki patti `var(--team)` (5px). `is-2p` mein purana rang. |
| `css/match_result.css` | `.rs-team` tag. |
| `css/arcade.css` | Settings ke `#ex-team` chips (2×2, har chip 48px). |
| `js/extras.js` | Settings mein YOUR TEAM chips, click par `selectHouse`, aur sync. |
| `js/celebrate.js` | Naya option `burst(type, { team: true })`: aadhe kaagaz/rubber team rang ke. |
| `js/pen_reveal.js` | Reveal ka confetti `team: true` ke saath. |
| `js/i18n.js` | Hatayi: `attendance.school_label`, `attendance.crew_default`, `admission.school_placeholder` (teeno bhasha). Nayi: `extras.team`, `extras.team_note`. |

- Android copy ki aur `cmp` se jaanchi.
- Locked files mein koi badlav nahi.
- `sandbox/game.html` (arena sandbox ki purani copy) abhi bhi hatayi gayi keys maangta hai. Wahan fallback text hai, isliye kuch nahi tootega. Sandbox ko chhua nahi.

## Browser mein jaancha (375×812)
- **Naya ya bina team ka save:** "★ TEAM BLAZE ★", aur `--team` #ef4444. Sign-up mein crew box nahi dikha. Screenshot liya.
- **Purana save** (`schoolName` "MY OLD CREW", house "Tagore Blue"): reload par pass aur dossier mein "TEAM STORM" aaya. Koi error nahi aayi.
- **Settings** mein VENOM chip dabaya:
  - save mein `house` "Gandhi Green" ho gaya;
  - `--team` hara ho gaya, pass par "★ TEAM VENOM ★" aaya;
  - chip ka is-on badla;
  - `schoolName` "MY OLD CREW" bacha raha;
  - chips 48px ke hain. Screenshot liya.
- **Sign-up par SAVE PROFILE:** naam aur team save hue, `schoolName` nahi mita.
- **Story match HUD:** P1 patti hari aayi, rival ki patti laal hi rahi.
- **Result card:** "TEAM VENOM" tag hare rang mein aaya. Pass & Play mein tag chhupa. Screenshot liya.
- **Hindi:** "तुम्हारी टीम", "टीम वेनम", "स्टॉर्म" aur note sahi aaye.
- **Team confetti** chala aur apne aap ruk gaya.
- **Console:** koi error nahi.
- Test ke baad save aur bhasha pehle jaise kar diye.

## Antigravity / User phone par kya check kare (aakhir mein)
- [ ] Naya sign-up: crew box na ho. Team chuno aur save karo. Fighter pass par wahi team ho.
- [ ] Purani save wale phone par app update karo: koi crash na ho, aur "GULLY CREW" ki jagah team naam ho.
- [ ] Settings mein team badlo, phir match khelo: HUD patti aur result tag naye rang ke hon.
- [ ] Pass & Play: team tag aur patti na dikhe.
- [ ] Hindi medium mein Settings ka team hissa kate nahi.
