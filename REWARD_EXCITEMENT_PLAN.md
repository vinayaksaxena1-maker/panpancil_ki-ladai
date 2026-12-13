# 🎁 Reward & Excitement Plan — Pen Fight: Desk Wars

**Tarikh:** 2026-12-13
**Likha:** Claude Code
**Aadhar:**
- Claude Doc "Reward excitement plan: Pen Fight";
- us par Claude ke naye sujhaav;
- `main` (`11d2cf6`) ke code ki jaanch.

**Kisliye:** Is plan ka **poora code Claude Code likhega** (user ka naya faisla, 2026-12-13). Har feature mein pehle likha hai ki **khiladi ko kya dikhega**, phir **kaunsi file mein kya aur kaise badlega**.

## 👥 Is plan mein kaun kya karega (user ka faisla, 2026-12-13 — badla hua)

| Kaun | Kaam |
|---|---|
| **Claude Code** | Is plan ka **saara code** likhega: Step 0 se feature 16 tak, ek-ek hissa. Har hisse ke baad browser mein jaanch, Android copy, change note, aur user ko "Check karo" report. |
| **Antigravity** | Har hisse ko phone par test karega (change note ki checklist se), aur Stitch design / awaaz jaisi bahar ki cheezein `handoff/` mein laayega. Game code nahi badlega (jaisa `CLAUDE.md` mein hai). |
| **User** | Har hisse ke baad check karega, "haan" ya "badlo" bolega, aur commit/merge karega. |

> Pehle yeh tay hua tha ki Antigravity code karega aur Claude aakhir mein test karega. User ne woh faisla badal diya: ab Claude hi code karega, isliye `CLAUDE.md` ke niyam waise hi lagte hain.

---

## 🛑 Har hisse ke baad: user ko check karwana aur approval lena (ZAROORI)

Is plan ka koi bhi hissa (0-A, 0-B, … 1, 2, …) poora hone par Claude **agla hissa shuru nahi karega** jab tak user "haan" na bole.

### Kram har hisse ke liye
1. **Ek hissa, ek branch:** jaise `perf/menu-pause` ya `feat/pen-reveal`. Do hisse ek saath nahi.
2. **Kaam poora karo:**
   - Web files `android/app/src/main/assets/` mein copy karo, phir `cmp` se jaancho.
   - `?v=` version badhao.
   - `handoff/change_notes/` mein note likho.
3. **User ko "Check karo" report do** (neeche ke format mein), chat mein aur change note mein.
4. **Ruko.** User phone par khud check karega, ya Antigravity se karwayega.
5. **User ka jawab:**
   - **"Haan / theek hai":** user commit aur merge karega. Phir hi agla hissa.
   - **"Yeh badlo":** usi branch par theek karo, nayi "Check karo" report do, phir ruko.
   - **"Rehne do":** branch merge nahi hogi, aur plan mein us hisse ke aage ❌ likho.
6. Hissa merge ho jaaye to plan mein uske naam ke aage ✅ aur tarikh likho.

### "Check karo" report ka format
```
✅ HISSA: <naam, jaise 0-A Menu mein 3D rokna>
Branch: <branch naam>   •   Commit: abhi nahi (user karega)

🔄 KYA BADLA (aam bhasha mein, 3–5 line):
- Pehle: ...
- Ab: ...

📁 FILES: <file> — <ek line mein kya>
🔒 Locked file chhui?  Nahi / Haan (kaunsi, aur user ki manzoori kab mili)

📱 AAP KAISE CHECK KAREIN (phone par, 2–5 minute):
1. <kya kholna hai>
2. <kya karna hai>
3. <kya dikhna chahiye>  ← sahi
   <kya nahi dikhna chahiye> ← galat (to batana)

🧪 MAINE KYA JAANCHA: <browser / phone test, number aur screenshot ke saath>
⚠️ PATA HAI PAR BAAKI: <koi kami, ya "kuch nahi">
❓ AAPKA FAISLA CHAHIYE: <agar koi sawaal ho, warna "kuch nahi">

👉 Kya yeh theek hai? Haan bolein to aap commit/merge karein, phir main agla hissa (<naam>) shuru karunga.
```

### Kabhi mat karna
- User ki "haan" ke bina agla hissa shuru karna, ya do hisse ek branch mein milana.
- Khud commit ya merge karna (`main` mein sirf user merge karta hai).
- Locked file (`pens.js`, `desk.js`, `rules.js`, `bot.js`, `progression.js`, `storage.js`) bina manzoori ke chhoona.
- "Ho gaya" bolna bina yeh bataye ki user kaise check kare.

---

## 🚦 STEP 0: Pehle khelne ka maza (speed + bot ki mushkil) — SABSE PEHLE

**Kyun pehle:** Game phone par atke, ya bachcha shuru mein hi baar-baar haare, to koi inaam ya confetti use nahi rok paayega. Isliye inaam wale features se **pehle** yeh teen kaam.

> ⚠️ Yeh game ka balance aur speed badalta hai. Har hissa alag branch par ho, aur user phone par test karke hi merge kare.
> Teeno hisse 🟢 hain: koi locked file nahi badlegi. `bot.js` waise hi rahega; sirf uski public API (`setDifficulty`, `setStageScale`) ko di jaane wali value badlegi.

### 0-A. Menu khula ho to 3D game rokna (garmi aur battery) — 🟢 ✅ DONE (branch perf/menu-pause, 968d79b)

**Abhi kya hota hai:**
- `js/main.js` ka `animate()` loop (lagbhag line 1484) har frame physics (`world.step`) aur 3D render (`renderer.render`) chalata hai.
- Yeh tab bhi chalta hai jab HQ, Gauntlet, Pen Pouch, Honors, Settings ya sign-up khula ho, jabki 3D desk us waqt menu ke peeche chhupa hota hai.
- Isse phone bekaar mein 60 fps par kaam karta hai. Garmi, battery khatam hona, aur notification shade ka dheere aana iski wajah ho sakte hain.

**Khiladi ko kya fark dikhega:**
- Kuch nahi badlega, bas menu mein phone thanda rahega aur battery kam khayegi.
- Match shuru hote hi game pehle jaisa chalega.

