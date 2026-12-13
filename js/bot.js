/**
 * js/bot.js - Mathematical PCOpponentController
 * Calibrated against P1-P3 Coulomb table & Rapier collision physics.
 */

import * as THREE from 'three';
import RAPIER from 'rapier';

export const DIFFICULTY_PRESETS = {
  easy: {
    name: 'Easy (Aasan)',
    aimSpreadDeg: 20,
    powerNoise: 0.30,
    overshootM: [0.10, 0.20],
    mistakeChance: 0.35,
    spinChance: 0.10,
    punisher: 'off',
    edgeAim: 0,
    selfPreserve: 0.4,            // careful 40% of the time (Easy still flicks itself off now and then)
    koChance: 0.20,               // how often it goes for a knockout when one is possible
    contactKeep: 0.10,            // assumed share of the leftover slide the bot keeps after hitting the player (lower = riskier)
    obstacleAware: 0.6,           // chance it notices a desk obstacle (Arcade boss erasers/sharpeners) in its line
    thinkMs: 1100,
    label: 'Easy Mode'
  },
  normal: {
    name: 'Normal (Balanced)',
    aimSpreadDeg: 6,
    powerNoise: 0.16,
    overshootM: [0.08, 0.18],
    mistakeChance: 0.08,
    spinChance: 0.30,
    punisher: 'soft',
    edgeAim: 0.012,
    selfPreserve: true,
    koChance: 0.70,
    contactKeep: 0.15,
    obstacleAware: 0.85,
    thinkMs: 900,
    label: 'Normal Mode'
  },
  hard: {
    name: 'Hard (Class Champion)',
    aimSpreadDeg: 3,
    powerNoise: 0.08,
    overshootM: [0.12, 0.24],
    mistakeChance: 0.02,
    spinChance: 0.55,
    punisher: 'on',
    edgeAim: 0.022,
    selfPreserve: true,
    koChance: 0.95,
    contactKeep: 0.18,
    koMinCross: 0.6,              // knockout only when the player's pen lies across the shot line (see calculateShot)
    obstacleAware: 1,
    thinkMs: 800,
    label: 'Hard Mode'
  }
};

const SKILL_NAMES = ['easy', 'normal', 'hard'];

// Mix of two presets for an in-between skill (see setSkill). Numbers are mixed in proportion;
// on/off style choices (punisher) come from the nearer preset.
function blendPresets(skill) {
  const lo = Math.min(1, Math.floor(skill));
  const t = skill - lo;
  const a = DIFFICULTY_PRESETS[SKILL_NAMES[lo]];
  const b = DIFFICULTY_PRESETS[SKILL_NAMES[lo + 1]];
  if (t <= 0) return a;
  if (t >= 1) return b;
  const mix = (x, y) => x + (y - x) * t;
  const num = v => (v === true ? 1 : (Number(v) || 0));
  const near = t < 0.5 ? a : b;
  return {
    name: near.name,
    label: near.label,
    aimSpreadDeg: mix(a.aimSpreadDeg, b.aimSpreadDeg),
    powerNoise: mix(a.powerNoise, b.powerNoise),
    overshootM: [mix(a.overshootM[0], b.overshootM[0]), mix(a.overshootM[1], b.overshootM[1])],
    mistakeChance: mix(a.mistakeChance, b.mistakeChance),
    spinChance: mix(a.spinChance, b.spinChance),
    punisher: near.punisher,
    edgeAim: mix(a.edgeAim, b.edgeAim),
    selfPreserve: mix(num(a.selfPreserve), num(b.selfPreserve)),
    koChance: mix(a.koChance, b.koChance),
    contactKeep: mix(a.contactKeep, b.contactKeep),
    koMinCross: mix(a.koMinCross ?? 0, b.koMinCross ?? 0),
    obstacleAware: mix(a.obstacleAware ?? 1, b.obstacleAware ?? 1),
    thinkMs: Math.round(mix(a.thinkMs, b.thinkMs))
  };
}

export class PCOpponentController {
  constructor(options = {}) {
    this.difficulty = options.difficulty || 'normal';
    this.stageScale = 1.0;
    this.skill = null;      // in-between level (setSkill); null = use the named preset
    this._blend = null;
    this.isThinking = false;
    this._thinkTimer = null;
    this.lastShotData = null;
  }

  cancelTurn() {
    if (this._thinkTimer) {
      clearTimeout(this._thinkTimer);
      this._thinkTimer = null;
    }
    this.isThinking = false;
  }

