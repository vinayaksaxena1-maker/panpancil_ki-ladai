# FINAL PLAN: 5 arena + table के रंग + 3 camera views + intro चक्कर
**किसके लिए:** Antigravity 2.0 (बनाएगा) · **Audit:** Claude Code (सब पूरा होने के बाद) · **मंज़ूरी:** यूज़र
**तारीख़:** 2026-12-12 · **लिखा:** Claude Code · **Base:** `main` @ `a6301fa` (sandbox arena पहले से main में है)

---

## 0. शुरू करने से पहले (ज़रूरी)
- **काम कौन करेगा:** यूज़र ने 2026-12-12 को तय किया कि यह काम Antigravity करेगा।
  - `WORK_PROFILE.md` में आम नियम है कि game का कोड सिर्फ़ Claude बदलेगा। यह काम उस नियम की **यूज़र की मंज़ूर की हुई छूट** है।
  - काम चलते समय Claude इन फ़ाइलों को नहीं छुएगा, सिर्फ़ आख़िर में audit करेगा।
- **मंज़ूरियाँ (यूज़र से):**
  - ✅ `js/storage.js`: camera और intro की setting के लिए।
  - ✅ `js/desk.js` और `js/main.js`: नया arena game में लगाने के लिए। **सिर्फ़ तब, जब यूज़र sandbox का नतीजा देखकर मंज़ूरी दे (step 8)।**
  - ❌ `js/pens.js`, `js/rules.js`, `js/bot.js`, `js/progression.js`: **बिल्कुल नहीं छूने।** इनकी मंज़ूरी नहीं है।
- **Branch:**
  - पहले `main` का बिना commit वाला बदलाव commit करें: `handoff/change_notes/2026-12-12_arena-classroom-sandbox.md` के भाग 8 और 9।
  - फिर `main` से नई branch बनाएँ: `feat/arenas-camera-intro`।
  - `android/debug.keystore`, `.env`, keys और `*.apk` कभी commit न करें।
- **क्रम:** हर step के बाद यूज़र की मंज़ूरी (screenshot + fps के साथ)। दो step एक साथ नहीं।
- **100% offline:** internet से कोई CDN, font, image या script नहीं। सारी textures code में canvas से बनें।
- **Mobile:** portrait, हर touch बटन ≥ 48px, hover या सिर्फ़-keyboard वाला UI नहीं।

---

## 1. अभी क्या बना हुआ है (पहले पढ़ें)
| फ़ाइल | क्या करती है |
|---|---|
| `sandbox/arena_classroom.js` | असली जैसा Class 7 का कमरा बनाती है: दीवारें, cement फ़र्श, board, खिड़कियाँ, class की desks, teacher की table, पंखा, lights, environment map और **duel desk** (3 तख़्ते, `weatheredTopTextures()`, चौकोर लकड़ी के पाए)। Export: `buildRealisticClassroom(renderer, { quality, animateFan })`, जो `{ root, environment, makeEnvironment, board, fanBlades, duelDesk, background, fog, update, setSun, ... }` लौटाता है। |
| `sandbox/arena_post.js` | `createPhotoPass(renderer)`: "phone camera" look (AgX, पीछे धुँधला, vignette, grain)। सिर्फ़ HIGH पर। |
| `sandbox/arena_sandbox.js` + `arena.html` | Arena देखने का page: NAYA/PURANA, camera (NAYA GAME / GAME / PHOTO / GHOOMO), quality, धूप। |
| `sandbox/desk_adapter.js` | `desk.js` की जगह लगकर असली game में नया arena लगाता है। पहले frame पर: पुरानी lights हटाना, environment, धुंध, AgX और exposure 1.45। **Integration के समय यही logic main.js में जाएगा।** |
| `sandbox/game.html` | **असली game नए arena के साथ** (generated)। `index.html` बदले तो `node sandbox/make_game_page.mjs` से दोबारा बनाएँ। `?q=low` से LOW quality। |
| `handoff/tools/arena_physics_ab.js` | Physics A/B test: दोनों pages के console में चलाकर नतीजे मिलाएँ। |
| `handoff/change_notes/2026-12-12_arena-classroom-sandbox.md` | पूरा इतिहास (भाग 1–9), Claude के tests और मिले हुए फ़र्क। |

