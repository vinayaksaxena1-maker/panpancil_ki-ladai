# 📱 Phone checklist: Gate 7A / 7B (Step 8 से पहले)

**लिखा:** Claude Code, 2026-12-12
**कहाँ:** Android phone, Chrome (phone model और Android version ज़रूर लिखें)
- Viewer: https://penfight-desk-wars.vercel.app/sandbox/arena.html
- Game sandbox (LOW): https://penfight-desk-wars.vercel.app/sandbox/game.html?q=low
- Game sandbox (HIGH): https://penfight-desk-wars.vercel.app/sandbox/game.html

हर page खोलने के बाद एक बार refresh करें, ताकि पुरानी files cache से न आएँ।
Claude का code audit (Gate 7A का code वाला हिस्सा) हो चुका है। जो bug मिला था (intro के दौरान Restart करने पर timer रुक जाता था), वह ठीक हो गया है। अब बस phone वाले नाप बाकी हैं।

## 1. FPS और arena बनने का समय (Gate 7A, ज़रूरी)
`arena.html` पर ऊपर बाईं ओर fps और `build … ms` दिखते हैं। हर arena (A–E) के लिए:
1. Arena का बटन दबाएँ और 10 सेकंड रुकें, फिर fps लिखें।
2. `QUALITY` बटन से LOW करें, 10 सेकंड रुकें, फिर fps और build ms लिखें।
3. फिर HIGH पर fps और build ms लिखें।

### नतीजे: 2026-12-12 (user के screenshots से, Claude ने भरे)
**ध्यान दें:** उस समय meter 20 fps से नीचे नहीं जा सकता था, क्योंकि वह 50 ms पर cap किया गया dt जोड़ता था। इसलिए जहाँ "≤20" लिखा है, वहाँ असली fps 20 या उससे कम है। HIGH पर "draw calls 1" भी गलत गिनती थी। दोनों बातें `arena_sandbox.js?v=f1` में ठीक कर दी गई हैं।

**Redmi Note 6 Pro** (Android 9, MIUI 12.0.1; storage 62.7/64 GB भरा)

| Arena | LOW, धूप ON | LOW, धूप OFF | HIGH, धूप ON | HIGH, धूप OFF | build ms (LOW / HIGH) |
|---|---|---|---|---|---|
| A | 24 | 32 | ≤20 | ≤20 | 5519 / 6082 |
| B | 23 | 26 | ≤20 | ≤20 | 5646 / 6058 |
| C | 24 | 28 | ≤20 | ≤20 | 5670 / 5679 |
| D | 24 | 34 | ≤20 | ≤20 | 5670 / 5428 |
| E | 23 | 31 | ≤20 | ≤20 | 4111 / 4220 |

**Samsung Galaxy A30**

| Arena | LOW, धूप ON | LOW, धूप OFF | HIGH, धूप ON | build ms (LOW / HIGH) |
|---|---|---|---|---|
| A | 21 | 23 | ≤20 | 4140 / 7214 |
| B | ≤20 | 23 | ≤20 | 5086 / 4838 |
| C | ≤20 | 21 | ≤20 | 4900 / 5054 |
| D | — | ≤20 | ≤20 | 5215 / 5091 |
| E | — | — | 21 | — / 3542 |

"—": screenshot में arena का बटन बदल गया था, पर ऊपर का text पिछले arena का ही था। Arena अभी बन ही रहा था, इसलिए ये नाप नहीं गिने गए।

**PURANA (आज का game arena), तुलना के लिए:** Redmi पर 23 fps, draw calls 69, tris 3k। यूज़र के मुताबिक़ A30 पर भी लगभग इतना ही। PURANA में Quality/धूप/A–E बटन जान-बूझकर बंद रहते हैं। यानी पुराना arena भी इन phones पर 50 fps नहीं देता, और नया LOW (23–34) लगभग उसी के बराबर है। धीमेपन की जड़ arena नहीं, renderer की settings हैं: `main.js` में pixel ratio 2 तक, antialias, PCFSoft shadows और 2048 shadow map। इसका मतलब phone की 1080p screen पर लगभग 4 गुना pixels बनते हैं।

