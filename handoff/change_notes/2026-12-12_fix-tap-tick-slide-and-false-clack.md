# 📝 CHANGE NOTE: बिना वजह "tak/tik" वाली आवाज़ें ठीक कीं

**तारीख़:** 2026-12-12
**लिखा:** Claude Code
**Branch / Commit:** `main` @ `3d55ce5` (+ यह बदलाव, अभी commit नहीं)
**कारण:** यूज़र की phone report (Redmi Note 6 Pro और Galaxy A30) और Redmi का video (`Speed Redmi/WhatsApp Video … 6.59.09 PM.mp4`):
- Settings/Pens screen पर हर touch पर "tik tik tok tok" आता है, Back पर भी।
- Pen चलाया, वह दूसरे pen से नहीं लगा, फिर भी दो बार आवाज़ आई।
- कुछ देर में अपने आप "tak" की आवाज़ आती रहती है।

## Video से क्या मिला
- 5.5 सेकंड के video में Pens list scroll हो रही है। Spectrogram में 5 बार हमारी UI tick दिखी (`audioSynth.playClick`, 720→220 Hz, 40 ms)। Tick हर उस touch पर बजी जिससे scroll शुरू हुआ।
- 1.9–3.1 s पर लगभग 1.2 s की एक "ooo" जैसी आवाज़ है। उसका spectrum game की किसी भी आवाज़ से नहीं मिलता: cheer, boo, level_up, badge, bell, ambience सब जाँचे। शायद यह कमरे की आवाज़ या phone की अपनी आवाज़ है। **यह अभी खुला है।**

## क्या बदला
1. **UI tick सिर्फ़ असली tap पर** (`index.html`): tick अब `pointerdown` की जगह `click` पर बजती है (capture phase में, disabled button पर नहीं)। Card या button पर उंगली रखकर scroll करने से अब tick नहीं बजेगी।
2. **Slide की बार-बार "tak" हटाई** (`js/main.js`, `checkPhysicsSettled`): pen 0.45 m/s से तेज़ चलता रहे तो हर 260 ms पर `sfx_wood_slide` (0.12 s) बजती थी। Phone पर यह "tak" जैसी सुनाई देती थी, इसलिए बिना टक्कर के भी दो या ज़्यादा आवाज़ें आती थीं। अब flick, clack और fall की आवाज़ें ही बजती हैं। `sfx_wood_slide.mp3` file अभी भी रखी है।
3. **Clack सिर्फ़ असली टक्कर पर** (`js/main.js`, `checkPenClack`): पहले pens के केंद्र 9 cm से पास आते ही clack बज जाता था, चाहे pens छुए भी न हों। अब Rapier का contact (`world.contactPair`, दूरी < 3 mm) होने पर ही बजता है। Pens अलग होने के बाद (कम से कम 120 ms) ही अगला clack हो सकता है।
- Cache-bust: `main.js?v=c8`। `sandbox/game.html` दोबारा बनाया। `android/app/src/main/assets/` में `index.html` और `js/main.js` copy किए और `cmp` से जाँचा कि वे एक जैसे हैं। `node --check` पास।

## जाँच (localhost, browser)
- बिना पाला button पर `pointerdown`: 0 tick। `click`: 1 tick।
- Physics, असली engine: pen rival के बगल से 2.2 cm दूर से 1 m/s पर गुज़रा, 0 clack (पुराने code में यहाँ clack बजता)। सीधी टक्कर 1.2 m/s पर: 1 clack।

## Antigravity क्या test करे
- [ ] Settings, Pens और Story screens पर list scroll करें। कोई tick न बजे। हर button tap पर एक tick बजे, Back पर भी एक ही।
- [ ] Match में ऐसा shot मारें जो rival को न छुए: सिर्फ़ flick की एक आवाज़ आए।
- [ ] Rival को मारें: एक ही clack और एक vibration।
- [ ] Bot की बारी में उसकी flick की एक आवाज़ आती है। यह सही है।
- [ ] Settings की आवाज़ें OFF करके देखें कि "ooo" अब भी आती है या नहीं। आती है, तो वह game की आवाज़ नहीं है।
