# PLAN: Stages ko mazedaar banana (Stage Variety + Mini Story)

**तारीख़:** 2026-12-10
**लिखा:** Claude Code
**Status:** Phase A, B DONE (2026-12-11); Phase C **पूरा** DONE (2026-12-12, `change_notes/2026-12-12_stage-twists-phase-c-lite.md`; `rules.js` की permission मिली) — फ़ोन पर balance बाकी; Phase D बाद में

---

## 1. Faisla (ek line mein)
Stages ki ginti abhi **11 hi rahegi**. Har stage ko **alag aur yaad rehne wala** banayenge. Alag story mode **nahi** banega. Kahani rivals ke chhote dialogue se aayegi. Naye stages baad mein **Chapter 2** ke roop mein aayenge.

---

## 2. Abhi ki dikkat
- Sab 11 stage ek jaise hain: wahi desk, wahi niyam. Sirf rival ka naam, photo aur pen badalta hai.
- Stage dobara khelne ki koi wajah nahi hai, kyunki stars dikhte hi nahi.
- Rival ki koi personality nahi hai. Woh sirf ek naam hai.

---

## 3. Phases (har phase ke baad aapki approval)

### Phase A — Stars system (pehle yahi)
- Har stage par 0–3 stars milenge:
  - ⭐ jeete
  - ⭐⭐ ek bhi round nahi haara (3-0)
  - ⭐⭐⭐ Hard difficulty par 3-0
- Gauntlet screen par har stage ke stars dikhenge, aur upar total "17 / 33 ⭐".
- Result screen par "⭐⭐☆ — 3rd star ke liye Hard par 3-0 karo" jaisa hint aayega.
- Stars se inaam milega: 10, 20 aur 30 stars par bonus XP.
- **Chhoone wali files:** `campaign.css`, `match_result.js`, `index.html`. Stars save karne ke liye `progression.js` (🔒 locked), jahan `stageStars` pehle se maujood hai.

### Phase B — Rival dialogue (mini story)
- Match se pehle rival ki 1 line ki dhamki, comic speech bubble mein (VS screen par).
- Haarne par rival ki 1 line, aur jeetne par 1 line (result screen par).
- 11 rivals × 3 lines × 3 bhashayein (English / Hinglish / Hindi). Koi school wording nahi hogi.
- Stage 11 jeetne par ek chhota "CHAMPION" ending card.
- **Chhoone wali files:** `index.html` (rival data), `i18n.js`, `match_result.js`. Koi locked file nahi.

### Phase C — Har stage mein ek "twist" (desk modifier)
Har stage ka ek niyam alag hoga:

| Stage | Twist | Kya hoga |
|---|---|---|
| 1–2 | Normal | Seekhne ke liye |
| 3 | Chhota desk | Desk 15% chhota |
| 4 | 👑 Boss | Rival ka pen bhaari aur tez |
| 5 | Phisalta desk | Friction kam |
| 6 | Rukawat | Desk ke beech mein rubber/eraser |
| 7 | Speed round | Timer 165 ki jagah 60 sec |
| 8 | 👑 Boss | Rival 2 baar lagatar flick kar sakta hai (ek round mein ek baar) |
| 9 | Chipka desk | Friction zyada, pen kam phisle |
| 10 | Do rukawatein | 2 objects desk par |
| 11 | 👑 Final Boss | Bhaari pen + chhota desk + Hard AI |

- Stage shuru hone se pehle VS screen par twist ka sticker dikhega, jaise "⚠ SLIPPERY DESK!".
- **Chhoone wali files:** `desk.js` 🔒 (desk ka size, friction, rukawatein), `bot.js` 🔒 (boss ki chaal), `rules.js` 🔒 (double flick), aur `main.js` (timer).
- ⚠️ Is phase mein sabse zyada risk hai. Physics badlegi, isliye Antigravity se poori testing karwani padegi.

### Phase D — Chapter 2 (baad mein, sirf agar A–C pasand aaye)
- Naya arena, jaise "Gully ka Chabutra" ya "Chai Tapri", aur nayi desk texture.
- 8 naye rivals, 1 naya niyam aur naye pens.
- Gauntlet mein Chapter 1 / Chapter 2 tabs.
- Yeh alag se plan hoga, abhi sirf idea hai.

---

## 4. Kya NAHI karenge (abhi)
- ❌ Alag story mode, cutscenes aur lambi kahani
- ❌ Stages ki ginti badhana (30–50 stages)
- ❌ Online multiplayer ya pen ki asli shart (Stitch 13–14)

---

