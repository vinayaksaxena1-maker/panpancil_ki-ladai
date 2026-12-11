# 🛠️ FINAL PLAN: Physics aur Bot upgrade (Antigravity code karega, Claude review karke final karega)

**Taareekh:** 2026-12-11
**Likha:** Claude Code
**Isse pehle padhein:** `handoff/plans/2026-12-11_physics-bot-audit.md` (jaanch aur numbers)
**Test tool:** `handoff/tools/physics_bench.js`
**Status:** P1–P6 code & Claude review complete (`feat/physics-p6-timers` @ `02a0a4e`, `bot_hit4`). Real Android phone playtest & `main` merge pending.

## Completion Checklist (Verified 2026-12-12)
- [x] **P1:** Table friction & flick feel (`js/main.js`) — DONE & Claude PASS
- [x] **P2:** Collision & momentum (`js/main.js` + hit-assist) — DONE & Claude PASS
- [x] **P3:** Edge & fall physics (`js/main.js` `isPenOffDesk`) — DONE & Claude PASS
- [ ] **P4:** Bot difficulty calibration (`js/bot.js` `bot_hit4`) — PARTIAL (code done, par bench win% targets 25–35 / 45–55 / 60–70% prove nahi hue; real phone playtest se tune hona baaki)
- [x] **P5:** Gauntlet stage scaling (`js/bot.js` + `index.html`) — DONE
- [x] **P6:** Timers, pause & memory leak fixes (`js/main.js` + `js/bot.js`) — DONE & Claude PASS (+ blackboard timer fix)
- [x] **Pen Pouch `COMPASS_PENS` stats (`index.html`)** — DONE (Claude ne real physics se sync kiya)
- [ ] **Real Android Phone Playtest (`handoff/plans/2026-12-11_phone-playtest-request.md`)** — PENDING (device connected nahi tha, `handoff/fetched_data/2026-12-11_phone-playtest-results.md` abhi nahi bana)
- [ ] **Merge to `main`** — PENDING (user karega)

---

## 0. Kaam karne ke niyam (har phase par laagu)

1. **Kaun kya karega (sirf is plan ke liye):** Antigravity code likhega, aur yeh user ka faisla hai. Har phase ke baad Claude code review karega, khud test karega, zaroorat ho to theek karega, aur phir "FINAL" karega. `main` mein merge sirf user karega.
2. **Ek waqt mein ek phase.** Har phase ki apni branch ho: `feat/physics-p1-table`, `feat/physics-p2-collision`, aur aage isi tarah. Har branch pichhle phase ki **final** branch se bane.
3. **Locked files:**
   - Is plan mein sirf `js/bot.js` badlega (P4, P5, P6). User ki is plan par manzoori ka matlab hai ki sirf `bot.js` ke yahan likhe badlaav ki manzoori hai.
   - `js/pens.js`, `js/rules.js`, `js/desk.js`, `js/progression.js`, `js/storage.js` ko **haath nahi lagana**.
   - `rules.js` pehle se har round mein pehli chaal baari-baari se deta hai (`roundOpener`), isliye use badalne ki zaroorat nahi.
4. **Line endings:** `js/main.js` aur `index.html` CRLF mein hain, CRLF hi rakhna. Edit ke baad check: `python -c "s=open('js/main.js','rb').read(); print(s.count(b'\r\n'), s.count(b'\n'))"`. Dono number barabar hone chahiye.
5. **Cache tag:** jo file badle, uska `?v=` badlo.
   - `index.html` mein `main.js?v=...`
   - `main.js` line 9 mein `bot.js` ka import tag (abhi `./bot.js?v=p3_s20_friction060`), jaise `./bot.js?v=phys_p4`
6. **Android:** har badli file ko `android/app/src/main/assets/` mein copy karo, aur SHA-256 se check karo.
7. **Offline:** koi CDN ya nayi library nahi. Rapier aur three wahi rahenge.
8. **3D, audio aur UI** wale hisse mat chhedo. Sirf neeche likhe functions badalne hain.
9. **Har phase ke ant mein:**
   - `physics_bench.js` chalao (`await pfBench.all()`), aur result change note mein chipkao. Uske baad `pfBench.restore()`.
   - Change note likho: `handoff/change_notes/2026-12-XX_physics-pN.md`. Usmein Status **"READY FOR CLAUDE REVIEW"** likho.
   - Commit sirf apni phase branch par karo. `main` par push nahi.