**Files mein badlav:**
| File | Kya badlega | Kaise |
|---|---|---|
| `js/main.js` | Loop mein jaanch | Naya method `isSceneHidden()`. Yeh `true` lautaye jab inmein se koi overlay dikh raha ho (`style.display !== 'none'` aur `hidden` nahi): `#home-overlay`, `#main-menu-overlay`, `#campaign-map-overlay`, `#compass-box-overlay`, `#trophy-cabinet-overlay`, `#splash-screen-overlay`, `#match-setup-overlay`. **`#match-result-overlay` aur `#game-hud-overlay` ko mat gino** (inke peeche desk dikhta hai). |
| `js/main.js` | `animate()` | `requestAnimationFrame` ke turant baad: agar `isSceneHidden()` ho, to `this.lastTime = timestamp; return;`. Physics aur render dono chhoot jaayenge, aur `lastTime` update hone se wapas aane par jhatka nahi lagega. |
| `js/main.js` | Tez jaanch | Har frame DOM padhna mehnga hai. Isliye `isSceneHidden()` ka nateeja 250ms ke liye cache karo (`this._hiddenCheckAt`), ya `showMainMenu()` / `hideMainMenu()` (`index.html` lagbhag line 1728 aur 1740) mein ek flag `window.pfSceneHidden = true/false` set karo. |
| Dhyan | Match ke beech | Agar kabhi match ke beech koi overlay khule (jaise Settings), to physics pehle se pause hota hai (`hudController.isPaused()`), isliye koi asar nahi. Phir bhi test karna. |

**Test:**
- HQ par 5 minute rakho: phone garam na ho.
- Chrome DevTools → Performance mein menu par lagbhag 0% GPU.
- Match shuru karo: intro, camera aur arena sab theek chalein.
- Result card ke peeche desk dikhe.
- Menu se match, match se menu 10 baar: koi atakna ya kala screen na ho.

> 🛑 **Approval gate:** yeh hissa poora hone par upar wale format mein "Check karo" report do, aur user ki "haan" ke baad hi agla hissa shuru karo.

### 0-B. Story: shuru ke stage aasaan — 🟢 (balance badalta hai) — ✅ DONE (branch balance/story-early-easy, commit user aakhir mein karega). XP: asli bot level

**Abhi kya hota hai:**
- Story mein bot ki mushkil Settings ki difficulty se aati hai, jo pehle se **NORMAL** hai (`js/storage.js` line 40).
- `CAMPAIGN_STAGES` mein stage 1 ke liye "easy" likha hai, lekin `window.launchStageMatch` (`index.html` lagbhag line 2377) us value ko use nahi karta.
- Har stage par bas nishane ki galti ±12% badalti hai (`setStageScale`).
- Isliye stage 1 se hi Normal bot milta hai:

  | Setting | Normal bot | Easy bot |
  |---|---|---|
  | Nishane ki galti | 6° | 20° |
  | Knockout ki koshish | 70% | 20% |
  | Galti karne ka chance | 8% | 35% |

**Khiladi ko kya fark dikhega:**
- Pehle 2 stage aasaan lagenge, aur bachcha jeet kar game ka maza samjhega.
- Mushkil dheere-dheere badhegi. Stage 6 se woh difficulty milegi jo usne Settings mein chuni hai.

**Niyam (ek seema; chuni hui difficulty usse zyada nahi hogi):**

| Stage | Bot ki mushkil |
|---|---|
| 1–2 | Zyada se zyada EASY |
| 3–5 | Zyada se zyada NORMAL |
| 6–11 | Jo player ne chuna (EASY / NORMAL / HARD) |

Agar player ne EASY chuna hai, to har jagah EASY hi rahega.

**Files mein badlav:**
| File | Kya badlega | Kaise |
|---|---|---|
| `index.html` | Helper | `window.pfStoryBotLevel(stageId, chosen)`: `const order = ['easy','normal','hard']; const cap = stageId <= 2 ? 'easy' : (stageId <= 5 ? 'normal' : 'hard'); return order[Math.min(order.indexOf(chosen), order.indexOf(cap))];` |
| `index.html` `window.launchStageMatch` | Bot set karna | Jahan `setStageScale(stageId)` call hota hai (function ke andar lagbhag 40vi line), wahan pehle `gameEngine.botAI.setDifficulty(pfStoryBotLevel(stageId, chosen))` karo. `chosen` = save ka `settings.difficulty`. **Save mein `settings.difficulty` mat badlo**; yeh sirf is match ke liye hai. |
| `js/main.js` | XP aur star | `processMatchEnd` ko `difficulty: this.difficulty` jaata hai. Woh chuni hui difficulty hi rahe (XP ke niyam na badlein), **ya** asli bot level bhejo. ⚠️ **User tay kare:** stage 1–2 par NORMAL chuna ho aur bot EASY ho, to jeet ka XP NORMAL wala mile ya EASY wala? (Sujhaav: asli bot level bhejo, taaki star ka niyam "HARD par 3-0 = 3 star" sachcha rahe.) |
| `index.html` Gauntlet card | Sach dikhana | `syncCampaignMap` mein `diffLabel` (lagbhag line 2958) har stage ke liye `pfStoryBotLevel(id, botDiff)` se dikhao, taaki card par wahi likha ho jo bot sach mein hai. |
| Match setup screen | Sach dikhana | Agar setup screen par difficulty dikhti hai, to wahan bhi yahi helper. |

**Test:**
- Naya save, Settings mein NORMAL. Stage 1 par card par "EASY" dikhe, aur bot kai baar chooke.
- Stage 3 par NORMAL. Settings mein HARD chuno: stage 6 se HARD.
- Settings mein EASY chuno: sab stage EASY.
- Purani save (stage 7 par) par koi farak nahi.

> 🛑 **Approval gate:** yeh hissa poora hone par upar wale format mein "Check karo" report do, aur user ki "haan" ke baad hi agla hissa shuru karo.

### 0-C. Arcade: poori mushkil ek seedhi line — 🟢 (balance badalta hai) — ✅ DONE (raasta B; commit user aakhir mein karega)

> **Badla hua faisla (2026-12-13, user: "b karo"):** sirf level 1–5 theek karne se poora game theek nahi hota tha.
> - Level 5→6 par bot ka poora type badal jaata tha, aur har boss par sakhti uchhalti thi.
> - Isliye locked `js/bot.js` mein user ki ijaazat se `setSkill(0..2)` joda, jo beech ka bot level deta hai. Purane EASY, NORMAL aur HARD waise hi hain.
> - Arcade ke 20 level aur Story ke 11 stage ab is beech wale level se ek seedhi line mein mushkil hote hain. Neeche ka purana tareeka ab lagu nahi hai.
> - Poori jaankari: `handoff/change_notes/2026-12-13_step0C-arcade-warmup-curve.md`.

