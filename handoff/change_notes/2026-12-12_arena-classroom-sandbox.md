# 📝 CHANGE NOTE: Realistic 3D classroom arena — सिर्फ़ SANDBOX में

**तारीख़:** 2026-12-12
**लिखा:** Claude Code
**Branch / Commit:** `feat/arena-classroom-sandbox` (uncommitted)
**किस डिज़ाइन/डेटा से:** कोई नहीं। सब कुछ code से बना है: textures, रोशनी, reflections। कोई image या CDN नहीं, 100% offline।

## यूज़र का फ़ैसला
- अभी arena **सिर्फ़ sandbox में** बने, ताकि कमी हो तो game ख़राब न हो।
- Theme: **असली (realistic) classroom**।
- Game की कोई फ़ाइल नहीं बदली (`index.html`, `js/`, `css/`, `android/` सब वैसे ही)। Android assets में भी कॉपी **नहीं** किया।

## पुराना arena cartoon क्यों लगता था
1. **रोशनी बहुत सपाट थी:** ambient 1.25 और hemisphere light, इसलिए हर चीज़ बराबर चमकती थी, कहीं गहराई नहीं।
2. **कोई reflection नहीं था:** polish वाली लकड़ी और pens प्लास्टिक जैसे लगते थे।
3. **Textures gradient से रंगे थे:** लकड़ी के रेशे की बारीकी नहीं थी।
4. **डिब्बे जैसे नुकीले box:** कोनों पर गोलाई नहीं थी।

## नए arena में क्या है (`sandbox/arena_classroom.js`)
- **धूप सिर्फ़ खिड़की से:** दीवार में खिड़की के आकार का shadow mask है, इसलिए desk पर धूप के टुकड़े और खिड़की की सलाखों की परछाई पड़ती है। Ambient रोशनी लगभग नहीं है।
- **Reflections:**
  - एक छोटे "चमकती खिड़की वाले कमरे" से environment map बना है।
  - Desk की varnish (clearcoat), pens और फ़र्श उसमें खिड़की की चमक दिखाते हैं।
- **असली लकड़ी:**
  - हर pixel पर बनी teak की texture: पतले रेशे, लंबी धारियाँ, तख़्तों के जोड़।
  - बीच में हाथ से घिसा हिस्सा, खरोंचें, स्याही के धब्बे और compass से खुदे "K.O.", "R+S", "2026"।
  - साथ में roughness और bump map भी।
  - Chalk की boundary टूटी-फूटी, असली chalk जैसी।
- **कमरा:**
  - Plaster की दीवारें, नीचे हरा dado।
  - Terrazzo फ़र्श (tiles के जोड़ के साथ)।
  - 3 खिड़कियाँ (लोहे की सलाखें, बाहर पेड़)।
  - असली blackboard (chalk की लिखावट और डस्टर के निशान), teacher की मेज़।
  - लोहे के पैरों वाले bench-desk, बस्ता, किताब।
  - 4 tubelight और घूमता पंखा।
- **धूप की किरणें** (light shafts) और धूप में उड़ती धूल (सिर्फ़ HIGH पर)।
- Desk का नाप game जितना ही है: 0.70 × 1.00 m, top y = 0। Camera भी game वाला है।

## Sandbox page (`sandbox/arena.html` + `sandbox/arena_sandbox.js`)
- खोलें: `http://localhost:8080/sandbox/arena.html` (फ़ोन पर: `http://<PC का IP>:8080/sandbox/arena.html`)।
- Buttons (सब ≥ 48px):
  - **NAYA / PURANA:** दोनों arena एक ही camera और एक ही pens के साथ।
  - **CAMERA: GAME / GHOOMO:** game वाला view, या कमरे में धीरे-धीरे घूमता view।
  - **QUALITY: HIGH / LOW:** LOW पर shadow 1024, pixel ratio 1.25, धूल नहीं।
  - **DHOOP: ON / OFF**
- ऊपर बाएँ fps, draw calls और triangles दिखते हैं।

## Claude ने ब्राउज़र में जाँचा (PC, mobile size 375×812 वाला emulation, pixel ratio 2)
| Arena | fps |
|---|---|
| PURANA | ~54 |
| NAYA HIGH | ~30 |
| NAYA LOW | 60 |

