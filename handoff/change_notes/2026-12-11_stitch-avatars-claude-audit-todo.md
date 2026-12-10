# To-Do List & Change Summary — Stitch Player & Rival Avatars (For Claude Bug Audit)

**Date:** 2026-12-11  
**Scope:** Replaced procedural Material-Symbol canvas badges with Stitch-generated `320x320` JPEG portraits for all **6 Player Fighters** and **11 Gauntlet Rivals**, and synced changes to `android/app/src/main/assets/`.

---

## 1. What Was Changed (Exact File Inventory)

### A. New Image Assets (`320x320` JPEG)
- **Player Fighters (`assets/fighters/` & `android/app/src/main/assets/assets/fighters/`)**:
  - `blaze.jpg`
  - `bolt.jpg`
  - `brawler.jpg`
  - `raider.jpg`
  - `skull.jpg`
  - `inkmaster.jpg`
- **Opponent / Rivals (`assets/opponents/` & `android/app/src/main/assets/assets/opponents/`)**:
  - `stage_01.jpg` (BUNTY) through `stage_11.jpg` (DEV) — 11 files total.

### B. Modified Code & Styles (Root + `android/app/src/main/assets/` Mirror)
1. **`js/avatars.js`**
   - Added `FIGHTER_PATHS` mapping the 6 fighter IDs (`blaze`, `bolt`, `brawler`, `raider`, `skull`, `inkmaster`) to `./assets/fighters/<id>.jpg`.
   - Added `window.pfFighterAvatar(id)` and updated `window.pfDefaultAvatar()` to return `./assets/fighters/blaze.jpg`.
   - Updated `window.pfRivalAvatar(stage)` to return `./assets/opponents/stage_XX.jpg` (clamped 1–11).
   - Updated `migrateSave()` to upgrade legacy `'boy'` / `'girl'` saves AND old `avatarFighter` canvas-badge saves (`data:image/...`) to the new `./assets/fighters/<id>.jpg` paths, while leaving user-uploaded custom photos (`avatar: 'custom'` with no `avatarFighter`) untouched.
   - Replaced async canvas badge drawing in `window.pfAvatarsReady` with `Promise.resolve()`.
2. **`index.html`**
   - Updated `#av-fighter-grid` (lines 572–579) from `<span class="av-tile__art"><span class="pf-icon">...` to `<span class="av-tile__art av-tile__art--img"><img src="./assets/fighters/<id>.jpg" ...></span>`.
   - Updated `FIGHTER_AVATARS` and `window.selectFighterAvatar(id)` (lines 2457–2483) to apply and persist the `./assets/fighters/<id>.jpg` path directly instead of drawing a 160x160 canvas JPEG.
3. **`css/attendance.css`**
   - Added `.av-tile__art--img img { width: 100%; height: 100%; object-fit: cover; object-position: center top; display: block; }` (line 449).

### C. Untouched / Preview-Only (NOT in Code)
- Stitch Project `12791464834414268127` (`Pen Fight: Desk Wars — Arena Theme Preview`) has Arena Match Setup (`db1ac768e1ac4f08a7ec7e18926b289b`) and Battle Arena HUD (`8ac46fa8f03047fb8706dd600aa4c256`) previews — **not applied** to `index.html` or `css/`.

---

## 2. Claude Bug-Audit To-Do Checklist

- [ ] **Syntax & Dead Code Check (`js/avatars.js`)**: Verify `js/avatars.js` parses cleanly (no runtime/syntax errors) and check whether leftover `RIVAL_LOOKS` / `drawBadge` / `window.pfDrawBadge` should stay as dead/compat code or be cleaned up.
- [ ] **`migrateSave()` Edge Cases (`js/avatars.js`)**:
  - [ ] Test old save with `profile.avatar === 'boy'` or `'girl'` -> migrates to `blaze` / `inkmaster` `.jpg`.
  - [ ] Test existing save with `profile.avatar === 'custom'`, `profile.avatarFighter === 'bolt'`, and `profile.avatarCustom === 'data:image/jpeg;base64,...'` -> upgrades to `./assets/fighters/bolt.jpg`.
  - [ ] Test user-uploaded photo (`profile.avatar === 'custom'`, no `avatarFighter`) -> must NOT be overwritten.
- [ ] **Image Loading & Fallback (`index.html`, `js/hud.js`, `js/avatars.js`)**:
  - [ ] Verify `refreshImages()` replaces `BLANK` / `PLACEHOLDER` on all `<img data-pf-ph="player">` and `<img data-rival-stage="...">` elements across Splash, HQ, Match Setup, Battle HUD, Match Result, Gauntlet Map, and Fighter/Rival Dossiers.
  - [ ] Verify `onerror="this.style.visibility='hidden'"` does not leave hidden avatars if images load after `DOMContentLoaded`.
  - [ ] Verify Pass & Play / Quick Duel (`isPP` or `p2.avatar === false`) still shows the `sports_kabaddi` fallback icon cleanly without broken `<img>` tags.
- [ ] **Fighter Picker UI & Persistence (`index.html`, `css/attendance.css`)**:
  - [ ] Open `#avatar-picker-modal`, tap all 6 tiles (`BLAZE`, `BOLT`, `BRAWLER`, `RAIDER`, `SKULL`, `INK MASTER`), verify `.is-on` active state, portrait framing (`object-position: center top`), and persistence after reload.
- [ ] **Android Asset Parity**:
  - [ ] Confirm `android/app/src/main/assets/` matches root `assets/fighters/`, `assets/opponents/`, `js/avatars.js`, `index.html`, and `css/attendance.css` 1:1 before APK build.
