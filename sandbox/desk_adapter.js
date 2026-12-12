// SANDBOX ONLY. Stand-in for js/desk.js, used by sandbox/game.html (the real game with the new arena).
// sandbox/game.html maps the game's own import of desk.js to this file, so js/main.js and every other
// game file run unchanged. Everything is re-exported from the real desk.js; only the arena is swapped:
//   createDeskMesh()          -> the realistic classroom (same 0.70 x 1.00 m duel desk, top at y = 0)
//   updateBlackboardDisplay() -> writes the match announcements on the new board
// What this file does on the first frame (remove the old lights, set environment / fog / tone mapping,
// photo pass) is exactly what js/main.js will have to do when the arena moves into the game.
import * as THREE from 'three';
import * as realDesk from '../js/desk.js?v=real';
import { buildRealisticClassroom, ARENA_IDS, disposeArena } from './arena_classroom.js?v=lo4';
import { createPhotoPass } from './arena_post.js';
import { createBlobShadow, updateBlobShadow } from './pen_blob_shadow.js?v=b2';

export * from '../js/desk.js?v=real';   // the local exports below take precedence

const QUALITY = new URLSearchParams(location.search).get('q') === 'low' ? 'low' : 'high';
const ARENA_PARAM = new URLSearchParams(location.search).get('arena');
const EXPOSURE = 1.45;
const CAM_VIEWS = ['classic', 'real', 'top'];
const CAM_LABELS = { classic: 'CLASSIC', real: 'REAL', top: 'TOP' };
const CAM_KEY = 'pf_sb_cameraView';
const INTRO_KEY = 'pf_sb_introEnabled';
const INTRO_DURATION = 3.5;
const ARENA_NAMES = {
  A: 'CLASS 7',
  B: 'LUNCH BREAK',
  C: 'CLASS 8',
  D: 'STAFF ROOM CORRIDOR',
  E: 'SCHOOL HALL FINAL',
};
let currentArenaId = ARENA_IDS.includes(ARENA_PARAM) ? ARENA_PARAM : 'A';
let lastNonStoryArenaId = null;
let sharedRenderer = null;
let sharedScene = null;
let adoptedOnce = false;
let currentCam = (() => {
  try {
    const v = new URLSearchParams(location.search).get('cam') || localStorage.getItem(CAM_KEY) || 'classic';
    return CAM_VIEWS.includes(v) ? v : 'classic';
  } catch { return 'classic'; }
})();
let introEnabled = (() => {
  try {
    const q = new URLSearchParams(location.search).get('intro');
    if (q === '0' || q === 'false') return false;
    const v = localStorage.getItem(INTRO_KEY);
    return v === null ? true : v !== 'false';
  } catch { return true; }
})();
let arena = null;
let board = null;   // { tex, ctx, base }

export function getCameraView() { return currentCam; }

export function getCameraPose(view = currentCam) {
  const aspect = window.innerWidth / window.innerHeight;
  if (view === 'real') {
    if (aspect <= 0.75) {
      return { fov: 60, pos: new THREE.Vector3(0, 0.74, 1.22), lookAt: new THREE.Vector3(0, 0.0, -0.62) };
    }
    return { fov: 54, pos: new THREE.Vector3(0, 0.68, 1.18), lookAt: new THREE.Vector3(0, 0.02, -0.42) };
  }
  if (view === 'top') {
    if (aspect <= 0.75) {
      return { fov: 58, pos: new THREE.Vector3(0, 1.62, 0.24), lookAt: new THREE.Vector3(0, 0.0, -0.06) };
    }
    if (aspect >= 1.2) {
      return { fov: 58, pos: new THREE.Vector3(0, 1.66, 0.06), lookAt: new THREE.Vector3(0, 0.0, -0.22) };
    }
    return { fov: 56, pos: new THREE.Vector3(0, 1.60, 0.16), lookAt: new THREE.Vector3(0, 0.0, -0.14) };
  }
  if (aspect >= 1.2) {
    return { fov: 55, pos: new THREE.Vector3(0, 0.90, 1.05), lookAt: new THREE.Vector3(0, 0.08, -0.16) };
  }
  if (aspect <= 0.75) {
    return { fov: 66, pos: new THREE.Vector3(0, 1.05, 0.94), lookAt: new THREE.Vector3(0, 0.10, -0.18) };
  }
  return { fov: 60, pos: new THREE.Vector3(0, 0.95, 1.02), lookAt: new THREE.Vector3(0, 0.08, -0.18) };
}