**Abhi kya hota hai:**
- `js/arcade.js` `levelInfo()` (lagbhag line 71). Warm-up (level 1–5) mein nishane ki sakhti ka step `1 → 4 → 6 → 9 → 11` jaata hai (1 sabse dheela, 11 sabse tez).
- Level 1 se 2 par seedha 3 step ki chhalaang hai, aur level 5 (boss) par seedha 11.
- HARD track mein level 1–5 par bhi Normal bot hai.
- Phone report: "level 2 ka bot aasaani se jeet jaata hai."

**Khiladi ko kya fark dikhega:**
- Level 1 se 5 dheere-dheere mushkil honge.
- Boss level phir bhi baaki se mushkil hoga, lekin ekdum se nahi.

**Files mein badlav:**
| File | Kya badlega | Kaise |
|---|---|---|
| `js/arcade.js` `levelInfo()` | Warm-up ka step | `else if (warm) scale = 1 + Math.round((n - 1) * 10 / 4);` ki jagah `else if (warm) scale = n;` (level 1→1, 2→2, 3→3, 4→4). |
| `js/arcade.js` `levelInfo()` | Boss ki sakhti | `if (boss) scale = 11;` ki jagah: warm-up boss (level 5) par `scale = 6`; baaki boss (10, 15, 20) par 11 hi rahe. Yaani `if (boss) scale = (warm ? 6 : 11);` |
| `js/arcade.js` | EASY track | Wahi rahe (pehle se dheere badhta hai: `1 + round((n-1)*10/19)`). |
| Dhyan | Purani save | Arcade ki save (`penfight_arcade_v1`) mein sirf khule level aur star hain. Sakhti har baar `levelInfo()` se nikalti hai, isliye purani save par koi asar nahi. |

**Test:**
- NORMAL track level 1–5 aur HARD track level 1–5 khelo. Mushkil dheere badhe, aur level 2 par bot pehle se kam tez ho.
- Level 6 se pehle jaisa.

> 🛑 **Approval gate:** yeh hissa poora hone par upar wale format mein "Check karo" report do, aur user ki "haan" ke baad hi agla hissa shuru karo.

### 0-D. Phone par naapna (Antigravity) — fixes ke baad — ✅ meter DONE (commit user aakhir mein); phone naapna Antigravity ka baaki

- [x] **Pehle (Claude code karega):** ✅ bana diya. Chalu karne ka tareeka: `?fps=1`, `localStorage.pfFps='1'`, ya **Home par "OFFLINE READY" ko 3 second mein 5 baar tap** (phone app ke andar yahi aasaan hai; dobara 5 tap = band). Pehle: asli game mein FPS meter nahi tha. Abhi wala meter sirf `sandbox/arena_sandbox.js` mein hai. `js/main.js` mein `?fps=1` URL param par ek chhota kona-label (fps + draw calls, har 0.5s update) jodo, jo bina param ke bilkul na dikhe. Android ke liye `localStorage.pfFps = '1'` se bhi chalu ho sake.
- [ ] Redmi 6 Pro aur Samsung A30, LOW graphics: har arena (A–E) ka FPS, upar wale meter se.
- [ ] HIGH graphics par bhi wahi.
- [ ] 10 minute lagaatar khelne ke baad phone kitna garam hua; notification shade normal speed se aaye.
- [ ] HQ / menu par 5 minute: phone thanda rahe.
- [ ] 3–4 bachche Story stage 1–3 khelein: kitni baar jeete aur haare, aur kahan game chhoda. Note karo.

> 🛑 **Approval gate:** yeh hissa poora hone par upar wale format mein "Check karo" report do, aur user ki "haan" ke baad hi agla hissa shuru karo.

---

## Niyam (sab features par lagne wale)

1. **Locked files:** `js/pens.js`, `js/desk.js`, `js/rules.js`, `js/bot.js`, `js/progression.js`, `js/storage.js`.
   - Inme badlav sirf user ki saaf manzoori ke baad hoga.
   - Har feature par 🔒 ya 🟢 likha hai:

     | Nishaan | Matlab |
     |---|---|
     | 🟢 | Koi locked file nahi chhooni |
     | 🔒 | Locked file badlegi, pehle manzoori chahiye |

2. **100% offline:** koi CDN, font ya library internet se nahi aayegi. Nayi awaaz ya photo `assets/` mein rakhni hogi.
3. **Mobile:** portrait layout, har button kam se kam 48px, hover nahi. Har animation tap karke skip ho sake.
4. **Har web file badalne ke baad:**
   - `index.html` mein us file ka `?v=` version badhana;
   - file ko `android/app/src/main/assets/` mein copy karna, phir `cmp` se jaanch;
   - `handoff/change_notes/` mein note likhna (`TEMPLATE.md` se).
5. **Teen bhasha:** har naya text `js/i18n.js` mein `english`, `hinglish` aur `hindi` teeno mein jaaye. Code mein `window.t('key')` aur fallback English likho.
6. **Kam effects:** Settings mein "Kam effects" ka switch. ON hone par confetti ke tukde aadhe, aur shake band.
   - Iske liye `js/extras.js` ka `prefs` (localStorage `penfight_extras_v1`) use karo.
   - Wahan pehle se `vibe`, `aim` aur `slowmo` hain. Naya pref `lowfx: false` jodo.
   - `storage.js` mat chhoona.
7. **Branch:** har feature alag branch par, jaise `feat/ko-moment` aur `feat/pen-reveal`. Merge sirf user karega.


---

## 1. Knockout ka pal (match ke beech) — 🟢 — ✅ DONE (commit user aakhir mein karega)

### Khiladi ko kya dikhega
- Pen desk se girne lagta hai. Game pehle se aadha second slow-motion mein jaata hai aur phone vibrate hota hai.
- **Naya:**
  - camera 0.3 second halka hilega;
  - screen par bade comic akshar aayenge: **"DHADAAM!"** (rival gira), ya **"OH NO!"** (apna pen gira);
  - zor ki takkar par chhota **"THAK!"** aayega, aur takkar ki jagah 6–8 safed-peeli chingariyan udengi.

### Pehle se kya bana hai
- Slow-mo:
  - `js/main.js` `onPenFell()` (lagbhag line 1307) mein `slowMoUntil` set hota hai;
  - loop (lagbhag line 1508) `dt * 0.3` chalata hai;
  - Settings pref ka naam `slowmo` hai.
- Vibration: `window.pfHaptic('ko')` aur `pfHaptic('clack', strength)`.
- Takkar ki pehchaan: `js/main.js` `checkPenClack()` (lagbhag line 1313) mein `relSpeed` milti hai.

