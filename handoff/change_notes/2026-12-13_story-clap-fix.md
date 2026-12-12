# 📝 CHANGE NOTE: Story stage clear पर ताली (cheer) कभी बजती, कभी नहीं — ठीक किया

**तारीख़:** 2026-12-13
**लिखा:** Claude Code
**Branch / Commit:** `fix/story-clap` (अभी commit नहीं हुआ)
**किस डिज़ाइन/डेटा से:** यूज़र के फ़ोन टेस्ट की शिकायत: "clapping after a stage clear is inconsistent"

## वजह
- ताली की फ़ाइल `cheer.mp3` 20 सेकंड लंबी है (246 KB)। Boo की फ़ाइल `boo.mp3` 5 सेकंड की है।
- दोनों HTML `<audio>` से बजती थीं, और हर बार `currentTime = 0` करके शुरू से चलाई जाती थीं।
- फ़ोन पर यह seek/buffer ~0.5–1 सेकंड ले सकता है।
- उधर 2.5 सेकंड बाद fade-out का timer पहले से चल रहा होता है।
- इसलिए ताली कभी पूरी सुनाई देती थी, कभी कटी हुई, और कभी बिलकुल नहीं।
- Desktop browser पर यह दिक्कत repro नहीं हुई। Log में तीनों round में `<audio>` से cheer बजी।

## क्या बदला
- पहले टैप पर, जब audio unlock होता है, cheer और boo एक बार decode करके WebAudio buffer में रख ली जाती हैं।
- Round या match जीतने पर ताली उसी buffer से **तुरंत** बजती है।
- ताली 2.5s पूरी आवाज़ में बजती है, फिर 0.6s में fade होती है। यह समय audio clock पर चलता है, JS timer पर नहीं।
- अगला round, pause, quit या background होने पर ताली पहले की तरह रुकती है (`stopResultSounds`)।
- SFX volume और sound OFF पहले जैसे काम करते हैं।
- अगर decode न हो पाए (पुराना फ़ोन या fetch fail), तो पुराना `<audio>` वाला तरीका fallback की तरह चलता है।
- Arcade और Daily में भी यही नया तरीका लगता है, क्योंकि वही function इस्तेमाल होता है।

## कौन-सी फ़ाइलें बदलीं
- `js/audio_manager.js`:
  - नए functions: `_preloadResultClips`, `_loadClip`, `_playResultClip`।
  - `playRoundWin` / `playRoundLoss` पहले buffer से बजाते हैं, न हो सके तो पुराना तरीका।
  - `stopResultSounds` buffer वाली ताली भी रोकता है।
- Version bump: `audio_manager.js?v=s6` (`index.html` और `js/sound.js` में), `sound.js?v=s6` (`js/main.js` में), और `main.js?v=c20`।
- Android copy भी अपडेट की गई।
- Android ऐप `https://appassets.androidplatform.net` से चलता है, इसलिए वहाँ `fetch` काम करता है।
- `pens.js`, `rules.js`, `bot.js`, `progression.js`, `desk.js` और `storage.js` में कोई बदलाव **नहीं** किया।

## ब्राउज़र में जाँचा
- Story stage 1 में 3-0 से जीत: तीनों ताली WebAudio से बजीं (0.83s, 4.1s, 7.45s पर)। कोई `<audio>` play नहीं हुआ, और ख़त्म होने पर सब साफ़ हुआ (active 0)।
- Boo (5s) बजा। Pause पर ताली रुकी। तुरंत stop (0ms) भी काम किया।
- SFX volume 40% पर gain 0.4 रहा। Sound OFF होने पर कुछ नहीं बजा।
- कोई console error नहीं आई।

## Antigravity क्या टेस्ट करे (फ़ोन पर)
- [ ] Story के 3–4 stage लगातार जीतें। **हर** stage clear पर ताली साफ़ सुनाई दे और ~3 सेकंड बाद धीरे बंद हो।
- [ ] हर round जीतने पर ताली तुरंत बजे, और round हारने पर boo।
- [ ] ताली के बीच pause दबाएँ: ताली रुके।
- [ ] ताली के बीच ऐप background में डालें: ताली रुके।
- [ ] Settings में SFX volume कम करें: ताली भी धीमी हो। Sound OFF करें: ताली न बजे।
- [ ] Arcade और Daily में भी ताली/boo ठीक रहे।
- [ ] ऐप खोलकर **पहला** टैप करने के तुरंत बाद मैच जीतें। पहली ताली भी बजे (decode में ~0.1s लगता है, उससे पहले पुराना तरीका चलेगा)।

## पता है पर अभी बाकी
- Arena music: Antigravity की फ़ाइलों का इंतज़ार है।
- HQ / Gauntlet cards पर bot pen की फोटो।

## ठीक किए बग
- यूज़र की शिकायत: "Story: clapping after a stage clear is inconsistent" → FIXED (फ़ोन पर पक्का होना बाकी है)।
