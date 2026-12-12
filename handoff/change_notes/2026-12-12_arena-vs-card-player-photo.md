# 📝 CHANGE NOTE: Arena (VS BOT) card par player ki photo

**तारीख़:** 2026-12-12
**लिखा:** Claude Code
**Branch / Commit:** main (uncommitted)
**किस डिज़ाइन/डेटा से:** User ka screenshot: Story → ARENA screen par P1 card mein photo nahi

## क्या बदला
- Story → ARENA (Desk Showdown) mein P1 card par pehle hamesha ek hara squiggle icon dikhta tha, player ki photo nahi.
- Bot (P2) ki photo aati thi, P1 ki nahi aati thi.
- Ab VS BOT mein P1 card par player ka apna avatar dikhta hai, wahi jo Home/HUD par hai:
  - agar custom photo hai to `profile.avatarCustom`;
  - warna default fighter.
- Agar photo load na ho to wapas squiggle icon aata hai.
- PASS & PLAY mein P1 ka sada icon pehle jaisa hai.

## कौन-सी फ़ाइलें बदलीं
- `index.html` (`renderSetupCards`)
- Android copy: `android/app/src/main/assets/index.html`
- `sandbox/game.html` dobara banaya

## Antigravity क्या टेस्ट करे
- [ ] Story → neeche ARENA tab → VS BOT: P1 card par apni avatar photo
- [ ] Profile mein avatar badlo (fighter ya apni photo) → ARENA par wahi photo
- [ ] PASS & PLAY tab: P1 par icon, P2 par icon (pehle jaisa)
- [ ] Main game (`/`) aur `sandbox/game.html` dono mein