export function applyCameraPreset(camera, view = currentCam) {
  if (!camera) return;
  const pose = getCameraPose(view);
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.fov = pose.fov;
  camera.position.copy(pose.pos);
  camera.lookAt(pose.lookAt);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
}

export function arenaForStage(stageId) {
  const s = Number(stageId) || 1;
  if (s <= 3) return 'A';
  if (s <= 6) return 'B';
  if (s <= 9) return 'C';
  if (s === 10) return 'D';
  return 'E';
}

export function pickRotationArena() {
  const pool = ARENA_IDS.filter((id) => id !== lastNonStoryArenaId);
  const chosen = pool[Math.floor(Math.random() * pool.length)];
  lastNonStoryArenaId = chosen;
  return chosen;
}

export function switchArena(nextId) {
  const targetId = ARENA_IDS.includes(nextId) ? nextId : 'A';
  const ge = window.gameEngine;
  if (!ge || !ge.scene) return currentArenaId;
  if (targetId === currentArenaId && arena && ge.deskMesh === arena.root) return currentArenaId;

  const t0 = performance.now();
  const oldArena = arena;
  const oldRoot = ge.deskMesh;
  if (oldRoot) ge.scene.remove(oldRoot);
  if (oldArena) disposeArena(oldArena, ge.scene);

  currentArenaId = targetId;
  arena = buildRealisticClassroom(null, { arenaId: targetId, quality: QUALITY, animateFan: false });
  const group = arena.root;
  group.userData.duelDesk = arena.duelDesk;
  group.userData.ceilingFan = arena.fanBlades;
  if (ge.deskScale && ge.deskScale !== 1 && arena.duelDesk) {
    arena.duelDesk.scale.set(ge.deskScale, 1, ge.deskScale);
  }
  setupBoard();
  addBlobShadows();
  group.add(makeFrameHook());
  ge.deskMesh = group;
  ge.scene.add(group);
  ge.scene.background = arena.background;
  ge.scene.fog = arena.fog;
  if (sharedRenderer) {
    arena.environment = arena.makeEnvironment(sharedRenderer);
    ge.scene.environment = arena.environment;
  }
  if (window.__sandboxArena) {
    window.__sandboxArena.arenaId = currentArenaId;
    window.__sandboxArena.arena = arena;
    window.__sandboxArena.buildMs = Math.round(performance.now() - t0);
  }
  return currentArenaId;
}

export function resolveArenaForMatch(mode) {
  if (ARENA_PARAM && ARENA_IDS.includes(ARENA_PARAM)) return ARENA_PARAM;
  const ge = window.gameEngine;
  // Arcade, Daily Challenge & Pass & Play rotate across A-E without repeating back-to-back
  if (mode === 'pass_and_play' || (ge && ge.arcadeLevel)) {
    return pickRotationArena();
  }
  return arenaForStage((ge && ge.currentStageId) || 1);
}

export function createDeskMesh(width, depth, thickness) {
  if (Math.abs(width - 0.70) > 1e-6 || Math.abs(depth - 1.00) > 1e-6) {
    console.warn('[sandbox arena] game desk size changed:', width, depth, '- the new arena is built for 0.70 x 1.00');
  }
  const t0 = performance.now();
  arena = buildRealisticClassroom(null, { arenaId: currentArenaId, quality: QUALITY, animateFan: false });
  const group = arena.root;
  group.userData.duelDesk = arena.duelDesk;       // main.js setDeskScale (small-desk twist)
  group.userData.ceilingFan = arena.fanBlades;    // main.js animate loop spins it
  setupBoard();
  addBlobShadows();
  group.add(makeFrameHook());
  window.__sandboxArena = {
    arenaId: currentArenaId,
    quality: QUALITY,
    buildMs: Math.round(performance.now() - t0),
    arena,
    thickness,
    setCameraView(v) {
      if (!CAM_VIEWS.includes(v)) return;
      currentCam = v;
      try { localStorage.setItem(CAM_KEY, v); } catch {}
      if (window.gameEngine && window.gameEngine.camera) applyCameraPreset(window.gameEngine.camera, v);
      const btn = document.getElementById('sb-hud-cam-btn');
      if (btn) btn.textContent = 'CAM: ' + CAM_LABELS[v];
    },
    getCameraView,
    switchArena,
    arenaForStage,
  };
  return group;
}