**अगला phone test (deploy के बाद):** हर link खोलें, PURANA, A LOW और A HIGH चुनें, हर एक पर 10 सेकंड रुकें और screenshot लें:
1. `arena.html?pr=1`: सिर्फ़ pixel ratio 1
2. `arena.html?pr=1&aa=0`: साथ में antialias भी बंद
3. `arena.html?pr=1&aa=0&sh=0`: साथ में shadows भी बंद

**Speed test के नतीजे (Redmi, pr 1.00, canvas 375x658; यूज़र के मुताबिक़ A30 भी ऐसा ही), नए meter से:**

| | aa on, shadow on | aa off, shadow on | aa off, shadow off |
|---|---|---|---|
| PURANA | 50 | 50 | 60 |
| NAYA A LOW | 15 | 18 | 42 |
| NAYA A HIGH | 14 | 14 | 34 |

- Pixel ratio 1 से PURANA 23 से 50 fps पर आ गया। **Game के लिए सबसे बड़ा फ़ायदा यही है।**
- Antialias का असर लगभग नहीं है।
- NAYA में **shadows सबसे भारी हैं**। Shadows बंद करने पर LOW 15–18 से 42 fps हो गया। Shadow pass draw calls और tris को दोगुना कर देता है (113 / 84k बनाम 63 / 42k)।
- ध्यान दें: पहले वाली table में NAYA LOW के 23–34 fps पुराने meter से थे। वह meter fps को ज़्यादा बताता था, इसलिए वे नंबर असल से ऊँचे हैं।

**फ़ैसला: Gate 7A FAIL.** दोनों phones पर LOW में भी 20–34 fps आया, जबकि शर्त ≥ 50 है। हर arena का build 3.5–7 s लेता है, यानी सब 3000 ms से ऊपर हैं। धूप OFF करने पर fps 15–40% बढ़ा, यानी shadows/धूप भारी हैं।

**"Game tez karo" fix के बाद दोबारा नापें** (change note: `2026-12-12_speed-phone-pixel-ratio-and-low-shadows.md`):
- असली game अब phone पर pixel ratio 1 पर चलता है, और NAYA LOW में अब सिर्फ़ pens की shadow पड़ती है (कमरे की नहीं)।
- [x] `arena.html?pr=1` → QUALITY: LOW, हर arena A–E का fps (Redmi, test 2): A 16, B 13, C 15, D 19, E 16 — **कोई सुधार नहीं** (tris 84k → 44k होने पर भी)। अगला कदम: BENCH button (change note `2026-12-12_ambience-gap-fix-and-bench.md`)।
- [x] BENCH नतीजे (Redmi, test 3, pr 1, 375x658, LOW), fps:

| case | A dhoop ON | B dhoop ON | D dhoop ON | A dhoop OFF | B dhoop OFF | D dhoop OFF |
|---|---|---|---|---|---|---|
| abhi jaisa | 17 | 15 | 21 | 44 | 39 | 52 |
| shadow PCF | 17 | 15 | 21 | 44 | 39 | 52 |
| shadow BASIC | 34 | 31 | 44 | 44 | 39 | 52 |
| shadow sirf desk | 18 | 16 | 22 | 44 | 39 | 52 |
| env map nahi | 29 | 27 | 37 | **60** | **60** | **60** |
| point lights nahi | 20 | 19 | 24 | 56 | 50 | 60 |
| lambert | 34 | 33 | 36 | 60 | 60 | 60 |
| fog nahi | 17 | 15 | 21 | 46 | 41 | 53 |
| update band | 16 | 15 | 20 | 44 | 39 | 52 |
| shadow off | 37 | 33 | 49 | 44 | 39 | 52 |
| PCF+desk+no env+no points | 39 | 37 | 48 | 60 | 60 | 60 |

  **Nateeja:** sabse bhaari = dhoop ki soft shadow (PCFSoft), uske baad env map (IBL chamak). **Dhoop OFF + env map nahi = har arena 60 fps.** Triangles, fog, arena update ka koi asar nahi.
- [x] Ambience gap (test 3 video, 146 s): 8 s wale gap **khatam**. Sirf 2 chup: 31.9–35.5 s aur 68.1–70.4 s, dono match PAUSE ke samay (sahi)।
- [ ] असली game (`/`) में Arcade match कैसा लगा (smooth / अब भी धीमा): ___