### Files mein badlav
| File | Kya badlega | Kaise |
|---|---|---|
| `js/main.js` | `onPenFell()` ko pata ho kaunsa pen gira | Do jagah (lagbhag line 770–785) `this.onPenFell()` ko `this.onPenFell('player')` / `this.onPenFell('opponent')` karo. `onPenFell(who)` mein 4 kaam: `window.hudController.showImpactWord(who === 'opponent' ? 'DHADAAM!' : 'OH NO!', 'big')`, `shakeCamera(0.012, 300)`, `pfHaptic` (pehle se hai) aur slow-mo (pehle se hai). |
| `js/main.js` | Zor ki takkar par "THAK!" | `checkPenClack()` mein, jahan `synth.playClack(...)` hai: agar `relSpeed > 0.9` to `showImpactWord('THAK!', 'small')` aur `spawnSparks(position)`. Position = dono pens ke `body.translation()` ka beech. |
| `js/arena/arena_game.js` | Camera shake | Naya export `shakeCamera(amount, ms)`. `updateArena(ge, dt)` mein `applyCameraView` ke baad camera position mein chhota random offset jodo, jo `ms` mein ghat kar 0 ho jaaye. `lowfx` ON ho to kuch na karo. Shake ke baad camera wapas apni jagah aaye. |
| `js/arena/arena_game.js` | Chingariyan | Naya export `spawnSparks(pos)`. 8 chhote `THREE.Mesh` (ya ek `THREE.Points`) 0.4 second mein bahar udein aur fade hon. Har baar naye mesh mat banao; ek pool banao aur reuse karo, taaki memory na badhe. |
| `js/hud.js` | Comic akshar | Naya method `showImpactWord(text, size)`. Ek `<div class="hud-impact">` 0.6 second ke liye dikhe: bada hokar thoda ghoome, phir fade ho. Ek waqt par sirf ek word; naya aaye to purana hata do. |
| `css/hud.css` | Akshar ka style | `.hud-impact`: comic font (`Anybody`, jo `assets/fonts/` mein hai), peela text, kaala mota border (`-webkit-text-stroke`). Animation `@keyframes hud-impact-pop` (scale 0.3 → 1.2 → 1, rotate -8deg). `pointer-events: none`. |
| `js/i18n.js` | Teen bhasha | Keys `hud.impact_ko`, `hud.impact_fall`, `hud.impact_hit`. |

### Test
- 10 knockout karo. Har baar ek hi word aaye aur shake ho.
- Phone par FPS na gire.
- `lowfx` ON karne par shake band ho jaaye.
- Pause dabane par animation atke nahi.

> 🛑 **Approval gate:** yeh hissa poora hone par upar wale format mein "Check karo" report do, aur user ki "haan" ke baad hi agla hissa shuru karo.

---

## 2. Pen Reveal screen + confetti — 🟢 — ✅ DONE (Claude ne test karke final kiya; commit user aakhir mein karega)

### Khiladi ko kya dikhega
- Stage jeeta aur naya pen khula. Result card se **pehle** poori screen andheri hogi.
- Beech mein ek **pencil box** hilega (0.8s), khulega, aur usme se roshni niklegi.
- Naya pen ki photo ghoomti hui bahar aayegi, saath mein uska naam aur 3 stats (speed, weight, grip).
- Taaliyan bajengi, stationery ki baarish hogi aur phone vibrate hoga.
- Neeche bada button **"ABHI USE KARO"** naya pen turant chun lega. Chhota button **"BAAD MEIN"** result card par le jaayega.
- Screen par kahin bhi tap karne se animation seedhe end par pahunch jaayega.

### Pehle se kya bana hai
- Pen kab khulta hai: `index.html` mein `COMPASS_PENS` (lagbhag line 3087) mein har pen ka `reqStage` hai (1, 1, 3, 5, 8, 10).
  - Pen tab khula maana jaata hai jab `highestStageUnlocked >= reqStage`.
  - Matlab naya pen pata karne ke liye `progression.js` badalna **zaroori nahi**.
- Pen ki photo aur stats: `window.pfPenData(key)` deta hai `{ img, name, mass, agility, grip, weight }`.
- Pen chunna: `index.html` `window.handleCompassEquipAction` (lagbhag line 3359).
- Awaazein: `cheer.mp3` (`AudioManager.playRoundWin`), `sfx_level_up.mp3`.

### Files mein badlav
| File | Kya badlega | Kaise |
|---|---|---|
| `js/main.js` | Match se pehle aur baad ka stage yaad rakhna | `resolveTurnOutcome()` mein `processMatchEnd` se **pehle** `const prevHighest = this.progression.highestStageUnlocked;`. Baad mein `progResult.highestStageUnlocked` se compare karo, aur `matchResultController.show({... , prevHighestStage: prevHighest })` mein bhejo. |
| `index.html` | Naye pens ki list | Chhota helper `window.pfNewlyUnlockedPens(prev, now)`, jo `COMPASS_PENS` se woh pens lautaye jinka `reqStage > prev && reqStage <= now` (aur `unlockedDefault` na ho). Equip ke liye helper `window.pfEquipPen(key)` jodo, ya `handleCompassEquipAction` ka andar wala save-code use karo. |
| `index.html` | Reveal ka markup | `<div id="pen-reveal" class="pr-root" hidden>` (body ke top level par, kisi overlay ke andar nahi). Andar: pencil box ki image ya CSS box, `<img id="pr-pen-img">`, naam, 3 stat bars, aur do buttons. |
| **Naya** `js/pen_reveal.js` | Reveal chalana | `window.penReveal.show(penKey) → Promise`. Kram: box hile (CSS class) → khule → pen aaye → `celebrate.burst('stationery')` → buttons. "ABHI USE KARO" par `pfEquipPen(key)`, phir promise resolve. Ek se zyada pen khule to ek-ek karke dikhao. |
| `js/match_result.js` | Reveal pehle, card baad mein | `show(data)` ki shuruaat mein: agar `pfNewlyUnlockedPens(data.prevHighestStage, prog.highestStageUnlocked)` khaali nahi, to pehle `await window.penReveal.show(...)`, phir card. |
| **Naya** `css/pen_reveal.css` | Style aur animation | `@keyframes pr-shake`, `pr-open`, `pr-rise` (pen `rotateY` 0 → 720deg). Asli 3D model ki jagah **photo ka CSS 3D flip** use karo, taaki 3D scene par bojh na pade. |
| **Naya** `js/celebrate.js` | Confetti engine (sab jagah kaam aayega) | Ek `<canvas>`, poori screen, `pointer-events: none`, z-index sabse upar. `celebrate.burst(type, opts)`: `type` = `'paper' \| 'stationery' \| 'chalk' \| 'final'`. Tukde `requestAnimationFrame` se 2–3 second chalein, phir canvas khaali aur loop band. `lowfx` ON ho to tukde aadhe. Koi bahar ki library nahi. |
| `js/i18n.js` | Text | `reveal.new_pen` ("NAYA PEN!"), `reveal.use_now` ("ABHI USE KARO"), `reveal.later`. |
| `assets/audio/` (optional) | Box khulne ki awaaz | Antigravity ek chhoti CC0 `sfx_reveal.mp3` laaye. Na mile to `sfx_level_up.mp3` use karo. |