10. **Lakshya (target) na mile to number zabardasti mat badlo.** Note mein likh do ki kya mila aur kya nahi. Claude dekhega.

---

## [DONE] Phase P1: Table ki khurdurahat aur flick ka feel (`js/main.js`)

### Problem
- Teen friction ek saath lagte hain: Rapier ka collider friction (0.6 × pen factor), `linearDamping` 0.65, aur custom drag `1 - mu*dt*5.5`. Pen 0.3 s mein ruk jaata hai.
- 100% taakat par pen sirf 36–48 cm chalta hai, jabki pens 80 cm door hain.
- `massScale = penMass / 0.0122` mass ko cancel kar deta hai, isliye sab pens ki speed ek jaisi hai.

### Kya badalna hai

**A. Constants (`main.js` line 16–45):** naye named constants jodo. Purane `DESK_FRICTION`, `J_MIN`, `J_MAX`, `GAMMA` ko inse badlo ya hatao.
```js
// One table model: Coulomb sliding friction, tuned by benchmark
const TABLE_MU = 0.33;            // table roughness (start value; tune to the targets below)
const AIR_DAMPING = 0.08;         // Rapier linearDamping (tiny, just numeric stability)
const REF_PEN_MASS = 0.0122;      // Reynolds 045 = reference pen
const V_REF_MAX = 2.45;           // m/s at 100% power for the reference pen
const V_MIN_FLICK = 0.30;         // m/s at the smallest pull (just past the dead zone)
const POWER_CURVE = 1.6;          // speed = Vmin + (Vmax - Vmin) * power^POWER_CURVE
const MASS_SPEED_EXP = 0.30;      // lighter pen = faster: v *= (REF_PEN_MASS / mass)^0.30
const GRIP_EXP = 0.5;             // decel *= (pen.friction / 0.35)^0.5
```

**B. Naye helper methods (`GameEngine` class mein, `executeFlick` se pehle). Player aur bot dono yahi istemaal karenge:**
- `penDecel(pen)` → `TABLE_MU * 9.81 * Math.pow((pen.config.friction || 0.35) / 0.35, GRIP_EXP)`
- `flickSpeed(pen, power)` → `(V_MIN_FLICK + (V_REF_MAX - V_MIN_FLICK) * Math.pow(power, POWER_CURVE)) * Math.pow(REF_PEN_MASS / pen.config.mass, MASS_SPEED_EXP)`
- `flickImpulse(pen, power)` → `pen.config.mass * this.flickSpeed(pen, power)`. Bench tool yahi method dhoondhta hai.
- `reachForPower(pen, power)` → `v² / (2 * penDecel(pen))`. Yeh sirf andaza hai.
- `powerForDistance(pen, metres)` → `reachForPower` ka ulta (binary search 0..1 kaafi hai). Bench aur bot dono yahi istemaal karenge.

**C. `executeFlick` (line 476–515):**
- `massScale` aur `impulseMag` ki lines hatao.
- `const impulseMag = this.flickImpulse(targetPen, curvedPowerInput)`. Yahan `pullFrac` hi power hai (0..1). Iske upar alag se GAMMA mat lagao, curve `flickSpeed` ke andar hai.

**D. `spawnPen` (line 268–300):**
- `.setLinearDamping(AIR_DAMPING)`. `config.linearDamping` ko ignore karo, kyunki `pens.js` locked hai aur sab pens mein 0.65 hai.
- Collider friction: `.setFriction(0.05)`. Desk ke saath fisalne ka friction ab custom model karega, Rapier nahi. Pen-pen contact par bhi yahi chalega.
- Desk collider ka friction (line ~176) bhi 0.05 kar do, taaki double friction na lage.

**E. `applyCustomPhysics` (line 920+), "Principle 1" wala block (line ~968–990):**
- `dragFactor` (5.5×) hatao. Uski jagah Coulomb decel lagao:
  ```js
  const decel = pen.customDecel || this.penDecel(pen);
  const newSpeed = Math.max(0, speed - decel * dt);
  const k = speed > 0 ? newSpeed / speed : 0;
  linvel.x *= k; linvel.z *= k;
  ```
- "Static Threshold (Damp Stop)" block rakho, par sirf `speed < 0.02` par.
- "Edge retention" block (line ~978, `speed < 0.90 && |z| > 0.44`) **hatao**. Yeh kinaare par ek nakli magnet tha. Kinaara ab P3 mein theek hoga.
- Spin wala block (angular damping, lateral drift) waisa hi rakho.

