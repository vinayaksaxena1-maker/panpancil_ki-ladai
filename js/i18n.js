/**
 * Pen Fight: Desk Wars — 100% Offline 2-School-Medium + Sub-Language System
 * 
 * School Mediums:
 *   1. 'english_school' (English Medium School):
 *      - Default language: 'english' (100% original nostalgic school UI untouched)
 *      - Sub-language toggle: 'english' (📖 ENG) ⇄ 'hinglish' (💬 HINGLISH)
 *   2. 'hindi_school' (Hindi Medium School — for everyday casual players):
 *      - Default language: 'hinglish' (super easy everyday Hinglish labels)
 *      - Sub-language toggle: 'hinglish' (💬 HINGLISH) ⇄ 'hindi' (🇮🇳 हिंदी)
 * 
 * Invariants: Zero external dependencies. Complete client-side offline persistence.
 */

(function(window) {
  'use strict';

  const STORAGE_KEY = 'penfight_save_v2';

  const I18N_PACK = {
    english: {
      avatar: {
        title: "CHOOSE YOUR FIGHTER",
        fighters: "COMIC FIGHTERS",
        sketches: "SKETCH PORTRAITS",
        sketch_1: "SKETCH ♂",
        sketch_2: "SKETCH ♀",
        upload: "UPLOAD YOUR PHOTO",
        upload_sub: "Stays on this phone only"
      },
      arcade: {
        pro_title: "PRO DESK",
        pro_sub: "LEVELS 21-40 • OBSTACLES ON EVERY DESK",
        coming_soon: "COMING SOON",
        soon_toast: "More levels coming soon!",
        pro_open: "PRO DESK UNLOCKED!",
        choose_mode: "CHOOSE YOUR MODE",
        story: "STORY",
        story_sub: "Tournament • Pens • Rank",
        arcade: "ARCADE",
        arcade_sub: "Levels • Just play",
        title: "ARCADE",
        sub: "Every level is a little harder. Win to unlock the next one.",
        cleared: "{n}/{max} CLEARED",
        level: "LEVEL",
        play_level: "PLAY LEVEL {n}",
        locked: "Clear level {n} first!",
        easy: "EASY",
        normal: "NORMAL",
        hard: "HARD",
        win_title: "LEVEL {n} CLEAR!",
        lose_title: "LEVEL {n} LOST",
        champ_title: "ARCADE CHAMPION!",
        next: "NEXT LEVEL",
        best: "NEW BEST!",
        quit_levels: "QUIT TO LEVELS",
        exit_hint: "Press back again to exit",
        star_hint: "Win 3-0 for ★★★",
        retry: "RETRY",
        levels: "LEVELS",
        mode_btn: "Change mode",
        story_mode: "STORY MODE",
        change: "CHANGE",
        sign_up: "SIGN UP",
        home_story_sub: "Tournament • 11 rivals • Pens & rank",
        home_arcade_sub: "40 levels • Easy / Normal / Hard",
        save_profile: "SAVE PROFILE",
        tagline: "Flick. Smash. Rule the desk!",
        hud_label: "LEVEL {n} • ARCADE",
        hud_boss: "BOSS • LEVEL {n}",
        boss_win: "BOSS DEFEATED!",
      },
      daily: {
        title: "DAILY CHALLENGE",
        done: "Done for today! Come back tomorrow.",
        hud: "DAILY • {d}",
        win: "DAILY CHALLENGE WON!",
        win_streak: "STREAK 🔥{n}",
        lose: "TRY AGAIN TODAY!",
        home: "HOME"
      },
      extras: {
        more_soon: "MORE COMING SOON",
        title: "REWARDS & ACHIEVEMENTS",
        titles: "TITLE",
        frames: "AVATAR FRAME",
        skins: "PEN SKIN",
        skin_none: "ORIGINAL",
        skin_fire: "FIRE",
        skin_ocean: "OCEAN",
        skin_gold: "GOLD",
        skin_neon: "NEON",
        achievements: "ACHIEVEMENTS",
        total_stars: "TOTAL STARS (Arcade + Daily)",
        none: "NONE",
        ach_unlocked: "ACHIEVEMENT!",
        reward_unlocked: "NEW REWARD!",
        reward_sub: "Open Arcade → Rewards to equip it",
        gameplay: "GAMEPLAY",
        vibe: "VIBRATION",
        slowmo: "KO SLOW-MO",
        lowfx: "LESS EFFECTS",
        lowfx_note: "Fewer sparks, no screen shake",
        team: "YOUR TEAM",
        team_note: "Only your colour changes. The game stays the same.",
        aim: "AIM GUIDE LINE",
        aim_auto: "AUTO",
        on: "ON",
        off: "OFF",
        aim_note: "AUTO: shown in Arcade EASY, Arcade levels 1-3 and Tournament stage 1."
      },
      attendance: {
        tape_discipline: "FIGHTER ID",
        tape_year: "SEASON 01",
        bell: "ROUND 1 // FIGHT CALL",
        slot: "SLOT: #01",
        muster_roll: "FIGHTER REGISTRY",
        title_a: "SIGN UP:",
        title_b: "JOIN THE FIGHT",
        subtitle: "Pick a fighter name to keep your pens, rank and XP.",
        name_label: "FIGHTER NAME:",
        max_chars: "MAX 16",
        ready: "READY",
        house_label: "CHOOSE TEAM:",
        team_word: "TEAM",
        team_blaze: "BLAZE",
        team_venom: "VENOM",
        team_storm: "STORM",
        team_thunder: "THUNDER",
        house_red: "RED",
        house_green: "GREEN",
        house_blue: "BLUE",
        house_yellow: "YELLOW",
        medium_label: "LANGUAGE:",
        rank_label: "RANK:",
        verified: "VERIFIED",
        cta_enter: "JOIN THE FIGHT",
        cta_save: "SAVE & BACK TO HQ",
        offline_ready: "OFFLINE READY",
        zero_data: "NO INTERNET NEEDED",
        rule: "FLICK FAIR, FIGHT HARD!"
      },
      admission: {
        period_pill: "PERIOD: RECESS • BENCH #4",
        subheading_championship: "Classroom Championship",
        subheading_edition: "1998 Edition",
        index_header: "★ CLASSMATE NOTEBOOK INDEX ★",
        page_label: "PAGE:",
        date_label: "DATE:",
        title: "STUDENT BATTLE PASS",
        roll_label: "ROLL:",
        class_label: "CLASS:",
        medium_label: "🏫 MEDIUM / माध्यम:",
        medium_english: "🏫 English Medium School",
        medium_hindi: "🏫 Hindi Medium School",
        name_label: "✎ KHILADI KA NAAM (ENTER NAME):",
        name_placeholder: "Enter Name",
        name_tap_hint: "Tap to enter your name",
        house_label: "HOUSE:",
        rank_label: "RANK:",
        weapon_label: "PRIMARY WEAPON:",
        speed_label: "Speed / Velocity",
        grip_label: "Table Grip",
        locked_label: "LOCKED:",
        school_footer_suffix: "BENCH #4 OFFICIAL",
        teacher_sign_label: "Teacher's Sign:",
        enter_classroom: "ENTER CLASSROOM",
        rule_footer: "Rule #1: Desk se neeche gira pen out maana jayega!",
        avatar_khiladi: "FIGHTER",
        avatar_attested: "● ATTESTED"
      },
      tables: {
        title: "PICK YOUR TABLE",
        random: "RANDOM",
        random_sub: "Any open table",
        a: "CLASS 7",
        b: "LUNCH BREAK",
        c: "CLASS 8",
        d: "STAFF ROOM",
        e: "SCHOOL HALL",
        lock: "WIN STAGE {n}",
        locked_toast: "Win Story stage {n} to open this table!",
        more: "MORE TABLES",
        new_tag: "NEW TABLE UNLOCKED!",
        new_sub: "Pick it in Free Duel and Pass & Play.",
      },
      vs: {
        "header_sub": "ARENA",
        "chip": "DESK CLASH",
        "title_a": "DESK",
        "title_b": "SHOWDOWN",
        "tab_bot": "VS BOT",
        "tab_pass": "PASS & PLAY",
        "sub_bot": "You vs a bot rival. Knock their pen off the desk.",
        "sub_pass": "One phone. Two players. Take turns flicking.",
        "ready": "READY",
        "armed": "ARMED",
        "p1": "PLAYER 1",
        "p2": "PLAYER 2",
        "p1_side": "P1 • YOU",
        "p1_side_pp": "P1 • FLICKS FIRST",
        "p2_side": "BOT • STORY RIVAL",
        "p2_side_pp": "P2 • SAME PHONE",
        "m_mass": "MASS",
        "m_agility": "FLICK SPEED",
        "m_grip": "DESK GRIP",
        "change_pen": "CHANGE PEN",
        "next_pen": "NEXT PEN",
        "diff_title": "BOT DIFFICULTY",
        "easy": "EASY",
        "easy_d": "Warm-up",
        "normal": "NORMAL",
        "normal_d": "Fair fight",
        "hard": "HARD",
        "hard_d": "No mercy",
        "xp_easy": "BASE XP",
        "pp_title": "ONE PHONE, TWO PLAYERS",
        "pp_text": "Pass the phone after every flick. Player 1 flicks first; the first flick swaps every round.",
        "rules": "DESK RULES",
        "rule1": "FIRST TO 3 WINS",
        "rule2": "OFF THE DESK = ROUND LOST",
        "rule3": "BOTH FALL = RE-FLICK",
        "cta": "CLASH ON DESK!",
        "back": "BACK TO HQ"
      },
      hb: {
        "header_sub": "HONORS",
        "tab_badges": "BADGES",
        "tab_settings": "SETTINGS",
        "hall": "HALL OF GLORY",
        "mastery": "MASTERY",
        "title": "HONOR BADGES",
        "title_sub": "Big moves pulled off on the desk. Every badge is earned in a real match.",
        "progress": "MASTERY PROGRESS",
        "unlocked_caps": "UNLOCKED",
        "tier": "TIER",
        "next_tier": "{n} MORE → {tier}",
        "maxed": "ALL BADGES EARNED",
        "f_all": "ALL",
        "f_unlocked": "UNLOCKED",
        "f_locked": "LOCKED",
        "card_title": "PLAYER CARD",
        "player": "PLAYER",
        "duels": "DUELS",
        "wins": "WINS",
        "streak": "BEST STREAK",
        "copy": "COPY MY STATS",
        "copied": "Stats copied! Paste them anywhere.",
        "copy_fail": "Could not copy on this device.",
        "badges_word": "Badges",
        "earned_by": "EARNED BY",
        "how": "HOW TO EARN",
        "locked": "LOCKED",
        "empty_unlocked": "No badges yet. Win a match to earn your first one!",
        "empty_locked": "Every badge unlocked. Legend!",
        "s_lang": "LANGUAGE",
        "s_pack": "LANGUAGE PACK",
        "s_style": "TEXT STYLE",
        "s_audio": "SOUND",
        "s_all": "ALL SOUND",
        "s_muted": "Sound is OFF - turn on ALL SOUND first",
        "s_sfx": "FLICK & HIT SFX",
        "s_test": "TEST",
        "s_amb": "CROWD AMBIENCE",
        "s_cam": "CAMERA & GRAPHICS",
        "s_cam_view": "MATCH VIEW",
        "cam_classic": "CLASSIC",
        "cam_real": "REAL",
        "cam_top": "TOP",
        "s_intro": "MATCH INTRO",
        "arena_loading": "GETTING THE ARENA READY…",
        "s_gfx": "GRAPHICS",
        "gfx_low": "LOW • SMOOTH",
        "gfx_high": "HIGH • REALISTIC",
        "s_gfx_note": "HIGH needs a strong phone. Slow game? Pick LOW.",
        "intro_skip": "TAP ANYWHERE TO SKIP",
        "arena_A": "CLASS 7",
        "arena_B": "LUNCH BREAK",
        "arena_C": "CLASS 8",
        "arena_D": "STAFF ROOM CORRIDOR",
        "arena_E": "SCHOOL HALL FINAL",
        "s_rules": "FIGHT RULES",
        "r1_t": "Off the desk = round lost",
        "r1_d": "If your pen falls off the desk, your rival takes the round.",
        "r2_t": "Best of 5",
        "r2_d": "First to win 3 rounds wins the match.",
        "r3_t": "Both fall = re-flick",
        "r3_d": "If both pens leave the desk, the round is a draw and replayed.",
        "r4_t": "Turns swap each round",
        "r4_d": "The first flick of every round goes to the other player.",
        "s_danger": "DANGER ZONE",
        "s_danger_d": "Deletes your XP, badges, unlocked pens and Story progress. This cannot be undone.",
        "s_reset": "RESET ALL PROGRESS",
        "reset_confirm": "⚠️ RESET ALL PROGRESS?\n\nYour XP, badges, unlocked pens, Story progress, Arcade levels and stars, Daily streak and rewards will be deleted. This cannot be undone.",
        "reset_done": "✅ Progress reset. The game will restart now.",
        "tiers": {
          "rookie": "ROOKIE",
          "contender": "CONTENDER",
          "gully_don": "GULLY DON",
          "desk_boss": "DESK BOSS",
          "legend": "LEGEND"
        },
        "rarity": {
          "common": "COMMON",
          "rare": "RARE",
          "epic": "EPIC",
          "legend": "LEGEND"
        }
      },
      twist: {
        boss: "👑 BOSS PEN!",
        boss_tip: "Heavier and faster. Hit it head-on.",
        final_boss: "👑 FINAL BOSS!",
        final_boss_tip: "Heaviest pen, small desk, Hard AI. Stay away from the edges.",
        slippery: "⚠ SLIPPERY DESK!",
        slippery_tip: "Pens slide far. Use less power.",
        sticky: "⚠ STICKY DESK!",
        sticky_tip: "Pens stop early. Flick harder.",
        obstacle: "🧽 ERASER ON THE DESK!",
        obstacle_tip: "Hide behind it or bank around it.",
        obstacles2: "🧽 TWO ERASERS!",
        obstacles2_tip: "Find the open lane first.",
        speed: "⏱ SPEED ROUND!",
        speed_tip: "Only 60 seconds. No time to think.",
        small: "📏 SMALL DESK!",
        small_tip: "Edges are close. Control your power.",
        double_flick: "⚡ DOUBLE FLICK BOSS!",
        double_flick_tip: "Once a round the rival flicks twice. Stay central.",
        double_banner_t: "DOUBLE FLICK! ⚡",
        double_banner: "The rival flicks again!",
        double_banner_you: "You flick again!"
      },
      gt: {
        s2_chip: "• S2 SOON",
        home_soon_sub: "New rivals • new arenas • new pens",
        soon_tag: "UPDATE",
        season_next: "SEASON 02",
        coming_soon: "COMING SOON",
        soon_sub: "New rivals, new desks, new pens",
        star1: "WIN",
        star2: "WIN 3-0",
        star3: "WIN 3-0 ON HARD",
        header_sub: "STORY MODE",
        mode: "11 RIVALS • ONE BY ONE",
        stage: "STAGE",
        title: "STORY",
        how: "Win a stage to unlock the next rival.",
        cleared: "WON",
        loadout: "LOADOUT:",
        loadout_sub: "Your equipped pen for the next fight",
        swap: "SWAP",
        uncharted: "LOCKED",
        replay: "REPLAY",
        active: "YOUR NEXT FIGHT",
        final_boss: "FINAL BOSS",
        rival: "DESK RIVAL",
        rival_stats: "RIVAL STATS",
        diff: "DIFFICULTY",
        force: "FLICK FORCE",
        grip: "GRIP",
        rival_pen: "RIVAL PEN",
        fight: "FIGHT!",
        warmup: "WARMUP",
        warmup_label: "WARMUP • STAGE {n}",
        warmup_done: "WARMUP DONE! No XP, just practice.",
        up_next: "UP NEXT",
        beat_to_unlock: "Beat the active stage to unlock",
        final_stage: "FINAL STAGE",
        final_k: "FINAL CONQUEST"
      },
      pp: {
        more_soon: "MORE PENS",
        coming_soon: "COMING SOON",
        win_stage: "WIN STAGE {n}",
        header_sub: "PENS",
        slot: "SLOT",
        armory_ready: "ARMORY READY",
        title: "WEAPON LOCKER",
        subtitle: "6-pen arsenal // pick your flick weapon",
        f_all: "ALL",
        f_unlocked: "UNLOCKED",
        f_locked: "LOCKED",
        s_mass: "MASS (IMPACT)",
        s_agility: "AGILITY (SPIN)",
        s_friction: "FRICTION (GLIDE)",
        s_tip: "TIP PRECISION",
        arsenal: "POUCH ARSENAL",
        showing: "SHOWING",
        equipped: "EQUIPPED",
        equip: "EQUIP",
        stage: "STAGE",
        ready: "READY TO EQUIP",
        unlock_at: "UNLOCKS AT STAGE",
        a_equipped: "EQUIPPED • BACK TO HQ",
        a_equip: "EQUIP",
        a_locked: "LOCKED • CLEAR STAGE",
        empty: "NOTHING HERE YET"
      },
      hq: {
        revenge: "REVENGE! 🔥",
        next_reward: "NEXT REWARD",
        next_pen: "{pen}: {n} STAGES TO GO!",
        next_pen_1: "{pen}: 1 STAGE TO GO!",
        header_sub: "HQ",
        ready_tag: "READY TO CLASH",
        equipped: "EQUIPPED PEN",
        swap: "SWAP",
        pouch: "PEN POUCH",
        mission_tag: "CURRENT MISSION",
        next_rival: "NEXT RIVAL",
        rival_pen: "RIVAL PEN",
        one_flick: "1-FINGER FLICK",
        fight_now: "FIGHT NOW! (FATAAK!)",
        arena_modes: "ARENA MODES",
        select_clash: "SELECT CLASH",
        friend_pill: "2 PLAYERS",
        friend_title: "FRIEND DUEL",
        friend_sub: "Pass & play on one phone. Take turns to flick.",
        friend_foot: "SAME SCREEN",
        tour_title: "STORY",
        tour_sub: "Beat 11 rivals one by one to become champion.",
        tour_foot: "SEE STAGES",
        honors_title: "HONORS",
        honors_sub: "Your badges, trophies and battle records.",
        honors_foot: "VIEW CABINET",
        instant_pill: "VS BOT",
        instant_title: "INSTANT BATTLE",
        instant_sub: "Practice match against a bot. Pick Easy, Normal or Hard. XP & medals only.",
        instant_foot: "FIND RIVAL",
        quests_title: "QUESTS",
        complete: "COMPLETE",
        q_stage: "Clear 3 tournament stages",
        q_pens: "Unlock 3 pens",
        q_badges: "Earn 5 badges",
        next_rank: "NEXT RANK:",
        done: "DONE ✓",
        in_progress: "IN PROGRESS",
        nav_hq: "HQ",
        nav_pens: "PENS",
        nav_gauntlet: "STORY",
        nav_honors: "HONORS",
        nav_arena: "ARENA"
      },
      menu: {
        period_badge: "RECESS BREAK • BENCH #4",
        medium_toggle: "📖 ENG",
        index_header: "★ CLASSMATE NOTEBOOK INDEX ★",
        page_label: "PAGE NO:",
        date_label: "DATE:",
        title: "STUDENT BATTLE PASS",
        roll_label: "ROLL NO:",
        class_label: "CLASS:",
        avatar_khiladi: "FIGHTER",
        toss_play_title: "TOSS & PLAY",
        toss_play_sub: "1-Finger Flick • Recess Desk Duel",
        story_title: "Story Mode / Levels",
        story_sub: "Class 7th to 10th",
        story_btn: "FIGHT ➔",
        pass_play_title: "Pass & Play / 2 Players",
        pass_play_sub: "1 Device • Two Friends",
        pass_play_btn: "TOSS ⇄",
        compass_title: "Compass Box / My Pens",
        compass_sub: "6 Classic Ballpens",
        compass_btn: "OPEN 🧰",
        trophy_title: "Trophy Rack / Records",
        trophy_sub: "Career Dossier & Stats",
        trophy_btn: "VIEW 🎖️"
      },
      setup: {
        free_label: "FREE DUEL • PRACTICE",
        hub_btn: "HUB",
        tab_single: "Single Player (VS CPU)",
        tab_pass: "Pass & Play (2-Player)",
        diff_title: "SELECT DIFFICULTY",
        diff_easy: "1st Bencher (Easy)",
        diff_normal: "Desk Regular (Normal)",
        diff_hard: "Monitor (Hard 🔥)",
        bench_rule: "Bench Rule: White chalk boundary • Drop from teak bench = instant defeat!",
        start_duel_1p: "START DUEL",
        start_duel_2p: "START 2-PLAYER DUEL ▶"
      },
      share: {
        btn: "SHARE",
        k_pen: "NEW PEN UNLOCKED",
        k_medal: "NEW MEDAL",
        sub_score: "WON {a}-{b} VS {name}",
        footer: "Flick. Smash. Rule the desk!",
        text: "Come play Pen Fight: Desk Wars! Can you beat me?",
      },
      gift: {
        kicker: "EVERY 4TH WIN",
        title: "SURPRISE! 🎁",
        tiffin_kicker: "DAILY TIFFIN",
        tiffin_title: "TIFFIN TIME! 🍱",
        skin: "PEN SKIN",
        frame: "AVATAR FRAME",
        sub: "Yours to keep. Change it any time in Arcade → Rewards.",
        use_skin: "PUT IT ON!",
        use_frame: "USE IT!",
      },
      reveal: {
        new_pen: "NEW PEN!",
        kicker: "STAGE {n} CLEARED",
        box: "PENCIL BOX",
        speed: "SPEED",
        weight: "WEIGHT",
        grip: "GRIP",
        use_now: "USE NOW",
        later: "LATER",
        tap_skip: "TAP TO SKIP"
      },
      hud: {
        impact_ko: "DHADAAM!",
        impact_oneshot: "ONE SHOT!",
        impact_fall: "OH NO!",
        impact_hit: "THAK!",
        ko_you: "You scored a point!",
        ko_rival: "The rival scored a point!",
        ko_p1: "Player 1 scored a point!",
        ko_p2: "Player 2 scored a point!",
        pp_win_title: "{p} WINS!",
        pp_win_sub: "Hand over the phone for a rematch!",
        mode_bot: "VS BOT",
        mode_pass: "PASS & PLAY",
        power_label: "POWER",
        victory_title: "VICTORY!",
        victory_sub: "Great match! The desk is yours!",
        defeat_title: "DEFEATED!",
        defeat_sub: "The rival took this one. Run it back!",
        timeup_title: "TIME'S UP!",
        timeup_p1: "You ran out of time. Point to the rival!",
        timeup_p2: "Rival ran out of time. Point to you!",
        stamp_point: "POINT!",
        stamp_tie: "TIE",
        stamp_win: "WINNER",
        stamp_lose: "K.O.",
        you_tag: "YOU",
        bot_tag: "BOT",
        p2_tag: "P2",
        your_turn: "YOUR TURN",
        rival_turn: "RIVAL TURN",
        p2_turn: "PLAYER 2 TURN",
        round_label: "ROUND {cur} / {max}",
        first_shot_hint: "Pull your pen back & release to flick!",
        knockout_title: "KNOCKOUT! 💥",
        knockout_sub: "Player scored a point!",
        table_fall_title: "TABLE FALL! 💨",
        table_fall_sub: "Pen fell off the desk boundary!",
        double_fall_title: "DOUBLE TABLE FALL! 💥",
        double_fall_sub: "Both pens flew off! Round tied!",
        timeout_title: "TIME OUT!",
        timeout_sub: "Time ran out!",
        pause_round_summary: "ROUND {cur}/{max}"
      },
      pause: {
        whistle_frozen: "MATCH FROZEN",
        title: "PAUSED",
        medium_label: "LANGUAGE",
        sfx_label: "SOUND",
        diff_label: "BOT DIFFICULTY",
        resume_btn: "RESUME",
        restart_btn: "RESTART MATCH",
        quit_btn: "QUIT TO HQ"
      },
      ht: {
        title: "HOW TO PLAY",
        go: "GOT IT, LET'S FIGHT!",
        flick_t: "PULL & FLICK",
        flick: "Touch your pen near its cap or nib, pull back and let go. It shoots the opposite way.",
        power_t: "POWER",
        power: "The further you pull, the harder the shot. Full power can send your own pen off the desk!",
        spin_t: "SPIN",
        spin: "You always flick from an end of the pen, so it spins. Use the spin to curve around the rival.",
        ko_t: "KNOCKOUT",
        ko: "Knock the rival pen off the desk to score 1 point. If your pen falls, the rival scores. Both fall? The round is replayed.",
        win_t: "WIN THE MATCH",
        win: "First to 3 points wins.",
        clock_t: "WATCH THE CLOCK",
        clock: "If the clock hits 00:00 on your turn, the rival gets the point.",
        pp_t: "PASS & PLAY",
        pp: "Two players, one phone. Hand it over after every shot."
      },
      ds: {
        fighter_card: "FIGHTER CARD",
        duels: "WINS / DUELS",
        win_rate: "WIN RATE",
        best_streak: "BEST STREAK",
        gauntlet: "STORY STAGES WON",
        badges: "BADGES",
        pp_duels: "PASS & PLAY",
        equipped: "EQUIPPED PEN",
        avatar: "AVATAR",
        edit: "EDIT PROFILE",
        resume: "RESUME MATCH",
        close: "CLOSE",
        rival_intel: "RIVAL INTEL",
        rival_pen: "RIVAL PEN",
        scout_tip: "SCOUT TIP",
        role_bot: "STORY RIVAL",
        role_boss: "FINAL BOSS",
        role_p2: "YOUR FRIEND • SAME PHONE",
        tip_mass: "Heavy pen. Hard to push straight on: hit it from the side, close to the edge.",
        tip_speed: "Fast flicker. Keep your pen away from the edge after every shot.",
        tip_grip: "Sticks to the desk. Only full-power shots will move it."
      },
      ld: {
        title: "RANK LADDER",
        sub: "Win duels to earn XP and climb all 11 ranks.",
        current: "YOUR RANK",
        total: "TOTAL XP",
        to_next: "{xp} XP TO {lvl} {n}",
        here: "YOU ARE HERE",
        done: "CLEARED",
        tag: { 1: "Fresh on the desk. Learn the flick.", 2: "Owns the corner, aims for the edge.", 3: "Scrappy, fast and hard to push.", 4: "Now the gully knows your name.", 5: "Every desk is a ring.", 6: "Precise shots, clean knockouts.", 7: "Survives on the very last inch.", 8: "Big pens, bigger hits.", 9: "Seen every trick on the desk.", 10: "Rules every arena in town.", 11: "The final boss of desk wars." }
      },
      rs: {
        streak_line: "{n} WIN STREAK 🔥",
        so_close: "JUST 1 ROUND SHORT! TRY AGAIN",
        next_time: "NEXT TIME FOR SURE!",
        revenge_done: "REVENGE COMPLETE!",
        revenge_sub: "You beat the rival who beat you!",
        xp_to_rank: "ONLY {n} XP TO THE NEXT RANK!",
        final: "FINAL",
        rounds: "ROUND BY ROUND",
        loot_stamp: "★ MATCH LOOT ★",
        loot_title: "REWARDS",
        level_up: "LEVEL UP!",
        promoted: "PROMOTED!",
        streak: "WIN STREAK",
        record: "WINS / DUELS",
        new_badges: "NEW BADGES UNLOCKED",
        honors: "HONORS",
        hub: "BACK TO HQ",
        rival: "RIVAL",
        p1_wins: "P1 WINS!",
        p2_wins: "P2 WINS!",
        win_title: "FATAAK! YOU WIN!",
        win_sweep: "FATAAK! CLEAN SWEEP!",
        lose_title: "DEFEATED!",
        sub_off: "{name} flicked off the desk!",
        sub_lost: "{name} knocked you off the desk!",
        sub_time: "{name} ran out of time!",
        r_ko: "{winner} knocked {loser} off",
        r_time: "{name} ran out of time",
        won: "WON",
        lost: "LOST",
        no_rounds: "No rounds recorded.",
        lvl: "LVL",
        max: "MAX RANK",
        next: "NEXT RIVAL",
        next_named: "NEXT: {name}",
        to_gauntlet: "STORY",
        rematch: "REMATCH",
        rematch_lost: "TRY AGAIN!",
        rank: { 1: "ROOKIE", 2: "CORNER FLICKER", 3: "STREET SCRAPPER", 4: "GULLY CONTENDER", 5: "DESK BRAWLER", 6: "INK SLINGER", 7: "EDGE SPECIALIST", 8: "HEAVY CHALLENGER", 9: "TRIMAX VETERAN", 10: "ARENA MASTER", 11: "DESK WARS LEGEND" }
      },
      result: {
        victory_title: "★ PASSED WITH DISTINCTION (A+) ★",
        defeat_title: "DEFEAT! OUT OF BOUNDS!",
        next_classmate: "NEXT CLASSMATE",
        rematch_1p: "REMATCH (RETRY DUEL) 🔄",
        rematch_2p: "REMATCH (P1 vs P2) ⚔️",
        rematch_defeat: "REMATCH! RECLAIM BENCH ⚔️",
        return_hub: "RETURN TO CLASSROOM HUB 🚪"
      },
      settings: {
        medium_title: "School Medium & Language",
        audio_title: "Audio & Recess SFX",
        audio_badge: "1998 SOUND"
      }
    },

    hinglish: {
      avatar: {
        title: "APNA FIGHTER CHUNO",
        fighters: "COMIC FIGHTERS",
        sketches: "SKETCH PHOTOS",
        sketch_1: "SKETCH ♂",
        sketch_2: "SKETCH ♀",
        upload: "APNI PHOTO LAGAO",
        upload_sub: "Sirf isi phone mein rahegi"
      },
      arcade: {
        pro_title: "PRO DESK",
        pro_sub: "LEVEL 21-40 • HAR DESK PAR RUKAWAT",
        coming_soon: "JALD AA RAHA",
        soon_toast: "Aur levels jald aa rahe hain!",
        pro_open: "PRO DESK KHUL GAYA!",
        choose_mode: "MODE CHUNO",
        story: "STORY",
        story_sub: "Tournament • Pens • Rank",
        arcade: "ARCADE",
        arcade_sub: "Levels • Bas khelo",
        title: "ARCADE",
        sub: "Har level thoda tough hai. Jeeto, agla level khulega.",
        cleared: "{n}/{max} CLEAR",
        level: "LEVEL",
        play_level: "LEVEL {n} KHELO",
        locked: "Pehle level {n} jeeto!",
        easy: "EASY",
        normal: "NORMAL",
        hard: "HARD",
        win_title: "LEVEL {n} CLEAR!",
        lose_title: "LEVEL {n} HAAR GAYE",
        champ_title: "ARCADE CHAMPION!",
        next: "AGLA LEVEL",
        best: "NAYA RECORD!",
        quit_levels: "LEVELS PAR WAPAS",
        exit_hint: "Bahar jaane ke liye phir se back dabao",
        star_hint: "3-0 se jeeto, ★★★ pao",
        retry: "PHIR SE",
        levels: "LEVELS",
        mode_btn: "Mode badlo",
        story_mode: "STORY MODE",
        change: "BADLO",
        sign_up: "SIGN UP",
        home_story_sub: "Tournament • 11 rivals • Pens & rank",
        home_arcade_sub: "40 levels • Easy / Normal / Hard",
        save_profile: "PROFILE SAVE KARO",
        tagline: "Flick maaro. Desk jeeto!",
        hud_label: "LEVEL {n} • ARCADE",
        hud_boss: "BOSS • LEVEL {n}",
        boss_win: "BOSS KO HARA DIYA!",
      },
      daily: {
        title: "DAILY CHALLENGE",
        done: "Aaj ka ho gaya! Kal phir aana.",
        hud: "DAILY • {d}",
        win: "DAILY CHALLENGE JEET LIYA!",
        win_streak: "STREAK 🔥{n}",
        lose: "AAJ PHIR KOSHISH KARO!",
        home: "HOME"
      },
      extras: {
        more_soon: "AUR JALD AA RAHE",
        title: "INAAM & ACHIEVEMENTS",
        titles: "TITLE",
        frames: "AVATAR FRAME",
        skins: "PEN SKIN",
        skin_none: "ORIGINAL",
        skin_fire: "FIRE",
        skin_ocean: "OCEAN",
        skin_gold: "GOLD",
        skin_neon: "NEON",
        achievements: "ACHIEVEMENTS",
        total_stars: "KUL STARS (Arcade + Daily)",
        none: "KUCH NAHI",
        ach_unlocked: "ACHIEVEMENT!",
        reward_unlocked: "NAYA INAAM!",
        reward_sub: "Arcade → Inaam me jaake lagao",
        gameplay: "GAMEPLAY",
        vibe: "VIBRATION",
        slowmo: "KO SLOW-MO",
        lowfx: "KAM EFFECTS",
        lowfx_note: "Kam chingari, screen nahi hilegi",
        team: "TUMHARI TEAM",
        team_note: "Sirf rang badlega. Khel waisa hi rahega.",
        aim: "AIM GUIDE LINE",
        aim_auto: "AUTO",
        on: "ON",
        off: "OFF",
        aim_note: "AUTO: Arcade EASY, Arcade level 1-3 aur Tournament stage 1 me dikhegi."
      },
      attendance: {
        tape_discipline: "FIGHTER ID",
        tape_year: "SEASON 01",
        bell: "ROUND 1 // LADAAI KI PUKAAR",
        slot: "SLOT: #01",
        muster_roll: "FIGHTER REGISTER",
        title_a: "SIGN UP:",
        title_b: "LADAAI MEIN AAO",
        subtitle: "Apna fighter naam likho, taaki pens, rank aur XP save rahein.",
        name_label: "FIGHTER KA NAAM:",
        max_chars: "MAX 16",
        ready: "READY",
        house_label: "TEAM CHUNO:",
        team_word: "TEAM",
        team_blaze: "BLAZE",
        team_venom: "VENOM",
        team_storm: "STORM",
        team_thunder: "THUNDER",
        house_red: "RED",
        house_green: "GREEN",
        house_blue: "BLUE",
        house_yellow: "YELLOW",
        medium_label: "BHAASHA:",
        rank_label: "RANK:",
        verified: "VERIFIED",
        cta_enter: "LADAAI SHURU KARO",
        cta_save: "SAVE KARO & HQ PE JAO",
        offline_ready: "OFFLINE READY",
        zero_data: "NO INTERNET",
        rule: "IMAANDAARI SE FLICK, JAM KE LADO!"
      },
      admission: {
        period_pill: "PERIOD: RECESS • BENCH #4",
        subheading_championship: "Classroom Championship",
        subheading_edition: "1998 Edition",
        index_header: "★ CLASSMATE NOTEBOOK INDEX ★",
        page_label: "PAGE:",
        date_label: "DATE:",
        title: "KHILADI ID CARD",
        roll_label: "ROLL:",
        class_label: "CLASS:",
        medium_label: "🏫 SCHOOL MEDIUM / स्कूल माध्यम:",
        medium_english: "🏫 English Medium School",
        medium_hindi: "🏫 Hindi Medium School",
        name_label: "✎ APNA NAAM LIKHEIN:",
        name_placeholder: "Apna Naam Likhein",
        name_tap_hint: "Naam badalne ke liye tap karein",
        house_label: "HOUSE / SADAN:",
        rank_label: "RANK:",
        weapon_label: "KHAS WEAPON (MAIN PEN):",
        speed_label: "Speed / Raftaar",
        grip_label: "Table Grip",
        locked_label: "LOCKED / BAND:",
        school_footer_suffix: "BENCH #4 OFFICIAL",
        teacher_sign_label: "Teacher's Sign:",
        enter_classroom: "GAME SHURU KAREIN ▶",
        rule_footer: "Rule #1: Desk se neeche gira pen out maana jayega!",
        avatar_khiladi: "KHILADI",
        avatar_attested: "● ATTESTED"
      },
      tables: {
        title: "APNI TABLE CHUNO",
        random: "RANDOM",
        random_sub: "Koi bhi khuli table",
        a: "CLASS 7",
        b: "LUNCH BREAK",
        c: "CLASS 8",
        d: "STAFF ROOM",
        e: "SCHOOL HALL",
        lock: "STAGE {n} JEETO",
        locked_toast: "Yeh table kholne ke liye Story ka stage {n} jeeto!",
        more: "AUR TABLES",
        new_tag: "NAYI TABLE KHULI!",
        new_sub: "Free Duel aur Pass & Play mein chuno.",
      },
      vs: {
        "header_sub": "ARENA",
        "chip": "DESK KI LADAI",
        "title_a": "DESK",
        "title_b": "SHOWDOWN",
        "tab_bot": "VS BOT",
        "tab_pass": "PASS & PLAY",
        "sub_bot": "Tum vs bot rival. Uska pen desk se gira do.",
        "sub_pass": "Ek phone. Do khiladi. Baari-baari flick karo.",
        "ready": "TAIYAAR",
        "armed": "LAIS",
        "p1": "KHILADI 1",
        "p2": "KHILADI 2",
        "p1_side": "P1 • TUM",
        "p1_side_pp": "P1 • PEHLE FLICK",
        "p2_side": "BOT • STORY RIVAL",
        "p2_side_pp": "P2 • WAHI PHONE",
        "m_mass": "MASS",
        "m_agility": "FLICK SPEED",
        "m_grip": "DESK GRIP",
        "change_pen": "PEN BADLO",
        "next_pen": "AGLA PEN",
        "diff_title": "BOT DIFFICULTY",
        "easy": "EASY",
        "easy_d": "Practice",
        "normal": "NORMAL",
        "normal_d": "Barabar ki takkar",
        "hard": "HARD",
        "hard_d": "Koi reham nahi",
        "xp_easy": "BASE XP",
        "pp_title": "EK PHONE, DO KHILADI",
        "pp_text": "Har flick ke baad phone aage do. Pehli flick P1 ki; har round mein pehli baari badalti hai.",
        "rules": "DESK KE NIYAM",
        "rule1": "PEHLE 3 JEETO",
        "rule2": "DESK SE GIRA = ROUND GAYA",
        "rule3": "DONO GIRE = DOBARA FLICK",
        "cta": "DESK PE TAKKAR!",
        "back": "HQ PE WAPAS"
      },
      hb: {
        "header_sub": "HONORS",
        "tab_badges": "BADGES",
        "tab_settings": "SETTINGS",
        "hall": "HALL OF GLORY",
        "mastery": "MASTERY",
        "title": "HONOR BADGES",
        "title_sub": "Desk pe kiye bade kaarnaame. Har badge asli match jeet ke milta hai.",
        "progress": "MASTERY PROGRESS",
        "unlocked_caps": "KHULE",
        "tier": "TIER",
        "next_tier": "{n} AUR → {tier}",
        "maxed": "SAARE BADGE MIL GAYE",
        "f_all": "SAARE",
        "f_unlocked": "KHULE",
        "f_locked": "BAND",
        "card_title": "KHILADI CARD",
        "player": "KHILADI",
        "duels": "DUELS",
        "wins": "JEET",
        "streak": "BEST STREAK",
        "copy": "STATS COPY KARO",
        "copied": "Stats copy ho gaye! Kahin bhi paste karo.",
        "copy_fail": "Is phone pe copy nahi hua.",
        "badges_word": "Badges",
        "earned_by": "KAISE MILA",
        "how": "KAISE MILEGA",
        "locked": "BAND",
        "empty_unlocked": "Abhi koi badge nahi. Ek match jeeto aur pehla badge lo!",
        "empty_locked": "Saare badge khul gaye. Legend ho tum!",
        "s_lang": "BHASHA",
        "s_pack": "LANGUAGE PACK",
        "s_style": "TEXT STYLE",
        "s_audio": "AAWAZ",
        "s_all": "SAARI AAWAZ",
        "s_muted": "Aawaz band hai - pehle SAARI AAWAZ on karo",
        "s_sfx": "FLICK & HIT SFX",
        "s_test": "TEST",
        "s_amb": "CROWD KA SHOR",
        "s_cam": "CAMERA & GRAPHICS",
        "s_cam_view": "MATCH KA VIEW",
        "cam_classic": "CLASSIC",
        "cam_real": "ASLI",
        "cam_top": "UPAR SE",
        "s_intro": "MATCH INTRO",
        "arena_loading": "ARENA TAIYAAR HO RAHA HAI…",
        "s_gfx": "GRAPHICS",
        "gfx_low": "LOW • SMOOTH",
        "gfx_high": "HIGH • ASLI JAISA",
        "s_gfx_note": "HIGH ke liye tagda phone chahiye. Game atke to LOW lo.",
        "intro_skip": "SKIP KARNE KE LIYE KAHIN BHI TAP KARO",
        "arena_A": "CLASS 7",
        "arena_B": "LUNCH BREAK",
        "arena_C": "CLASS 8",
        "arena_D": "STAFF ROOM KA CORRIDOR",
        "arena_E": "SCHOOL HALL FINAL",
        "s_rules": "LADAI KE NIYAM",
        "r1_t": "Desk se gira = round gaya",
        "r1_d": "Tumhara pen desk se gira toh round rival ka.",
        "r2_t": "Best of 5",
        "r2_d": "Jo pehle 3 round jeete, match uska.",
        "r3_t": "Dono gire = dobara flick",
        "r3_d": "Dono pen desk se gire toh round draw, phir se khelo.",
        "r4_t": "Har round baari badalti hai",
        "r4_d": "Har round ki pehli flick doosre khiladi ki hoti hai.",
        "s_danger": "DANGER ZONE",
        "s_danger_d": "Tumhara XP, badges, khule pens aur Story progress sab mit jayega. Wapas nahi aayega.",
        "s_reset": "SAARA PROGRESS RESET",
        "reset_confirm": "⚠️ SAARA PROGRESS RESET KARNA HAI?\n\nXP, badges, khule pens, Story progress, Arcade levels aur stars, Daily streak aur inaam sab delete ho jayega. Wapas nahi aayega.",
        "reset_done": "✅ Progress reset ho gaya. Game ab restart hoga.",
        "tiers": {
          "rookie": "ROOKIE",
          "contender": "CONTENDER",
          "gully_don": "GULLY DON",
          "desk_boss": "DESK BOSS",
          "legend": "LEGEND"
        },
        "rarity": {
          "common": "COMMON",
          "rare": "RARE",
          "epic": "EPIC",
          "legend": "LEGEND"
        }
      },
      twist: {
        boss: "👑 BOSS PEN!",
        boss_tip: "Bhaari aur tez hai. Seedha saamne se maaro.",
        final_boss: "👑 FINAL BOSS!",
        final_boss_tip: "Sabse bhaari pen, chhota desk, Hard AI. Kinaare se door raho.",
        slippery: "⚠ PHISALTA DESK!",
        slippery_tip: "Pen door tak phisalta hai. Power kam rakho.",
        sticky: "⚠ CHIPKA DESK!",
        sticky_tip: "Pen jaldi ruk jaata hai. Zor se flick karo.",
        obstacle: "🧽 DESK PAR RUBBER!",
        obstacle_tip: "Uske peeche chhupo ya bagal se nikal ke maaro.",
        obstacles2: "🧽 DO RUBBER!",
        obstacles2_tip: "Pehle khaali raasta dhoondo.",
        speed: "⏱ SPEED ROUND!",
        speed_tip: "Sirf 60 second. Sochne ka time nahi.",
        small: "📏 CHHOTA DESK!",
        small_tip: "Kinaare paas hain. Power sambhal ke.",
        double_flick: "⚡ DOUBLE FLICK BOSS!",
        double_flick_tip: "Har round mein rival ek baar do flick maarega. Beech mein raho.",
        double_banner_t: "DOUBLE FLICK! ⚡",
        double_banner: "Rival phir se flick karega!",
        double_banner_you: "Tum phir se flick karo!"
      },
      gt: {
        s2_chip: "• S2 JALD",
        home_soon_sub: "Naye rivals • naye arena • naye pen",
        soon_tag: "UPDATE",
        season_next: "SEASON 02",
        coming_soon: "JALD AA RAHA",
        soon_sub: "Naye rivals, naye desk, naye pen",
        star1: "JEETO",
        star2: "3-0 SE JEETO",
        star3: "HARD PAR 3-0 SE JEETO",
        header_sub: "STORY MODE",
        mode: "11 RIVAL • EK-EK KARKE",
        stage: "STAGE",
        title: "STORY",
        how: "Stage jeeto, agla rival khulega.",
        cleared: "JEETE",
        loadout: "LOADOUT:",
        loadout_sub: "Agli fight ke liye tumhara pen",
        swap: "BADLO",
        uncharted: "BAND",
        replay: "PHIR SE",
        active: "TUMHARI AGLI FIGHT",
        final_boss: "FINAL BOSS",
        rival: "DESK RIVAL",
        rival_stats: "RIVAL KI TAAKAT",
        diff: "DIFFICULTY",
        force: "FLICK TAAKAT",
        grip: "GRIP",
        rival_pen: "RIVAL PEN",
        fight: "LADO!",
        warmup: "WARMUP",
        warmup_label: "WARMUP • STAGE {n}",
        warmup_done: "WARMUP KHATAM! XP nahi, sirf practice.",
        up_next: "AGLA",
        beat_to_unlock: "Active stage jeeto tab khulega",
        final_stage: "FINAL STAGE",
        final_k: "AAKHRI JUNG"
      },
      pp: {
        more_soon: "AUR PEN",
        coming_soon: "JALD AA RAHE",
        win_stage: "STAGE {n} JEETO",
        header_sub: "PENS",
        slot: "SLOT",
        armory_ready: "HATHIYAR READY",
        title: "HATHIYAR LOCKER",
        subtitle: "6 pen ka arsenal // apna flick hathiyar chuno",
        f_all: "SAB",
        f_unlocked: "UNLOCKED",
        f_locked: "LOCKED",
        s_mass: "MASS (IMPACT)",
        s_agility: "AGILITY (SPIN)",
        s_friction: "FRICTION (GLIDE)",
        s_tip: "TIP PRECISION",
        arsenal: "POUCH KE PEN",
        showing: "DIKHA RAHE",
        equipped: "EQUIPPED",
        equip: "LAGAO",
        stage: "STAGE",
        ready: "LAGANE KO READY",
        unlock_at: "STAGE PAR UNLOCK",
        a_equipped: "LAGA HUA • HQ CHALO",
        a_equip: "LAGAO",
        a_locked: "LOCKED • STAGE JEETO",
        empty: "ABHI KUCH NAHI"
      },
      hq: {
        revenge: "BADLA LO! 🔥",
        next_reward: "AGLA INAAM",
        next_pen: "{pen}: {n} STAGE AUR!",
        next_pen_1: "{pen}: BAS 1 STAGE AUR!",
        header_sub: "HQ",
        ready_tag: "LADNE KO READY",
        equipped: "TUMHARA PEN",
        swap: "BADLO",
        pouch: "PEN POUCH",
        mission_tag: "AAJ KA MISSION",
        next_rival: "AGLA RIVAL",
        rival_pen: "RIVAL PEN",
        one_flick: "1 UNGLI FLICK",
        fight_now: "LADO ABHI! (FATAAK!)",
        arena_modes: "ARENA MODES",
        select_clash: "MODE CHUNO",
        friend_pill: "2 KHILADI",
        friend_title: "DOST SE DUEL",
        friend_sub: "Ek phone par baari-baari flick karo.",
        friend_foot: "EK HI SCREEN",
        tour_title: "STORY",
        tour_sub: "11 rivals ko ek-ek karke haraao, champion bano.",
        tour_foot: "STAGE DEKHO",
        honors_title: "HONORS",
        honors_sub: "Tumhare badges, trophies aur records.",
        honors_foot: "CABINET DEKHO",
        instant_pill: "VS BOT",
        instant_title: "TURANT BATTLE",
        instant_sub: "Bot se practice match. Easy, Normal ya Hard chuno. Sirf XP aur medal.",
        instant_foot: "RIVAL DHOONDHO",
        quests_title: "QUESTS",
        complete: "POORE",
        q_stage: "Tournament ke 3 stage jeeto",
        q_pens: "3 pen unlock karo",
        q_badges: "5 badge kamao",
        next_rank: "AGLA RANK:",
        done: "HO GAYA ✓",
        in_progress: "CHAL RAHA HAI",
        nav_hq: "HQ",
        nav_pens: "PENS",
        nav_gauntlet: "STORY",
        nav_honors: "HONORS",
        nav_arena: "ARENA"
      },
      menu: {
        period_badge: "RECESS BREAK • BENCH #4",
        medium_toggle: "💬 HINGLISH",
        index_header: "★ CLASSMATE NOTEBOOK INDEX ★",
        page_label: "PAGE NO:",
        date_label: "DATE:",
        title: "KHILADI PROFILE",
        roll_label: "ROLL NO:",
        class_label: "CLASS:",
        avatar_khiladi: "KHILADI",
        toss_play_title: "TURANT KHELEIN (VS CPU)",
        toss_play_sub: "1-Finger Flick • Recess Desk Duel",
        story_title: "Levels (1 - 11)",
        story_sub: "11 Khiladiyon ko Harayein!",
        story_btn: "KHELEIN ➔",
        pass_play_title: "2 Khiladi (1 Phone)",
        pass_play_sub: "1 Phone • Do Dost",
        pass_play_btn: "KHELEIN ⇄",
        compass_title: "Mere Pens",
        compass_sub: "6 Classic Ballpens",
        compass_btn: "KHOLEN 🧰",
        trophy_title: "Trophies & Inaam",
        trophy_sub: "Career Record & Stats",
        trophy_btn: "DEKHEIN 🎖️"
      },
      setup: {
        free_label: "FREE DUEL • PRACTICE",
        hub_btn: "HUB",
        tab_single: "CPU se Khelein",
        tab_pass: "2 Khiladi (Dost)",
        diff_title: "SELECT DIFFICULTY",
        diff_easy: "Easy (Aasan)",
        diff_normal: "Medium (Samanya)",
        diff_hard: "Hard (Kathin 🔥)",
        bench_rule: "Bench Rule: White chalk boundary • Teak bench se gira pen instant out!",
        start_duel_1p: "MATCH SHURU KAREIN ▶",
        start_duel_2p: "2-PLAYER MATCH SHURU KAREIN ▶"
      },
      share: {
        btn: "SHARE KARO",
        k_pen: "NAYA PEN MILA",
        k_medal: "NAYA MEDAL",
        sub_score: "{name} KO {a}-{b} SE HARAYA",
        footer: "Flick maaro. Desk jeeto!",
        text: "Pen Fight: Desk Wars mein aao, mujhe hara ke dikhao!",
      },
      gift: {
        kicker: "HAR 4TH JEET",
        title: "SURPRISE! 🎁",
        tiffin_kicker: "DAILY TIFFIN",
        tiffin_title: "TIFFIN KHULA! 🍱",
        skin: "PEN SKIN",
        frame: "AVATAR FRAME",
        sub: "Yeh hamesha tumhara. Arcade → Rewards mein kabhi bhi badlo.",
        use_skin: "ABHI LAGAO!",
        use_frame: "ABHI LAGAO!",
      },
      reveal: {
        new_pen: "NAYA PEN!",
        kicker: "STAGE {n} JEET LIYA",
        box: "PENCIL BOX",
        speed: "SPEED",
        weight: "WAZAN",
        grip: "GRIP",
        use_now: "ABHI USE KARO",
        later: "BAAD MEIN",
        tap_skip: "SKIP KE LIYE TAP KARO"
      },
      hud: {
        impact_ko: "DHADAAM!",
        impact_oneshot: "EK HI VAAR!",
        impact_fall: "ARRE NAHI!",
        impact_hit: "THAK!",
        ko_you: "Tumhe point mila!",
        ko_rival: "Rival ko point mila!",
        ko_p1: "Khiladi 1 ko point mila!",
        ko_p2: "Khiladi 2 ko point mila!",
        pp_win_title: "{p} JEETA!",
        pp_win_sub: "Phone pakdao aur rematch khelo!",
        mode_bot: "VS BOT",
        mode_pass: "PASS & PLAY",
        power_label: "POWER",
        victory_title: "JEET GAYE!",
        victory_sub: "Zabardast match! Desk tumhara hai!",
        defeat_title: "HAAR GAYE!",
        defeat_sub: "Rival ne ye wala le liya. Phir se lado!",
        timeup_title: "TIME KHATAM!",
        timeup_p1: "Tumhara time khatam. Point rival ko!",
        timeup_p2: "Rival ka time khatam. Point tumhe!",
        stamp_point: "POINT!",
        stamp_tie: "TIE",
        stamp_win: "WINNER",
        stamp_lose: "K.O.",
        you_tag: "YOU",
        bot_tag: "BOT",
        p2_tag: "P2",
        your_turn: "AAPKI BAARI",
        rival_turn: "RIVAL KI BAARI",
        p2_turn: "PLAYER 2 KI BAARI",
        round_label: "ROUND {cur} / {max}",
        first_shot_hint: "Pen ko peeche kheencho aur chhod do!",
        knockout_title: "KNOCKOUT! 💥",
        knockout_sub: "Khiladi ko point mila!",
        table_fall_title: "TABLE SE NEECHE! 💨",
        table_fall_sub: "Pen desk boundary se neeche gir gaya!",
        double_fall_title: "DONO PEN GIRE! TIE! 💥",
        double_fall_sub: "Dono pen gir gaye! Round tie!",
        timeout_title: "TIME OUT!",
        timeout_sub: "Time khatam ho gaya!",
        pause_round_summary: "ROUND {cur}/{max}"
      },
      pause: {
        whistle_frozen: "MATCH RUKA HUA",
        title: "PAUSE",
        medium_label: "BHAASHA",
        sfx_label: "AAWAAZ",
        diff_label: "BOT KI MUSHKIL",
        resume_btn: "KHEL JAARI",
        restart_btn: "MATCH DOBARA",
        quit_btn: "HQ PAR WAPAS"
      },
      ht: {
        title: "KAISE KHELEIN",
        go: "SAMAJH GAYA, CHALO LADEIN!",
        flick_t: "KHINCHO AUR FLICK",
        flick: "Apne pen ko cap ya nib ke paas chhuo, peeche khincho aur chhod do. Pen ulti disha mein udega.",
        power_t: "TAAKAT",
        power: "Jitna zyada khinchoge, utna tez shot. Full power se apna hi pen desk se gir sakta hai!",
        spin_t: "SPIN",
        spin: "Pen hamesha sire se flick hota hai, isliye ghoomta hai. Spin se rival ke aas-paas ghuma kar maaro.",
        ko_t: "KNOCKOUT",
        ko: "Rival ka pen desk se giraao, 1 point tumhara. Tumhara pen gira to point rival ka. Dono gire? Round dobara.",
        win_t: "MATCH JEETO",
        win: "Jo pehle 3 point banaye, woh jeeta.",
        clock_t: "GHADI DEKHO",
        clock: "Tumhari baari mein ghadi 00:00 ho gayi to point rival ko milega.",
        pp_t: "PASS & PLAY",
        pp: "Do khiladi, ek phone. Har shot ke baad phone aage do."
      },
      ds: {
        fighter_card: "FIGHTER CARD",
        duels: "JEET / MUKAABLE",
        win_rate: "JEET %",
        best_streak: "SABSE LAMBI LADI",
        gauntlet: "STORY STAGE JEETE",
        badges: "BADGES",
        pp_duels: "PASS & PLAY",
        equipped: "LAGA HUA PEN",
        avatar: "AVATAR",
        edit: "PROFILE BADLO",
        resume: "MATCH JAARI",
        close: "BAND KARO",
        rival_intel: "RIVAL KI KHABAR",
        rival_pen: "RIVAL KA PEN",
        scout_tip: "SCOUT TIP",
        role_bot: "STORY RIVAL",
        role_boss: "FINAL BOSS",
        role_p2: "TUMHARA DOST • SAME PHONE",
        tip_mass: "Bhaari pen. Seedha dhakelna mushkil: side se maaro, edge ke paas.",
        tip_speed: "Tez flicker. Har shot ke baad apna pen edge se door rakho.",
        tip_grip: "Desk se chipakta hai. Sirf full power shot hi isse hilayega."
      },
      ld: {
        title: "RANK LADDER",
        sub: "Mukaable jeeto, XP kamao aur 11 rank chadho.",
        current: "TUMHARA RANK",
        total: "KUL XP",
        to_next: "{lvl} {n} TAK {xp} XP",
        here: "TUM YAHAN HO",
        done: "PAAR KIYA",
        tag: { 1: "Desk par naya. Flick seekho.", 2: "Corner tumhara, nishana edge par.", 3: "Tez, jhagdaalu, hilana mushkil.", 4: "Ab gully tumhara naam jaanti hai.", 5: "Har desk ek akhaada hai.", 6: "Sateek shot, saaf knockout.", 7: "Aakhri inch par bhi tika rehta hai.", 8: "Bade pen, badi takkar.", 9: "Desk ki har chaal dekh chuka.", 10: "Shehar ke har arena ka raja.", 11: "Desk Wars ka aakhri boss." }
      },
      rs: {
        streak_line: "LAGAATAR {n} JEET 🔥",
        so_close: "BAS 1 ROUND SE REH GAYE! PHIR TRY KARO",
        next_time: "AGLI BAAR PAKKA!",
        revenge_done: "BADLA POORA!",
        revenge_sub: "Jisne haraya tha, use hara diya!",
        xp_to_rank: "AGLE RANK TAK SIRF {n} XP!",
        final: "FINAL",
        rounds: "ROUND DAR ROUND",
        loot_stamp: "★ MATCH KA MAAL ★",
        loot_title: "INAAM",
        level_up: "LEVEL UP!",
        promoted: "PROMOTED!",
        streak: "JEET KI LADI",
        record: "JEET / MUKAABLE",
        new_badges: "NAYE BADGE MILE",
        honors: "HONORS",
        hub: "HQ PAR WAPAS",
        rival: "RIVAL",
        p1_wins: "P1 JEETA!",
        p2_wins: "P2 JEETA!",
        win_title: "FATAAK! JEET GAYE!",
        win_sweep: "FATAAK! SAAF SAFAAYA!",
        lose_title: "HAAR GAYE!",
        sub_off: "{name} desk se gir gaya!",
        sub_lost: "{name} ne tumhe desk se gira diya!",
        sub_time: "{name} ka time khatam!",
        r_ko: "{winner} ne {loser} ko giraya",
        r_time: "{name} ka time khatam",
        won: "JEETE",
        lost: "HAARE",
        no_rounds: "Koi round record nahi hua.",
        lvl: "LVL",
        max: "MAX RANK",
        next: "AGLA RIVAL",
        next_named: "AGLA: {name}",
        to_gauntlet: "STORY",
        rematch: "DOBARA LADO",
        rematch_lost: "PHIR SE!",
        rank: { 1: "ROOKIE", 2: "CORNER FLICKER", 3: "STREET SCRAPPER", 4: "GULLY CONTENDER", 5: "DESK BRAWLER", 6: "INK SLINGER", 7: "EDGE SPECIALIST", 8: "HEAVY CHALLENGER", 9: "TRIMAX VETERAN", 10: "ARENA MASTER", 11: "DESK WARS LEGEND" }
      },
      result: {
        victory_title: "★ SHAANDAR JEET (A+) ★",
        defeat_title: "HAAR GAYE! PEN TABLE SE GIRA! 💔",
        next_classmate: "AGLA KHILADI ➔",
        rematch_1p: "DOBARA KHELEIN 🔄",
        rematch_2p: "DOBARA DUEL (P1 vs P2) ⚔️",
        rematch_defeat: "DOBARA KHELEIN! BENCH WAPAS PAAYEIN ⚔️",
        return_hub: "HUB PAR WAPAS JAYEIN 🚪"
      },
      settings: {
        medium_title: "School Medium & Language",
        audio_title: "Audio & Recess SFX",
        audio_badge: "1998 SOUND"
      }
    },

    hindi: {
      avatar: {
        title: "अपना फ़ाइटर चुनें",
        fighters: "कॉमिक फ़ाइटर",
        sketches: "स्केच तस्वीरें",
        sketch_1: "स्केच ♂",
        sketch_2: "स्केच ♀",
        upload: "अपनी फ़ोटो लगाएँ",
        upload_sub: "सिर्फ़ इसी फ़ोन में रहेगी"
      },
      arcade: {
        pro_title: "प्रो डेस्क",
        pro_sub: "लेवल 21-40 • हर डेस्क पर रुकावट",
        coming_soon: "जल्द आ रहा",
        soon_toast: "और लेवल जल्द आ रहे हैं!",
        pro_open: "प्रो डेस्क खुल गया!",
        choose_mode: "मोड चुनें",
        story: "स्टोरी",
        story_sub: "टूर्नामेंट • पेन • रैंक",
        arcade: "आर्केड",
        arcade_sub: "लेवल • बस खेलें",
        title: "आर्केड",
        sub: "हर लेवल थोड़ा कठिन है। जीतें, अगला लेवल खुलेगा।",
        cleared: "{n}/{max} पूरे",
        level: "लेवल",
        play_level: "लेवल {n} खेलें",
        locked: "पहले लेवल {n} जीतें!",
        easy: "आसान",
        normal: "सामान्य",
        hard: "कठिन",
        win_title: "लेवल {n} पूरा!",
        lose_title: "लेवल {n} हार गए",
        champ_title: "आर्केड चैंपियन!",
        next: "अगला लेवल",
        best: "नया रिकॉर्ड!",
        quit_levels: "लेवल पर वापस",
        exit_hint: "बाहर जाने के लिए फिर से बैक दबाएँ",
        star_hint: "3-0 से जीतें, ★★★ पाएँ",
        retry: "फिर से",
        levels: "लेवल",
        mode_btn: "मोड बदलें",
        story_mode: "स्टोरी मोड",
        change: "बदलें",
        sign_up: "साइन अप",
        home_story_sub: "टूर्नामेंट • 11 विरोधी • पेन और रैंक",
        home_arcade_sub: "40 लेवल • आसान / सामान्य / कठिन",
        save_profile: "प्रोफ़ाइल सेव करें",
        tagline: "फ़्लिक मारो, डेस्क जीतो!",
        hud_label: "लेवल {n} • आर्केड",
        hud_boss: "बॉस • लेवल {n}",
        boss_win: "बॉस को हरा दिया!",
      },
      daily: {
        title: "डेली चैलेंज",
        done: "आज का पूरा! कल फिर आएँ।",
        hud: "डेली • {d}",
        win: "डेली चैलेंज जीता!",
        win_streak: "स्ट्रीक 🔥{n}",
        lose: "आज फिर कोशिश करें!",
        home: "होम"
      },
      extras: {
        more_soon: "और जल्द आ रहे",
        title: "इनाम और उपलब्धियाँ",
        titles: "टाइटल",
        frames: "अवतार फ़्रेम",
        skins: "पेन स्किन",
        skin_none: "असली",
        skin_fire: "आग",
        skin_ocean: "समंदर",
        skin_gold: "सोना",
        skin_neon: "नियॉन",
        achievements: "उपलब्धियाँ",
        total_stars: "कुल स्टार (आर्केड + डेली)",
        none: "कोई नहीं",
        ach_unlocked: "उपलब्धि!",
        reward_unlocked: "नया इनाम!",
        reward_sub: "आर्केड → इनाम में जाकर लगाएँ",
        gameplay: "गेमप्ले",
        vibe: "वाइब्रेशन",
        slowmo: "KO स्लो-मो",
        lowfx: "कम इफ़ेक्ट",
        lowfx_note: "कम चिंगारी, स्क्रीन नहीं हिलेगी",
        team: "तुम्हारी टीम",
        team_note: "सिर्फ़ रंग बदलेगा। खेल वैसा ही रहेगा।",
        aim: "निशाना लाइन",
        aim_auto: "ऑटो",
        on: "चालू",
        off: "बंद",
        aim_note: "ऑटो: आर्केड आसान, आर्केड लेवल 1-3 और टूर्नामेंट स्टेज 1 में दिखेगी।"
      },
      attendance: {
        tape_discipline: "फ़ाइटर आईडी",
        tape_year: "सीज़न 01",
        bell: "राउंड 1 // लड़ाई की पुकार",
        slot: "स्लॉट: #01",
        muster_roll: "फ़ाइटर रजिस्टर",
        title_a: "साइन अप:",
        title_b: "लड़ाई में आओ",
        subtitle: "अपना फ़ाइटर नाम लिखें ताकि आपके पेन, रैंक और XP सुरक्षित रहें।",
        name_label: "फ़ाइटर का नाम:",
        max_chars: "अधिकतम 16",
        ready: "तैयार",
        house_label: "टीम चुनें:",
        team_word: "टीम",
        team_blaze: "ब्लेज़",
        team_venom: "वेनम",
        team_storm: "स्टॉर्म",
        team_thunder: "थंडर",
        house_red: "लाल",
        house_green: "हरा",
        house_blue: "नीला",
        house_yellow: "पीला",
        medium_label: "भाषा:",
        rank_label: "रैंक:",
        verified: "सत्यापित",
        cta_enter: "लड़ाई शुरू करें",
        cta_save: "सेव करें और HQ पर लौटें",
        offline_ready: "ऑफ़लाइन तैयार",
        zero_data: "इंटरनेट नहीं चाहिए",
        rule: "ईमानदारी से फ़्लिक, जम कर लड़ो!"
      },
      admission: {
        period_pill: "पीरियड: लंच ब्रेक • बेंच #4",
        subheading_championship: "क्लासरूम प्रतियोगिता",
        subheading_edition: "1998 संस्करण",
        index_header: "★ क्लासमेट नोटबुक इंडेक्स ★",
        page_label: "पेज:",
        date_label: "तारीख:",
        title: "खिलाड़ी पहचान पत्र",
        roll_label: "रोल:",
        class_label: "कक्षा:",
        medium_label: "🏫 स्कूल माध्यम:",
        medium_english: "🏫 English Medium School",
        medium_hindi: "🏫 Hindi Medium School",
        name_label: "✎ अपना नाम लिखें:",
        name_placeholder: "अपना नाम दर्ज करें",
        name_tap_hint: "अपना नाम बदलने के लिए टैप करें",
        house_label: "सदन (हाउस):",
        rank_label: "रैंक:",
        weapon_label: "मुख्य पेन:",
        speed_label: "रफ़्तार / गति",
        grip_label: "टेबल पर पकड़",
        locked_label: "बंद पेन:",
        school_footer_suffix: "बेंच #4 आधिकारिक",
        teacher_sign_label: "टीचर के हस्ताक्षर:",
        enter_classroom: "खेल शुरू करें ▶",
        rule_footer: "नियम #1: डेस्क से नीचे गिरा पेन आउट माना जाएगा!",
        avatar_khiladi: "खिलाड़ी",
        avatar_attested: "● प्रमाणित"
      },
      tables: {
        title: "अपनी टेबल चुनो",
        random: "कोई भी",
        random_sub: "कोई भी खुली टेबल",
        a: "कक्षा 7",
        b: "लंच ब्रेक",
        c: "कक्षा 8",
        d: "स्टाफ़ रूम",
        e: "स्कूल हॉल",
        lock: "स्टेज {n} जीतो",
        locked_toast: "यह टेबल खोलने के लिए स्टोरी का स्टेज {n} जीतो!",
        more: "और टेबलें",
        new_tag: "नई टेबल खुली!",
        new_sub: "फ़्री ड्यूल और पास एंड प्ले में चुनो।",
      },
      vs: {
        "header_sub": "अखाड़ा",
        "chip": "डेस्क की लड़ाई",
        "title_a": "डेस्क",
        "title_b": "मुकाबला",
        "tab_bot": "बॉट से",
        "tab_pass": "पास और खेलो",
        "sub_bot": "तुम बनाम बॉट। उसका पेन डेस्क से गिरा दो।",
        "sub_pass": "एक फ़ोन। दो खिलाड़ी। बारी-बारी फ्लिक करो।",
        "ready": "तैयार",
        "armed": "लैस",
        "p1": "खिलाड़ी 1",
        "p2": "खिलाड़ी 2",
        "p1_side": "P1 • तुम",
        "p1_side_pp": "P1 • पहली फ्लिक",
        "p2_side": "बॉट • स्टोरी प्रतिद्वंद्वी",
        "p2_side_pp": "P2 • वही फ़ोन",
        "m_mass": "वज़न",
        "m_agility": "फ्लिक स्पीड",
        "m_grip": "डेस्क पकड़",
        "change_pen": "पेन बदलो",
        "next_pen": "अगला पेन",
        "diff_title": "बॉट की कठिनाई",
        "easy": "आसान",
        "easy_d": "अभ्यास",
        "normal": "सामान्य",
        "normal_d": "बराबर की टक्कर",
        "hard": "कठिन",
        "hard_d": "कोई रहम नहीं",
        "xp_easy": "बेस XP",
        "pp_title": "एक फ़ोन, दो खिलाड़ी",
        "pp_text": "हर फ्लिक के बाद फ़ोन आगे दो। पहली फ्लिक P1 की; हर राउंड में पहली बारी बदलती है।",
        "rules": "डेस्क के नियम",
        "rule1": "पहले 3 जीतो",
        "rule2": "डेस्क से गिरा = राउंड गया",
        "rule3": "दोनों गिरे = दोबारा फ्लिक",
        "cta": "डेस्क पर टक्कर!",
        "back": "मुख्यालय पर वापस"
      },
      hb: {
        "header_sub": "सम्मान",
        "tab_badges": "बैज",
        "tab_settings": "सेटिंग्स",
        "hall": "गौरव हॉल",
        "mastery": "महारत",
        "title": "सम्मान बैज",
        "title_sub": "डेस्क पर किए बड़े कारनामे। हर बैज असली मैच जीतकर मिलता है।",
        "progress": "महारत प्रगति",
        "unlocked_caps": "खुले",
        "tier": "स्तर",
        "next_tier": "{n} और → {tier}",
        "maxed": "सारे बैज मिल गए",
        "f_all": "सभी",
        "f_unlocked": "खुले",
        "f_locked": "बंद",
        "card_title": "खिलाड़ी कार्ड",
        "player": "खिलाड़ी",
        "duels": "मुकाबले",
        "wins": "जीत",
        "streak": "लगातार जीत",
        "copy": "आँकड़े कॉपी करें",
        "copied": "आँकड़े कॉपी हो गए! कहीं भी पेस्ट करें।",
        "copy_fail": "इस फ़ोन पर कॉपी नहीं हुआ।",
        "badges_word": "बैज",
        "earned_by": "कैसे मिला",
        "how": "कैसे मिलेगा",
        "locked": "बंद",
        "empty_unlocked": "अभी कोई बैज नहीं। एक मैच जीतो और पहला बैज लो!",
        "empty_locked": "सारे बैज खुल गए। तुम लेजेंड हो!",
        "s_lang": "भाषा",
        "s_pack": "भाषा पैक",
        "s_style": "लिखने का तरीका",
        "s_audio": "आवाज़",
        "s_all": "सारी आवाज़",
        "s_muted": "आवाज़ बंद है - पहले सारी आवाज़ चालू करें",
        "s_sfx": "फ्लिक और टक्कर की आवाज़",
        "s_test": "टेस्ट",
        "s_amb": "भीड़ का शोर",
        "s_cam": "कैमरा और ग्राफ़िक्स",
        "s_cam_view": "मैच का व्यू",
        "cam_classic": "क्लासिक",
        "cam_real": "असली",
        "cam_top": "ऊपर से",
        "s_intro": "मैच इंट्रो",
        "arena_loading": "मैदान तैयार हो रहा है…",
        "s_gfx": "ग्राफ़िक्स",
        "gfx_low": "LOW • स्मूद",
        "gfx_high": "HIGH • असली जैसा",
        "s_gfx_note": "HIGH के लिए दमदार फ़ोन चाहिए। गेम अटके तो LOW चुनें।",
        "intro_skip": "छोड़ने के लिए कहीं भी टैप करें",
        "arena_A": "कक्षा 7",
        "arena_B": "लंच ब्रेक",
        "arena_C": "कक्षा 8",
        "arena_D": "स्टाफ़ रूम का गलियारा",
        "arena_E": "स्कूल हॉल फ़ाइनल",
        "s_rules": "लड़ाई के नियम",
        "r1_t": "डेस्क से गिरा = राउंड गया",
        "r1_d": "तुम्हारा पेन डेस्क से गिरा तो राउंड प्रतिद्वंद्वी का।",
        "r2_t": "5 में से बेस्ट",
        "r2_d": "जो पहले 3 राउंड जीते, मैच उसका।",
        "r3_t": "दोनों गिरे = दोबारा फ्लिक",
        "r3_d": "दोनों पेन डेस्क से गिरे तो राउंड ड्रॉ, फिर से खेलो।",
        "r4_t": "हर राउंड बारी बदलती है",
        "r4_d": "हर राउंड की पहली फ्लिक दूसरे खिलाड़ी की होती है।",
        "s_danger": "खतरा क्षेत्र",
        "s_danger_d": "तुम्हारा XP, बैज, खुले पेन और स्टोरी प्रगति सब मिट जाएगी। यह वापस नहीं आएगा।",
        "s_reset": "सारी प्रगति रीसेट करें",
        "reset_confirm": "⚠️ सारी प्रगति रीसेट करनी है?\n\nXP, बैज, खुले पेन, स्टोरी प्रगति, आर्केड लेवल और स्टार, डेली स्ट्रीक और इनाम सब मिट जाएगा। यह वापस नहीं आएगा।",
        "reset_done": "✅ प्रगति रीसेट हो गई। गेम अब फिर से शुरू होगा।",
        "tiers": {
          "rookie": "नौसिखिया",
          "contender": "दावेदार",
          "gully_don": "गली डॉन",
          "desk_boss": "डेस्क बॉस",
          "legend": "लेजेंड"
        },
        "rarity": {
          "common": "आम",
          "rare": "दुर्लभ",
          "epic": "महान",
          "legend": "लेजेंड"
        },
        "b": {
          "FIRST_BLOOD": {
            "t": "पहली जीत",
            "s": "शुरुआती जीत",
            "d": "पहली बार प्रतिद्वंद्वी का पेन डेस्क से गिराया और मैच जीता।",
            "h": "कोई भी मैच जीतो"
          },
          "CLEAN_SWEEP": {
            "t": "व्हाइटवॉश",
            "s": "3–0, कोई रहम नहीं",
            "d": "हर राउंड जीता। प्रतिद्वंद्वी का खाता भी नहीं खुला।",
            "h": "मैच 3–0 से जीतो"
          },
          "COMEBACK_HERO": {
            "t": "पलटवार",
            "s": "0–2 से 3–2",
            "d": "पहले दो राउंड हारे, फिर लगातार तीन जीते।",
            "h": "पहले 2 राउंड हारकर 3–2 से जीतो"
          },
          "EDGE_SURVIVOR": {
            "t": "किनारे का खिलाड़ी",
            "s": "किनारे पर बचा",
            "d": "पेन डेस्क के बिल्कुल किनारे पर टिका रहा और फिर भी राउंड जीता।",
            "h": "डेस्क के किनारे बचकर जीतो"
          },
          "HARD_CHAMPION": {
            "t": "बॉट तोड़",
            "s": "हार्ड बॉट को हराया",
            "d": "गेम के सबसे कठिन बॉट को फ्लिक में मात दी।",
            "h": "हार्ड पर एक मैच जीतो"
          },
          "HEAVY_KNOCKOUT": {
            "t": "भारी वार",
            "s": "बड़ा पेन, बड़ा धमाका",
            "d": "भारी पेन से प्रतिद्वंद्वी को डेस्क से उड़ा दिया।",
            "h": "ट्राइमैक्स या नटराज 621 से जीतो"
          },
          "IRON_DEFENSE": {
            "t": "लोहे की दीवार",
            "s": "एक बार भी नहीं गिरा",
            "d": "पूरे मैच में तुम्हारा पेन एक बार भी डेस्क से नहीं गिरा।",
            "h": "बिना पेन गिरे मैच जीतो"
          },
          "MONITOR_DETHRONED": {
            "t": "उभरता खिलाड़ी",
            "s": "स्टोरी स्टेज 3 पार",
            "d": "आदित्य को हराकर स्टोरी में असली एंट्री ली।",
            "h": "स्टोरी स्टेज 3 जीतो"
          },
          "INTERSECTION_HERO": {
            "t": "आधे रास्ते का हीरो",
            "s": "स्टोरी स्टेज 6 पार",
            "d": "छह प्रतिद्वंद्वी हार चुके। पूरी क्लास अब तुमसे डरने लगी है।",
            "h": "स्टोरी स्टेज 6 जीतो"
          },
          "SENIOR_SLAYER": {
            "t": "दिग्गज शिकारी",
            "s": "स्टोरी स्टेज 9 पार",
            "d": "रास्ते के सबसे भारी खिलाड़ियों में से एक को गिराया।",
            "h": "स्टोरी स्टेज 9 जीतो"
          },
          "SCHOOL_LEGEND": {
            "t": "डेस्क लेजेंड",
            "s": "फाइनल बॉस हराया",
            "d": "स्टोरी के सारे 11 स्टेज जीते और फाइनल में देव को हराया।",
            "h": "स्टोरी स्टेज 11 जीतो"
          },
          "SPIN_MASTER": {
            "t": "कट-शॉट मास्टर",
            "s": "घुमावदार फ्लिक",
            "d": "घूमती हुई फ्लिक से मैच जीता जो डेस्क पर मुड़ गई।",
            "h": "स्पिन फ्लिक से जीतो"
          },
          "SWIFT_FINISH": {
            "t": "तेज़ मुकाबला",
            "s": "6 फ्लिक में खत्म",
            "d": "प्रतिद्वंद्वी के संभलने से पहले ही मैच खत्म कर दिया।",
            "h": "6 या कम फ्लिक में मैच जीतो"
          },
          "PERFECT_STREAK": {
            "t": "आग पर",
            "s": "लगातार 5 जीत",
            "d": "बिना एक भी हार के लगातार पाँच जीत।",
            "h": "लगातार 5 मैच जीतो"
          },
          "DUAL_WARRIOR": {
            "t": "दोस्त मुकाबला",
            "s": "एक फ़ोन पर दोस्त",
            "d": "फ़ोन घुमाकर दोस्तों से आमने-सामने लड़े।",
            "h": "3 फ्रेंड ड्यूल मैच खेलो"
          },
          "COLLECTOR": {
            "t": "पूरा पाउच",
            "s": "सभी 6 पेन से लड़े",
            "d": "पाउच के हर पेन को असली लड़ाई में उतारा।",
            "h": "सभी 6 पेन से एक-एक मैच खेलो"
          }
        }
      },
      twist: {
        boss: "👑 बॉस पेन!",
        boss_tip: "भारी और तेज़। सीधा सामने से मारो।",
        final_boss: "👑 आख़िरी बॉस!",
        final_boss_tip: "सबसे भारी पेन, छोटी डेस्क, हार्ड AI। किनारे से दूर रहो।",
        slippery: "⚠ फिसलती डेस्क!",
        slippery_tip: "पेन दूर तक फिसलता है। ताक़त कम रखो।",
        sticky: "⚠ चिपचिपी डेस्क!",
        sticky_tip: "पेन जल्दी रुक जाता है। ज़ोर से फ़्लिक करो।",
        obstacle: "🧽 डेस्क पर रबर!",
        obstacle_tip: "उसके पीछे छिपो या बगल से निकलकर मारो।",
        obstacles2: "🧽 दो रबर!",
        obstacles2_tip: "पहले खुला रास्ता ढूँढो।",
        speed: "⏱ स्पीड राउंड!",
        speed_tip: "सिर्फ़ 60 सेकंड। सोचने का समय नहीं।",
        small: "📏 छोटी डेस्क!",
        small_tip: "किनारे पास हैं। ताक़त सँभालकर।",
        double_flick: "⚡ डबल फ़्लिक बॉस!",
        double_flick_tip: "हर राउंड में विरोधी एक बार लगातार दो फ़्लिक करेगा। बीच में रहो।",
        double_banner_t: "डबल फ़्लिक! ⚡",
        double_banner: "विरोधी फिर से फ़्लिक करेगा!",
        double_banner_you: "तुम फिर से फ़्लिक करो!"
      },
      gt: {
        s2_chip: "• S2 जल्द",
        home_soon_sub: "नए राइवल • नए अखाड़े • नए पेन",
        soon_tag: "अपडेट",
        season_next: "सीज़न 02",
        coming_soon: "जल्द आ रहा",
        soon_sub: "नए राइवल, नए डेस्क, नए पेन",
        star1: "जीतो",
        star2: "3-0 से जीतो",
        star3: "HARD पर 3-0 से जीतो",
        header_sub: "स्टोरी मोड",
        mode: "11 प्रतिद्वंदी • एक-एक करके",
        stage: "स्टेज",
        title: "स्टोरी",
        how: "स्टेज जीतो, अगला प्रतिद्वंदी खुलेगा।",
        cleared: "जीते",
        loadout: "लोडआउट:",
        loadout_sub: "अगली लड़ाई के लिए तुम्हारा पेन",
        swap: "बदलो",
        uncharted: "बंद",
        replay: "फिर से",
        active: "तुम्हारी अगली लड़ाई",
        final_boss: "आख़िरी बॉस",
        rival: "डेस्क प्रतिद्वंदी",
        rival_stats: "प्रतिद्वंदी की ताक़त",
        diff: "कठिनाई",
        force: "फ़्लिक ताक़त",
        grip: "पकड़",
        rival_pen: "प्रतिद्वंदी का पेन",
        fight: "लड़ो!",
        warmup: "अभ्यास",
        warmup_label: "अभ्यास • स्टेज {n}",
        warmup_done: "अभ्यास पूरा! XP नहीं, सिर्फ़ प्रैक्टिस।",
        up_next: "अगला",
        beat_to_unlock: "सक्रिय स्टेज जीतो, तब खुलेगा",
        final_stage: "आख़िरी स्टेज",
        final_k: "आख़िरी जंग"
      },
      pp: {
        more_soon: "और पेन",
        coming_soon: "जल्द आ रहे",
        win_stage: "स्टेज {n} जीतो",
        header_sub: "पेन",
        slot: "स्लॉट",
        armory_ready: "हथियार तैयार",
        title: "हथियार लॉकर",
        subtitle: "6 पेन का ज़खीरा // अपना फ़्लिक हथियार चुनो",
        f_all: "सभी",
        f_unlocked: "खुले",
        f_locked: "बंद",
        s_mass: "वज़न (टक्कर)",
        s_agility: "फुर्ती (स्पिन)",
        s_friction: "घर्षण (फिसलन)",
        s_tip: "नोक की सटीकता",
        arsenal: "पाउच के पेन",
        showing: "दिख रहे",
        equipped: "लगा हुआ",
        equip: "लगाओ",
        stage: "स्टेज",
        ready: "लगाने को तैयार",
        unlock_at: "इस स्टेज पर खुलेगा:",
        a_equipped: "लगा हुआ • मुख्यालय चलो",
        a_equip: "लगाओ",
        a_locked: "बंद • यह स्टेज जीतो:",
        empty: "अभी कुछ नहीं"
      },
      hq: {
        revenge: "बदला लो! 🔥",
        next_reward: "अगला इनाम",
        next_pen: "{pen}: {n} स्टेज और!",
        next_pen_1: "{pen}: बस 1 स्टेज और!",
        header_sub: "मुख्यालय",
        ready_tag: "लड़ने को तैयार",
        equipped: "तुम्हारा पेन",
        swap: "बदलो",
        pouch: "पेन पाउच",
        mission_tag: "आज का मिशन",
        next_rival: "अगला प्रतिद्वंदी",
        rival_pen: "प्रतिद्वंदी का पेन",
        one_flick: "1 उंगली फ़्लिक",
        fight_now: "लड़ो अभी! (फटाक!)",
        arena_modes: "अखाड़ा मोड",
        select_clash: "मोड चुनो",
        friend_pill: "2 खिलाड़ी",
        friend_title: "दोस्त से मुक़ाबला",
        friend_sub: "एक फ़ोन पर बारी-बारी फ़्लिक करो।",
        friend_foot: "एक ही स्क्रीन",
        tour_title: "स्टोरी",
        tour_sub: "11 प्रतिद्वंदियों को एक-एक कर हराओ, चैंपियन बनो।",
        tour_foot: "स्टेज देखो",
        honors_title: "सम्मान",
        honors_sub: "तुम्हारे बैज, ट्रॉफ़ी और रिकॉर्ड।",
        honors_foot: "कैबिनेट देखो",
        instant_pill: "बॉट से",
        instant_title: "तुरंत बैटल",
        instant_sub: "बॉट से अभ्यास मैच। आसान, सामान्य या कठिन चुनो। सिर्फ़ XP और मेडल।",
        instant_foot: "प्रतिद्वंदी खोजो",
        quests_title: "क्वेस्ट",
        complete: "पूरे",
        q_stage: "टूर्नामेंट के 3 स्टेज जीतो",
        q_pens: "3 पेन अनलॉक करो",
        q_badges: "5 बैज कमाओ",
        next_rank: "अगला रैंक:",
        done: "हो गया ✓",
        in_progress: "जारी है",
        nav_hq: "मुख्यालय",
        nav_pens: "पेन",
        nav_gauntlet: "स्टोरी",
        nav_honors: "सम्मान",
        nav_arena: "अखाड़ा"
      },
      menu: {
        period_badge: "लंच ब्रेक • बेंच #4",
        medium_toggle: "🇮🇳 हिंदी",
        index_header: "★ क्लासमेट नोटबुक इंडेक्स ★",
        page_label: "पेज नं:",
        date_label: "तारीख:",
        title: "खिलाड़ी प्रोफ़ाइल",
        roll_label: "रोल नं:",
        class_label: "कक्षा:",
        avatar_khiladi: "खिलाड़ी",
        toss_play_title: "⚡ तुरंत खेलें (VS CPU)",
        toss_play_sub: "1-उंगली से फ्लिक करें • डेस्क मुकाबला",
        story_title: "लेवल मैच (1 - 11)",
        story_sub: "11 विरोधियों को हराएं!",
        story_btn: "खेलें ➔",
        pass_play_title: "2 खिलाड़ी (1 फ़ोन)",
        pass_play_sub: "1 फ़ोन • दो दोस्त",
        pass_play_btn: "खेलें ⇄",
        compass_title: "मेरे पेन",
        compass_sub: "पेन बॉक्स व हथियार",
        compass_btn: "खोलें 🖊️",
        trophy_title: "ट्रॉफी व इनाम",
        trophy_sub: "उपलब्धियां व रिकॉर्ड",
        trophy_btn: "देखें 🏆"
      },
      setup: {
        free_label: "फ्री ड्यूल • अभ्यास",
        hub_btn: "होम",
        tab_single: "कंप्यूटर से खेलें",
        tab_pass: "2 खिलाड़ी (दोस्त)",
        diff_title: "कठिनाई चुनें",
        diff_easy: "आसान (Easy)",
        diff_normal: "सामान्य (Medium)",
        diff_hard: "कठिन (Hard 🔥)",
        bench_rule: "डेस्क नियम: टेबल से नीचे गिरते ही खिलाड़ी आउट!",
        start_duel_1p: "मैच शुरू करें ▶",
        start_duel_2p: "2-खिलाड़ी मैच शुरू करें ▶"
      },
      share: {
        btn: "शेयर करो",
        k_pen: "नया पेन मिला",
        k_medal: "नया मेडल",
        sub_score: "{name} को {a}-{b} से हराया",
        footer: "फ्लिक मारो। डेस्क जीतो!",
        text: "पेन फाइट: डेस्क वॉर्स में आओ, मुझे हराकर दिखाओ!",
      },
      gift: {
        kicker: "हर चौथी जीत",
        title: "सरप्राइज़! 🎁",
        tiffin_kicker: "रोज़ का टिफ़िन",
        tiffin_title: "टिफ़िन खुला! 🍱",
        skin: "पेन स्किन",
        frame: "अवतार फ्रेम",
        sub: "यह हमेशा तुम्हारा। आर्केड → इनाम में कभी भी बदलो।",
        use_skin: "अभी लगाओ!",
        use_frame: "अभी लगाओ!",
      },
      reveal: {
        new_pen: "नया पेन!",
        kicker: "स्टेज {n} जीत लिया",
        box: "पेंसिल बॉक्स",
        speed: "स्पीड",
        weight: "वज़न",
        grip: "पकड़",
        use_now: "अभी इस्तेमाल करो",
        later: "बाद में",
        tap_skip: "छोड़ने के लिए टैप करो"
      },
      hud: {
        impact_ko: "धड़ाम!",
        impact_oneshot: "एक ही वार!",
        impact_fall: "अरे नहीं!",
        impact_hit: "ठक!",
        ko_you: "आपको पॉइंट मिला!",
        ko_rival: "विरोधी को पॉइंट मिला!",
        ko_p1: "खिलाड़ी 1 को पॉइंट मिला!",
        ko_p2: "खिलाड़ी 2 को पॉइंट मिला!",
        pp_win_title: "{p} जीता!",
        pp_win_sub: "फ़ोन दूसरे को दें और फिर से खेलें!",
        mode_bot: "बॉट से मुकाबला",
        mode_pass: "पास एंड प्ले",
        power_label: "ताकत",
        victory_title: "जीत गए!",
        victory_sub: "शानदार मैच! डेस्क आपका है!",
        defeat_title: "हार गए!",
        defeat_sub: "विरोधी ने यह राउंड जीता। फिर से लड़ें!",
        timeup_title: "समय खत्म!",
        timeup_p1: "आपका समय खत्म। पॉइंट विरोधी को!",
        timeup_p2: "विरोधी का समय खत्म। पॉइंट आपको!",
        stamp_point: "पॉइंट!",
        stamp_tie: "टाई",
        stamp_win: "विजेता",
        stamp_lose: "K.O.",
        you_tag: "आप",
        bot_tag: "कंप्यूटर",
        p2_tag: "खिलाड़ी 2",
        your_turn: "आपकी बारी",
        rival_turn: "विरोधी की बारी",
        p2_turn: "खिलाड़ी 2 की बारी",
        round_label: "राउंड {cur} / {max}",
        first_shot_hint: "पेन को पीछे खींचें और छोड़ दें!",
        knockout_title: "नॉकआउट! 💥",
        knockout_sub: "खिलाड़ी को एक पॉइंट मिला!",
        table_fall_title: "टेबल से बाहर गिरे! 💨",
        table_fall_sub: "पेन डेस्क की सीमा से नीचे गिरा!",
        double_fall_title: "दोनों पेन गिरे! टाई! 💥",
        double_fall_sub: "दोनों पेन बाहर गिरे! राउंड टाई!",
        timeout_title: "टाइम आउट!",
        timeout_sub: "समय पूरा हो गया!",
        pause_round_summary: "राउंड {cur}/{max}"
      },
      pause: {
        whistle_frozen: "मैच रुका",
        title: "पॉज़",
        medium_label: "भाषा",
        sfx_label: "आवाज़",
        diff_label: "बॉट की कठिनाई",
        resume_btn: "खेल जारी रखें",
        restart_btn: "मैच दोबारा",
        quit_btn: "HQ पर वापस"
      },
      ht: {
        title: "कैसे खेलें",
        go: "समझ गया, चलो लड़ें!",
        flick_t: "खींचो और फ़्लिक करो",
        flick: "अपने पेन को कैप या निब के पास छुएँ, पीछे खींचें और छोड़ दें। पेन उल्टी दिशा में जाएगा।",
        power_t: "ताकत",
        power: "जितना ज़्यादा खींचेंगे, उतना तेज़ शॉट। पूरी ताकत से आपका अपना पेन डेस्क से गिर सकता है!",
        spin_t: "स्पिन",
        spin: "पेन हमेशा सिरे से फ़्लिक होता है, इसलिए घूमता है। स्पिन से विरोधी के चारों ओर घुमाकर मारें।",
        ko_t: "नॉकआउट",
        ko: "विरोधी का पेन डेस्क से गिराएँ, 1 पॉइंट आपका। आपका पेन गिरा तो पॉइंट विरोधी का। दोनों गिरे? राउंड दोबारा।",
        win_t: "मैच जीतें",
        win: "जो पहले 3 पॉइंट बनाए, वह जीतता है।",
        clock_t: "घड़ी देखें",
        clock: "आपकी बारी में घड़ी 00:00 हो गई तो पॉइंट विरोधी को मिलेगा।",
        pp_t: "पास एंड प्ले",
        pp: "दो खिलाड़ी, एक फ़ोन। हर शॉट के बाद फ़ोन आगे दें।"
      },
      ds: {
        fighter_card: "फ़ाइटर कार्ड",
        duels: "जीत / मुकाबले",
        win_rate: "जीत %",
        best_streak: "सबसे लंबी जीत",
        gauntlet: "स्टोरी स्टेज जीते",
        badges: "बैज",
        pp_duels: "पास एंड प्ले",
        equipped: "लगा हुआ पेन",
        avatar: "अवतार",
        edit: "प्रोफ़ाइल बदलें",
        resume: "मैच जारी रखें",
        close: "बंद करें",
        rival_intel: "विरोधी की जानकारी",
        rival_pen: "विरोधी का पेन",
        scout_tip: "सलाह",
        role_bot: "स्टोरी विरोधी",
        role_boss: "आख़िरी बॉस",
        role_p2: "आपका दोस्त • एक ही फ़ोन",
        tip_mass: "भारी पेन। सीधे धकेलना मुश्किल: किनारे के पास, साइड से मारें।",
        tip_speed: "तेज़ फ़्लिकर। हर शॉट के बाद अपना पेन किनारे से दूर रखें।",
        tip_grip: "डेस्क से चिपकता है। सिर्फ़ पूरी ताकत वाला शॉट ही इसे हिलाएगा।"
      },
      ld: {
        title: "रैंक सीढ़ी",
        sub: "मुकाबले जीतें, XP कमाएँ और सभी 11 रैंक चढ़ें।",
        current: "आपकी रैंक",
        total: "कुल XP",
        to_next: "{lvl} {n} तक {xp} XP",
        here: "आप यहाँ हैं",
        done: "पार किया",
        tag: { 1: "डेस्क पर नए। फ़्लिक सीखें।", 2: "कोना आपका, निशाना किनारे पर।", 3: "तेज़, ज़िद्दी, हिलाना मुश्किल।", 4: "अब गली आपका नाम जानती है।", 5: "हर डेस्क एक अखाड़ा है।", 6: "सटीक शॉट, साफ़ नॉकआउट।", 7: "आख़िरी इंच पर भी टिके रहते हैं।", 8: "बड़े पेन, बड़ी टक्कर।", 9: "डेस्क की हर चाल देख चुके।", 10: "शहर के हर अखाड़े के राजा।", 11: "डेस्क वॉर्स का आख़िरी बॉस।" }
      },
      rs: {
        streak_line: "लगातार {n} जीत 🔥",
        so_close: "बस 1 राउंड से रह गए! फिर कोशिश करो",
        next_time: "अगली बार पक्का!",
        revenge_done: "बदला पूरा!",
        revenge_sub: "जिसने हराया था, उसे हरा दिया!",
        xp_to_rank: "अगले रैंक तक सिर्फ़ {n} XP!",
        final: "फ़ाइनल",
        rounds: "राउंड दर राउंड",
        loot_stamp: "★ मैच का इनाम ★",
        loot_title: "इनाम",
        level_up: "लेवल अप!",
        promoted: "प्रमोशन!",
        streak: "लगातार जीत",
        record: "जीत / मुकाबले",
        new_badges: "नए बैज मिले",
        honors: "सम्मान",
        hub: "HQ पर वापस",
        rival: "विरोधी",
        p1_wins: "P1 जीता!",
        p2_wins: "P2 जीता!",
        win_title: "फटाक! आप जीते!",
        win_sweep: "फटाक! साफ़ सफ़ाया!",
        lose_title: "हार गए!",
        sub_off: "{name} डेस्क से गिर गया!",
        sub_lost: "{name} ने आपको डेस्क से गिरा दिया!",
        sub_time: "{name} का समय खत्म!",
        r_ko: "{winner} ने {loser} को गिराया",
        r_time: "{name} का समय खत्म",
        won: "जीते",
        lost: "हारे",
        no_rounds: "कोई राउंड दर्ज नहीं हुआ।",
        lvl: "लेवल",
        max: "सबसे ऊँची रैंक",
        next: "अगला विरोधी",
        next_named: "अगला: {name}",
        to_gauntlet: "स्टोरी",
        rematch: "दोबारा लड़ें",
        rematch_lost: "फिर से!",
        rank: { 1: "नौसिखिया", 2: "कॉर्नर फ्लिकर", 3: "स्ट्रीट फाइटर", 4: "गली दावेदार", 5: "डेस्क पहलवान", 6: "इंक स्लिंगर", 7: "किनारे का उस्ताद", 8: "भारी चैलेंजर", 9: "ट्राइमैक्स दिग्गज", 10: "अखाड़ा मास्टर", 11: "डेस्क वॉर्स लेजेंड" }
      },
      result: {
        victory_title: "शानदार जीत! ✪",
        defeat_title: "हार! टेबल से बाहर गिरे! 💔",
        next_classmate: "अगला सहपाठी ➔",
        rematch_1p: "दोबारा खेलें 🔄",
        rematch_2p: "दोबारा मुकाबला (P1 vs P2) ⚔️",
        rematch_defeat: "दोबारा खेलें! बेंच वापस पाएं ⚔️",
        return_hub: "होम पर जाएं 🚪"
      },
      settings: {
        medium_title: "भाषा माध्यम (Medium)",
        audio_title: "साउंड व आवाज (SFX)",
        audio_badge: "1998 साउंड"
      }
    }
  };

  /**
   * Helper: Read saved schoolMedium
   */
  function getSavedSchoolMedium() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed) {
          if (parsed.settings && (parsed.settings.schoolMedium === 'english_school' || parsed.settings.schoolMedium === 'hindi_school')) {
            return parsed.settings.schoolMedium;
          }
          if (parsed.profile && (parsed.profile.schoolMedium === 'english_school' || parsed.profile.schoolMedium === 'hindi_school')) {
            return parsed.profile.schoolMedium;
          }
        }
      }
    } catch (e) {}
    return 'english_school';
  }

  /**
   * Helper: Read saved language validated against schoolMedium
   */
  function getSavedLanguage(medium) {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.settings && ['english', 'hinglish', 'hindi'].includes(parsed.settings.language)) {
          const l = parsed.settings.language;
          if (medium === 'english_school' && (l === 'english' || l === 'hinglish')) return l;
          if (medium === 'hindi_school' && (l === 'hinglish' || l === 'hindi')) return l;
        }
      }
    } catch (e) {}
    return (medium === 'english_school') ? 'english' : 'hinglish';
  }

  let currentSchoolMedium = getSavedSchoolMedium();
  let currentLanguage = getSavedLanguage(currentSchoolMedium);

  /**
   * Translate key with optional variable replacements
   */
  function t(key, vars = {}) {
    if (!key) return '';
    const langPack = I18N_PACK[currentLanguage] || I18N_PACK.english;
    const fallbackPack = I18N_PACK.english;

    const parts = key.split('.');
    let val = langPack;
    for (const p of parts) {
      if (val && typeof val === 'object' && p in val) {
        val = val[p];
      } else {
        val = null;
        break;
      }
    }

    if (val === null || val === undefined) {
      val = fallbackPack;
      for (const p of parts) {
        if (val && typeof val === 'object' && p in val) {
          val = val[p];
        } else {
          val = null;
          break;
        }
      }
    }

    if (typeof val !== 'string') return key;

    let res = val;
    Object.keys(vars).forEach(k => {
      res = res.replace(new RegExp(`\\{${k}\\}`, 'g'), vars[k]);
    });
    return res;
  }

  /**
   * Apply language to DOM elements
   */
  function translateDOM() {
    const elements = document.querySelectorAll('[data-i18n]');
    elements.forEach(el => {
      const key = el.getAttribute('data-i18n');
      if (key) {
        const translated = t(key);
        if (translated && translated !== key) {
          el.textContent = translated;
        }
      }
    });

    const inputs = document.querySelectorAll('[data-i18n-placeholder]');
    inputs.forEach(input => {
      const key = input.getAttribute('data-i18n-placeholder');
      if (key) {
        const translated = t(key);
        if (translated && translated !== key) {
          input.placeholder = translated;
        }
      }
    });

    updateMediumSelectorsUI();

    if (typeof window.applySchoolName === 'function') {
      window.applySchoolName();
    }
  }

  /**
   * Update visual states of all School Medium and Language selectors
   */
  function updateMediumSelectorsUI() {
    const isEngSchool = (currentSchoolMedium === 'english_school');

    // 1. Splash Admission School Medium Buttons & Badge
    const splashEn = document.getElementById('splash-med-english-btn');
    const splashHi = document.getElementById('splash-med-hindi-btn');
    const splashBadge = document.getElementById('splash-medium-badge');
    if (splashBadge) {
      splashBadge.textContent = isEngSchool ? "ENGLISH + HINGLISH" : "हिंदी + HINGLISH";
    }
    if (splashEn && splashHi) {
      splashEn.classList.toggle('is-active', isEngSchool);
      splashHi.classList.toggle('is-active', !isEngSchool);
    }

    // 2. Main Menu School Medium Badge on Profile Card
    const menuMedBadge = document.getElementById('menu-medium-badge');
    if (menuMedBadge) {
      menuMedBadge.textContent = isEngSchool ? "ENGLISH" : "हिन्दी";
    }

    // 3. Career Dossier School Medium Tag
    const dossierMedTag = document.getElementById('dossier-medium-tag');
    if (dossierMedTag) {
      dossierMedTag.textContent = isEngSchool ? "ENGLISH" : "हिन्दी";
    }

    // 4. Main Menu Sub-Language Toggle Badge
    const menuBadgeText = document.getElementById('menu-medium-toggle-text');
    if (menuBadgeText) {
      if (isEngSchool) {
        menuBadgeText.textContent = (currentLanguage === 'english') ? "📖 ENG" : "💬 HINGLISH";
      } else {
        menuBadgeText.textContent = (currentLanguage === 'hinglish') ? "💬 HINGLISH" : "🇮🇳 हिंदी";
      }
    }

    // 3. Pause Menu Sub-Language Buttons (Battle HUD redesign: .bh-seg__btn.is-on)
    const pauseBtn1 = document.getElementById('pause-med-english-btn');
    const pauseBtn2 = document.getElementById('pause-med-hindi-btn');
    if (pauseBtn1 && pauseBtn2) {
      if (isEngSchool) {
        pauseBtn1.textContent = "English";
        pauseBtn1.onclick = () => setGameLanguage('english');
        pauseBtn2.textContent = "Hinglish";
        pauseBtn2.onclick = () => setGameLanguage('hinglish');
        pauseBtn1.classList.toggle('is-on', currentLanguage === 'english');
        pauseBtn2.classList.toggle('is-on', currentLanguage !== 'english');
      } else {
        pauseBtn1.textContent = "Hinglish";
        pauseBtn1.onclick = () => setGameLanguage('hinglish');
        pauseBtn2.textContent = "हिंदी";
        pauseBtn2.onclick = () => setGameLanguage('hindi');
        pauseBtn1.classList.toggle('is-on', currentLanguage === 'hinglish');
        pauseBtn2.classList.toggle('is-on', currentLanguage !== 'hinglish');
      }
    }

    // 4. Settings View (Honors screen): language pack buttons
    const settSchoolEn = document.getElementById('settings-school-english-btn');
    const settSchoolHi = document.getElementById('settings-school-hindi-btn');
    if (settSchoolEn && settSchoolHi) {
      settSchoolEn.classList.toggle('is-on', isEngSchool);
      settSchoolHi.classList.toggle('is-on', !isEngSchool);
    }

    // 5. Settings View: text style buttons (depend on the active pack)
    const settSub1 = document.getElementById('settings-med-english-btn');
    const settSub2 = document.getElementById('settings-med-hindi-btn');
    if (settSub1 && settSub2) {
      if (isEngSchool) {
        settSub1.textContent = 'English';
        settSub1.onclick = () => setGameLanguage('english');
        settSub2.textContent = 'Hinglish';
        settSub2.onclick = () => setGameLanguage('hinglish');
        settSub1.classList.toggle('is-on', currentLanguage === 'english');
        settSub2.classList.toggle('is-on', currentLanguage !== 'english');
      } else {
        settSub1.textContent = 'Hinglish';
        settSub1.onclick = () => setGameLanguage('hinglish');
        settSub2.textContent = 'हिंदी';
        settSub2.onclick = () => setGameLanguage('hindi');
        settSub1.classList.toggle('is-on', currentLanguage === 'hinglish');
        settSub2.classList.toggle('is-on', currentLanguage !== 'hinglish');
      }
    }
  }

  /**
   * Set School Medium ('english_school' | 'hindi_school')
   * Automatically sets default language:
   *   english_school -> 'english'
   *   hindi_school   -> 'hinglish'
   */
  function setSchoolMedium(medium) {
    if (medium !== 'english_school' && medium !== 'hindi_school') {
      medium = 'english_school';
    }

    currentSchoolMedium = medium;
    const targetLang = (medium === 'english_school') ? 'english' : 'hinglish';
    currentLanguage = targetLang;

    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      let save = raw ? JSON.parse(raw) : {};
      if (!save.settings) save.settings = {};
      save.settings.schoolMedium = medium;
      save.settings.language = targetLang;
      if (!save.profile) save.profile = {};
      save.profile.schoolMedium = medium;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
    } catch (e) {}

    translateDOM();
    if (typeof window.pfSyncCameraSettings === 'function') window.pfSyncCameraSettings();   // HUD camera button label

    if (window.hudController && typeof window.hudController.onLanguageChange === 'function') {
      window.hudController.onLanguageChange(targetLang);
    }
    if (window.matchResultController && typeof window.matchResultController.onLanguageChange === 'function') {
      window.matchResultController.onLanguageChange(targetLang);
    }
    if (typeof window.refreshMatchSetup === 'function') window.refreshMatchSetup();
    if (window.arcadeController && typeof window.arcadeController.onLanguageChange === 'function') window.arcadeController.onLanguageChange();
    if (window.dailyController && typeof window.dailyController.onLanguageChange === 'function') window.dailyController.onLanguageChange();
    if (typeof window.refreshSignup === 'function') window.refreshSignup();
    if (window.trophyCabinetController && typeof window.trophyCabinetController.onLanguageChange === 'function') {
      window.trophyCabinetController.onLanguageChange(targetLang);
    }
  }

  /**
   * Set sub-language ('english' | 'hinglish' | 'hindi')
   */
  function setGameLanguage(lang) {
    if (currentSchoolMedium === 'english_school') {
      if (lang !== 'english' && lang !== 'hinglish') lang = 'english';
    } else {
      if (lang !== 'hinglish' && lang !== 'hindi') lang = 'hinglish';
    }

    currentLanguage = lang;

    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      let save = raw ? JSON.parse(raw) : {};
      if (!save.settings) save.settings = {};
      save.settings.language = lang;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
    } catch (e) {}

    translateDOM();
    if (typeof window.pfSyncCameraSettings === 'function') window.pfSyncCameraSettings();   // HUD camera button label

    if (window.hudController && typeof window.hudController.onLanguageChange === 'function') {
      window.hudController.onLanguageChange(lang);
    }
    if (window.matchResultController && typeof window.matchResultController.onLanguageChange === 'function') {
      window.matchResultController.onLanguageChange(lang);
    }
    if (typeof window.refreshMatchSetup === 'function') window.refreshMatchSetup();
    if (window.arcadeController && typeof window.arcadeController.onLanguageChange === 'function') window.arcadeController.onLanguageChange();
    if (window.dailyController && typeof window.dailyController.onLanguageChange === 'function') window.dailyController.onLanguageChange();
    if (typeof window.refreshSignup === 'function') window.refreshSignup();
    if (window.trophyCabinetController && typeof window.trophyCabinetController.onLanguageChange === 'function') {
      window.trophyCabinetController.onLanguageChange(lang);
    }
  }

  /**
   * Main Menu Top Pill Toggle:
   *   english_school: toggles between 'english' and 'hinglish'
   *   hindi_school:   toggles between 'hinglish' and 'hindi'
   */
  function toggleMedium() {
    if (currentSchoolMedium === 'english_school') {
      const next = (currentLanguage === 'english') ? 'hinglish' : 'english';
      setGameLanguage(next);
    } else {
      const next = (currentLanguage === 'hinglish') ? 'hindi' : 'hinglish';
      setGameLanguage(next);
    }
  }

  function getGameLanguage() {
    return currentLanguage;
  }

  function getSchoolMedium() {
    return currentSchoolMedium;
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', translateDOM);
  } else {
    translateDOM();
  }

  // Phase B: 11 Rivals x 3 lines (taunt, win = rival defeated, lose = rival gloats) x 3 languages
  const RIVAL_DIALOGUES = {
    1: {
      english: {
        intro: "Today your pen breaks!",
        taunt: "First time on the corner desk? Don't blink!",
        win: "Whoa, that flick had serious heat! Respect.",
        lose: "Haha! Back to the warmup bench, rookie!"
      },
      hinglish: {
        intro: "Aaj tera pen tootega!",
        taunt: "Pehli baar corner desk par aaye ho? Blink mat karna!",
        win: "Arre baap re, kya tagda flick mara! Maan gaye.",
        lose: "Haha! Pehle hath garam kar ke aao, rookie!"
      },
      hindi: {
        intro: "आज तेरा पेन टूटेगा!",
        taunt: "पहली बार कॉर्नर डेस्क पर आए हो? पलक मत झपकाना!",
        win: "अरे वाह, क्या ज़ोरदार फ्लिक मारा! मान गए।",
        lose: "हाहा! पहले हाथ गर्म करके आओ, नए खिलाड़ी!"
      }
    },
    2: {
      english: {
        intro: "This desk is my turf. Ready to fly off it?",
        taunt: "My grip never slips. Watch your cap fly!",
        win: "Okay, you actually read the bounce well.",
        lose: "Too light! That pen barely nudged mine."
      },
      hinglish: {
        intro: "Yeh desk mera ilaaka hai. Udne ko tayyar?",
        taunt: "Mera grip kabhi nahi phisalta. Apna cap bachao!",
        win: "Thik hai yaar, bounce achha padha tumne.",
        lose: "Bahut halka shot tha! Mera pen hila bhi nahi."
      },
      hindi: {
        intro: "यह डेस्क मेरा इलाका है। उड़ने को तैयार?",
        taunt: "मेरी पकड़ कभी नहीं फिसलती। अपना ढक्कन बचाना!",
        win: "ठीक है, तुमने उछाल अच्छा समझा।",
        lose: "बहुत हल्का शॉट था! मेरा पेन हिला भी नहीं।"
      }
    },
    3: {
      english: {
        intro: "I never miss. Let's see if you can say that.",
        taunt: "Nobody crosses this lane without paying a point!",
        win: "Clean angle! You earned this lane.",
        lose: "Out of bounds already? Try aiming next time!"
      },
      hinglish: {
        intro: "Mera nishana kabhi nahi chookta. Tumhara?",
        taunt: "Is gali se bina point diye koi nahi guzarta!",
        win: "Kya clean angle tha! Lane tumhari hui.",
        lose: "Itni jaldi desk se bahar? Agli baar aim karke marna!"
      },
      hindi: {
        intro: "मेरा निशाना कभी नहीं चूकता। तुम्हारा?",
        taunt: "इस गली से बिना पॉइंट दिए कोई नहीं गुज़रता!",
        win: "क्या सटीक एंगल था! यह गली तुम्हारी हुई।",
        lose: "इतनी जल्दी डेस्क से बाहर? अगली बार निशाना लगाकर मारना!"
      }
    },
    4: {
      english: {
        intro: "Fast hands, faster flicks. Keep up!",
        taunt: "Heavy metal vs plastic? This ends in two shots!",
        win: "Wait—how did you knock my heavy rig off?!",
        lose: "Pure weight wins every clash. Sit down!"
      },
      hinglish: {
        intro: "Tez haath, aur tez flick. Peeche mat reh jaana!",
        taunt: "Heavy metal ke saamne halka pen? Do shot mein khatam!",
        win: "Ruko—mera itna bhaari pen kaise gira diya?!",
        lose: "Wazan ka khel hai boss! Agli baar bhaari pen laana."
      },
      hindi: {
        intro: "तेज़ हाथ, और तेज़ फ्लिक। पीछे मत रह जाना!",
        taunt: "भारी पेन के सामने हल्का पेन? दो शॉट में खेल खत्म!",
        win: "रुको—मेरा इतना भारी पेन कैसे गिरा दिया?!",
        lose: "वज़न का खेल है दोस्त! अगली बार भारी पेन लाना।"
      }
    },
    5: {
      english: {
        intro: "Half the class has fallen to me. You're next.",
        taunt: "I spin from the corners. You won't even see it!",
        win: "You countered my curveball! Didn't see that coming.",
        lose: "Spin beats speed every single day!"
      },
      hinglish: {
        intro: "Aadhi class ko hara chuka hoon. Ab tumhari baari.",
        taunt: "Main corner se spin maarta hoon. Pata bhi nahi chalega!",
        win: "Mera spin bhi kaat diya! Yeh unexpected tha.",
        lose: "Speed nahi, spin chalta hai yahan!"
      },
      hindi: {
        intro: "आधी क्लास को हरा चुका हूँ। अब तुम्हारी बारी।",
        taunt: "मैं कोने से स्पिन मारता हूँ। पता भी नहीं चलेगा!",
        win: "मेरा स्पिन भी काट दिया! यह उम्मीद नहीं थी।",
        lose: "रफ़्तार नहीं, यहाँ स्पिन चलता है!"
      }
    },
    6: {
      english: {
        intro: "Big rank, big ego? Let's flatten both.",
        taunt: "Welcome to the mid-bracket. No mercy from here!",
        win: "Alright, you're legit. Keep climbing!",
        lose: "Mid-bracket is too hot for you right now!"
      },
      hinglish: {
        intro: "Bada rank, bada ghamand? Dono utaar dunga.",
        taunt: "Ab asli tournament shuru hua hai. Koi reham nahi!",
        win: "Chalo, tum mein dum toh hai. Aage badho!",
        lose: "Abhi tumhare bas ka nahi hai yeh level!"
      },
      hindi: {
        intro: "बड़ा रैंक, बड़ा घमंड? दोनों उतार दूँगा।",
        taunt: "अब असली मुकाबला शुरू हुआ है। कोई रहम नहीं!",
        win: "चलो, तुममें दम तो है। आगे बढ़ो!",
        lose: "अभी तुम्हारे बस का नहीं है यह स्तर!"
      }
    },
    7: {
      english: {
        intro: "Blink once and you're off the desk.",
        taunt: "Fast hands, faster flicks. Try keeping up!",
        win: "My speed got out-read by one clean snipe!",
        lose: "Blink and you're off the edge!"
      },
      hinglish: {
        intro: "Ek palak jhapki aur tum desk se bahar.",
        taunt: "Tez haath, tez flick. Pakad ke dikhao!",
        win: "Ek clean snipe ne meri saari speed dho di!",
        lose: "Palak jhapki aur tumhara pen desk ke bahar!"
      },
      hindi: {
        intro: "एक पलक झपकी और तुम डेस्क से बाहर।",
        taunt: "तेज़ हाथ, तेज़ फ्लिक। पकड़कर दिखाओ!",
        win: "एक सटीक शॉट ने मेरी सारी रफ़्तार रोक दी!",
        lose: "पलक झपकी और तुम्हारा पेन डेस्क के बाहर!"
      }
    },
    8: {
      english: {
        intro: "No one gets past me to the upper tier.",
        taunt: "I guard the upper tier. Only real snipers pass!",
        win: "Nerves of steel! Upper tier is yours.",
        lose: "Close, but the edge always claims the sloppy shot."
      },
      hinglish: {
        intro: "Upper tier tak koi mujhse aage nahi gaya.",
        taunt: "Upper tier ka darwaza main guard karta hoon!",
        win: "Patthar jaisa jigra hai! Upper tier tumhara hua.",
        lose: "Kareeb aaye the, par galti ki maafi nahi!"
      },
      hindi: {
        intro: "ऊपरी स्तर तक कोई मुझसे आगे नहीं गया।",
        taunt: "ऊपरी स्तर का दरवाज़ा मैं संभालता हूँ!",
        win: "कमाल का हौसला! ऊपरी स्तर तुम्हारा हुआ।",
        lose: "करीब आए थे, पर यहाँ गलती की माफ़ी नहीं!"
      }
    },
    9: {
      english: {
        intro: "Feel the Trimax. Brace yourself!",
        taunt: "Trimax power! One direct hit and you're airborne.",
        win: "You tanked a Trimax clash and flipped me?!",
        lose: "That's what Trimax torque feels like!"
      },
      hinglish: {
        intro: "Trimax ki takkar ke liye tayyar ho jao!",
        taunt: "Trimax ki takkar! Ek seedha hit aur seedha bahar.",
        win: "Trimax ki takkar jhel kar mujhe hi uda diya?!",
        lose: "Isko kehte hain Trimax ka jhatka!"
      },
      hindi: {
        intro: "ट्राइमैक्स की टक्कर के लिए तैयार हो जाओ!",
        taunt: "ट्राइमैक्स की टक्कर! एक सीधा वार और सीधे बाहर।",
        win: "ट्राइमैक्स की टक्कर झेलकर मुझे ही उड़ा दिया?!",
        lose: "इसे कहते हैं ट्राइमैक्स का झटका!"
      }
    },
    10: {
      english: {
        intro: "This is where your story ends.",
        taunt: "One step from the crown—and I'm locking the gate!",
        win: "Gate's open. Go take the crown from the Boss!",
        lose: "So close to the finale, yet so far!"
      },
      hinglish: {
        intro: "Tumhari kahani yahin khatam hogi.",
        taunt: "Taaj se bas ek kadam door—aur main gate band kar raha hoon!",
        win: "Gate khul gaya. Jao Boss se taaj chheen lo!",
        lose: "Finale ke itne kareeb aakar haar gaye!"
      },
      hindi: {
        intro: "तुम्हारी कहानी यहीं खत्म होगी।",
        taunt: "ताज से बस एक कदम दूर—और मैं दरवाज़ा बंद कर रहा हूँ!",
        win: "दरवाज़ा खुल गया। जाओ बॉस से ताज छीन लो!",
        lose: "फाइनल के इतने करीब आकर हार गए!"
      }
    },
    11: {
      english: {
        intro: "So you made it to the Boss. Too bad.",
        taunt: "I'm the Desk Wars Boss. Show me your best flick!",
        win: "Unbelievable! The desk has a new undisputed Legend!",
        lose: "The crown stays right here. Come back stronger!"
      },
      hinglish: {
        intro: "Toh Boss tak pahunch gaye? Afsos.",
        taunt: "Main hoon Desk Wars ka Boss. Apna best shot dikhao!",
        win: "Kamaal kar diya! Ab is desk ka naya Legend tum ho!",
        lose: "Taaj yahin rahega. Aur tez hokar wapas aana!"
      },
      hindi: {
        intro: "तो बॉस तक पहुँच गए? अफ़सोस।",
        taunt: "मैं हूँ डेस्क वॉर्स का बॉस। अपना सबसे बेहतरीन शॉट दिखाओ!",
        win: "कमाल कर दिया! अब इस डेस्क के नए चैंपियन तुम हो!",
        lose: "ताज यहीं रहेगा। और मज़बूत होकर वापस आना!"
      }
    }
  };

  function getRivalDialogue(stageId, type) {
    const id = Math.max(1, Math.min(11, parseInt(stageId, 10) || 1));
    const lang = RIVAL_DIALOGUES[id][currentLanguage] ? currentLanguage : 'english';
    const pack = RIVAL_DIALOGUES[id][lang];
    return (pack && pack[type]) || (RIVAL_DIALOGUES[id].english[type]) || '';
  }

  window.I18N_PACK = I18N_PACK;
  window.t = t;
  // Label under the player avatar (FIGHTER / KHILADI / खिलाड़ी)
  window.pfAvatarLabel = function () { const v = t('admission.avatar_khiladi'); return (v && v !== 'admission.avatar_khiladi') ? v : 'FIGHTER'; };
  window.pfRivalDialogue = getRivalDialogue;
  window.setSchoolMedium = setSchoolMedium;
  window.getSchoolMedium = getSchoolMedium;
  window.setGameLanguage = setGameLanguage;
  window.getGameLanguage = getGameLanguage;
  window.toggleMedium = toggleMedium;
  window.translateDOM = translateDOM;

})(window);