**पहले के अनुभव (अटकने से बचने के लिए):**
- **खिड़की की धूप की परछाई:** three.js `customDepthMaterial` का `alphaMap` नहीं मानता। `alphaMap` और `alphaTest` caster के **अपने material** पर लगाएँ।
- **Duel desk पर chalk:** सीधा तभी पढ़ा जाता है जब texture का `repeat.y` **positive** हो। तख़्तों का UV, तख़्ते के बीच के x से खिसकाया गया है।
- **एक लाइन वाले `for` loop:** उसमें `// comment` डालने से `}` छिप जाता है, फिर SyntaxError और page काला। हर बदलाव के बाद `node --check file.js` चलाएँ।
- **Shadow map:** 4096 फ़ोन पर भारी है। 2048 (HIGH) और 1024 (LOW) रखें।
- **fps:** PC के browser pane का fps भरोसेमंद नहीं (असली game भी वहाँ ~26 दिखाता है)। **fps सिर्फ़ फ़ोन पर नापें।**
- **Save:** `sandbox/game.html` उसी localhost save को इस्तेमाल करता है। Test से पहले `localStorage` का backup लें और बाद में वापस रखें।

---

## 2. जो किसी भी arena में कभी नहीं टूटना चाहिए
1. **Duel desk:** नाप 0.70 × 1.00 m, ऊपर की सतह **y = 0**।
   - main.js का Rapier collider (`DESK_WIDTH`, `DESK_LENGTH`, `DESK_THICKNESS`) नहीं बदलेगा।
   - Physics का कोई number नहीं बदलेगा (friction, restitution, gravity, pens)।
2. **`createDeskMesh()` के नतीजे में ये ज़रूर हों:**
   - `userData.duelDesk`: वह Group जिसमें सिर्फ़ duel desk हो। main.js का `setDeskScale()` इसे `scale.set(sc,1,sc)` से छोटा करता है (stage 3 और 11 का छोटा desk)।
   - `userData.ceilingFan`: main.js इसे `rotation.y += dt*2.8` से घुमाता है। जिस arena में पंखा न हो, वहाँ एक ख़ाली `THREE.Group` दें।
3. **`updateBlackboardDisplay(text)`** चलता रहे। जहाँ board न हो (corridor), वहाँ notice board पर लिखें या चुपचाप `return` करें। Error नहीं आना चाहिए।
4. **Camera:** view के हिसाब से fov/position बदल सकते हैं, पर उँगली का निशाना raycast से desk की सतह (y=0) पर ही रहे। `main.js:439` यह पहले से करता है, इसे न तोड़ें।
5. **Classic camera** default रहेगा और बिल्कुल पुराने जैसा (`main.js updateCameraView()`)।
6. **एक समय में memory में सिर्फ़ एक arena।** Stage बदलने पर पुराने arena की सारी geometry, material और texture `dispose()` करें (main.js का `disposePenMesh` देखें), environment का render target भी।

---

## 3. 5 arena
| # | Arena | Story stages | कमरा | रोशनी | Table (duel desk) |
|---|---|---|---|---|---|
| A | Class 7 का कमरा (अभी वाला) | 1–3 | जैसा अभी है | बाईं खिड़कियों से सुबह की धूप | हल्की भूरी पुरानी लकड़ी (अभी वाली `weatheredTopTextures`) |
| B | Lunch break वाली class | 4–6 | उसी तरह का कमरा, पर बिखरा हुआ: desks पर tiffin, पानी की बोतलें, bag, फ़र्श पर काग़ज़ के टुकड़े | दोपहर की तेज़ रोशनी (धूप ज़्यादा ऊँची और सफ़ेद, परछाइयाँ तीखी) | थोड़ी गहरी, tiffin और तेल के दाग, छल्लों के निशान |
| C | Class 8 का कमरा | 7–9 | दीवार और dado का अलग रंग (जैसे हल्का नीला/हरा dado), अलग chart/poster, board दूसरी तरफ़ या अलग board | शाम की नारंगी रोशनी, लंबी परछाइयाँ | गहरी अखरोट जैसी भूरी |
| D | Staff room के बाहर का corridor | 10 | लंबा corridor: खंभे, railing, एक तरफ़ खुला आँगन, notice board, "STAFF ROOM" वाला दरवाज़ा, दीवार से लगी bench | खुली तरफ़ से आँगन की तेज़ रोशनी | **हरी या grey paint वाली bench**, उखड़ा paint, नीचे से लकड़ी झाँकती |
| E | School hall: final | 11 | मंच, पर्दे, banner ("ANNUAL CHAMPIONSHIP" जैसा, text code से), कतारों में benches, कुछ पंखे/tube lights | ऊपर की lights जली हुई, मंच की गर्म रोशनी | चमकदार polish वाली table, हल्की चमक (कम roughness, हल्का clearcoat) |

