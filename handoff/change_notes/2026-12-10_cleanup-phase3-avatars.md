# 📝 CHANGE NOTE: School cleanup — Phase 3 (school photos → comic fighter avatars)

**तारीख़:** 2026-12-10
**लिखा:** Claude Code
**Branch / Commit:** ui/arcade-redesign (commit नहीं हुआ)

## क्या बदला
- **नई file `js/avatars.js`:** यह `<head>` में सबसे पहले load होती है।
  - Game खुद, offline, local Material Symbols font से comic avatars बनाता है।
  - कोई नई image file नहीं जोड़ी गई।
- **Rivals:** 11 rivals की school-uniform photos (`assets/opponents/stage_XX.jpg`) की जगह अब हर rival का अपना comic badge है।
  - हर badge में अलग रंग, अलग icon और stage नंबर का टैग है। उदाहरण: BUNTY 😄 teal, FARHAN speed (mustard), DEV crown (final boss)।
  - ये badges हर जगह दिखते हैं: Gauntlet, Match Setup, HUD, Result screen और Rival Intel।
- **Player:**
  - नए खिलाड़ी का default avatar अब **BLAZE** fighter है (आग वाला comic avatar)।
  - पुराने saves में जिनका avatar school sketch था ('boy' / 'girl') या कुछ चुना ही नहीं था, उनका avatar अपने-आप comic fighter बन जाता है: boy → BLAZE, girl → INK MASTER।
  - जिसने अपनी photo upload की है या कोई fighter चुना है, उसका avatar नहीं बदलता।
- **Avatar picker:** "SKETCH PORTRAITS" वाला हिस्सा (school uniform की 2 photos) हटा दिया। अब picker में 6 comic fighters और "UPLOAD YOUR PHOTO" हैं।
- **Sign-up:** "JOIN THE FIGHT" दबाने पर avatar वापस 'boy' नहीं होता।
- `index.html`, `js/hud.js` और `js/match_result.js` में `student_avatar*.jpg` और `opponents/stage_XX.jpg` का एक भी इस्तेमाल नहीं बचा।
- Cache versions: `avatars.js`, `hud.js`, `match_result.js` और `main.js` अब `?v=gmg_p3` हैं।
- पुरानी photo files (`assets/student_avatar*.jpg`, `assets/opponents/`, `assets/opponent_monitor.jpg`) अब कहीं इस्तेमाल नहीं होतीं। User की मंज़ूरी मिलने पर इन्हें हटाकर APK छोटा किया जा सकता है।

## Antigravity क्या टेस्ट करे
- [ ] नया खिलाड़ी (save मिटाकर): sign-up और HQ पर BLAZE avatar दिखे, school sketch नहीं।
- [ ] Avatar picker में सिर्फ़ 6 fighters और upload दिखें। हर fighter चुनने पर HQ पर वही दिखे।
- [ ] Gauntlet में हर stage के rival का अलग comic badge दिखे। Match Setup, HUD, Result और Rival Intel में भी वही badge दिखे।
- [ ] Pass & Play में P2 का icon वैसा ही रहे।
- [ ] Android WebView: पहली बार app खुलने पर avatars कुछ पल में दिख जाएँ और कोई ख़ाली box न रहे।

## ⚠️ मिला हुआ पुराना bug (इस phase से पहले का)
`js/storage.js` (locked) का `_sanitizeAndMigrate()` profile की सिर्फ़ 3 चीज़ें रखता है: `name`, `selectedPlayerPen` और `selectedOpponentPen`।

Match शुरू होने पर game (`changePen` से) `storage.save()` करता है। उस समय ये चीज़ें save से मिट जाती हैं:
- **avatar, avatarCustom, avatarFighter:** चुना हुआ fighter या upload की गई photo match के बाद गायब हो जाती है।
- **house:** team हमेशा BLAZE हो जाती है।
- **schoolName:** crew का नाम मिट जाता है।
- **schoolMedium:** इसकी वजह से अगली बार app खोलने पर sign-up screen फिर से दिखता है।

User के अपने save में भी यही हुआ है।

Fix छोटा है: sanitize करते समय profile की बाकी चीज़ें भी रखी जाएँ। पर `storage.js` locked है, इसलिए यह user की मंज़ूरी के बाद ही होगा।
