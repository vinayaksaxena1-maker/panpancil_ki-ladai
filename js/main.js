import * as THREE from 'three';
import RAPIER from 'rapier';
// The 5 arenas (js/arena/): createDeskMesh/updateBlackboardDisplay come from arena_game.js, which re-exports desk.js
import { createDeskMesh, updateBlackboardDisplay, createDeskObstacleMesh, DESK_OBSTACLE_SIZES, attachArena, switchArenaForMode, updateArena, applyCameraView, startMatchIntro, shakeCamera, spawnSparks } from './arena/arena_game.js?v=tb1';
import { PEN_CONFIGS, createPenMesh, applyPenSkin } from './pens.js?v=skin1';
import { synth } from './sound.js?v=s6';
import { ProgressionEngine, CAMPAIGN_STAGES, BADGES, LEVELS } from './progression.js?v=fd1';
import { storage } from './storage.js?v=st3';
import { MatchRules, MatchState } from './rules.js?v=c2';
import { PCOpponentController } from './bot.js?v=a40';

// Table dimensions (meters) - Vertical Student Duel Desk (0.70m x 1.00m)
const DESK_WIDTH = 0.70;      // 70 cm width (X-axis, East-West)
const DESK_LENGTH = 1.00;     // 100 cm length (Z-axis, North-South, Vertical)
const DESK_THICKNESS = 0.030; // 3 cm thickness

// Authentic baseline physics
const GRAVITY = -9.81;
const DESK_RESTITUTION = 0.10;
const PEN_ANGULAR_DAMPING = 0.80;
const PEN_RESTITUTION = 0.48; // Realistic rigid plastic collision (solid momentum transfer, prevents 1-hit center blast)

// One table model: Coulomb sliding friction, tuned by benchmark
const TABLE_MU = 0.29;            // table roughness (tuned to glide & reach targets)
const AIR_DAMPING = 0.08;         // Rapier linearDamping (tiny, just numeric stability)
const REF_PEN_MASS = 0.0122;      // Reynolds 045 = reference pen
const V_REF_MAX = 2.48;           // m/s at 100% power for the reference pen
const V_MIN_FLICK = 0.22;         // m/s at the smallest pull (just past the dead zone)
const POWER_CURVE = 1.25;         // speed = Vmin + (Vmax - Vmin) * power^POWER_CURVE
const MASS_SPEED_EXP = 0.27;      // lighter pen = faster: v *= (REF_PEN_MASS / mass)^0.27
const GRIP_EXP = 0.5;             // decel *= (pen.friction / 0.35)^0.5

// Hit assist (pen-on-pen). Rapier's thin-stick contacts are mostly off-centre: the victim got a median
// 32% of the attacker's speed (ideal head-on 1D hit: mA(1+e)/(mA+mV) = 74% for equal pens) and the
// attacker's mass barely mattered. After a new contact we close HIT_ASSIST of the gap between what
// Rapier gave and the ideal 1D result, scaled by how head-on the hit was (cos angle). Never more than
// the ideal physical hit, momentum is taken from the attacker, so a heavier attacker shoves harder.
const HIT_ASSIST = 0.6;
const HIT_MIN_APPROACH = 0.15;    // m/s: slower touches are left to Rapier alone

// Tactical Spawn Positions (Z = ±0.40m, 80cm runway, 10cm border buffer)
const SPAWN_Z_PLAYER = 0.40;
const SPAWN_Z_OPPONENT = -0.40;

// Story stage twists (stage-variety plan, Phase C-lite). Stages 1-3 stay normal.
// friction = multiplier on desk sliding decel; timer = round clock in seconds; boss = heavier, faster rival pen.
// Obstacles sit beside the straight line between the two spawn points (same layouts as Arcade boss desks 5 / 10).
const BOSS_MASS_MUL = 1.30;                                   // boss pen is 30% heavier (harder to knock off)
const BOSS_SPEED_MUL = 1.08 * Math.pow(BOSS_MASS_MUL, 0.27);  // ...and still flicks 8% faster than its normal self
const SMALL_DESK_SCALE = 0.85;                                // small desk = 15% smaller each way
const STAGE_TWISTS = {
  3:  { id: 'small', deskScale: SMALL_DESK_SCALE },
  4:  { id: 'boss', boss: true },
  5:  { id: 'slippery', friction: 0.6 },
  6:  { id: 'obstacle', obstacles: [{ kind: 'eraser', x: 0.20, z: 0.0, rot: 0.35 }] },
  7:  { id: 'speed', timer: 60 },
  8:  { id: 'double_flick', bonusFlick: 'opponent' },          // rival flicks twice in a row, once per round
  9:  { id: 'sticky', friction: 1.25 },  // 1.5 was too much: full power then fell short of the 0.80 m spawn gap
  10: { id: 'obstacles2', obstacles: [{ kind: 'eraser', x: -0.20, z: 0.06, rot: -0.3 }, { kind: 'eraser', x: 0.20, z: -0.06, rot: 0.3 }] },
  11: { id: 'final_boss', boss: true, deskScale: SMALL_DESK_SCALE, forceHard: true }
};

// Dynamic Random Offset: (Math.random() - 0.5) * DESK_WIDTH * 0.22 (3 to 7 cm natural slight angle)
function getRandomSpawnOffsetX() {
  return (Math.random() - 0.5) * DESK_WIDTH * 0.22;
}

// Input & flick parameters (Calibrated mass-velocity impulse scaling)
const DEAD_ZONE_PX = 10;
const MAX_DRAG_PX = 115; // Natural ergonomic mobile touch drag distance

// Settle thresholds
const SETTLE_LIN_VEL = 0.015;
const SETTLE_ANG_VEL = 0.15;

class GameEngine {
  constructor() {
    this.container = document.getElementById('canvas-container');
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.world = null;

    // Entities
    this.playerPen = null;
    this.opponentPen = null;
    this.deskMesh = null;
    // Live desk size (small-desk Story twist scales it; setDeskScale)
    this.deskScale = 1;
    this.deskW = DESK_WIDTH;
    this.deskL = DESK_LENGTH;
    this.spawnZPlayer = SPAWN_Z_PLAYER;
    this.spawnZOpponent = SPAWN_Z_OPPONENT;

    // Flick Interaction State
    this.isDragging = false;
    this.activeFlickZone = 'cap';
    this.flickAnchorPoint = new THREE.Vector3();
    this.dragStart = new THREE.Vector2();
    this.dragCurrent = new THREE.Vector2();
    this.smoothedDrag = new THREE.Vector2();
    this.isSimulating = false;
    this.stableStartTime = 0;

    // Phase 2 Step 2.5: Offline LocalStorage Persistence & Hydration
    this.storage = storage;
    const savedState = this.storage.load();

    // Hydrate progression engine from persistent storage
    this.progression = new ProgressionEngine(savedState.progression);

    // One-time fix (audit E6 #7): before 2026-12-12 IRON_DEFENSE ("Iron Wall") was given on EVERY win,
    // because main.js never told progression whether the player's pen fell. The old saves can't tell a
    // real Iron Wall from a wrong one, so it is taken back once; one clean win (pen never falls) earns it again.
    try {
      const MIG_KEY = 'penfight_migrations_v1';
      const mig = JSON.parse(localStorage.getItem(MIG_KEY) || '{}');
      if (!mig.ironWallReset) {
        if (this.progression.unlockedBadges && this.progression.unlockedBadges.delete('IRON_DEFENSE')) {
          this.storage.save({ progression: this.progression.getState() });
        }
        mig.ironWallReset = '2026-12-12';
        localStorage.setItem(MIG_KEY, JSON.stringify(mig));
      }
    } catch (e) {}

    // Hydrate pen configs
    this.playerPenConfigKey = savedState.profile.selectedPlayerPen || 'reynolds045';
    this.opponentPenConfigKey = savedState.profile.selectedOpponentPen || 'trimax';

    // Hydrate game mode & difficulty
    const initialMode = savedState.settings.mode || 'bot';
    const initialDiff = savedState.settings.difficulty || 'normal';
    // Keep the engine's difficulty in step with the bot, so stars/XP use the real difficulty after a restart
    this.difficulty = initialDiff;

    // Phase 2 Step 2.2: Mathematical Bot AI Controller
    this.botAI = new PCOpponentController({ difficulty: initialDiff, thinkTimeMs: 800, deskFriction: TABLE_MU });

    // Phase 2 Step 2.1: Match Loop & Turn State Machine
    this.rules = new MatchRules({
      targetWins: 3, // Best of 5 (First to 3 wins)
      mode: initialMode,
      onScoreUpdate: (pScore, oScore, round) => {
        if (window.hudController && !this.rules.matchOver) {
          window.hudController.updateScore(pScore, oScore, this.rules.targetWins || 3);
        }
      }
    });
    this.rules.startMatch(initialMode);
    this.resetMatchStats();

    // Phase 1 Pure Physics Sandbox State
    this.collisionSoundCooldown = false;
    this.currentStageId = (savedState.progression && savedState.progression.currentStageId) || 1;
    this.playerUsedSpin = false;

    // 3D Raycasting
    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2();
    this.aimArrow = null;

    // 120 Hz Fixed Timestep Accumulator & Interpolation State
    this.lastTime = 0;
    this.accumulator = 0;
    this.fixedTimeStep = 1 / 120;
    this.simElapsed = 0;
    this.stableStartSimTime = 0;
    this._settlingStarted = false;
    this._timers = new Set();
  }

  _later(fn, ms) {
    const id = setTimeout(() => {
      this._timers.delete(id);
      fn();
    }, ms);
    this._timers.add(id);
    return id;
  }

  clearTimers() {
    for (const id of this._timers) clearTimeout(id);
    this._timers.clear();
    if (this.botAI && typeof this.botAI.cancelTurn === 'function') {
      this.botAI.cancelTurn();
    }
  }

