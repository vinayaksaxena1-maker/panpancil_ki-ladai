# 📝 CHANGE NOTE: Feature 6 — Rival intro line + "BADLA LO!" (plan 8)

**Tarikh:** 2026-12-13
**Likha:** Claude Code
**Branch / Commit:** `balance/story-early-easy` (Claude ne browser mein test karke final kiya; commit plan ke aakhir mein user karega)
**Plan:** `REWARD_EXCITEMENT_PLAN.md` → 8. Rival ki personality aur "BADLA LO!"

## Khiladi ko kya dikhega
- **Match intro:** Story match ke intro banner mein "VS ROHAN" ke neeche rival ki apni line aati hai.
  - Jaise Bunty: "Aaj tera pen tootega!"
  - 11 rival, teeno bhasha mein.
  - Pass & Play, Arcade aur Daily mein yeh line nahi aati.
- **Haar ke baad:**
  - HQ ka bada button "FIGHT NOW!" ki jagah **"BADLA LO! 🔥"** ban jaata hai.
  - Gauntlet ke active card ka "FIGHT!" bhi "BADLA LO! 🔥" ban jaata hai.
  - Dono laal chamak ke saath aate hain; reduced-motion par chamak band rehti hai.
- **Badla jeetne par:** result card ka title orange **"BADLA POORA!"** aur neeche "Jisne haraya tha, use hara diya!". Iske baad button phir se normal ho jaata hai.

## Niyam
- Sirf Story (`mode 'bot'`) ki haar yaad rehti hai. Arcade, Daily aur warmup ke result alag raste se aate hain, isliye un par asar nahi. Pass & Play bhi nahi.
- Ek hi stage yaad rehti hai: sabse aakhri haar wali.
- Doosri stage jeetne par mark nahi hatta. Wahi stage jeetne par hatta hai.
- HQ button tabhi "BADLA LO" dikhata hai jab HQ wali agli stage hi badle wali stage ho. Gauntlet par bhi wahi stage.
- Haar ka mark `penfight_extras_v1` mein `revenge: {stage}` ke roop mein rehta hai, Story save mein nahi.

## Files
| File | Badlav |
|---|---|
| `js/extras.js` | `pfRevengeStage()`, `pfSetRevenge(stage)`, `pfClearRevenge()` |
| `js/match_result.js` | `show()`: Story haar par set, usi stage ki jeet par clear aur `_revenge`. Title/sub "BADLA POORA" ke liye, class `is-revenge`. |
| `index.html` | HQ button mein doosra `hq.revenge` span aur `is-revenge` toggle. Gauntlet `gt-fight` revenge button. Versions: `menu.css rv1`, `hud.css rv1`, `match_result.css rv1`, `match_result.js rv1`, `i18n r11`, `extras rv1`, `main.js rv1`. |
| `js/main.js` | Sirf import version `arena_game.js?v=rv1`. |
| `js/arena/arena_game.js` | Intro banner mein `#hud-intro-line` (`pfRivalDialogue(stage,'intro')`). |
| `js/i18n.js` | 11 × 3 `intro` lines; `hq.revenge`, `rs.revenge_done`, `rs.revenge_sub` |
| `css/hud.css`, `css/menu.css`, `css/match_result.css` | Line, laal chamak, orange title |

- Android copy ki aur `cmp` se jaanchi.
- Locked files mein koi badlav nahi.

## Browser mein jaancha (375×812)
- **Intro:** stage 2 intro mein "VS ROHAN" aur "This desk is my turf…" dikha; screenshot liya. Hindi mein stage 5 ki line "आधी क्लास को हरा चुका हूँ…" aayi.
- **Haar:** stage 2 haar → `pfRevengeStage()` = 2. HQ par "REVENGE! 🔥" laal button aaya, Gauntlet par bhi. Dono ke screenshot liye; button 61px ooncha.
- **Badla:** stage 1 jeet par mark bana raha. Stage 2 jeet par Hindi mein "बदला पूरा!" aaya aur mark hat gaya; screenshot liya.
- **Pass & Play:** haar par mark nahi laga.
- **Console:** koi error nahi.
- Test ke baad save aur extras pehle jaise kar diye.

## Antigravity / User phone par kya check kare (aakhir mein)
- [ ] Story match start par intro banner mein rival ki line dikhe aur kate nahi.
- [ ] Story mein haaro → HQ aur Gauntlet par "BADLA LO! 🔥".
- [ ] Wahi stage jeeto → "BADLA POORA!" aur button phir normal.
- [ ] Arcade/Daily/Pass & Play haar par "BADLA LO" na aaye.