- पहले HIGH पर 4096 का shadow map था और 21 fps आते थे। 2048 करने और shadow का area छोटा करने पर ~30 fps हुए, दिखने में कोई फ़र्क नहीं आया।
- Console में कोई error नहीं।
- एक bug ठीक किया: three.js shadow बनाते समय खिड़की का mask mesh के अपने material से लेता है। Mask वहाँ नहीं था, इसलिए पहले धूप पूरी तरह रुक जाती थी।

## Antigravity क्या टेस्ट करे (फ़ोन)
- [ ] फ़ोन पर sandbox खोलें। NAYA HIGH, NAYA LOW और PURANA, तीनों का fps लिखें। बताएँ कि फ़ोन गर्म होता है या नहीं।
- [ ] खुलने में कितना समय लगता है (ऊपर "build … ms" लिखा आता है)।
- [ ] GAME camera में NAYA vs PURANA के screenshot लें और यूज़र को दिखाएँ: क्या अब "realistic" लगता है?
- [ ] DHOOP OFF और GHOOMO camera ठीक चलते हैं।
- [ ] कोई चीज़ अजीब दिखे (चमक बहुत ज़्यादा, काले धब्बे, texture में धारियाँ), तो screenshot के साथ `bug_reports/` में लिखें।

## पता है पर अभी बाकी
- **Game में लगाना:**
  - यूज़र की मंज़ूरी के बाद ही।
  - उसके लिए `js/desk.js` (locked) और `js/main.js` बदलने होंगे।
  - Story के stage twists (छोटा desk, eraser) नए desk पर भी चलने चाहिए।
  - पहले फ़ोन का fps देखकर फ़ैसला: शायद धीमे फ़ोन पर LOW अपने आप चुना जाए।
- Desk की texture बनने में ~1.5 s लगते हैं (PC पर)। Game में लगाते समय इसे loading screen के पीछे या कम resolution में बनाना होगा।
- पंखे की परछाई और धूप की किरणें बहुत हल्की हैं; ज़रूरत हो तो फ़ोन टेस्ट के बाद बढ़ाएँगे।

---

## भाग 2 (2026-12-12): यूज़र की reference photo जैसा दोबारा बनाया
यूज़र ने एक असली सरकारी-स्कूल classroom की photo दी और कहा कि पहला version मज़ेदार नहीं लगा; photo जैसा realistic चाहिए, अभी भी सिर्फ़ sandbox में।
`sandbox/arena_classroom.js` पूरा नया लिखा। Game की कोई फ़ाइल अब भी नहीं बदली।

### Photo से मिलाई गई चीज़ें
- **दीवारें:**
  - पीली चूने की पुताई, धब्बेदार।
  - पानी के दाग़ और नीचे की तरफ़ धारियाँ।
  - bench की पीठ की ऊँचाई पर मैल की पट्टी।
  - कुछ जगह उखड़ा plaster, नीचे grey cement की पट्टी (skirting), कहीं-कहीं लाल निशान।
  - हर दीवार की अपनी अलग texture है, इसलिए कुछ भी दोहराता नहीं दिखता।
- **Blackboard:**
  - हरा board, पतला aluminium frame।
  - Board के चारों ओर दीवार पर काला paint, किनारों से उखड़ा।
  - Board पर डस्टर के गोल निशान और ऊपर बाएँ हाज़िरी की छोटी table।
- सामने **सीमेंट का चबूतरा** और उस पर teacher की मेज़ (रजिस्टर, डस्टर)।
- **दरवाज़े वाली दीवार:**
  - नीला-grey लोहे का दरवाज़ा: कुंडी, खरोंचें, नीचे जंग।
  - उसके दाएँ खुला दरवाज़ा, जिससे चमकता corridor (tiles वाली दीवार) दिखता है।
  - दाईं दीवार पर ऊपर जाली वाली खिड़की।
  - CCTV camera, बिजली की पाइप, switchboard।
- **पुराने dual desk:**
  - desk और उससे जुड़ी bench, पतले रंगे लोहे के pipe पर।
  - Desk के आगे और बगल में लकड़ी के पल्ले, और bench की पीठ।
  - गहरी भूरी, धूल से फीकी पड़ी लकड़ी पर chalk की लिखावट (नाम, "7-B", "2+2=4"), tic-tac-toe, दिल, खरोंचें, compass से खुदे नाम और स्याही।