**F. Opening break grip (`applyOpeningBreakGrip`, line 451; `restoreNormalGrip`, line 462):**
- `setLinearDamping(3.2)` aur `setFriction(0.85)` ki jagah `defendingPen.customDecel = this.penDecel(defendingPen) * 4.0` lagao. `restoreNormalGrip` mein `delete pen.customDecel` aur damping wapas `AIR_DAMPING` karo.
- Lakshya: pehli chaal mein poori taakat se seedhi takkar bhi bachaav wale pen ko **8 cm se kam** khiskaye, taaki spawn se seedha KO na ho.

### Lakshya (P1, `pfBench.reach()`, seedha flick, ±10% chalega)
| Pen | 100% | 75% | 50% | 25% | Glide (100%) |
|---|---|---|---|---|---|
| Nataraj / Apsara | ~100 cm | ~55 cm | ~25 cm | ~6 cm | 0.7–0.95 s |
| Pilot V5 | ~95 cm | ~52 cm | ~24 cm | ~6 cm | 0.7–0.9 s |
| Butterflow | ~95 cm | ~52 cm | ~24 cm | ~6 cm | 0.7–0.9 s |
| Reynolds 045 | ~88 cm | ~48 cm | ~22 cm | ~5 cm | 0.65–0.9 s |
| Trimax | ~72 cm | ~40 cm | ~18 cm | ~4 cm | 0.6–0.8 s |

- Order hamesha yahi rahe: halka aur kam grip wala pen sabse door, Trimax sabse kam.
- Spawn (z = 0.40) se 100% par Nataraj table ke doosre kinaare tak pahunch kar gir sakta hai. Yeh jaan-boojh kar hai: zyaada taakat ka risk.
- Tune karne ka order: pehle `TABLE_MU` (glide time), phir `V_REF_MAX` (Reynolds 88 cm), phir `MASS_SPEED_EXP` / `GRIP_EXP` (pens ke beech fark).

### Haath nahi lagana (P1)
Collision block (P2 mein), edge-hang (P3 mein), bot (P4 mein).

---

## [DONE] Phase P2: Takkar (collision) (`js/main.js`)

### Problem
- `applyCustomPhysics` line 923–957 mein har 120 Hz substep par fixed `transferImpulse = 0.0118` lagta hai, aur maarne wala pen 35% speed par rok diya jaata hai.
- Isliye dhakka taakat ya wazan se nahi badalta. Zyaadatar ~5 cm hota hai, aur kabhi 80% par har baar bahar.
- Bench mein mila: Reynolds→Reynolds 60% par 5.4 cm, 80% par 10/10 OFF, 100% par 5.4 cm.

### Kya badalna hai
- **Poora custom pen-to-pen impulse block (line 923–957) hatao.** Takkar Rapier khud karega, asli mass aur restitution ke saath (CCD pehle se on hai).
- **Restitution:** `spawnPen` mein `.setRestitution(config.restitution ?? PEN_RESTITUTION)` lagao. Sab pens mein 0.48 hai, theek hai.
- **Takkar ki aawaz:** sound ka logic rakho, par alag function mein (`checkPenClack()`, substep mein call ho). Isme sirf distance aur relative speed check ho, aur 75 ms ka cooldown. **Koi physics change nahi.**
- Agar Rapier ki takkar bahut kamzor lage (lakshya se kam), to sirf ek baar wala bonus do: jab dono pens ka naya contact shuru ho (`this._penContact` flag false se true), tab `bonus = 0.25 × attacker momentum`. Har substep par nahi, aur max seema `0.012` ho.

### Lakshya (P2, `pfBench.collide()`, 20 cm gap, saamne wala pen kitna khiska)
- Taakat badhne par dhakka **hamesha badhe**: 60% < 100%. Koi ulta nateeja nahi.
- Same shot 10 baar (Reynolds→Reynolds 80%): sab nateeje ek doosre se ±15% ke andar hon. Bahar gire to sab baar gire.
- Reynolds→Reynolds 100%: 25–40 cm.
- Wazan ka asar: Trimax→Reynolds ka dhakka > Reynolds→Reynolds > Nataraj→Reynolds. Reynolds→Nataraj ka dhakka > Reynolds→Trimax.
- Maarne wala pen takkar ke baad bhi thoda aage chale (asli momentum), use zabardasti 35% par na roka jaaye.

---

## [DONE] Phase P3: Kinaara aur girna (`js/main.js`)

