# 📝 CHANGE NOTE: Ambience ka 8-second gap theek + arena.html mein BENCH button

**तारीख़:** 2026-12-12
**लिखा:** Claude Code
**Branch / Commit:** main (uncommitted, `747a1ff` ke baad)
**किस डिज़ाइन/डेटा से:** Redmi 6 Pro "test 2" (5 fps screenshots + 2 videos), Downloads

## Test 2 se kya pata chala
- **Naya arena LOW fps (pr 1):** A 16, B 13, C 15, D 19, E 16. Pichhle fix (kamre ki shadow hatana) se triangles
  84k → 44k hue, par fps **nahi badha**. Yaani bojh triangles ya shadow-map banane mein nahi, har pixel ke
  shader mein hai (shadow sampling / lights / env map / material — abhi pakka nahi).
- **Awaz atakna (dono videos):** match ke dauran background hum har **~8.2 s** par 0.15–0.5 s ke liye poori
  tarah band ho jata tha (asli game: 37.1, 45.3, 53.5, 92.2, 100.4, 108.5, 116.8, 125.0 s). Wajah: `<audio loop>`
  Android Chrome par har loop par gap chhodta hai; hamara hum 8 s ka loop hai.
- Menu/settings mein har tap par ab ek hi tick aata hai (video ke 0–37 s) — pichhla fix theek hai.

## क्या बदला
1. **`js/audio_manager.js`**: generated arena hum ab WebAudio `AudioBufferSourceNode` (loop) par bajta hai —
   bina gap ke. Naya `WebAudioLoop` class wahi cheezein deta hai jo pehle `<audio>` deta tha (volume, paused,
   play, pause), isliye `hud.js` aur baaki code waise hi chalta hai. Ducking ab 40 ms glide se (click nahi).
   Agar kabhi asli audio file (jaise bachchon ki awaz) lagegi, to wo pehle ki tarah `<audio>` se bajegi.
2. **`sandbox/arena.html` + `arena_sandbox.js`**: naya **BENCH** button. Dabane par NAYA LOW (jo arena chuna
   hai) 11 tarah se chalta hai, har ek 4 s, aur screen par sabka fps likh deta hai:
   abhi jaisa / shadow PCF / shadow BASIC / shadow sirf desk par / env map nahi / point lights nahi /
   lambert material / fog nahi / arena update band / shadow bilkul off / sab ek saath.
   Isse pata chalega ki kaunsi cheez phone ko dheema kar rahi hai — phir wahi theek karenge.
3. Cache-bust: `audio_manager.js?v=s2`, `sound.js?v=s2`, `main.js?v=c10`, `arena_sandbox.js?v=f4`;
   `sandbox/game.html` dobara banaya; Android copy (`index.html`, `main.js`, `audio_manager.js`, `sound.js`).

## कौन-सी फ़ाइलें बदलीं
- `js/audio_manager.js`, `js/sound.js`, `js/main.js` (sirf import version), `index.html` (+ Android copies)
- `sandbox/arena.html`, `sandbox/arena_sandbox.js`, `sandbox/game.html`
- Locked files nahi chhui.

## Antigravity क्या टेस्ट करे
- [ ] Phone par asli game mein 1 match: background hum ab **lagataar** ho, har 8 s par atke nahi. Video record karo.
- [ ] Pause karo → hum band; Resume → wapas aaye. Settings mein Crowd Ambience 0% → band.
- [ ] App ko background mein bhejo aur wapas lao → hum wapas aaye, double na ho.
- [ ] `sandbox/arena.html?pr=1` → **A** chuno → **BENCH** dabao → ~45 s ruko (phone mat chhuo) → screenshot.
      Phir **B** aur **D** ke liye bhi yahi (B sabse dheema, D sabse halka tha).

## पता है पर अभी बाकी
- Naya arena LOW abhi bhi 13–19 fps. BENCH ke nateeje aane ke baad asli fix.
- Hum ki awaz "ooo / gungunahat" jaisi lagti hai; bachchon ki awaz ke liye nayi audio file chahiye (Antigravity laaye).

## ठीक किए बग
- Phone report "sound comes in stutters" → ambience gap FIXED (phone par jaanch baaki).