- Grey **kota stone** फ़र्श (60 cm tiles), धूल, जूतों के निशान, काग़ज़ के टुकड़े। एक desk पर पीला कपड़ा और एक बस्ता।
- **रोशनी:**
  - बादलों वाले दिन जैसी नरम रोशनी, बाईं खिड़कियों और दरवाज़े से।
  - हर desk के नीचे नरम परछाई, और दीवार-फ़र्श के कोने में हल्का अँधेरा।
- **Duel desk भी अब इसी तरह का पुराना desk है:** लोहे के pipe, लकड़ी के पल्ले, chalk की boundary। Chalk की लिखावट अब खिलाड़ी की तरफ़ से सीधी पढ़ी जाती है।
- **Performance:** सब छोटे हिस्से material के हिसाब से जोड़कर एक-एक mesh बनाए, इसलिए 58 draw calls हैं, जबकि PURANA में 66।

### Sandbox में नया
- CAMERA बटन अब तीन बार बदलता है: **GAME → PHOTO → GHOOMO**।
- **PHOTO** वाला view यूज़र की photo वाली जगह से है (कमरे के पीछे से board की तरफ़), ताकि सीधा मिलान हो सके।

### Claude ने जाँचा (PC, mobile emulation 375×812, pixel ratio 2)
| Arena | fps | build |
|---|---|---|
| NAYA HIGH | ~42 | ~1.3 s |
| NAYA LOW | 60 | |
| PURANA | 60 | |

- Console में कोई error नहीं।
- GAME, PHOTO और landscape (1280×720) PHOTO view के screenshot देखे।

### Antigravity क्या टेस्ट करे (भाग 1 की list के अलावा)
- [ ] PHOTO camera का screenshot लेकर यूज़र की photo के साथ रखें।
- [ ] फ़ोन पर HIGH और LOW का fps, और खुलने का समय ("build … ms")।
- [ ] Desk की chalk लिखावट GAME camera में सीधी पढ़ी जाए।

---

## भाग 3 (2026-12-12): दूसरी reference image (game screen) जैसा
यूज़र ने game के अंदर का एक mockup दिखाया (desk बड़ा, पीछे class और board) और कहा कि पहले इसी जैसा बनाओ। Game की कोई फ़ाइल अब भी नहीं बदली।

### क्या बदला
- **Duel desk पूरी तरह नया:**
  - 3 मोटे तख़्ते (4.5 cm), बीच में असली दरार (5 mm gap)। दरार से नीचे का अँधेरा दिखता है।
  - लकड़ी (`weatheredTopTextures`):
    - flat-sawn लकड़ी जैसे मेहराबदार (cathedral) रेशे, पतली टूटी धारियाँ।
    - किनारे और सिरे धूप-पानी से grey और सूखे।
    - रेशों में मैल, गंदगी के धब्बे, पानी के छल्ले।
    - हल्की और मैल भरी खरोंचें, नीली स्याही के छींटे, पेन से "1+3", कीलों के सिर।
    - उभरे रेशे (bump map)।
  - Chalk का box मोटा, धुँधला और नरम।
  - **मोटे चौकोर लकड़ी के पाए**, ऊपर apron की पट्टियाँ, नीचे stretcher (पहले लोहे के pipe थे)।
- **Class के desk:** हल्के भूरे, ज़्यादा chalk और खरोंचें। आगे की कतारें थोड़ी पीछे की गईं ताकि duel desk के आगे जगह दिखे।
- **फ़र्श:** चिकना grey cement, बड़े slab और हल्के जोड़। पहले वाली tiles की तेज़ लाइनें हटाईं।
- **Board:** reference की तरह सिर्फ़ aluminium frame, आसपास का काला paint हटाया।
- **दीवारें** थोड़ी हल्की क्रीम-पीली, और fill light थोड़ी ज़्यादा।
- **नया camera "NAYA GAME"** (sandbox में अब यही पहले खुलता है):
  - नीचा और सीधा: position (0, 0.74, 1.22), देखता है (0, 0, -0.62), fov 60।
  - Desk नीचे पूरी चौड़ाई में दिखता है और पीछे पूरी class और board दिखते हैं।
  - GAME (असली game वाला camera), PHOTO और GHOOMO भी बटन पर हैं।