### Problem
- Edge-hang (line ~1010–1040) center ke `halfW 0.35` / `halfL 0.50` cross karte hi har substep `linvel *= 0.90` lagata hai.
- Par `isOutOfBounds` (line ~561) 0.37 / 0.52 par check karta hai. Beech ke 2 cm mein pen atak sakta hai.
- `isOverDesk` mein `pos.y >= -0.01` hai, isliye desk ke thoda neeche bhi friction lagta rehta hai.

### Kya badalna hai
- Ek hi function banao: `isPenOffDesk(pen)`. Pen gira maana jaaye agar (a) center of mass desk ke bahar ho (`|x| > halfW` ya `|z| > halfL`), YA (b) pen ki lambai ka 60% se zyaada kinaare ke bahar ho (nib aur cap points se naapo), YA (c) `y < -0.015` ho.
- `checkPhysicsSettled` ka `isOutOfBounds` aur edge-hang, dono yahi function use karein.
- Edge-hang mein `linvel *= 0.90` **hatao**. Sirf tipping torque rakho (pen kinaare se neeche jhuke). Jab pen gira maana jaaye, wahi purana flow chale (`isFallen = true`, thud sound, neeche ki velocity).
- `isOverDesk` mein `pos.y >= -0.003` rakho.

### Lakshya (P3)
- Bench `reach()` mein koi pen kinaare par (0.35–0.37 ya 0.50–0.52 ke beech) "ruka hua" na mile.
- Ek naya chhota test (change note mein likho): pen ko `z = 0.49` par rakho, aur 0.3 m/s se kinaare ki taraf dhakelo. Pen gire, atke nahi.

---

## [PARTIAL — Phone Playtest Pending] Phase P4: Bot difficulty ka naya calibration (`js/bot.js`, LOCKED, is plan se manzoori)

### Problem
- Bot ki speed ka formula `effectiveDecel = 0.6*9.81 + 0.5` maanta hai, jo asli table se mel nahi khaata.
- Presets ka lakshya khud "Easy 55-65% bot win, Normal 80-85%, Hard 92-95%" hai.
- Easy par bhi "Reckless Rush Punisher" (≤28 cm par poori taakat, kinaare ki taraf) chalta hai.
- Flanking ulti dishaa mein hai (line 146–148, bot kinaare ki taraf mudta hai).
- Self-preservation sirf South edge check karta hai.

### Kya badalna hai
1. **Ek hi code path:**
   - Bot speed ya impulse khud calculate na kare.
   - `calculateShot` sirf ye return kare: `{ direction, power (0..1), spinOffset }`.
   - Power `engine.powerForDistance(botPen, wantedDistance)` se aaye (P1 ka helper).
   - Impulse `engine.flickImpulse(botPen, power)` se aaye.
   - `effectiveDecel`, `maxSpeedLimit` aur `0.006–0.042` clamp hatao.
2. **Naye presets** (`DIFFICULTY_PRESETS`, line 19–53). Shuruaati values, bench se tune karna:
   ```js
   easy:   { aimSpreadDeg: 9,   powerNoise: 0.25, overshootM: [0.05, 0.15], mistakeChance: 0.15, spinChance: 0.10, punisher: 'off',  edgeAim: 0,     selfPreserve: false, thinkMs: 1100 },
   normal: { aimSpreadDeg: 5,   powerNoise: 0.15, overshootM: [0.08, 0.18], mistakeChance: 0.06, spinChance: 0.30, punisher: 'soft', edgeAim: 0.012, selfPreserve: true,  thinkMs: 900 },
   hard:   { aimSpreadDeg: 2.5, powerNoise: 0.08, overshootM: [0.10, 0.20], mistakeChance: 0.02, spinChance: 0.55, punisher: 'on',   edgeAim: 0.022, selfPreserve: true,  thinkMs: 800 },
   ```
   - `wantedDistance = distanceToPlayer + random(overshootM)`. Bot player ko dhakelne ke liye thoda aage tak maarta hai.
   - `mistakeChance`: itni baar bot ek kamzor shot maare (power × 0.5–0.7). Isse bot insaan jaisa lagta hai.
   - `punisher`: `'off'` = kabhi nahi. `'soft'` = sirf jab player kisi kinaare se 12 cm ke andar ho, tab us kinaare ki taraf nishana (power waise hi). `'on'` = abhi jaisa (≤28 cm par kinaare ki taraf aur power +20%).
   - Labels se "Bot Win Rate" wale jhoothe numbers hatao. Bot ki baat (status text) Hinglish mein waise hi rakho.
