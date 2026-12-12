# 🎵 REQUEST (Antigravity ke liye): Arena music files — "Bench Beat" + stage-wise + heartbeat

**Tarikh:** 2026-12-13
**Likha:** Claude Code
**User ne chuna:** idea 1 + 3 + 4 (Claude ki salah)
**Kyon:** Test 5 mein user ne bataya ki code se bani "classroom bhanbhanahat" bahut kharab lagti hai. Use hata kar game ki theme wala music lagana hai.

## Kya chahiye (kul 7 files)

| # | File naam (`handoff/fetched_data/audio/` mein rakhna) | Kahan bajegi | Kaisi awaaz |
|---|---|---|---|
| 1 | `music_a_class7.ogg` | Arena A, Class 7 (stage 1–3) | Halki **bench beat**: haath se desk thapthapana, pen ki tick. Dheemi (~90 BPM). |
| 2 | `music_b_lunch.ogg` | Arena B, lunch break (stage 4–6) | Wahi bench beat, thodi tez aur masti wali (~105 BPM). |
| 3 | `music_c_class8.ogg` | Arena C, Class 8 (stage 7–9) | Bench beat ke saath ek chhoti tune (xylophone, ukulele ya whistle) (~115 BPM). |
| 4 | `music_d_corridor.ogg` | Arena D, staff-room corridor (stage 10) | Dheemi, "sneaky" beat: pizzicato ya tick-tock, jaise pakde na jaayein. |
| 5 | `music_e_final.ogg` | Arena E, school hall final (stage 11) | **Dhol/tasha** energetic loop. Bachchon ka "ooo" chant ya taaliyan ho to aur achha. |
| 6 | `sfx_heartbeat.ogg` | Aakhri turn / timer kam | "Dhak-dhak" dil ki dhadkan, 1–2 s, jise loop kiya ja sake. |
| 7 | (optional) `music_menu.ogg` | Abhi nahi lagegi | Sirf agar koi achhi mil jaaye. Default mein menu shaant rahega. |

Arcade, Daily aur Pass & Play wahi arena wali music use karenge (A–E rotation ke saath).

## Zaroori shartein
- **License:** sirf **CC0 / Public Domain**, ya aisi license jo commercial game mein bina credit ke chale. Har file ke saath source URL, license aur author `handoff/fetched_data/audio/SOURCES.md` mein likhna.
- **Offline:** file `assets/` mein bundled hogi, koi stream ya CDN nahi.
- **Loop:** 15–40 second, **seamless loop** (start aur end jud jaayein, koi click ya gap na ho). Fade-in ya fade-out wali file nahi chahiye.
- **Size:** har file ≤ 400 KB, kul ≤ 2 MB. Mono, 44.1 kHz ya 22.05 kHz, OGG (ya MP3 agar OGG na mile).
- **Phone speaker:** awaaz mid-range mein honi chahiye (bass-heavy nahi), warna phone par sunai nahi degi. Ye pichhli galti thi.
- **Bina vocals ke:** koi gaana ya bol nahi (chant/taali chalegi).
- **Bacchon ke liye safe:** koi darawni ya hinsak awaaz nahi.
- **Copyright:** kisi film, gaane ya doosre game ki tune nahi.

## Har file ke liye ek line SOURCES.md mein
```
music_a_class7.ogg | <title> | <author> | <license> | <source URL> | loop OK? haan/nahi | size
```

## Files aane ke baad Claude kya karega
1. Files ko `assets/audio/` mein copy karega (aur Android copy).
2. `js/audio_manager.js`:
   - har arena ke liye apni music;
   - code se bani bhanbhanahat hata dega;
   - shot, knockout aur cheer ke waqt music dheemi ho jaayegi (ducking pehle se hai).
3. Heartbeat: timer ke aakhri ~10 s mein, ya jab dono taraf aakhri pen bacha ho, music dheemi ho jaayegi aur dhak-dhak bajegi.
4. Settings: "CROWD AMBIENCE" ka naam **"MUSIC"** ho jaayega (slider aur toggle wahi rahenge).
5. Pehle sandbox (`sandbox/game.html`) mein, user ke sunne aur haan bolne ke baad hi asli game mein.

## Abhi ke liye
Jab tak files nahi aati, purani bhanbhanahat game mein rahegi (jaisi abhi hai), lekin sirf match ke dauran. User chahe to Claude use turant band kar sakta hai.