  disposePenMesh(mesh) {
    if (!mesh) return;
    mesh.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        for (const m of mats) {
          for (const key of Object.keys(m)) {
            const val = m[key];
            if (val && val.isTexture) val.dispose();
          }
          m.dispose();
        }
      }
    });
  }

  async init() {
    // 1. Initialize Rapier WASM (120 Hz deterministic physics)
    await RAPIER.init();
    const gravity = new RAPIER.Vector3(0.0, GRAVITY, 0.0);
    this.world = new RAPIER.World(gravity);
    this.world.timestep = 1 / 120;

    // 2. Setup Three.js Scene
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xd8ceb4); // Warm classroom lime-plaster cream
    this.scene.fog = new THREE.FogExp2(0xe4dac2, 0.045); // Atmospheric classroom depth

    // Warm sunlit ambient bounce
    const ambientLight = new THREE.AmbientLight(0xfff3dc, 1.25);
    this.scene.add(ambientLight);

    // Warm fill hemisphere light (preserves rich shadow side detail on pens)
    const hemiLight = new THREE.HemisphereLight(0xfff8eb, 0x6e583f, 0.40);
    this.scene.add(hemiLight);

    // Warm afternoon sunlight streaming from left classroom window
    const deskLight = new THREE.DirectionalLight(0xfff1d6, 2.60);
    deskLight.position.set(-1.6, 2.2, 0.2);
    deskLight.castShadow = true;
    deskLight.shadow.mapSize.width = 2048;
    deskLight.shadow.mapSize.height = 2048;
    deskLight.shadow.camera.near = 0.5;
    deskLight.shadow.camera.far = 5;
    deskLight.shadow.camera.left = -1.5;
    deskLight.shadow.camera.right = 1.5;
    deskLight.shadow.camera.top = 2.0;
    deskLight.shadow.camera.bottom = -2.0;
    deskLight.shadow.bias = -0.0004;
    this.scene.add(deskLight);

    // 3. Perspective Camera (Exact penfight.xyz elevated framing)
    this.camera = new THREE.PerspectiveCamera(54, window.innerWidth / window.innerHeight, 0.05, 20);
    this.updateCameraView();

    // 4. WebGL Renderer with High DPR + MSAA + ACES Filmic Tone Mapping
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    // Phones (touch screens) render at pixel ratio 1: at 2 a 1080p phone draws ~4x the pixels and the game
    // ran at ~23 fps on a Redmi Note 6 Pro / Galaxy A30 (50-60 fps at 1). Others keep up to 2.
    // ?pr=<0.5..2> overrides it for phone speed tests.
    const prParam = parseFloat(new URLSearchParams(location.search).get('pr'));
    const isTouch = typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
    const prCap = Number.isFinite(prParam) ? Math.max(0.5, Math.min(2, prParam)) : (isTouch ? 1 : 2);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, prCap));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.container.appendChild(this.renderer.domElement);

    // 5. Central Desk & Classroom Environment
    this.deskMesh = createDeskMesh(DESK_WIDTH, DESK_LENGTH, DESK_THICKNESS);
    this.scene.add(this.deskMesh);
    // Arena lighting replaces the lights above (they are removed), plus its background, fog and tone mapping
    attachArena(this);

    // Rapier desk collider
    const deskBodyDesc = RAPIER.RigidBodyDesc.fixed().setTranslation(0, -DESK_THICKNESS / 2, 0);
    const deskBody = this.world.createRigidBody(deskBodyDesc);
    const deskColliderDesc = RAPIER.ColliderDesc.cuboid(DESK_WIDTH / 2, DESK_THICKNESS / 2, DESK_LENGTH / 2)
      .setFriction(0.05)
      .setRestitution(DESK_RESTITUTION);
    this.deskCollider = this.world.createCollider(deskColliderDesc, deskBody);

    // 6. Spawn 2 Pens FLAT HORIZONTALLY (East-West widthwise across desk, ~70cm runway)
    // 6. Spawn 2 Pens FLAT HORIZONTALLY (East-West widthwise across desk, ~70cm runway)
    const pConfig = PEN_CONFIGS[this.playerPenConfigKey] || PEN_CONFIGS.reynolds045;
    const oConfig = PEN_CONFIGS[this.opponentPenConfigKey] || PEN_CONFIGS.trimax;

    this.playerPen = this.spawnPen(
      pConfig, 
      new THREE.Vector3(getRandomSpawnOffsetX(), pConfig.radius, this.spawnZPlayer), 
      Math.PI / 2
    );

    this.opponentPen = this.spawnPen(
      oConfig, 
      new THREE.Vector3(getRandomSpawnOffsetX(), oConfig.radius, this.spawnZOpponent), 
      Math.PI / 2
    );
    this.deskObstacles = [];
    this.stageTwist = null;
    this.deskFrictionScale = 1;
    this.turnTimeSec = 165;
    this.applyPlayerSkin();

    // 7. Aim Arrow Helper
    const dir = new THREE.Vector3(0, 0, -1);
    this.aimArrow = new THREE.ArrowHelper(dir, new THREE.Vector3(0, 0, 0), 0.1, 0xf2c75c, 0.04, 0.03);
    this.aimArrow.visible = false;
    this.scene.add(this.aimArrow);

    // Aim guide (js/extras.js decides when it is on): dashed line from the pen along the aim,
    // as long as the expected slide for the current pull, plus a small ring where it should stop.
    {
      const g = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(0, 0, -0.1)]);
      this.aimGuide = new THREE.Line(g, new THREE.LineDashedMaterial({ color: 0xfdf0d5, dashSize: 0.012, gapSize: 0.01, transparent: true, opacity: 0.85, depthTest: false }));
      this.aimGuide.renderOrder = 10;
      this.aimGuide.visible = false;
      this.scene.add(this.aimGuide);
      this.aimGuideEnd = new THREE.Mesh(
        new THREE.RingGeometry(0.012, 0.018, 24),
        new THREE.MeshBasicMaterial({ color: 0xffb703, transparent: true, opacity: 0.9, depthTest: false, side: THREE.DoubleSide })
      );
      this.aimGuideEnd.rotation.x = -Math.PI / 2;
      this.aimGuideEnd.renderOrder = 11;
      this.aimGuideEnd.visible = false;
      this.scene.add(this.aimGuideEnd);
    }

    // 8. Event Listeners & Natural Touch Controls
    window.addEventListener('resize', () => this.onWindowResize());
    window.addEventListener('keydown', (e) => {
      if (e.code === 'KeyR' && !this.isSimulating && !this.rules.matchOver) {
        this.resetRound();
      }
    });
    this.setupNaturalTouchControls();

    // Sync UI controls with persistent storage state
    this.syncUIWithStorage();

    // Start 120 Hz render loop
    this.animate();
  }

  // Classic (default) = the old camera, exactly; Real and Top from Settings / the HUD button (js/arena/arena_game.js)
  updateCameraView() {
    applyCameraView(this.camera);
  }

  syncUIWithStorage() {
    // Internal state synced with persistent local storage
  }

  setDifficulty(mode) {
    if (!['easy', 'normal', 'hard'].includes(mode)) return;
    this.difficulty = mode;
    this.botAI.setDifficulty(mode);
    this.storage.save({ settings: { difficulty: mode } });
  }

  // Per-match facts for the badges that need them (audit E6 #7): SWIFT_FINISH, EDGE_SURVIVOR, IRON_DEFENSE
  resetMatchStats() {
    this.matchStats = { flicks: 0, playerFell: false, clutchEdge: false };
  }

  matchStatsForProgression() {
    const st = this.matchStats || { flicks: 0, playerFell: false, clutchEdge: false };
    return {
      totalFlicks: st.flicks > 0 ? st.flicks : 99,
      clutchEdgeSurvived: !!st.clutchEdge,
      playerFellAnyRound: !!st.playerFell
    };
  }

  setGameMode(mode) {
    if (!['bot', 'pass_and_play'].includes(mode)) return;
    this.clearTimers();
    // Story's stage limit on the bot (Step 0-B) applies only when launchStageMatch sets this again
    this.storyMatch = false;
    // A new match: the arena for this Story stage, or the next one in the A-E rotation (other modes)
    switchArenaForMode(this, mode);
    this.playerUsedSpin = false;
    this.rules.startMatch(mode);
    this.resetMatchStats();
    this.storage.save({ settings: { mode: mode } });

    updateBlackboardDisplay(mode === 'pass_and_play' ? "PASS & PLAY (2P)" : "VS BOT DUEL");
    this.resetRound();
    // after resetRound(): its clearTimers() would cancel this blackboard clear
    this._later(() => updateBlackboardDisplay(null), 1500);
    this.updateTurnBadge();
    // Match intro (if on): flies around the arena; flick, turn timer and the bot's first shot wait for it
    startMatchIntro(this);
  }

  spawnPen(config, pos, rotY) {
    const mesh = createPenMesh(config);
    this.scene.add(mesh);

    const bodyDesc = RAPIER.RigidBodyDesc.dynamic()
      .setTranslation(pos.x, pos.y, pos.z)
      .setLinearDamping(AIR_DAMPING)
      .setAngularDamping(config.angularDamping || PEN_ANGULAR_DAMPING)
      .setCcdEnabled(true);

    const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), rotY);
    bodyDesc.setRotation({ x: q.x, y: q.y, z: q.z, w: q.w });

    const body = this.world.createRigidBody(bodyDesc);

    const halfLen = config.length / 2;
    const colliderDesc = RAPIER.ColliderDesc.cuboid(config.radius, config.radius, halfLen)
      .setMass(config.mass)
      .setFriction(0.05)
      .setRestitution(config.restitution ?? PEN_RESTITUTION); // 0.48 Balanced Deflection Elasticity (realistic glancing hits, no rocket launch)

    const collider = this.world.createCollider(colliderDesc, body);

    const pPos = new THREE.Vector3(pos.x, pos.y, pos.z);
    return {
      config,
      mesh,
      body,
      collider,
      isFallen: false,
      initialPos: pos.clone(),
      initialRotY: rotY,
      prevPos: pPos.clone(),
      prevQuat: q.clone(),
      currPos: pPos.clone(),
      currQuat: q.clone()
    };
  }

  setupNaturalTouchControls() {
    const getIntersectionPoint = (e) => {
      this.mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      this.mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
      this.raycaster.setFromCamera(this.mouse, this.camera);
      const deskPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
      const target = new THREE.Vector3();
      this.raycaster.ray.intersectPlane(deskPlane, target);
      return target;
    };

    const onPointerDown = (e) => {
      // Hide First-Shot Visual Finger Guide on user tap/aim
      const firstShotHint = document.getElementById('hud-first-shot-hint');
      if (firstShotHint && firstShotHint.style.display !== 'none') {
        firstShotHint.style.display = 'none';
      }

      if (this.isSimulating) return;
      if (window.hudController && typeof window.hudController.isPaused === 'function' && window.hudController.isPaused()) return;

      // Strict Turn & Input Lock: Determine active side ('player' or 'opponent')
      const activeSide = this.rules.activeTurn;
      if (!this.rules.isInteractionAllowed(activeSide)) return;

      const hit = getIntersectionPoint(e);
      if (!hit) return;

      const activePen = activeSide === 'player' ? this.playerPen : this.opponentPen;
      if (!activePen || !activePen.body || activePen.isFallen) return;

      const pPos = activePen.body.translation();
      const pRot = activePen.body.rotation();
      const penQuat = new THREE.Quaternion(pRot.x, pRot.y, pRot.z, pRot.w);
      const halfLen = activePen.config.length / 2;

      // Real 3D endpoints in world space
      const capLocal = new THREE.Vector3(0, 0, halfLen * 0.85).applyQuaternion(penQuat);
      const nibLocal = new THREE.Vector3(0, 0, -halfLen * 0.85).applyQuaternion(penQuat);

      const capWorld = new THREE.Vector3(pPos.x, pPos.y, pPos.z).add(capLocal);
      const nibWorld = new THREE.Vector3(pPos.x, pPos.y, pPos.z).add(nibLocal);

      const distToCap = hit.distanceTo(capWorld);
      const distToNib = hit.distanceTo(nibWorld);

      // Strict proximity check: Must touch the ACTIVE player's pen endpoint
      if (Math.min(distToCap, distToNib) > 0.35) {
        return; // Touched away from active pen (or touched wrong player's pen)
      }

      this.activeFlickSide = activeSide;
      if (distToCap <= distToNib) {
        this.activeFlickZone = 'cap';
        this.flickAnchorPoint.copy(capWorld);
      } else {
        this.activeFlickZone = 'nib';
        this.flickAnchorPoint.copy(nibWorld);
      }

      this.isDragging = true;
      this.dragStart.set(e.clientX, e.clientY);
      this.dragCurrent.set(e.clientX, e.clientY);
      this.smoothedDrag.set(e.clientX, e.clientY);

      this.aimArrow.position.set(this.flickAnchorPoint.x, 0.015, this.flickAnchorPoint.z);
      this.aimArrow.visible = true;
      this._aimGuideOn = !!(window.pfAimGuideOn && window.pfAimGuideOn());

    };

    const onPointerMove = (e) => {
      if (!this.isDragging) return;
      this.dragCurrent.set(e.clientX, e.clientY);
      this.smoothedDrag.lerp(this.dragCurrent, 0.75);

      const pxDiffX = this.smoothedDrag.x - this.dragStart.x;
      const pxDiffY = this.smoothedDrag.y - this.dragStart.y;
      const dragPx = Math.hypot(pxDiffX, pxDiffY);

      if (dragPx < DEAD_ZONE_PX) {
        if (window.hudController) {
          window.hudController.updatePower(0);
        }
        return;
      }

      const maxPullPx = MAX_DRAG_PX;
      const pullFrac = Math.min(Math.max(0, dragPx - DEAD_ZONE_PX) / maxPullPx, 1.0);
      const curvedPower = Math.pow(pullFrac, POWER_CURVE);

      if (window.hudController) {
        window.hudController.updatePower(curvedPower * 100);
      }

      const aimDir = new THREE.Vector3(-pxDiffX, 0, -pxDiffY).normalize();
      this.aimArrow.setDirection(aimDir);
      this.aimArrow.setLength(Math.min(curvedPower * 0.28, 0.28));
      this.updateAimGuide(aimDir, pullFrac);
    };

    const onPointerUp = () => {
      if (!this.isDragging) return;
      this.isDragging = false;
      this.aimArrow.visible = false;
      this.hideAimGuide();
      if (window.hudController) {
        window.hudController.updatePower(0);
      }

      const pxDiffX = this.smoothedDrag.x - this.dragStart.x;
      const pxDiffY = this.smoothedDrag.y - this.dragStart.y;
      const dragPx = Math.hypot(pxDiffX, pxDiffY);

      if (dragPx >= DEAD_ZONE_PX) {
        this.executeFlick(this.activeFlickSide || 'player', -pxDiffX, -pxDiffY, dragPx);
      }
    };

    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    if (window.hudController && !this._hudBound) {
      this._hudBound = true;
      window.hudController.on('restart', () => {
        this.resetSandbox();
        if (window.hudController) {
          window.hudController.updateScore(0, 0, 3);
          window.hudController.setTurn('P1');
        }
      });
      window.hudController.on('pause', () => {
        if (synth && synth.manager && typeof synth.manager.stopResultSounds === 'function') synth.manager.stopResultSounds();
      });
      window.hudController.on('quit', () => {
        this.clearTimers();
        if (synth && synth.manager && typeof synth.manager.stopResultSounds === 'function') synth.manager.stopResultSounds(0);
        if (window.hudController) window.hudController.hide();
        if (this.arcadeLevel && window.arcadeController) window.arcadeController.onQuit();
        else if (window.showMainMenu) window.showMainMenu();
      });
      window.hudController.on('flick', () => {
        if (!this.isDragging && !this.isSimulating && this.rules.isInteractionAllowed('player') && this.playerPen) {
          const pPos = this.playerPen.body.translation();
          this.flickAnchorPoint.set(pPos.x, pPos.y, pPos.z);
          this.executeFlick('player', 0, -1, 140);
        }
      });
      window.hudController.on('timeUp', (data) => {
        this.handleTimeUp(data);
      });
    }
  }

  // Anti-Instant-KO: Opening Break Shot Grip on defending pen (Turn 1 only)
  applyOpeningBreakGrip(defendingPen) {
    if (this.roundTurnCount === 1 && defendingPen && defendingPen.body) {
      defendingPen.customDecel = this.penDecel(defendingPen) * 4.0;
      this.hasAppliedTurn1Grip = true;
    }
  }

  restoreNormalGrip() {
    for (const pen of [this.playerPen, this.opponentPen]) {
      if (pen && pen.body) {
        pen.body.setLinearDamping(AIR_DAMPING);
        delete pen.customDecel;
      }
    }
    this.hasAppliedTurn1Grip = false;
  }

  // Aim guide: expected slide of the flicked pen (no hit, no spin), drawn from its centre
  updateAimGuide(aimDir, pullFrac) {
    if (!this.aimGuide) return;
    const pen = this.activeFlickSide === 'opponent' ? this.opponentPen : this.playerPen;
    if (!this._aimGuideOn || !pen || !pen.body) { this.hideAimGuide(); return; }
    const c = pen.body.translation();
    const len = Math.min(this.reachForPower(pen, pullFrac), 1.2);
    const y = 0.02;
    const a = new THREE.Vector3(c.x, y, c.z);
    const b = new THREE.Vector3(c.x + aimDir.x * len, y, c.z + aimDir.z * len);
    this.aimGuide.geometry.setFromPoints([a, b]);
    this.aimGuide.computeLineDistances();
    this.aimGuide.visible = true;
    this.aimGuideEnd.position.set(b.x, y, b.z);
    this.aimGuideEnd.visible = true;
  }

  hideAimGuide() {
    if (this.aimGuide) this.aimGuide.visible = false;
    if (this.aimGuideEnd) this.aimGuideEnd.visible = false;
  }

  penDecel(pen) {
    return TABLE_MU * 9.81 * Math.pow((pen.config.friction || 0.35) / 0.35, GRIP_EXP) * (this.deskFrictionScale || 1);
  }

  flickSpeed(pen, power) {
    const p = Math.max(0, Math.min(1, power));
    return (V_MIN_FLICK + (V_REF_MAX - V_MIN_FLICK) * Math.pow(p, POWER_CURVE)) *
      Math.pow(REF_PEN_MASS / pen.config.mass, MASS_SPEED_EXP) * (pen.config.speedMul || 1);
  }

  flickImpulse(pen, power) {
    return pen.config.mass * this.flickSpeed(pen, power);
  }

  reachForPower(pen, power) {
    const v = this.flickSpeed(pen, power);
    return (v * v) / (2 * this.penDecel(pen));
  }

  powerForDistance(pen, metres) {
    let lo = 0;
    let hi = 1;
    for (let i = 0; i < 24; i++) {
      const mid = (lo + hi) * 0.5;
      if (this.reachForPower(pen, mid) < metres) lo = mid;
      else hi = mid;
    }
    return (lo + hi) * 0.5;
  }

  executeFlick(side, dirX, dirZ, dragPx) {
    this.isSimulating = true;
    this.simElapsed = 0;
    this.stableStartSimTime = 0;
    this._settlingStarted = false;
    this.roundTurnCount = (this.roundTurnCount || 0) + 1;
    if (this.matchStats) this.matchStats.flicks++; // every flick (player + rival) counts for SWIFT_FINISH
    // Reward plan feature 7: "ONE SHOT!" needs to know who flicked and how often the player flicked this round
    this._lastFlickSide = side;
    if (side === 'player') this.roundPlayerFlicks = (this.roundPlayerFlicks || 0) + 1;

    // Apply Opening Break Grip to target pen on Turn 1
    const defendingPen = side === 'player' ? this.opponentPen : this.playerPen;
    this.applyOpeningBreakGrip(defendingPen);

    this.rules.onFlickExecuted(side);
    this.updateTurnBadge();
    synth.playFlick();

    const targetPen = side === 'player' ? this.playerPen : this.opponentPen;

    const maxPullPx = MAX_DRAG_PX;
    const pullFrac = Math.min(Math.max(0, dragPx - DEAD_ZONE_PX) / maxPullPx, 1.0);
    const impulseMag = this.flickImpulse(targetPen, pullFrac);

    const dirWorld = new THREE.Vector3(dirX, 0, dirZ).normalize();
    const impulse = new RAPIER.Vector3(
      dirWorld.x * impulseMag,
      0.0,
      dirWorld.z * impulseMag
    );
    const flickPt = new RAPIER.Vector3(
      this.flickAnchorPoint.x,
      this.flickAnchorPoint.y,
      this.flickAnchorPoint.z
    );

    targetPen.body.applyImpulseAtPoint(impulse, flickPt, true);

    if (side === 'player' && targetPen && targetPen.mesh) {
      const offsetDist = Math.hypot(this.flickAnchorPoint.x - targetPen.mesh.position.x, this.flickAnchorPoint.z - targetPen.mesh.position.z);
      if (offsetDist > 0.015) {
        this.playerUsedSpin = true;
      }
    }
  }

  executeBotFlick() {
    if (this.isSimulating || this.rules.matchOver || !this.opponentPen || this.opponentPen.isFallen) return;

    this.botAI.scheduleTurn(this, () => {
      this.isSimulating = true;
      this.simElapsed = 0;
      this.stableStartSimTime = 0;
      this._settlingStarted = false;
      this.roundTurnCount = (this.roundTurnCount || 0) + 1;
      if (this.matchStats) this.matchStats.flicks++; // every flick (player + rival) counts for SWIFT_FINISH
      this._lastFlickSide = 'opponent';
      this.applyOpeningBreakGrip(this.playerPen);
      this.rules.onFlickExecuted('opponent');
      this.updateTurnBadge();
      synth.playFlick();
    });
  }

  isPenOffDesk(pen) {
    if (!pen || !pen.body) return false;
    const pos = pen.body.translation();
    const halfW = this.deskW / 2;
    const halfL = this.deskL / 2;

    if (pos.y < -0.015) return true;
    if (Math.abs(pos.x) > halfW || Math.abs(pos.z) > halfL) return true;

    // Check if >60% of pen length (nib to cap) is outside the desk via segment clipping
    const rot = pen.body.rotation();
    const penQuat = new THREE.Quaternion(rot.x, rot.y, rot.z, rot.w);
    const halfLen = (pen.config && pen.config.length ? pen.config.length : 0.14) / 2;
    const axis = new THREE.Vector3(0, 0, halfLen).applyQuaternion(penQuat);
    const x0 = pos.x - axis.x, z0 = pos.z - axis.z;
    const dx = 2 * axis.x, dz = 2 * axis.z;

    let t0 = 0, t1 = 1;
    const clip = (p, q) => {
      if (Math.abs(p) < 1e-9) return q >= 0;
      const r = q / p;
      if (p < 0) { if (r > t1) return false; if (r > t0) t0 = r; }
      else { if (r < t0) return false; if (r < t1) t1 = r; }
      return true;
    };
    const inside =
      clip(-dx, x0 + halfW) &&
      clip(dx, halfW - x0) &&
      clip(-dz, z0 + halfL) &&
      clip(dz, halfL - z0);
    const insideFrac = inside ? Math.max(0, t1 - t0) : 0;
    return (1 - insideFrac) > 0.60;
  }

  checkPhysicsSettled() {
    if (!this.isSimulating) return;

    const pLin = this.playerPen.body.linvel();
    const pAng = this.playerPen.body.angvel();
    const oLin = this.opponentPen.body.linvel();
    const oAng = this.opponentPen.body.angvel();

    const pSpeed = Math.hypot(pLin.x, pLin.y, pLin.z);
    const pRotSpeed = Math.hypot(pAng.x, pAng.y, pAng.z);
    const oSpeed = Math.hypot(oLin.x, oLin.y, oLin.z);
    const oRotSpeed = Math.hypot(oAng.x, oAng.y, oAng.z);

    const pPos = this.playerPen.body.translation();
    const oPos = this.opponentPen.body.translation();

    // (The desk slide sound used to repeat every 260 ms while a pen moved fast. On phones each one is a
    // short "tak", so a shot that hit nothing still sounded like two or more hits. Removed: flick, clack
    // and fall sounds are enough.)

    if (this.isSimulating && !this.playerPen.isFallen && this.isPenOffDesk(this.playerPen)) {
      this.playerPen.isFallen = true;
      if (this.matchStats) this.matchStats.playerFell = true;
      synth.playThud();
      this.onPenFell('player');
      this.playerPen.body.setLinvel(new RAPIER.Vector3(0, -1.5, 0), true);
      this.playerPen.body.setAngvel(new RAPIER.Vector3(0, 0, 0), true);
    }

    if (this.isSimulating && !this.opponentPen.isFallen && this.isPenOffDesk(this.opponentPen)) {
      this.opponentPen.isFallen = true;
      synth.playThud();
      this.onPenFell('opponent');
      this.opponentPen.body.setLinvel(new RAPIER.Vector3(0, -1.5, 0), true);
      this.opponentPen.body.setAngvel(new RAPIER.Vector3(0, 0, 0), true);
    }

    // A fallen pen is already eliminated — only the remaining pen on the desk needs to settle!
    const pRest = this.playerPen.isFallen || (pSpeed < SETTLE_LIN_VEL && pRotSpeed < SETTLE_ANG_VEL);
    const oRest = this.opponentPen.isFallen || (oSpeed < SETTLE_LIN_VEL && oRotSpeed < SETTLE_ANG_VEL);
    const isAtRest = pRest && oRest;

    // Safety timeout: max 5.0s simulation time (pauses do not advance simElapsed)
    const isTimedOut = this.simElapsed > 5.0;

    if (isAtRest || isTimedOut) {
      if (!this._settlingStarted) {
        this._settlingStarted = true;
        this.rules.onSettlingStarted();
      }
      if (!this.stableStartSimTime && !isTimedOut) {
        this.stableStartSimTime = this.simElapsed;
      } else if (isTimedOut || (this.simElapsed - this.stableStartSimTime) >= 0.25) {
        this.stableStartSimTime = 0;
        this.simElapsed = 0;
        this._settlingStarted = false;
        this.isSimulating = false;
        this.resolveTurnOutcome();
      }
    } else {
      this.stableStartSimTime = 0;
    }
  }

  resolveTurnOutcome() {
    this.restoreNormalGrip();
    const outcome = this.rules.evaluateTurnOutcome(this.playerPen.isFallen, this.opponentPen.isFallen);
    // Edge clutch: the player's pen won the round while resting within 2.5 cm of a desk edge
    if (outcome.winner === 'player' && !this.playerPen.isFallen && this.matchStats) {
      const pp = this.playerPen.body.translation();
      if (Math.abs(pp.x) > this.deskW / 2 - 0.025 || Math.abs(pp.z) > this.deskL / 2 - 0.025) this.matchStats.clutchEdge = true;
    }
    const is2P = this.rules.mode === 'pass_and_play';
    const p1Label = is2P ? "P1" : "PLAYER";
    const p2Label = is2P ? "P2" : "RIVAL";
    const tr = (k, fb) => (typeof window.t === 'function' && window.t(k) !== k) ? window.t(k) : fb;

    // 1. Blackboard chalk announcement
    if (outcome.type === 'DRAW_REFLICK') {
      updateBlackboardDisplay("ROUND DRAW! RE-FLICK");
    } else if (outcome.type === 'MATCH_WIN_PLAYER') {
      if (synth && synth.manager) synth.manager.playRoundWin();
      updateBlackboardDisplay(`${p1Label} WINS MATCH! [${outcome.score.player} - ${outcome.score.opponent}]`);
    } else if (outcome.type === 'MATCH_WIN_OPPONENT') {
      // Pass & Play: P2 winning is a win too, so cheer instead of boo
      if (synth && synth.manager) { if (is2P) synth.manager.playRoundWin(); else synth.manager.playRoundLoss(); }
      updateBlackboardDisplay(`${p2Label} WINS MATCH! [${outcome.score.opponent} - ${outcome.score.player}]`);
    } else if (outcome.winner === 'player') {
      if (synth && synth.manager) synth.manager.playRoundWin();
      updateBlackboardDisplay(`ROUND WON! [${p1Label}: ${outcome.score.player} - ${outcome.score.opponent}]`);
    } else if (outcome.winner === 'opponent') {
      if (synth && synth.manager) { if (is2P) synth.manager.playRoundWin(); else synth.manager.playRoundLoss(); }
      updateBlackboardDisplay(`ROUND WON! [${p2Label}: ${outcome.score.opponent} - ${outcome.score.player}]`);
    } else if (outcome.type === 'BONUS_FLICK') {
      updateBlackboardDisplay('DOUBLE FLICK!');
      if (window.hudController) {
        window.hudController.setBanner(tr('twist.double_banner_t', 'DOUBLE FLICK! ⚡'),
          outcome.nextTurn === 'player' ? tr('twist.double_banner_you', 'You flick again!') : tr('twist.double_banner', 'The rival flicks again!'), 'TIME', 1400);
      }
    } else {
      updateBlackboardDisplay(`R${outcome.currentRound} [${p1Label}: ${outcome.score.player} - ${outcome.score.opponent}]`);
    }

    // 2. HUD Status message
    if (window.hudController && outcome.score) {
      window.hudController.updateScore(outcome.score.player, outcome.score.opponent, this.rules.targetWins || 3);
      if (outcome.winner === 'player') {
        window.hudController.setBanner('KNOCKOUT! 💥', is2P ? tr('hud.ko_p1', 'Player 1 scored a point!') : tr('hud.ko_you', 'You scored a point!'), 'POINT');
      } else if (outcome.winner === 'opponent') {
        window.hudController.setBanner('KNOCKOUT! 💥', is2P ? tr('hud.ko_p2', 'Player 2 scored a point!') : tr('hud.ko_rival', 'The rival scored a point!'), 'POINT');
      } else if (outcome.reFlick) {
        window.hudController.setBanner('DOUBLE FALL! 🔄', 'Both pens fell! Re-flick round!', 'TIE');
      }
    }

    // 3. Update Turn Badge
    this.updateTurnBadge();

    // 4. Decisive Round or Double Fall -> Reset round with score intact
    if (outcome.reFlick || outcome.winner) {
      if (!outcome.matchOver) {
        this._later(() => {
          updateBlackboardDisplay(null);
          this.resetRound();
        }, 1600);
      } else {
        // Match Over!
        this.clearTimers();
        this.updateTurnBadge();
        if (window.pfHaptic) window.pfHaptic(outcome.winner === 'player' ? 'win' : 'lose');
        if (this._arcadeMatchEnd(outcome)) return;
        const isWin = outcome.winner === 'player';
        const progResult = this.progression.processMatchEnd({
          isWin,
          score: outcome.score,
          difficulty: this.difficulty || 'normal',
          mode: this.freeDuel ? 'free_duel' : this.rules.mode,
          stageId: this.currentStageId || this.progression.currentStageId || 1,
          playerPen: this.playerPenConfigKey || 'reynolds045',
          hasSpinFlick: this.playerUsedSpin || false,
          roundHistory: this.rules.roundHistory.map(r => r.winner),
          ...this.matchStatsForProgression()
        });

        // Step 2.5: Auto-save progression state to persistent storage
        this.storage.save({ progression: this.progression.getState() });

        const chalkMsg = isWin 
          ? `VICTORY! +${progResult.earnedXp} XP (${window.pfRankName ? window.pfRankName(progResult.levelInfo.level) : progResult.levelInfo.title})`
          : `DEFEAT! +${progResult.earnedXp} XP (${window.pfRankName ? window.pfRankName(progResult.levelInfo.level) : progResult.levelInfo.title})`;
        updateBlackboardDisplay(chalkMsg);

        // Step 3.8: Trigger School Report Card Certificate modal after knockout celebration
        this._later(() => {
          if (window.matchResultController) {
            window.matchResultController.show({
              isWin,
              mode: this.freeDuel ? 'free_duel' : this.rules.mode,
              score: outcome.score,
              roundHistory: this.rules.roundHistory,
              progResult,
              playerPen: this.playerPenConfigKey || 'reynolds045',
              opponentPen: this.opponentPenConfigKey || 'trimax',
              opponentName: is2P ? ((typeof window.t === 'function' && window.t('vs.p2') !== 'vs.p2') ? window.t('vs.p2') : 'PLAYER 2') : (((window.pfCampaignOpponent && window.pfCampaignOpponent(this.currentStageId || 1)) || {}).name || 'RIVAL')
            });
          }
        }, 2200);
      }
      return;
    }

    // 5. Safe Duel (Both on table) -> Pass turn
    if (outcome.nextTurn === 'opponent') {
      if (this.rules.mode === 'bot') {
        this._later(() => this.executeBotFlick(), 750);
      }
    }
  }

  // Arcade mode (js/arcade.js): no XP, badges or Story progress. Shows the Arcade result card instead.
  // Returns true when the match was an Arcade match and has been handled here.
  _arcadeMatchEnd(outcome) {
    if (this.warmupMatch && !this.arcadeLevel) {
      // Gauntlet WARMUP: practice only. No XP, stars or stage progress; back to the Gauntlet map.
      const trw = (k, fb) => (typeof window.t === 'function' && window.t(k) !== k) ? window.t(k) : fb;
      updateBlackboardDisplay(trw('gt.warmup_done', 'WARMUP DONE!'));
      this._later(() => {
        this.warmupMatch = false;
        if (window.hudController) {
          window.hudController.hide();
          if (window.hudController.setStageLabel) window.hudController.setStageLabel(null);
        }
        updateBlackboardDisplay(null);
        if (window.showCampaignMap) window.showCampaignMap();
        else if (window.showMainMenu) window.showMainMenu();
      }, 2200);
      return true;
    }
    if (!this.arcadeLevel) return false;
    const isWin = outcome.winner === 'player';
    const tr = (k, fb, v) => (typeof window.t === 'function' && window.t(k) !== k) ? window.t(k, v) : fb;
    const isDaily = this.arcadeTrack === 'daily';
    updateBlackboardDisplay(isDaily
      ? (isWin ? tr('daily.win', 'DAILY CHALLENGE WON!') : tr('daily.lose', 'TRY AGAIN TODAY!'))
      : (isWin
        ? tr('arcade.win_title', `LEVEL ${this.arcadeLevel} CLEAR!`, { n: this.arcadeLevel })
        : tr('arcade.lose_title', `LEVEL ${this.arcadeLevel} LOST`, { n: this.arcadeLevel })));
    const level = this.arcadeLevel;
    const track = this.arcadeTrack;
    this._later(() => {
      if (window.arcadeController) window.arcadeController.onMatchEnd({ level, track, isWin, score: outcome.score });
    }, 2200);
    return true;
  }

  handleTimeUp(data) {
    if (this.rules.matchOver) return;
    if (window.hudController && typeof window.hudController.isVisible === 'function' && !window.hudController.isVisible()) return;

    this.clearTimers();
    if (this.isSimulating) {
      this.isSimulating = false;
      this.simElapsed = 0;
      this.stableStartSimTime = 0;
      this._settlingStarted = false;
      for (const pen of [this.playerPen, this.opponentPen]) {
        if (pen && pen.body) {
          pen.body.setLinvel(new RAPIER.Vector3(0, 0, 0), true);
          pen.body.setAngvel(new RAPIER.Vector3(0, 0, 0), true);
        }
      }
    }

    const timedOutTurn = (data && data.timedOutTurn) || (this.rules.activeTurn === 'player' ? 'P1' : 'BOT');
    const outcome = this.rules.awardFoulPoint(timedOutTurn);
    const is2P = this.rules.mode === 'pass_and_play';

    if (window.hudController && outcome.score) {
      window.hudController.updateScore(outcome.score.player, outcome.score.opponent, this.rules.targetWins || 3);
    }

    if (!outcome.matchOver) {
      this._later(() => {
        updateBlackboardDisplay(null);
        this.resetRound();
        this.updateTurnBadge();
        if (window.hudController) {
          window.hudController.startTimer(this.turnTimeSec || 165);
          window.hudController.setTurn(this.rules.activeTurn === 'player' ? 'P1' : (is2P ? 'P2' : 'BOT'));
        }
      }, 2200);
    } else {
      // Match Over on Time Foul!
      if (window.pfHaptic) window.pfHaptic(outcome.winner === 'player' ? 'win' : 'lose');
      if (this._arcadeMatchEnd(outcome)) return;
      const isWin = outcome.winner === 'player';
      const progResult = this.progression.processMatchEnd({
        isWin,
        score: outcome.score,
        difficulty: this.difficulty || 'normal',
        mode: this.freeDuel ? 'free_duel' : this.rules.mode,
        stageId: this.currentStageId || this.progression.currentStageId || 1,
        playerPen: this.playerPenConfigKey || 'reynolds045',
        hasSpinFlick: this.playerUsedSpin || false,
        roundHistory: this.rules.roundHistory.map(r => r.winner),
        ...this.matchStatsForProgression()
      });

      this.storage.save({ progression: this.progression.getState() });

      const chalkMsg = isWin 
        ? `VICTORY! +${progResult.earnedXp} XP (${window.pfRankName ? window.pfRankName(progResult.levelInfo.level) : progResult.levelInfo.title})`
        : `DEFEAT! +${progResult.earnedXp} XP (${window.pfRankName ? window.pfRankName(progResult.levelInfo.level) : progResult.levelInfo.title})`;
      updateBlackboardDisplay(chalkMsg);

      this._later(() => {
        if (window.matchResultController) {
          window.matchResultController.show({
            isWin,
            mode: this.freeDuel ? 'free_duel' : this.rules.mode,
            score: outcome.score,
            roundHistory: this.rules.roundHistory,
            progResult,
            playerPen: this.playerPenConfigKey || 'reynolds045',
            opponentPen: this.opponentPenConfigKey || 'trimax',
            opponentName: is2P ? ((typeof window.t === 'function' && window.t('vs.p2') !== 'vs.p2') ? window.t('vs.p2') : 'PLAYER 2') : (((window.pfCampaignOpponent && window.pfCampaignOpponent(this.currentStageId || 1)) || {}).name || 'RIVAL')
          });
        }
      }, 2200);
    }
  }

  updateTurnBadge() {
    const is2P = this.rules.mode === 'pass_and_play';

    if (window.hudController) {
      if (this.rules.matchOver) {
        const isWin = this.rules.winner === 'player';
        const tr = (k, fb, v) => (typeof window.t === 'function' && window.t(k, v || {}) !== k) ? window.t(k, v || {}) : fb;
        if (is2P) {
          const who = isWin ? tr('vs.p1', 'PLAYER 1') : tr('vs.p2', 'PLAYER 2');
          window.hudController.setBanner(tr('hud.pp_win_title', `${who} WINS!`, { p: who }), tr('hud.pp_win_sub', 'Hand over the phone for a rematch!'), 'WINNER', 4000);
        } else {
          window.hudController.setBanner(
            isWin ? 'VICTORY! 🏆' : 'DEFEATED! 💀',
            isWin ? 'Great match! The desk is yours!' : 'The rival took this one. Run it back!',
            isWin ? 'WINNER' : 'FALLEN',
            4000
          );
        }
      } else if (this.rules.state === MatchState.P1_AIMING) {
        window.hudController.setTurn('P1');
      } else if (this.rules.state === MatchState.OPPONENT_AIMING) {
        window.hudController.setTurn(is2P ? 'P2' : 'BOT');
      }
    }
  }

  // Reward pen skin (js/extras.js decides which one is equipped). Colours only.
  applyPlayerSkin() {
    if (!this.playerPen) return;
    const id = (typeof window.pfPenSkin === 'function') ? window.pfPenSkin() : null;
    applyPenSkin(this.playerPen.mesh, id || null);
  }

  // Boss-level obstacles: list of { kind: 'eraser'|'sharpener', x, z, rot }. Empty list removes them.
  // Twist of a Story stage (null for stages 1-3)
  stageTwistFor(stageId) {
    return STAGE_TWISTS[Number(stageId)] || null;
  }

  // One place that sets (or, with null, clears) every stage twist: desk friction, round clock,
  // obstacles and the boss pen. Arcade, Daily and Pass & Play call it with null.
  setStageTwist(twist) {
    const t = twist || null;
    this.stageTwist = t;
    this.deskFrictionScale = (t && t.friction) || 1;
    this.turnTimeSec = (t && t.timer) || 165;
    this.setDeskObstacles((t && t.obstacles) || []);
    this.applyBossBoost();
    this.setDeskScale((t && t.deskScale) || 1);
    if (this.rules && typeof this.rules.setBonusFlick === 'function') this.rules.setBonusFlick((t && t.bonusFlick) || null);
    // Final boss plays on Hard whatever the player picked; the player's own setting comes back afterwards
    // (not saved: only this.difficulty / the bot preset change)
    if (t && t.forceHard) {
      if (this._difficultyBeforeTwist == null) this._difficultyBeforeTwist = this.difficulty || 'normal';
      this.difficulty = 'hard';
      if (this.botAI && typeof this.botAI.setDifficulty === 'function') this.botAI.setDifficulty('hard');
    } else if (this._difficultyBeforeTwist != null) {
      this.difficulty = this._difficultyBeforeTwist;
      if (this.botAI && typeof this.botAI.setDifficulty === 'function') this.botAI.setDifficulty(this.difficulty);
      this._difficultyBeforeTwist = null;
    }
  }

  // Small-desk twist: shrink the duel desk (mesh + collider) and move the spawn points in with it.
  // Everything else (edge checks, bot, aim guide) reads this.deskW / this.deskL.
  setDeskScale(scale) {
    const sc = Math.min(1, Math.max(0.6, Number(scale) || 1));
    if (sc === this.deskScale) return;
    this.deskScale = sc;
    this.deskW = DESK_WIDTH * sc;
    this.deskL = DESK_LENGTH * sc;
    this.spawnZPlayer = SPAWN_Z_PLAYER * sc;
    this.spawnZOpponent = SPAWN_Z_OPPONENT * sc;
    const duel = this.deskMesh && this.deskMesh.userData && this.deskMesh.userData.duelDesk;
    if (duel) duel.scale.set(sc, 1, sc);
    if (this.deskCollider && typeof this.deskCollider.setHalfExtents === 'function') {
      this.deskCollider.setHalfExtents({ x: this.deskW / 2, y: DESK_THICKNESS / 2, z: this.deskL / 2 });
    }
  }

  // Boss: the rival pen gets a heavier, faster copy of its config (mass also set on the collider so
  // the physics, the hit assist and the bot's own power maths all agree). Undone when the twist is cleared.
  applyBossBoost() {
    const pen = this.opponentPen;
    if (!pen) return;
    const want = !!(this.stageTwist && this.stageTwist.boss);
    if (want === !!pen.bossBoosted) return;
    const base = pen.baseConfig || pen.config;
    pen.baseConfig = base;
    pen.config = want ? Object.assign({}, base, { mass: base.mass * BOSS_MASS_MUL, speedMul: BOSS_SPEED_MUL }) : base;
    pen.bossBoosted = want;
    if (pen.collider && typeof pen.collider.setMass === 'function') pen.collider.setMass(pen.config.mass);
  }

  setDeskObstacles(list) {
    (this.deskObstacles || []).forEach((o) => {
      this.scene.remove(o.mesh);
      this.disposePenMesh(o.mesh);
      this.world.removeRigidBody(o.body);
    });
    this.deskObstacles = [];
    (list || []).forEach((it) => {
      const size = DESK_OBSTACLE_SIZES[it.kind] || DESK_OBSTACLE_SIZES.eraser;
      const rot = it.rot || 0;
      const mesh = createDeskObstacleMesh(it.kind);
      mesh.position.set(it.x, size.h / 2, it.z);
      mesh.rotation.y = rot;
      this.scene.add(mesh);
      const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), rot);
      const body = this.world.createRigidBody(
        RAPIER.RigidBodyDesc.fixed().setTranslation(it.x, size.h / 2, it.z).setRotation({ x: q.x, y: q.y, z: q.z, w: q.w })
      );
      this.world.createCollider(
        RAPIER.ColliderDesc.cuboid(size.w / 2, size.h / 2, size.d / 2)
          .setFriction(it.kind === 'eraser' ? 0.6 : 0.25)
          .setRestitution(it.kind === 'eraser' ? 0.25 : 0.45),
        body
      );
      this.deskObstacles.push({ mesh, body, kind: it.kind, x: it.x, z: it.z, rot, hw: size.w / 2, hd: size.d / 2 });
    });
  }

  changePen(side, penKey) {
    const config = PEN_CONFIGS[penKey];
    if (!config) return;

    this.clearTimers();
    this.playerUsedSpin = false;

    if (side === 'player') {
      this.playerPenConfigKey = penKey;
      if (this.playerPen) {
        this.scene.remove(this.playerPen.mesh);
        this.disposePenMesh(this.playerPen.mesh);
        this.world.removeRigidBody(this.playerPen.body);
      }
      this.playerPen = this.spawnPen(config, new THREE.Vector3(getRandomSpawnOffsetX(), config.radius, this.spawnZPlayer), Math.PI / 2);
      this.applyPlayerSkin();
      this.storage.save({ profile: { selectedPlayerPen: penKey } });
    } else {
      this.opponentPenConfigKey = penKey;
      if (this.opponentPen) {
        this.scene.remove(this.opponentPen.mesh);
        this.disposePenMesh(this.opponentPen.mesh);
        this.world.removeRigidBody(this.opponentPen.body);
      }
      this.opponentPen = this.spawnPen(config, new THREE.Vector3(getRandomSpawnOffsetX(), config.radius, this.spawnZOpponent), Math.PI / 2);
      this.applyBossBoost();
      this.storage.save({ profile: { selectedOpponentPen: penKey } });
    }

    this.resetRound();
  }

  clearCareerData() {
    this.storage.clear();
    this.progression.reset();
    this.syncUIWithStorage();
    this.resetSandbox();
    return "Career data cleared successfully";
  }

  resetSandbox() {
    this.clearTimers();
    this.playerUsedSpin = false;
    this.rules.startMatch(this.rules.mode || 'bot');
    this.resetMatchStats();
    updateBlackboardDisplay("MATCH RESET: 0 - 0");
    this.resetRound();
    // after resetRound(): its clearTimers() would cancel this blackboard clear
    this._later(() => updateBlackboardDisplay(null), 1200);
  }

  resetRound() {
    this.clearTimers();
    // the last round's cheer / boo must not carry into the new round
    if (synth && synth.manager && typeof synth.manager.stopResultSounds === 'function') synth.manager.stopResultSounds();
    this.isSimulating = false;
    this.simElapsed = 0;
    this.stableStartSimTime = 0;
    this._settlingStarted = false;
    this.playerPen.isFallen = false;
    this.opponentPen.isFallen = false;
    this.roundTurnCount = 0;
    this.roundPlayerFlicks = 0;
    this._hitArm = null;
    this.restoreNormalGrip();

    const pConfig = PEN_CONFIGS[this.playerPenConfigKey || 'reynolds045'];
    const oConfig = PEN_CONFIGS[this.opponentPenConfigKey || 'trimax'];

    // Dynamic random offset: 3 to 7 cm natural slight angle ((random() - 0.5) * desk.width * 0.22)
    const pOffsetX = getRandomSpawnOffsetX();
    const oOffsetX = getRandomSpawnOffsetX();

    // Reset Player Pen (South: Z = +0.25m with random slight offset)
    const qPlayer = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 2);
    this.playerPen.body.setTranslation(new RAPIER.Vector3(pOffsetX, pConfig.radius, this.spawnZPlayer), true);
    this.playerPen.body.setRotation({ x: qPlayer.x, y: qPlayer.y, z: qPlayer.z, w: qPlayer.w }, true);
    this.playerPen.body.setLinvel(new RAPIER.Vector3(0, 0, 0), true);
    this.playerPen.body.setAngvel(new RAPIER.Vector3(0, 0, 0), true);
    this.playerPen.prevPos.set(pOffsetX, pConfig.radius, this.spawnZPlayer);
    this.playerPen.currPos.copy(this.playerPen.prevPos);
    this.playerPen.prevQuat.copy(qPlayer);
    this.playerPen.currQuat.copy(qPlayer);

    // Reset Opponent Pen (North: Z = -0.25m with random slight offset)
    const qBot = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 2);
    this.opponentPen.body.setTranslation(new RAPIER.Vector3(oOffsetX, oConfig.radius, this.spawnZOpponent), true);
    this.opponentPen.body.setRotation({ x: qBot.x, y: qBot.y, z: qBot.z, w: qBot.w }, true);
    this.opponentPen.body.setLinvel(new RAPIER.Vector3(0, 0, 0), true);
    this.opponentPen.body.setAngvel(new RAPIER.Vector3(0, 0, 0), true);
    this.opponentPen.prevPos.set(oOffsetX, oConfig.radius, this.spawnZOpponent);
    this.opponentPen.currPos.copy(this.opponentPen.prevPos);
    this.opponentPen.prevQuat.copy(qBot);
    this.opponentPen.currQuat.copy(qBot);

    if (window.hudController) {
      window.hudController.updatePower(0);
    }
    if (this.aimArrow) this.aimArrow.visible = false;
    this.hideAimGuide();
    this.slowMoUntil = 0;

    if (!this.rules.matchOver) {
      this.rules.prepareNextRound();
      this.updateTurnBadge();

      // If it's Opponent/Bot's turn to take the opening shot of the round:
      if (this.rules.mode === 'bot' && this.rules.activeTurn === 'opponent') {
        this._later(() => {
          if (!this.rules.matchOver && this.rules.activeTurn === 'opponent' && !this.isSimulating) {
            this.executeBotFlick();
          }
        }, 900);
      }
    }
  }

  onWindowResize() {
    this.updateCameraView();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  storePreviousTransforms() {
    for (const pen of [this.playerPen, this.opponentPen]) {
      if (!pen || !pen.body) continue;
      pen.prevPos.copy(pen.currPos);
      pen.prevQuat.copy(pen.currQuat);
      const t = pen.body.translation();
      const r = pen.body.rotation();
      pen.currPos.set(t.x, t.y, t.z);
      pen.currQuat.set(r.x, r.y, r.z, r.w);
    }
  }

  interpolateTransforms(alpha) {
    for (const pen of [this.playerPen, this.opponentPen]) {
      if (!pen || !pen.mesh) continue;
      pen.mesh.position.lerpVectors(pen.prevPos, pen.currPos, alpha);
      pen.mesh.quaternion.slerpQuaternions(pen.prevQuat, pen.currQuat, alpha);
    }
  }

  // A pen just left the desk: buzz, a big comic word + camera shake (Feature 1), and play the next
  // moment in slow motion. who = 'player' | 'opponent' (whose pen fell).
  // Slow-mo only slows how fast fixed physics steps are consumed (same 120 Hz steps), so the result is identical.
  onPenFell(who) {
    if (window.pfHaptic) window.pfHaptic('ko');
    // Pass & Play: both pens belong to players, so "OH NO!" only for the bot match player's own pen
    const mine = who === 'player' && this.rules && this.rules.mode !== 'pass_and_play';
    const tr = (k, fb) => { const v = typeof window.t === 'function' ? window.t(k) : k; return v && v !== k ? v : fb; };
    // Reward plan feature 7: the rival knocked off with the player's very first flick of the round
    const oneShot = who === 'opponent' && this.rules && this.rules.mode === 'bot' &&
      this._lastFlickSide === 'player' && this.roundPlayerFlicks === 1 && !(this.playerPen && this.playerPen.isFallen);
    if (window.hudController && typeof window.hudController.showImpactWord === 'function') {
      window.hudController.showImpactWord(mine ? tr('hud.impact_fall', 'OH NO!')
        : (oneShot ? tr('hud.impact_oneshot', 'ONE SHOT!') : tr('hud.impact_ko', 'DHADAAM!')), 'big');
    }
    shakeCamera(0.012, 300);
    if (window.pfPref && window.pfPref('slowmo') === false) return;
    if (!this.slowMoUntil) this.slowMoUntil = performance.now() + 1100;
  }

  checkPenClack() {
    if (!this.playerPen || !this.opponentPen || this.playerPen.isFallen || this.opponentPen.isFallen) return;
    const a = this.playerPen.collider, b = this.opponentPen.collider;
    if (!a || !b) return;
    // Clack only on a real touch (Rapier contact closer than 3 mm). It used to fire whenever the pen
    // centres were within 9 cm, so a pen passing close by without touching still clacked.
    let touching = false;
    this.world.contactPair(a, b, (manifold) => {
      for (let i = 0; i < manifold.numContacts(); i++) {
        if (manifold.contactDist(i) < 0.003) { touching = true; break; }
      }
    });
    const now = performance.now();
    // One clack per hit: re-arm only once the pens are apart again (and at least 120 ms later)
    if (!touching) {
      if (now - (this._lastClackAt || 0) > 120) this.collisionSoundCooldown = false;
      return;
    }
    if (this.collisionSoundCooldown || !this.isSimulating) return;
    const pLin = this.playerPen.body.linvel();
    const oLin = this.opponentPen.body.linvel();
    const relSpeed = Math.hypot(pLin.x - oLin.x, pLin.z - oLin.z);
    if (relSpeed > 0.18) {
      synth.playClack(Math.min(relSpeed / 1.2, 1.5));
      if (window.pfHaptic) window.pfHaptic('clack', Math.min(relSpeed / 1.2, 1.5));
      // Feature 1: a hard hit gets a small "THAK!" and sparks where the pens met
      if (relSpeed > 0.9) {
        const pp = this.playerPen.body.translation(), op = this.opponentPen.body.translation();
        spawnSparks({ x: (pp.x + op.x) / 2, y: (pp.y + op.y) / 2, z: (pp.z + op.z) / 2 });
        if (window.hudController && typeof window.hudController.showImpactWord === 'function') {
          const w = typeof window.t === 'function' ? window.t('hud.impact_hit') : '';
          window.hudController.showImpactWord(w && w !== 'hud.impact_hit' ? w : 'THAK!', 'small');
        }
      }
      this.collisionSoundCooldown = true;
      this._lastClackAt = now;
    }
  }

  // Hit assist. Rapier reports the pen-pen contact one step BEFORE it resolves the impact (speculative
  // contact), and usually none right after. So: when a closing contact shows up, remember its normal
  // ("arm"); on the next step, after Rapier has resolved the impact, top up the victim.
  applyHitAssist() {
    const a = this.playerPen, b = this.opponentPen;
    if (!a || !b || !a.collider || !b.collider || a.isFallen || b.isFallen) { this._hitArm = null; return; }

    // 1) Resolve an armed hit (the impact happened in the step that just ran)
    const arm = this._hitArm;
    this._hitArm = null;
    if (arm) {
      const att = arm.att, vic = arm.vic, ax = arm.nx, az = arm.nz;
      const vv = vic.body.linvel(), va = att.body.linvel();
      const gotNow = (vv.x - arm.vicV0.x) * ax + (vv.z - arm.vicV0.z) * az;
      if (gotNow >= 0.02) {
        const extra = (arm.ideal - gotNow) * HIT_ASSIST;
        const attAlong = va.x * ax + va.z * az;
        // attacker pays the momentum and is never pushed backwards by it
        const attLoss = Math.min(Math.max(0, extra) * vic.config.mass / att.config.mass, Math.max(0, attAlong));
        const vicGain = attLoss * att.config.mass / vic.config.mass;
        if (vicGain > 0.01) {
          vic.body.setLinvel({ x: vv.x + ax * vicGain, y: vv.y, z: vv.z + az * vicGain }, true);
          att.body.setLinvel({ x: va.x - ax * attLoss, y: va.y, z: va.z - az * attLoss }, true);
        }
        return;
      }
    }

    // 2) Arm on a closing contact
    let touching = false;
    let nx = 0, nz = 0;
    this.world.contactPair(a.collider, b.collider, (manifold, flipped) => {
      if (manifold.numContacts() < 1) return;
      touching = true;
      const n = manifold.normal(); // world space, collider1 -> collider2
      const sgn = flipped ? -1 : 1; // make it point from a (player) to b (opponent)
      nx = n.x * sgn;
      nz = n.z * sgn;
    });
    if (!touching) return;

    let nLen = Math.hypot(nx, nz);
    if (nLen < 1e-4) {
      const pa = a.body.translation(), pb = b.body.translation();
      nx = pb.x - pa.x; nz = pb.z - pa.z; nLen = Math.hypot(nx, nz);
      if (nLen < 1e-6) return;
    }
    nx /= nLen; nz /= nLen;

    const va = a.body.linvel(), vb = b.body.linvel();
    const closing = (va.x - vb.x) * nx + (va.z - vb.z) * nz; // > 0 = the pens are closing in
    if (closing < HIT_MIN_APPROACH) return;

    // attacker = the pen driving into the other one harder; n turned to point attacker -> victim
    const aInto = va.x * nx + va.z * nz;      // a moving toward b
    const bInto = -(vb.x * nx + vb.z * nz);   // b moving toward a
    let att = a, vic = b, vAtt = va, vVic = vb;
    if (bInto > aInto) { att = b; vic = a; vAtt = vb; vVic = va; nx = -nx; nz = -nz; }
    const attSpeed = Math.hypot(vAtt.x, vAtt.z);
    const headOn = attSpeed > 1e-4 ? Math.min(1, Math.max(0, (vAtt.x * nx + vAtt.z * nz) / attSpeed)) : 0;
    const mA = att.config.mass, mV = vic.config.mass;
    const e = Math.min(att.config.restitution ?? PEN_RESTITUTION, vic.config.restitution ?? PEN_RESTITUTION);
    const ideal = (mA * (1 + e) / (mA + mV)) * closing * headOn; // victim gain along n, ideal head-on hit

    this._hitArm = { att, vic, nx, nz, ideal, vicV0: { x: vVic.x, z: vVic.z } };
  }

  // 5 Custom Physics Principles Implementation
  applyCustomPhysics(dt) {
    const halfW = this.deskW / 2;
    const halfL = this.deskL / 2;

    this.checkPenClack();
    this.applyHitAssist();

    for (const pen of [this.playerPen, this.opponentPen]) {
      if (!pen || !pen.body || pen.isFallen) continue;

      const pos = pen.body.translation();
      const rot = pen.body.rotation();
      const linvel = pen.body.linvel();
      const angvel = pen.body.angvel();
      const penQuat = new THREE.Quaternion(rot.x, rot.y, rot.z, rot.w);

      const speed = Math.hypot(linvel.x, linvel.z);
      const isOverDesk = Math.abs(pos.x) <= halfW && Math.abs(pos.z) <= halfL && pos.y >= -0.003;

      if (isOverDesk && speed > 0.0001) {
        // Principle 1: Coulomb sliding friction model
        const decel = pen.customDecel || this.penDecel(pen);
        const newSpeed = Math.max(0, speed - decel * dt);
        const k = speed > 0 ? newSpeed / speed : 0;
        linvel.x *= k;
        linvel.z *= k;

        // Static Threshold (Damp Stop): smooth micro-deceleration curve
        if (speed < 0.02) {
          const dampBrake = Math.pow(speed / 0.02, 1.35);
          linvel.x *= dampBrake;
          linvel.z *= dampBrake;
          if (speed < 0.006) {
            linvel.x = 0;
            linvel.z = 0;
          }
        }

        // Principle 2: Angular Damping & Spin Dynamics (Nib vs Body Pivot)
        // omega_next = omega * (1 - spinDamping * dt)
        const spinDamping = pen.config.angularDamping || 0.80;
        angvel.y *= Math.max(0, 1.0 - spinDamping * dt * 2.5);

        // Asymmetric friction: metal nib slides freely, plastic body drags -> generates drift pivot
        const penDir = new THREE.Vector3(0, 0, 1).applyQuaternion(penQuat);
        const lateralDrift = linvel.x * penDir.z - linvel.z * penDir.x;
        angvel.y += lateralDrift * 0.12 * dt;

        pen.body.setLinvel(linvel, true);
        pen.body.setAngvel(angvel, true);
      }

      // Principle 4: Edge-Hang & Table Fall Physics (unified via isPenOffDesk)
      if (this.isPenOffDesk(pen) && pos.y >= -0.05) {
        // Induce realistic tipping torque downwards over edge (no artificial horizontal velocity damping)
        if (pos.x > halfW) {
          angvel.z -= 4.5 * dt; // tilts down right edge
        } else if (pos.x < -halfW) {
          angvel.z += 4.5 * dt; // tilts down left edge
        }

        if (pos.z > halfL) {
          angvel.x += 4.5 * dt; // tilts down front edge
        } else if (pos.z < -halfL) {
          angvel.x -= 4.5 * dt; // tilts down back edge
        }

        pen.body.setAngvel(angvel, true);
      }
    }
  }

  // Principle 5: Fixed Timestep + Substepping & State Interpolation (Zero Stuttering)
  // Full-screen menus that hide the 3D desk completely (opaque, whole screen). The result card,
  // HUD, pause menu and Arcade result are left out: the desk shows behind them.
  static get COVERING_SCREENS() {
    return ['splash-screen-overlay', 'home-overlay', 'main-menu-overlay', 'campaign-map-overlay',
      'compass-box-overlay', 'trophy-cabinet-overlay', 'match-setup-overlay', 'arcade-overlay'];
  }

  // True while a full-screen menu covers the desk. Checked at most every 250 ms (reading styles
  // every frame costs time on slow phones). A screen fading in (opacity < 1) or fading out
  // (class "...-dismissed") does not count, so the desk is drawn during those fades.
  isSceneHidden(now) {
    if (now - (this._hiddenCheckAt || 0) < 250) return this._sceneHidden;
    this._hiddenCheckAt = now;
    let hidden = false;
    for (const id of GameEngine.COVERING_SCREENS) {
      const el = document.getElementById(id);
      if (!el || el.style.display === 'none' || /dismissed/.test(el.className)) continue;
      const cs = getComputedStyle(el);
      if (cs.display !== 'none' && cs.visibility !== 'hidden' && cs.opacity === '1') { hidden = true; break; }
    }
    this._sceneHidden = hidden;
    window.__sceneHidden = hidden; // test hook
    return hidden;
  }

  animate(timestamp = 0) {
    requestAnimationFrame((t) => this.animate(t));

    // Menu over the desk: skip physics and 3D drawing (saves battery and heat on phones).
    // lastTime is kept current so the first frame back does not jump.
    if (this.isSceneHidden(timestamp)) {
      fpsMeter.tick(this, timestamp, true);
      this.lastTime = timestamp;
      this.accumulator = 0;
      if (this.slowMoUntil) this.slowMoUntil = 0;
      return;
    }

    if (!this.lastTime) this.lastTime = timestamp;
    let dt = (timestamp - this.lastTime) / 1000;
    this.lastTime = timestamp;
    if (dt > 0.1) dt = 0.1;

    // Rotate nostalgic classroom ceiling fan
    if (this.deskMesh && this.deskMesh.userData && this.deskMesh.userData.ceilingFan) {
      this.deskMesh.userData.ceilingFan.rotation.y += dt * 2.8;
    }

    // Freeze physics if match is paused
    if (window.hudController && typeof window.hudController.isPaused === 'function' && window.hudController.isPaused()) {
      updateArena(this, dt);
      this.renderer.render(this.scene, this.camera);
      fpsMeter.tick(this, timestamp, false);
      return;
    }

    // KO slow motion (onPenFell): 0.3x for ~1.1 s of real time
    const slow = this.slowMoUntil && performance.now() < this.slowMoUntil;
    this.accumulator += slow ? dt * 0.3 : dt;

    while (this.accumulator >= this.fixedTimeStep) {
      this.storePreviousTransforms();
      this.applyCustomPhysics(this.fixedTimeStep);
      this.world.step();
      if (this.isSimulating) this.simElapsed += this.fixedTimeStep;
      this.checkPhysicsSettled();
      this.accumulator -= this.fixedTimeStep;
    }

    const alpha = Math.min(this.accumulator / this.fixedTimeStep, 1.0);
    this.interpolateTransforms(alpha);

    updateArena(this, dt);   // after the pens moved: their LOW blob shadows follow them
    this.renderer.render(this.scene, this.camera);
    fpsMeter.tick(this, timestamp, false);
  }
}

