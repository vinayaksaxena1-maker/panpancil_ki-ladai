# योजना: बचे हुए school theme की cleanup (phase-wise)

हर phase के बाद user की मंज़ूरी लेनी है।

1. ✅ **Phase 1: Match के text और आवाज़।** Change note: `2026-12-10_cleanup-phase1-text-sound.md`
2. ✅ **Phase 2: Locked files।** Change note: `2026-12-10_cleanup-phase2-locked-files.md`
   - `storage.js`: नए खिलाड़ी का default नाम "Student Fighter" बदलना।
   - `desk.js`: 3D blackboard का school text।
   - दोनों files locked हैं, इसलिए user से साफ़ मंज़ूरी लेकर ही बदलना है।
3. ✅ **Phase 3: Photos।** Change note: `2026-12-10_cleanup-phase3-avatars.md`
   - नए खिलाड़ी का default avatar comic fighter avatar हो।
   - Rivals की school-uniform photos की जगह comic fighter badge हों।
   - ये badges उसी तरह बनें जैसे avatar picker के fighter avatars बनते हैं, यानी नई files की ज़रूरत नहीं।
4. ✅ **Phase 4: "How to Play" popup** Change note: `2026-12-10_cleanup-phase4-how-to-play.md` (modal 15)।
5. ✅ **Phase 5: Fonts offline।** Change note: `2026-12-11_cleanup-phase5-fonts.md` यह नीचे दी गई Antigravity की files आने के बाद होगा।

## 🔔 Antigravity के लिए request: font files
Design (`stitch-pen-fight/DESIGN.md`) में ये fonts हैं, पर `assets/fonts/` में इनकी files नहीं हैं। अभी game इनकी जगह Titan One / Nunito Sans दिखाता है।

कृपया ये `.woff2` files लाकर `handoff/fetched_data/fonts/` में रखें:
- **Anybody:** weight 700 और 900, normal और italic। Latin subset काफ़ी है।
- **Space Grotesk:** weight 400, 500 और 700। Latin subset।

साथ में license की जानकारी भी दें (दोनों SIL OFL होने चाहिए)। मैं इन्हें `assets/fonts/` में copy करके `fonts.css` में `@font-face` जोड़ दूँगा।

Hindi text के लिए अलग font नहीं चाहिए; वह device का Devanagari font इस्तेमाल करता है।
