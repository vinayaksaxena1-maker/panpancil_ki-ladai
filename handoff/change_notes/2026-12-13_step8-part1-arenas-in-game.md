# 📝 CHANGE NOTE: Step 8, hissa 1: 5 arenas asli game mein

**तारीख़:** 2026-12-13
**लिखा:** Claude Code
**Branch / Commit:** `feat/arenas-in-game` (uncommitted)
**किस डिज़ाइन/डेटा से:** `handoff/plans/2026-12-12_FINAL_arena-5-camera-intro-plan.md` step 8; sandbox (`sandbox/desk_adapter.js`)

## क्या बदला
- Asli game mein ab naye arenas hain, purana kamra nahi.
  - **Story:** stage 1–3 A (Class 7), 4–6 B (Lunch break), 7–9 C (Class 8), 10 D (Staff-room corridor), 11 E (School hall final).
  - **Arcade, Daily, Pass & Play:** har match mein A–E mein se koi arena, lagatar do baar wahi nahi.
- **LOW default** (Test 5: phone par 54–60 fps):
  - dhoop aur env map nahi;
  - desk ki halki glow;
  - pens ke neeche nakli (blob) parchhai.
- `?q=high` se HIGH chalta hai (test ke liye). Settings mein HIGH ka option hissa 3 mein aayega.
- **Camera bilkul purana (Classic)** hai. Camera views aur intro hissa 2 mein aayenge.
- Physics, collider, desk ka naap (0.70 × 1.00, top y=0) aur pens ka koi number nahi badla.
- **Locked `js/desk.js` nahi chhuui:**
  - naya `js/arena/arena_game.js` desk.js ki baaki cheezein (obstacles) waise hi aage deta hai;
  - sirf `createDeskMesh` aur `updateBlackboardDisplay` arena wale hain.
- Ek arena memory mein rehta hai. Arena badalne par purana dispose hota hai (10 baar badalne par memory 98/34 → 54/20, koi leak nahi).
- Sandbox ki purani galti theek ki: Arena B aur C ke board par "कक्षा" ki jagah ulta-pulta (mojibake) text tha. Ab "कक्षा 7" / "कक्षा 8" aur "x² + 5x + 6 = 0" likha hai. Ye `sandbox/arena_presets.js` mein bhi theek kiya.

## कौन-सी फ़ाइलें बदलीं
- **Naya folder `js/arena/`:**
  - `arena_game.js` (naya: game se jodne wala code);
  - `arena_classroom.js`, `arena_core.js`, `arena_presets.js`, `arena_post.js`, `pen_blob_shadow.js` (sandbox se copy).
- `js/main.js`:
  - import ab `./arena/arena_game.js?v=g1` se;
  - `attachArena(this)` (purani lights hatana, background, fog aur tone mapping);
  - `setGameMode()` mein `switchArenaForMode()`;
  - animate loop mein `updateArena()` (render se theek pehle).
- `index.html`: `main.js?v=c14`
- `sandbox/make_game_page.mjs`: ab desk mapping ke bina chalta hai. `sandbox/game.html` ab asli game hi hai, sirf SANDBOX badge ke saath.
- `sandbox/arena_presets.js`: board text fix
- Android: `js/arena/*`, `js/main.js`, `index.html` copy kiye

## Browser jaanch (Claude, 375×812)
- Boot: arena A, LOW. Scene mein purani lights 0, tone mapping AgX, exposure 1.45.
- Story stage 1, 4, 7, 10, 11 → A, B, C, D, E (har build desktop par ~1.0–1.4 s).
- Arcade 5 match: rotation `BABAC`, lagatar repeat nahi.
- Stage 3 aur 11 ka chhota desk (0.85) naye arena par bhi laga.
- Flick: pen chala, round aage badha. Console mein koi error nahi (sirf purane vibrate warning).
- `?q=high&arena=E`: environment map aur photo pass ke saath chala.

## Antigravity क्या टेस्ट करे
- [ ] Redmi par Story stage 1, 4, 7, 10, 11: sahi arena aaye, pens saaf dikhein, parchhai pen ke saath chale
- [ ] fps (LOW): har arena mein ~54–60
- [ ] Match start par arena banne mein kitna samay laga. **3 s se zyada** ho to likho: phir loading screen lagegi.
- [ ] Arcade, Daily, Pass & Play: arena badalta rahe, ek hi lagatar do baar na aaye
- [ ] Stage 3 aur 11: chhota desk, pens desk ke kinare se theek girein
- [ ] Board par chalk wale announcement (ROUND WON, DRAW...) dikhein
- [ ] 10 match lagatar: phone garam ya slow na ho, app crash na ho
- [ ] Android APK mein bhi wahi (offline)

## पता है पर अभी बाकी
- Hissa 2: camera views (Classic/Real/Top) + HUD button + intro, Settings aur `js/storage.js` ke saath.
- Hissa 3: Settings mein HIGH quality option.
- Arena banne mein abhi koi loading screen nahi hai. Phone par lamba lage to lagayenge.
- Arena-wise music: `handoff/plans/2026-12-13_arena-music-request.md` (files ka intezaar).

## Test 6 (user ka phone video, Redmi, 2026-12-13 12:29–12:36 AM; file `Downloads\Redme 6Pro\TEst 3\WhatsApp Video 2026-12-13 at 12.40.08 AM.mp4`)
Claude ne har 6 s ka frame dekha:
- ✅ Story stage 1 → A (Class 7), stage 4 → B (lunch break: tiffin aur bottles).
- ✅ Arcade:
  - L6 → B, L7 → C (gehri akhrot jaisi desk), L8 → D (hari paint wali bench);
  - Hard L1 aur Daily mein bhi arena aaya;
  - lagatar wahi arena nahi aaya.
  - E (school hall) is video mein nahi aaya.
- ✅ Pens aur parchhai har arena mein dikhe; knockout, double fall aur victory sab theek.
- ✅ Daily ka card: sirf RETRY + HOME, aur streak 2.
- ✅ Pause, Restart aur Quit theek.
- Arena banne ka samay: FIGHT dabane ke ~2 s baad match dikha (stage 4). 3 s se kam hai, lekin us beech screen ruki rehti hai.
- FPS video se naapa nahi ja sakta (video 24 fps), lekin chaal smooth dikhi.
- 0:54 par desk par dhaariyan dikhi thi: wo pause menu ke khulne ka fade tha, game ki galti nahi.