**बाकी modes:** Arcade, Daily और Pass & Play में हर match में A–E में से कोई एक arena, **बदल-बदल कर**, एक ही arena लगातार दो बार नहीं। पिछला arena memory में याद रखें (save में रखना ज़रूरी नहीं)।

**Table के रंग की शर्त:** हर table पर लाल, नीले और काले pens, chalk box की लाइन और rubber/sharpener साफ़ दिखें।
- Sandbox में हर table पर सारे pens (`PEN_CONFIGS`) रखकर screenshot लें। यही सबूत होगा।

---

## 4. Camera: 3 views
| View | Portrait (aspect ≤ 0.75) | Note |
|---|---|---|
| **Classic** (default) | अभी वाला `main.js updateCameraView()`: fov 66, pos (0, 1.05, 0.94), lookAt (0, 0.10, -0.18) | landscape/tablet के numbers भी वैसे ही |
| **Real** | fov 60, pos (0, 0.74, 1.22), lookAt (0, 0, -0.62) | sandbox का "NAYA GAME"। Landscape: fov 52, pos (0, 0.6, 1.0), lookAt (0, 0.02, -0.7) |
| **ऊपर से** | शुरुआती numbers: fov 60, pos (0, 1.55, 0.30), lookAt (0, 0, -0.05) | ऐसे ठीक करें कि portrait और landscape दोनों में **पूरा desk** दिखे और कोई pen HUD के पीछे न छिपे |

- **Setting:** `settings.cameraView`: `'classic' | 'real' | 'top'`। Settings screen में option जोड़ें।
- **HUD:** camera बटन (≥48px, `pointer-events` चालू), जो एक tap में अगला view लगाए और save करे।
  - इसे power meter या pause बटन के ऊपर न रखें।
- **खुला घुमाने वाला camera नहीं**, क्योंकि वह उँगली खींचकर निशाना लगाने से टकराता है।
- **Text:** `js/i18n.js` में English + Hindi, जैसे "Camera: Classic / Real / Top"।
- **Test:** हर view में, portrait और landscape दोनों में:
  - flick की दिशा और ताक़त सही रहे;
  - कोई pen HUD के पीछे न छिपे;
  - छोटा desk (stage 3) भी पूरा दिखे।

---

## 5. Intro: match शुरू होने पर class का चक्कर
- **कब:** सिर्फ़ match की शुरुआत में (हर round में नहीं, "Restart Match" पर भी नहीं)।
- **लंबाई:** 3–4 सेकंड।
- **रास्ता:** हर arena का अपना:
  - दरवाज़े या पीछे की दीवार के पास से, ऊपर से शुरू;
  - board/class के ऊपर से गुज़रे;
  - नीचे आकर चुने हुए view (Classic/Real/Top) पर रुके।
  - Smooth curve इस्तेमाल करें (CatmullRomCurve3 + easing)।
- **Screen पर:** stage का नाम + rival की photo/नाम (मौजूदा HUD/dossier elements से, नई image files नहीं)।
- **Skip:** screen पर कहीं भी tap करते ही तुरंत बंद, और camera चुने हुए view पर पहुँच जाए।
- **Setting:** `settings.introEnabled` (default `true`)। Settings में "Match intro: ON/OFF"।
- **ज़रूर पक्का करें (सबसे ज़रूरी tests):**
  - Intro के दौरान **flick बंद** रहे (pointer handlers input न लें)।
  - **Turn का timer न चले** और **bot अपनी बारी शुरू न करे**। Match और turn का flow intro के बाद ही शुरू हो।
  - main.js में `setGameMode()`, `resetRound()`, `updateTurnBadge()` और bot की बारी वाला code देखें।
  - **`rules.js` और `bot.js` नहीं बदलने।** Timing main.js में ही संभालें: intro पूरा होने के बाद match का flow शुरू करें।
  - Intro के दौरान pause, Android का back बटन, app का background में जाना और "Back to HQ", सब सही से संभलें।
  - Physics/`world.step()` चलती रह सकती है (pens रुके हुए हैं), बस input न लिया जाए।

---