### Test
- Naya save banao (Settings → reset). Stage 1 aur 2 jeeto. Stage 2 jeetne ke baad (`highestStage` 3) Gripper khule aur reveal aaye.
- Pehle se khula pen dobara reveal na ho.
- "ABHI USE KARO" ke baad agla match naye pen se ho.
- Tap karke skip ho. Hindi bhasha mein text na kate.

> 🛑 **Approval gate:** yeh hissa poora hone par upar wale format mein "Check karo" report do, aur user ki "haan" ke baad hi agla hissa shuru karo.

---

## 3. Medal ka thappa — 🟢 — ✅ DONE (Claude ne test karke final kiya; commit user aakhir mein karega)

### Khiladi ko kya dikhega
- Result card par medal ek line mein nahi aayega. Woh upar se **stamp ki tarah thappa** maar kar chipkega, halke jhatke aur chalk ki dhool ke saath.
- Do medal hon to ek-ek karke (0.6s ka gap) aayenge, aur har thappe par awaaz aayegi.

### Pehle se kya bana hai
- `js/match_result.js` (lagbhag line 310) badges ko `.rs-badge` list mein ek saath likhta hai.
- `sfx_badge_unlock` ek baar, 2200ms par, bajti hai.

### Files mein badlav
| File | Kya badlega | Kaise |
|---|---|---|
| `js/match_result.js` | Ek-ek karke thappa | Har `.rs-badge` ko pehle `is-waiting` class do. Phir `i * 600ms` par `is-stamped` class, `AudioManager.play('badge_unlock')` aur `celebrate.burst('chalk', { x, y })` (badge ki jagah par). Purana ek baar wala badge sound hata do, taaki awaaz do baar na baje. |
| `css/match_result.css` | Thappe ki animation | `.rs-badge.is-stamped`: `@keyframes rs-stamp` (scale 2.2 + opacity 0 → scale 0.95 → 1, thoda rotate -6deg). Card par chhota shake: `.rs-card.is-thud`, 120ms. |

### Test
- Pehli jeet par FIRST_BLOOD ka thappa aaye.
- 3-0 hard jeet par 2–3 thappe ek-ek karke aayein, aur har thappe par ek hi awaaz aaye.

> 🛑 **Approval gate:** yeh hissa poora hone par upar wale format mein "Check karo" report do, aur user ki "haan" ke baad hi agla hissa shuru karo.

---

## 4. Rank up: "PROMOTED!" — 🟢 — ✅ DONE (Claude ne test karke final kiya; commit user aakhir mein karega)

### Khiladi ko kya dikhega
- School ki ghanti bajegi. Board par chalk se **"PROMOTED!"** likha aayega.
- Purana rank kat jaayega aur naya rank likha jaayega, saath mein chalk ki dhool.

### Pehle se kya bana hai
- `js/match_result.js` mein `_isLevelUp(prog)` aur `#rs-levelup` patti hai.
- `AudioManager.playBell()` maujood hai, aur `level_up` ki awaaz 1200ms par bajti hai.

### Files mein badlav
| File | Kya badlega | Kaise |
|---|---|---|
| `js/match_result.js` | Purana aur naya rank | Level up par purana level `levelFromXp(prog.totalXp - prog.earnedXp)` se nikalo. Patti mein `<s>PURANA</s> → NAYA` dikhao, aur `celebrate.burst('chalk')`. |
| `css/match_result.css` | Chalk effect | "PROMOTED!" ko chalk font aur kaale board wali patti par likho. Text `clip-path` se baayen se daayen "likha" jaaye (0.7s). Purane rank par line kheenchne ki animation. |
| `js/i18n.js` | Text | `rs.promoted`. |

### Test
- Itna XP lo ki level badle. Patti mein purana rank kata hua dikhe aur ghanti baje.

> 🛑 **Approval gate:** yeh hissa poora hone par upar wale format mein "Check karo" report do, aur user ki "haan" ke baad hi agla hissa shuru karo.

---

## 5. Celebration kitna bada, kab — ✅ DONE (Claude ne test karke final kiya; commit user aakhir mein karega)

`celebrate.burst()` (feature 2 wali file) se:

| Pal | Effect | Kahan se call |
|---|---|---|
| Round jeetna | Kuch nahi (KO word kaafi hai) | — |
| Match / stage jeetna | `burst('paper', { team: true })`: kaagaz ke tukde, team ke rang mein | `js/match_result.js` `show()`, jab `isWin` ho |
| Medal | `burst('chalk')` | Feature 3 |
| Naya pen | `burst('stationery')` | Feature 2 |
| Rank up | `burst('chalk')` + ghanti | Feature 4 |
| Final (stage 11) jeetna | `burst('final')`: kaagaz + sunehre sitare, 3 second | `match_result.js`, jab `currentStage === 11 && isWin` ho |

**Niyam:** jitna bada inaam, utna bada celebration. Har jagah ek jaisa confetti na ho.

> 🛑 **Approval gate:** yeh hissa poora hone par upar wale format mein "Check karo" report do, aur user ki "haan" ke baad hi agla hissa shuru karo.

---

## 6. "Agla inaam" bar — 🟢 — ✅ DONE (Claude ne test karke final kiya; commit user aakhir mein karega)

### Khiladi ko kya dikhega
- HQ aur result card par ek patti, jaise: **"PILOT V5: 2 stage aur!"**, saath mein pen ki dhundhli (locked) photo.
- XP rank ke 80% se upar ho to: **"Agle rank tak sirf 40 XP!"**

### Pehle se kya bana hai
- Pen kab khulega: `COMPASS_PENS[].reqStage`.
- Abhi ka stage: save mein `progression.highestStageUnlocked`.
- XP aur level: `prog.levelInfo` (`currentXp`, `levelMinXp`, `nextLevelMinXp`).