  setStageScale(stageId) {
    if (stageId == null || !Number.isFinite(Number(stageId))) {
      this.stageScale = 1.0;
    } else {
      // Story uses 1-11; Arcade PRO DESK (levels 21-40) goes up to 14 for a slightly sharper aim
      const id = Math.max(1, Math.min(14, Number(stageId)));
      this.stageScale = 1.12 - 0.024 * (id - 1);
    }
    return this.stageScale;
  }

  setDifficulty(mode) {
    if (DIFFICULTY_PRESETS[mode]) {
      this.difficulty = mode;
      // a named level drops any in-between skill (setSkill) set for the last match
      this.skill = null;
      this._blend = null;
      return true;
    }
    return false;
  }

  // In-between bot level (user-approved change, Step 0-C B): 0 = Easy, 1 = Normal, 2 = Hard, and any
  // value between them mixes the two neighbouring presets (e.g. 0.5 = halfway from Easy to Normal).
  // Used by Arcade and Story so the bot gets harder in small steps instead of jumping a whole preset.
  // this.difficulty follows the nearest named level (spin style, status text).
  setSkill(value) {
    const v = Number(value);
    if (!Number.isFinite(v)) { this.skill = null; this._blend = null; return null; }
    this.skill = Math.max(0, Math.min(2, v));
    this.difficulty = SKILL_NAMES[Math.round(this.skill)];
    this._blend = blendPresets(this.skill);
    return this.skill;
  }

  getSkill() {
    return this.skill == null ? SKILL_NAMES.indexOf(this.difficulty) : this.skill;
  }

  getDifficulty() {
    return this.difficulty;
  }

  getPreset() {
    if (this.skill != null && this._blend) return this._blend;
    return DIFFICULTY_PRESETS[this.difficulty] || DIFFICULTY_PRESETS.normal;
  }