// Step 0-D: hidden FPS meter for phone testing. Off unless turned on by ?fps=1 in the URL,
// localStorage.pfFps = '1', or 5 quick taps on the "OFFLINE READY" line on the Home screen
// (the way to turn it on/off inside the Android app). Shows frames per second, the slowest frame
// in the last half second, draw calls, triangles and the render size; "3D PAUSED" while a menu covers it.
const fpsMeter = {
  el: null, on: false, frames: 0, worst: 0, last: 0, from: 0, checkedAt: 0,
  enabled() {
    try {
      return /[?&]fps=1\b/.test(location.search) || localStorage.getItem('pfFps') === '1';
    } catch (e) { return false; }
  },
  ensureEl() {
    if (this.el) return this.el;
    const el = document.createElement('div');
    el.id = 'pf-fps-meter';
    el.setAttribute('aria-hidden', 'true');
    el.style.cssText = 'position:fixed;right:4px;top:42%;z-index:99999;pointer-events:none;' +
      'font:600 11px/1.3 monospace;color:#9effa0;background:rgba(0,0,0,0.72);padding:3px 6px;' +
      'border-radius:4px;white-space:pre;';
    document.body.appendChild(el);
    this.el = el;
    return el;
  },
  // called every animation frame; hidden = a full-screen menu covers the desk
  tick(engine, now, hidden) {
    if (now - this.checkedAt > 1000) {
      this.checkedAt = now;
      const want = this.enabled();
      if (want !== this.on) {
        this.on = want;
        if (want) { this.ensureEl().style.display = ''; this.from = now; this.frames = 0; this.worst = 0; }
        else if (this.el) this.el.style.display = 'none';
      }
    }
    if (!this.on) return;
    if (this.last) this.worst = Math.max(this.worst, now - this.last);
    this.last = now;
    this.frames++;
    if (now - this.from < 500) return;
    const fps = Math.round(this.frames * 1000 / (now - this.from));
    if (hidden) {
      this.el.textContent = 'FPS ' + fps + '  3D PAUSED (menu)';
    } else {
      const r = engine.renderer;
      const info = r && r.info ? r.info.render : { calls: 0, triangles: 0 };
      const size = r ? r.getDrawingBufferSize(new THREE.Vector2()) : { x: 0, y: 0 };
      this.el.textContent = 'FPS ' + fps + '  worst ' + Math.round(this.worst) + 'ms\n' +
        'draws ' + info.calls + '  tris ' + Math.round(info.triangles / 1000) + 'k\n' +
        size.x + 'x' + size.y + ' @' + (r ? r.getPixelRatio().toFixed(2) : '?');
    }
    this.from = now; this.frames = 0; this.worst = 0;
  }
};
window.pfFpsMeter = fpsMeter;
// 5 taps within 3 s on the Home "OFFLINE READY" line turns the meter on/off (saved)
document.addEventListener('click', (ev) => {
  const foot = ev.target && ev.target.closest && ev.target.closest('.home-foot');
  if (!foot) return;
  const now = performance.now();
  fpsMeter._taps = (fpsMeter._taps || []).filter(t => now - t < 3000);
  fpsMeter._taps.push(now);
  if (fpsMeter._taps.length >= 5) {
    fpsMeter._taps = [];
    try { localStorage.setItem('pfFps', localStorage.getItem('pfFps') === '1' ? '0' : '1'); } catch (e) {}
    fpsMeter.checkedAt = 0;
    if (window.pfHaptic) window.pfHaptic('tap');
  }
});

function bootGame() {
  if (!window.gameEngine) {
    window.gameEngine = new GameEngine();
    window.gameEngine.init().catch(err => {
      console.error("GameEngine init failed:", err);
    });
  }
}

if (document.readyState === 'loading') {
  window.addEventListener('DOMContentLoaded', bootGame);
} else {
  bootGame();
}