**पास होने की शर्त:**
- **LOW पर हर arena ≥ 50 fps** (लक्ष्य 60)।
- Build समय 3000 ms से ज़्यादा हो, तो वह arena लिखें (Step 8 में loading screen लगेगी)।
- HIGH के fps सिर्फ़ जानकारी के लिए हैं; LOW ही default रहेगा।


### Test 4 (agla): LOW = dhoop off + env off + nakli parchhai (2026-12-12)
- Change note: `handoff/change_notes/2026-12-12_low-no-sun-no-env-blob-shadow.md`
- Redmi: `arena.html?pr=1`, LOW, A–E fps: **A 58, B 54, C 54, D 60, E 60** (pehle 16/13/15/19/16) ✅
- `game.html?q=low` match: chalta hai.
  - Lekin pens dikhne mein mushkil hain: hare pen gehri bhoori desk par.
  - Pen ka size aur camera purane arena jaise hi hain; farq rang ke contrast ka hai.
  - LOW desk glow + gehri parchhai lagayi; Test 5 mein check karna hai.
- Daily Challenge result par NEXT LEVEL kuch nahi karta tha → FIXED (`change_notes/2026-12-12_result-card-next-level-hidden.md`)

## 2. Game sandbox (`game.html?q=low`) में खेलकर देखें
- [ ] **Story stage → arena:** stage 1 = A, 4 = B, 7 = C, 10 = D, 11 = E। हर एक में सही कमरा दिखे, 3 rounds पूरे हों और result screen आए।
- [ ] **Stage 3 / 11:** desk छोटा दिखे और pens सही जगह गिरें।
- [ ] **Arcade, Daily, Pass & Play:** 3–4 match खेलें; arena बदले और एक ही arena लगातार दो बार न आए।
- [ ] **Camera बटन (3 views):** हर view में flick सही दिशा में जाए और पूरा desk दिखे। Phone घुमाकर landscape में भी देखें।
- [ ] **Intro:**
  - [ ] Match शुरू होने पर intro चले और skip काम करे।
  - [ ] Intro के दौरान timer न चले, bot shot न मारे और आप flick न कर सकें।
  - [ ] Intro के बीच Pause → Restart दबाने पर timer चलने लगे (यही bug ठीक हुआ था)।
  - [ ] Intro के बीच Quit करें, phone का Back दबाएँ, और app को background में भेजकर वापस आएँ: game अटके नहीं।
- [ ] **Tables:** हर arena में लाल, नीले और काले pens साफ़ दिखें।
- [ ] **गर्मी / battery:** 10 मिनट खेलने के बाद fps गिरा या phone बहुत गरम हुआ, तो लिखें।

## 3. आज के fixes (main game या sandbox, कहीं भी)
- [ ] **तालियाँ / boo:** round ख़त्म होने पर ~3 सेकंड बजें और फिर बंद हों। अगला round, Pause, Quit या Home पर तुरंत चुप हों।
- [ ] **Bot spin:** Easy, Normal और Hard तीनों में bot का pen हर shot पर घूमे।
- [ ] **Hard bot:** पास में पड़े pens पर full power मारकर ख़ुद बार-बार न गिरे। Rounds अटकें नहीं; timer ख़त्म होने पर क्या हुआ, लिखें।
- [ ] **Vibration:** Settings → VIBRATION को OFF फिर ON करें। ON करते ही फ़ोन vibrate हुआ या नहीं, लिखें।
- [ ] कोई और आवाज़ ग़लत लगे तो उसका नाम और कब बजी, लिखें।

## 4. Gate 7B: यूज़र की मंज़ूरी
ऊपर की table और checkboxes भरकर `handoff/bug_reports/` या chat में भेजें। फिर इन तीनों पर फ़ैसला करें:
1. पाँचों arena का look ठीक है? (हाँ / किस arena में क्या बदलना है)
2. LOW पर fps ठीक है? (किसी arena में 50 से कम हो तो Step 8 से पहले उसे हल्का करेंगे)
3. Camera views और intro game में चाहिए? (default: Classic camera, intro ON)

तीनों पर "हाँ" मिलने के बाद ही Step 8 (game में लगाना) शुरू होगा।
