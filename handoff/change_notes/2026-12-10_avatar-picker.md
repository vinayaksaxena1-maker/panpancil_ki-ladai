# 📝 CHANGE NOTE: Avatar picker popup (dark comic + comic fighter avatars)

**तारीख़:** 2026-12-10
**लिखा:** Claude Code
**Branch / Commit:** ui/arcade-redesign (commit नहीं हुआ)
**किस डिज़ाइन/डेटा से:** Gully Manga Gauntlet tokens (Stitch में अलग avatar screen नहीं है)

## क्या बदला
- पुराना सफ़ेद notebook popup हटाया गया। उसमें "PRESET KHILADI SKETCHES", "APNE MAN SE PHOTO UPLOAD KARO" और Patrick Hand font थे।
- नया dark comic card आया। उसमें ये हैं:
  - Title: "CHOOSE YOUR FIGHTER", और 48px का close बटन।
  - **6 नए comic fighter avatars:** BLAZE, BOLT, BRAWLER, RAIDER, SKULL, INK MASTER।
    - ये local Material Symbols icon font से 160×160 JPEG में बनते हैं।
    - Upload की हुई photo की तरह save होते हैं: `avatar: 'custom'`, `avatarCustom` में image और `avatarFighter` में id।
    - इसलिए HUD, HQ, result और dossier बिना किसी बदलाव के इन्हें दिखाते हैं। कोई नई image file नहीं जोड़ी गई।
  - "SKETCH PORTRAITS": पुरानी दोनों photos (♂ / ♀), ताकि पुराने players का avatar न टूटे।
  - "UPLOAD YOUR PHOTO": "Stays on this phone only" के साथ।
- जो avatar अभी चुना हुआ है, उस पर mustard रंग और ✓ दिखता है (fighter, sketch या upload)।
- Sketch या upload चुनने पर `avatarFighter` साफ़ हो जाता है।
- नए i18n keys: `avatar.*` (english / hinglish / hindi)।

## कौन-सी फ़ाइलें बदलीं
- `index.html`: popup का markup, `FIGHTER_AVATARS`, `selectFighterAvatar`, `syncAvatarPicker`, और cache versions `gmg_av1`।
- `css/attendance.css`: `.av-*` styles जोड़े गए। पुराना notebook re-skin हटाया गया।
- `js/i18n.js`
- ऊपर की सभी फ़ाइलें `android/app/src/main/assets/` में copy की गईं।

## Antigravity क्या टेस्ट करे
- [ ] Sign-in पर avatar दबाएँ: popup खुले। बाहर दबाने पर और X दबाने पर बंद हो।
- [ ] हर fighter चुनें: sign-in, HQ और match HUD में वही icon वाला avatar दिखे। App बंद करके दोबारा खोलने पर भी वही रहे।
- [ ] Popup फिर खोलें: चुना हुआ tile ✓ के साथ दिखे।
- [ ] Sketch ♂ / ♀ चुनें: पुरानी photo वापस आए।
- [ ] Phone से photo upload करें (Android WebView file picker): photo दिखे और Upload वाली पट्टी चुनी हुई दिखे।
- [ ] Hindi में popup का सारा text बदल जाए।
- [ ] 360×800 पर पूरा popup दिखे और कुछ न कटे।

## पता है पर अभी बाकी
- दोनों sketch photos में बच्चे अब भी school uniform और classroom में हैं, और एक पर "विद्यार्थी" लिखा है। नए player का default avatar भी यही boy sketch है। इसके लिए नई art चाहिए, या default बदलकर किसी comic fighter को किया जा सकता है (user का फ़ैसला)।