### ज़रूरी: camera game में लगाना
- असली game का camera `js/main.js` के `updateCameraView()` में है।
- नया camera game में लगाने से निशाना लगाने का एहसास बदलेगा: desk की दूरी और कोण अलग दिखेंगे।
- इसलिए यह यूज़र की मंज़ूरी और फ़ोन playtest के बाद ही होगा।
- Bot या physics पर असर नहीं, सिर्फ़ दिखने और touch-to-desk mapping पर।

### Claude ने जाँचा (360×640 emulation)
| Arena | fps | build |
|---|---|---|
| NAYA HIGH | ~40–44 | ~1.5 s |
| NAYA LOW | 60 | |

- Console में कोई error नहीं।

### Antigravity क्या टेस्ट करे
- [ ] फ़ोन पर "NAYA GAME" camera का screenshot यूज़र की mockup image के साथ रखें।
- [ ] Desk की दरारें, कीलें और chalk box फ़ोन की screen पर साफ़ दिखते हैं या नहीं।
- [ ] HIGH और LOW का fps।

---

## भाग 4 (2026-12-12): "और realistic करो" — photo जैसा camera look
Game की कोई फ़ाइल अब भी नहीं बदली।

### क्या बदला
- **"Phone camera" pass** (`sandbox/arena_sandbox.js` का `post`, बिना addon के, सिर्फ़ NAYA + HIGH पर):
  - Scene पहले HDR target (HalfFloat, MSAA 2) में बनता है।
  - फिर **AgX tone mapping** लगता है, जो photo जैसे रंग और चमक का नरम roll-off देता है।
  - पीछे का हिस्सा हल्का धुँधला होता है (depth of field)। Desk तेज़ साफ़ रहता है।
  - हल्का S-curve contrast, थोड़ी गर्माहट, **vignette** और बारीक **grain**।
  - LOW पर यह pass नहीं चलता, सिर्फ़ AgX लगता है।
- **रोशनी:**
  - धूप अब आगे-बाएँ की खिड़कियों से आती है, इसलिए desk की सतह पर हल्की चमक camera की तरफ़ दिखती है।
  - बाईं ओर बड़ी नरम window glow, और सामने वाली दीवार भी रोशनी रोकती है।
  - Hemisphere light कम की, ताकि रोशनी और परछाई में फ़र्क (contrast) बढ़े।
- **हल्की गर्म धुंध** (fog 4.5–26 m), ताकि पीछे का कमरा photo की तरह हल्का और नरम दिखे।
- **कमरा लंबा किया:**
  - सामने की दीवार -5.3 m पर।
  - Board ऊँचा, उसके नीचे दीवार दिखती है।
  - Desks की 3 कतारें, 4 बड़ी खिड़कियाँ (एक board के पास)।
- **Duel desk:**
  - तख़्तों के किनारों पर अलग, गहरी और मैली लकड़ी।
  - बीच का हिस्सा हाथों से घिसकर हल्का चमकदार, किनारे सूखे।

### Claude ने जाँचा (360×640 emulation)
| Arena | fps |
|---|---|
| NAYA HIGH (camera pass के साथ) | ~29 |
| NAYA LOW | 60 |
| PURANA | 60 |

- Console में कोई error नहीं।
- **ध्यान दें:** यह PC का browser pane है। MSAA और blur samples कम करने पर भी HIGH का fps नहीं बदला, इसलिए असली फ़ोन पर नापना ज़रूरी है।
- Game में लगाते समय धीमे फ़ोन पर camera pass बंद रखना होगा (LOW)।

### Antigravity क्या टेस्ट करे
- [ ] फ़ोन पर NAYA HIGH का fps और screenshot (mockup image के साथ)।
- [ ] फ़ोन पर HalfFloat render target चलता है या screen काली/ग़लत दिखती है। अगर ग़लत दिखे तो screenshot के साथ `bug_reports/` में लिखें।
- [ ] NAYA LOW का fps और look।

---

## भाग 5 (2026-12-12): सफ़ेदी (whiteness) कम की
यूज़र: "काफ़ी realistic आ गया है, अभी थोड़ी सफ़ेदी ज़्यादा है।" Game की कोई फ़ाइल अब भी नहीं बदली।