### Files mein badlav
| File | Kya badlega | Kaise |
|---|---|---|
| `index.html` | Helper | `window.pfNextReward(save)` lautaye `{ pen, stagesLeft }`: woh pehla pen jiska `reqStage > highestStage`, aur `stagesLeft = reqStage - highestStage`. Sab pen khul gaye hon to `null`. |
| `index.html` | HQ par patti | `hq-ribbon` ke neeche nayi `<div id="hq-next-reward">`. Ise `syncMenuProfile` wale hisse (lagbhag line 2857, jahan rival pen label bharta hai) mein bharo. Photo par CSS `filter: grayscale(1) brightness(0.5) blur(1px)`. |
| `js/match_result.js` | Result card par patti | XP bar ke neeche ek line: agar `(currentXp - levelMinXp) / (nextLevelMinXp - levelMinXp) >= 0.8` ho to "Agle rank tak X XP", warna agle pen ki line. |
| `css/menu.css`, `css/match_result.css` | Style | Chhoti patti, 48px oonchi, pen photo 36px. |
| `js/i18n.js` | Text | `hq.next_pen` ("{pen}: {n} stage aur!"), `rs.xp_to_rank` ("Agle rank tak {n} XP!"). |

### Test
- Naye save par patti mein "GRIPPER: 2 stage aur" jaisa dikhe.
- Stage jeetne par number ghate. Sab pen khulne par patti chhup jaaye.

> 🛑 **Approval gate:** yeh hissa poora hone par upar wale format mein "Check karo" report do, aur user ki "haan" ke baad hi agla hissa shuru karo.

---

## 7. Locked pens kaale saaye jaise — 🟢 — ✅ DONE (Claude ne test karke final kiya; commit user aakhir mein karega)

### Khiladi ko kya dikhega
- Pen Pouch mein band pen **kaale saaye** jaise dikhenge, aur har ek par likha hoga **"Stage 5 jeeto"**.

### Files mein badlav
| File | Kya badlega | Kaise |
|---|---|---|
| `index.html` | Pen Pouch list (lagbhag line 3262, jahan `<img src="${pen.slotThumb}">` banta hai) | Locked pen par `<img>` ko class `pp-silhouette` do, aur neeche label `T('pp.win_stage', 'Stage {n} jeeto')`. |
| `css/compass.css` | Saaya | `.pp-silhouette { filter: brightness(0) opacity(.75); }` |
| `js/i18n.js` | Text | `pp.win_stage`. |

> 🛑 **Approval gate:** yeh hissa poora hone par upar wale format mein "Check karo" report do, aur user ki "haan" ke baad hi agla hissa shuru karo.

---

## 8. Rival ki personality aur "BADLA LO!" — 🟢 — ✅ DONE (Claude ne test karke final kiya; commit user aakhir mein karega)

### Khiladi ko kya dikhega
- Pehle se: match ke beech rival taunt karta hai, aur result par jeet ya haar ki line aati hai.
- **Naya:**
  - match intro mein rival ki ek line aayegi, jaise Bunty: *"Aaj tera pen tootega!"*;
  - kisi rival se haarne ke baad HQ aur Gauntlet par us stage ka button **"BADLA LO! 🔥"** ban jaayega;
  - badla lene par result card par khaas line aayegi: *"Badla poora!"*

### Pehle se kya bana hai
- `window.pfRivalDialogue(stageId, 'taunt' | 'win' | 'lose')` (`js/i18n.js` lagbhag line 2355).
- `js/hud.js` (lagbhag line 734) taunt dikhata hai, aur `js/match_result.js` (lagbhag line 243) win/lose line.
- Intro: `js/arena/arena_game.js` `startIntro()` mein banner hai.

### Files mein badlav
| File | Kya badlega | Kaise |
|---|---|---|
| `js/extras.js` | Haar yaad rakhna | `prefs` ki tarah naya `s.revenge = { stage: n }`. Helpers `window.pfSetRevenge(stage)`, `pfClearRevenge()`, `pfRevengeStage()`. (Yeh `storage.js` nahi, alag localStorage key hai.) |
| `js/match_result.js` | Haar/jeet par set ya clear | Story mein haar par `pfSetRevenge(stage)`. Usi stage par jeet par `pfClearRevenge()` aur line `rs.revenge_done`. |
| `index.html` | Button ka text | Gauntlet active card ke `FIGHT!` button aur HQ ke `btn-fight-now` mein: agar `pfRevengeStage() === id` to text "BADLA LO! 🔥", aur class `is-revenge` (laal chamak). |
| `js/arena/arena_game.js` | Intro line | `startIntro()` ke banner mein rival ka naam aur `pfRivalDialogue(stage, 'intro')`. |
| `js/i18n.js` | Nayi lines | Har stage ke liye `'intro'` line (11 × 3 bhasha), aur `gt.revenge`, `rs.revenge_done`. |

> 🛑 **Approval gate:** yeh hissa poora hone par upar wale format mein "Check karo" report do, aur user ki "haan" ke baad hi agla hissa shuru karo.

---

## 9. 3 star ke lakshya saaf dikhana — 🟢 (dikhana) / 🔒 (niyam badalna) — ✅ DONE (dikhana; niyam nahi badle)

### Khiladi ko kya dikhega
Har Gauntlet card par 3 lakshya, aur poore hue wale par tick:
- ⭐ Jeeto
- ⭐⭐ 3-0 se jeeto
- ⭐⭐⭐ HARD par 3-0 se jeeto

### Pehle se kya bana hai
- Star ke niyam `js/progression.js` (lagbhag line 371) mein pehle se hain: jeet = 1, 3-0 = 2, hard + 3-0 = 3.
- Isliye **sirf dikhana 🟢 hai**.

### Files mein badlav
| File | Kya badlega | Kaise |
|---|---|---|
| `index.html` | Gauntlet card (`syncCampaignMap`, lagbhag line 2940) | Active card mein `starRow` ke neeche 3 chhoti lines. Save ke `progression.stageStars[id]` se tick lagao. |
| `js/i18n.js` | Text | `gt.star1`, `gt.star2`, `gt.star3`. |
| 🔒 `js/progression.js` | **Sirf agar** naye niyam chahiye (jaise "2 flick mein KO") | `processMatchEnd` mein `stageStarsEarned` ka formula. **User ki manzoori ke baad hi.** |

> 🛑 **Approval gate:** yeh hissa poora hone par upar wale format mein "Check karo" report do, aur user ki "haan" ke baad hi agla hissa shuru karo.

---

## 10. Streak aur "ONE SHOT!" — 🟢 (dikhana) / 🔒 (badge banana) — ✅ DONE (dikhana; badge nahi banaya)

### Khiladi ko kya dikhega
- Lagaatar jeet par result card par **"3 WIN STREAK 🔥"**.
- Ek hi flick mein rival ko girane par match ke beech **"ONE SHOT!"** ka banner.

