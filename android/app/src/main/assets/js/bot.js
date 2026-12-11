/**
 * js/bot.js - Mathematical PCOpponentController
 * Calibrated against P1-P3 Coulomb table & Rapier collision physics.
 */

import * as THREE from 'three';
import RAPIER from 'rapier';

export const DIFFICULTY_PRESETS = {
  easy: {
    name: 'Easy (Aasan)',
    aimSpreadDeg: 14,
    powerNoise: 0.28,
    overshootM: [0.10, 0.20],
    mistakeChance: 0.22,
    spinChance: 0.10,
    punisher: 'off',
    edgeAim: 0,
    selfPreserve: false,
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
    thinkMs: 800,
    label: 'Hard Mode'
  }
};

export class PCOpponentController {
  constructor(options = {}) {
    this.difficulty = options.difficulty || 'normal';
    this.stageScale = 1.0;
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
      const id = Math.max(1, Math.min(11, Number(stageId)));
      this.stageScale = 1.12 - 0.024 * (id - 1);
    }
    return this.stageScale;
  }

  setDifficulty(mode) {
    if (DIFFICULTY_PRESETS[mode]) {
      this.difficulty = mode;
      return true;
    }
    return false;
  }

  getDifficulty() {
    return this.difficulty;
  }

  getPreset() {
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

    // 2. Angular Aim Spread Error (scaled by stageScale)
    const scale = this.stageScale ?? 1.0;
    const aimSpreadDeg = preset.aimSpreadDeg * scale;
    const powerNoise = preset.powerNoise * scale;
    const mistakeChance = preset.mistakeChance * scale * scale;

    const aimSpreadRad = aimSpreadDeg * Math.PI / 180;
    const aimErrorRad = (Math.random() - 0.5) * 2 * aimSpreadRad;
    dir.applyAxisAngle(new THREE.Vector3(0, 1, 0), aimErrorRad);

    // 3. Power from P1 engine helper
    const [oMin, oMax] = preset.overshootM;
    const overshoot = oMin + Math.random() * (oMax - oMin);
    const wantedDistance = distanceToTarget + overshoot;
    let power = engine.powerForDistance(botPen, wantedDistance);

    if (punisherBoost) {
      power = Math.min(1, power * 1.20);
    }

    // Human-like occasional weak mistake shot
    if (Math.random() < mistakeChance) {
      power *= 0.5 + Math.random() * 0.2;
    }

    // Power noise
    power *= 1 + (Math.random() - 0.5) * 2 * powerNoise;
    power = Math.min(1, Math.max(0.08, power));

    // 4. Self-Preservation (all 4 desk edges)
    if (preset.selfPreserve) {
      for (let i = 0; i < 6; i++) {
        const reach = Math.max(0, engine.reachForPower(botPen, power) - 0.08);
        const endX = oPos.x + dir.x * reach;
        const endZ = oPos.z + dir.z * reach;
        if ((Math.abs(endX) > halfW - 0.06 || Math.abs(endZ) > halfL - 0.06) && power > 0.12) {
          power *= 0.85;
        } else {
          break;
        }
      }
    }

    // 5. Spin Cut-Shot vs Direct Strike Point
    const useSpin = punisherBoost ? Math.random() < 0.75 : Math.random() < preset.spinChance;
    const penHalfLen = (botConfig.length || 0.146) / 2;
    let spinOffset = 0;
    if (useSpin) {
      const spinMult = (this.difficulty === 'hard' || punisherBoost) ? 0.75 : 0.45;
      spinOffset = (Math.random() > 0.5 ? 1 : -1) * penHalfLen * spinMult;
    }

    const shotData = {
      direction: { x: dir.x, y: 0, z: dir.z },
      power,
      spinOffset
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

    const deskDims = { width: 0.70, length: 1.00 };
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