## 5. Locked files ki permission chahiye

| Phase | Locked file | Kyun |
|---|---|---|
| A | `progression.js` | Stars calculate aur save karne ke liye |
| C | `desk.js` | Desk size, friction, rukawatein |
| C | `bot.js` | Boss ki chaal |
| C | `rules.js` | Double flick wala niyam |

Phase B bina kisi locked file ke ho sakta hai.

---

## 6. Order aur andaaza

| Phase | Kaam | Risk |
|---|---|---|
| A — Stars | Chhota | Kam |
| B — Dialogue | Chhota–Medium | Bahut kam |
| C — Twists | Bada | Zyada (physics) |
| D — Chapter 2 | Bahut bada | Baad mein tay karenge |

**Sujhaya gaya order:** pehle bachi UI screens (Avatar, Ladder, Dossiers) → phir A → phir B → phir C.

---

## 7. Aapko kya tay karna hai
- [ ] Plan theek hai? (Haan / Badlav)
- [ ] Phase A ke liye `progression.js` kholne ki permission?
- [ ] Phase C ke liye `desk.js`, `bot.js`, `rules.js` kholne ki permission?
- [ ] Stage-wise twists ki table theek hai, ya koi twist badalna hai?
- [ ] Rival dialogue ka tone: mazakiya, ya thoda gussa / dhamki wala?
- [ ] Neeche diye gaye **Antigravity Suggestions** mein se kaun-kaun se add karne hain?

---

## 9. Claude Code Review To-Do (Phase A & B Implemented — 2026-12-11)
*Phase A (Stars System) aur Phase B (Rival Dialogue) implement ho chuke hain (`handoff/change_notes/2026-12-11_phase-a-b-stars-dialogue.md`). Claude Code ko neeche diye points check karne hain:*
- [ ] `js/progression.js` & `js/storage.js`: `stageStars` (0–3★), `10/20/30` star milestones (`+100/+200/+350 XP`), aur Pass & Play stage-advance guard verify karna.
- [ ] `js/match_result.js`, `index.html`, `css/match_result.css`: Match Result par `#rs-stars-card`, `#rs-rival-bubble`, aur Stage 11 `#rs-champion-card` ka mobile layout check karna.
- [ ] `js/hud.js`, `css/hud.css`, `js/i18n.js`: Pre-match `#hud-rival-taunt` (3.2s non-blocking toast) aur 11 rivals × 3 languages dialogue check karna.
- [ ] `android/app/src/main/assets/` parity verify karke naya commit / APK build decide karna.

---

## 8. Antigravity ke Suggestions (User Attraction & Risk Guardrail)
*Added by Antigravity (2026-12-11) — abhi sirf proposal hai, implementation aapki approval ke baad:*

1. **Star Milestone par Exclusive Cosmetic / Trail Reward (Phase A+):**
   - Sirf `10/20/30 ⭐` par bonus XP kafi nahi lagta; `15 ⭐` ya `30 ⭐` par ek **exclusive Pen Trail / Aura** (e.g. *Fire / Neon Ink*) unlock karne se players purane stages par 3-star chase karne zaroor wapas aayenge.
2. **Twist ke sath "Counter-Pen Tip" (VS Screen):**
   - Jaise Stage 5 (*Phisalta desk*) par tip dikhe: *"Tip: High-grip / heavy pen use karo!"* — isse player Pen Pouch mein jaakar alag-alag pens try karega aur har pen ki value badhegi.
3. **Final KO Comic Impact + "Next Rival" Instant Hook (Match Result):**
   - Winning KO par 0.4s micro slow-mo + comic stamp (*"BAHAR!" / "KHATAM!"*), aur Result screen par **"Next Rival: Stage X"** preview button taaki player turant agla match shuru kare.
4. **Daily Gully Challenge (Zero New Assets, High Retention):**
   - Roz ek existing stage + random twist par bonus challenge (e.g. *"Aaj ka Challenge: Stage 3 Chhota Desk par 3-0 jeeto = 2x XP"*). Roz app kholne ki wajah banti hai.
5. **⚠️ Technical Guardrail (Phase C se pehle zaroori):**
   - Phase C (small desk, slippery/sticky friction, obstacles) shuru karne se pehle [2026-12-11_ui-engine-sound-audit.md](file:///d:/FInal/handoff/bug_reports/2026-12-11_ui-engine-sound-audit.md) ke **edge-hang (`0.35–0.37m`)** aur **collision impulse** bugs fix karna zaroori hai, warna chhote/slippery desk par pens kinare par atakne lagenge.
