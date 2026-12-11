# Physics aur Bot jaanch: kya mila aur kaisa hona chahiye

**Taareekh:** 2026-12-11
**Likha:** Claude Code
**Status:** Sirf jaanch hui hai, koi code nahi badla. User ki manzoori ka intezaar hai.

Saare naap browser mein game ke asli physics engine (Rapier, 120 Hz, `applyCustomPhysics`) ko seedha chala kar liye gaye. Desk 70×100 cm hai, aur dono pens 80 cm door se shuru hote hain.

## 1. Pen kitna chalta hai (seedha flick, dono pens ke beech koi rukawat nahi)

| Pen | 50% taakat | 75% | 100% | Rukne mein samay (100%) |
|---|---|---|---|---|
| Butterflow | 12.2 cm | 27.1 cm | 47.7 cm | 0.34 s |
| Apsara | 12.0 cm | 26.6 cm | 46.6 cm | 0.33 s |
| Nataraj | 11.7 cm | 26.0 cm | 45.5 cm | 0.33 s |
| Pilot V5 | 11.3 cm | 24.9 cm | 43.5 cm | 0.31 s |
| Reynolds 045 | 10.6 cm | 23.4 cm | 40.9 cm | 0.29 s |
| Trimax | 9.4 cm | 20.6 cm | 35.7 cm | 0.27 s |

**Problems:**
- **Table bahut khurdura hai.** Rapier ka friction (0.6), `linearDamping` 0.65 aur custom drag (5.5×), teeno ek saath lagte hain. Isliye pen 3.44 m/s se shuru hokar sirf 0.3 s mein ruk jaata hai, yaani 1g se bhi zyaada brake. Pen "fisalta" nahi, "chipak" jaata hai.
- **Poori taakat se bhi pen aadhi doori tak nahi pahunchta.** Pens 80 cm door hain, par 100% flick sirf 36–48 cm chalta hai. Isliye har round mein pehle 2–3 shot sirf paas jaane mein jaate hain.
- **Sabhi pens ki shuruaati speed ek jaisi hai (3.44 m/s).** `massScale = penMass / 0.0122` mass ko cancel kar deta hai. Pens ke beech fark sirf friction se aata hai.
- Bot ki speed ka formula maanta hai ki pen 6.4 m/s² se dheema hota hai, jabki asal mein lagbhag 10 m/s² se hota hai. Isliye bot har shot mein sirf 14 cm (Easy), 19.5 cm (Normal) ya 26 cm (Hard) chalta hai.

## 2. Takkar (collision)
Saamne wala pen 20 cm door rakha, aur maarne wala pen badal-badal kar maara:

| Maarne wala pen | Saamne wala kitna khiska (60% / 100%) |
|---|---|
| Nataraj / Reynolds / Butterflow / Trimax | 5.4 cm / 5.4 cm |
| Pilot V5 | 60% par table se BAHAR / 100% par 5.4 cm |

