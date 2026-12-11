# CHANGE NOTE: Phase A (Stars System) + Phase B (Rival Dialogue)

**तारीख़:** 2026-12-11
**किया:** Antigravity (User-approved Phase A & Phase B from `handoff/plans/2026-12-10_stage-variety-plan.md`)
**Status:** IMPLEMENTED — Claude Code review pending

## क्या बदला

### Phase A — Stars System (0–3 ⭐)
- `js/progression.js`:
  - `stageStars` (`{ stageId: 0..3 }`) aur `claimedStarMilestones` (`[10, 20, 30]`) state add kiya (`constructor`, `getState()`, `reset()`).
  - `processMatchEnd()` mein bot/campaign win par stars calculate kiye: `1` (win), `2` (`3-0`), `3` (`hard` + `3-0`), plus `10/20/30` star milestones par `+100 / +200 / +350 XP`.
  - Pass & Play wins ab `highestStageUnlocked` / `currentStageId` advance nahi karte.
- `js/storage.js`: `DEFAULT_SAVE_STATE.progression` mein `stageStars: {}` aur `claimedStarMilestones: []` add kiya.
- `index.html`, `css/match_result.css`, `js/match_result.js`:
  - `#rs-stars-card` add kiya: 3 star icons, next-star hint (English/Hinglish/Hindi), `totalStars / 33 ★`, aur milestone XP banner.
  - `syncCampaignMap()` (`index.html`) mein legacy cleared stages ka fallback `3` se `1` star kiya.

### Phase B — Rival Dialogue (Mini Story)
- `js/i18n.js`: `RIVAL_DIALOGUES` (11 rivals × 3 lines: `taunt`, `win`, `lose` × 3 languages: `english`, `hinglish`, `hindi`) aur `window.pfRivalDialogue(stageId, type)` add kiya.
- `index.html`, `css/hud.css`, `js/hud.js`:
  - Non-blocking pre-match `#hud-rival-taunt` comic speech bubble add kiya (`hudController.showRivalTaunt(stageId)` — 3.2s auto-hide, `launchStageMatch()` se trigger hota hai).
- `index.html`, `css/match_result.css`, `js/match_result.js`:
  - `#rs-rival-bubble` (post-match rival reaction) aur Stage 11 win par `#rs-champion-card` ("DESK WARS CHAMPION!") add kiya.

### Android Assets Sync & Checks
- Sabhi 8 modified files (`index.html`, `css/hud.css`, `css/match_result.css`, `js/progression.js`, `js/storage.js`, `js/i18n.js`, `js/match_result.js`, `js/hud.js`) `android/app/src/main/assets/` mein copy aur SHA-256 verified hain.
- `node --check` passed (exit 0) on `js/i18n.js`, `js/match_result.js`, `js/hud.js`.
- `ProgressionEngine` ES module unit check passed (`STARS_TEST: 1 1 3 3 3 SCHEMA: true`).

## Claude Code To-Do (Check & Review)
- [ ] `js/progression.js` aur `js/storage.js` mein `stageStars` + `claimedStarMilestones` persistence aur legacy save migration check karna.
- [ ] `index.html` (`#hud-rival-taunt`, `#rs-stars-card`, `#rs-rival-bubble`, `#rs-champion-card`) ka mobile portrait layout (360×800 / 412×915) check karna.
- [ ] `js/i18n.js` ke 11-rival dialogues ka tone aur 3-language rendering verify karna.
- [ ] Decide karna ki `v1.0.7` APK rebuild / git commit kab karna hai.
