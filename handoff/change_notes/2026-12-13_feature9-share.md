# 📝 CHANGE NOTE: Reward plan feature 9: SHARE button (plan 14)

**तारीख़:** 2026-12-13
**लिखा:** Claude Code
**Branch / Commit:** balance/story-early-easy (uncommitted, user commits at the end)
**किस डिज़ाइन/डेटा से:** `REWARD_EXCITEMENT_PLAN.md` section 14

## क्या बदला
- Story match जीतने पर नया पेन, rank promotion या नया medal मिला हो, तो result card पर हरा **SHARE** बटन REMATCH के नीचे दिखता है।
  - प्राथमिकता: नया पेन > promotion > medal।
  - साधारण जीत, हार और 2P में बटन नहीं दिखता।
- बटन दबाने पर `js/share_card.js` एक 1080×1350 तस्वीर बनाता है, बिना किसी library के।
  - तस्वीर में: PEN FIGHT / DESK WARS, kicker (NEW PEN UNLOCKED / PROMOTED! / NEW MEDAL) और बड़ा headline।
  - साथ में पेन की फ़ोटो, पेन का नाम, "WON 3-1 VS <rival>", team badge और footer।
- **Policy:** खिलाड़ी का नाम, फ़ोटो या avatar कार्ड पर **नहीं** है। सिर्फ़ game की चीज़ें हैं (rival का नाम game का character है)।
- तस्वीर भेजने के तीन रास्ते:
  1. Android app में `window.AndroidShare.shareImage(base64, text)` से phone की share list खुलती है।
  2. Browser में `navigator.share({files})`।
  3. दोनों न हों तो `pen-fight.png` download होती है।
- Android:
  - `MainActivity` में `AndroidShare` (`@JavascriptInterface`) जोड़ा। यह फ़ाइल `cache/share/pen-fight.png` में लिखकर `FileProvider` से `ACTION_SEND image/png` + text भेजता है।
  - Manifest में provider जोड़ा (authority `${applicationId}.share`, exported=false)।
  - नई `res/xml/file_paths.xml` में सिर्फ़ `cache/share/` खुला है।
  - कोई नई permission नहीं, कोई नई dependency नहीं (`androidx.core` पहले से webkit के साथ आता है)।
- i18n में `share.*` (btn, k_pen, k_medal, sub_score, footer, text) तीनों भाषाओं में जोड़ा।

## कौन-सी फ़ाइलें बदलीं
- नई: `js/share_card.js`, `android/app/src/main/res/xml/file_paths.xml`
- `index.html`:
  - SHARE बटन और script tag।
  - versions: `match_result.js?v=sh1`, `i18n.js?v=r14`, `match_result.css?v=sh1`, `share_card.js?v=sh1`।
- `js/match_result.js`:
  - pen reveal के बाद `_newPen` आगे भेजा जाता है।
  - `state.share` payload बनता है और `matchResultController.share()` जोड़ा।
- `js/i18n.js`, `css/match_result.css` (`.rs-btn--share`)
- `android/app/src/main/java/com/deskduel/penfight/MainActivity.java`, `android/app/src/main/AndroidManifest.xml`
- ऊपर की सभी web फ़ाइलें `android/app/src/main/assets/` में copy कीं (cmp से जाँचा)।

## Claude ने browser में जाँचा
- [x] बटन: साधारण जीत पर छिपा, हार पर छिपा, नया पेन मिलने पर दिखा।
- [x] Payload: "NEW PEN UNLOCKED / NEW PEN! / butterflow / WON 3-0 VS …"।
- [x] Canvas 1080×1350 PNG सही बना: पेन फ़ोटो, नाम, team badge।
- [x] Android bridge का stub: PNG base64 (`iVBORw0K…`) और text पहुँचे।
- [x] Download fallback: `pen-fight.png` बना।
- [x] Console में कोई नई error नहीं।

## Antigravity क्या टेस्ट करे
- [ ] **Phone (APK):** नया पेन जीतो, फिर SHARE दबाओ। Share list खुले, WhatsApp पर तस्वीर और text पहुँचे।
- [ ] Share list cancel करने पर game ठीक रहे; back button result card पर लौटाए।
- [ ] Promotion वाली जीत पर SHARE में headline = rank का नाम हो। Medal वाली जीत पर medal का नाम हो।
- [ ] Hinglish/Hindi में बटन "SHARE KARO"/"शेयर करो" और तस्वीर के text सही दिखें।
- [ ] **Families policy दोबारा जाँचो:** इमेज share करना (सिर्फ़ game content, कोई personal data नहीं, कोई network नहीं, system share sheet) ठीक है? fetched_data में नतीजा लिखो।

## पता है पर अभी बाकी
- Android: `gradle --offline :app:compileDebugJavaWithJavac :app:processDebugMainManifest` सफल रहा। `MainActivity$AndroidShare.class` बनी, और merged manifest में provider `com.deskduel.penfight.share` है। APK बनाकर फ़ोन पर चलाना अभी बाकी है (user/Antigravity)।
- Pen Reveal screen पर अलग SHARE बटन नहीं रखा। Reveal के बाद result card पर SHARE आता है, ताकि reveal screen भीड़-भाड़ वाला न हो।

## ठीक किए बग
- कोई नहीं