// ---- blackboard: keep the realistic board, add the game's chalk announcement on top of it
function setupBoard() {
  const tex = arena.board.material.map;
  const img = tex.image;
  const base = document.createElement('canvas');
  base.width = img.width; base.height = img.height;
  base.getContext('2d').drawImage(img, 0, 0);
  board = { tex, ctx: img.getContext('2d'), base, w: img.width, h: img.height };
}

export function updateBlackboardDisplay(announcement = null) {
  if (!board) { realDesk.updateBlackboardDisplay(announcement); return; }
  const { ctx, base, w, h, tex } = board;
  ctx.drawImage(base, 0, 0);
  if (announcement) {
    const bw = w * 0.62, bh = h * 0.2, x = (w - bw) / 2 + w * 0.08, y = h * 0.6;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(240,214,120,0.8)'; ctx.lineWidth = 4; ctx.setLineDash([22, 5]);
    ctx.strokeRect(x, y, bw, bh);
    ctx.setLineDash([]);
    ctx.font = `bold ${Math.round(h * 0.075)}px "Courier New", monospace`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(247,216,110,0.92)';
    ctx.fillText(String(announcement), x + bw / 2, y + bh / 2, bw * 0.92);
    ctx.restore();
  }
  tex.needsUpdate = true;
}

// ---- first-frame setup + per-frame update, without touching main.js:
// an invisible mesh whose onBeforeRender hands us the renderer and the scene.
function makeFrameHook() {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0, 0, 0, 0, 0, 0], 3));
  const hook = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, depthTest: false }));
  hook.name = 'sandboxArenaHook';
  hook.frustumCulled = false;
  hook.renderOrder = -1000;
  let adopted = false, last = performance.now();
  hook.onBeforeRender = (renderer, scene) => {
    if (!adopted) {
      adopted = true;
      queueMicrotask(() => adoptScene(renderer, scene));   // after this render call, never in the middle of it
    }
    const now = performance.now();
    arena.update(Math.min(0.1, (now - last) / 1000));
    last = now;
    updateBlobShadows();
  };
  return hook;
}

// ---- LOW: fake blob shadows under the two pens (LOW has no sun, so no real shadow).
// Updated from the frame hook, which renders first (renderOrder -1000): the pens are already at this
// frame's position, and the blobs (transparent, drawn later) get their matrices before they are drawn.
function addBlobShadows() {
  if (!arena || !arena.lowPhone) return;
  arena.blobs = [createBlobShadow(), createBlobShadow()];
  for (const b of arena.blobs) arena.root.add(b);
}

function updateBlobShadows() {
  if (!arena || !arena.blobs) return;
  const ge = window.gameEngine;
  const s = (ge && ge.deskScale) || 1;
  const pens = ge ? [ge.playerPen, ge.opponentPen] : [];
  arena.blobs.forEach((b, i) => {
    const pen = pens[i];
    if (!pen || pen.isFallen || !pen.mesh) { b.visible = false; return; }
    updateBlobShadow(b, pen.mesh, pen.config, 0.35 * s, 0.5 * s);
    if (b.visible) b.updateMatrixWorld(true);
  });
}

function installCameraControls() {
  const ge = window.gameEngine;
  if (ge && !ge._sbCamHooked) {
    ge._sbCamHooked = true;
    ge.updateCameraView = () => applyCameraPreset(ge.camera, currentCam);
    applyCameraPreset(ge.camera, currentCam);
  }
  const wrap = document.querySelector('#game-hud-overlay .bh-wrap');
  if (wrap && !document.getElementById('sb-hud-cam-btn')) {
    const btn = document.createElement('button');
    btn.id = 'sb-hud-cam-btn';
    btn.type = 'button';
    btn.setAttribute('aria-label', 'Switch camera view');
    btn.style.cssText = [
      'position:absolute',
      'right:10px',
      'bottom:calc(64px + env(safe-area-inset-bottom))',
      'z-index:65',
      'min-width:104px',
      'min-height:48px',
      'padding:0 12px',
      'border:2px solid #000',
      'border-radius:6px',
      'box-shadow:3px 3px 0 #000',
      'background:#ffc107',
      'color:#000',
      'font:800 11px/1 system-ui,sans-serif',
      'letter-spacing:.05em',
      'text-transform:uppercase',
      'pointer-events:auto',
      'touch-action:manipulation',
      'cursor:pointer',
    ].join(';');
    btn.textContent = 'CAM: ' + CAM_LABELS[currentCam];
    btn.addEventListener('pointerdown', (e) => e.stopPropagation());
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const next = CAM_VIEWS[(CAM_VIEWS.indexOf(currentCam) + 1) % CAM_VIEWS.length];
      window.__sandboxArena.setCameraView(next);
    });
    wrap.appendChild(btn);
  }
}

