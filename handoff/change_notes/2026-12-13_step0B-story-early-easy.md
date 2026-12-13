# 📝 CHANGE NOTE: Step 0-B — Story ke shuru ke stage aasaan

**Tarikh:** 2026-12-13
**Likha:** Claude Code
**Branch / Commit:** `balance/story-early-easy` (user ne approve kiya; commit plan ke aakhir mein)
**Plan:** `REWARD_EXCITEMENT_PLAN.md` → Step 0-B

## Kyun
- Story mein stage 1 se hi NORMAL bot milta tha (save mein pehle se NORMAL).
- Phone report: "level 2 ka bot bahut tez", jiski wajah se naya khiladi jeet nahi paata.

## Niyam
| Stage | Bot ki mushkil |
|---|---|
| 1–2 | Zyada se zyada EASY |
| 3–5 | Zyada se zyada NORMAL |
| 6–10 | Jo player ne chuna |
| 11 (final boss) | Hamesha HARD (pehle jaisa) |

- Player ki chuni hui difficulty save mein **nahi** badalti. Seema sirf us match ke liye lagti hai.

## Kya badla (`index.html`, `js/main.js`)
- `window.pfStoryBotLevel(stageId, chosen)` batata hai ki us stage par bot kis level par khelega.
- `window.pfApplyStoryBotLevel(...)` yeh level engine aur bot par lagata hai (save nahi karta).
- `launchStageMatch` (warm-up bhi) stage twist lagne ke baad yeh seema lagata hai.
- Match ke beech pause menu se difficulty badli jaaye, to nayi choice save ho jaati hai, par stage ki seema phir bhi lagi rehti hai.
- Gauntlet card ("DIFFICULTY: …" aur "UP NEXT") aur HQ ka Rival Intel ab bot ka **asli** level dikhate hain.
- `GameEngine.setGameMode` `storyMatch` flag hata deta hai. Isliye Arcade, Daily, Quick Duel aur Pass & Play par seema nahi lagti.
- **XP aur star bot ke asli level se milte hain.** Stage 1 par HARD chuna ho, to bhi XP EASY wala milega, aur "HARD + 3-0 = 3 star" nahi milega.
- `main.js?v=c22`. Android copy bhi update ki.
- Locked files mein koi badlav nahi.

## Browser mein jaancha
- Teeno choice (easy, normal, hard) ke saath stage 1, 2, 3, 5, 6, 10 aur 11 ki table bilkul niyam jaisi aayi.
- HARD chun kar: stage 1 par bot EASY tha, stage 4 par NORMAL, stage 7 par HARD aur stage 11 par HARD. Uske baad stage 2 phir EASY (boss ke baad purana level wapas nahi chipka). Save mein HARD hi raha.
- Stage 2 par pause menu se HARD dabaya: bot EASY raha, label "EASY" dikha, save HARD hua.
- Stage 1 ka match 3-1 se jeeta, aur us dauraan engine ka level EASY tha.
- Gauntlet card: stage 2 par "DIFFICULTY: EASY", aur UP NEXT (stage 3) par "NORMAL".
- Doosre mode mein jaate hi `storyMatch` false ho gaya.

## Antigravity / User phone par kya check kare
- [ ] Naya save (Settings: NORMAL). Stage 1 aur 2 ka bot kaafi baar chooke, aur jeetna aasaan lage.
- [ ] Gauntlet card par stage 1–2 ke liye EASY, aur stage 3–5 ke liye NORMAL likha ho.
- [ ] Settings mein HARD chuno: stage 3–5 NORMAL, aur stage 6 se HARD.
- [ ] Settings mein EASY chuno: har stage EASY (stage 11 boss HARD).
- [ ] Arcade aur Daily mein bot pehle jaisa ho (yahan koi seema nahi).
- [ ] Purani save (stage 7 par atki): stage 7 ka bot pehle jaisa ho.

## Pata hai
- Stage 1–5 par pause menu mein chuni hui difficulty ki jagah bot ka asli level highlight hota hai.
