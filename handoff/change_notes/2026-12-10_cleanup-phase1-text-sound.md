# 📝 CHANGE NOTE: School cleanup — Phase 1 (match के text और आवाज़)

**तारीख़:** 2026-12-10
**लिखा:** Claude Code
**Branch / Commit:** ui/arcade-redesign (commit नहीं हुआ)

## क्या बदला
### Text (`js/main.js`, `js/hud.js`, `js/i18n.js`)
- KNOCKOUT banner अब बताता है कि point किसे मिला। पहले हमेशा "Player scored a point!" आता था।
  - Bot match में: "You scored a point!" या "The rival scored a point!"
  - Pass & Play में: "Player 1 / Player 2 scored a point!"
  - तीनों भाषाओं में (`hud.ko_*`)।
- Pass & Play में match ख़त्म होने पर अब "PLAYER 2 WINS!" आता है और साथ में "Hand over the phone for a rematch!" (`hud.pp_win_*`)। पहले Player 2 जीतने पर भी "DEFEATED!" दिखता था।
- Bot match के अंत का English text "Better luck next recess!" हटा दिया।
- Result screen को भेजा जाने वाला `opponentName` अब इस तरह आता है:
  - Bot match: stage का असली rival (`pfCampaignOpponent`)।
  - Pass & Play: "PLAYER 2"।
  - पहले यहाँ "Bunty 'Backbencher'" या "Player 2 (Rival)" आता था।
- 3D blackboard पर "OPPONENT" की जगह अब "RIVAL" लिखा आता है।

### आवाज़ (`js/audio_manager.js`, `js/audio_synth.js`)
- Result screen पर अब school bell की recording नहीं बजती। उसकी जगह synth से बनी एक छोटी arcade chime बजती है।
- Match की background आवाज़ बदली:
  - पहले: classroom का शोर (`school-hubbub.mp3`)।
  - अब: game खुद offline एक हल्का 8-second "arena hum" loop बनाता है (filtered noise)।
  - कोई नई file नहीं जोड़ी गई।
  - Honors → Settings का Ambience slider और on/off बटन पहले की तरह काम करते हैं।
- `assets/audio/school-bell.mp3` और `school-hubbub.mp3` अब कहीं इस्तेमाल नहीं होते। User की मंज़ूरी मिलने पर इन्हें हटाया जा सकता है।

## Antigravity क्या टेस्ट करे
- [ ] Bot match: अपना point होने पर "You scored a point!" और rival का point होने पर "The rival scored a point!" आए।
- [ ] Pass & Play: Player 2 जीते तो "PLAYER 2 WINS!" आए, "DEFEATED!" नहीं।
- [ ] Result screen पर school bell न बजे, सिर्फ़ छोटी chime बजे।
- [ ] Match में हल्की ambience बजे, गूँजे नहीं, और loop का जोड़ सुनाई न दे।
  - Settings में Ambience slider से आवाज़ कम/ज़्यादा हो।
  - On/off बटन काम करे।
  - Pause और app background में जाने पर आवाज़ बंद हो।
- [ ] Hindi / Hinglish में banners बदलें। Android WebView पर भी जाँचें।
