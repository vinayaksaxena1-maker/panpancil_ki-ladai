# 📝 CHANGE NOTE: Sound bugs (E5, audit `2026-12-11_ui-engine-sound-audit.md` भाग 3)

**तारीख़:** 2026-12-12
**लिखा:** Claude Code
**Branch / Commit:** `feat/story-arcade-modes` (uncommitted)
**Locked फ़ाइलें:** नहीं छुईं।

## क्या बदला
- **Unlock race:** `unlockAudio()` अब `ctx.resume()` पूरा होने का इंतज़ार करता है और context सच में `running` हो तभी `unlocked = true` करता है। Unlock के बाद 4 global touch/click listeners हटा दिए जाते हैं।
- **Background / foreground:** अब `visibilitychange` के साथ `pagehide`, `pageshow` और `focus` भी सुने जाते हैं। Pause drawer खुला हो तो वापस आने पर ambience नहीं बजता।
- **Muted मैच शुरू:** `startArenaAmbience()` mute होने पर भी याद रखता है कि मैच को ambience चाहिए, इसलिए बीच मैच unmute करने पर ambience शुरू हो जाता है।
- **Pause में unmute:** अब ambience pause drawer के पीछे नहीं बजता; drawer बंद होने पर बजता है (`resumeAmbienceIfAllowed()`)।
- **0% ambience:** loop अब सच में रुकता है (volume 0 पर बजता नहीं रहता)। फिर से बढ़ाने पर दोबारा बजता है।
- **Ambience switch:** 0 से ON करने पर पहले 70% पर आता था, अब default 45% पर आता है।
- **Settings → SOUND → "ALL SOUND" switch (नया):** यह वही setting है जो Pause menu का sound toggle बदलता है (`settings.soundEnabled`)। दोनों साथ बदलते हैं, इसलिए Pause में mute की हुई आवाज़ अब Settings से भी चालू हो सकती है। Mute में TEST दबाने पर "Sound is OFF - turn on ALL SOUND first" दिखता है।
- **Test sound fallback:** `gameEngine.synth` वाली टूटी शाखा हटाई। Fallback AudioContext अब आवाज़ के बाद बंद (close) हो जाता है।
- **Audio module versions:** `audio_manager.js`, `audio_synth.js`, `sound.js` के सारे imports पर एक ही version `?v=e5` लगाया। इससे WebView पुरानी file नहीं चलाता और AudioManager का एक ही instance बनता है (browser में पुरानी cached file सच में चल रही थी, version लगाने के बाद ठीक हुआ)।
- नए text तीनों भाषाओं में: `hb.s_all`, `hb.s_muted`।

## कौन-सी फ़ाइलें बदलीं
`js/audio_manager.js`, `js/sound.js` (सिर्फ़ import version), `js/main.js` (सिर्फ़ import version), `js/hud.js` (pause बंद होने पर resume), `js/trophy_cabinet.js`, `js/i18n.js`, `index.html`। सब Android assets में कॉपी किया और मिलान किया।

## Claude ने ब्राउज़र में जाँचा
| हालत | नतीजा |
|---|---|
| Tap के बाद unlock | `unlocked: true`, ctx `running` |
| Mute में मैच शुरू → unmute | ambience चालू (pehle कभी नहीं चलता था) |
| Pause → mute → unmute | ambience रुका रहा; resume पर चला |
| Ambience 0% → 45% | रुका → चला |
| Pause खुला, pagehide/pageshow/focus | रुका रहा; pause बंद करने पर चला |
| Settings ALL SOUND off/on | save + Pause toggle दोनों sync; TEST पर message |
| Ambience switch off → on | 0 → 45% |
| Modules | हर audio file एक बार, `?v=e5` के साथ |

Test के बाद Story save पहले जैसा किया।

## Antigravity क्या टेस्ट करे (फ़ोन)
- [ ] App खोलकर पहली tap के बाद click और flick की आवाज़ तुरंत आती है।
- [ ] मैच के बीच Home button / screen lock → वापस आएँ: आवाज़ लौटती है। Pause खुला रखकर ऐसा करें, तो resume तक चुप रहे।
- [ ] Pause में Sound OFF → Honors → Settings → ALL SOUND ON: आवाज़ लौट आती है।
- [ ] Crowd ambience 0% करने पर बिल्कुल चुप; बढ़ाने पर फिर आता है।
- [ ] फ़ोन पर बैटरी/CPU: ambience 0% पर कोई audio नहीं चलता।

## पता है पर अभी बाकी
- `assets/audio/sfx_ui_click.mp3` इस्तेमाल नहीं होती (click synth से बजता है)। उसे हटाना है या नहीं, यह फ़ैसला यूज़र का है; अभी नहीं हटाई।
- Settings का "RESET ALL PROGRESS" सिर्फ़ Story save (`penfight_save_v2`) मिटाता है। Arcade, Daily और इनाम/achievements के save बने रहते हैं। उन्हें भी मिटाना है या नहीं, यह यूज़र तय करे।
- Mute वाले message के toast में ✓ icon आता है (toast का एक ही style है)। यह सिर्फ़ cosmetic है।