### सफ़ेदी कहाँ से आ रही थी और क्या बदला
- **Exposure:** 1.55 → 1.45।
- **कमरे की परावर्तित रोशनी (environment map) बहुत तेज़ थी:** यही हर चीज़ को दूधिया बना रही थी।
  - Environment कमरे का रंग लगभग आधा किया।
  - Hemisphere light 0.7 → 0.6, और उसका ज़मीन वाला रंग गहरा।
- **धुंध:** हल्की और कम रंग वाली (0xb9ae98, 6–40 m)।
- **Camera pass:**
  - S-curve 0.34 → 0.42।
  - Blacks थोड़े गहरे किए (दूधियापन हटाने के लिए)।
  - Saturation 1.18 → 1.24, vignette 0.38 → 0.45।
- **रंग:**
  - Duel desk की लकड़ी थोड़ी गहरी भूरी।
  - फ़र्श गहरा grey (124 → 108)।
  - दीवारें कम सफ़ेद, ज़्यादा पीली-गेरुई।
- Desk के नीचे की परछाई (contact shadow) 0.55 → 0.7।
- **Chalk box** कम चमकीला और थोड़ा मटमैला (पहले बहुत तेज़ सफ़ेद था)।

### जाँच
- Screenshot में दूधियापन कम दिखा और console में कोई error नहीं।
- **fps:** PC browser pane में HIGH का fps 20–30 के बीच बदलता रहा। इसलिए fps का भरोसेमंद नाप फ़ोन पर ही होगा।

---

## भाग 6 (2026-12-12): Match वाली table को class की benches जैसा बनाया
यूज़र: "Best है, बस match वाली table को भी बाकी benches जैसा realistic बनाओ।" Game की कोई फ़ाइल अब भी नहीं बदली।

### क्या बदला (`weatheredTopTextures` in `sandbox/arena_classroom.js`)
- **लकड़ी:** मेहराबदार (cathedral) रेशे हटा दिए। हर तख़्ता अब benches वाली `oldWoodLayers` लकड़ी से बनता है:
  - सीधे रेशे, घिसकर grey हुए धब्बे, किनारों पर मैल।
  - तीनों तख़्तों का seed और रंग थोड़ा अलग।
- **निशान:** benches वाला `deskGraffiti` भी लगाया। इसमें खरोंचें, chalk से tic-tac-toe, नाम और दिल, compass से खुदे नाम और स्याही के धब्बे हैं।
- **दरारें:** तख़्तों के बीच गहरी मैली दरार, और bump map में नाली।
- **जो पहले जैसा रहा:** नीली स्याही, "1+3", कीलें और chalk का box।
- **चमक:** material अब benches जैसा है (roughness 0.95)।

### जाँच (375×812 emulation)
- Console में कोई error नहीं।
- **fps:** NAYA LOW ~56, NAYA HIGH 20–24।
  - पिछले load में इसी view पर HIGH 48 था, और इस बदलाव में सिर्फ़ texture बदला है, इसलिए यह फ़र्क PC browser pane का उतार-चढ़ाव लगता है।
  - असली नाप फ़ोन पर ही होगा।

### Antigravity क्या टेस्ट करे
- [ ] फ़ोन पर match table के chalk निशान खेल के बीच pen देखने में रुकावट तो नहीं डालते।
- [ ] HIGH और LOW का fps फ़ोन पर।

---

## भाग 7 (2026-12-12): असली game sandbox में, नए arena + पुराने camera के साथ
यूज़र: "नया arena game में पुराने camera के साथ लगाना है, पर पहले sandbox में सब test कर लो, ताकि game में जाने पर सब एकदम normal चले।"
**Game की कोई फ़ाइल नहीं बदली।** `index.html`, `js/` और `android/` जैसे थे वैसे हैं।

### नई फ़ाइलें (सब `sandbox/` में)
- `sandbox/game.html`
  - `index.html` की generated copy: पूरा असली game (menu, HUD, physics, bot, story)।
  - इसमें `<base href="../">` है, और import map game के `./js/desk.js?v=c2` को `sandbox/desk_adapter.js` पर भेजता है।
  - नीचे-बाएँ लाल "SANDBOX: NAYA ARENA" badge दिखता है।
  - `?q=low` से LOW quality खुलती है।
