# 🧭 WORK PROFILE — Pen Fight: Desk Wars

यह फ़ाइल बताती है कि इस प्रोजेक्ट पर कौन क्या करेगा और काम एक-दूसरे को कैसे सौंपा जाएगा।
तीनों (आप, Claude Code और Antigravity 2.0) इसी फ़ाइल के नियम मानेंगे।

---

## 1. कौन क्या करेगा

| रोल | कौन | काम | क्या **नहीं** करेगा |
|---|---|---|---|
| 👑 **मालिक / फ़ैसला लेने वाला** | आप | काम तय करना, डिज़ाइन चुनना, हर स्टेप को approve करना, `main` में merge करना, APK/Play Store release | — |
| 💻 **डेवलपर** | Claude Code | कोड लिखना, डिज़ाइन को गेम में जोड़ना (integrate), बग ठीक करना, feature branch पर commit करना | MCP से डेटा लाना, `main` में merge करना, लॉक की हुई फ़ाइलें बिना इजाज़त बदलना |
| 🔍 **टेस्टर + डेटा लाने वाला** | Antigravity 2.0 | बग ढूँढना, गेम को टेस्ट करना, MCP (Stitch आदि) से डिज़ाइन और डेटा लाकर `handoff/` में रखना, Play Store policy जैसी जानकारी जाँचना | गेम का कोड (`index.html`, `js/`, `css/`, `android/`) बदलना |

**सबसे ज़रूरी नियम:** गेम का कोड सिर्फ़ Claude Code बदलेगा। Antigravity सिर्फ़ `handoff/` फ़ोल्डर में लिखेगा।
इससे दोनों टूल एक-दूसरे का काम नहीं मिटाएँगे।

---

## 2. Handoff फ़ोल्डर (काम सौंपने की जगह)

```
D:\FInal\handoff\
├── stitch_designs\   ← Antigravity: Stitch से लाए डिज़ाइन (हर स्क्रीन का अलग फ़ोल्डर)
├── fetched_data\     ← Antigravity: MCP/वेब से लाया डेटा, docs, policy notes
├── bug_reports\      ← Antigravity: बग रिपोर्ट (TEMPLATE.md के हिसाब से)
└── change_notes\     ← Claude Code: क्या बदला, क्या टेस्ट करना है
```

फ़ाइलों के नाम: `YYYY-MM-DD_छोटा-नाम.md`, जैसे `2026-12-10_main-menu.md`

---

## 3. हर काम का चक्र (Workflow Loop)

```
 ① आप            → काम तय करो (जैसे: "मेन मेन्यू नया बनाना है")
 ② Antigravity   → Stitch/MCP से डिज़ाइन या डेटा लाकर handoff/ में रखे
 ③ Claude Code   → नई branch पर कोड करे, गेम में जोड़े, change_notes/ में नोट लिखे
 ④ Antigravity   → change note पढ़कर टेस्ट करे, बग मिले तो bug_reports/ में लिखे
 ⑤ Claude Code   → बग ठीक करे, change note अपडेट करे
       (④ और ⑤ तब तक दोहराएँ जब तक बग ख़त्म न हों)
 ⑥ आप            → फ़ाइनल देखो, approve करो, main में merge करो, APK बनवाओ
```

**एक समय पर एक ही टूल चले।** Claude Code कोड कर रहा हो तो Antigravity टेस्ट शुरू न करे, और उल्टा भी।

---

## 4. किसे क्या बोलना है (तैयार प्रॉम्प्ट)

### Antigravity को — डिज़ाइन लाने के लिए
> Stitch MCP से प्रोजेक्ट "<नाम>" की स्क्रीन "<स्क्रीन का नाम>" का HTML, CSS और सारी इमेज लाओ।
> इन्हें `D:\FInal\handoff\stitch_designs\<स्क्रीन-नाम>\` में रखो।
> गेम की किसी और फ़ाइल को मत बदलना।
> साथ में `README.md` लिखो: स्क्रीन में कौन-कौन से बटन हैं और हर बटन क्या करेगा।

### Claude Code को — डिज़ाइन जोड़ने के लिए
> `handoff/stitch_designs/<स्क्रीन-नाम>/` वाला डिज़ाइन गेम की <स्क्रीन> में लगाओ।
> बटन असली functions से जोड़ो, फ़ॉन्ट और इमेज लोकल करो।
> काम के बाद `handoff/change_notes/` में नोट लिखो कि Antigravity क्या टेस्ट करे।

### Antigravity को — टेस्ट करने के लिए
> `handoff/change_notes/<फ़ाइल>.md` पढ़ो और उसमें लिखी हर चीज़ मोबाइल साइज़ (412×915) पर टेस्ट करो।
> हर बग के लिए `handoff/bug_reports/` में `TEMPLATE.md` के हिसाब से अलग रिपोर्ट बनाओ।
> कोड मत बदलना।

### Claude Code को — बग ठीक करने के लिए
> `handoff/bug_reports/` में जो रिपोर्ट "OPEN" हैं, उन्हें ठीक करो और change note अपडेट करो।

---

## 5. Git के नियम

- हर नए काम के लिए नई branch: `ui/...`, `fix/...`, `feat/...`
- Commit सिर्फ़ feature branch पर, Claude Code करेगा जब आप कहोगे।
- `main` में merge **सिर्फ़ आप** करोगे, approval के बाद।
- ये फ़ाइलें कभी commit नहीं होंगी: `android/debug.keystore`, `.env`, API keys, `*.apk`

---

## 6. लॉक की हुई फ़ाइलें (MASTER_DEVELOPMENT_PLAN.md के Rule 9 और 11)

`js/pens.js`, `js/desk.js`, `js/rules.js`, `js/bot.js`, `js/progression.js`, `js/storage.js`

- Claude Code इन्हें **आपकी साफ़ इजाज़त के बिना नहीं** बदलेगा।
- अगर किसी बग की जड़ इन्हीं में हो, तो Antigravity रिपोर्ट में लिखे: `LOCKED FILE`। फिर आप तय करोगे कि बदलना है या नहीं।

---

## 7. सुरक्षा

- API keys (Stitch आदि) सिर्फ़ आपके PC के environment variable में। किसी चैट, फ़ाइल या `handoff/` में नहीं।
- Antigravity जो डेटा लाए, उसमें पासवर्ड, keys या किसी की निजी जानकारी न हो।
- गेम 100% ऑफ़लाइन रहेगा: Stitch के डिज़ाइन में इंटरनेट से आने वाले फ़ॉन्ट/इमेज को Claude Code लोकल (`assets/`) करेगा।

---

## 8. "काम पूरा" कब माना जाएगा (Definition of Done)

- [ ] डिज़ाइन गेम में लगा और सारे बटन काम कर रहे हैं
- [ ] English और हिंदी दोनों भाषा में सही दिखता है
- [ ] 360×800 और 412×915 मोबाइल साइज़ पर कुछ कटा या छिपा नहीं
- [ ] इंटरनेट बंद करके भी चलता है
- [ ] `bug_reports/` में कोई "OPEN" बग नहीं
- [ ] `android/app/src/main/assets/` में कॉपी हो गया
- [ ] आपने approve किया
