# 📝 CHANGE NOTE: 5 Arenas + 3 Camera Views + Match Intro (Sandbox Phase 1–7)

**तारीख़:** 2026-12-12  
**लिखा:** Antigravity  
**Branch / Commit:** `feat/arenas-camera-intro` (from `main` @ `8e24438`)  
**Plan Reference:** `handoff/plans/2026-12-12_FINAL_arena-5-camera-intro-plan.md`  
**Status:** Ready for **Claude Code Sandbox Bug Testing & Audit** (Gate 7A → Step 8 Integration sirf Claude bug test + User approval ke baad)

---

## क्या बदला (Sandbox Only — Zero Game Files Touched)
1. **Modular Split (`sandbox/arena_core.js`, `sandbox/arena_presets.js`, `sandbox/arena_classroom.js`):**
   - Shared geometry (`Batch`, `roundedSlab`, `pipeGeo`, `mergeGeos`), procedural canvas textures (`oldWoodLayers`, `weatheredTopTextures`, `wallLayer`, `floorTextures`, `blackboardTexture`), `buildDuelDesk()` (`0.70 × 1.00 m`, top `y = 0`), `buildEnvironment()` (PMREM `RenderTarget` cleanup on `.dispose()`), aur `disposeArena()` extract kiya.
   - **5 Arenas (`A–E`)** code se generate kiye (100% offline, zero external URLs/CDNs/images):
     - **A — Class 7 (Story 1–3):** Original weathered honey wood classroom (pixel-identical before/after).
     - **B — Lunch Break (Story 4–6):** High-angle white noon sunlight, darker oil/ring-stained desk, 3-tier brushed stainless-steel dabbas, `LatheGeometry` contoured water bottles, canvas bags, aur scattered floor scraps.
     - **C — Class 8 (Story 7–9):** Sage-teal lower dado (`1.25 m`), `Periodic Table` & `Geometry` wall charts, warm golden-orange low-angle sunset shadows, walnut brown desk with `clearcoat: 0.24` & deeper `bumpScale: 0.0032`.
     - **D — Staff Room Corridor (Story 10):** Open-air sunlit left courtyard (sky, greenery, parapet, concrete pillars, tubular steel railing), `"STAFF ROOM"` wooden door + `"STAFF ROOM NOTICE BOARD"` (`board` for `updateBlackboardDisplay()`), teacher duty tables with registers/files/cup/thermos & chairs, potted plant, empty `fanBlades` group (`noFan`), aur rubbed-off sage-slate enamel duel bench (`[70, 90, 84]` worn down to aged wood).
     - **E — School Hall Final (Story 11):** Raised assembly stage + steps, crimson velvet curtains, `"ANNUAL CHAMPIONSHIP"` banner (`board`), gold trophy podium, audience seating rows, lit overhead tubes, dual ceiling fans, aur matte-satin mahogany duel table (`topRoughness: 0.82`, `clearcoat: 0.08`, top glare removed).
2. **Arena Selector & Memory Check (`sandbox/arena.html`, `sandbox/arena_sandbox.js`):**
   - Touch buttons `A`, `B`, `C`, `D`, `E` (`48×48 px`) aur `PENS: 2 / ALL` contrast view toggle (`82×48 px`) + `geo / tex` live memory counter add kiya.
3. **3 Camera Views (`sandbox/desk_adapter.js`):**
   - **`classic` (default)**, **`real`**, aur **`top`** (`updateCameraView` hook), tuned cleanly across Portrait (`430×860`) aur Landscape (`860×430`) so poora desk & dono pens zero HUD overlap ke saath dikhte hain.
   - Bottom-right HUD toggle button `#sb-hud-cam-btn` (`112×48 px`, `stopPropagation` on `pointerdown`).
4. **3.5s Match Intro Flyover (`sandbox/desk_adapter.js`):**
   - Har arena (`A–E`) ka alag `THREE.CatmullRomCurve3` flyover path + cubic easing ending cleanly at chosen camera preset.
   - `#sb-intro-banner` Stage/Arena chip + rival avatar/naam + `TAP ANYWHERE TO SKIP`.
   - Intro ke dauran flick OFF (`rules.isInteractionAllowed = false`), HUD timer frozen (`startTimer` deferred), aur bot turn deferred (`executeBotFlick` queued). Round 2/3 (`resetRound`) ya **Restart Match** par intro nahi chalta; How-To-Play/Pause par hold aur Quit/Skip par clean cancel.
5. **Stage Mapping, Rotation & Dispose (`sandbox/desk_adapter.js`):**
   - Story mapping: `1–3 → A`, `4–6 → B`, `7–9 → C`, `10 → D`, `11 → E` (`deskScale: 0.85` on Stage 3 & 11 preserved).
   - Arcade, Daily & Pass & Play: `A–E` non-repeating rotation (`pickRotationArena`).

---