  /**
   * Pure calculation of shot parameters using engine's P1 physics helpers.
   * Returns { direction, power, spinOffset }.
   */
  calculateShot(pPos, oPos, oQuat, engine, deskDims) {
    const preset = this.getPreset();
    const botPen = engine.opponentPen;
    const botConfig = botPen.config;
    const halfW = deskDims.width / 2;
    const halfL = deskDims.length / 2;

    const toPlayer = new THREE.Vector3(pPos.x - oPos.x, 0, pPos.z - oPos.z);
    const distanceToTarget = toPlayer.length();

    // 1. Punisher & Tactical Edge Aim
    let aimOffsetX = 0;
    let aimOffsetZ = 0;
    let punisherBoost = false;

    const distToWest = Math.abs(pPos.x - (-halfW));
    const distToEast = Math.abs(halfW - pPos.x);
    const distToNorth = Math.abs(pPos.z - (-halfL));
    const distToSouth = Math.abs(halfL - pPos.z);
    const minEdgeDist = Math.min(distToWest, distToEast, distToNorth, distToSouth);

    if (preset.punisher === 'on' && distanceToTarget <= 0.28) {
      const edgeOffset = preset.edgeAim;
      if (minEdgeDist === distToWest) aimOffsetX = -edgeOffset;
      else if (minEdgeDist === distToEast) aimOffsetX = edgeOffset;
      else if (minEdgeDist === distToNorth) aimOffsetZ = -edgeOffset;
      else aimOffsetZ = edgeOffset;
      punisherBoost = true;
    } else if (preset.punisher === 'soft' && minEdgeDist <= 0.12) {
      const edgeOffset = preset.edgeAim;
      if (minEdgeDist === distToWest) aimOffsetX = -edgeOffset;
      else if (minEdgeDist === distToEast) aimOffsetX = edgeOffset;
      else if (minEdgeDist === distToNorth) aimOffsetZ = -edgeOffset;
      else aimOffsetZ = edgeOffset;
    } else if (preset.edgeAim > 0 && minEdgeDist <= 0.15) {
      if (distToWest < distToEast && distToWest <= 0.15) aimOffsetX = -preset.edgeAim;
      else if (distToEast <= 0.15) aimOffsetX = preset.edgeAim;
    }

    // Edge aim is a fixed sideways offset in metres. At close range that becomes a huge angle and the
    // bot misses the player completely and slides off the desk, so: no offset under 10 cm, and never
    // more than 8 degrees of turn away from the player's centre.
    const offLen = Math.hypot(aimOffsetX, aimOffsetZ);
    if (offLen > 0) {
      const maxOff = distanceToTarget < 0.10 ? 0 : distanceToTarget * Math.tan(8 * Math.PI / 180);
      if (offLen > maxOff) {
        const k = maxOff / offLen;
        aimOffsetX *= k;
        aimOffsetZ *= k;
      }
    }

    const targetPos = new THREE.Vector3(pPos.x + aimOffsetX, oPos.y, pPos.z + aimOffsetZ);
    const dir = new THREE.Vector3(targetPos.x - oPos.x, 0, targetPos.z - oPos.z);
    if (dir.lengthSq() < 1e-8) dir.set(0, 0, 1);
    dir.normalize();

    // Flanking when far (> 0.45m): turn toward desk center (x = 0)
    if (distanceToTarget > 0.45 && !punisherBoost) {
      const flankSign = oPos.x > 0.02 ? -1 : (oPos.x < -0.02 ? 1 : (Math.random() > 0.5 ? 1 : -1));
      const flankRad = flankSign * (12 * Math.PI / 180);
      dir.applyAxisAngle(new THREE.Vector3(0, 1, 0), flankRad);
    }

    const planDir = dir.clone(); // the line the bot believes it is shooting (before its aim error)

    // 2. Angular Aim Spread Error (scaled by stageScale)
    const scale = this.stageScale ?? 1.0;
    const aimSpreadDeg = preset.aimSpreadDeg * scale;
    const powerNoise = preset.powerNoise * scale;
    const mistakeChance = preset.mistakeChance * scale * scale;

    const aimSpreadRad = aimSpreadDeg * Math.PI / 180;
    const aimErrorRad = (Math.random() - 0.5) * 2 * aimSpreadRad;
    dir.applyAxisAngle(new THREE.Vector3(0, 1, 0), aimErrorRad);

    // 3. Power. Same physics model as the engine (Coulomb decel + 1D collision with restitution):
    //    - knockout shot: enough speed that the player slides past its edge (+3 cm), if the bot itself
    //      would stay on the desk after a square hit;
    //    - otherwise a positional shot: travel to the player plus a small overshoot.
    const playerPen = engine.playerPen;
    const mB = botConfig.mass || 0.0122;
    const mP = (playerPen && playerPen.config && playerPen.config.mass) || 0.0122;
    const REST = botConfig.restitution ?? 0.48;
    // Player speed / bot speed at contact. Ideal head-on 1D hit = mB(1+e)/(mB+mP) (~0.74 for equal pens).
    // Measured with the engine's hit assist (main.js, HIT_ASSIST 0.6), 100 strong bot shots at random
    // angles: median 0.46, 75th pct 0.54 = 62% / 73% of ideal. HIT_EFF 0.65 plans for a decent hit.
    const HIT_EFF = 0.65;
    const giveRatio = HIT_EFF * (mB * (1 + REST)) / (mB + mP);
    const decB = engine.penDecel(botPen);
    const decP = playerPen ? engine.penDecel(playerPen) : decB;
    const edgeAlong = (x, z, nx, nz) => {
      let t = Infinity;
      if (nx > 1e-6) t = Math.min(t, (halfW - x) / nx); else if (nx < -1e-6) t = Math.min(t, (-halfW - x) / nx);
      if (nz > 1e-6) t = Math.min(t, (halfL - z) / nz); else if (nz < -1e-6) t = Math.min(t, (-halfL - z) / nz);
      return t;
    };
    const insideDesk = (x, z, margin) => Math.abs(x) <= halfW - margin && Math.abs(z) <= halfL - margin;
    const relX = pPos.x - oPos.x, relZ = pPos.z - oPos.z;

    // Pens are long thin sticks (axis = local Z). How wide each one looks across the shot line depends
    // on its angle: broadside ~ full length, end-on ~ 1 cm. A hit only counts as "solid" (used for the
    // knockout plan and for the after-hit stop estimate) when the line, plus this bot's own aim error,
    // stays well inside that width and the pens are not already lying side by side.
    const crossHalf = (pen, nx, nz) => {
      const r = pen.body.rotation();
      const ax = new THREE.Vector3(0, 0, 1).applyQuaternion(new THREE.Quaternion(r.x, r.y, r.z, r.w));
      const half = ((pen.config && pen.config.length) || 0.146) / 2;
      return half * Math.abs(ax.x * nz - ax.z * nx) + 0.006;
    };
    // Contact distance and "solid hit?" for a shot line (unit vector L)
    const lineInfo = (L) => {
      const along = relX * L.x + relZ * L.z;
      const perp = Math.abs(relX * L.z - relZ * L.x);
      let solid = false;
      if (playerPen && along >= 0.03) {                                  // < 3 cm = side by side / overlapping
        const width = crossHalf(playerPen, L.x, L.z) + crossHalf(botPen, L.x, L.z);
        const aimSlop = along * Math.tan(aimSpreadDeg * Math.PI / 180);
        solid = perp + aimSlop < 0.6 * width;
      }
      return { contactAlong: Math.max(0, along - 0.01), solid };
    };
    // Knockouts are planned on the straight line to the player's centre (edge-aim offsets would turn a
    // solid hit into a glancing one); positional shots keep the aimed line.
    const directDir = new THREE.Vector3(relX, 0, relZ);
    if (directDir.lengthSq() < 1e-8) directDir.copy(planDir); else directDir.normalize();
    const koLine = lineInfo(directDir);
    const posLine = lineInfo(planDir);
    // Where the bot stops for a given power. If the line hits the player before the bot would stop, the
    // bot keeps only part of its leftover slide. Measured with the hit assist (100 strong shots): median
    // 7%, 75th pct 24%, 90th pct 50%. contactKeep picks how much risk the preset takes
    // (Hard 0.18, Normal 0.15, Easy 0.10). Higher values made the knockout
    // safety check refuse nearly every knockout near an edge (the bot slides toward the same edge)..
    const contactKeep = preset.contactKeep ?? 0.30;
    const botStopTravel = (pw, line) => {
      const v0 = engine.flickSpeed(botPen, pw);
      const reach = (v0 * v0) / (2 * decB);
      if (!line.solid || reach <= line.contactAlong) return reach;
      return line.contactAlong + (reach - line.contactAlong) * contactKeep;
    };

    let power;
    let isKnockout = false;
    const contactAlong = koLine.contactAlong;
    const pEdge = edgeAlong(pPos.x, pPos.z, directDir.x, directDir.z);
    // How much the player's pen lies across the knockout line (1 = broadside, 0 = along it). Close-range
    // knockouts on a pen lying along the line slide past it and the bot flies off the desk itself
    // (bench: ~87% bot falls under 0.3, ~2% at 0.85+), so a preset with koMinCross skips those.
    let playerCross = 1;
    if (playerPen) {
      const pr = playerPen.body.rotation();
      const pAx = new THREE.Vector3(0, 0, 1).applyQuaternion(new THREE.Quaternion(pr.x, pr.y, pr.z, pr.w));
      playerCross = Math.abs(pAx.x * directDir.z - pAx.z * directDir.x);
    }
    const koAngleOk = playerCross >= (preset.koMinCross ?? 0);
    if (Number.isFinite(pEdge) && koLine.solid && koAngleOk) {
      const vVictim = Math.sqrt(2 * decP * (pEdge + 0.03));
      const vContact = vVictim / giveRatio;
      const v0 = Math.sqrt(vContact * vContact + 2 * decB * contactAlong);
      let koPower = engine.powerForDistance(botPen, (v0 * v0) / (2 * decB));
      let reachable = engine.flickSpeed(botPen, 1) >= v0;
      if (!reachable) {
        // Not a sure knockout, but a full-power shove that carries the player at least 60% of the way
        // to its edge still builds edge pressure (keeps rounds from stalling in the middle of the desk).
        const vMax = engine.flickSpeed(botPen, 1);
        const vC2 = vMax * vMax - 2 * decB * contactAlong;
        const shove = vC2 > 0 ? Math.pow(giveRatio * Math.sqrt(vC2), 2) / (2 * decP) : 0;
        if (shove >= 0.6 * pEdge) { koPower = 1; reachable = true; }
      }
      const stop = botStopTravel(koPower, koLine);
      const koSafe = insideDesk(oPos.x + directDir.x * stop, oPos.z + directDir.z * stop, 0.06);
      const wantsKO = Math.random() < (preset.koChance ?? 0.7);
      if (reachable && wantsKO && (koSafe || !preset.selfPreserve)) {
        power = Math.min(1, koPower * (1.02 + Math.random() * 0.10));
        isKnockout = true;
        // shoot the straight line (with this bot's own aim error), not the edge-aimed one
        dir.copy(directDir).applyAxisAngle(new THREE.Vector3(0, 1, 0), aimErrorRad);
        planDir.copy(directDir);
      }
    }
    if (!isKnockout) {
      const [oMin, oMax] = preset.overshootM;
      const overshoot = oMin + Math.random() * (oMax - oMin);
      power = engine.powerForDistance(botPen, distanceToTarget + overshoot);
    }

    // Errors are applied to the travel distance, not to power: distance grows ~power^2.5, so ±16% power
    // noise used to mean about ±45% distance and the bot flicked itself off the desk.
    let travelWanted = engine.reachForPower(botPen, power);
    if (Math.random() < mistakeChance) {
      travelWanted *= 0.45 + Math.random() * 0.25;   // human-like occasional weak shot
    }
    travelWanted *= 1 + (Math.random() - 0.5) * 2 * powerNoise;
    power = Math.min(1, Math.max(0.08, engine.powerForDistance(botPen, Math.max(0.02, travelWanted))));

    // 4. Self-Preservation (all 4 desk edges), planned line, collision-aware (see botStopTravel).
    // Knockout shots were already checked above; positional shots are checked here.
    const selfPreserveChance = preset.selfPreserve === true ? 1 : (Number(preset.selfPreserve) || 0);
    if (!isKnockout && selfPreserveChance > 0 && Math.random() < selfPreserveChance) {
      for (let i = 0; i < 10; i++) {
        const travel = botStopTravel(power, posLine);
        if (!insideDesk(oPos.x + planDir.x * travel, oPos.z + planDir.z * travel, 0.06) && power > 0.08) {
          power *= 0.85;
        } else {
          break;
        }
      }
    }

    // 4b. Desk obstacles (Arcade boss levels: engine.deskObstacles = fixed boxes {x, z, rot, hw, hd}).
    // The bot sweeps its own pen (half-width across the line, crossHalf) along the planned line up to where
    // it stops, or to the player if the hit is solid. If a box is in the way it tries the nearest clear
    // line within 45 degrees (less power if needed to stay on the desk); with none clear it plays a short safe shot that stops before the box.
    const obstacles = (engine.deskObstacles || []).filter((o) => o && Number.isFinite(o.hw));
    this.lastObstacleDodge = null;
    if (obstacles.length && Math.random() < (preset.obstacleAware ?? 1)) {
      const firstHit = (L, len) => {
        const r = crossHalf(botPen, L.x, L.z) + 0.004;
        let best = Infinity;
        for (const o of obstacles) {
          const c = Math.cos(o.rot || 0), sn = Math.sin(o.rot || 0);
          const dx = oPos.x - o.x, dz = oPos.z - o.z;
          // world -> box frame (inverse of a THREE rotation.y = rot)
          const px = dx * c - dz * sn, pz = dx * sn + dz * c;
          const lx = L.x * c - L.z * sn, lz = L.x * sn + L.z * c;
          const ex = o.hw + r, ez = o.hd + r;
          let t0 = 0, t1 = len, hit = true;
          for (const [p, d, e] of [[px, lx, ex], [pz, lz, ez]]) {
            if (Math.abs(d) < 1e-9) { if (Math.abs(p) > e) { hit = false; break; } continue; }
            let a = (-e - p) / d, b = (e - p) / d;
            if (a > b) { const tmp = a; a = b; b = tmp; }
            t0 = Math.max(t0, a); t1 = Math.min(t1, b);
            if (t0 > t1) { hit = false; break; }
          }
          if (hit) best = Math.min(best, t0);
        }
        return best;
      };
      const pathLen = (L, pw) => {
        const info = lineInfo(L);
        const travel = botStopTravel(pw, info);
        return info.solid ? Math.min(travel, info.contactAlong + 0.01) : travel;
      };
      if (Number.isFinite(firstHit(planDir, pathLen(planDir, power)))) {
        const up = new THREE.Vector3(0, 1, 0);
        let chosen = null, chosenPower = power;
        // small turns first (still aimed at the player), then wider repositioning lines up to 45 degrees;
        // a wide line that would run off the desk is tried again with less power
        for (let deg = 3; deg <= 45 && !chosen; deg += 3) {
          for (const sgn of (Math.random() < 0.5 ? [1, -1] : [-1, 1])) {
            const L = planDir.clone().applyAxisAngle(up, sgn * deg * Math.PI / 180);
            let pw = power;
            for (let k = 0; k < 8; k++) {
              const travel = botStopTravel(pw, lineInfo(L));
              if (insideDesk(oPos.x + L.x * travel, oPos.z + L.z * travel, 0.06)) break;
              pw *= 0.85;
            }
            if (pw > 0.08 && !Number.isFinite(firstHit(L, pathLen(L, pw)))) { chosen = L; chosenPower = pw; break; }
          }
        }
        if (chosen) {
          planDir.copy(chosen);
          power = chosenPower;
          isKnockout = isKnockout && lineInfo(chosen).solid;
        } else {
          // no clear line: creep up and stop ~2 cm before the first box
          const tHit = firstHit(planDir, 2);
          power = Math.max(0.08, engine.powerForDistance(botPen, Math.max(0.02, tHit - 0.02)));
          isKnockout = false;
        }
        dir.copy(planDir).applyAxisAngle(up, aimErrorRad);
        this.lastObstacleDodge = chosen ? 'turn' : 'creep';
      }
    }

    // 5. Spin: the bot flicks from off the pen's centre like a player does, so its pen always turns.
    // Knockout shots get only a light spin (a hard spin turns the pen and makes the contact glance);
    // other shots get a medium spin, or the strong cut-shot spin (spinChance / punisher) as before.
    const penHalfLen = (botConfig.length || 0.146) / 2;
    let spinMult;
    if (isKnockout) {
      spinMult = 0.15 + Math.random() * 0.10;
    } else if (punisherBoost ? Math.random() < 0.75 : Math.random() < preset.spinChance) {
      spinMult = (this.difficulty === 'hard' || punisherBoost) ? 0.75 : 0.45;
    } else {
      spinMult = 0.25 + Math.random() * 0.15;
    }
    const spinOffset = (Math.random() > 0.5 ? 1 : -1) * penHalfLen * spinMult;

    const shotData = {
      direction: { x: dir.x, y: 0, z: dir.z },
      power,
      spinOffset,
      isKnockout
    };
    this.lastShotData = shotData;
    return shotData;
  }