- `sandbox/make_game_page.mjs`: `game.html` दोबारा बनाने के लिए (`node sandbox/make_game_page.mjs`)।
  - `index.html` बदलने के बाद इसे दोबारा चलाना होगा।
  - main.js का desk import बदला तो यह खुद पकड़ लेता है।
- `sandbox/desk_adapter.js`: असली `desk.js` की सारी चीज़ें वैसे ही देता है, सिर्फ़ ये बदलता है:
  - `createDeskMesh()`: नया classroom देता है। साथ में `userData.duelDesk` (छोटे desk वाला twist) और `userData.ceilingFan` (पंखा) जोड़ता है।
  - `updateBlackboardDisplay()`: game की chalk वाली घोषणा नए board पर लिखता है।
  - पहले frame पर: पुरानी 3 lights हटाता है, environment, धुंध, AgX और exposure 1.45 लगाता है, और HIGH पर photo pass चलाता है।
  - **Game में लगाते समय `js/main.js` को ठीक यही काम करना होगा।**
- `sandbox/arena_post.js`: photo pass अलग module में (arena sandbox भी इसी को इस्तेमाल करता है)।
- `arena_classroom.js`: renderer के बिना भी बन सकता है (environment बाद में), पंखा game घुमाए, और board, पंखा और duel desk बाहर देता है।

### Claude के tests (375×812, मेज़ पर पुराना game camera)
| Test | नतीजा |
|---|---|
| Physics desk (Rapier collider) | 0.70 × 0.03 × 1.00 m, बिल्कुल पहले जैसा |
| Camera | fov 66, (0, 1.05, 0.94), बिल्कुल पहले जैसा |
| हटाई गई lights | सिर्फ़ main.js की 3 (Ambient, Hemisphere, Directional) |
| A/B physics: वही 4 shots असली game और sandbox दोनों में (world snapshot, 480 steps) | कौन गिरा और कौन बचा, चारों में एक जैसा। Desk पर रुकी जगह में 0.02 mm का फ़र्क। असली game को दोबारा load करके चलाने पर उसके अपने नतीजों में इससे बड़ा फ़र्क (1.2 cm) आया, यानी यह फ़र्क game की random शुरुआत से है, arena से नहीं। |
| Live match | उँगली से flick → pen desk पर चला और रुका → bot की बारी → वापस खिलाड़ी की बारी |
| Pen गिरना | Rival desk से गिरा → ROUND_OUTCOME → Round 2, pens वापस अपनी जगह |
| छोटा desk twist + rubber/sharpener | desk की तस्वीर और collider दोनों 0.56 × 0.80 हुए, obstacles desk पर सही टिके, twist हटाने पर वापस 0.70 × 1.00 |
| पंखा | game घुमाता है (~2.8 rad/s) |
| Board पर घोषणा | लिखी और मिटाई गई (pixel check) |
| Console | कोई error नहीं |

### जो फ़र्क मिले (game में लगाने से पहले फ़ैसला चाहिए)
1. **Board की घोषणा पुराने camera से नहीं दिखती:**
   - नया board दूर और ऊँचा है, screen के ऊपर बाहर रहता है।
   - Game board पर "VS BOT DUEL", "ROUND WON! [1-0]" जैसी बातें लिखता है।
   - HUD में round/score पहले से है, इसलिए खेल पर असर नहीं, सिर्फ़ वह सजावट नहीं दिखेगी।
2. **Speed (PC browser pane, असली game भी यहाँ धीमा चलता है):**
   - असली game menu पर ~26 fps, नया arena LOW ~42 fps, HIGH ~18–19 fps।
   - HIGH का photo pass भारी है, इसलिए game में पहले LOW (AgX, बिना photo pass) default रखना सुरक्षित है।
   - फ़ोन पर नापना ज़रूरी है।
3. **Arena बनने में ~1.4–1.7 s (PC पर):**
   - Game शुरू होते समय एक बार।
   - धीमे फ़ोन पर 3–5 s हो सकता है, इसलिए loading screen पर ध्यान दें।
4. **छोटे desk पर नीचे की परछाई** (contact shadow) छोटी नहीं होती। बहुत हल्की बात है।