### Pehle se kya bana hai
- `winStreak` aur `highestWinStreak` save mein hain (`progression`).

### Files mein badlav
| File | Kya badlega | Kaise |
|---|---|---|
| `js/match_result.js` | Streak patti | Save se `progression.winStreak` padho. 2 ya usse zyada ho to patti dikhao. |
| `js/main.js` | One shot | `matchStats` mein round ke flick gino. Rival gira aur us round mein player ka pehla hi flick tha, to `showImpactWord('ONE SHOT!', 'big')`. |
| 🔒 `js/progression.js` | **Sirf agar** "ONE SHOT" ko asli badge banana ho | `BADGES` mein nayi entry. Manzoori chahiye. Honors ki ginti "16" bhi badlegi (`index.html`). |

> 🛑 **Approval gate:** yeh hissa poora hone par upar wale format mein "Check karo" report do, aur user ki "haan" ke baad hi agla hissa shuru karo.

---

## 11. Haar ke baad bhi hausla — 🟢 (text) / 🔒 (XP) — ✅ DONE (text; XP nahi badla)

### Khiladi ko kya dikhega
- Haarne par: **"Bas 1 round se reh gaye! Phir try karo"**, aur bada **"PHIR SE"** button.

### Files mein badlav
| File | Kya badlega | Kaise |
|---|---|---|
| `js/match_result.js` | Text | `score.player === targetWins - 1` ho to "Bas 1 round se...", warna "Agli baar pakka!". |
| 🔒 `js/progression.js` | **Sirf agar** haar par XP dena ho | Manzoori chahiye. |

> 🛑 **Approval gate:** yeh hissa poora hone par upar wale format mein "Check karo" report do, aur user ki "haan" ke baad hi agla hissa shuru karo.

---

## 12. Kabhi-kabhi surprise — 🟢 (skin) / 🔒 (XP) — ✅ DONE (skin/frame; XP nahi badla)

### Khiladi ko kya dikhega
- Kabhi-kabhi (lagbhag har 4th jeet par) stage jeetne ke baad: **"SURPRISE! 🎁"**, aur ek pen skin turant khul jaaye.
- ⚠️ Sirf khelne se milega, **kabhi paise se nahi**. Bachchon wali Play Store policy mein paise wale random inaam (loot box) mana hain.

### Pehle se kya bana hai
- Skins (`fire`, `ocean`, `gold`, `neon`) `js/pens.js` `PEN_SKINS` mein hain. Woh sirf rang badalte hain, physics nahi.
- Abhi woh stars se khulte hain: `js/extras.js` (lagbhag line 125) mein `SKINS[].at`.

### Files mein badlav
| File | Kya badlega | Kaise |
|---|---|---|
| `js/extras.js` | Bonus skin | `s.reward.bonusSkins = []`. `pfPenSkin()` mein skin tab bhi khula maana jaaye jab woh `bonusSkins` mein ho. Helper `pfRollSurprise()`: jeet ginta rahe, aur har 4th jeet par ek band skin de. Random nahi, gini hui, taaki bachche ko lalach na ho. |
| `js/match_result.js` | Dikhana | Surprise mila to chhota gift box reveal (feature 2 wala `celebrate.burst('stationery')`). |
| 🔒 `js/progression.js` | **Sirf agar** "Double XP" jaisa bonus chahiye | Manzoori chahiye. |

> 🛑 **Approval gate:** yeh hissa poora hone par upar wale format mein "Check karo" report do, aur user ki "haan" ke baad hi agla hissa shuru karo.

---

## 13. Daily "tiffin box" — 🟢 (skin) / 🔒 (XP) — ✅ DONE (frame/skin; XP nahi badla)

### Khiladi ko kya dikhega
- Daily challenge jeetne par ek **tiffin box** khulega, aur usme ek skin ya frame milega.

### Files mein badlav
| File | Kya badlega | Kaise |
|---|---|---|
| `js/daily.js` | Jeet ke baad | Daily jeet par `penReveal`-jaisa chhota reveal, jisme `extras.js` ke bonus skin ya frame ho. |
| `css/` (nayi `daily_box.css` ya `arcade.css`) | Tiffin box animation | Dhakkan khulne ki animation. |
| 🔒 `js/progression.js` | Agar XP dena ho | Manzoori chahiye. |

> 🛑 **Approval gate:** yeh hissa poora hone par upar wale format mein "Check karo" report do, aur user ki "haan" ke baad hi agla hissa shuru karo.

---

## 14. Share button — 🟢 (lekin Android code bhi badlega) — ✅ DONE (Claude ne test karke final kiya; commit user aakhir mein karega)

### Khiladi ko kya dikhega
- Naya pen ya medal milne par **"SHARE"** button. Phone ki share list khulegi (WhatsApp waghera), aur card ki photo jaayegi.

### Files mein badlav
| File | Kya badlega | Kaise |
|---|---|---|
| **Naya** `js/share_card.js` | Card ki photo banana | Ek offscreen `<canvas>` (1080×1350) par pen photo, khiladi ka naam, team rang aur "PEN FIGHT" likho. Phir `canvas.toDataURL('image/png')`. Koi library nahi. |
| `js/share_card.js` | Bhejna | Android mein `window.AndroidShare.shareImage(base64)`. Browser mein `navigator.share({ files })`, aur woh na ho to download. |
| `android/.../MainActivity.java` | Native share | `@JavascriptInterface` wali class `AndroidShare`, method `shareImage(String b64)`: file cache mein likho, `FileProvider` se `Intent.ACTION_SEND` (`image/png`). `mWebView.addJavascriptInterface(new AndroidShare(this), "AndroidShare")`. |
| `android/app/src/main/AndroidManifest.xml` | FileProvider | `<provider android:name="androidx.core.content.FileProvider" ...>` aur `res/xml/file_paths.xml`. Koi nayi permission **nahi**. |
| Policy | ⚠️ | Card par sirf game ka naam, rank aur pen. Asli naam, photo ya koi personal jaankari nahi. Antigravity Families policy dobara jaanch le. |

> 🛑 **Approval gate:** yeh hissa poora hone par upar wale format mein "Check karo" report do, aur user ki "haan" ke baad hi agla hissa shuru karo.

---

## 15. Sign-up: Crew name hatana — 🟢 — ✅ DONE (Claude ne test karke final kiya; commit user aakhir mein karega)

User ka faisla (2026-12-13): **Crew name hatana hai, Team rakhni hai.**