function adoptScene(renderer, scene) {
  sharedRenderer = renderer;
  sharedScene = scene;
  if (adoptedOnce) return;
  adoptedOnce = true;
  // the old arena's lights (ambient, hemisphere, window sun) would double the new room's lighting
  const removed = [];
  for (const o of [...scene.children]) if (o.isLight) { scene.remove(o); removed.push(o.type); }
  scene.background = arena.background;
  scene.fog = arena.fog;
  arena.environment = arena.makeEnvironment(renderer);
  scene.environment = arena.environment;
  renderer.toneMapping = THREE.AgXToneMapping;
  renderer.toneMappingExposure = EXPOSURE;
  const rawRender = renderer.render.bind(renderer);
  const post = QUALITY === 'high' ? createPhotoPass(renderer) : null;
  renderer.render = (s, c) => {
    if (s === scene && renderer.getRenderTarget() === null) {
      stepIntroFrame();
      return post ? post.render(s, c, performance.now() / 1000) : rawRender(s, c);
    }
    return rawRender(s, c);
  };
  installCameraControls();
  installIntroControls();
  Object.assign(window.__sandboxArena, { removedLights: removed, adopted: true });
}

// ---------------------------------------------------------------- Step 5: Match Intro Flyover (Sandbox)
const introState = {
  active: false,
  elapsed: 0,
  lastTick: 0,
  deferredTimerSec: null,
  deferredBot: false,
  botTimerId: null,
  posCurve: null,
  lookCurve: null,
  endFov: 60,
  origStartTimer: null,
  hooked: false,
};

function getIntroCurves(arenaId, endPose) {
  let posPts, lookPts;
  if (arenaId === 'D') {
    posPts = [
      new THREE.Vector3(1.10, 1.55, -4.5),
      new THREE.Vector3(-1.05, 1.28, -2.2),
      new THREE.Vector3(-0.35, 0.98, 0.22),
      endPose.pos.clone(),
    ];
    lookPts = [
      new THREE.Vector3(0.0, 0.55, -5.5),
      new THREE.Vector3(-0.1, 0.12, -1.6),
      endPose.lookAt.clone(),
      endPose.lookAt.clone(),
    ];
  } else if (arenaId === 'E') {
    posPts = [
      new THREE.Vector3(1.75, 2.15, -4.8),
      new THREE.Vector3(-1.15, 1.45, -2.0),
      new THREE.Vector3(-0.42, 1.05, 0.18),
      endPose.pos.clone(),
    ];
    lookPts = [
      new THREE.Vector3(0.0, 0.95, -5.8),
      new THREE.Vector3(0.0, 0.25, -1.8),
      endPose.lookAt.clone(),
      endPose.lookAt.clone(),
    ];
  } else {
    posPts = [
      new THREE.Vector3(1.85, 1.45, -3.7),
      new THREE.Vector3(-0.85, 1.25, -1.7),
      new THREE.Vector3(-0.35, 0.96, 0.24),
      endPose.pos.clone(),
    ];
    lookPts = [
      new THREE.Vector3(-0.35, 0.72, -4.8),
      new THREE.Vector3(0.0, 0.15, -1.2),
      endPose.lookAt.clone(),
      endPose.lookAt.clone(),
    ];
  }
  return {
    posCurve: new THREE.CatmullRomCurve3(posPts),
    lookCurve: new THREE.CatmullRomCurve3(lookPts),
  };
}

function ensureIntroBanner() {
  const wrap = document.querySelector('#game-hud-overlay .bh-wrap');
  if (!wrap) return null;
  let el = document.getElementById('sb-intro-banner');
  if (!el) {
    el = document.createElement('div');
    el.id = 'sb-intro-banner';
    el.style.cssText = [
      'position:absolute',
      'left:50%',
      'bottom:calc(120px + env(safe-area-inset-bottom))',
      'transform:translateX(-50%)',
      'z-index:70',
      'display:none',
      'align-items:center',
      'gap:10px',
      'padding:8px 14px',
      'border:2px solid #000',
      'border-radius:8px',
      'background:rgba(19,19,22,0.92)',
      'color:#fff',
      'box-shadow:4px 4px 0 #000',
      'pointer-events:none',
      'max-width:90%',
      'font-family:system-ui,sans-serif',
    ].join(';');
    el.innerHTML = [
      '<img id="sb-intro-avatar" src="" alt="" style="width:40px;height:40px;border-radius:5px;object-fit:cover;border:2px solid #ffc107;display:none">',
      '<div style="display:flex;flex-direction:column;gap:2px;min-width:0">',
      '<span id="sb-intro-stage" style="font-size:10px;font-weight:800;letter-spacing:.08em;color:#ffc107;text-transform:uppercase"></span>',
      '<span id="sb-intro-rival" style="font-size:14px;font-weight:900;font-style:italic;text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis"></span>',
      '<span style="font-size:9px;font-weight:700;color:#4dd0e1;letter-spacing:.08em">TAP ANYWHERE TO SKIP</span>',
      '</div>',
    ].join('');
    wrap.appendChild(el);
  }
  return el;
}

