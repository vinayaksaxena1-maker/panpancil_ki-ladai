# 📝 CHANGE NOTE: Result card par galat NEXT LEVEL button

**तारीख़:** 2026-12-12
**लिखा:** Claude Code
**Branch / Commit:** main (uncommitted)
**किस डिज़ाइन/डेटा से:** User ka Test 4 video (Redmi): Daily jeetne ke baad NEXT LEVEL dabane par kuch nahi hota

## क्या बदला
- Bug ki wajah:
  - `css/arcade.css` mein `.arc-btn { display: flex !important }` hai;
  - JS jab NEXT LEVEL ko `style.display = 'none'` se chhupata tha, to CSS jeet jaati thi aur button dikhta rehta tha;
  - dabane par kuch nahi hota tha, kyunki agla level hai hi nahi.
- Ye bug asli game mein bhi tha, sirf sandbox mein nahi. Teen jagah dikhta tha:
  - Daily Challenge mein (jeet ho ya haar);
  - Arcade level haarne par;
  - Arcade level 20 jeetne par.
- Fix:
  - JS ab button par `hidden` lagata hai;
  - CSS mein `.arc-btn[hidden] { display: none !important; }` joda.
- Daily Challenge design se din mein ek hi match hai. Uske result par ab sirf RETRY aur HOME dikhte hain.

## कौन-सी फ़ाइलें बदलीं
- `js/arcade.js` (`?v=c4`), `css/arcade.css` (`?v=e5`), `index.html`
- `sandbox/game.html` dobara banaya
- Android copy: `index.html`, `js/arcade.js`, `css/arcade.css`

## Antigravity क्या टेस्ट करे
- [ ] Daily Challenge jeeto ya haaro: result card par NEXT LEVEL nahi, sirf RETRY + HOME
- [ ] Arcade level haaro: NEXT LEVEL nahi dikhe
- [ ] Arcade level jeeto: NEXT LEVEL dikhe aur agla level khule
- [ ] Main game (`/`) aur `sandbox/game.html` dono mein

## ठीक किए बग
- User report (Test 4 video): Daily mein "next stage me nahi jata" → FIXED