## कौन-सी फ़ाइलें बदलीं / बनीं
- `sandbox/arena_core.js` (new)
- `sandbox/arena_presets.js` (new)
- `sandbox/arena_classroom.js` (modified facade)
- `sandbox/arena.html` (modified — A–E & PENS buttons)
- `sandbox/arena_sandbox.js` (modified — `disposeArena`, `ARENA_IDS`, `ALL` pens grid, memory readout)
- `sandbox/desk_adapter.js` (modified — 3 camera views, HUD camera toggle, match intro, stage mapping, rotation, `switchArena` disposal)
- `handoff/change_notes/2026-12-12_arenas-camera-intro-sandbox.md` (new)

**Zero Game Files Modified (`git diff main` confirms untouched):**  
`js/pens.js`, `js/rules.js`, `js/bot.js`, `js/progression.js`, `js/main.js`, `js/storage.js`, `js/desk.js`, `index.html`, `android/` — **all untouched.**

---

## Test Verification Outputs

### 1. Syntax, Forbidden Files & Offline Check
- `node --check` on `arena_core.js`, `arena_presets.js`, `arena_classroom.js`, `arena_sandbox.js`, `desk_adapter.js`: exit code `0` on all 5.
- External URLs / CDNs across `sandbox/*.js` & `sandbox/*.html`: none (sirf comment line in `arena.html:10`).
- Console / Page errors across all runs: `0`.

### 2. Physics A/B Test (`handoff/tools/arena_physics_ab.js`, `reynolds045` vs `trimax`)
| Shot | `index.html` (Old) | Arenas `A, B, C, D, E` (Sandbox) | Max Delta |
|---|---|---|---|
| Desk Collider | `[0.7, 0.03, 1]` | `[0.7, 0.03, 1]` (all 5) | `0.000 m` |
| `seedha halka` | `P: false, O: true`, `P=[0.0035, 0.0035, -0.1397]` | `P: false, O: true`, `P=[0.0035, 0.0035, -0.1398]` (all 5) | `0.01 cm` |
| `tez takkar` | `P: true, O: true` | `P: true, O: true` (all 5 identical) | `< 0.3 cm` |
| `kinaare se bahar` | `P: true, O: true` | `P: true, O: true` (all 5 identical) | `< 0.2 cm` |
| `khud girna` | `P: true, O: false`, `O=[0, 0.0055, -0.3]` | `P: true, O: false`, `O=[0, 0.0055, -0.3]` (all 5) | `0.000 cm` |

### 3. Build Time & GPU Memory Leak Checks (Headless Chromium `430×860`)
- Build times (`sandbox/game.html`): `A: 3000 ms` (cold first init), `B: 1816 ms`, `C: 1702 ms`, `D: 1729 ms`, `E: 1305 ms`.
- `sandbox/arena.html` 10× rebuild (`A`): `Before: geo 70, tex 36` → `After: geo 70, tex 36` (**0 leak**).
- `sandbox/game.html` 11-stage switch (`1..11 -> 1`): `Before: geo 68, tex 36` → `After: geo 66, tex 35` (**0 leak**).

### 4. Modes, Story Twists, Cameras & Intro Checks
- Story stages `1, 3 (small 0.85), 4 (boss), 5 (slippery), 6 (1 obstacle), 7 (60s timer), 8 (double_flick), 9 (sticky), 10 (D, 2 obstacles), 11 (E, final_boss 0.85)`: sabhi mapped arenas & twists verified; 3-round Stage 10 finish `matchOver: true`.
- Arcade (`['C','A','C']`), Daily (`['E','A','C']`), Pass & Play (`['A','B','D']`): `repeats: 0`.
- 3 Cameras × Portrait (`430×860`) & Landscape (`860×430`): raycast error `≤ 0.00033 m`, `top` view `cornersInView: true`, `setDeskScale(0.84)` verified, button `112×48 px` with zero overlap.
- Intro flyover: timer frozen at `02:45`, `allowP1: false`, bot deferred (`deferredBot: true`), tap-to-skip lands at camera preset without flicking pen, Round 2 / Restart do NOT replay intro, Pause freezes / Quit cancels cleanly.

---

## Claude Code Bug Testing / Audit & Next Steps (Before Step 8)
- [ ] **Claude Code Sandbox Bug Test & Audit** (`sandbox/arena.html` & `sandbox/game.html` par bug hunting, edge cases, `desk_adapter.js` & `arena_presets.js` review).
- [ ] **Real Android Phone Playtest (User Device):** Phone par LOW vs HIGH FPS (`>= 50 fps` target) aur real device build time (`<= 3s` ya loading spinner check) naapna.
- [ ] **Step 8 (Production Integration — sirf Gate 7B approval ke baad):**
  - `js/arena/` create karna, `js/desk.js`, `js/main.js` (LOW quality default, stage swaps, 3 cameras, match intro hooks), `js/storage.js` (`cameraView`, `introEnabled` migration), `js/i18n.js` strings, `?v=` cache-bust, aur `android/app/src/main/assets/` mirror + APK.