function showIntroBanner(visible) {
  const el = ensureIntroBanner();
  if (!el) return;
  if (!visible) {
    el.style.display = 'none';
    return;
  }
  const stageText = document.getElementById('hud-recess-pill')?.textContent || 'MATCH';
  const arenaLabel = ARENA_NAMES[window.__sandboxArena?.arenaId || ARENA_PARAM] || 'CLASS 7';
  const rivalName = document.getElementById('hud-p2-name')?.textContent || 'RIVAL';
  const rivalAvatar = document.getElementById('hud-p2-avatar')?.getAttribute('src') || '';
  const img = document.getElementById('sb-intro-avatar');
  if (img) {
    if (rivalAvatar && !rivalAvatar.startsWith('data:image/gif')) {
      img.src = rivalAvatar;
      img.style.display = 'block';
    } else {
      img.style.display = 'none';
    }
  }
  document.getElementById('sb-intro-stage').textContent = `${stageText} • ${arenaLabel}`;
  document.getElementById('sb-intro-rival').textContent = `VS ${rivalName}`;
  el.style.display = 'flex';
}

function isHudBlockedForIntro() {
  if (window.hudController && typeof window.hudController.isPaused === 'function' && window.hudController.isPaused()) return true;
  const howto = document.getElementById('howto-modal');
  if (howto && getComputedStyle(howto).display !== 'none') return true;
  const pauseModal = document.getElementById('pause-menu-modal');
  if (pauseModal && getComputedStyle(pauseModal).display !== 'none') return true;
  const home = document.getElementById('home-overlay');
  if (home && getComputedStyle(home).display !== 'none') return true;
  return false;
}