Saamne wala pen badal kar maara (maarne wala Reynolds): Butterflow 5.3/5.3, Pilot 6.6/6.6, Nataraj 10.6/**26.0**, Trimax 3.2/**31.4** cm.

**Problems:**
- `applyCustomPhysics` har substep par ek fixed `transferImpulse = 0.0118` lagata hai, aur maarne wale pen ko 35% speed par rok deta hai. Isliye takkar ka nateeja taakat aur wazan se nahi badalta: zyaadatar bas 5 cm ka dhakka lagta hai.
- Kabhi-kabhi wahi dhakka kai substeps tak lagta rehta hai, ya Rapier ki apni contact wali takkar bhi saath mein ho jaati hai. Tab achanak 26–31 cm ka dhakka lagta hai ya pen seedha bahar chala jaata hai. Nateeja **random** lagta hai, khiladi ki skill se nahi aata.
- Doori sirf center se center naapi jaati hai (`penDist < 0.09`). Pen ki lambai aur dishaa (rotation) ka dhyaan nahi rakha jaata.

## 3. Bot kitna jeetta hai (simulated, har setting par 100 round)
Player model: **casual** (nishana ±10°, taakat ±25%) aur **achha** (nishana ±4°, taakat ±12%).

| Difficulty | Casual player ke khilaaf bot round jeetta hai | Achhe player ke khilaaf |
|---|---|---|
| Easy | 50% | 54% |
| Normal | 57% | 60% |
| Hard | 73% | 79% |

- Round ka 3 mein se 2 wala match: Hard bot achhe player se lagbhag **90%** match jeetega, aur **Easy bhi 50%**.
- **Player ki skill ka lagbhag koi asar nahi.** Casual aur achhe player ke nateeje ek jaise aate hain.
- **Pehli chaal kiski hai, isi se round tay hota hai.** Easy par bot pehle khele to player 37% jeetta hai, player pehle khele to 55%. Hard par bot pehle khele to player sirf **8%**, player pehle khele to 33%.
- Round ka pattern: dono pens paas aate hain (80 → 40 → 20 → 10 cm). Jo pehle ~25 cm ke andar aa gaya, use agle shot mein maar diya jaata hai. Bot ka "Reckless Rush Punisher" (≤28 cm par poori taakat aur kinaare ki taraf nishana) yahi karta hai.
- `bot.js` mein khud likha hai: Easy "55-65% bot win", Normal "80-85%", Hard "92-95%". Ye lakshya player ke liye bahut sakht hain.
- Bot ki difficulty Gauntlet ke stage se nahi badalti. Stage 1 BUNTY aur stage 11 DEV ek hi setting par ek jaisa khelte hain, fark sirf pen ka hai.

## 4. Kaisa hona chahiye (meri salaah)

**Table aur flick (`main.js`, unlocked):**
- Friction ke liye ek hi model ho ("table ki khurdurahat" ka ek number), teen alag-alag nahi.
- Pen 0.6–0.9 s tak fisle, aur dheere-dheere ruke.
- Taakat ka lakshya: 100% ≈ 85–95 cm (pahunch sake, aur zyaada lagaya to khud gir bhi sake), 75% ≈ 45–50 cm, 50% ≈ 20–25 cm.

**Wazan ka matlab (`main.js`, aur stats ke liye `pens.js` locked):**
- Halka pen tez aur door jaaye. Bhaari pen dheema chale, par zor se maare aur mushkil se khiske.
- Takkar Rapier ke momentum se ho, fixed impulse wala hack hata dein. Ya phir dhakka maarne wale pen ki speed aur wazan ke hisaab se ho, har takkar par sirf ek baar, aur ek seema ke andar.
- Pen Pouch ke stats (MASS / FLICK SPEED / DESK GRIP) game ki physics se mel khaayein.

**Kinaara (`main.js`):**
- Kinaare par atakne wala hissa aur bahar maanne ki seema ek hi ho (abhi ek 0.35 hai aur doosri 0.37, ya 0.50 aur 0.52). Jaise hi center of mass desk se bahar jaaye, pen gire.

**Bot (`bot.js`, locked, manzoori chahiye):**
- Round jeetne ka lakshya: Easy 25–35%, Normal 45–50%, Hard 60–65%.
- Speed asli table se calibrate ho, sirf formula se nahi.
- Easy par "Reckless Rush Punisher" na ho. Normal par halka ho.
- Flanking ki dishaa theek ho (abhi bot kinaare ki taraf mudta hai).
- Khud ko bachane wala check (self-preservation) chaaron kinaaron ke liye ho.
- Gauntlet: chuni hui difficulty base rahe, aur stage badhne par bot thoda tez ho (nishana aur speed).

**Round ka shuruaat (`rules.js`, locked):** har round mein pehli chaal baari-baari se mile (ya haarne wale ko), taaki pehli chaal ka itna bada fayda na rahe.

**Purane bug (audit report se), saath mein theek karein:**
- Pause ke baad 3.5 s wala timeout turant lag jaata hai.
- Bot aur round ke `setTimeout` reset par cancel nahi hote.
- Time-up ke waqt bhi shot chalta rehta hai.
- Pen badalne par mesh aur texture memory se nahi hat-te.

## 5. Kaam ke phase (har phase ke baad test aur user ki manzoori)
1. **P1: Table aur flick ka feel.** Friction ka ek model, taakat ka curve, aur mass ke hisaab se speed (`main.js`).
2. **P2: Takkar.** Fixed impulse hatana, momentum ke hisaab se dhakka, har takkar par ek baar (`main.js`).
3. **P3: Kinaara aur girna** (`main.js`).
4. **P4: Bot difficulty ka naya calibration** (`bot.js`, locked).
5. **P5: Gauntlet stage ke hisaab se bot, aur pehli chaal baari-baari se** (`index.html`, `bot.js`, `rules.js`).
6. **P6: Timer, pause aur memory ke bug** (`main.js`, `bot.js`).

Har phase ke baad wahi simulation dobara chala kar naye numbers aur lakshya ka mel dikhaya jaayega.