### Antigravity क्या टेस्ट करे
- [ ] फ़ोन/Android WebView पर `sandbox/game.html` और `sandbox/game.html?q=low`: पूरा Story stage 1 match खेलें (3 rounds), fps, गर्म होना और battery।
- [ ] Stage 3 (छोटा desk), 6 और 10 (obstacles), 11 (boss) sandbox game में चलाएँ।
- [ ] Pass & Play, Arcade और Daily एक-एक बार।
- [ ] Pause/resume और "Restart match"।
- [ ] **ध्यान दें:** sandbox game उसी localhost की save इस्तेमाल करता है, इसलिए test से progress बदल सकती है।

---

## भाग 8 (2026-12-12): FINAL PLAN, हर stage-group का अलग arena (अभी शुरू नहीं हुआ)
यूज़र का फ़ैसला: "जैसे नियम बदलते हैं, वैसे arena भी बदलना चाहिए।"
- 5 जगह।
- Arcade, Daily और Pass & Play में arena बदल-बदल कर आएँगे।
- सब कुछ पहले sandbox में बनेगा।
- काम यूज़र के कहने पर (अगली सुबह) शुरू होगा।

### 5 arena और stages
| # | Arena | Story stages | पहचान |
|---|---|---|---|
| A | Class 7 का कमरा (अभी वाला) | 1–3 (Last Bench, Middle Row, 7-A Monitor Boss) | सुबह की धूप, बाईं खिड़कियाँ, हरा board |
| B | Lunch break वाली class | 4–6 (7-B Lunch Break, 7-C, Class 7 Champion Boss) | दोपहर की तेज़ रोशनी, desks पर tiffin/bag/बोतल, बिखरा सामान |
| C | Class 8 का कमरा | 7–9 (8-A, 8-B Backbencher, 8-C Trimax King Boss) | अलग रंग की दीवार और dado, शाम की नारंगी रोशनी, अलग chart और poster |
| D | Staff room के बाहर का corridor | 10 (Staff Room Corridor Cup) | लंबी bench/desk, खंभे, notice board, खुले आँगन की रोशनी |
| E | School hall: final | 11 (School Championship Final) | मंच, banner, कतारों में benches, ऊपर की रोशनी |

- **Arcade, Daily, Pass & Play:** हर match में A–E में से कोई एक, बदल-बदल कर। एक ही arena लगातार दो बार न आए।

### जो हर arena में कभी नहीं बदलेगा (physics सुरक्षित रहे)
- Duel desk का नाप 0.70 × 1.00 m, ऊपर की सतह y = 0, Rapier collider वही।
- Game का camera वही (पुराना)।
- `userData.duelDesk` (छोटे desk वाला twist), `userData.ceilingFan` (पंखा न हो तो खाली हुक) और board की घोषणा वाला hook।
- Desk की लकड़ी का look हर जगह उसी "realistic bench" स्टाइल का रहेगा। रंग और निशान थोड़े अलग होंगे।

### Speed और memory
- एक समय में सिर्फ़ एक arena बनेगा। Stage बदलने पर पुराना हटेगा (dispose) और नया बनेगा।
- LOW quality default रहेगी।
- हर arena को फ़ोन पर बनने में कितना समय लगता है, यह नापना होगा।

### काम का क्रम (हर step के बाद यूज़र की मंज़ूरी)
1. `arena_classroom.js` को हिस्सों में बाँटना: साझा कमरा, desk, लकड़ी और रोशनी + हर arena का अपना "preset"।
2. Sandbox (`arena.html`) में arena चुनने का बटन (A–E), हर एक का screenshot।
3. B, C, D, E एक-एक करके बनाना और यूज़र को दिखाना।
4. `sandbox/game.html` में stage के हिसाब से arena बदलना, साथ में rotation (Arcade/Daily/P&P)।
5. हर arena पर वही physics A/B test, पूरा match, stage twists और fps।
6. यूज़र की मंज़ूरी के बाद ही game में लगाना:
   - `js/desk.js` (locked) और `js/main.js` बदलेंगे।
   - Android assets copy होंगे।

---

## भाग 9 (2026-12-12): Plan में तीन और चीज़ें (अभी शुरू नहीं हुआ)
यूज़र ने ये तीनों plan में जोड़ने को कहा। सब पहले sandbox में बनेगा।

