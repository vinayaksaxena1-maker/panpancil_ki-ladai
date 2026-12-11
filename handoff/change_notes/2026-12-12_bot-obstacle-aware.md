# 📝 CHANGE NOTE: Bot को desk की रुकावट (eraser/sharpener) का पता

**तारीख़:** 2026-12-12
**लिखा:** Claude Code
**Branch / Commit:** `feat/story-arcade-modes` (uncommitted)
**Permission:** यूज़र ने `js/bot.js` बदलने की अनुमति दी (2026-12-12)। `rules/progression/storage.js` नहीं छुईं।

## क्या बदला
- `js/bot.js` → `calculateShot()` में नया हिस्सा **4b. Desk obstacles**। पुराना aim/power/KO/self-preservation का तरीक़ा वैसा ही है; यह हिस्सा उसके बाद चलता है और सिर्फ़ तब, जब desk पर रुकावट हो (Arcade boss levels)।
  - Bot अपने पेन की चौड़ाई के साथ (पेन आड़ा हो तो ज़्यादा चौड़ा) planned line पर देखता है: जहाँ वह रुकेगा, या solid hit हो तो player तक।
  - रुकावट रास्ते में हो तो bot 3°, 6° … 45° घुमाकर सबसे नज़दीकी साफ़ line चुनता है। उस line पर पेन desk से गिर सकता हो तो वह power कम करके देखता है।
  - कोई साफ़ line न मिले तो छोटा shot मारता है, जो रुकावट से ~2 cm पहले रुक जाता है।
  - Aim की ग़लती (aim spread) पहले की तरह बाद में लगती है, इसलिए bot पूरी तरह perfect नहीं होता।
- नई preset सेटिंग `obstacleAware`: रुकावट पर ध्यान देने का chance। Easy 0.6, Normal 0.85, Hard 1।
- `js/main.js`: `deskObstacles` में अब हर रुकावट की जगह, घुमाव और नाप (`x, z, rot, hw, hd`) भी रखी जाती है; import `bot.js?v=bot_obs3`।
- `index.html`: `main.js?v=ex5`।
- Story, Daily और बिना boss वाले Arcade levels में (जहाँ कोई रुकावट नहीं) bot बिल्कुल पहले जैसा खेलता है।

## Claude ने ब्राउज़र में जाँचा (असली Rapier physics, Arcade L5 eraser)
| हालत | Bot | Eraser से टकराया | Player को लगा | Bot desk से गिरा |
|---|---|---|---|---|
| Eraser ठीक बीच में (8 shot) | पुराना (बिना awareness) | 5/8 | 0/8 | 2/8 |
| वही | नया (Hard) | **0/8** | 0/8 | **0/8** |
| दोनों पेन eraser की सीध में, random (10) | पुराना | 6/10 | 2/10 | – |
| वही | नया | **0/10** | 0/10 | – |
| पूरे desk पर random (12) | पुराना | 1/12 | 5/12 | – |
| वही | नया | **0/12** | 4/12 | – |

- जब eraser रास्ते में नहीं होता, तो bot का player को मारना लगभग वैसा ही रहता है। "बिना वजह घूमना" कम है (12 में 3 बार)।
- जब eraser दोनों के बीच हो, तो bot अब उसमें नहीं फँसता और गिरता नहीं; पर उस हालत में player को कम मार पाता है (eraser player की ढाल बनता है, जो boss level का मज़ा है)।
- Test के दौरान asli match rules भी चले (L5 "clear" हुआ)। Test के बाद arcade, daily और extras की test save हटा दी; Story save नहीं बदला।

## Antigravity क्या टेस्ट करे (फ़ोन)
- [ ] Arcade L5/L10/L15/L20 (Easy, Normal, Hard तीनों track): bot कितनी बार eraser/sharpener से टकराता है। Hard पर लगभग कभी नहीं, Easy पर कभी-कभी।
- [ ] Bot eraser के पीछे अटककर बार-बार छोटे shot तो नहीं मारता (boss match बहुत लंबा तो नहीं खिंचता)। हर boss level में मैच का समय नोट करें।
- [ ] Boss level पर bot की जीत/हार का अनुपात (पहले वाले playtest से तुलना)।
- [ ] Story और non-boss Arcade में bot का खेल पहले जैसा लगता है।

## पता है पर अभी बाकी
- Bot सिर्फ़ अपने पेन के रास्ते को देखता है। Player का पेन धक्का खाकर eraser से टकराएगा या नहीं, यह वह नहीं सोचता।
- यह जाँच सावधानी वाली है (आड़े पेन की पूरी लंबाई गिनता है), इसलिए bot कभी-कभी बिना ज़रूरत भी घूम जाता है। फ़ोन playtest के data से इसे ढीला किया जा सकता है।