## 6. `js/storage.js` (मंज़ूर)
- `DEFAULT_SAVE_STATE.settings` में जोड़ें: `cameraView: 'classic'` और `introEnabled: true`।
- `_sanitizeAndMigrate()` के settings वाले हिस्से में जाँच जोड़ें:
  - `cameraView` तीन में से एक हो, नहीं तो `'classic'`;
  - `introEnabled` boolean हो, नहीं तो `true`।
- **पुरानी save मिटनी नहीं चाहिए।** जिस save में ये keys नहीं हैं, उसे default मिलें। पुराने profile-wipe bug को ध्यान में रखें (`change_notes/2026-12-10_fix-storage-profile-wipe.md`)।
- **Test:** पुरानी save (जैसे localhost वाली मौजूदा save) load करें। नाम, XP, pens और stars वैसे ही रहें।

---

## 7. काम का क्रम (हर step के बाद यूज़र की मंज़ूरी)
1. **✅ [DONE] Code को बाँटना:** `sandbox/arena_classroom.js` को दो हिस्सों में बाँटें (`sandbox/arena_core.js` + `sandbox/arena_presets.js` + facade):
   - साझा हिस्से (texture helpers, Batch, duel desk, lights/environment, dispose);
   - हर arena का अपना **preset**।
   - Arena A **बिल्कुल** अभी जैसा दिखे (पहले और बाद का screenshot verified)।
2. **✅ [DONE] Arena चुनना:** `sandbox/arena.html` में A–E के बटन (≥48px), और "dispose" की जाँच (10× rebuild `70/36 -> 70/36`, 0 leak)।
3. **✅ [DONE] Arena B, C, D, E:** एक-एक करके, हर एक की table का रंग और pen contrast वाला screenshot + यूज़र मंज़ूरी के बाद आगे बढ़ाया।
4. **✅ [DONE] Camera views:** 3 views (`classic` / `real` / `top`) + HUD बटन (`112×48 px`) `sandbox/game.html` में (`desk_adapter.js` से)। main.js अभी नहीं छुआ।
5. **✅ [DONE] Intro:** sandbox में बनाया (3.5s `CatmullRomCurve3`, skip, timer/bot/flick freeze, pause/quit safe, main.js changes documented)।
6. **✅ [DONE] Stage के हिसाब से arena:** `sandbox/game.html` में stage के हिसाब से arena (A–E), Arcade/Daily/Pass & Play में rotation, और stage बदलने पर dispose (`68/36 -> 66/35`, 0 leak)।
7. **✅ [DONE (Sandbox)] पूरा sandbox test (section 8)**, और change note (`handoff/change_notes/2026-12-12_arenas-camera-intro-sandbox.md`)। **✅ [DONE] यूज़र मंज़ूरी (2026-12-13) + Test 6 फ़ोन वीडियो/BENCH जाँच के बाद Step 8 चलाया गया।**
8. **✅ [DONE] Game में लगाना (3 हिस्सों में पूरा + `main` पर live):**
   - **✅ हिस्सा 1 (`f43186f`):** 5 arenas + LOW default (`54–60 fps`) + blob shadows + `js/arena/` (`desk.js` बिना बदले `arena_game.js` adapter से) → `handoff/change_notes/2026-12-13_step8-part1-arenas-in-game.md`।
   - **✅ हिस्सा 2 (`5d75993`):** 3 camera views (`classic`/`real`/`top`) + HUD बटन + 3.5s match intro + `js/storage.js` + `js/i18n.js` + `index.html` → `handoff/change_notes/2026-12-13_step8-part2-camera-intro.md`।
   - **✅ हिस्सा 3 (`9df4c25`):** Settings `GRAPHICS` (`LOW / HIGH`) toggle + `storage.js` migration + `i18n.js` → `handoff/change_notes/2026-12-13_step8-part3-graphics-quality.md`।
   - **✅ Bonus (`a04d6f4`):** Arena loading label (`ARENA TAIYAAR HO RAHA HAI...`) + input/timer/bot hold → `handoff/change_notes/2026-12-13_arena-loading-label.md`।
   - **⏳ बाकी (Verification):** Post-integration `arena_physics_ab.js` re-run, असली फ़ोन पर Part 2/3 की final checklist, और Claude का आख़िरी line-by-line audit।
   - Arena का code `sandbox/` से `js/arena/` में ले जाएँ (sandbox test के लिए बना रहे)।
   - `js/desk.js`: `createDeskMesh()` नया arena बनाए (arena id का parameter), और `updateBlackboardDisplay()` नए board पर लिखे।
   - `js/main.js`:
     - पुरानी lights हटाना, environment/fog/AgX/exposure लगाना (जैसे `desk_adapter.js` का `adoptScene()` करता है);
     - stage बदलने पर arena बदलना;
     - camera views;
     - intro, timer और bot को रोककर।
   - **LOW quality default** (photo pass सिर्फ़ HIGH पर; चाहें तो Settings में HIGH का option दें)।
   - `js/storage.js`: section 6।
   - `js/i18n.js`: नया text।
   - बदली हुई हर web file `android/app/src/main/assets/` में copy करें (sandbox/ copy नहीं होगा)।
   - जहाँ main.js/desk.js के imports लिखे हैं (`index.html` और `main.js`), वहाँ cache-bust वाला `?v=` बदलें।

