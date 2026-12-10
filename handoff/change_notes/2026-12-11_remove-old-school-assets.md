# 📝 CHANGE NOTE: पुरानी school files हटाईं (unused assets cleanup)

**तारीख़:** 2026-12-11
**लिखा:** Claude Code
**मंज़ूरी:** User ने chat में कहा ("🧹 Ek aur cleanup ... isko karo")।
**Branch / Commit:** ui/arcade-redesign (commit नहीं हुआ; deletion `git rm` से staged है)

## क्या हटाया
Web (`assets/`) और Android copy (`android/app/src/main/assets/assets/`), दोनों जगह से कुल 32 files हटाईं:
- `opponents/stage_01.jpg` … `stage_11.jpg`: rivals की school-uniform photos। Phase 3 में इनकी जगह comic badges आ गए थे।
- `student_avatar.jpg`, `student_avatar_girl.jpg`: player की school sketch photos।
- `opponent_monitor.jpg`: पुरानी fallback photo।
- `audio/school-bell.mp3`, `audio/school-hubbub.mp3`: Phase 1 में इनकी जगह synth chime और generated ambience आ गए थे।

इससे APK लगभग 1.2 MB छोटा होगा, और repo में दोनों copies मिलाकर लगभग 2.3 MB कम होंगे। Git history में ये files बची रहेंगी, ज़रूरत हो तो वापस लाई जा सकती हैं।

## जाँच (Claude ने की)
- Code में (`index.html`, `js/`, `css/` और Android copy) इन files का कोई इस्तेमाल नहीं बचा। बस comments में नाम है।
- `android/app/build/` के पुराने build output में नाम है, पर वह ignored है और अगले build में नया बन जाता है।
- पूरा flow चलाया: HQ, Gauntlet, Pen Pouch, Match Setup, Avatar picker, Fighter Card, stage 4 का match, Rival Intel और Result screen। एक भी file 404 नहीं हुई।

## Antigravity क्या टेस्ट करे
- [ ] नया APK build करें (`android/app/build/` साफ़ करके)। हर screen पर कोई ख़ाली image या टूटी आवाज़ न हो।
- [ ] Match में ambience और result chime बजें।
