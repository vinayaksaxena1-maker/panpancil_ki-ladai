/* handoff/tools/physics_bench.js — Physics & bot benchmark (Claude Code).
 * NOT game code. Paste the whole file into the browser console on http://localhost:8080
 * (game loaded, any screen). It backs up the save, starts a Gauntlet match, freezes the
 * real-time loop, steps the real Rapier world + applyCustomPhysics directly, prints tables,
 * then restores the save and reloads.
 *
 *   await pfBench.all()        // everything (≈ 1–2 min)
 *   await pfBench.reach()      // 1. flick distance per pen and power
 *   await pfBench.collide()    // 2. push distance on hits (attacker / victim varies)
 *   await pfBench.bot(100)     // 3. bot round win rate per difficulty vs casual / good player
 *   pfBench.restore()          // restore save + reload (all() does this itself)
 *
 * Uses engine.flickImpulse(pen, power) if the engine has it (added in P1), else the old formula.
 */
(function () {
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const PENS = ['nataraj621', 'apsaraPlatinum', 'pilotV5', 'butterflow', 'reynolds045', 'trimax'];
  const DT = 1 / 120;
  let ge = null, realPaused = null;

  async function setup() {
    if (ge) return;
    if (!localStorage.getItem('__bench_backup')) localStorage.setItem('__bench_backup', localStorage.getItem('penfight_save_v2') || '__none__');
    localStorage.setItem('penfight_howto_seen', '1');
    const sp = document.getElementById('splash-screen-overlay'); if (sp) sp.style.display = 'none';
    if (window.showMainMenu) window.showMainMenu();
    window.launchStageMatch(1);
    await wait(2500);
    ge = window.gameEngine;
    realPaused = window.hudController.isPaused;
    window.hudController.isPaused = () => true; // freeze the real-time loop; we step manually
  }

  function place(pen, x, z, rotY) {
    const y = pen.initialPos.y;
    pen.body.setTranslation({ x, y, z }, true);
    const h = rotY / 2;
    pen.body.setRotation({ x: 0, y: Math.sin(h), z: 0, w: Math.cos(h) }, true);
    pen.body.setLinvel({ x: 0, y: 0, z: 0 }, true);
    pen.body.setAngvel({ x: 0, y: 0, z: 0 }, true);
    pen.isFallen = false;
    delete pen.customFriction;
    if (typeof ge.restoreNormalGrip === 'function') ge.restoreNormalGrip();
  }
  const off = t => t.y < -0.02 || Math.abs(t.x) > 0.37 || Math.abs(t.z) > 0.52;
  function step() { ge.storePreviousTransforms(); ge.applyCustomPhysics(DT); ge.world.step(); }
  function impulseFor(pen, power) {
    if (typeof ge.flickImpulse === 'function') return ge.flickImpulse(pen, power);
    const m = pen.config.mass;
    return (m / 0.0122) * (0.0030 + Math.pow(power, 1.42) * (0.042 - 0.0030));
  }
  function settleOne(pen) {
    const s = pen.body.translation();
    for (let i = 0; i < 1200; i++) {
      step();
      const t = pen.body.translation();
      if (off(t)) return { fell: true, t: i * DT };
      const v = pen.body.linvel();
      if (i > 10 && Math.hypot(v.x, v.z) < 0.004) return { fell: false, d: Math.hypot(t.x - s.x, t.z - s.z), t: i * DT };
    }
    return { fell: false, d: NaN, t: 10 };
  }
  function settleBoth() {
    for (let i = 0; i < 720; i++) {
      step();
      const a = ge.playerPen.body.translation(), b = ge.opponentPen.body.translation();
      if (off(a) || off(b)) return { pf: off(a), of: off(b) };
      const va = ge.playerPen.body.linvel(), vb = ge.opponentPen.body.linvel();
      if (i > 10 && Math.hypot(va.x, va.z) < 0.004 && Math.hypot(vb.x, vb.z) < 0.004) return { pf: false, of: false };
    }
    return { pf: false, of: false };
  }

  async function reach() {
    await setup();
    const rows = {};
    for (const k of PENS) {
      ge.changePen('player', k);
      const pen = ge.playerPen, row = { mass_g: +(pen.config.mass * 1000).toFixed(1) };
      for (const p of [0.25, 0.5, 0.75, 1.0]) {
        place(ge.opponentPen, 0.30, -0.46, Math.PI / 2);
        place(pen, 0, 0.40, Math.PI / 2);
        pen.body.applyImpulse({ x: 0, y: 0, z: -impulseFor(pen, p) }, true);
        const r = settleOne(pen);
        row['p' + p * 100] = r.fell ? 'FELL' : (r.d * 100).toFixed(1) + 'cm';
        if (p === 1) row.glide_s = r.fell ? '-' : r.t.toFixed(2);
      }
      rows[k] = row;
    }
    console.table(rows);
    return rows;
  }

  function hit(att, vic, power) {
    ge.changePen('player', att); ge.changePen('opponent', vic);
    place(ge.playerPen, 0, 0.10, Math.PI / 2); place(ge.opponentPen, 0, -0.10, Math.PI / 2);
    ge.playerPen.body.applyImpulse({ x: 0, y: 0, z: -impulseFor(ge.playerPen, power) }, true);
    for (let i = 0; i < 720; i++) { step(); if (Math.abs(ge.opponentPen.body.translation().z) > 0.52) return 'OFF'; }
    return ((-0.10 - ge.opponentPen.body.translation().z) * 100).toFixed(1) + 'cm';
  }
  async function collide() {
    await setup();
    const byAttacker = {}, byVictim = {};
    for (const k of PENS) byAttacker[k] = { p60: hit(k, 'reynolds045', 0.6), p100: hit(k, 'reynolds045', 1.0) };
    for (const k of PENS) byVictim[k] = { p60: hit('reynolds045', k, 0.6), p100: hit('reynolds045', k, 1.0) };
    const repeat = []; for (let i = 0; i < 10; i++) repeat.push(hit('reynolds045', 'reynolds045', 0.8));
    console.log('Push of victim (20 cm gap). Attacker varies, victim Reynolds:'); console.table(byAttacker);
    console.log('Attacker Reynolds, victim varies:'); console.table(byVictim);
    console.log('Same shot x10 (Reynolds→Reynolds 80%), should be nearly equal:', repeat.join(', '));
    return { byAttacker, byVictim, repeat };
  }

  // Player model: aims at the rival with ±aimDeg error, power for (distance + 15 cm), ±noise.
  // Uses ge.powerForDistance(pen, metres) if the engine has it (P1), else the old fitted curve.
  function playerShot(aimDeg, noise) {
    const p = ge.playerPen.body.translation(), o = ge.opponentPen.body.translation();
    const dx = o.x - p.x, dz = o.z - p.z, dist = Math.hypot(dx, dz);
    const e = (Math.random() - 0.5) * 2 * aimDeg * Math.PI / 180, c = Math.cos(e), s = Math.sin(e);
    const nx = (dx * c - dz * s) / dist, nz = (dx * s + dz * c) / dist;
    let pw = typeof ge.powerForDistance === 'function' ? ge.powerForDistance(ge.playerPen, dist + 0.15) : Math.min(1, Math.pow((dist + 0.15) / 0.41, 1 / 1.9));
    pw = Math.min(1, Math.max(0.1, pw * (1 + (Math.random() - 0.5) * 2 * noise)));
    const J = impulseFor(ge.playerPen, pw);
    ge.playerPen.body.applyImpulse({ x: nx * J, y: 0, z: nz * J }, true);
  }
  function round(diff, aim, noise, first) {
    ge.botAI.setDifficulty(diff);
    place(ge.playerPen, (Math.random() - 0.5) * 0.15, 0.40, Math.PI / 2);
    place(ge.opponentPen, (Math.random() - 0.5) * 0.15, -0.40, Math.PI / 2);
    let turn = first;
    for (let t = 1; t <= 30; t++) {
      if (turn === 'P') playerShot(aim, noise); else ge.botAI.executeShot(ge);
      const r = settleBoth();
      if (r.pf || r.of) {
        const shooterFell = turn === 'P' ? r.pf : r.of;
        return { w: shooterFell ? (turn === 'P' ? 'B' : 'P') : turn, self: shooterFell, turns: t };
      }
      turn = turn === 'P' ? 'B' : 'P';
    }
    return { w: 'D', turns: 30 };
  }
  async function bot(N = 100) {
    await setup();
    ge.changePen('player', 'reynolds045'); ge.changePen('opponent', 'reynolds045');
    const out = {};
    for (const [label, aim, noise] of [['casual', 10, 0.25], ['good', 4, 0.12]]) {
      for (const d of ['easy', 'normal', 'hard']) {
        const st = { B: 0, P: 0, D: 0, self: 0, turns: 0, firstB_P: 0 };
        for (let i = 0; i < N; i++) {
          const first = i % 2 ? 'B' : 'P';           // half the rounds each side opens (rules.js alternates)
          const r = round(d, aim, noise, first);
          st[r.w]++; st.turns += r.turns; if (r.self) st.self++;
          if (first === 'B' && r.w === 'P') st.firstB_P++;
        }
        out[label + ' vs ' + d] = {
          bot_round_win: Math.round(st.B / N * 100) + '%',
          player_round_win: Math.round(st.P / N * 100) + '%',
          player_win_when_bot_opens: Math.round(st.firstB_P / (N / 2) * 100) + '%',
          self_falls: st.self, draws: st.D, avg_turns: (st.turns / N).toFixed(1)
        };
      }
    }
    console.table(out);
    return out;
  }

  function restore() {
    if (realPaused && window.hudController) window.hudController.isPaused = realPaused;
    const b = localStorage.getItem('__bench_backup');
    if (b && b !== '__none__') localStorage.setItem('penfight_save_v2', b);
    else if (b === '__none__') localStorage.removeItem('penfight_save_v2');
    localStorage.removeItem('__bench_backup');
    localStorage.removeItem('penfight_howto_seen');
    setTimeout(() => location.reload(), 50);
  }

  async function all() {
    const r = { reach: await reach(), collide: await collide(), bot: await bot(100) };
    window.__pfBenchResult = r;
    console.log('Done. Results in window.__pfBenchResult (copy it before restore).');
    return r;
  }

  window.pfBench = { all, reach, collide, bot, restore };
  console.log('pfBench ready: await pfBench.all()  then  pfBench.restore()');
})();
