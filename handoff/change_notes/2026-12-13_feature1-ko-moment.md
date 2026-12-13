# 📝 CHANGE NOTE: Feature 1 — Knockout ka pal

**Tarikh:** 2026-12-13
**Likha:** Claude Code
**Branch / Commit:** `balance/story-early-easy` (user ne approve kiya; commit plan ke aakhir mein)
**Plan:** `REWARD_EXCITEMENT_PLAN.md` → 1. Knockout ka pal

## Khiladi ko kya dikhega
- **Rival ka pen gira:**
  - bada peela comic word **"DHADAAM!"** (Hindi: "धड़ाम!") aata hai;
  - camera 0.3 second halka hilta hai;
  - vibration aur slow-mo pehle jaise chalte hain.
- **Apna pen gira:** word **"OH NO!"** aata hai (Hinglish: "ARRE NAHI!", Hindi: "अरे नहीं!"). Pass & Play mein dono pen khiladiyon ke hain, isliye wahan hamesha "DHADAAM!".
- **Zor ki takkar** (dono pen ki raftaar ka fark 0.9 m/s se zyada): chhota safed **"THAK!"** aata hai, aur takkar ki jagah 8 safed-peeli chingariyan udti hain.
- **Settings → Gameplay → "LESS EFFECTS" (naya switch, pehle se OFF):** ON karne par camera nahi hilta aur sirf 4 chingariyan udti hain.

## Files
| File | Badlav |
|---|---|
| `js/main.js` | `onPenFell(who)`: word, shake (vibration aur slow-mo pehle jaise). `checkPenClack()`: zor ki takkar par "THAK!" aur chingariyan. Arena import `?v=g7`. |
| `js/arena/arena_game.js` | Naye export `shakeCamera(amount, ms)` aur `spawnSparks(pos)`. Shake ke baad camera theek apni jagah lautta hai. Match intro ke dauraan shake nahi hota. Chingariyon ke 8 mesh ek baar bante hain aur baar-baar wahi use hote hain (memory nahi badhti). |
| `js/hud.js` | `hudController.showImpactWord(text, 'big' \| 'small')`: ek waqt par ek word. Chhota word bade word ko nahi hatata. |
| `css/hud.css` | `.hud-impact`, aur pop animation 0.65s. `pointer-events: none`, isliye touch nahi rukta. |
| `js/extras.js` | Naya pref `lowfx` (default false) aur Settings mein switch. |
| `js/i18n.js` | `hud.impact_ko`, `hud.impact_fall`, `hud.impact_hit`, `extras.lowfx`, `extras.lowfx_note`: teeno bhasha mein. |

- Versions: `main.js?v=c25`, `hud.js?v=c6`, `hud.css?v=c7`, `i18n.js?v=r6`, `extras.js?v=ex3`, `arena_game.js?v=g7`. Android copy bhi update ki.
- Locked files mein koi badlav nahi.

## Browser mein jaancha (375×812)
- Rival ko desk se giraya:
  - "DHADAAM!" aaya;
  - camera sabse zyada 0.0064–0.0076 m hila, aur baad mein theek 0 par wapas aaya;
  - slow-mo chala.
- `onPenFell('player')` par "OH NO!" aaya.
- Asli zor ki takkar (3.2 m/s) par "THAK!" aaya, aur 8 chingariyan dikhin.
- LESS EFFECTS ON par camera bilkul nahi hila (0).
- Hindi medium mein "धड़ाम!", "अरे नहीं!" aur "ठक!" aaye. Hinglish mein "ARRE NAHI!".
- Settings mein switch 48px ka hai, ON/OFF hota hai aur save hota hai. Screenshot liya.
- Koi console error nahi aayi.

## Antigravity / User phone par kya check kare
- [ ] 10 knockout karo. Har baar ek hi word aaye, phone halka hile, aur camera apni jagah wapas aaye.
- [ ] Apna pen girao: "OH NO!" aaye.
- [ ] Zor se takkar maaro: "THAK!" aur chingariyan dikhen. Halki takkar par kuch na aaye.
- [ ] Settings → LESS EFFECTS ON: screen na hile.
- [ ] Knockout ke turant baad pause dabao: kuch atke nahi.
- [ ] FPS meter (Home par OFFLINE READY ko 5 tap): knockout ke dauraan FPS na gire.
- [ ] 360px chaudi screen par Hindi "अरे नहीं!" kate nahi.
