# 📝 CHANGE NOTE: LOW = dhoop off + env map off + pen ke neeche nakli parchhai

**तारीख़:** 2026-12-12
**लिखा:** Claude Code
**Branch / Commit:** main (uncommitted, sirf `sandbox/`)
**किस डिज़ाइन/डेटा से:** Test 3 BENCH नतीजे (`handoff/plans/2026-12-12_phone-checklist-gate-7.md`)

## क्या बदला
- Naye arena (A–E) mein **LOW quality** par:
  - dhoop (sun / shadow lights) hamesha band rehti hai;
  - environment map (PMREM) banta hi nahi;
  - BENCH mein yahi combo Redmi par A/B/D teeno mein 60 fps de raha tha.
- Dhoop ke bina pens ki asli parchhai nahi banti, isliye har pen ke neeche ek halki gol/lambi **nakli parchhai** (blob shadow) lagti hai:
  - pen ke saath ghoomti aur chalti hai;
  - pen uchhle to halki ho jaati hai;
  - pen desk se gire to gayab ho jaati hai.
- `arena.html` mein LOW par DHOOP button "DHOOP: OFF (LOW)" dikhata hai aur dab nahi sakta.
- **HIGH bilkul pehle jaisa hai** (dhoop, env map, asli shadows).
- Asli game (`index.html`, `js/`) ko haath nahi lagaya; Android copy ki zaroorat nahi.

## कौन-सी फ़ाइलें बदलीं
- `sandbox/arena_classroom.js`: LOW mein `setSun(false)` lock, env map nahi
- `sandbox/pen_blob_shadow.js` (नई): nakli parchhai
- `sandbox/arena_sandbox.js`: viewer mein parchhai + DHOOP button
- `sandbox/desk_adapter.js`: `game.html` mein match ke dauran parchhai pens ke peeche chalti hai
- cache-bust:
  - `arena_classroom.js?v=lo2`
  - `desk_adapter.js?v=lo2`
  - `arena_sandbox.js?v=f5`
- `sandbox/make_game_page.mjs` → `sandbox/game.html` dobara banaya

## Antigravity क्या टेस्ट करे
- [ ] Redmi par `/sandbox/arena.html?pr=1` → QUALITY: LOW → A, B, C, D, E: har ek ka fps screenshot (ummeed ~55–60)
- [ ] Usi page par DHOOP button "OFF (LOW)" dikhe aur na dabe; QUALITY: HIGH karne par dhoop wapas aaye
- [ ] `/sandbox/game.html?q=low` mein Arcade match kheliye: dono pens ke neeche halki parchhai, pen ke saath chale, pen gire to gayab
- [ ] Parchhai desk ke upar "tairti" ya chamakti (flicker) to nahi dikhti
- [ ] Console mein koi naya error nahi

## Update (Test 4 ke baad): pens saaf dikhein
- Test 4 mein pens gehri bhoori desk mein ghul rahe the (size aur camera purane jaise hi hain).
- LOW mein sirf duel desk ke top ko apni wood texture se garam "glow" (emissive 1.6) milti hai. Isse desk halki dikhti hai aur pens alag dikhte hain. Isse koi extra render pass nahi banta.
- Nakli parchhai thodi gehri ki (beech mein 0.92).
- cache-bust:
  - `arena_classroom.js?v=lo4`
  - `desk_adapter.js?v=lo4`
  - `pen_blob_shadow.js?v=b2`
  - `arena_sandbox.js?v=f7`
- [ ] Redmi par `game.html?q=low` mein pens desk par saaf dikhein (A–E)
- [ ] Desk bahut zyada safed/chamakdaar to nahi lagti
- [ ] fps phir se ~54–60 hi rahe

## पता है पर अभी बाकी
- Bina dhoop ke room thoda flat dikh sakta hai. Agar bura lage to baad mein halki light badha sakte hain.
- Ye sab abhi sirf sandbox mein hai. Asli game mein laana Step 8 (locked `desk.js`) ke saath hoga, approval ke baad.

## ठीक किए बग
- (koi bug report nahi; ye speed kaam hai)
