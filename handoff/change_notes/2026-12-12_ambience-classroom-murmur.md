# 📝 CHANGE NOTE: Crowd ambience phone par sunai nahi deti thi → bachchon ki bhanbhanahat

**तारीख़:** 2026-12-12
**लिखा:** Claude Code
**Branch / Commit:** main (uncommitted)
**किस डिज़ाइन/डेटा से:** User report: Settings mein CROWD AMBIENCE on karne par bhi match mein background awaaz nahi

## क्या बदला
- Jaanch:
  - Ambience match mein chal rahi thi (WebAudioLoop, volume 0.18);
  - lekin wo ek gehri "hum" thi, jiski 99% energy 300 Hz se neeche thi;
  - phone ke speaker itni gehri awaaz nahi bajate, isliye phone par sunai hi nahi deti thi.
- Nayi loop (8 s, seamless, code se offline):
  - 14 "bachchon ki awaazein" (210–330 Hz pitch) jo baari-baari se vowel jaisi sound karti hain, thodi room hiss ke saath;
  - mil kar classroom ki halki bhanbhanahat lagti hai;
  - 73% energy ab 300–3500 Hz mein hai (bolne wali range);
  - 250 Hz se neeche ki awaaz kaat di.
- Volume factor 0.4 → 0.6. Default 45% slider par gain 0.27 hai.
- Loop app khulte hi khaali samay mein ban jaati hai (`requestIdleCallback`), taaki match ke start par jhatka na aaye. Desktop par isme ~190 ms lagte hain.
- Settings ka toggle pehle se theek tha:
  - match ke dauran off karo to band, on karo to wapas.
  - Menu/settings screen par ambience nahi bajti; ye design se sirf match ke dauran bajti hai.
- Sunne ke liye preview file: `handoff/audio_preview/classroom_murmur_24s.wav` (user ne 2026-12-12 ko sun kar theek bataya)

## कौन-सी फ़ाइलें बदलीं
- `js/audio_manager.js` (`?v=s4`)
- `js/sound.js` (`?v=s4`)
- `js/main.js` (`?v=c12`)
- `index.html`
- Android copy: upar ki chaaron files
- `sandbox/game.html` dobara banaya

## Antigravity क्या टेस्ट करे
- [ ] Redmi/Samsung phone speaker par match shuru karo: halki classroom bhanbhanahat sunai de
- [ ] Shot, knockout aur cheer/boo ke waqt ambience dheemi ho (ducking), phir wapas aaye
- [ ] Har ~8 s par koi jhatka ya gap na ho
- [ ] Pause menu, Settings toggle OFF, aur ALL SOUND off par turant band ho
- [ ] Match start par game atke nahi (pehla match)
- [ ] Awaaz bahut tez ya chubhne wali na lage (zarurat ho to slider kam karke dekho)

## पता है पर अभी बाकी
- Ye synthesized murmur hai, asli recording nahi. Asli bachchon ki recording chahiye to Antigravity ek offline, free-license file laaye; tab wo `arena_ambience.src` mein lag jaayegi.

## Update: ambience sirf match ke dauran (user report)
- Problem: Daily/Arcade ke result card par aur kuch aur raaston par (Gauntlet warmup khatam → map, HQ/Trophy, setup screen) ambience band nahi hoti thi, isliye lagta tha poore game mein baj rahi hai.
- Fix: `js/hud.js` (`?v=c5`) mein `hudController.hide()` ab `AudioManager.stopArenaAmbience()` bhi chalata hai. Match ki screen (HUD) chhupi, to awaaz bhi band. Har match start par awaaz phir se shuru hoti hai.
- Browser jaanch, sab PASS:
  - Daily, Arcade aur Story match mein awaaz chalti hai.
  - Result card par band ho jaati hai.
  - RETRY karne par wapas chalti hai.
  - Home aur map par band rehti hai.
  - Pause karne par band, Resume karne par chalu.
- Files: `js/hud.js`, `index.html`, Android copy, `sandbox/game.html`

### Antigravity test
- [ ] Daily aur Arcade ke result card par awaaz band ho jaaye
- [ ] Story: jeet/haar ke card par band ho, aur REMATCH par wapas aaye
- [ ] Gauntlet WARMUP ke baad map par band rahe
- [ ] Home, HQ, Settings aur Arena tab par koi ambience na ho

## Update 2026-12-13: bhanbhanahat band (Test 5)
- User ne Test 5 mein kaha ki ye awaaz bahut kharab lagti hai, isliye ise band kar diya.
- Abhi match bina background awaaz ke chalega. Shot, hit, cheer aur boo pehle jaise bajte rahenge.
- `js/audio_manager.js` (`?v=s5`):
  - `GENERATED_AMBIENCE = false`, isliye `startArenaAmbience()` koi generated loop nahi banata;
  - app khulte hi loop banana (idle prebuild) bhi hata diya.
- Generator ka code abhi rakha hai; music files lagne ke baad hata denge.
- Agla kadam: `handoff/plans/2026-12-13_arena-music-request.md` (Antigravity arena music laayega).
- Versions: `sound.js?v=s5`, `main.js?v=c13`. Android copy aur `sandbox/game.html` bhi update.
- Browser jaanch: Story match mein ambience object nahi bana; console mein koi naya error nahi.

### Antigravity test
- [ ] Match mein koi background bhanbhanahat na ho
- [ ] Pen ki awaaz, hit, cheer aur boo theek bajein
- [ ] Settings ka ambience toggle dabane se kuch na toote