### Khiladi ko kya dikhega
- Sign-up chhota ho jaayega: "CREW KA NAAM" wala box nahi rahega.
- Fighter pass aur Career Dossier mein "★ GULLY CREW" ki jagah team ka naam (jaise "★ TEAM BLAZE") dikhega.

### Files mein badlav
| File | Kya badlega | Kaise |
|---|---|---|
| `index.html` lagbhag line 538–545 | Crew box | Label (`attendance.school_label`) aur `#student-school-input` wala poora block hatao. |
| `index.html` line ~508, ~614 | Fighter pass | `#pass-school-name` aur `#pass-school-footer` mein team ka naam dikhao (save ke `house` se: `Nehru Red` → BLAZE, waghera; mapping sign-up chips line ~555 par hai). |
| `index.html` line ~1563 | Dossier | `#dossier-school-name` mein team naam. |
| `index.html` line ~1694–1700 (`applySchoolName`) | Crew wala code | Function ko team naam dikhane wala bana do, ya call hata do (line ~1942, ~2788, ~3716). |
| `index.html` line ~3710–3716, ~3759, ~3898 | Save karna | Naya `schoolName` save mat karo, lekin **purana `schoolName` mitana nahi** (purani save safe rahe). Line ~3759 par `schoolName: (purana value ya '')` rakho. |
| `js/i18n.js` | Purani keys | `attendance.school_label`, `admission.school_placeholder`, `attendance.crew_default` teeno bhashaon se hatao. Pehle `grep` se jaancho ki kahin aur use nahi hoti. |
| `js/attendance_ui.js` | Jaancho | Agar `student-school-input` ka zikr ho to null-safe karo ya hatao. |

### Test
- Naya sign-up: crew box na dikhe.
- Purani save (jisme `schoolName` hai) kholne par koi error na aaye aur team naam dikhe.
- Teeno bhasha mein dekhna.

> 🛑 **Approval gate:** yeh hissa poora hone par upar wale format mein "Check karo" report do, aur user ki "haan" ke baad hi agla hissa shuru karo.

---

## 16. Team ko kaam ka banana — 🟢 — ✅ DONE (Claude ne test karke final kiya; commit user aakhir mein karega)

### Khiladi ko kya dikhega
- Team ka rang (BLAZE laal, VENOM hara, STORM neela, THUNDER peela) dikhega:
  - HUD mein player ke naam ki patti par;
  - result card par;
  - share card, pen reveal aur confetti mein.
- Settings ya profile mein **"TEAM BADLO"**.
- Team ka khel par (physics, bot, XP) **koi asar nahi**.

### Files mein badlav
| File | Kya badlega | Kaise |
|---|---|---|
| `index.html` | Helper | `window.pfTeam()` lautaye `{ id: 'blaze', name: 'BLAZE', color: '#ef4444' }`, save ke `profile.house` se. Rang wahi jo sign-up chips mein hain (`--house`). |
| `css/tokens.css` ya `base.css` | CSS variable | `document.documentElement.style.setProperty('--team', color)`, app khulte waqt aur team badalne par. |
| `css/hud.css`, `css/match_result.css` | Rang lagana | Naam patti ka border ya background `var(--team)`. |
| `js/celebrate.js` | Team confetti | `burst('paper', { team: true })` mein aadhe tukde `--team` rang ke. |
| `index.html` Settings | Team badlo | Settings mein 4 chips. Pehle se maujood `window.selectHouse(name)` (lagbhag line 2669) use karo, phir `pfTeam()` dobara lagao. |

> 🛑 **Approval gate:** yeh hissa poora hone par upar wale format mein "Check karo" report do, aur user ki "haan" ke baad hi agla hissa shuru karo.

---

## 📋 Banane ka kram (sujhaav)

| # | Feature | Locked? | Kyun is kram mein |
|---|---|---|---|
| 0 | **STEP 0: menu mein 3D rokna, Story/Arcade bot ki mushkil ka kram, phone par naapna** | 🟢 | Pehle game smooth aur fair ho, tabhi inaam ka josh kaam karega |
| 1 | Knockout ka pal (1) | 🟢 | Har match mein dikhta hai; sabse sasta aur sabse asardaar |
| 2 | `celebrate.js` + Pen Reveal (2, 5) | 🟢 | Asli inaam; confetti engine aage sab jagah kaam aayega |
| 3 | Crew name hatana + Team rang (15, 16) | 🟢 | Faisla ho chuka hai; reveal aur card mein team rang chahiye |
| 4 | Medal thappa + PROMOTED (3, 4) | 🟢 | Result card ka josh |
| 5 | Agla inaam bar + locked saaye (6, 7) | 🟢 | Khelte rehne ki wajah |
| 6 | Rival intro + BADLA LO (8) | 🟢 | Dobara khelne ki wajah |
| 7 | Star lakshya, streak, haar ka text (9, 10, 11) | 🟢 | Chhote kaam |
| 8 | Surprise skin, tiffin box (12, 13) | 🟢 / 🔒 | Pehle skin wala hissa |
| 9 | Share (14) | 🟢 + Android | Native code aur policy jaanch chahiye |
| — | XP / badge / star niyam badalna | 🔒 | Sirf user ki manzoori ke baad |

## Design (Antigravity / Stitch)
Yeh `handoff/stitch_designs/` mein aaye to behtar. Na aaye to game ki maujooda comic style mein bana sakte hain:
- Pen Reveal screen;
- pencil box;
- medal ka thappa;
- "PROMOTED!" board;
- tiffin box;
- share card.

## Har feature ke baad jaanch (Antigravity)
- [ ] Redmi 6 Pro aur Samsung A30 par FPS na gire (LOW graphics par bhi).
- [ ] Har animation tap se skip ho, aur pause, back ya background mein atke nahi.
- [ ] English, Hinglish aur Hindi teeno mein text na kate (360px chaudi screen).
- [ ] `lowfx` ON par effects kam hon.
- [ ] Airplane mode mein sab chale (koi network call nahi).
- [ ] Purani save kholne par koi error na aaye.

---

## 🧪 Plan poora hone ke baad: aakhri jaanch

Saare hisse merge hone ke baad Claude ek aakhri poori jaanch karega:
- `11d2cf6` se ab tak ke saare badlav ka code review;
- locked files ki jaanch;
- offline, 48px, teeno bhasha, Android copy aur `?v=` versions;
- browser mein poora safar: sign-up → Story 1–3 → Pen Reveal → medal → Arcade 1–6 → Daily → Share.

Phir Antigravity poore game ka phone par aakhri test karega, aur kamiyan `handoff/bug_reports/` mein jaayengi.