---

## 8. Tests (integration से पहले, और integration के बाद दोबारा)
| Test | पास होने की शर्त | Status |
|---|---|---|
| Physics A/B (`handoff/tools/arena_physics_ab.js`), पाँचों arena बनाम पुराना game | हर shot में वही pens गिरें, जगह ~1 cm के अंदर, desk = 0.70 × 0.03 × 1.00 | ✅ Sandbox Done (0.01 cm max delta on resting shots; ⏳ Post-integration re-run pending) |
| पूरे Story stages: 1, 3 (छोटा desk), 4 (boss), 5, 6 (obstacle), 7 (timer), 8 (double flick), 9, 10, 11 (final boss) | हर stage में सही arena, twist काम करे, 3 rounds पूरे हों, result screen आए | ✅ Sandbox Done (⏳ Post-integration re-run pending) |
| Arcade, Daily, Pass & Play, 3-3 match | arena बदले, लगातार दो बार एक ही न आए | ✅ Sandbox Done (`repeats: 0`) |
| 3 camera views × portrait/landscape | flick सही, पूरा desk दिखे, HUD किसी pen को न छिपाए | ✅ Sandbox Done (430×860 & 860×430, ray err ≤ 0.00033 m) |
| Intro | skip काम करे; intro के दौरान timer और bot शुरू न हों; pause/back/background सही; Restart पर intro न आए | ✅ Sandbox Done |
| Settings | camera, intro और graphics की setting reload के बाद भी रहे; पुरानी save न मिटे | ✅ Step 8 (`js/storage.js`) Done & Browser Verified |
| Memory | लगातार 11 बार stage बदलने पर memory बढ़ती न रहे (Chrome devtools Memory / `renderer.info.memory`) | ✅ Sandbox (`68/36 -> 66/35`) & Step 8 (`98/34 -> 54/20`, 0 leak) Done |
| फ़ोन का fps (Android WebView) | हर arena LOW पर ≥ 50 fps (लक्ष्य 60); HIGH अलग से लिखें | ✅ Test 4/5: LOW `54–60 fps`, HIGH `15–21 fps` (Redmi Note 6 Pro); ⏳ Part 2/3 Phone Re-verify Pending |
| फ़ोन पर arena बनने का समय | हर arena का लिखें; 3 s से ज़्यादा हो तो loading दिखाएँ | ✅ Loading label (`ARENA TAIYAAR HO RAHA HAI...`) `a04d6f4` में लगा दिया; ⏳ Phone timing Pending |
| Console | कोई error या warning नहीं | ✅ Sandbox Done (`0` errors) |
| Offline | बिना internet (airplane mode) game चले | ✅ Sandbox Done (0 external URLs/CDNs) |

---

## 9. Claude को audit के लिए क्या देना है
- हर step का change note `handoff/change_notes/` में (`TEMPLATE.md` के हिसाब से), screenshots और fps के साथ।
- Branch का नाम और commits की सूची।
- Physics A/B का output (पाँचों arena, integration से पहले और बाद)।
- फ़ोन के fps और arena बनने के समय की table।
- पता हुई कमियाँ और अधूरे काम की सूची।

**Claude का audit इन बातों पर होगा:**
- physics का कोई number और `pens.js`, `rules.js`, `bot.js`, `progression.js` में कुछ नहीं बदला;
- `desk.js` / `main.js` / `storage.js` का diff, लाइन-दर-लाइन (save migration, dispose, intro में timer और bot को रोकना);
- A/B test दोबारा;
- HUD बटन का touch size;
- offline (कोई CDN नहीं);
- Android assets की copy बिल्कुल एक जैसी;
- git में keystore/apk नहीं।