  /**
   * Schedules and executes the bot turn with preset contemplation pause
   */
  scheduleTurn(engine, onExecute) {
    if (this.isThinking) return;
    this.isThinking = true;

    const preset = this.getPreset();
    if (engine.statusMsgEl) {
      engine.statusMsgEl.innerText = `🤔 Opponent (${preset.name}) soch raha hai...`;
    }

    const tryExecute = () => {
      if (!this.isThinking) return;
      const isPaused = window.hudController && typeof window.hudController.isPaused === 'function' && window.hudController.isPaused();
      if (isPaused) {
        this._thinkTimer = setTimeout(tryExecute, 300);
        return;
      }
      this._thinkTimer = null;
      this.isThinking = false;
      if (
        engine.rules.mode === 'bot' &&
        engine.rules.activeTurn === 'opponent' &&
        !engine.isSimulating &&
        engine.opponentPen &&
        !engine.opponentPen.isFallen &&
        !engine.rules.matchOver
      ) {
        this.executeShot(engine);
        if (onExecute) onExecute();
      }
    };

    this._thinkTimer = setTimeout(tryExecute, preset.thinkMs);
  }

  executeShot(engine) {
    const pPos = engine.playerPen.body.translation();
    const oPos = engine.opponentPen.body.translation();
    const oRot = engine.opponentPen.body.rotation();

    const deskDims = { width: engine.deskW || 0.70, length: engine.deskL || 1.00 }; // small-desk Story twist
    const shot = this.calculateShot(pPos, oPos, oRot, engine, deskDims);

    const impulseMag = engine.flickImpulse(engine.opponentPen, shot.power);
    const impulse = new RAPIER.Vector3(
      shot.direction.x * impulseMag,
      0.0,
      shot.direction.z * impulseMag
    );

    const oQuatObj = new THREE.Quaternion(oRot.x, oRot.y, oRot.z, oRot.w);
    const flickPtWorld = new THREE.Vector3(0, 0, shot.spinOffset)
      .applyQuaternion(oQuatObj)
      .add(new THREE.Vector3(oPos.x, oPos.y, oPos.z));
    const flickPt = new RAPIER.Vector3(flickPtWorld.x, flickPtWorld.y, flickPtWorld.z);

    engine.opponentPen.body.applyImpulseAtPoint(impulse, flickPt, true);

    const shotMsg = this.difficulty === 'easy'
      ? "Opponent ka halka shot (Easy)!"
      : (this.difficulty === 'normal' ? "Opponent ka balanced shot (Normal)!" : "⚡ Opponent ka aggressive spin shot (Hard)!");

    if (engine.statusMsgEl) engine.statusMsgEl.innerText = shotMsg;
  }
}