3. **Flanking theek karo:** flank hamesha desk ke **center ki taraf** mude. Bench mein dekho ki dur se maare gaye bot shots ka `x` center ki taraf jaaye.
4. **Self-preservation (chaaron kinaare):**
   - Bot ka andaazan end point nikalo: `oPos + direction × reachForPower(power)`, aur takkar ke baad ke liye 8 cm minus karo.
   - Agar yeh point kisi bhi kinaare se 6 cm ke andar ya bahar ho, to power ghatao (power × 0.85, max 3 baar).
   - Sirf `selfPreserve: true` wale presets mein.
5. **Bot ka pen-mass ke hisaab se clamp hatao.** Ab helper khud sambhalta hai.

### Lakshya (P4, `pfBench.bot(200)`, Reynolds vs Reynolds, opener aadha-aadha)
| | Easy | Normal | Hard |
|---|---|---|---|
| Bot round win vs **casual** player | 25–35% | 45–55% | 60–70% |
| Bot round win vs **good** player | 15–25% | 35–45% | 50–60% |

- **Skill ka asar:** har difficulty par good player ka round win, casual se kam se kam **12 points zyaada** ho.
- Bot pehle khele tab bhi player ka round win: Easy par ≥ 55% (casual), Hard par ≥ 25% (good).
- Bot ke self-falls: Easy par 10–20% rounds mein chalega (insaani galti), Hard par ≤ 5%.
- Average turns per round 4–9 ke beech ho (round bahut chhota ya bahut lamba na ho).

---

## [DONE] Phase P5: Gauntlet stage ke hisaab se bot (`js/bot.js` + `index.html`)

### Kya badalna hai
- `bot.js` mein `setStageScale(stageId)` method jodo. `stageId = null` ka matlab scale 1.0 (Quick Duel).
  - `scale = 1.12 - 0.024 * (stageId - 1)`. Stage 1 = 1.12 (thoda aasaan), stage 11 = 0.88 (thoda mushkil).
  - Ise `aimSpreadDeg` aur `powerNoise` se guna karo. `mistakeChance` ko `scale²` se guna karo.
- `index.html` mein `window.launchStageMatch` (line ~2258) ke andar, pens set hone ke baad: `window.gameEngine.botAI.setStageScale(stageId)`.
- Match Setup se Quick Duel (`window.launchSingleDuelMatch`, line ~3483, jahan `setGameMode('bot')` hai): `setStageScale(null)`.
- Pass & Play mein bot nahi hota. Wahan kuch nahi karna.
- Difficulty setting (Easy/Normal/Hard) hi base rahegi. Stage sirf upar-neeche thoda badlega.

### Lakshya (P5)
- Bench mein `ge.botAI.setStageScale(1)` aur `(11)` ke saath `bot(200)` chalao. Normal par stage 1 aur stage 11 ke bot round win mein 10–15 points ka fark ho.
- Gauntlet card / Rival Intel par jo difficulty dikhti hai, woh waisi hi rahe (difficulty setting).

---

## [DONE] Phase P6: Timer, pause aur memory ke bug (`js/main.js` + `js/bot.js`)

### `js/main.js`
1. **Pause timeout:** `checkPhysicsSettled` (line ~591) ka 3.5 s timeout `performance.now()` ki jagah sim time se naapo.
   - `this.simElapsed += this.fixedTimeStep`, `animate` ke fixed-step loop mein, sirf jab `isSimulating` ho.
   - `executeFlick` / `executeBotFlick` mein ise 0 se shuru karo.
   - Pause mein yeh time nahi badhega. Glide ab ~0.9 s hai, isliye timeout 5.0 s kar do.
2. **`rules.onSettlingStarted()`** sirf ek baar call ho (ek flag ke saath), har tick par nahi.
3. **Timers:** saare `setTimeout` (line 262, 655, 683, 704, 722, 752, 832, 885) `this._timers` mein rakho, `this._later(fn, ms)` helper se. `clearTimers()` method banao, aur use `resetRound` (round ke andar ke purane timers ke liye), `resetSandbox`, `setGameMode`, `changePen` aur match khatam hone par call karo. Sound wala 75 ms cooldown is mein shaamil nahi hoga.
4. **`handleTimeUp` (line 709):** agar `isSimulating` hai to pehle use band karo (`isSimulating = false`, dono pens ki velocity 0), taaki chal raha shot baad mein `resolveTurnOutcome` na chala de.
5. **`KeyR` (line 207):** sirf tab chale jab `!this.isSimulating && !this.rules.matchOver`.
6. **HUD ka 'flick' button (line ~438):** `this.rules.isInteractionAllowed('player')` check karo, aur `flickAnchorPoint` ko pen ki abhi ki position se set karo.
7. **`changePen` (line 795):** purane mesh ki geometry, material aur textures ko `dispose()` karo (`mesh.traverse` se).
8. **`playerUsedSpin = false`** `setGameMode` aur `changePen` mein bhi.