function startIntro() {
  if (!introEnabled) return;
  const ge = window.gameEngine;
  if (!ge || !ge.camera) return;
  if (introState.botTimerId) { clearTimeout(introState.botTimerId); introState.botTimerId = null; }
  const pose = getCameraPose(currentCam);
  const { posCurve, lookCurve } = getIntroCurves(window.__sandboxArena?.arenaId || ARENA_PARAM, pose);
  introState.posCurve = posCurve;
  introState.lookCurve = lookCurve;
  introState.endFov = pose.fov;
  introState.active = true;
  introState.elapsed = 0;
  introState.lastTick = performance.now();
  introState.deferredBot = false;
  introState.deferredTimerSec = ge.turnTimeSec || 165;
  if (window.hudController && typeof window.hudController.stopTimer === 'function') {
    window.hudController.stopTimer();
  }
  const timerEl = document.getElementById('hud-match-timer');
  if (timerEl) {
    const s = Math.max(0, Math.round(introState.deferredTimerSec));
    timerEl.textContent = `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;
  }
  // wait a microtask for launch*Match() to finish calling hudController.setStage/setPlayers
  queueMicrotask(() => { if (introState.active) showIntroBanner(true); });
}

function finishIntro({ canceled = false } = {}) {
  if (!introState.active) return;
  introState.active = false;
  introState.posCurve = null;
  introState.lookCurve = null;
  showIntroBanner(false);
  const ge = window.gameEngine;
  if (ge && ge.camera) applyCameraPreset(ge.camera, currentCam);
  if (canceled) return;
  const hud = window.hudController;
  if (hud && typeof hud.isVisible === 'function' && hud.isVisible() && typeof introState.origStartTimer === 'function') {
    introState.origStartTimer.call(hud, introState.deferredTimerSec || (ge && ge.turnTimeSec) || 165);
  }
  if (ge && ge.rules && ge.rules.mode === 'bot' && ge.rules.activeTurn === 'opponent' && !ge.rules.matchOver && !ge.isSimulating) {
    if (introState.deferredBot) {
      introState.deferredBot = false;
      introState.botTimerId = setTimeout(() => {
        introState.botTimerId = null;
        if (!introState.active && !ge.rules.matchOver && ge.rules.activeTurn === 'opponent' && !ge.isSimulating) {
          ge.executeBotFlick();
        }
      }, 450);
    }
  }
}

function stepIntroFrame() {
  if (!introState.active || !introState.posCurve || !introState.lookCurve) return;
  const ge = window.gameEngine;
  if (!ge || !ge.camera) return;
  const now = performance.now();
  const dt = Math.min(0.05, Math.max(0, (now - introState.lastTick) / 1000));
  introState.lastTick = now;
  if (!isHudBlockedForIntro() && !document.hidden) {
    introState.elapsed += dt;
  }
  const t = Math.min(1, introState.elapsed / INTRO_DURATION);
  const ease = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const cam = ge.camera;
  cam.fov = THREE.MathUtils.lerp(56, introState.endFov, ease);
  cam.position.copy(introState.posCurve.getPoint(ease));
  cam.lookAt(introState.lookCurve.getPoint(ease));
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();
  if (t >= 1) {
    finishIntro({ canceled: false });
  }
}

function installIntroControls() {
  if (introState.hooked) return;
  const ge = window.gameEngine;
  const hud = window.hudController;
  if (!ge || !hud) return;
  introState.hooked = true;

  // 1. Freeze flick/aim input during intro
  if (ge.rules && typeof ge.rules.isInteractionAllowed === 'function') {
    const origAllowed = ge.rules.isInteractionAllowed.bind(ge.rules);
    ge.rules.isInteractionAllowed = (side) => (introState.active ? false : origAllowed(side));
  }

  // 2. Block bot turn during intro (resume cleanly once intro finishes)
  if (typeof ge.executeBotFlick === 'function') {
    const origBot = ge.executeBotFlick.bind(ge);
    ge.executeBotFlick = () => {
      if (introState.active) {
        introState.deferredBot = true;
        return;
      }
      return origBot();
    };
  }

  // 3. Freeze HUD turn timer during intro
  if (typeof hud.startTimer === 'function') {
    introState.origStartTimer = hud.startTimer;
    hud.startTimer = (sec = 165) => {
      introState.deferredTimerSec = sec;
      if (introState.active) {
        const timerEl = document.getElementById('hud-match-timer');
        if (timerEl) {
          const s = Math.max(0, Math.round(sec));
          timerEl.textContent = `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;
        }
        return;
      }
      return introState.origStartTimer.call(hud, sec);
    };
  }

  // 4. Switch arena per stage/mode + trigger intro ONLY on setGameMode (match start), NOT resetRound / resetMatch
  if (typeof ge.setGameMode === 'function') {
    const origSetMode = ge.setGameMode.bind(ge);
    ge.setGameMode = (mode) => {
      switchArena(resolveArenaForMatch(mode));
      origSetMode(mode);
      startIntro();
    };
  }

  // 5. Capture tap anywhere during active intro to skip immediately without flicking pen
  window.addEventListener('pointerdown', (e) => {
    if (!introState.active || isHudBlockedForIntro()) return;
    if (e.target && e.target.closest && e.target.closest('#hud-pause-btn, #pause-menu-modal, #howto-modal')) return;
    e.stopImmediatePropagation();
    e.preventDefault();
    finishIntro({ canceled: false });
  }, true);

  // 6. Pause / quit / restart / background safety
  hud.on('quit', () => finishIntro({ canceled: true }));
  // restart: end the intro normally, so the match clock (deferred by the restart button) starts.
  // main.js resetSandbox() has already scheduled the bot's opening shot, so drop the deferred one.
  hud.on('restart', () => {
    introState.deferredBot = false;
    finishIntro({ canceled: false });
  });
  hud.on('pause', () => { introState.lastTick = performance.now(); });
  document.addEventListener('visibilitychange', () => {
    introState.lastTick = performance.now();
  });

  if (window.__sandboxArena) {
    Object.assign(window.__sandboxArena, {
      getIntroState: () => ({
        active: introState.active,
        enabled: introEnabled,
        elapsed: +introState.elapsed.toFixed(2),
        deferredBot: introState.deferredBot,
      }),
      setIntroEnabled(v) {
        introEnabled = !!v;
        try { localStorage.setItem(INTRO_KEY, String(introEnabled)); } catch {}
        if (!introEnabled && introState.active) finishIntro({ canceled: false });
      },
      skipIntro: () => finishIntro({ canceled: false }),
    });
  }
}
