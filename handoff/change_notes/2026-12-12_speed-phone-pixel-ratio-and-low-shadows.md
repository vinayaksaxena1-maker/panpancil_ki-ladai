# 📝 CHANGE NOTE: Game tez — phone par pixel ratio 1, LOW mein sirf pens ki shadow

**तारीख़:** 2026-12-12
**लिखा:** Claude Code
**Branch / Commit:** main (uncommitted, `3d55ce5` ke baad)
**किस डिज़ाइन/डेटा से:** phone speed test (`handoff/plans/2026-12-12_phone-checklist-gate-7.md`, Speed test table)

## Speed test se kya pata chala
- PURANA pr 2 = 23 fps, pr 1 = 50 fps → sabse bada bojh **pixels** the (pr 2 = 4 guna pixels).
- NAYA LOW pr 1: shadow on 15–18 fps, shadow off 42 fps → doosra bada bojh **kamre ki shadow pass** thi.
- Antialias se lagbhag koi farak nahi.

## क्या बदला
1. **Asli game (`js/main.js`)**: touch screen (phone) par renderer pixel ratio **1** (pehle 2 tak). PC par 2 hi hai.
   `?pr=0.5..2` se test ke liye badla ja sakta hai.
2. **Naya arena LOW (`sandbox/arena_classroom.js`)**: kamre ka koi bhi object shadow nahi daalta. Shadow sirf
   **pens** ki (aur khidki se aati dhoop ke dhabbe, `sunWindowMask`). Desk/farsh shadow lete rehte hain.
   HIGH bilkul pehle jaisa.
   - Browser mein (Class 7, LOW): tris 84k → **44k**, draw calls 115 → 90.
3. Cache-bust: `main.js?v=c9`, `arena_classroom.js?v=lo1`, `desk_adapter.js?v=lo1`, `arena_sandbox.js?v=f3`;
   `sandbox/game.html` dobara banaya.

## कौन-सी फ़ाइलें बदलीं
- `js/main.js` (+ Android copy), `index.html` (+ Android copy)
- `sandbox/arena_classroom.js`, `sandbox/arena_sandbox.js`, `sandbox/desk_adapter.js`, `sandbox/arena.html`,
  `sandbox/make_game_page.mjs`, `sandbox/game.html`
- Locked files nahi chhui.

## Antigravity क्या टेस्ट करे
- [ ] Vercel par deploy ke baad, Redmi aur A30 par **asli game** (`/`) mein ek Arcade match: pehle se tez lagna chahiye; notification shade normal speed se aaye; phone kam garam ho.
- [ ] Phone par `sandbox/game.html?q=low`: match khelo, pens ki parchhai desk par dikhe, game smooth lage.
- [ ] Phone par `sandbox/arena.html?pr=1` → QUALITY: LOW, A–E har arena ka fps likho (pehle 15–18 tha; ummeed 35+).
- [ ] Same par QUALITY: HIGH ka fps bhi likho (HIGH badla nahi, tulna ke liye).
- [ ] Screen par cheezein dhundhli/pixel jaisi to nahi dikhti? (pr 1 ka asar) — screenshot bhejo.
- [ ] PC browser par asli game pehle jaisa tez aur saaf dikhe (PC par pr 2 hi hai).

## पता है पर अभी बाकी
- HIGH abhi bhi phone par dheema hai (photo pass + poori shadow). Phone par default LOW rakhna padega — yeh Step 8 (integration) mein tay hoga.
- `arena.html` viewer ka LOW default abhi bhi pr 1.25 hai; phone test ke liye `?pr=1` lagao.

## ठीक किए बग
- Phone report "game very laggy / slow" → is badlav ke baad phone par dobara jaanch baaki.