### `js/bot.js`
1. `scheduleTurn` (line 240): timer id `this._thinkTimer` mein rakho. `cancelTurn()` method se clear karo aur `isThinking = false` karo. Engine `clearTimers()` mein `botAI.cancelTurn()` bhi call kare.
2. `setTimeout` ke andar shot se pehle check karo: `engine.rules.mode === 'bot'`, `engine.rules.activeTurn === 'opponent'`, `!engine.isSimulating`, aur pause nahi hai. Pause ho to 300 ms baad dobara check karo.
3. `thinkMs` preset se aaye (P4).

### Lakshya (P6)
- Shot ke beech 10 s pause karke wapas aao: shot normal tareeke se khatam ho, turant timeout na ho.
- Bot ki baari mein "Quit", phir naya match: bot ka purana shot naye match mein na chale.
- Pen 20 baar badlo (Pen Pouch / Match Setup): `renderer.info.memory.geometries` aur `textures` badhte na rahein.
- Time-up wale foul ke baad koi doosra outcome ya banner na aaye.

---

## [DONE] Pen Pouch ke stats (P1 ke baad) (`index.html`, `COMPASS_PENS` line ~2970–3090)
P1 final hone ke baad `COMPASS_PENS` ke numbers asli physics se mel khaane chahiye:
- `agilityPct` (FLICK SPEED): `reach(100%)` ko 0–100 scale par laao. Sabse door jaane wala pen = 95, Trimax ~60.
- `massPct` (MASS): `config.mass` ko scale karo (8.7 g ≈ 45, 15.5 g ≈ 98). Abhi ke numbers ke kareeb hai, check karke chhota sudhaar karo.
- `frictionPct` / `frictionVal` (GRIP): `config.friction` se (0.28 → 28%, 0.42 → 42%).
- Saath mein `agilityVal` / `massVal` ka text bhi badlo. Gauntlet card aur Rival Intel yahi numbers `pfPenData` se lete hain, unhe alag se badalne ki zaroorat nahi.

---

## Claude ka final review (har phase ke baad)
1. Code padhna: koi locked file (`bot.js` ke alaawa) na badli ho, CRLF aur cache tag sahi hon, Android copy match kare.
2. `pfBench.all()` khud chala kar lakshya check karna.
3. Browser mein asli match khelna (360×800): flick ka feel, takkar, kinaara, bot ki chaal, pause, quit.
4. Jo galat ho, use Claude khud theek karega aur change note mein "Claude ne kya badla" likhega.
5. User ko numbers ke saath summary, aur agle phase ki manzoori.

---

## Antigravity ke liye shuruaati prompt (copy karke dein)
```text
Antigravity, Pen Fight ka physics upgrade karna hai. User ne is kaam ke liye tumhe code likhne ki permission di hai.
Poora plan: handoff/plans/2026-12-11_FINAL_physics-bot-upgrade-plan.md (pehle Section 0 ke niyam padho).
Pichhli jaanch: handoff/plans/2026-12-11_physics-bot-audit.md
Test tool: handoff/tools/physics_bench.js (browser console mein paste karke `await pfBench.all()`, phir `pfBench.restore()`).

Abhi SIRF Phase P1 karo (js/main.js: table friction, flick speed, mass ka asar, opening grip).
- Branch: fix/stars-avatars-cleanup se nayi branch feat/physics-p1-table banao.
- Locked files (pens.js, rules.js, desk.js, progression.js, storage.js, bot.js) ko P1 mein mat chhoo.
- main.js CRLF hai, CRLF hi rakhna. index.html mein main.js ka ?v= tag badlo.
- Kaam ke baad bench chalao, P1 ke lakshya wali table se mila kar change note likho:
  handoff/change_notes/2026-12-XX_physics-p1.md (Status: READY FOR CLAUDE REVIEW, bench ka poora output chipkao).
- Android copy karo aur SHA-256 se check karo. Commit sirf apni branch par, main par push nahi.
- P2 tab tak shuru mat karna jab tak Claude review aur user approve na kar de.
```
