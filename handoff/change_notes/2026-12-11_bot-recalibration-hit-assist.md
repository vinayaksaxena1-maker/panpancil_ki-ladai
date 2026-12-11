# 📝 CHANGE NOTE: Bot को hit-assist physics पर फिर से set करना (Step 3)

**तारीख़:** 2026-12-11
**लिखा:** Claude Code
**Branch / Commit:** `feat/physics-p6-timers` @ `0f20d82` + uncommitted बदलाव (commit नहीं किया)
**किस डिज़ाइन/डेटा से:** `handoff/change_notes/2026-12-11_physics-hit-assist.md`, user approval "Haan, step 3 karo"

## Hit assist के बाद मापा गया (100 ज़ोरदार bot shots, random कोण)
- Player को मिली speed: median **0.46** (25th–75th pct 0.35–0.54), ideal 0.74 का ~62%।
- टक्कर के बाद bot ने बची दूरी का कितना हिस्सा पूरा किया: median **7%**, 75th pct 24%, 90th pct 50%।

## क्या बदला (`js/bot.js`)
- `HIT_EFF` 0.75 → **0.65** (मापे गए नतीजे से)।
- **Knockout अब player के centre की सीधी line पर plan होता है।** पहले Hard/Normal का edge-aim (player के बगल में निशाना) ठीक उस जगह hit को तिरछा बना देता था जहाँ knockout मुमकिन है, इसलिए Hard ने 500 shots में **0** knockout लिए। अब knockout चुनने पर bot सीधी line पर मारता है (अपनी aim गलती के साथ)। Positional shots पहले की तरह aimed line पर रहते हैं।
- "Solid hit" और "टक्कर के बाद bot कहाँ रुकेगा" का हिसाब अब हर line के लिए अलग होता है (`lineInfo`)।
- Presets:

| | aim | mistake | selfPreserve | koChance | contactKeep |
|---|---|---|---|---|---|
| Easy | 16 → **20°** | 0.28 → **0.35** | 0.6 → **0.4** | 0.20 | 0.25 → **0.10** |
| Normal | 6° | 0.08 | true | 0.70 | 0.45 → **0.15** |
| Hard | 3° | 0.02 | true | 0.95 | 0.60 → **0.18** |

  `contactKeep` 0.30/0.35 पर safety check edge के पास का लगभग हर knockout रोक देता था (knockout करते समय bot उसी edge की तरफ़ जाता है)। इसलिए मापे गए median के पास रखा।
- `main.js` में import tag `bot_hit4`, `index.html` में `main.js?v=bot_hit4`।
- Bench player भी इसी model पर: give 0.65, keep casual 0.10 / good 0.50।

## Tuning के 3 round (user की सीमा: ज़्यादा से ज़्यादा 3)
`pfBench.bot(200)`, bot की round जीत %:

| round | casual: easy / normal / hard | good: easy / normal / hard | draws (casual) | draws (good) |
|---|---|---|---|---|
| hit assist से पहले वाला bot | 37 / 48 / 56 | 8 / 0 / 4 | 58–66 | 143–196 |
| 1: HIT_EFF 0.65, keep 0.10/0.30/0.50 | 52 / 50 / 58 | 20 / 6 / 3 | 8–18 | 101–176 |
| 2: Easy कमज़ोर, Hard keep 0.35 | 55 / 61 / 59 | 16 / 9 / 5 | 8–17 | 100–164 |
| **3 (अब): सीधी KO line, keep 0.10/0.15/0.18** | **53 / 50 / 45** | **16 / 28 / 33** | **1–8** | **20–107** |

Shot-type table (round 3, 500 shots, overlap नहीं):
| | KO shots | KO पर bot गिरा | KO पर player गिरा | plain/spin पर bot गिरा |
|---|---|---|---|---|
| Easy | 11 | 9% | 45% | 1–2% |
| Normal | 83 | 19% | 34% | 0% |
| Hard | 91 | 22% | 34% | 0–2% |

## नतीजा, ईमानदारी से
- ✅ **Rounds अब ख़त्म होते हैं:** casual के साथ draws 1–8/200 (पहले 58–66), good के साथ 20–107 (पहले 143–196)।
- ✅ Hard/Normal अब सच में knockout करते हैं (KO शॉट पर 34% बार player गिरता है)।
- ✅ Good player के ख़िलाफ़ क्रम सही है: Easy 16% < Normal 28% < Hard 33%।
- ❌ **Casual player के ख़िलाफ़ क्रम उल्टा है:** Easy 53% > Normal 50% > Hard 45%। Bench का casual player बहुत लापरवाह है (Easy के ख़िलाफ़ 200 में 88 बार खुद गिरा)। Easy सावधानी से खेलकर उसकी गलतियों से जीतता है, जबकि Hard/Normal knockout के risk में खुद गिरते हैं (52–68)।
- ❌ Target (25–35 / 45–55 / 60–70%) पूरे नहीं हुए। इस bench से curve साबित नहीं हो सकता, क्योंकि नतीजा bench player का risk model तय करता है।
- **सुझाव:** आगे tuning असली खेल के data से हो। Antigravity phone पर हर difficulty के 3–3 match खेलकर नोट करे: कौन जीता, bot कितनी बार खुद गिरा, round कितने turn चला।

## कौन-सी फ़ाइलें बदलीं
- `js/bot.js`, `js/main.js` (सिर्फ़ import tag), `index.html` (सिर्फ़ cache tag), `handoff/tools/physics_bench.js`
- Android copy SHA-256: bot `3474002e2922`, main `3fca57586a85`, index `dda5df0e8eb7` (तीनों बराबर)

## Antigravity क्या टेस्ट करे
- [ ] Easy/Normal/Hard, हर एक के 3 match phone पर: जीत, bot का खुद गिरना, round की लंबाई नोट करें।
- [ ] Hard को Easy से मुश्किल लगना चाहिए। अगर नहीं लगे तो लिखें।
- [ ] Bot का knockout shot सीधा player पर जाए, edge की तरफ़ तिरछा नहीं।
- [ ] Console में कोई error न हो।

## पता है पर अभी बाकी
- Difficulty curve असली खेल के data के बिना calibrate नहीं हुआ।
- Hard knockout में 22% बार खुद गिरता है। चाहें तो Hard का `contactKeep` थोड़ा बढ़ाएँ (0.18 → 0.22), पर तब knockouts कम होंगे।