### 1. हर arena की table का अलग रंग
| Arena | Table |
|---|---|
| A: Class 7 | हल्की भूरी पुरानी लकड़ी (अभी वाली) |
| B: Lunch break | थोड़ी गहरी, tiffin और तेल के दाग |
| C: Class 8 | गहरी अखरोट जैसी भूरी |
| D: Corridor | हरी या grey paint वाली bench, उखड़ा paint |
| E: Final hall | चमकदार polish वाली table |

- **शर्त:** हर रंग पर लाल और नीले pen, chalk box और obstacles साफ़ दिखें।
- Sandbox में हर table पर सारे pens रखकर contrast check होगा।
- सिर्फ़ रंग और texture बदलेंगे। नाप और physics वही रहेंगे।

### 2. Camera के 3 तैयार views (खुला घुमाने वाला camera नहीं)
| View | कैसा |
|---|---|
| Classic (default) | अभी वाला game camera |
| Real | नीचा, photo जैसा, पीछे पूरी class (sandbox का "NAYA GAME") |
| ऊपर से | लगभग सीधा ऊपर से, निशाना लगाना सबसे आसान |

- **Settings:** view चुनने का option, जो save में याद रहे।
- **Match में:** HUD पर camera button (≥48px), जो एक tap से अगला view लगाए।
- खुला घुमाने वाला camera नहीं, क्योंकि उँगली खींचकर निशाना लगाने से वह टकराता है।
- उँगली का निशाना हर view में अपने आप सही रहता है (raycast desk की सतह पर)।
  - **Test:** हर view में flick की दिशा और ताक़त, HUD के पीछे pen न छिपे, portrait और landscape।
- "Real" view में दूर वाला pen छोटा दिखता है, इसलिए फ़ोन पर निशाना check करना होगा।

### 3. Match शुरू होने पर class का चक्कर (intro)
- 3–4 सेकंड: camera दरवाज़े की तरफ़ से ऊपर से शुरू होगा, board और class के ऊपर से घूमेगा, फिर नीचे आकर उस समय चुने हुए view पर table पर रुकेगा।
- Stage का नाम और rival का चेहरा साथ में दिखेगा।
- **कब:** सिर्फ़ match की शुरुआत में, हर round में नहीं।
- **Skip:** screen tap करते ही बंद।
- **Settings:** "Intro बंद" का option।
- हर arena का अपना रास्ता (corridor में लंबा, hall में मंच से)।
- **ज़रूरी:**
  - चक्कर के दौरान flick बंद रहे और turn का timer न चले।
  - Bot अपनी बारी शुरू न करे।
  - Pause, back button और app का background में जाना सही से संभलें।

### काम का क्रम (भाग 8 के क्रम में जोड़कर)
1. Arena को हिस्सों में बाँटना (भाग 8, step 1)।
2. Sandbox में A–E बटन, **हर arena की table का रंग** और pen contrast check।
3. B, C, D, E बनाना और दिखाना।
4. Sandbox में **3 camera views + HUD button**, हर view में flick test।
5. Sandbox में **intro चक्कर** (हर arena का रास्ता, skip, timer और bot रुके रहें)।
6. `sandbox/game.html` में stage के हिसाब से arena, rotation, camera setting और intro, सब साथ में।
7. पूरा test: physics A/B, सारे stage twists, सारे modes, fps और arena बनने का समय।
8. यूज़र की मंज़ूरी के बाद ही game में लगाना:
   - `js/desk.js` (locked), `js/main.js`, settings/HUD फ़ाइलें, और save में camera/intro setting बदलेंगी।
   - `js/storage.js` locked है, इसलिए अलग मंज़ूरी चाहिए।
   - Android assets copy होंगे।

---

## भाग 10 (2026-12-12): काम Antigravity को सौंपा
- **यूज़र का फ़ैसला:**
  - भाग 8 और 9 का पूरा काम Antigravity करेगा, और Claude पूरा होने के बाद audit करेगा।
  - `js/storage.js` बदलने की मंज़ूरी दी गई (camera और intro की setting के लिए)।
- **Final plan:** `handoff/plans/2026-12-12_FINAL_arena-5-camera-intro-plan.md`
- **Physics A/B tool:** `handoff/tools/arena_physics_ab.js`
